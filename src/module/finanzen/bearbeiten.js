// Modal „Posten“: Art (Einnahme / Ausgabe / Kredit), Name, Betrag pro Monat, Löschen. p = null → neuer Posten.
import { modal } from '../../ui/modal.js';
import { button } from '../../ui/button.js';
import { input } from '../../ui/input.js';
import { segment } from '../../ui/segment.js';
import { ARTEN, speichere, loesche } from './data.js';

export function oeffnePosten(p, startArt = 'ausgabe') {
  let art = p?.art || startArt;
  const titel = input({ label: 'Name', placeholder: 'z. B. Miete', value: p?.titel || '' });
  const betrag = input({ label: 'Betrag pro Monat (€)', type: 'text', placeholder: '0', value: p ? String(p.betrag).replace('.', ',') : '' });
  const feld = betrag.querySelector('input');
  feld.inputMode = 'decimal';

  const m = modal({
    title: p ? 'Posten' : 'Neuer Posten',
    content: [
      segment({ items: ARTEN.map((a) => ({ id: a.id, label: a.label })), active: art, onChange: (id) => { art = id; } }),
      titel, betrag,
    ],
    actions: [
      p && button({ text: 'Löschen', variant: 'ghost', onClick: async () => { await loesche(p); m.close(); } }),
      button({ text: 'Abbrechen', variant: 'ghost', onClick: () => m.close() }),
      button({ text: 'Speichern', variant: 'primary', onClick: speichern }),
    ].filter(Boolean),
  });

  async function speichern() {
    const name = titel.querySelector('input').value.trim();
    const zahl = Number(feld.value.replace(/\s|€/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
    if (!name) return titel.querySelector('input').focus();
    if (!Number.isFinite(zahl) || zahl < 0 || feld.value.trim() === '') return feld.focus();
    await speichere({ ...(p ? { id: p.id } : {}), titel: name, art, betrag: Math.round(zahl * 100) / 100 });
    m.close();
  }

  m.element.addEventListener('close', () => m.element.remove());
  m.open();
}
