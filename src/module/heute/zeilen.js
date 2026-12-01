// Heute: Listen nach den Listen-Kriterien (Muster B, 01.12.2026). Das Nächste offene als dunkle Karte oben,
// übrige offene als Zeilen, Erledigtes unten. eintraege = Optionen für ui/zeile.js (status 'ja' = erledigt).
import { el } from '../../ui/dom.js';
import { zeile } from '../../ui/zeile.js';

// opt.oben: Eintrag für die dunkle Karte (null = keine), sonst der erste offene.
export function zeilenListe(eintraege, opt = {}) {
  const offen = eintraege.filter((e) => e.status !== 'ja');
  const fertig = eintraege.filter((e) => e.status === 'ja');
  const oben = 'oben' in opt ? opt.oben : offen[0];
  const rest = offen.filter((e) => e !== oben);
  return el('div', { class: 'tzeilen heute-zeilen' }, [
    oben && el('div', { class: 'tkarten' }, [zeile({ ...oben, ...oben.oben, klasse: 'tzeile--karte tzeile--heute' })]),
    ...[...rest, ...fertig].map((e) => zeile(e)),
  ]);
}

// Knopf in der dunklen Karte (Start, Ansehen)
export const startKnopf = (text, onClick) => el('button', { class: 'tband__start', text, attrs: { type: 'button' },
  on: { click: (ev) => { ev.stopPropagation(); onClick(); } } });
