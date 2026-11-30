// Ausblick für einen Monat: alle Termine mit Datum, Guthaben danach, Summen rein/raus, Guthaben am Monatsende.
import { el } from '../../ui/dom.js';
import { list, listRow } from '../../ui/list.js';
import { kacheln, kachel } from '../../ui/kachel.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { euro, monatName, datumKurz } from './data.js';
import { ausblick } from './rechnen.js';
import { kontoName } from './felder.js';
import { oeffnePosten } from './bearbeiten.js';
import { oeffneBuchung } from './buchung.js';

const ZEICHEN = { einnahme: '+', ausgabe: '−', kredit: '−', umbuchung: '→' };

export function ausblickTeil(daten, monat, wechsleMonat) {
  const { konten } = daten;
  const a = ausblick(daten, monat);
  const wohin = (t) => [kontoName(konten, t.konto_id), t.nach_konto_id && kontoName(konten, t.nach_konto_id)].filter(Boolean).join(' → ');

  return [
    el('div', { class: 'fin-monat' }, [
      el('button', { class: 'fin-pfeil', text: '‹', attrs: { type: 'button', 'aria-label': 'Monat zurück' }, on: { click: () => wechsleMonat(-1) } }),
      el('div', { class: 'fin-monat__titel' }, [el('span', { class: 'label', text: 'Ausblick' }), el('strong', { text: monatName(monat) })]),
      el('button', { class: 'fin-pfeil', text: '›', attrs: { type: 'button', 'aria-label': 'Monat vor' }, on: { click: () => wechsleMonat(1) } }),
    ]),
    kacheln([
      kachel({ titel: 'Rein', wert: `+ ${euro(a.rein)}` }),
      kachel({ titel: 'Raus', wert: `− ${euro(a.raus)}` }),
      kachel({ titel: a.vergangen ? 'Monat vorbei' : 'Guthaben Monatsende', wert: a.vergangen ? '–' : euro(a.ende),
        text: a.vergangen ? '' : a.proKonto.filter((x) => x.k.art !== 'kredit' && x.wert).map((x) => `${kontoName(konten, x.k.id)} ${euro(x.wert)}`).join(' · '),
        gross: true }),
    ]),
    el('section', { class: 'fin-karte' }, [
      abschnitt({ titel: 'Termine', zahl: a.liste.length }),
      a.liste.length
        ? list(a.liste.map((t) => {
          const zeile = listRow({
            title: t.titel || 'Ohne Namen',
            sub: [datumKurz(t.datum), wohin(t), t.erledigt ? 'erledigt' : `danach ${euro(t.guthaben)}`].filter(Boolean).join(' · '),
            end: el('span', { class: `fin-betrag fin-betrag--${t.art}`, text: `${ZEICHEN[t.art]} ${euro(t.betrag)}` }),
            onClick: () => (t.posten ? oeffnePosten(t.posten, konten) : oeffneBuchung(t.buchung, konten, monat)),
          });
          if (t.erledigt) zeile.classList.add('fin-erledigt');
          return zeile;
        }))
        : el('p', { class: 'app__note', text: 'In diesem Monat steht nichts an.' }),
    ]),
  ];
}
