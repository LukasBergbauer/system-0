// Punkt-Ansicht im Physio-Overlay (Muster „Pfad + Als Nächstes“, 01.12.2026; ersetzt die Kugel-Karte).
// Oben der Pfad (antippen = dorthin zurück), großer Name mit Art und „✎ Bearbeiten“, Kurzbeschreibung.
// „Weiter zu“: verknüpfte Punkte, die noch nicht im Pfad sind (antippen = weiterhangeln); schon Gesehene eingeklappt.
// Zeile lange drücken / Rechtsklick → Verknüpfung bearbeiten (Notiz, lösen; verbindung.js).
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { zeile } from '../../ui/zeile.js';
import { ARTEN, art } from './arten.js';
import { nachbarn, linkNotiz } from './daten.js';
import { oeffneVerbindung } from './verbindung.js';

export const kuerzel = (e) => art(e.art).name.slice(0, 2);
const rang = (e) => { const i = ARTEN.findIndex((a) => a.id === e.art); return i < 0 ? 99 : i; };

// Langes Drücken (iPhone) bzw. Rechtsklick (Mac); der Klick danach zählt nicht als Antippen.
function langDruecken(knopf, ausloesen) {
  let timer = null, start = null, gerade = false;
  const stopp = () => { clearTimeout(timer); timer = null; };
  knopf.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY };
    timer = setTimeout(() => { gerade = true; ausloesen(); }, 550);
  });
  knopf.addEventListener('pointermove', (e) => { if (timer && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) stopp(); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) knopf.addEventListener(t, stopp);
  knopf.addEventListener('contextmenu', (e) => { e.preventDefault(); stopp(); if (!gerade) ausloesen(); });
  knopf.addEventListener('click', (e) => { if (gerade) { gerade = false; e.stopPropagation(); } }, true);
}

export function pfadLeiste(pfad, eintraege, gehe) {
  return el('nav', { class: 'ph-pfad', attrs: { 'aria-label': 'Pfad' } }, pfad.map((id, i) => {
    const jetzt = i === pfad.length - 1;
    return el('button', { class: `ph-pfad__schritt${jetzt ? ' ph-pfad__schritt--jetzt' : ''}`, text: eintraege.find((e) => e.id === id)?.titel ?? '…',
      attrs: { type: 'button', ...(jetzt ? { 'aria-current': 'step' } : {}) }, on: { click: () => !jetzt && gehe(i) } });
  }));
}

export function punktAnsicht({ mitte, stand, pfad, waehle, gehePfad, bearbeiten, verknuepfen }) {
  const { eintraege, links } = stand;
  const alle = nachbarn(mitte.id, eintraege, links).sort((a, b) => rang(a) - rang(b));
  const neu = alle.filter((e) => !pfad.includes(e.id));
  const gesehen = alle.filter((e) => pfad.includes(e.id));
  const reihe = (e) => {
    const z = zeile({ ico: kuerzel(e), titel: e.titel, sub: linkNotiz(links, mitte.id, e.id) || [art(e.art).name, e.kurz].filter(Boolean).join(' · '),
      onOpen: () => waehle(e.id), start: el('span', { class: 'tue__pfeil', text: '›', attrs: { 'aria-hidden': 'true' } }) });
    langDruecken(z, () => oeffneVerbindung({ a: mitte, b: e, links }));
    return z;
  };
  const karte = (liste) => el('section', { class: 'card tzeilen-karte' }, [el('div', { class: 'tzeilen' }, liste.map(reihe))]);

  const gesehenBox = el('div', { class: 'ph-gesehen' });
  const mehr = gesehen.length > 0 && el('button', { class: 'tmehr', attrs: { type: 'button', 'aria-expanded': 'false' },
    text: `Schon gesehen: ${gesehen.map((e) => e.titel).join(', ')} ▾`,
    on: { click: () => { const auf = !gesehenBox.firstChild; gesehenBox.replaceChildren(...(auf ? [karte(gesehen)] : [])); mehr.setAttribute('aria-expanded', String(auf)); } } });

  return el('div', { class: 'ph-punkt' }, [
    pfad.length > 1 && pfadLeiste(pfad, eintraege, gehePfad),
    el('div', { class: 'ph-kopf' }, [
      el('span', { class: 'label', text: art(mitte.art).name }),
      el('div', { class: 'ph-kopf__zeile' }, [el('h2', { class: 'ph-kopf__titel', text: mitte.titel }), button({ text: '✎ Bearbeiten', variant: 'ghost', onClick: bearbeiten })]),
      mitte.kurz && el('p', { class: 'ph-kopf__kurz', text: mitte.kurz }),
    ]),
    abschnitt({ titel: 'Weiter zu', zahl: neu.length, tag: 'h3' }),
    neu.length ? karte(neu) : el('p', { class: 'app__note', text: alle.length ? 'Alles Verknüpfte schon gesehen.' : 'Noch nichts verknüpft.' }),
    mehr, gesehenBox,
    button({ text: '+ Verknüpfen', variant: 'ghost', onClick: verknuepfen }),
  ]);
}
