// Die vier Kreise: Gesamt, Schulden, Geld, Voraussicht. Antippen wählt die Ansicht, der Knopf „Verliehen“ rechnet das verliehene Geld in den Kreis.
import { el } from '../../ui/dom.js';
import { euro, monatName } from './data.js';
import { bestand, ausblick } from './rechnen.js';
import { ring, segmente } from './ring.js';

export const KREISE = ['gesamt', 'schulden', 'geld', 'voraus'];

export function kreise(daten, monat, aktiv, verliehen, onWahl, onVerliehen) {
  const { konten, staende, schulden } = daten;
  const b = bestand(konten, staende, schulden);
  const a = ausblick(daten, monat);
  const V = b.verliehen;
  // Konten-Stücke; Verliehenes nur, wenn der Knopf an ist
  const stuecke = (liste, id, nurGeld) => liste.filter((x) => (x.k.art !== 'forderung' || verliehen[id]) && (!nurGeld || x.k.art !== 'kredit'));
  const plus = (id) => (verliehen[id] ? V : 0);
  // Schulden am Monatsende (sinken mit jedem Monat)
  const pos = schulden.filter((s) => a.rest.get(s.id) > 0.005).map((s) => ({ k: { id: s.id, art: 'kredit' }, wert: -a.rest.get(s.id) }));
  const offen = -pos.reduce((x, p) => x + p.wert, 0);

  const karten = {
    gesamt: { label: 'Gesamt', teile: stuecke(b.proKonto, 'gesamt'), zahl: b.netto + plus('gesamt'), sub: `verfügbar ${euro(b.guthaben + plus('gesamt'))}` },
    schulden: { label: 'Schulden', teile: pos, zahl: -(offen - plus('schulden')), sub: `Ende ${monatName(monat).split(' ')[0]}` },
    geld: { label: 'Geld', teile: stuecke(b.proKonto, 'geld', true), zahl: b.guthaben + plus('geld'), sub: `${konten.filter((k) => k.art !== 'kredit' && k.art !== 'forderung').length} Konten` },
    voraus: { label: 'Voraussicht', teile: stuecke(a.proKonto, 'voraus'), zahl: a.endeNetto + plus('voraus'), sub: `verfügbar ${euro(a.ende + plus('voraus'))}` },
  };

  return el('div', { class: 'fin-kreise' }, KREISE.map((id) => {
    const k = karten[id];
    const mitte = { label: k.label, zahl: euro(k.zahl), sub: id === 'voraus' ? `Ende ${monatName(monat).split(' ')[0]}` : k.sub, minus: k.zahl < 0 };
    return el('div', { class: `fin-kreis${id === aktiv ? ' fin-kreis--aktiv' : ''}` }, [
      el('button', { class: 'fin-kreis__knopf', attrs: { type: 'button', 'aria-pressed': String(id === aktiv), 'aria-label': mitte.label }, on: { click: () => onWahl(id) } },
        [ring(segmente({ proKonto: k.teile }), mitte)]),
      V > 0 && el('button', {
        class: `fin-chip${verliehen[id] ? ' fin-chip--an' : ''}`, text: `${verliehen[id] ? '✓' : '+'} Verliehen ${euro(V)}`,
        attrs: { type: 'button', 'aria-pressed': String(!!verliehen[id]) }, on: { click: () => onVerliehen(id) },
      }),
    ]);
  }));
}
