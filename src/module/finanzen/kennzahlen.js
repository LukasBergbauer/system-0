// Kennzahlen für den Seitenkopf (shell.js): was übrig bleibt und welcher Anteil rausgeht.
import { ladeAlle, rechne, euro, prozent } from './data.js';

export async function kennzahlen() {
  const r = rechne(await ladeAlle());
  return [{ zahl: euro(r.uebrig), text: r.uebrig < 0 ? 'fehlt' : 'übrig' }, { zahl: prozent(r.anteil(r.raus)) || '–', text: 'geht raus' }];
}
