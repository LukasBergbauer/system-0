// Voraussicht als Balken unter den Kreisen: Datum mit « ‹ › » (Monat / Tag) springen, alles darüber und darunter rechnet mit.
import { el } from '../../ui/dom.js';
import { euro, plusMinus, datumLang, datumKurz, heuteISO } from './data.js';

const knopf = (text, label, f) => el('button', { class: 'fin-pfeil', text, attrs: { type: 'button', 'aria-label': label }, on: { click: f } });

export function vorausBalken({ datum, s, b, aktiv, springe, heute, onTermine }) {
  const diff = s.endeNetto - b.netto;
  return el('article', { class: `fin-karte fin-balken${aktiv ? ' fin-balken--aktiv' : ''}` }, [
    el('div', { class: 'fin-monat' }, [
      knopf('«', 'Monat zurück', () => springe('monat', -1)), knopf('‹', 'Tag zurück', () => springe('tag', -1)),
      el('div', { class: 'fin-monat__titel' }, [el('span', { class: 'label', text: 'Voraussicht am' }), el('strong', { text: datumLang(datum) })]),
      knopf('›', 'Tag vor', () => springe('tag', 1)), knopf('»', 'Monat vor', () => springe('monat', 1)),
    ]),
    el('p', { class: 'fin-balken__sub', text: `Gesamt ${euro(s.endeNetto)} · verfügbar ${euro(s.ende)} · ${plusMinus(diff)} seit Stand ${b.zuletzt ? datumKurz(b.zuletzt) : 'heute'}` }),
    el('div', { class: 'fin-knoepfe' }, [
      datum !== heuteISO() && el('button', { class: 'fin-chip', text: 'Heute', attrs: { type: 'button' }, on: { click: heute } }),
      el('button', { class: `fin-chip${aktiv ? ' fin-chip--an' : ''}`, text: 'Termine & feste Posten', attrs: { type: 'button', 'aria-pressed': String(aktiv) }, on: { click: onTermine } }),
    ]),
  ]);
}
