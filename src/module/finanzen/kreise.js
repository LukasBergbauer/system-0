// Die drei Kreise: Gesamt, Schulden, Geld – gerechnet für den gewählten Tag (s = ausblick mit Stichtag).
// Antippen wählt die Ansicht, der Knopf „verliehen“ rechnet das verliehene Geld in den Kreis.
import { el } from '../../ui/dom.js';
import { euroGanz, euro } from './data.js';
import { ring, segmente } from './ring.js';

export const KREISE = ['gesamt', 'schulden', 'geld'];

export function kreise(daten, s, b, aktiv, verliehen, onWahl, onVerliehen) {
  const { konten, schulden } = daten;
  const V = b.verliehen;
  const stuecke = (id, nurGeld) => s.proKonto.filter((x) => (x.k.art !== 'forderung' || verliehen[id]) && (!nurGeld || x.k.art !== 'kredit'));
  const plus = (id) => (verliehen[id] ? V : 0);
  // Schulden-Positionen; Kredit-Konten ohne Positionen zählen mit ihrem Kontostand
  const pos = schulden.filter((p) => s.rest.get(p.id) > 0.005).map((p) => ({ k: { id: p.id, art: 'kredit' }, wert: -s.rest.get(p.id) }));
  const gruppen = konten.filter((c) => c.art === 'kredit').map((c) => {
    const eigene = schulden.filter((p) => p.konto_id === c.id);
    const betrag = eigene.length ? eigene.reduce((x, p) => x + (s.rest.get(p.id) || 0), 0) : -(s.proKonto.find((y) => y.k.id === c.id)?.wert || 0);
    if (!eigene.length && betrag > 0.005) pos.push({ k: c, wert: -betrag });
    return { name: c.name || 'Kredit', betrag };
  }).filter((g) => g.betrag > 0.005);
  const offen = -pos.reduce((x, p) => x + p.wert, 0);

  const karten = {
    gesamt: { label: 'Gesamt', teile: stuecke('gesamt'), zahl: s.endeNetto + plus('gesamt'), sub: `verfügbar ${euroGanz(s.ende + plus('gesamt'))}` },
    schulden: { label: 'Schulden', teile: pos, zahl: -(offen - plus('schulden')), sub: `${gruppen.length} Schulden` },
    geld: { label: 'Geld', teile: stuecke('geld', true), zahl: s.ende + plus('geld'), sub: `${konten.filter((k) => k.art !== 'kredit' && k.art !== 'forderung').length} Konten` },
  };

  return el('div', { class: 'fin-kreise' }, KREISE.map((id) => {
    const k = karten[id];
    const mitte = { label: k.label, zahl: euroGanz(k.zahl), sub: k.sub, minus: k.zahl < 0 };
    return el('div', { class: `fin-kreis${id === aktiv ? ' fin-kreis--aktiv' : ''}` }, [
      el('button', { class: 'fin-kreis__knopf', attrs: { type: 'button', 'aria-pressed': String(id === aktiv), 'aria-label': mitte.label }, on: { click: () => onWahl(id) } },
        [ring(segmente({ proKonto: k.teile }), mitte)]),
      id === 'schulden' && gruppen.length > 0 && el('div', { class: 'fin-kreis__liste' }, gruppen.map((g) => el('p', {}, [el('span', { text: g.name }), el('strong', { text: euroGanz(g.betrag) })]))),
      V > 0 && el('button', {
        class: `fin-chip${verliehen[id] ? ' fin-chip--an' : ''}`, text: `${verliehen[id] ? '✓' : '+'} verliehen`,
        attrs: { type: 'button', 'aria-pressed': String(!!verliehen[id]), 'aria-label': `Verliehen ${euroGanz(V)} dazurechnen` }, on: { click: () => onVerliehen(id) },
      }),
    ]);
  }));
}
