const CACHE_NAME = "story-app-v1";
const ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || "/#/home";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true })
      .then((clientsArr) => {
        const hadWindow = clientsArr.some((windowClient) => {
          if (windowClient.url.includes(targetUrl)) {
            windowClient.focus();
            return true;
          }
          return false;
        });

        if (!hadWindow) {
          clients.openWindow(targetUrl);
        }
      })
  );
});

self.addEventListener("push", (event) => {
  let data = {
    title: "Story App",
    options: {
      body: "Ada cerita baru 🎉",
      icon: "/icons/icon-192.png",
    },
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data.title = payload.title || data.title;
      data.options.body = payload.description || data.options.body;
    } catch (err) {
      data.options.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, data.options)
  );
});
