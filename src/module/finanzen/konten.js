// Fenster „Konto“ (Bar, Girokonto, Sparkonto, Depot, Kredit = Schuld positiv eingetragen) und „Bestandsaufnahme“ (Stand aller Konten an einem Datum).
import { el } from '../../ui/dom.js';
import { modal } from '../../ui/modal.js';
import { button } from '../../ui/button.js';
import { segment } from '../../ui/segment.js';
import { T, KONTO_ARTEN, speichere, loesche, heuteISO } from './data.js';
import { zahlFeld, datumFeld, textFeld, kontoName } from './felder.js';

function fenster(m) {
  m.element.addEventListener('close', () => m.element.remove());
  m.open();
}

export function oeffneKonto(k) {
  let art = k?.art || 'giro';
  const name = textFeld('Name (optional)', k?.name, 'z. B. Sparkasse');
  const m = modal({
    title: k ? 'Konto' : 'Neues Konto',
    content: [segment({ items: KONTO_ARTEN.map((a) => ({ id: a.id, label: a.label })), active: art, onChange: (id) => { art = id; } }), name],
    actions: [
      k && button({ text: 'Löschen', variant: 'ghost', onClick: async () => { await loesche(T.konten, k); m.close(); } }),
      button({ text: 'Abbrechen', variant: 'ghost', onClick: () => m.close() }),
      button({ text: 'Speichern', variant: 'primary', onClick: async () => {
        await speichere(T.konten, { ...(k ? { id: k.id } : {}), name: name.wert(), art });
        m.close();
      } }),
    ].filter(Boolean),
  });
  fenster(m);
}

// Ein Feld je Konto, vorbelegt mit dem letzten Stand. Gleicher Tag noch einmal → Stand wird ersetzt.
export function oeffneAufnahme(konten, staende) {
  const datum = datumFeld('Datum', heuteISO());
  const letzter = (id) => staende.filter((s) => s.konto_id === id).sort((a, b) => b.datum.localeCompare(a.datum))[0];
  const felder = konten.map((k) => ({ k, feld: zahlFeld(`${kontoName(konten, k.id)} (${k.art === 'kredit' ? 'Schuld ' : ''}€)`, letzter(k.id)?.betrag, '') }));
  const m = modal({
    title: 'Bestandsaufnahme',
    content: [datum, el('div', { class: 'fin-aufnahme' }, felder.map((f) => f.feld))],
    actions: [
      button({ text: 'Abbrechen', variant: 'ghost', onClick: () => m.close() }),
      button({ text: 'Speichern', variant: 'primary', onClick: speichern }),
    ],
  });

  async function speichern() {
    const tag = datum.wert() || heuteISO();
    const falsch = felder.find((f) => Number.isNaN(f.feld.wert()));
    if (falsch) return falsch.feld.fokus();
    for (const { k, feld } of felder) {
      const wert = feld.wert();
      if (wert == null) continue;
      const alt = staende.find((s) => s.konto_id === k.id && s.datum === tag);
      await speichere(T.staende, { ...(alt ? { id: alt.id } : {}), konto_id: k.id, datum: tag, betrag: Math.round(wert * 100) / 100 });
    }
    m.close();
  }
  fenster(m);
}
