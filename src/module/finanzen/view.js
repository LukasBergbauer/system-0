// Ansicht „Finanzen“: oben alles, was da ist (Ring aller Konten), darunter Ausblick für einen Monat, dann feste Posten.
// Der gewählte Monat bleibt beim Bereichswechsel erhalten. Ab dem 25. zeigt der Ausblick zuerst den nächsten Monat.
import { el } from '../../ui/dom.js';
import { on } from '../../core/events.js';
import { TABELLEN, ladeAlles, monatJetzt, monatPlus } from './data.js';
import { uebersichtTeil } from './uebersicht.js';
import { ausblickTeil } from './ausblick.js';
import { postenTeil } from './posten.js';

let monat = new Date().getDate() >= 25 ? monatPlus(monatJetzt(), 1) : monatJetzt();

export function finanzenAnsicht({ signal }) {
  const box = el('div', { class: 'fin' });
  let stand = 0;

  async function zeichne() {
    const nr = ++stand;
    const daten = await ladeAlles();
    if (nr !== stand || signal.aborted) return;
    box.replaceChildren(...[
      ...uebersichtTeil(daten),
      ...ausblickTeil(daten, monat, (n) => { monat = monatPlus(monat, n); zeichne(); }),
      ...postenTeil(daten, monat),
    ].filter(Boolean));
  }

  on('daten', ({ table }) => TABELLEN.includes(table) && zeichne(), { signal });
  zeichne();
  return box;
}
