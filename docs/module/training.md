# Modul: Trainings-Notebook
**Phase 2.** Hohe Priorität.

## Funktionen
- Trainingspläne (Woche für Woche) und freies Eintragen, was gemacht wurde
- Erfassen: Übungen, Sätze, Wiederholungen, Gewichte, Zeiten, Distanzen, Hyrox-Stationen, Gefühl, Belastung
- Übungen direkt aus Physio übernehmen (Verweis, keine Kopie, damit Änderungen überall gelten) und mit eigener Notiz versehen
- Verlauf und Fortschritt pro Übung

## Stand „Cockpit“ (01.12.2026)
Lukas wollte: Startseite übersichtlicher, Einheit/Sätze und Plan/Übung schöner; motivierend, schnell im Gym, mehr Überblick.
Aus 3 Mustern (Cockpit, Wochenleiste, Fokus dunkel) **A Cockpit** gewählt. Migration `033_training_fertig.sql` (`saetze.fertig`); `sw.js` `v170`.
- Startseite: `start.js` = Akzent-Feld „Heute“ (Plan-Einheit(en) mit weißem „▶ Start“, sonst Ruhetag/„+ Freies Training“),
  Wochenring (Einheiten / geplant diese Woche, ohne Plan Ziel 3), Wochen in Folge, Countdown bis letztes Datum des aktiven Plans.
  Darunter Umschalter über die ganze Breite; Listen mit Plättchen (Wochentag/Symbol) und Pillen (Gefühl, Bestwert, aktiv).
- Einheit: Titel groß ohne Kasten, Fortschritt („x von y Sätzen“, bewegtes Gewicht, Balken), Satzfelder 48 px, Haken je Satz
  (`fertig`, erledigt = fertig oder RIR, `erledigt()` in rechnen.js); Löschen durch Tippen auf die Satz-Nummer. „▶ Durchlauf“ unter den Übungen.
  Durchlauf setzt `fertig` und springt zum ersten nicht erledigten Satz.
- Übung: Akzent-Feld mit Bestwert groß + weißer Verlauf-Linie, 3 Zahlen (Einheiten, letzte 30 Tage, Volumen ab 1000 kg in t),
  Verlauf mit Pille „Bestwert“, Einstellungen (Name/Physio, Messung, Notiz) unten.
- Plan: Fortschritt „x von y erledigt“ (datierte Einheiten mit Sätzen), Zeilen mit Datum/Wochentag-Plättchen, „▶ Start“ nur heute
  (Zeile getönt), sonst Pille „✓ erledigt“.
- Kopf-Kennzahlen zählen jetzt mit Sätzen (vorher fehlten Einheiten nur mit Sätzen).

**Feedback 1 (01.12.2026).** Migration `034_training_absolviert.sql` (`einheiten.absolviert`, leer = automatisch); `sw.js` `v171`.
- Absolviert: `absolviert()` in rechnen.js (von Hand gilt; aus Plan erst mit Haken bzw. Dauer/Gefühl/Notiz, frei = `zaehlt`);
  Woche/Serie/Heute zählen nur absolvierte. Status-Kreis `statusKnopf` (start.js): voll = absolviert, gestrichelt = nicht, Ring = offen;
  antippen schaltet um (`umschalten` in plan-daten.js legt bei Bedarf eine leere Einheit an). Im Heute-Feld, in Plan-Zeilen
  (verpasste blass + durchgestrichen) und in der Einheit („Absolviert“ unter dem Datum). Heute-Feld nach Absolvieren „Ansehen“.
- Pläne-Tab: aktiver Plan als Akzent-Karte, darunter „Weitere Pläne“ + „+ Neuer Plan“.

**Feedback 2 (01.12.2026)**, aus je 4 Mustern 1C · 2D · 3B gewählt; `sw.js` `v173`. Cockpit mit Ring entfällt, Kopf „Training“ ist wieder am stärksten.
- Einheiten-Tab (`einheiten-liste.js`): flaches dunkles Heute-Band (`heuteBand` in start.js, Start/„Ansehen“ + Status-Kreis) nur hier,
  darunter alle Einheiten als Zeilen wie im Plan (`zeile`: Datum-Plättchen, rechts Status-Kreis); verpasste Plan-Einheiten stehen mit drin.
- Pläne-Tab: Plan-Karte mit Balken in Stücken je Einheit (`stueckBalken`, `fortschritt` in plaene.js) und „Als Nächstes: …“, Zusatz „noch n Tage“.
- Plan-Seite: großer Name + „✎ Bearbeiten“ (Name, Aktiv, Löschen nur dann; Zustand in `merk.planBearbeiten`), Pille Aktiv/Nicht aktiv,
  „x von y absolviert · noch n Tage“, Stück-Balken; jede Einheit eigene Karte, heute dunkel mit Start.
- Zurücknehmen eines Hakens an einer leeren, nur von Hand markierten Plan-Einheit löscht sie (`umschalteEinheit`) → Tag wieder offen.

**Feedback 3 (01.12.2026)**, `sw.js` `v174`.
- Überall im Training: Titel fett, Nebentext eine Zeile mit „…“ (läuft nie unter Kreis/Pille). Einheiten-Zeile: nur Übungen als Text,
  Dauer rechts neben dem Status-Kreis (`zeile({ dauer })`), Gefühl nicht mehr in der Liste.
- Plan-Seite (datiert): absteigend – oben morgen („Morgen“), dann heute, darunter Vergangenes; alles nach morgen im schmalen Balken
  „n weitere Einheiten bis …“ (`.tmehr`, aufklappbar, `merk.planSpaeter`).
- Übungen-Tab (Muster A „Gruppen“, `uebungen-liste.js`, `sw.js` `v175`): Gruppen Kraft · HYROX-Stationen · Laufen & Ausdauer · Körpergewicht ·
  Halten & Mobilität · Physio (`gruppeVon`: Physio-Verweis, HYROX-Name, dann Messung/Name). Zeile bzw. Pfeil klappt auf
  (Bestwert, Einheiten, letzte 30 Tage, Linie, „Öffnen ›“), gemerkt in `merk.uebungAuf`.

## Stand
- Zählregel (09.11.2026): Eine Einheit zählt (Woche, Serie, Heute) nur mit Sätzen oder Dauer/Gefühl/Belastung/Notiz – `zaehlt()` in `rechnen.js`, gleiche Regel in `heute/training.js`.
**Erste Fassung gebaut (09.11.2026)**, Plan a)–d) mit Lukas abgestimmt. Migration `008_training.sql`; `sw.js` `v47`.
- Daten (`daten.js`): `training_uebungen` (eigene Übung oder Verweis `physio_id`; Name/Kurz kommen dann live aus dem
  Physio), `einheiten`, `saetze` (hängen direkt an Einheit + Übung, keine Zwischentabelle). Physio nur über `core/store.js` gelesen.
- a) `view.js` + `liste.js`: Kacheln (diese Woche, Wochen in Folge), „+ Einheit eintragen“, Tabs Einheiten | Übungen.
  Unterseiten mit eigenem Verlaufseintrag (Zurück/Wischen führt zur Liste). `#/training/neu` legt gleich eine Einheit an.
- b) `einheit.js` + `saetze.js`: Datum, Dauer, Titel, Art, Gefühl, Belastung (RPE), Notiz; je Übung „Letztes Mal“,
  Satz-Zeilen mit Feldern je Messung (Kopfzeile mit Einheiten), „+ Satz“ übernimmt die Werte vom letzten Satz.
  Autospeichern je Feld; leere Einheit wird beim Verlassen gelöscht. Zeit als „m:ss“ oder Sekunden.
- c) `wahl.js`: Suche über eigene, Physio-Übungen und Hyrox-Vorlagen (werden erst beim Wählen angelegt), „+ … als neue Übung“.
- d) `uebung.js` + `rechnen.js`: Name bzw. „In Physio öffnen“, Messung umschalten, eigene Notiz, Bestwert,
  Verlauf-Linie (Bestwert je Einheit), Liste der Einheiten. Bestwert: Gewicht > Wdh > Distanz > Zeit (weniger = besser).
- `ui/chips.js`: `active: null` = nichts gewählt.
- Lokal geprüft (Mac + iPhone-Größe, Testdaten danach gelöscht). Offen: Lukas führt `008_training.sql` aus, prüft auf echten Geräten.

**Wochenpläne (09.11.2026)**, mit Lukas abgestimmt. Migration `009_training_plaene.sql`; `sw.js` `v48`.
- Daten (`plan-daten.js`): `trainingsplaene` (name, aktiv – nur einer), `plan_einheiten` (plan_id, wochentag 1–7, titel, art,
  `uebungen` jsonb `[{ uebung_id, saetze, wdh, gewicht, zeit, distanz }]`). `einheiten.plan_einheit_id` = gestartet aus Plan.
  Plan wiederholt sich jede Woche.
- `plaene.js`: Tab „Pläne“ und Karte „Heute laut Plan“ (Starten/Öffnen) über den Tabs. `plan.js`: Name, Aktiv, Mo–So.
  `plan-einheit.js`: Titel, Wochentag, Art, Übungen mit Ziel (Sätze + Messung), „Jetzt starten“; leere wird beim Verlassen gelöscht.
- Start (`starte`): heute schon gestartet → öffnen, sonst Einheit mit vorbefüllten Sätzen (Zielwerte). Adresse `#/training/plan:<id>`.
- Heute (`heute/training.js`, liest nur Tabellen): Kachel „Training“ (Einheiten diese Woche, Text zum Plan), Leiste
  „Training heute laut Plan“ (nur mit Plan-Einheiten heute), Schnellaktion startet die nächste offene Plan-Einheit bzw. `training/neu`.
- Lokal geprüft (Mac + iPhone-Größe, Testdaten gelöscht). Offen: Lukas führt `009_training_plaene.sql` aus, prüft auf Geräten.

**v2 nach Rückmeldung (09.11.2026).** Migration `010_training_rir.sql` (saetze.rir 1–4); `sw.js` `v49`.
- Liste: Wochen-Karte gestrichen (10.11.2026), Wochenzahlen im Seitenkopf (`kennzahlen.js`: Einheiten · Minuten · Wochen in Folge);
  oben „Heute“ mit großem „Start“, „+ Freies Training“. Alle Start-Knöpfe heißen „Start“.
- Einheit: Kopf nur Titel + Datum, „▶ Durchlauf starten“, Sätze mit RIR-Spalte (nur bei Wdh), Karte „Wie war's?“
  (Gefühl, Dauer, Notiz). Art und RPE nicht mehr in der Oberfläche (Spalten bleiben).
- `durchlauf.js`: Vollbild (Klassen aus routinen.css), ein Satz je Schritt, −/+ (Wdh 1, kg 2,5, m 50, Zeit 5 s), RIR-Chips,
  „Satz fertig“ übernimmt Werte in den nächsten offenen Satz derselben Übung; Ende: Gefühl, Notiz, Dauer automatisch.
  Weiter beim ersten Satz ohne RIR (Übungen ohne Wdh starten deshalb immer vorn). Start aus Plan öffnet ihn direkt.
- „Zuletzt <Datum>: …“ (`zuletztText` in rechnen.js) in Durchlauf, Einheit, Plan-Einheit und Übungsliste.
- Plan: „▶ Start“ je Plan-Einheit, nur am eigenen Wochentag aktiv. Plan-Einheit: „Jetzt starten“ und Art weg.
- Geprüft in iPhone-Breite (keine Überschneidung, kein Quer-Scrollen), nichts gespeichert. 010 ausgeführt, auf Geräten geprüft.

**Suche (09.11.2026).** `src/app/suche.js` durchsucht `training_uebungen` (Name, bei Physio-Verweis Physio-Titel; Notiz)
und `trainingsplaene` (Name, Titel der Plan-Einheiten). Zusatz `uebung:<id>` / `plaene:<id>` öffnet in view.js Übung bzw. Plan
(eigener Verlaufseintrag, Zurück → Liste). Lokal geprüft.

**Plan mit Datum (30.11.2026).** Migration `027_training_datum.sql`; `sw.js` `v161`.
- `plan_einheiten.datum` (gesetzt → gilt nur an dem Tag, `giltAm` in plan-daten.js; Heute rechnet gleich), `plan_einheiten.notiz`
  (Hinweis zur Einheit, steht über „Start“ in der Einheit), Ziel-Feld `hinweis` → `saetze.hinweis` (Durchlauf zeigt ihn je Schritt).
- Plan-Seite: Einheiten mit Datum als Liste „Nach Datum“; Wochentage nur bei Wochen-Einheiten. Plan-Einheit: Datum statt Wochentag.
- Durchlauf aus Plan folgt der geplanten Reihenfolge (Hyrox: Lauf/Station abwechselnd), sonst wie bisher nach Übung.
- Daten: Plan „HYROX Frankfurt“ (29.11.–12.12.) + 14 Ganztags-Termine per SQL (nur im Chat, nicht im Repo).

## Nächster Schritt (Plan)
- Lukas: `033` + `034_training_absolviert.sql` ausführen, auf Mac + iPhone ansehen. Weiteres nur nach Rückmeldung.

## Wünsche für später
- Keine offenen (Stand 09.11.2026).
