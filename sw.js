const CACHE_NAME = "jd-player-shell-v32";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./player.css",
  "./player.js",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        SHELL_ASSETS.map(async (asset) => {
          try {
            const res = await fetch(asset, { cache: "no-store" });
            if (res && res.ok) await cache.put(asset, res);
          } catch {}
        })
      )
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "GET_VERSION") {
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage({ version: CACHE_NAME });
    }
    return;
  }
  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  if (data.type === "REFRESH_SHELL") {
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then(async (cache) => {
          await Promise.all(
            SHELL_ASSETS.map(async (asset) => {
              try {
                const res = await fetch(asset, { cache: "no-store" });
                if (res && res.ok) await cache.put(asset, res);
              } catch {}
            })
          );
        })
        .finally(() => {
          if (event.ports && event.ports[0]) {
            event.ports[0].postMessage({ done: true });
          }
        })
    );
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Only cache same-origin app shell; stream audio and API requests directly from network
  if (url.origin !== self.location.origin) return;

  // Bypass cache for live code-update checks
  if (url.searchParams.has("jd_chk")) {
    event.respondWith(fetch(req.url, { cache: "no-store" }));
    return;
  }

  // Stale-while-revalidate: render cached shell instantaneously, refresh in background
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req);
      const networkPromise = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            cache.put(req, res.clone()).catch(() => {});
          }
          return res;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }
      return (await networkPromise) || Response.error();
    })
  );
});
