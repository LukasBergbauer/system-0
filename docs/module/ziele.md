# Modul: Lebensziele
**Phase 3.**

## Funktionen
- Ordner für mehrere Lebensziele und Visionen
- Ziele lassen sich anpassen; Änderungen fließen in die Affirmationen ein
- Grundlage für `affirmationen`

## Affirmationen eingebettet (25.11.2026)
- Affirmationen gehören zum Schritt: in der Bereichs-Karte stehen sie als Zeilen mit Funkeln unter dem Schritt (antippen → bearbeiten,
  nicht aktive blass). Im Schritt-Fenster Abschnitt „Affirmationen“ mit „+ Affirmation“.
- Code: `affirmationen.js` (Daten, Vorschlag), `affirmation.js` (Fenster). `ladeAlles()` liefert je Schritt `affirmationen` und `vision`.
- Suche: Gruppe „Affirmationen“ öffnet den zugehörigen Schritt. Alte Adresse `#/affirmationen` leitet zum Start um.
- Beim Löschen eines Schritts bleiben seine Affirmationen in der Tabelle (unsichtbar, nicht auf Heute).

## Stand „Klar“ (24.11.2026)
- Schritte in der Bereichs-Karte als Zeilen mit Trennlinie statt grauer Kästen; Vision ohne Kursiv.

## Stand Affirmationen groß + rotierend (01.12.2026)
- Visionen oben: `aff-band.js` zeigt aktive Affirmationen aktiver Schritte groß im dunklen Band (großes „““, Zeitbalken), wechselt alle 6 s, antippen = nächste.
- In der Bereichs-Karte: Schritt als Zeile (Fortschritt % im Plättchen), Affirmationen als Zeilen, Kreis rechts = „auf Heute“ an/aus.

## Stand Listen-Kriterien (01.12.2026, Muster A „Bereichs-Karten“)
- `karte.js`: Kopf = Bereichsname + Anzahl offener Schritte, Vision (antippen = bearbeiten). Schritte als `klappZeile`
  (Fortschritt im Plättchen, Pille Teilschritte x/n, Unterzeile „bis …“ + „als Nächstes: …“); aufgeklappt Balken, Affirmationen (Kreis = auf Heute), „Öffnen ›“.
  Erreichte im Balken „N erreicht ▾“. Auf-Zustand bleibt beim Neuzeichnen. `sw.js` v179.

## Stand
**Erste Fassung (09.11.2026).** Migration `011_ziele.sql`; `sw.js` `v53`. Start leer (keine vorbefüllten Bereiche).
- Daten (`data.js`): `ziel_bereiche` (name, vision, reihenfolge), `lebensziele` (bereich_id, titel, warum, zieldatum,
  status aktiv/pausiert/erreicht, reihenfolge), `ziel_schritte` (ziel_id, text, erledigt_am, reihenfolge). Löschen kaskadiert in JS.
- Liste (`view.js`, `karte.js`): Glaskarte je Bereich mit Vision als Zitat, Ziele mit Balken (erledigte Schritte), pausierte unten,
  erreichte eingeklappt. „+ Ziel“, „+ Bereich“. Bereich-Modal (`bereich.js`): Name, Vision, Löschen.
- Ziel-Modal (`ziel.js`): Titel, Warum, Zieldatum, Status, Schritte (abhaken, ×, neu per Enter); speichert sofort,
  leeres neues Ziel wird beim Schließen gelöscht. Schritte in Reihenfolge des Anlegens (kein Umsortieren).
- Heute (`heute/ziele-leiste.js`): Karte „Visionen“, je aktivem Schritt ein Balken (auch ohne Teilschritte), darin nächster
  offener Teilschritt + Stand (x / n), max. 3, frühestes „Bis wann“ zuerst. `sw.js` `v56`.
- Suche (⌘K): Gruppe „Ziele“ (Ziele + Bereiche) → `#/ziele/<id>`.
- Lokal geprüft (Mac + iPhone-Breite, Testdaten gelöscht). 011 ausgeführt, von Lukas auf Geräten geprüft.

**Umbenannt (09.11.2026, nur Texte, Daten/ids gleich):** Seite „Visionen“; Bereichs-Feld „Vision“ → „Wie soll es sein?“;
Ziel → „Schritt“ (Zieldatum → „Bis wann“); Schritte darin → „Teilschritte“. Idee: Vision in kleine Schritte aufteilen. `sw.js` `v55`.

## Nächster Schritt (Plan)
- Affirmationen (`module/affirmationen.md`), nutzen „Warum“ und Vision.

## Wünsche für später
- Keine offenen (Stand 09.11.2026).
