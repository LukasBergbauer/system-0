// Ansicht „Insta“: Ideen-Leiste mit „+“, dezente Knöpfe Claude · Hashtag-Sets, Umschalter Planer · Monat · Erkenntnisse.
// Zusatz '#/insta/<id>' (Suche, Heute) öffnet diesen Post.
import { leiste } from '../../ui/leiste.js';
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { tabs } from '../../ui/tabs.js';
import { on } from '../../core/events.js';
import { zusatzNehmen } from '../../core/router.js';
import { POSTS, SETS, ERKENNTNISSE, ladePosts, ladePost, neuerPost } from './data.js';
import { oeffnePost } from './post.js';
import { oeffneClaude } from './claude.js';
import { oeffneSets } from './hashtags.js';
import { monat } from './monat.js';
import { erkenntnisse } from './erkenntnisse.js';
import { planer } from './planer.js';

const ANSICHTEN = [{ id: 'planer', label: 'Planer' }, { id: 'monat', label: 'Monat' }, { id: 'erkenntnisse', label: 'Erkenntnisse' }];
let ansicht = 'planer';

export function instaAnsicht({ signal }) {
  const inhalt = el('div', { class: 'insta__inhalt' });
  const umschalter = tabs({ items: ANSICHTEN, active: ansicht, onChange: (a) => { ansicht = a; zeichne(); } });
  let stand = 0;

  async function zeichne() {
    const nr = ++stand;
    const posts = await ladePosts();
    const teil = ansicht === 'monat' ? monat(posts, oeffnePost) : ansicht === 'erkenntnisse' ? await erkenntnisse(posts, oeffnePost) : planer(posts, zeichne);
    if (nr !== stand || signal.aborted) return;
    inhalt.replaceChildren(...[teil].flat());
  }

  const idee = el('input', { attrs: { placeholder: 'Neue Idee …', 'aria-label': 'Neue Idee', enterkeyhint: 'done' } });
  const ideeLeiste = leiste(idee, async () => {
    if (!idee.value.trim()) return;
    await neuerPost({ titel: idee.value.trim() });
    idee.value = '';
  }, 'Idee anlegen');

  const zusatz = zusatzNehmen();
  if (zusatz) ladePost(zusatz).then((p) => p && oeffnePost(p.id));

  on('daten', ({ table }) => [POSTS, SETS, ERKENNTNISSE].includes(table) && zeichne(), { signal });
  zeichne();
  return el('div', { class: 'insta' }, [
    el('div', { class: 'insta-leiste' }, [
      umschalter,
      el('div', { class: 'insta-knoepfe' }, [
        button({ text: 'Claude', variant: 'ghost', onClick: oeffneClaude }),
        button({ text: 'Hashtags', variant: 'ghost', onClick: () => oeffneSets() }),
      ]),
    ]),
    ideeLeiste, inhalt,
  ]);
}
