// Ansicht „Physio“ (Muster „Pfad + Als Nächstes“, 01.12.2026; Kosmos entfällt). Fortführung zuerst:
// dunkles Band „Dein Pfad“ (zuletzt gegangene Punkte, „Weiter ›“), darunter „Als Nächstes“ (verknüpfte Punkte, die im Pfad
// noch fehlen), Suche, Bereiche als Kacheln mit Anzahl (→ tiefe.js), schmaler Balken für Lernzettel/Notizen/Lücken.
// Punkte öffnen sich im Overlay (overlay.js → punkt.js); dort weiterhangeln. Pfad = Einstellung `physio_pfad`.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { kacheln, kachel } from '../../ui/kachel.js';
import { symbol } from '../../ui/symbol.js';
import { zeile, pille } from '../../ui/zeile.js';
import { on } from '../../core/events.js';
import { getSetting } from '../../core/einstellungen.js';
import { zusatzNehmen } from '../../core/router.js';
import { oeffneMindmap } from './overlay.js';
import { EINTRAEGE, LINKS, ladeEintraege, ladeLinks, nachbarn } from './daten.js';
import { ARTEN, ladeArten, art } from './arten.js';
import { kuerzel } from './punkt.js';
import { oeffneTiefe } from './tiefe.js';
import { oeffneBereiche } from './bereiche.js';
import { oeffneDatenbank } from './datenbank.js';
import { NOTIZEN, ladeNotizen, oeffneNotizen } from './notizen.js';
import { anzahlLuecken, oeffneLuecken } from './luecken.js';
import { schwebeNotiz, schwebeGemerkte } from './schwebend.js';

const TAG = 864e5;
function wann(iso) {
  const tage = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / TAG);
  return tage <= 0 ? 'heute' : tage === 1 ? 'gestern' : new Date(iso).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
}

// Vorschläge: Nachbarn des letzten Punkts zuerst, dann der davor; nur was noch nicht im Pfad ist.
function alsNaechstes(pfad, eintraege, links) {
  const da = new Map(eintraege.map((e) => [e.id, e]));
  const liste = [];
  for (const id of [...pfad].reverse()) {
    for (const e of nachbarn(id, eintraege, links)) {
      if (!pfad.includes(e.id) && !liste.some((x) => x.e.id === e.id)) liste.push({ e, ueber: da.get(id) });
    }
  }
  return liste.slice(0, 4);
}

export function physioAnsicht({ signal }) {
  const box = el('div', { class: 'ph-start' });
  let mehrAuf = false;
  let stand = 0;
  const oeffne = (id, knopf, pfad) => oeffneMindmap({ ausKnopf: knopf, signal, mitteId: id, pfad });
  // Zusatz von außen (z. B. Heute/Suche): 'mindmap' oder 'neu' öffnet die Suche (dort „+ Neuer Punkt“), sonst die id eines Punkts
  const zusatz = zusatzNehmen();
  if (zusatz) requestAnimationFrame(() => oeffneMindmap({ signal, mitteId: ['mindmap', 'neu'].includes(zusatz) ? null : zusatz }));
  schwebeGemerkte(signal);

  async function zeichne() {
    const nr = ++stand;
    const [eintraege, links, gemerkt, notizen] = await Promise.all([ladeEintraege(), ladeLinks(), getSetting('physio_pfad'), ladeNotizen(), ladeArten()]);
    if (nr !== stand || signal.aborted) return;
    const da = new Map(eintraege.map((e) => [e.id, e]));
    const pfad = (gemerkt?.ids || []).filter((id) => da.has(id));
    const letzter = da.get(pfad.at(-1));
    const vorschlaege = alsNaechstes(pfad, eintraege, links);

    const band = letzter && el('section', { class: 'card tband' }, [
      el('span', { class: 'tband__label', text: `Dein Pfad · ${wann(gemerkt.zeit)}` }),
      el('div', { class: 'ph-pfad ph-pfad--band' }, pfad.map((id) => el('span', { text: da.get(id).titel }))),
      el('div', { class: 'tband__fuss' }, [el('small', { text: `${letzter.titel} · ${art(letzter.art).name}` }),
        el('button', { class: 'tband__start', text: 'Weiter ›', attrs: { type: 'button' }, on: { click: (ev) => oeffne(letzter.id, ev.currentTarget, pfad) } })]),
    ]);
    const vorschlag = ({ e, ueber }) => {
      const weg = [...pfad.slice(0, pfad.indexOf(ueber.id) + 1), e.id];
      const z = zeile({ ico: kuerzel(e), titel: e.titel, sub: `über ${ueber.titel}`, start: pille(art(e.art).name), onOpen: () => oeffne(e.id, z, weg) });
      return z;
    };
    const extra = (ico, titel, sub, wert, auf) => { const z = zeile({ ico, titel, sub, wert, onOpen: () => auf(z) }); return z; };
    const nLuecken = anzahlLuecken(eintraege, links);

    box.replaceChildren(...[
      band,
      vorschlaege.length > 0 && abschnitt({ titel: 'Als Nächstes', zahl: vorschlaege.length, tag: 'h3' }),
      vorschlaege.length > 0 && el('section', { class: 'card tzeilen-karte' }, [el('div', { class: 'tzeilen' }, vorschlaege.map(vorschlag))]),
      el('button', { class: 'field__input ph-suche', attrs: { type: 'button', 'data-mm-start': '' }, on: { click: (ev) => oeffneMindmap({ ausKnopf: ev.currentTarget, signal }) } },
        [symbol('suche'), letzter ? 'Physio durchsuchen …' : 'Suchen oder ersten Punkt anlegen …']),
      abschnitt({ titel: 'Bereiche', zahl: ARTEN.length, symbol: 'physio', tag: 'h3' }),
      kacheln(ARTEN.map((a) => kachel({ titel: a.mehrzahl, wert: String(eintraege.filter((e) => e.art === a.id).length),
        onClick: (ev) => oeffneTiefe({ art: a.id, ausBubble: ev.currentTarget, eintraege: () => eintraege, signal }) }))),
      el('button', { class: 'tmehr', attrs: { type: 'button', 'aria-expanded': String(mehrAuf) },
        text: `Lernzettel · Notizen ${notizen.length} · Lücken ${nLuecken} ${mehrAuf ? '▴' : '▾'}`, on: { click: () => { mehrAuf = !mehrAuf; zeichne(); } } }),
      mehrAuf && el('section', { class: 'card tzeilen-karte' }, [el('div', { class: 'tzeilen' }, [
        extra(symbol('buecher'), 'Lernzettel', 'Datenbank', null, (z) => oeffneDatenbank({ ausBubble: z, signal })),
        extra('✎', 'Notizen', 'schnell notieren', String(notizen.length), (z) => oeffneNotizen({ ausBubble: z, signal, schweben: (n) => schwebeNotiz(n, signal) })),
        extra('?', 'Lücken', 'ohne Verknüpfung, ohne Inhalt', String(nLuecken), (z) => oeffneLuecken({ ausBubble: z, eintraege, links, hin: (id) => oeffne(id), signal })),
      ])]),
      el('div', { class: 'ph-knoepfe' }, [
        button({ text: '+ Neuer Punkt', variant: 'ghost', onClick: () => oeffneMindmap({ signal }) }),
        button({ text: 'Bereiche bearbeiten', variant: 'ghost', onClick: () => oeffneBereiche({ ausBubble: box, eintraege: () => eintraege, signal }) }),
      ]),
    ].filter(Boolean));
  }

  on('daten', ({ table }) => {
    if ([EINTRAEGE, LINKS, NOTIZEN, 'einstellungen'].includes(table)) zeichne();
  }, { signal });
  zeichne();
  return box;
}
