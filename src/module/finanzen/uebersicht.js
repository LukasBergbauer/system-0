// Konten-Liste (Zeilen mit Kürzel im Plättchen, Strich unten in Ringfarbe), Summe, Verlauf, Knöpfe Bestandsaufnahme / + Konto.
// nurGeld = ohne Kredit-Konten (Ansicht „Geld“); sonst alles (Ansicht „Gesamt“).
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { zeile } from '../../ui/zeile.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { KONTO_ARTEN, euro, plusMinus, datumKurz, monatKurz, istGeld } from './data.js';
import { freiAb, kreditRate } from './rechnen.js';
import { segmente } from './ring.js';
import { verlauf } from './verlauf.js';
import { oeffneKonto, oeffneAufnahme } from './konten.js';

// Kürzel fürs Plättchen: zwei Wörter → Anfangsbuchstaben, sonst die ersten zwei Buchstaben
const kuerzel = (n = '') => { const w = n.trim().split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase(); };

export function kontenTeil(daten, b, nurGeld) {
  const { konten, staende, posten, schulden } = daten;
  const frei = freiAb(daten);
  const farbe = new Map(segmente(b).map((t) => [t.k.id, t.farbe]));
  const artName = (k) => KONTO_ARTEN.find((a) => a.id === k.art)?.label;
  const sub = ({ k, stand, vorher }) => {
    const rate = k.art === 'kredit' && kreditRate(k, posten, schulden);
    return [
      k.name && artName(k),
      rate > 0 && `${euro(rate)} im Monat`, k.art === 'kredit' && stand?.betrag > 0 && frei.has(k.id) && `abbezahlt ${monatKurz(frei.get(k.id))}`,
      !stand && 'noch kein Stand',
      vorher && plusMinus(k.art === 'kredit' ? vorher.betrag - stand.betrag : stand.betrag - vorher.betrag),
    ].filter(Boolean).join(' · ');
  };
  const liste = b.proKonto.filter((x) => !nurGeld || istGeld(x.k) || x.k.art === 'forderung');

  return [
    el('article', { class: 'fin-karte' }, [
      konten.length
        ? el('div', { class: 'fin-legende' }, [
          abschnitt({ titel: 'Konten', zahl: liste.length, tag: 'h3' }),
          el('div', { class: 'tzeilen' }, liste.map((x) => {
            const z = zeile({
              ico: kuerzel(x.k.name || artName(x.k)), titel: x.k.name || artName(x.k), sub: sub(x), onOpen: () => oeffneKonto(x.k),
              start: el('span', { class: `fin-betrag${x.k.art === 'kredit' ? ' fin-betrag--schuld' : ''}`, text: x.stand ? euro(x.wert) : '–' }),
            });
            z.firstChild.style.boxShadow = `inset 0 -3px 0 ${farbe.get(x.k.id) || 'var(--akzent-leise)'}`;
            return z;
          })),
          el('div', { class: 'fin-netto' }, [
            el('span', { text: b.zuletzt ? `${nurGeld ? 'Geld verfügbar' : 'Kredite (abzuzahlen)'} · Stand ${datumKurz(b.zuletzt)}` : 'Noch keine Bestandsaufnahme' }),
            el('strong', { text: euro(nurGeld ? b.guthaben : -b.schulden) }),
          ]),
        ])
        : el('p', { class: 'app__note', text: 'Leg deine Konten an: Bar, Girokonto, Sparkonto, Depot und Kredite. Dann trägst du per Bestandsaufnahme ein, was drauf ist.' }),
    ]),
    b.verlauf.length > 1 && el('article', { class: 'fin-karte' }, [el('span', { class: 'label', text: 'Guthaben im Verlauf' }), verlauf(b.verlauf)]),
    el('div', { class: 'fin-knoepfe' }, [
      konten.length > 0 && button({ text: 'Bestandsaufnahme', variant: 'primary', onClick: () => oeffneAufnahme(konten.filter((k) => !(k.art === 'kredit' && schulden.some((s) => s.konto_id === k.id))), staende) }),
      button({ text: '+ Konto', variant: konten.length ? 'ghost' : 'primary', onClick: () => oeffneKonto(null) }),
    ]),
  ];
}
