/// <reference lib="webworker" />
// Keeps a copy of the whole site on the device, so that all recipes can be read offline.

export {};
declare const self: ServiceWorkerGlobalScope;

/** Filled in by the build. The version changes with every change to the site. */
declare const site: { version: string; paths: string[] };

const cacheName = `site-${site.version}`;
const patience = 3000;

const store = async () => {
  const cache = await caches.open(cacheName);
  // "no-cache" asks the server instead of trusting copies that the browser may still have.
  await cache.addAll(site.paths.map((path) => new Request(new URL(path, self.location.href), { cache: 'no-cache' })));
  await self.skipWaiting();
};

const removeOldVersions = async () => {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name !== cacheName).map((name) => caches.delete(name)));
  await self.clients.claim();
};

const respond = async (request: Request): Promise<Response> => {
  const stored = await caches.match(request);
  const isPage = new URL(request.url).pathname.endsWith('/');
  // Scripts and styles have a new name in every version, so a stored copy is always the right one.
  if (stored && !isPage) return stored;

  // For pages, prefer the newest version, unless we are offline or on a slow connection.
  const fresh = fetch(request, { cache: 'no-cache' });
  if (!stored) return fresh;
  const timeout = new Promise<Response>((resolve) => setTimeout(resolve, patience, stored));
  return Promise.race([fresh.catch(() => stored), timeout]);
};

self.addEventListener('install', (event) => event.waitUntil(store()));
self.addEventListener('activate', (event) => event.waitUntil(removeOldVersions()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const isOurs = new URL(request.url).origin === self.location.origin;
  if (isOurs && request.method === 'GET') event.respondWith(respond(request));
});
