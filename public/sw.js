// Service Worker per ArtisticHub PWA
// Versione: 1.0.0

const CACHE_NAME = 'artistic-hub-v1.0.0';
const STATIC_CACHE_NAME = 'artistic-hub-static-v1.0.0';
const DYNAMIC_CACHE_NAME = 'artistic-hub-dynamic-v1.0.0';

// Risorse da cachare immediatamente
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/offline.html',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/images/logo.png'
];

// API endpoints da cachare
const API_CACHE_PATTERNS = [
  '/api/products',
  '/api/categories',
  '/api/artists'
];

// Installa il service worker
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('Service Worker: Installation complete');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Installation failed', error);
      })
  );
});

// Attiva il service worker
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE_NAME && cacheName !== DYNAMIC_CACHE_NAME) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activation complete');
        return self.clients.claim();
      })
  );
});

// Gestisce le richieste fetch
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Strategia per diverse tipologie di richieste
  if (request.method === 'GET') {
    // Pagine HTML - Network First con fallback cache
    if (request.headers.get('accept')?.includes('text/html')) {
      event.respondWith(handlePageRequest(request));
    }
    // API - Cache First con fallback network
    else if (url.pathname.startsWith('/api/')) {
      event.respondWith(handleApiRequest(request));
    }
    // Assets statici - Cache First
    else if (isStaticAsset(request)) {
      event.respondWith(handleStaticAssetRequest(request));
    }
    // Immagini - Cache First con fallback
    else if (isImageRequest(request)) {
      event.respondWith(handleImageRequest(request));
    }
  }
});

// Gestisce le richieste di pagine HTML
async function handlePageRequest(request) {
  try {
    // Prova prima la rete
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cachiamo la risposta per uso futuro
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
      return networkResponse;
    }
    
    throw new Error('Network response not ok');
  } catch (error) {
    console.log('Service Worker: Network failed, trying cache');
    
    // Fallback alla cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Fallback alla pagina offline
    return caches.match('/offline.html');
  }
}

// Gestisce le richieste API
async function handleApiRequest(request) {
  try {
    // Prova prima la cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      // Ritorna dalla cache e aggiorna in background
      updateCacheInBackground(request);
      return cachedResponse;
    }
    
    // Se non in cache, vai alla rete
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cachiamo la risposta
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Service Worker: API request failed', error);
    
    // Ritorna dati mock o errore appropriato
    return new Response(
      JSON.stringify({ 
        error: 'Offline', 
        message: 'Connessione non disponibile' 
      }),
      { 
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Gestisce gli assets statici
async function handleStaticAssetRequest(request) {
  try {
    // Prova prima la cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Se non in cache, vai alla rete
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cachiamo la risposta
      const cache = await caches.open(STATIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Service Worker: Static asset request failed', error);
    return new Response('Asset not available offline', { status: 404 });
  }
}

// Gestisce le richieste di immagini
async function handleImageRequest(request) {
  try {
    // Prova prima la cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Se non in cache, vai alla rete
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cachiamo la risposta
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Service Worker: Image request failed', error);
    
    // Ritorna un'immagine placeholder
    return caches.match('/images/placeholder.png') || 
           new Response('Image not available offline', { status: 404 });
  }
}

// Aggiorna la cache in background
async function updateCacheInBackground(request) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
  } catch (error) {
    console.log('Service Worker: Background update failed', error);
  }
}

// Utility per verificare se è un asset statico
function isStaticAsset(request) {
  const url = new URL(request.url);
  return url.pathname.startsWith('/static/') ||
         url.pathname.startsWith('/_next/static/') ||
         url.pathname.endsWith('.js') ||
         url.pathname.endsWith('.css') ||
         url.pathname.endsWith('.woff') ||
         url.pathname.endsWith('.woff2');
}

// Utility per verificare se è una richiesta di immagine
function isImageRequest(request) {
  return request.headers.get('accept')?.includes('image/') ||
         request.url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/);
}

// Gestisce i messaggi dal client
self.addEventListener('message', (event) => {
  const { type, payload } = event.data;
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'CACHE_URLS':
      cacheUrls(payload.urls);
      break;
      
    case 'CLEAR_CACHE':
      clearCache(payload.cacheName);
      break;
      
    case 'GET_CACHE_SIZE':
      getCacheSize().then(size => {
        event.ports[0].postMessage({ type: 'CACHE_SIZE', size });
      });
      break;
      
    default:
      console.log('Service Worker: Unknown message type', type);
  }
});

// Cache URLs specifiche
async function cacheUrls(urls) {
  const cache = await caches.open(DYNAMIC_CACHE_NAME);
  
  for (const url of urls) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        cache.put(url, response);
      }
    } catch (error) {
      console.log('Service Worker: Failed to cache URL', url, error);
    }
  }
}

// Pulisce una cache specifica
async function clearCache(cacheName) {
  const deleted = await caches.delete(cacheName);
  console.log('Service Worker: Cache cleared', cacheName, deleted);
}

// Ottiene la dimensione della cache
async function getCacheSize() {
  const cacheNames = await caches.keys();
  let totalSize = 0;
  
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const requests = await cache.keys();
    
    for (const request of requests) {
      const response = await cache.match(request);
      if (response) {
        const blob = await response.blob();
        totalSize += blob.size;
      }
    }
  }
  
  return totalSize;
}

// Gestisce le notifiche push
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push received');
  
  const options = {
    body: event.data ? event.data.text() : 'Nuova notifica da ArtisticHub',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [200, 100, 200],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Visualizza',
        icon: '/icons/checkmark.png'
      },
      {
        action: 'close',
        title: 'Chiudi',
        icon: '/icons/xmark.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('ArtisticHub', options)
  );
});

// Gestisce i click sulle notifiche
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked');
  
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Gestisce la sincronizzazione in background
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync', event.tag);
  
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

// Esegue la sincronizzazione in background
async function doBackgroundSync() {
  try {
    // Sincronizza i dati offline quando torna la connessione
    console.log('Service Worker: Performing background sync');
    
    // Qui potresti sincronizzare carrelli offline, ordini, etc.
    
  } catch (error) {
    console.log('Service Worker: Background sync failed', error);
  }
}

console.log('Service Worker: Loaded successfully');



