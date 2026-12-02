// Kennzahlen für den Seitenkopf (shell.js): Gesamt (Kredite als Minus) und verfügbar – für den gewählten Tag der Voraussicht.
import { ladeAlles, euro, heuteISO, datumKurz } from './data.js';
import { ausblick } from './rechnen.js';
import { stichtag } from './stichtag.js';

export async function kennzahlen() {
  const daten = await ladeAlles();
  const tag = stichtag();
  const s = ausblick(daten, tag.slice(0, 7), tag);
  const wann = tag === heuteISO() ? '' : ` · ${datumKurz(tag).slice(0, 6)}`;
  return [{ zahl: euro(s.endeNetto), text: `Gesamt${wann}` }, { zahl: euro(s.ende), text: `verfügbar${wann}` }];
}
