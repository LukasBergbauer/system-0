// Heute: Training aus den Rohdaten (einheiten, saetze, trainingsplaene, plan_einheiten) – Zahlen für Kachel und Schnellaktion
// und die Leiste „Training heute“ (Plan-Einheiten des aktiven Plans; antippen startet bzw. öffnet über '#/training/plan:<id>').
import { el } from '../../ui/dom.js';
import { symbol } from '../../ui/symbol.js';
import { go } from '../../core/router.js';
import { tagISO, plusTage } from './rechnen.js';
import { save } from '../../core/store.js';
import { zeilenListe, startKnopf } from './zeilen.js';

// Wie im Training (absolviert): von Hand gesetzt gilt; aus Plan erst mit abgehaktem Satz bzw. Dauer/Gefühl/Notiz,
// frei mit Inhalt (Sätze oder Dauer/Gefühl/Belastung/Notiz).
export function rechneTraining({ einheiten: alle, saetze, plaene, planEinheiten }, jetzt = new Date()) {
  const mitSatz = new Set(saetze.map((s) => s.einheit_id));
  const mitHaken = new Set(saetze.filter((s) => s.fertig || s.rir != null).map((s) => s.einheit_id));
  const einheiten = alle.filter((e) => e.absolviert ?? (e.plan_einheit_id ? !!(mitHaken.has(e.id) || e.dauer || e.gefuehl || e.notiz)
    : !!(mitSatz.has(e.id) || e.dauer || e.gefuehl || e.belastung || e.notiz)));
  const heute = plusTage(jetzt, 0);
  const h = tagISO(heute);
  const tag = ((heute.getDay() + 6) % 7) + 1;
  const mo = tagISO(plusTage(heute, 1 - tag));
  const aktiv = plaene.find((p) => p.aktiv);
  const geplant = aktiv ? planEinheiten.filter((pe) => pe.plan_id === aktiv.id && (pe.datum ? pe.datum === h : pe.wochentag === tag))
    .sort((a, b) => a.reihenfolge - b.reihenfolge)
    .map((pe) => ({ ...pe, fertig: einheiten.some((e) => e.plan_einheit_id === pe.id && e.datum === h),
      einheit: alle.find((e) => e.plan_einheit_id === pe.id && e.datum === h) })) : [];
  const offen = geplant.find((pe) => !pe.fertig);
  const zahl = einheiten.filter((e) => e.datum >= mo && e.datum <= h).length;
  return {
    zahl,
    kurve: [6, 5, 4, 3, 2, 1, 0].map((n) => einheiten.filter((e) => e.datum === tagISO(plusTage(heute, -n))).length),
    text: !aktiv ? 'Einheiten diese Woche' : !geplant.length ? 'heute Ruhetag' : offen ? `heute: ${offen.titel || 'Einheit'}` : 'heute erledigt ✓',
    ziel: offen ? `training/plan:${offen.id}` : 'training/neu',
    geplant,
  };
}

// Status-Kreis von Hand (wie im Training): ohne Einheit eine als absolviert anlegen, sonst absolviert umschalten.
const umschalten = (pe) => (pe.einheit
  ? save('einheiten', { id: pe.einheit.id, absolviert: !pe.fertig })
  : save('einheiten', { datum: tagISO(new Date()), art: pe.art, titel: pe.titel, notiz: '', plan_einheit_id: pe.id, absolviert: true }));

// Plan-Einheiten von heute: offene als dunkle Karte mit Start, erledigte darunter.
export function trainingLeiste({ geplant }) {
  if (!geplant.length) return null;
  return el('article', { class: 'heute-karte heute-routinen' }, [
    el('div', { class: 'heute-karte__kopf' }, [el('div', {}, [el('h3', { text: 'Training' }), el('small', { text: 'heute laut Plan' })])]),
    zeilenListe(geplant.map((pe) => {
      const los = () => go(`training/plan:${pe.id}`);
      return {
        ico: symbol('training'), titel: pe.titel || 'Einheit', status: pe.fertig ? 'ja' : 'offen',
        sub: pe.fertig ? 'absolviert' : `${pe.uebungen.length} Übungen`,
        onOpen: los, onStatus: () => umschalten(pe), oben: { start: startKnopf('▶ Start', los) },
      };
    })),
  ]);
}
