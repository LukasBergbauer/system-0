// Seite „Plan“: Name, Schalter „Aktiv“, Mo–So mit ihren Einheiten (antippen → Plan-Einheit, „Start“ nur am eigenen Tag), „+ Einheit“ je Tag.
// Name speichert beim Verlassen des Felds; Neuzeichnen nur nach Anlegen (neuZeichnen).
import { abschnitt } from '../../ui/abschnitt.js';
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { input } from '../../ui/input.js';
import { checkbox } from '../../ui/checkbox.js';
import { list } from '../../ui/list.js';
import { aendere } from './daten.js';
import { PLAENE, TAGE, setzeAktiv, loeschePlan, neuePlanEinheit, giltAm } from './plan-daten.js';
import { namenText } from './plaene.js';
import { datumText } from './rechnen.js';

export function planSeite(id, { daten, zurueck, oeffne, starte }) {
  const plan = daten.plaene.find((p) => p.id === id);
  if (!plan) return el('p', { class: 'app__note', text: 'Diesen Plan gibt es nicht mehr.' });

  const name = input({ label: 'Name', value: plan.name, placeholder: 'z. B. Hyrox Grundlage' });
  name.querySelector('input').addEventListener('change', (ev) => aendere(PLAENE, { id, name: ev.target.value.trim() }));

  const zeile = (pe) => el('li', { class: 'list__row' }, el('div', { class: 'list__inner training__plan-zeile' }, [
    el('button', { class: 'list__text training__plan-link', attrs: { type: 'button' }, on: { click: () => oeffne('plan-einheit', pe.id) } }, [
      el('span', { class: 'list__title', text: pe.titel || 'Einheit' }),
      el('span', { class: 'list__sub', text: [pe.datum && datumText(pe.datum), namenText(pe, daten.uebungen) || 'keine Übungen'].filter(Boolean).join(' · ') }),
    ]),
    button({ text: 'Start', variant: 'primary', disabled: !giltAm(pe), onClick: () => starte(pe) }),
  ]));

  // Einheiten mit Datum (z. B. Wettkampf-Vorbereitung) als eigene Liste; Wochentage nur, wenn es Wochen-Einheiten gibt.
  const alle = daten.planEinheiten.filter((pe) => pe.plan_id === id);
  const datiert = alle.filter((pe) => pe.datum).sort((a, b) => a.datum.localeCompare(b.datum) || a.reihenfolge - b.reihenfolge);
  const nachDatum = datiert.length > 0 && el('section', { class: 'card training__tag' }, [
    abschnitt({ titel: 'Nach Datum', tag: 'h3' }), list(datiert.map(zeile)),
  ]);
  const tage = datiert.length && alle.every((pe) => pe.datum) ? [] : TAGE.map((tag, i) => {
    const pes = alle.filter((pe) => !pe.datum && pe.wochentag === i + 1);
    return el('section', { class: 'card training__tag' }, [
      el('div', { class: 'training__tag-kopf' }, [
        abschnitt({ titel: tag, tag: 'h3' }),
        button({ text: '+ Einheit', variant: 'ghost', onClick: async () => oeffne('plan-einheit', (await neuePlanEinheit(id, i + 1)).id) }),
      ]),
      pes.length ? list(pes.map(zeile)) : el('p', { class: 'training__zuletzt', text: 'Ruhetag' }),
    ]);
  });

  async function loeschen() {
    if (!confirm('Diesen Plan löschen?')) return;
    await loeschePlan(plan, daten.planEinheiten);
    zurueck();
  }

  return el('div', { class: 'training__seite' }, [
    button({ text: '‹ Training', variant: 'ghost', onClick: zurueck }),
    el('section', { class: 'card training__kopf' }, [
      name,
      checkbox({ label: 'Aktiv (gilt für Heute)', checked: plan.aktiv, onChange: (an) => setzeAktiv(plan, an, daten.plaene) }),
    ]),
    nachDatum,
    ...tage,
    button({ text: 'Plan löschen', variant: 'ghost', onClick: loeschen }),
  ]);
}
