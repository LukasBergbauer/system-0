// Feste Posten (Einnahmen, Ausgaben, Kredit-Raten, Umbuchungen) als Liste + Knöpfe „+ Buchung“ / „+ Fester Posten“.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { list, listRow } from '../../ui/list.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { ARTEN, RHYTHMEN, euro, monatKurz } from './data.js';
import { kontoName } from './felder.js';
import { oeffnePosten } from './bearbeiten.js';
import { oeffneBuchung } from './buchung.js';

const REIHE = ['einnahme', 'ausgabe', 'kredit', 'umbuchung'];

export function postenTeil({ posten, konten }, monat) {
  const sortiert = [...posten].sort((a, b) => REIHE.indexOf(a.art) - REIHE.indexOf(b.art) || b.betrag - a.betrag);
  const sub = (p) => [
    ARTEN.find((a) => a.id === p.art)?.label,
    `${p.rhythmus === 'monatlich' ? 'jeden' : RHYTHMEN.find((r) => r.id === p.rhythmus)?.label.toLowerCase() + ' am'} ${p.tag ? `${p.tag}.` : '1.'}`,
    [kontoName(konten, p.konto_id), p.nach_konto_id && kontoName(konten, p.nach_konto_id)].filter(Boolean).join(' → '),
    p.ab && `ab ${monatKurz(p.ab.slice(0, 7))}`, p.bis && `bis ${monatKurz(p.bis.slice(0, 7))}`,
  ].filter(Boolean).join(' · ');

  return [
    posten.length > 0 && el('section', { class: 'fin-karte' }, [
      abschnitt({ titel: 'Feste Posten', zahl: posten.length }),
      list(sortiert.map((p) => listRow({
        title: p.titel || 'Ohne Namen', sub: sub(p),
        end: el('span', { class: `fin-betrag fin-betrag--${p.art}`, text: euro(p.betrag) }),
        onClick: () => oeffnePosten(p, konten),
      }))),
    ]),
    el('div', { class: 'fin-knoepfe' }, [
      button({ text: '+ Buchung', variant: 'primary', onClick: () => oeffneBuchung(null, konten, monat) }),
      button({ text: '+ Fester Posten', variant: 'ghost', onClick: () => oeffnePosten(null, konten) }),
    ]),
  ];
}
