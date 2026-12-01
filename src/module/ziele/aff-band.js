// Visionen oben (Muster „Großes Zitat“, 01.12.2026): Affirmationen groß und rotierend im dunklen Band.
// Pool = aktive Affirmationen („auf Heute“) aktiver Schritte. Wechselt alle 6 s (feiner Zeitbalken unten), antippen = nächste.
// Läuft nur, solange das Band auf der Seite ist (beim Neuzeichnen entsteht ein neues).
import { el } from '../../ui/dom.js';

const TAKT = 6000;

export function affBand(bereiche) {
  const pool = bereiche.flatMap((b) => b.ziele.filter((z) => z.status === 'aktiv')
    .flatMap((z) => z.affirmationen.filter((a) => a.aktiv).map((a) => ({ text: a.text, ziel: z.titel }))));
  if (!pool.length) return null;
  let i = Math.floor(Math.random() * pool.length);
  const text = el('p', { class: 'aff-band__text' });
  const ziel = el('small', { class: 'aff-band__ziel' });
  const zeit = el('span', { class: 'aff-band__zeit' });
  const band = el('button', { class: 'card tband aff-band', attrs: { type: 'button', 'aria-label': 'Nächste Affirmation', 'aria-live': 'polite' } },
    [el('span', { class: 'tband__label', text: 'Affirmation' }), text, ziel, pool.length > 1 && zeit]);

  const zeige = () => {
    text.textContent = pool[i].text;
    ziel.textContent = pool[i].ziel || '';
    zeit.replaceChildren(el('i')); // Zeitbalken neu starten
  };
  let uhr;
  const weiter = () => {
    clearTimeout(uhr);
    if (!band.isConnected || pool.length < 2) return; // Seite verlassen bzw. neu gezeichnet
    band.classList.add('aff-band--weg');
    setTimeout(() => { i = (i + 1) % pool.length; zeige(); band.classList.remove('aff-band--weg'); }, 320);
    uhr = setTimeout(weiter, TAKT);
  };
  band.addEventListener('click', weiter);
  zeige();
  uhr = setTimeout(weiter, TAKT);
  return band;
}
