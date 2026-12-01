// Karte eines Bereichs: Name, Vision, Schritte (aktiv/pausiert) als Zeilen mit Affirmationen, erreichte eingeklappt, „+ Schritt“.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { symbol } from '../../ui/symbol.js';
import { zeile as tzeile } from '../../ui/zeile.js';
import { fortschritt } from './data.js';
import { speichereAff } from './affirmationen.js';

const DATUM = new Intl.DateTimeFormat('de-DE', { month: 'short', year: 'numeric' });

// Schritt als Block (Listen-Kriterien): Zeile mit Fortschritt im Plättchen (öffnet den Schritt), darunter seine Affirmationen
// als Zeilen; antippen → bearbeiten, Kreis rechts = „auf Heute“ an/aus.
function zeile(z, onZiel, onAff) {
  const erledigt = z.schritte.filter((s) => s.erledigt_am).length;
  const sub = [
    z.status === 'pausiert' && 'Pausiert',
    z.zieldatum && `bis ${DATUM.format(new Date(`${z.zieldatum}T12:00`))}`,
    z.schritte.length ? `${erledigt} / ${z.schritte.length} Teilschritte` : 'noch keine Teilschritte',
  ].filter(Boolean).join(' · ');
  return el('div', { class: `ziel-block ziel-block--${z.status} tzeilen` }, [
    tzeile({ ico: z.status === 'erreicht' ? '✓' : `${Math.round(fortschritt(z) * 100)} %`, titel: z.titel || 'Ohne Titel', sub, onOpen: () => onZiel(z) }),
    ...z.affirmationen.map((a) => tzeile({
      ico: symbol('affirmation'), titel: a.text, sub: a.aktiv ? 'auf Heute' : 'nicht auf Heute', status: a.aktiv ? 'ja' : 'offen',
      onOpen: () => onAff(z, a), onStatus: () => speichereAff({ id: a.id, aktiv: !a.aktiv }),
    })),
  ]);
}

export function bereichKarte(b, { onBereich, onZiel, onAff, onNeu }) {
  const offen = b.ziele.filter((z) => z.status !== 'erreicht').sort((x, y) => (x.status === 'pausiert') - (y.status === 'pausiert'));
  const erreicht = b.ziele.filter((z) => z.status === 'erreicht');
  return el('article', { class: 'ziel-bereich' }, [
    el('button', { class: 'routine__kopf', attrs: { type: 'button', 'aria-label': `${b.name} bearbeiten` }, on: { click: () => onBereich(b) } }, [
      el('h2', { class: 'routine__name', text: b.name }),
      b.vision && el('p', { class: 'ziel-bereich__vision', text: `„${b.vision}“` }),
    ]),
    offen.length > 0 && el('div', { class: 'ziel-bereich__liste' }, offen.map((z) => zeile(z, onZiel, onAff))),
    erreicht.length > 0 && el('details', { class: 'ziel-bereich__erreicht' }, [
      el('summary', { text: `Erreicht (${erreicht.length})` }),
      el('div', { class: 'ziel-bereich__liste' }, erreicht.map((z) => zeile(z, onZiel, onAff))),
    ]),
    button({ text: '+ Schritt', variant: 'ghost', onClick: () => onNeu(b) }),
  ]);
}
