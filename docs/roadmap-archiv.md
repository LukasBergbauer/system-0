# Roadmap-Archiv

Erledigte Phasen 0–8 (aus docs/roadmap.md verschoben am 23.11.2026). Nur bei Bedarf lesen.

## Phase 0 – Fundament
- [x] Repo, Supabase-Projekt, GitHub Pages eingerichtet (`docs/start.md`)
  - [x] Repo mit Platzhalter-`index.html`, `src/core/config.js`, `supabase/migrations/`
  - [x] Supabase-Projekt angelegt, URL + Publishable key in `config.js`
  - [x] Lukas' Konto in Supabase angelegt, öffentliche Registrierung abgeschaltet
  - [x] GitHub Pages aktiv: https://lukasbergbauer.github.io/system-0/
- [x] App-Hülle, Manifest, Icons, installierbar auf Mac und iPhone
  Plan (mit Lukas abgestimmt):
  - `index.html` ersetzt den Platzhalter: PWA-Meta-Tags (Vollbild, dunkle Statusleiste,
    `viewport-fit=cover`), lädt nur `src/main.js`
  - `manifest.webmanifest`: Name „System 0“, `start_url`/`scope` = `./` (Seite liegt unter `/system-0/`),
    `display: standalone`, Farben aus `design.md`
  - `sw.js`: cacht nur die App-Dateien, mit Versionsnummer; Supabase-Anfragen nie cachen
  - `src/main.js`: Service Worker anmelden, „System 0“ anzeigen (Auth/Router kommen später)
  - `src/styles/tokens.css` mit den Werten aus `design.md`, `src/styles/base.css` (Hintergrund, Schrift, Safe-Area)
  - Icon: dünne „0“ als Ring in `--accent` (#3DFFB0) auf `--bg`; SVG-Vorlage + PNGs 180/192/512
    in `assets/icons/`, erzeugt mit Mac-Bordmitteln
  - Keine UI-Bausteine (das ist der nächste Punkt)

  Stand:
  - [x] Alle Dateien oben gebaut und lokal geprüft (Seite, Manifest, Icons laden; Farben stimmen)
  - [x] `.gitignore`: Regel `Icon?` hätte auf dem Mac den Ordner `assets/icons` ausgeschlossen,
        jetzt genau auf die Mac-Datei `Icon\r` beschränkt
  - [x] Service Worker auf echtem Gerät geprüft: offline startet die App
  - [x] Von Lukas auf Mac (Dock) und iPhone (Home-Bildschirm) installiert und offline geöffnet
  - Merke: Bei jeder Änderung an App-Dateien `VERSION` in `sw.js` hochzählen und neue Dateien in `APP_FILES` eintragen
- [x] Design-Tokens und UI-Bausteine
  Plan (mit Lukas abgestimmt):
  - `src/styles/tokens.css` ergänzen: Abstands-Reihe (4–48 px), wenige Schriftgrößen
    (klein, normal, Überschrift, groß), Animationsdauer (200 ms), Mindest-Tippfläche (44 px);
    neue Werte auch in die Tabelle in `docs/design.md`
  - Bausteine in `src/ui/`, je eine kleine JS-Datei, die ein fertiges Element liefert;
    Stile in `src/styles/components.css`:
    Karte, Liste (Zeilen mit Trennlinien), Checkbox (runder Neon-Haken mit kurzer Animation),
    Knopf (normal + ohne Hintergrund), Eingabefeld, Modal (iPhone: von unten, Mac: mittig), Tabs
  - Musterseite `bausteine.html` zeigt alle Bausteine nebeneinander, damit Lukas den Stil
    auf iPhone und Mac prüfen kann
  - Keine Navigation, kein Login, keine echten Daten (spätere Schritte)
  - Am Ende neue Dateien in `APP_FILES` von `sw.js` eintragen und `VERSION` hochzählen

  Stand:
  - [x] Tokens ergänzt (`--space-1…7`, `--fs-small/normal/title/large`, `--duration`, `--ease`, `--tap`), Tabelle in `design.md`
  - [x] Bausteine in `src/ui/`: `dom.js` (Hilfe `el()`), `card`, `list` (+ `listItem` für Checkbox-Zeilen),
        `checkbox`, `button`, `input`, `modal` (nutzt `<dialog>`), `tabs`; Übersicht in `design.md`
  - [x] Stile auf drei Dateien verteilt (`components.css`, `checkbox.css`, `modal.css`), jeweils unter 200 Zeilen
  - [x] Musterseite `bausteine.html` (+ `src/bausteine.js`), lokal geprüft in Mac- und iPhone-Größe
        (Haken-Animation, Tabs, Modal mittig bzw. von unten, Schließen per Knopf/Esc/Tippen daneben)
  - [x] `sw.js` auf `v2`, neue Dateien in `APP_FILES`
  - [x] Von Lukas auf echtem iPhone und Mac geprüft: alles funktioniert
  - Lokal testen: im Terminal `python3 -m http.server 8000` im Repo-Ordner, dann http://localhost:8000/bausteine.html
- [x] Login, lokale Datenbank, Sync, Export
  Plan (mit Lukas abgestimmt, alles in einer Sitzung, Reihenfolge a → d, nach jedem Teil kurz prüfen):
  - a) Login: Supabase-Bibliothek per CDN mit fester Version; `src/core/supabase.js` (Verbindung),
    `src/core/auth.js` (anmelden, abmelden, Sitzung merken). Login mit E-Mail + Passwort
    (kein Magic Link: der würde Safari statt der Homescreen-App öffnen), gebaut aus den Bausteinen.
    Nicht angemeldet → Login-Ansicht; angemeldet → „System 0“ + Abmelden-Knopf
  - b) Lokale Datenbank: `src/core/store.js` mit IndexedDB (lesen, schreiben, weich löschen);
    `id`, `updated_at`, `deleted` werden automatisch gesetzt (siehe `datenmodell.md`)
  - c) Sync: erste Tabelle `einstellungen` (Schlüssel/Wert) als Migration `001_basis.sql` mit RLS;
    `src/core/sync.js`: Warteschlange lädt hoch, sobald Netz da ist; beim Start neue Daten holen;
    neuester `updated_at` gewinnt. Prüfen: auf dem Mac ändern → erscheint auf dem iPhone, auch nach Offline-Phase
  - d) Export: Knopf lädt alle Daten als JSON-Datei herunter
  - Keine Navigation, keine Module; Aussehen nur mit den vorhandenen Bausteinen (Feinschliff später, siehe Design-Runde)
  - Am Ende neue Dateien in `APP_FILES` von `sw.js` eintragen und `VERSION` hochzählen

  Stand:
  - [x] a) Login: Supabase 2.117.3 als eine UMD-Datei von jsDelivr, erst bei Bedarf geladen
        (`src/core/supabase.js`), im Service Worker offline gecacht. `src/core/auth.js`: „angemeldet“ =
        gespeicherte Sitzung im Gerät (Schlüssel `system0-auth`), dadurch auch offline angemeldet.
        Ansichten in `src/app/` (`login.js`, `start.js`), Grundlayout in `src/styles/app.css`
  - [x] b) `src/core/db.js` (IndexedDB: `daten`, `warteschlange`, `meta`), `src/core/store.js`
        (`getAll`, `get`, `save`, `remove`, `dumpAll`), `src/core/events.js` (Ereignis `daten`)
  - [x] c) Migration `001_basis.sql` (Trigger `sync_felder`, Tabelle `einstellungen`, RLS) in Supabase ausgeführt;
        `src/core/sync.js` + `sync-local.js`, Tabellenliste `src/core/tabellen.js`, `src/core/einstellungen.js`;
        Startansicht mit „Sync-Test“ (Testnotiz) und Abgleich-Status. Von Lukas geprüft: Mac → iPhone, auch nach Flugmodus
  - [x] d) `src/core/export.js` + Karte „Export“: JSON-Datei (Mac: Download, iPhone: Teilen-Menü → „In Dateien sichern“)
  - [x] Service Worker `v6`: holt neue Fassungen immer frisch (`cache: 'reload'`), App lädt bei Update einmal selbst neu,
        auf `localhost` immer zuerst das Netz
  - Merke: Die Karten „Sync-Test“ und „Export“ sind vorläufig in der Startansicht; Testnotiz fliegt raus,
    Export wandert in die Einstellungen, sobald es Navigation gibt
  - Merke: iPhone testet nur die gepushte Fassung (GitHub Pages); `localhost` gibt es nur auf dem Mac
- [x] Navigation (Tab-Leiste iPhone, Seitenleiste Mac)
  Plan (mit Lukas abgestimmt):
  - `src/core/router.js`: Hash-Adressen (`#/heute`, `#/einstellungen` …), funktioniert auf GitHub Pages
    ohne Extra-Einrichtung, Zurück-Knopf/-Wischen klappt. Module melden sich an mit
    `{ id, titel, symbol, ansicht }`; unbekannte Adresse → `#/heute`
  - `src/app/shell.js` + `src/styles/nav.css`: Rahmen der App.
    iPhone: Tab-Leiste unten (Abstand zur Home-Leiste), feste Reihenfolge Heute, To-dos, Kalender, Training, „Mehr“;
    „Mehr“ öffnet eine Liste aller übrigen Bereiche. Mac (ab 768 px): Seitenleiste links mit allen Bereichen.
    Aktiver Eintrag mit Neon-Akzent (wie Tabs)
  - Symbole: dünne Linien-SVGs, selbst gezeichnet, keine Bibliothek
  - Ansichten zum Start: „Heute“ als Platzhalter („kommt bald“), „Einstellungen“ mit Abgleich-Status,
    Export und Abmelden (aus der bisherigen Startansicht). Testnotiz/Sync-Test entfernen (Sync ist bewiesen).
    Weitere Bereiche erscheinen erst, wenn ihr Modul gebaut ist (keine leeren Seiten); ist ein Tab-Platz noch frei,
    rücken vorhandene Einträge nach
  - Aussehen nur mit vorhandenen Bausteinen und Tokens (Feinschliff in der Design-Runde)
  - Am Ende neue Dateien in `APP_FILES` von `sw.js` eintragen und `VERSION` hochzählen

  Stand:
  - [x] `src/core/router.js`: `register({ id, titel, symbol, ansicht })`, optional `nav: false`, `ende: true`;
        `ansicht({ signal })` – `signal` endet beim Verlassen (`on(name, fn, { signal })` in `events.js`).
        Ereignisse `route` und `bereiche`. Unbekannte Adresse → `#/heute` (ohne Verlaufs-Eintrag)
  - [x] `src/app/shell.js` (Rahmen), `nav.js` (Seitenleiste + Tab-Leiste), `nav-plan.js` (Reihenfolge, Tab-Plätze),
        `mehr.js` (`#/mehr`), `bereiche.js` (meldet alle Bereiche an), Stile `src/styles/nav.css`, Token `--sidebar`
  - [x] Symbole `src/ui/symbol.js` (Heute, Einstellungen, Mehr; neues Modul → Symbol dort ergänzen)
  - [x] „Heute“-Platzhalter in `src/module/heute/`, „Einstellungen“ (`src/app/einstellungen.js`) mit Abgleich, Export, Abmelden;
        Testnotiz und `start.js` entfernt
  - [x] „Mehr“ erscheint erst ab 6 Bereichen; jetzt (2 Bereiche) zeigt die Tab-Leiste Heute + Einstellungen
  - [x] Lokal geprüft: Mac-Seitenleiste, iPhone-Tab-Leiste, Zurück, unbekannte Adresse,
        „Mehr“ mit vorübergehenden Test-Bereichen (nur im Browser, nicht im Code)
  - [x] `sw.js` auf `v7`, neue Dateien in `APP_FILES`
  - [x] Von Lukas auf echtem iPhone (gepushte Fassung) und Mac geprüft

## Phase 1 – Alltag
- [x] To-dos (`module/todos.md`)
  Plan (mit Lukas abgestimmt, eine Sitzung, Teile a → b, nach jedem Teil kurz prüfen; Details in `module/todos.md`):
  - a) Grundfunktionen: Migration `002_todos.sql` (Tabellen `todo_bereiche`, `todos`), Modul `src/module/todos/`,
    Schnelleingabe-Feld oben, Liste nach Priorität und Datum, Abhaken, Bearbeiten/Löschen im Modal,
    Abschnitt „Erledigt“ (eingeklappt)
  - b) Bereiche: anlegen/umbenennen/löschen, Umschalter „Nach Priorität“ / „Nach Bereichen“
  - Aussehen nur mit vorhandenen Bausteinen und Tokens (Feinschliff in der Design-Runde)
  - Am Ende neue Dateien in `APP_FILES` von `sw.js` eintragen und `VERSION` hochzählen

  Stand:
  - [x] a) und b) gebaut und lokal geprüft (Details und Dateien in `module/todos.md`)
  - [x] `index.html` lädt jetzt auch `checkbox.css`, `modal.css` (bisher nur auf der Musterseite) und `todos.css`
  - [x] `sw.js` auf `v8`, neue Dateien in `APP_FILES`; auf `localhost` fragt der Service Worker jetzt
        immer beim Server nach (`cache: 'no-cache'`), sonst lieferte der Browser alte Dateien aus seinem Zwischenspeicher
  - [x] Migration `002_todos.sql` von Lukas in Supabase ausgeführt
  - [x] Von Lukas auf echtem iPhone (gepushte Fassung) und Mac geprüft, inkl. Abgleich
  - Merke: Die Funktionen der To-dos sind nicht endgültig. Änderungswünsche sammelt Lukas in
    `module/todos.md` unter „Wünsche für später“; umgesetzt werden sie als eigener kleiner Schritt
- [x] Design-Runde (abgeschlossen 04.11.2026, Stil „Stein & Licht“, siehe `design.md`): Lukas ist mit Design und Anordnung noch nicht zufrieden. Erst überarbeiten,
  wenn mit Navigation und To-dos echte Ansichten da sind. Dann gemeinsam festlegen, was sich ändern soll
  (Farben, Abstände, Schrift, Anordnung der Ansichten) und `design.md`, `tokens.css` und die Bausteine anpassen.
  Lukas' Punkte (Gespräch vom 04.11.2026):
  - Wirkt zu dunkel und zu leer, persönlicher Charakter fehlt. Mehr Premium-Gefühl
    (Vorbilder: Apple Fitness, Revolut). Weiße Akzente. Luftigkeit ist gut so.
  - Gewählt: Glas-Look (leicht durchscheinende Karten mit Unschärfe dahinter)
  - Bei jedem Tippen soll man auch ohne Überschrift sehen, wo man ist: jeder Bereich bekommt
    ein eigenes Kopfbild und eine eigene dezente Bereichsfarbe
  - Bilder: Claude zeichnet sie selbst als SVG. Stil: ästhetisch, japanische Blumen in passenden Farben,
    Training als Motiv; dazu japanische Sprüche
  - Navigation (Tab-Leiste, Seitenleiste) passt, Modal passt
  - To-dos: zu viele Kästen, alles nur untereinander, „Bereiche verwalten“ versteckt.
    Gewählt: Gruppen nach Zeit (Überfällig · Heute · Diese Woche · Später), Priorität als farbiger Punkt,
    kein Umschalter mehr
  - Einstellungen wirken plump. Gewählt: Kacheln (große Status-Kachel für den Abgleich, kleinere für den Rest)
  - „Alles sieht gleich aus“: mehr verschiedene Bausteine (Kopfbild, Kachel, Chips) statt überall dieselbe Karte
  - Physio ist wichtig und kommt direkt nach der Design-Runde (Roadmap entsprechend umgestellt)

  Plan (mit Lukas abgestimmt; eine Sitzung, Teile a → f, nach jedem Teil kurz prüfen):
  - a) Grundlook: `tokens.css` + `design.md`. Hintergrund heller (Graphit statt fast Schwarz),
    Glas-Flächen (halbdurchsichtig + `backdrop-filter: blur`), Weiß als Hauptakzent
    (Hauptknopf weiß mit schwarzer Schrift), kein Neon mehr: Zustände (Haken, Fortschritt) in Weiß.
    Neue Tokens für Bereichsfarben (`--farbe-heute`, `--farbe-todos`, `--farbe-einstellungen`,
    später `--farbe-physio`) und für Glas (Fläche, Unschärfe). Feiner Lichtschein oben in der Bereichsfarbe
  - b) Bausteine: Karte im Glas-Look, Knopf `primary` (weiß); neu: `kopfbild` (Illustration + Seitentitel + Spruch),
    `kachel` (Fläche mit Symbol, Wert, Text; groß/klein), `chips` (waagrechte Leiste antippbarer Kapseln).
    Musterseite `bausteine.html` ergänzen
  - c) Illustrationen: SVG je Bereich in `assets/bilder/` (Heute: z. B. Kirschblüten bei Sonnenaufgang,
    To-dos: Ahorn/Pinselstrich, Einstellungen: Chrysantheme o. ä., Physio später: Training/Bewegung),
    zart, ohne eigenen Hintergrund, Ränder weich auslaufend, in der Bereichsfarbe. Sprüche: kleine Liste japanischer Sprichwörter
    (japanisch + deutsche Übersetzung), wechselt täglich; Datei in `src/app/` oder `src/core/`
  - d) Heute: Kopfbild + Spruch des Tages; Inhalt bleibt Platzhalter (echte Heute-Übersicht ist ein eigenes Modul)
  - e) To-dos neu angeordnet: Kopfbild, Schnelleingabe, Gruppen nach Zeit (Überfällig · Heute · Diese Woche ·
    Später · Ohne Datum) ohne Kästen, nur mit Gruppen-Überschrift; Priorität als Punkt; Bereichs-Chips oben
    zum Filtern (Alle · Praxis · …) mit sichtbarem Chip „Bereiche bearbeiten“; „Erledigt“ bleibt eingeklappt unten.
    Auch auf dem Mac untereinander (keine Spalten)
  - f) Einstellungen als Kacheln: große Abgleich-Kachel mit Status-Ring, kleine Kacheln Export und Abmelden
  - Am Ende neue Dateien in `APP_FILES` von `sw.js` eintragen und `VERSION` hochzählen
  Stand:
  - [x] a) Grundlook: `tokens.css` (Graphit `#16161A`, Glas, Weiß als Akzent, Bereichsfarben, `--bereich` per `@property`),
        Lichtschein `.shell::before` in `app.css`, Glas für Karte/Leisten/Modal, Haken weiß gefüllt,
        Linie der Seitenleiste in Bereichsfarbe, `theme-color` angepasst; `design.md` aktualisiert; `sw.js` auf `v9`.
        Lokal geprüft (Mac + iPhone-Größe). Noch nicht von Lukas auf dem echten iPhone geprüft
  - [x] b) Bausteine: Knopf `primary` (weiß), neu `kopfbild.js`, `kachel.js`, `chips.js` (Stile `kopfbild.css`, `kachel.css`);
        `.symbol`-Stil von `nav.css` nach `components.css` (wird jetzt auch außerhalb der Navigation gebraucht).
        Musterseite: Chip-Leiste schaltet die Bereichsfarbe um, Beispiele in `src/bausteine-neu.js` (Kopfbild mit Testbild).
        `sw.js` auf `v10`. Lokal geprüft (Mac + iPhone-Größe)
  - [x] c) Illustrationen + Sprüche: `assets/bilder/heute.svg` (Kirschblüten), `todos.svg` (Bambus + Ensō),
        `einstellungen.svg` (Glyzinie), erzeugt mit `werkzeuge/kopfbilder.py`; `src/core/sprueche.js`
        (20 Sprüche, `spruchDesTages(versatz)`); Token `--font-jp` (Mincho); Bild-Maske blendet auch oben weich aus.
        Musterseite: Chip wechselt Farbe, Bild und Spruch. `sw.js` auf `v11`. Lokal geprüft (iPhone-Größe)
  - d), e), f): im neuen Stil umgesetzt, siehe „Stand (neuer Plan)“ unten

  **Richtungswechsel nach Teil c (04.11.2026):** Lukas hat eine Vorlage gezeigt
  (`docs/vorlagen/design-stein-licht.webp`). Davon nur das **Design** übernehmen, nicht die Inhalte
  (kein „STILL“, keine Texte daraus). Nicht japanisch, nicht orange/gold, sondern grau-weißlich.
  Das gilt jetzt statt der japanischen Bilder und Sprüche aus Teil c; a und b bleiben die Grundlage.
  Entscheidungen:
  - Bild oben wie in der Vorlage (fotorealistischer Stein im Lichtstrahl), von Claude selbst gebaut
    (SVG mit Verläufen, Unschärfe und Körnung), so nah wie möglich an der Vorlage, in Grau statt Gold
  - Untertitel: kursiver deutscher Spruch, wechselt täglich (eigene Sätze, keine Zitate)
  - Akzent: warmes Grau-Weiß (Elfenbein) für Labels, Strich, Symbole, aktiven Tab;
    Bereichsfarbe nur noch als ganz leichter Schimmer im Hintergrund
  - Kopfzeile: dezent „SYSTEM 0“ in gesperrter Serifenschrift oben auf jeder Seite
  - Navigation bleibt unten (Tab-Leiste iPhone, Seitenleiste Mac); keine Kapsel-Navigation oben
  Design-Merkmale aus der Vorlage: Serifenschrift (Apple „New York“ über `ui-serif`, kostenlos, schon auf
  den Geräten) für Titel, Werte und kursive Untertitel; kurzer Strich unter dem Titel; kleine Labels in
  gesperrten Großbuchstaben; Kacheln mit Symbol im abgerundeten Quadrat; großes Bild, das in den Inhalt übergeht;
  aktiver Tab mit kurzem Strich darunter.

  Neuer Plan (wartet auf Lukas' Okay; Teile g → i, danach d → f im neuen Stil, nach jedem Teil kurz prüfen):
  - g) Grundlook neu: `tokens.css` + `design.md`. Akzent Elfenbein (`--accent`), Serifen-Token `--font-serif`,
    Label-Stil (Großbuchstaben, Sperrung), Schimmer schwächer; `--font-jp` entfernen
  - h) Bausteine neu: Markenzeile „SYSTEM 0“; Kopfbild neu (großer Serifentitel, Strich, kursiver Spruch,
    Bild vollflächig, unten weich in den Inhalt auslaufend); Kacheln (Symbol im abgerundeten Quadrat, Label in
    Großbuchstaben, Wert in Serifenschrift); Tab-Leiste/Seitenleiste: aktiver Eintrag Elfenbein + Strich;
    Chips im neuen Stil. Neue Symbole für Abgleich, Export, Konto. Musterseite anpassen
  - i) Bilder + Sprüche: Stein-Szenen als SVG (dunkler Grund, Lichtstrahl schräg von rechts oben, Körnung).
    Je Bereich ein anderes Objekt, damit man sieht, wo man ist: Heute Kugel, To-dos gestapelte Steine,
    Einstellungen flacher Stein / Würfel, Physio später. Japanische Bilder, `werkzeuge/kopfbilder.py`
    (wird zum Stein-Werkzeug umgebaut) und Sprüche ersetzen: `sprueche.js` mit deutschen Sätzen
  - d) Heute, e) To-dos, f) Einstellungen wie oben geplant, aber im neuen Stil
  Stand (neuer Plan):
  - [x] d) Heute: `shell.js` baut jetzt für jeden Bereich den Kopf (`kopfbild` statt einfachem Titel; Spruch je Bereich
        verschieden); Router-Optionen `bild` und `ueber`. Heute: Stein-Kugel, Datum über dem Titel, Spruch.
        Bilder ohne eigenen Hintergrund, Ränder weich (rechts erst ab 560 px). `sw.js` auf `v16`.
        Lokal geprüft (iPhone-Größe, mittlere Breite, Mac-Breite). To-dos/Einstellungen haben schon den großen Titel,
        ihr Bild kommt in e) und f)
  - [x] Bilder ersetzt: Lukas fand die selbst gezeichneten SVG-Steine zu künstlich und sah Bildkanten. Jetzt Fotos
        von Lukas (Bild-KI), je Bereich 3 Varianten (`assets/bilder/<bereich>-1…3.webp`), täglich wechselnd
        (`desTages` in `sprueche.js`); To-dos und Einstellungen haben ihre Bilder damit schon. Einbau per
        `mix-blend-mode: lighten` + Maske, keine Kante mehr. `werkzeuge/kopfbilder.py` und die SVGs entfernt.
        `sw.js` auf `v17`. Lokal geprüft (iPhone-Größe, Mac-Breite)
  - [x] e) To-dos neu angeordnet (Details in `module/todos.md`): Chips, Gruppen nach Zeit, Prio-Punkt, keine Kästen.
        Dazu: Spruch nur noch auf Heute (Router-Option `spruch: true`), Kopf ohne Spruch kompakter (`kopf--kompakt`).
        `sw.js` auf `v18`. Lokal geprüft
  - [x] f) Einstellungen als Kacheln: große Kachel „Abgleich“ (`src/app/abgleich-kachel.js`; Zustand groß, Uhrzeit und
        wartende Änderungen klein, Antippen = abgleichen, Symbol dreht sich beim Abgleich, Fehler in `--warn`),
        kleine Kacheln „Export“ und „Konto“ (Abmelden mit kurzer Rückfrage). `sync-karte.js`/`export-karte.js` entfernt.
        `sw.js` auf `v19`. Lokal geprüft (iPhone-Größe, Mac-Breite, Zustände per Test-Ereignis)
  - [x] Nach Lukas' Prüfung auf dem Mac: Foto verschmolz in seinem Browser nicht (dunkles Rechteck) → Kopfbild jetzt
        `background-blend-mode` statt `mix-blend-mode`, Maske links ganz auf 0. Kacheln filigraner und ruhiger
        (kleinere Symbole, Wert 20 px, weniger Innenabstand). `sw.js` auf `v20`. Lokal geprüft (iPhone-Größe, Mac-Breite)
  - [x] Sichtbarer „Klick“ beim Seitenwechsel behoben: Fotos aller Bereiche werden beim Start vorgeladen
        (`src/app/kopfbilder.js`), Einblende-Animation entfernt. `sw.js` auf `v21`
  - [x] Von Lukas auf dem Mac geprüft: „passt“. Runde abgeschlossen
  - Offen/später: iPhone-Test der letzten Fassung (Lukas pusht selbst). Lukas will später in eigenen Sitzungen
    nochmal ans Design (Feinschliff); dafür reichen `design.md` und diese Notizen
  - [x] g) Grundlook neu: `tokens.css` (Graphit `#151515`, warmes Weiß/Grau, Akzent Elfenbein `#E9E3D7`,
        gedämpfte Bereichsfarben, Schimmer 16 %, `--font-serif`, `--fs-display`, `--fs-label`, `--sperrung`;
        `--font-jp` entfernt). Überschriften (Seite, Karte, Modal, Kopfbild, Markenname Seitenleiste) in Serifenschrift.
        `design.md` aktualisiert, `sw.js` auf `v12`. Lokal geprüft (iPhone-Größe)
  - [x] h) Bausteine neu: `schrift.css` (`.marke`, `.label`, `.strich`); Markenzeile in `shell.js` (iPhone) und
        Seitenleiste (Mac); `kopfbild` neu (Bild vollflächig, großer Serifentitel, Strich, kursiver Spruch als Text);
        Kacheln (Symbol im abgerundeten Quadrat, Label, Wert in Serifenschrift, groß = Symbol links); Chips in
        Serifenschrift, gewählt Elfenbein; Navigation aktiv in Elfenbein + Strich; neue Symbole `abgleich`, `export`, `konto`.
        Musterseite angepasst (Kopf noch ohne Bild). `sw.js` auf `v13`. Lokal geprüft (iPhone-Größe, Mac-Breite)
  - [x] i) Stein-Bilder + deutsche Sprüche: `werkzeuge/kopfbilder.py` neu (Stein-Szenen), `assets/bilder/heute.svg`
        (Kugel), `todos.svg` (Steinstapel), `einstellungen.svg` (Quader), je ca. 3,5 KB; japanische Bilder ersetzt.
        `sprueche.js` mit 20 deutschen Sätzen (`spruchDesTages` liefert jetzt Text). Kopfbild-Maske ringsum weich.
        `sw.js` auf `v14`. Lokal geprüft (iPhone-Größe, Musterseite)
  - [x] Service Worker repariert (`v15`): lokal (localhost) baut er jede Anfrage neu aus der Adresse
        (`new Request(url, { cache: 'no-cache' })`) und liefert bei Fehlern eine saubere Fehlerantwort.
        Vorher kam lokal teils die alte Fassung oder eine Seite ohne Stil. Von Lukas auf dem Mac bestätigt
  - Merke: Zeigt der Browser lokal noch die alte Fassung, hart neu laden (⌘ + ⇧ + R)
  Geklärt mit Lukas:
  - To-do-Gruppen auf Mac und iPhone untereinander
  - Kopfbilder fest (kein Wechsel nach Tageszeit). Nicht plump: ohne eigenen Hintergrund,
    Ränder weich ins Seiten-Hintergrund auslaufen lassen (Verlauf/Maske), eher zart als flächig
  - Neon-Grün fällt weg: Akzent ist Weiß, dazu pro Seite ein leichter Farbschimmer in der Bereichsfarbe
    (Lichtschein oben, Kopfbild, kleine Details). `--accent` wird Weiß; Haken, aktiver Tab usw. entsprechend
- [x] Physio mit Mindmap, erste Fassung (`module/physio.md`) – vorgezogen aus Phase 2, abgeschlossen 05.11.2026
  Mindmap als Hauptansicht (helles Overlay, Suche, Fokus-Karte mit Gleiten, Verknüpfen/Anlegen direkt dort,
  Zurück-Wischen Schritt für Schritt), Eintrag mit Feldern je Art und Autospeichern, Bilder (Galerie im Eintrag,
  Bälle schwarz-weiß in der Karte, Mac: Ziehen/⌘V). Migrationen `003_physio.sql`, `004_physio_bilder.sql`; `sw.js` `v33`.
  Neu im Kern dabei: `src/core/dateien.js` (Dateien local-first, auch für spätere Module), lokale DB Version 2,
  Abgleich überspringt fehlende Tabellen. Weiteres sammelt Lukas beim Befüllen unter „Wünsche für später“ in `module/physio.md`
- [x] Kalender persönlich, mit Google-Kalender-Anzeige (`module/kalender.md`) – erste Fassung abgeschlossen 08.11.2026
  Liste „Nächste Termine“ + Woche, Termin anlegen/bearbeiten/löschen, Schnelleingabe mit Erkennung („Mo 18 Uhr Training“),
  Google nur lesen über geheime iCal-Adresse + Supabase-Funktion `google-kalender` (Termine nur im Gerät zwischengespeichert).
  Migration `005_kalender.sql`; `sw.js` `v38`. Testseiten `tests/kalender-erkennen.html`, `tests/kalender-ical.html`.
  Kopfbild vorbereitet, Fotos fehlen noch. Weiteres unter „Wünsche für später“ in `module/kalender.md`
- [x] Design-Runde 2: Glas-Dashboard (08.11.2026)
  Entschieden mit Lukas: Look exakt wie sein Reel „Glassy Dashboard“ (statt der älteren Dashboard-Vorlagen),
  immer hell, eine wählbare Akzentfarbe färbt die ganze Stimmung, iPhone = schwebende Glas-Kapsel unten,
  Mac = Glas-Seitenleiste links, einklappbar. „Stein & Licht“ pausiert (Kopfbilder werden nicht mehr gezeigt).
  Stand: Musterseite `muster/glas.html` (+ `glas.css`, `glas-teile.css`, `glas.js`) bleibt als Vorlage für die
  Heute-Übersicht (Hero-Karte mit Ring, Kennzahl-Kacheln, Schnellaktionen, Verlauf- und Donut-Diagramm).
  App umgestellt: `tokens.css` (alles aus `--accent` gemischt), Farbwolken-Hintergrund in `base.css`, `nav.css`/`nav.js`
  (Kapsel + Seitenleiste mit gleitender Pille), Karten/Kacheln/Knöpfe/Tabs/Modal/Chips als Glas bzw. Pillen,
  Seitenkopf ohne Bild, To-do- und Termin-Gruppen als Glaskarten, Serifenschrift entfernt.
  Akzentfarbe: `src/core/akzent.js` + Kachel in den Einstellungen (synchronisiert). Funktionen unverändert. `sw.js` `v39`.
  Erledigt (09.11.2026, `sw.js` `v69`): `bausteine.html` ohne „Bereichsfarbe“/Kopfbild (jetzt Chips-Muster). Statusleiste: dunkler Streifen hinter Uhrzeit/Akku
  ist schon da (`base.css`). Von Lukas auf dem iPhone geprüft.
- [x] Heute-Übersicht (`module/heute.md`) – als Glas-Dashboard, Plan a)–e) fertig (09.11.2026):
  a) Rechnungen, Kopf, Hero, 4 Kacheln, b) Kalender-Karte, Verlauf, Donut, c) Seitenleiste mit Abschnitten,
  d) Akzent-Knopf, Neu-Menü, Schnellaktionen (Router-Zusatz `#/todos/neu`), e) Suche (Seitenleisten-Feld + ⌘K,
  `src/app/suche.js`, öffnet Treffer über `#/<bereich>/<id>`). Such-Einstieg iPhone (09.11.2026, `v69`): Lupe im Heute-Kopf (nur < 768 px, `emit('suche')` → Hülle öffnet Suche) und „Suchen …“ oben in „Mehr“.
- [x] Routinen, ohne Sperre (`module/routinen.md`) – gebaut 09.11.2026: Karten je Routine mit 7-Tage-Verlauf und Serie,
  Bearbeiten (Schritte als Zeilen), Durchlauf als Vollbild, Leiste auf Heute. Migration `006_routinen.sql`; `sw.js` `v45`.
  Fix 09.11.: Abgleich (Migration `007`, `reihenfolge` → `bigint`), Punkte = Woche Mo–So; `sw.js` `v46`.
  Migration ausgeführt, mit Lukas auf Mac und iPhone geprüft.

## Phase 2 – Körper
- (Physio: Datenbank und Suche → nach Phase 1 vorgezogen)
- [x] Trainings-Notebook mit Übernahme von Übungen aus Physio (`module/training.md`)
  - [x] Erste Fassung (09.11.2026): Einheiten, Sätze, Übungen (eigene + Verweis nach Physio, Hyrox-Vorlagen),
        Verlauf/Bestwert je Übung. Migration `008_training.sql`; `sw.js` `v47`. Offen: Migration ausführen, auf Geräten prüfen
  - [x] Wochenpläne + Training auf Heute (09.11.2026): Pläne (wöchentlich, einer aktiv), Plan-Einheiten mit Ziel-Sätzen,
        Start aus Plan (Sätze vorbefüllt), Kachel/Leiste/Schnellaktion auf Heute. Migration `009_training_plaene.sql`; `sw.js` `v48`.
        008 + 009 ausgeführt, von Lukas auf Geräten geprüft.
  - [x] v2 nach Rückmeldung (09.11.2026): entschlackt (Art/RPE raus), „Heute“ mit großem Start, Start je Plan-Einheit nur am
        eigenen Tag, Durchlauf als Vollbild (Satz für Satz, −/+, RIR 1–4, „Wie war's?“), „Zuletzt …“ je Übung. Migration
        `010_training_rir.sql`; `sw.js` `v51` (inkl. Wochen-Leiste im Hero-Stil). 010 ausgeführt, von Lukas auf Geräten geprüft
  - [x] Training in der Suche (⌘K) (09.11.2026): Gruppen „Trainings-Übungen“ (→ `#/training/uebung:<id>`) und
        „Trainingspläne“ (→ `#/training/plaene:<id>`), keine Einheiten. `sw.js` `v52`. Von Lukas auf Geräten geprüft.

## Phase 3 – Kopf & Richtung
- [x] Lebensziele und Visionen (`module/ziele.md`)
  - [x] Erste Fassung (09.11.2026): Bereiche mit Vision, Ziele (Warum, Zieldatum, Status), Schritte, „Nächster Schritt“ auf Heute,
        Suche. Migration `011_ziele.sql`; `sw.js` `v53`. 011 ausgeführt, von Lukas auf Geräten geprüft
- [x] Affirmationen täglich, passend zu den Zielen (`module/affirmationen.md`)
  - [x] Erste Fassung (09.11.2026): Seite je Ziel, Vorschlag aus dem Warum, „Affirmation des Tages“ auf Heute, Suche.
        Migration `012_affirmationen.sql`; `sw.js` `v54`.
        Ziele heißen in der App jetzt „Visionen“ (Ziel → Schritt, Schritt → Teilschritt), `sw.js` `v55`.
  - [x] Migration 012 ausgeführt, Affirmationen, Visionen und Heute auf Geräten geprüft (09.11.2026)
- [x] Gewohnheiten aufbauen und abbauen (`module/gewohnheiten.md`)
  - [x] Erste Fassung (09.11.2026): Aufbauen (abhaken/Anzahl/Zeit), Abbauen (Tage ohne, Rückfall mit Auslöser-Chips),
        Leiste auf Heute. Migration `013_gewohnheiten.sql`; `sw.js` `v58`.
  - [x] Migration 013 ausgeführt, auf Geräten geprüft (09.11.2026)

- [x] Zähler gehen beim Entfernen auf 0 (09.11.2026): Training zählt nur Einheiten mit Inhalt (Sätze oder Dauer/Gefühl/Belastung/Notiz),
      in Training und Heute gleich; Einheit löschen räumt alle Sätze frisch gelesen weg; Gewohnheit zurücksetzen entfernt
      zweite Tageseinträge (anderes Gerät); Routine löschen räumt Logs weg; Ring/Balken zeigen bei 0 keinen Punkt bzw. kein Leuchten. `sw.js` `v62`
      Training ohne Plan: kein Standardziel 3 mehr, nur „0 Einheiten“ ohne Balken. `sw.js` `v65`

## Phase 4 – Wissen & Kreativ
- [x] Wissen-Quiz (`module/wissen.md`)
  - [x] Erste Fassung (09.11.2026): Daily (5 neue Fragen/Tag, Serie), Endlos (Themen, neue zuerst), Statistik, Import aus Claude-Chat,
        Karte auf Heute, 150 Fragen in 6 Themen. Migration `014_wissen.sql`; `sw.js` `v60` (Fragen überarbeitet: verständlicher, Anatomie/Physio schwieriger).
  - [x] Thema Muskeln, Teil 1 (Arm + Bein, 368 Fragen, Generator `tools/quiz/`), `sw.js` `v61`. Teil 2 Rumpf/Atmung/Beckenboden/Hals/Nacken/Kau (124 Muskeln, 496 Fragen), `sw.js` `v63`.
  - [x] Thema Bänder (42 Bänder, 117 Fragen), `sw.js` `v64`. 014 ausgeführt, von Lukas auf Geräten geprüft (inkl. Zähler bei 0)
- [x] Bücher (`module/buecher.md`)
  - [x] Erste Fassung (09.11.2026): Liste nach Status, Cover (Foto oder Open Library), Markdown-Editor, Leseansicht, Suche.
        Migration `015_buecher.sql`; `sw.js` `v67`. 015 ausgeführt, von Lukas auf Geräten geprüft
- [x] Insta-Organizer (`module/insta.md`)
  - [x] Erste Fassung (09.11.2026): Skript-Import aus Claude (JSON, Schlüssel = Update), Kurzfassung je Post, Planer/Monat, Hashtag-Sets,
        Zahlen von Hand bzw. per Import, Export für eigenen Agenten, Erkenntnisse, Heute-Leiste, Suche. Migration `016_insta.sql`; `sw.js` `v68`.
        016 ausgeführt, von Lukas auf Geräten geprüft

## Phase 5 – Ausbau
- [x] Routinen-Sperre (`module/routinen.md`)
  - [x] Gebaut (09.11.2026): Schalter + Startzeit je Routine, Vollbild-Sperre, „Heute aussetzen“. Migration `017_routinen_sperre.sql`; `sw.js` `v70`.
        017 ausgeführt, von Lukas auf Geräten geprüft
- [x] Physio: Kosmos-Startseite mit Bubbles (`module/physio.md` → „Plan Kosmos“)
  - [x] Gebaut (09.11.2026): heller Glas-Kosmos, Bubbles je Pfad, Hover = eindringen, Klick = Innenansicht; Art Trainingsform.
        Migration `018_physio_trainingsform.sql`; `sw.js` `v72`. 018 ausgeführt, von Lukas auf Geräten geprüft
  - [x] Mindmap im Glas-Kosmos-Stil (09.11.2026): Glas-Bubbles statt Pillen, Lichtfäden, Schweben unregelmäßig (Kosmos + Mindmap),
        Bubble antippen = schwebt in die Mitte, Rest blendet aus; Knopf „Text“ öffnet den Eintrag (Glas-Karten). `sw.js` `v73`. Geprüft: Schweben gefiel nicht
  - [x] Wolken statt Schweben (09.11.2026): feste Plätze, Wolken-Form, Hover = leicht größer + Wabbeln, Linien von Anfang an,
        Kosmos-Bubble gleitet beim Klick in die Mitte; Name „Physio“. `sw.js` `v74`. Offen: auf Geräten prüfen
  - [x] Lernpfade (09.11.2026, `module/physio.md` → „Plan Lernpfade“): Region → Krankheitsbild → Muskel/Trainingsform → Übung,
        Pfad-Leiste oben. `sw.js` `v75`. Offen: auf Geräten mit echten Regionen prüfen
  - [x] 3D-Kugeln + Weiterhangeln im Kosmos (09.11.2026): Kosmos nutzt die Fokus-Karte, Mitte antippen = anderes Interface. `sw.js` `v76`.
        Gerät zeigte altes JS + neues CSS (GitHub-CDN lieferte beim Update kurz alte Datei) → `sw.js` holt mit `?v=VERSION`, `v77`.
  - [x] Art-Liste und Mindmap-Suche sind ein Overlay (09.11.2026, `tiefe.js` weg). `sw.js` `v78`.
  - [x] ~~Physio-Kugel = Listen-Suche (v79)~~ → falsch herum. Glas-Innenansicht für alle Kugeln, edler, flüssig gemessen. `sw.js` `v80`. Offen: auf Geräten prüfen
  - [x] Physio-Kugel (10.11.2026, `v87`): Bereiche selbst festlegen, Suche + Verlauf oben im Kosmos, Fußzeile weg. Offen: `021` ausführen, Geräte
- [x] Extra-Themen (09.11.2026, eine Sitzung, Block für Block)
  - [x] 1. Wiederherstellen: Kachel in Einstellungen, Export-JSON → Vorschau je Tabelle → einspielen (lokal + Sync, nichts löschen,
        gleiche id = überschreiben). `src/core/wiederherstellen.js`, `src/app/wiederherstellen-kachel.js`; `sw.js` `v81`
  - [x] 2. Kalender: Wiederholungen (eigene Termine), Monatsansicht, fällige To-dos. Migration `019_termine_wiederholung.sql`; `sw.js` `v82`
  - [x] 3. To-dos: Schnell-Knöpfe, Wischen (abhaken/löschen + Rückgängig), Erledigte > 30 Tage ausgeblendet. `sw.js` `v83`
  - [x] 4. Heute: Kacheln per lange drücken + ziehen umordnen (pro Gerät). `sw.js` `v84`
  - [x] 5. Physio: einmalige Hinweise (Mitte öffnen, Lösen), Titel/Kurz enger, Art-Chips am Mac umbrechen. `sw.js` `v85`
  - [x] 6. Mitteilungen (Web Push) – geprüft: kostenlos (Supabase Free: Edge Functions, pg_cron, pg_net; Apple-Push gratis),
        keine Secrets im Code (VAPID-Schlüssel nur als Supabase-Secret `VAPID_KEYS`, erzeugt mit `tools/vapid.html`).
        iPhone nur als Home-Bildschirm-App (iOS 16.4+). Gebaut: Kachel „Mitteilungen“ (Einstellungen, an/aus je Gerät,
        Vorlauf 5/15/30/60 Min.), `src/core/mitteilungen.js` (Abo), `src/core/erinnerungen.js` (plant 14 Tage: Termine inkl.
        Wiederholungen, ganztägige 8:00; Routinen mit eigener Startzeit, außer fertig/ausgesetzt), `sw.js` zeigt die Mitteilung
        (Antippen öffnet Kalender/Routinen). Edge Function `supabase/functions/erinnerungen/index.ts` (`jsr:@negrel/webpush`),
        Migration `020_erinnerungen.sql` (Tabellen, `erinnerungen_faellig()`, Cron). `sw.js` `v86`.
        Grenze: geplant wird nur, wenn die App in den letzten 14 Tagen offen war. Offen: Einrichten (Lukas) + auf Geräten prüfen
  - [x] 7. Abschluss: alle „Wünsche für später“ und offenen Punkte der Modul-Dokus abgehakt oder als „bewusst gestrichen“ markiert.
        Physio-Kugel-Funktionen gebaut (10.11.2026).

**Stand 09.11.2026:** Alle Phasen und Extras gebaut. Offen bei Lukas: Migrationen 019 + 020 ausführen, Edge Function
„erinnerungen“ anlegen (VAPID_KEYS aus `tools/vapid.html`, VAPID_KONTAKT, „Verify JWT“ aus), alles auf Geräten prüfen.
Nächster Schritt: Lukas wählt aus den Physio-Vorschlägen (~~Verknüpfen im Kosmos~~ `v88`, ~~Schnell-Notiz~~ `v89`, ~~Zufall~~ gestrichen; ~~Lücken finden~~ `v90`; ~~Verknüpfung mit Notiz + schwebende Notiz~~ `v91`) – alle umgesetzt, „+ Verknüpfen“ von Lukas geprüft (10.11.2026). Grober Plan fertig.
Offen bei Lukas: 019–023 ausführen, Edge Function „erinnerungen“ einrichten, Rest auf Geräten prüfen, neue Wünsche melden.
- ~~Notion-Anbindung~~ gestrichen (Lukas, 09.11.2026: nicht mehr gewünscht)
- ~~Idee KI-Auswertung~~ bewusst gestrichen (09.11.2026; kostet je nach Anbieter Geld bzw. Datenschutz);
      kostenlos jetzt schon: Export-JSON in einen Claude-Chat geben

## Phase 6 – Design-Überarbeitung (10.11.2026)
Entscheidungen Lukas: Bereichs-„Emoji“ = vorhandene Linien-Symbole, dezent; Ecken „fein“; Titel groß + kräftig mit Symbol.
Vorschau ohne Login: `tests/vorschau.html` (lokal, Supabase aus; nur Testdaten in IndexedDB).
- [x] 1. Seitenleiste: Klapp-Knopf weg, schmal + Aufklappen beim Drüberfahren; Zeiger gleitet ohne Nachfedern
      (Ursache Sprung: `--feder` schwingt ~10 % der Strecke über, dazu Breite/Höhe-Nachlauf beim Ein-/Ausklappen)
- [x] 2. Heute: Bearbeiten-Modus mit festem Raster statt Drag & Drop (`module/heute.md`), `sw.js` `v93`
- [x] 3. Bereichsfarben (`--c-<id>`, `data-bereich` → `--bereich`) in Navi, Seite und Heute-Feldern (`design.md`)
- [x] 4. Akzente Weiß + Graphit (`akzent-neutral.css`), Nebentext kontrastreicher (`design.md` → Akzentfarbe)
- [x] 5. Überschriften größer/edler (`--fs-seite` 42 px, 650) mit Bereichs-Symbol im Seitentitel und in Heute-Karten
- [x] 6. Knöpfe: eine Höhe (`--knopf`), nebeneinander (`.knopfreihe`, Fenster-Fuß am iPhone gleich breit); Prüfskript fand keine gestapelten Paare
- [x] 7. Ecken/Glaskante: Radien 16/22/10 als Tokens, 0,5-px-Lichtrand, Innenlicht, ruhiger Schatten (`design.md`), `sw.js` `v98`
**Stand 10.11.2026:** Design-Überarbeitung 1–7 fertig, lokal am Mac (1300 px) und in iPhone-Größe geprüft (Koralle, Weiß, Graphit).
Offen bei Lukas: auf Geräten prüfen (v. a. Hover-Leiste, Bearbeiten-Modus am iPhone, Akzente Weiß/Graphit).
- [x] 8. Rückmeldung Lukas: Bereichsfarben zurückgebaut (alles einheitlich), dafür wählbarer **Unterton** (`design.md`), `sw.js` `v99`.
      Lokal geprüft: Koralle+Gold, Weiß+Rosé (Mac), Graphit+Gold (iPhone). Offen: auf Geräten prüfen.
- [x] 9. Runde 2 – Seitenleiste: Auf/Zu per Klasse `shell--leiste-offen` (nav.js `leisteKlappen`) statt `:not(:hover, :has(:focus-visible))`
      (Safari rechnete das nicht zuverlässig neu → Abschnitts-Namen blieben stehen/fehlten; Text blendete vor der Breite ein).
      Auf sofort (240 ms), zu nach 140 ms; Text zu sofort weg, auf erst nach 90 ms. Heute: Leiste schiebt den Inhalt. `sw.js` `v100`
- [x] 10. Runde 2 – Module außer Heute: Musterseite `muster/runde2.html` (Kopf A Glas-Leiste / B Plakette / C Editorial,
      Abschnitte 1 Glas-Kasten / 2 Reiter / 3 Linie, Bereichs-Muster je Modul). Lukas wählt: Kopf A, Abschnitte 1, alle Muster.
- [x] 11. Kopf A (`ui/kopfbild.js`) mit Abschnitt + Kennzahlen (`kennzahlen.js` je Modul), Muster je Bereich (`kopf-muster.css`), `sw.js` `v101`
- [x] 12. Abschnitts-Überschriften als Glas-Kasten (`ui/abschnitt.js`, Stil in `schrift.css`) in To-dos, Kalender (Liste/Woche/Monat),
      Gewohnheiten, Training (Plan, Heute), Insta-Post. `sw.js` `v102`
**Stand Runde 2 (10.11.2026):** 9–12 fertig, lokal geprüft am Mac (1300 px) und iPhone-Größe. Offen bei Lukas: auf Geräten prüfen
(v. a. Leiste in Safari, Muster-Stärke).
- [x] 13. Rückmeldung Runde 2: Leiste ruckelte (margin-Übergang rechnete Heute jedes Bild neu, Zeiger-Messung je Bild).
      Jetzt: Inhalt weicht in **allen** Bereichen aus, gleitet per FLIP/Web Animations (`app/gleiten.js`, 260 ms, Heute-Felder einzeln),
      Zeiger nur bei neuer Höhe, Leiste `contain`. Kopf-Kennzahlen ohne Trennstriche. Training-Karte „Diese Woche“ gestrichen,
      Kopf zeigt Einheiten · Minuten · Wochen in Folge. `sw.js` `v103`. Offen bei Lukas: Gefühl in Safari/am Mac prüfen.
- [x] 14. Sprung noch zu heftig (Kurve `--ease` legte ~80 % der Strecke ins erste Drittel): Leiste + Inhalt jetzt 420 ms,
      sanfte Kurve `cubic-bezier(.45,0,.2,1)`, startet sofort; Text blendet ab 160 ms ein. `sw.js` `v104`
**Stand 10.11.2026:** Lukas: Leiste wirkt ruhig, Feinschliff (Tempo, Felder-Verzerrung beim Gleiten) evtl. später.
Runde 2 abgeschlossen. Nächster Schritt: iPhone-App-Icon (stille Stein-Null auf weißem Schimmer) + Funktions-Vorschläge.
Vorgemerkt (später): Sonntags-Reflexion zum Durchklicken über alle Bereiche.
- [x] 15. App-Icon: Muster `muster/icon.html` (A Marmor, B Graphit, C graviert). Lukas: Null von C + Hintergrund von A →
      `assets/icons/icon.svg`, PNG 180/192/512 per Chrome headless gerendert, Manifest `background_color` #F6F5F2, `sw.js` `v105`.
      Offen bei Lukas: Icon am iPhone neu vom Homescreen hinzufügen (iOS behält das alte sonst).
- [x] 16. Leiste: Logo oben links = App-Icon, Profil „L“ als gravierte Stein-Kachel (`avatar-l.svg`), `sw.js` `v106`
- [x] 17. Fensterleiste (Mac-Web-App) / Statusleiste färbt sich wie der Hintergrund: `core/akzent.js` setzt `theme-color` = aufgelöstes `--bg`
      nach dem Überblenden (Zeitgeber + `transitionend`), `sw.js` `v107`
- Vorschläge Funktionen (10.11.2026, nur Liste im Chat): Wochenrückblick (= Sonntags-Reflexion), Erinnerungen, Inbox, Training-Fortschritt,
  Zitate aus Büchern, Gewohnheiten↔Ziele, Quiz-Wiederholung, Backup-Export, Heute-Abendmodus, Insta-Auswertung.

## Phase 7 – Funktionen je Modul (Wünsche Lukas, 10.11.2026)
Reihenfolge, je Punkt eigener Commit + `sw.js` hochzählen, lokal Mac + iPhone-Größe prüfen:
- [x] 1. Heute: jede Box (auch klein) zeigt den Modulnamen (v109)
- [x] 2. Kalender (v114): Chips Liste · Tag · Woche · Monat; Tag/Woche als Zeitraster mit Glas-Blöcken, Jetzt-Linie, iPhone-Woche 3 Tage wischbar
- [x] 3. To-dos (v110): Box „Heute“ + „Morgen“ vorneweg; morgige rutschen am Folgetag nach Heute; nicht erledigte von gestern
      unten als „Nicht erledigt“ mit Datum; Strich neben dem Titel weg; Bereichs-Chips unter „Neues To-do“ weg (Bereiche bleiben)
- [x] 4. Routinen: strukturierter anordnen (Abschnitte Morgen/Abend/Weitere, v111)
- [x] 5. Quiz (v112): Statistik volle Breite; Daily-Box mittig mit „Starten“ und mehr Text; Endlos als schmalerer, gefüllter Balken mit allen Themen
- [x] 6. Bücher (v115, Migration 024): Bücher in Glas-Box; Seiten-Kreis unten rechts am Cover (manuell setzen); „Zusammenfassung“ mit Seitenzahl,
      erscheint unter dem Buch; Knopf „Absatz“ für Lieblingsstellen, wählbar auf Heute
- [x] 7. Einstellungen: Abmelden-Knopf volle Breite (Konto-Kachel `gross`, `app/einstellungen.js`, v113)
Stand 10.11.2026: Phase 7 komplett (1–7) und lokal geprüft (Mac 1300 px + iPhone). 024 in Supabase ausführen.
Später: Physio, Insta.

## Phase 8 – Einstellungen: Prompts & Verlauf (10.11.2026)
Plan:
- [x] 1. Kachel „Prompts“ (`app/prompts-kachel.js`): Liste Titel + Text, je Prompt „Kopieren“ und „Bearbeiten“ (Fenster mit Löschen),
      „Neuer Prompt“. Gespeichert als Einstellung `prompts` (Liste, synchronisiert, keine neue Tabelle).
      Vorlagen (`app/prompt-vorlagen.js`), solange nichts gespeichert ist: „Neue Sitzung“, „Lernzettel“.
- [x] 2. Kachel „Verlauf“ (`app/verlauf-kachel.js`), aufklappbar; Stichpunkte statisch in `app/verlauf.js`
      (aus git log, `start.md`, Roadmap). Neue Schritte unten anhängen.
- [x] 3. Lernzettel-Prompt mit Platzhaltern Aufteilung / Aufbau / Ziel. Notion später evtl. (bräuchte geheimen Token → Edge Function).
Stand 10.11.2026: Phase 8 fertig (v118), lokal geprüft (Mac + iPhone 375 px): Kopieren, Bearbeiten, Speichern, Löschen, Verlauf auf/zu.
- [x] 4. Prompts je Eintrag auf-/zuklappbar (zu: Titel + Kopieren, auf: ganzer Text + Bearbeiten), nichts ragt aus der Box. Vorlage „Lernzettel → Physio“:
      Claude prüft/korrigiert, schreibt Physio-Punkte im festen Stil (kurz, Felder mit •, Notizen MERKE/SO STELLST DU ES DIR VOR/PRAXIS/QUIZ)
      und eine SQL-Datei `supabase/physio-import/<thema>.sql` für den SQL-Editor (Einträge + Verknüpfungen per Titel), Sync holt sie ab (v119).
- [x] 5. Physio „Datenbank“ (v120): Lernzettel-Vault unter dem Kosmos statt SQL-Import. Claude legt aus Datei + Prompt `lernzettel/physio/<thema>.md` + `index.json` an (`module/physio.md`).
- [x] 6. Alte SQL-Fassung von „Lernzettel → Physio“ wird beim Öffnen der Prompts automatisch durch die neue ersetzt (v121).

## Phase 9 – Gewohnheiten-Raster + Overlay-Design (22.11.2026)
Plan:
- [x] 1. (v125) Gewohnheiten wie „FocusHero“: je Gewohnheit Glas-Karte (Symbol, Name, Summe), Pillen „Heute“ + Serie (Flamme),
      Jahres-Raster (Wochen-Spalten Jan–Dez, Mo/Mi/Fr), Stufen aus Akzent/Unterton, heute mit Rand, iPhone wischbar ab heute.
      Daten reichen → keine Migration. Lukas: bunt je Gewohnheit (`--gew-1…6`). Lokal geprüft Mac 1300 px + iPhone 375 px.
- [–] 2. (abgeschlossen 23.11., überholt) Seiten-Design (Lukas: alle Seiten sehen gleich aus, wirken leer/„reingeklatscht“ aus losen Blöcken): Muster `muster/seiten.html`
      (A Bühne · B Farbiger Kopf + Bento · C Ordner-Reiter). Lukas wählt **B**.
- [x] 3. (v126) Farbkopf auf allen Seiten (`kopfbild.css`), Bento (`bento.css`) in To-dos + Gewohnheiten (`design.md`). Lokal geprüft Mac + iPhone.
- [x] 6. (v127) Lukas: „eher A, aber nicht alles zusammengefasst“. Bento raus, Karten/Abschnitte wie davor, Tokens `--luft`/`--innen`/`--leiste`,
      `.leiste` mit eingebautem Knopf (To-dos). Lokal geprüft Mac + iPhone.
- [x] 7. (v128) System A in allen Modulen: `--luft`/`--innen` überall, `ui/leiste.js` (Kalender, Insta, Visionen), doppelte Hauptknöpfe
      weg („+ Termin“, „+ Post“), Erklärtexte gekürzt (Quiz, Einstellungen, leere Hinweise). Lokal geprüft Mac + iPhone.
      Physio bleibt wie es ist (Lukas).
- [x] 8. (v129) Kopf überall einheitlich (Affirmationen/Bücher ohne Sonderform), Gewohnheiten ohne Überstand: Titel skaliert,
      lange Namen brechen um, Pillen rutschen bei Platzmangel darunter, Raster-Ränder weich ausgeblendet, Heute-Rand nicht abgeschnitten.
      Geprüft 320 / 375 px. Offen bei Lukas: auf Geräten ansehen.
- [x] 5. Lukas: Bento zu gedrückt. Wunsch: ein System (gleiche Abstände, Schriftrollen, Rundungen), Knöpfe verschmelzen mit Leisten,
      Zusatztexte weg. Muster `muster/system.html` (A Ruhig & luftig · B Kapseln · C Flach mit Fuß-Aktion). Abgeschlossen 23.11. ohne Wahl (Lukas).
      Danach: System in tokens/components, Bento-Fugen zurück, alle Module umstellen.
- [–] 4. (ersetzt durch 5) Bento in den übrigen Modulen (Kalender, Routinen, Training, Physio, Visionen, Affirmationen, Quiz, Bücher, Insta, Einstellungen):
      je Modul Container `.bento`, lose Kästen zu Feldern, eine Hauptaktion im Fuß, Rest als Symbol, Text kürzen.

## Phase 10 – Sleek & edel + To-dos-Makeover (22.11.2026)
Lukas: weniger „bubbly“, edler; leichtes Glas bleibt, dazu strikte Linien und klare Auswahl (Segmente statt Kapseln). To-dos komplett neu, gut bedienbar.
Plan:
- [x] 1. Muster `muster/sleek.html` (A/B/C): Lukas: „sieht aus wie Windows“, lieber wie bisher, nur Feinschliff, mehr Apple.
- [x] 1b. Muster `muster/apple.html`: To-dos wie bisher + iOS-Feinschliff (Segment, Gruppen-Titel über Karte, eingerückte Linien,
      runde Haken, „!!“-Priorität, Erledigt als Zeile). Lukas: ja, aber Zusatzknöpfe (Heute/Morgen/Priorität) besser einbauen.
- [x] 2+3. (v130) To-dos umgebaut: `ui/segment.js` (iOS-Segment) für Bereiche + Textknopf „Bearbeiten“; Eingabe-Leiste mit
      Kalender-Symbol (ohne → Heute → Morgen), „!“ (normal → !! → ↓) und Akzent-„+“ (`leiste.css`, gilt für alle Leisten);
      Gruppen-Titel über der Karte, eingerückte Linien, „!!“ vor dem Titel, Erledigt/Ältere als Zeile. Lokal geprüft Mac + iPhone.
- [x] 3b. (v131) Lukas: kleine iOS-Gruppen sehen blöd aus → Gruppen, Zeilen, Erledigt wieder wie davor (Glas-Karten, Punkt-Priorität).
      Bleibt: Segment für Bereiche, Eingabe-Zeile mit Kapseln „Heute“ · „Morgen“ · „!“ (Priorität) + „+“.
- [x] 3c. (v132) Kapseln klein (28 px) mit Symbolen: Sonne = Heute, Sonnenaufgang = Morgen, Fahne = Priorität (hoch = Akzent, niedrig = Pfeil).
      Gruppen Heute · Morgen · Diese Woche hervorgehoben (eigenes Symbol, Akzent-Kopf, Zahl als Pille).
- [–] 2./3. (ursprünglicher Plan) ersetzt durch 1b–3c: Lukas will kein Komplett-Redesign, nur Apple-Feinschliff.
**Stand 22.11.2026:** Phase 9/10 fertig (v132). Gewohnheiten-Raster, Farbkopf, System A, To-dos-Feinschliff. Offen: auf Geräten prüfen.

## Phase 11 – Prioritätspyramide, Schritte 1–5 (22.–23.11.2026)
Idee Lukas: Das System richtet sich nach **Tages-Prioritäten** aus. Neues Modul „Pyramide“ + Funktions-Redesign je Bereich.
Doku: `docs/module/pyramide.md`.
Plan:
- [x] 1. Geklärt (23.11.): reine Erinnerung, kein Abhaken; unten groß/wichtig, oben klein; 1 Begriff je Ebene;
      viele Pyramiden (1 dauerhafte + kleine abends für morgen); keine Verbindung zu To-dos usw. Details `docs/module/pyramide.md`.
- [x] 2. Muster `muster/pyramide.html`: A · Stufen gewählt.
- [x] 3. Datenmodell (23.11.): `026_pyramiden.sql`, Tabelle in `core/tabellen.js`. Zugriff über `core/store.js` (`pyramiden`).
- [x] 4. (23.11.) `[Sonnet, mittel]` Modul `src/module/pyramide/` + Symbol + Nav-Eintrag; Pyramiden anlegen/bearbeiten/wechseln.
- [x] 5. (23.11.) Heute: Pyramide als Feld `pyramide` (2×3) ganz oben, Hero daneben (2×2). Tippen → Pyramide.

## Phase 12 – Neugestaltung „Klar“ (ab 24.11.2026, Claude nach eigenem Urteil)
Zielbild: `docs/design.md` → Richtung „Glas, kräftig“ (Schritt 13 ersetzt „Klar“). Ein Commit je Bereich, jeder im Browser geprüft (Mac + iPhone-Breite).
Regeln: Pyramide bleibt ohne Verbindung zu anderen Modulen. Keine Daten in Supabase löschen.
Schwächen (Analyse 24.11.): Farbband-Kopf auf jeder Seite frisst Platz; Glas-Kästen in Glas-Karten; alles rosa getönt;
Mac nutzt nur 640 px; Heute zeigt To-dos 3× und Kalender 2×; To-dos: Überfälliges ganz unten, leere Gruppen;
gestaffelte Einblend-Animation (~1 s); Unschärfe auf jeder Karte (iPhone-Last); Pyramide weiße Schrift auf Hellrosa;
tote Dateien (Musterseiten, pausierte Fotos ~0,9 MB im Offline-Cache, „Kommt bald“, Verlauf-Kachel).
- [x] 0. Aufräumen: `muster/`, `bausteine*`, `docs/vorlagen/`, `assets/bilder/`, Kopfbilder, Sprüche, „Kommt bald“, Verlauf-Kachel gelöscht.
- [x] 1. Grund-Design: Papier statt Farbwolken, weiße Karten ohne Unschärfe, Kopf ohne Farbband, Abschnitte ohne Kasten, Navigation aktiv = dunkle Pille, Einblenden 220 ms. Vorschau `tests/vorschau.html` lädt jetzt immer frisch.
- [x] 2. Heute: doppelte Felder raus, To-dos direkt abhakbar, neues Standard-Layout (einmalig umgestellt), Akzent-Knopf weg, Pyramide lesbar.
- [x] 3. To-dos: Überfällig ganz oben, leere Gruppen weg, Heute/Morgen-Boxen und Akzent-Köpfe entfernt.
- [x] 4. Kalender: Segment statt Chips, Google-Adresse als Textknopf unten, ruhige Monats-/Listenansicht.
- [x] 5. Routinen (eine Kartenreihe, Art als Label) + Gewohnheiten (weiße Karten).
- [x] 6. Training: Umschalter + „+ Training“ in einer Zeile. Alle Tabs (auch in Fenstern) sehen jetzt aus wie das Segment.
- [x] 7. Visionen (flache Zeilen), Affirmationen („weil weil“ behoben), Pyramide (lesbar, schon in 2).
- [x] 8. Quiz: nur Grund-Design nötig (Karten, Umschalter), Rot/Grün im Ergebnis bleibt.
- [x] 9. Bücher: Cover ohne Kartenrahmen.
- [x] 10. Insta: Umschalter + Claude/Hashtags in einer Zeile, Abschnitts-Köpfe einheitlich.
- [x] 11. Physio: Startebene ohne Pfad-Zeile, Lücken neben der Suche, iPhone ohne Überbreite.
- [x] 12. Einstellungen (Verlauf-Kachel weg, ruhige Kacheln) + Navigation („Mehr“ am iPhone nach Alltag · Körper & Kopf · System gruppiert, aktiv = dunkle Pille).
- [x] 13. Überarbeitung nach Feedback Lukas (25.11.2026): „Klar“ wirkt bedrückend, soll **motivierend** aussehen. Erledigt: Glas zurück,
      Akzent-Flächen (Kopf, Navigation, Hauptknopf), festes Tagesfeld auf Heute (Variante A + Tageslinie), alle Bereiche nachgezogen.
      a) Heute-Kacheln wirken „Windows-mäßig“ (flach, grau, kantig) → zurück zum Stil davor (Glas, weiche Tiefe, farbig getönte
         Schatten, Farbwolken), aber ohne die doppelten Felder.
      b) Mehr Kontrast mit der Akzentfarbe: kräftige Akzent-Flächen und -Zahlen statt nur feiner Linien.
      c) Heute: **ein großes festes Feld ganz oben** (nicht verschieb- oder entfernbar), das den Tag zusammenfasst
         (fällig/überfällig, Termine, Routinen, Gewohnheiten, Training …), ohne das Wort „Willkommen“. Erst 2–3 Varianten als Muster zeigen.
      d) Danach alle Bereiche im gleichen Sinn nachziehen (Kopf, Karten, Farben), ein Commit je Bereich, Mac + iPhone prüfen.
      Regeln bleiben: Pyramide ohne Verbindung zu anderen Modulen, keine Daten in Supabase löschen. Funktionale Verbesserungen aus 0–12 bleiben.
- [x] 14. Affirmationen in Visionen eingebettet (je Schritt direkt unter der Zeile + im Schritt-Fenster), Navigationspunkt „Affirmationen" entfernt (25.11.2026). Tabelle `affirmationen` unverändert, nichts in Supabase gelöscht. `sw.js` `v158`.



## Phase 13 und Einzelaufgaben (verschoben am 01.12.2026)

### Phase 11 – Prioritätspyramide (ab 22.11.2026)
Pyramide fertig (Modul + Heute-Feld), Doku `docs/module/pyramide.md`. Schritte 1–5 im Archiv.
Schritt 6 (Aufräumen je Bereich) geht in Phase 12 auf.

### Phase 13 – Feinschliff & Alltagstauglichkeit (ab 25.11.2026, automatische Kette)
Läuft über geplante Aufgaben (je Schritt eine Sitzung, ~12 Min Abstand, Stopp bei 90 % des 5-h-Limits). Regeln wie Phase 12.
- [x] 1. Kalender: Migration 019 prüfen (SQL als Codeblock in den Chat, Lukas führt aus), Code gegen Doku prüfen. [Sonnet, mittel]
      Stand 25.11.: Code passt zur Doku, nur Dateitabelle ergänzt. Lukas: 019 im SQL-Editor ausführen (falls noch nicht).
- [x] 2. Heute erweitern: Routine-Status, Training des Tages, Quiz des Tages, Streaks im festen Tagesfeld. [Sonnet, mittel]
      Stand 25.11.: Kästchen Quiz + Serie neu (`serien.js`), Routinen/Training springen zur offenen Einheit; mit Testdaten geprüft. Lukas: mit echten Daten ansehen.
- [x] 3. Leistung iPhone: Unschärfe/Farbwolken entschärfen, Offline-Cache (`sw.js`) aufräumen, Version hochzählen. [Sonnet, niedrig]
      Stand 25.11.: Unschärfe auf Touch-Geräten 22→12 px (auch Routinen-Fenster, vorher 30 px), `gleiten.js` fehlte im Cache, sw v160. Lukas: Scrollen auf dem iPhone ansehen.
- [x] 4. Roadmap kürzen: Phase 12 nach `roadmap-archiv.md`. [Sonnet, niedrig]
      Stand 25.11.: Phase 12 steht jetzt im Archiv, Roadmap kurz.
- [x] 5. Abschluss-Prüfung: im Browser (Mac + iPhone-Breite) alle Module durchklicken, Animationen auf Ruckeln prüfen (Dauer, Einblenden, Übergänge), ALLE Funktionen testen (anlegen, abhaken, bearbeiten, löschen, Sync), Fehler beheben, Ergebnis in Chat + Doku. [Sonnet, mittel]
      Stand 25.11.: Vorschau (`tests/vorschau.html`) Mac + iPhone-Breite: alle 13 Seiten laden, kein Überlauf, keine Konsolenfehler; To-do anlegen/abhaken/bearbeiten/löschen ok. Animationen ≤ 420 ms, nur Seitenleiste + Routinen-Balken animieren Breite (bewusst), 2 Unschärfe-Elemente. Lukas: Login/Sync, Scrollen und Routinen/Training/Ziele mit echten Daten auf dem iPhone ansehen; Migration 019 ausführen.

### Einzelaufgabe – Finanzen (30.11.2026)
- [x] Modul „Finanzen“: Ring (Variante B) mit Einnahmen, Ausgaben, Krediten, Rest (`docs/module/finanzen.md`, Migration 028).
- [x] Ausbau: Monat / Bestand, Buchungen mit Datum, Konten + Bestandsaufnahme, Rhythmus, Kredit-Details (Migration 029).
- [x] Umbau: Ring = alle Konten inkl. Kredite, Ausblick je Monat mit Datum, Umbuchungen (Migration 030). Lukas: 030 + Daten-SQL ausführen.
- [x] Kredite als Minus, Übertrag je Monat, alle Raten eingeplant, Minus-Warnung (Migration 031). Lukas: 031 + Raten-SQL ausführen.

### Einzelaufgabe – HYROX-Plan (30.11.2026)
- [x] Plan 29.11.–12.12. übernommen: Plan-Einheiten mit Datum (Migration 027), Hinweise je Schritt, Ganztags-Termine per SQL.
      02.12. ergänzt: SkiErg 2 × 250 m, Sled Push/Pull je 4 × 12,5 m (Zusatz-SQL nach dem Daten-SQL).
      Lukas: 027 + Daten-SQL ausführen. Nach dem 12.12. alten Wochenplan wieder auf „Aktiv“ stellen.

### Einzelaufgabe – Training-Design „Cockpit“ (01.12.2026)
- [x] Variante A aus 3 Mustern gewählt und eingebaut (Startseite, Einheit, Übung, Plan); Mac + iPhone-Breite geprüft.
      Lukas: Migration 033 ausführen, auf Geräten ansehen.
- [x] Feedback 1: Status absolviert (von Hand umschaltbar, Migration 034), aktiver Plan als eigene Karte. Mac + iPhone geprüft.
- [x] Feedback 2: Heute-Band nur bei Einheiten, Einheiten wie Plan-Zeilen, Plan-Karte mit Stück-Balken, Plan-Seite mit „Bearbeiten“ (1C · 2D · 3B). Mac + iPhone geprüft.
- [x] Feedback 3: Texte gekürzt, Titel fett, Dauer rechts; Plan-Seite morgen/heute oben, Späteres einklappbar.
- [x] Übungen-Tab nach Gruppen mit Pfeil zum Aufklappen (Muster A). Mac + iPhone geprüft.

### Einzelaufgabe – Heute + Kalender nach Listen-Kriterien (01.12.2026)
- [x] Bausteine nach `src/ui/zeile.js` + `zeile.css`; Training nutzt sie weiter.
- [x] Muster gewählt: Heute B (Nächstes dunkel oben), Kalender A (Gruppen + Eingabezeile, Planen). Eingebaut, Mac + iPhone-Breite geprüft. `sw.js` v176.

### Einzelaufgabe – To-dos, Routinen, Gewohnheiten nach Listen-Kriterien (01.12.2026)
- [x] Muster gewählt: To-dos B, Routinen B, Gewohnheiten C. Eingebaut, Mac + iPhone-Breite geprüft. `sw.js` v177.

### Einzelaufgabe – Physio, Wissen, Bücher, Affirmationen nach Listen-Kriterien (01.12.2026)
- [x] Muster gewählt: Bücher C, Quiz A, Physio neu „Pfad + Als Nächstes“ (Kosmos entfernt), Affirmationen „Großes Zitat“ rotierend.
      Eingebaut, Mac + iPhone-Breite geprüft. `sw.js` v178. Lukas: auf Geräten ansehen.

### Einzelaufgabe – Ziele, Pyramide, Finanzen, Insta nach Listen-Kriterien (01.12.2026)
- [x] Muster gewählt: Ziele A (Bereichs-Karten), Pyramide A (Name + ✎, Liste), Finanzen A (Zeilen mit Plättchen), Insta C (Aufklapp-Zeilen).
      Eingebaut, Mac + iPhone-Breite geprüft. `sw.js` v179. Damit alle Module nach Listen-Kriterien. Lukas: auf Geräten ansehen.
