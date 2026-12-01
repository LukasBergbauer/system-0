// Tab „Einheiten“ als Zeitstrahl (Muster A, 01.12.2026): nach Wochen gruppiert („Diese Woche · 2 von 4“), je Eintrag
// Status-Kreis an einer senkrechten Linie (antippen schaltet um). Plan-Einheiten des aktiven Plans bis heute ohne Einheit
// stehen mit drin (verpasst blass + durchgestrichen, heute „offen“).
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { ARTEN, EINHEITEN, tagISO, gruppen, aendere } from './daten.js';
import { absolviert, montag, datumText } from './rechnen.js';
import { planTag, planStatus, umschalten } from './plan-daten.js';
import { namenText } from './plaene.js';
import { statusKnopf, pille } from './start.js';

const artLabel = (id) => ARTEN.find((a) => a.id === id)?.label ?? 'Training';
const DM = (t) => `${+t.slice(8)}.${+t.slice(5, 7)}.`;

// Einheiten + fehlende Plan-Einheiten, neueste zuerst: [{ tag, e } | { tag, pe }]
function eintraege({ einheiten, plaene, planEinheiten }) {
  const heute = tagISO(), aktiv = plaene.find((p) => p.aktiv);
  const fehlt = aktiv ? planEinheiten.filter((pe) => pe.plan_id === aktiv.id && planTag(pe) <= heute
    && !einheiten.some((e) => e.plan_einheit_id === pe.id && e.datum === planTag(pe))) : [];
  return [...einheiten.map((e) => ({ tag: e.datum, e })), ...fehlt.map((pe) => ({ tag: planTag(pe), pe }))]
    .sort((a, b) => b.tag.localeCompare(a.tag));
}

const statusVon = (x, einheiten) => (x.pe ? planStatus(x.pe, einheiten)
  : absolviert(x.e) ? 'ja' : x.e.absolviert === false || x.e.datum < tagISO() ? 'nein' : 'offen');

function wocheText(mo) {
  const diese = montag(tagISO()), d = new Date(`${diese}T12:00`);
  d.setDate(d.getDate() - 7);
  if (mo === diese) return 'Diese Woche';
  if (mo === tagISO(d)) return 'Letzte Woche';
  const so = new Date(`${mo}T12:00`);
  so.setDate(so.getDate() + 6);
  return `${DM(mo)}–${DM(tagISO(so))}`;
}

function punkt(x, { daten, oeffne }) {
  const st = statusVon(x, daten.einheiten);
  const { e } = x;
  const pe = x.pe || (e.plan_einheit_id && daten.planEinheiten.find((p) => p.id === e.plan_einheit_id));
  const namen = (e && gruppen(e).map((g) => daten.uebungen.get(g.uebung_id)?.name).filter(Boolean).join(', ')) || (pe ? namenText(pe, daten.uebungen) : '');
  const sub = st === 'nein' ? 'nicht absolviert' : [namen, e?.dauer && `${e.dauer} min`].filter(Boolean).join(' · ') || 'keine Übungen';
  return el('li', { class: `tzs__punkt tzs--${st}` }, [
    statusKnopf(st, () => (e ? aendere(EINHEITEN, { id: e.id, absolviert: !absolviert(e) }) : umschalten(pe, daten.einheiten))),
    el('button', { class: 'tzs__text', attrs: { type: 'button' }, on: { click: () => (e ? oeffne('einheit', e.id) : oeffne('plan-einheit', pe.id)) } }, [
      el('span', { class: 'tzs__datum', text: `${datumText(x.tag)}${x.tag === tagISO() ? ' · heute' : ''}` }),
      el('span', { class: 'list__title', text: (e ? e.titel || artLabel(e.art) : pe.titel) || 'Einheit' }),
      el('span', { class: 'list__sub', text: sub }),
    ]),
    st === 'offen' ? pille('offen') : e?.gefuehl && st === 'ja' && pille(`${e.gefuehl}/5`),
  ]);
}

export function einheitenListe(hilfen) {
  const { daten, neu } = hilfen;
  const frei = button({ text: '+ Freies Training', variant: 'ghost', onClick: neu });
  const alle = eintraege(daten);
  if (!alle.length) return [el('div', { class: 'card training__liste' }, [el('p', { class: 'app__note', text: 'Noch keine Einheit eingetragen.' }), frei])];
  const wochen = new Map();
  for (const x of alle) (wochen.get(montag(x.tag)) || wochen.set(montag(x.tag), []).get(montag(x.tag))).push(x);
  return [frei, ...[...wochen].flatMap(([mo, xs]) => [
    abschnitt({ titel: wocheText(mo), zahl: `${xs.filter((x) => statusVon(x, daten.einheiten) === 'ja').length} von ${xs.length}`, tag: 'h3' }),
    el('section', { class: 'card' }, el('ul', { class: 'tzs' }, xs.map((x) => punkt(x, hilfen)))),
  ])];
}
