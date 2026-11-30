/* Großer Abschlusstest – Lymphfortbildung
   Aufbau: Pro Einzelthema (Lernzettel) ein Block K("NN Titel",[ …Fragen… ]), 8–12 Fragen, mind. 2 Transfer-/Verständnisfragen.
   Hilfsfunktionen (Optionen werden automatisch gemischt – die RICHTIGE Antwort immer ZUERST angeben):
   c(frage,[richtig,falsch,falsch,…],erklaerung)      Auswahl, eine richtig
   m(frage,[richtige…],[falsche…],erklaerung)          Mehrfachauswahl
   w(frage,true|false,erklaerung)                      wahr/falsch
   t(frage,["Lösung","Alternative"],erklaerung)        Freitext
   r(frage,[Items in richtiger Reihenfolge],erklaerung)
   z(frage,[["Begriff","Definition"],…],erklaerung)    Zuordnung
   h(frage,"bilder/x.png",[{x,y,w,h}],erklaerung)      Bild anklicken (Prozent)
   Zusätzliche Dateien test-teil-b.js … dürfen weitere K(...) per QUIZ.fragen.push(...) anhängen. */
const _mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const c=(frage,o,erklaerung,bild)=>{const m=_mix(o.map((t,i)=>({t,i})));return{typ:'choice',frage,optionen:m.map(x=>x.t),richtig:m.findIndex(x=>x.i===0),erklaerung,bild}};
const m=(frage,ok,no,erklaerung)=>{const m=_mix(ok.map(t=>({t,r:1})).concat(no.map(t=>({t,r:0}))));return{typ:'multi',frage,optionen:m.map(x=>x.t),richtig:m.map((x,i)=>x.r?i:-1).filter(i=>i>=0),erklaerung}};
const w=(frage,richtig,erklaerung)=>({typ:'wahrfalsch',frage,richtig,erklaerung});
const t=(frage,antworten,erklaerung)=>({typ:'text',frage,antworten,erklaerung});
const r=(frage,items,erklaerung)=>({typ:'reihenfolge',frage,items,erklaerung});
const z=(frage,paare,erklaerung)=>({typ:'zuordnung',frage,paare,erklaerung});
const h=(frage,bild,zonen,erklaerung)=>({typ:'hotspot',frage,bild,zonen,erklaerung});
const K=(name,liste)=>liste.map(f=>Object.assign(f,{k:name}));

window.QUIZ={titel:"Großer Test – Lymphfortbildung",fragen:[]};
QUIZ.fragen.push(

...K("01 Aufbau des Lymphgefäßsystems",[
r("Bringe den Weg der Lymphe in die richtige Reihenfolge:",["Initiale Lymphsinus","Präkollektoren","Kollektoren","Sammelgefäße","Lymphstämme","Venenwinkel"],"Initiale → Präkollektoren → Kollektoren → Sammelgefäße → Lymphstämme → Venenwinkel; Lymphknoten sind dazwischengeschaltet."),
c("Welche Aussage über die initialen Lymphsinus stimmt?",["Sie beginnen blind, sind klappenlos und nehmen Gewebsflüssigkeit auf","Sie bestehen aus Lymphangionen mit Klappen","Sie haben nur Transportfunktion","Sie liegen ausschließlich im tiefen LGS"],"Initiale wirken resorptiv, sind klappenlos (deine Notiz). Lymphangione gibt es erst ab den Kollektoren."),
z("Ordne den Gefäßabschnitt dem Durchmesser zu:",[["Initiale Lymphsinus","ca. 30–50 µm"],["Präkollektoren","ca. 50–200 µm"],["Kollektoren","300–600 µm"]],"Aus der Tabelle auf Seite 01."),
t("Wie nennt man die Endothel-Anordnung der Initialen, bei der sich die Zellen dachziegelartig überlappen und einen Spalt lassen? (englisch, 2 Wörter)",["open junction","open junctions","open-junction","open junction formation"],"Open-Junction-Formation: Zonula adhaerens nicht fest verschlossen, Spalt ca. 1 µm."),
c("Wie heißt eine Einheit „Klappe – Muskel – Klappe“?",["Lymphangion","Lymphsinus","Präkollektor","Marginalsinus"],"Kollektoren, Sammelgefäße und Stämme bestehen aus hintereinandergeschalteten Lymphangionen."),
c("Wie viele Kontraktionen pro Minute macht ein Lymphangion in Ruhe?",["6–10","30–40","60–80","1–2"],"6–10/Min in Ruhe; der Schrittmacher („Sinusknoten“) gibt den Rhythmus vor."),
c("Wohin mündet der Ductus thoracicus?",["In den linken Venenwinkel (V. subclavia sinister)","In den rechten Venenwinkel","In die V. cava inferior","In die Pfortader"],"Anfang = Cisterna chyli, Ende = linker Venenwinkel."),
c("Welchen Anteil der lymphpflichtigen Last transportiert der Ductus thoracicus?",["¾","¼","½","⅔"],"¾ links (Ductus thoracicus), ¼ rechts (Ductus lymphaticus dexter)."),
w("Wasserscheiden gibt es im oberflächlichen UND im tiefen Lymphgefäßsystem.",false,"Wasserscheiden gibt es nur im oberflächlichen LGS."),
m("Was gilt für Wasserscheiden?",["Es sind lymphgefäßarme Zonen zwischen Territorien","An ihnen ändert sich die Klappenrichtung","Sie werden von Anastomosen überbrückt"],["Sie sind völlig undurchlässig","Sie verlaufen nur im tiefen LGS"],"Wasserscheiden sind nicht undurchlässig – sonst gäbe es keine Umleitung bei Stau."),
c("TRANSFER: Eine Patientin hat nach Achselausräumung links einen Stau. Warum kann man trotzdem über die Wasserscheide hinweg drainieren?",["Weil Anastomosen die Territorien verbinden","Weil Wasserscheiden gar nicht existieren","Weil das tiefe LGS alles übernimmt","Weil Initiale Klappen haben"],"Anastomosen überbrücken Wasserscheiden – genau dort leitet man um."),
c("Die Initialen sind über … mit dem Bindegewebe verbunden.",["Ankerfilamente","Perizyten","Basalmembran-Poren","Taschenklappen"],"Ankerfilamente = histomechanische Koppelung: öffnen die Initialen bei Gewebedruck."),
]),

...K("02 Lymphknoten",[
c("Wie viele Lymphknoten hat der Mensch ungefähr?",["600–700","60–70","6 000","150"],"ca. 600–700 Lymphknoten."),
c("Wie lange braucht die Lymphe etwa für die Passage durch einen Lymphknoten?",["5–20 Minuten","1–2 Sekunden","2–3 Stunden","1 Tag"],"Passagezeit ca. 5–20 Min."),
c("Welche Gefäße sind zahlreicher?",["Vasa afferentia (zuführend)","Vasa efferentia (abführend)","Gleich viele","Nur ein Vas afferens"],"Mehr zu- als abführende Gefäße – dadurch wird die Lymphe „eingedickt“."),
r("Bringe den Weg der Lymphe im Lymphknoten in die richtige Reihenfolge:",["Vas afferens","Marginalsinus","Trabekelsinus","Marksinus","Vas efferens (am Hilus)"],"Vas afferens → Marginalsinus → Trabekelsinus → Marksinus → Vas efferens."),
m("Was liegt am Hilus des Lymphknotens?",["Knotenarterie","Knotenvene","Vas efferens"],["Vasa afferentia","Capsula"],"Am Hilus: Knotenarterie, Knotenvene und das abführende Gefäß. Die zuführenden Gefäße treten an der Kapsel ein."),
m("Welche Funktionen hat der Lymphknoten?",["Biologischer Filter für Partikel","Immunabwehr/Antikörperbildung","Rückresorption von Wasser (Eindickung)","Rezirkulation von Lymphozyten"],["Bildung der Bluteiweiße","Produktion von Insulin"],"Funktionen: Filter, Immunorgan, Lymphozyten-Rezirkulation, Eindickung."),
w("Frauen haben mehr, aber kleinere Lymphknoten; Männer weniger, aber größere.",true,"So steht es in deiner Notiz."),
c("Was bewirkt die Lymphonodomotorik?",["Keine rhythmische Bewegung, sie kann aber das Lumen des Marginalsinus verkleinern","Rhythmische Kontraktion 6–10×/Min","Sie schließt die Klappen","Sie bildet Lymphozyten"],"Keine Rhythmik, aber Verkleinerung des Marginalsinus → Flüssigkeit wird mobilisiert."),
t("Wie heißt die straffe Bindegewebshülle des Lymphknotens (lat.)?",["Capsula","Kapsel"],"Capsula."),
c("TRANSFER: Warum ist die Lymphe nach einem Lymphknoten „dicker“ (konzentrierter)?",["Wasser wird rückresorbiert und es gibt weniger abführende Gefäße","Es kommt Blut dazu","Der Knoten bildet Eiweiß","Die Kapsel pumpt Wasser ab"],"Rückresorption von Wasser im LK + weniger Vasa efferentia."),
]),

...K("03 Makrozirkulation & Blutdruck",[
c("Wie hoch ist der mittlere Druck in der Aorta (im Liegen)?",["100 mmHg","30 mmHg","10 mmHg","±0 mmHg"],"Aorta 100 mmHg (120/80)."),
c("Wo fällt der Druck am stärksten ab?",["An den präkapillären Arteriolen (85 → 30 mmHg)","In der Aorta","In der Vena cava","In den großen Venen"],"Präkapilläre Arteriolen = Widerstandsgefäße = peripherer Widerstand."),
c("Wie hoch ist der Druck in der Vena cava?",["±0 mmHg","10 mmHg","30 mmHg","100 mmHg"],"±0 durch Ventilebenenmechanismus → Sogwirkung."),
r("Bringe den Blutdruck von hoch nach niedrig:",["Aorta (100)","Präkapilläre Arteriole (85 → 30)","Blutkapillare (30 → 10)","Postkapilläre Venole (10)","Vena cava (±0)"],"Druckgefälle entlang des Kreislaufs."),
c("Hagen-Poiseuille: Der Strömungswiderstand ist umgekehrt proportional zu …",["der 4. Potenz des Radius","dem Radius","der Länge","der Viskosität"],"R = 8·η·L / (π·r⁴)."),
c("Der Gefäßdurchmesser wird halbiert (10 mm → 5 mm). Was passiert mit dem Widerstand?",["Er steigt auf das 16-fache","Er verdoppelt sich","Er vervierfacht sich","Er halbiert sich"],"Radius⁴: 2⁴ = 16."),
c("Venturi-Effekt: Bei Verengung (kleinerer Radius) …",["steigt die Fließgeschwindigkeit, der Druck nimmt ab","sinkt die Fließgeschwindigkeit","bleibt alles gleich","steigt der Druck und sinkt die Geschwindigkeit"],"Fließgeschwindigkeit verhält sich umgekehrt proportional zum Querschnitt."),
c("Warum fließt das Blut in den Kapillaren am langsamsten?",["Größter Gesamtquerschnitt (600 cm²)","Kleinster Gesamtquerschnitt","Höchster Druck","Dickste Wand"],"So bleibt Zeit für den Stoffaustausch."),
c("Wie hoch ist der Druck im Stehen am Fuß (arteriell / venös)?",["bis 180 / bis 90 mmHg","100 / 0 mmHg","30 / 10 mmHg","bis 90 / bis 180 mmHg"],"Je weiter unten, desto höher der hydrostatische Druck."),
w("Auf Herzhöhe ist der Druck im Stehen und im Liegen derselbe.",true,"Deine Notiz: hydrostatische Nullebene."),
t("Wie nennt man das „Versacken“ von Blut in den Venen? (2 Wörter)",["venöses Pooling","Pooling","venöser Pool"],"Venöses Pooling bei längerer Belastung."),
c("TRANSFER: Warum tut eine gesunde Muskelpumpe beim Gehen dem Bein gut?",["Sie senkt den venösen Druck im Bein deutlich","Sie erhöht den arteriellen Druck","Sie verengt die Arterien","Sie schließt alle Venenklappen"],"Beim Gehen sind die Beinvenendrücke deutlich niedriger als im Stehen; bei gestörter Pumpe: ambulatorische Hypertension."),
]),

...K("04 Mikrozirkulation, Kapillare, Glykokalyx",[
r("Reihenfolge der Mikrozirkulation:",["Präkapilläre Arteriole","Blutkapillare","Postkapilläre Venole"],"Terminale Endstrombahn."),
c("Arterieller Blutdruck = …",["peripherer Widerstand × Herzzeitvolumen","BKD × KOD","Herzfrequenz − Widerstand","Schlagvolumen ÷ Widerstand"],"RR = Widerstand × HZV."),
c("Die präkapillären Arteriolen sind weit gestellt (Dilatation). Was folgt?",["Blutdruck ↓, Blutkapillardruck ↑","Blutdruck ↑, BKD ↓","Beide ↑","Beide ↓"],"Tabelle auf Seite 04: Dilatation → RR niedrig, BKD hoch."),
c("Starke Konstriktion der Arteriolen führt zu …",["hohem RR, niedrigem BKD","niedrigem RR, hohem BKD","hohem RR, hohem BKD","niedrigem RR, niedrigem BKD"],"Davor gestaut, danach „abgefangen“."),
c("Was ist Vasomotion?",["Rhythmische Pulsation der präkap. Arteriolen, 6–12×/Min","Muskelkontraktion der Lymphknoten","Gefäßneubildung","Klappenschluss der Venen"],"Chemisch gesteuert; moduliert BKD, bewegt Gewebsflüssigkeit, fördert Lymphbildung."),
z("Ordne den Kapillartyp zu:",[["Kontinuierlich","Muskel, Lunge, Haut"],["Gefenstert","Dünndarm, Drüsen, Fettgewebe"],["Diskontinuierlich","Knochenmark, Leber, Milz"]],"Je größer die Lücken, desto leichter verlassen große Eiweiße die Blutbahn."),
w("Der Eiweißgehalt der interstitiellen Flüssigkeit ist in allen Organen gleich.",false,"Er ist organspezifisch – wegen der unterschiedlich großen Kapillarlücken."),
c("Wie dick ist die Glykokalyx etwa?",["0,2–3 µm","20–30 µm","1–2 mm","5–10 µm"],"Die Kapillare selbst ist 5–10 µm stark."),
m("Aufgaben der Glykokalyx:",["Gleitschicht","Schutzschicht (Zellen haften nicht)","Steuerung der Permeabilität","Einfluss auf das Starling-Gleichgewicht"],["Muskelkontraktion der Kapillare","Bildung von Lymphe"],"Seite 04, Aufgaben."),
m("Was verändert die Dicke der Glykokalyx?",["Entzündungsvorgänge","Venöser Stress / CVI","Abnormale Druckveränderungen","Ernährung"],["Körpergröße","Haarfarbe"],"Faktoren: neuronale Reize, Druck (RR/BKD/venös/CVI), Entzündung, Ernährung."),
c("TRANSFER: Die Glykokalyx löst sich auf (z. B. bei CVI). Was passiert?",["Blut kommt in Kontakt mit der Wand → Entzündung/Thromboseneigung","Die Kapillare wird dichter","Der Blutdruck sinkt sofort","Nichts"],"Folgen: Plaques, Bluthochdruck, Arteriosklerose, Phlebitis, Thrombose."),
c("Wie lange dauert die Passage durch die Kapillare (für 1–3 mm) – nur so ist der Austausch möglich?",["bis zu 5 s","0,01 s","1 Minute","10 Minuten"],"Verlangsamung in den Kapillaren (Aorta: 20 cm/s)."),
]),

...K("05 Diffusion, Osmose, Ultrafiltration, Transzytose",[
c("Welcher Anteil der Stoffbewegungen läuft über Diffusion?",["ca. 99 %","ca. 50 %","ca. 10 %","ca. 1 %"],"Diffusion ca. 240 l/min vs. Ultrafiltration ca. 20 ml/min."),
c("Wodurch wird Diffusion ausgelöst?",["Brown'sche Molekularbewegung (kein zusätzlicher Energiebedarf)","Muskelarbeit der Zelle","Blutdruck","Eiweißkonzentration"],"Wärmebewegung der Moleküle."),
m("Diffusion läuft schneller bei …",["höherer Temperatur","kleineren Teilchen","größerem Konzentrationsunterschied","kürzerer Entfernung"],["größerer Entfernung","kleinerer Berührungsfläche"],"Seite 05."),
c("Wie hoch ist der KOD PL bei 7 g Eiweiß/100 ml?",["25 mmHg","10 mmHg","50 mmHg","100 mmHg"],"Osmotischer Druck einer Eiweißlösung = onkotischer Druck („Sog“)."),
c("Welche Kraft ist hauptverantwortlich für die Reabsorption aus dem Interstitium?",["KOD PL","BKD","ID","Diffusion"],"Aufgabe der Bluteiweiße: Wasser im Blut binden."),
c("Wann findet Ultrafiltration statt?",["Wenn der Druck höher ist als der KOD PL (25 mmHg)","Wenn der KOD PL größer ist als der Druck","Nur bei Fieber","Nur in Venen"],"Druck > KOD PL → Ultrafiltrat."),
c("Was ist das Netto-Ultrafiltrat?",["Brutto minus die aus dem Interstitium reabsorbierte Menge („Restwasser“)","Alles, was filtriert wird","Die Menge Diffusion","Die Eiweißlast"],"Brutto = „Alles“ (ca. 20 ml/min), Netto = „Restwasser“."),
c("Warum ist die Ultrafiltration trotz kleiner Menge (20 ml/min) so wichtig?",["Für die Ödementstehung entscheidend","Sie ist die Hauptnährstoffversorgung","Sie bestimmt die Herzfrequenz","Sie ist gar nicht wichtig"],"Verschwindend gering gegenüber 240 000 ml/min Diffusion – aber ödemrelevant."),
r("Transzytose – Reihenfolge:",["Endozytose (Aufnahme)","Transport im Vesikel","Exozytose (Ausschleusung)"],"Rezeptorvermittelter Transport durch die Zelle."),
c("Zytopempsis bedeutet …",["Transport durch die Zelle („Zell-Paket-Post“)","Transport zwischen den Zellen","Aufnahme von Gasen","Zellteilung"],"Deine Notiz."),
w("Eiweiße können die Blutbahn auch über Fenestrierungen und Junktionen verlassen, nicht nur über Transzytose.",true,"Drei Wege: Junktionen, Fenestrierungen, Transzytose."),
c("TRANSFER: Warum ist „Bergaufdiffusion“ von Eiweiß aus dem Interstitium ins Plasma nicht möglich?",["Die Konzentration im Plasma ist immer höher","Die Kapillarwand ist offen","Eiweiß ist zu klein","Der Druck ist zu niedrig"],"Diffusion geht nur vom hohen zum niedrigen Konzentrationsniveau; die Kapillarwand ist semipermeabel."),
]),

...K("06 Starling'sches Gleichgewicht",[
z("Ordne zu:",[["BKD","Blutkapillardruck"],["ID","Interstitieller Druck"],["KOD PL","Kolloidosmotischer Druck im Plasma"],["KOD IF","Kolloidosmotischer Druck der interstitiellen Flüssigkeit"]],"Die vier Kräfte."),
c("Wie viel der filtrierten Menge wird etwa reabsorbiert?",["ca. 90 %","ca. 10 %","50 %","100 %"],"Die übrigen 10 % = Nettoultrafiltrat = lymphpflichtige Wasserlast."),
c("Effektive ultrafiltrierende Kraft (EUK) =",["BKD − ID","KOD PL − KOD IF","BKD + KOD PL","ID − KOD IF"],"EUK = BKD − ID; ERK = KOD PL − KOD IF."),
c("Effektive resorbierende Kraft (ERK) =",["KOD PL − KOD IF","BKD − ID","BKD − KOD PL","ID + KOD IF"],"Siehe oben."),
c("Wann findet Ultrafiltration statt?",["BKD > KOD PL","KOD PL > BKD","ID > BKD","immer"],"Umgekehrt: KOD PL > BKD → Resorption."),
c("Starling beschrieb sein Prinzip …",["1908","1808","1958","2008"],"Ernest Starling 1908."),
c("Was nahm Starling als konstant an?",["KOD IF und ID","BKD und KOD PL","k und σ","Nichts"],"Hauptkräfte sind BKD und KOD PL."),
c("Was ist die lymphpflichtige Wasserlast?",["Was im Interstitium bleibt (Nettoultrafiltrat)","Alles Filtrat","Nur das Eiweiß","Der KOD IF"],"Je nach Körperstelle werden 0–100 % in Lymphgefäße resorbiert – der Rest bleibt als Wasserlast."),
m("Was lässt den BKD steigen?",["Akute Entzündung","Wärme","Venöses Abflusshindernis (Thrombose, CVI, Herzinsuffizienz)","Körperliche Aktivität / klassische Massage"],["Hypoproteinämie","Kachexie"],"Aktive und passive Hyperämie."),
m("Was lässt den KOD PL sinken?",["Mangelernährung","Leberzirrhose","Eiweißverlust über Niere/Darm/Haut"],["Entzündung (KOD IF)","Wärme"],"Hypoproteinämie = Wasserbindekraft zu gering."),
c("Wodurch steigt der KOD IF?",["Mehr Eiweiß im Gewebe (alle lymphostatischen Ödeme, akute Entzündung)","Eiweißmangel im Blut","Hoher Blutdruck","Kachexie"],"Eiweißgehalt im Gewebe steigt."),
c("Was bedeutet σ (Sigma) in der Starling-Formel?",["Kolloidosmotischer Reflexionskoeffizient (Durchlässigkeit der Wand für Eiweiß)","Filtrationskoeffizient","Blutdruck","Zeitkonstante"],"k = Wasserdurchlässigkeit im Verhältnis zur Oberfläche."),
c("TRANSFER: Nach erfolgreicher Entstauung sinkt der Gewebedruck (ID). Was bedeutet das für die EUK?",["Sie steigt (BKD − ID wird größer)","Sie sinkt","Sie bleibt gleich","Sie wird 0"],"Darum braucht man danach Kompression, die den ID wieder erhöht."),
]),

...K("07 Lymphpflichtige Lasten",[
r("Nenne die Eselsbrücke der 6 Lasten in der richtigen Reihenfolge:",["Wasser","Eiweiß","Hyaluron","Fett","Zellen","Liquor"],"Wasser – Eiweiß – Hyaluron – Fett – Zellen – Liquor."),
c("Wie viel Tageslymphzeitvolumen ist in Ruhe normal?",["ca. 1–3 l","ca. 10 l","ca. 100 ml","ca. 20 l"],"Initial werden 5–10 l gebildet; bei Bedarf 10-fach, kurzfristig 50-fach."),
c("Wie viel Eiweiß gelangt pro Tag ins Interstitium?",["80–200 g","1–2 g","1 kg","10 mg"],"Albumine, Globuline; Rückführung nur durch das LGS."),
c("Hyaluronsäure: 1 g bindet …",["500 ml Wasser","5 ml Wasser","50 ml Wasser","5 l Wasser"],"Deine Notiz."),
c("Wie hoch ist die Halbwertszeit der Hyaluronsäure?",["1,5 Tage","15 Minuten","1 Monat","1 Jahr"],"1/3 wird pro Tag ersetzt; Abbau vor allem in der Haut."),
c("Welche Fette sind lymphpflichtig?",["LCT (langkettig)","MCT (mittelkettig)","Kurzkettige Fettsäuren","Alle gleich"],"MCT gehen direkt ins Blut."),
c("Wie heißen die Fett-Eiweiß-Pakete, die die Lymphe milchig färben?",["Chylomikronen","Lymphozyten","Chylusfilamente","Triglyzeride"],"Lymphe des Dünndarms = Chylus (Milchsaft)."),
w("MCT-Fette werden bei Pankreasinsuffizienz eingesetzt, weil sie ohne fettspaltende Enzyme direkt ins Blut gelangen.",true,"Deine Notiz."),
c("Welche Zellen machen über 90 % der Zellen in der Lymphe aus?",["Lymphozyten","Erythrozyten","Thrombozyten","Makrophagen"],"Lymphozyten."),
c("Was geschieht mit Zelllast und Krebszellen?",["Sie werden in den Lymphknoten abgefiltert/neutralisiert","Sie gehen ins Blut","Sie werden in der Haut abgebaut","Sie bleiben im Gewebe"],"Filter- und Immunfunktion."),
c("Wie viel % der zerebralen Flüssigkeit werden ins LGS resorbiert?",["ca. 98 %","ca. 2 %","50 %","0 %"],"Über perineuro-lymphatische/hämangio-lymphatische Verbindungen."),
c("TRANSFER: Warum ist die Frage „Welche Last ist erhöht?“ so wichtig?",["Sie bestimmt die Ödemform und damit die Therapie","Sie bestimmt die Medikamentendosis","Sie ist nur theoretisch","Sie bestimmt den Blutdruck"],"Wasserlast ↑ → dynamische Insuffizienz; Eiweißlast ↑ → eiweißreiches Ödem, usw."),
]),

...K("08 Aufgaben des LGS, Sicherheitsventil",[
z("Ordne die Abkürzung zu:",[["LL","Lymphpflichtige Last"],["LZV","Lymphzeitvolumen"],["TK","Transportkapazität"],["FR","Funktionelle Reserve"]],"FR = TK − LZV."),
c("Die zwei Hauptaufgaben des LGS (deine Notiz):",["Rücktransport der Plasmaproteine + Regelung des interstitiellen Flüssigkeitshaushalts","Blutbildung + Verdauung","Sauerstofftransport + Wärmeregulation","Hormonbildung + Atmung"],"Seite 08."),
c("Wie weit kann das gesunde LGS seine Leistung steigern?",["Bis zum 10-fachen, kurzfristig bis zum 50-fachen","Bis zum 2-fachen","Gar nicht","Bis zum 1000-fachen"],"Funktionelle Reserve reicht für den Alltag."),
c("Wodurch steigert das LGS die Lymphbildung?",["Histomechanische Koppelung über Ankerfilamente","Herzschlag","Klappen","Atmung"],"Mehr Gewebsflüssigkeit → Filamente ziehen Initiale auf."),
c("Wodurch steigt der Lymphtransport?",["Frank-Starling-Mechanismus der Lymphangione, Gewebshormone, Sympathikus","Nur durch das Herz","Nur durch Muskelpumpe","Gar nicht"],"Dehnungsrezeptoren in der Wand → Eigenreflex."),
w("Der Frank-Starling-Mechanismus der Lymphangione ist die wissenschaftliche Grundlage der MLD/KPE.",true,"Seite 08 „Wichtig!“."),
c("Was bedeutet Suffizienz?",["TK ≥ LL → kein Ödem","TK < LL","LL = 0","TK = 0"],"Insuffizienz = TK < LL → Ödem."),
m("Welche Kräfte treiben die Lymphströmung?",["Lymphangiomotorik","Haut-, Muskel- und Gelenkpumpe","Atmung/Zwerchfell","Pulsation benachbarter Arterien"],["Nur das Herz","Schwerkraft allein"],"Seite 08."),
m("Welche äußeren Anwendungen fördern den Lymphfluss?",["MLD","Bewegung","Atmung","Lagerung"],["Wärmeanwendung","Klassische Massage"],"Wärme/klassische Massage erhöhen den BKD."),
c("Welche Frequenz hat der Schrittmacher („sinusknotenähnliche Struktur“)?",["6–12/Min","60–80/Min","1/Min","120/Min"],"Amplitude und Frequenz werden bei Bedarf angepasst."),
c("TRANSFER: Warum ist ein Ödem bei gesundem LGS selten?",["Weil die Sicherheitsventilfunktion LL bedarfsgerecht kompensiert","Weil das Herz kompensiert","Weil Wasser nie ins Gewebe geht","Weil die Venen alles aufnehmen"],"Ein gesundes LGS verhindert Ödeme – nur ein insuffizientes führt zum extrazellulären Ödem."),
]),

);
