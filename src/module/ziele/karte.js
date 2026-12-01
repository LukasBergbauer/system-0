// Karte eines Bereichs (Muster A, 01.12.2026): Kopf = Name + Anzahl offener Schritte und Vision (antippen = bearbeiten),
// Schritte als Aufklapp-Zeilen (Fortschritt im Plättchen, Pille Teilschritte), aufgeklappt: Balken, Affirmationen
// (Kreis = „auf Heute“), „Öffnen ›“. Erreichte im Balken „N erreicht ▾“, „+ Schritt“ unten.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { symbol } from '../../ui/symbol.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { zeile, klappZeile } from '../../ui/zeile.js';
import { fortschritt } from './data.js';
import { speichereAff } from './affirmationen.js';

const DATUM = new Intl.DateTimeFormat('de-DE', { month: 'short', year: 'numeric' });
const auf = new Set(); // aufgeklappte Schritte und Bereiche mit offenen „Erreicht“ (bleibt beim Neuzeichnen)

function schritt(z, { onZiel, onAff }, neu) {
  const fertig = z.schritte.filter((s) => s.erledigt_am).length;
  const naechster = z.schritte.find((s) => !s.erledigt_am);
  const sub = [
    z.status === 'pausiert' && 'Pausiert',
    z.zieldatum && `bis ${DATUM.format(new Date(`${z.zieldatum}T12:00`))}`,
    z.status === 'aktiv' && naechster && `als Nächstes: ${naechster.text}`,
    !z.schritte.length && 'noch keine Teilschritte',
  ].filter(Boolean).join(' · ');
  const ico = z.status === 'erreicht' ? '✓' : z.status === 'pausiert' ? '–' : `${Math.round(fortschritt(z) * 100)} %`;
  return klappZeile({
    ico, titel: z.titel || 'Ohne Titel', sub, rechts: z.schritte.length ? `${fertig}/${z.schritte.length}` : '', auf: auf.has(z.id),
    onKlapp: () => { auf[auf.has(z.id) ? 'delete' : 'add'](z.id); neu(); },
    detail: [
      z.schritte.length > 0 && el('div', { class: 'tstuecke' }, z.schritte.map((s) => el('i', { class: s.erledigt_am ? 'tstuecke--ja' : '' }))),
      z.affirmationen.length > 0 && el('div', { class: 'tzeilen' }, z.affirmationen.map((a) => zeile({
        ico: symbol('affirmation'), titel: a.text, sub: a.aktiv ? 'auf Heute' : 'nicht auf Heute', status: a.aktiv ? 'ja' : 'offen',
        onOpen: () => onAff(z, a), onStatus: () => speichereAff({ id: a.id, aktiv: !a.aktiv }),
      }))),
      el('button', { class: 'tue__oeffnen', text: 'Öffnen ›', attrs: { type: 'button' }, on: { click: () => onZiel(z) } }),
    ].filter(Boolean),
  });
}

export function bereichKarte(b, aktionen) {
  let karte;
  const neu = () => { const x = baue(); karte.replaceWith(x); karte = x; };
  const baue = () => {
    const offen = b.ziele.filter((z) => z.status !== 'erreicht').sort((x, y) => (x.status === 'pausiert') - (y.status === 'pausiert'));
    const erreicht = b.ziele.filter((z) => z.status === 'erreicht');
    const zeigeErreicht = auf.has(`e${b.id}`);
    return el('article', { class: 'ziel-bereich' }, [
      el('button', { class: 'ziel-bereich__kopf', attrs: { type: 'button', 'aria-label': `${b.name} bearbeiten` }, on: { click: () => aktionen.onBereich(b) } }, [
        abschnitt({ titel: b.name, zahl: offen.length, tag: 'span' }),
        b.vision && el('span', { class: 'ziel-bereich__vision', text: `„${b.vision}“` }),
      ]),
      offen.length > 0 && el('div', { class: 'ziel-bereich__liste' }, offen.map((z) => schritt(z, aktionen, neu))),
      erreicht.length > 0 && el('button', { class: 'tmehr', text: `${erreicht.length} erreicht ${zeigeErreicht ? '▴' : '▾'}`,
        attrs: { type: 'button', 'aria-expanded': String(zeigeErreicht) }, on: { click: () => { auf[zeigeErreicht ? 'delete' : 'add'](`e${b.id}`); neu(); } } }),
      zeigeErreicht && el('div', { class: 'ziel-bereich__liste ziel-bereich__liste--erreicht' }, erreicht.map((z) => schritt(z, aktionen, neu))),
      button({ text: '+ Schritt', variant: 'ghost', onClick: () => aktionen.onNeu(b) }),
    ]);
  };
  karte = baue();
  return karte;
}
