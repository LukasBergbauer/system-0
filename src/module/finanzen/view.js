// Ansicht „Finanzen“: oben vier Kreise (Gesamt, Schulden, Geld, Voraussicht), darunter die Einzelheiten des gewählten Kreises.
// Gewählter Kreis, Monat und „Verliehen“-Knöpfe bleiben erhalten. Ab dem 25. zeigt die Voraussicht zuerst den nächsten Monat.
import { el } from '../../ui/dom.js';
import { on } from '../../core/events.js';
import { TABELLEN, ladeAlles, monatJetzt, monatPlus } from './data.js';
import { bestand } from './rechnen.js';
import { kreise } from './kreise.js';
import { kontenTeil } from './uebersicht.js';
import { schuldenTeil } from './schulden.js';
import { geldTeil } from './geld.js';
import { ausblickTeil } from './ausblick.js';
import { postenTeil } from './posten.js';

const lies = (k, std) => { try { return JSON.parse(localStorage.getItem(k)) ?? std; } catch { return std; } };
const merke = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* egal */ } };

let monat = new Date().getDate() >= 25 ? monatPlus(monatJetzt(), 1) : monatJetzt();
let aktiv = lies('fin-kreis', 'gesamt');
let verliehen = lies('fin-verliehen', {});
let modus = lies('fin-schuld-modus', 'schuld');

export function finanzenAnsicht({ signal }) {
  const box = el('div', { class: 'fin' });
  let stand = 0;

  const wahl = (id) => { aktiv = id; merke('fin-kreis', id); zeichne(); };
  const umschalten = (id) => { verliehen = { ...verliehen, [id]: !verliehen[id] }; merke('fin-verliehen', verliehen); zeichne(); };

  async function zeichne() {
    const nr = ++stand;
    const daten = await ladeAlles();
    if (nr !== stand || signal.aborted) return;
    const b = bestand(daten.konten, daten.staende, daten.schulden);
    const wechsle = (n) => { monat = monatPlus(monat, n); zeichne(); };
    const teil = {
      gesamt: () => kontenTeil(daten, b, false),
      geld: () => [...geldTeil(daten, monat, wechsle), ...kontenTeil(daten, b, true)],
      schulden: () => schuldenTeil(daten, monat, wechsle, modus, (m) => { modus = m; merke('fin-schuld-modus', m); zeichne(); }),
      voraus: () => [...ausblickTeil(daten, monat, wechsle), ...postenTeil(daten, monat)],
    }[aktiv]();
    box.replaceChildren(...[kreise(daten, monat, aktiv, verliehen, wahl, umschalten), ...teil].filter(Boolean));
  }

  on('daten', ({ table }) => TABELLEN.includes(table) && zeichne(), { signal });
  zeichne();
  return box;
}
