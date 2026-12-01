# Modul: Kalender (persönlich)
**Phase 1.** Nicht zu verwechseln mit dem Praxis-Terminkalender (separates Projekt).

## Funktionen (mit Lukas abgestimmt, 08.11.2026)
- **Ansichten:** Start = Liste „Nächste Termine“, gruppiert wie bei den To-dos (Heute · Morgen · Diese Woche · Später).
  Umschalter (Chips) zu **Woche** und **Monat** (Glas-Raster, Mac mit kurzen Titeln, iPhone mit Punkten; Tag antippen = Liste darunter).
- **Felder:** Titel, Start, Ende, ganztägig, Wiederholen (Nie/täglich/wöchentlich/monatlich/jährlich, Ende optional), Ort, Notiz.
  Wiederholung als RRULE-Text in `wiederholung`; aufgeklappt in `src/core/wiederholung.js` (`aufklappen`, auch für Heute).
  Bearbeiten/Löschen gilt für die ganze Serie.
- **Schnelleingabe mit Erkennung:** Feld oben, z. B. „Mo 18 Uhr Training“ → Montag 18:00–19:00 „Training“.
  Vorschau-Zeile darunter zeigt, was erkannt wurde, Enter legt an. Nichts erkannt → heute, ganztägig.
- **Google-Kalender:** nur lesen, über die geheime iCal-Adresse von Google. Abruf über eine Supabase-Funktion
  (Google erlaubt Browsern keinen direkten Abruf, geprüft: kein CORS-Kopf). Google-Termine gedämpft angezeigt,
  nicht in Supabase gespeichert; letzter Abruf nur lokal (IndexedDB `meta`), damit offline lesbar.
- **To-dos:** offene mit Fälligkeit stehen mit drin (○, „To-do“, Überfällige bei heute); antippen öffnet sie in To-dos.

## Stand „Klar“ (24.11.2026)
- Umschalter Liste · Tag · Woche · Monat als Segment (wie To-dos, `ui/segment.js`, jetzt mit `select(id)`). „Google“ ist kein Chip mehr,
  sondern leiser Textknopf „Google-Kalender verbinden“ ganz unten. Gruppen = weiße Karten, ganztägig ohne Kursiv.

## Datenmodell
Migration `supabase/migrations/005_kalender.sql`: Tabelle `termine`
(titel, start, ende, ganztaegig, ort, notiz + gemeinsame Spalten); `019_termine_wiederholung.sql`: `wiederholung` (RRULE-Text).
Ganztägig: start = 0:00 Uhr des ersten Tags, ende = 0:00 Uhr des Folgetags nach dem letzten Tag (wie iCal).
Google-Adresse: in `einstellungen` (Schlüssel `google_ical`), durch RLS geschützt.

## Schnelleingabe – erkannte Wörter
| Eingabe | Bedeutung |
|---|---|
| `heute`, `morgen`, `übermorgen` | Tag |
| `Mo` … `So`, `Montag` … `Sonntag` | nächster solcher Tag (heute, wenn heute dieser Tag ist und die Zeit noch kommt) |
| `12.11.` / `12.11.2027` | Datum (ohne Jahr: nächstes Vorkommen) |
| `18 Uhr`, `18:30`, `18.30 Uhr` | Beginn, Dauer 1 Stunde |
| `18-20 Uhr`, `18:00-19:30` | Beginn und Ende |
| nur Uhrzeit, kein Tag | heute (morgen, wenn die Zeit schon vorbei ist) |
| nur Tag, keine Uhrzeit | ganztägig |
Der Rest ist der Titel.

## Plan in Teilen (nach jedem Teil kurz prüfen)
- **a) Grundgerüst + Liste:** Migration ausführen (Lukas), `termine` in `src/core/tabellen.js`, Ordner `src/module/kalender/`,
  Bereich im Router (Tab-Leiste an 3. Stelle, `nav-plan.js` kennt `kalender` schon), Symbol `kalender` in `src/ui/symbol.js`,
  Token `--farbe-kalender` (Vorschlag #CBC6BC, warmer Sandstein) in `tokens.css`. Liste „Nächste Termine“ in Gruppen,
  Antippen → Modal zum Bearbeiten/Löschen, Knopf „+ Termin“ → leeres Modal. Vergangene Termine ausgeblendet.
- **b) Schnelleingabe:** `erkennen.js` (Text → `{ titel, start, ende, ganztaegig }`, reine Funktion, mit Beispielen geprüft)
  und `schnelleingabe.js` (Feld + Vorschau-Zeile).
- **c) Woche:** Chips „Liste · Woche“, Woche als 7 Tages-Zeilen (Mo–So) mit Terminen, wischen bzw. Pfeile für vor/zurück.
  Auswahl wird gemerkt (`einstellungen`).
- **d) Google:** Supabase-Funktion `google-kalender` (im Supabase-Dashboard unter „Edge Functions“ anlegen, kein Terminal nötig):
  liest mit Lukas' Login die Adresse aus `einstellungen`, lässt nur `calendar.google.com` zu, gibt die .ics weiter.
  In der App: Feld für die Adresse in den Einstellungen, `ical.js` (einfacher Leser für VEVENT: Titel, Start, Ende, Ort),
  Abruf beim Öffnen des Kalenders (höchstens alle 15 Min.), lokal zwischenspeichern, gedämpft anzeigen (nicht bearbeitbar).
  Grenze: Wiederkehrende Google-Termine (RRULE) zuerst nur einfache Regeln (täglich/wöchentlich) – genauer, falls nötig.
- **e) Kopfbild + Abschluss:** 3 Fotos von Lukas einbauen (`assets/bilder/kalender-1…3.webp`), neue Dateien in `APP_FILES`
  von `sw.js`, `VERSION` hochzählen, Doku-Stand, Commit. Danach prüft Lukas die gepushte Fassung auf dem iPhone.

Bild-Objekt (Vorschlag): **steinerne Sonnenuhr**. Prompt aus `design.md`, `[OBJEKT]` = „a small weathered stone sundial“.

## Offene Fragen
- ~~Termine aus System 0 in Google eintragen?~~ Bewusst gestrichen (09.11.2026): bräuchte Google-Login mit Schreibrechten (OAuth), Google bleibt nur lesen.

## Stand Listen-Kriterien (01.12.2026, Muster A)
- Liste (`liste.js`, Stil `kalender-liste.css`): Gruppen Heute · Morgen · Diese Woche (immer da), Zeile mit Uhrzeit- bzw. Datum-Plättchen,
  heute das Nächste als dunkle Karte. Unten je Gruppe eine Eingabezeile (Erkennung wie Schnelleingabe, Text ohne Datum = Tag der Gruppe,
  rechts der erkannte Tag), Später im Balken zum Aufklappen, darunter „Planen“ für weiter weg. Schnelleingabe oben nur in Tag/Woche/Monat.
- Fällige To-dos am Ende der Gruppe mit Status-Kreis (abhaken). Fokus und Text der Eingabezeile bleiben beim Neuzeichnen.

## Dateien (`src/module/kalender/`)
| Datei | Aufgabe |
|---|---|
| `index.js` | meldet den Bereich beim Router an |
| `kennzahlen.js` | Kennzahlen für die Übersicht |
| `daten.js` | Lesen/Schreiben der Tabelle `termine` über `core/store.js` |
| `zeit.js` | Datum/Uhrzeit umrechnen, Gruppen der Liste, Texte („Heute“, „Do., 13. Nov.“) |
| `view.js` | Umschalter, Schnelleingabe, Ansicht wählen; zeichnet bei Ereignis `daten` neu |
| `liste.js` | Liste nach den Listen-Kriterien: Gruppen, Termin-Zeile (auch für Monat), Eingabezeile, Später, Planen |
| `bearbeiten.js` | Modal: neu/bearbeiten/löschen, ganztägig blendet Uhrzeiten aus |
| `erkennen.js` | Schnelleingabe verstehen: Text → Titel, Start, Ende, ganztägig (reine Funktion) |
| `woche.js` | Wochenansicht (Zeitraster Mo–So), Pfeile ‹ ›; `navKopf` auch für Tag/Monat |
| `tag.js` | Tagesansicht (Zeitraster, 1 Tag), Pfeile ±1 Tag |
| `raster.js` | Zeitraster: Stunden, Kopf mit ganztägigen Pillen, Glas-Blöcke in Spuren, Jetzt-Linie |
| `google.js` | Google-Abruf über die Supabase-Funktion, Zwischenspeicher im Gerät (IndexedDB `meta`, `kalender:google`), höchstens alle 15 Min. |
| `google-adresse.js` | Modal (Textknopf „Google-Kalender verbinden“): geheime iCal-Adresse eintragen/entfernen, Stand des letzten Abrufs |
| `ical.js` | .ics lesen: Titel, Beginn, Ende, Ort, ausgelassene/verschobene/abgesagte Termine |
| `monat.js` | Monatsansicht: Raster Mo–So, Pfeile, Tagesliste |
| `wiederholung-feld.js` | Feld „Wiederholen“ im Modal (Chips + „Endet am“) → RRULE-Text |
| `src/core/wiederholung.js` | RRULE ausrechnen (Google + eigene), `aufklappen` für eigene Termine |
| `schnelleingabe.js` | Feld oben + Vorschau-Zeile („Fr., 13. Nov. · 19:00–22:00 · Kino“), Enter legt an |
Stile: `src/styles/kalender.css`.

## Stand
- [x] a) Grundgerüst + Liste gebaut und lokal geprüft (08.11.2026): anlegen, ganztägig über mehrere Tage,
      bearbeiten, löschen; Mac und iPhone-Größe. `sw.js` auf `v34`. Kopfbild fehlt noch (Teil e).
- [x] Lukas: Migration `005_kalender.sql` ausführen, dann Abgleich Mac ↔ iPhone prüfen (gepushte Fassung)
- [x] b) Schnelleingabe gebaut und lokal geprüft (08.11.2026): 19 Beispielsätze richtig erkannt
      (Wochentag, heute/morgen/übermorgen, Datum mit/ohne Jahr, Uhrzeit, Spanne, über Mitternacht).
      „ganztägig“ in der Liste klein und kursiv, damit die Titel bündig bleiben. `sw.js` auf `v35`.
- [x] c) Woche gebaut und lokal geprüft (08.11.2026): Chips „Liste · Woche“, Pfeile, mehrtägige Termine an jedem Tag,
      heutiger Tag in Elfenbein. Gewählte Ansicht wird pro Gerät gemerkt (localStorage, wie der Filter der To-dos)
      statt in `einstellungen`. Wischen weggelassen (Pfeile reichen). `sw.js` auf `v36`.
- [x] d) Google gebaut und lokal geprüft (08.11.2026): Leser mit Testseite `tests/kalender-ical.html` (10 Fälle) und
      einer echten Google-Datei (Feiertage, 462 Termine, 8 ms); Anzeige gedämpft, nicht antippbar. `sw.js` auf `v38`.
      Supabase-Funktion: `supabase/functions/google-kalender/index.ts`; die App schickt die Adresse mit, die Funktion
      lässt nur `https://calendar.google.com/calendar/ical/…` zu und nur mit Login (JWT-Prüfung an lassen).
      Termine von 90 Tagen zurück bis 1 Jahr voraus. Grenzen (bewusst): Zeitzone von Google-Terminen wird als
      Gerätezeit genommen; seltene Wiederholungen („2. Dienstag im Monat“) zeigen nur den ersten Termin.
- [x] Supabase-Funktion `google-kalender` von Lukas angelegt, Abruf funktioniert (08.11.2026)
- [x] e) Abschluss: Kopfbild-Zeile in `index.js` vorbereitet (auskommentiert, wie bein Physio).
      Sobald die 3 Fotos (steinerne Sonnenuhr) als `assets/bilder/kalender-1…3.webp` da sind: Zeile einschalten,
      Fotos in `APP_FILES` von `sw.js`, `VERSION` hochzählen. Evtl. erst nach Design-Runde 2 (helles Dashboard).

**Erste Fassung abgeschlossen (08.11.2026).**

- [x] Extra (09.11.2026): Wiederholungen, Monatsansicht, fällige To-dos im Kalender. Migration `019`; `sw.js` `v82`.
      Tests: Erkennung 20/20, iCal 10/10. Offen: 019 ausführen, auf Geräten prüfen.
- [x] Phase 13/1 (25.11.2026): Code gegen Doku geprüft – Wiederholung (Feld, `aufklappen` in Kalender, Heute, Erinnerungen),
      Serie bearbeiten/löschen, Spalte nur bei Nutzung mitgeschickt: passt. Migration 019 ist idempotent (`if not exists`).

## Phase 7.2 – Tag / Woche / Monat mit Zeitraster (10.11.2026)
Plan: Chips „Liste · Tag · Woche · Monat“ (Liste, Schnelleingabe, Google bleiben).
- `raster.js`: gemeinsames Zeitraster für Tag und Woche. Ein Scroll-Fenster: Stunden links (klebt), Kopf mit Tag +
  ganztägigen Pillen oben (klebt), Termine als Glas-Blöcke (Höhe = Dauer, überlappende nebeneinander), Jetzt-Linie.
  Beim Öffnen auf 7 Uhr bzw. jetzt − 1 h gescrollt; Neuzeichnen (jede Minute) behält die Scroll-Lage.
- `tag.js`: ein Tag, Pfeile ±1 Tag. `woche.js`: 7 Spalten, Mac alle sichtbar, iPhone 3 sichtbar und waagrecht wischbar
  (scroll-snap, reines CSS), Pfeile ±7 Tage.
- Monat bleibt Raster; Mac: Uhrzeit vor Titel, „+n“ bei mehr als 3; gewählten Tag nochmal antippen = Tagesansicht.
- Stile `kalender-raster.css` (Fenster, Kopf, Stunden) + `kalender-block.css` (Blöcke, Pillen, Jetzt-Linie).
- [x] Gebaut und lokal geprüft (10.11.2026, Mac 1300 px + iPhone 375 px, `tests/vorschau.html`): Überlappung nebeneinander,
      mehrtägig ganztägig je Tag, Block antippen = bearbeiten, Monat→Tag, iPhone-Woche startet bei heute. `sw.js` `v114`.

## Wünsche für später
- [x] Monatsansicht
- [x] Wiederholungen bei eigenen Terminen
- [x] Fällige To-dos im Kalender
- ~~Termine aus System 0 auch in Google eintragen~~ bewusst gestrichen (siehe oben)
- ~~Google-Zeitzonen und seltene Wiederholungen („2. Dienstag im Monat“)~~ bewusst gestrichen; nur, falls es im Alltag stört
- [x] Erinnerungen als Mitteilung (Web Push, 09.11.2026) – siehe `docs/roadmap.md` Extra 6
- [x] Review von b umgesetzt: Ansicht zeichnet sich jede Minute und beim Zurückkehren in die App neu
      (Mitternacht, vorbei gegangene Termine); ungültige Daten wie „31.11.“ werden nicht mehr erkannt;
      kleine Aufräumarbeiten. `sw.js` auf `v37`.
- Test der Erkennung: `tests/kalender-erkennen.html` (20 Sätze, fester Zeitpunkt). Nach Änderungen an `erkennen.js`
  öffnen: http://localhost:8000/tests/kalender-erkennen.html → muss „✓ Alle 20 richtig“ zeigen.
