/* לוח הקומה — הקול של ההגרלה. המוזיקה מוכנה מראש ב-music-*.js; נקישות הגלגל, הגירוד והמעבר נוצרים כאן.
   מסך שנכנס באמצע ממשיך מאותה נקודה במוזיקה. */
(function(){
  "use strict";
  function noise(o){var b=o.createBuffer(1,o.sampleRate*2,o.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
  function bytes(b64){var s=atob(b64),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer;}

  function create(){
    var AC=window.AudioContext||window.webkitAudioContext,ac=new AC(),cmp=ac.createDynamicsCompressor(),master=ac.createGain(),buf={},live=[],nb=noise(ac),music=ac.createGain();
    cmp.threshold.value=-14;cmp.ratio.value=5;master.gain.value=1.1;master.connect(cmp);var last=ac.createGain();last.gain.value=.72;cmp.connect(last);music.gain.value=.95;music.connect(last);last.connect(ac.destination);
    function prep(){var M=window.LUACH_MUSIC||{};Object.keys(M).forEach(function(n){if(n in buf)return;buf[n]="wait";ac.decodeAudioData(bytes(M[n]),function(b){buf[n]=b;},function(){buf[n]=null;});});}
    function ready(n){return !!buf[n]&&buf[n]!=="wait";}
    function play(n,from,vol){if(!ready(n))return false;from=Math.max(0,from||0);if(from>=buf[n].duration)return true;var s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];g.gain.value=vol||1;s.connect(g);g.connect(music);s.start(0,from);live.push(s);s.onended=function(){live=live.filter(function(x){return x!==s;});};return true;}
    /* נקישת המחוגה על יתד. slow: 0..1, ככל שהגלגל איטי הנקישה עמוקה וחזקה יותר */
    function tick(slow){var t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),h=ac.createGain();s.buffer=nb;f.type="bandpass";f.frequency.value=3400-1300*slow;f.Q.value=1.4;g.gain.setValueAtTime(.32+.5*slow,t);g.gain.exponentialRampToValueAtTime(.001,t+.03+.03*slow);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random());s.stop(t+.09);
      o.type="triangle";o.frequency.setValueAtTime(1150-380*slow,t);o.frequency.exponentialRampToValueAtTime(420,t+.05);h.gain.setValueAtTime(.12+.24*slow,t);h.gain.exponentialRampToValueAtTime(.001,t+.05+.05*slow);o.connect(h);h.connect(master);o.start(t);o.stop(t+.12);}
    function scratch(sec){var s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=nb;s.loop=true;f.type="bandpass";f.frequency.value=3800;f.Q.value=.8;for(var i=0;i<7;i++){g.gain.setValueAtTime(.03,t+sec*i/7);g.gain.linearRampToValueAtTime(.24,t+sec*(i+.5)/7);g.gain.linearRampToValueAtTime(.03,t+sec*(i+1)/7);}s.connect(f);f.connect(g);g.connect(master);s.start();s.stop(t+sec);live.push(s);}
    function whoosh(){var t=ac.currentTime,r=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();r.buffer=nb;f.type="bandpass";f.Q.value=1.1;f.frequency.setValueAtTime(350,t);f.frequency.exponentialRampToValueAtTime(2600,t+.28);f.frequency.exponentialRampToValueAtTime(500,t+.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.28,t+.25);g.gain.linearRampToValueAtTime(0,t+.6);r.connect(f);f.connect(g);g.connect(master);r.start(t);r.stop(t+.7);}
    function stop(){live.forEach(function(s){try{s.stop();}catch(e){}});live=[];}
    var kit={ac:ac,master:last,prep:prep,ready:ready,play:play,tick:tick,scratch:scratch,whoosh:whoosh,stop:stop,running:function(){return ac.state==="running";},resume:function(){if(ac.state==="suspended")return ac.resume().catch(function(){});return Promise.resolve();}};
    window.LuachSound.kit=kit;return kit;
  }
  window.LuachSound={create:create};
})();
