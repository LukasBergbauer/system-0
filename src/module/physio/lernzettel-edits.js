// Eigene Änderungen an den Lernzetteln (Seiten in der iframe-App): eine Zeile je Seite in Tabelle lernzettel_edits (Migration 026).
// Die Seiten (assets/edit.js) finden die Brücke über parent.lzSpeicher. Pfad = Seitenpfad ab „app/“.
import { getAll, save, remove } from '../../core/store.js';

const T = 'lernzettel_edits';
const zeile = async (pfad) => (await getAll(T)).filter((r) => r.pfad === pfad).sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0];

export function lernzettelBruecke() {
  window.lzSpeicher = {
    async lade(pfad) { return (await zeile(pfad))?.html ?? null; },
    async speichere(pfad, html) { const z = await zeile(pfad); await save(T, { ...(z ? { id: z.id } : {}), pfad, html }); },
    async loesche(pfad) { const z = await zeile(pfad); if (z) await remove(T, z.id); },
  };
}
