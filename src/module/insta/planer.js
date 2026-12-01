// Planer (Muster C, 01.12.2026): offene Posts als Aufklapp-Zeilen (Datum im Plättchen, Pille = Status), aufgeklappt:
// Hook, Knopf „gefilmt“ (Idee ↔ Gefilmt), „Öffnen ›“. Darunter „Gepostet“ (neueste zuerst, Pille = Interaktion,
// aufgeklappt Zahlen), ab 3 Posts Rest im Balken „N weitere ▾“. Auf-Zustand bleibt beim Neuzeichnen.
import { el } from '../../ui/dom.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { symbol } from '../../ui/symbol.js';
import { klappZeile, DM } from '../../ui/zeile.js';
import { STATUS, ARTEN, label, rate, speicherePost } from './data.js';
import { oeffnePost } from './post.js';

const auf = new Set();
const zahl = new Intl.NumberFormat('de-DE');
const knopf = (text, click, klasse = 'tue__oeffnen') => el('button', { class: klasse, text, attrs: { type: 'button' }, on: { click } });

function postZeile(p, neu) {
  const r = rate(p.zahlen);
  const z = p.zahlen || {};
  const gepostet = p.status === 'gepostet';
  return klappZeile({
    ico: p.datum ? DM(p.datum) : symbol('insta'), titel: p.titel || 'Ohne Titel',
    sub: [label(ARTEN, p.art), gepostet ? z.aufrufe != null && `${zahl.format(z.aufrufe)} Aufrufe` : p.hook].filter(Boolean).join(' · '),
    rechts: gepostet ? r : label(STATUS, p.status), auf: auf.has(p.id),
    onKlapp: () => { auf[auf.has(p.id) ? 'delete' : 'add'](p.id); neu(); },
    detail: [
      gepostet && Object.keys(z).length > 0 && el('div', { class: 'tue__zahlen' }, [['aufrufe', 'Aufrufe'], ['likes', 'Likes']]
        .map(([k, t]) => el('span', { class: 'tue__zahl' }, [el('b', { text: z[k] != null ? zahl.format(z[k]) : '–' }), t]))
        .concat(el('span', { class: 'tue__zahl' }, [el('b', { text: r || '–' }), 'Interaktion']))),
      !gepostet && p.hook && el('p', { class: 'insta-planer__hook', text: p.hook }),
      ['idee', 'arbeit'].includes(p.status) && knopf(p.status === 'arbeit' ? '✓ Gefilmt' : 'Als gefilmt markieren',
        () => speicherePost(p, { status: p.status === 'arbeit' ? 'idee' : 'arbeit' }), `insta-gefilmt${p.status === 'arbeit' ? ' insta-gefilmt--ja' : ''}`),
      knopf('Öffnen ›', () => oeffnePost(p.id)),
    ].filter(Boolean),
  });
}

export function planer(posts, neu) {
  if (!posts.length) return el('p', { class: 'app__note', text: 'Noch keine Posts.' });
  const titel = (a, b) => (a.titel || '').localeCompare(b.titel || '', 'de', { numeric: true });
  const offen = posts.filter((p) => p.status !== 'gepostet').sort((a, b) => (a.datum || '9999').localeCompare(b.datum || '9999') || titel(a, b));
  const fertig = posts.filter((p) => p.status === 'gepostet').sort((a, b) => (b.datum || '').localeCompare(a.datum || '') || titel(b, a));
  const alle = auf.has('gepostet');
  const karte = (t, n, liste, extra) => el('section', { class: 'card tzeilen-karte insta-gruppe' }, [abschnitt({ titel: t, zahl: n, tag: 'h3' }), ...liste.map((p) => postZeile(p, neu)), extra]);
  return [
    offen.length > 0 && karte('Planer', offen.length, offen),
    fertig.length > 0 && karte('Gepostet', fertig.length, alle ? fertig : fertig.slice(0, 3), fertig.length > 3 && knopf(alle ? 'Weniger ▴' : `${fertig.length - 3} weitere ▾`,
      () => { auf[alle ? 'delete' : 'add']('gepostet'); neu(); }, 'tmehr')),
  ].filter(Boolean);
}
