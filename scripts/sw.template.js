const prefix = 'element-x:' + self.registration.scope + ':'
const name = prefix + '__VERSION__'
const files = __FILES__
const base = self.registration.scope
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(name)
      .then((cache) =>
        cache.addAll(files.map((f) => new Request(new URL(f, base), { cache: 'reload' }))),
      ),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(base)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(name)
      const target = request.mode === 'navigate' ? new URL('index.html', base) : request
      // Only same-scope static assets are precached. Module requests can carry a different Origin header.
      const saved = await cache.match(target, { ignoreVary: true })
      if (saved) return saved
      try {
        return await fetch(request)
      } catch {
        if (request.mode === 'navigate')
          return (
            (await cache.match(new URL('offline.html', base), { ignoreVary: true })) ?? Response.error()
          )
        return Response.error()
      }
    })(),
  )
})
