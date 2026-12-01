// Bausteine der Training-Seiten: Heute-Band (nur Tab „Einheiten“, Muster 1C vom 01.12.2026), Status-Kreis,
// Plättchen, Pille und die Zeile wie in der Plan-Ansicht (Datum links, Status-Kreis rechts).
import { el } from '../../ui/dom.js';
import { planFuerTag, planStatus, umschalten, gestartet } from './plan-daten.js';

export const DM = (t) => `${+t.slice(8)}.${+t.slice(5, 7)}.`;

// Status-Kreis: voll = absolviert, gestrichelt = nicht absolviert, leer = offen. Antippen schaltet von Hand um.
export const statusKnopf = (status, onClick) => el('button', {
  class: `tstatus tstatus--${status}`, text: { ja: '✓', nein: '✕', offen: '' }[status],
  attrs: { type: 'button', 'aria-pressed': String(status === 'ja'), 'aria-label': status === 'ja' ? 'Als nicht absolviert markieren' : 'Als absolviert markieren' },
  on: { click: (ev) => { ev.stopPropagation(); onClick(); } },
});

// Kleines Plättchen links in Listenzeilen (Datum, Symbol).
export const plaettchen = (inhalt) => el('span', { class: 'tcock__ico' }, inhalt);
export const pille = (text) => text && el('span', { class: 'tpille', text });

// Zeile: Datum-Plättchen, Titel + Text (eine Zeile, sonst „…“; antippen öffnet), rechts optional Dauer, Start und Status-Kreis.
export function zeile({ tag, titel, sub, status, onOpen, onStatus, start, dauer, klasse = '' }) {
  return el('div', { class: `tzeile tzeile--${status} ${klasse}`.trim() }, [
    plaettchen(DM(tag)),
    el('button', { class: 'tzeile__text', attrs: { type: 'button' }, on: { click: onOpen } }, [
      el('span', { class: 'list__title', text: titel }),
      el('span', { class: 'list__sub', text: sub }),
    ]),
    dauer && el('span', { class: 'tzeile__dauer', text: `${dauer} min` }),
    start,
    statusKnopf(status, onStatus),
  ]);
}

// Heute-Band: flach und dunkel, je Plan-Einheit von heute eine Zeile mit Start (bzw. „Ansehen“) und Status-Kreis.
export function heuteBand({ daten, starte, neu, oeffne }) {
  const { einheiten } = daten;
  const knopf = (text, onClick) => el('button', { class: 'tband__start', text, attrs: { type: 'button' }, on: { click: onClick } });
  const text = (label, titel) => el('span', { class: 'tband__text' }, [el('span', { class: 'tband__label', text: label }), el('b', { text: titel })]);
  const heute = planFuerTag(daten);
  const zeilen = heute.map((pe) => {
    const st = planStatus(pe, einheiten);
    return el('div', { class: 'tband__zeile' }, [
      text(st === 'ja' ? 'Heute · absolviert' : 'Heute', pe.titel || 'Einheit'),
      st === 'ja' ? knopf('Ansehen', () => oeffne('einheit', gestartet(pe, einheiten).id)) : knopf('▶ Start', () => starte(pe)),
      statusKnopf(st, () => umschalten(pe, einheiten)),
    ]);
  });
  if (!zeilen.length) {
    zeilen.push(el('div', { class: 'tband__zeile' }, [
      text('Heute', daten.plaene.some((p) => p.aktiv) ? 'Ruhetag' : 'Kein Plan aktiv'), knopf('+ Freies Training', neu),
    ]));
  }
  return el('section', { class: 'card tband' }, zeilen);
}
