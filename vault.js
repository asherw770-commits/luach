/* לוח הקומה — כספת התלמידים. השמות והתמונות נשמרים בענן רק כשהם מוצפנים (AES-GCM),
   והמפתח נגזר מקוד בן 16 ספרות שלא נשמר בענן ולא בקוד האתר. במסך נשמר מפתח שאי אפשר לקרוא חזרה. */
(function(){
  "use strict";
  var ROUNDS=600000,S=window.crypto&&window.crypto.subtle,base=null,o=null,meta=null,key=null,ready=false,idx={},ppl={},dev="",gen=0,ov=null,askTs=0;
  function b64(u){var s="",a=new Uint8Array(u);for(var i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s);}
  function un(t){var s=atob(t),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
  function rnd(n){return crypto.getRandomValues(new Uint8Array(n));}
  /* אחסון מקומי: המפתח, ועותק מוצפן של התלמידים כדי לא להוריד הכול בכל רענון */
  var dbp=null;
  function db(){return dbp||(dbp=new Promise(function(ok,no){var r=indexedDB.open("luach-vault",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv");};r.onsuccess=function(){ok(r.result);};r.onerror=function(){dbp=null;no(r.error);};}));}
  function kv(mode,f){return db().then(function(d){return new Promise(function(ok,no){var t=d.transaction("kv",mode),q=f(t.objectStore("kv"));t.oncomplete=function(){ok(q&&q.result);};t.onerror=t.onabort=function(){no(t.error);};});});}
  function get(k){return kv("readonly",function(s){return s.get(k);}).catch(function(){});}
  function put(k,v){return kv("readwrite",function(s){return s.put(v,k);}).catch(function(){});}
  function del(k){return kv("readwrite",function(s){return s.delete(k);}).catch(function(){});}

  function derive(code,salt){return S.importKey("raw",new TextEncoder().encode(code),"PBKDF2",false,["deriveKey"]).then(function(k){return S.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:un(salt),iterations:ROUNDS},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);});}
  function encK(k,v){var iv=rnd(12);return S.encrypt({name:"AES-GCM",iv:iv},k,new TextEncoder().encode(JSON.stringify(v))).then(function(c){return b64(iv)+"."+b64(c);});}
  function decK(k,t){t=String(t).split(".");return S.decrypt({name:"AES-GCM",iv:un(t[0])},k,un(t[1])).then(function(p){return JSON.parse(new TextDecoder().decode(p));});}
  function clean(c){return String(c||"").replace(/\D/g,"");}
  function state(){return !S?"unsupported":!ready?"loading":!meta?"none":key?"open":"locked";}
  function ch(){report();askUi();if(o&&o.change)o.change();}

  function setMeta(m){
    var g=++gen;if(!m||!m.salt||!m.check){meta=null;key=null;ppl={};ready=true;ch();return;}
    if(meta&&key&&meta.salt===m.salt){meta=m;ready=true;return;}
    meta=m;key=null;ppl={};
    get("key").then(function(k){return k&&k.salt===m.salt?decK(k.key,m.check).then(function(){return k.key;}):null;}).catch(function(){return null;}).then(function(k){if(g!==gen)return;key=k;ready=true;ch();if(k)load();});
  }
  function accept(k,m){key=k;meta=m;ready=true;gen++;return put("key",{salt:m.salt,key:k}).then(function(){ch();load();});}
  function open(code){
    var m=meta,c=clean(code);if(!m)return Promise.reject(new Error("none"));
    if(c.length!==16)return Promise.reject(new Error("bad"));
    return derive(c,m.salt).then(function(k){return decK(k,m.check).then(function(){if(o.admin)try{localStorage.setItem("luach_vault_code",m.salt+"|"+c);}catch(e){}return accept(k,m);},function(){throw new Error("bad");});});
  }
  function newCode(){var s="";while(s.length<16){var b=rnd(1)[0];if(b<250)s+=b%10;}return s;}
  function create(){
    var c=newCode(),salt=b64(rnd(16)),k;
    return derive(c,salt).then(function(x){k=x;return encK(k,"luach");}).then(function(t){var m={salt:salt,check:t,at:o.now()};
      /* לא דורסים כספת שנוצרה בינתיים ממכשיר אחר */
      return base.child("raffle/vault/meta").transaction(function(cur){return cur?undefined:m;}).then(function(r){if(!r.committed)throw new Error("exists");try{localStorage.setItem("luach_vault_code",salt+"|"+c);}catch(e){}return accept(k,m);});}).then(function(){return c;});
  }
  function code(){var v="";try{v=localStorage.getItem("luach_vault_code")||"";}catch(e){}v=v.split("|");return meta&&v[0]===meta.salt?v[1]:"";}
  function reset(){return base.child("raffle/vault").remove().then(function(){try{localStorage.removeItem("luach_vault_code");}catch(e){}return del("key");});}

  /* תלמידים */
  var loading=0;
  function load(){
    if(!key)return;var g=++loading,k=key,cached;
    get("ppl").then(function(c){
      cached=c&&c.salt===meta.salt?c.m:{};var fresh=0;
      return Promise.all(Object.keys(idx).map(function(id){
        if(ppl[id]&&ppl[id].rev===idx[id])return;
        var hit=cached[id]&&cached[id].rev===idx[id]?Promise.resolve(cached[id].t):base.child("raffle/vault/ppl/"+id).once("value").then(function(s){var t=s.val();if(t){fresh=1;cached[id]={rev:idx[id],t:t};}return t;});
        var rev=idx[id];return hit.then(function(t){return t?decK(k,t):null;}).then(function(v){if(v&&g===loading)ppl[id]={id:id,rev:rev,n:v.n,img:v.img||"",o:v.o||0};}).catch(function(){});
      })).then(function(){if(g!==loading||k!==key)return;Object.keys(ppl).forEach(function(id){if(!idx[id])delete ppl[id];});Object.keys(cached).forEach(function(id){if(!idx[id]){delete cached[id];fresh=1;}});if(fresh)put("ppl",{salt:meta.salt,m:cached});if(o.change)o.change();});
    });
  }
  function people(){return Object.keys(ppl).map(function(id){return ppl[id];}).sort(function(a,b){return a.o-b.o||(a.n<b.n?-1:1);});}
  function save(p){
    var id=p.id||("s"+b64(rnd(9)).replace(/[+\/]/g,"x")),rev=Math.max(o.now(),((ppl[id]||{}).rev||0)+1),rec={n:p.n,img:p.img||"",o:p.o||rev};
    return encK(key,rec).then(function(t){ppl[id]={id:id,rev:rev,n:rec.n,img:rec.img,o:rec.o};var u={};u["ppl/"+id]=t;u["idx/"+id]=rev;return base.child("raffle/vault").update(u);}).then(function(){return id;});
  }
  function remove(id){delete ppl[id];var u={};u["ppl/"+id]=null;u["idx/"+id]=null;return base.child("raffle/vault").update(u);}

  /* המסך מדווח לניהול אם הוא פתוח, בלי שום פרט על התלמידים */
  var told="";
  function report(){if(!o||o.admin||o.isPreview||!ready||!base)return;var k=state()+(meta?meta.salt:"");if(k===told)return;told=k;base.child("raffle/screens/"+dev).set({ok:!!key,s:meta?meta.salt:"",ts:o.now()}).catch(function(){told="";});}

  /* חלון הקלדת הקוד במסך. נפתח רק כשמבקשים מהניהול */
  function askUi(){
    if(!o||o.admin||o.isPreview)return;var want=state()==="locked"&&askTs&&o.now()-askTs<300000;
    if(!want){if(ov){ov.remove();ov=null;}return;}if(ov)return;
    var val="",busy=false;ov=document.createElement("div");ov.className="vlt";ov.dir="rtl";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","הקלדת קוד");
    ov.innerHTML='<style>.vlt{position:fixed;inset:0;z-index:99999;background:rgba(3,6,20,.94);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.4vmin;font-family:Rubik,Heebo,sans-serif;cursor:auto}.vlt h2{margin:0;font-size:5vmin}.vlt p{margin:0;font-size:2.7vmin;color:#cfd8f5;min-height:1.4em}.vlt output{font-size:6vmin;letter-spacing:.06em;font-variant-numeric:tabular-nums;border:.25vmin solid #dca955;border-radius:1.6vmin;padding:1.2vmin 3vmin;min-width:62vmin;text-align:center;background:#0b1738}.vlt div{display:grid;grid-template-columns:repeat(3,15vmin);gap:1.2vmin}.vlt button{font:600 4vmin Rubik,Heebo,sans-serif;min-height:8vmin;border:0;border-radius:1.4vmin;background:#1c2f66;color:#fff;cursor:pointer}.vlt button.x{font-size:2.6vmin;background:#33405f}</style><h2>הקלד את הקוד מהניהול</h2><output dir="ltr"></output><p aria-live="assertive">16 ספרות. מקלידים פעם אחת בלבד במסך הזה.</p><div dir="ltr">'+[1,2,3,4,5,6,7,8,9].map(function(n){return '<button data-k="'+n+'">'+n+'</button>';}).join("")+'<button class="x" data-k="c">סגור</button><button data-k="0">0</button><button class="x" data-k="b">מחק</button></div>';
    var out=ov.querySelector("output"),msg=ov.querySelector("p");
    function show(){out.textContent=((val+"················").slice(0,16)).replace(/(.{4})(?=.)/g,"$1 ");}
    function press(k){if(busy)return;if(k==="c"){askTs=0;askUi();return;}if(k==="b")val=val.slice(0,-1);else if(val.length<16)val+=k;show();
      if(val.length===16&&k!=="b"){busy=true;msg.textContent="בודק את הקוד";open(val).catch(function(){busy=false;val="";msg.textContent="הקוד לא נכון. נסה שוב";show();});}}
    ov.addEventListener("click",function(e){e.stopPropagation();var k=e.target.getAttribute("data-k");if(k)press(k);});
    ov._key=function(e){if(!ov)return;if(/^\d$/.test(e.key))press(e.key);else if(e.key==="Backspace")press("b");else if(e.key==="Escape")press("c");else return;e.preventDefault();e.stopPropagation();};
    if(!askUi.b){askUi.b=1;document.addEventListener("keydown",function(e){if(ov)ov._key(e);},true);}
    show();(document.fullscreenElement||document.body).appendChild(ov);
  }

  window.LuachVault={
    init:function(x){o=x;try{dev=localStorage.getItem("luach_dev")||"";if(!dev){dev="d"+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);localStorage.setItem("luach_dev",dev);}}catch(e){dev="d0";}},
    connect:function(b){
      base=b;if(!S)return;
      b.child("raffle/vault/meta").on("value",function(s){setMeta(s.val());});
      b.child("raffle/vault/idx").on("value",function(s){idx=s.val()||{};load();});
      if(!o.admin){b.child("raffle/ask").on("value",function(s){askTs=+s.val()||0;askUi();});setInterval(askUi,5000);}
    },
    ask:function(){return base.child("raffle/ask").set(o.now());},
    state:state,salt:function(){return meta?meta.salt:"";},create:create,open:open,code:code,reset:reset,people:people,save:save,remove:remove,
    enc:function(v){return encK(key,v);},dec:function(t){return key?decK(key,t):Promise.reject(new Error("locked"));}
  };
})();
