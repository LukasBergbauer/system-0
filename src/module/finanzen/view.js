// Ansicht „Finanzen“: Umschalter Monat / Bestand. Gewählter Teil und Monat bleiben beim Bereichswechsel erhalten.
import { el } from '../../ui/dom.js';
import { segment } from '../../ui/segment.js';
import { on } from '../../core/events.js';
import { TABELLEN, ladeAlles, monatJetzt, monatPlus } from './data.js';
import { monatTeil } from './monat.js';
import { bestandTeil } from './bestand.js';

let teil = 'monat';
let monat = monatJetzt();

export function finanzenAnsicht({ signal }) {
  const box = el('div', { class: 'fin' });
  const umschalter = segment({ items: [{ id: 'monat', label: 'Monat' }, { id: 'bestand', label: 'Bestand' }], active: teil,
    onChange: (id) => { teil = id; zeichne(); } });
  let stand = 0;

  async function zeichne() {
    const nr = ++stand;
    const daten = await ladeAlles();
    if (nr !== stand || signal.aborted) return;
    const inhalt = teil === 'monat'
      ? monatTeil(daten, monat, (n) => { monat = monatPlus(monat, n); zeichne(); })
      : bestandTeil(daten);
    box.replaceChildren(umschalter, ...inhalt.filter(Boolean));
  }

  on('daten', ({ table }) => TABELLEN.includes(table) && zeichne(), { signal });
  zeichne();
  return box;
}
