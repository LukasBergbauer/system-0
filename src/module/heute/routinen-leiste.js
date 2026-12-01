// Heute: Leiste mit allen Routinen und ihrem Stand heute. Antippen → '#/routinen/<id>' startet den Durchlauf.
// Bekommt die Rohdaten (routinen, routine_schritte, routine_logs) aus view.js; ohne Routinen nichts.
import { el } from '../../ui/dom.js';
import { symbol } from '../../ui/symbol.js';
import { go } from '../../core/router.js';
import { tagISO } from './rechnen.js';
import { save } from '../../core/store.js';
import { zeilenListe, startKnopf } from './zeilen.js';

const RANG = { morgen: 0, abend: 1, frei: 2 };

// Stand einer Routine heute: n Schritte, davon geschafft; fertig = Durchlauf abgeschlossen
export function routineStand(r, { schritte, logs }) {
  const heute = tagISO(new Date());
  const n = schritte.filter((s) => s.routine_id === r.id).length;
  const amTag = logs.filter((l) => l.routine_id === r.id && l.tag === heute);
  const fertig = amTag.some((l) => l.fertig_am);
  return { n, fertig, geschafft: fertig ? n : Math.min(Math.max(0, ...amTag.map((l) => l.geschafft)), n) };
}

// Status-Kreis von Hand: Durchlauf heute als fertig markieren bzw. zurücknehmen (routine_logs, ein Eintrag je Routine und Tag).
function umschalten(r, n, fertig, logs) {
  const log = logs.find((l) => l.routine_id === r.id && l.tag === tagISO(new Date()));
  if (log) return save('routine_logs', { id: log.id, fertig_am: fertig ? null : new Date().toISOString(), geschafft: fertig ? log.geschafft : n });
  return save('routine_logs', { routine_id: r.id, tag: tagISO(new Date()), geschafft: n, fertig_am: new Date().toISOString() });
}

// Nächste offene Routine als dunkle Karte mit Start, übrige als Zeilen, erledigte unten.
export function routinenLeiste({ routinen, schritte, logs }) {
  if (!routinen.length) return null;
  const reihe = [...routinen].sort((a, b) => RANG[a.art] - RANG[b.art] || a.reihenfolge - b.reihenfolge);
  return el('article', { class: 'heute-karte heute-routinen' }, [
    el('div', { class: 'heute-karte__kopf' }, [el('div', {}, [el('h3', { text: 'Routinen' }), el('small', { text: 'heute' })])]),
    zeilenListe(reihe.map((r) => {
      const { n, fertig, geschafft } = routineStand(r, { schritte, logs });
      const los = () => go(fertig || !n ? 'routinen' : `routinen/${r.id}`);
      return {
        ico: symbol(r.art === 'morgen' ? 'morgen' : 'routinen'), titel: r.name,
        sub: fertig ? 'erledigt' : n ? `${geschafft} von ${n} Schritten` : 'ohne Schritte',
        status: fertig ? 'ja' : 'offen', onOpen: los, onStatus: () => umschalten(r, n, fertig, logs),
        oben: n && { start: startKnopf(geschafft ? '▶ Weiter' : '▶ Start', los) },
      };
    })),
  ]);
}
