// Rechnen: Bestand aller Konten (Guthaben / Schulden), Termine eines Monats, Ausblick (Konten bis Monatsende durchgerechnet).
import { RHYTHMEN, heuteISO, monatPlus, wert } from './data.js';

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

// Letzter Stand je Konto, Guthaben (ohne Kredite), Schulden, Verlauf des Guthabens.
export function bestand(konten, staende) {
  const ids = new Set(konten.map((k) => k.id));
  const gueltig = staende.filter((s) => ids.has(s.konto_id) && s.datum).sort((a, b) => b.datum.localeCompare(a.datum));
  const letzter = (id, bis = '9999') => gueltig.find((s) => s.konto_id === id && s.datum <= bis);
  const proKonto = konten.map((k) => {
    const liste = gueltig.filter((s) => s.konto_id === k.id);
    return { k, stand: liste[0], vorher: liste[1], wert: liste[0] ? wert(k, liste[0].betrag) : 0 };
  });
  const guthaben = proKonto.filter((x) => !istKredit(x.k)).reduce((s, x) => s + x.wert, 0);
  const schulden = -proKonto.filter((x) => istKredit(x.k)).reduce((s, x) => s + x.wert, 0);
  const tage = [...new Set(gueltig.map((s) => s.datum))].sort();
  const verlauf = tage.map((datum) => ({
    datum, summe: konten.filter((k) => !istKredit(k)).reduce((s, k) => s + (letzter(k.id, datum)?.betrag || 0), 0),
  }));
  return { proKonto, guthaben, schulden, netto: guthaben - schulden, verlauf, zuletzt: tage.at(-1) };
}

// Alle Termine eines Monats: feste Posten an ihrem Tag + Buchungen. Einnahmen am selben Tag zuerst.
export function termine({ posten, buchungen }, monat) {
  const fest = posten.filter((p) => faellig(p, monat)).map((p) => ({
    datum: tagIn(monat, p.tag), titel: p.titel, art: p.art, betrag: p.betrag, konto_id: p.konto_id, nach_konto_id: p.nach_konto_id, posten: p,
  }));
  const einzeln = buchungen.filter((b) => b.datum?.startsWith(monat)).map((b) => ({ ...b, buchung: b }));
  return [...fest, ...einzeln].sort((a, b) => a.datum.localeCompare(b.datum) || (a.art === 'einnahme' ? -1 : 0) - (b.art === 'einnahme' ? -1 : 0));
}

// Wirkung auf die Konten: Einnahme +, Ausgabe −, Kredit-Rate / Umbuchung: vom Konto runter, aufs Ziel drauf.
// Zahlung auf ein Kredit-Konto höchstens bis die Schuld 0 ist (danach hört die Rate von selbst auf). Gibt den gebuchten Betrag zurück.
function buche(stand, t, kredit) {
  const plus = (id, x) => stand.set(id || '', (stand.get(id || '') || 0) + x);
  let betrag = t.betrag;
  if (kredit.has(t.nach_konto_id) && (t.art === 'kredit' || t.art === 'umbuchung')) {
    betrag = Math.round(Math.min(betrag, Math.max(0, -(stand.get(t.nach_konto_id) || 0))) * 100) / 100;
  }
  if (!betrag) return 0;
  plus(t.konto_id, t.art === 'einnahme' ? betrag : -betrag);
  if ((t.art === 'kredit' || t.art === 'umbuchung') && t.nach_konto_id) plus(t.nach_konto_id, betrag);
  return betrag;
}

// Startpunkt jeder Rechnung: letzter Stand je Konto ab der letzten Bestandsaufnahme.
function startStand(daten) {
  const b = bestand(daten.konten, daten.staende);
  return { b, start: b.zuletzt || heuteISO(), stand: new Map(b.proKonto.map((x) => [x.k.id, x.wert])), kredit: new Set(daten.konten.filter(istKredit).map((k) => k.id)) };
}

// Ausblick: ab der letzten Bestandsaufnahme alle Termine bis Ende des Monats durchrechnen.
// Termine bis zur Aufnahme gelten als erledigt (stecken schon im Stand). Übertrag = Stand am Monatsanfang (Ende Vormonat).
// Kredit-Konten zählen als Minus: Netto = Guthaben − Schulden. Abbezahlte Raten fallen weg.
export function ausblick(daten, monat) {
  const { konten } = daten;
  const { b, start, stand, kredit } = startStand(daten);
  const guthaben = () => [...stand].reduce((s, [id, w]) => s + (kredit.has(id) ? 0 : w), 0);
  const netto = () => [...stand].reduce((s, [, w]) => s + w, 0);
  const liste = [];
  let anfang = null;
  let anfangNetto = null;
  let minus = null; // erstes Konto (ohne Kredite), das im Monat unter 0 fällt, mit tiefstem Stand
  for (let m = start.slice(0, 7); m <= monat; m = monatPlus(m, 1)) {
    if (m === monat) { anfang = guthaben(); anfangNetto = netto(); }
    for (const t of termine(daten, m)) {
      const offen = t.datum > start;
      const betrag = offen ? buche(stand, t, kredit) : t.betrag;
      if (m !== monat || !betrag) continue;
      const konto = t.art === 'einnahme' || kredit.has(t.konto_id) ? null : stand.get(t.konto_id || '');
      if (offen && konto < -0.005 && (!minus || (minus.konto_id === (t.konto_id || '') && konto < minus.tief))) {
        minus = { konto_id: t.konto_id || '', datum: minus?.datum || t.datum, tief: konto };
      }
      liste.push({ ...t, betrag, erledigt: !offen, guthaben: guthaben(), netto: netto(), konto: offen ? konto : null });
    }
  }
  if (anfang == null) for (const t of termine(daten, monat)) liste.push({ ...t, erledigt: true });
  const summe = (arten) => liste.filter((t) => arten.includes(t.art) && !(t.art === 'umbuchung' && !kredit.has(t.nach_konto_id) && t.nach_konto_id))
    .reduce((s, t) => s + t.betrag, 0);
  return {
    liste, rein: summe(['einnahme']), raus: summe(['ausgabe', 'kredit', 'umbuchung']),
    anfang: anfang ?? b.guthaben, ende: guthaben(), anfangNetto: anfangNetto ?? b.netto, endeNetto: netto(),
    proKonto: konten.map((k) => ({ k, wert: stand.get(k.id) || 0 })), vergangen: anfang == null, minus,
  };
}

// Je Kredit-Konto: Monat der letzten Zahlung (bis zu 10 Jahre vorausgerechnet), sonst nicht drin.
export function freiAb(daten) {
  const { start, stand, kredit } = startStand(daten);
  const frei = new Map();
  for (let m = start.slice(0, 7), n = 0; n < 120 && frei.size < kredit.size; m = monatPlus(m, 1), n++) {
    for (const t of termine(daten, m)) if (t.datum > start) buche(stand, t, kredit);
    for (const id of kredit) if (!frei.has(id) && (stand.get(id) || 0) > -0.005) frei.set(id, m);
  }
  return frei;
}

// Monatsrate eines Kredit-Kontos (alle laufenden Kredit-Raten darauf), ab dem 25. für den nächsten Monat.
export function kreditRate(konto, posten) {
  const monat = new Date().getDate() >= 25 ? monatPlus(heuteISO().slice(0, 7), 1) : heuteISO().slice(0, 7);
  return posten.filter((p) => p.art === 'kredit' && p.nach_konto_id === konto.id && aktiv(p, monat))
    .reduce((s, p) => s + p.betrag / (RHYTHMEN.find((r) => r.id === p.rhythmus)?.teiler || 1), 0);
}
