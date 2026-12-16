const CACHE_NAME = 'pizzoni-shell-v2'
const PRECACHE_URLS = ['/offline.html', '/avvio.html', '/icon-192', '/icon-512']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  )
})

// Opening the app means a wait for the server with an empty screen. When no
// Pizzoni window is open yet, answer at once with the cached splash page, which
// then loads the real home page (with ?avvio=1, so this never loops).
async function handleNavigation(request) {
  const url = new URL(request.url)
  if (url.pathname === '/' && !url.search) {
    const openWindows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (openWindows.length === 0) {
      const splash = await caches.match('/avvio.html')
      if (splash) return splash
    }
  }

  try {
    return await fetch(request)
  } catch {
    return (await caches.match('/offline.html')) ?? Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request))
    return
  }

  if (new URL(request.url).pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          const responseClone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone))
          return response
        })
      })
    )
  }
})
