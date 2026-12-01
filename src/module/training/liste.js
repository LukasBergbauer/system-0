// Startseite Training (Variante „Cockpit“, 01.12.2026): Cockpit (start.js) mit Heute, Wochenring und großem Start,
// Umschalter Einheiten | Pläne | Übungen über die ganze Breite, darunter die Liste (Zeilen mit Plättchen und Pille).
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { segment } from '../../ui/segment.js';
import { list, listRow } from '../../ui/list.js';
import { ARTEN, gruppen } from './daten.js';
import { verlauf, bestwert, zuletztText } from './rechnen.js';
import { waehleUebung } from './wahl.js';
import { plaeneListe } from './plaene.js';
import { cockpit, plaettchen, pille } from './start.js';
import { symbol } from '../../ui/symbol.js';

const karte = (...kinder) => el('div', { class: 'card training__liste' }, kinder);
const artLabel = (id) => ARTEN.find((a) => a.id === id)?.label ?? 'Training';

const TAGKURZ = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });
const KURZ = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' });

function einheitenListe({ daten, oeffne, neu }) {
  const frei = button({ text: '+ Freies Training', variant: 'ghost', onClick: neu });
  if (!daten.einheiten.length) return karte(el('p', { class: 'app__note', text: 'Noch keine Einheit eingetragen.' }), frei);
  return karte(list(daten.einheiten.map((e) => {
    const d = new Date(`${e.datum}T12:00`);
    const namen = gruppen(e).map((g) => daten.uebungen.get(g.uebung_id)?.name).filter(Boolean);
    return listRow({
      title: e.titel || artLabel(e.art),
      sub: [KURZ.format(d), namen.join(', ') || 'keine Übungen', e.dauer && `${e.dauer} min`].filter(Boolean).join(' · '),
      start: plaettchen(TAGKURZ.format(d).slice(0, 2)),
      end: e.gefuehl && pille(`${e.gefuehl}/5`),
      onClick: () => oeffne('einheit', e.id),
    });
  })), frei);
}

function uebungenListe({ daten, oeffne }) {
  const alle = [...daten.uebungen.values()].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const neu = button({ text: '+ Übung', variant: 'ghost', onClick: async () => {
    const u = await waehleUebung(daten);
    if (u) oeffne('uebung', u.id);
  } });
  if (!alle.length) return karte(el('p', { class: 'app__note', text: 'Noch keine Übungen.' }), neu);
  return karte(list(alle.map((u) => listRow({
    title: u.name,
    sub: zuletztText(u.id, daten.einheiten) || 'noch nie gemacht',
    start: plaettchen(symbol('training')),
    end: pille(bestwert(verlauf(u, daten.einheiten).flatMap((x) => x.saetze), u.messung)?.text),
    onClick: () => oeffne('uebung', u.id),
  }))), neu);
}

export function listeSeite(hilfen) {
  const { merk } = hilfen;
  const inhalt = el('div', { class: 'training__inhalt' });
  const LISTEN = { einheiten: einheitenListe, plaene: plaeneListe, uebungen: uebungenListe };
  const zeige = () => inhalt.replaceChildren(...[LISTEN[merk.tab](hilfen)].flat());
  zeige();

  return el('div', { class: 'training__seite' }, [
    cockpit(hilfen),
    segment({
      items: [{ id: 'einheiten', label: 'Einheiten' }, { id: 'plaene', label: 'Pläne' }, { id: 'uebungen', label: 'Übungen' }],
      active: merk.tab,
      onChange: (id) => { merk.tab = id; zeige(); },
    }),
    inhalt,
  ]);
}
