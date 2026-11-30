// Kennzahlen für den Seitenkopf (shell.js): was diesen Monat übrig bleibt und der Gesamtbestand.
import { ladeAlles, euro, monatJetzt } from './data.js';
import { rechneMonat, bestand } from './rechnen.js';

export async function kennzahlen() {
  const daten = await ladeAlles();
  const r = rechneMonat(daten, monatJetzt());
  const b = bestand(daten.konten, daten.staende);
  return [{ zahl: euro(r.uebrig), text: r.uebrig < 0 ? 'fehlt' : 'übrig' }, { zahl: euro(b.gesamt), text: 'Bestand' }];
}
