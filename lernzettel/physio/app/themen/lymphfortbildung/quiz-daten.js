/* Quiz Lymphfortbildung – aus deinen Lernzetteln, Skripten und den 93 Prüfungsfragen.
   Hilfsfunktionen: c = Auswahl, m = Mehrfach, w = wahr/falsch, t = Text, r = Reihenfolge, z = Zuordnung, h = Bild anklicken */
const c=(frage,optionen,richtig,erklaerung,bild)=>({typ:'choice',frage,optionen,richtig,erklaerung,bild});
const m=(frage,optionen,richtig,erklaerung)=>({typ:'multi',frage,optionen,richtig,erklaerung});
const w=(frage,richtig,erklaerung)=>({typ:'wahrfalsch',frage,richtig,erklaerung});
const t=(frage,antworten,erklaerung)=>({typ:'text',frage,antworten,erklaerung});
const r=(frage,items,erklaerung)=>({typ:'reihenfolge',frage,items,erklaerung});
const z=(frage,paare,erklaerung)=>({typ:'zuordnung',frage,paare,erklaerung});
const h=(frage,bild,zonen,erklaerung)=>({typ:'hotspot',frage,bild,zonen,erklaerung});

window.QUIZ={titel:"Quiz Lymphfortbildung",fragen:[

/* ---------- 01–02 Aufbau, Lymphknoten ---------- */
r("Bringe den Weg der Lymphe in die richtige Reihenfolge (Anfang → Ende):",["Initiale Lymphsinus","Präkollektor","Kollektor","Sammelgefäß","Lymphstamm","Venenwinkel"],"Seite 01: Initiale → Präkollektoren → Kollektoren → Sammelgefäße → Lymphstämme (+ Lymphknoten dazwischen) → Venenwinkel."),
c("Welche Aussage über initiale Lymphgefäße stimmt?",["Sie haben Klappen und transportieren","Sie beginnen blind, sind klappenlos und nehmen Gewebsflüssigkeit auf","Sie bestehen aus Lymphangionen","Sie liegen nur im tiefen LGS"],1,"Initiale: blind beginnend, resorptiv, klappenlos (deine Notiz 'Klappenlos'). Lymphangione = Kollektoren."),
t("Wie heißt die Zusatzstruktur, die initiale Lymphgefäße mit dem Bindegewebe verbindet und beim Öffnen hilft? (1 Wort)",["Ankerfilamente","Ankerfilament"],"Histomechanische Koppelung über die Ankerfilamente (Seite 08)."),
c("Wie viele Lymphangion-Kontraktionen pro Minute sind in Ruhe normal (Skript S. 8)?",["1–2","6–10","30–40","60–80"],1,"6–10/Min in Ruhe; Grundrhythmus der sinusknotenähnlichen Struktur 6–12/Min."),
c("Wohin mündet der Ductus thoracicus?",["Rechter Venenwinkel","Linker Venenwinkel (V. subclavia sinister)","V. cava inferior","Vena portae"],1,"Linker Venenwinkel; Anfang = Cisterna chyli; transportiert ¾ der lymphpflichtigen Last (deine Notiz)."),
c("Welchen Anteil der lymphpflichtigen Last transportiert der Ductus thoracicus?",["¼","½","⅔","¾"],3,"¾; der Ductus/Truncus lymphaticus dexter ¼."),
c("Wie breit ist eine lymphatische Wasserscheide etwa (deine Notiz)?",["1 Fingerbreit","3 Patientenfinger breit","1 Handbreit","10 cm"],1,"3 Patientenfinger breit; cutane lymphgefäßarme Zone (Interterritorialzone)."),
m("Was gilt für lymphatische Wasserscheiden?",["Klappenrichtung ändert sich","Gibt es nur im oberflächlichen LGS","Werden durch Anastomosen überbrückt","Sie sind absolut undurchlässig"],[0,1,2],"Wasserscheiden sind überbrückbar – das nutzt die MLD (Zusammenhangsseite)."),
w("Lymphknoten haben mehr ableitende (efferente) als zuführende (afferente) Gefäße.",false,"Umgekehrt: mehr afferente (zuführende) als efferente."),
m("Funktionen des Lymphknotens (Seite 02):",["Biologischer Filter","Ort der Immunabwehr","Rezirkulation von Lymphozyten","Rückresorption von Wasser","Bildung von Plasmaproteinen"],[0,1,2,3],"Plasmaproteine werden nicht im LK gebildet. Passagezeit der Lymphe 5–20 Minuten."),
c("Wie viele Lymphknoten hat der Mensch ungefähr?",["50–100","200–300","600–700","1500–2000"],2,"ca. 600–700. Frauen: mehr, aber kleiner; Männer: weniger, aber größer (deine Notiz)."),
h("Klicke im Lymphknoten auf das abführende Gefäß (Vas efferens).","bilder/lymphknoten-leer.png",[{x:70,y:52,w:10,h:9}],"Das Vas efferens verlässt den Lymphknoten am Hilus (rechts, neben Arterie und Vene)."),
h("Klicke auf den Sekundärfollikel (Lymphozytenbildung).","bilder/lymphknoten-leer.png",[{x:38,y:49,w:13,h:10}],"Follikel = Lymphozytenreiches Areal in der Rinde."),
h("Klicke auf das zuführende Gefäß (Vas afferens) oben links.","bilder/lymphknoten-leer.png",[{x:38,y:31,w:11,h:7}],"Vasa afferentia sind zahlreicher und münden von außen in den Marginalsinus."),
h("Klicke auf die Cisterna chyli (Beginn des Ductus thoracicus).","bilder/koerper-lk-gruppen-leer.png",[{x:53,y:44,w:10,h:6}],"Die Cisterna chyli liegt im oberen Bauchraum, hier laufen Trunci lumbales und Truncus intestinalis zusammen."),
h("Klicke auf die Kniekehlen-Lymphknoten (Nll. poplitei).","bilder/koerper-lk-gruppen-leer.png",[{x:50,y:69,w:9,h:7}],"Nll. poplitei in der Kniekehle."),
h("Klicke auf die Achsel-Lymphknoten (Nll. axillares) am rechten Bildrand.","bilder/koerper-lk-gruppen-leer.png",[{x:69,y:30,w:11,h:6}],"Nll. axillares sammeln Arm und oberen Rumpfquadranten."),

/* ---------- 03 Blutdruck ---------- */
c("Wo findet der größte Druckabfall im Gefäßsystem statt?",["Aorta","Große Arterien","Präkapilläre Arteriolen","Große Venen"],2,"85 → 30 mmHg: Widerstandsgefäße = peripherer Widerstand.","bilder/blutdruck-liegen.png"),
t("Welcher Blutdruck herrscht in der Vena cava im Liegen (mmHg)?",["0","±0","+/-0","null"],"±0 mmHg durch Ventilebenenmechanismus/Sog."),
z("Ordne die Druckwerte im Liegen zu:",[["Aorta","100 mmHg"],["Große Arterien","90 mmHg"],["Kleine Venen","8 mmHg"],["Postkap. Venolen","10 mmHg"]],"Seite 03."),
c("Wie verhält sich der Strömungswiderstand zum Gefäßradius (Hagen-Poiseuille)?",["proportional zu r","umgekehrt proportional zu r","umgekehrt proportional zu r⁴","unabhängig vom Radius"],2,"R ~ 1/r⁴: Radius halbiert → Widerstand 16-fach."),
c("Durchmesser halbiert (10 mm → 5 mm). Um welchen Faktor steigt der Strömungswiderstand?",["2","4","8","16"],3,"2⁴ = 16."),
c("Was beschreibt der Venturi-Effekt?",["Bei Verengung sinkt die Geschwindigkeit","Bei Verengung steigt die Fließgeschwindigkeit, der Druck nimmt ab","Der Druck steigt mit der Viskosität","Der Widerstand sinkt bei Verengung"],1,"Seite 03."),
w("Nur etwa 15 % des Blutes befinden sich in den Arterien.",true,"Deine Notiz auf S. 15."),
c("Im Stehen am Fuß ist der arterielle Druck ungefähr …",["60 mmHg","100 mmHg","180 mmHg","300 mmHg"],2,"Arteriell bis 180, venös bis 90 mmHg (Skript S. 16).","bilder/blutdruck-stehen.png"),

/* ---------- 04 Mikrozirkulation ---------- */
m("Zur Mikrozirkulation (terminale Endstrombahn) gehören:",["Präkapilläre Arteriolen","Blutkapillaren","Postkapilläre Venolen","Aorta","Große Venen"],[0,1,2],"Die drei kleinsten Abschnitte."),
c("Was passiert bei Dilatation der präkapillären Arteriolen?",["Arterieller Blutdruck ↑, BKD ↓","Arterieller Blutdruck ↓, BKD ↑","Beide ↑","Beide ↓"],1,"Dilatation = peripherer Widerstand niedrig → RR niedrig, BKD hoch."),
c("Arterieller Blutdruck = …",["HZV ÷ peripherer Widerstand","peripherer Widerstand × Herzzeitvolumen","BKD − ID","KOD − BKD"],1,"Seite 04."),
t("Wie oft pro Minute pulsieren die präkapillären Arteriolen (Vasomotion)? Zahl oder Bereich:",["6-12","6–12","6 bis 12","6-12 mal"],"6–12/Min, chemisch gesteuert; fördert die Lymphbildung."),
z("Ordne den Kapillartyp dem Vorkommen zu:",[["Kontinuierlich","Muskel, Lunge, Haut"],["Gefenstert","Darmschleimhaut, Drüsen, Fett"],["Diskontinuierlich","Knochenmark, Leber, Milz"]],"Kontinuierlich = häufigste Form."),
m("Aufgaben der Glykokalyx:",["Gleitschicht","Verhindert das Anhaften von Blutzellen","Steuert die Permeabilität","Bildet Antikörper","Beeinflusst das Starling-Gleichgewicht"],[0,1,2,4],"Antikörper werden im Lymphknoten gebildet."),
w("Löst sich die Glykokalyx auf, können Plaques, Arteriosklerose oder Entzündungen entstehen.",true,"Seite 04."),

/* ---------- 05 Diffusion, Osmose ---------- */
c("Wie viel Prozent der Stoffbewegungen im Körper erfolgen per Diffusion?",["ca. 50 %","ca. 80 %","ca. 99 %","ca. 10 %"],2,"99 %, ca. 240 Liter pro Minute."),
c("Wie viel Ultrafiltrat entsteht pro Minute (Brutto)?",["20 ml","240 ml","2 l","20 l"],0,"ca. 20 ml/min – klein, aber ödemrelevant."),
c("Wie hoch ist der kolloidosmotische Druck des Plasmas (KOD_PL)?",["5 mmHg","25 mmHg","50 mmHg","100 mmHg"],1,"7 g Eiweiß/100 ml → 25 mmHg."),
w("Die Diffusion braucht zusätzlich Energie (ATP).",false,"Nein: Brown'sche Molekularbewegung = Wärmebewegung der Moleküle."),
r("Transzytose – bringe die Schritte in die richtige Reihenfolge:",["Endozytose (Aufnahme)","Transport durch die Zelle (Vesikel)","Exozytose (Ausschleusung)"],"Seite 05."),
c("Wie heißt der Transport von Eiweiß durch die Endothelzelle in Vesikeln noch?",["Zytopempsis","Diapedese","Margination","Pinozytose nur im Darm"],0,"Zytopempsis = 'Zellpaketpost' (deine Notiz)."),
c("Was bedeutet 'Brutto-Ultrafiltrat' nach deiner Merkhilfe?",["Alles","Restwasser","Nur Eiweiß","Nur Zellen"],0,"Brutto = Alles; Netto = Restwasser."),

/* ---------- 06 Starling ---------- */
t("Schreibe die vereinfachte Starling-Formel für das Nettoultrafiltrat N (BKD, ID, KODPL, KODIF; mit Klammern):",["(BKD-ID)-(KODPL-KODIF)","(BKD - ID) - (KODPL - KODIF)","N=(BKD-ID)-(KODPL-KODIF)","N = (BKD - ID) - (KODPL - KODIF)"],"N = (BKD − ID) − (KODPL − KODIF) = EUK − ERK."),
c("Wie viel Prozent der Ultrafiltration werden nach Starling normalerweise reabsorbiert?",["50 %","70 %","90 %","99 %"],2,"90 % reabsorbiert, 10 % = lymphpflichtige Wasserlast."),
c("Welcher Druck ist die Hauptkraft der Resorption?",["BKD","ID","KOD_PL","KOD_IF"],2,"KOD_PL = Sog des Blutes."),
m("Was erhöht das Nettoultrafiltrat?",["BKD steigt","ID sinkt","KOD_PL sinkt","KOD_IF sinkt","Kapillarpermeabilität steigt"],[0,1,2,4],"KOD_IF steigt (nicht sinkt) bei Eiweiß im Gewebe."),
z("Ordne Ursache → Folge:",[["Aktive Hyperämie","BKD steigt"],["Hypoproteinämie","KOD_PL sinkt"],["Kachexie, nach Entstauung","ID sinkt"],["Lymphostatische Ödeme","KOD_IF steigt"]],"Seite 06."),
w("Wärme und klassische Massage erhöhen die Wasserlast.",true,"Aktive Hyperämie → BKD ↑."),
c("k in der Starling-Formel ist …",["der Reflexionskoeffizient","der Blutkapillarfiltrationskoeffizient","der Lymphkoeffizient","die Viskosität"],1,"σ = kolloidosmotischer Reflexionskoeffizient."),

/* ---------- 07 Lasten ---------- */
m("Welche gehören zu den lymphpflichtigen Lasten?",["Wasserlast","Eiweißlast","Hyaluronsäure","Fettlast","Zelllast","Liquor/zerebrale Flüssigkeit","Glukose"],[0,1,2,3,4,5],"Zucker/Aminosäuren gehen ins Blut."),
c("Wie viel Eiweiß verlässt täglich die Blutbahn (Eiweißlast)?",["5–10 g","80–200 g","1 kg","ca. 1 g"],1,"80–200 g/Tag; Rückführung nur über das LGS."),
c("Wie viel Wasser bindet 1 g Hyaluronsäure (deine Notiz)?",["5 ml","50 ml","500 ml","5 l"],2,"1 g bindet 500 ml Wasser."),
c("Wie heißen die Fettpartikel, die über das Lymphsystem aus dem Darm transportiert werden?",["Chylomikronen","Lipasen","Triglyceride (frei)","Cholesterinester allein"],0,"Chylomikronen färben die Lymphe milchig = Chylus."),
c("Welche Fette gehen direkt ins Blut, nicht in die Lymphe?",["LCT (langkettig)","MCT (mittelkettig)","Cholesterin","Chylomikronen"],1,"MCT → Blutkapillaren (Diät bei Darmlymphödem)."),
t("Wie heißt die Lymphe des Dünndarms? (1 Wort)",["Chylus","Milchsaft"],"Chylus (Milchsaft)."),
c("Wie hoch ist der Anteil der Lymphozyten an den Zellen in der Lymphe?",["~10 %","~50 %","über 90 %","100 %"],2,"Über 90 %."),
c("Wie viel Lymphe wird initial gebildet, wie viel ist das Tageslymphzeitvolumen (Ruhe)?",["Initial 1–3 l, Tages-LZV 5–10 l","Initial 5–10 l, Tages-LZV 1–3 l","Beide 2 l","Beide 10 l"],1,"Eindickung in den Lymphknoten."),

/* ---------- 08 Sicherheitsventil ---------- */
t("Was bedeutet TK? (ausgeschrieben)",["Transportkapazität"],"TK = maximales LZV."),
t("Formel funktionelle Reserve (FR): FR = ? − ?",["TK-LZV","TK - LZV","TK – LZV","TK−LZV"],"FR = TK − LZV."),
m("Wie reagiert das LGS bei steigender Last (Sicherheitsventilfunktion)?",["Mehr Lymphbildung (Ankerfilamente)","Mehr Transport (Frank-Starling)","Gewebshormone","Sympathikus","Abbau der Lymphgefäße"],[0,1,2,3],"Seite 08."),
c("Welcher Mechanismus ist die wissenschaftliche Grundlage der MLD/KPE?",["Starling-Gleichgewicht","Frank-Starling-Mechanismus der Lymphangione","Venturi-Effekt","Ohm'sches Gesetz"],1,"Druckrezeptoren → Eigenreflex."),
c("Wie hoch kann das gesunde LGS seine Last bewältigen?",["2-fach","bis 10-fach, kurzfristig bis 50-fach","nur 1,5-fach","100-fach dauerhaft"],1,"Seite 08."),
w("Die Lymphonodomotorik ist eine rhythmische Bewegung wie die Lymphangiomotorik.",false,"Nein, sie ist 'nicht als rhythmische Bewegung zu verstehen'."),

/* ---------- 09–10 Insuffizienz, Herz ---------- */
c("Wann liegt eine Insuffizienz des LGS vor?",["TK ≥ LL","TK < LL","TK = 0","LL = 0"],1,"Insuffizienz = TK < LL = Ödem."),
z("Ordne zu:",[["Dynamische Insuffizienz","TK normal, LL ↑↑, LGS gesund"],["Mechanische Insuffizienz","TK ↓, LL normal"],["Sicherheitsventilinsuffizienz","TK ↓ und LL ↑"],["Latenzstadium","TK ↓, aber noch ≥ LL"]],"Seite 09."),
c("Welche Insuffizienz ist keine Indikation für MLD, sondern für Kompression/Ursachentherapie?",["Dynamische","Mechanische","Sicherheitsventil","Alle"],0,"Eiweißarm, kein LGS-Schaden."),
w("Beim eiweißarmen Ödem entstehen mit der Zeit Bindegewebsproliferationen.",false,"Nur beim eiweißreichen."),
c("Beim Latenzstadium des Lymphödems (Stadium 0) …",["besteht eine deutliche Schwellung","ist das LGS geschädigt, aber TK ≥ LL – keine Schwellung","kann es nicht lebenslang bleiben","ist nur MLD sinnvoll"],1,"Patient kann lebenslang in der Latenzphase bleiben."),
c("Die Rechtsherzinsuffizienz führt zu welcher Insuffizienzform?",["Dynamische","Mechanische","Hämodynamische (Sonderform der Sicherheitsventilinsuffizienz)","Gar keiner"],2,"Venenwinkel-Stau → TK ↓ und Wasserlast ↑."),
m("Typische Zeichen der Rechtsherzinsuffizienz:",["Halsvenen gestaut","Aszites","Beinödeme, abends zunehmend","Rasselgeräusche über der Lunge","Leberschwellung"],[0,1,2,4],"Rasselgeräusche = Linksherz."),
c("Welche NYHA-Stufe bedeutet 'Beschwerden in Ruhe'?",["I","II","III","IV"],3,"NYHA IV; III = dekompensiert (schon bei einem Stockwerk Tachykardie)."),
w("Kardiale Ödeme sind eine absolute Kontraindikation für MLD/KPE.",true,"Therapie ärztlich mit Diuretika."),

/* ---------- 11–12 Entzündung, sterile Entzündung ---------- */
z("Entzündungszeichen:",[["Rubor","Rötung"],["Calor","Überwärmung"],["Tumor","Schwellung"],["Dolor","Schmerz"],["Functio laesa","gestörte Funktion"]],"Seite 11."),
r("Pathophysiologie der akuten Entzündung – Reihenfolge:",["Mediatoren (Histamin …) freigesetzt","Aktive Hyperämie, Wasserlast ↑","Permeabilität ↑, Eiweiß-/Zelllast ↑","Lymphgefäßspasmus","Eiweißreiches Ödem → Hypoxie, Zelltod"],"Teufelskreis (Circulus vitiosus)."),
c("Die PEACE-Regel enthält als 'A' …",["Antibiotika","Avoid (Entzündungshemmer/Eis vermeiden)","Aktivität","Anheben"],1,"Avoid anti-inflammatories."),
t("Wofür steht das 'L' in PEACE & LOVE? (1 Wort)",["Load","Belastung"],"Load = Belastung."),
c("Wie lange dauert die Exsudationsphase normalerweise?",["Minuten","ca. 1 Tag","ca. 2 Wochen","3 Monate"],1,"Dann proliferative Phase (2.–10. Tag), Narbenbildung bis ca. 15 Monate."),
m("Bei welchen Erkrankungen ist die MLD adjuvant (unterstützend)?",["CRPS Stadium I/II","Sklerodermie","Rheumatoide Arthritis","MS","Akutes Erysipel"],[0,1,2,3],"Erysipel = absolute KI."),
c("Was gilt bei Sklerodermie (deine Notiz)?",["Kompression ja, MLD nein","KI für Kompression, MLD ja","Beides nein","Beides ja"],1,"Raynaud-Syndrom."),
t("Nach welchen Kriterien wird die CRPS diagnostiziert? (Name, 1 Wort)",["Budapest","Budapestkriterien","Budapest-Kriterien"],"Budapest-Kriterien."),

/* ---------- 13 CVI ---------- */
z("Ordne Widmer-Stadien zu:",[["Stadium 0","lymphatische Kompensation"],["Stadium 1","Phlebödem (dynamisch)"],["Stadium 2","CVI + Lymphödem (Sicherheitsventil)"],["Stadium 3","Ulcus cruris"]],"MLD/KPE: nicht in 1, indiziert ab 2."),
c("Therapie der CVI Stadium 1?",["KPE","MLD allein","Kompressionsstrumpf und Bewegung","OP"],2,"MLD/KPE ist nicht indiziert."),
c("Was ist die Virchow'sche Trias (Thromboseursache)?",["Gefäßwandschaden, Gerinnungsstörung, Strömungsverlangsamung","Rubor, Calor, Dolor","BKD, ID, KOD","Hyperämie, Exsudation, Emigration"],0,"Seite 13."),
c("Akute Thrombose: wie lange keine MLD am betroffenen Gebiet?",["1 Woche","ca. 4–6 Wochen","3 Monate","Nie wieder"],1,"Absolute lokale KI; Kompression soll aber erfolgen."),
w("Das tiefe LGS ist bei der PTS wichtiger als das oberflächliche.",false,"Das oberflächliche LGS ist intakt und wichtiger (deine Notiz: umgekehrt bei Venen)."),
c("Wie hoch ist die Ulkus-Rezidivrate mit/ohne Kompression (deine Notiz)?",["von 20 % auf 80 %","von 80 % auf 20 %","von 50 % auf 25 %","gleich"],1,"Kompression senkt Rezidive von 80 % auf 20 %."),
t("Wofür steht das 'C' in CEAP? (Englisch oder Deutsch)",["clinical condition","klinischer Befund","clinical","klinisch"],"Clinical condition = klinischer Befund."),
c("Welche Reihenfolge gilt bei der Behandlung des Ulcus cruris?",["Sternförmig zum Ulcus hin","Sternförmig vom Ulcus wegarbeiten","Direkt durch das Ulcus","Nur Kompression"],1,"Wundrandbehandlung mit stehenden Kreisen nach innen, MLD 45–60 Min."),

/* ---------- 14–17 Lymphödem ---------- */
t("Welche Lymphödemform muss immer als Erstes ausgeschlossen werden? (1 Wort)",["maligne","malignes","maligne Lymphödem","malignes Lymphödem"],"Das maligne LÖ."),
z("Altes Schema primärer Lymphödeme:",[["Lymphoedema congenitum","angeboren"],["Lymphoedema praecox","bis 30. Lebensjahr"],["Lymphoedema tardum","nach dem 30. Lebensjahr"]],"Aktuell: kongenital (< 1 Jahr) / Late-Onset (> 1 Jahr)."),
c("Weltweit häufigste Ursache sekundärer Lymphödeme?",["Iatrogen","Filariasis","Trauma","Adipositas"],1,"Filariasis (Tropen); iatrogen = 2. häufigste."),
m("Typisch für malignes Lymphödem:",["schneller Beginn","Kollateralvenen","zentrale Betonung","guter Therapieerfolg","starke Schmerzen"],[0,1,2,4],"Gutartig: langsam, distal, schmerzlos."),
c("Welche Stadien des Lymphödems sind spontan reversibel?",["0","I","II","III"],1,"I: Hochlagerung reduziert die Schwellung."),
c("Stadium II des Lymphödems bedeutet …",["Hochlagerung ohne Wirkung, Fibrosklerose + rez. Erysipele","weiche, eiweißreiche Schwellung","keine Schwellung","Elefantenhaut"],0,"Stadium III: Elefantenhaut."),
c("Wie hoch ist die Erysipel-Rate bei Lymphödempatienten ungefähr?",["5 %","10 %","30 %","80 %"],2,"Ca. 30 %."),
c("Erreger der Wundrose (meist):",["Streptokokken","Pilze","Viren","Parasiten"],0,"Selten Staphylokokken."),
w("Akutes Erysipel: MLD absolut kontraindiziert, angepasste Kompression ab begonnener Antibiose möglich.",true,"Seite 16."),
c("Wie breit darf eine günstige Narbe maximal sein?",["≤ 2–3 mm","1 cm","2 cm","egal"],0,"Dünn, dehnfähig, in Abflussrichtung."),
c("Ab wann darf nach der letzten Bestrahlung wieder im bestrahlten Gebiet MLD gemacht werden (ca.)?",["1 Woche","5–6 Wochen","6 Monate","Nie"],1,"Je nach Abklingen der Symptome; tiefe Griffe weglassen."),
w("Die radiogene Fibrose Phase 2 (nicht verschieblich) soll behandelt werden.",false,"Keine Behandlung – stabilisierende Funktion."),
c("Was ist ein typisches Zeichen der Lymphangiosis carcinomatosa cutis?",["Flammende inselförmige Rötung ohne Fieber","Hohes Fieber > 39 °C","Weißer Belag","Schmerzlose Delle"],0,"Erysipel hat Fieber/Krankheitsgefühl."),
c("Welche Untersuchung ist für die Lymphödem-Diagnostik nicht erlaubt (öliges Kontrastmittel)?",["Funktionslymphszintigraphie","Indirekte Lymphographie","Direkte Lymphographie","ICG-Lymphographie"],2,"Dient nur chylösem Reflux."),
c("Normale Ankunftszeit des Tracers im LK bei der Lymphszintigraphie:",["< 5 min","30 min","2 h","24 h"],0,"Uptake Bein < 7,5 %, Arm < 5 %."),

/* ---------- 18–21 Spezielles ---------- */
c("Ödeme bei Hypoproteinämie sind …",["eiweißreich, lokal","eiweißarm, generalisiert","eiweißreich, generalisiert","eiweißarm, lokal"],1,"KPE nicht indiziert."),
c("Das nephrotische Syndrom bedeutet Proteinverlust von …",["> 3 g/Tag im Urin","> 30 g/Tag","< 0,3 g/Tag","nur im Stuhl"],0,"Dazu Thromboseneigung (Antithrombin-III-Mangel)."),
c("Diät bei lymphostatischer Enteropathie:",["fettreich LCT","proteinreich, LCT-frei, MCT-Produkte","kohlenhydratreich","nur Flüssigkost"],1,"Ceres-Diät."),
c("Wann wurden Lymphgefäßstrukturen in der Hirnhaut nachgewiesen?",["1908","1990","2014","2024"],2,"Perineuro- und hämangio-lymphatische Verbindungen."),
c("Lipödem – Leitsymptom?",["Ödem an Händen und Füßen","Schmerz","Hohes Fieber","Venenstau"],1,"Hände/Füße nicht betroffen."),
c("Ab welchem BMI spricht man von Adipositas, ab wann von morbider Adipositas?",["25 / 30","30 / 40","35 / 50","40 / 60"],1,"Ab BMI 40 steigt das Lymphödem-Risiko."),
c("Wie viele Säulen hat die Therapie des Adipositas-assoziierten Lymphödems?",["1","2","3","5"],1,"Lymphödem (KPE) + Adipositas."),
c("Gewichtsdifferenz morgens–abends bei zyklisch-idiopathischem Ödem:",["> 0,2 kg","> 1,4 kg","> 5 kg","> 10 kg"],1,"Bis 12 kg Gewichtszunahme."),
c("Welche Antwort des Körpers wird durch VEGF-C/D stimuliert?",["Neue lympho-lymphatische Anastomosen","Pulsation","Hyperämie","Fibrose"],0,"Seite 21."),

/* ---------- 22–26 Therapie ---------- */
r("Die vier Vodder-Grundgriffe (bring sie in die Reihenfolge des Skripts):",["Stehender Kreis","Pumpgriff","Drehgriff","Schöpfgriff"],"Seite 22."),
c("Wie schnell und wie oft wird ein MLD-Griff wiederholt?",["Ein-Sekunden-Rhythmus, ca. 5–7 Wiederholungen","3-Sekunden-Rhythmus, 10×","schnell, 20×","egal"],0,"Schub- + Entspannungsphase (Sog)."),
m("Wirkungen des Kompressionsverbandes:",["ID ↑ → Ultrafiltration ↓","Muskelpumpen wirken besser","Verschobene Flüssigkeit kann nicht zurückfließen","Venenlumen wird weiter","Venöser Pool nimmt ab"],[0,1,2,4],"Das Venenlumen wird verengt."),
c("Welche Binde ist für den lymphologischen Kompressionsverband geeignet?",["Gummielastische Langzugbinde","Textilelastische Kurzzugbinde","Elastische Gummibinde 10 m","Pflaster"],1,"Hoher Arbeitsdruck, niedriger Ruhedruck."),
c("Welche Polsterung eignet sich für Konturen wie Knie, Ellbogen, Knöchel?",["Watte","Komprex-Binde 0,5–1 cm","Schaumstoff 5 cm","Gar keine"],1,"Komprex = örtlich starke Druckerhöhung."),
w("Gummielastische Langzugbinden eignen sich für den LKV.",false,"Nur Ausnahmen (Stabilisation, Bauchbandage)."),
m("Die 5 Säulen der KPE:",["MLD","Hautpflege","Kompression","Bewegungstherapie","Aufklärung/Schulung","Diuretika"],[0,1,2,3,4],"Diuretika = falsche Behandlungsform."),
c("Phase I der KPE dauert ca. …",["1–5 Wochen","6 Monate","1 Jahr","1 Tag"],0,"Phase II evtl. lebenslang (Strumpf)."),
c("Maximale Dauer Phase I bei Lymphödem Stadium III (Skript S. 109)?",["21 Tage","28 Tage","35 Tage","42 Tage"],2,"Stadium I: 21 · II: 28 · III: 35 Tage."),
c("Absolute KI für Bauchtiefbehandlung:",["Schwangerschaft","Kopfschmerz","Zahnschmerz","Fußpilz"],0,"Auch Menstruation, Radiatio im Bauchraum, Divertikulitis …"),
c("Ab welchem Wert ist pAVK eine absolute Kontraindikation für Kompression?",["ABI ≤ 0,5 / Druck < 60 mmHg","ABI 0,9","ABI 1,2","Jeder Wert"],0,"Stadium 3."),
c("Frist zum Behandlungsbeginn auf der Heilmittelverordnung:",["14 Tage","28 Tage","3 Monate","1 Jahr"],1,"Dringlich: innerhalb 14 Kalendertagen."),
c("Welche Diagnosegruppe gilt für Lymphödem/Lipödem?",["LY","PT","EX","SB"],0,"LY."),

/* ---------- 27–30 Praxis ---------- */
t("Welches Wasserscheiden-Band verläuft am Kopf Richtung retroaurikulär? (1 Wort)",["Kopfhörer","Kopfhörer-WAS","Kopfhörer-Band"],"Kopfhörer-WA-Band."),
c("Was ist das ventro-mediale Beinbündel (deine Notiz)?",["Physiologischer Flaschenhals","Lymphknotengruppe","Venenwinkel","Wasserscheide"],0,"Querschnitte am Knie sind darum gefährlich."),
c("Welche LK-Gruppe sammelt Lymphe der Kniekehle?",["Nll. poplitei","Nll. cubitales","Nll. occipitales","Nll. parasternales"],0,"Nll. poplitei."),
c("Bündel vs. Territorium?",["Bündel = Kollektoren laufen parallel; Territorium = treffen sich im Zentrum","Beides gleich","Bündel = Zentrum; Territorium = parallel","Nur am Bein"],0,"Deine Notiz."),
c("Wie wird die K-Binde in der Verbandsanleitung gewickelt?",["gegenläufig zur vorherigen","immer gleichläufig","zirkulär ohne Zug","nur im Liegen"],0,"'Ab nun jede K-Binde gegenläufig wickeln.'"),
w("Beim Oberschenkelverband soll der Patient stehen.",true,"Wicklung bis in den Schritt."),
c("Wo endet die Polsterung des Oberschenkels ventral/dorsal?",["Leistenband / Gesäßfalte","Knie / Kniekehle","Hüfte / Taille","Schritt / Fuß"],0,"Seite 28."),
c("Welche Reihenfolge gilt beim sekundären Kopflymphödem zuerst?",["Mundinnendrainage","Zentrale Vorbehandlung (Nll. axillares, Brust, Rücken)","Kompressionsmaske","Fibrosebehandlung"],1,"Dann Hinterhaupt/Gesicht → Fibrose → Mundinnendrainage → Bewegung → Kompression."),
c("Wo beginnt der Messpunkt 1 beim Maßblatt?",["Nagelwurzel der Großzehe bzw. des Mittelfingers","Knöchel","Wade","Hüfte"],0,"Dann in 10-cm-Abständen proximal."),
c("Welche Schmerzskala steht im Befundbogen?",["NRS 0–10","VAS 100","Keine","Borg"],0,"Spannungs-, Druck-, Berührungsschmerz."),

/* ---------- Bildfragen ---------- */
c("Dieses Bild zeigt die lymphatischen Wasserscheiden. Welche Linie trennt rechte und linke Körperhälfte?",["Medio-sagittale Wasserscheide","Claviculäre Wasserscheide","Hosenboden-Wasserscheide","Untere transversale Wasserscheide"],0,"Die Mittellinie.","bilder/wasserscheiden.png"),
c("Was zeigt diese Kurve?",["Kolloidosmotischer Druck in Abhängigkeit von der Eiweißkonzentration","Blutdruck in der Aorta","Lymphzeitvolumen","Ultrafiltrat nach Zeit"],0,"7 g/100 ml → 25 mmHg.","bilder/kod-kurve.png"),
c("Auf diesem Bild entspricht welche Region dem 'physiologischen Flaschenhals'?",["Das ventro-mediale Beinbündel (blau, Unterschenkel)","Der Fuß","Die Kniekehle","Das Gesäß"],0,"Bein-Territorien (Skript T2 S. 19).","bilder/bein-territorien.png")
]};
