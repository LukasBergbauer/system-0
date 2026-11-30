# Modul: Finanzen (monatliche Posten)
Eigenes Modul (Lukas, 30.11.2026). Steht in der Seitenleiste unter ALLTAG.

## Idee
- Lukas trägt feste **Einnahmen**, **Ausgaben** und **Kredite** ein, dazu einzelne Buchungen mit Datum und Kontostände (Bestandsaufnahme). Startet leer.
- Die App rechnet: Summen je Art, Anteil jedes Postens am Einkommen, was übrig bleibt (bzw. fehlt).
- Kein Bezug zu anderen Modulen.

## Stand
- [x] Muster: **B · Ring** gewählt (30.11.): Ring zu 100 % gefüllt (100 % = Einnahmen; bei Minus = alles, was rausgeht),
      Ausgaben in Akzent-Abstufungen, Kredite dunkler, „Übrig“ hell. Mitte: Übrig groß (Minus = „Fehlt“ in `--warn`).
- [x] Datenmodell: Tabelle `finanz_posten` (`028_finanzen.sql`): titel, art `einnahme`/`ausgabe`/`kredit`, betrag numeric(12,2), reihenfolge.
- [x] Modul gebaut (30.11.): `src/module/finanzen/` (data = Rechnen + Euro-Format, ring, view, bearbeiten, kennzahlen), Symbol `finanzen`, `styles/finanzen.css`.
      Ansicht: Ring + Legende (antippbar = bearbeiten), Kacheln Einnahmen/Ausgaben/Kredite/Übrig mit %, Einnahmen-Liste, „+ Posten“ (Modal mit Art, Name, Betrag, Löschen).
      Kopf: „übrig“ und „geht raus“ in %. Mac: Ring links, Legende rechts; iPhone untereinander. In `tests/vorschau.html` geprüft. `sw.js` `v164`.
- [x] 028 ausgeführt (30.11.).
- [x] Ausbau (30.11., Migration `029_finanzen_bestand.sql`): Umschalter **Monat / Bestand**.
      **Monat:** Monat mit ‹ › wählen. Feste Posten gelten jeden Monat (zwischen ab/bis), vierteljährlich/jährlich auf den Monat umgerechnet;
      dazu **Buchungen** (einzelne Ein-/Ausgaben mit Datum + Konto), im Ring als ein Stück „Einzelne Ausgaben“.
      Feste Posten: Konto, Rhythmus, Ab/Bis; Kredit: Restschuld + „Stand am“ + Zins → Rest heute und Ende (bis oder geschätzt, `rechnen.js`).
      **Bestand:** Konten (Bar, Girokonto, Sparkonto, Depot), „Bestandsaufnahme“ = Stand aller Konten an einem Datum (gleicher Tag ersetzt),
      Gesamt = letzter Stand je Konto, Veränderung zur vorigen Aufnahme, Verlauf als Linie (`verlauf.js`). Kopf: übrig diesen Monat + Bestand.
      Dateien: data, rechnen, ring, monat, bestand, verlauf, felder, bearbeiten (fester Posten), buchung, konten. Vorschau Mac + iPhone geprüft. `sw.js` `v165`.
- [ ] Lukas: Migration 029 ausführen, Konten anlegen, erste Bestandsaufnahme, feste Posten ergänzen.
