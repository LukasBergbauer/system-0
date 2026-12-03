// Heute: Steinturm statt Ring – je Bereich ein Stein, jeder füllt sich einzeln (To-dos, Routinen, Gewohnheiten, Termine, Training).
// Unten der größte Stein. Zahlen aus tag-rechnen.js; leere Bereiche (n = 0) fehlen.
import { el } from '../../ui/dom.js';

const SVG = 'http://www.w3.org/2000/svg';
const STEINE = [ // unten → oben
  { k: 'todos', name: 'To-dos', farbe: '#FFD7B0', w: 132, dreh: -1.5 },
  { k: 'routinen', name: 'Routinen', farbe: '#BFE8CF', w: 112, dreh: 2 },
  { k: 'gewohnheiten', name: 'Gewohnheiten', farbe: '#C9C2F5', w: 92, dreh: -2.5 },
  { k: 'termine', name: 'Termine', farbe: '#FFB8C6', w: 72, dreh: 2 },
  { k: 'training', name: 'Training', farbe: '#FFE69A', w: 54, dreh: -1.5 },
];
const H = 34;
let nr = 0;

const s = (tag, attrs) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

export function steinturm(t) {
  const liste = STEINE.filter((x) => t[x.k]?.n > 0);
  const hoehe = Math.max(1, liste.length) * (H - 4) + 8;
  const svg = s('svg', { viewBox: `0 0 150 ${hoehe}`, class: 'turm__svg', role: 'img', 'aria-label': 'Fortschritt je Bereich' });
  liste.forEach((x, i) => {
    const y = hoehe - 4 - (i + 1) * (H - 4) + 4;
    const anteil = t[x.k].fertig / t[x.k].n;
    const id = `stein-${++nr}`;
    const g = s('g', { transform: `rotate(${x.dreh} 75 ${y + H / 2})` });
    const links = 75 - x.w / 2;
    g.append(s('title', {}), s('clipPath', { id }), s('rect', { x: links, y, width: x.w, height: H, rx: H / 2, class: 'turm__bahn' }));
    g.firstChild.textContent = `${x.name}: ${t[x.k].fertig} von ${t[x.k].n}`;
    g.querySelector('clipPath').append(s('rect', { x: links, y, width: x.w, height: H, rx: H / 2 }));
    g.append(s('rect', { x: links, y, width: x.w * anteil, height: H, fill: x.farbe, 'clip-path': `url(#${id})`, class: 'turm__fuell' }));
    svg.append(g);
  });
  return el('div', { class: 'turm' }, [svg]);
}
