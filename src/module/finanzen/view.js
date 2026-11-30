// Ansicht „Finanzen“: Ring mit Legende (Ausgaben, Kredite, Übrig), Summen-Kacheln, Einnahmen-Liste, „+ Posten“.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { list, listRow } from '../../ui/list.js';
import { kacheln, kachel } from '../../ui/kachel.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { on } from '../../core/events.js';
import { TABELLE, ladeAlle, rechne, euro, prozent } from './data.js';
import { ring, segmente } from './ring.js';
import { oeffnePosten } from './bearbeiten.js';

const punkt = (farbe) => el('span', { class: 'fin-punkt', attrs: { style: `background:${farbe}` } });

function zeile(p, r, farbe) {
  const sub = [p.art === 'kredit' && 'Kredit', prozent(r.anteil(p.betrag))].filter(Boolean).join(' · ');
  return listRow({
    title: p.titel || 'Ohne Namen', sub, start: farbe && punkt(farbe),
    end: el('span', { class: 'fin-betrag', text: euro(p.betrag) }),
    onClick: p.uebrig ? null : () => oeffnePosten(p),
  });
}

export function finanzenAnsicht({ signal }) {
  const box = el('div', { class: 'fin' });
  let stand = 0;

  async function zeichne() {
    const nr = ++stand;
    const liste = await ladeAlle();
    if (nr !== stand || signal.aborted) return;
    const r = rechne(liste);
    const teile = segmente(liste, r);
    const einnahmen = liste.filter((p) => p.art === 'einnahme');
    const neu = button({ text: '+ Posten', variant: liste.length ? 'ghost' : 'primary', onClick: () => oeffnePosten(null, einnahmen.length ? 'ausgabe' : 'einnahme') });

    box.replaceChildren(...[
      el('article', { class: 'fin-karte fin-karte--ring' }, [
        ring(teile, r),
        teile.length
          ? list(teile.map((t) => zeile(t.p, r, t.farbe)))
          : el('p', { class: 'app__note', text: 'Trag Einnahmen, Ausgaben und Kredite pro Monat ein. Der Ring zeigt, wohin dein Geld geht.' }),
      ]),
      kacheln([
        kachel({ titel: 'Einnahmen', wert: euro(r.einnahmen), text: r.einnahmen ? '100 %' : '' }),
        kachel({ titel: 'Ausgaben', wert: euro(r.ausgaben), text: prozent(r.anteil(r.ausgaben)) }),
        kachel({ titel: 'Kredite', wert: euro(r.kredite), text: prozent(r.anteil(r.kredite)) }),
        kachel({ titel: r.uebrig < 0 ? 'Fehlt' : 'Übrig', wert: euro(Math.abs(r.uebrig)), text: prozent(r.anteil(Math.abs(r.uebrig))) }),
      ]),
      einnahmen.length > 0 && el('section', { class: 'fin-karte' }, [
        abschnitt({ titel: 'Einnahmen', zahl: einnahmen.length }),
        list(einnahmen.map((p) => zeile(p, r))),
      ]),
      neu,
    ].filter(Boolean));
  }

  on('daten', ({ table }) => table === TABELLE && zeichne(), { signal });
  zeichne();
  return box;
}
