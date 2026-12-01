// Ansicht „Pyramide“ (Muster A, 01.12.2026): großer Name + „✎ Bearbeiten“, darunter die gewählte Pyramide als Stufen,
// dann die weiteren Pyramiden als Zeilen (antippen = anzeigen) und „+ Neue Pyramide“.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { symbol } from '../../ui/symbol.js';
import { zeile, DM } from '../../ui/zeile.js';
import { on } from '../../core/events.js';
import { TABELLE, ladeAlle, name, datumKurz, morgenDatum } from './data.js';
import { stufen } from './stufen.js';
import { oeffnePyramide } from './bearbeiten.js';

let gewaehlt = null; // bleibt beim Wechseln der Bereiche erhalten

const heute = () => new Date().toLocaleDateString('sv');
const titel = (p) => p.titel || (p.art === 'tag' && ({ [heute()]: 'Heute', [morgenDatum()]: 'Morgen' })[p.tag]) || name(p);
const art = (p) => (p.art === 'tag' ? `Tages-Pyramide · ${datumKurz(p.tag)}` : p.titel && 'Dauerhaft');

export function pyramideAnsicht({ signal }) {
  const box = el('div', { class: 'pyr' });
  let stand = 0;

  async function zeichne() {
    const nr = ++stand;
    const liste = await ladeAlle();
    if (nr !== stand || signal.aborted) return;
    if (!liste.some((p) => p.id === gewaehlt)) gewaehlt = liste[0]?.id ?? null;
    const p = liste.find((x) => x.id === gewaehlt);
    const andere = liste.filter((x) => x !== p);
    const waehle = (id) => { gewaehlt = id; zeichne(); };
    const ebenen = (x) => x.ebenen.filter(Boolean);

    box.replaceChildren(...[
      ...(p ? [
        el('div', { class: 'pyr-kopf' }, [
          el('h2', { class: 'pyr-kopf__titel', text: titel(p) }),
          button({ text: '✎ Bearbeiten', variant: 'ghost', onClick: () => oeffnePyramide(p, (id) => (id ? zeichne() : waehle(null))) }),
        ]),
        art(p) && el('small', { class: 'pyr-art', text: art(p) }),
        el('article', { class: 'pyr-karte' }, [stufen(p.ebenen)]),
      ] : [el('p', { class: 'app__note', text: 'Noch keine Pyramide. Unten groß und wichtig, oben klein.' })]),
      andere.length > 0 && el('section', { class: 'card tzeilen tzeilen-karte pyr-liste' }, [
        abschnitt({ titel: 'Weitere Pyramiden', zahl: andere.length, tag: 'h3' }),
        ...andere.map((x) => zeile({
          ico: x.art === 'tag' ? DM(x.tag) : symbol('pyramide'), titel: titel(x),
          sub: [ebenen(x)[0] && `Fundament: ${ebenen(x)[0]}`, `${ebenen(x).length} Ebenen`].filter(Boolean).join(' · '),
          wert: '›', onOpen: () => waehle(x.id),
        })),
      ]),
      button({ text: '+ Neue Pyramide', variant: p ? 'ghost' : 'primary', onClick: () => oeffnePyramide(null, (id) => id && waehle(id)) }),
    ].filter(Boolean));
  }

  on('daten', ({ table }) => table === TABELLE && zeichne(), { signal });
  zeichne();
  return box;
}
