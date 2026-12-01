// Ansicht „Wissen-Quiz“ (Muster A, 01.12.2026): Daily als dunkles Band (Start bzw. Ergebnis, Serie), Endlos als Zeile,
// Themen nach Gruppen (Medizin, Allgemein) mit Anzahl; Pfeil › klappt Zahlen, Balken und „Runde nur mit diesem Thema ›“ auf.
// '#/quiz/daily' (von Heute) startet das Daily direkt, wenn es noch offen ist.
import { el } from '../../ui/dom.js';
import { button } from '../../ui/button.js';
import { abschnitt } from '../../ui/abschnitt.js';
import { symbol } from '../../ui/symbol.js';
import { zeile, klappZeile } from '../../ui/zeile.js';
import { on } from '../../core/events.js';
import { zusatzNehmen } from '../../core/router.js';
import { FRAGEN, ERGEBNISSE, DAILY_ANZAHL, RUNDE_ANZAHL, ladeAlles, themaName, dailyFragen, endlosFragen, dailyHeute, serie, statistik, speichereErgebnis } from './data.js';
import { starteRunde } from './runde.js';
import { oeffneImport } from './import.js';

const MEDIZIN = ['anatomie', 'muskeln', 'baender', 'physio'];
const tageText = (n) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;
const startKnopf = (text, onClick) => el('button', { class: 'tband__start', text, attrs: { type: 'button' }, on: { click: onClick } });
const quote = (s) => (s.beantwortet ? Math.round((100 * s.richtig) / s.beantwortet) : null);

function dailyBand(heute, n, daily) {
  return el('section', { class: 'card tband' }, [
    el('div', { class: 'tband__zeile' }, [
      el('span', { class: 'tband__text' }, [el('span', { class: 'tband__label', text: heute ? 'Daily · Heute geschafft' : 'Daily · Jeden Tag neu' }),
        el('b', { text: heute ? `${heute.richtig} von ${heute.gesamt} richtig` : `${DAILY_ANZAHL} Fragen · 2 Min.` })]),
      !heute && startKnopf('▶ Start', daily),
    ]),
    heute && el('div', { class: 'tstuecke' }, (heute.antworten || []).map((a) => el('i', { class: a.ok ? 'tstuecke--ja' : 'tstuecke--nein' }))),
    el('div', { class: 'tband__fuss' }, [el('small', { text: n ? `Serie: ${tageText(n)}` : 'Noch keine Serie – heute anfangen' })]),
  ]);
}

export function quizAnsicht({ signal }) {
  const box = el('div', { class: 'quiz' });
  const auf = new Set(); // aufgeklappte Themen
  let stand = 0;
  let autoDaily = zusatzNehmen() === 'daily';

  async function zeichne() {
    const nr = ++stand;
    let d;
    try { d = await ladeAlles(); } catch {
      box.replaceChildren(el('p', { class: 'app__note app__note--warn', text: 'Fragen konnten nicht geladen werden.' }));
      return;
    }
    if (nr !== stand || signal.aborted) return;
    const { fragen, ergebnisse } = d;
    const heute = dailyHeute(ergebnisse);
    const n = serie(ergebnisse);

    const daily = () => starteRunde({
      titel: 'Daily-Quiz', fragen: dailyFragen(fragen, ergebnisse), signal,
      unterzeile: `Serie: ${tageText(n + 1)}`,
      onFertig: (a) => speichereErgebnis('daily', a),
    });
    // Immer frisch laden: die gerade gespeicherte Runde zählt bei „Neue Runde“ schon als gesehen.
    const endlos = async (thema = null) => {
      const x = await ladeAlles();
      starteRunde({ titel: thema ? themaName(thema) : 'Endlos', fragen: endlosFragen(x.fragen, x.ergebnisse, thema), teilweise: true, signal,
        onFertig: (a) => speichereErgebnis('endlos', a), nochmal: () => setTimeout(() => endlos(thema), 50) });
    };

    const stat = statistik(fragen, ergebnisse);
    const gesehenAlle = stat.reduce((s, x) => s + x.gesehen, 0);
    const themaZeile = (s) => klappZeile({
      ico: themaName(s.thema).slice(0, 2), titel: themaName(s.thema), sub: `${s.gesehen} von ${s.gesamt} gesehen`,
      rechts: quote(s) != null && `${quote(s)} %`, auf: auf.has(s.thema),
      onKlapp: () => { auf[auf.has(s.thema) ? 'delete' : 'add'](s.thema); zeichne(); },
      detail: [
        el('div', { class: 'tue__zahlen' }, [['gesehen', s.gesehen], ['neu', s.gesamt - s.gesehen], ['richtig', quote(s) != null ? `${quote(s)} %` : '–']]
          .map(([t, w]) => el('span', { class: 'tue__zahl' }, [el('b', { text: String(w) }), t]))),
        el('span', { class: 'routine__balken quiz-balken' }, [el('i', { attrs: { style: `width:${s.gesamt ? (100 * s.gesehen) / s.gesamt : 0}%` } })]),
        el('button', { class: 'tue__oeffnen', text: 'Runde nur mit diesem Thema ›', attrs: { type: 'button' }, on: { click: () => endlos(s.thema) } }),
      ],
    });
    const gruppe = (titel, liste) => liste.length > 0 && [abschnitt({ titel, zahl: liste.length, tag: 'h3' }),
      el('section', { class: 'card tzeilen-karte' }, liste.map(themaZeile))];

    box.replaceChildren(...[
      dailyBand(heute, n, daily),
      el('section', { class: 'card tzeilen-karte' }, [zeile({
        ico: symbol('quiz'), titel: 'Endlos', sub: `${gesehenAlle} von ${fragen.length} gesehen · Runden à ${RUNDE_ANZAHL}, falsche öfter`,
        onOpen: () => endlos(), start: startKnopf('▶ Runde', () => endlos()),
      })]),
      ...(gruppe('Medizin', stat.filter((s) => MEDIZIN.includes(s.thema))) || []),
      ...(gruppe('Allgemein', stat.filter((s) => !MEDIZIN.includes(s.thema))) || []),
      button({ text: 'Fragen importieren', variant: 'ghost', onClick: () => oeffneImport(fragen) }),
    ].filter(Boolean));

    if (autoDaily) { autoDaily = false; if (!heute) daily(); }
  }

  on('daten', ({ table }) => (table === FRAGEN || table === ERGEBNISSE) && zeichne(), { signal });
  zeichne();
  return box;
}
