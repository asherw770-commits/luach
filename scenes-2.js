/* לוח הקומה — שבע תצוגות: 770, עיתון, ספר, פסים, קולנוע, ספרות ענק, תבליט. כל פונקציית lay מסדרת רק את מה שקיים כרגע. */
(function(){
  "use strict";
  var S=window.LuachScene,col=S.col,row=S.row,place=S.place,len=S.len;
  function W(d,k,per,max){return .4+Math.min(max,len(d,k)/per);}
  function add(k,o){o.x=true;S.add(k,o);}

  /* ===== 770: המידע בתוך החלונות ===== */
  var P=/*PANES*/{"L1":[[209.4,458.0],[560.8,440.7],[560.8,644.7],[209.4,650.7]],"L2":[[209.4,725.3],[560.8,723.8],[560.8,901.7],[209.4,893.4]],"L0":[[310.4,331.7],[448.0,322.2],[448.0,379.3],[310.4,387.6]],"R1":[[1203.3,409.0],[1698.4,384.5],[1698.4,625.4],[1203.3,633.8]],"R2":[[1203.3,720.9],[1698.4,718.7],[1698.4,928.8],[1203.3,917.0]],"R0":[[1343.8,260.0],[1543.2,246.2],[1543.2,313.4],[1343.8,325.4]],"top":[[753.5,291.4],[1072.4,268.8],[1072.4,362.7],[753.5,380.9]],"clock":[[681.0,471.2],[1070.8,454.1],[1070.8,639.3],[681.0,645.7]],"plaque":[[272.9,943.2],[1410.0,979.4],[1410.0,1054.0],[272.9,1006.0]]}/*END*/;
  function mixp(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
  function sub(q,u0,v0,u1,v1){var f=function(u,v){return mixp(mixp(q[0],q[1],u),mixp(q[3],q[2],u),v);};return [f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)];}
  add("770",{sky:true,keys:["photo","date","clock","ev","raf","tks","tlo","tvd","hyy","story","msg"],lim:{hyy:[27,56],story:[25,46],msg:[26,56],ev:[19,46],raf:[19,46],tvd:[19,46],tks:[17,34],tlo:[17,34]},fonts:["500 40px LuachFrank","800 40px LuachFrank"],lay:function(h,d){
    /* החלונות הגדולים: תמונה והודעות משמאל, היום יום ודברי ימי חב״ד מימין. חלון בלי תוכן נשאר חלון */
    [["R",["hyy","story"]],["L",["photo","msg"]]].forEach(function(s){s[1].filter(function(k){return h[k];}).forEach(function(k,i){S.quad(k,P[s[0]+(i+1)]);});});
    S.quad("date",P.top);S.quad("clock",P.clock);
    /* חלונות הגג: סוף זמן ק״ש וכיבוי אורות. הספירות על לוח הברונזה שבחומה */
    if(h.tks)S.quad("tks",P.R0);if(h.tlo)S.quad("tlo",P.L0);
    var a=[["ev",h.raf&&h.tvd?1.35:1.25],["raf",.8],["tvd",1]].filter(function(x){return h[x[0]];}),t=0,u=1;a.forEach(function(x){t+=x[1];});
    a.forEach(function(x){var w=x[1]/t;S.quad(x[0],sub(P.plaque,u-w,0,u,1));u-=w;});
  }});

  /* ===== עיתון ===== */
  add("news",{lim:{story:[31,60]},keys:["tks","tlo","tvd","dl","photo","clock","ev","raf","hyy","story","msg"],fonts:["500 40px LuachFrank","800 40px LuachFrank"],
    deco:'<div class="bsd">בס״ד</div><div class="mast">לוח הקומה</div><i style="top:216px;height:7px;border-top:2px solid;border-bottom:2px solid"></i><i style="top:270px;height:3px;background:currentColor"></i>',
    lay:function(h,d){
      if(h.tks)place("tks",1480,42,380,150);if(h.tlo)place("tlo",60,42,380,150);place("dl",660,224,1200,44);if(h.tvd)place("tvd",60,224,560,44);
      var mr=h.msg&&!h.story,y0=292,y1=1050,r=h.story||h.raf||mr,l=60;
      if(r)col(1430,430,y0,y1,22,[["story",240,W(d,"story",130,4)],[mr?"msg":"-",200,1],["raf",230,h.story||mr?0:.0]],h);
      col(l,430,y0,y1,20,[["clock",206,0],["hyy",190,W(d,"hyy",130,4)],[mr?"-":"msg",150,W(d,"msg",130,2)]],h);
      col(530,r?860:1330,y0,y1,18,[["ev",216,h.photo?0:1],["photo",300,1]],h);
    }});

  /* ===== ספר ===== */
  add("book",{fonts:["40px LuachDavid","700 40px LuachDavid","40px LuachBelle"],
    lay:function(h,d){
      col(1040,736,76,1000,34,[["date",216,h.hyy||h.story||h.msg?0:1],["hyy",150,W(d,"hyy",150,4)],["story",150,W(d,"story",170,3)],["msg",96,W(d,"msg",150,2)]],h);
      place("clock",146,66,716,290);var y=h.ev?540:384;if(h.ev)place("ev",146,378,716,h.photo||h.times||h.raf?144:600);
      if(h.photo)place("photo",150,y+6,h.times||h.raf?400:708,1000-y-6);
      var x=h.photo?580:146,w=h.photo?282:716;col(x,w,y,1000,20,[["times",180,1],["raf",150,h.times?0:1]],h);
    }});

  /* ===== פסים. השעות משמאל והדקות מימין, כך שהשעה נקראת נכון ===== */
  add("stripes",{keys:["photo","hh","mm","date","ev","times","raf","hyy","story","msg","bar"],fonts:["40px LuachSecular"],
    deco:["#fc4f3b;left:1520px;width:400px","#ffb524;left:1140px;width:380px","#fff1d9;left:760px;width:380px","#23a091;left:400px;width:360px","#17304f;left:0;width:400px"].map(function(c){return '<s style="background:'+c+'"></s>';}).join("")+'<u style="top:190px"></u><u style="top:330px"></u>',
    lay:function(h,d){
      place("hh",408,34,700,470);place("mm",1176,34,730,470);place("bar",30,1010,340,34);
      var A=1060,m=h.msg,b=S._b(),c={};
      col(1546,348,530,A,20,[["date",190,h.ev?.2:1],["ev",240,1]],h);
      col(1166,328,530,A,20,[[h.hyy?"hyy":h.story?"story":"photo",200,1]],h);
      if(h.hyy)col(786,328,530,A,20,[["photo",180,h.story?0:1],["story",200,1]],h);else if(h.story)col(786,328,530,A,20,[["photo",200,1]],h);
      col(426,308,530,A,20,[["raf",190,.4],["times",220,1]],h);
      if(m)place("msg",30,60,340,900);
      for(c in b)b[c].el.classList.toggle("dk",c==="msg");
      if(!m&&h.times){place("times",30,530,340,440);b.times.el.classList.add("dk");
        if(h.raf)place("raf",426,530,308,530);else if(h.photo&&h.hyy&&h.story){place("photo",426,530,308,530);place("story",786,530,328,530);}}
    }});

  /* ===== קולנוע: התמונה על כל המסך ===== */
  add("cinema",{keys:["photo","date","clock","ev","times","raf","bar","hyy","story","msg"],fonts:["400 40px LuachHeebo","700 40px LuachHeebo"],full:true,
    lay:function(h,d){
      place("photo",0,0,1920,1080);place("date",1370,28,510,160);if(h.raf)place("raf",40,28,400,140);
      var t=h.hyy||h.story||h.msg,b=t?0:200;place("clock",1210,506+b,670,270);place("bar",0,796+b,1920,8);
      if(h.ev)place("ev",40,540+b,500,240);if(h.times)place("times",h.ev?570:40,672+b,h.ev?620:1100,108);
      if(t)row(40,1840,822,240,44,[["hyy",W(d,"hyy",160,1.1)+.5],["story",W(d,"story",170,1)+.45],["msg",W(d,"msg",120,.8)+.25]],h);
    }});

  /* ===== ספרות ענק. שעות משמאל, דקות מימין ===== */
  add("digits",{keys:["photo","hh","mm","date","ev","times","raf","hyy","story","msg","bar"],fonts:["700 40px LuachKaran","400 40px LuachHeebo","700 40px LuachHeebo"],deco:'<s style="background:#fff;left:540px;width:840px"></s>',
    lay:function(h,d){
      place("hh",24,110,492,860);place("mm",1404,110,492,860);place("bar",30,1022,480,34);
      var top=h.ev||h.photo,one=(h.msg?1:0)+(h.raf?1:0);
      col(572,776,26,1056,18,[["date",150,0],[[["photo",.46],["ev",.54]],h.photo&&!h.ev?330:206,h.hyy||h.story?.2:1],["hyy",150,W(d,"hyy",170,3)],["story",150,W(d,"story",190,2.4)],[[["msg",.56],["raf",.44]],one?110:0,W(d,"msg",150,.9)*.7],["times",96,0]],h);
    }});

  /* ===== תבליט ===== */
  add("relief",{fonts:["400 40px LuachRubik","700 40px LuachRubik"],
    lay:function(h,d){
      place("clock",56,56,900,h.story||h.photo||h.msg?410:968);
      col(1010,854,56,1024,40,[["date",180,h.hyy?0:.6],[[["ev",.62],["raf",.38]],186,h.hyy?0:.6],["hyy",210,1],["times",160,h.hyy?0:.5]],h);
      if(h.story){place("story",(h.photo||h.msg)?476:56,506,(h.photo||h.msg)?480:900,518);col(56,380,506,1024,40,[["photo",220,1],["msg",190,W(d,"msg",140,2)]],h);}
      else row(56,900,506,518,40,[["msg",1],["photo",1.1]],h);
    }});
})();
