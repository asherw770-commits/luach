/* לוח הקומה — העלאה וניגון של סרטונים.
   שני מסלולים:
   1. Cloudinary — המסלול הרגיל (ממיר לפורמט שכל דפדפן מנגן).
   2. גיבוי דרך ערוץ הנתונים של הלוח (Firebase) — כשהסינון חוסם העלאה ל-Cloudinary.
      הסרטון נשמר בחלקים קטנים, והמסך מוריד אותו פעם אחת ושומר אצלו.
   כתובת של סרטון במסלול 2 היא "fbv:<מזהה>".
   הנתונים: board/videoIndex/<id> (פרטים בלבד) · board/videoData/<id>/<i> (חלקים, base64). */
(function(){
  "use strict";
  var MB=1048576;
  var CLOUD_CHUNK=6*MB;              /* המינימום של Cloudinary לחלק הוא 5MB */
  var FB_PART=384*1024;              /* מתחלק ב-3, כדי שה-base64 של כל חלק יעמוד בפני עצמו */
  var FB_MAX=100*MB,FB_TOTAL=600*MB; /* שמירה על המכסה החינמית של Firebase */
  var STALL=25000,REPLY=120000,FB_WAIT=60000;
  var BLOCK_KEY="board_cloud_blocked",BLOCK_FOR=24*3600000;
  var base=null,now=function(){return Date.now();};
  var T=window.LUACH_TEST_TIMING;if(T){STALL=T.stall||STALL;}

  function isVideo(f){return !!f&&(/^video\//.test(f.type||"")||/\.(mp4|mov|m4v|webm|3gp|mkv|avi)$/i.test(f.name||""));}
  function isImage(f){return !!f&&(/^image\//.test(f.type||"")||/\.(jpe?g|png|heic|heif|webp|gif)$/i.test(f.name||""));}
  function isFb(u){return typeof u==="string"&&u.indexOf("fbv:")===0;}
  function fbId(u){return u.slice(4);}
  function mbOf(n){return Math.max(1,Math.round(n/MB))+"MB";}
  function cloudCfg(){var m=window.MEDIA_UPLOAD;return m&&m.cloud&&m.preset?m:null;}
  function cloudBlocked(){try{return Date.now()-(+localStorage.getItem(BLOCK_KEY)||0)<BLOCK_FOR;}catch(e){return false;}}
  function markBlocked(on){try{if(on)localStorage.setItem(BLOCK_KEY,String(Date.now()));else localStorage.removeItem(BLOCK_KEY);}catch(e){}}

  /* ---------- מסלול 1: Cloudinary ---------- */
  /* err: {net:true} = הרשת חוסמת או נתקעת · {msg:"…"} = Cloudinary ענה שיש בעיה בקובץ */
  function cloudUpload(file,cfg,onProg,done,err){
    var url="https://api.cloudinary.com/v1_1/"+cfg.cloud+"/auto/upload",total=file.size;
    var uid="luach"+Date.now().toString(36)+Math.random().toString(36).slice(2,8),single=total<=CLOUD_CHUNK,passed=0;
    function part(start,attempt){
      var end=Math.min(start+CLOUD_CHUNK,total),last=end>=total,over=false,timer=null,xhr=new XMLHttpRequest();
      function arm(ms){clearTimeout(timer);timer=setTimeout(function(){netFail();try{xhr.abort();}catch(e){}},ms);}
      function netFail(){
        if(over)return;over=true;clearTimeout(timer);
        /* אם כבר עבר חלק אחד, הרשת מאפשרת העלאה וזה ניתוק רגעי: שווה להתעקש */
        if(attempt<(passed?5:1))setTimeout(function(){part(start,attempt+1);},Math.min(8000,1200*Math.pow(2,attempt)));
        else err({net:true});
      }
      xhr.open("POST",url);
      if(!single){xhr.setRequestHeader("X-Unique-Upload-Id",uid);xhr.setRequestHeader("Content-Range","bytes "+start+"-"+(end-1)+"/"+total);}
      xhr.upload.onprogress=function(e){arm(e.lengthComputable&&e.loaded>=e.total?REPLY:STALL);if(e.lengthComputable)onProg(Math.min(99,Math.round((start+(end-start)*e.loaded/e.total)/total*100)));};
      xhr.upload.onload=function(){arm(REPLY);};
      xhr.onerror=netFail;
      xhr.onload=function(){
        if(over)return;
        var r=null;try{r=JSON.parse(xhr.responseText);}catch(e){}
        /* תשובה שאינה JSON היא דף חסימה של הסינון, גם אם הקוד שלה 200 */
        if(!r||typeof r!=="object"||xhr.status>=500||xhr.status===0){netFail();return;}
        over=true;clearTimeout(timer);
        if(r.error||xhr.status>=400){err({msg:(r.error&&r.error.message)||("קוד "+xhr.status)});return;}
        if(!last){passed++;part(end,0);return;}
        if(r.secure_url)done(r.secure_url);else err({msg:"לא התקבלה כתובת לסרטון"});
      };
      var fd=new FormData();fd.append("file",single?file:file.slice(start,end),file.name||"video");fd.append("upload_preset",cfg.preset);
      arm(STALL);
      try{xhr.send(fd);}catch(e){netFail();}
    }
    part(0,0);
  }

  /* ---------- מסלול 2: ערוץ הנתונים של הלוח ---------- */
  function readPart(file,i,cb,err){
    var fr=new FileReader();
    fr.onload=function(){var s=String(fr.result),k=s.indexOf(",");cb(k<0?"":s.slice(k+1));};
    fr.onerror=function(){err();};
    fr.readAsDataURL(file.slice(i*FB_PART,Math.min((i+1)*FB_PART,file.size)));
  }
  function timed(promise,ms){return new Promise(function(ok,no){var t=setTimeout(function(){no(new Error("timeout"));},ms);promise.then(function(v){clearTimeout(t);ok(v);},function(e){clearTimeout(t);no(e);});});}
  function fbUpload(file,onProg,done,err){
    if(!base){err({msg:"אין חיבור לנתוני הלוח"});return;}
    if(file.size>FB_MAX){err({msg:"הסרטון שוקל "+mbOf(file.size)+". ברשת הזאת אפשר להעלות עד "+mbOf(FB_MAX)+". אפשר לקצר אותו, או להעלות מרשת אחרת"});return;}
    timed(base.child("videoIndex").once("value"),FB_WAIT).then(function(s){
      var used=0,v=s.val()||{};Object.keys(v).forEach(function(k){used+=(v[k]&&v[k].size)||0;});
      if(used+file.size>FB_TOTAL){err({msg:"אין מקום לסרטון נוסף. מחק סרטונים ישנים ונסה שוב"});return;}
      send();
    }).catch(function(){err({msg:"אין חיבור לנתוני הלוח"});});
    function send(){
      var id="v"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),n=Math.ceil(file.size/FB_PART),next=0,ok=0,dead=false;
      var data=base.child("videoData/"+id),index=base.child("videoIndex/"+id);
      function fail(){if(dead)return;dead=true;data.remove().catch(function(){});index.remove().catch(function(){});err({msg:"החיבור נקטע באמצע ההעלאה. נסה שוב"});}
      function put(i,attempt){
        readPart(file,i,function(b64){
          if(dead)return;
          timed(data.child(String(i)).set(b64),FB_WAIT).then(function(){
            if(dead)return;ok++;onProg(Math.min(99,Math.round(ok/n*100)));
            if(ok===n)index.update({ready:true}).then(function(){if(!dead)done("fbv:"+id);}).catch(fail);else pump();
          }).catch(function(){if(attempt<4)setTimeout(function(){put(i,attempt+1);},1500*(attempt+1));else fail();});
        },fail);
      }
      function pump(){if(!dead&&next<n)put(next++,0);}
      onProg(0);
      timed(index.set({size:file.size,n:n,type:playType(file),name:(file.name||"").slice(0,120),createdAt:now(),ready:false}),FB_WAIT).then(function(){pump();pump();pump();}).catch(fail);
    }
  }
  /* כרום לא מנגן קובץ שמוצהר video/quicktime, אף שהתוכן של MOV מהאייפון זהה ל-MP4 */
  function playType(f){var t=f.type||"";return /webm/i.test(t)||/\.webm$/i.test(f.name||"")?"video/webm":"video/mp4";}

  /* מעלה סרטון. onProg(אחוז, מסלול) · onDone(כתובת) · onErr(הודעה) */
  function upload(file,onProg,onDone,onErr){
    var cfg=cloudCfg();
    function viaBoard(){fbUpload(file,function(p){onProg(p,"board");},onDone,function(e){onErr(e.msg||"ההעלאה נכשלה");});}
    if(!file||!file.size){onErr("הקובץ ריק או שלא ירד מ-iCloud. פתח אותו בתמונות ונסה שוב");return;}
    if(!cfg||(cloudBlocked()&&file.size<=FB_MAX)){viaBoard();return;}
    onProg(0,"cloud");
    cloudUpload(file,cfg,function(p){onProg(p,"cloud");},function(u){markBlocked(false);onDone(u);},function(e){
      if(e.net){markBlocked(true);viaBoard();return;}
      if(file.size<=FB_MAX){viaBoard();return;}
      onErr(/too large|maximum/i.test(e.msg)?"הסרטון גדול מדי ("+mbOf(file.size)+"). אפשר לקצר אותו ולנסות שוב":"Cloudinary: "+e.msg);
    });
  }

  /* ---------- ניגון ---------- */
  function idb(fn){return new Promise(function(ok,no){
    if(!window.indexedDB){no();return;}
    var r=indexedDB.open("luach-videos",1);
    r.onupgradeneeded=function(){r.result.createObjectStore("v");};
    r.onerror=function(){no();};
    r.onsuccess=function(){var db=r.result;try{var tx=db.transaction("v","readwrite"),q=fn(tx.objectStore("v"));tx.oncomplete=function(){db.close();ok(q&&q.result);};tx.onabort=tx.onerror=function(){db.close();no();};}catch(e){db.close();no();}};
  });}
  var loaded={},inflight={}; /* id -> objectURL · id -> Promise */
  function bytes(b64){var s=atob(b64),n=s.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=s.charCodeAt(i);return u;}
  function download(id,onPct){
    return timed(base.child("videoIndex/"+id).once("value"),FB_WAIT).then(function(s){
      var m=s.val();if(!m||!m.ready)throw new Error("missing");
      var parts=new Array(m.n),next=0,ok=0;
      return new Promise(function(res,rej){
        function get(i,attempt){
          timed(base.child("videoData/"+id+"/"+i).once("value"),FB_WAIT).then(function(x){
            var v=x.val();if(typeof v!=="string")throw new Error("part");
            parts[i]=bytes(v);ok++;if(onPct)onPct(Math.round(ok/m.n*100));
            if(ok===m.n)res(new Blob(parts,{type:m.type||"video/mp4"}));else if(next<m.n)get(next++,0);
          }).catch(function(e){if(attempt<4)setTimeout(function(){get(i,attempt+1);},2000*(attempt+1));else rej(e);});
        }
        for(var k=0;k<3&&next<m.n;k++)get(next++,0);
      });
    });
  }
  function report(id,s,p){if(base&&api.reporting)base.child("status/videos/"+id).set({s:s,p:p==null?null:p,ts:now()}).catch(function(){});}
  function fetchFb(id){
    if(loaded[id])return Promise.resolve(loaded[id]);
    if(inflight[id])return inflight[id];
    var lastP=-20;
    inflight[id]=idb(function(st){return st.get(id);}).catch(function(){}).then(function(blob){
      if(blob)return blob;
      if(!base)throw new Error("offline");
      report(id,"loading",0);
      return download(id,function(p){if(p-lastP>=10){lastP=p;report(id,"loading",p);}}).then(function(b){return idb(function(st){return st.put(b,id);}).catch(function(){}).then(function(){return b;});});
    }).then(function(b){loaded[id]=URL.createObjectURL(b);delete inflight[id];report(id,"ready");return loaded[id];},
      function(e){report(id,"error");setTimeout(function(){delete inflight[id];},20000);throw e;});
    return inflight[id];
  }
  function original(url){return url.replace(/(\/(?:video|image)\/upload\/)f_[^\/]*\//,"$1");}
  /* נותן ל-<video> מקור, ואם הגרסה המומרת של Cloudinary לא זמינה מנסה את המקור עצמו.
     onReady נקרא כשיש מקור · onFail כשאין מה לנגן */
  function attach(v,url,onReady,onFail){
    if(isFb(url)){fetchFb(fbId(url)).then(function(src){v.onerror=function(){report(fbId(url),"error");onFail();};v.src=src;v.load();onReady();},onFail);return;}
    var orig=original(url),tried=orig===url;
    v.onerror=function(){if(!tried){tried=true;v.src=orig;v.load();return;}onFail();};
    v.src=url;v.load();onReady();
  }
  /* הורדה מראש למסך, ומחיקה מהמסך של סרטונים שכבר לא בשימוש */
  function keep(urls){
    var ids={};(urls||[]).forEach(function(u){if(isFb(u))ids[fbId(u)]=1;});
    Object.keys(ids).forEach(function(id){fetchFb(id).catch(function(){});});
    Object.keys(loaded).forEach(function(id){if(!ids[id]){URL.revokeObjectURL(loaded[id]);delete loaded[id];}});
    idb(function(st){return st.getAllKeys();}).then(function(ks){(ks||[]).forEach(function(k){if(!ids[k])idb(function(st){return st.delete(k);}).catch(function(){});});}).catch(function(){});
  }
  /* מחיקה מהאחסון של סרטונים שאף אחד כבר לא מצביע עליהם (גיל מינימלי, כדי לא לגעת בהעלאה פעילה) */
  function cleanup(getUrls){
    if(!base)return;
    base.child("videoIndex").once("value").then(function(s){
      var v=s.val()||{},used={};getUrls().forEach(function(u){if(isFb(u))used[fbId(u)]=1;});
      Object.keys(v).forEach(function(id){if(used[id]||now()-(v[id].createdAt||0)<2*3600000)return;
        base.child("videoData/"+id).remove().then(function(){return base.child("videoIndex/"+id).remove();}).then(function(){return base.child("status/videos/"+id).remove();}).catch(function(){});});
    }).catch(function(){});
  }
  var api=window.LuachVideo={init:function(b,nowFn,reporting){base=b;if(nowFn)now=nowFn;api.reporting=!!reporting;},reporting:false,
    isVideo:isVideo,isImage:isImage,isFb:isFb,fbId:fbId,upload:upload,attach:attach,keep:keep,cleanup:cleanup};
})();
