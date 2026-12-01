/* Keeps the prop usable with no signal: newest page when online, saved copy otherwise. */
const PREFIX = "phone-prop-", NAME = PREFIX + "e9b5a585df", HOME = new URL("./", self.location).href;
self.addEventListener("install", (e) => e.waitUntil((async () => {
  const c = await caches.open(NAME);
  await c.addAll([HOME, new URL("icon.png", HOME).href].map((u) => new Request(u, { cache: "reload" })));
  await self.skipWaiting();
})()));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== NAME) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !u.href.startsWith(HOME)) return;
  if (e.request.mode === "navigate") e.respondWith(page(e));
  else e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
async function page(e) {
  const c = await caches.open(NAME);
  const net = fetch(HOME, { cache: "no-cache" }).then(async (r) => { if (r.ok && !r.redirected) await c.put(HOME, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  try {
    const r = await Promise.race([net, new Promise((ok) => setTimeout(ok, 2000))]);
    if (r && r.ok) return r;
  } catch (x) {}
  return (await c.match(HOME)) || net;
}
