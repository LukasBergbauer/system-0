// Ring (Variante B, 30.11.2026): 100 % = Einnahmen (bei Minus: alles, was rausgeht).
// Ausgaben in Akzent-Abstufungen, Kredite dunkler, „Übrig“ als leise Spur. Mitte: Rest groß.
import { el } from '../../ui/dom.js';
import { euro, prozent } from './data.js';

const SVG = 'http://www.w3.org/2000/svg';
const R_AUSSEN = 92;
const R_INNEN = 66;
const LUECKE = 0.014; // Winkel zwischen zwei Stücken

// Farbe je Posten: Ausgaben hell abgestuft, Kredite zum Dunklen hin.
// r = rechneMonat(…): feste Posten mit Monatsbetrag, Einzel-Ausgaben als ein Stück.
export function segmente(r) {
  const stufe = (i, n, von, bis) => (n < 2 ? von : von - ((von - bis) * i) / (n - 1));
  const alsStueck = (p) => ({ ...p, betrag: p.monatlich });
  const ausgaben = r.feste.filter((p) => p.art === 'ausgabe' && p.monatlich > 0).map(alsStueck);
  if (r.ausgabenEinzeln > 0) {
    ausgaben.push({ titel: 'Einzelne Ausgaben', betrag: r.ausgabenEinzeln, einzeln: true, anzahl: r.gebucht.filter((b) => b.art === 'ausgabe').length });
    ausgaben.sort((a, b) => b.betrag - a.betrag);
  }
  const kredite = r.feste.filter((p) => p.art === 'kredit' && p.monatlich > 0).map(alsStueck);
  const teile = [
    ...ausgaben.map((p, i) => ({ p, farbe: `color-mix(in oklch, var(--accent) ${stufe(i, ausgaben.length, 100, 38)}%, white)` })),
    ...kredite.map((p, i) => ({ p, farbe: `color-mix(in oklch, var(--accent) ${stufe(i, kredite.length, 72, 50)}%, var(--dunkel))` })),
  ];
  if (r.uebrig > 0) teile.push({ p: { titel: 'Übrig', betrag: r.uebrig, uebrig: true }, farbe: 'color-mix(in oklch, var(--accent) 24%, white)' });
  return teile;
}

const punkt = (r, a) => `${(100 + r * Math.sin(a)).toFixed(2)},${(100 - r * Math.cos(a)).toFixed(2)}`;

function stueck(a0, a1) {
  const gross = a1 - a0 > Math.PI ? 1 : 0;
  return `M${punkt(R_AUSSEN, a0)}A${R_AUSSEN},${R_AUSSEN} 0 ${gross} 1 ${punkt(R_AUSSEN, a1)}`
    + `L${punkt(R_INNEN, a1)}A${R_INNEN},${R_INNEN} 0 ${gross} 0 ${punkt(R_INNEN, a0)}Z`;
}

export function ring(teile, r) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('class', 'fin-ring__svg');
  svg.setAttribute('aria-hidden', 'true');
  const gesamt = teile.reduce((s, t) => s + t.p.betrag, 0);
  const luecke = teile.length > 1 ? LUECKE : 0;
  let a = 0;
  let pfade = '';
  if (!gesamt) pfade = `<circle cx="100" cy="100" r="${(R_AUSSEN + R_INNEN) / 2}" fill="none" stroke="var(--akzent-leise)" stroke-width="${R_AUSSEN - R_INNEN}"/>`;
  else if (teile.length === 1) pfade = `<circle cx="100" cy="100" r="${(R_AUSSEN + R_INNEN) / 2}" fill="none" style="stroke:${teile[0].farbe}" stroke-width="${R_AUSSEN - R_INNEN}"/>`;
  else for (const t of teile) {
    const w = (t.p.betrag / gesamt) * Math.PI * 2;
    if (w > luecke * 2) pfade += `<path d="${stueck(a + luecke / 2, a + w - luecke / 2)}" style="fill:${t.farbe}"/>`;
    a += w;
  }
  svg.innerHTML = pfade;

  const minus = r.uebrig < 0;
  const mitte = !r.einnahmen && !r.raus
    ? [el('span', { class: 'fin-ring__label', text: 'Noch leer' })]
    : [
      el('span', { class: 'fin-ring__label', text: minus ? 'Fehlt' : 'Übrig' }),
      el('strong', { class: `fin-ring__zahl${minus ? ' fin-ring__zahl--minus' : ''}`, text: euro(minus ? -r.uebrig : r.uebrig) }),
      r.einnahmen > 0 && el('span', { class: 'fin-ring__sub', text: `${prozent(r.anteil(Math.abs(r.uebrig)))} von ${euro(r.einnahmen)}` }),
    ];
  return el('div', { class: 'fin-ring', attrs: { role: 'img', 'aria-label': `${minus ? 'Fehlt' : 'Übrig'}: ${euro(Math.abs(r.uebrig))}` } }, [
    svg, el('div', { class: 'fin-ring__mitte' }, mitte),
  ]);
}
