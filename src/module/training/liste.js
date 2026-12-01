// Startseite Training: Umschalter Einheiten | Pläne | Übungen über die ganze Breite, darunter
// Heute-Band + Einheiten (einheiten-liste.js), Pläne (plaene.js) bzw. Übungen nach Gruppen (uebungen-liste.js).
import { el } from '../../ui/dom.js';
import { segment } from '../../ui/segment.js';
import { plaeneListe } from './plaene.js';
import { einheitenListe } from './einheiten-liste.js';
import { uebungenListe } from './uebungen-liste.js';

export function listeSeite(hilfen) {
  const { merk } = hilfen;
  const inhalt = el('div', { class: 'training__inhalt' });
  const LISTEN = { einheiten: einheitenListe, plaene: plaeneListe, uebungen: uebungenListe };
  const zeige = () => inhalt.replaceChildren(...[LISTEN[merk.tab](hilfen)].flat());
  zeige();

  return el('div', { class: 'training__seite' }, [
    segment({
      items: [{ id: 'einheiten', label: 'Einheiten' }, { id: 'plaene', label: 'Pläne' }, { id: 'uebungen', label: 'Übungen' }],
      active: merk.tab,
      onChange: (id) => { merk.tab = id; zeige(); },
    }),
    inhalt,
  ]);
}
