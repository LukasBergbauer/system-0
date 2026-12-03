// Service Worker: hält die App-Dateien offline bereit.
// Nicht von Hand ändern: python3 tools/sw.py zählt VERSION hoch und erzeugt APP_FILES neu,
// damit Geräte die neue Fassung laden.
// Supabase-Anfragen (Daten, Login) werden nie gecacht.

const VERSION = 'v194';
const CACHE = `system0-${VERSION}`;
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.3/dist/umd/supabase.js';
// Auf dem eigenen Mac (localhost) immer zuerst das Netz fragen, damit Änderungen sofort sichtbar sind.
const DEV = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

const APP_FILES = [
  './',
  './assets/icons/avatar-l.svg',
  './assets/icons/icon-180.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon.svg',
  './index.html',
  './manifest.webmanifest',
  './src/app/abgleich-kachel.js',
  './src/app/akzent-kachel.js',
  './src/app/bereiche.js',
  './src/app/einstellungen.js',
  './src/app/gleiten.js',
  './src/app/login.js',
  './src/app/mehr.js',
  './src/app/mitteilungen-kachel.js',
  './src/app/nav-plan.js',
  './src/app/nav.js',
  './src/app/prompt-vorlagen.js',
  './src/app/prompts-kachel.js',
  './src/app/shell.js',
  './src/app/suche.js',
  './src/app/wiederherstellen-kachel.js',
  './src/core/akzent.js',
  './src/core/auth.js',
  './src/core/config.js',
  './src/core/dateien.js',
  './src/core/db.js',
  './src/core/einstellungen.js',
  './src/core/erinnerungen.js',
  './src/core/events.js',
  './src/core/export.js',
  './src/core/mitteilungen.js',
  './src/core/router.js',
  './src/core/store.js',
  './src/core/supabase.js',
  './src/core/sync-local.js',
  './src/core/sync.js',
  './src/core/tabellen.js',
  './src/core/wiederherstellen.js',
  './src/core/wiederholung.js',
  './src/main.js',
  './src/module/buecher/bearbeiten.js',
  './src/module/buecher/buch.js',
  './src/module/buecher/cover-wahl.js',
  './src/module/buecher/cover.js',
  './src/module/buecher/data.js',
  './src/module/buecher/editor.js',
  './src/module/buecher/index.js',
  './src/module/buecher/kennzahlen.js',
  './src/module/buecher/notizen.js',
  './src/module/buecher/seiten.js',
  './src/module/buecher/view.js',
  './src/module/finanzen/ausblick.js',
  './src/module/finanzen/bearbeiten.js',
  './src/module/finanzen/buchung.js',
  './src/module/finanzen/data.js',
  './src/module/finanzen/felder.js',
  './src/module/finanzen/geld.js',
  './src/module/finanzen/index.js',
  './src/module/finanzen/kennzahlen.js',
  './src/module/finanzen/konten.js',
  './src/module/finanzen/kreise.js',
  './src/module/finanzen/posten.js',
  './src/module/finanzen/rechnen.js',
  './src/module/finanzen/ring.js',
  './src/module/finanzen/schuld.js',
  './src/module/finanzen/schulden.js',
  './src/module/finanzen/stichtag.js',
  './src/module/finanzen/uebersicht.js',
  './src/module/finanzen/verlauf.js',
  './src/module/finanzen/view.js',
  './src/module/finanzen/voraus.js',
  './src/module/gewohnheiten/bearbeiten.js',
  './src/module/gewohnheiten/data.js',
  './src/module/gewohnheiten/index.js',
  './src/module/gewohnheiten/karte.js',
  './src/module/gewohnheiten/kennzahlen.js',
  './src/module/gewohnheiten/raster.js',
  './src/module/gewohnheiten/rueckfall.js',
  './src/module/gewohnheiten/view.js',
  './src/module/heute/absatz.js',
  './src/module/heute/affirmation.js',
  './src/module/heute/alles-leiste.js',
  './src/module/heute/bearbeiten.js',
  './src/module/heute/bewegung.js',
  './src/module/heute/einzeln.js',
  './src/module/heute/feld.js',
  './src/module/heute/gewohnheiten-leiste.js',
  './src/module/heute/index.js',
  './src/module/heute/insta-leiste.js',
  './src/module/heute/kalender-karte.js',
  './src/module/heute/katalog.js',
  './src/module/heute/kopf-knoepfe.js',
  './src/module/heute/kopf.js',
  './src/module/heute/layout.js',
  './src/module/heute/pyramide-karte.js',
  './src/module/heute/quiz-karte.js',
  './src/module/heute/rechnen.js',
  './src/module/heute/routinen-leiste.js',
  './src/module/heute/serien.js',
  './src/module/heute/steinturm.js',
  './src/module/heute/tag-detail.js',
  './src/module/heute/tag-rechnen.js',
  './src/module/heute/tagesfeld.js',
  './src/module/heute/training.js',
  './src/module/heute/view.js',
  './src/module/heute/woche.js',
  './src/module/heute/zeilen.js',
  './src/module/heute/ziele-leiste.js',
  './src/module/insta/austausch.js',
  './src/module/insta/claude.js',
  './src/module/insta/data.js',
  './src/module/insta/erkenntnisse.js',
  './src/module/insta/hashtags.js',
  './src/module/insta/index.js',
  './src/module/insta/kennzahlen.js',
  './src/module/insta/monat.js',
  './src/module/insta/planer.js',
  './src/module/insta/post-form.js',
  './src/module/insta/post.js',
  './src/module/insta/view.js',
  './src/module/kalender/bearbeiten.js',
  './src/module/kalender/daten.js',
  './src/module/kalender/erkennen.js',
  './src/module/kalender/google-adresse.js',
  './src/module/kalender/google.js',
  './src/module/kalender/ical.js',
  './src/module/kalender/index.js',
  './src/module/kalender/kennzahlen.js',
  './src/module/kalender/liste.js',
  './src/module/kalender/monat.js',
  './src/module/kalender/raster.js',
  './src/module/kalender/schnelleingabe.js',
  './src/module/kalender/tag.js',
  './src/module/kalender/view.js',
  './src/module/kalender/wiederholung-feld.js',
  './src/module/kalender/woche.js',
  './src/module/kalender/zeit.js',
  './src/module/physio/anlegen.js',
  './src/module/physio/arten.js',
  './src/module/physio/bereiche.js',
  './src/module/physio/bild-gross.js',
  './src/module/physio/bild-verkleinern.js',
  './src/module/physio/bilder.js',
  './src/module/physio/daten.js',
  './src/module/physio/datenbank.js',
  './src/module/physio/eintrag.js',
  './src/module/physio/galerie.js',
  './src/module/physio/glas-flaeche.js',
  './src/module/physio/index.js',
  './src/module/physio/kennzahlen.js',
  './src/module/physio/lernzettel-edits.js',
  './src/module/physio/luecken.js',
  './src/module/physio/mindmap-inhalt.js',
  './src/module/physio/mm-verlauf.js',
  './src/module/physio/notizen.js',
  './src/module/physio/overlay.js',
  './src/module/physio/punkt.js',
  './src/module/physio/schwebend.js',
  './src/module/physio/suche.js',
  './src/module/physio/textfeld.js',
  './src/module/physio/tiefe.js',
  './src/module/physio/verbindung.js',
  './src/module/physio/verknuepfen.js',
  './src/module/physio/view.js',
  './src/module/pyramide/bearbeiten.js',
  './src/module/pyramide/data.js',
  './src/module/pyramide/index.js',
  './src/module/pyramide/kennzahlen.js',
  './src/module/pyramide/stufen.js',
  './src/module/pyramide/view.js',
  './src/module/routinen/bearbeiten.js',
  './src/module/routinen/data.js',
  './src/module/routinen/durchlauf.js',
  './src/module/routinen/index.js',
  './src/module/routinen/karte.js',
  './src/module/routinen/kennzahlen.js',
  './src/module/routinen/sperre.js',
  './src/module/routinen/view.js',
  './src/module/todos/bearbeiten.js',
  './src/module/todos/bereiche-verwalten.js',
  './src/module/todos/data.js',
  './src/module/todos/erledigt.js',
  './src/module/todos/filter.js',
  './src/module/todos/gruppen.js',
  './src/module/todos/index.js',
  './src/module/todos/kennzahlen.js',
  './src/module/todos/schnelleingabe.js',
  './src/module/todos/sortierung.js',
  './src/module/todos/view.js',
  './src/module/todos/wischen.js',
  './src/module/todos/zeile.js',
  './src/module/training/daten.js',
  './src/module/training/durchlauf.js',
  './src/module/training/einheit.js',
  './src/module/training/einheiten-liste.js',
  './src/module/training/index.js',
  './src/module/training/kennzahlen.js',
  './src/module/training/liste.js',
  './src/module/training/plaene.js',
  './src/module/training/plan-daten.js',
  './src/module/training/plan-einheit.js',
  './src/module/training/plan.js',
  './src/module/training/rechnen.js',
  './src/module/training/saetze.js',
  './src/module/training/start.js',
  './src/module/training/uebung.js',
  './src/module/training/uebungen-liste.js',
  './src/module/training/view.js',
  './src/module/training/wahl.js',
  './src/module/wissen/data.js',
  './src/module/wissen/fragen/allgemein.json',
  './src/module/wissen/fragen/anatomie.json',
  './src/module/wissen/fragen/baender.json',
  './src/module/wissen/fragen/geografie.json',
  './src/module/wissen/fragen/geschichte.json',
  './src/module/wissen/fragen/muskeln.json',
  './src/module/wissen/fragen/natur.json',
  './src/module/wissen/fragen/physio.json',
  './src/module/wissen/import.js',
  './src/module/wissen/index.js',
  './src/module/wissen/kennzahlen.js',
  './src/module/wissen/runde.js',
  './src/module/wissen/view.js',
  './src/module/ziele/aff-band.js',
  './src/module/ziele/affirmation.js',
  './src/module/ziele/affirmationen.js',
  './src/module/ziele/bereich.js',
  './src/module/ziele/data.js',
  './src/module/ziele/index.js',
  './src/module/ziele/karte.js',
  './src/module/ziele/kennzahlen.js',
  './src/module/ziele/view.js',
  './src/module/ziele/ziel.js',
  './src/styles/akzent-neutral.css',
  './src/styles/app.css',
  './src/styles/base.css',
  './src/styles/buecher.css',
  './src/styles/checkbox.css',
  './src/styles/components.css',
  './src/styles/farbkreise.css',
  './src/styles/finanzen.css',
  './src/styles/gewohnheiten.css',
  './src/styles/heute-karten.css',
  './src/styles/heute-raster.css',
  './src/styles/heute.css',
  './src/styles/insta.css',
  './src/styles/kachel.css',
  './src/styles/kalender-block.css',
  './src/styles/kalender-liste.css',
  './src/styles/kalender-raster.css',
  './src/styles/kalender.css',
  './src/styles/kopfbild.css',
  './src/styles/layout-neu.css',
  './src/styles/leiste.css',
  './src/styles/modal.css',
  './src/styles/nav.css',
  './src/styles/physio-bereiche.css',
  './src/styles/physio-bilder.css',
  './src/styles/physio-eintrag.css',
  './src/styles/physio-tiefe.css',
  './src/styles/physio.css',
  './src/styles/pyramide.css',
  './src/styles/routinen.css',
  './src/styles/schrift.css',
  './src/styles/segment.css',
  './src/styles/tagesfeld.css',
  './src/styles/todos.css',
  './src/styles/tokens.css',
  './src/styles/training.css',
  './src/styles/wissen.css',
  './src/styles/zeile.css',
  './src/styles/ziele.css',
  './src/ui/abschnitt.js',
  './src/ui/button.js',
  './src/ui/card.js',
  './src/ui/checkbox.js',
  './src/ui/chips.js',
  './src/ui/dom.js',
  './src/ui/input.js',
  './src/ui/kachel.js',
  './src/ui/kopfbild.js',
  './src/ui/leiste.js',
  './src/ui/list.js',
  './src/ui/markdown.js',
  './src/ui/modal.js',
  './src/ui/segment.js',
  './src/ui/symbol.js',
  './src/ui/tabs.js',
  './src/ui/zeile.js',
  // Supabase-Bibliothek vom CDN (feste Version, muss zu src/core/supabase.js passen)
  LIB,
];

self.addEventListener('install', (event) => {
  // cache: 'reload' = immer frisch vom Server holen, nie aus dem Browser-Zwischenspeicher
  // (GitHub Pages erlaubt dort 10 Minuten, sonst landen alte Dateien im neuen Cache).
  // Eigene Dateien zusätzlich mit ?v=VERSION holen: sonst liefert der GitHub-Zwischenspeicher (CDN) kurz nach
  // dem Push teils noch alte Dateien, die dann bis zur nächsten Version im Cache bleiben (alt + neu gemischt).
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(APP_FILES.map(async (url) => {
    const frisch = url === LIB ? url : `${url}${url.includes('?') ? '&' : '?'}v=${VERSION}`;
    const antwort = await fetch(new Request(frisch, { cache: 'reload' }));
    if (!antwort.ok) throw new Error(`${url}: ${antwort.status}`);
    await cache.put(url, antwort);
  }))));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const own = url.origin === self.location.origin;
  // Nur eigene Dateien und die Supabase-Bibliothek, nur GET.
  // Alles andere (Supabase-Daten, Login) geht direkt ins Netz und wird nie gecacht.
  if (event.request.method !== 'GET' || !(own || url.href === LIB)) return;

  // Lernzettel (Physio-Datenbank): nicht in APP_FILES, damit neue ohne Versionswechsel erscheinen.
  // Netz zuerst und merken, offline aus dem Cache.
  if (own && url.pathname.includes('/lernzettel/')) {
    event.respondWith(caches.open(CACHE).then((cache) => fetch(event.request, { cache: 'no-cache' })
      .then((antwort) => { if (antwort.ok) cache.put(url.pathname, antwort.clone()); return antwort; })
      .catch(() => cache.match(url.pathname).then((hit) => hit || Response.error()))));
    return;
  }

  if (DEV && own) {
    // no-cache: beim Server nachfragen statt alte Dateien aus dem Browser-Zwischenspeicher zu nehmen.
    // Neue Anfrage nur aus der Adresse bauen: Chrome lehnt fetch(Seitenaufruf, { cache }) ab,
    // dann käme die Seite nur noch aus dem Cache (alt) oder gar nicht.
    const frisch = new Request(event.request.url, { cache: 'no-cache', credentials: 'same-origin' });
    event.respondWith(
      fetch(frisch)
        .catch(() => caches.match(event.request))
        .then((antwort) => antwort || Response.error())
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((hit) => hit || fetch(event.request))
  );
});

// Mitteilungen (Web Push, Supabase-Funktion „erinnerungen“): { titel, text, ziel, id }
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data?.json() || {}; } catch { d = { titel: event.data?.text() }; }
  event.waitUntil(self.registration.showNotification(d.titel || 'System 0', {
    body: d.text || '',
    tag: d.id,
    icon: './assets/icons/icon-192.png',
    data: { ziel: d.ziel || '#/heute' },
  }));
});

// Antippen: offenes Fenster nach vorn holen und dorthin springen, sonst App öffnen
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(`./${event.notification.data?.ziel || ''}`, self.registration.scope).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((fenster) => {
    const f = fenster[0];
    if (f) return f.focus().then(() => f.navigate(url));
    return self.clients.openWindow(url);
  }));
});
