// Pläne in der Training-Liste: Tab „Pläne“ (Zeilen mit Plättchen, „aktiv“ als Pille).
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { list, listRow } from '../../ui/list.js';
import { satzText } from './rechnen.js';
import { symbol } from '../../ui/symbol.js';
import { plaettchen, pille } from './start.js';
import { TAGE, neuerPlan } from './plan-daten.js';

// „3 × 10 × 20 kg“ – Ziel einer Übung im Plan.
export const zielText = (z) => `${z.saetze || 1} × ${satzText(z)}`;
export const namenText = (pe, uebungen) => [...new Set(pe.uebungen.map((z) => uebungen.get(z.uebung_id)?.name).filter(Boolean))].join(', ');

export function plaeneListe({ daten, oeffne }) {
  const neu = button({ text: '+ Plan', variant: 'ghost', onClick: async () => oeffne('plan', (await neuerPlan()).id) });
  if (!daten.plaene.length) return [el('p', { class: 'app__note', text: 'Noch kein Wochenplan.' }), neu];
  return [list(daten.plaene.map((p) => {
    const pes = daten.planEinheiten.filter((pe) => pe.plan_id === p.id);
    const d = pes.map((pe) => pe.datum).filter(Boolean).sort().map((t) => `${t.slice(8)}.${t.slice(5, 7)}.`);
    const tage = d.length ? `${d[0]}–${d.at(-1)}` : [...new Set(pes.map((pe) => TAGE[pe.wochentag - 1].slice(0, 2)))].join(' ');
    return listRow({
      title: p.name || 'Plan',
      sub: pes.length ? `${pes.length} ${pes.length === 1 ? 'Einheit' : 'Einheiten'} · ${tage}` : 'noch leer',
      start: plaettchen(symbol('kalender')),
      end: p.aktiv && pille('aktiv'),
      onClick: () => oeffne('plan', p.id),
    });
  })), neu];
}
