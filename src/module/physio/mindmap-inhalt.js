// Inhalt des Physio-Overlays: fünf Ansichten, gesteuert über den Verlauf (mm-verlauf.js).
//   suche       – Suchfeld, Treffer, Anlegen (suche.js)
//   karte       – ein Punkt mit Pfad, „Weiter zu“ (verknüpfte Punkte) und „Schon gesehen“ (punkt.js)
//   verknuepfen – vorhandenen Punkt suchen oder neuen anlegen, beides wird mit der Mitte verknüpft (verknuepfen.js)
//   eintrag     – die Mitte mit allen Feldern und Bildern, direkt bearbeitbar (eintrag.js)
//   bild        – ein Bild der Mitte groß, mit „Als Titelbild“ und „Löschen“ (bild-gross.js)
// Jeder Wechsel ist ein Schritt im Verlauf; „‹ Zurück“ und Zurück-Wischen gehen einen Schritt zurück.
// Jeder Schritt trägt pfad (ids vom Start bis zur Mitte): antippen hängt an, Pfad-Schritt antippen kürzt, Suche beginnt neu.
// Der Pfad wird als Einstellung `physio_pfad` gemerkt (Startseite „Dein Pfad“, auf allen Geräten).
// const m = mindmapInhalt({ zurueckKnopf, sucheKnopf, mitteId, pfad }); m.start(); m.daten(eintraege, links, bilder);
import { el } from '../../ui/dom.js';
import { setSetting } from '../../core/einstellungen.js';
import { suchAnsicht } from './suche.js';
import { verknuepfenAnsicht } from './verknuepfen.js';
import { eintragAnsicht } from './eintrag.js';
import { bildGross } from './bild-gross.js';
import { bilderVon } from './bilder.js';
import { punktAnsicht } from './punkt.js';
import { mmVerlauf } from './mm-verlauf.js';

const MIT_MITTE = ['karte', 'verknuepfen', 'eintrag', 'bild'];

export function mindmapInhalt({ zurueckKnopf, sucheKnopf, mitteId = null, pfad = null, ansicht = 'karte' }) {
  // stand wird mit suche.js und verknuepfen.js geteilt (eintraege, suchtext)
  const stand = { eintraege: [], links: [], bilder: [], suchtext: '' };
  let schritt = mitteId ? { ansicht, mitteId, pfad: pfad?.at(-1) === mitteId ? pfad : [mitteId] } : { ansicht: 'suche', mitteId: null, pfad: [] };
  const element = el('div', { class: 'mm__inhalt' });
  const verlauf = mmVerlauf((s) => { schritt = s; zeige(); });

  // extra: z. B. { bildId } für die Großansicht
  const geheZu = (ansicht, mitteId = schritt.mitteId, extra = {}) => {
    schritt = { ansicht, mitteId, pfad: schritt.pfad, ...extra };
    verlauf.weiter(schritt);
    zeige();
  };
  const merke = (p) => p.length && setSetting('physio_pfad', { ids: p.slice(-8), zeit: new Date().toISOString() });
  // Aus der Suche beginnt ein neuer Pfad; ein Punkt, der schon im Pfad ist, kürzt ihn bis dorthin.
  const waehle = (id) => {
    const alt = schritt.ansicht === 'suche' ? [] : schritt.pfad || [];
    const i = alt.indexOf(id);
    const pfad = i >= 0 ? alt.slice(0, i + 1) : [...alt, id];
    merke(pfad);
    geheZu('karte', id, { pfad });
  };

  function leiste() {
    // unsichtbar statt entfernt, damit „Mindmap“ in der Leiste mittig bleibt
    zurueckKnopf.style.visibility = verlauf.tiefe() > 0 ? '' : 'hidden';
    zurueckKnopf.textContent = verlauf.vorher()?.ansicht === 'suche' ? 'Suche' : 'Zurück';
    sucheKnopf.style.visibility = schritt.ansicht === 'suche' ? 'hidden' : '';
  }

  function zeige() {
    const mitte = stand.eintraege.find((e) => e.id === schritt.mitteId);
    // Punkt gibt es nicht mehr (z. B. auf dem anderen Gerät gelöscht) → Suche zeigen
    let ansicht = MIT_MITTE.includes(schritt.ansicht) && !mitte ? 'suche' : schritt.ansicht;
    const bilder = mitte ? bilderVon(mitte.id, stand.bilder) : [];
    const bild = bilder.find((b) => b.id === schritt.bildId);
    if (ansicht === 'bild' && !bild) ansicht = 'eintrag'; // Bild inzwischen gelöscht
    leiste();
    if (ansicht !== 'karte') delete element.dataset.mitte;
    if (ansicht === 'karte') {
      const pfad = (schritt.pfad || [mitte.id]).filter((id) => stand.eintraege.some((e) => e.id === id));
      if (element.dataset.mitte !== mitte.id) element.scrollTop = 0; // neuer Punkt: oben anfangen
      element.dataset.mitte = mitte.id;
      element.replaceChildren(punktAnsicht({
        mitte, stand, pfad, waehle,
        gehePfad: (i) => { merke(pfad.slice(0, i + 1)); geheZu('karte', pfad[i], { pfad: pfad.slice(0, i + 1) }); },
        bearbeiten: () => geheZu('eintrag'),
        verknuepfen: () => geheZu('verknuepfen'),
      }));
    } else if (ansicht === 'verknuepfen') {
      // nicht neu bauen, solange man tippt (Daten können zwischendurch vom anderen Gerät kommen)
      if (element.firstChild?.dataset.mitte !== mitte.id) {
        element.replaceChildren(verknuepfenAnsicht({ stand, mitte, fertig: () => verlauf.zurueck() }));
      }
    } else if (ansicht === 'eintrag') {
      // nicht neu bauen, solange man schreibt (eigene Änderungen kommen ja auch als Ereignis zurück)
      if (element.firstChild?.dataset.eintrag !== mitte.id) {
        element.replaceChildren(eintragAnsicht({
          eintrag: mitte, bilder, geloescht: () => verlauf.zurueck(),
          oeffneBild: (b) => geheZu('bild', mitte.id, { bildId: b.id }),
        }));
      } else {
        element.firstChild.zeigeBilder(bilder); // nur die Bildleiste auffrischen
      }
    } else if (ansicht === 'bild') {
      element.replaceChildren(bildGross({ bild, bilder, fertig: () => verlauf.zurueck() }));
    } else if (element.firstChild?.classList.contains('mm-suche--feld')) {
      element.firstChild.aktualisiere(); // Suche neu zeichnen, Fokus und Text bleiben
    } else {
      element.replaceChildren(suchAnsicht({ stand, waehle }));
    }
  }

  zurueckKnopf.addEventListener('click', () => verlauf.zurueck());
  sucheKnopf.addEventListener('click', () => geheZu('suche', schritt.mitteId));

  return {
    element,
    start: () => verlauf.start(schritt),
    popstate: (state) => verlauf.popstate(state),
    verlassen: () => verlauf.verlassen(),
    daten(eintraege, links, bilder) {
      Object.assign(stand, { eintraege, links, bilder });
      zeige();
    },
  };
}
