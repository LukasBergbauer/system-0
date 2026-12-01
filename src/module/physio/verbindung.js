// Verknüpfung bearbeiten (Punkt-Ansicht: Zeile lange drücken / Rechtsklick): Fenster „A – B“ mit Notiz zur Verknüpfung
// (z. B. „häufigste Ursache“, steht als Unterzeile in der Liste) und „Lösen“. Notiz speichert beim Schließen.
// Als Modal, damit es über dem Overlay liegt.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { modal } from '../../ui/modal.js';
import { loese, setzeLinkNotiz, linkNotiz } from './daten.js';

export function oeffneVerbindung({ a, b, links }) {
  const alt = linkNotiz(links, a.id, b.id);
  const feld = el('input', { class: 'field__input', attrs: { placeholder: 'Notiz, z. B. häufigste Ursache', 'aria-label': 'Notiz zur Verknüpfung' } });
  feld.value = alt;
  let geloest = false;
  const m = modal({
    title: `${a.titel} – ${b.titel}`,
    content: [feld],
    actions: [
      button({ text: 'Lösen', variant: 'ghost', onClick: async () => {
        if (!confirm(`Verknüpfung lösen?\n\n${a.titel} – ${b.titel}`)) return;
        geloest = true;
        await loese(a.id, b.id);
        m.close();
      } }),
      button({ text: 'Fertig', variant: 'primary', onClick: () => m.close() }),
    ],
  });
  m.element.addEventListener('close', () => {
    if (!geloest && feld.value.trim() !== alt) setzeLinkNotiz(a.id, b.id, feld.value.trim());
    m.element.remove();
  });
  m.element.addEventListener('keydown', (e) => e.key === 'Enter' && m.close());
  m.open();
}
