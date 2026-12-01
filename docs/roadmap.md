# Roadmap

Reihenfolge bewusst klein gehalten: erst ein Kern, den Lukas täglich nutzt, dann wachsen.

**Regel (ab 09.11.2026):** Stand und Pläne knapp hier bzw. in der Modul-Doku vermerken **und** immer auch in den Chat. So wenig Zeilen wie möglich, so viel wie nötig.
**Regel (ab 09.11.2026):** Supabase-Migrationen/SQL immer zusätzlich vollständig als Codeblock in den Chat.

**Regel (ab 23.11.2026):** Jeder offene Schritt trägt eine Modell-Empfehlung `[Modell, Aufwand]`; Claude nennt sie auch im Prompt für die nächste Sitzung.

Erledigte Phasen 0–12 und Phase 11 Schritte 1–5: `docs/roadmap-archiv.md` (nur bei Bedarf lesen).

## Phase 11 – Prioritätspyramide (ab 22.11.2026)
Pyramide fertig (Modul + Heute-Feld), Doku `docs/module/pyramide.md`. Schritte 1–5 im Archiv.
Schritt 6 (Aufräumen je Bereich) geht in Phase 12 auf.

## Phase 13 – Feinschliff & Alltagstauglichkeit (ab 25.11.2026, automatische Kette)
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

## Einzelaufgabe – Finanzen (30.11.2026)
- [x] Modul „Finanzen“: Ring (Variante B) mit Einnahmen, Ausgaben, Krediten, Rest (`docs/module/finanzen.md`, Migration 028).
- [x] Ausbau: Monat / Bestand, Buchungen mit Datum, Konten + Bestandsaufnahme, Rhythmus, Kredit-Details (Migration 029).
- [x] Umbau: Ring = alle Konten inkl. Kredite, Ausblick je Monat mit Datum, Umbuchungen (Migration 030). Lukas: 030 + Daten-SQL ausführen.
- [x] Kredite als Minus, Übertrag je Monat, alle Raten eingeplant, Minus-Warnung (Migration 031). Lukas: 031 + Raten-SQL ausführen.

## Einzelaufgabe – HYROX-Plan (30.11.2026)
- [x] Plan 29.11.–12.12. übernommen: Plan-Einheiten mit Datum (Migration 027), Hinweise je Schritt, Ganztags-Termine per SQL.
      02.12. ergänzt: SkiErg 2 × 250 m, Sled Push/Pull je 4 × 12,5 m (Zusatz-SQL nach dem Daten-SQL).
      Lukas: 027 + Daten-SQL ausführen. Nach dem 12.12. alten Wochenplan wieder auf „Aktiv“ stellen.

## Einzelaufgabe – Training-Design „Cockpit“ (01.12.2026)
- [x] Variante A aus 3 Mustern gewählt und eingebaut (Startseite, Einheit, Übung, Plan); Mac + iPhone-Breite geprüft.
      Lukas: Migration 033 ausführen, auf Geräten ansehen.
- [x] Feedback 1: Status absolviert (von Hand umschaltbar, Migration 034), aktiver Plan als eigene Karte. Mac + iPhone geprüft.
- [x] Feedback 2: Heute-Band nur bei Einheiten, Einheiten wie Plan-Zeilen, Plan-Karte mit Stück-Balken, Plan-Seite mit „Bearbeiten“ (1C · 2D · 3B). Mac + iPhone geprüft.
- [x] Feedback 3: Texte gekürzt, Titel fett, Dauer rechts; Plan-Seite morgen/heute oben, Späteres einklappbar.
- [x] Übungen-Tab nach Gruppen mit Pfeil zum Aufklappen (Muster A). Mac + iPhone geprüft.

## Einzelaufgabe – Heute + Kalender nach Listen-Kriterien (01.12.2026)
- [x] Bausteine nach `src/ui/zeile.js` + `zeile.css`; Training nutzt sie weiter.
- [x] Muster gewählt: Heute B (Nächstes dunkel oben), Kalender A (Gruppen + Eingabezeile, Planen). Eingebaut, Mac + iPhone-Breite geprüft. `sw.js` v176.

## Einzelaufgabe – To-dos, Routinen, Gewohnheiten nach Listen-Kriterien (01.12.2026)
- [x] Muster gewählt: To-dos B, Routinen B, Gewohnheiten C. Eingebaut, Mac + iPhone-Breite geprüft. `sw.js` v177.

## Einzelaufgabe – Physio, Wissen, Bücher, Affirmationen nach Listen-Kriterien (01.12.2026)
- [x] Muster gewählt: Bücher C, Quiz A, Physio neu „Pfad + Als Nächstes“ (Kosmos entfernt), Affirmationen „Großes Zitat“ rotierend.
      Eingebaut, Mac + iPhone-Breite geprüft. `sw.js` v178. Lukas: auf Geräten ansehen.

## Einzelaufgabe – Ziele, Pyramide, Finanzen, Insta nach Listen-Kriterien (01.12.2026)
- [x] Muster gewählt: Ziele A (Bereichs-Karten), Pyramide A (Name + ✎, Liste), Finanzen A (Zeilen mit Plättchen), Insta C (Aufklapp-Zeilen).
      Eingebaut, Mac + iPhone-Breite geprüft. `sw.js` v179. Damit alle Module nach Listen-Kriterien. Lukas: auf Geräten ansehen.
