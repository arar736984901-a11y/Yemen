/* sw.js — نظام الحركة اليومية لمحطة سماء الغيث
   v2: خفيف على الجهاز — كاش فقط، بدون أي جلب شبكة متكرر يستهلك الذاكرة أو البطارية */
var CACHE = "swa-gaith-v2";

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(["./", "./index.html"]).catch(function () {});
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  // لا نتدخل إلا في طلبات GET داخل موقعنا، ولا نلمس شيئاً آخر إطلاقاً
  var url;
  try { url = new URL(e.request.url); } catch (err) { return; }
  if (e.request.method !== "GET") return;
  if (url.origin !== location.origin) return;

  // استجابة من الكاش فقط — صفر اتصال شبكة في كل فتح، لا استهلاك ولا تحميل متكرر
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res && res.ok && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match("./index.html");
      });
    })
  );
});
