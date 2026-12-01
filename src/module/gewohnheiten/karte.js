// Karte je Gewohnheit (Listen-Kriterien, Muster C 01.12.2026): Kopf als Standard-Zeile (ui/zeile.js) – Plättchen in der Farbe
// der Gewohnheit, Name fett, Serie · Summe; rechts Wert heute und Status-Kreis (Abbauen: Knopf „Rückfall“); darunter das Jahres-Raster.
// Name antippen = bearbeiten. Kreis: Abhaken = an/aus, Anzahl/Zeit = +1 Schritt; Rechtsklick bzw. lang drücken = einen Schritt zurück.
import { el } from '../../ui/dom.js';
import { symbol } from '../../ui/symbol.js';
import { zeile } from '../../ui/zeile.js';
import { SCHRITT, wertAm, setzeWert, serie, summe, stufeAuf, stufeAb, tageOhne, ausloeserZaehlen } from './data.js';
import { oeffneRueckfall } from './rueckfall.js';
import { raster } from './raster.js';

// Lang drücken (iPhone, Safari kennt kein contextmenu) bzw. Rechtsklick = onZurueck; danach kein Klick.
function langDruecken(knopf, onZurueck) {
  let uhr; let lang = false;
  const halt = () => clearTimeout(uhr);
  const an = { pointerdown: () => { lang = false; uhr = setTimeout(() => { lang = true; onZurueck(); }, 550); },
    pointerup: halt, pointerleave: halt, pointercancel: halt,
    contextmenu: (e) => { e.preventDefault(); if (!lang) { halt(); onZurueck(); } },
    click: (e) => { if (lang) { lang = false; e.stopImmediatePropagation(); } } };
  for (const [name, f] of Object.entries(an)) knopf.addEventListener(name, f, name === 'click');
}

function kopfAuf(g, onEdit) {
  const w = wertAm(g);
  const plus = SCHRITT[g.messart];
  const s = serie(g);
  const z = zeile({
    ico: symbol('gewohnheiten'),
    titel: g.name,
    sub: s > 1 ? `${s} Tage in Folge · ${summe(g)}` : summe(g),
    wert: g.messart === 'haken' ? null : `${w}/${g.ziel}${g.messart === 'zeit' ? ' min' : ''}`,
    status: w >= g.ziel ? 'ja' : 'offen',
    onStatus: () => setzeWert(g, g.messart === 'haken' ? (w ? 0 : 1) : w + plus),
    onOpen: () => onEdit(g),
  });
  const kreis = z.querySelector('.tstatus');
  kreis.setAttribute('aria-label', g.messart === 'haken' ? (w ? 'Heute zurücknehmen' : 'Heute abhaken') : `Heute +${plus}`);
  if (w && g.messart !== 'haken') langDruecken(kreis, () => setzeWert(g, w - plus));
  return z;
}

const kopfAb = (g, onEdit) => {
  const s = tageOhne(g);
  return zeile({
    ico: symbol('gewohnheiten'), titel: g.name, sub: `${s} ${s === 1 ? 'Tag' : 'Tage'} ohne`, onOpen: () => onEdit(g),
    start: el('button', { class: 'gew-rueckfall', text: 'Rückfall', attrs: { type: 'button', 'aria-label': 'Rückfall eintragen' }, on: { click: () => oeffneRueckfall(g) } }),
  });
};

export function karte(g, nr, { onEdit }) {
  const auf = g.art === 'auf';
  const ausloeser = auf ? [] : ausloeserZaehlen(g);
  return el('article', { class: 'gew', attrs: { style: `--g: var(--gew-${(nr % 6) + 1})` } }, [
    auf ? kopfAuf(g, onEdit) : kopfAb(g, onEdit),
    raster((tag) => (auf ? stufeAuf(g, tag) : stufeAb(g, tag))),
    ausloeser.length > 0 && el('details', { class: 'gewohnheit__ausloeser' }, [
      el('summary', { text: 'Auslöser' }),
      el('ul', {}, ausloeser.map(([name, z]) => el('li', {}, [el('span', { text: name }), el('b', { text: `${z}×` })]))),
    ]),
  ]);
}
