// Ansicht „Schulden“ für einen Monat (Stand am Monatsende, sinkt mit jedem Monat): nach Schuld (TF Bank, Klarna, PayPal)
// oder nach Konto (von wo abgebucht wird). Je Position Rest, Rate, Tag, bis wann.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { segment } from '../../ui/segment.js';
import { zeile, DM } from '../../ui/zeile.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { kacheln, kachel } from '../../ui/kachel.js';
import { euro, monatKurz, monatName, datumKurz } from './data.js';
import { ausblick, freiAb, schuldTermine } from './rechnen.js';
import { kontoName } from './felder.js';
import { oeffneSchuld } from './schuld.js';
import { monatLeiste } from './monatwahl.js';

export function schuldenTeil(daten, monat, wechsle, modus, setzeModus) {
  const { konten, schulden } = daten;
  const a = ausblick(daten, monat);
  const frei = freiAb(daten);
  const rest = (s) => (s.rest == null ? null : a.rest.get(s.id));
  const termine = schuldTermine(schulden, monat);
  const gesamt = schulden.reduce((x, s) => x + (rest(s) || 0), 0);
  const raten = (liste) => termine.filter((t) => liste.some((s) => s.id === t.schuld.id)).reduce((x, t) => x + t.betrag, 0);

  const sub = (s) => [
    rest(s) == null ? 'Rest offen' : rest(s) < 0.005 ? 'abbezahlt' : `Rest ${euro(rest(s))}`,
    s.rate > 0 && `${euro(s.rate)}${s.zins ? ` + ${euro(s.zins)} Zins` : ''}${s.einmal ? ' einmalig' : ' im Monat'}`,
    !s.einmal && s.bis && `bis ${datumKurz(s.bis)}`,
    !s.einmal && frei.has(s.id) && rest(s) > 0.005 && `weg ${monatKurz(frei.get(s.id))}`,
    modus === 'schuld' ? kontoName(konten, s.von_konto_id) && `von ${kontoName(konten, s.von_konto_id)}` : kontoName(konten, s.konto_id),
  ].filter(Boolean).join(' · ');

  const karte = (titel, liste) => liste.length > 0 && el('section', { class: 'fin-karte' }, [
    abschnitt({ titel, zahl: `${euro(liste.reduce((x, s) => x + (rest(s) || 0), 0))} · Raten ${euro(raten(liste))}` }),
    el('div', { class: 'tzeilen' }, liste.map((s) => {
      const z = zeile({
        ico: s.einmal ? DM(s.bis || '0000-00-00') : s.tag ? `${s.tag}.` : '·', titel: s.titel || 'Ohne Namen', sub: sub(s), onOpen: () => oeffneSchuld(s, konten),
        start: el('span', { class: 'fin-betrag fin-betrag--schuld', text: rest(s) == null ? euro(s.rate) : euro(rest(s)) }),
      });
      if (rest(s) != null && rest(s) < 0.005) z.classList.add('fin-erledigt');
      return z;
    })),
  ]);
  const gruppen = modus === 'schuld'
    ? konten.filter((k) => k.art === 'kredit').map((k) => karte(k.name || 'Kredit', schulden.filter((s) => s.konto_id === k.id)))
    : konten.filter((k) => k.art !== 'kredit' && k.art !== 'forderung').map((k) => karte(k.name || 'Konto', schulden.filter((s) => s.von_konto_id === k.id)));

  return [
    monatLeiste(monat, wechsle, 'Schulden am Monatsende'),
    kacheln([
      kachel({ titel: `Offen Ende ${monatName(monat).split(' ')[0]}`, wert: euro(gesamt), text: `${schulden.length} Positionen` }),
      kachel({ titel: 'Raten im Monat', wert: euro(raten(schulden)) }),
    ]),
    segment({ items: [{ id: 'schuld', label: 'Nach Schuld' }, { id: 'konto', label: 'Nach Konto' }], active: modus, onChange: setzeModus }),
    ...gruppen,
    !schulden.length && el('p', { class: 'app__note', text: 'Noch keine Schulden eingetragen.' }),
    el('div', { class: 'fin-knoepfe' }, [button({ text: '+ Schuld', variant: 'primary', onClick: () => oeffneSchuld(null, konten) })]),
  ];
}
