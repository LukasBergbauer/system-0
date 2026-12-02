// Fenster „Schuld“: eine Position (z. B. Klarna 30 €, TF Bank). Rest, Gesamt, Rate, Zins, monatlich am Tag oder einmalig am Datum,
// bis wann, Gruppe (Kredit-Konto) und von welchem Konto abgebucht wird. Ändert sich der Rest, gilt er ab heute (stand_am).
import { modal } from '../../ui/modal.js';
import { button } from '../../ui/button.js';
import { segment } from '../../ui/segment.js';
import { T, speichere, loesche, heuteISO, istGeld } from './data.js';
import { zahlFeld, datumFeld, textFeld, kontoWahl, paar } from './felder.js';

export function oeffneSchuld(s, konten) {
  let einmal = !!s?.einmal;
  const titel = textFeld('Name', s?.titel, 'z. B. Klarna 30');
  const gruppe = kontoWahl(konten.filter((k) => k.art === 'kredit'), s?.konto_id, 'Gehört zu (TF Bank, Klarna, PayPal)');
  const von = kontoWahl(konten.filter(istGeld), s?.von_konto_id, 'Abgebucht von');
  const rest = zahlFeld('Noch offen (€)', s?.rest, 'leer = unbekannt');
  const gesamt = zahlFeld('Insgesamt (€)', s?.gesamt, 'optional');
  const rate = zahlFeld('Rate (€)', s?.rate);
  const zins = zahlFeld('Zinsen pro Monat (€)', s?.zins || null, '0');
  const tag = zahlFeld('Tag im Monat', s?.tag, '1');
  const bis = datumFeld('', s?.bis);
  const zeige = () => { tag.hidden = einmal; zins.hidden = einmal; bis.querySelector('label').textContent = einmal ? 'Zahlung am' : 'Bis wann (leer = bis abbezahlt)'; };
  zeige();

  const m = modal({
    title: s ? 'Schuld' : 'Neue Schuld',
    content: [
      segment({ items: [{ id: 'monatlich', label: 'Monatlich' }, { id: 'einmal', label: 'Einmalig' }], active: einmal ? 'einmal' : 'monatlich', onChange: (id) => { einmal = id === 'einmal'; zeige(); } }),
      titel, gruppe, von, paar(rest, gesamt), paar(rate, zins), paar(tag, bis),
    ],
    actions: [
      s && button({ text: 'Löschen', variant: 'ghost', onClick: async () => { await loesche(T.schulden, s); m.close(); } }),
      button({ text: 'Abbrechen', variant: 'ghost', onClick: () => m.close() }),
      button({ text: 'Speichern', variant: 'primary', onClick: speichern }),
    ].filter(Boolean),
  });

  async function speichern() {
    const zahl = (f) => { const w = f.wert(); return w == null ? null : Math.round(w * 100) / 100; };
    const tagWert = tag.wert();
    if (!titel.wert()) return titel.fokus();
    for (const f of [rest, gesamt, rate, zins]) if (Number.isNaN(f.wert())) return f.fokus();
    if (!einmal && tagWert != null && !(Number.isInteger(tagWert) && tagWert >= 1 && tagWert <= 31)) return tag.fokus();
    const neuRest = zahl(rest);
    await speichere(T.schulden, {
      ...(s ? { id: s.id } : {}), titel: titel.wert(), konto_id: gruppe.wert(), von_konto_id: von.wert(), rest: neuRest, gesamt: zahl(gesamt),
      rate: zahl(rate) || 0, zins: einmal ? 0 : zahl(zins) || 0, tag: einmal ? null : tagWert, einmal, bis: bis.wert(),
      stand_am: s && neuRest === s.rest ? s.stand_am : heuteISO(),
    });
    m.close();
  }

  m.element.addEventListener('close', () => m.element.remove());
  m.open();
}
