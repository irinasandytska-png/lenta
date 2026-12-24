// Служебный скрипт: принимает уведомления и открывает нужную цитату по нажатию.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (event) { event.waitUntil(self.clients.claim()); });

self.addEventListener("push", function (event) {
  var d = {};
  try { d = event.data ? event.data.json() : {}; } catch (er) { d = { body: event.data ? event.data.text() : "" }; }
  // Safari требует показывать уведомление на каждое сообщение, поэтому показываем всегда.
  event.waitUntil(self.registration.showNotification(d.title || "Лента мудрости", {
    body: d.body || "",
    icon: "icon-192.png",
    tag: "quote-" + (d.quote || Date.now()),
    data: { quote: d.quote, url: d.url || "./" }
  }));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var d = event.notification.data || {};
  var scope = self.registration.scope;
  var target = new URL(d.url || "./", scope).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(scope) === 0 && "focus" in c) {
        if (d.quote) c.postMessage({ quote: d.quote });
        return c.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
