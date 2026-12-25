/* SERVICE WORKER: uygulamanın internetsiz çalışmasını sağlar.
   İlk açılışta dosyaları iPad'e kopyalar (önbellek), sonra oradan açar.
   Uygulamayı güncellediğimizde SURUM'ü bir artırırız. Böylece iPad yeni dosyaları alır. */
const SURUM = "yemek-v21";
const DOSYALAR = ["./", "./index.html", "./motor.js", "./menu.js", "./manifest.json",
                  "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png",
                  "./fontlar/fraunces-latin-wght-normal.woff2", "./fontlar/fraunces-latin-ext-wght-normal.woff2",
                  "./fontlar/inter-latin-wght-normal.woff2", "./fontlar/inter-latin-ext-wght-normal.woff2"];

// Kurulum: dosyaları önbelleğe koy
self.addEventListener("install", olay => {
  olay.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)));
  self.skipWaiting();
});

// Etkinleşme: BU uygulamanın eski önbelleklerini sil (aynı adresteki diğer uygulamalarınkine dokunma)
self.addEventListener("activate", olay => {
  olay.waitUntil(
    caches.keys().then(adlar => Promise.all(adlar.filter(a => a.startsWith("yemek-") && a !== SURUM).map(a => caches.delete(a))))
  );
  self.clients.claim();
});

// Her istek: önce internetten taze olanı dene, olmazsa önbellekten ver
self.addEventListener("fetch", olay => {
  if (olay.request.method !== "GET") return;
  olay.respondWith(
    fetch(olay.request)
      .then(cevap => {
        const kopya = cevap.clone();
        caches.open(SURUM).then(c => c.put(olay.request, kopya));
        return cevap;
      })
      .catch(() => caches.match(olay.request, { ignoreSearch: true }).then(c => c || caches.match("./index.html")))
  );
});
