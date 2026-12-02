// finanz_schulden (titel, konto_id = Gruppe, von_konto_id, rest, gesamt, rate, zins, tag, einmal, bis, stand_am).
// Daten der Finanzen: nur über core/store.js.
// finanz_posten (feste Posten: art, betrag, rhythmus, tag, konto_id, nach_konto_id, ab, bis; restschuld/zins ungenutzt seit 030),
// finanz_konten art kredit = Schuld positiv,
// finanz_konten (name, art), finanz_staende (konto_id, datum, betrag), finanz_buchungen (datum, titel, art, betrag, konto_id).
import { getAll, save, remove } from '../../core/store.js';

export const T = { posten: 'finanz_posten', konten: 'finanz_konten', staende: 'finanz_staende', buchungen: 'finanz_buchungen', schulden: 'finanz_schulden' };
export const TABELLEN = Object.values(T);

export const ARTEN = [
  { id: 'einnahme', label: 'Einnahme' },
  { id: 'ausgabe', label: 'Ausgabe' },
  { id: 'kredit', label: 'Kredit-Rate' },
  { id: 'umbuchung', label: 'Umbuchung' },
];
export const ZEICHEN = { einnahme: '+', ausgabe: '−', kredit: '−', umbuchung: '→' };
export const RHYTHMEN = [
  { id: 'monatlich', label: 'Monatlich', teiler: 1 },
  { id: 'quartal', label: 'Vierteljährlich', teiler: 3 },
  { id: 'halbjahr', label: 'Halbjährlich', teiler: 6 },
  { id: 'jaehrlich', label: 'Jährlich', teiler: 12 },
];
export const KONTO_ARTEN = [
  { id: 'bar', label: 'Bar' },
  { id: 'giro', label: 'Girokonto' },
  { id: 'spar', label: 'Sparkonto' },
  { id: 'depot', label: 'Depot' },
  { id: 'kredit', label: 'Kredit' },
  { id: 'forderung', label: 'Verliehen' },
];
export const istGeld = (k) => k?.art !== 'kredit' && k?.art !== 'forderung';

// Kredit-Konten speichern die Schuld positiv; gerechnet wird mit Vorzeichen.
export const wert = (konto, betrag) => (konto?.art === 'kredit' ? -betrag : betrag);

const zahl = (x) => Number(x) || 0;

export async function ladeAlles() {
  const [posten, konten, staende, buchungen, schulden] = await Promise.all(TABELLEN.map((t) => getAll(t)));
  return {
    schulden: schulden.map((s) => ({ ...s, rate: zahl(s.rate), zins: zahl(s.zins), tag: Number(s.tag) || null,
      rest: s.rest == null ? null : zahl(s.rest), gesamt: s.gesamt == null ? null : zahl(s.gesamt) }))
      .sort((a, b) => (a.reihenfolge || 0) - (b.reihenfolge || 0)),
    posten: posten.map((p) => ({ ...p, betrag: zahl(p.betrag), tag: Number(p.tag) || null, rhythmus: p.rhythmus || 'monatlich' }))
      .sort((a, b) => b.betrag - a.betrag || a.reihenfolge - b.reihenfolge),
    konten: konten.sort((a, b) => a.reihenfolge - b.reihenfolge),
    staende: staende.map((s) => ({ ...s, betrag: zahl(s.betrag) })),
    buchungen: buchungen.map((b) => ({ ...b, betrag: zahl(b.betrag) }))
      .sort((a, b) => (b.datum || '').localeCompare(a.datum || '') || (b.created_at || '').localeCompare(a.created_at || '')),
  };
}

// Posten und Konten bekommen beim Anlegen eine Reihenfolge, Stände und Buchungen haben keine.
export const speichere = (tabelle, felder) => save(tabelle,
  felder.id || (![T.posten, T.konten, T.schulden].includes(tabelle)) ? felder : { reihenfolge: Date.now(), ...felder });
export const loesche = (tabelle, x) => remove(tabelle, x.id);

export function euro(betrag) {
  const cent = Math.round(Math.abs(betrag) * 100) % 100 !== 0;
  const text = Math.abs(betrag).toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: cent ? 2 : 0, maximumFractionDigits: cent ? 2 : 0 });
  return betrag <= -0.005 ? `−${text}` : text;
}
export const plusMinus = (betrag) => `${betrag > 0 ? '+' : betrag < 0 ? '−' : '±'}\u00a0${euro(Math.abs(betrag))}`;
export const prozent = (wert) => (wert == null ? '' : `${wert.toLocaleString('de-DE', { maximumFractionDigits: wert < 10 ? 1 : 0 })} %`);

export const heuteISO = () => new Date().toLocaleDateString('sv');
export const monatJetzt = () => heuteISO().slice(0, 7);
export function monatPlus(monat, n) {
  const [j, m] = monat.split('-').map(Number);
  const d = new Date(j, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
export const monatName = (monat) => new Date(`${monat}-01T12:00:00`).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
export const monatKurz = (monat) => `${monat.slice(5, 7)}/${monat.slice(0, 4)}`;
export const datumKurz = (tag) => (tag ? new Date(`${tag}T12:00:00`).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');

export const euroGanz = (betrag) => euro(Math.round(betrag));
export function datumPlus(datum, tage) {
  const d = new Date(`${datum}T12:00:00`);
  d.setDate(d.getDate() + tage);
  return d.toLocaleDateString('sv');
}
export function datumMonate(datum, n) {
  const m = monatPlus(datum.slice(0, 7), n);
  const letzter = new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0).getDate();
  return `${m}-${String(Math.min(Number(datum.slice(8)), letzter)).padStart(2, '0')}`;
}
export const datumLang = (datum) => new Date(`${datum}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
