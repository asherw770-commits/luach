/* לוח הקומה — גלגל ההגרלה. המסגרת, הברק, היתדות והמחוגה רונדרו בתלת-ממד (wheel-art.js);
   כאן מורכבים הפרסים על הגלגל, הסיבוב, המחוגה שקופצת על היתדות והנורות.
   הכול פונקציה של הזווית והזמן, ולכן כל המסכים מראים אותו סיבוב. */
(function(){
  "use strict";
  var U=400,SIZE=1160,CX=580,CY=528,DR=412,TAU=Math.PI*2,BULBS=32;
  function img(src){var i=new Image();i.src=src;return i;}
  function ok(i){return i&&i.complete&&i.naturalWidth>0;}
  function canvas(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c;}
  function shade(hex,k){var n=parseInt(hex.slice(1),16),f=function(v){return Math.round(k<0?v*(1+k):v+(255-v)*k);};return "rgb("+f(n>>16)+","+f(n>>8&255)+","+f(n&255)+")";}

  /* prizes: [{color,src}]. G: כמה פיקסלים לכל יחידה, לפי גודל המסך */
  function create(cv,prizes){
    var A=window.LUACH_WHEEL_ART||{},art={};Object.keys(A).forEach(function(k){art[k]=img(A[k]);});
    var reps=Math.max(1,Math.round(10/prizes.length)),G=1,N=prizes.length*reps,seg=TAU/N,ims=prizes.map(function(p){return img(p.src);});
    /* כל חלק בשכבה משלו. בזמן הסיבוב רק מזיזים שכבות מוכנות ולא מציירים מחדש, ולכן זה חלק גם במחשב חלש */
    function layer(node,x,y,w,h,p){node.style.cssText="position:absolute;left:"+x/SIZE*100+"%;top:"+y/SIZE*100+"%;width:"+w/SIZE*100+"%;height:"+h/SIZE*100+"%;will-change:transform";(p||cv).appendChild(node);return node;}
    var full=null,LV=[.035,.07,.13,.24,.4],spr=[],baked=0,discs=[],ops=[],rot,dim,over,bulbs,bulbsW,ptr,lastB="",dimK=null,lastDim=-1,glow=canvas(92,92);
    (function(){var c=glow.getContext("2d"),r=c.createRadialGradient(46,46,3,46,46,46);r.addColorStop(0,"rgba(255,236,190,1)");r.addColorStop(.16,"rgba(255,205,120,.85)");r.addColorStop(.34,"rgba(255,170,70,.42)");r.addColorStop(1,"rgba(255,140,40,0)");c.fillStyle=r;c.fillRect(0,0,92,92);})();

    function hi(w,h){var c=canvas(Math.round(w*G),Math.round(h*G)),x=c.getContext("2d");x.imageSmoothingQuality="high";x.scale(G,G);c._x=x;return c;}
    function bake(){
      G=Math.max(1,Math.min(2,(cv.clientWidth||SIZE)*(window.devicePixelRatio||1)*1.2/SIZE));
      /* כל פרס: תמונה מוקטנת וצל רך */
      var tn=Math.tan(Math.min(1.1,seg/2));
      spr=ims.map(function(im){if(!ok(im))return null;var as=im.naturalWidth/im.naturalHeight,hh=Math.min(.5,1.8*tn/(1+2*tn*as),.56/as)*U,s=hh/im.naturalHeight,w=im.naturalWidth*s,h=im.naturalHeight*s,P=24,a=hi(w+P*2,h+P*2),b=hi(w+P*2,h+P*2),x=a._x,y=b._x;
        x.drawImage(im,P,P,w,h);y.shadowColor="rgba(0,0,0,.75)";y.shadowBlur=12*G;y.drawImage(im,P,P,w,h);return {a:a,b:b,w:w+P*2,h:h+P*2,r:.87*U-w/2};});
      function face(withArt){
        var c=hi(DR*2,DR*2),x=c._x,i;x.translate(DR,DR);
        for(i=0;i<N;i++){var p=prizes[i%prizes.length],gr=x.createRadialGradient(0,0,DR*.2,0,0,DR);gr.addColorStop(0,shade(p.color,-.38));gr.addColorStop(.55,p.color);gr.addColorStop(1,shade(p.color,-.12));
          x.beginPath();x.moveTo(0,0);x.arc(0,0,DR,(i-.5)*seg,(i+.5)*seg);x.closePath();x.fillStyle=gr;x.fill();
          /* פס זהב דק בתוך כל שדה */
          x.save();x.clip();x.beginPath();var o=11/Math.sin(seg/2);x.moveTo(Math.cos(i*seg)*Math.max(o,110),Math.sin(i*seg)*Math.max(o,110));x.lineTo(Math.cos((i-.5)*seg)*(DR-54)-Math.sin((i-.5)*seg)*11,Math.sin((i-.5)*seg)*(DR-54)+Math.cos((i-.5)*seg)*11);x.arc(0,0,DR-54,(i-.5)*seg+11/(DR-54),(i+.5)*seg-11/(DR-54));x.closePath();x.strokeStyle="rgba(255,226,160,.5)";x.lineWidth=2;x.stroke();x.restore();}
        for(i=0;i<N;i++){x.save();x.rotate((i+.5)*seg);[[9,"rgba(0,0,0,.35)",2],[7,"#8a5a1c",0],[4,"#f0c874",0],[1.4,"#fff3cf",-.6]].forEach(function(l){x.fillStyle=l[1];x.fillRect(60,l[2]-l[0]/2,DR-60,l[0]);});x.restore();}
        x.beginPath();x.arc(0,0,DR-34,0,TAU);x.lineWidth=36;x.strokeStyle="#141a4a";x.globalAlpha=.9;x.stroke();x.globalAlpha=1;x.beginPath();x.arc(0,0,DR-53,0,TAU);x.lineWidth=3;x.strokeStyle="#e9c06c";x.stroke();
        if(withArt)for(i=0;i<N;i++){var s=spr[i%spr.length];if(!s)continue;x.save();x.rotate(i*seg);x.drawImage(s.b,s.r-s.w/2+5,-s.h/2+5,s.w,s.h);x.drawImage(s.a,s.r-s.w/2,-s.h/2,s.w,s.h);x.restore();}
        /* היתדות הן חלק מהגלגל. הברק שלהן במרכז, ולכן לא רואים את האור מסתובב */
        for(i=0;i<N*3;i++){var pa=(i/3+.5)*seg,px=Math.cos(pa)*.93*U,py=Math.sin(pa)*.93*U,g=x.createRadialGradient(px,py,6,px,py,19);g.addColorStop(0,"rgba(0,0,0,.75)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.beginPath();x.arc(px,py,19,0,TAU);x.fill();
          g=x.createRadialGradient(px,py,0,px,py,10.5);g.addColorStop(0,"#ffffff");g.addColorStop(.22,"#fff6e0");g.addColorStop(.5,"#c9b48c");g.addColorStop(.78,"#7d6a4c");g.addColorStop(.92,"#d8c398");g.addColorStop(1,"#3a2f22");x.fillStyle=g;x.beginPath();x.arc(px,py,10.5,0,TAU);x.fill();}
        return c;}
      full=face(true);
    }
    function bake2(){
      var X=CX-DR,Y=CY-DR,Q=DR*2;
      rot=layer(document.createElement("div"),X,Y,Q,Q);rot.style.willChange="transform";
      /* הדגשת השדה שמול המחוגה: שכבה כהה עם חלון אחד, מסתובבת יחד עם הגלגל */
      dim=canvas(Q,Q);(function(){var d=dim.getContext("2d");d.fillStyle="rgb(6,6,24)";d.beginPath();d.moveTo(DR,DR);d.arc(DR,DR,DR,seg/2,TAU-seg/2);d.closePath();d.fill();})();
      dim.style.cssText="position:absolute;inset:0;width:100%;height:100%;opacity:0;z-index:9;will-change:transform,opacity";rot.appendChild(dim);
      /* צל וברק קבועים: כפל והארה, מחושבים מראש לשכבה שקופה אחת */
      over=canvas(Q/2,Q/2);(function(){var n=Q/2,c=over.getContext("2d"),px=function(im,bg){var k=canvas(n,n),z=k.getContext("2d");z.fillStyle=bg;z.fillRect(0,0,n,n);if(ok(im))z.drawImage(im,0,0,n,n);return z.getImageData(0,0,n,n).data;},S=px(art.shade,"#fff"),L=px(art.gloss,"#000"),o=c.createImageData(n,n),D=o.data;
        for(var i=0;i<D.length;i+=4){var x=(i/4)%n-n/2,y=Math.floor(i/4/n)-n/2;if(x*x+y*y>n*n/4)continue;var s=(S[i]+S[i+1]+S[i+2])/765,g=(L[i]+L[i+1]+L[i+2])/765,A=1-s*(1-g);if(A<=0)continue;D[i]=Math.min(255,L[i]/A);D[i+1]=Math.min(255,L[i+1]/A);D[i+2]=Math.min(255,L[i+2]/A);D[i+3]=A*255;}
        c.putImageData(o,0,0);})();
      var org=CX/SIZE*100+"% "+CY/SIZE*100+"%";
      var fr=hi(SIZE,SIZE),fx=fr._x;
      fx.save();fx.beginPath();fx.rect(0,0,SIZE,SIZE);fx.arc(CX,CY,DR,0,TAU,true);fx.clip();var sh=fx.createRadialGradient(CX+22,CY+34,430,CX+22,CY+34,580);sh.addColorStop(0,"rgba(0,0,0,.6)");sh.addColorStop(.45,"rgba(0,0,0,.42)");sh.addColorStop(1,"rgba(0,0,0,0)");fx.fillStyle=sh;fx.fillRect(0,0,SIZE,SIZE);fx.restore();
      fx.drawImage(over,X,Y,Q,Q);if(ok(art.frame))fx.drawImage(art.frame,0,0,SIZE,SIZE);layer(fr,0,0,SIZE,SIZE);
      /* הנורות: הריצה היא סיבוב של אותה תמונה בנורה אחת */
      var lamps=function(f){var c=canvas(SIZE/2,SIZE/2),z=c.getContext("2d");z.scale(.5,.5);for(var i=0;i<BULBS;i++){var a=(i+.5)*TAU/BULBS;z.globalAlpha=f(i);z.drawImage(glow,CX+Math.cos(a)*1.125*U-46,CY-Math.sin(a)*1.125*U-46,92,92);}layer(c,0,0,SIZE,SIZE);c.style.transformOrigin=org;return c;};
      bulbs=lamps(function(i){return i%4?.3:1;});bulbsW=lamps(function(i){return i%2?1:.12;});bulbsW.style.visibility="hidden";
      if(ok(art.pointer)){var pW=.5*U+80,pH=.26*U+80,pw=hi(pW,pH),z=pw._x;z.shadowColor="rgba(0,0,0,.6)";z.shadowBlur=16*G;z.shadowOffsetX=8*G;z.shadowOffsetY=16*G;z.drawImage(art.pointer,40,40,.5*U,.26*U);
        ptr=layer(pw,CX+1.27*U-.39*U-40,CY-.13*U-40,pW,pH);ptr.style.transformOrigin=(.39*U+40)/pW*100+"% "+(.13*U+40)/pH*100+"%";ptr.style.willChange="transform";}
    }
    /* מריחת תנועה: בכל שלב ממצעים את התמונה עם עצמה מסובבת, חמישה ציורים במקום שלושים */
    function smear(arc){var a=full;for(var k=1;k<=5;k++){var c=canvas(DR*2,DR*2),x=c.getContext("2d");x.drawImage(a,0,0,DR*2,DR*2);x.globalAlpha=.5;x.translate(DR,DR);x.rotate(-arc/Math.pow(2,k));x.drawImage(a,-DR,-DR,DR*2,DR*2);a=c;}return a;}
    function ready(){return ims.concat(Object.keys(art).map(function(k){return art[k];})).every(function(i){return i.complete;});}
    /* הכנה בשלבים קצרים, כדי שלא תהיה עצירה אחת ארוכה */
    function step(){
      if(baked>LV.length+1)return false;
      if(!baked){if(!ready())return true;bake();}
      else if(baked===1){bake2();disc(full);}
      else disc(smear(LV[baked-2]));
      baked++;return baked<=LV.length+1;}
    function disc(c){c.style.cssText="position:absolute;inset:0;width:100%;height:100%;opacity:0;will-change:opacity";rot.insertBefore(c,dim);discs.push(c);ops.push(0);}

    function op(e,v){e.style.opacity=v;e.style.visibility=v?"visible":"hidden";}
    /* th: זווית ברדיאנים, v: רדיאנים לשנייה, t: אלפיות שנייה, win: 0..1 הדגשת הזכייה, hot: 0..1 הדגשת השדה שמול המחוגה בזמן ההאטה.
       בזמן הסיבוב לא מצוירת שום תמונה: רק תזוזה ושקיפות של שכבות מוכנות */
    function draw(th,v,t,win,hot){
      if(!baked&&!ready())return false;while(baked<2)step();
      var i,av=Math.abs(v),blur=av/60,top=discs.length-1,L=0,w;
      /* מעבר רציף בין דרגות המריחה, בלי קפיצה */
      while(L<top&&LV[L]<=blur)L++;w=L<top?(blur-(L?LV[L-1]:.008))/(LV[L]-(L?LV[L-1]:.008)):0;w=w<0?0:w>1?1:Math.round(w*50)/50;
      for(i=0;i<=top;i++){var o=i===L?1:i===L+1?w:0;if(ops[i]!==o){ops[i]=o;op(discs[i],o);}}
      rot.style.transform="rotate("+(th%TAU).toFixed(5)+"rad)";
      var k=((Math.round(-th/seg)%N)+N)%N,dm=Math.round(Math.max(.62*win,.5*(hot||0))*100)/100;
      if(k!==dimK){dimK=k;dim.style.transform="rotate("+(k*seg).toFixed(5)+"rad)";}
      if(dm!==lastDim){lastDim=dm;op(dim,dm);}
      var gap=seg/3,sm=Math.max(0,Math.min(1,(blur/gap-.12)/.3));
      var bk=win>0?"w"+Math.floor(t/180)%2:"s"+Math.floor(t/110)%4;
      if(bk!==lastB){var on=win>0;if((lastB.charAt(0)==="w")!==on){bulbs.style.visibility=on?"hidden":"visible";bulbsW.style.visibility=on?"visible":"hidden";}lastB=bk;(on?bulbsW:bulbs).style.transform="rotate("+(-bk.slice(1)*360/BULBS)+"deg)";}
      if(ptr){
        var f=(th/seg*3+.5)%1;if(f<0)f+=1; /* 0 = יתד עברה הרגע, 1 = עומדת לעבור */
        /* אחרי שהיתד משתחררת המחוגה קופצת חזרה ורועדת לפי הזמן שעבר, כמו קפיץ. כשהיתדות מהירות מהעין היא נשענת ורוטטת */
        var since=av>.02?f*gap/av:9,def=f>.7?.34*Math.sin((f-.7)/.3*Math.PI/2):.3*Math.exp(-since*16)*Math.cos(since*70);
        def+=(.21+.03*Math.sin(t/17)-def)*sm;
        ptr.style.transform="rotate("+(-def).toFixed(4)+"rad)";}
      return true;}

    function hash(n){var x=Math.sin(n*91.7+4.1)*43758.5;return x-Math.floor(x);}
    /* איפה בתוך השדה הגלגל נעצר: 1 = רגע אחרי שעבר יתד ונכנס לשדה, 2 = כמעט הגיע לשדה הבא, 0 = באמצע */
    var STOP=[-.06,-.42,.4];
    /* רוב העצירות על הקצה: מחציתן עוברות לשדה ברגע האחרון, והשאר נעצרות רגע לפני שהיו עוברות. בערך אחת מעשר באמצע */
    function style(i,salt){var h=hash(i+salt*13.7+.5);return h<.1?0:h<.62?1:2;}
    function rest(i,p,salt){if(i<0)return .3*seg;return -((p+((i*7+3)%reps)*prizes.length)-STOP[style(i,salt)]-(hash(i+salt)-.5)*.05)*seg;}
    /* פיזיקה: דחיפה קצרה, ואז רק חיכוך, התנגדות אוויר ויתדות שמכופפות את המחוגה. אין כוח שמחזיר אחורה, לכן הגלגל רק מאט עד שהוא עומד.
       מחשבים מהעצירה אחורה בזמן, כך שהגלגל תמיד מגיע בדיוק לפרס שהוגרל. */
    var PUSH=.75,DT=.004,SLOW=.3, /* חיכוך נמוך במהירות זחילה: הגלגל גווע לאט */runs={};
    function simulate(S,off,mu){ /* מחזיר כמה הגלגל עבר, ואת המיקום בכל רגע */
      var n=Math.round((S-PUSH)/DT),q=new Float64Array(n+1),x=0,v=0,k;
      for(k=1;k<=n;k++){var f=((off-x/seg)*3+.5)%1;if(f<0)f+=1;var c=f>.7?Math.sin((f-.7)/.3*Math.PI)/(1+v*v):0;v+=(mu*(1+1.6*c)*(SLOW+(1-SLOW)*Math.min(1,v/2.2))+.13*v+.006*v*v)*DT;x+=v*DT;q[k]=x;}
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
    /* מחשב חלש: מוותרים על ריצוד הנורות */
    function lite(){if(bulbs)bulbs.style.display="none";}
    return {step:step,draw:draw,lite:lite,angle:angle,seg:seg,slots:N,ticks:function(th){return Math.floor(th/seg*3+.5);},style:style};
  }
  window.LuachWheel={create:create};
})();
