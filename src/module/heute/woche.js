// Heute: Wochenleiste Mo–So, heute dunkel; Antippen wählt den Tag (Details erscheinen darunter, nochmal antippen = zu).
import { el } from '../../ui/dom.js';
import { tagISO } from './rechnen.js';

const TAG = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });

// gewaehlt = ISO-Datum oder null; onWahl(iso)
export function woche(gewaehlt, onWahl, jetzt = new Date()) {
  const montag = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - ((jetzt.getDay() + 6) % 7));
  return el('nav', { class: 'woche', attrs: { 'aria-label': 'Diese Woche' } }, Array.from({ length: 7 }, (_, i) => {
    const d = new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() + i);
    const iso = tagISO(d);
    const heute = d.toDateString() === jetzt.toDateString();
    return el('button', { class: `woche__tag${heute ? ' woche__tag--heute' : ''}${iso === gewaehlt ? ' woche__tag--gewaehlt' : ''}`,
      attrs: { type: 'button', 'aria-pressed': String(iso === gewaehlt) }, on: { click: () => onWahl(iso === gewaehlt ? null : iso) } }, [
      el('small', { text: TAG.format(d).replace('.', '') }), el('b', { text: String(d.getDate()) }),
    ]);
  }));
}
