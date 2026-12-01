// Wochenpläne: Daten. trainingsplaene (name, aktiv, notiz), plan_einheiten (plan_id, wochentag 1–7, titel, art,
// uebungen [{ uebung_id, saetze, wdh, gewicht, zeit, distanz, hinweis }], reihenfolge, datum, notiz). Einheit aus Plan: einheiten.plan_einheit_id.
// datum gesetzt → gilt nur an diesem Tag (statt jede Woche). hinweis landet in saetze.hinweis (Durchlauf zeigt ihn).
import { save, remove } from '../../core/store.js';
import { EINHEITEN, SAETZE, tagISO } from './daten.js';
import { absolviert, montag } from './rechnen.js';

export const PLAENE = 'trainingsplaene';
export const PLAN_EINHEITEN = 'plan_einheiten';
export const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
export const wochentag = (d = new Date()) => ((d.getDay() + 6) % 7) + 1;

export const neuerPlan = () => save(PLAENE, { name: 'Neuer Plan', aktiv: false, notiz: '' });
export const neuePlanEinheit = (plan_id, wochentag) =>
  save(PLAN_EINHEITEN, { plan_id, wochentag, titel: '', art: 'kraft', uebungen: [], reihenfolge: Date.now() });

// Nur ein Plan aktiv: alle anderen abschalten.
export async function setzeAktiv(plan, an, plaene) {
  if (an) for (const p of plaene) if (p.aktiv && p.id !== plan.id) await save(PLAENE, { id: p.id, aktiv: false });
  await save(PLAENE, { id: plan.id, aktiv: an });
}

export async function loeschePlan(plan, planEinheiten) {
  for (const pe of planEinheiten) if (pe.plan_id === plan.id) await remove(PLAN_EINHEITEN, pe.id);
  await remove(PLAENE, plan.id);
}
export const loeschePlanEinheit = (id) => remove(PLAN_EINHEITEN, id);

// Gilt eine Plan-Einheit am Tag d? Mit Datum nur an diesem Tag, sonst jede Woche am Wochentag.
export const giltAm = (pe, d = new Date()) => (pe.datum ? pe.datum === tagISO(d) : pe.wochentag === wochentag(d));

// Plan-Einheiten des aktiven Plans für einen Tag (Standard heute).
export function planFuerTag({ plaene, planEinheiten }, d = new Date()) {
  const aktiv = plaene.find((p) => p.aktiv);
  return aktiv ? planEinheiten.filter((pe) => pe.plan_id === aktiv.id && giltAm(pe, d)) : [];
}

// Heute schon aus dieser Plan-Einheit gestartet?
export const gestartet = (pe, einheiten) => einheiten.find((e) => e.plan_einheit_id === pe.id && e.datum === tagISO());

// Tag einer Plan-Einheit: ihr Datum oder ihr Wochentag in dieser Woche.
export function planTag(pe) {
  if (pe.datum) return pe.datum;
  const d = new Date(`${montag(tagISO())}T12:00`);
  d.setDate(d.getDate() + pe.wochentag - 1);
  return tagISO(d);
}
const einheitZu = (pe, einheiten) => einheiten.find((e) => e.plan_einheit_id === pe.id && e.datum === planTag(pe));

// 'ja' (absolviert), 'nein' (Tag vorbei oder von Hand „nicht absolviert“), 'offen' (heute/später).
export function planStatus(pe, einheiten) {
  const e = einheitZu(pe, einheiten);
  if (e && absolviert(e)) return 'ja';
  return e?.absolviert === false || planTag(pe) < tagISO() ? 'nein' : 'offen';
}

// Von Hand umschalten: absolviert ↔ nicht absolviert. Eine Plan-Einheit ohne Inhalt, die nur von Hand abgehakt war,
// wird beim Zurücknehmen gelöscht (der Tag ist dann wieder offen bzw. verpasst).
export function umschalteEinheit(e) {
  const leer = e.plan_einheit_id && !e.saetze.length && !e.dauer && !e.gefuehl && !e.notiz;
  if (leer && e.absolviert === true) return remove(EINHEITEN, e.id);
  return save(EINHEITEN, { id: e.id, absolviert: !absolviert(e) });
}

// Plan-Einheit umschalten (legt bei Bedarf eine leere Einheit an ihrem Tag an).
export function umschalten(pe, einheiten) {
  const e = einheitZu(pe, einheiten);
  if (!e) return save(EINHEITEN, { datum: planTag(pe), art: pe.art, titel: pe.titel, notiz: '', plan_einheit_id: pe.id, absolviert: true });
  return umschalteEinheit(e);
}

// Einheit aus Plan: heute schon gestartete öffnen, sonst neu anlegen, Sätze mit den Zielwerten vorbefüllt
// (auch in eine von Hand markierte Einheit ohne Sätze; die Markierung fällt dann weg, es zählen die Haken).
export async function starte(pe, einheiten) {
  const da = gestartet(pe, einheiten);
  if (da?.saetze.length) return da;
  if (da) await save(EINHEITEN, { id: da.id, absolviert: null });
  const e = da || await save(EINHEITEN, { datum: tagISO(), art: pe.art, titel: pe.titel, notiz: '', plan_einheit_id: pe.id });
  let r = Date.now();
  for (const z of pe.uebungen) {
    for (let i = 0; i < Math.max(1, z.saetze || 1); i++) {
      await save(SAETZE, { einheit_id: e.id, uebung_id: z.uebung_id, reihenfolge: r++,
        wdh: z.wdh ?? null, gewicht: z.gewicht ?? null, zeit: z.zeit ?? null, distanz: z.distanz ?? null,
        ...(z.hinweis ? { hinweis: z.hinweis } : {}) });
    }
  }
  return e;
}
