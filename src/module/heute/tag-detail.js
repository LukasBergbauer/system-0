// Heute: was an einem Tag passiert (Wochenleiste antippen) – Termine mit Uhrzeit und To-dos mit Fälligkeit an dem Tag.
import { el } from '../../ui/dom.js';
import { zeile } from '../../ui/zeile.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { go } from '../../core/router.js';
import { amTag, tagISO } from './rechnen.js';

const UHR = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });
const LANG = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

// Termine des Tags (0:00 Uhr) nach Beginn, ganztägige zuerst
export const termineAmTag = (d, tag) => d.termine.filter((t) => !t.todo && amTag(t, tag))
  .sort((a, b) => (b.ganztaegig ? 1 : 0) - (a.ganztaegig ? 1 : 0) || Date.parse(a.start) - Date.parse(b.start));

export function tagDetail(d, tag) {
  const iso = tagISO(tag);
  const termine = termineAmTag(d, tag);
  const todos = d.todos.filter((t) => t.faellig_am === iso).sort((a, b) => (a.erledigt_am ? 1 : 0) - (b.erledigt_am ? 1 : 0));
  const zeilen = [
    ...termine.map((t) => zeile({ ico: t.ganztaegig ? 'Tag' : UHR.format(new Date(t.start)), titel: t.titel || 'Termin',
      sub: t.ganztaegig ? 'ganztägig' : `bis ${UHR.format(new Date(t.ende || t.start))}`, onOpen: () => go('kalender') })),
    ...todos.map((t) => zeile({ ico: '✓', titel: t.titel || 'To-do', sub: t.erledigt_am ? 'erledigt' : 'To-do fällig', status: t.erledigt_am ? 'ja' : 'offen', onOpen: () => go('todos') })),
  ];
  return el('section', { class: 'heute-karte tag-detail' }, [
    abschnitt({ titel: LANG.format(tag), zahl: zeilen.length }),
    zeilen.length ? el('div', { class: 'tzeilen' }, zeilen) : el('p', { class: 'app__note', text: 'An diesem Tag steht nichts an.' }),
  ]);
}
