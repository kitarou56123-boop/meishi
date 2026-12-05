// 名刺：インストールアプリ用（ガリ勉の sw.js を写して名前を変えたもの）
// アプリ本体は毎回新しい版を確かめる。読み取りの部品（外部）と文字の表（*.bin）は一度取ったら保存して使う
const CACHE = "meishi-v15";
const DATA = "meishi-data";
const EXT = "gariben-ext";   // 読み取りの部品はガリ勉と同じ物なので、同じ箱を使う（ガリ勉で取り込み済みなら通信しない）
const EXT_HOSTS = ["huggingface.co", "cdn.jsdelivr.net", "unpkg.com"];
const isExt = u => EXT_HOSTS.includes(u.hostname) || u.hostname.endsWith(".hf.co") || u.hostname.endsWith(".huggingface.co");
self.addEventListener("install", e => self.skipWaiting());
// 同じ場所（github.io）のほかのアプリの箱は消さない。名刺の古い版の箱だけ消す
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("meishi-v") && k !== CACHE).map(k => caches.delete(k))))
    .catch(() => {}).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) {
    if (!isExt(url) || e.request.headers.has("range")) return;
    e.respondWith(caches.open(EXT).then(c => c.match(e.request.url).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok || res.type === "opaque") c.put(e.request.url, res.clone()).catch(() => {});
      return res;
    }))));
    return;
  }
  if (url.pathname.endsWith(".bin")) {
    e.respondWith(caches.open(DATA).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }))));
    return;
  }
  // アプリ本体：3秒たっても返事がない時は保存してある版ですぐ開く
  let store = Promise.resolve();
  const net = fetch(e.request, { cache: "no-cache" }).then(res => {
    if (res.ok) { const copy = res.clone(); store = caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  });
  const saved = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || c.match("./index.html")));
  e.respondWith(new Promise(resolve => {
    let done = false;
    const give = r => { if (!done && r) { done = true; resolve(r); } };
    const t = setTimeout(() => saved().then(r => give(r)), 3000);
    net.then(r => { clearTimeout(t); give(r); })
       .catch(() => { clearTimeout(t); saved().then(r => { if (r) give(r); else if (!done) { done = true; resolve(Response.error()); } }); });
  }));
  e.waitUntil(net.then(() => store).catch(() => {}));
});
