// Fenster „Buchung“: einzelne Ausgabe, Einnahme, Kredit-Zahlung oder Umbuchung mit Datum und Konto (→ Ziel-Konto).
// b = null → neu (Datum im gewählten Monat).
import { modal } from '../../ui/modal.js';
import { button } from '../../ui/button.js';
import { segment } from '../../ui/segment.js';
import { T, ARTEN, speichere, loesche, heuteISO } from './data.js';
import { zahlFeld, datumFeld, textFeld, kontoWahl, paar } from './felder.js';

const VON = { einnahme: 'Auf Konto', ausgabe: 'Von Konto', kredit: 'Von Konto', umbuchung: 'Von Konto' };
const NACH = { kredit: 'Zahlt ab auf (Kredit-Konto)', umbuchung: 'Auf Konto' };

export function oeffneBuchung(b, konten, monat) {
  let art = b?.art || 'ausgabe';
  const heute = heuteISO();
  const titel = textFeld('Wofür', b?.titel, 'z. B. Tanken');
  const betrag = zahlFeld('Betrag (€)', b?.betrag);
  const datum = datumFeld('Datum', b?.datum || (heute.startsWith(monat) ? heute : `${monat}-01`));
  const konto = kontoWahl(konten, b?.konto_id);
  const nach = kontoWahl(konten, b?.nach_konto_id);
  const zeige = () => {
    konto.label(VON[art]);
    nach.hidden = !NACH[art];
    if (NACH[art]) nach.label(NACH[art]);
  };
  zeige();

  const m = modal({
    title: b ? 'Buchung' : 'Neue Buchung',
    content: [
      segment({ items: ARTEN.map((a) => ({ id: a.id, label: a.label })), active: art, onChange: (id) => { art = id; zeige(); } }),
      titel, paar(betrag, datum), konto, nach,
    ],
    actions: [
      b && button({ text: 'Löschen', variant: 'ghost', onClick: async () => { await loesche(T.buchungen, b); m.close(); } }),
      button({ text: 'Abbrechen', variant: 'ghost', onClick: () => m.close() }),
      button({ text: 'Speichern', variant: 'primary', onClick: speichern }),
    ].filter(Boolean),
  });

  async function speichern() {
    const zahl = betrag.wert();
    if (!titel.wert()) return titel.fokus();
    if (zahl == null || !Number.isFinite(zahl) || zahl <= 0) return betrag.fokus();
    await speichere(T.buchungen, {
      ...(b ? { id: b.id } : {}), titel: titel.wert(), art, betrag: Math.round(zahl * 100) / 100,
      datum: datum.wert() || heute, konto_id: konto.wert(), nach_konto_id: NACH[art] ? nach.wert() : null,
    });
    m.close();
  }

  m.element.addEventListener('close', () => m.element.remove());
  m.open();
}
