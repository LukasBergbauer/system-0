// Listen-Bausteine nach den Listen-Kriterien (docs/design.md): Plättchen links, Titel fett + Unterzeile
// (eine Zeile, sonst „…“), rechts Wert/Pille und Status-Kreis. Stil: src/styles/zeile.css.
import { el } from './dom.js';

export const DM = (t) => `${+t.slice(8)}.${+t.slice(5, 7)}.`;

// Status-Kreis: voll = erledigt, gestrichelt = nicht erledigt, leer = offen. Antippen schaltet von Hand um.
export const statusKnopf = (status, onClick) => el('button', {
  class: `tstatus tstatus--${status}`, text: { ja: '✓', nein: '✕', offen: '' }[status],
  attrs: { type: 'button', 'aria-pressed': String(status === 'ja'), 'aria-label': status === 'ja' ? 'Als nicht erledigt markieren' : 'Als erledigt markieren' },
  on: { click: (ev) => { ev.stopPropagation(); onClick(); } },
});

// Kleines Plättchen links in Listenzeilen (Datum, Uhrzeit, Symbol).
export const plaettchen = (inhalt) => el('span', { class: 'tcock__ico' }, inhalt);
export const pille = (text) => text && el('span', { class: 'tpille', text });

// Zeile: Plättchen (`ico` oder Datum aus `tag`), Titel + Text (antippen öffnet), rechts optional Wert (`dauer` in min
// oder `wert`), `start` (beliebiges Element) und Status-Kreis (nur mit `onStatus`).
export function zeile({ tag, ico, titel, sub, status = 'offen', onOpen, onStatus, start, dauer, wert, klasse = '' }) {
  return el('div', { class: `tzeile tzeile--${status} ${klasse}`.trim() }, [
    plaettchen(ico ?? DM(tag)),
    el('button', { class: 'tzeile__text', attrs: { type: 'button' }, on: { click: onOpen } }, [
      el('span', { class: 'list__title', text: titel }),
      sub && el('span', { class: 'list__sub', text: sub }),
    ]),
    (dauer || wert) && el('span', { class: 'tzeile__dauer', text: wert ?? `${dauer} min` }),
    start,
    onStatus && statusKnopf(status, onStatus),
  ]);
}

// Aufklapp-Zeile: Plättchen, Titel + Text, rechts Pille und Pfeil ›; antippen ruft onKlapp (Aufrufer merkt sich „auf“
// und zeichnet neu). detail = Elemente unter der Zeile, nur wenn auf. Stil `.tue` in zeile.css.
export const klappZeile = ({ ico, titel, sub, rechts, auf, onKlapp, detail = [] }) => el('div', { class: `tue${auf ? ' tue--auf' : ''}` }, [
  el('button', { class: 'tue__kopf', attrs: { type: 'button', 'aria-expanded': String(!!auf) }, on: { click: onKlapp } }, [
    plaettchen(ico),
    el('span', { class: 'list__text' }, [el('span', { class: 'list__title', text: titel }), sub && el('span', { class: 'list__sub', text: sub })]),
    pille(rechts),
    el('span', { class: 'tue__pfeil', text: '›', attrs: { 'aria-hidden': 'true' } }),
  ]),
  auf && el('div', { class: 'tue__detail' }, detail),
]);
