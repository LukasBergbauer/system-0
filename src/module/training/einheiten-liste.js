// Tab „Einheiten“ (Muster 1C, 01.12.2026): Heute-Band oben, darunter alle Einheiten wie in der Plan-Ansicht
// (Datum links, Status-Kreis rechts, antippen schaltet um). Plan-Einheiten des aktiven Plans bis heute ohne Einheit
// stehen mit drin (verpasst blass + durchgestrichen); die von heute stehen nur im Band.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { ARTEN, tagISO, gruppen } from './daten.js';
import { absolviert } from './rechnen.js';
import { planTag, planStatus, planFuerTag, umschalten, umschalteEinheit } from './plan-daten.js';
import { namenText } from './plaene.js';
import { heuteBand, zeile } from './start.js';

const artLabel = (id) => ARTEN.find((a) => a.id === id)?.label ?? 'Training';

// Einheiten + fehlende Plan-Einheiten, neueste zuerst: [{ tag, e } | { tag, pe }]
function eintraege({ einheiten, plaene, planEinheiten }) {
  const heute = tagISO(), aktiv = plaene.find((p) => p.aktiv);
  const fehlt = aktiv ? planEinheiten.filter((pe) => pe.plan_id === aktiv.id && planTag(pe) <= heute
    && !einheiten.some((e) => e.plan_einheit_id === pe.id && e.datum === planTag(pe))) : [];
  return [...einheiten.map((e) => ({ tag: e.datum, e })), ...fehlt.map((pe) => ({ tag: planTag(pe), pe }))]
    .sort((a, b) => b.tag.localeCompare(a.tag));
}

const statusVon = (x, einheiten) => (x.pe ? planStatus(x.pe, einheiten)
  : absolviert(x.e) ? 'ja' : x.e.absolviert === false || x.e.datum < tagISO() ? 'nein' : 'offen');

function eintrag(x, { daten, oeffne }) {
  const st = statusVon(x, daten.einheiten);
  const { e } = x;
  const pe = x.pe || (e.plan_einheit_id && daten.planEinheiten.find((p) => p.id === e.plan_einheit_id));
  const namen = (e && gruppen(e).map((g) => daten.uebungen.get(g.uebung_id)?.name).filter(Boolean).join(', ')) || (pe ? namenText(pe, daten.uebungen) : '');
  const sub = st === 'nein' ? 'nicht absolviert'
    : [namen, e?.dauer && `${e.dauer} min`, e?.gefuehl && `Gefühl ${e.gefuehl}/5`].filter(Boolean).join(' · ') || 'keine Übungen';
  return zeile({
    tag: x.tag, sub, status: st,
    titel: (e ? e.titel || artLabel(e.art) : pe.titel) || 'Einheit',
    onOpen: () => (e ? oeffne('einheit', e.id) : oeffne('plan-einheit', pe.id)),
    onStatus: () => (e ? umschalteEinheit(e) : umschalten(pe, daten.einheiten)),
  });
}

export function einheitenListe(hilfen) {
  const { daten, neu } = hilfen;
  const heute = new Set(planFuerTag(daten).map((pe) => pe.id));
  const alle = eintraege(daten).filter((x) => !(x.tag === tagISO() && heute.has(x.pe?.id ?? x.e.plan_einheit_id)));
  return [heuteBand(hilfen), el('div', { class: 'card training__liste' }, [
    alle.length ? el('div', { class: 'tzeilen' }, alle.map((x) => eintrag(x, hilfen))) : el('p', { class: 'app__note', text: 'Noch keine Einheit eingetragen.' }),
    button({ text: '+ Freies Training', variant: 'ghost', onClick: neu }),
  ])];
}
