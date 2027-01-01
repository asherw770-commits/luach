/* לוח הקומה — Service Worker: מאפשר ללוח לעבוד גם בלי אינטרנט (תצוגה, תאריכים, זמנים, היום יום).
   השעון/התאריך/הזמנים/היום יום מחושבים במכשיר, וכל נתוני היום-יום נמצאים ב-hayomyom.js — הכל נשמר במטמון. */
var CACHE = "luach-v49";
var CORE = [
  "./",
  "index.html",
  "style.css",
  "hayomyom.js",
  "rebbe-1.js",
  "rebbe-3.js",
  "rebbe-4.js",
  "rebbe-5.js",
  "rebbe-6.js",
  "rebbe-more.js",
  "rebbe-g1.js",
  "rebbe-g2.js",
  "rebbe-g3.js",
  "rebbe-g4.js",
  "rebbe-g5.js",
  "rebbe-g6.js",
  "rebbe-g7.js",
  "rebbe-g8.js",
  "rebbe-g9.js",
  "rebbe-chanukah.js",
  "tzadikim.js",
  "video.js",
  "prizes-1.js",
  "prizes-2.js",
  "prizes-3.js",
  "music-1.js","music-2.js","music-3.js","music-4.js","music-5.js","music-6.js","music-7.js","music-8.js","music-9.js","sound.js","raffle-bg.js","raffle-font.js","gold-art-1.js","gold-art-2.js","gold.js","raffle-props.js","raffle-sign.js","scenes.js","scenes.css","scenes-2.js","scene-770.css","scene-fonts.css","scene-770-day.js","scene-770-day-2.js","scene-770-dusk.js","scene-770-dusk-2.js","scene-770-night.js","scene-770-night-2.js","vault.js","thumbs-1.js","thumbs-2.js","thumbs-3.js","thumbs-4.js","wheel-art.js","wheel-art-2.js","wheel.js","raffle.js",
  "manifest.webmanifest",
  "apple-touch-icon.png",
  "icon-512.png",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"
];
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return Promise.all(CORE.map(function(u){ return c.add(u).catch(function(){}); })); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ if(k!==CACHE) return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch(_) { return; }
  // אל תיגע בתעבורת Firebase בזמן אמת — תמיד רשת ישירה
  if(url.hostname.indexOf("firebaseio.com") >= 0) return;
  // וידאו: ישר לרשת, בלי SW. וידאו נטען בבקשות טווח (Range/206) — SW ששומר/מגיש אותו
  // שובר את ההזרמה והדילוג (מתנגן כמה שניות ואז מסך שחור ונתקע). גם בקשת-טווח מפורשת עוקפת.
  if(req.headers.get("range") || url.pathname.indexOf("/video/") >= 0 || /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url.pathname)) return;
  var isApp = (url.origin === location.origin);
  var isFont = (url.hostname.indexOf("fonts.googleapis.com") >= 0 || url.hostname.indexOf("fonts.gstatic.com") >= 0);
  var isFbSdk = (url.hostname === "www.gstatic.com" && url.pathname.indexOf("/firebasejs/") >= 0);
  // מדיה שהועלתה ל-Cloudinary — לשמור במטמון כדי שתוצג גם בלי אינטרנט
  var isMedia = (url.hostname.indexOf("res.cloudinary.com") >= 0);
  if(!(isApp || isFont || isFbSdk || isMedia)) return; // שאר הדברים — רשת כרגיל
  if(isApp || isMedia){
    // קבצי האפליקציה + מדיה מ-Cloudinary: רשת-תחילה (תמיד טרי כשיש אינטרנט, נפילה למטמון כשאין) — שלא ייתקע על מטמון שבור
    e.respondWith(
      fetch(req).then(function(res){
        if(res && (res.status === 200 || res.type === "opaque")){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy).catch(function(){}); }); }
        return res;
      }).catch(function(){
        return caches.match(req).then(function(m){ return m || (isApp ? caches.match("index.html") : m); });
      })
    );
  } else {
    // גופנים + SDK: מטמון-תחילה (כמעט לא משתנים)
    e.respondWith(
      caches.match(req).then(function(cached){
        return cached || fetch(req).then(function(res){
          if(res && (res.status === 200 || res.type === "opaque")){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy).catch(function(){}); }); }
          return res;
        }).catch(function(){ return cached; });
      })
    );
  }
});
