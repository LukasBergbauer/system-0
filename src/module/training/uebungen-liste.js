// Tab „Übungen“ (Muster A, 01.12.2026): nach Art gruppiert (Kraft, HYROX-Stationen, Laufen & Ausdauer, Körpergewicht,
// Halten & Mobilität, Physio), Abschnitt mit Anzahl. Zeile bzw. Pfeil klappt auf: Bestwert, Einheiten, letzte 30 Tage,
// Verlauf-Linie und „Öffnen ›“ (ganze Übung). Aufgeklappte merkt sich merk.uebungAuf.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { symbol } from '../../ui/symbol.js';
import { HYROX, tagISO } from './daten.js';
import { verlauf, bestwert, zuletztText } from './rechnen.js';
import { waehleUebung } from './wahl.js';
import { plaettchen, pille } from '../../ui/zeile.js';
import { linie } from './uebung.js';

const STATIONEN = HYROX.map((h) => h.name.toLowerCase()).filter((n) => n !== 'laufen');
const GRUPPEN = [
  ['kraft', 'Kraft', () => 'kg'],
  ['hyrox', 'HYROX-Stationen', () => 'H'],
  ['ausdauer', 'Laufen & Ausdauer', () => '↗'],
  ['wdh', 'Körpergewicht', () => 'Wdh'],
  ['halten', 'Halten & Mobilität', () => '◌'],
  ['physio', 'Physio', () => symbol('physio')],
];

function gruppeVon(u) {
  const m = u.messung || [];
  if (u.physio_id) return 'physio';
  if (STATIONEN.some((n) => u.name.toLowerCase().startsWith(n))) return 'hyrox';
  if (m.includes('gewicht')) return 'kraft';
  if (m.includes('distanz') || /lauf|cardio|zone|rudern|ski|rad/i.test(u.name)) return 'ausdauer';
  if (m.includes('wdh')) return 'wdh';
  return 'halten';
}

function zeile(u, ico, { daten, oeffne, merk, neuZeichnen }) {
  const v = verlauf(u, daten.einheiten);
  const best = bestwert(v.flatMap((x) => x.saetze), u.messung);
  const auf = merk.uebungAuf?.has(u.id);
  const klappe = () => {
    merk.uebungAuf ??= new Set();
    merk.uebungAuf[auf ? 'delete' : 'add'](u.id);
    neuZeichnen();
  };
  const d30 = new Date();
  d30.setDate(d30.getDate() - 30);
  const zahl = (b, t) => el('span', { class: 'tue__zahl' }, [el('b', { text: b }), t]);
  return el('div', { class: `tue${auf ? ' tue--auf' : ''}` }, [
    el('button', { class: 'tue__kopf', attrs: { type: 'button', 'aria-expanded': String(!!auf) }, on: { click: klappe } }, [
      plaettchen(ico()),
      el('span', { class: 'list__text' }, [
        el('span', { class: 'list__title', text: u.name }),
        el('span', { class: 'list__sub', text: zuletztText(u.id, daten.einheiten) || 'noch nie gemacht' }),
      ]),
      pille(best?.text),
      el('span', { class: 'tue__pfeil', text: '›', attrs: { 'aria-hidden': 'true' } }),
    ]),
    auf && el('div', { class: 'tue__detail' }, [
      el('div', { class: 'tue__zahlen' }, [
        zahl(best?.text ?? '–', 'Bestwert'), zahl(String(v.length), 'Einheiten'),
        zahl(String(v.filter((x) => x.einheit.datum >= tagISO(d30)).length), 'letzte 30 T.'),
      ]),
      linie(v.map((x) => x.best).filter(Boolean).slice(0, 20).reverse()),
      el('button', { class: 'tue__oeffnen', text: 'Öffnen ›', attrs: { type: 'button' }, on: { click: () => oeffne('uebung', u.id) } }),
    ]),
  ]);
}

export function uebungenListe(hilfen) {
  const { daten, oeffne } = hilfen;
  const neu = button({ text: '+ Übung', variant: 'ghost', onClick: async () => {
    const u = await waehleUebung(daten);
    if (u) oeffne('uebung', u.id);
  } });
  const alle = [...daten.uebungen.values()].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  if (!alle.length) return [el('div', { class: 'card training__liste' }, [el('p', { class: 'app__note', text: 'Noch keine Übungen.' }), neu])];
  return [...GRUPPEN.flatMap(([id, titel, ico]) => {
    const us = alle.filter((u) => gruppeVon(u) === id);
    return us.length ? [abschnitt({ titel, zahl: us.length, tag: 'h3' }),
      el('section', { class: 'card training__liste' }, us.map((u) => zeile(u, ico, hilfen)))] : [];
  }), neu];
}
