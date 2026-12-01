// Routinen nach den Listen-Kriterien (Muster B, 01.12.2026):
// naechsteKarte = die nächste offene Routine als dunkles Band (Name, Start/Weiter, Schritte als Stücke, Woche Mo–So, Serie);
// routineZeile = übrige als Zeile (Symbol, Name fett, Stand · Serie, ▶ und Status-Kreis). Name/Zeile antippen = bearbeiten.
import { el } from '../../ui/dom.js';
import { symbol } from '../../ui/symbol.js';
import { zeile } from '../../ui/zeile.js';
import { logAm, wocheTage, serie } from './data.js';

const TAG = new Intl.DateTimeFormat('de-DE', { weekday: 'narrow' });
const ART = { morgen: 'Morgen', abend: 'Abend' };

export function stand(r) {
  const n = r.schritte.length;
  const log = logAm(r);
  const fertig = !!log?.fertig_am;
  return { n, fertig, geschafft: fertig ? n : Math.min(log?.geschafft || 0, n), serie: serie(r) };
}

const startKnopf = (text, onClick) => el('button', { class: 'tband__start', text, attrs: { type: 'button' },
  on: { click: (ev) => { ev.stopPropagation(); onClick(); } } });
const knopfText = (s) => (!s.n ? 'Schritte eintragen' : s.geschafft ? '▶ Weiter' : '▶ Start');
const folge = (s) => (s.serie > 1 ? `${s.serie} Tage in Folge` : '');

export function naechsteKarte(r, { onStart, onEdit }) {
  const s = stand(r);
  return el('section', { class: 'card tband routine-band' }, [
    el('div', { class: 'tband__zeile' }, [
      el('button', { class: 'tband__text routine-band__name', attrs: { type: 'button', 'aria-label': `${r.name} bearbeiten` }, on: { click: () => onEdit(r) } }, [
        el('span', { class: 'tband__label', text: ART[r.art] ? `Als Nächstes · ${ART[r.art]}` : 'Als Nächstes' }), el('b', { text: r.name })]),
      startKnopf(knopfText(s), () => (s.n ? onStart(r) : onEdit(r))),
    ]),
    s.n > 0 && el('div', { class: 'tstuecke', attrs: { 'aria-hidden': 'true' } }, r.schritte.map((_, i) => el('i', { class: i < s.geschafft ? 'tstuecke--ja' : '' }))),
    el('div', { class: 'tband__fuss' }, [
      el('div', { class: 'routine__tage', attrs: { 'aria-label': 'Diese Woche' } }, wocheTage(r).map((t) =>
        el('span', { class: t.fertig ? 'an' : t.zukunft ? 'zukunft' : '', attrs: { title: t.tag } }, [TAG.format(new Date(`${t.tag}T12:00`))]))),
      el('small', { text: [s.n ? `${s.geschafft} von ${s.n} Schritten` : 'Noch keine Schritte', folge(s)].filter(Boolean).join(' · ') }),
    ]),
  ]);
}

export function routineZeile(r, { onStart, onEdit, onFertig }) {
  const s = stand(r);
  const text = !s.n ? 'Noch keine Schritte' : s.fertig ? 'Heute erledigt' : `${s.geschafft} von ${s.n} Schritten`;
  return zeile({
    ico: symbol(r.art === 'morgen' ? 'morgen' : 'routinen'),
    titel: r.name,
    sub: [text, folge(s)].filter(Boolean).join(' · '),
    status: s.fertig ? 'ja' : 'offen',
    start: s.n > 0 && !s.fertig && startKnopf('▶', () => onStart(r)),
    onStatus: s.n ? () => onFertig(r, !s.fertig) : null,
    onOpen: () => onEdit(r),
  });
}
