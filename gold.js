/* לוח הקומה — כיתוב זהב בתלת-ממד. כל אות רונדרה מראש (gold-art-*.js), וכאן השם מורכב מהן:
   האותיות נוחתות אחת אחת, ומדי כמה שניות עובר עליהן ברק. הציור תלוי רק בזמן, כך שכל המסכים זהים. */
(function(){
  "use strict";
  var A=null,img={},PX=300,PAD=.07,TOP=.76,BOT=-.28,GAP=.105,SP=.25;
  function load(){if(A||!window.LUACH_GOLD)return;A=window.LUACH_GOLD;Object.keys(A).forEach(function(c){var i=new Image();i.src="data:image/webp;base64,"+A[c][1];img[c]=i;if(i.decode)i.decode().catch(function(){});});}
  function norm(t){return String(t).replace(/[\u05f3\u2019`]/g,"'").replace(/[\u05f4\u201c\u201d]/g,'"').replace(/[\u05be\u2013\u2014]/g,"-").replace(/[\u0591-\u05bd\u05bf-\u05c7]/g,"");}
  function can(t){load();return !!A&&norm(t).split("").every(function(c){return c===" "||!!A[c];});}
  function width(t){var w=0;t.split("").forEach(function(c){w+=c===" "?SP:A[c][0]-GAP;});return w+GAP;}
  function cl(x){return x<0?0:x>1?1:x;}
  /* lines: שורות. maxW, maxH, maxEm ביחידות vmin; u = כמה פיקסלים יש ב-vmin */
  function make(host,lines,o){
    lines=lines.map(norm);if(!lines.every(can))return null;
    var LH=.74,wide=Math.max.apply(null,lines.map(width)),em=Math.min(o.maxEm,(o.maxW-1)/(wide+2*PAD),o.maxH/(LH*(lines.length-1)+TOP-BOT-.12)),r=Math.min(2,window.devicePixelRatio||1),k=em*o.u*r,cv=document.createElement("canvas"),c=cv.getContext("2d");
    var W=(wide+2*PAD+.2)*em,H=(LH*(lines.length-1)+TOP-BOT)*em;cv.width=Math.round(W*o.u*r);cv.height=Math.round(H*o.u*r);cv.style.cssText="display:block;width:"+W+"vmin;height:"+H+"vmin;margin:"+(-.13*em)+"vmin auto "+(-.1*em)+"vmin";cv.setAttribute("role","img");cv.setAttribute("aria-label",lines.join(" "));host.appendChild(cv);
    var L=[],n=0;lines.forEach(function(t,row){var x=W/em/2+width(t)/2;t.split("").forEach(function(ch){if(ch===" "){x-=SP;return;}var a=A[ch][0];x-=a-GAP/2;L.push({c:ch,x:x-PAD,y:row*LH,w:a+2*PAD,i:n++});x+=GAP/2;});});
    var done="",step=o.step||48,DUR=430,landed=n*step+DUR;
    return {cv:cv,em:em,landed:landed,draw:function(t){
      if(o.still)t=1e6;var ready=L.every(function(g){return img[g.c].complete&&img[g.c].naturalWidth;}),s=o.still?-1:t<landed+200?(-1):((t-landed-200)%5200)/1000,st=t<landed?"m"+t:s>=0&&s<=1?"s"+s:"idle"+ready;
      if(st===done)return;done=st;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingQuality="high";
      L.forEach(function(g){var p=cl((t-g.i*step)/DUR);if(p<=0)return;var q=1-p,z=1+1.5*q*q*q-.10*Math.sin(p*Math.PI)*p,cx=(g.x+g.w/2)*k,cy=(g.y+(TOP-BOT)/2)*k,w=g.w*k*z,h=(TOP-BOT)*k*z;c.globalAlpha=cl(p*2.6);if(img[g.c].naturalWidth)c.drawImage(img[g.c],cx-w/2,cy-h/2,w,h);});
      c.globalAlpha=1;
      if(s>=0&&s<=1){var x=cv.width*(1.25-1.5*s),b=cv.height*.55,gr=c.createLinearGradient(x-b,0,x+b,cv.height*.35);gr.addColorStop(0,"rgba(255,250,225,0)");gr.addColorStop(.5,"rgba(255,250,225,.85)");gr.addColorStop(1,"rgba(255,250,225,0)");c.globalCompositeOperation="source-atop";c.fillStyle=gr;c.fillRect(0,0,cv.width,cv.height);}
    }};
  }
  window.LuachGold={load:load,can:can,make:make};
})();
