// Bestandsaufnahme: Gesamt über alle Konten (letzter Stand), Veränderung, Verlauf, Konten-Liste.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { list, listRow } from '../../ui/list.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { KONTO_ARTEN, euro, plusMinus, datumKurz } from './data.js';
import { bestand } from './rechnen.js';
import { verlauf } from './verlauf.js';
import { oeffneKonto, oeffneAufnahme } from './konten.js';

export function bestandTeil({ konten, staende }) {
  const b = bestand(konten, staende);
  const vorher = b.verlauf.at(-2);
  const artName = (k) => KONTO_ARTEN.find((a) => a.id === k.art)?.label;

  return [
    el('article', { class: 'fin-karte fin-gesamt' }, [
      el('span', { class: 'label', text: 'Gesamt' }),
      el('strong', { class: 'fin-gesamt__zahl', text: euro(b.gesamt) }),
      el('span', { class: 'fin-gesamt__sub', text: b.zuletzt
        ? [`Stand ${datumKurz(b.zuletzt)}`, vorher && `${plusMinus(b.gesamt - vorher.summe)} seit ${datumKurz(vorher.datum)}`].filter(Boolean).join(' · ')
        : 'Noch keine Bestandsaufnahme' }),
      b.verlauf.length > 1 && verlauf(b.verlauf),
    ]),
    konten.length
      ? el('section', { class: 'fin-karte' }, [
        abschnitt({ titel: 'Konten', zahl: konten.length }),
        list(b.proKonto.map(({ k, stand, vorher: alt }) => listRow({
          title: k.name || artName(k),
          sub: [k.name && artName(k), stand ? `Stand ${datumKurz(stand.datum)}` : 'noch kein Stand', alt && plusMinus(stand.betrag - alt.betrag)].filter(Boolean).join(' · '),
          end: el('span', { class: 'fin-betrag', text: stand ? euro(stand.betrag) : '–' }),
          onClick: () => oeffneKonto(k),
        }))),
      ])
      : el('p', { class: 'app__note', text: 'Leg zuerst deine Töpfe an: Bar, Girokonto, Sparkonto, Depot. Dann trägst du per Bestandsaufnahme ein, was gerade drauf ist.' }),
    el('div', { class: 'fin-knoepfe' }, [
      konten.length > 0 && button({ text: 'Bestandsaufnahme', variant: 'primary', onClick: () => oeffneAufnahme(konten, staende) }),
      button({ text: '+ Konto', variant: konten.length ? 'ghost' : 'primary', onClick: () => oeffneKonto(null) }),
    ]),
  ];
}
