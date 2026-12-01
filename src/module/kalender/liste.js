// Kalender-Liste nach den Listen-Kriterien (Muster A, 01.12.2026): Gruppen Heute · Morgen · Diese Woche als Glaskarten,
// Zeile = Plättchen (Uhrzeit bzw. Datum) + Titel fett + Unterzeile; heute das Nächste als dunkle Karte oben.
// Unten in jeder Gruppe eine Eingabezeile („18 Uhr Training“ → an diesem Tag), Später im Balken zum Aufklappen,
// darunter „Planen“ für weiter weg. Fällige To-dos mit Status-Kreis (abhaken), Google gedämpft und nur lesen.
import { abschnitt } from '../../ui/abschnitt.js';
import { el } from '../../ui/dom.js';
import { symbol } from '../../ui/symbol.js';
import { zeile, plaettchen, DM } from '../../ui/zeile.js';
import { save } from '../../core/store.js';
import { go } from '../../core/router.js';
import { gruppiere, tagText, zeitHM, letzterTag, mitternacht, plusTage, tagISO } from './zeit.js';
import { oeffneTermin } from './bearbeiten.js';
import { speichereTermin } from './daten.js';
import { erkenne } from './erkennen.js';
import { vorschauText } from './schnelleingabe.js';

// Was beim Antippen passiert (Google: nichts, nur lesen)
export const tippen = (t) => (t.google ? null : t.todo ? () => go(`todos/${t.id}`) : () => oeffneTermin(t.serie || t));

// Unterzeile: Datum (nur ohne Datum-Plättchen), Ende, Ort
function unterText(t, mitTag) {
  const start = new Date(t.start);
  const bis = letzterTag(t);
  const teile = [];
  if (mitTag) teile.push(tagText(start));
  if (tagText(start) !== tagText(bis)) teile.push(`bis ${tagText(bis)}${t.ganztaegig ? '' : `, ${zeitHM(bis)}`}`);
  else if (!t.ganztaegig) teile.push(mitTag ? zeitHM(start) : `bis ${zeitHM(bis)}`);
  else teile.push('ganztägig');
  if (t.ort) teile.push(t.ort);
  if (t.wiederholung) teile.push('↻');
  if (t.todo) teile.push('To-do');
  return teile.join(' · ');
}

const tagPlaettchen = (d) => el('span', { class: 'termin-tag' }, [String(d.getDate()), el('small', { text: d.toLocaleDateString('de-DE', { weekday: 'short' }).slice(0, 2) })]);

// Zeile eines Termins; datum = Datum-Plättchen statt Uhrzeit (Woche, Später, Monat), oben = Werte für die dunkle Karte
export function terminZeile(t, { datum = false, klasse = '', sub } = {}) {
  const start = new Date(t.start);
  const ico = datum ? tagPlaettchen(start) : t.todo ? symbol('todos') : t.ganztaegig ? symbol('kalender') : zeitHM(start);
  return zeile({
    ico, titel: t.titel || 'Termin', sub: sub ?? unterText(t, false), status: 'offen',
    klasse: `${klasse}${t.google ? ' termin--google' : ''}${t.todo ? ' termin--todo' : ''}`,
    onOpen: tippen(t) || undefined,
    onStatus: t.todo ? () => save('todos', { id: t.id, erledigt_am: new Date().toISOString() }) : undefined,
  });
}

// Eingabezeile in der Gruppe: basis = Tag, auf den sich Text ohne Datum bezieht. Rechts zeigt ein Hinweis, was erkannt wurde.
function eingabe(placeholder, basis) {
  const feld = el('input', { attrs: { placeholder, 'aria-label': placeholder, enterkeyhint: 'enter' } });
  const hinweis = el('small', { class: 'termin-neu__hinweis' });
  const verstehe = () => erkenne(feld.value.trim(), basis());
  feld.addEventListener('input', () => { hinweis.textContent = feld.value.trim() ? vorschauText(verstehe()).replace(/ · [^·]*$/, '') : ''; });
  feld.addEventListener('keydown', async (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const r = feld.value.trim() && verstehe();
    if (!r?.titel) return;
    feld.value = '';
    hinweis.textContent = '';
    await speichereTermin({ titel: r.titel, start: r.start.toISOString(), ende: r.ende.toISOString(), ganztaegig: r.ganztaegig, ort: '', notiz: '' });
  });
  return el('label', { class: 'tzeile termin-neu' }, [plaettchen('+'), feld, hinweis]);
}

// „Als Nächstes · in 40 min“
function bald(t) {
  const min = Math.round((Date.parse(t.start) - Date.now()) / 60000);
  return min <= 0 ? 'läuft gerade' : min < 60 ? `in ${min} min` : `um ${zeitHM(new Date(t.start))}`;
}

const karte = (titel, zahl, kinder) => el('section', { class: 'termin-gruppe tzeilen' }, [abschnitt({ titel, zahl, symbol: 'kalender' }), ...kinder]);

export function liste(termine, { spaeterOffen, onSpaeter }) {
  // To-dos je Gruppe ans Ende, Termine bleiben in Zeitfolge
  const g = Object.fromEntries(gruppiere(termine).map((x) => [x.id, [...x.termine.filter((t) => !t.todo), ...x.termine.filter((t) => t.todo)]]));
  const heute = mitternacht(new Date());
  const morgen = plusTage(heute, 1);
  const jetzt = new Date();
  const heuteListe = g.heute || [];
  const naechster = heuteListe.find((t) => !t.ganztaegig && !t.google);
  const spaeter = g.spaeter || [];
  return [
    karte('Heute', heuteListe.length, [
      naechster && el('div', { class: 'tkarten' }, [terminZeile(naechster, { klasse: 'tzeile--karte tzeile--heute',
        sub: ['Als Nächstes', bald(naechster), naechster.ort].filter(Boolean).join(' · ') })]),
      ...heuteListe.filter((t) => t !== naechster).map((t) => terminZeile(t)),
      !heuteListe.length && el('p', { class: 'termin-frei', text: 'Heute frei.' }),
      eingabe('Termin heute, z. B. „18 Uhr Training“', () => jetzt),
    ]),
    karte('Morgen', (g.morgen || []).length, [
      ...(g.morgen || []).map((t) => terminZeile(t)),
      eingabe(`Morgen, ${DM(tagISO(morgen))}: z. B. „9 Uhr Arzt“`, () => morgen),
    ]),
    karte('Diese Woche', (g.woche || []).length, [
      ...(g.woche || []).map((t) => terminZeile(t, { datum: true, sub: unterText(t, true).replace(/^[^·]*· /, '') })),
      eingabe('z. B. „Fr 20 Uhr Essen“', () => plusTage(heute, 2)),
    ]),
    spaeter.length > 0 && el('button', { class: 'termin-balken', attrs: { type: 'button', 'aria-expanded': String(spaeterOffen) }, on: { click: onSpaeter },
      text: spaeterOffen ? 'Spätere ausblenden ▴' : `${spaeter.length} weitere ${spaeter.length === 1 ? 'Termin' : 'Termine'} bis ${DM(tagISO(new Date(spaeter.at(-1).start)))} ▾` }),
    spaeterOffen && spaeter.length > 0 && karte('Später', spaeter.length, spaeter.map((t) => terminZeile(t, { datum: true, sub: unterText(t, true).replace(/^[^·]*· /, '') }))),
    el('section', { class: 'termin-gruppe tzeilen termin-planen' }, [abschnitt({ titel: 'Planen', symbol: 'kalender' }),
      eingabe('Weiter weg, z. B. „24.12. 18 Uhr Bescherung“', () => jetzt)]),
  ];
}
