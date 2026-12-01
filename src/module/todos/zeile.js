// Eine To-do-Zeile nach den Listen-Kriterien (ui/zeile.js): Plättchen mit Datum (ohne Datum: Symbol, überfällig rot),
// Titel fett, darunter Bereich · Notiz, rechts „Hoch“ und Status-Kreis. Kreis = abhaken, Rest der Zeile = Bearbeiten.
// In ein <div> gepackt, damit wischen.js Flächen dahinter legen kann.
import { el } from '../../ui/dom.js';
import { symbol } from '../../ui/symbol.js';
import { zeile, pille, DM } from '../../ui/zeile.js';
import { istUeberfaellig } from './sortierung.js';

export function todoZeile(todo, { bereichName, onToggle, onOpen, klasse = '' }) {
  const erledigt = Boolean(todo.erledigt_am);
  const notiz = todo.notiz?.split('\n')[0].trim();
  const z = zeile({
    ico: todo.faellig_am ? DM(todo.faellig_am) : symbol('todos'),
    titel: todo.titel,
    sub: [bereichName, notiz].filter(Boolean).join(' · ') || null,
    status: erledigt ? 'ja' : 'offen',
    start: !erledigt && todo.prio === 1 && pille('Hoch'),
    onStatus: () => onToggle(todo, !erledigt),
    onOpen: () => onOpen(todo),
    klasse: `todo-zeile ${istUeberfaellig(todo) ? 'todo-zeile--alt' : ''} ${klasse}`,
  });
  return el('div', {}, [z]);
}
