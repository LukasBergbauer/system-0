// Heute-Band der Training-Seite (nur Tab „Einheiten“, Muster 1C vom 01.12.2026). Zeilen-Bausteine: ui/zeile.js.
import { el } from '../../ui/dom.js';
import { statusKnopf } from '../../ui/zeile.js';
import { planFuerTag, planStatus, umschalten, gestartet } from './plan-daten.js';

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
