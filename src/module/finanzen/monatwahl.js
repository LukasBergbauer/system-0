// Monat wählen mit ‹ › (Ausblick, Schulden, Geld).
import { el } from '../../ui/dom.js';
import { monatName } from './data.js';

export const monatLeiste = (monat, wechsle, titel) => el('div', { class: 'fin-monat' }, [
  el('button', { class: 'fin-pfeil', text: '‹', attrs: { type: 'button', 'aria-label': 'Monat zurück' }, on: { click: () => wechsle(-1) } }),
  el('div', { class: 'fin-monat__titel' }, [el('span', { class: 'label', text: titel }), el('strong', { text: monatName(monat) })]),
  el('button', { class: 'fin-pfeil', text: '›', attrs: { type: 'button', 'aria-label': 'Monat vor' }, on: { click: () => wechsle(1) } }),
]);
