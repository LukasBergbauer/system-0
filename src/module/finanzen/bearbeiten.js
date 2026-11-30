// Fenster „Fester Posten“: Art, Name, Betrag, Rhythmus, Konto, Ab/Bis; bei Kredit Restschuld, Stand am, Zins. p = null → neu.
import { el } from '../../ui/dom.js';
import { modal } from '../../ui/modal.js';
import { button } from '../../ui/button.js';
import { segment } from '../../ui/segment.js';
import { T, ARTEN, RHYTHMEN, speichere, loesche, heuteISO } from './data.js';
import { zahlFeld, datumFeld, textFeld, kontoWahl, paar } from './felder.js';

export function oeffnePosten(p, konten, startArt = 'ausgabe') {
  let art = p?.art || startArt;
  let rhythmus = p?.rhythmus || 'monatlich';
  const titel = textFeld('Name', p?.titel, 'z. B. Miete');
  const betrag = zahlFeld('Betrag (€)', p?.betrag);
  const konto = kontoWahl(konten, p?.konto_id);
  const ab = datumFeld('Ab', p?.ab);
  const bis = datumFeld('Bis (leer = offen)', p?.bis);
  const rest = zahlFeld('Restschuld (€)', p?.restschuld, '');
  const restAm = datumFeld('Stand am', p?.restschuld_am || heuteISO());
  const zins = zahlFeld('Zins (% pro Jahr)', p?.zins, '');
  const kredit = el('div', { class: 'fin-kredit' }, [paar(rest, restAm), zins]);
  const zeigeKredit = () => { kredit.hidden = art !== 'kredit'; };
  zeigeKredit();

  const m = modal({
    title: p ? 'Fester Posten' : 'Neuer fester Posten',
    content: [
      segment({ items: ARTEN.map((a) => ({ id: a.id, label: a.label })), active: art, onChange: (id) => { art = id; zeigeKredit(); } }),
      titel, betrag,
      segment({ items: RHYTHMEN.map((r) => ({ id: r.id, label: r.label })), active: rhythmus, onChange: (id) => { rhythmus = id; } }),
      konto, paar(ab, bis), kredit,
    ],
    actions: [
      p && button({ text: 'Löschen', variant: 'ghost', onClick: async () => { await loesche(T.posten, p); m.close(); } }),
      button({ text: 'Abbrechen', variant: 'ghost', onClick: () => m.close() }),
      button({ text: 'Speichern', variant: 'primary', onClick: speichern }),
    ].filter(Boolean),
  });

  async function speichern() {
    const zahl = betrag.wert();
    if (!titel.wert()) return titel.fokus();
    if (zahl == null || !Number.isFinite(zahl) || zahl < 0) return betrag.fokus();
    const istKredit = art === 'kredit';
    const restWert = istKredit ? rest.wert() : null;
    const zinsWert = istKredit ? zins.wert() : null;
    if (Number.isNaN(restWert)) return rest.fokus();
    if (Number.isNaN(zinsWert)) return zins.fokus();
    await speichere(T.posten, {
      ...(p ? { id: p.id } : {}), titel: titel.wert(), art, betrag: Math.round(zahl * 100) / 100, rhythmus,
      konto_id: konto.wert(), ab: ab.wert(), bis: bis.wert(),
      restschuld: restWert, restschuld_am: restWert == null ? null : restAm.wert() || heuteISO(), zins: zinsWert,
    });
    m.close();
  }

  m.element.addEventListener('close', () => m.element.remove());
  m.open();
}
