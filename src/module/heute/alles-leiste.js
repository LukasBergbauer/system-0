// Heute: lange Leiste mit allen To-dos und Terminen – nach Tagen gruppiert (Termine der nächsten 30 Tage, offene To-dos nach Fälligkeit,
// ohne Datum am Ende). Antippen öffnet den Bereich.
import { el } from '../../ui/dom.js';
import { zeile, klappZeile } from '../../ui/zeile.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { go } from '../../core/router.js';
import { plusTage, tagISO } from './rechnen.js';
import { termineAmTag } from './tag-detail.js';

const UHR = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });
const TAG = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' });
const TAGE = 30;

const zu = new Set(); // zugeklappte Gruppen (bleibt beim Neuzeichnen)

export function allesLeiste(d, jetzt = new Date()) {
  const heute = plusTage(jetzt, 0);
  const h = tagISO(heute);
  const offen = d.todos.filter((t) => !t.erledigt_am);
  const gruppen = [];
  const ueberfaellig = offen.filter((t) => t.faellig_am && t.faellig_am < h);
  if (ueberfaellig.length) gruppen.push({ titel: 'Überfällig', ico: '!', zeilen: ueberfaellig.map((t) => todoZeile(t, true)) });
  const spaeter = [];
  for (let i = 0; i < TAGE; i++) {
    const tag = plusTage(heute, i);
    const iso = tagISO(tag);
    const sub = i > 1 ? `${TAG.format(tag)} · ` : '';
    const zeilen = [
      ...termineAmTag(d, tag).filter((t) => i > 0 || t.ganztaegig || Date.parse(t.ende || t.start) > +jetzt).map((t) => zeile({
        ico: t.ganztaegig ? 'Tag' : UHR.format(new Date(t.start)), titel: t.titel || 'Termin', sub: `${sub}Termin`, onOpen: () => go('kalender') })),
      ...offen.filter((t) => t.faellig_am === iso).map((t) => todoZeile(t, false, sub)),
    ];
    if (!zeilen.length) continue;
    if (i < 2) gruppen.push({ titel: i === 0 ? 'Heute' : 'Morgen', ico: i === 0 ? 'H' : 'M', zeilen });
    else spaeter.push(...zeilen);
  }
  if (spaeter.length) gruppen.push({ titel: 'Weitere Tage', ico: '…', zeilen: spaeter });
  const ohne = offen.filter((t) => !t.faellig_am);
  if (ohne.length) gruppen.push({ titel: 'Ohne Datum', ico: '–', zeilen: ohne.map((t) => todoZeile(t)) });
  const n = gruppen.reduce((s, g) => s + g.zeilen.length, 0);

  const box = el('section', { class: 'heute-karte alles' });
  const zeichne = () => box.replaceChildren(
    abschnitt({ titel: 'Alle To-dos & Termine', zahl: n }),
    n ? el('div', { class: 'alles__spalten' }, gruppen.map((g) => klappZeile({
      ico: g.ico, titel: g.titel, rechts: String(g.zeilen.length), auf: !zu.has(g.titel),
      onKlapp: () => { if (zu.has(g.titel)) zu.delete(g.titel); else zu.add(g.titel); zeichne(); },
      detail: [el('div', { class: 'tzeilen' }, g.zeilen)],
    }))) : el('p', { class: 'app__note', text: 'Nichts offen – alles erledigt.' }),
  );
  zeichne();
  return box;
}

function todoZeile(t, ueberfaellig, pre = '') {
  return zeile({ ico: '○', titel: t.titel || 'To-do', sub: ueberfaellig ? `überfällig seit ${t.faellig_am.slice(8)}.${t.faellig_am.slice(5, 7)}.` : `${pre}To-do`, onOpen: () => go('todos') });
}
