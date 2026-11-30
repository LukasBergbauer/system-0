// Monatsansicht: Monat wählen, Ring (feste Posten + Buchungen), Summen-Kacheln, Einnahmen, Buchungen mit Datum.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { list, listRow } from '../../ui/list.js';
import { kacheln, kachel } from '../../ui/kachel.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { RHYTHMEN, euro, prozent, monatName, monatKurz, datumKurz } from './data.js';
import { rechneMonat, kreditStand } from './rechnen.js';
import { ring, segmente } from './ring.js';
import { kontoName } from './felder.js';
import { oeffnePosten } from './bearbeiten.js';
import { oeffneBuchung } from './buchung.js';

const punkt = (farbe) => el('span', { class: 'fin-punkt', attrs: { style: `background:${farbe}` } });
const betragEnde = (text) => el('span', { class: 'fin-betrag', text });

// Unterzeile eines festen Postens: Rhythmus, Konto, Kredit-Rest, Anteil.
function postenSub(p, r, konten) {
  const rh = p.rhythmus !== 'monatlich' && `${RHYTHMEN.find((x) => x.id === p.rhythmus)?.label} ${euro(p.voll ?? p.betrag)}`;
  const k = p.art === 'kredit' && kreditStand(p);
  return [
    p.art === 'kredit' && 'Kredit', rh, kontoName(konten, p.konto_id),
    k && `Rest ${euro(k.rest)}`, k?.ende && `bis ${monatKurz(k.ende)}`,
    !k && p.bis && `bis ${monatKurz(p.bis.slice(0, 7))}`,
    prozent(r.anteil(p.betrag)),
  ].filter(Boolean).join(' · ');
}

export function monatTeil(daten, monat, wechsleMonat) {
  const { konten } = daten;
  const r = rechneMonat(daten, monat);
  const teile = segmente(r);
  const zeile = (p, farbe) => listRow({
    title: p.titel || 'Ohne Namen', start: farbe && punkt(farbe), end: betragEnde(euro(p.betrag)),
    sub: p.uebrig ? prozent(r.anteil(p.betrag)) : p.einzeln ? `${p.anzahl} ${p.anzahl === 1 ? 'Buchung' : 'Buchungen'} · ${prozent(r.anteil(p.betrag))}` : postenSub(p, r, konten),
    onClick: p.uebrig || p.einzeln ? null : () => oeffnePosten(daten.posten.find((x) => x.id === p.id), konten),
  });
  const einnahmen = r.feste.filter((p) => p.art === 'einnahme');
  const leer = !r.feste.length && !r.gebucht.length;

  return [
    el('div', { class: 'fin-monat' }, [
      el('button', { class: 'fin-pfeil', text: '‹', attrs: { type: 'button', 'aria-label': 'Monat zurück' }, on: { click: () => wechsleMonat(-1) } }),
      el('strong', { text: monatName(monat) }),
      el('button', { class: 'fin-pfeil', text: '›', attrs: { type: 'button', 'aria-label': 'Monat vor' }, on: { click: () => wechsleMonat(1) } }),
    ]),
    el('article', { class: 'fin-karte fin-karte--ring' }, [
      ring(teile, r),
      leer
        ? el('p', { class: 'app__note', text: 'Feste Posten (Gehalt, Miete, Kredite) gelten jeden Monat. Einzelne Ausgaben trägst du als Buchung mit Datum ein.' })
        : list(teile.map((t) => zeile(t.p, t.farbe))),
    ]),
    kacheln([
      kachel({ titel: 'Einnahmen', wert: euro(r.einnahmen), text: r.einnahmen ? '100 %' : '' }),
      kachel({ titel: 'Ausgaben', wert: euro(r.ausgaben), text: prozent(r.anteil(r.ausgaben)) }),
      kachel({ titel: 'Kredite', wert: euro(r.kredite), text: prozent(r.anteil(r.kredite)) }),
      kachel({ titel: r.uebrig < 0 ? 'Fehlt' : 'Übrig', wert: euro(Math.abs(r.uebrig)), text: prozent(r.anteil(Math.abs(r.uebrig))) }),
    ]),
    einnahmen.length > 0 && el('section', { class: 'fin-karte' }, [
      abschnitt({ titel: 'Feste Einnahmen', zahl: einnahmen.length }),
      list(einnahmen.map((p) => zeile({ ...p, betrag: p.monatlich }))),
    ]),
    r.gebucht.length > 0 && el('section', { class: 'fin-karte' }, [
      abschnitt({ titel: 'Buchungen', zahl: r.gebucht.length }),
      list(r.gebucht.map((b) => listRow({
        title: b.titel || 'Ohne Namen',
        sub: [datumKurz(b.datum), kontoName(konten, b.konto_id)].filter(Boolean).join(' · '),
        end: betragEnde(`${b.art === 'einnahme' ? '+' : '−'} ${euro(b.betrag)}`),
        onClick: () => oeffneBuchung(b, konten, monat),
      }))),
    ]),
    el('div', { class: 'fin-knoepfe' }, [
      button({ text: '+ Buchung', variant: 'primary', onClick: () => oeffneBuchung(null, konten, monat) }),
      button({ text: '+ Fester Posten', variant: 'ghost', onClick: () => oeffnePosten(null, konten, daten.posten.some((p) => p.art === 'einnahme') ? 'ausgabe' : 'einnahme') }),
    ]),
  ];
}
