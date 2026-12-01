// Ansicht „Bücher“ (Muster C, 01.12.2026): aktuelles Buch als dunkles Band mit großem Cover, Seite und Stück-Balken;
// weitere „Lese gerade“ als Zeilen, „Will lesen“ als wischbare Cover-Reihe, „Gelesen“ als Liste (neueste oben), „+ Buch“.
// Zusatz '#/buecher/<id>' (Suche) öffnet dieses Buch.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { zeile, pille } from '../../ui/zeile.js';
import { on } from '../../core/events.js';
import { zusatzNehmen } from '../../core/router.js';
import { BUECHER, ladeBuecher, ladeBuch, neuesBuch, coverUrl } from './data.js';
import { coverBild } from './cover-wahl.js';
import { oeffneBuch } from './buch.js';
import { seitenEingabe } from './seiten.js';

const anteil = (b) => (b.seiten ? Math.min(1, (b.seite || 0) / b.seiten) : 0);
const seitenText = (b) => (b.seiten ? `Seite ${b.seite || 0} von ${b.seiten}` : 'Seite noch nicht gesetzt');
const titel = (b) => b.titel || 'Ohne Titel';

function band(b, url) {
  const n = Math.round(anteil(b) * 20);
  return el('section', { class: 'card tband buch-band' }, [
    el('button', { class: 'tband__zeile buch-band__kopf', attrs: { type: 'button' }, on: { click: () => oeffneBuch(b.id) } }, [
      coverBild(b, url),
      el('span', { class: 'tband__text' }, [el('span', { class: 'tband__label', text: 'Lese gerade' }), el('b', { text: titel(b) }), b.autor && el('small', { text: b.autor })]),
    ]),
    el('div', { class: 'tband__fuss' }, [el('small', { text: seitenText(b) }),
      el('button', { class: 'tband__start', text: '✎ Seite', attrs: { type: 'button' }, on: { click: () => seitenEingabe(b) } })]),
    b.seiten > 0 && el('div', { class: 'tstuecke' }, Array.from({ length: 20 }, (_, i) => el('i', { class: i < n ? 'tstuecke--ja' : '' }))),
  ]);
}

// Zeile mit kleinem Cover als Plättchen
const buchZeile = (b, url, extra) => zeile({ ico: coverBild(b, url), titel: titel(b), klasse: 'buch-zeile', onOpen: () => oeffneBuch(b.id), ...extra });
const karte = (zeilen) => el('section', { class: 'card tzeilen-karte' }, [el('div', { class: 'tzeilen' }, zeilen)]);

export function buecherAnsicht({ signal }) {
  const box = el('div', { class: 'buecher' });
  let stand = 0;

  async function zeichne() {
    const nr = ++stand;
    const [lese, will, gelesen] = await Promise.all(['lese', 'will', 'gelesen'].map(ladeBuecher));
    const urls = new Map(await Promise.all([...lese, ...will, ...gelesen].map(async (b) => [b.id, await coverUrl(b)])));
    if (nr !== stand || signal.aborted) return;
    const [erstes, ...weitere] = lese;
    box.replaceChildren(...[
      erstes ? band(erstes, urls.get(erstes.id)) : el('p', { class: 'app__note', text: 'Gerade kein Buch in Arbeit.' }),
      weitere.length > 0 && karte(weitere.map((b) => buchZeile(b, urls.get(b.id), {
        sub: [b.autor, seitenText(b)].filter(Boolean).join(' · '), start: b.seiten > 0 && pille(`${Math.round(anteil(b) * 100)} %`) }))),
      abschnitt({ titel: 'Will lesen', zahl: will.length, symbol: 'buecher', tag: 'h3' }),
      will.length ? el('div', { class: 'buch-regal' }, will.map((b) => el('button', { class: 'buch-regal__buch', attrs: { type: 'button' }, on: { click: () => oeffneBuch(b.id) } }, [
        coverBild(b, urls.get(b.id)), el('span', { text: titel(b) })])))
        : el('p', { class: 'app__note', text: 'Noch nichts auf der Liste.' }),
      abschnitt({ titel: 'Gelesen', zahl: gelesen.length, tag: 'h3' }),
      gelesen.length ? karte(gelesen.map((b) => buchZeile(b, urls.get(b.id), { sub: b.autor, wert: b.bewertung ? '★'.repeat(b.bewertung) : undefined })))
        : el('p', { class: 'app__note', text: 'Noch kein Buch fertig. Nach dem Lesen hier eine Zusammenfassung schreiben.' }),
      button({ text: '+ Buch', variant: 'ghost', onClick: async () => oeffneBuch((await neuesBuch('will')).id, { neu: true }) }),
    ].filter(Boolean));
  }

  const zusatz = zusatzNehmen();
  if (zusatz) ladeBuch(zusatz).then((b) => b && oeffneBuch(b.id));

  on('daten', ({ table }) => table === BUECHER && zeichne(), { signal });
  on('dateien', ({ pfad }) => pfad.startsWith('buch-cover/') && zeichne(), { signal });
  zeichne();
  return box;
}
