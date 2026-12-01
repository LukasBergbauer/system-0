// Seite „Plan“ (Muster 3B, 01.12.2026): großer Name mit Knopf „Bearbeiten“ (Name, Aktiv, Löschen nur dann sichtbar),
// darunter „Aktiv“-Pille, „x von y absolviert · noch n Tage“, Balken in Stücken. Jede Einheit eine eigene Karte
// (Datum, Titel, rechts Status-Kreis; heute dunkel mit Start). Datierte Einheiten absteigend: oben morgen, dann heute,
// darunter Vergangenes; alles nach morgen steckt in einem schmalen Balken zum Aufklappen (merk.planSpaeter).
// Wochen-Einheiten nach Tag Mo–So mit „+ Einheit“.
import { abschnitt } from '../../ui/abschnitt.js';
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { input } from '../../ui/input.js';
import { checkbox } from '../../ui/checkbox.js';
import { aendere, tagISO } from './daten.js';
import { PLAENE, TAGE, setzeAktiv, loeschePlan, neuePlanEinheit, giltAm, planStatus, planTag, umschalten } from './plan-daten.js';
import { namenText, fortschritt, stueckBalken } from './plaene.js';
import { datumText } from './rechnen.js';
import { zeile, DM } from '../../ui/zeile.js';

export function planSeite(id, { daten, zurueck, oeffne, starte, merk, neuZeichnen }) {
  const plan = daten.plaene.find((p) => p.id === id);
  if (!plan) return el('p', { class: 'app__note', text: 'Diesen Plan gibt es nicht mehr.' });
  const bearbeiten = merk.planBearbeiten === id;
  const umschaltenBearbeiten = () => { merk.planBearbeiten = bearbeiten ? null : id; neuZeichnen(); };

  const m = new Date();
  m.setDate(m.getDate() + 1);
  const morgen = tagISO(m);
  const karte = (pe) => {
    const st = planStatus(pe, daten.einheiten), jetzt = giltAm(pe);
    return zeile({
      tag: planTag(pe), status: st, klasse: `tzeile--karte${jetzt ? ' tzeile--heute' : ''}`,
      titel: pe.titel || 'Einheit',
      sub: [jetzt ? 'Heute' : pe.datum === morgen ? 'Morgen' : pe.datum && datumText(pe.datum), namenText(pe, daten.uebungen) || 'keine Übungen'].filter(Boolean).join(' · '),
      start: jetzt && st !== 'ja' && el('button', { class: 'tband__start', text: '▶ Start', attrs: { type: 'button' }, on: { click: () => starte(pe) } }),
      onOpen: () => oeffne('plan-einheit', pe.id),
      onStatus: () => umschalten(pe, daten.einheiten),
    });
  };

  // Einheiten mit Datum als eine Folge von Karten; Wochentage nur, wenn es Wochen-Einheiten gibt.
  const alle = daten.planEinheiten.filter((pe) => pe.plan_id === id);
  const datiert = alle.filter((pe) => pe.datum).sort((a, b) => a.datum.localeCompare(b.datum) || a.reihenfolge - b.reihenfolge);
  const tage = datiert.length && alle.every((pe) => pe.datum) ? [] : TAGE.map((tag, i) => {
    const pes = alle.filter((pe) => !pe.datum && pe.wochentag === i + 1);
    return el('section', { class: 'training__tag' }, [
      el('div', { class: 'training__tag-kopf' }, [
        abschnitt({ titel: tag, tag: 'h3' }),
        button({ text: '+ Einheit', variant: 'ghost', onClick: async () => oeffne('plan-einheit', (await neuePlanEinheit(id, i + 1)).id) }),
      ]),
      pes.length ? el('div', { class: 'tkarten' }, pes.map(karte)) : el('p', { class: 'training__zuletzt', text: 'Ruhetag' }),
    ]);
  });

  // Datierte: morgen ganz oben, dann heute, darunter Vergangenes; Späteres eingeklappt im schmalen Balken.
  const offen = merk.planSpaeter === id;
  const ab = [...datiert].reverse(), spaeter = ab.filter((pe) => pe.datum > morgen);
  const folge = datiert.length > 0 && el('div', { class: 'tkarten' }, [
    spaeter.length > 0 && el('button', {
      class: 'tmehr', attrs: { type: 'button', 'aria-expanded': String(offen) },
      text: offen ? 'Spätere ausblenden ▴' : `${spaeter.length} weitere ${spaeter.length === 1 ? 'Einheit' : 'Einheiten'} bis ${DM(spaeter[0].datum)} ▾`,
      on: { click: () => { merk.planSpaeter = offen ? null : id; neuZeichnen(); } },
    }),
    ...(offen ? spaeter : []).map(karte),
    ...ab.filter((pe) => pe.datum <= morgen).map(karte),
  ]);

  async function loeschen() {
    if (!confirm('Diesen Plan löschen?')) return;
    await loeschePlan(plan, daten.planEinheiten);
    zurueck();
  }

  const name = input({ label: 'Name', value: plan.name, placeholder: 'z. B. Hyrox Grundlage' });
  name.querySelector('input').addEventListener('change', (ev) => aendere(PLAENE, { id, name: ev.target.value.trim() }));
  const f = fortschritt(alle, daten.einheiten);

  return el('div', { class: 'training__seite' }, [
    button({ text: '‹ Training', variant: 'ghost', onClick: zurueck }),
    el('div', { class: 'tplankopf' }, [
      el('h2', { class: 'tplankopf__titel', text: plan.name || 'Plan' }),
      el('button', { class: 'tplankopf__edit', text: bearbeiten ? 'Fertig' : '✎ Bearbeiten', attrs: { type: 'button' }, on: { click: umschaltenBearbeiten } }),
    ]),
    bearbeiten && el('section', { class: 'card training__kopf' }, [
      name,
      checkbox({ label: 'Aktiv (gilt für Heute)', checked: plan.aktiv, onChange: (an) => setzeAktiv(plan, an, daten.plaene) }),
      button({ text: 'Plan löschen', variant: 'ghost', onClick: loeschen }),
    ]),
    el('div', { class: 'tplankopf__meta' }, [
      el('span', { class: `tplankopf__pille${plan.aktiv ? '' : ' tplankopf__pille--aus'}`, text: plan.aktiv ? 'Aktiv' : 'Nicht aktiv' }),
      f.basis.length > 0 && el('span', { text: [`${f.ja} von ${f.basis.length} absolviert${f.datiert ? '' : ' diese Woche'}`, f.rest].filter(Boolean).join(' · ') }),
    ]),
    f.basis.length > 0 && stueckBalken(f),
    folge,
    ...tage,
  ]);
}
