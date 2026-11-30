// Rechnen: Monat (feste Posten + Buchungen), Kredit-Restschuld, Bestand über alle Konten.
import { RHYTHMEN, heuteISO, monatJetzt, monatPlus } from './data.js';

// Fester Posten gilt im Monat, wenn er dann schon/noch läuft (ab/bis).
export const aktiv = (p, monat) => (!p.ab || p.ab.slice(0, 7) <= monat) && (!p.bis || p.bis.slice(0, 7) >= monat);
// Vierteljährlich / jährlich auf den Monat umgerechnet.
export const proMonat = (p) => p.betrag / (RHYTHMEN.find((r) => r.id === p.rhythmus)?.teiler || 1);

export function rechneMonat({ posten, buchungen }, monat) {
  const feste = posten.filter((p) => aktiv(p, monat)).map((p) => ({ ...p, voll: p.betrag, monatlich: proMonat(p) }));
  const gebucht = buchungen.filter((b) => b.datum?.startsWith(monat));
  const summe = (liste, art) => liste.filter((x) => x.art === art).reduce((s, x) => s + (x.monatlich ?? x.betrag), 0);
  const einnahmen = summe(feste, 'einnahme') + summe(gebucht, 'einnahme');
  const ausgabenFest = summe(feste, 'ausgabe');
  const ausgabenEinzeln = summe(gebucht, 'ausgabe');
  const ausgaben = ausgabenFest + ausgabenEinzeln;
  const kredite = summe(feste, 'kredit');
  const raus = ausgaben + kredite;
  const anteil = (betrag) => (einnahmen > 0 ? (betrag / einnahmen) * 100 : null);
  return { feste, gebucht, einnahmen, ausgaben, ausgabenEinzeln, kredite, raus, uebrig: einnahmen - raus, anteil };
}

const monateZwischen = (von, bis) => {
  const [a, b] = [von, bis].map((m) => m.split('-').map(Number));
  return (b[0] - a[0]) * 12 + b[1] - a[1];
};

// Restschuld heute: ab „Stand am“ jeden Monat Zins drauf, Rate runter. Ende: „bis“ oder geschätzt.
export function kreditStand(p) {
  if (p.restschuld == null || p.restschuld === '') return null;
  const z = (Number(p.zins) || 0) / 1200;
  const rate = proMonat(p);
  const jetzt = monatJetzt();
  let rest = Number(p.restschuld);
  for (let i = monateZwischen((p.restschuld_am || heuteISO()).slice(0, 7), jetzt); i > 0 && rest > 0; i--) rest = rest * (1 + z) - rate;
  rest = Math.max(0, rest);
  let ende = p.bis ? p.bis.slice(0, 7) : null;
  if (!ende && rest > 0 && rate > rest * z) {
    let r = rest;
    let n = 0;
    while (r > 0.005 && n < 600) { r = r * (1 + z) - rate; n++; }
    ende = monatPlus(jetzt, n);
  }
  return { rest, ende };
}

// Bestand: letzter Stand je Konto, Gesamt, Verlauf über alle Aufnahme-Tage.
export function bestand(konten, staende) {
  const ids = new Set(konten.map((k) => k.id));
  const gueltig = staende.filter((s) => ids.has(s.konto_id) && s.datum).sort((a, b) => b.datum.localeCompare(a.datum));
  const letzter = (kontoId, bis = '9999') => gueltig.find((s) => s.konto_id === kontoId && s.datum <= bis);
  const proKonto = konten.map((k) => {
    const liste = gueltig.filter((s) => s.konto_id === k.id);
    return { k, stand: liste[0], vorher: liste[1] };
  });
  const tage = [...new Set(gueltig.map((s) => s.datum))].sort();
  const verlauf = tage.map((datum) => ({ datum, summe: konten.reduce((s, k) => s + (letzter(k.id, datum)?.betrag || 0), 0) }));
  return { proKonto, gesamt: verlauf.at(-1)?.summe ?? 0, verlauf, zuletzt: tage.at(-1) };
}
