// Ausblick für einen Monat: Übertrag aus dem Vormonat, alle Termine mit Datum, verfügbar danach, rein/raus, Monatsende.
// „gesamt“ = mit Krediten als Minus.
import { el } from '../../ui/dom.js';
import { zeile } from '../../ui/zeile.js';
import { kacheln, kachel } from '../../ui/kachel.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { euro, monatName, monatPlus, datumKurz, ZEICHEN } from './data.js';
import { ausblick } from './rechnen.js';
import { kontoName } from './felder.js';
import { oeffnePosten } from './bearbeiten.js';
import { oeffneBuchung } from './buchung.js';
import { oeffneSchuld } from './schuld.js';

export function ausblickTeil(daten, monat, wechsleMonat) {
  const { konten } = daten;
  const a = ausblick(daten, monat);
  const vormonat = new Date(`${monatPlus(monat, -1)}-01T12:00:00`).toLocaleDateString('de-DE', { month: 'long' });
  const betrag = (art, text) => el('span', { class: `fin-betrag fin-betrag--${art}`, text });
  const uebertrag = !a.vergangen && zeile({
    tag: `${monat}-01`, titel: `Übertrag aus ${vormonat}`, sub: `verfügbar · gesamt mit Krediten ${euro(a.anfangNetto)}`, start: betrag('', euro(a.anfang)),
  });
  const wohin = (t) => [kontoName(konten, t.konto_id), t.nach_konto_id && kontoName(konten, t.nach_konto_id)].filter(Boolean).join(' → ');

  return [
    el('div', { class: 'fin-monat' }, [
      el('button', { class: 'fin-pfeil', text: '‹', attrs: { type: 'button', 'aria-label': 'Monat zurück' }, on: { click: () => wechsleMonat(-1) } }),
      el('div', { class: 'fin-monat__titel' }, [el('span', { class: 'label', text: 'Ausblick' }), el('strong', { text: monatName(monat) })]),
      el('button', { class: 'fin-pfeil', text: '›', attrs: { type: 'button', 'aria-label': 'Monat vor' }, on: { click: () => wechsleMonat(1) } }),
    ]),
    kacheln([
      kachel({ titel: `Übertrag aus ${vormonat}`, wert: a.vergangen ? '–' : euro(a.anfang), text: a.vergangen ? '' : `gesamt ${euro(a.anfangNetto)}` }),
      kachel({ titel: 'Monatsende', wert: a.vergangen ? '–' : euro(a.ende), text: a.vergangen ? '' : `gesamt ${euro(a.endeNetto)}` }),
      kachel({ titel: 'Rein', wert: `+\u00a0${euro(a.rein)}` }),
      kachel({ titel: 'Raus', wert: `−\u00a0${euro(a.raus)}` }),
    ]),
    a.minus && el('p', { class: 'fin-warnung', text: `Achtung: ${kontoName(konten, a.minus.konto_id) || 'Konto'} rutscht am ${datumKurz(a.minus.datum)} ins Minus, tiefster Stand ${euro(a.minus.tief)}.` }),
    !a.vergangen && el('p', { class: 'fin-konten-ende', text: `Monatsende: ${a.proKonto.filter((x) => x.wert).map((x) => `${kontoName(konten, x.k.id)} ${euro(x.wert)}`).join(' · ')}` }),
    el('section', { class: 'fin-karte' }, [
      abschnitt({ titel: 'Termine', zahl: a.liste.length }),
      a.liste.length || uebertrag
        ? el('div', { class: 'tzeilen' }, [uebertrag, ...a.liste.map((t) => {
          // Termine bis zur letzten Bestandsaufnahme gelten als erledigt: Plättchen gefüllt, Zeile blass
          const z = zeile({
            tag: t.datum, titel: t.titel || 'Ohne Namen', status: t.erledigt ? 'ja' : 'offen',
            sub: [wohin(t), t.erledigt ? 'erledigt' : t.konto < -0.005 ? `${kontoName(konten, t.konto_id)} danach ${euro(t.konto)}` : `danach ${euro(t.guthaben)} · gesamt ${euro(t.netto)}`].filter(Boolean).join(' · '),
            start: betrag(t.art, `${ZEICHEN[t.art]}\u00a0${euro(t.betrag)}`),
            onOpen: () => (t.schuld ? oeffneSchuld(t.schuld, konten) : t.posten ? oeffnePosten(t.posten, konten) : oeffneBuchung(t.buchung, konten, monat)),
          });
          if (t.erledigt) z.classList.add('fin-erledigt');
          if (t.konto < -0.005) z.classList.add('fin-im-minus');
          return z;
        })].filter(Boolean))
        : el('p', { class: 'app__note', text: 'In diesem Monat steht nichts an.' }),
    ]),
  ];
}
