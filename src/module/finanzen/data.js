// Daten der Finanzen: nur über core/store.js. finanz_posten (titel, art einnahme/ausgabe/kredit, betrag €/Monat, reihenfolge).
import { getAll, save, remove } from '../../core/store.js';

export const TABELLE = 'finanz_posten';
export const ARTEN = [
  { id: 'einnahme', label: 'Einnahme', mehrzahl: 'Einnahmen' },
  { id: 'ausgabe', label: 'Ausgabe', mehrzahl: 'Ausgaben' },
  { id: 'kredit', label: 'Kredit', mehrzahl: 'Kredite' },
];

// Je Art größte Posten zuerst.
export async function ladeAlle() {
  const liste = (await getAll(TABELLE)).map((p) => ({ ...p, betrag: Number(p.betrag) || 0 }));
  return liste.sort((a, b) => b.betrag - a.betrag || a.reihenfolge - b.reihenfolge);
}

export const speichere = (felder) => save(TABELLE, felder.id ? felder : { reihenfolge: Date.now(), ...felder });
export const loesche = (p) => remove(TABELLE, p.id);

// Alles, was die Ansicht ausrechnet: Summen, Rest, Anteil am Einkommen.
export function rechne(liste) {
  const summe = (art) => liste.filter((p) => p.art === art).reduce((s, p) => s + p.betrag, 0);
  const einnahmen = summe('einnahme');
  const ausgaben = summe('ausgabe');
  const kredite = summe('kredit');
  const raus = ausgaben + kredite;
  const anteil = (betrag) => (einnahmen > 0 ? (betrag / einnahmen) * 100 : null);
  return { einnahmen, ausgaben, kredite, raus, uebrig: einnahmen - raus, anteil };
}

export function euro(betrag) {
  const cent = Math.round(Math.abs(betrag) * 100) % 100 !== 0;
  return betrag.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: cent ? 2 : 0, maximumFractionDigits: cent ? 2 : 0 });
}

export const prozent = (wert) => (wert == null ? '' : `${wert.toLocaleString('de-DE', { maximumFractionDigits: wert < 10 ? 1 : 0 })} %`);
