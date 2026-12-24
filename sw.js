const CACHE_NAME = 'portal-kampus-v3';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
    './offline.html',
    './detail.html'
];

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS_TO_CACHE)));
});

self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(
        keys.filter(key => /^portal-kampus-v\d+$/.test(key) && key !== CACHE_NAME)
            .map(key => caches.delete(key))
    )));
});

async function respond(request) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;

    try {
        return await fetch(request);
    } catch (error) {
        if (request.mode === 'navigate') {
            const offline = await cache.match('./offline.html');
            if (offline) return offline;
        }
        throw error;
    }
}

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) {
        return;
    }
    event.respondWith(respond(event.request));
});
