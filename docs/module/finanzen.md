# Modul: Finanzen (monatliche Posten)
Eigenes Modul (Lukas, 30.11.2026). Steht in der Seitenleiste unter ALLTAG. **Keine echten Zahlen ins Repo** (öffentlich), Daten nur per SQL im Chat.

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
- [x] 029 ausgeführt (30.11.).
- [x] Umbau (30.11., Lukas: „Der Kreis soll das sein, was ich ALLES habe“, Migration `030_finanzen_ausblick.sql`): eine Seite statt Monat/Bestand.
      **Oben:** Ring aller Konten (Guthaben-Konten hell abgestuft, Kredit-Konten dunkel; 100 % = Guthaben + Schulden),
      Mitte Guthaben, darunter Schulden; Legende je Konto (Kredit: Rate + „frei ca.“), Netto, Verlauf, Bestandsaufnahme / + Konto.
      Konto-Art `kredit`: Schuld wird positiv eingetragen, gerechnet mit Minus (`data.wert`).
      **Ausblick** (Monat ‹ ›, ab dem 25. zuerst der nächste): alle Termine mit Datum, Guthaben danach, Rein/Raus, Guthaben am Monatsende je Konto.
      Rechnet ab der letzten Bestandsaufnahme durch (`rechnen.ausblick`); Termine bis dahin = erledigt.
      **Feste Posten:** neu Art `umbuchung` (Konto → Konto, zählt nicht als Raus) und `kredit` = Rate von Konto auf Kredit-Konto (Schuld sinkt), Tag im Monat.
      Felder restschuld/zins der Posten ungenutzt. Dateien: uebersicht, ausblick, posten (statt monat, bestand). `sw.js` `v166`.
- [x] Lukas' Konten und Zahlen per Daten-SQL im Chat (nicht im Repo, Repo ist öffentlich).
- [x] Kredite als Minus (30.11., Lukas: kein Zugriff, muss abbezahlt werden): Ring-Mitte und Kopf zeigen **Gesamt** = Guthaben − Kredite, darunter „verfügbar“.
      Ausblick: **Übertrag aus dem Vormonat** (Kachel + erste Zeile), Monatsende verfügbar + gesamt, je Termin „danach … · gesamt …“, Monatsende je Konto inkl. Kredite. Minus mit „−“.
- [x] Positionen eingeplant (30.11., per Daten-SQL im Chat): Raten TF Bank, Klarna, PayPal (Sparkasse → Kredit-Konto), einzelne Klarna-Zahlungen.
      Migration `031_finanzen_buchung_ziel.sql`: Buchungen auch als Kredit-Zahlung / Umbuchung (`nach_konto_id`).
      Zahlungen auf ein Kredit-Konto höchstens bis Schuld 0 → offene Raten enden von selbst; „abbezahlt MM/JJJJ“ per Vorausrechnung (`rechnen.freiAb`, max. 10 Jahre).
      Ausblick warnt, wenn ein Konto (ohne Kredite) ins Minus rutscht (Datum + tiefster Stand), Zeilen dann mit Kontostand in `--warn`. `sw.js` `v168`.
- [x] Rhythmus „halbjährlich“ (`halbjahr`, Migration `032_finanzen_halbjahr.sql`). Weitere feste Ausgaben + Konto Trade Republic (freies Geld) per Daten-SQL (30.11.). `sw.js` `v169`.
      Lebenskosten (Essen usw.) fehlen noch, daher wächst die Sparkasse ab Feb. 2027 im Ausblick zu stark.
- [x] Listen-Kriterien (01.12., Muster A „Zeilen mit Plättchen“): Konten als Zeilen mit Kürzel im Plättchen (Strich unten in Ringfarbe), Betrag rechts;
      Termine mit Datum im Plättchen, erledigte = Plättchen gefüllt + blass; feste Posten mit +/−/→ im Plättchen. `ZEICHEN` in `data.js`. `sw.js` v179.
- [x] Umbau (02.12., Lukas): **vier Kreise** oben (Gesamt, Schulden, Geld, Voraussicht), antippen wählt die Ansicht darunter (`kreise.js`, `view.js`, merkt sich Auswahl).
      **Verliehen:** Konto-Art `forderung` (Stand = verliehenes Geld); jeder Kreis hat einen Knopf „+ Verliehen“, der es in diesen Kreis rechnet (Schulden: abziehen).
      **Schulden-Positionen** (Migration `035_finanzen_schulden.sql`, Tabelle `finanz_schulden`, `schulden.js`, `schuld.js`): je Position Rest (leer = unbekannt, Rate läuft weiter),
      Gesamt, Rate, Zinsen/Monat, monatlich am Tag oder einmalig am Datum, bis wann, Gruppe (Kredit-Konto TF Bank/Klarna/PayPal), abgebucht von Konto.
      Rest gilt ab `stand_am` (wird beim Ändern des Rests auf heute gesetzt). Schuld eines Kredit-Kontos = Summe der Reste (`rechnen.bestand`).
      Voraussicht rechnet Positionen mit (Zins drauf, Zahlung höchstens bis Rest 0, `freiAb` je Position). Alte Kredit-Raten (`finanz_posten` art kredit) ersetzt durch Positionen.
      `ring(teile, mitte)` mit Mitte als Parameter. Ansichten: Gesamt/Geld = Konten-Liste (`uebersicht.kontenTeil`), Voraussicht = Ausblick + feste Posten.
- [x] (02.12.) Schulden-Kreis und -Ansicht gelten für den gewählten Monat (Stand am Monatsende, sinkt mit ‹ ›), Umschalter „Nach Schuld / Nach Konto“ (`schulden.js`).
      „Geld“ (`geld.js`): je Konto Anfang → Ende und die Positionen des Monats getrennt in Eingänge / Schulden / Ausgaben. `monatwahl.js` = gemeinsame ‹ ›-Leiste.
- [x] (02.12.) **Drei Kreise** (Gesamt, Schulden, Geld) + **Voraussicht-Balken** (`voraus.js`) mit « ‹ › » (Monat/Tag): alles rechnet für den gewählten Tag
      (`rechnen.ausblick(daten, monat, bis)` = Stichtag). Balken-Knopf „Termine & feste Posten“ zeigt Ausblick + feste Posten. Schulden: Ansicht „Alle“ (jede Position), „Nach Schuld“, „Nach Konto“.
- [x] (02.12.) Geld: Konten als Ziehharmonika (`klappZeile`, geöffnete bleiben offen), Positionen je Konto getrennt in Eingänge / Schulden / Ausgaben.
- [ ] Offen: Lebenskosten eintragen. Lukas: neues Aussehen auf Geräten ansehen.
