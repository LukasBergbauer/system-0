// Kennzahlen für den Seitenkopf (shell.js): Gesamt (Kredite als Minus) und verfügbares Guthaben.
import { ladeAlles, euro } from './data.js';
import { bestand } from './rechnen.js';

export async function kennzahlen() {
  const { konten, staende } = await ladeAlles();
  const b = bestand(konten, staende);
  return [{ zahl: euro(b.netto), text: 'Gesamt' }, { zahl: euro(b.guthaben), text: 'verfügbar' }];
}
