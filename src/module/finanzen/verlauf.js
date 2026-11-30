// Verlauf des Gesamtbestands als schlichte Linie (SVG, selbst gezeichnet). punkte = [{ datum, summe }], mind. 2.
import { el } from '../../ui/dom.js';
import { euro, datumKurz } from './data.js';

const B = 320;
const H = 90;
const RAND = 6;

export function verlauf(punkte) {
  const werte = punkte.map((p) => p.summe);
  const min = Math.min(...werte, 0);
  const max = Math.max(...werte);
  const spanne = max - min || 1;
  const x = (i) => RAND + (i * (B - 2 * RAND)) / (punkte.length - 1);
  const y = (w) => RAND + (H - 2 * RAND) * (1 - (w - min) / spanne);
  const linie = punkte.map((p, i) => `${x(i).toFixed(1)},${y(p.summe).toFixed(1)}`).join(' ');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'fin-verlauf__svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<polygon points="${RAND},${H} ${linie} ${B - RAND},${H}" style="fill:var(--akzent-leise)"/>`
    + `<polyline points="${linie}" fill="none" style="stroke:var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  return el('div', { class: 'fin-verlauf', attrs: { role: 'img', 'aria-label': `Verlauf von ${euro(werte[0])} auf ${euro(werte.at(-1))}` } }, [
    svg,
    el('div', { class: 'fin-verlauf__achse' }, [el('span', { text: datumKurz(punkte[0].datum) }), el('span', { text: datumKurz(punkte.at(-1).datum) })]),
  ]);
}
