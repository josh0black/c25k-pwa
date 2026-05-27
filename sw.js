// c25k-pwa service worker — cache-first, offline-after-first-load.
const CACHE = "c25k-v1.1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  // Audio cues (Piper TTS MP3, lock-screen-compatible)
  "./audio/01-start.mp3",
  "./audio/02-prerun-1.mp3",
  "./audio/02-prerun-2.mp3",
  "./audio/02-prerun-3.mp3",
  "./audio/02-prerun-4.mp3",
  "./audio/02-prerun-5.mp3",
  "./audio/02-prerun-6.mp3",
  "./audio/02-prerun-7.mp3",
  "./audio/02-prerun-8.mp3",
  "./audio/03-10sec-run.mp3",
  "./audio/04-run.mp3",
  "./audio/05-halfway-run.mp3",
  "./audio/06-10sec-walk.mp3",
  "./audio/07-walk.mp3",
  "./audio/08-halfway-intervals.mp3",
  "./audio/09-last-interval.mp3",
  "./audio/10-cooldown.mp3",
  "./audio/11-done.mp3",
  "./audio/12-paused.mp3",
  "./audio/13-resumed.mp3",
  // Silent backstop — holds audio focus through screen-lock
  "./audio/silent-30s.mp3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        // Cache new same-origin GETs in the background
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
    })
  );
});
