// Ring (Variante B): alles, was Lukas hat. 100 % = Guthaben + Schulden aller Konten.
// Guthaben-Konten in Akzent-Abstufungen, Kredit-Konten dunkel. Mitte: Guthaben groß, darunter Schulden.
import { el } from '../../ui/dom.js';
import { euro } from './data.js';

const SVG = 'http://www.w3.org/2000/svg';
const R_AUSSEN = 92;
const R_INNEN = 66;
const LUECKE = 0.014; // Winkel zwischen zwei Stücken

// b = bestand(…): je Konto ein Stück (Betrag = Stand ohne Vorzeichen), größte zuerst.
export function segmente(b) {
  const stufe = (i, n, von, bis) => (n < 2 ? von : von - ((von - bis) * i) / (n - 1));
  const gross = (liste) => liste.filter((x) => Math.abs(x.wert) > 0).sort((a, c) => Math.abs(c.wert) - Math.abs(a.wert));
  const haben = gross(b.proKonto.filter((x) => x.k.art !== 'kredit'));
  const schuld = gross(b.proKonto.filter((x) => x.k.art === 'kredit'));
  return [
    ...haben.map((x, i) => ({ ...x, betrag: Math.abs(x.wert), farbe: `color-mix(in oklch, var(--accent) ${stufe(i, haben.length, 100, 34)}%, white)` })),
    ...schuld.map((x, i) => ({ ...x, betrag: Math.abs(x.wert), farbe: `color-mix(in oklch, var(--accent) ${stufe(i, schuld.length, 70, 40)}%, var(--dunkel))` })),
  ];
}

const punkt = (r, a) => `${(100 + r * Math.sin(a)).toFixed(2)},${(100 - r * Math.cos(a)).toFixed(2)}`;

function stueck(a0, a1) {
  const gross = a1 - a0 > Math.PI ? 1 : 0;
  return `M${punkt(R_AUSSEN, a0)}A${R_AUSSEN},${R_AUSSEN} 0 ${gross} 1 ${punkt(R_AUSSEN, a1)}`
    + `L${punkt(R_INNEN, a1)}A${R_INNEN},${R_INNEN} 0 ${gross} 0 ${punkt(R_INNEN, a0)}Z`;
}

export function ring(teile, b) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('class', 'fin-ring__svg');
  svg.setAttribute('aria-hidden', 'true');
  const gesamt = teile.reduce((s, t) => s + t.betrag, 0);
  const mitteR = (R_AUSSEN + R_INNEN) / 2;
  const kreis = (farbe) => `<circle cx="100" cy="100" r="${mitteR}" fill="none" style="stroke:${farbe}" stroke-width="${R_AUSSEN - R_INNEN}"/>`;
  let pfade = '';
  if (!gesamt) pfade = kreis('var(--akzent-leise)');
  else if (teile.length === 1) pfade = kreis(teile[0].farbe);
  else {
    let a = 0;
    for (const t of teile) {
      const w = (t.betrag / gesamt) * Math.PI * 2;
      if (w > LUECKE * 2) pfade += `<path d="${stueck(a + LUECKE / 2, a + w - LUECKE / 2)}" style="fill:${t.farbe}"/>`;
      a += w;
    }
  }
  svg.innerHTML = pfade;

  const minus = b.guthaben < 0;
  const mitte = !gesamt
    ? [el('span', { class: 'fin-ring__label', text: 'Noch leer' })]
    : [
      el('span', { class: 'fin-ring__label', text: 'Guthaben' }),
      el('strong', { class: `fin-ring__zahl${minus ? ' fin-ring__zahl--minus' : ''}`, text: euro(b.guthaben) }),
      b.schulden > 0 && el('span', { class: 'fin-ring__sub', text: `Schulden ${euro(b.schulden)}` }),
    ];
  return el('div', { class: 'fin-ring', attrs: { role: 'img', 'aria-label': `Guthaben ${euro(b.guthaben)}, Schulden ${euro(b.schulden)}` } }, [
    svg, el('div', { class: 'fin-ring__mitte' }, mitte),
  ]);
}
