# Modul: Finanzen (monatliche Posten)
Eigenes Modul (Lukas, 30.11.2026). Steht in der Seitenleiste unter ALLTAG.

## Idee
- Lukas trägt monatliche **Einnahmen**, **Ausgaben** und **Kredite** ein (Name + Betrag €/Monat). Startet leer, Posten trägt er selbst ein.
- Die App rechnet: Summen je Art, Anteil jedes Postens am Einkommen, was übrig bleibt (bzw. fehlt).
- Kein Bezug zu anderen Modulen.

## Stand
- [x] Muster: **B · Ring** gewählt (30.11.): Ring zu 100 % gefüllt (100 % = Einnahmen; bei Minus = alles, was rausgeht),
      Ausgaben in Akzent-Abstufungen, Kredite dunkler, „Übrig“ hell. Mitte: Übrig groß (Minus = „Fehlt“ in `--warn`).
- [x] Datenmodell: Tabelle `finanz_posten` (`028_finanzen.sql`): titel, art `einnahme`/`ausgabe`/`kredit`, betrag numeric(12,2), reihenfolge.
- [x] Modul gebaut (30.11.): `src/module/finanzen/` (data = Rechnen + Euro-Format, ring, view, bearbeiten, kennzahlen), Symbol `finanzen`, `styles/finanzen.css`.
      Ansicht: Ring + Legende (antippbar = bearbeiten), Kacheln Einnahmen/Ausgaben/Kredite/Übrig mit %, Einnahmen-Liste, „+ Posten“ (Modal mit Art, Name, Betrag, Löschen).
      Kopf: „übrig“ und „geht raus“ in %. Mac: Ring links, Legende rechts; iPhone untereinander. In `tests/vorschau.html` geprüft. `sw.js` `v164`.
- [ ] Lukas: Migration 028 im Supabase-SQL-Editor ausführen, dann Posten eintragen.
