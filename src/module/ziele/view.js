// Ansicht „Ziele“ (Visionen): oben Affirmationen groß und rotierend (aff-band.js), darunter eine Karte je Bereich, „+ Bereich“ unten.
// Zusatz '#/ziele/<id>' (Suche, Heute) öffnet dieses Ziel bzw. diesen Bereich.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { on } from '../../core/events.js';
import { zusatzNehmen } from '../../core/router.js';
import { TABELLEN, ladeAlles, neuesZiel } from './data.js';
import { bereichKarte } from './karte.js';
import { oeffneBereich } from './bereich.js';
import { oeffneZiel } from './ziel.js';
import { oeffneAffirmation } from './affirmation.js';
import { affBand } from './aff-band.js';

export function zieleAnsicht({ signal }) {
  const box = el('div', { class: 'ziele' });
  let zusatz = zusatzNehmen();
  let stand = 0;

  const neu = async (b) => oeffneZiel((await neuesZiel(b.id, '')).id, { neu: true });

  async function zeichne() {
    const nr = ++stand;
    const bereiche = await ladeAlles();
    if (nr !== stand || signal.aborted) return;
    if (zusatz) {
      const b = bereiche.find((x) => x.id === zusatz);
      if (b) oeffneBereich(b);
      else if (bereiche.some((x) => x.ziele.some((z) => z.id === zusatz))) oeffneZiel(zusatz);
      zusatz = null;
    }
    box.replaceChildren(...(bereiche.length
      ? [
        affBand(bereiche),
        el('div', { class: 'ziele__raster' }, bereiche.map((b) => bereichKarte(b, { onBereich: oeffneBereich, onZiel: (z) => oeffneZiel(z.id), onAff: (z, a) => oeffneAffirmation(z, a), onNeu: neu }))),
        button({ text: '+ Bereich', variant: 'ghost', onClick: () => oeffneBereich() }),
      ]
      : [
        el('p', { class: 'app__note', text: 'Noch keine Bereiche, z. B. Gesundheit oder Beruf.' }),
        button({ text: '+ Ersten Bereich anlegen', variant: 'primary', onClick: () => oeffneBereich() }),
      ]).filter(Boolean));
  }

  on('daten', ({ table }) => TABELLEN.includes(table) && zeichne(), { signal });
  zeichne();
  return box;
}
