// „Erledigt“ unten: schmaler Balken zum Aufklappen, darunter die Zeilen in einer Karte.
// Kreis wieder leeren = To-do ist wieder offen. Erledigte älter als 30 Tage erst nach „Ältere zeigen“.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { mehrBalken } from './gruppen.js';

// zeilen: fertige Zeilen; offen/umschalten: Zustand liegt in der Ansicht, damit er beim Neuzeichnen erhalten bleibt.
export function erledigtAbschnitt({ zeilen, gesamt, aeltere, aeltereZeigen, offen, umschalten }) {
  if (!gesamt) return null;
  return [
    mehrBalken(offen ? 'Erledigt ausblenden ▴' : `${gesamt} erledigt ▾`, offen, umschalten),
    offen && zeilen.length > 0 && el('section', { class: 'card tzeilen-karte' }, [el('div', { class: 'tzeilen' }, zeilen)]),
    offen && aeltere > 0 && el('div', { class: 'app__row' }, button({ text: `Ältere zeigen (${aeltere})`, variant: 'ghost', onClick: aeltereZeigen })),
  ];
}
