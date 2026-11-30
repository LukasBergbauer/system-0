/* Quiz-Engine. Erwartet window.QUIZ = {titel, fragen:[...]} (siehe CLAUDE.md für Fragetypen) */
(function(){
const Q=window.QUIZ, root=document.getElementById('quiz');
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const norm=s=>String(s).toLowerCase().trim().replace(/[.,;:!?"'()]/g,'').replace(/ß/g,'ss').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/\s+/g,' ');
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
let fragen=[],i=0,punkte=0,falsch=[],erg={};
const KAP=[];Q.fragen.forEach(f=>{if(f.k&&!KAP.includes(f.k))KAP.push(f.k)});
const nachKap=()=>[].concat(...KAP.map(k=>shuffle(Q.fragen.filter(f=>f.k===k))),Q.fragen.filter(f=>!f.k));

function start(liste){fragen=liste;i=0;punkte=0;falsch=[];erg={};zeige()}

function zeige(){
  root.innerHTML='';
  if(i>=fragen.length)return ende();
  const f=fragen[i];
  const bar=$('div','q-bar','<i style="width:'+(i/fragen.length*100)+'%"></i>');
  root.append(bar,$('div','tag','Frage '+(i+1)+' von '+fragen.length+(f.k?' · '+f.k:'')),$('div','q-frage',f.frage));
  if(f.bild&&f.typ!=='hotspot'){const im=$('img');im.src=f.bild;root.append(im)}
  const box=$('div');root.append(box);
  const fb=$('div');root.append(fb);
  if(f.typ==='karte'){
    box.append($('div','tag','Überlege zuerst deine Antwort – dann aufdecken und dich ehrlich bewerten'));
    const ta=$('textarea');ta.rows=4;ta.style.cssText='width:100%;font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px';ta.placeholder='Deine Antwort (nur für dich, optional) …';box.append(ta);
    const auf=$('button','btn','Antwort aufdecken');
    auf.onclick=()=>{auf.style.display='none';
      fb.className='q-feedback';fb.innerHTML='<b>Musterantwort:</b><br>'+f.antwort+(f.merke?'<br><br><b>Merke:</b> '+f.merke:'');
      const wuss=(ok)=>{if(ok)punkte++;else falsch.push(f);if(f.k){const e=erg[f.k]=erg[f.k]||{r:0,n:0};e.n++;if(ok)e.r++}i++;zeige()};
      const g=$('button','btn','✅ Gewusst');g.onclick=()=>wuss(true);
      const n=$('button','btn sek','❌ Nicht (ganz) gewusst');n.onclick=()=>wuss(false);
      root.append(g,n)};
    root.append(auf);return;
  }
  const T=TYPEN[f.typ];
  if(!T){box.textContent='Unbekannter Fragetyp: '+f.typ;return}
  let getAnswer=T.render(f,box);
  const pruefen=$('button','btn','Prüfen');
  const weiter=$('button','btn','Weiter');weiter.style.display='none';
  pruefen.onclick=()=>{
    const r=getAnswer();if(r===null)return;
    pruefen.style.display='none';
    const ok=r.ok;if(ok)punkte++;else falsch.push(f);
    if(f.k){const e=erg[f.k]=erg[f.k]||{r:0,n:0};e.n++;if(ok)e.r++}
    if(T.reveal)T.reveal(f,box);
    fb.className='q-feedback '+(ok?'ok':'bad');
    fb.innerHTML=(ok?'✅ Richtig! ':'❌ Leider falsch. ')+(r.hinweis||'')+(f.erklaerung?'<br>'+f.erklaerung:'');
    weiter.style.display='';
  };
  weiter.onclick=()=>{i++;zeige()};
  root.append(pruefen,weiter);
}

function ende(){
  root.innerHTML='<div class="q-bar"><i style="width:100%"></i></div>';
  const p=Math.round(punkte/fragen.length*100);
  root.append($('h2',null,'Ergebnis: '+punkte+' / '+fragen.length+' ('+p+'%)'),
    $('p',null,p>=90?'Stark! Das sitzt. 🎉':p>=60?'Gut, ein paar Lücken noch.':'Noch üben – schau dir die Lernzettel nochmal an.'));
  if(KAP.length){let h='<table><tr><th>Thema</th><th>Ergebnis</th></tr>';
    KAP.filter(k=>erg[k]).forEach(k=>{const e=erg[k],q=Math.round(e.r/e.n*100);h+='<tr><td>'+k+'</td><td>'+(q>=90?'✅':q>=60?'🟡':'🔴')+' '+e.r+' / '+e.n+'</td></tr>'});
    root.append($('div',null,h+'</table>'));
    const schwach=KAP.filter(k=>erg[k]&&erg[k].r/erg[k].n<0.8);
    if(schwach.length){const b=$('button','btn','Schwache Themen nochmal ('+schwach.length+')');b.onclick=()=>start([].concat(...schwach.map(k=>shuffle(Q.fragen.filter(f=>f.k===k)))));root.append(b)}}
  if(falsch.length){const b=$('button','btn','Nur falsche wiederholen ('+falsch.length+')');b.onclick=()=>start(shuffle(falsch));root.append(b)}
  const a=$('button','btn sek','Alles neu (gemischt)');a.onclick=()=>start(KAP.length?nachKap():shuffle(Q.fragen));root.append(a);
}

/* Auswahl-Helfer: Optionen können Text {text} oder Bild {bild[,text]} sein, oder einfach ein String */
function optHtml(o){if(typeof o==='string')return o;return (o.bild?'<img src="'+o.bild+'">':'')+(o.text||'')}
function hatBilder(f){return f.optionen.some(o=>typeof o==='object'&&o.bild)}

const TYPEN={
  /* Eine richtige Antwort. richtig: Index */
  choice:{render(f,box){
    const w=$('div','q-opts'+(hatBilder(f)?' bilder':''));let sel=null;const bt=[];
    f.optionen.forEach((o,k)=>{const b=$('button','q-opt',optHtml(o));b.onclick=()=>{bt.forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=k};bt.push(b);w.append(b)});
    box.append(w);box._bt=bt;
    return()=>sel===null?null:{ok:sel===f.richtig};
  },reveal(f,box){box._bt.forEach((b,k)=>{b.disabled=true;if(k===f.richtig)b.classList.add('ok');else if(b.classList.contains('sel'))b.classList.add('bad')})}},
  /* Mehrere richtige. richtig: [Indizes] */
  multi:{render(f,box){
    const w=$('div','q-opts'+(hatBilder(f)?' bilder':''));const sel=new Set(),bt=[];
    box.append($('div','tag','Mehrere Antworten möglich'));
    f.optionen.forEach((o,k)=>{const b=$('button','q-opt',optHtml(o));b.onclick=()=>{sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('sel')};bt.push(b);w.append(b)});
    box.append(w);box._bt=bt;
    return()=>sel.size?{ok:sel.size===f.richtig.length&&f.richtig.every(k=>sel.has(k))}:null;
  },reveal(f,box){box._bt.forEach((b,k)=>{b.disabled=true;if(f.richtig.includes(k))b.classList.add('ok');else if(b.classList.contains('sel'))b.classList.add('bad')})}},
  /* Wahr/Falsch. richtig: true|false */
  wahrfalsch:{render(f,box){
    return TYPEN.choice.render({optionen:['Wahr','Falsch'],richtig:f.richtig?0:1},box);
  },reveal(f,box){TYPEN.choice.reveal({richtig:f.richtig?0:1},box)}},
  /* Freitext. antworten: ["Lösung","Alternative"] ; tolerant bei Groß/Klein, Satzzeichen, Umlauten */
  text:{render(f,box){
    const inp=$('input');inp.type='text';inp.placeholder='Deine Antwort …';box.append(inp);box._i=inp;
    return()=>{const v=norm(inp.value);if(!v)return null;
      const ok=f.antworten.some(a=>norm(a)===v);
      return{ok,hinweis:ok?'':'Lösung: <b>'+f.antworten[0]+'</b>. '}};
  }},
  /* Auf Bild klicken. zonen: [{x,y,w,h}] in Prozent (x,y = linke obere Ecke) */
  hotspot:{render(f,box){
    const w=$('div','q-hotwrap'),img=$('img');img.src=f.bild;w.append(img);box.append(w);box._w=w;
    let pt=null,dot=null;
    w.onclick=e=>{if(box._done)return;const r=img.getBoundingClientRect();pt={x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100};
      dot&&dot.remove();dot=$('div','q-dot');dot.style.left=pt.x+'%';dot.style.top=pt.y+'%';w.append(dot)};
    return()=>pt?{ok:f.zonen.some(z=>pt.x>=z.x&&pt.x<=z.x+z.w&&pt.y>=z.y&&pt.y<=z.y+z.h)}:null;
  },reveal(f,box){box._done=true;f.zonen.forEach(z=>{const d=$('div','q-zone');d.style.cssText='left:'+z.x+'%;top:'+z.y+'%;width:'+z.w+'%;height:'+z.h+'%';box._w.append(d)})}},
  /* Reihenfolge. items: in RICHTIGER Reihenfolge angeben; wird gemischt angezeigt */
  reihenfolge:{render(f,box){
    const pool=$('div','q-order'),ziel=$('div','q-order');ziel.style.cssText='border:2px dashed var(--line);border-radius:10px;padding:6px';
    box.append($('div','tag','Tippe die Elemente in der richtigen Reihenfolge an'),ziel,pool);
    const gew=[];
    shuffle(f.items.map((t,k)=>({t,k}))).forEach(o=>{const b=$('button','q-opt',o.t);
      b.onclick=()=>{if(b.parentNode===pool){ziel.append(b);gew.push(o.k)}else{pool.append(b);gew.splice(gew.indexOf(o.k),1)}};pool.append(b)});
    return()=>gew.length<f.items.length?null:{ok:gew.every((k,n)=>k===n),hinweis:gew.every((k,n)=>k===n)?'':'Richtig wäre: <b>'+f.items.join(' → ')+'</b>. '};
  }},
  /* Zuordnung. paare: [["links","rechts"],...] */
  zuordnung:{render(f,box){
    const rechts=shuffle(f.paare.map(p=>p[1]));const sels=[];
    f.paare.forEach(p=>{const r=$('div','q-row');r.append($('span',null,p[0]));
      const s=$('select',null,'<option value="">– wählen –</option>'+rechts.map(x=>'<option>'+x+'</option>').join(''));sels.push(s);r.append(s);box.append(r)});
    return()=>{if(sels.some(s=>!s.value))return null;
      const rs=sels.map((s,k)=>s.value===f.paare[k][1]);sels.forEach((s,k)=>s.style.borderColor=rs[k]?'var(--ok)':'var(--bad)');
      return{ok:rs.every(Boolean),hinweis:rs.every(Boolean)?'':'Falsche sind rot markiert. '}};
  }}
};

root.append($('h1',null,Q.titel||'Quiz'),$('p',null,Q.fragen.length+' Fragen'+(KAP.length?' in '+KAP.length+' Themen':' · gemischt')));
if(KAP.length){
  const s=$('button','btn','Ganzer Test ('+Q.fragen.length+' Fragen, nach Thema geordnet)');s.onclick=()=>start(nachKap());root.append(s);
  const g=$('button','btn sek','Ganzer Test – komplett gemischt');g.onclick=()=>start(shuffle(Q.fragen));root.append(g);
  root.append($('h2',null,'Oder ein Thema einzeln'));
  KAP.forEach(k=>{const n=Q.fragen.filter(f=>f.k===k).length;const b=$('button','btn sek',k+' ('+n+')');b.style.cssText='display:block;margin:6px 0;width:100%;text-align:left';b.onclick=()=>start(shuffle(Q.fragen.filter(f=>f.k===k)));root.append(b)});
}else{
  const s=$('button','btn','Quiz starten');s.onclick=()=>start(shuffle(Q.fragen));root.append(s);
}
})();
