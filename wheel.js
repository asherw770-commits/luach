/* לוח הקומה — גלגל ההגרלה. המסגרת, הברק, היתדות והמחוגה רונדרו בתלת-ממד (wheel-art.js);
   כאן מצוירים הפרסים על הגלגל, הסיבוב, המחוגה שקופצת על היתדות והנורות.
   הכול פונקציה של הזווית והזמן, ולכן כל המסכים מראים אותו סיבוב. */
(function(){
  "use strict";
  var U=400,SIZE=1160,CX=580,CY=528,DR=412,TAU=Math.PI*2,BULBS=32;
  function img(src){var i=new Image();i.src=src;return i;}
  function ok(i){return i&&i.complete&&i.naturalWidth>0;}
  function canvas(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c;}
  function shade(hex,k){var n=parseInt(hex.slice(1),16),f=function(v){return Math.round(k<0?v*(1+k):v+(255-v)*k);};return "rgb("+f(n>>16)+","+f(n>>8&255)+","+f(n&255)+")";}

  /* prizes: [{color,src}] */
  function create(cv,prizes){
    var A=window.LUACH_WHEEL_ART||{},art={};Object.keys(A).forEach(function(k){art[k]=img(A[k]);});
    var reps=Math.max(1,Math.round(10/prizes.length)),N=prizes.length*reps,seg=TAU/N,ims=prizes.map(function(p){return img(p.src);});
    cv.width=cv.height=SIZE;
    var g=cv.getContext("2d"),D=canvas(DR*2,DR*2),d=D.getContext("2d"),plain=null,full=null,back=null,smear=[],LV=[.035,.07,.13,.24,.4],K=1,spr=[],baked=false,glow=canvas(64,64);
    (function(){var c=glow.getContext("2d"),r=c.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,"rgba(255,214,140,.95)");r.addColorStop(.3,"rgba(255,170,70,.42)");r.addColorStop(1,"rgba(255,140,40,0)");c.fillStyle=r;c.fillRect(0,0,64,64);})();

    function bake(){
      /* כל פרס: תמונה מוקטנת וצל רך */
      var tn=Math.tan(Math.min(1.1,seg/2));
      spr=ims.map(function(im){if(!ok(im))return null;var as=im.naturalWidth/im.naturalHeight,hh=Math.min(.5,1.8*tn/(1+2*tn*as),.56/as)*U,s=hh/im.naturalHeight,w=im.naturalWidth*s,h=im.naturalHeight*s,P=24,a=canvas(w+P*2,h+P*2),b=canvas(w+P*2,h+P*2),x=a.getContext("2d"),y=b.getContext("2d");
        x.drawImage(im,P,P,w,h);y.shadowColor="rgba(0,0,0,.75)";y.shadowBlur=12;y.shadowOffsetX=2000;y.drawImage(im,P-2000,P,w,h);return {a:a,b:b,w:a.width,h:a.height,r:.87*U-w/2};});
      function face(withArt){
        var c=canvas(DR*2,DR*2),x=c.getContext("2d"),i;x.translate(DR,DR);
        for(i=0;i<N;i++){var p=prizes[i%prizes.length],gr=x.createRadialGradient(0,0,DR*.2,0,0,DR);gr.addColorStop(0,shade(p.color,-.38));gr.addColorStop(.55,p.color);gr.addColorStop(1,shade(p.color,-.12));
          x.beginPath();x.moveTo(0,0);x.arc(0,0,DR,(i-.5)*seg,(i+.5)*seg);x.closePath();x.fillStyle=gr;x.fill();
          /* פס זהב דק בתוך כל שדה */
          x.save();x.clip();x.beginPath();var o=11/Math.sin(seg/2);x.moveTo(Math.cos(i*seg)*Math.max(o,110),Math.sin(i*seg)*Math.max(o,110));x.lineTo(Math.cos((i-.5)*seg)*(DR-54)-Math.sin((i-.5)*seg)*11,Math.sin((i-.5)*seg)*(DR-54)+Math.cos((i-.5)*seg)*11);x.arc(0,0,DR-54,(i-.5)*seg+11/(DR-54),(i+.5)*seg-11/(DR-54));x.closePath();x.strokeStyle="rgba(255,226,160,.5)";x.lineWidth=2;x.stroke();x.restore();}
        for(i=0;i<N;i++){x.save();x.rotate((i+.5)*seg);[[9,"rgba(0,0,0,.35)",2],[7,"#8a5a1c",0],[4,"#f0c874",0],[1.4,"#fff3cf",-.6]].forEach(function(l){x.fillStyle=l[1];x.fillRect(60,l[2]-l[0]/2,DR-60,l[0]);});x.restore();}
        x.beginPath();x.arc(0,0,DR-34,0,TAU);x.lineWidth=36;x.strokeStyle="#141a4a";x.globalAlpha=.9;x.stroke();x.globalAlpha=1;x.beginPath();x.arc(0,0,DR-53,0,TAU);x.lineWidth=3;x.strokeStyle="#e9c06c";x.stroke();
        if(withArt)for(i=0;i<N;i++){var s=spr[i%spr.length];if(!s)continue;x.save();x.rotate(i*seg);x.drawImage(s.a,s.r-s.w/2,-s.h/2);x.restore();}
        return c;}
      plain=face(false);full=face(true);
      /* גרסאות מרוחות מראש לכמה מהירויות: חלק יותר, וציור אחד במקום הרבה */
      smear=LV.map(function(arc){var c=canvas(DR*2,DR*2),x=c.getContext("2d"),n=28;for(var i=0;i<n;i++){x.globalAlpha=1/(i+1);x.setTransform(1,0,0,1,DR,DR);x.rotate(-arc*i/n);x.drawImage(full,-DR,-DR);}return c;});
      back=canvas(SIZE,SIZE);var bx=back.getContext("2d"),sh=bx.createRadialGradient(CX+22,CY+34,430,CX+22,CY+34,580);sh.addColorStop(0,"rgba(0,0,0,.6)");sh.addColorStop(.45,"rgba(0,0,0,.42)");sh.addColorStop(1,"rgba(0,0,0,0)");bx.fillStyle=sh;bx.fillRect(0,0,SIZE,SIZE);baked=true;}

    /* th: זווית ברדיאנים, v: רדיאנים לשנייה, t: אלפיות שנייה, win: 0..1 הדגשת השדה שמול המחוגה */
    function draw(th,v,t,win){
      if(!baked){if(!ims.every(function(i){return i.complete;}))return false;bake();}
      var i,a,x,y,blur=Math.abs(v)/60;
      d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation="source-over";d.globalAlpha=1;d.clearRect(0,0,DR*2,DR*2);
      if(blur>.028){var n=0;while(n<LV.length-1&&LV[n]<blur)n++;d.setTransform(1,0,0,1,DR,DR);d.rotate(th);d.drawImage(smear[n],-DR,-DR);}
      else{
        d.setTransform(1,0,0,1,DR,DR);d.rotate(th);d.drawImage(plain,-DR,-DR);
        for(i=0;i<N;i++){var s=spr[i%spr.length];if(!s)continue;a=th+i*seg;d.setTransform(1,0,0,1,DR+Math.cos(a)*s.r+5,DR+Math.sin(a)*s.r+8);d.rotate(a);d.drawImage(s.b,-s.w/2,-s.h/2);}
        for(i=0;i<N;i++){s=spr[i%spr.length];if(!s)continue;d.setTransform(1,0,0,1,DR,DR);d.rotate(th+i*seg);d.drawImage(s.a,s.r-s.w/2,-s.h/2);}
      }
      d.setTransform(1,0,0,1,0,0);
      if(win>0){var k=Math.round(-th/seg);a=th+k*seg;d.fillStyle="rgba(6,6,24,"+(.62*win)+")";d.beginPath();d.moveTo(DR,DR);d.arc(DR,DR,DR,a+seg/2,a-seg/2+TAU);d.closePath();d.fill();}
      d.globalCompositeOperation="multiply";if(ok(art.shade))d.drawImage(art.shade,0,0,DR*2,DR*2);
      d.globalCompositeOperation="screen";if(ok(art.gloss))d.drawImage(art.gloss,0,0,DR*2,DR*2);
      d.globalCompositeOperation="source-over";

      g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,SIZE,SIZE);g.drawImage(back,0,0);
      g.save();g.beginPath();g.arc(CX,CY,DR-1,0,TAU);g.clip();g.drawImage(D,CX-DR,CY-DR);g.restore();
      /* היתדות לא מסתובבות סביב עצמן, כדי שהאור עליהן יישאר מאותו כיוון */
      if(ok(art.peg)){var pw=.2*U;for(i=0;i<N*3;i++){a=th+(i/3+.5)*seg;x=CX+Math.cos(a)*.93*U;y=CY+Math.sin(a)*.93*U;g.drawImage(art.peg,x-pw/2+.02*U,y-pw/2+.02*U,pw,pw);}}
      if(ok(art.frame))g.drawImage(art.frame,0,0,SIZE,SIZE);
      g.globalCompositeOperation="lighter";
      for(i=0;i<BULBS;i++){a=(i+.5)*TAU/BULBS;var on=win>0?(Math.floor(t/180)+i)%2:(Math.floor(t/110)-i)%4;on=win>0?(on?1:.12):(on===0||on===-0?1:.3);g.globalAlpha=on;g.drawImage(glow,CX+Math.cos(a)*1.125*U-46,CY-Math.sin(a)*1.125*U-46,92,92);}
      g.globalAlpha=1;g.globalCompositeOperation="source-over";
      if(ok(art.pointer)){
        var f=(th/seg*3+.5)%1;if(f<0)f+=1; /* 0 = יתד עברה הרגע, 1 = עומדת לעבור */
        /* אחרי שהיתד משתחררת המחוגה קופצת חזרה ורועדת לפי הזמן שעבר, כמו קפיץ */
        var since=Math.abs(v)>.02?f*seg/3/Math.abs(v):9,def=Math.abs(v)>7?.22+.05*Math.sin(t/9):f>.7?.34*Math.sin((f-.7)/.3*Math.PI/2):.3*Math.exp(-since*16)*Math.cos(since*70);
        g.save();g.translate(CX+1.27*U,CY);g.rotate(-def);g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=16;g.shadowOffsetX=8;g.shadowOffsetY=16;g.drawImage(art.pointer,-.39*U,-.13*U,.5*U,.26*U);g.restore();}
      return true;}

    function hash(n){var x=Math.sin(n*91.7+4.1)*43758.5;return x-Math.floor(x);}
    /* איפה בתוך השדה הגלגל נעצר: 1 = רגע אחרי שעבר יתד ונכנס לשדה, 2 = כמעט הגיע לשדה הבא, 0 = באמצע */
    var STOP=[-.06,-.4,.35];
    /* אף פעם לא אותה עצירה פעמיים ברצף */
    function style(i,salt){var a=0;for(var n=0;n<=i;n++){var h=hash(n+salt*13.7+.5);a=n===0?1+Math.floor(h*2):(a+1+Math.floor(h*2))%3;}return a;}
    function rest(i,p,salt){if(i<0)return .3*seg;return -((p+((i*7+3)%reps)*prizes.length)-STOP[style(i,salt)]-(hash(i+salt)-.5)*.05)*seg;}
    /* פיזיקה: דחיפה קצרה, ואז רק חיכוך, התנגדות אוויר ויתדות שמכופפות את המחוגה. אין כוח שמחזיר אחורה, לכן הגלגל רק מאט עד שהוא עומד.
       מחשבים מהעצירה אחורה בזמן, כך שהגלגל תמיד מגיע בדיוק לפרס שהוגרל. */
    var PUSH=.75,DT=.004,runs={};
    function simulate(S,off,mu){ /* מחזיר כמה הגלגל עבר, ואת המיקום בכל רגע */
      var n=Math.round((S-PUSH)/DT),q=new Float64Array(n+1),x=0,v=0,k;
      for(k=1;k<=n;k++){var f=((off-x/seg)*3+.5)%1;if(f<0)f+=1;var c=f>.7?Math.sin((f-.7)/.3*Math.PI)/(1+v*v):0;v+=(mu*(1+1.6*c)+.13*v+.006*v*v)*DT;x+=v*DT;q[k]=x;}
      return {q:q,n:n,all:x+v*PUSH/2,v:v};}
    function run(i,p,prev,S,salt){
      var key=[i,p,prev,S,salt].join();if(runs[key])return runs[key];
      var a=rest(i-1,prev,salt),b=rest(i,p,salt),off=b/seg,dl=(b-a)%TAU,lo=.02,hi=3,mid,r,want;if(dl<0)dl+=TAU;
      want=dl+TAU*Math.max(1,Math.round((simulate(S,off,(S>9?3.8:5)/S).all-dl)/TAU));
      for(var n=0;n<34;n++){mid=(lo+hi)/2;r=simulate(S,off,mid);if(r.all<want)lo=mid;else hi=mid;}
      r.a=a;r.end=a+want;r.k=want/r.all;r.S=S;return runs[key]=r;}
    /* s: 0..1 מזמן הסיבוב, S: אורך הסיבוב בשניות */
    function angle(i,p,prev,s,S,salt){
      var r=run(i,p,prev,S,salt||0);if(s<=0)return r.a;if(s>=1)return r.end;
      var t=s*S;if(t<PUSH){var z=t/PUSH;return r.a+r.k*r.v*PUSH*(z*z*z-z*z*z*z/2);}
      var k=(S-t)/DT,m=Math.min(r.n-1,Math.floor(k));return r.end-r.k*(r.q[m]+(r.q[m+1]-r.q[m])*Math.min(1,k-m));}
    /* מחשב חלש: ציור ברזולוציה נמוכה יותר */
    function lite(){if(K<1)return;K=.62;cv.width=cv.height=Math.round(SIZE*K);}
    return {draw:draw,lite:lite,angle:angle,seg:seg,slots:N,ticks:function(th){return Math.floor(th/seg*3+.5);},style:style};
  }
  window.LuachWheel={create:create};
})();
