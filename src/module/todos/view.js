// Ansicht „To-dos“ (Listen-Kriterien, Muster B 01.12.2026): Bereichs-Filter, Schnelleingabe, dann das Nächste als dunkle Karte,
// darunter Überfällig · Heute · Morgen als Zeilen in einer Karte, Diese Woche · Später · Ohne Datum im schmalen Balken
// zum Aufklappen, unten „Erledigt“ (eingeklappt). Zeichnet sich neu, sobald sich To-dos oder Bereiche ändern.
import { el } from '../../ui/dom.js';
import { DM } from '../../ui/zeile.js';
import { on } from '../../core/events.js';
import { zusatzNehmen } from '../../core/router.js';
import { TODOS, BEREICHE, ladeTodos, ladeBereiche, setzeErledigt, loescheTodo, holeZurueck } from './data.js';
import { wischbar, rueckgaengig } from './wischen.js';
import { sortiereOffene, sortiereErledigte } from './sortierung.js';
import { gruppiereNachZeit, mehrBalken } from './gruppen.js';
import { ALLE, OHNE, gemerkterFilter, gueltigerFilter, passt, filterLeiste } from './filter.js';
import { todoZeile } from './zeile.js';
import { schnelleingabe } from './schnelleingabe.js';
import { oeffneBearbeiten } from './bearbeiten.js';
import { erledigtAbschnitt } from './erledigt.js';

const karte = (zeilen) => zeilen.length > 0 && el('section', { class: 'card tzeilen-karte' }, [el('div', { class: 'tzeilen' }, zeilen)]);

export function todosAnsicht({ signal }) {
  const leiste = el('div');
  const inhalt = el('div', { class: 'todo-liste' });
  let filter = gemerkterFilter();
  let erledigtOffen = false;
  let spaeterOffen = false;
  let aeltereZeigen = false; // Erledigte älter als 30 Tage
  let stand = 0; // nur das Ergebnis des neuesten Zeichnens zählt
  // Zusatz von außen: 'neu' = Fokus in die Schnelleingabe, sonst die id eines To-dos (Suche) = gleich bearbeiten
  let zusatz = zusatzNehmen();

  async function zeichne() {
    const nr = ++stand;
    const [todos, bereiche] = await Promise.all([ladeTodos(), ladeBereiche()]);
    if (nr !== stand || signal.aborted) return;

    filter = gueltigerFilter(filter, bereiche);
    const bekannt = new Set(bereiche.map((b) => b.id));
    const namen = new Map(bereiche.map((b) => [b.id, b.name]));
    const sichtbar = todos.filter((t) => passt(t, filter, bekannt));
    if (zusatz && zusatz !== 'neu') {
      const gesucht = todos.find((t) => t.id === zusatz);
      zusatz = null;
      if (gesucht) oeffneBearbeiten(gesucht, bereiche);
    }

    const mitBereich = (todo, klasse) => ({
      // Bereichsname nur, wenn „Alle“ gewählt ist; sonst steht er schon im Chip.
      bereichName: filter === ALLE ? namen.get(todo.bereich_id) : null, klasse,
      onToggle: (t, an) => setzeErledigt(t.id, an),
      onOpen: (t) => oeffneBearbeiten(t, bereiche),
    });
    const zeile = (todo) => wischbar(
      todoZeile(todo, mitBereich(todo)),
      {
        erledigt: !!todo.erledigt_am,
        onHaken: () => setzeErledigt(todo.id, !todo.erledigt_am),
        onLoeschen: async () => {
          await loescheTodo(todo.id);
          rueckgaengig(`„${todo.titel}“ gelöscht`, () => holeZurueck(todo.id));
        },
      },
    );

    leiste.replaceChildren(filterLeiste({
      bereiche,
      aktiv: filter,
      onChange: (id) => {
        filter = id;
        zeichne();
      },
    }));

    const g = gruppiereNachZeit(sortiereOffene(sichtbar));
    const grenze = Date.now() - 30 * 864e5;
    const alleErledigten = sortiereErledigte(sichtbar);
    const neue = alleErledigten.filter((t) => Date.parse(t.erledigt_am) >= grenze);
    const erledigt = erledigtAbschnitt({
      zeilen: (aeltereZeigen ? alleErledigten : neue).map(zeile),
      gesamt: alleErledigten.length,
      aeltere: aeltereZeigen ? 0 : alleErledigten.length - neue.length,
      aeltereZeigen: () => { aeltereZeigen = true; zeichne(); },
      offen: erledigtOffen,
      umschalten: () => {
        erledigtOffen = !erledigtOffen;
        zeichne();
      },
    });
    // Nächstes zuerst: Überfällig (älteste), Heute, Morgen; erst danach Späteres.
    const bald = [...g.alt, ...g.heute, ...g.morgen];
    const spaeter = [...g.woche, ...g.spaeter, ...g.ohne];
    const [erst, ...rest] = [...bald, ...spaeter];
    const restSpaeter = rest.filter((t) => spaeter.includes(t));
    const bis = restSpaeter.map((t) => t.faellig_am).filter(Boolean).sort().at(-1);
    inhalt.replaceChildren(...[
      erst && el('div', { class: 'tkarten' }, [todoZeile(erst, mitBereich(erst, 'tzeile--karte tzeile--heute'))]),
      karte(rest.filter((t) => bald.includes(t)).map(zeile)),
      restSpaeter.length > 0 && mehrBalken(spaeterOffen ? 'Spätere ausblenden ▴' : `${restSpaeter.length} weitere${bis ? ` bis ${DM(bis)}` : ''} ▾`,
        spaeterOffen, () => { spaeterOffen = !spaeterOffen; zeichne(); }),
      spaeterOffen && karte(restSpaeter.map(zeile)),
      !erst && el('p', { class: 'todo-leer', text: alleErledigten.length ? 'Alles erledigt.' : 'Noch keine To-dos. Oben eintippen und Enter.' }),
      ...(erledigt || []),
    ].filter(Boolean));
  }

  // Neues To-do landet im gerade gefilterten Bereich (sonst wäre es nach Enter sofort unsichtbar).
  const zielBereich = () => (filter === ALLE || filter === OHNE ? null : filter);
  const eingabe = schnelleingabe({ zielBereich });
  // „Neu → To-do“ (z. B. von Heute): gleich ins Eingabefeld
  if (zusatz === 'neu') requestAnimationFrame(() => eingabe.fokus());

  on('daten', ({ table }) => {
    if (table === TODOS || table === BEREICHE) zeichne();
  }, { signal });
  zeichne();

  return el('div', { class: 'app__stack' }, [leiste, eingabe, inhalt]);
}
