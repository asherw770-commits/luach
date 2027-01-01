/* לוח הקומה — הגרלת כרטיסי גירוד למצטיינים.
   בניהול מדביקים שמות ובוחרים פרסים. התוצאות נקבעות ברגע הלחיצה ונשמרות ב-board/raffle/show,
   וכל מסך מצייר את ההצגה לפי השעה המסונכרנת — לכן כמה מסכים רצים יחד, וריענון באמצע ממשיך מאותו מקום. */
(function(){
  "use strict";
  var INTRO=6500,INTRO_CLASS=21500,PACE={normal:21708,fast:10500},HOLD=15*60000,MAX_NAMES=80;
  var ctx=null,setup=null,show=null,admin=false;

  /* ===== פרסים: ציורים מקוריים (לא לוגו של היצרן) וצבע לכל פרס ===== */
  var ART={
    klik:{c:"#2f55ff",f:"#fff",s:'<path d="M62 34h116l8 122H54z" fill="#2f55ff"/><path d="M62 34h116l1 14H61z" fill="#1c35b8"/><path d="M55 144h130l1 12H54z" fill="#1c35b8"/><path d="M70 34l-6 122h22l4-122z" fill="#fff" opacity=".18"/><circle cx="120" cy="92" r="34" fill="#ffd23f"/><g fill="#6b3416"><rect x="99" y="76" width="24" height="18" rx="7" transform="rotate(-14 111 85)"/><rect x="119" y="90" width="24" height="18" rx="7" transform="rotate(12 131 99)"/></g><g fill="#6b3416"><rect x="28" y="150" width="38" height="28" rx="11" transform="rotate(-10 47 164)"/><rect x="74" y="158" width="38" height="28" rx="11"/><rect x="122" y="156" width="38" height="28" rx="11" transform="rotate(8 141 170)"/><rect x="172" y="150" width="38" height="28" rx="11" transform="rotate(-6 191 164)"/></g><g fill="#a8643a"><rect x="35" y="154" width="18" height="5" rx="2.5" transform="rotate(-10 47 164)"/><rect x="81" y="163" width="18" height="5" rx="2.5"/><rect x="130" y="161" width="18" height="5" rx="2.5" transform="rotate(8 141 170)"/><rect x="179" y="155" width="18" height="5" rx="2.5" transform="rotate(-6 191 164)"/></g>'},
    can:{c:"#ff8a00",f:"#20102e",s:'<path d="M80 34q40-12 80 0l8 18v104l-9 16q-39 12-78 0l-9-16V52z" fill="#ff8a00"/><path d="M80 34q40-12 80 0l8 18q-48 13-96 0z" fill="#d5d9e2"/><ellipse cx="120" cy="32" rx="39" ry="8" fill="#f1f3f7"/><path d="M110 30h20v5h-20z" fill="#9aa2b1"/><path d="M72 156q48 13 96 0l-9 16q-39 12-78 0z" fill="#d5d9e2"/><path d="M82 56v98l12 3V59z" fill="#fff" opacity=".35"/><path d="M156 55v100l12-3V52z" fill="#c25500" opacity=".5"/><circle cx="122" cy="106" r="32" fill="#fff"/><circle cx="122" cy="106" r="28" fill="#ff8a00"/><g stroke="#fff" stroke-width="3.5"><path d="M122 80v52M96 106h52M104 88l36 36M140 88l-36 36"/></g><path d="M140 78q18-20 32-8-10 18-32 8z" fill="#1f9d4d"/>'},
    bar:{c:"#f5c400",f:"#241203",s:'<g transform="rotate(-12 120 104)"><rect x="20" y="72" width="118" height="64" rx="5" fill="#5b2a12"/><path d="M20 90h118M20 104h118M20 118h118" stroke="#e2b277" stroke-width="7"/><path d="M20 77q0-5 5-5h113v9H20z" fill="#7a3c1b"/><path d="M112 66l12 9-10 10 12 10-12 10 12 10-10 10 10 11 92 0V66z" fill="#d81e3a"/><path d="M206 66l12 6-8 9 8 9-8 9 8 9-8 9 8 9-8 7-4 3z" fill="#9d1026"/><path d="M118 72h88v10h-88z" fill="#fff" opacity=".28"/><circle cx="165" cy="102" r="20" fill="#fff"/><path d="M165 89v13l9 6" stroke="#d81e3a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'},
    folded:{c:"#6b3d1f",f:"#fff",s:'<g transform="rotate(-9 120 104)"><rect x="30" y="58" width="180" height="92" rx="30" fill="#5a2a12"/><g fill="none" stroke-linecap="round" stroke-width="8"><path d="M46 78q18-14 36 0t36 0 36 0 38 0" stroke="#8a4a24"/><path d="M42 96q18-14 36 0t36 0 36 0 48 0" stroke="#a9653a"/><path d="M42 114q18-14 36 0t36 0 36 0 48 0" stroke="#8a4a24"/><path d="M48 132q18-14 36 0t36 0 36 0 34 0" stroke="#a9653a"/></g><path d="M150 50h52q18 0 18 18v72q0 18-18 18h-52l10-14-10-14 10-13-10-13 10-13-10-14z" fill="#7a34c4"/><path d="M160 58h42q10 0 10 10v4h-50z" fill="#fff" opacity=".3"/></g><g fill="#7a3c1b"><rect x="34" y="166" width="18" height="6" rx="3" transform="rotate(14 43 169)"/><rect x="66" y="176" width="14" height="5" rx="2.5"/><rect x="96" y="170" width="16" height="6" rx="3" transform="rotate(-12 104 173)"/></g>'},
    fingers:{c:"#d3131f",f:"#fff",s:'<g transform="rotate(-8 120 100)"><g fill="#6b3416"><rect x="44" y="30" width="34" height="126" rx="9"/><rect x="82" y="30" width="34" height="126" rx="9"/><rect x="120" y="30" width="34" height="126" rx="9"/><rect x="164" y="22" width="34" height="126" rx="9" transform="rotate(9 181 85)"/></g><g fill="#a8643a"><rect x="50" y="36" width="8" height="60" rx="4"/><rect x="88" y="36" width="8" height="60" rx="4"/><rect x="126" y="36" width="8" height="60" rx="4"/><rect x="171" y="28" width="8" height="60" rx="4" transform="rotate(9 181 85)"/></g><path d="M36 100l12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8 18 8v66q0 8-8 8H44q-8 0-8-8z" fill="#007d76"/><path d="M36 122h126v24H36z" fill="#ffe14d"/><path d="M36 160h126v6q0 8-8 8H44q-8 0-8-8z" fill="#00544f"/></g>'},
    klikC:{c:"#14703a",f:"#fff"},klikB:{c:"#c8202c",f:"#fff"},klikN:{c:"#d8301c",f:"#fff"},sababa:{c:"#0b7a43",f:"#fff"},
    gift:{c:"#b3206f",f:"#fff",s:'<rect x="52" y="82" width="136" height="92" rx="8" fill="#b3206f"/><rect x="42" y="60" width="156" height="32" rx="7" fill="#d93a8c"/><path d="M106 60h28v114h-28z" fill="#ffd23f"/><path d="M120 60q-46-2-44-26 6-18 26-6 14 10 18 32zM120 60q46-2 44-26-6-18-26-6-14 10-18 32z" fill="none" stroke="#ffd23f" stroke-width="12" stroke-linejoin="round"/>'}
  };
  function artFor(n){n=n||"";
    if(/קליק/.test(n))return /נוגט/.test(n)?"klikN":/ביסקו/.test(n)?"klikB":/קורנ/.test(n)?"klikC":"klik";
    if(/סבבה/.test(n))return "sababa";
    if(/פחית|פנטה|קולה|ספרייט|שתי/.test(n))return "can";
    if(/פסק/.test(n))return "bar";
    if(/מקופלת/.test(n))return "folded";
    if(/כי?פ\s?כי?ף|כיף\s?כף|כיפכיף/.test(n))return "fingers";
    return "gift";}
  function svg(key){var ph=(window.LUACH_PRIZE_PHOTOS||{})[key];
    if(ph)return '<svg class="ph" viewBox="0 0 240 200" aria-hidden="true"><image href="'+ph+'" x="2" y="2" width="236" height="196"/></svg>';
    return '<svg viewBox="0 0 240 200" aria-hidden="true">'+((ART[key]||ART.gift).s||ART.gift.s)+'</svg>';}
  var DEF_PRIZES=["קליק","פחית פנטה","פסק זמן","מקופלת","כיף כף"];
  /* פרס גדול (קליק, פחית): אחד על כל 3 שמות, בעיגול למעלה */
  var PER=3;
  function isBig(n){var a=artFor(n);return a==="klik"||a==="klikB"||a==="klikC"||a==="sababa"||a==="can";}
  function newSetup(){return {names:"",at:0,cls:"",pace:"normal",sound:true,prizes:DEF_PRIZES.map(function(n,i){return {id:"p"+i,name:n,qty:0,big:isBig(n)};})};}
  function normSetup(s){var d=newSetup();if(!s||typeof s!=="object")return d;
    return {names:String(s.names||""),at:+s.at||0,cls:String(s.cls||""),pace:PACE[s.pace]?s.pace:"normal",sound:s.sound!==false,
      prizes:s.noPrizes?[]:(Array.isArray(s.prizes)?s.prizes.filter(function(p){return p&&typeof p.name==="string";}).map(function(p,i){return {id:p.id||("p"+i),name:p.name,qty:Math.max(0,p.qty|0),big:typeof p.big==="boolean"?p.big:isBig(p.name)};}):d.prizes)};}

  /* ===== רשימה והגרלה ===== */
  function parseNames(text){
    var lines=String(text||"").split(/\r?\n/);
    if(lines.filter(function(l){return l.trim();}).length===1&&/[,;،]/.test(text))lines=text.split(/[,;،]/);
    /* שמות באותה שורה עם מקף ורווחים ביניהם: "כהן משה - לוי דוד". מקף בלי רווחים (כהן-לוי) נשאר חלק מהשם */
    lines=[].concat.apply([],lines.map(function(l){return l.split(/\s+[-–—־]+(?=\s|$)|^\s*[-–—־]+\s/);}));
    return lines.map(function(l){
      return String(l||"").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,"").replace(/^[\s\-–—•·*●▪✓✔.]+/,"").replace(/^\(?\d{1,3}\s*[.)\-–:]\s*/,"").replace(/^\d{1,3}\s+(?=\D)/,"").replace(/[\s*,;.]+$/,"").replace(/\s+/g," ").trim().slice(0,40);
    }).filter(function(l){return l&&!/^\d+$/.test(l);});
  }
  function lev(a,b){var p=[],i,j,c;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){c=[i];for(j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[b.length];}
  function words(n){return n.replace(/["'\u05f3\u05f4]/g,"").split(/[\s\-\u05be]+/).filter(Boolean);}
  /* מוצא תלמיד ברשימת השיעור לפי כתיב השם: משפחה דומה וגם שם פרטי תואם. אם יש ספק (שניים מתאימים) לא משייכים */
  function findIn(all,name){
    var e=all.indexOf(name);if(e>=0)return e;var w=words(name),best=-1,bs=0,tie=false;
    all.forEach(function(a,i){var v=words(a);if(!v.length||!w.length)return;var L=Math.max(v[0].length,w[0].length),d=lev(v[0],w[0]);if(d>(L>=8?2:L>=5?1:0))return;
      var g=0;v.slice(1).forEach(function(x){w.slice(1).forEach(function(y){if(x===y)g+=2;else if(x.length>2&&y.length>2&&(x.indexOf(y)===0||y.indexOf(x)===0))g+=1;});});
      if(!g)return;var sc=g*10-d;if(sc>bs){bs=sc;best=i;tie=false;}else if(sc===bs)tie=true;});
    return tie?-1:best;}
  function dupes(names){var seen={},d=[];names.forEach(function(n){if(seen["$"+n]===1)d.push(n);seen["$"+n]=(seen["$"+n]||0)+1;});return d;}
  function rnd(n){ /* מספר אקראי הוגן 0..n-1 */
    if(window.crypto&&crypto.getRandomValues){var a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a);}while(a[0]>=lim);return a[0]%n;}
    return Math.floor(Math.random()*n);}
  function stockOf(prizes){var sum=0;for(var i=0;i<prizes.length;i++){if(!prizes[i].qty)return Infinity;sum+=prizes[i].qty;}return sum;}
  /* כמה שמות מקבלים פרס גדול. אם יש רק סוג אחד של פרסים, כולם מקבלים ממנו */
  function bigCount(n,prizes){var b=prizes.filter(function(p){return p.big;}).length;return !b?0:b===prizes.length?n:Math.ceil(n/PER);}
  /* מחזיר לכל שם מספר פרס. כמות 0 = ללא הגבלה. סדר השמות מעורבב, כך שלכולם אותו סיכוי לפרס גדול */
  function draw(count,prizes){
    var left=prizes.map(function(p){return p.qty||Infinity;}),order=[],res=new Array(count),nb=bigCount(count,prizes),i,j,t;
    for(i=0;i<count;i++)order.push(i);
    for(i=count-1;i>0;i--){j=rnd(i+1);t=order[i];order[i]=order[j];order[j]=t;}
    order.forEach(function(who,at){var av=[];left.forEach(function(l,k){if(l>0&&!!prizes[k].big===(at<nb))av.push(k);});var k=av[rnd(av.length)];left[k]--;res[who]=k;});
    return res;}
  function listNames(ps){var a=ps.map(function(p){return p.name.trim();});return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" או "+a[a.length-1];}

  /* ===== זמנים ===== */
  function introMs(){return show&&show.all?INTRO_CLASS:INTRO;}
  function itemMs(){return PACE[show.pace]||PACE.normal;}
  function endOfItems(){return introMs()+show.items.length*itemMs();}
  function elapsed(){return ctx.now()-show.startAt;}
  /* הזוכים נשארים על המסך עד כיבוי אורות. הגרלה שנעשתה מוקדם ביום לא תופסת את הלוח עד הלילה, רק רבע שעה */
  function until(){var o=show.openAt||show.startAt,fin=show.startAt+endOfItems(),lo=ctx.lightsOut(dayStr(o));return lo>o&&lo-o<=2*36e5?Math.max(lo,fin+60000):Math.max(o,fin)+HOLD;}
  function running(){return !!(show&&show.on&&show.items&&show.items.length&&elapsed()>=-15000&&ctx.now()<until());}
  function prizeOf(i){return show.prizes[show.items[i].p]||{name:"",art:"gift"};}

  /* ===== המסך ===== */
  var el=null,raf=0,curKey="",foil=null,conf=null,lastP=0,revealed=-1,bits=[],R={};
  var CSS='\
.rf{position:absolute;inset:0;z-index:55;overflow:hidden;background:#141233;color:#fff;font-family:"Rubik","Heebo",sans-serif;--c:#141233;--f:#fff;direction:rtl}\
.rf[hidden]{display:none}\
.rf-flood{position:absolute;left:50%;top:52%;width:240vmax;height:240vmax;margin:-120vmax 0 0 -120vmax;border-radius:50%;background:var(--c);transform:scale(0)}\
.rf.won .rf-flood{transform:scale(1);transition:transform .75s cubic-bezier(.2,.7,.2,1)}\
.rf-rays{position:absolute;left:50%;top:52%;width:230vmax;height:230vmax;margin:-115vmax 0 0 -115vmax;background:repeating-conic-gradient(rgba(255,255,255,.07) 0 9deg,transparent 9deg 18deg);animation:rfspin 90s linear infinite;will-change:transform}\
.rf.won .rf-rays{background:repeating-conic-gradient(rgba(255,255,255,.17) 0 9deg,transparent 9deg 18deg)}\
@keyframes rfspin{to{transform:rotate(360deg)}}\
.rf-bg{position:absolute;inset:0;background:center/cover no-repeat}\
.rf-scrim,.rf-lamp{position:absolute;inset:0;pointer-events:none;display:none}\
.rf.scene .rf-rays,.rf.scene .rf-flood{display:none}\
.rf.scene .rf-scrim{display:block;background:linear-gradient(90deg,rgba(5,5,18,0) 28%,rgba(5,5,18,.42) 62%,rgba(5,5,18,.42))}\
.rf.scene[data-p=intro] .rf-scrim,.rf.scene[data-p=cls] .rf-scrim,.rf.scene[data-p=fin] .rf-scrim{background:rgba(5,5,18,.62)}\
.rf.scene .rf-lamp{display:block;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse 62% 95% at 27% 50%,var(--c),transparent 74%)}\
.rf.scene.won .rf-lamp{opacity:.72}\
.rf.scene .rf-name,.rf.scene .rf-title,.rf.scene .rf-count,.rf.scene .rf-sub{text-shadow:0 .4vmin 1.8vmin rgba(0,0,0,.75)}\
.rf.scene.won .rf-count,.rf.scene.won .rf-name{color:#fff}\
.rf.scene .rf-pn{background:var(--c);padding:.5vmin 4vmin 1vmin;border-radius:2vmin;box-shadow:0 1.4vmin 4vmin rgba(0,0,0,.5)}\
.rf-page{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center}\
.rf-page.on{display:flex}\
.rf-title{font-weight:800;font-size:15vmin;line-height:1;letter-spacing:-.02em;text-align:center;animation:rfslam .6s cubic-bezier(.2,1.5,.4,1) both}\
.rf-sub{font-size:4.6vmin;font-weight:600;margin-top:3vmin;color:#ffd23f}\
.rf-ct{position:absolute;top:2vmin;left:0;right:0;height:9vmin;line-height:9vmin;text-align:center;font-weight:800;font-size:7vmin;letter-spacing:-.015em;text-shadow:0 .4vmin 1.8vmin rgba(0,0,0,.75)}\
.rf-ct.in{animation:rfslam .5s cubic-bezier(.2,1.4,.4,1) both}\
.rf-wall{position:absolute;inset:0;transition:transform .7s ease}.rf-wall.up{transform:translateY(-5vmin)}\
.rf-kid{position:absolute;left:0;top:0;transform-origin:0 0;opacity:0;transition:transform .9s cubic-bezier(.5,0,.15,1),opacity .35s;will-change:transform,opacity}\
.rf-kid i{display:block;position:absolute;left:0;right:0;top:0;border-radius:1.2vmin;overflow:hidden;background:linear-gradient(180deg,#2b4a86,#0c1a3c);box-shadow:inset 0 0 0 .22vmin rgba(243,207,146,.55),0 .8vmin 2vmin rgba(0,0,0,.45);transition:box-shadow .2s}\
.rf-kid img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0}\
.rf-kid i svg{position:absolute;left:14%;top:14%;width:72%;height:86%;fill:rgba(243,207,146,.4)}\
.rf-kid b{position:absolute;left:-3%;right:-3%;bottom:0;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;line-height:1.08;text-shadow:0 .2vmin .8vmin #000}\
.rf-kid.nm b{inset:0;padding:0 .8vmin;text-shadow:none}\
.rf-kid.on{opacity:1}\
.rf-kid.off{opacity:.13}.rf-kid.gone{opacity:0}\
.rf-kid.lit{z-index:2}\
.rf-face{width:36vmin;height:36vmin;border-radius:50%;overflow:hidden;flex:none;margin-bottom:1.6vmin;background:linear-gradient(180deg,#3a5fa6,#0c1a3c);box-shadow:0 0 0 .6vmin #f3cf92,0 1.4vmin 4vmin rgba(0,0,0,.5)}\
.rf-face:empty{display:none}.rf-face img{width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block}\
.rf-line{display:flex;gap:3vmin;margin-top:6vmin;flex-wrap:wrap;justify-content:center;max-width:94vw}\
.rf-line div{width:21vmin;text-align:center;font-size:2.7vmin;font-weight:600;line-height:1.2;animation:rfdrop .6s cubic-bezier(.2,1.5,.4,1) both}\
.rf-line svg{width:100%;display:block}\
@keyframes rfslam{from{transform:scale(1.7);opacity:0}to{transform:none;opacity:1}}\
@keyframes rfdrop{from{transform:translateY(-60vh) rotate(-20deg);opacity:0}to{transform:none;opacity:1}}\
.rf-count{font-size:3.4vmin;font-weight:600;opacity:.95;transition:color .4s}\
.rf-name{font-weight:800;line-height:1.08;text-align:center;max-width:100%;margin:1vmin 0 3.5vmin;letter-spacing:-.015em;transition:color .4s}\
.rf.won .rf-count,.rf.won .rf-name{color:var(--f)}\
.rf-in .rf-name{animation:rfslam .5s cubic-bezier(.2,1.4,.4,1) both}\
.rf-ticket{position:relative;flex:none;width:62.900vmin;height:88vmin;background:#050f28 center/100% 100% no-repeat;border-radius:1.6vmin;box-shadow:0 3vmin 7vmin rgba(0,0,0,.55);transform:rotate(-2deg)}\
.rf-one .rf-ticket{visibility:hidden}\
.rf-one.rf-tk .rf-ticket{visibility:visible;animation:rfcard .6s cubic-bezier(.2,1.1,.3,1) both}\
@keyframes rfcard{from{transform:translateY(90vh) rotate(24deg)}to{transform:rotate(-2deg)}}\
.rf.won .rf-one .rf-ticket{animation:none;transform:rotate(0) scale(1.05);transition:transform .5s cubic-bezier(.2,1.9,.4,1)}\
.rf-one{flex-direction:row-reverse;gap:3vmin}\
.rf-stage{position:relative;flex:none;width:86vmin;height:100vmin;display:flex;align-items:center;justify-content:center}\
.rf-wheel{position:absolute;left:50%;top:50%;width:105vmin;height:105vmin;transform:translate(-52%,-46%);transform-origin:92% 45.5%;will-change:transform}\
.rf-dark{position:absolute;inset:0;opacity:0;pointer-events:none;background:radial-gradient(circle at 46% 50%,rgba(4,3,16,0) 0 18vmin,rgba(4,3,16,.86) 78vmin)}\
.rf-side{position:relative;z-index:2;width:84vmin;display:flex;flex-direction:column;align-items:center;text-align:center}\
.rf-pic{position:absolute;left:50%;top:75.500%;width:38%;height:25%;transform:translate(-50%,-50%)}\
.rf-pic svg{width:100%;height:100%;display:block;overflow:visible;filter:drop-shadow(0 .6vmin .8vmin rgba(0,0,0,.4))}\
.rf.won .rf-pic svg{transform:scale(1.45);animation:rfpop .7s cubic-bezier(.2,1.9,.4,1)}\
.rf-win{position:absolute;left:14%;right:14%;top:57%;height:36.500%;border-radius:1.4vmin;overflow:hidden}\
.rf-line svg.ph{filter:drop-shadow(0 1vmin 1.2vmin rgba(0,0,0,.35))}\
@keyframes rfpop{0%{transform:scale(1)}35%{transform:scale(1.75) rotate(-7deg)}100%{transform:scale(1.45)}}\
.rf-pn{font-weight:800;line-height:1.1;max-width:100%;color:var(--f);opacity:0;transform:scale(.4)}\
.rf.won .rf-pn{opacity:1;transform:none;transition:transform .55s cubic-bezier(.2,1.9,.4,1),opacity .2s}\
.rf-foil{position:absolute;inset:0;width:100%;height:100%;transition:opacity .3s}\
.rf-coin{position:absolute;width:15vmin;height:15vmin;margin:-7.5vmin 0 0 -7.5vmin;left:0;top:0;opacity:0;transition:opacity .2s;overflow:visible;will-change:transform}\
.rf-coin.on{opacity:1}\
.rf-rail{height:9vmin;margin-top:4.4vmin;display:flex;gap:1.6vmin;align-items:center;justify-content:center;max-width:100%}\
.rf-chip{display:flex;align-items:center;gap:1vmin;background:#141233;color:#fff;border-radius:99px;padding:.7vmin 1vmin .7vmin 2.4vmin;font-size:2.7vmin;font-weight:600;white-space:nowrap}\
.rf-chip svg{width:7vmin;height:5.8vmin}\
.rf-fin{justify-content:flex-start;padding:2.6vmin 3vmin 1.6vmin}\
.rf-now,.rf-ev{position:absolute;top:3.4vmin;font-family:"Heebo","Rubik",sans-serif;color:#fff6dc;font-variant-numeric:tabular-nums;text-shadow:0 .3vmin 1.2vmin rgba(0,0,0,.8);line-height:1.1}\
.rf-now{right:4vmin;font-size:7.4vmin;font-weight:700}\
.rf-ev{left:4vmin;text-align:left;font-size:2.9vmin;font-weight:500}.rf-ev b{display:block;font-size:5vmin;font-weight:700}.rf-ev[hidden]{display:none}\
.rf-fin .rf-title{font-size:6.4vmin;margin-bottom:1.6vmin}\
.rf-grid{flex:1;min-height:0;width:100%;box-sizing:border-box;display:flex;flex-wrap:wrap;justify-content:center;align-content:center}\
.rf-cell{display:flex;flex-direction:column;align-items:center;animation:rfcell .45s cubic-bezier(.2,1.4,.4,1) both}\
.rf-mini{position:relative;flex:none;background:#050f28 center/100% 100% no-repeat;border-radius:.7vmin;box-shadow:0 .8vmin 2vmin rgba(0,0,0,.5)}\
.rf-mini .rf-pic svg{transform:scale(1.55)}\
.rf-cap{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:.5vmin;box-sizing:border-box;text-align:center;line-height:1.12;overflow:hidden}\
@keyframes rfcell{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}\
.rf-cap b{font-weight:700;max-width:100%}\
.rf-cell b,.rf-cell span{display:block;flex:none;max-width:100%;line-height:1.1}\
.rf-cell b{font-weight:800}\
.rf-cell span{color:#f3cf92;font-weight:600;font-size:.72em}\
.rf-conf{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\
.rf-title,.rf-ct,.rf-name,.rf-pn,.rf-count,.rf-kid b,.rf-cap,.rf-chip,.rf-sub{font-family:"RfSuez","Rubik","Heebo",serif;font-weight:400;letter-spacing:0}\
.rf.scene .rf-title,.rf-ct,.rf.scene .rf-name{background:linear-gradient(180deg,#fff6dc 14%,#f7dca0 50%,#dca955 86%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none!important;filter:drop-shadow(0 .35vmin .9vmin rgba(0,0,0,.75))}\
.rf.scene .rf-count{color:#f3cf92!important;font-size:3.8vmin}\
.rf-name span{display:block}\
.rf .au{background:none;-webkit-text-fill-color:currentColor;filter:none!important;animation:none!important}\
.rf-count{display:flex;align-items:center;gap:2.4vmin}.rf-count:before,.rf-count:after{content:"";width:11vmin;height:.3vmin;background:linear-gradient(90deg,transparent,#f3cf92)}.rf-count:before{transform:scaleX(-1)}\
.rf-cap b,.rf-cell b{font-weight:400;color:#fff3d6}\
.rf-chip{background:linear-gradient(180deg,#12245a,#081230);box-shadow:inset 0 0 0 .2vmin rgba(243,207,146,.6);border-radius:1vmin;font-weight:400}\
.rf-kid .rf-sw{position:absolute;inset:0;transform-origin:50% -30%}\
.rf-kid.pop .rf-sw{animation:rfswing 1.5s cubic-bezier(.3,.6,.4,1) both}\
@keyframes rfswing{0%{transform:translateY(-46vh) rotate(-16deg)}30%{transform:translateY(0) rotate(9deg)}50%{transform:rotate(-5.500deg)}68%{transform:rotate(3deg)}84%{transform:rotate(-1.300deg)}100%{transform:none}}\
.rf-kid i,.rf-face i{display:block;position:absolute;inset:-4vmin;border-radius:0;overflow:visible;background:none;box-shadow:none}.rf-kid i canvas,.rf-face i canvas{position:absolute;inset:0;width:100%;height:100%}.rf-kid .gl{position:absolute;inset:-4vmin;background:var(--glw) center/100% 100% no-repeat;opacity:0;transition:opacity .2s}\
.rf-kid b,.rf-face b{position:absolute;left:9%;right:9%;top:72.400%;bottom:auto;height:22.500%;display:flex;align-items:center;justify-content:center;text-align:center;font-family:"RfSuez","Rubik",serif;font-weight:400;line-height:1.02;color:#2c1606;background:none;border:0;padding:0;text-shadow:0 .09em .02em rgba(255,244,205,.75),0 -.03em 0 rgba(0,0,0,.35)}\
.rf-kid b{flex-direction:column}.rf-kid b span{display:block;white-space:nowrap;line-height:1}.rf-kid b .g{font-size:.74em;margin-top:.1em;opacity:.92}\
.rf-kid.nm b{left:6%;right:6%;top:4%;height:92%;border:0;border-radius:0;padding:0}\
.rf-kid .dk{position:absolute;inset:-4vmin;background:var(--dkk) center/100% 100% no-repeat;opacity:0;transition:opacity .25s}.rf-kid.dim .dk{opacity:.72}.rf-kid.lit .gl{opacity:1}\
.rf-face{position:relative;width:30vmin;height:40.800vmin;border-radius:0;overflow:visible;background:none;box-shadow:none;margin-bottom:-1.200vmin;z-index:2}\
.rf-face b{font-size:3vmin}\
.rf-in .rf-face{transform-origin:50% -40%;animation:rfswing 1.5s cubic-bezier(.3,.6,.4,1) both}\
.rf-side.ph .rf-count,.rf-side.ph .rf-rail{display:none}\
.rf.props .rf-name{position:relative;flex:none;width:84vmin;height:40.400vmin;margin:0 0 1vmin;box-sizing:border-box;padding:6vmin 7vmin;display:flex;flex-direction:column;align-items:center;justify-content:center;background:none!important;filter:none!important;isolation:isolate}.rf.props .rf-name:before{content:"";position:absolute;inset:-6vmin;z-index:-1;background:var(--sgn) center/100% 100% no-repeat}\
.rf.props .rf-name span{color:#f7dca0;-webkit-text-fill-color:#f7dca0}\
.rf-bl{position:absolute;inset:0;width:100%!important;height:100%!important;margin:0!important;pointer-events:none}\
.rf.scene.props .rf-pn.au{background:none;box-shadow:none;padding:0;border-radius:0}\
.rf.props .rf-chip{background:var(--plt) center/100% 100% no-repeat;color:#2c1606;border-radius:0;box-shadow:none;padding:1vmin 1.6vmin 1vmin 2.6vmin;text-shadow:0 .08em 0 rgba(255,244,205,.7)}\
@media (orientation:portrait){.rf-one{flex-direction:column;gap:3vmin}.rf-stage{width:96vmin}}\
@media (prefers-reduced-motion:reduce){.rf-rays{animation:none}}';
  var PLT="",COIN='<svg class="rf-coin" viewBox="0 0 100 100"><circle cx="50" cy="57" r="50" fill="rgba(0,0,0,.28)"/><circle cx="50" cy="50" r="48" fill="#c98a12"/><circle cx="50" cy="50" r="44" fill="#ffd23f"/><circle cx="50" cy="50" r="35" fill="none" stroke="#c98a12" stroke-width="3"/><path d="M50 27l6.6 14.2 15.4 1.9-11.4 10.6 3 15.3L50 61.500l-13.600 7.500 3-15.300L28 43.100l15.400-1.900z" fill="#c98a12"/></svg>';
  function q(s){return el.querySelector(s);}
  function build(){
    var st=document.createElement("style"),F=window.LUACH_RAFFLE_FONT,face=function(d,u){return '@font-face{font-family:"RfSuez";font-display:block;src:url(data:font/woff2;base64,'+d+') format("woff2");unicode-range:'+u+'}';};
    st.textContent=(F?face(F.he,"U+0590-05FF,U+FB1D-FB4F")+face(F.la,"U+0020-007E,U+00A0-00FF,U+2010-2026"):"")+CSS;document.head.appendChild(st);
    if(F&&document.fonts&&document.fonts.load)document.fonts.load('40px "RfSuez"',"אב12").catch(function(){});
    el=document.createElement("div");el.className="rf";el.hidden=true;
    el.innerHTML='<div class="rf-bg"></div><div class="rf-flood"></div><div class="rf-rays"></div><div class="rf-scrim"></div><div class="rf-lamp"></div>\
<div class="rf-page rf-intro"><div class="rf-title">הגרלת המצטיינים</div><div class="rf-sub"></div><div class="rf-line"></div></div>\
<div class="rf-page rf-cls"><div class="rf-ct"></div><div class="rf-wall"></div></div>\
<div class="rf-page rf-one"><div class="rf-dark"></div><div class="rf-stage"><div class="rf-wheel"></div><div class="rf-ticket"><div class="rf-pic"></div><div class="rf-win"></div></div></div><div class="rf-side"><div class="rf-face"></div><div class="rf-count"></div><div class="rf-name"></div><div class="rf-pn"></div><div class="rf-rail"></div></div></div>\
<div class="rf-page rf-fin"><div class="rf-now" dir="ltr"></div><div class="rf-ev"><span></span><b dir="ltr"></b></div><div class="rf-title">כל הזוכים</div><div class="rf-grid"></div></div>\
<canvas class="rf-conf" width="1280" height="720"></canvas>';
    if(window.LUACH_RAFFLE_BG){q(".rf-bg").style.backgroundImage='url("'+window.LUACH_RAFFLE_BG+'")';el.classList.add("scene");}
    var card=(window.LUACH_PRIZE_PHOTOS||{}).card;if(card)q(".rf-ticket").style.backgroundImage='url("'+card+'")';
    PR=window.LUACH_RAFFLE_PROPS||null;if(PR){el.classList.add("props");el.style.setProperty("--plq",'url("'+PR.plaque+'")');PLT=PR.plate;trimPlate(function(u){PLT=u;el.style.setProperty("--plt",'url("'+u+'")');});bakeSrc(PR.sign,84,40.4,6,[[0,1.6,2.2,"rgba(0,0,0,.65)"]],function(u){el.style.setProperty("--sgn",'url("'+u+'")');});}
    document.getElementById("display").appendChild(el);
    if(window.LuachGold)LuachGold.load();
    conf=q(".rf-conf").getContext("2d");conf.canvas.style.display="none";
  }
  /* צללים מוכנים מראש: הדפדפן לא צריך לחשב אותם שוב בכל תמונה. sh: [x,y,טשטוש,צבע] ב-vmin */
  function shadowed(im,w,h,m,sh,k,flat){var c=document.createElement("canvas"),x=c.getContext("2d");c.width=Math.round((w+2*m)*k);c.height=Math.round((h+2*m)*k);sh.forEach(function(s){x.shadowColor=s[3];x.shadowBlur=s[2]*2*k;x.shadowOffsetX=s[0]*k;x.shadowOffsetY=s[1]*k;x.drawImage(im,m*k,m*k,w*k,h*k);});x.shadowColor="transparent";x.drawImage(im,m*k,m*k,w*k,h*k);if(flat){x.globalCompositeOperation="source-in";x.fillStyle=flat;x.fillRect(0,0,c.width,c.height);}return c;}
  /* לתמונת הלוחית יש שוליים אפורים, חותכים אותם */
  function trimPlate(f){withImg(PR.plate,function(i){var W=i.naturalWidth,H=i.naturalHeight,c=document.createElement("canvas"),x=c.getContext("2d"),a=4.5,R=9;c.width=W;c.height=H;x.beginPath();x.moveTo(a+R,a);x.arcTo(W-a,a,W-a,H-a,R);x.arcTo(W-a,H-a,a,H-a,R);x.arcTo(a,H-a,a,a,R);x.arcTo(a,a,W-a,a,R);x.closePath();x.clip();x.drawImage(i,0,0);f(c.toDataURL());});}
  function withImg(src,f){var i=new Image();i.onload=function(){f(i);};i.src=src;if(i.complete&&i.naturalWidth){i.onload=null;f(i);}}
  function bakeSrc(src,w,h,m,sh,f,flat){withImg(src,function(i){var c=shadowed(i,w,h,m,sh,Math.min(16,unit()*Math.min(2,window.devicePixelRatio||1)),flat);c.toBlob?c.toBlob(function(b){if(b)f(URL.createObjectURL(b));}):f(c.toDataURL());});}
  /* לוח של תלמיד: לוח, צל ותמונה בציור אחד */
  function plaque(host,w,h,ph,k,nm){
    if(!PR)return;var c=document.createElement("canvas"),M=4;c.width=Math.round((w+2*M)*k);c.height=Math.round((h+2*M)*k);host.appendChild(c);
    withImg(nm?PLT:PR.plaque,function(p){var x=c.getContext("2d");x.drawImage(shadowed(p,w,h,M,[[0,1,1.1,"rgba(0,0,0,.6)"]],k),0,0);if(nm)return;
      var X=(M+w*.105)*k,Y=(M+h*.064)*k,W=w*.79*k,H=h*.612*k;
      withImg(ph||"data:image/svg+xml,"+encodeURIComponent(MAN.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="480" fill="#c99a4e" ')),function(i){
        var iw=i.naturalWidth||400,ih=i.naturalHeight||480,z=ph?Math.max(W/iw,H/ih):Math.min(W*.76/iw,H*.86/ih),sw=ph?W/z:iw,sh=ph?H/z:ih,t=document.createElement("canvas");t.width=Math.max(1,Math.round(ph?W:iw*z));t.height=Math.max(1,Math.round(ph?H:ih*z));t.getContext("2d").drawImage(i,ph?(iw-sw)/2:0,0,sw,sh,0,0,t.width,t.height);
        x.shadowColor="rgba(0,0,0,.75)";x.shadowBlur=1.8*k;x.shadowOffsetY=.3*k;x.drawImage(t,X+(W-t.width)/2,Y+H-t.height);x.shadowColor="transparent";});});}
  /* הגלגל נבנה פעם אחת לכל הגרלה, לפי הפרסים שבה */
  var wheel=null,wheelId="",lastTick=0,lastTickAt=0,used=[];
  function srcOf(key){var ph=(window.LUACH_PRIZE_PHOTOS||{})[key];return ph||"data:image/svg+xml,"+encodeURIComponent(svg("-").replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="400" '));}
  function makeWheel(){
    if(wheelId===show.id)return;wheelId=show.id;wheel=null;used=[];if(!window.LuachWheel)return;
    show.items.forEach(function(it){if(used.indexOf(it.p)<0)used.push(it.p);});
    show.prizes.forEach(function(p,i){if(used.indexOf(i)<0)used.push(i);});used.sort(function(a,b){return a-b;});
    var old=q(".rf-wheel"),cv=document.createElement("div");cv.className="rf-wheel";old.parentNode.replaceChild(cv,old);
    try{wheel=LuachWheel.create(cv,used.map(function(k){var p=show.prizes[k];return {color:(ART[p.art]||ART.gift).c,src:srcOf(p.art)};}));}catch(e){wheel=null;}
  }
  /* שלבי הפריט, כחלק מהזמן שלו: סיבוב, הדגשה, הכרטיס נכנס, גירוד, זכייה */
  var SP0,SP1,OUT0,SC0,SC1,phT=0;
  function phases(T){if(phT===T)return;phT=T;if(T===PACE.normal){/* סיבוב של 14.4 שניות, ואחריו אותם זמנים כמו בפסקול */SP0=795/T;SP1=15233/T;OUT0=16435/T;SC0=17083/T;SC1=18748/T;}else{SP0=.043;SP1=.65;OUT0=.715;SC0=.75;SC1=.84;}}
  function drawWheel(i,u,T,t){
    phases(T);var salt=show.startAt%97,sp=cl((f0(u,T)-SP0)/(SP1-SP0)),dk=q(".rf-dark"),ten=sp>=1?1-cl((f0(u,T)-SP1)/.012):cl((sp-.45)/.5);ten=ten*ten*(3-2*ten);if(weak)ten=0;if(dk._o!==ten){dk._o=ten;dk.style.opacity=ten;dk.style.display=ten?"":"none";}
    /* אחרי העצירה המצלמה נשארת קרובה עוד רגע, ואז מתרחקת */
    var zoom=sp>=1?1-cl((u/T-SP1-.03)/.024):cl((sp-.45)/.5);zoom=zoom*zoom*(3-2*zoom);
    var cv=q(".rf-wheel"),f=u/T,k=cl((f-OUT0)/.05);
    if(!wheel||k>=1){cv.style.display="none";return;}
    cv.style.display="";var e=k*k,enter=i?1:1-Math.pow(1-cl(u/500),3);
    cv.style.transform="translate(-52%,-46%) translateX("+(-(e+1-enter)*110)+"vmin) rotate("+(-e*30)+"deg) scale("+(1+.34*zoom+.012*beat(u,T,sp)*zoom).toFixed(4)+")";
    var S=(SP1-SP0)*T,p=used.indexOf(show.items[i].p),pr=i?used.indexOf(show.items[i-1].p):0;
    function at(x){return wheel.angle(i,p,pr,(x-SP0*T)/S,S/1000,salt);}
    var th=at(u),v=(at(u+8)-at(u-8))/.016;wheel.draw(th,v,t,cl((f-SP1-.01)/.02),sp>.3&&sp<1?cl((2.2-Math.abs(v))/1.4):sp>=1?1:0);
    if(f>SP0&&f<SP1&&ts0>slowAt){var dt=ts0-slowAt;slowAt=ts0;if(dt<400){slowN++;slowSum+=dt;if(slowN===45){if(slowSum/45>34){weak=true;wheel.lite();}slowN=slowSum=0;}}}
    var n=wheel.ticks(th);if(n!==lastTick){if(ts0-lastTickAt>42&&Math.abs(v)>.01){lastTickAt=ts0;var au=audio();if(au)au.tick(1-cl(Math.abs(v)/2.2));}lastTick=n;}
  }
  /* פעימת הלב של הפסקול: המצלמה נושמת איתה */
  function beat(u,T,sp){if(sp<=0||sp>=1||T!==PACE.normal)return 0;var x=(u-SP0*T)/1000-6.4168;if(x<0)return 0;x%=.80209;var g=function(a){return a<0?0:Math.exp(-a*9)*Math.min(1,a*30);};return g(x)+.6*g(x-.152);}
  var clk=0,clkTs=0,clkId="";
  /* שעון שצמוד לקצב המסך ומתיישר לאט לשעון המשותף, כדי שהתנועה לא תרעד */
  function smooth(ts){var e=elapsed(),d=ts-clkTs;if(clkId!==show.id||d<0||d>400)clk=e;else{clk+=d;var x=e-clk;clk=Math.abs(x)>150?e:clk+x*.02;}clkId=show.id;clkTs=ts;return clk;}
  var weak=false,ts0=0,slowAt=0,slowN=0,slowSum=0;
  function f0(u,T){return u/T;}
  function cl(x){return x<0?0:x>1?1:x;}
  function page(cls){el.setAttribute("data-p",cls);["intro","cls","one","fin"].forEach(function(p){q(".rf-"+p).classList.toggle("on",p===cls);});}
  function setColor(p){var a=ART[p.art]||ART.gift;el.style.setProperty("--c",a.c);el.style.setProperty("--f",a.f);}
  function fit(text,big,small){var n=text.length;return n<=9?big:n>=26?small:big-(big-small)*(n-9)/17;}
  /* ===== פתיחה: כל השיעור על המסך, ומתוכו יוצאים המצטיינים. הזמנים לפי התיבות של הניגון ===== */
  var photos={},kids=[],wall=null,MAN='<svg viewBox="0 0 100 120"><path d="M8 46c8-6 16-8 20-8l5-24c1-6 8-9 17-9s16 3 17 9l5 24c4 0 12 2 20 8-10 5-24 7-42 7S18 51 8 46zM29 57c6 1 13 2 21 2s15-1 21-2c0 18-9 31-21 31S29 75 29 57zM4 120c1-20 14-29 32-32 4 5 9 7 14 7s10-2 14-7c18 3 31 12 32 32z"/></svg>';
  var CL_FILL=8200,CL_SCAN=10000,CL_PICK=15000,CL_OUT=18100,CL_HIT=20000;
  function photoOf(n){return photos[words(n).join(" ")]||"";}
  function layout(n,W,H,gap,ratio,cap){var best=null;for(var c=1;c<=n;c++){var rows=Math.ceil(n/c),w=Math.min((W-gap*(c-1))/c,((H-gap*(rows-1))/rows-cap)/ratio);if(!best||w>best.w)best={c:c,rows:rows,w:w};}best.h=best.w*ratio+cap;return best;}
  function place(k,n,L,W,H,top,gap){var r=Math.floor(k/L.c),inRow=Math.min(L.c,n-r*L.c),cc=k-r*L.c,rw=inRow*L.w+(inRow-1)*gap;return {x:(W+rw)/2-(cc+1)*L.w-cc*gap,y:top+(H-(L.rows*L.h+(L.rows-1)*gap))/2+r*(L.h+gap)};}
  function enterClass(){
    page("cls");el.classList.remove("won");
    var u=Math.min(el.clientWidth,el.clientHeight)/100||1,W=el.clientWidth/u,H=el.clientHeight/u,all=show.all,n=all.length,any=all.some(photoOf),ratio=any?1.36:.386,cap=0,gap=n>40?.8:1.2,top=12,L=layout(n,W-5,H-top-2,gap,ratio,cap),m=show.items.length,M=layout(m,W-10,H-top-5,gap*1.8,(L.h)/L.w,0),w=q(".rf-wall");
    w.innerHTML="";kids=[];wall={title:""};if(PR)bakeSrc(any?PR.plaque:PLT,L.w,L.h,4,[[0,0,1.2,"rgba(255,196,84,.9)"]],function(x){w.style.setProperty("--glw",'url("'+x+'")');});if(PR)bakeSrc(any?PR.plaque:PLT,L.w,L.h,4,[],function(x){w.style.setProperty("--dkk",'url("'+x+'")');},"#04040f");
    all.forEach(function(name,k){var d=document.createElement("div"),p=place(k,n,L,W,H-top-2,top,gap),ph=photoOf(name),f=document.createElement("i"),gl=document.createElement("div"),b=document.createElement("b"),sw=document.createElement("div");sw.className="rf-sw";d.className="rf-kid"+(any?"":" nm");
      d.style.width=L.w+"vmin";d.style.height=L.h+"vmin";gl.className="gl";d.appendChild(gl);var won=show.items.some(function(it){return it.c===k;});plaque(f,L.w,L.h,ph,u*Math.min(2,window.devicePixelRatio||1)*(won?Math.min(2,Math.max(1,M.w/L.w)):1),!any);
      surname(name).forEach(function(x,q){if(!x)return;var e=document.createElement("span");e.textContent=x;if(q)e.className="g";b.appendChild(e);});
      sw.appendChild(f);sw.appendChild(b);var dk=document.createElement("div");dk.className="dk";sw.appendChild(dk);d.appendChild(sw);d.style.transform="translate("+p.x+"vmin,"+p.y+"vmin)";w.appendChild(d);
      for(var fs=any?Math.min(4.4,L.h*.112):Math.min(7,L.h*.44);fs>1;fs-=.05){b.style.fontSize=fs+"vmin";var mw=0,mh=0;[].forEach.call(b.children,function(e){mw=Math.max(mw,e.offsetWidth);mh+=e.offsetHeight;});if(mw<=b.clientWidth*.94&&mh<=b.clientHeight*.92)break;}
      kids.push({d:d,home:d.style.transform,st:"",win:-1});});
    /* סדר ההופעה מעורבב אבל קבוע לכל הגרלה, כדי שכל המסכים יראו אותו דבר */
    var o=all.map(function(_,k){return k;}),x=show.startAt%9973+7;function rn(k){x=(x*7919+104729)%1000003;return x%k;}
    for(var i=n-1;i>0;i--){var j=rn(i+1),t=o[i];o[i]=o[j];o[j]=t;}wall.order=o;
    var pk=show.items.map(function(it,i){return i;});for(i=m-1;i>0;i--){j=rn(i+1);t=pk[i];pk[i]=pk[j];pk[j]=t;}wall.pick=pk;wall.scan=[];var last=-1;for(i=0;i<20;i++){var c=rn(n);if(c===last)c=(c+1)%n;wall.scan.push(last=c);}
    show.items.forEach(function(it,i){var p=place(i,m,M,W,H-top-5,top+1,gap*1.8),s=M.w/L.w;var K=kids[it.c];if(!K)return;K.win=i;K.away="translate("+p.x+"vmin,"+p.y+"vmin) scale("+s+")";});
  }
  function drawClass(t){
    var n=kids.length,m=show.items.length,ttl=t<CL_SCAN?"":t<CL_PICK?"מי המצטיינים?":m===1?"המצטיין":"המצטיינים";
    if(wall.up!==(t<CL_SCAN)){wall.up=t<CL_SCAN;q(".rf-wall").classList.toggle("up",wall.up);}
    if(ttl!==wall.title){wall.title=ttl;var h=q(".rf-ct");h.innerHTML="";golds=[];if(ttl&&!gild(h,[ttl],{maxW:120,maxH:13,maxEm:15,step:32},t<CL_SCAN?0:t<CL_PICK?CL_SCAN:CL_PICK))h.textContent=ttl;h.classList.remove("in");void h.offsetWidth;h.classList.add("in");}
    var beat=Math.floor((t-CL_SCAN)/250),hot=t>=CL_SCAN&&t<CL_PICK?wall.scan[beat%20]:-1,hot2=hot>=0?wall.scan[(beat+9)%20]:-1;
    var each=(CL_OUT-CL_PICK-500)/m,shown=Math.floor((t-CL_PICK)/each);
    wall.order.forEach(function(k,at){
      var K=kids[k],c=t<250+at*(CL_FILL-250)/n?"":" on";
      if(c&&t<CL_SCAN)c+=" pop";
      if(t>=CL_SCAN&&t<CL_PICK)c+=k===hot||k===hot2?" lit":" dim";
      else if(t>=CL_PICK){var lit=K.win>=0&&wall.pick.indexOf(K.win)<=shown;c+=lit?" lit":t>=CL_OUT?" gone":" dim";}
      if(c!==K.st){K.st=c;K.d.className=K.d.className.replace(/ (on|pop|dim|off|gone|lit)\b/g,"")+c;}
      var tr=t>=CL_OUT&&K.away?K.away:K.home;if(K.tr!==tr){K.tr=tr;K.d.style.transform=tr;}
    });
    if(t>=CL_HIT&&!wall.hit){wall.hit=1;if(t<CL_HIT+800)burst({art:"klik"});}
  }
  function enterIntro(){
    if(show.all){enterClass();return;}
    var ti=q(".rf-intro .rf-title");ti.innerHTML="";if(!gild(ti,["הגרלת המצטיינים"],{maxW:165,maxH:34,maxEm:36},0))ti.textContent="הגרלת המצטיינים";
    page("intro");el.classList.remove("won");
    q(".rf-sub").textContent=(show.items.length===1?"מצטיין אחד":show.items.length+" מצטיינים")+" · כל אחד מקבל כרטיס";
    var l=q(".rf-line");l.innerHTML="";
    show.prizes.slice(0,7).forEach(function(p,i){var d=document.createElement("div");d.innerHTML=svg(p.art);d.appendChild(document.createTextNode(p.name));d.style.animationDelay=(.5+i*.28)+"s";l.appendChild(d);});
  }
  /* שם של שלוש מילים ומעלה נשבר לשתי שורות: משפחה, ואז השם הפרטי */
  function splitName(n){return n.length<13?[n]:surname(n).filter(Boolean);}
  function surname(n){var w=n.split(" ");if(w.length<2)return [n,""];var c=/^(בן|בר|אבו|אבן|דה|די)$/.test(w[0])&&w.length>2?2:1;return [w.slice(0,c).join(" "),w.slice(c).join(" ")];}
  /* כותרת או שם באותיות זהב. אם יש תו שאין לו אות מוכנה, נשאר כיתוב רגיל */
  var golds=[],PR=null,blb=null;
  /* נורות השלט: הבהוב רץ סביב השם, ומהיר יותר כשיש זכייה */
  function drawBulbs(t){
    if(!blb||!PR)return;var win=el.classList.contains("won"),st=Math.floor(t/(win?110:260))%(win?2:3),k=st+(win?"w":"");if(blb._k===k)return;blb._k=k;
    var c=blb.getContext("2d"),W=blb.width,H=blb.height,R0=W*.03;c.clearRect(0,0,W,H);
    PR.bulbs.forEach(function(b,i){if((bulbAt(b)+(win?0:0))%(win?2:3)!==st)return;var x=b[0]*W,y=b[1]*H,g=c.createRadialGradient(x,y,0,x,y,R0);g.addColorStop(0,"rgba(255,226,160,.95)");g.addColorStop(.35,"rgba(255,176,70,.55)");g.addColorStop(1,"rgba(255,140,40,0)");c.fillStyle=g;c.fillRect(x-R0,y-R0,R0*2,R0*2);});}
  function bulbAt(b){if(b._n===undefined){var B=PR.bulbs.slice().sort(function(p,q){return Math.atan2(p[1]-.5,p[0]-.5)-Math.atan2(q[1]-.5,q[0]-.5);});B.forEach(function(x,i){x._n=i;});}return b._n;}
  function unit(){return Math.min(el.clientWidth||innerWidth,el.clientHeight||innerHeight)/100||1;}
  function gild(host,lines,o,from){o.u=unit();var g=null;try{g=window.LuachGold?LuachGold.make(host,lines,o):null;}catch(e){}host.classList.toggle("au",!!g);if(g){g.from=from||0;golds.push(g);g.draw(0);}return g;}
  function drawGolds(t){golds.forEach(function(g){g.draw(t-g.from);});drawBulbs(t);}
  function enterItem(i){
    var p=prizeOf(i),name=show.items[i].n,one=q(".rf-one");
    page("one");el.classList.remove("won");revealed=-1;lastP=0;
    makeWheel();one.classList.remove("rf-in","rf-tk");void one.offsetWidth;one.classList.add("rf-in");
    var fc=q(".rf-face"),ph=photoOf((show.all||[])[show.items[i].c]||name);fc.innerHTML="";q(".rf-side").classList.toggle("ph",!!ph);if(ph){fc.innerHTML="<i></i>";plaque(fc.firstChild,30,40.8,ph,unit()*Math.min(2,window.devicePixelRatio||1));var fb=document.createElement("b");fb.textContent="מצטיין "+(i+1)+" מתוך "+show.items.length;fc.appendChild(fb);}
    q(".rf-count").textContent="מצטיין "+(i+1)+" מתוך "+show.items.length;
    var nm=q(".rf-name");nm.innerHTML="";nm.style.fontSize="";if(!gild(nm,splitName(name),{maxW:PR?69:84,maxH:PR?27:44,maxEm:PR?25:34},introMs()+i*itemMs()+60))splitName(name).forEach(function(x){var e=document.createElement("span");e.textContent=x;nm.appendChild(e);});nm.style.whiteSpace="nowrap";blb=null;if(PR){blb=document.createElement("canvas");blb.className="rf-bl";var bk=Math.max(1,Math.min(3,unit()*(window.devicePixelRatio||1)/7.6));blb.width=Math.round(640*bk);blb.height=Math.round(308*bk);nm.appendChild(blb);}if(!nm.classList.contains("au"))for(var z=nm.children.length>1?(ph?10.5:13):14.5;z>=5.6;z-=.2){nm.style.fontSize=z+"vmin";if(nm.scrollWidth<=nm.parentNode.clientWidth)break;}if(z<5.6)nm.style.whiteSpace="";
    q(".rf-pic").innerHTML=svg(p.art);q(".rf-win").innerHTML='<canvas class="rf-foil" width="800" height="620"></canvas>'+COIN;
    var pn=q(".rf-pn");pn.innerHTML="";pn.style.fontSize="";if(!gild(pn,[p.name.trim()],{maxW:82,maxH:13.5,maxEm:19},introMs()+(i+SC1)*itemMs())){pn.textContent=p.name;pn.style.fontSize=fit(p.name,11,6.5)+"vmin";}
    foil=q(".rf-foil").getContext("2d");paintFoil();
    var rail=q(".rf-rail");rail.innerHTML="";
    for(var k=Math.max(0,i-2);k<i;k++){var c=document.createElement("div");c.className="rf-chip";c.appendChild(document.createTextNode(show.items[k].n.length>14?show.items[k].n.slice(0,13)+"…":show.items[k].n));c.insertAdjacentHTML("beforeend",svg(prizeOf(k).art));rail.appendChild(c);}
  }
  function enterFinal(){
    page("fin");el.classList.remove("won");
    var ft=q(".rf-fin .rf-title");ft.innerHTML="";if(!gild(ft,["כל הזוכים"],{maxW:120,maxH:13,maxEm:15},endOfItems()))ft.textContent="כל הזוכים";
    var n=show.items.length,g=q(".rf-grid"),u=Math.min(el.clientWidth,el.clientHeight)/100||1,W=g.clientWidth/u-1.2,H=g.clientHeight/u-.6,gap=1.6,best=null;
    /* בוחרים כמה כרטיסים בשורה כך שהכרטיס יהיה הכי גדול שאפשר, עם מקום לשם מתחתיו */
    for(var c=1;c<=n;c++){var rows=Math.ceil(n/c),cw=(W-gap*(c-1))/c,ch=(H-gap*(rows-1))/rows,cap=Math.max(6,Math.min(13,ch*.3)),h=Math.min(ch-cap,(cw-.6)*827/591);if(!best||h>best.h)best={c:c,h:h,cap:cap,cw:Math.min(cw,h*591/827*2)};}
    g.style.gap=gap+"vmin";g.innerHTML="";
    var card=(window.LUACH_PRIZE_PHOTOS||{}).card,rowW=best.c*best.cw+(best.c-1)*gap+.5;g.style.paddingInline=Math.max(0,(W-rowW)/2)+"vmin";
    show.items.forEach(function(it,i){var p=prizeOf(i),d=document.createElement("div");d.className="rf-cell";d.style.width=best.cw+"vmin";d.style.animationDelay=(i*.05)+"s";
      d.innerHTML='<div class="rf-mini"><div class="rf-pic">'+svg(p.art)+'</div></div><div class="rf-cap"><b></b><span></span></div>';
      var m=d.firstChild;m.style.height=best.h+"vmin";m.style.width=best.h*591/827+"vmin";if(card)m.style.backgroundImage='url("'+card+'")';
      d.lastChild.style.height=best.cap+"vmin";d.querySelector("b").textContent=it.n;d.querySelector("span").textContent=p.name.replace(/\s*\(.*\)\s*$/,"")||p.name;g.appendChild(d);});
    /* מקטינים את הכתב עד שכל השמות נכנסים בשלמותם */
    for(var fs=Math.min(4.6,best.cap*.5);fs>1;fs-=.08){g.style.fontSize=fs+"vmin";if(!Array.prototype.some.call(g.children,function(d){var t=d.lastChild;return t.scrollHeight>t.clientHeight||t.scrollWidth>t.clientWidth;}))break;}
  }
  function paintFoil(){
    var W=800,H=620,g=foil.createLinearGradient(0,0,W,H);
    [[0,"#b5803f"],[.25,"#f6dca6"],[.5,"#c99550"],[.75,"#fae6b9"],[1,"#ad7838"]].forEach(function(s){g.addColorStop(s[0],s[1]);});
    foil.globalCompositeOperation="source-over";foil.fillStyle=g;foil.fillRect(0,0,W,H);
    foil.fillStyle="rgba(90,50,10,.14)";
    for(var y=0;y<H+40;y+=40)for(var x=(y/40%2)*20;x<W+40;x+=40){foil.beginPath();foil.moveTo(x,y-8);foil.lineTo(x+8,y);foil.lineTo(x,y+8);foil.lineTo(x-8,y);foil.fill();}
  }
  /* מסלול המטבע: זיגזג מלמעלה למטה. p בין 0 ל-1 */
  function coinAt(p){var L=7,k=p*L,i=Math.floor(k),f=k-i;f=f<.5?2*f*f:1-2*(1-f)*(1-f);return {x:20+760*(i%2?1-f:f),y:30+560*Math.min(1,(i+f)/L)};}
  function scratchTo(p){
    if(p<=lastP)return;
    foil.globalCompositeOperation="destination-out";foil.lineCap="round";foil.lineJoin="round";foil.lineWidth=128;foil.beginPath();
    var a=coinAt(lastP);foil.moveTo(a.x,a.y);var n=Math.max(2,Math.ceil((p-lastP)*140));
    for(var i=1;i<=n;i++){a=coinAt(lastP+(p-lastP)*i/n);foil.lineTo(a.x,a.y);}
    foil.stroke();
    var w=q(".rf-win"),c=q(".rf-coin");c.classList.add("on");c.style.transform="translate("+(a.x/800*45.29).toFixed(2)+"vmin,"+(a.y/620*32.12).toFixed(2)+"vmin) rotate("+Math.round(p*900)+"deg)";
    if(p-lastP<.2){var r=w.getBoundingClientRect(),b=el.getBoundingClientRect();for(var k=0;k<2;k++)bits.push({x:(r.left-b.left+r.width*a.x/800)/b.width*1280,y:(r.top-b.top+r.height*a.y/620)/b.height*720,vx:(Math.random()-.5)*5,vy:-Math.random()*4,g:.32,s:3+Math.random()*5,c:"#e9c98a",r:0,vr:.2,life:50});}
    lastP=p;
  }
  function burst(p){
    var a=ART[p.art]||ART.gift,cs=["#ffd23f","#fff",a.f==="#fff"?"#ff7ab8":"#d81e3a","#fff4da","#59e0c5"];
    for(var i=0;i<150;i++){var side=i%2;bits.push({x:side?-10:1290,y:520+Math.random()*120,vx:(side?1:-1)*(5+Math.random()*15),vy:-(9+Math.random()*15),g:.36,s:7+Math.random()*10,c:cs[i%cs.length],r:Math.random()*6,vr:(Math.random()-.5)*.4,life:190});}
  }
  function drawBits(k){
    if(!bits.length){if(conf._d){conf.clearRect(0,0,1280,720);conf._d=false;conf.canvas.style.display="none";}return;}
    if(!conf._d){conf.canvas.style.display="";var cw=Math.max(1280,Math.min(2560,Math.round(el.clientWidth*(window.devicePixelRatio||1))));if(conf.canvas.width!==cw){conf.canvas.width=cw;conf.canvas.height=Math.round(cw*9/16);conf.setTransform(cw/1280,0,0,cw/1280,0,0);}}
    conf._d=true;conf.clearRect(0,0,1280,720);
    bits=bits.filter(function(b){b.life-=k;b.vy+=b.g*k;b.vx*=Math.pow(.985,k);b.x+=b.vx*k;b.y+=b.vy*k;b.r+=b.vr*k;if(b.life<=0||b.y>760)return false;conf.save();conf.translate(b.x,b.y);conf.rotate(b.r);conf.fillStyle=b.c;conf.fillRect(-b.s/2,-b.s/3,b.s,b.s*.66);conf.restore();return true;});
  }

  var lastFrame=0;
  function frame(ts){
    raf=requestAnimationFrame(frame);
    if(!show||!show.items)return;
    var k=Math.min(4,lastFrame?(ts-lastFrame)/16.7:1);lastFrame=ts;
    var t=smooth(ts),T=itemMs(),end=endOfItems(),key,i=-1;phases(T);
    if(t<introMs())key="intro";else if(t>=end)key="fin";else{i=Math.floor((t-introMs())/T);key="i"+i;}
    key=show.id+key;
    if(key!==curKey){
      curKey=key;R={};golds=[];
      if(i>=0)enterItem(i);else if(t>=end){enterFinal();hush();if(t-end<1500){burst({art:"klik"});}}else{enterIntro();hush();}
    }
    if(i<0&&t<end){if(show.all)drawClass(t);/* מכינים את הגלגל בזמן הפתיחה, שלב קטן בכל פעם */if(t>1200&&ts-(R.wp||0)>350){R.wp=ts;makeWheel();if(wheel)wheel.step();}}
    drawGolds(t);
    if(i>=0){
      var u=t-introMs()-i*T,s0=T*SC0,s1=T*SC1;ts0=ts;drawWheel(i,u,T,t);
      if(u>=T*(OUT0+.02)&&!R.tk){R.tk=1;q(".rf-one").classList.add("rf-tk");if(u<T*(OUT0+.08)){var wa=audio();if(wa)wa.whoosh();}}
      if(u>=s0&&!R.snd){R.snd=1;if(u<s0+500){var sa=audio();if(sa)sa.scratch((s1-u)/1000);}}
      if(u>=s0)scratchTo(Math.min(1,(u-s0)/(s1-s0)));
      if(u>=s1&&revealed!==i){
        revealed=i;var p=prizeOf(i);setColor(p);el.classList.add("won");q(".rf-foil").style.opacity=0;q(".rf-coin").classList.remove("on");
        if(u<s1+1000){burst(p);cue("win"+(1+i%3),(u-s1)/1000);}
      }
    }
    /* פסקול: כל קטע מתחיל מהנקודה הנכונה גם אם המסך נכנס באמצע */
    if(t<introMs())once(show.all?"introC":"intro",t/1000);
    else if(i<0)once("end",(t-end)/1000);
    else{var uu=t-introMs()-i*T,fast=show.pace==="fast";if(uu>=SP0*T&&uu<SP1*T)once((fast?"fast":"bed")+(i%2?"B":"A"),(uu-SP0*T)/1000);else if(uu>=SP1*T&&uu<SC1*T-200)once(fast?"hitF":"hit",(uu-SP1*T)/1000);}
    drawBits(k);
  }
  /* נקרא 4 פעמים בשנייה מהלוח. מחזיר true כשההגרלה תופסת את המסך */
  function sync(blocked){
    if(!ctx||admin)return false;
    showCountdown();if(!blocked)autoStart();
    if(!el&&(running()||countdown(ctx.now())!=null))build();
    var on=!blocked&&running()&&elapsed()>=0;if(!blocked&&running()&&elapsed()<endOfItems())audio();
    if(on&&el&&elapsed()>=endOfItems())strip();
    if(on){if(!el)build();if(el.hidden){el.hidden=false;curKey="";lastFrame=0;bits=[];raf=requestAnimationFrame(frame);}}
    else if(el&&!el.hidden){el.hidden=true;cancelAnimationFrame(raf);bits=[];curKey="";hush();}
    return on;
  }

  /* בזמן שהזוכים מוצגים ממשיכים לראות שעה, הפקדת טלפונים וכיבוי אורות */
  function strip(){var d=new Date(ctx.now()),z=function(n){return (n<10?"0":"")+n;},h=z(d.getHours())+":"+z(d.getMinutes()),a=q(".rf-now"),b=q(".rf-ev"),e=ctx.event();if(a.textContent!==h)a.textContent=h;
    b.hidden=!e;if(!e)return;var l=e.label||e.value,v=e.label?e.value:"";if(b.children[0].textContent!==l)b.children[0].textContent=l;if(b.children[1].textContent!==v)b.children[1].textContent=v;}

  /* ===== ספירה לאחור ביום שסומן ===== */
  var next=null;
  function at(date,time){var d=/^(\d{4})-(\d\d)-(\d\d)$/.exec(date||""),t=/^(\d\d):(\d\d)$/.exec(time||"");return d&&t?new Date(+d[1],d[2]-1,+d[3],+t[1],+t[2]).getTime():0;}
  /* ההגרלה תמיד 20 דקות לפני כיבוי אורות של אותו יום. אם שעת הכיבוי משתנה, גם ההגרלה זזה */
  var BEFORE=20*60000,LATE=10*60000;
  function drawAt(date){var lo=ctx.lightsOut(date);return lo?lo-BEFORE:0;}
  function hm(ms){var d=new Date(ms),z=function(n){return (n<10?"0":"")+n;};return z(d.getHours())+":"+z(d.getMinutes());}
  /* רשימה שכבר הוגרלה לא תוגרל שוב לבד. צריך להדביק רשימה חדשה או לאשר את הקיימת */
  function stale(){return !!(rawShow&&rawShow.startAt&&(setup.at||0)<=rawShow.startAt);}
  /* כשמגיעה השעה, המסך עצמו מתחיל את ההגרלה. אם יש כמה מסכים, רק אחד מצליח */
  var autoAt=0,autoBusy=false,gotShow=false;
  function autoStart(){
    if(autoBusy||admin||ctx.isPreview||!next||!next.on||!ctx.base()||!ctx.connected()||!gotShow||!rawSetup||vs()!=="open")return;
    var T=drawAt(next.date),now=ctx.now();if(!T||now<T||now>T+LATE||now-autoAt<4000||(rawShow&&rawShow.startAt>=T-18e5)||stale()||problem())return;
    autoAt=now;autoBusy=true;
    make().then(function(s){return ctx.base().child("raffle/show").transaction(function(cur){return cur&&cur.startAt>=T-18e5?undefined:s;});}).catch(function(){}).then(function(){autoBusy=false;});
  }
  /* מה להציג עכשיו: מחרוזת זמן, "" כשהשעה הגיעה, או null כשאין מה להציג */
  function countdown(now){
    if(!next||!next.on)return null;var T=drawAt(next.date),F=at(next.date,"09:00");
    if(!T||!F||now<F||now>T+LATE||F>=T)return null;
    if(rawSetup&&stale()&&!running())return null; /* הרשימה כבר הוגרלה ידנית, אז אין למה לספור */
    if(show&&show.startAt>=T-18e5&&show.startAt<=now)return null; /* ההגרלה כבר התחילה */
    if(now>=T)return "";
    var s=Math.ceil((T-now)/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),z=function(n){return (n<10?"0":"")+n;};
    return (h?h+":"+z(m):m)+":"+z(s%60);}
  var cds=null;
  function showCountdown(){
    var c=countdown(ctx.now());if(!cds){if(c===null)return;cds=[];
      Array.prototype.forEach.call(document.querySelectorAll(".top-end,.rich-top-end"),function(b){var d=document.createElement("div");d.className="zman rf-cd";d.hidden=true;
        d.innerHTML='<span class="ic"><svg viewBox="0 0 24 24"><path d="M4 10h16v10H4zM3 6.500h18V10H3zM12 6.500V20M12 6.500C8 6.500 7 3 9.200 3 11 3 12 6.500 12 6.500S13 3 14.800 3C17 3 16 6.500 12 6.500z"/></svg></span><span></span><b dir="ltr"></b>';b.appendChild(d);cds.push(d);});}
    cds.forEach(function(d){d.hidden=c===null;if(c===null)return;var a=d.children[1],b=d.children[2],t=c?"הגרלה בעוד":"ההגרלה תכף מתחילה";if(a.textContent!==t)a.textContent=t;if(b.textContent!==c)b.textContent=c;b.hidden=!c;});}
  function saveNext(){if(!ctx.base())return;ctx.base().child("raffle/next").set(next).catch(function(){ctx.toast("לא נשמר. בדוק את החיבור");});nextInfo();}
  function dayStr(ms){var d=new Date(ms),z=function(n){return (n<10?"0":"")+n;};return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate());}
  function fillNext(){if(!$("raDay"))return;var n=next||{},e=$("raDay");$("raOn").checked=!!n.on;if(document.activeElement!==e)e.value=n.date||"";nextInfo();}
  function readNext(){next={on:$("raOn").checked,date:$("raDay").value};}
  function nextInfo(){var e=$("raNextI");if(!e)return;var n=next||{},T=n.date?drawAt(n.date):0,F=at(n.date,"09:00"),now=ctx.now(),t,w="",ok=false;
    if(!n.on)t="בחר יום, והלוח יספור לאחור מ-9:00. ההגרלה מתחילה לבד 20 דקות לפני כיבוי אורות.";
    else if(!n.date)t="בחר יום";
    else if(!T||F>=T)t="אין שעת כיבוי אורות מתאימה ליום הזה. בדוק אותה בלשונית זמנים";
    else if(rawShow&&rawShow.startAt>=T-18e5)t="ההגרלה של היום הזה כבר נעשתה. בחר יום חדש";
    else if(now>T+LATE)t="היום הזה עבר. בחר יום חדש";
    else{t="ההגרלה תתחיל לבד ב"+new Date(T).toLocaleDateString("he-IL",{weekday:"long",day:"numeric",month:"numeric"})+" ב-"+hm(T)+", 20 דקות לפני כיבוי אורות ("+hm(T+BEFORE)+"). "+(now>=F?"הספירה מופיעה עכשיו על הלוח.":"הספירה תופיע על הלוח באותו יום מ-9:00.");
      var so=screenOpen(),p=problem();if(p)w="כדי שתתחיל לבד: "+p+".";else if(stale())w="הרשימה הזאת כבר הוגרלה. הדבק רשימה חדשה, או אשר אותה שוב.";else if(so===false)w="המסך עוד לא נפתח עם הקוד, ובלי זה ההגרלה לא תתחיל לבד.";else ok=true;}
    if(e.textContent!==t)e.textContent=t;var x=$("raNextW");if(x.textContent!==w)x.textContent=w;x.hidden=!w;$("raSame").hidden=!(w&&stale()&&!problem());}

  /* הדפדפן חוסם קול עד שלוחצים פעם אחת במסך; המסך מדווח לניהול אם הקול באמת פועל */
  var snd=null,told="",audioState=null,testAt=0;
  function sound(){if(ctx.isPreview||!window.LuachSound)return null;try{if(!snd){snd=LuachSound.create();["pointerdown","keydown"].forEach(function(e){document.addEventListener(e,function(){snd.resume().then(tell);},true);});}}catch(e){return null;}if(!snd.running())snd.resume();return snd;}
  function audio(){if(!show||!show.sound)return null;var s=sound();if(!s)return null;s.prep();if(show.id!==told&&elapsed()>1500){told=show.id;tell();}return s.running()?s:null;}
  function tell(){if(!snd||admin||ctx.isPreview||!ctx.base())return;ctx.base().child("raffle/audio").set({ok:snd.running(),ts:ctx.now()}).catch(function(){});}
  function cue(n,from){var s=audio();return !!s&&s.play(n,from);}
  function once(n,from){if(!R["c"+n]&&cue(n,from))R["c"+n]=1;}
  function hush(){if(snd)snd.stop();}
  function soundTest(ts){if(!ts||ts===testAt||ctx.now()-ts>15000)return;testAt=ts;var s=sound();if(!s)return;s.prep();var n=0,iv=setInterval(function(){if(s.running()&&s.ready("win1")){s.play("win1",0);n=99;}if(++n>12){clearInterval(iv);tell();}},250);}

  /* ===== ניהול ===== */
  var saveT=null,dirty=false;
  function $(id){return document.getElementById(id);}
  function saveSetup(){dirty=true;clearTimeout(saveT);saveT=setTimeout(flushSetup,500);refresh();}
  /* שמות נשמרים בענן רק מוצפנים. בלי קוד פתוח, שאר ההגדרות נשמרות והשמות נשארים במכשיר */
  function vs(){return window.LuachVault?LuachVault.state():"unsupported";}
  function flushSetup(){clearTimeout(saveT);if(!ctx.base())return Promise.resolve();
    if(vs()==="open")return LuachVault.enc({names:setup.names}).then(putSetup,function(){ctx.toast("לא נשמר. נסה שוב");});return putSetup(setup.x||null);}
  function putSetup(x){setup.x=x;var s={x:x,at:setup.at||0,pace:setup.pace,sound:setup.sound,prizes:setup.prizes,noPrizes:!setup.prizes.length};return ctx.base().child("raffle/setup").set(s).then(function(){dirty=false;}).catch(function(){ctx.toast("לא נשמר. בדוק את החיבור");});}
  var BLOCKED="הדפדפן במסך חוסם קול. לחץ פעם אחת עם העכבר על המסך עצמו ונסה שוב";
  function finished(){return !!(show&&show.items)&&(!show.on||elapsed()>=endOfItems());}
  function drawingNow(){return running()&&elapsed()<endOfItems();}
  function problem(){
    var v=vs();if(v==="unsupported")return "הדפדפן הזה לא תומך בהצפנה. פתח את הניהול בדפדפן מעודכן";if(v==="loading")return "מתחבר ללוח";if(v==="none")return "צור קודם קוד, תחת תלמידי השיעור";if(v==="locked")return "הקלד קודם את הקוד, תחת תלמידי השיעור";
    var n=parseNames(setup.names).length,pr=setup.prizes.filter(function(p){return p.name.trim();});
    if(!n)return "הדבק קודם את רשימת השמות";
    if(n>MAX_NAMES)return "אפשר עד "+MAX_NAMES+" שמות בהגרלה אחת";
    if(!pr.length)return "הוסף לפחות פרס אחד";
    var nb=bigCount(n,pr),B=pr.filter(function(p){return p.big;}),S=pr.filter(function(p){return !p.big;});
    if(nb&&stockOf(B)<nb)return "צריך "+nb+" פרסים גדולים ("+listNames(B)+") ויש "+stockOf(B)+". הגדל כמות או השאר ריק";
    if(n-nb&&stockOf(S)<n-nb)return "צריך "+(n-nb)+" פרסים קטנים ("+listNames(S)+") ויש "+stockOf(S)+". הגדל כמות או השאר ריק";
    return "";}
  function classNames(){var seen={};return LuachVault.people().map(function(p){return p.n;}).filter(function(n){if(seen["$"+n])return false;return seen["$"+n]=true;}).slice(0,MAX_NAMES);}
  function start(){
    var why=problem();if(why){ctx.toast(why);return;}
    if(!ctx.base()||!ctx.connected()){ctx.toast("אין חיבור ללוח. נסה שוב בעוד רגע");return;}
    var n=parseNames(setup.names).length,ask=["להתחיל עכשיו על המסך הגרלה "+(n===1?"לשם אחד":"ל-"+n+" שמות")+"?"];
    if(show&&show.items&&givenCount()<show.items.length)ask.push("ההגרלה הקודמת עוד לא סומנה כמחולקת עד הסוף, והחדשה תחליף אותה.");
    if(screenOpen()===false)ask.push("הקוד עוד לא הוקלד במסך, ולכן לא יופיעו בו שמות ותמונות.");
    if(!confirm(ask.join("\n\n")))return;
    flushSetup();
    make().then(function(s){return ctx.base().child("raffle/show").set(s);}).then(function(){ctx.toast(ctx.blocked()?"ההגרלה התחילה, אבל המסך כבוי עכשיו":"ההגרלה עולה על המסך");}).catch(function(){ctx.toast("ההגרלה לא נשלחה. נסה שוב");});
  }
  /* מגריל, ומחזיר את ההגרלה מוכנה לשליחה עם השמות מוצפנים */
  function make(){
    var names=parseNames(setup.names),pr=setup.prizes.filter(function(p){return p.name.trim();}),res=draw(names.length,pr);
    var s={id:"r"+Date.now().toString(36)+rnd(1e6).toString(36),on:true,startAt:ctx.now()+1500,pace:setup.pace,sound:setup.sound,
      prizes:pr.map(function(p){return {name:p.name.trim(),art:artFor(p.name)};}),items:names.map(function(n,i){return {n:n,p:res[i]};})};
    var all=classNames();
    if(all.length){s.items.forEach(function(it){var k=findIn(all,it.n);if(k<0||s.items.some(function(o){return o!==it&&o.c===k;}))k=all.push(it.n)-1;it.c=k;});s.all=all;}
    return LuachVault.enc({n:names,c:s.all?s.items.map(function(it){return it.c;}):null,all:s.all||null}).then(function(x){
      s.x=x;s.openAt=s.startAt;delete s.all;s.items=s.items.map(function(it){return {p:it.p};});return s;});
  }
  function upd(o,msg){return ctx.base().child("raffle/show").update(o).then(function(){ctx.toast(msg);}).catch(function(){ctx.toast("לא נשלח. בדוק את החיבור");});}
  function givenCount(){var g=(show&&show.given)||{};return Object.keys(g).filter(function(k){return g[k];}).length;}
  function resultsText(){return show.items.map(function(it,i){return it.n+" – "+prizeOf(i).name;}).join("\n");}

  var CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  var ADMIN_CSS='\
.ra textarea{min-height:190px;resize:vertical;line-height:1.6;display:block}\
.ra-info{padding:0 16px 12px;font-size:.92rem;color:var(--c-muted);line-height:1.45}\
.ra-info button,.ra-link{border:none;background:none;color:var(--c-accent);font:inherit;font-weight:700;min-height:44px;padding:0 6px;cursor:pointer}\
.ra-p{display:flex;align-items:center;gap:7px;padding:8px 12px 8px 0;width:100%;box-sizing:border-box}\
.ra-p>svg{width:50px;height:42px;flex:none}\
.ra-p .c-input{padding:10px 11px;min-width:0;min-height:44px}\
.ra-big{flex:none;width:52px;min-height:44px;border:none;border-radius:13px;background:var(--c-fill);color:var(--c-muted);font:inherit;font-size:.88rem;font-weight:600;cursor:pointer;padding:0}\
.ra-big.on{background:#0063d1;color:#fff}\
.ra-p .c-input.qty{width:58px;padding-inline:4px;flex:none;text-align:center}\
.ra-p .c-input.qty::placeholder{font-size:.8rem}\
.ra-when{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:4px 16px 12px}\
.ra-when label{font-size:.88rem;color:var(--c-muted);min-width:0}\
.ra-when label:first-child{grid-column:1/-1}\
.ra-when input{display:block;width:100%;box-sizing:border-box;min-height:46px;margin-top:4px;-webkit-appearance:none;appearance:none}\
.ra-go{padding:14px 16px}\
.ra-go .c-btn[disabled]{opacity:.45}\
.ra-r{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:6px 16px;border:none;border-top:1px solid var(--c-sep);background:none;color:var(--c-text);font:inherit;text-align:start;cursor:pointer}\
.ra-r>svg{width:42px;height:35px;flex:none}\
.ra-r div{flex:1;min-width:0;font-weight:600}\
.ra-r small{display:block;font-weight:400;color:var(--c-muted);font-size:.88rem}\
.ra-r i{width:28px;height:28px;border-radius:50%;border:2px solid var(--c-muted);box-sizing:border-box;flex:none;display:flex;align-items:center;justify-content:center;color:transparent}\
.ra-r i svg{width:17px;height:17px}\
.ra-r.done i{background:#1f8a3f;border-color:#1f8a3f;color:#fff}\
.ra-r.done div{opacity:.72}\
.ra .ra-x{padding:0 0 12px}.ra .addrow input,.ra .ra-go .c-input{min-width:0}\
.ra-code{font-size:1.55rem;font-weight:700;text-align:center;letter-spacing:.04em;padding:6px 8px;font-variant-numeric:tabular-nums;user-select:all;-webkit-user-select:all}.ra-code[hidden]{display:none}\
.ra-ph{position:relative;width:52px;height:52px;flex:none;border-radius:13px;overflow:hidden;background:#1d3a72;cursor:pointer;margin-inline-start:12px}\
.ra-ph img,.ra-ph svg{width:100%;height:100%;object-fit:cover;display:block;fill:#c99a4e}\
.ra-ph input,.ra-file input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;font-size:0}\
.ra-ph:focus-within,.ra-file:focus-within{outline:2px solid var(--c-accent);outline-offset:2px}\
.ra-file{position:relative;display:flex;align-items:center;justify-content:center;margin:0 16px 10px}\
.ra-s{padding-block:5px}';
  function sec(title,body){return '<div class="c-section"><div class="c-hdr"><span>'+title+'</span></div><div class="c-group">'+body+'</div></div>';}
  function buildAdmin(){
    var pg=$("rafflePage");if(!pg)return;
    var st=document.createElement("style");st.textContent=ADMIN_CSS;document.head.appendChild(st);
    pg.classList.add("ra");
    pg.innerHTML=
      sec('הגרלה עכשיו','<div class="c-row"><span class="lbl">להתחיל מיד<small>בלי לחכות לשעה. הרשימה והפרסים לפי מה שמוגדר כאן למטה</small></span></div><div class="ra-go"><button class="c-btn" id="raGo"></button><div class="ra-info" id="raWhy" style="padding:10px 0 0;text-align:center" aria-live="polite"></div></div>')+
      '<div id="raRes" hidden>'+sec('תוצאות ההגרלה','<div class="c-row"><span class="lbl"><span id="raResT"></span><small id="raResS"></small></span></div><div id="raList"></div><div class="ra-go" style="display:flex;gap:8px"><button class="c-btn secondary" id="raAgain">הצג על המסך</button><button class="c-btn secondary" id="raCopy">העתק רשימה</button></div>')+'</div>'+
      sec('יום ההגרלה','<div class="c-row"><span class="lbl">יש הגרלה<small>מתחילה לבד 20 דקות לפני כיבוי אורות</small></span><label class="sw"><input type="checkbox" id="raOn" aria-label="יש הגרלה"><span class="track"></span><span class="knob"></span></label></div><div class="ra-when"><label>באיזה יום<input class="c-input" type="date" id="raDay"></label></div><div class="chips"><button type="button" id="raToday">היום</button><button type="button" id="raTom">מחר</button></div><div class="ra-info" id="raNextI" aria-live="polite"></div><div class="ra-info" id="raNextW" style="color:var(--c-text);font-weight:600" aria-live="polite" hidden></div><div class="ra-info" id="raSame" hidden><button type="button" style="padding:0">זו הרשימה הנכונה</button></div>')+
      sec('תלמידי השיעור','<div id="raV"></div><div class="ra-info" id="raClsI" aria-live="polite"></div>')+
      sec('רשימת המצטיינים','<div class="addwrap"><textarea class="c-input" id="raNames" aria-label="רשימת המצטיינים" placeholder="הדבק כאן את הרשימה, שם בכל שורה"></textarea></div><div class="ra-info" id="raCount" aria-live="polite"></div>')+
      sec('פרסים','<div id="raPrizes"></div><div class="addwrap"><div class="addrow"><input class="c-input" id="raNew" aria-label="פרס חדש" placeholder="פרס חדש" maxlength="40"><button class="c-btn" id="raAdd">הוסף</button></div></div><div class="ra-info">פרס שמסומן "1 ל-3" יוצא פעם אחת על כל 3 שמות, בעיגול למעלה. השאר מקבלים מהפרסים האחרים. הכמות היא כמה יש לך, וריק זה ללא הגבלה.</div><div class="ra-info" id="raSplit" style="color:var(--c-text);font-weight:600" aria-live="polite"></div>')+
      sec('קצב וצלילים','<div class="c-row"><span class="lbl">קצב<small id="raDur"></small></span></div><div class="chips" id="raPace"><button data-p="normal">רגיל</button><button data-p="fast">מהיר</button></div><div class="c-row"><span class="lbl">צלילים</span><label class="sw"><input type="checkbox" id="raSound" aria-label="צלילים"><span class="track"></span><span class="knob"></span></label></div><div class="ra-info"><button type="button" id="raTest" style="padding:0">השמע צליל בדיקה במסך</button><div id="raTestI" aria-live="polite"></div></div>');
    $("raDay").addEventListener("change",function(){if(this.value)$("raOn").checked=true;readNext();saveNext();});
    $("raSame").firstChild.addEventListener("click",function(){setup.at=ctx.now();saveSetup();});
    $("raOn").addEventListener("change",function(){if(this.checked&&!$("raDay").value)$("raDay").value=dayStr(ctx.now());readNext();saveNext();});
    [["raToday",0],["raTom",1]].forEach(function(x){$(x[0]).addEventListener("click",function(){var d=new Date(ctx.now());d.setDate(d.getDate()+x[1]);$("raDay").value=dayStr(d.getTime());$("raOn").checked=true;readNext();saveNext();});});
    $("raNames").addEventListener("input",function(){setup.names=this.value;setup.at=ctx.now();saveSetup();});
    $("raAdd").addEventListener("click",addPrize);
    $("raNew").addEventListener("keydown",function(e){if(e.key==="Enter")addPrize();});
    Array.prototype.forEach.call($("raPace").children,function(b){b.addEventListener("click",function(){setup.pace=b.getAttribute("data-p");saveSetup();});});
    $("raSound").addEventListener("change",function(){setup.sound=this.checked;saveSetup();});
    $("raTest").addEventListener("click",function(){var at=ctx.now();testAt=at;ctx.base().child("raffle/test").set(at).then(function(){setTimeout(refresh,6500);refresh();}).catch(function(){ctx.toast("לא נשלח. בדוק את החיבור");});});
    $("raGo").addEventListener("click",function(){if(running())upd({on:false},"המסך חזר ללוח");else start();});
    $("raAgain").addEventListener("click",function(){upd({on:true,startAt:ctx.now()-endOfItems()-2000,openAt:ctx.now()},"התוצאות על המסך");});
    $("raCopy").addEventListener("click",function(){var t=resultsText();if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){ctx.toast("הרשימה הועתקה");},function(){prompt("העתק מכאן:",t);});else prompt("העתק מכאן:",t);});
    fillAdmin();setInterval(refresh,1000);
  }
  /* ===== תלמידים: קוד, תמונות ושמות ===== */
  var screens={},vKey="",stT={};
  function screenOpen(){var l=null;Object.keys(screens).forEach(function(k){var x=screens[k];if(x&&(!l||x.ts>l.ts))l=x;});return l?!!(l.ok&&l.s===LuachVault.salt()):null;}
  function el2(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
  function btn(txt,fn,sec2){var b=el2("button","c-btn"+(sec2?" secondary":""),txt);b.type="button";b.addEventListener("click",function(){fn(b);});return b;}
  function group4(c){return c.replace(/(.{4})(?=.)/g,"$1 ");}
  function renderVault(force){
    var box=$("raV");if(!box)return;var v=vs(),ps=v==="open"?LuachVault.people():[],so=screenOpen(),k=v+"|"+LuachVault.salt()+"|"+so+"|"+ps.map(function(p){return p.id+p.rev;}).join();
    if(k===vKey&&!force)return;if(!force&&vKey.split("|")[0]===v&&box.contains(document.activeElement)&&document.activeElement.tagName==="INPUT"&&document.activeElement.type!=="file")return;vKey=k;box.innerHTML="";
    var w=el2("div","ra-go");
    if(v==="none"){w.appendChild(el2("div","ra-info ra-x","השמות והתמונות יישמרו מוצפנים, וייפתחו רק עם קוד. מקלידים אותו פעם אחת במסך הקומה."));
      w.appendChild(btn("צור קוד",function(b){b.disabled=true;LuachVault.create().then(function(){flushSetup();ctx.toast("הקוד נוצר");},function(){b.disabled=false;ctx.toast("הקוד לא נוצר. בדוק את החיבור ונסה שוב");});}));box.appendChild(w);return;}
    if(v==="locked"){w.appendChild(el2("div","ra-info ra-x","הקלד את הקוד כדי לפתוח את התלמידים במכשיר הזה."));
      var i=el2("input","c-input");i.inputMode="numeric";i.autocomplete="off";i.maxLength=19;i.dir="ltr";i.setAttribute("aria-label","קוד בן 16 ספרות");i.placeholder="0000 0000 0000 0000";w.appendChild(i);
      var go=btn("פתח",function(b){b.disabled=true;LuachVault.open(i.value).catch(function(){b.disabled=false;ctx.toast("הקוד לא נכון. צריך 16 ספרות");});});go.style.marginTop="10px";w.appendChild(go);
      i.addEventListener("keydown",function(e){if(e.key==="Enter")go.click();});
      var f=el2("button","ra-link","שכחתי את הקוד");f.type="button";f.addEventListener("click",function(){if(confirm("בלי הקוד אי אפשר לפתוח את התלמידים. למחוק את כל השמות והתמונות ולהתחיל מחדש?"))LuachVault.reset().catch(function(){ctx.toast("לא נמחק. בדוק את החיבור");});});w.appendChild(f);box.appendChild(w);return;}
    if(v!=="open")return;
    var c=LuachVault.code(),st=el2("div","c-row"),l=el2("span","lbl",so===null?"המסך עוד לא דיווח":so?"המסך פתוח עם הקוד":"המסך עוד לא נפתח"),sm=el2("small","",so?"השמות והתמונות יופיעו בהגרלה.":"לחץ על הכפתור, והקלד במסך את הקוד. חלון ההקלדה נסגר אחרי 5 דקות.");l.appendChild(sm);st.appendChild(l);box.appendChild(st);
    if(c){var cr=el2("div","ra-code",group4(c));cr.dir="ltr";cr.hidden=true;box.appendChild(cr);}
    w.style.display="flex";w.style.gap="8px";
    if(c)w.appendChild(btn("הצג קוד",function(b){cr.hidden=!cr.hidden;b.textContent=cr.hidden?"הצג קוד":"הסתר קוד";},true));
    if(!so)w.appendChild(btn("פתח הקלדה במסך",function(){LuachVault.ask().then(function(){ctx.toast("הקלד עכשיו את הקוד במסך");},function(){ctx.toast("לא נשלח. בדוק את החיבור");});}));
    if(w.children.length)box.appendChild(w);
    ps.forEach(function(p){box.appendChild(studentRow(p));});
    var a=el2("div","addwrap"),ar=el2("div","addrow"),ni=el2("input","c-input");ni.id="raStu";ni.placeholder="תלמיד חדש";ni.setAttribute("aria-label","תלמיד חדש");
    var add=btn("הוסף",function(){var n=parseNames(ni.value);if(!n.length)return;ni.value="";ni.blur();n.reduce(function(q,x,j){return q.then(function(){return LuachVault.save({n:x,o:ctx.now()+j});});},Promise.resolve()).then(function(){renderVault(true);refresh();},notSaved);});
    ni.addEventListener("keydown",function(e){if(e.key==="Enter")add.click();});ar.appendChild(ni);ar.appendChild(add);a.appendChild(ar);box.appendChild(a);
    var lf=el2("label","ra-link ra-file","טען קובץ תלמידים"),fi=el2("input");fi.type="file";fi.id="raFile";fi.accept=".json,application/json";fi.addEventListener("change",function(){if(fi.files[0])importFile(fi.files[0]);fi.value="";});lf.appendChild(fi);box.appendChild(lf);
  }
  function notSaved(){ctx.toast("לא נשמר. בדוק את החיבור");}
  function studentRow(p){
    var r=el2("div","ra-p ra-s"),lb=el2("label","ra-ph"),fi=el2("input"),n=el2("input","c-input");
    if(p.img){var im=el2("img");im.src=p.img;im.alt="";lb.appendChild(im);}else lb.innerHTML=MAN;
    fi.type="file";fi.accept="image/*";fi.setAttribute("aria-label","החלף תמונה של "+p.n);lb.appendChild(fi);
    fi.addEventListener("change",function(){var f=fi.files[0];fi.value="";if(!f)return;square(f).then(function(d){return LuachVault.save({id:p.id,n:p.n,img:d,o:p.o});}).then(function(){renderVault(true);ctx.toast("התמונה הוחלפה");},function(){ctx.toast("התמונה לא נשמרה. נסה תמונה אחרת");});});
    n.value=p.n;n.maxLength=40;n.setAttribute("aria-label","שם התלמיד");
    n.addEventListener("input",function(){var x=n.value.replace(/\s+/g," ").trim();if(!x)return;p.n=x;clearTimeout(stT[p.id]);stT[p.id]=setTimeout(function(){LuachVault.save({id:p.id,n:x,img:p.img,o:p.o}).catch(notSaved);},700);});
    r.appendChild(lb);r.appendChild(n);
    return ctx.swipe(r,"מחק את "+p.n,function(){clearTimeout(stT[p.id]);LuachVault.remove(p.id).catch(notSaved);renderVault(true);refresh();
      ctx.undo("התלמיד נמחק",function(){LuachVault.save({id:p.id,n:p.n,img:p.img,o:p.o}).then(function(){renderVault(true);refresh();},notSaved);});});
  }
  /* תמונה מהטלפון: חיתוך לריבוע והקטנה, כדי שתיטען מהר גם במסך */
  function square(file){return new Promise(function(ok,no){var u=URL.createObjectURL(file),i=new Image();i.onerror=function(){URL.revokeObjectURL(u);no(new Error("img"));};i.onload=function(){var s=Math.min(i.naturalWidth,i.naturalHeight),c=document.createElement("canvas"),png=/png|webp/.test(file.type),d="";c.width=c.height=Math.min(420,s);c.getContext("2d").drawImage(i,(i.naturalWidth-s)/2,Math.max(0,(i.naturalHeight-s)*.25),s,s,0,0,c.width,c.width);URL.revokeObjectURL(u);d=c.toDataURL("image/webp",.84);if(d.indexOf("data:image/webp")!==0)d=c.toDataURL(png?"image/png":"image/jpeg",.84);ok(d);};i.src=u;});}
  function importFile(f){
    f.text().then(JSON.parse).then(function(j){
      var l=(j&&Array.isArray(j.people)?j.people:[]).filter(function(p){return p&&typeof p.n==="string"&&p.n.trim()&&(!p.img||/^data:image\/(webp|png|jpeg);base64,/.test(p.img));}).slice(0,MAX_NAMES);
      if(!l.length)throw new Error("file");
      var have=LuachVault.people(),t0=ctx.now(),k=0;
      return l.reduce(function(q,p,i){return q.then(function(){var n=p.n.replace(/\s+/g," ").trim(),old=have.filter(function(h){return h.n===n;})[0];return LuachVault.save({id:old&&old.id,n:n,img:p.img||(old&&old.img)||"",o:old?old.o:t0+i}).then(function(){$("raClsI").textContent="שומר "+(++k)+" מתוך "+l.length;});});},Promise.resolve()).then(function(){renderVault(true);refresh();ctx.toast(l.length+" תלמידים נשמרו");});
    }).catch(function(e){ctx.toast(e&&(e.message==="file"||e instanceof SyntaxError)?"זה לא קובץ תלמידים":"לא הכול נשמר. בדוק את החיבור וטען שוב");renderVault(true);});}
  function addPrize(){var i=$("raNew"),n=i.value.trim();if(!n)return;setup.prizes.push({id:"p"+Date.now().toString(36),name:n,qty:0,big:isBig(n)});i.value="";renderPrizes();saveSetup();}
  function fillAdmin(){if(!$("raNames"))return;if(document.activeElement!==$("raNames"))$("raNames").value=setup.names;$("raSound").checked=setup.sound;renderPrizes();refresh();}
  function renderPrizes(){
    var box=$("raPrizes");if(!box)return;box.innerHTML="";
    setup.prizes.forEach(function(p){
      var r=document.createElement("div");r.className="ra-p";r.innerHTML=svg(artFor(p.name));
      var n=document.createElement("input");n.className="c-input";n.value=p.name;n.maxLength=40;n.setAttribute("aria-label","שם הפרס");
      n.addEventListener("input",function(){p.name=n.value;r.replaceChild(document.createRange().createContextualFragment(svg(artFor(p.name))),r.querySelector("svg"));saveSetup();});
      var c=document.createElement("input");c.className="c-input qty";c.type="text";c.inputMode="numeric";c.value=p.qty||"";c.placeholder="כמות";c.setAttribute("aria-label","כמות של "+p.name);
      c.addEventListener("input",function(){c.value=c.value.replace(/\D/g,"").slice(0,3);p.qty=+c.value||0;saveSetup();});
      var g=document.createElement("button");g.type="button";g.className="ra-big";g.textContent="1 ל-3";
      function gs(){g.classList.toggle("on",p.big);g.setAttribute("aria-pressed",String(p.big));g.setAttribute("aria-label",p.name+": פרס אחד לכל 3 שמות");}
      g.addEventListener("click",function(){p.big=!p.big;gs();saveSetup();});gs();
      r.appendChild(n);r.appendChild(g);r.appendChild(c);
      box.appendChild(ctx.swipe(r,"מחק את "+p.name,function(){
        var at=setup.prizes.indexOf(p);if(at<0)return;setup.prizes.splice(at,1);renderPrizes();saveSetup();
        ctx.undo("הפרס נמחק",function(){setup.prizes.splice(Math.min(at,setup.prizes.length),0,p);renderPrizes();saveSetup();});
      }));
    });
  }
  var listKey="";
  function renderResults(){
    var box=$("raRes"),ok=finished();box.hidden=!ok;if(!ok){listKey="";return;}
    var g=show.given||{},n=show.items.length,k=givenCount(),key=show.id+JSON.stringify(g);
    $("raResT").textContent=k===n?"הכול חולק":"חולקו "+k+" מתוך "+n;$("raResS").textContent="להכין: "+show.prizes.map(function(p,i){var c=show.items.filter(function(x){return x.p===i;}).length;return c?p.name+" "+c:"";}).filter(Boolean).join(" · ")+". לחץ על שם אחרי שנתת לו את הפרס.";
    if(key===listKey)return;listKey=key;
    var l=$("raList");l.innerHTML="";
    show.items.forEach(function(it,i){
      var b=document.createElement("button"),p=prizeOf(i);b.type="button";b.className="ra-r"+(g[i]?" done":"");b.setAttribute("aria-pressed",g[i]?"true":"false");
      b.innerHTML=svg(p.art)+"<div><span></span><small></small></div><i>"+CHECK+"</i>";b.querySelector("span").textContent=it.n;b.querySelector("small").textContent=p.name;
      b.addEventListener("click",function(){ctx.base().child("raffle/show/given/"+i).set(g[i]?null:true).catch(function(){ctx.toast("לא נשמר. בדוק את החיבור");});});l.appendChild(b);});
  }
  function refresh(){
    if(!$("raGo"))return;
    nextInfo();
    renderVault();
    var all=classNames(),miss=all.length?parseNames(setup.names).filter(function(x){return findIn(all,x)<0;}):[],ci=$("raClsI"),ct=!all.length?(vs()==="open"?"הוסף תלמידים או טען קובץ. ההגרלה תיפתח עם כל השיעור, ומתוכו ייצאו המצטיינים.":""):all.length+" תלמידים."+(miss.length?" לא מצאתי ברשימה: "+miss.join(", ")+". הם יתווספו לבד לשמות שעל המסך.":parseNames(setup.names).length?" כל המצטיינים נמצאו ברשימה.":"");if(ci.textContent!==ct)ci.textContent=ct;
    var names=parseNames(setup.names),d=dupes(names),c=$("raCount"),n=names.length,ms=(classNames().length?INTRO_CLASS:INTRO)+n*PACE[setup.pace];
    c.textContent=n?(n===1?"שם אחד":n+" שמות")+(d.length?" · מופיע פעמיים: "+d.join(", "):""):"המספור והסימנים בתחילת השורה יורדים לבד.";
    if(d.length){var b=document.createElement("button");b.textContent="הסר כפולים";b.addEventListener("click",function(){var s={};setup.names=names.filter(function(x){if(s["$"+x])return false;return s["$"+x]=true;}).join("\n");$("raNames").value=setup.names;saveSetup();});c.appendChild(b);}
    Array.prototype.forEach.call($("raPace").children,function(x){x.classList.toggle("on",x.getAttribute("data-p")===setup.pace);});
    $("raDur").textContent=n?"ההגרלה תימשך בערך "+(ms<90000?Math.round(ms/1000)+" שניות":Math.round(ms/60000)+" דקות"):"";
    var ps=setup.prizes.filter(function(p){return p.name.trim();}),nb=bigCount(n,ps),bg=ps.filter(function(p){return p.big;}),sm=ps.filter(function(p){return !p.big;});
    $("raSplit").textContent=n&&nb&&nb<n?"מתוך "+n+" שמות: "+nb+" יקבלו "+listNames(bg)+", ו-"+(n-nb)+" יקבלו "+listNames(sm)+".":"";
    var ti=$("raTestI"),tx="";if(testAt){var got=audioState&&audioState.ts>testAt;tx=got?(audioState.ok?"המסך ניגן את הצליל. אם לא שמעת, בדוק את הרמקול ואת הכבל":BLOCKED):ctx.now()-testAt<6000?"שולח למסך":"המסך לא ענה. בדוק שהוא דלוק ומחובר";}if(ti.textContent!==tx)ti.textContent=tx;
    var go=$("raGo"),why=$("raWhy"),run=running(),pr=problem();
    go.textContent=run?(drawingNow()?"עצור והחזר את הלוח":"החזר את הלוח למסך"):"התחל הגרלה עכשיו";
    go.classList.toggle("secondary",run);go.disabled=!run&&!!pr;
    if(run){var i=Math.floor((elapsed()-introMs())/itemMs());why.textContent=(show.sound&&audioState&&!audioState.ok&&audioState.ts>show.startAt)?BLOCKED:!drawingNow()?"התוצאות מוצגות על המסך":i<0?"ההגרלה מתחילה":"עכשיו על המסך: "+show.items[i].n+" ("+(i+1)+" מתוך "+show.items.length+")";}
    else why.textContent=pr||(ctx.blocked()?"המסך כבוי עכשיו. הדלק אותו לפני ההגרלה":!ctx.online()?"המסך בקומה לא מחובר כרגע":"");
    renderResults();
  }

  /* ההגרלה מגיעה עם שמות מוצפנים. מסך בלי הקוד מציג "מצטיין 1" במקום שם */
  var rawShow=null,rawSetup=null,takeN=0;
  function takeShow(){
    var v=rawShow,g=++takeN;if(!(v&&Array.isArray(v.items)&&Array.isArray(v.prizes)&&v.startAt)){setShow(null);return;}
    if(!v.x){setShow(v);return;}
    LuachVault.dec(v.x).then(function(d){if(!d||!Array.isArray(d.n)||d.n.length!==v.items.length)throw new Error("x");return d;}).catch(function(){return {n:v.items.map(function(_,i){return v.items.length===1?"המצטיין":"מצטיין "+(i+1);})};}).then(function(d){
      if(g!==takeN)return;var o={};Object.keys(v).forEach(function(k){o[k]=v[k];});o.items=v.items.map(function(it,i){var x={p:it.p,n:String(d.n[i])};if(d.c)x.c=d.c[i];return x;});if(d.all&&d.c)o.all=d.all;setShow(o);});
  }
  function setShow(o){show=o;listKey="";if(admin)refresh();}
  function takeSetup(v){
    rawSetup=v;var x=v&&v.x,keep=setup.names;(x&&vs()==="open"?LuachVault.dec(x):Promise.resolve(null)).catch(function(){return null;}).then(function(d){
      if(dirty||rawSetup!==v)return;setup=normSetup(v);setup.x=x||null;setup.names=d?String(d.names||""):x?"":keep;
      var a=document.activeElement;if(!admin)return;if(a&&a.closest&&a.closest("#raPrizes")){refresh();return;}fillAdmin();});
  }
  function vaultChange(){
    photos={};if(vs()==="open")LuachVault.people().forEach(function(p){if(p.img)photos[words(p.n).join(" ")]=p.img;});
    if(rawShow&&rawShow.x&&vs()+LuachVault.salt()!==vaultChange.k)takeShow();
    if(rawSetup&&rawSetup.x&&vs()+LuachVault.salt()!==vaultChange.k&&!dirty)takeSetup(rawSetup);
    if(admin)refresh();
    vaultChange.k=vs()+LuachVault.salt();
  }

  window.LuachRaffle={
    init:function(c){ctx=c;admin=c.admin;setup=newSetup();if(window.LuachVault)LuachVault.init({admin:admin,isPreview:c.isPreview,now:c.now,change:vaultChange});if(admin)buildAdmin();},
    connect:function(base){
      if(window.LuachVault)LuachVault.connect(base);
      base.child("raffle/show").on("value",function(s){rawShow=s.val();gotShow=true;takeShow();});
      if(admin)base.child("raffle/screens").on("value",function(s){screens=s.val()||{};refresh();});
      base.child("raffle/next").on("value",function(s){next=s.val();if(admin)fillNext();});
      if(admin)base.child("raffle/audio").on("value",function(s){audioState=s.val();refresh();});else base.child("raffle/test").on("value",function(s){soundTest(s.val());});
      base.child("raffle/setup").on("value",function(s){if(dirty)return;takeSetup(s.val());});
    },
    sync:sync,countdown:function(){return ctx?countdown(ctx.now()):null;},_t:{findIn:findIn,parseNames:parseNames,draw:draw,artFor:artFor,stockOf:stockOf}
  };
})();
