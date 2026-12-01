// Ansicht „Kalender“: Umschalter „Liste · Tag · Woche · Monat“, Schnelleingabe (leeres „+“ = Termin-Fenster),
// ganz unten der Textknopf für die Google-Adresse.
// Fällige To-dos stehen mit drin (gedämpft, antippen = in To-dos öffnen).
// Liste = liste.js (Gruppen mit Eingabezeile, Später zum Aufklappen, Planen), Vergangenes ausgeblendet.
// Tag/Woche = Zeitraster (tag.js, woche.js, raster.js), Monat = Raster + Tagesliste (monat.js).
// Zeichnet sich neu, sobald sich Termine ändern (auch durch das andere Gerät).
import { el } from '../../ui/dom.js';
import { on } from '../../core/events.js';
import { zusatzNehmen } from '../../core/router.js';
import { TERMINE, ladeTermine, faelligeTodos } from './daten.js';
import { monatAnsicht, monatsErster } from './monat.js';
import { mitternacht } from './zeit.js';
import { liste, terminZeile, tippen } from './liste.js';
import { tagAnsicht } from './tag.js';
import { oeffneTermin } from './bearbeiten.js';
import { schnelleingabe } from './schnelleingabe.js';
import { wocheAnsicht, montag } from './woche.js';
import { segment } from '../../ui/segment.js';
import { GOOGLE, googleTermine, holeGoogle } from './google.js';
import { oeffneGoogleAdresse } from './google-adresse.js';

const MERKER = 'system0-kalender-ansicht'; // nur auf diesem Gerät gemerkt, wie bei den To-dos

function gemerkt() {
  try {
    const wert = localStorage.getItem(MERKER);
    return ['tag', 'woche', 'monat'].includes(wert) ? wert : 'liste';
  } catch {
    return 'liste';
  }
}

function merke(wert) {
  try {
    localStorage.setItem(MERKER, wert);
  } catch {
    // Speichern nicht möglich (z. B. privater Modus): dann eben die Liste beim nächsten Mal.
  }
}

export function kalenderAnsicht({ signal }) {
  const inhalt = el('div', { class: 'termin-liste' });
  const schnell = schnelleingabe({ leer: () => oeffneTermin() });
  let ansicht = gemerkt();
  // Zusatz von außen (z. B. Heute): 'woche' = Wochenansicht zeigen, 'neu' = gleich einen Termin anlegen,
  // sonst die id eines Termins (Suche): eigener Termin → bearbeiten, Google-Termin → seine Woche zeigen
  let zusatz = zusatzNehmen();
  if (zusatz === 'woche') ansicht = 'woche';
  if (zusatz === 'neu') requestAnimationFrame(() => oeffneTermin());
  if (zusatz === 'woche' || zusatz === 'neu') zusatz = null;
  let wochenStart = montag(new Date());
  let tagStart = mitternacht(new Date());
  let lageSchluessel = ''; // Scroll-Lage des Zeitrasters bleibt beim Neuzeichnen derselben Ansicht
  let monatStart = monatsErster(new Date());
  let monatTag = null;
  let spaeterOffen = false;
  let stand = 0; // nur das Ergebnis des neuesten Zeichnens zählt

  async function zeichne() {
    const nr = ++stand;
    const termine = (await Promise.all([ladeTermine(), googleTermine(), faelligeTodos()])).flat();
    if (nr !== stand || signal.aborted) return;
    const gesucht = zusatz && termine.find((t) => t.id === zusatz);
    zusatz = null;
    if (gesucht?.google) { ansicht = 'woche'; wochenStart = montag(new Date(gesucht.start)); }
    else if (gesucht) oeffneTermin(gesucht);
    const schluessel = `${ansicht}${ansicht === 'tag' ? +tagStart : +wochenStart}`;
    const alt = inhalt.querySelector('.zr');
    const lage = alt && schluessel === lageSchluessel ? { top: alt.scrollTop, left: alt.scrollLeft } : null;
    lageSchluessel = schluessel;
    const raster = { termine, tippen, lage };
    // Eingabezeile behält beim Neuzeichnen Fokus und Text (Takt jede Minute, nach dem Anlegen gleich der nächste)
    const feld = document.activeElement?.closest?.('.termin-neu') && document.activeElement;
    const merk = feld && { ph: feld.placeholder, wert: feld.value };
    schnell.hidden = ansicht === 'liste'; // Liste: Eingabe steht in den Gruppen
    inhalt.replaceChildren(...(ansicht === 'liste' ? liste(termine, { spaeterOffen, onSpaeter: () => { spaeterOffen = !spaeterOffen; zeichne(); } })
      : ansicht === 'tag' ? [tagAnsicht({ ...raster, start: tagStart, onWechsel: (d) => { tagStart = d; zeichne(); } })]
        : ansicht === 'woche' ? [wocheAnsicht({ ...raster, start: wochenStart, onWechsel: (d) => { wochenStart = d; zeichne(); } })]
          : [monatAnsicht({
            termine,
            start: monatStart,
            tag: monatTag,
            zeile: (t) => terminZeile(t),
            onTag: (d) => { monatTag = d; },
            onTagAnsicht: (d) => { tagStart = d; umschalter.select('tag'); },
            onWechsel: (start) => { monatStart = start; monatTag = null; zeichne(); },
          })]));
    const neu = merk && [...inhalt.querySelectorAll('.termin-neu input')].find((f) => f.placeholder === merk.ph);
    if (neu) { neu.value = merk.wert; neu.focus(); }
  }

  on('daten', ({ table }) => {
    if (table === TERMINE || table === GOOGLE || table === 'todos') zeichne();
  }, { signal });
  // Auch ohne neue Daten: wenn die App wieder sichtbar wird und jede Minute (Mitternacht, Termin vorbei)
  const auffrischen = () => { zeichne(); holeGoogle(); }; // Google höchstens alle 15 Min. (google.js)
  document.addEventListener('visibilitychange', () => document.hidden || auffrischen(), { signal });
  const takt = setInterval(auffrischen, 60 * 1000);
  signal.addEventListener('abort', () => clearInterval(takt));
  auffrischen();

  const wechsle = (id) => { ansicht = id; merke(id); zeichne(); };
  const umschalter = segment({
    items: [{ id: 'liste', label: 'Liste' }, { id: 'tag', label: 'Tag' }, { id: 'woche', label: 'Woche' }, { id: 'monat', label: 'Monat' }],
    active: ansicht,
    onChange: wechsle,
  });

  return el('div', { class: 'app__stack' }, [
    umschalter,
    schnell,
    inhalt,
    el('button', { class: 'textknopf kalender-google', text: 'Google-Kalender verbinden', attrs: { type: 'button' }, on: { click: oeffneGoogleAdresse } }),
  ]);
}
