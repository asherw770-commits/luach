/* לוח הקומה — הפסקול של ההגרלה. כל הצלילים נוצרים בקוד (אין קובצי מוזיקה), מוכנים מראש כקטעים,
   ולכן מסך שנכנס באמצע ממשיך מאותה נקודה. */
(function(){
  "use strict";
  var SR=44100;
  function noise(o){var b=o.createBuffer(1,SR*2,SR),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
  function render(len,build){
    var O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new O(2,Math.ceil(len*SR),SR),dry=o.createGain(),wet=o.createConvolver(),wg=o.createGain(),nb=noise(o);
    var ir=o.createBuffer(2,SR*1.6,SR);for(var c=0;c<2;c++){var d=ir.getChannelData(c);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2);}
    wet.buffer=ir;wg.gain.value=.2;dry.connect(o.destination);dry.connect(wet);wet.connect(wg);wg.connect(o.destination);
    var k={o:o,out:dry,
      env:function(t,a,peak,dec){var g=o.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec);g.connect(dry);return g;},
      hiss:function(t,type,f,q,peak,dec,a){var s=o.createBufferSource(),fl=o.createBiquadFilter();s.buffer=nb;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;s.connect(fl);fl.connect(k.env(t,a||.002,peak,dec));s.start(t,Math.random());s.stop(t+(a||0)+dec+.05);},
      drum:function(t,f,v,dec){var s=o.createOscillator();s.frequency.setValueAtTime(f*1.9,t);s.frequency.exponentialRampToValueAtTime(f,t+.07);s.connect(k.env(t,.003,v,dec||.6));s.start(t);s.stop(t+(dec||.6)+.1);k.hiss(t,"lowpass",500,.5,v*.35,.06);},
      crash:function(t,v,dec){k.hiss(t,"highpass",5200,.4,v,dec);k.hiss(t,"bandpass",8200,.8,v*.6,dec*.6);},
      snare:function(t,v){k.hiss(t,"bandpass",2100,.6,v,.07);},
      /* כלי נשיפה: שלושה גלי מסור קרובים ומסנן שנפתח ונסגר */
      brass:function(t,f,len,v){var fl=o.createBiquadFilter(),g=o.createGain();fl.type="lowpass";fl.Q.value=.8;fl.frequency.setValueAtTime(f*1.2,t);fl.frequency.linearRampToValueAtTime(Math.min(6500,f*7),t+.05);fl.frequency.exponentialRampToValueAtTime(f*3,t+len);
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.setValueAtTime(v,t+len*.7);g.gain.linearRampToValueAtTime(0,t+len);fl.connect(g);g.connect(dry);
        [-7,0,6].forEach(function(c){var s=o.createOscillator();s.type="sawtooth";s.frequency.value=f;s.detune.value=c;s.connect(fl);s.start(t);s.stop(t+len+.05);});},
      chord:function(t,fs,len,v){fs.forEach(function(f){k.brass(t,f,len,v);});},
      claps:function(t,len,v){var b=o.createBuffer(2,Math.ceil(len*SR),SR),L=b.getChannelData(0),R=b.getChannelData(1),n=Math.round(len*260);
        for(var i=0;i<n;i++){var x=Math.random(),at=Math.floor(x*len*SR),e=Math.min(1,x*len/.35)*Math.pow(1-x,1.1),p=Math.random(),tau=90+Math.random()*170,y=0,a=(.3+Math.random()*.7)*e;for(var j=0;j<900&&at+j<L.length;j++){y+=.42*((Math.random()*2-1)-y);var z=y*a*Math.exp(-j/tau);L[at+j]+=z*(1-p*.7);R[at+j]+=z*(.3+p*.7);}}
        var s=o.createBufferSource(),f=o.createBiquadFilter(),g=o.createGain();s.buffer=b;f.type="highpass";f.frequency.value=650;g.gain.value=v;s.connect(f);f.connect(g);g.connect(dry);s.start(t);}
    };
    build(k);
    return new Promise(function(res,rej){o.oncomplete=function(e){res(e.renderedBuffer);};var p=o.startRendering();if(p&&p.catch)p.catch(rej);});
  }
  var D2=73.42,A2=110,D3=146.83,F3=174.61,Fs3=185,G3=196,A3=220,B3=246.94,Cs4=277.18,D4=293.66,E4=329.63,Fs4=369.99,G4=392,A4=440,D5=587.33;

  var CUES={
    intro:function(){return render(6.4,function(k){
      for(var i=0;i<26;i++)k.snare(.03+i*.045,.03+i*.008);
      k.drum(1.25,D2,.8,1);k.crash(1.25,.22,1.8);k.chord(1.25,[D3,A3,D4,Fs4],.62,.07);
      k.chord(1.95,[G3,B3,D4,G4],.3,.065);k.chord(2.3,[A3,Cs4,E4,A4],.5,.07);k.drum(1.95,98,.5);k.drum(2.3,A2,.55);
      k.drum(2.95,D2,.9,1.3);k.crash(2.95,.25,2.4);k.chord(2.95,[D3,A3,D4,Fs4,A4,D5],1.5,.06);
      [3.500,4.150,4.800,5.300,5.700].forEach(function(t,n){k.drum(t,D2,.35+n*.07,.4);});});},
    /* מתח: דופק נמוך, כלי קשת מתגברים, ואז פעימות לב ותיפוף עד העצירה */
    bed:function(S){return render(S+.4,function(k){
      var o=k.o,g=o.createGain(),f=o.createBiquadFilter(),trem=o.createGain(),l=o.createOscillator(),lg=o.createGain();f.type="lowpass";f.frequency.setValueAtTime(260,0);f.frequency.exponentialRampToValueAtTime(1900,S);
      g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.045,.6);g.gain.linearRampToValueAtTime(.1,S*.97);g.gain.linearRampToValueAtTime(0,S);
      l.frequency.setValueAtTime(5,0);l.frequency.linearRampToValueAtTime(11,S);lg.gain.value=.38;trem.gain.value=.62;l.connect(lg);lg.connect(trem.gain);l.start();l.stop(S);
      [D2,A2,D3,F3,A3*1.0595].forEach(function(n,i){[-6,5].forEach(function(c){var s=o.createOscillator();s.type="sawtooth";s.frequency.value=n;s.detune.setValueAtTime(c,S*.55);if(i>1)s.detune.linearRampToValueAtTime(c+100,S);s.connect(f);s.start();s.stop(S);});});
      f.connect(trem);trem.connect(g);g.connect(k.out);
      var pat=[D3,D3,F3,D3,A3,D3,F3,E4/2],t=.15,n=0;
      while(t<S*.6){var v=.045*(1-.5*t/(S*.6));k.brass(t,pat[n%8]*(n%16>7?1:1),.1,v);if(n%4===0)k.drum(t,D2,.42,.28);n++;t+=.17+.07*Math.pow(t/(S*.6),2);}
      t=S*.61;var gap=Math.max(.42,S*.075);while(t<S-.25){k.drum(t,60,.9,.3);k.drum(t,104,.4,.16);k.drum(t+gap*.27,54,.6,.3);k.drum(t+gap*.27,92,.26,.14);t+=gap;gap*=.93;}
      for(t=S*.72;t<S-.03;t+=.05){var q=(t-S*.72)/(S*.28);k.snare(t,.012+.13*q*q);}
      var r=o.createBufferSource(),rf=o.createBiquadFilter(),rg=o.createGain();r.buffer=noise(o);r.loop=true;rf.type="bandpass";rf.Q.value=1.6;rf.frequency.setValueAtTime(300,S*.6);rf.frequency.exponentialRampToValueAtTime(5200,S);rg.gain.setValueAtTime(0,S*.6);rg.gain.linearRampToValueAtTime(.1,S*.985);rg.gain.linearRampToValueAtTime(0,S);r.connect(rf);rf.connect(rg);rg.connect(k.out);r.start(S*.6);r.stop(S);});},
    hit:function(){return render(1.8,function(k){k.drum(0,D2,1,1.1);k.drum(0,49,.7,.9);k.crash(0,.16,1.2);k.chord(0,[D3,A3,D4,Fs4],.4,.06);});},
    whoosh:function(){return render(.8,function(k){var o=k.o,r=o.createBufferSource(),f=o.createBiquadFilter(),g=o.createGain();r.buffer=noise(o);f.type="bandpass";f.Q.value=1.1;f.frequency.setValueAtTime(350,0);f.frequency.exponentialRampToValueAtTime(2600,.28);f.frequency.exponentialRampToValueAtTime(500,.6);g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.32,.25);g.gain.linearRampToValueAtTime(0,.6);r.connect(f);f.connect(g);g.connect(k.out);r.start();r.stop(.7);});},
    win:function(){return render(3.6,function(k){
      k.brass(0,D4,.12,.12);k.brass(.14,D4,.12,.12);k.brass(.28,D4,.12,.12);k.brass(.42,Fs4,.2,.12);k.brass(.42,D4,.2,.08);
      k.chord(.68,[D3,A3,D4,Fs4,A4,D5],1.25,.062);[0,.14,.28,.42].forEach(function(t){k.snare(t,.1);});k.drum(.68,D2,.95,1.2);k.crash(.68,.24,2.2);k.claps(.5,2.9,.5);});},
    end:function(){return render(8,function(k){
      k.chord(0,[D3,A3,D4,Fs4],.4,.07);k.chord(.45,[G3,B3,D4,G4],.4,.07);k.chord(.9,[A3,Cs4,E4,A4],.6,.07);k.drum(0,D2,.8);k.drum(.45,98,.7);k.drum(.9,A2,.7);
      for(var i=0;i<12;i++)k.snare(.98+i*.045,.04+i*.012);k.chord(1.55,[D3,A3,D4,Fs4,A4,D5],2.3,.062);k.drum(1.55,D2,1,1.6);k.drum(1.85,D2,.6);k.drum(2.150,D2,.6);k.crash(1.55,.28,3);k.crash(2.750,.16,2);k.claps(.4,7.4,.6);});}
  };

  function create(){
    var AC=window.AudioContext||window.webkitAudioContext,ac=new AC(),cmp=ac.createDynamicsCompressor(),master=ac.createGain(),buf={},live=[],nb=noise(ac),bedLen=0;
    cmp.threshold.value=-14;cmp.ratio.value=5;master.gain.value=1.1;master.connect(cmp);var last=ac.createGain();last.gain.value=.72;cmp.connect(last);last.connect(ac.destination);
    function prep(S){ /* מכין הכול פעם אחת; קטע המתח מוכן מחדש רק אם אורך הסיבוב השתנה */
      ["intro","hit","whoosh","win","end"].forEach(function(n){if(!buf[n]){buf[n]="wait";CUES[n]().then(function(b){buf[n]=b;},function(){buf[n]=null;});}});
      if(S&&bedLen!==S){bedLen=S;buf.bed="wait";CUES.bed(S).then(function(b){if(bedLen===S)buf.bed=b;},function(){buf.bed=null;});}}
    function ready(n){return !!buf[n]&&buf[n]!=="wait";}
    function play(n,from,vol){if(!ready(n))return false;from=Math.max(0,from||0);if(from>=buf[n].duration)return true;var s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];g.gain.value=vol||1;s.connect(g);g.connect(master);s.start(0,from);live.push(s);s.onended=function(){live=live.filter(function(x){return x!==s;});};return true;}
    /* נקישת המחוגה על יתד. slow: 0..1, ככל שהגלגל איטי הנקישה עמוקה וחזקה יותר */
    function tick(slow){var t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),h=ac.createGain();s.buffer=nb;f.type="bandpass";f.frequency.value=3400-1300*slow;f.Q.value=1.4;g.gain.setValueAtTime(.32+.5*slow,t);g.gain.exponentialRampToValueAtTime(.001,t+.03+.03*slow);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random());s.stop(t+.09);
      o.type="triangle";o.frequency.setValueAtTime(1150-380*slow,t);o.frequency.exponentialRampToValueAtTime(420,t+.05);h.gain.setValueAtTime(.12+.24*slow,t);h.gain.exponentialRampToValueAtTime(.001,t+.05+.05*slow);o.connect(h);h.connect(master);o.start(t);o.stop(t+.12);}
    function scratch(sec){var s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=nb;s.loop=true;f.type="bandpass";f.frequency.value=3800;f.Q.value=.8;for(var i=0;i<7;i++){g.gain.setValueAtTime(.03,t+sec*i/7);g.gain.linearRampToValueAtTime(.24,t+sec*(i+.5)/7);g.gain.linearRampToValueAtTime(.03,t+sec*(i+1)/7);}s.connect(f);f.connect(g);g.connect(master);s.start();s.stop(t+sec);live.push(s);}
    function stop(){live.forEach(function(s){try{s.stop();}catch(e){}});live=[];}
    var kit={ac:ac,master:last,prep:prep,ready:ready,play:play,tick:tick,scratch:scratch,stop:stop,running:function(){return ac.state==="running";},resume:function(){if(ac.state==="suspended")return ac.resume().catch(function(){});return Promise.resolve();}};
    window.LuachSound.kit=kit;return kit;
  }
  window.LuachSound={create:create};
})();
