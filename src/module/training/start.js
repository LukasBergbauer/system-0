// Cockpit oben auf der Training-Startseite: Akzent-Feld mit „Heute“ (laut aktivem Plan, großer Start),
// Wochenring (Einheiten / geplant), Wochen in Folge und Countdown bis zum letzten Datum eines datierten Plans.
import { el } from '../../ui/dom.js';
import { symbol } from '../../ui/symbol.js';
import { tagISO } from './daten.js';
import { dieseWoche, wochenSerie, montag, datumText } from './rechnen.js';
import { planFuerTag } from './plan-daten.js';
import { namenText } from './plaene.js';

const SVG = 'http://www.w3.org/2000/svg';
const TAG = 86400000;

// Ring: n von ziel, Zahl in der Mitte.
function ring(n, ziel) {
  const u = 2 * Math.PI * 38, anteil = Math.min(1, n / Math.max(ziel, 1));
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'tcock__ring');
  svg.setAttribute('viewBox', '0 0 92 92');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${n} von ${ziel} Einheiten diese Woche`);
  svg.innerHTML = `<circle class="tcock__spur" cx="46" cy="46" r="38"/>
    ${anteil ? `<circle class="tcock__bogen" cx="46" cy="46" r="38" stroke-dasharray="${anteil * u} ${u}" transform="rotate(-90 46 46)"/>` : ''}
    <text x="46" y="47" class="tcock__zahl">${n}/${ziel}</text><text x="46" y="63" class="tcock__klein">Woche</text>`;
  return svg;
}

// Geplante Einheiten dieser Woche (Mo–So) im aktiven Plan.
function geplantWoche(daten) {
  const mo = new Date(`${montag(tagISO())}T12:00`);
  let n = 0;
  for (let i = 0; i < 7; i++) n += planFuerTag(daten, new Date(mo.getTime() + i * TAG)).length;
  return n;
}

// „HYROX Frankfurt in 10 Tagen“ – nur bei aktivem Plan mit Datum in der Zukunft.
function countdown({ plaene, planEinheiten }) {
  const p = plaene.find((x) => x.aktiv);
  const letzter = p && planEinheiten.filter((pe) => pe.plan_id === p.id && pe.datum).map((pe) => pe.datum).sort().at(-1);
  if (!letzter || letzter < tagISO()) return '';
  const tage = Math.round((new Date(`${letzter}T12:00`) - new Date(`${tagISO()}T12:00`)) / TAG);
  return `${p.name || 'Plan'} ${tage ? `in ${tage} ${tage === 1 ? 'Tag' : 'Tagen'}` : 'heute'}`;
}

export function cockpit({ daten, starte, neu }) {
  const { einheiten } = daten;
  const heute = planFuerTag(daten);
  const aktiv = daten.plaene.some((p) => p.aktiv);
  const n = dieseWoche(einheiten);
  const ziel = geplantWoche(daten) || Math.max(n, 3);
  const serie = wochenSerie(einheiten);
  const knopf = (text, onClick) => el('button', { class: 'btn tcock__start', text, attrs: { type: 'button' }, on: { click: onClick } });

  const mehrere = heute.length > 1;
  const titel = heute.length
    ? heute.map((pe) => el('div', { class: 'tcock__einheit' }, [
      el('h2', { class: 'tcock__titel', text: pe.titel || 'Einheit' }),
      el('p', { class: 'tcock__sub', text: `${pe.uebungen.length} ${pe.uebungen.length === 1 ? 'Übung' : 'Übungen'} · ${namenText(pe, daten.uebungen) || 'noch leer'}` }),
    ]))
    : [el('div', { class: 'tcock__einheit' }, [
      el('h2', { class: 'tcock__titel', text: aktiv ? 'Ruhetag' : 'Training' }),
      el('p', { class: 'tcock__sub', text: aktiv ? 'Heute steht nichts im Plan.' : 'Kein Plan aktiv.' }),
    ])];
  const knoepfe = heute.length
    ? heute.map((pe) => knopf(mehrere ? `▶ ${pe.titel || 'Einheit'}` : '▶ Start', () => starte(pe)))
    : [knopf('+ Freies Training', neu)];

  const bis = countdown(daten);
  return el('section', { class: 'card tcock' }, [
    el('div', { class: 'tcock__oben' }, [
      el('div', { class: 'tcock__links' }, [el('span', { class: 'tcock__label', text: `Heute · ${datumText(tagISO())}` }), ...titel]),
      ring(n, ziel),
    ]),
    ...knoepfe,
    (serie > 0 || bis) && el('div', { class: 'tcock__fuss' }, [
      serie > 0 && el('span', { class: 'tcock__serie' }, [symbol('flamme'), `${serie} ${serie === 1 ? 'Woche' : 'Wochen'} in Folge`]),
      bis && el('span', { text: bis }),
    ]),
  ]);
}

// Kleines Plättchen links in Listenzeilen (Wochentag, Symbol).
export const plaettchen = (inhalt) => el('span', { class: 'tcock__ico' }, inhalt);
export const pille = (text) => text && el('span', { class: 'tpille', text });
