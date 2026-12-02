// Ansicht „Geld“: je Konto die Positionen des Monats, getrennt in Eingänge, Schulden-Zahlungen und sonstige Ausgaben, mit Stand am Anfang und Ende.
import { el } from '../../ui/dom.js';
import { zeile } from '../../ui/zeile.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { euro, istGeld } from './data.js';
import { ausblick } from './rechnen.js';
import { kontoName } from './felder.js';
import { oeffnePosten } from './bearbeiten.js';
import { oeffneBuchung } from './buchung.js';
import { oeffneSchuld } from './schuld.js';
import { monatLeiste } from './monatwahl.js';

export function geldTeil(daten, monat, wechsle) {
  const { konten } = daten;
  const a = ausblick(daten, monat);
  const rein = (t, k) => t.art === 'einnahme' ? t.konto_id === k.id : t.art === 'umbuchung' && t.nach_konto_id === k.id;
  const raus = (t, k) => t.konto_id === k.id && t.art !== 'einnahme';
  const oeffne = (t) => (t.schuld ? oeffneSchuld(t.schuld, konten) : t.posten ? oeffnePosten(t.posten, konten) : oeffneBuchung(t.buchung, konten, monat));

  const gruppe = (titel, liste, k, plus) => liste.length > 0 && [
    el('span', { class: 'label fin-teil', text: `${titel} · ${euro(liste.reduce((s, t) => s + t.betrag, 0))}` }),
    el('div', { class: 'tzeilen' }, liste.map((t) => {
      const z = zeile({
        tag: t.datum, titel: t.titel || 'Ohne Namen', status: t.erledigt ? 'ja' : 'offen',
        sub: [t.erledigt && 'erledigt', t.nach_konto_id && !plus && `→ ${kontoName(konten, t.nach_konto_id)}`, plus && t.art === 'umbuchung' && `von ${kontoName(konten, t.konto_id)}`].filter(Boolean).join(' · '),
        start: el('span', { class: `fin-betrag fin-betrag--${plus ? 'einnahme' : t.art}`, text: `${plus ? '+' : '−'} ${euro(t.betrag)}` }),
        onOpen: () => oeffne(t),
      });
      if (t.erledigt) z.classList.add('fin-erledigt');
      return z;
    })),
  ];

  return [
    monatLeiste(monat, wechsle, 'Geld pro Konto'),
    ...a.proKonto.filter((x) => istGeld(x.k)).map(({ k, wert, anfang }) => {
      const r = a.liste.filter((t) => rein(t, k));
      const s = a.liste.filter((t) => raus(t, k) && t.art === 'kredit');
      const o = a.liste.filter((t) => raus(t, k) && t.art !== 'kredit');
      return el('section', { class: 'fin-karte' }, [
        abschnitt({ titel: kontoName(konten, k.id), zahl: `${euro(anfang)} → ${euro(wert)}` }),
        ...[gruppe('Eingänge', r, k, true), gruppe('Schulden', s, k), gruppe('Ausgaben', o, k)].filter(Boolean).flat(),
        !r.length && !s.length && !o.length && el('p', { class: 'app__note', text: 'In diesem Monat nichts.' }),
      ]);
    }),
  ];
}
