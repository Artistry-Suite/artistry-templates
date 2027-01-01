/* Copyright © 2026–2027 Artistry Pavers, L.L.C. All rights reserved. This software, including its code, design, graphics, icons and written content, is the property of Artistry Pavers, L.L.C. No part of it may be copied, modified, distributed, or used to create other works without prior written permission from Artistry Pavers, L.L.C. The Artistry Pavers and Artistry Suite names and logos are the property of Artistry Pavers, L.L.C. */
const CACHE = "artistry-templates-v1-21";
const CACHE_PREFIX = "artistry-templates-";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./favicon.ico",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-192-maskable.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png",
  "./sounds/click.mp3",
  "./sounds/coin.mp3",
  "./sounds/1up.mp3"
];

const SIBLING_PREFIXES = [
  "/artistry-launchpad",
  "/artistry-route",
  "/artistry-estimates"
];

function pathnameOf(requestOrUrl) {
  try {
    return new URL(requestOrUrl, self.location.origin).pathname;
  } catch (e) {
    return "";
  }
}

function isSiblingApp(pathname) {
  for (var i = 0; i < SIBLING_PREFIXES.length; i++) {
    var p = SIBLING_PREFIXES[i];
    if (pathname === p || pathname.indexOf(p + "/") === 0) return true;
  }
  return false;
}

function isServiceWorkerFile(pathname) {
  return pathname === "/sw.js" || /\/sw\.js$/.test(pathname);
}

function isNavigationOrHtml(request, pathname) {
  if (request.mode === "navigate") return true;
  if (request.destination === "document") return true;
  if (pathname === "/" || pathname === "/index.html" || /\/index\.html$/.test(pathname)) return true;
  if (pathname === "/artistry-templates" || pathname === "/artistry-templates/") return true;
  var accept = request.headers.get("Accept") || request.headers.get("accept") || "";
  return accept.indexOf("text/html") !== -1;
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (isSiblingApp(url.pathname)) return;
  if (isServiceWorkerFile(url.pathname)) return;

  if (isNavigationOrHtml(event.request, url.pathname)) {
    event.respondWith(fetch(event.request).then(function (res) {
      if (res && res.status === 200 && res.type === "basic") {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.open(CACHE).then(function (cache) {
        return cache.match(event.request, { ignoreSearch: true }).then(function (cached) {
          return cached || cache.match("./index.html") || cache.match("./");
        });
      });
    }));
    return;
  }

  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(event.request, { ignoreSearch: true }).then(function (cached) {
      var fetched = fetch(event.request).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") cache.put(event.request, res.clone());
        return res;
      }).catch(function () {
        return cached || cache.match("./index.html") || cache.match("./");
      });
      return cached || fetched;
    });
  }));
});
