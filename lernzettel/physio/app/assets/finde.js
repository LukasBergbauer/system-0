/* Aus der Begriffssuche geöffnet (?such=…&h=<Abschnitt>): Begriff markieren (CSS-Highlight, ändert den Text nicht)
   und zur ersten Stelle im gewählten Abschnitt springen. Leiste oben: Stellen durchblättern, ✕ = Markierung weg. */
const P = new URLSearchParams(location.search);
const norm = (s) => s.toLowerCase().replace(/[^\x00-\x7f]/g, (c) => c.normalize('NFD')[0]);
const woerter = norm(P.get('such') || '').split(/\s+/).filter((w) => w.length > 1);
const main = document.querySelector('main');
let stellen = [], pos = 0;

const leiste = document.createElement('div');
leiste.id = 'lz-finde';
leiste.innerHTML = '<span></span><button type="button">‹</button><button type="button">›</button><button type="button">✕</button>';
const [zahl, zur, vor, weg] = leiste.children;
document.body.append(leiste);

function gehe(i) {
  if (!stellen.length) return;
  pos = (i + stellen.length) % stellen.length;
  zahl.textContent = `„${P.get('such')}“ ${pos + 1}/${stellen.length}`;
  if (window.CSS?.highlights) CSS.highlights.set('lz-jetzt', new Highlight(stellen[pos]));
  const r = stellen[pos].getBoundingClientRect();
  scrollTo({ top: r.top + scrollY - innerHeight / 3, behavior: 'smooth' });
}

function markiere() {
  stellen = [];
  const gang = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let k = gang.nextNode(); k; k = gang.nextNode()) {
    const n = norm(k.textContent);
    for (const w of woerter) for (let j = n.indexOf(w); j >= 0; j = n.indexOf(w, j + w.length)) {
      const r = new Range(); r.setStart(k, j); r.setEnd(k, j + w.length); stellen.push(r);
    }
  }
  stellen.sort((a, b) => a.compareBoundaryPoints(Range.START_TO_START, b));
  if (window.CSS?.highlights) CSS.highlights.set('lz-treffer', new Highlight(...stellen));
  if (!stellen.length) { zahl.textContent = `„${P.get('such')}“ nicht gefunden`; return; }
  const h2 = main.querySelectorAll('h2')[+P.get('h')];
  const ab = h2 ? stellen.findIndex((r) => h2.compareDocumentPosition(r.startContainer) & Node.DOCUMENT_POSITION_FOLLOWING) : 0;
  gehe(Math.max(0, ab));
}

zur.onclick = () => gehe(pos - 1);
vor.onclick = () => gehe(pos + 1);
weg.onclick = () => { CSS.highlights?.clear(); leiste.remove(); };
if (woerter.length) {
  markiere();
  // edit.js ersetzt den Inhalt evtl. kurz danach durch die gespeicherte Fassung → einmal neu markieren
  const beob = new MutationObserver(() => { beob.disconnect(); setTimeout(markiere, 50); });
  beob.observe(main, { childList: true });
  setTimeout(() => beob.disconnect(), 4000);
} else leiste.remove();
