const CACHE_NAME = "eda-v13-cache-v1";
const FILES = ["./", "./index.html", "./manifest.json", "./eda-memoire.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(FILES)).then(()=> self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => { if(k !== CACHE_NAME) return caches.delete(k); }))).then(()=> self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if(e.request.url.includes("api.groq.com")) return; // Jamais mettre en cache l'API
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(()=> caches.match("./index.html"))));
});
