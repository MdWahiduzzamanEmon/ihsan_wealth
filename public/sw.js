// Change this version on every deploy to trigger SW update
const SW_VERSION = "mmxqj568";
const CACHE_NAME = "ihsanwealth-v" + SW_VERSION;

self.addEventListener("install", (event) => {
  // Skip waiting to activate immediately
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(["/favicon.svg", "/logo.svg", "/manifest.json"])
    )
  );
});

self.addEventListener("activate", (event) => {
  // Delete all old caches
  event.waitUntil(
    caches.keys().then((keys) =>
      // The saved recitations are kept in a cache of their own, which outlives releases
      Promise.all(keys.filter((k) => k !== CACHE_NAME && k.startsWith("ihsanwealth-")).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Only handle http/https requests - ignore chrome-extension://, etc.
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // The app is fetching a copy to save for offline, and keeps it itself
  if (event.request.cache === "no-store") return;

  // Sound is left to the browser: a partial answer served from here breaks playing and seeking
  if (event.request.destination === "audio" || event.request.headers.has("range")) return;

  // Recitation files are saved by the app when asked; a copy taken here would double them
  if (url.hostname === "verses.quran.com") return;

  // Never cache Supabase API requests (auth, DB queries, etc.)
  if (url.hostname.includes("supabase")) return;

  // Network-first for all page navigations and API calls
  // This ensures users always get the latest code
  // RSC is the page data a link asks for. An old copy of it, under a new build, forces a full reload.
  if (event.request.mode === "navigate" || url.pathname.startsWith("/api/") || event.request.headers.has("RSC")) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() =>
          // A page saved without a ?query answers for it with one. The path is matched exactly: page
          // data is kept under the same path with a ?query of its own, and must never be shown as a page.
          caches
            .match(event.request)
            .then((r) => r || (event.request.mode === "navigate" ? caches.match(url.pathname, { ignoreVary: true }) : undefined))
            .then((r) => r || (event.request.mode === "navigate" ? caches.match("/", { ignoreVary: true }) : undefined))
            .then((r) => r || Response.error())
        )
    );
    return;
  }

  // /_next/static/ files are named after their content, so a kept copy is always right (below).
  // Network-first for the rest of /_next/
  if (url.pathname.startsWith("/_next/") && !url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first only for truly static assets (images, fonts, icons)
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
