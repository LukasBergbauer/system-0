// Ansicht „Finanzen“: oben drei Kreise (Gesamt, Schulden, Geld), darunter der Voraussicht-Balken (Datum springen), dann die Einzelheiten.
// Alles rechnet für den gewählten Tag. Auswahl, Datum-Monat und „verliehen“-Knöpfe bleiben beim Bereichswechsel erhalten.
import { el } from '../../ui/dom.js';
import { on, emit } from '../../core/events.js';
import { TABELLEN, ladeAlles, heuteISO, datumPlus, datumMonate } from './data.js';
import { stichtag, setzeStichtag } from './stichtag.js';
import { bestand, ausblick } from './rechnen.js';
import { kreise } from './kreise.js';
import { vorausBalken } from './voraus.js';
import { kontenTeil } from './uebersicht.js';
import { schuldenTeil } from './schulden.js';
import { geldTeil } from './geld.js';
import { ausblickTeil } from './ausblick.js';
import { postenTeil } from './posten.js';

const lies = (k, std) => { try { return JSON.parse(localStorage.getItem(k)) ?? std; } catch { return std; } };
const merke = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* egal */ } };

let datum = stichtag();
let aktiv = lies('fin-kreis', 'gesamt');
let verliehen = lies('fin-verliehen', {});
let modus = lies('fin-schuld-modus', 'alle');

export function finanzenAnsicht({ signal }) {
  const box = el('div', { class: 'fin' });
  let stand = 0;

  const wahl = (id) => { aktiv = id; merke('fin-kreis', id); zeichne(); };
  const umschalten = (id) => { verliehen = { ...verliehen, [id]: !verliehen[id] }; merke('fin-verliehen', verliehen); zeichne(); };
  const setze = (d) => { datum = d; setzeStichtag(d); emit('daten', { table: 'finanz_stichtag' }); zeichne(); };
  const springe = (art, n) => setze(art === 'tag' ? datumPlus(datum, n) : datumMonate(datum, n));

  async function zeichne() {
    const nr = ++stand;
    const daten = await ladeAlles();
    if (nr !== stand || signal.aborted) return;
    const monat = datum.slice(0, 7);
    const b = bestand(daten.konten, daten.staende, daten.schulden);
    const s = ausblick(daten, monat, datum); // Stand am gewählten Tag
    const verschoben = datum !== (b.zuletzt || heuteISO());
    // Konten-Liste für den gewählten Tag (nur Beträge ersetzt)
    const bTag = { ...b, proKonto: s.proKonto.map((x) => ({ ...b.proKonto.find((y) => y.k.id === x.k.id), wert: x.wert, vorher: verschoben ? null : b.proKonto.find((y) => y.k.id === x.k.id)?.vorher })),
      guthaben: s.ende, netto: s.endeNetto, schulden: s.ende - s.endeNetto, zuletzt: datum };
    const teil = {
      gesamt: () => kontenTeil(daten, bTag, false),
      geld: () => [...geldTeil(daten, monat, s, zeichne), ...kontenTeil(daten, bTag, true)],
      schulden: () => schuldenTeil(daten, s, monat, modus, (m) => { modus = m; merke('fin-schuld-modus', m); zeichne(); }),
      voraus: () => [...ausblickTeil(daten, monat), ...postenTeil(daten, monat)],
    }[aktiv]();
    box.replaceChildren(...[
      kreise(daten, s, b, aktiv, verliehen, wahl, umschalten),
      vorausBalken({ datum, s, b, aktiv: aktiv === 'voraus', springe, heute: () => setze(heuteISO()), onTermine: () => wahl(aktiv === 'voraus' ? 'gesamt' : 'voraus') }),
      ...teil,
    ].filter(Boolean));
  }

  on('daten', ({ table }) => TABELLEN.includes(table) && zeichne(), { signal });
  zeichne();
  return box;
}
