// Ansicht „Schulden“: je Gruppe (TF Bank, Klarna, PayPal) die einzelnen Positionen mit Rest, Rate, Tag, bis wann, Abbuchung.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { zeile, DM } from '../../ui/zeile.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { kacheln, kachel } from '../../ui/kachel.js';
import { euro, monatKurz, monatName, datumKurz } from './data.js';
import { bestand, freiAb, schuldTermine } from './rechnen.js';
import { kontoName } from './felder.js';
import { oeffneSchuld } from './schuld.js';

export function schuldenTeil(daten, monat) {
  const { konten, staende, schulden } = daten;
  const b = bestand(konten, staende, schulden);
  const frei = freiAb(daten);
  const raten = schuldTermine(schulden, monat).reduce((s, t) => s + t.betrag, 0);
  const gruppen = konten.filter((k) => k.art === 'kredit');
  const lose = schulden.filter((s) => !gruppen.some((k) => k.id === s.konto_id));

  const sub = (s) => [
    s.rest == null ? 'Rest offen' : `Rest ${euro(s.rest)}${s.gesamt > s.rest ? ` von ${euro(s.gesamt)}` : ''}`,
    s.rate > 0 && `${euro(s.rate)}${s.zins ? ` + ${euro(s.zins)} Zins` : ''}${s.einmal ? ' einmalig' : ' im Monat'}`,
    !s.einmal && s.bis && `bis ${datumKurz(s.bis)}`,
    !s.einmal && frei.has(s.id) && s.rest > 0 && `abbezahlt ${monatKurz(frei.get(s.id))}`,
    kontoName(konten, s.von_konto_id) && `von ${kontoName(konten, s.von_konto_id)}`,
  ].filter(Boolean).join(' · ');

  const karte = (titel, liste) => liste.length > 0 && el('section', { class: 'fin-karte' }, [
    abschnitt({ titel, zahl: euro(liste.reduce((x, s) => x + (s.rest || 0), 0)) }),
    el('div', { class: 'tzeilen' }, liste.map((s) => zeile({
      ico: s.einmal ? DM(s.bis || '0000-00-00') : s.tag ? `${s.tag}.` : '·', titel: s.titel || 'Ohne Namen', sub: sub(s), onOpen: () => oeffneSchuld(s, konten),
      start: el('span', { class: 'fin-betrag fin-betrag--schuld', text: s.rest == null ? euro(s.rate) : euro(s.rest) }),
    }))),
  ]);

  return [
    kacheln([
      kachel({ titel: 'Offen gesamt', wert: euro(b.schulden), text: `${schulden.length} Positionen` }),
      kachel({ titel: `Raten ${monatName(monat)}`, wert: euro(raten) }),
    ]),
    ...gruppen.map((k) => karte(k.name || 'Kredit', schulden.filter((s) => s.konto_id === k.id))),
    karte('Ohne Gruppe', lose),
    !schulden.length && el('p', { class: 'app__note', text: 'Noch keine Schulden eingetragen.' }),
    el('div', { class: 'fin-knoepfe' }, [button({ text: '+ Schuld', variant: 'primary', onClick: () => oeffneSchuld(null, konten) })]),
  ];
}
