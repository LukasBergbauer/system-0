/* Begriffssuche über alle Lernzettel, Zusammenhänge und Fachbegriffe (Startseite + Themen-Seite).
   Treffer verlinken auf die Seite mit ?such=…&h=<Abschnitt>; dort markiert finde.js den Begriff und springt hin. */
const APP = new URL('../', import.meta.url).href;
const ORT = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '').replace(APP, ''); // z. B. "themen/lymphfortbildung/"
const SEITE = /^themen\/[^/]+\/(lernzettel\/|zusammenhaenge\/|fachbegriffe\.html)/;
const norm = (s) => s.toLowerCase().replace(/[^\x00-\x7f]/g, (c) => c.normalize('NFD')[0]); // gleiche Länge, Ö→o
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

let index = null;
async function baue() {
  let S = null; try { if (parent !== window && parent.lzSpeicher) S = parent.lzSpeicher; } catch (e) {}
  const dateien = (await (await fetch(APP + 'dateien.json')).json()).filter((d) => SEITE.test(d) && d.startsWith(ORT));
  const seiten = await Promise.all(dateien.map(async (pfad) => {
    try {
      const html = (S && await S.lade(pfad).catch(() => null)) || await (await fetch(APP + pfad)).text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const main = doc.querySelector('main') || doc.body;
      const titel = (doc.querySelector('h1')?.textContent || doc.title || pfad).trim();
      main.querySelectorAll('nav, h1, .quelle, script').forEach((e) => e.remove());
      const teile = [{ h: -1, ab: '', text: '' }];
      const gang = doc.createTreeWalker(main, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      for (let k = gang.nextNode(); k; k = gang.nextNode()) {
        if (k.nodeName === 'H2') teile.push({ h: teile.length - 1, ab: k.textContent.trim(), text: '' });
        else if (k.nodeType === 3 && !k.parentElement.closest('h2')) teile.at(-1).text += k.textContent;
        else if (k.nodeType === 1 && !/^(A|B|I|U|EM|STRONG|MARK|SPAN|SUB|SUP|CODE|SMALL)$/.test(k.nodeName)) teile.at(-1).text += ' ';
      }
      teile.forEach((t) => { t.text = t.text.replace(/\s+/g, ' ').trim(); });
      return { pfad, titel, teile };
    } catch (e) { return null; }
  }));
  return seiten.filter(Boolean);
}

function ausschnitt(text, woerter) {
  const i = Math.max(0, norm(text).indexOf(woerter[0]));
  const a = Math.max(0, text.lastIndexOf(' ', i - 60) + 1), z = Math.min(text.length, i + 140);
  const t = text.slice(a, z), n = norm(t), an = new Array(t.length).fill(false);
  for (const w of woerter) for (let j = n.indexOf(w); j >= 0; j = n.indexOf(w, j + 1)) an.fill(true, j, j + w.length);
  const s = t.split('').map((c, j) => (an[j] && !an[j - 1] ? '<mark>' : '') + esc(c) + (an[j] && !an[j + 1] ? '</mark>' : '')).join('');
  return (a ? '… ' : '') + s + (z < text.length ? ' …' : '');
}

function suche(q) {
  const woerter = norm(q).split(/\s+/).filter((w) => w.length > 1);
  if (!woerter.length) return [];
  const has = (s) => woerter.every((w) => norm(s).includes(w));
  return index.map((s) => {
    const treffer = s.teile.filter((t) => has(`${t.ab} ${t.text}`) || (has(`${s.titel} ${t.ab}`) && t.h >= 0))
      .map((t) => ({ ...t, wert: (has(t.ab) ? 5 : 0) + woerter.reduce((n, w) => n + norm(t.text).split(w).length - 1, 0) }));
    const wert = (has(s.titel) ? 20 : 0) + Math.max(0, ...treffer.map((t) => t.wert));
    return { ...s, treffer: treffer.sort((a, b) => b.wert - a.wert), wert, woerter };
  }).filter((s) => s.treffer.length || s.wert).sort((a, b) => b.wert - a.wert);
}

function zeige(q, liste, info) {
  const er = suche(q);
  info.textContent = q.trim().length < 2 ? '' : er.length ? `${er.length} Seite${er.length > 1 ? 'n' : ''} mit „${q.trim()}“` : `Nichts gefunden für „${q.trim()}“`;
  liste.innerHTML = er.slice(0, 40).map((s) => {
    const link = (h) => esc(`${APP}${s.pfad}?such=${encodeURIComponent(q.trim())}&h=${h}`);
    return `<div class="card suche-seite"><a class="suche-titel" href="${link(-1)}">${esc(s.titel)}</a>` +
      s.treffer.slice(0, 3).map((t) => `<a class="suche-treffer" href="${link(t.h)}">${t.ab ? `<b>${esc(t.ab)}</b>` : ''}<span>${ausschnitt(t.text || t.ab, s.woerter)}</span></a>`).join('') +
      (s.treffer.length > 3 ? `<div class="tag">+ ${s.treffer.length - 3} weitere Stellen</div>` : '') + '</div>';
  }).join('');
}

const main = document.querySelector('main');
const box = document.createElement('div');
box.className = 'suche';
box.innerHTML = '<input type="search" placeholder="🔍 Begriff in allen Lernzetteln suchen …" autocomplete="off"><div class="tag suche-info"></div><div class="suche-liste"></div>';
(main.querySelector(':scope > .quelle') || main.querySelector('h1')).after(box);
const [feld, info, liste] = [box.querySelector('input'), box.querySelector('.suche-info'), box.querySelector('.suche-liste')];
let tm;
async function los() {
  try { sessionStorage.setItem('lz-suche', feld.value); } catch (e) {}
  if (feld.value.trim().length < 2) { liste.innerHTML = ''; info.textContent = ''; return; }
  if (!index) { info.textContent = 'Lädt …'; index = await baue(); }
  zeige(feld.value, liste, info);
}
feld.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(los, 200); });
try { feld.value = sessionStorage.getItem('lz-suche') || ''; } catch (e) {}
if (feld.value) los();
