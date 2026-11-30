// Eingabe-Bausteine für die Finanz-Fenster: Betrag (deutsches Komma), Datum, Konto-Auswahl.
import { el } from '../../ui/dom.js';
import { input } from '../../ui/input.js';
import { KONTO_ARTEN } from './data.js';

// „1.234,50 €“ → 1234.5; leer → null; Unsinn → NaN.
export function leseZahl(text) {
  const t = String(text).replace(/\s|€|%/g, '');
  if (!t) return null;
  return Number(t.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
}
const zeigeZahl = (wert) => (wert == null || wert === '' ? '' : String(Number(wert)).replace('.', ','));

export function zahlFeld(label, wert, placeholder = '0') {
  const box = input({ label, placeholder, value: zeigeZahl(wert) });
  const feld = box.querySelector('input');
  feld.inputMode = 'decimal';
  box.wert = () => leseZahl(feld.value);
  box.fokus = () => feld.focus();
  return box;
}

export function datumFeld(label, wert) {
  const box = input({ label, type: 'date', value: wert || '' });
  box.wert = () => box.querySelector('input').value || null;
  return box;
}

export function textFeld(label, wert, placeholder = '') {
  const box = input({ label, placeholder, value: wert || '' });
  box.wert = () => box.querySelector('input').value.trim();
  box.fokus = () => box.querySelector('input').focus();
  return box;
}

let nr = 0;
export function kontoWahl(konten, gewaehlt, label = 'Konto oder Bar') {
  const id = `fin-konto-${++nr}`;
  const art = (k) => KONTO_ARTEN.find((a) => a.id === k.art)?.label;
  const wahl = el('select', { class: 'field__input', attrs: { id } }, [
    el('option', { text: '– kein Konto –', attrs: { value: '' } }),
    ...konten.map((k) => el('option', { text: `${k.name || art(k)}${k.name && art(k) ? ` (${art(k)})` : ''}`, attrs: { value: k.id } })),
  ]);
  wahl.value = konten.some((k) => k.id === gewaehlt) ? gewaehlt : '';
  const box = el('div', { class: 'field' }, [el('label', { class: 'field__label', text: label, attrs: { for: id } }), wahl]);
  box.wert = () => wahl.value || null;
  box.label = (t) => { box.querySelector('label').textContent = t; };
  return box;
}

export const kontoName = (konten, id) => {
  const k = konten.find((x) => x.id === id);
  return k ? k.name || KONTO_ARTEN.find((a) => a.id === k.art)?.label : '';
};

// Zwei Felder nebeneinander (z. B. Ab / Bis).
export const paar = (a, b) => el('div', { class: 'fin-paar' }, [a, b]);
