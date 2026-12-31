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
  function fitBox(b){
    var d=b.d,t=d.text||"",min=d.min||30,max=d.max||90,n,i,s=0;
    for(n=1;n<=40;n++){b.pages=n===1?[t]:split(t,n);s=max;
      for(i=0;i<b.pages.length&&s;i++){b.in.innerHTML=page(b,i);s=Math.min(s,best(b,min,Math.max(min,s)));}
      if(s||!d.text)break;}
    if(!s){for(s=min;s>9;s--){b.in.innerHTML=page(b,0);if(fits(b,s))break;}}
    b.fs=s;b.pi=-1;
  }
  /* d: {html:function(text,pageNo), text, min, max}. מרעננים גודל רק כשהמבנה משתנה, לא בכל שנייה */
  function put(b,d,now){
    b.d=d;var probe=d.html(d.text||"",""),sig=probe.replace(/\d/g,"0")+"|"+b.body.clientWidth+"x"+b.body.clientHeight+fontsOk;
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
    c.clock={min:60,max:330,html:function(){return '<div class="nw l ck">'+d.h+':'+d.m+'</div>';}};
    if(e)c.ev={min:24,max:80,html:function(){return e.label?'<div class="s">'+esc(e.label)+'</div><div class="big">'+L(e.value)+'</div>'+(e.sub?'<div class="s2">'+esc(e.sub)+'</div>':''):'<div class="s one">'+esc(e.value)+'</div>';}};
    if(d.raffle!=null)c.raf={min:20,max:70,html:function(){return d.raffle?'<div class="s">הגרלה בעוד</div><div class="big">'+L(d.raffle)+'</div>':'<div class="s one">ההגרלה תכף מתחילה</div>';}};
    if(r.length)c.times={min:22,max:62,html:function(){return r.map(function(x){return '<div class="rw nw"><span>'+x[0]+'</span>'+L(x[1])+'</div>';}).join("");}};
    if(d.hyy)c.hyy={min:33,max:58,text:d.hyy,html:function(t,p){return '<div class="hd">היום יום'+(p?'<i>'+p+'</i>':'')+'</div><div class="tx">'+esc(t)+'</div>';}};
    if(d.story)c.story={min:31,max:46,text:d.story.s||"",html:function(t,p){return '<div class="hd">היום בדברי ימי חב״ד'+(p?'<i>'+p+'</i>':'')+'</div><div class="st">'+esc(d.story.t)+'</div><div class="tx">'+esc(t)+'</div>';}};
    if(d.msgs.length)c.msg={min:31,max:58,text:d.msgs.join("  •  "),html:function(t,p){return '<div class="hd">'+(d.msgs.length>1?'הודעות':'הודעה')+(p?'<i>'+p+'</i>':'')+'</div><div class="tx">'+esc(t).replace(/ +• +/g,'</div><div class="tx sep">')+'</div>';}};
    return c;
  }
  function setPhoto(b,list,now){
    if(!list.length)return;var u=list[Math.floor(now/PHOTO)%list.length];if(b.want===u)return;b.want=u;
    var im=new Image();im.onload=function(){if(b.want!==u)return;var old=b.img;im.className="ph";b.body.appendChild(im);b.img=im;setTimeout(function(){im.classList.add("on");if(old)setTimeout(function(){if(old.parentNode)old.remove();},900);},30);};im.src=u;}

  /* ===== לוח פתקים ===== */
  var GAP=34;
  function len(d,k){return k==="msg"?d.msgs.join(" ").length:k==="hyy"?(d.hyy||"").length:k==="story"?((d.story||{}).s||"").length:0;}
  var NOTES={cols:[
    {x:1376,w:478,k:["date","photo","msg"]},
    {x:560,w:770,k:["clock","hyy","story"]},
    {x:66,w:448,k:["ev","times","raf"]}],
    size:function(k,d,mv){if(mv&&k==='clock')return [300,.5];if(mv&&k==='times')return [190,.25];return {date:[200+(d.omer?80:0),0],photo:[330,1],msg:[150,.35+Math.min(1.6,len(d,k)/110)],clock:[270,.12],hyy:[180,.4+Math.min(3,len(d,k)/160)],story:[170,.4+Math.min(2.4,len(d,k)/170)],ev:[250,1],times:[190,1],raf:[150,.55]}[k];},
    tilt:{date:1.4,photo:-1.6,msg:1.1,clock:-.7,hyy:.6,story:-.6,ev:-1.6,times:1.2,raf:-1.1},pins:{date:"#2b62d9",msg:"#d92f2f",clock:"#d92f2f",hyy:"#1d9a55",story:"#e8a200",ev:"#1f1f27",times:"#d92f2f",raf:"#1f1f27"}};
  function layNotes(have,d){
    /* כשאין אירוע קרוב מסדרים מחדש, כדי שלא יישאר פתק ענק וריק */
    var mv=!have.ev&&!(have.raf&&have.times)&&have.story&&have.hyy,side=have.ev||(have.raf&&have.times)?null:mv?[["date","photo","msg"],["clock","hyy"],["times","raf","story"]]:have.msg?[["date","msg","raf"],["clock","hyy","story"],["photo","times"]]:[["date","times","raf"],["clock","hyy","story"],["photo"]];
    NOTES.cols.forEach(function(c,ci){
      var ks=(side?side[ci]:c.k).filter(function(k){return have[k];}),H=1080-2*66-GAP*(ks.length-1),base=0,gr=0,y=66;
      ks.forEach(function(k){var s=NOTES.size(k,d,mv);base+=s[0];gr+=s[1];});
      ks.forEach(function(k){var s=NOTES.size(k,d,mv),h=gr?s[0]+(H-base)*s[1]/gr:H/ks.length;place(k,c.x,y,c.w,Math.round(h));y+=Math.round(h)+GAP;});
    });
  }
  function place(k,x,y,w,h){var s=boxes[k].el.style;s.left=x+"px";s.top=y+"px";s.width=w+"px";s.height=h+"px";}

  /* ===== 770 ===== הבניין רונדר בתלת־ממד לפי צילומי החזית; המידע בלוחות זכוכית לצידו ===== */
  var HX=930,HW=954,HG=18;
  function layHouse(have,d){
    var rows=[{h:226,g:0,k:[["date",.43],["clock",.57]]}],P=have.photo;
    if(have.ev&&have.raf)rows.push({h:196,g:.1,k:[["ev",.52],["raf",.48]]});
    else if(have.ev||have.raf){rows.push({h:236,g:.35,k:P?[[have.ev?"ev":"raf",.6],["photo",.4]]:[[have.ev?"ev":"raf",1]]});P=false;}
    if(have.hyy)rows.push({h:176,g:.8+Math.min(3,len(d,"hyy")/120),k:[["hyy",1]]});
    if(have.story){rows.push({h:P?230:160,g:.5+Math.min(2.4,len(d,"story")/170),k:P?[["story",.62],["photo",.38]]:[["story",1]]});P=false;}
    if(have.msg){rows.push({h:P?230:104,g:.25+Math.min(1.6,len(d,"msg")/150),k:P?[["msg",.6],["photo",.4]]:[["msg",1]]});P=false;}
    if(P)rows.push({h:300,g:1.5,k:[["photo",1]]});
    var H=1080-2*34-HG*(rows.length-1),b=0,g=0,y=34;rows.forEach(function(r){b+=r.h;g+=r.g;});
    rows.forEach(function(r){var h=Math.round(r.h+(g?(H-b)*r.g/g:0)),x=HX+HW,W=HW-HG*(r.k.length-1);
      r.k.forEach(function(q){var w=Math.round(W*q[1]);x-=w;place(q[0],x,y,w,h);x-=HG;});y+=h+HG;});
    if(have.times)place("times",52,1000,812,58);
  }
  var SKY={},skyNow="",skyTry=0;window.LuachSky=function(k,u){SKY[k]=u;};
  function sky(k){
    if(k===skyNow)return;
    if(SKY[k]){skyNow=k;root.setAttribute("data-sky",k);var u="url("+SKY[k]+")";back.style.backgroundImage=u;stage.style.backgroundImage=u;return;}
    if(Date.now()-skyTry<20000)return;skyTry=Date.now();
    var s=document.createElement("script");s.src="scene-770-"+k+".js";s.onload=function(){skyTry=0;if(root)sky(k);};document.head.appendChild(s);
  }

  /* ===== במה ===== */
  function build(style){
    root.innerHTML="";boxes={};lay="";cur=style;root.className="scene sc-"+style;back=el("div","sc-back",root);skyNow="";skyTry=0;stage=el("div","sc-stage",root);
    ["photo","date","clock","ev","times","raf","hyy","story","msg"].forEach(function(k){
      var e=el("div","bx b-"+k,stage),b={el:e,body:el("div","bd",e),pages:[],sig:""};if(k!=="photo")b.in=el("div","in",b.body);
      if(style==="notes"){e.style.transform="rotate("+NOTES.tilt[k]+"deg)";if(NOTES.pins[k])el("div","pin",e).style.setProperty("--p",NOTES.pins[k]);else el("div","tape",e);}
      if(k==="clock")b.sec=el("div","sb",e).appendChild(document.createElement("i"));
      boxes[k]=b;});
    if(!document.fonts)fontsOk=true;else if(!fontsOk)Promise.all(["40px LuachLevin","40px LuachDigits","700 40px LuachDigits","500 40px LuachFrank","800 40px LuachFrank"].map(function(f){return document.fonts.load(f,"אב12");})).catch(function(){}).then(function(){fontsOk=true;});
    size();
  }
  function size(){if(!stage)return;var W=root.clientWidth,H=root.clientHeight,k=Math.min(W/1920,H/1080);stage.style.transform="translate("+((W-1920*k)/2+dr[0])+"px,"+((H-1080*k)/2+dr[1])+"px) scale("+k+")";}
  window.addEventListener("resize",size);

  function render(host,style,d){
    if(host!==root||style!==cur){root=host;build(style);}
    if(root._w!==root.clientWidth+"x"+root.clientHeight){root._w=root.clientWidth+"x"+root.clientHeight;size();}
    var c=content(d),have={},k;for(k in boxes)have[k]=k==="photo"?!!d.photos.length:!!c[k];
    var key=JSON.stringify([have,len(d,"msg"),len(d,"hyy"),len(d,"story"),!!d.omer]);
    if(key!==lay){lay=key;for(k in boxes)boxes[k].el.hidden=!have[k];(style==="770"?layHouse:layNotes)(have,d);}
    if(style==="770")sky(d.sky||"night");
    for(k in c)put(boxes[k],c[k],d.now);
    stage.style.visibility=fontsOk?"":"hidden";
    if(have.photo)setPhoto(boxes.photo,d.photos,d.now);
    boxes.clock.sec.style.width=d.sec+"%";
  }
  window.LuachScene={has:function(s){return s==="notes"||s==="770";},render:render,drift:function(p){if(p[0]!==dr[0]||p[1]!==dr[1]){dr=p;size();}},clear:function(){if(root){root.innerHTML="";root=stage=null;cur="";}},_b:function(){return boxes;}};
})();
