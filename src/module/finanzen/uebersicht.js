// Übersicht: Ring aller Konten (Guthaben + Kredite als Minus) mit Legende, Summe Kredite, Verlauf, Knöpfe Bestandsaufnahme / + Konto.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { list, listRow } from '../../ui/list.js';
import { KONTO_ARTEN, euro, plusMinus, datumKurz, monatKurz } from './data.js';
import { bestand, freiAb, kreditRate } from './rechnen.js';
import { ring, segmente } from './ring.js';
import { verlauf } from './verlauf.js';
import { oeffneKonto, oeffneAufnahme } from './konten.js';

const punkt = (farbe) => el('span', { class: 'fin-punkt', attrs: { style: `background:${farbe}` } });

export function uebersichtTeil(daten) {
  const { konten, staende, posten } = daten;
  const b = bestand(konten, staende);
  const frei = freiAb(daten);
  const teile = segmente(b);
  const farbe = new Map(teile.map((t) => [t.k.id, t.farbe]));
  const artName = (k) => KONTO_ARTEN.find((a) => a.id === k.art)?.label;
  const sub = ({ k, stand, vorher }) => {
    const rate = k.art === 'kredit' && kreditRate(k, posten);
    return [
      k.name && artName(k),
      rate > 0 && `${euro(rate)} im Monat`, k.art === 'kredit' && stand?.betrag > 0 && frei.has(k.id) && `abbezahlt ${monatKurz(frei.get(k.id))}`,
      !stand && 'noch kein Stand',
      vorher && plusMinus(k.art === 'kredit' ? vorher.betrag - stand.betrag : stand.betrag - vorher.betrag),
    ].filter(Boolean).join(' · ');
  };

  return [
    el('article', { class: 'fin-karte fin-karte--ring' }, [
      ring(teile, b),
      konten.length
        ? el('div', { class: 'fin-legende' }, [
          list(b.proKonto.map((x) => listRow({
            title: x.k.name || artName(x.k), sub: sub(x), start: punkt(farbe.get(x.k.id) || 'var(--akzent-leise)'),
            end: el('span', { class: `fin-betrag${x.k.art === 'kredit' ? ' fin-betrag--schuld' : ''}`, text: x.stand ? euro(x.wert) : '–' }),
            onClick: () => oeffneKonto(x.k),
          }))),
          el('div', { class: 'fin-netto' }, [
            el('span', { text: b.zuletzt ? `Kredite (abzuzahlen) · Stand ${datumKurz(b.zuletzt)}` : 'Noch keine Bestandsaufnahme' }),
            el('strong', { text: euro(-b.schulden) }),
          ]),
        ])
        : el('p', { class: 'app__note', text: 'Leg deine Konten an: Bar, Girokonto, Sparkonto, Depot und Kredite. Dann trägst du per Bestandsaufnahme ein, was drauf ist.' }),
    ]),
    b.verlauf.length > 1 && el('article', { class: 'fin-karte' }, [el('span', { class: 'label', text: 'Guthaben im Verlauf' }), verlauf(b.verlauf)]),
    el('div', { class: 'fin-knoepfe' }, [
      konten.length > 0 && button({ text: 'Bestandsaufnahme', variant: 'primary', onClick: () => oeffneAufnahme(konten, staende) }),
      button({ text: '+ Konto', variant: konten.length ? 'ghost' : 'primary', onClick: () => oeffneKonto(null) }),
    ]),
  ];
}
