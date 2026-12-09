/* Lernzettel bearbeiten: Text direkt auf der Seite ändern. Speichert im Browser (localStorage) pro Seite. */
(function(){
const main=document.querySelector('main');if(!main)return;
const KEY='lz:'+location.pathname.split('/').slice(-4).join('/');
const orig=main.innerHTML;
/* In System 0 (iframe): Änderungen liegen in Supabase/IndexedDB (parent.lzSpeicher), sonst im Browser (localStorage) */
let S=null;try{if(parent!==window&&parent.lzSpeicher)S=parent.lzSpeicher}catch(e){}
const PFAD=location.pathname.replace(/^.*\/app\//,'');
let saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
if(saved){main.innerHTML=saved}
if(S){S.lade(PFAD).then(h=>{if(h&&h!==main.innerHTML&&main.contentEditable!=='true')main.innerHTML=h}).catch(()=>{})}
const st=document.createElement('style');
st.textContent='#lz-bar{position:fixed;right:12px;bottom:12px;z-index:50;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:92vw}'+
'#lz-bar button{font:inherit;font-size:14px;padding:8px 12px;border-radius:999px;border:1px solid var(--line,#ccc);background:var(--card,#fff);color:inherit;box-shadow:0 2px 8px #0003;cursor:pointer}'+
'#lz-bar button.on{background:#2563eb;color:#fff;border-color:#2563eb}'+
'main[contenteditable=true]{outline:2px dashed #2563eb;outline-offset:6px}';
document.head.append(st);
const bar=document.createElement('div');bar.id='lz-bar';document.body.append(bar);
const B=(t,f,c)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if(c)b.className=c;bar.append(b);return b};
let on=false;
function save(){try{localStorage.setItem(KEY,main.innerHTML)}catch(e){if(!S)alert('Speichern im Browser nicht möglich.')}if(S)S.speichere(PFAD,main.innerHTML).catch(()=>alert('Speichern fehlgeschlagen.'))}
let tm;main.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(save,500)});
const tools=[];
const edit=B('✏️ Bearbeiten',()=>{on=!on;main.contentEditable=on;edit.textContent=on?'✅ Fertig':'✏️ Bearbeiten';edit.classList.toggle('on',on);tools.forEach(t=>t.style.display=on?'':'none');if(!on)save()});
tools.push(B('Fett',()=>document.execCommand('bold')));
tools.push(B('Markieren',()=>{const s=getSelection();if(s.rangeCount&&!s.isCollapsed){const m=document.createElement('mark');try{s.getRangeAt(0).surroundContents(m)}catch(e){document.execCommand('hiliteColor',false,'#fde68a')}save()}}));
tools.push(B('Rückgängig',()=>document.execCommand('undo')));
tools.push(B('↩ Original',()=>{if(confirm('Alle deine Änderungen an dieser Seite löschen?')){try{localStorage.removeItem(KEY)}catch(e){}if(S)S.loesche(PFAD);main.innerHTML=orig;main.contentEditable=false;location.reload()}}));
tools.push(B('⬇ Sichern',()=>{const c=main.cloneNode(true);const h='<!doctype html><html lang="de"><head><meta charset="utf-8"><title>'+document.title+'</title></head><body><main>'+c.innerHTML+'</main></body></html>';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([h],{type:'text/html'}));a.download=location.pathname.split('/').pop();a.click()}));
tools.forEach(t=>t.style.display='none');
if(/[?&]such=/.test(location.search))import(new URL('finde.js',document.currentScript.src).href); /* Treffer aus der Begriffssuche */
})();
