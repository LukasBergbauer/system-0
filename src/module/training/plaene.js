// Pläne in der Training-Liste: Tab „Pläne“. Aktiver Plan als eigene Akzent-Karte (Fortschritt), darunter „Weitere Pläne“ + „Neuer Plan“.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { list, listRow } from '../../ui/list.js';
import { satzText } from './rechnen.js';
import { symbol } from '../../ui/symbol.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { plaettchen } from './start.js';
import { TAGE, neuerPlan, planStatus } from './plan-daten.js';

// „3 × 10 × 20 kg“ – Ziel einer Übung im Plan.
export const zielText = (z) => `${z.saetze || 1} × ${satzText(z)}`;
export const namenText = (pe, uebungen) => [...new Set(pe.uebungen.map((z) => uebungen.get(z.uebung_id)?.name).filter(Boolean))].join(', ');

const DM = (t) => `${t.slice(8)}.${t.slice(5, 7)}.`;
// „12 Einheiten · 29.11.–12.12.“ bzw. „3 Einheiten · Mo Mi Fr“
function planText(pes) {
  const d = pes.map((pe) => pe.datum).filter(Boolean).sort();
  const tage = d.length ? `${DM(d[0])}–${DM(d.at(-1))}` : [...new Set(pes.map((pe) => TAGE[pe.wochentag - 1].slice(0, 2)))].join(' ');
  return pes.length ? `${pes.length} ${pes.length === 1 ? 'Einheit' : 'Einheiten'} · ${tage}` : 'noch leer';
}

// Aktiver Plan: Akzent-Karte mit Name, Fortschritt (datiert: alle, sonst diese Woche) und verpassten Einheiten.
function aktivKarte(p, pes, { daten, oeffne }) {
  const datiert = pes.some((pe) => pe.datum);
  const basis = datiert ? pes.filter((pe) => pe.datum) : pes;
  const st = basis.map((pe) => planStatus(pe, daten.einheiten));
  const ja = st.filter((x) => x === 'ja').length, nein = st.filter((x) => x === 'nein').length;
  return el('button', { class: 'card tplan', attrs: { type: 'button' }, on: { click: () => oeffne('plan', p.id) } }, [
    el('span', { class: 'tcock__label', text: 'Aktiver Plan' }),
    el('h2', { class: 'tcock__titel', text: p.name || 'Plan' }),
    el('span', { class: 'tcock__sub', text: planText(pes) }),
    basis.length > 0 && el('div', { class: 'tplan__balken' }, el('i', { attrs: { style: `width:${(ja / basis.length) * 100}%` } })),
    basis.length > 0 && el('span', { class: 'tplan__zahl', text: [`${ja} von ${basis.length} absolviert${datiert ? '' : ' diese Woche'}`, nein && `${nein} verpasst`].filter(Boolean).join(' · ') }),
  ]);
}

export function plaeneListe(hilfen) {
  const { daten, oeffne } = hilfen;
  const neu = button({ text: '+ Neuer Plan', variant: 'ghost', onClick: async () => oeffne('plan', (await neuerPlan()).id) });
  const vom = (p) => daten.planEinheiten.filter((pe) => pe.plan_id === p.id);
  const aktiv = daten.plaene.find((p) => p.aktiv);
  const andere = daten.plaene.filter((p) => !p.aktiv);
  return [
    aktiv && aktivKarte(aktiv, vom(aktiv), hilfen),
    aktiv && andere.length > 0 && abschnitt({ titel: 'Weitere Pläne', tag: 'h3' }),
    el('div', { class: 'card training__liste' }, [
      !daten.plaene.length && el('p', { class: 'app__note', text: 'Noch kein Plan.' }),
      andere.length > 0 && list(andere.map((p) => listRow({
        title: p.name || 'Plan',
        sub: planText(vom(p)),
        start: plaettchen(symbol('kalender')),
        onClick: () => oeffne('plan', p.id),
      }))),
      neu,
    ]),
  ];
}
