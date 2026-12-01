// Ansicht „Routinen“ (Listen-Kriterien, Muster B 01.12.2026): die nächste offene Routine als dunkles Band oben,
// übrige (Morgen, Abend, dann weitere) als Zeilen in einer Karte darunter; „Neue Routine“ unten.
// Leer: Morgen- und Abendroutine anlegen.
// Zusatz '#/routinen/<id>' (z. B. von Heute) startet gleich den Durchlauf dieser Routine.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { on } from '../../core/events.js';
import { zusatzNehmen } from '../../core/router.js';
import { TABELLEN, ladeAlles, neueRoutine, setzeFertig } from './data.js';
import { naechsteKarte, routineZeile, stand } from './karte.js';
import { oeffneBearbeiten } from './bearbeiten.js';
import { starteDurchlauf } from './durchlauf.js';

async function grundRoutinen() {
  await neueRoutine({ name: 'Morgenroutine', art: 'morgen' });
  await neueRoutine({ name: 'Abendroutine', art: 'abend' });
}

const RANG = (r) => ({ morgen: 0, abend: 1 }[r.art] ?? 2); // Morgen, Abend, dann weitere (sonst Reihenfolge wie geladen)

export function routinenAnsicht({ signal }) {
  const box = el('div', { class: 'routinen' });
  let zusatz = zusatzNehmen();
  let lauf = 0;

  const start = (r) => (r.schritte.length ? starteDurchlauf(r, { signal }) : oeffneBearbeiten(r));

  const hilfen = { onStart: start, onEdit: oeffneBearbeiten, onFertig: setzeFertig };
  function liste(routinen) {
    const sortiert = [...routinen].sort((a, b) => RANG(a) - RANG(b));
    const erst = sortiert.find((r) => !stand(r).fertig);
    const rest = sortiert.filter((r) => r !== erst);
    return [
      erst && naechsteKarte(erst, hilfen),
      rest.length > 0 && el('div', { class: 'routinen__weitere' }, [
        erst && abschnitt({ titel: 'Weitere', zahl: rest.length, symbol: 'routinen', tag: 'h3' }),
        el('section', { class: 'card tzeilen-karte' }, [el('div', { class: 'tzeilen' }, rest.map((r) => routineZeile(r, hilfen)))]),
      ]),
    ].filter(Boolean);
  }

  async function zeichne() {
    const nr = ++lauf;
    const routinen = await ladeAlles();
    if (nr !== lauf || signal.aborted) return;
    if (zusatz) {
      const r = routinen.find((x) => x.id === zusatz);
      zusatz = null;
      if (r) start(r);
    }
    box.replaceChildren(...(routinen.length
      ? [
        ...liste(routinen),
        button({ text: '+ Neue Routine', variant: 'ghost', onClick: () => oeffneBearbeiten() }),
      ]
      : [
        el('p', { class: 'app__note', text: 'Noch keine Routinen.' }),
        button({ text: 'Morgen- und Abendroutine anlegen', variant: 'primary', onClick: grundRoutinen }),
        button({ text: '+ Eigene Routine', variant: 'ghost', onClick: () => oeffneBearbeiten() }),
      ]));
  }

  on('daten', ({ table }) => TABELLEN.includes(table) && zeichne(), { signal });
  zeichne();
  return box;
}
