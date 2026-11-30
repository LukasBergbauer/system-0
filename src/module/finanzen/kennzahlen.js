// Kennzahlen für den Seitenkopf (shell.js): Guthaben und Schulden über alle Konten.
import { ladeAlles, euro } from './data.js';
import { bestand } from './rechnen.js';

export async function kennzahlen() {
  const { konten, staende } = await ladeAlles();
  const b = bestand(konten, staende);
  return [{ zahl: euro(b.guthaben), text: 'Guthaben' }, { zahl: euro(b.schulden), text: 'Schulden' }];
}
