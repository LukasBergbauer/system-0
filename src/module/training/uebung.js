// Seite „Übung“ (Cockpit): Akzent-Feld mit Bestwert und Verlauf-Linie, Kacheln (Einheiten, Volumen, letzte 30 Tage),
// Verlauf-Liste (Bestwert markiert), darunter Einstellungen: Name bzw. Verweis nach Physio, Messung, eigene Notiz.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { input } from '../../ui/input.js';
import { list, listRow } from '../../ui/list.js';
import { UEBUNGEN, MESSUNG, aendere, loescheUebung } from './daten.js';
import { verlauf, bestwert, saetzeText, datumText, volumen, volumenText } from './rechnen.js';
import { pille } from '../../ui/zeile.js';
import { tagISO } from './daten.js';

const SVG = 'http://www.w3.org/2000/svg';
const zahlFeld = (zahl, text) => el('div', { class: 'card tzahlen__feld' }, [el('b', { text: zahl }), el('span', { text })]);

// Linie der Bestwerte je Einheit (älteste links), ab 2 Punkten.
export function linie(punkte) {
  if (punkte.length < 2) return null;
  const werte = punkte.map((p) => p.wert);
  const min = Math.min(...werte), max = Math.max(...werte), spanne = max - min || 1;
  const xy = punkte.map((p, i) => `${(i / (punkte.length - 1)) * 300},${76 - ((p.wert - min) / spanne) * 68}`);
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'training__linie');
  svg.setAttribute('viewBox', '-4 0 308 84');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<polyline points="${xy.join(' ')}"/>${xy.map((p) => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3"/>`).join('')}`;
  return svg;
}

function messungWahl(u) {
  const an = new Set(u.messung || []);
  return el('div', { class: 'chips' }, MESSUNG.map((m) => el('button', {
    class: 'chip', text: m.label,
    attrs: { type: 'button', 'aria-pressed': String(an.has(m.id)) },
    on: { click: () => {
      an.has(m.id) ? an.delete(m.id) : an.add(m.id);
      if (!an.size) an.add('wdh');
      aendere(UEBUNGEN, { id: u.id, messung: MESSUNG.map((x) => x.id).filter((k) => an.has(k)) });
    } },
  })));
}

export function uebungSeite(id, { daten, zurueck, oeffne }) {
  const u = daten.uebungen.get(id);
  if (!u) return el('div', { class: 'training__seite' }, [
    button({ text: '‹ Training', variant: 'ghost', onClick: zurueck }),
    el('p', { class: 'app__note', text: 'Diese Übung gibt es nicht mehr.' }),
  ]);
  const v = verlauf(u, daten.einheiten);
  const best = bestwert(v.flatMap((x) => x.saetze), u.messung);
  const punkte = v.map((x) => x.best).filter(Boolean).slice(0, 20).reverse();

  const notiz = el('textarea', { class: 'field__input training__notiz', attrs: { rows: 3, placeholder: 'Eigene Hinweise, z. B. Sitzhöhe 4' } });
  notiz.value = u.notiz || '';
  notiz.addEventListener('change', () => aendere(UEBUNGEN, { id, notiz: notiz.value.trim() }));

  let kopf;
  if (u.physio) {
    kopf = [
      el('h2', { class: 'training__titel', text: u.name }),
      u.physio.kurz && el('p', { class: 'training__zuletzt', text: u.physio.kurz }),
      button({ text: 'In Physio öffnen', onClick: () => { location.hash = `#/physio/${encodeURIComponent(u.physio_id)}`; } }),
    ];
  } else {
    const f = input({ label: 'Name', value: u.name });
    f.querySelector('input').addEventListener('change', (ev) => ev.target.value.trim() && aendere(UEBUNGEN, { id, name: ev.target.value.trim() }));
    kopf = [f, u.physio_id && el('p', { class: 'app__note', text: 'Der Eintrag in Physio wurde gelöscht.' })];
  }

  async function loeschen() {
    if (!confirm(`„${u.name}“ und alle ihre Sätze löschen?`)) return;
    await loescheUebung(u, daten.einheiten);
    zurueck();
  }

  const bestDa = best && v.slice().reverse().find((x) => x.best?.wert === best.wert); // erstes Mal erreicht
  const kg = volumen(v.flatMap((x) => x.saetze));
  const d30 = new Date(); d30.setDate(d30.getDate() - 30);
  const zuletzt30 = v.filter((x) => x.einheit.datum >= tagISO(d30)).length;

  return el('div', { class: 'training__seite' }, [
    button({ text: '‹ Training', variant: 'ghost', onClick: zurueck }),
    el('section', { class: 'card tcock tuebung' }, [
      el('span', { class: 'tcock__label', text: `${u.name} · Bestwert` }),
      el('p', { class: 'tuebung__best', text: best?.text ?? '–' }),
      el('p', { class: 'tcock__sub', text: bestDa ? `am ${datumText(bestDa.einheit.datum)} · ${v.length}× gemacht` : 'Noch nichts eingetragen.' }),
      punkte.length > 1 && linie(punkte),
    ]),
    el('div', { class: 'tzahlen' }, [
      zahlFeld(String(v.length), 'Einheiten'),
      zahlFeld(`${zuletzt30}×`, 'letzte 30 Tage'),
      kg > 0 && zahlFeld(volumenText(kg), 'Volumen'),
    ]),
    v.length > 0 && el('section', { class: 'card' }, [el('h2', { class: 'card__title', text: 'Verlauf' }), list(v.map((x) => listRow({
      title: datumText(x.einheit.datum), sub: saetzeText(x.saetze),
      end: x === bestDa ? pille('Bestwert') : x.best?.text ?? '',
      onClick: () => oeffne('einheit', x.einheit.id),
    })))]),
    el('section', { class: 'card training__kopf' }, [
      el('h2', { class: 'card__title', text: 'Einstellungen' }),
      ...kopf,
      el('div', { class: 'field' }, [el('span', { class: 'field__label', text: 'Gemessen wird' }), messungWahl(u)]),
      el('div', { class: 'field' }, [el('span', { class: 'field__label', text: 'Notiz' }), notiz]),
    ]),
    button({ text: 'Übung löschen', variant: 'ghost', onClick: loeschen }),
  ]);
}
