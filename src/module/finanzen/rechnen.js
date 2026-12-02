// Rechnen: Bestand aller Konten (Guthaben / Schulden), Termine eines Monats, Ausblick (Konten bis Monatsende durchgerechnet).
import { RHYTHMEN, heuteISO, monatPlus, wert, istGeld } from './data.js';

const istKredit = (k) => k?.art === 'kredit';

// Fester Posten läuft im Monat (ab/bis).
export const aktiv = (p, monat) => (!p.ab || p.ab.slice(0, 7) <= monat) && (!p.bis || p.bis.slice(0, 7) >= monat);

const monateZwischen = (von, bis) => {
  const [a, b] = [von, bis].map((m) => m.split('-').map(Number));
  return (b[0] - a[0]) * 12 + b[1] - a[1];
};
const letzterTag = (monat) => new Date(Number(monat.slice(0, 4)), Number(monat.slice(5, 7)), 0).getDate();
export const tagIn = (monat, tag) => `${monat}-${String(Math.min(tag || 1, letzterTag(monat))).padStart(2, '0')}`;

// Vierteljährlich / halbjährlich / jährlich: fällig im Monat von „ab“ (sonst Anlage-Monat) und dann alle 3 / 6 / 12 Monate.
function faellig(p, monat) {
  if (!aktiv(p, monat)) return false;
  const teiler = RHYTHMEN.find((r) => r.id === p.rhythmus)?.teiler || 1;
  if (teiler === 1) return true;
  const start = (p.ab || p.created_at || `${monat}-01`).slice(0, 7);
  return ((monateZwischen(start, monat) % teiler) + teiler) % teiler === 0;
}

// Letzter Stand je Konto, Guthaben (nur echtes Geld), Schulden, Verliehenes, Verlauf des Guthabens.
// Kredit-Konten mit Schulden-Positionen: Schuld = Summe der Reste (Positionen ohne Rest zählen 0).
export function bestand(konten, staende, schulden = []) {
  const ids = new Set(konten.map((k) => k.id));
  const gueltig = staende.filter((s) => ids.has(s.konto_id) && s.datum).sort((a, b) => b.datum.localeCompare(a.datum));
  const letzter = (id, bis = '9999') => gueltig.find((s) => s.konto_id === id && s.datum <= bis);
  const proKonto = konten.map((k) => {
    const pos = istKredit(k) ? schulden.filter((s) => s.konto_id === k.id) : [];
    if (pos.length) return { k, stand: { betrag: pos.reduce((x, s) => x + (s.rest || 0), 0) }, wert: -pos.reduce((x, s) => x + (s.rest || 0), 0) };
    const liste = gueltig.filter((s) => s.konto_id === k.id);
    return { k, stand: liste[0], vorher: liste[1], wert: liste[0] ? wert(k, liste[0].betrag) : 0 };
  });
  const summe = (f) => proKonto.filter((x) => f(x.k)).reduce((s, x) => s + x.wert, 0);
  const guthaben = summe(istGeld);
  const schuld = -summe(istKredit);
  const tage = [...new Set(gueltig.map((s) => s.datum))].sort();
  const verlauf = tage.map((datum) => ({
    datum, summe: konten.filter(istGeld).reduce((s, k) => s + (letzter(k.id, datum)?.betrag || 0), 0),
  }));
  return { proKonto, guthaben, schulden: schuld, netto: guthaben - schuld, verliehen: summe((k) => k.art === 'forderung'), verlauf, zuletzt: tage.at(-1) };
}

// Zahlungen der Schulden-Positionen im Monat: monatlich am Tag (bis „bis“), einmalig am Datum „bis“.
export function schuldTermine(schulden, monat) {
  return schulden.filter((s) => s.rate > 0 && (s.einmal ? s.bis?.startsWith(monat) : aktiv({ bis: s.bis }, monat))).map((s) => ({
    datum: s.einmal ? s.bis : tagIn(monat, s.tag), titel: s.titel, art: 'kredit', betrag: s.rate, konto_id: s.von_konto_id, nach_konto_id: s.konto_id, schuld: s,
  }));
}

// Alle Termine eines Monats: feste Posten an ihrem Tag + Buchungen + Schulden-Zahlungen. Einnahmen am selben Tag zuerst.
export function termine({ posten, buchungen, schulden = [] }, monat) {
  const fest = posten.filter((p) => faellig(p, monat)).map((p) => ({
    datum: tagIn(monat, p.tag), titel: p.titel, art: p.art, betrag: p.betrag, konto_id: p.konto_id, nach_konto_id: p.nach_konto_id, posten: p,
  }));
  const einzeln = buchungen.filter((b) => b.datum?.startsWith(monat)).map((b) => ({ ...b, buchung: b }));
  return [...fest, ...einzeln, ...schuldTermine(schulden, monat)]
    .sort((a, b) => a.datum.localeCompare(b.datum) || (a.art === 'einnahme' ? -1 : 0) - (b.art === 'einnahme' ? -1 : 0));
}

const rund = (x) => Math.round(x * 100) / 100;

// Wirkung auf die Konten: Einnahme +, Ausgabe −, Kredit-Rate / Umbuchung: vom Konto runter, aufs Ziel drauf.
// Schulden-Position: Zins kommt drauf, Zahlung höchstens bis Rest 0 (ohne Rest läuft sie weiter). Der Rest zählt ab „stand_am“,
// das Konto ab der letzten Bestandsaufnahme. Gibt den vom Konto gebuchten Betrag zurück (0 = nichts zu buchen).
function buche(c, t) {
  const plus = (id, x) => c.stand.set(id || '', (c.stand.get(id || '') || 0) + x);
  const s = t.schuld;
  let betrag = t.betrag;
  if (s) {
    const r = c.rest.get(s.id);
    if (r != null && t.datum > (s.stand_am || c.start)) {
      const zins = !s.einmal && r > 0.005 ? s.zins : 0;
      betrag = rund(Math.min(t.betrag, r + zins));
      c.rest.set(s.id, rund(r + zins - betrag));
      plus(s.konto_id, betrag - zins);
    }
  } else if (t.datum > c.start && c.kredit.has(t.nach_konto_id) && (t.art === 'kredit' || t.art === 'umbuchung')) {
    betrag = rund(Math.min(betrag, Math.max(0, -(c.stand.get(t.nach_konto_id) || 0))));
  }
  if (t.datum <= c.start || !betrag) return 0;
  plus(t.konto_id, t.art === 'einnahme' ? betrag : -betrag);
  if (!s && (t.art === 'kredit' || t.art === 'umbuchung') && t.nach_konto_id) plus(t.nach_konto_id, betrag);
  return betrag;
}

// Startpunkt jeder Rechnung: letzter Stand je Konto ab der letzten Bestandsaufnahme; Reste der Schulden-Positionen.
function startStand(daten) {
  const b = bestand(daten.konten, daten.staende, daten.schulden);
  const start = b.zuletzt || heuteISO();
  const von = [start, ...daten.schulden.map((s) => s.stand_am).filter(Boolean)].sort()[0];
  return {
    b, start, von, stand: new Map(b.proKonto.map((x) => [x.k.id, x.wert])), kredit: new Set(daten.konten.filter(istKredit).map((k) => k.id)),
    rest: new Map(daten.schulden.map((s) => [s.id, s.rest])),
  };
}

// Ausblick: ab der letzten Bestandsaufnahme alle Termine bis Ende des Monats durchrechnen.
// bis (optional) = Stichtag: Stände und Reste gelten an diesem Tag. Termine bis zur Aufnahme gelten als erledigt (stecken schon im Stand). Übertrag = Stand am Monatsanfang (Ende Vormonat).
// Kredit-Konten zählen als Minus: Netto = Guthaben − Schulden. Abbezahlte Raten fallen weg.
export function ausblick(daten, monat, bis) {
  const { konten } = daten;
  const c = startStand(daten);
  const { b, start, stand, kredit } = c;
  const guthaben = () => [...stand].reduce((s, [id, w]) => s + (kredit.has(id) || !istGeld(konten.find((k) => k.id === id)) ? 0 : w), 0);
  const netto = () => guthaben() + [...stand].reduce((s, [id, w]) => s + (kredit.has(id) ? w : 0), 0);
  const liste = [];
  let anfang = null;
  let anfangNetto = null;
  let anfangStand = null;
  let minus = null; // erstes Konto (ohne Kredite), das im Monat unter 0 fällt, mit tiefstem Stand
  for (let m = c.von.slice(0, 7); m <= monat; m = monatPlus(m, 1)) {
    if (m === monat) { anfang = guthaben(); anfangNetto = netto(); anfangStand = new Map(stand); }
    for (const t of termine(daten, m)) {
      if (bis && m === monat && t.datum > bis) continue; // Stichtag: spätere Termine noch nicht
      const offen = t.datum > start;
      const gebucht = buche(c, t);
      const betrag = offen ? gebucht : t.betrag;
      if (m !== monat || !betrag) continue;
      const konto = t.art === 'einnahme' || kredit.has(t.konto_id) ? null : stand.get(t.konto_id || '');
      if (offen && konto < -0.005 && (!minus || (minus.konto_id === (t.konto_id || '') && konto < minus.tief))) {
        minus = { konto_id: t.konto_id || '', datum: minus?.datum || t.datum, tief: konto };
      }
      liste.push({ ...t, betrag, erledigt: !offen, guthaben: guthaben(), netto: netto(), konto: offen ? konto : null });
    }
  }
  if (anfang == null) for (const t of termine(daten, monat).filter((x) => !bis || x.datum <= bis)) liste.push({ ...t, erledigt: true });
  const summe = (arten) => liste.filter((t) => arten.includes(t.art) && !(t.art === 'umbuchung' && !kredit.has(t.nach_konto_id) && t.nach_konto_id))
    .reduce((s, t) => s + t.betrag, 0);
  return {
    liste, rein: summe(['einnahme']), raus: summe(['ausgabe', 'kredit', 'umbuchung']),
    anfang: anfang ?? b.guthaben, ende: guthaben(), anfangNetto: anfangNetto ?? b.netto, endeNetto: netto(),
    proKonto: konten.map((k) => ({ k, wert: stand.get(k.id) || 0, anfang: (anfangStand || stand).get(k.id) || 0 })), rest: new Map(c.rest), vergangen: anfang == null, minus,
  };
}

// Monat der letzten Zahlung (bis zu 10 Jahre vorausgerechnet), je Kredit-Konto und je Schulden-Position; sonst nicht drin.
// Konten mit einer Position ohne Rest (läuft weiter) werden nie „frei“.
export function freiAb(daten) {
  const c = startStand(daten);
  const offen = new Set(daten.schulden.filter((s) => s.rest == null && s.rate > 0).map((s) => s.konto_id));
  const ziele = [...[...c.kredit].filter((id) => !offen.has(id)), ...daten.schulden.filter((s) => s.rest != null).map((s) => s.id)];
  const frei = new Map();
  const fertig = (id) => (c.rest.has(id) ? c.rest.get(id) : -(c.stand.get(id) || 0)) < 0.005;
  for (let m = c.von.slice(0, 7), n = 0; n < 120 && frei.size < ziele.length; m = monatPlus(m, 1), n++) {
    for (const t of termine(daten, m)) buche(c, t);
    for (const id of ziele) if (!frei.has(id) && fertig(id)) frei.set(id, m);
  }
  return frei;
}

// Monatsrate eines Kredit-Kontos (alle laufenden Raten darauf), ab dem 25. für den nächsten Monat.
export function kreditRate(konto, posten, schulden = []) {
  const monat = new Date().getDate() >= 25 ? monatPlus(heuteISO().slice(0, 7), 1) : heuteISO().slice(0, 7);
  const alt = posten.filter((p) => p.art === 'kredit' && p.nach_konto_id === konto.id && aktiv(p, monat))
    .reduce((s, p) => s + p.betrag / (RHYTHMEN.find((r) => r.id === p.rhythmus)?.teiler || 1), 0);
  return alt + schuldTermine(schulden.filter((s) => s.konto_id === konto.id && !s.einmal), monat).reduce((s, t) => s + t.betrag, 0);
}
