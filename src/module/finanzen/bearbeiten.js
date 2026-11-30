// Fenster „Fester Posten“: Art, Name, Betrag, Rhythmus, Tag im Monat, Konto (→ Ziel bei Umbuchung / Kredit-Rate), Ab/Bis.
// p = null → neu.
import { modal } from '../../ui/modal.js';
import { button } from '../../ui/button.js';
import { segment } from '../../ui/segment.js';
import { T, ARTEN, RHYTHMEN, speichere, loesche } from './data.js';
import { zahlFeld, datumFeld, textFeld, kontoWahl, paar } from './felder.js';

const VON = { einnahme: 'Auf Konto', ausgabe: 'Von Konto', kredit: 'Von Konto', umbuchung: 'Von Konto' };
const NACH = { kredit: 'Zahlt ab auf (Kredit-Konto)', umbuchung: 'Auf Konto' };

export function oeffnePosten(p, konten, startArt = 'ausgabe') {
  let art = p?.art || startArt;
  let rhythmus = p?.rhythmus || 'monatlich';
  const titel = textFeld('Name', p?.titel, 'z. B. Miete');
  const betrag = zahlFeld('Betrag (€)', p?.betrag);
  const tag = zahlFeld('Tag im Monat', p?.tag, '1');
  const konto = kontoWahl(konten, p?.konto_id);
  const nach = kontoWahl(konten, p?.nach_konto_id);
  const ab = datumFeld('Ab', p?.ab);
  const bis = datumFeld('Bis (leer = offen)', p?.bis);
  const zeige = () => {
    konto.label(VON[art]);
    nach.hidden = !NACH[art];
    if (NACH[art]) nach.label(NACH[art]);
  };
  zeige();

  const m = modal({
    title: p ? 'Fester Posten' : 'Neuer fester Posten',
    content: [
      segment({ items: ARTEN.map((a) => ({ id: a.id, label: a.label })), active: art, onChange: (id) => { art = id; zeige(); } }),
      titel, paar(betrag, tag),
      segment({ items: RHYTHMEN.map((r) => ({ id: r.id, label: r.label })), active: rhythmus, onChange: (id) => { rhythmus = id; } }),
      konto, nach, paar(ab, bis),
    ],
    actions: [
      p && button({ text: 'Löschen', variant: 'ghost', onClick: async () => { await loesche(T.posten, p); m.close(); } }),
      button({ text: 'Abbrechen', variant: 'ghost', onClick: () => m.close() }),
      button({ text: 'Speichern', variant: 'primary', onClick: speichern }),
    ].filter(Boolean),
  });

  async function speichern() {
    const zahl = betrag.wert();
    const tagWert = tag.wert();
    if (!titel.wert()) return titel.fokus();
    if (zahl == null || !Number.isFinite(zahl) || zahl < 0) return betrag.fokus();
    if (tagWert != null && !(Number.isInteger(tagWert) && tagWert >= 1 && tagWert <= 31)) return tag.fokus();
    await speichere(T.posten, {
      ...(p ? { id: p.id } : {}), titel: titel.wert(), art, betrag: Math.round(zahl * 100) / 100, rhythmus, tag: tagWert,
      konto_id: konto.wert(), nach_konto_id: NACH[art] ? nach.wert() : null, ab: ab.wert(), bis: bis.wert(),
    });
    m.close();
  }

  m.element.addEventListener('close', () => m.element.remove());
  m.open();
}
