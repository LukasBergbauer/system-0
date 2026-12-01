// Pläne in der Training-Liste: Tab „Pläne“. Aktiver Plan als Akzent-Karte (Muster 2D: Balken in Stücken je Einheit,
// „Als Nächstes“), darunter „Weitere Pläne“ + „Neuer Plan“. fortschritt/stueckBalken nutzt auch plan.js.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { list, listRow } from '../../ui/list.js';
import { satzText, datumText } from './rechnen.js';
import { tagISO } from './daten.js';
import { symbol } from '../../ui/symbol.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { plaettchen } from '../../ui/zeile.js';
import { TAGE, neuerPlan, planStatus, planTag } from './plan-daten.js';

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

// Fortschritt: datierter Plan → alle datierten Einheiten, sonst diese Woche; nach Tag sortiert, dazu „noch 11 Tage“.
export function fortschritt(pes, einheiten) {
  const datiert = pes.some((pe) => pe.datum);
  const basis = (datiert ? pes.filter((pe) => pe.datum) : [...pes])
    .sort((a, b) => planTag(a).localeCompare(planTag(b)) || a.reihenfolge - b.reihenfolge);
  const st = basis.map((pe) => planStatus(pe, einheiten));
  const letzter = datiert && planTag(basis.at(-1));
  const tage = letzter ? Math.round((new Date(`${letzter}T12:00`) - new Date(`${tagISO()}T12:00`)) / 864e5) : 0;
  return { basis, st, ja: st.filter((x) => x === 'ja').length, datiert, rest: tage > 0 ? `noch ${tage} ${tage === 1 ? 'Tag' : 'Tage'}` : '' };
}

// Balken in Stücken: je Einheit ein Stück (voll = absolviert, schraffiert = verpasst, Rahmen = heute).
export const stueckBalken = ({ basis, st }) => el('div', { class: 'tstuecke' },
  basis.map((pe, i) => el('i', { class: `tstuecke--${st[i]}${planTag(pe) === tagISO() ? ' tstuecke--heute' : ''}` })));

function aktivKarte(p, pes, { daten, oeffne }) {
  const f = fortschritt(pes, daten.einheiten);
  const naechste = f.basis.find((pe, i) => f.st[i] === 'offen');
  const wann = naechste && (planTag(naechste) === tagISO() ? 'heute' : datumText(planTag(naechste)));
  return el('button', { class: 'card tplan', attrs: { type: 'button' }, on: { click: () => oeffne('plan', p.id) } }, [
    el('span', { class: 'tcock__label', text: 'Aktiver Plan' }),
    el('h2', { class: 'tcock__titel', text: p.name || 'Plan' }),
    el('span', { class: 'tcock__sub', text: [planText(pes), f.rest].filter(Boolean).join(' · ') }),
    f.basis.length > 0 && stueckBalken(f),
    f.basis.length > 0 && el('span', { class: 'tplan__zahl',
      text: naechste ? `Als Nächstes: ${naechste.titel || 'Einheit'} · ${wann}` : `${f.ja} von ${f.basis.length} absolviert` }),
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
