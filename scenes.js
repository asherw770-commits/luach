/* לוח הקומה — תצוגות מעוצבות. במה קבועה של 1920x1080 שמוקטנת או מוגדלת לכל מסך.
   כל משבצת מתאימה את גודל האות לטקסט שבה, וטקסט ארוך מדי מתחלק לעמודים שמתחלפים, כך ששום דבר לא נחתך. */
(function(){
  "use strict";
  var PAGE=15000,PHOTO=12000,back=null,dr=[0,0],root=null,stage=null,cur="",boxes={},lay="",fontsOk=false;
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function el(tag,cls,p){var e=document.createElement(tag);e.className=cls;if(p)p.appendChild(e);return e;}

  /* ===== התאמת טקסט למשבצת ===== */
  function fits(b,px){b.in.style.fontSize=px+"px";var k=b.in.querySelectorAll(".nw"),W=b.body.clientWidth;if(b.in.offsetHeight>b.body.clientHeight+1||b.in.scrollWidth>W+1)return false;for(var i=0;i<k.length;i++)if(k[i].offsetWidth>W+1)return false;return true;}
  function best(b,min,max){var a=min,z=max;if(!fits(b,min))return 0;for(var i=0;i<9;i++){var m=(a+z)/2;if(fits(b,m))a=m;else z=m;}fits(b,a);return a;}
  /* מחלק ל-n עמודים, ומעדיף לשבור בסוף משפט */
  function split(t,n){var w=t.split(/\s+/),out=[],per=t.length/n,cur="",left=n;
    w.forEach(function(x){var c=cur?cur+" "+x:x;if(left>1&&cur&&(c.length>per*1.15||(cur.length>per*.75&&/[.:;!?]$/.test(cur)))){out.push(cur);cur=x;left--;}else cur=c;});out.push(cur);return out;}
  function page(b,i){return b.d.html(b.pages[i],b.pages.length>1?(i+1)+"/"+b.pages.length:"");}
  /* הספרה הרחבה בגופן. מודדים שעות לפיה, כדי ששעה כמו 19:04 לא תיחתך בגודל שנקבע ב-17:11 */
  var WD={};
  function widest(b){var t=b.in.querySelector(".l")||b.in,c=getComputedStyle(t),k=c.fontFamily+c.fontWeight+fontsOk;if(WD[k])return WD[k];
    var x=document.createElement("span"),m=0,w="0";x.style.cssText="position:absolute;visibility:hidden;white-space:nowrap;font-size:200px";t.appendChild(x);
    for(var i=0;i<10;i++){x.textContent=""+i+i+i;if(x.offsetWidth>m){m=x.offsetWidth;w=""+i;}}t.removeChild(x);return WD[k]=w;}
  function widen(b,h){if(b.d.text||!/>[^<]*\d/.test(h))return h;b.in.innerHTML=h;var w=widest(b);return h.replace(/>[^<]+/g,function(m){return m.replace(/\d/g,w);});}
  function fitBox(b){
    var d=b.d,t=d.text||"",min=d.min||30,max=d.max||90,n,i,s=0;
    for(n=1;n<=40;n++){b.pages=n===1?[t]:split(t,n);s=max;
      for(i=0;i<b.pages.length&&s;i++){b.in.innerHTML=widen(b,page(b,i));s=Math.min(s,best(b,min,Math.max(min,s)));}
      if(s||!d.text)break;}
    if(!s){for(s=min;s>9;s--){b.in.innerHTML=widen(b,page(b,0));if(fits(b,s))break;}}
    b.fs=s;b.pi=-1;
  }
  /* d: {html:function(text,pageNo), text, min, max}. מרעננים גודל רק כשהמבנה משתנה, לא בכל שנייה */
  function put(b,d,now){
    b.d=d;var probe=d.html(d.text||"",""),sig=(d.text?probe:probe.replace(/\d/g,"0"))+"|"+b.body.clientWidth+"x"+b.body.clientHeight+fontsOk;
    if(sig!==b.sig){b.sig=sig;b.last="";fitBox(b);}
    if(b.pages.length>1&&b.raw!==d.text){fitBox(b);b.last="";}b.raw=d.text;
    var i=b.pages.length>1?Math.floor(now/PAGE)%b.pages.length:0,h=page(b,i);if(b.pages.length===1)b.pages[0]=d.text||"",h=page(b,0);
    if(h!==b.last){b.in.innerHTML=h;b.in.style.fontSize=b.fs+"px";b.last=h;}
  }

  /* ===== התוכן ===== */
  var L=function(s){return '<b class="l nw">'+esc(s)+'</b>';};
  function rows(d){var r=[];if(d.ks)r.push(["סוף זמן ק״ש",d.ks]);if(d.dailyIn)r.push(["הסרטון היומי בעוד",d.dailyIn]);else if(d.daily)r.push(["הסרטון היומי",d.daily]);if(d.lo)r.push(["כיבוי אורות",d.lo]);return r;}
  function content(d){
    var c={},r=rows(d),e=d.ev;
    c.date={min:20,max:110,html:function(){return '<div class="bs">בס״ד</div><div class="nw t">'+esc(d.dow)+'</div><div class="nw h">'+esc(d.hdate)+'</div>'+(d.omer?'<div class="om">'+esc(d.omer)+'</div>':'');}};
    c.hh={min:60,max:1300,html:function(){return '<div class="nw l ck">'+d.h+'</div>';}};c.mm={min:60,max:1300,html:function(){return '<div class="nw l ck">'+d.m+'</div>';}};
    c.dl={min:18,max:34,html:function(){return '<div class="nw">'+esc(d.dow)+', '+esc(d.hdate)+(d.omer?' · '+esc(d.omer):'')+'</div>';}};c.bar={min:10,max:20,html:function(){return '';}};
    var one=function(t,v){return {min:20,max:60,html:function(){return '<div class="s nw">'+t+'</div>'+L(v);}};};
    if(d.ks)c.tks=one("סוף זמן קריאת שמע",d.ks);if(d.lo)c.tlo=one("כיבוי אורות הלילה",d.lo);if(d.dailyIn)c.tvd=one("הסרטון היומי בעוד",d.dailyIn);else if(d.daily)c.tvd=one("הסרטון היומי בשעה",d.daily);
    c.clock={min:60,max:330,html:function(){return '<div class="nw l ck">'+d.h+':'+d.m+'</div>';}};
    if(e)c.ev={min:24,max:80,html:function(){return e.label?'<div class="s">'+esc(e.label)+'</div><div class="big">'+L(e.value)+'</div>'+(e.sub?'<div class="s2">'+esc(e.sub)+'</div>':''):'<div class="s one">'+esc(e.value)+'</div>';}};
    if(d.raffle!=null)c.raf={min:20,max:70,html:function(){return d.raffle?'<div class="s">הגרלה בעוד</div><div class="big">'+L(d.raffle)+'</div>':'<div class="s one">ההגרלה תכף מתחילה</div>';}};
    if(r.length)c.times={min:22,max:62,html:function(){return r.map(function(x){return '<div class="rw nw"><span>'+x[0]+'</span>'+L(x[1])+'</div>';}).join("");}};
    if(d.hyy)c.hyy={min:33,max:58,text:d.hyy,html:function(t,p){return '<div class="hd">היום יום'+(p?'<i>'+p+'</i>':'')+'</div><div class="tx">'+esc(t)+'</div>';}};
    if(d.story)c.story={min:31,max:46,text:d.story.s||"",html:function(t,p){return '<div class="hd">היום בדברי ימי חב״ד'+(p?'<i>'+p+'</i>':'')+'</div><div class="st">'+esc(d.story.t)+'</div><div class="tx">'+esc(t)+'</div>';}};
    if(d.msgs.length)c.msg={min:31,max:58,text:d.msgs.join("  •  "),html:function(t,p){return '<div class="hd">'+(d.msgs.length>1?'הודעות':'הודעה')+(p?'<i>'+p+'</i>':'')+'</div><div class="tx">'+esc(t).replace(/ +• +/g,'</div><div class="tx sep">')+'</div>';}};
    return c;
  }
  function setPhoto(b,list,now,day){
    if(!list.length)return;var u=list[Math.floor(now/PHOTO)%list.length];if(b.want===u)return;b.want=u;
    var im=new Image();im.onload=function(){if(b.want!==u)return;var old=b.img,bd=b.body,bg=bd.querySelector(".phb");if(bg)bg.remove();
      /* תמונת התאריך בחלון רחב: מוצגת שלמה על רקע מטושטש שלה, כדי שהפנים לא ייחתכו */
      var whole=u===day&&bd.clientHeight&&!bd.closest(".sc-cinema")&&im.naturalWidth/im.naturalHeight<.7*bd.clientWidth/bd.clientHeight;
      if(whole){bg=document.createElement("i");bg.className="phb";bg.style.backgroundImage="url("+u+")";bd.insertBefore(bg,bd.firstChild);im.style.objectFit="contain";}
      im.className="ph"+(im.naturalWidth<im.naturalHeight*1.2?" tall":"")+(im.naturalWidth<im.naturalHeight*1.65?" mid":"");b.body.appendChild(im);b.img=im;setTimeout(function(){im.classList.add("on");if(old)setTimeout(function(){if(old.parentNode)old.remove();},900);},30);};im.src=u;}

  /* ===== לוח פתקים ===== */
  var GAP=34;
  function len(d,k){return k==="msg"?d.msgs.join(" ").length:k==="hyy"?(d.hyy||"").length:k==="story"?((d.story||{}).s||"").length:0;}
  var NOTES={cols:[
    {x:1412,w:482,k:["date","photo","msg"]},
    {x:540,w:838,k:["clock","hyy","story"]},
    {x:26,w:480,k:["ev","times","raf"]}],
    size:function(k,d,mv){if(mv&&k==='clock')return [300,.5];if(mv&&k==='times')return [190,.25];return {date:[200+(d.omer?80:0),0],photo:[330,1],msg:[150,.35+Math.min(1.6,len(d,k)/110)],clock:[270,.12],hyy:[180,.4+Math.min(3,len(d,k)/160)],story:[170,.4+Math.min(2.4,len(d,k)/170)],ev:[250,1],times:[190,1],raf:[150,.55]}[k];},
    tilt:{date:1.4,photo:-1.6,msg:1.1,clock:-.7,hyy:.6,story:-.6,ev:-1.6,times:1.2,raf:-1.1},pins:{date:"#2b62d9",msg:"#d92f2f",clock:"#d92f2f",hyy:"#1d9a55",story:"#e8a200",ev:"#1f1f27",times:"#d92f2f",raf:"#1f1f27"}};
  function layNotes(have,d){
    /* כשאין אירוע קרוב מסדרים מחדש, כדי שלא יישאר פתק ענק וריק */
    var mv=!have.ev&&!(have.raf&&have.times)&&have.story&&have.hyy,side=have.ev||(have.raf&&have.times)?null:mv?[["date","photo","msg"],["clock","hyy"],["times","raf","story"]]:have.msg?[["date","msg","raf"],["clock","hyy","story"],["photo","times"]]:[["date","times","raf"],["clock","hyy","story"],["photo"]];
    NOTES.cols.forEach(function(c,ci){
      var ks=(side?side[ci]:c.k).filter(function(k){return have[k];}),H=1080-2*30-GAP*(ks.length-1),base=0,gr=0,y=30;
      ks.forEach(function(k){var s=NOTES.size(k,d,mv);base+=s[0];gr+=s[1];});
      ks.forEach(function(k){var s=NOTES.size(k,d,mv),h=gr?s[0]+(H-base)*s[1]/gr:H/ks.length;place(k,c.x,y,c.w,Math.round(h));y+=Math.round(h)+GAP;});
    });
  }
  function place(k,x,y,w,h){var s=boxes[k].el.style;s.left=x+"px";s.top=y+"px";s.width=w+"px";s.height=h+"px";}

  /* ===== עזרים לתצוגות ===== */
  /* טור: מחלק גובה בין הפריטים הקיימים. פריט: [מפתח או רשימת [מפתח,חלק], גובה בסיס, משקל] */
  function col(x,w,y0,y1,gap,list,have){
    var L=list.map(function(q){var k=typeof q[0]==="string"?[[q[0],1]]:q[0];k=k.filter(function(z){return have[z[0]];});return {k:k,b:q[1],g:q[2]};}).filter(function(q){return q.k.length;});
    var H=y1-y0-gap*(L.length-1),b=0,g=0,y=y0;L.forEach(function(q){b+=q.b;g+=q.g;});
    L.forEach(function(q){var h=Math.round(g?q.b+(H-b)*q.g/g:q.b);row(x,w,y,h,gap,q.k,have);y+=h+gap;});return y-gap;
  }
  /* שורה מימין לשמאל: [[מפתח,משקל],...] */
  function row(x,w,y,h,gap,k,have){k=k.filter(function(z){return have[z[0]];});var t=0,r=x+w;k.forEach(function(z){t+=z[1];});k.forEach(function(z){var v=Math.round((w-gap*(k.length-1))*z[1]/t);place(z[0],r-v,y,v,h);r-=v+gap;});}
  /* מצמיד משבצת לארבע פינות בתמונה, בפרספקטיבה. q: שמאל־למעלה, ימין־למעלה, ימין־למטה, שמאל־למטה */
  function quad(k,q){
    var D=function(a,b){return Math.sqrt(Math.pow(a[0]-b[0],2)+Math.pow(a[1]-b[1],2));},w=Math.round((D(q[0],q[1])+D(q[3],q[2]))/2),h=Math.round((D(q[0],q[3])+D(q[1],q[2]))/2);
    place(k,0,0,w,h);var x0=q[0][0],y0=q[0][1],x1=q[1][0],y1=q[1][1],x2=q[2][0],y2=q[2][1],x3=q[3][0],y3=q[3][1];
    var dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,de=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/de,e=(dx1*sy-sx*dy1)/de;
    var m=[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+e*x3)/h,(y3-y0+e*y3)/h,0,e/h,0,0,1,0,x0,y0,0,1],st=boxes[k].el.style;
    st.transformOrigin="0 0";st.transform="matrix3d("+m.map(function(v){return v.toFixed(8);}).join(",")+")";
  }
  function flat(k){var st=boxes[k].el.style;st.transform="";st.transformOrigin="";}
  var STY={},SKY={},SP={},skyNow="",skyTry=0;window.LuachSky=function(k,u,i){var p=SP[k]=SP[k]||[];p[i||0]=u;if(p[0]&&p[1])SKY[k]=p[0]+p[1];};
  function sky(k){
    if(k===skyNow)return;
    if(SKY[k]){skyNow=k;root.setAttribute("data-sky",k);var u="url("+SKY[k]+")";back.style.backgroundImage=u;stage.style.backgroundImage=u;return;}
    if(Date.now()-skyTry<20000)return;skyTry=Date.now();
    ["","-2"].forEach(function(n){var s=document.createElement("script");s.src="scene-770-"+k+n+".js";s.onload=function(){if(SKY[k]){skyTry=0;if(root)sky(k);}};document.head.appendChild(s);});
  }

  /* ===== עיצובים בקבצים נפרדים: design-NN.js נטען רק כשבוחרים בו ===== */
  var DZ={41:"לוח גיר",43:"אבן ירושלמית",45:"שיש שחור וזהב",46:"פתקים על חבל",47:"שלטי תחנה",50:"שולחן לימוד",51:"בטון",52:"חבילת דואר",53:"שרטוט",54:"מחברת",56:"ג׳ינס",57:"לוח בקרה",58:"במה",59:"צבעי מים",60:"כרטיסים",61:"חול",65:"הרים מנייר",66:"לוח מחיק",70:"בולים",71:"אורות העיר",72:"קוביות",75:"לוח שנה",78:"שלטי פליז",80:"דיו ומכחול",83:"פוסטר",84:"ארט דקו",86:"עלים",88:"אתר בנייה",89:"פאזל",90:"לוקרים"};
  var TRY={},WGT={hyy:6,story:6,photo:4,msg:3,ev:2.5,times:2,raf:2,clock:1,date:.8};
  function isDz(s){return /^d\d\d$/.test(s)&&!!DZ[s.slice(1)];}
  function js(u){var s=document.createElement("script");s.src=u;s.onload=s.onerror=function(){s.remove();};document.head.appendChild(s);}
  function need(st){var S=STY[st],t=Date.now(),T=TRY[st]=TRY[st]||{t0:t,t:0,p:0};if(S&&(!S.two||S.b2)){delete TRY[st];return true;}
    if(S&&!T.p){T.p=1;T.t=0;}if(t-T.t>15000){T.t=t;js("design-"+st.slice(1)+(S?"-2":"")+".js");}return false;}
  /* מסדר את המשבצות. כשמשהו לא קיים היום (אין הודעה, אין הגרלה), השכנים שלו גדלים לתוך המקום שהתפנה */
  function layDz(S,have){
    var R={},H=[],k,i,j,again=true,G=90,T=34;
    var M={};for(k in S.R)M[k]=S.R[k];for(k in S.alt||{})if(!have[k]){for(j in S.alt[k])if(have[j]){H.push({x:M[j][0],y:M[j][1],r:M[j][0]+M[j][2],b:M[j][1]+M[j][3]});M[j]=S.alt[k][j];delete M[k];}}
    for(k in M){var q=M[k],o={x:q[0],y:q[1],r:q[0]+q[2],b:q[1]+q[3]};if(have[k])R[k]=o;else H.push(o);}
    function near(a,b){return Math.abs(a-b)<=T;}
    for(i=0;i<H.length;i++)for(j=i+1;j<H.length;j++){var a=H[i],b=H[j];
      if(near(a.x,b.x)&&near(a.r,b.r)&&Math.max(a.y,b.y)-Math.min(a.b,b.b)<=G||near(a.y,b.y)&&near(a.b,b.b)&&Math.max(a.x,b.x)-Math.min(a.r,b.r)<=G){H[i]={x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),r:Math.max(a.r,b.r),b:Math.max(a.b,b.b)};H.splice(j,1);i=-1;break;}}
    while(again&&H.length){again=false;
      for(i=0;i<H.length;i++){var h=H[i],best=null;
        ["y","b","x","r"].forEach(function(side){
          var v=side==="y"||side==="b",lo=v?"x":"y",hi=v?"r":"b",opp={y:"b",b:"y",x:"r",r:"x"}[side],low=side==="y"||side==="x",ok=true,n=[],cov=0,sc=0;
          for(var k in R){var z=R[k],ov=Math.min(z[hi],h[hi])-Math.max(z[lo],h[lo]);if(ov<12)continue;var gap=low?h[side]-z[opp]:z[opp]-h[side];if(gap<-6||gap>G)continue;
            if(z[lo]<h[lo]-T||z[hi]>h[hi]+T||(S.fix||"").indexOf(k)>=0){ok=false;break;}n.push(k);cov+=ov;sc+=WGT[k]*ov;}
          if(ok&&n.length&&cov>=.6*(h[hi]-h[lo])&&(!best||sc/cov>best.s))best={s:sc/cov,n:n,side:opp,to:low?h[opp]:h[opp]};
        });
        if(best){best.n.forEach(function(k){R[k][best.side]=best.to;});H.splice(i,1);again=true;break;}}}
    for(k in R)place(k,R[k].x,R[k].y,R[k].r-R[k].x,R[k].b-R[k].y);
  }

  /* ===== במה ===== */
  function build(style){
    root.innerHTML="";boxes={};lay="";cur=style;root.className="scene sc-"+style+(STY[style].x?" sx":"")+(STY[style].R?" dz":"");back=el("div","sc-back",root);skyNow="";skyTry=0;stage=el("div","sc-stage",root);
    var S=STY[style],cs=document.getElementById("dzCss");if(cs)cs.remove();
    if(S.R){cs=document.createElement("style");cs.id="dzCss";cs.textContent=S.css;document.head.appendChild(cs);var bu="url("+S.bg+(S.b2||"")+")";back.style.backgroundImage=bu;stage.style.backgroundImage=bu;el("div","bsd",stage).textContent="בס״ד";}
    if(S.deco)el("div","deco",stage).innerHTML=S.deco;(S.keys||["photo","date","clock","ev","times","raf","hyy","story","msg"]).forEach(function(k){
      var e=el("div","bx b-"+k,stage),b={el:e,body:el("div","bd",e),pages:[],sig:""};if(k!=="photo")b.in=el("div","in",b.body);
      if(style==="notes"){e.style.transform="rotate("+NOTES.tilt[k]+"deg)";if(NOTES.pins[k])el("div","pin",e).style.setProperty("--p",NOTES.pins[k]);else el("div","tape",e);}
      if(k==="clock"||k==="bar")b.sec=el("div","sb",e).appendChild(document.createElement("i"));
      boxes[k]=b;});
    fontsOk=!document.fonts;if(document.fonts){var F=S.fonts||["40px LuachLevin","700 40px LuachDigits"],n=style;Promise.all(F.map(function(f){return document.fonts.load(f,"אב12");})).catch(function(){}).then(function(){if(cur===n)fontsOk=true;});}
    size();
  }
  function size(){if(!stage)return;var W=root.clientWidth,H=root.clientHeight,k=Math.min(W/1920,H/1080);stage.style.transform="translate("+((W-1920*k)/2+dr[0])+"px,"+((H-1080*k)/2+dr[1])+"px) scale("+k+")";}
  window.addEventListener("resize",size);

  function render(host,style,d){
    if(isDz(style)&&!need(style)){if(root===host&&STY[cur])style=cur;else if(Date.now()-TRY[style].t0>12000)style="notes";else return;}
    if(host!==root||style!==cur){root=host;build(style);}
    if(root._w!==root.clientWidth+"x"+root.clientHeight){root._w=root.clientWidth+"x"+root.clientHeight;size();}
    var c=content(d),have={},k;for(k in boxes)have[k]=k==="photo"?!!d.photos.length:!!c[k];
    var key=JSON.stringify([have,len(d,"msg"),len(d,"hyy"),len(d,"story"),!!d.omer]);
    if(key!==lay){lay=key;for(k in boxes)boxes[k].el.hidden=!have[k];STY[style].lay(have,d);}
    if(STY[style].sky)sky(d.sky||"night");
    var lim=STY[style].lim||{};for(k in lim)if(c[k]){c[k].min=lim[k][0];c[k].max=lim[k][1];}
    for(k in c)if(boxes[k]&&have[k])put(boxes[k],c[k],d.now);
    stage.style.visibility=fontsOk?"":"hidden";
    if(have.photo)setPhoto(boxes.photo,d.photos,d.now,d.dayPhoto);
    (boxes.clock||boxes.bar).sec.style.width=d.sec+"%";
  }
  STY.notes={lay:layNotes};
  window.LuachScene={has:function(s){return !!STY[s]||isDz(s);},designs:DZ,more:function(k,u){if(STY[k])STY[k].b2=u;},render:render,add:function(k,o){if(o.R){o.x=true;o.lay=function(h){layDz(o,h);};}STY[k]=o;},col:col,row:row,place:place,quad:quad,flat:flat,len:len,drift:function(p){if(p[0]!==dr[0]||p[1]!==dr[1]){dr=p;size();}},clear:function(){if(root){root.innerHTML="";root=stage=null;cur="";}},_b:function(){return boxes;}};
})();
