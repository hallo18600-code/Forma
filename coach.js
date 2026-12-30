// Life Maxxing – Coach: Pläne, Quiz, Routine, Produkte, Supplements, Haut
function coachPlans(){
  const skin = skinType();
  const sun = state.skin.sonne === "Täglich" ? "LSF behalten, auch bei Wolken." : "LSF in den Morgen, bevor du rausgehst.";
  return {
    haut: {
      title:"Haut", icon:"drop",
      lead: state.hautPlan ? `Hautbild ${skin}. ${sun}` : "Drei Fragen, dann ein fester Ablauf. Kein 10-Schritte-Regal.",
      why:"Die Haut reagiert auf zu viele neue Produkte schlechter als auf einen kurzen, gleichen Ablauf.",
      avoid:["Neues Serum und Säure am selben Abend","Duft, wenn die Haut brennt","Peeling täglich"],
      steps:[
        ["Morgens nur Wasser oder eine milde Reinigung", "Ein Durchgang reicht."],
        ["Creme ohne Duft, solange die Haut ruhig ist", "Ceramide oder einfache Basis."],
        [sun, "Der wichtigste Schritt am Morgen."],
        ["Abends dasselbe, kein neues Produkt testen", "Ein neues Produkt pro 2 Wochen."]
      ]
    },
    haare: {
      title:"Haare", icon:"hair",
      lead:"Weniger Waschen, weniger Hitze. Das ist der ganze Plan.",
      why:"Trockenheit kommt oft vom Föhnen und vom täglichen Shampoo, nicht vom fehlenden Öl.",
      avoid:["Nass ins Bett","220 °C auf schon trockenes Haar","Fünf Leave-ins übereinander"],
      steps:[
        ["Nur waschen, wenn die Kopfhaut es braucht", "Oft sind 2–3 Mal die Woche genug."],
        ["Mild, ohne den Ansatz zu schrubben", "Spitzen, nicht die Kopfhaut ölen."],
        ["Hitze nur auf handtuchtrockenes Haar", "Eine Stufe runter."],
        ["Eine Pflege behalten, den Rest weglassen", "Mehr Produkt ist kein besserer Plan."]
      ]
    },
    koerper: {
      title:"Körper", icon:"body",
      lead:"Kurz duschen, eine Creme, fertig.",
      why:"Lange heiße Duschen trocknen die Haut aus. Danach fehlt nur eine einfache Schicht.",
      avoid:["Peeling täglich","Duft auf frisch rasierter Haut","Creme nur im Gesicht und nirgends sonst"],
      steps:[
        ["Dusche kurz und nicht brühend", "3–5 Minuten reichen."],
        ["Abtrocknen, dann Creme auf Beine und Arme", "Solange die Haut noch leicht feucht ist."],
        ["Deo erst auf trockener Haut", "Sonst reizt es."],
        ["Ein Produkt für den Körper behalten", "Nicht jede Woche die Marke wechseln."]
      ]
    },
    schlaf: {
      title:"Schlaf", icon:"moon",
      lead:"Gleiche Aufstehzeit schlägt jede Abendroutine.",
      why:"Der Rhythmus hängt am Morgen. Licht und Koffein sind die zwei Hebel, die du wirklich siehst.",
      avoid:["Ausschlafen bis 11 Uhr am Sonntag","Koffein nach 15 Uhr, wenn du schlecht einschläfst","Bildschirm direkt am Gesicht"],
      steps:[
        ["Aufstehzeit heute halten, auch am Wochenende", "Abweichung maximal 60 Minuten."],
        ["45 Minuten vor dem Bett Licht runter", "Lampe, nicht Deckenlicht."],
        ["Koffein prüfen", "Letzter Kaffee grob 8 Stunden vor dem Bett."],
        ["Handy aus dem Bett", "Liegt er woanders, bleibst du eher liegen."]
      ]
    },
    essen: {
      title:"Essen", icon:"leaf",
      lead:`${goalName()}. Protein-Richtwert ${targets().protein} g. Heute ${Math.round(totals().protein)} g.`,
      why:"Ein Teller mit Protein und etwas Unverarbeitetem schlägt ein Verbot. Der Score bestraft Fertiges, nicht einzelne Lebensmittel.",
      avoid:["Alles-oder-nichts nach einer Pizza","Kalorien ausblenden und dann raten","Nur Shakes statt Essen"],
      steps:[
        ["Protein auf mindestens zwei Mahlzeiten", cap(proteinFoods(4))+"."],
        ["Eine Mahlzeit ohne Fertigprodukt", "Nicht perfekt, nur eine."],
        ["Wasser vor dem Nachmittagskaffee", "Oft ist es Durst, nicht Hunger."],
        ["Abend nicht als Ausgleich hungern", "Der nächste Tag wird sonst lauter."]
      ]
    },
    sups: {
      title:"Supplements", icon:"cap",
      lead:"Maximal drei. Alles andere ist Regal, kein Plan.",
      why:"Supplements ersetzen kein Essen. Nur nehmen, wenn Essen oder Sonne eine Lücke lassen.",
      avoid:["Fettverbrenner","Hochdosis ohne Grund","Kollagen vor Schlaf und LSF"],
      steps:[
        ["Stack auf den Vorschlag setzen", "Ziel, Protein heute, Fisch."],
        ["Morgens D3 zur Mahlzeit, falls im Stack", "Nicht nüchtern raten."],
        ["Mengen laut Packung", "Bei Erkrankungen, Medikamenten oder Schwangerschaft vorher ärztlich abklären."],
        ["Abends Magnesium nur wenn Schlaf das Thema ist", "Kein Abführ-Typ."]
      ]
    }
  };
}


function coachTopics(){
  return [
    {id:"haut", title:"Haut", icon:"drop", ask:"Was stört am Gesicht?"},
    {id:"haare", title:"Haare", icon:"hair", ask:"Was stört an den Haaren?"},
    {id:"schlaf", title:"Schlaf", icon:"moon", ask:"Was klappt am Schlaf nicht?"},
    {id:"aussehen", title:"Aussehen", icon:"body", ask:"Was willst du an deinem Aussehen ändern?"},
    {id:"gesundheit", title:"Gesundheit", icon:"leaf", ask:"Wie fühlst du dich im Alltag?"}
  ];
}
// KFA-Stufen je Geschlecht (grobe Orientierung, keine Messung)
function kfaOpts(){ return state.profile.sex==="w" ? ["Unter 20 %","20–27 %","27–33 %","Über 33 %","Weiß nicht"] : ["Unter 12 %","12–18 %","18–25 %","Über 25 %","Weiß nicht"]; }
const HAAR_SEITEN=["Rasiert / Fade","Kurz (3–6 mm)","Mittel, mit Schere","Lang, über den Ohren"];
const HAAR_OBEN=["Unter 2 cm","2–5 cm","5–10 cm","Über 10 cm"];
const HAAR_LAENGE=["Kurz (Pixie)","Kinnlang / Bob","Schulterlang","Lang"];
// Schon im Fragebogen beantwortet → im Coach nicht nochmal fragen
const FREQ_TAGE={"1–2× pro Woche":"2–3 Tage","3–4× pro Woche":"4 Tage","5× oder öfter":"5–6 Tage"};
const ACT_SITZEN={1.3:"Über 8",1.4:"4–8",1.55:"Unter 4",1.7:"Unter 4"};
function knownTage(){ return FREQ_TAGE[state.profile.trainFreq]; }
function knownSitzen(){ return (state.ob||{}).activity?ACT_SITZEN[state.profile.activity]:undefined; }
function avoidsCaffeine(){ return (((state.coach.answers||{}).gesundheit||{}).meiden||[]).includes("Koffein"); }
// Symbole für die übrigen Antworten im Fragebogen und im Profil (Bereich.Frage → Antwort → Symbol)
const Q_EMO={
  "haut.bild":{"Trocken":"🏜️","Fettig":"💦","Gemischt":"🌗","Normal":"🙂","Sensibel":"🌸"},
  "haut.stoert":{"Unreinheiten":"🔴","Glänzt / große Poren":"✨","Rötung":"🌡️","Trockenheit":"🏜️","Pigmentflecken":"🟤","Wirkt stumpf":"🌫️","Erste Fältchen":"〰️","Nichts Bestimmtes":"👍"},
  "haut.rot":{"Brennt / spannt schnell":"🔥","Wangen & Nase, oft mit Pickelchen":"🔴","Schuppig an Nase / Brauen":"❄️"},
  "haut.sonne":{"Täglich":"☀️","Manchmal":"⛅","Selten":"☁️"}, "haut.empf":{"Ja":"⚠️","Nein":"👍","Weiß nicht":"🤔"},
  "haare.stoert":{"Fettiger Ansatz":"💦","Trocken / Spliss":"🌾","Schuppen":"❄️","Fallen viel aus":"🍂","Nichts Konkretes":"👍"},
  "haare.wasch":{"Täglich":"🚿","2–3 mal":"🗓️","Seltener":"💧"}, "haare.hitze":{"Fast immer":"🔥","Manchmal":"🌤️","Selten":"❄️"},
  "haare.seiten":{"Rasiert / Fade":"🪒","Kurz (3–6 mm)":"💈","Mittel, mit Schere":"✂️","Lang, über den Ohren":"🦁"},
  "schlaf.aufzeit":{"Vor 6 Uhr":"🌙","6–7 Uhr":"🌅","7–8 Uhr":"☀️","Nach 8 Uhr":"😎"}, "schlaf.ein":{"Geht schnell":"⚡","Dauert":"⏳","Wach in der Nacht":"👀"},
  "schlaf.auf":{"Ja, auch am Wochenende":"⏰","Wechselt stark":"🔀"}, "schlaf.kaffee":{"Oft":"☕","Selten":"🌤️","Nie":"🚫"},
  "schlaf.stunden":{"Unter 6":"🥱","6–7":"😐","7–8":"🙂","Über 8":"😴"}, "aussehen.bloat":{"Oft":"🎈","Manchmal":"🙂","Selten":"👍"},
  "aussehen.sitzen":{"Unter 4":"🚶","4–8":"🪑","Über 8":"🛋️"}, "gesundheit.trink":{"Täglich":"🥤","Manchmal":"🙂","Nie":"🚫"},
  "gesundheit.alk":{"Mehrmals pro Woche":"🍻","Am Wochenende":"🍺","Selten oder nie":"👍"} };
const qEmo=(t,q,o)=>(q.emo||{})[o]||(Q_EMO[t+"."+q.k]||{})[o]||"";
function coachQuiz(id){
  const q = {
    haut:[
      {k:"bild", q:"Wie fühlt sich die Haut an?", opts:["Trocken","Fettig","Gemischt","Normal","Sensibel"]},
      {k:"stoert", q:"Was stört dich am meisten?", multi:true, pick:2, none:"Nichts Bestimmtes", opts:["Unreinheiten","Glänzt / große Poren","Rötung","Trockenheit","Pigmentflecken","Wirkt stumpf","Erste Fältchen","Nichts Bestimmtes"]},
      {k:"art", q:"Welche Unreinheiten?", opts:["Mitesser","Entzündete Pickel","Tiefe, schmerzhafte Knoten","Rote/braune Male"], emo:{"Mitesser":"⚫","Entzündete Pickel":"🔴","Tiefe, schmerzhafte Knoten":"⚠️","Rote/braune Male":"🟤"}, skip:a=>![].concat(a.stoert||[]).includes("Unreinheiten")},
      {k:"rot", q:"Wie zeigt sich die Rötung?", opts:["Brennt / spannt schnell","Wangen & Nase, oft mit Pickelchen","Schuppig an Nase / Brauen"], skip:a=>![].concat(a.stoert||[]).includes("Rötung")},
      {k:"sonne", q:"Wie oft trägst du Sonnenschutz?", opts:["Täglich","Manchmal","Selten"]},
      {k:"empf", q:"Reagiert die Haut auf Duft oder neue Produkte?", opts:["Ja","Nein","Weiß nicht"], skip:a=>a.bild==="Sensibel"}
    ],
    haare:[
      {k:"stoert", q:"Was stört dich?", opts:["Fettiger Ansatz","Trocken / Spliss","Schuppen","Fallen viel aus","Nichts Konkretes"]},
      {k:"schuppen", q:"Wie sehen die Schuppen aus?", opts:["Gelblich, fettig, juckt","Klein, weiß, trocken"], skip:a=>a.stoert!=="Schuppen"},
      {k:"ausfall", q:"Wie zeigt sich der Ausfall?", opts:["Geheimratsecken / Scheitel","Überall dünner","Kahle runde Stellen"], skip:a=>a.stoert!=="Fallen viel aus"},
      {k:"wasch", q:"Wie oft wäschst du die Haare?", opts:["Täglich","2–3 mal","Seltener"]},
      {k:"hitze", q:"Wie oft kommt Hitze dran?", opts:["Fast immer","Manchmal","Selten"]},
      {k:"typ", q:"Haartyp?", opts:["Glatt","Wellig","Lockig","Kraus / Afro"], emo:{"Glatt":"➖","Wellig":"〰️","Lockig":"➰","Kraus / Afro":"🌀"}},
      // Frisur: Gesichtsform + wie der Schnitt gerade ist (Männer: Seiten/oben, Frauen: Länge/Schnitt)
      {k:"form", q:"Deine Gesichtsform?", opts:["Oval","Rund","Eckig","Länglich","Herzförmig","Weiß nicht"], emo:{"Oval":"🥚","Rund":"⚪","Eckig":"⬛","Länglich":"📏","Herzförmig":"🤍","Weiß nicht":"🤔"}},
      {k:"seiten", q:"Wie sind die Seiten gerade?", opts:HAAR_SEITEN, skip:()=>state.profile.sex==="w"},
      {k:"oben", q:"Wie lang ist es oben?", opts:HAAR_OBEN, skip:()=>state.profile.sex==="w"},
      {k:"laenge", q:"Wie lang sind deine Haare?", opts:HAAR_LAENGE, skip:()=>state.profile.sex!=="w"},
      {k:"schnitt", q:"Wie ist es geschnitten?", opts:["Eine Länge","Stufen","Mit Pony"], skip:()=>state.profile.sex!=="w"}
    ],
    schlaf:[
      {k:"aufzeit", q:"Wann musst du meistens aufstehen?", opts:["Vor 6 Uhr","6–7 Uhr","7–8 Uhr","Nach 8 Uhr"]},
      {k:"ein", q:"Wie ist das Einschlafen?", opts:["Geht schnell","Dauert","Wach in der Nacht"]},
      {k:"auf", q:"Ist die Aufstehzeit fest?", opts:["Ja, auch am Wochenende","Wechselt stark"]},
      {k:"kaffee", q:"Kaffee nach 15 Uhr?", opts:["Oft","Selten","Nie"], skip:()=>avoidsCaffeine()},
      {k:"stunden", q:"Wie viele Stunden schläfst du?", opts:["Unter 6","6–7","7–8","Über 8"]},
      {k:"vorher", q:"Was machst du in der Stunde vorm Schlafen?", opts:["Handy / Serie im Bett","Arbeit / Lernen","Sport","Ruhig, z. B. lesen"], emo:{"Handy / Serie im Bett":"📱","Arbeit / Lernen":"💻","Sport":"🏃","Ruhig, z. B. lesen":"📖"}},
      {k:"morgen", q:"Wie fühlst du dich morgens?", opts:["Ausgeruht","Gerädert"], emo:{"Ausgeruht":"😊","Gerädert":"🥴"}}
    ],
    aussehen:[
      {k:"ziel", q:"Was willst du verbessern?", multi:true, opts:["Weniger Bauchfett","Mehr Muskeln","Gesicht definierter","Bessere Haltung","Frischer wirken"], emo:{"Weniger Bauchfett":"🔥","Mehr Muskeln":"💪","Gesicht definierter":"🗿","Bessere Haltung":"🧍","Frischer wirken":"✨"}},
      {k:"gym", q:"Wie trainierst du?", opts:knownPlace()==="Gym"?["Gym, schon länger","Gym, Anfänger"]:["Gym, schon länger","Gym, Anfänger","Zuhause","Noch gar nicht"], emo:{"Gym, schon länger":"🏋️","Gym, Anfänger":"🌱","Zuhause":"🏠","Noch gar nicht":"🛋️"}, skip:a=>!(a.ziel||[]).includes("Mehr Muskeln")||knownPlace()==="Zuhause"},
      {k:"tage", q:"Wie viele Tage pro Woche kannst du?", opts:["2–3 Tage","4 Tage","5–6 Tage"], skip:a=>!(a.ziel||[]).includes("Mehr Muskeln")||!!knownTage()},
      {k:"kfa", q:"Wie hoch schätzt du deinen Körperfettanteil?", opts:kfaOpts()},
      {k:"bloat", q:"Wirkt dein Gesicht morgens aufgedunsen?", opts:["Oft","Manchmal","Selten"]},
      {k:"abend", skip:a=>a.bloat==="Selten", q:"Was gibt es abends oft?", multi:true, none:"Nichts davon", opts:["Salziges / Fast Food","Alkohol","Spät gegessen","Nichts davon"], emo:{"Salziges / Fast Food":"🍟","Alkohol":"🍺","Spät gegessen":"🌙","Nichts davon":"👍"}},
      {k:"sitzen", q:"Wie viele Stunden sitzt du am Tag?", opts:["Unter 4","4–8","Über 8"], skip:()=>!!knownSitzen()}
    ],
    gesundheit:[
      {k:"stil", q:"Welche Ernährung passt zu dir?", sub:"Die Bewertung zeigt dir, was dazu passt.", opts:["Ausgewogen","Whole Foods","Primal","Vegetarisch","Vegan","Nichts Bestimmtes"], emo:{"Ausgewogen":"⚖️","Whole Foods":"🥑","Primal":"🍖","Vegetarisch":"🥗","Vegan":"🌱","Nichts Bestimmtes":"🍽️"},
        desc:{"Ausgewogen":"Von allem etwas","Whole Foods":"Unverarbeitet, naturbelassen","Primal":"Fleisch, Fisch, Eier, Obst – kaum Getreide & Soja","Vegetarisch":"Ohne Fleisch & Fisch","Vegan":"Rein pflanzlich"}},
      {k:"art", q:"Wie isst du Primal?", sub:"Danach richten sich Makros, Rezepte und Vorschläge.", opts:PRIMAL_ART, emo:{"Klassisch":"🥩","Animal-based":"🥛","Low Carb":"🥑"},
        desc:{"Klassisch":"Fleisch, Fisch, Eier, Gemüse, Obst, Kartoffeln","Animal-based":"Fleisch, Eier, Milchprodukte, Obst & Honig","Low Carb":"Fleisch, Eier, Gemüse – wenig Obst & Kartoffeln"}, skip:a=>a.stil!=="Primal"},
      {k:"meiden", q:"Was willst du meiden?", sub:"Die Bewertung warnt dich dann.", multi:true, none:"Nichts", opts:["Zucker","Milchprodukte","Gluten","Soja","Schweinefleisch","Rotes Fleisch","Alkohol","Koffein","Samenöle","Fertigprodukte","Nichts"], emo:{"Zucker":"🍬","Milchprodukte":"🥛","Gluten":"🌾","Soja":"🫘","Schweinefleisch":"🐖","Rotes Fleisch":"🥩","Alkohol":"🍺","Koffein":"☕","Samenöle":"🌻","Fertigprodukte":"📦","Nichts":"👍"}},
      {k:"energie", q:"Wie ist deine Energie am Nachmittag?", opts:["Konstant","Tief nach dem Essen","Ständig müde"], emo:{"Konstant":"⚡","Tief nach dem Essen":"🥱","Ständig müde":"😴"}},
      {k:"gemuese", q:"Wie oft isst du Gemüse oder Salat?", opts:["Selten","1× am Tag","2× am Tag oder öfter"], emo:{"Selten":"🫥","1× am Tag":"🥕","2× am Tag oder öfter":"🥦"}},
      {k:"bauch", q:"Fühlt sich dein Bauch oft aufgebläht an?", opts:["Oft","Manchmal","Selten"], emo:{"Oft":"🎈","Manchmal":"🙂","Selten":"👍"}},
      {k:"intol", q:"Verträgst du etwas nicht?", multi:true, none:"Nein, alles okay", opts:["Laktose","Gluten","Nüsse","Ei","Fisch","Nein, alles okay"], emo:{"Laktose":"🥛","Gluten":"🌾","Nüsse":"🥜","Ei":"🥚","Fisch":"🐟","Nein, alles okay":"👍"}},
      {k:"wasser", q:"Wie viel trinkst du am Tag?", opts:["Unter 1 Liter","1–2 Liter","Über 2 Liter"], emo:{"Unter 1 Liter":"🥤","1–2 Liter":"💧","Über 2 Liter":"🌊"}},
      {k:"trink", q:"Wie oft trinkst du Zuckergetränke?", opts:["Täglich","Manchmal","Nie"]},
      {k:"alk", q:"Wie oft trinkst du Alkohol?", opts:["Mehrmals pro Woche","Am Wochenende","Selten oder nie"]}
    ]
  };
  return q[id]||[];
}
function skinType(){ const b=((state.coach.answers||{}).haut||{}).bild; return {Trocken:"trocken",Fettig:"fettig",Gemischt:"normal",Normal:"normal",Sensibel:"sensibel"}[b]||state.skin.typ||"normal"; }
// Frage nötig? Manche Antworten machen eine spätere Frage überflüssig (z. B. sensible Haut → Duft-Frage).
function qNeeded(q,a){ return !(q.skip&&q.skip(a||{})); }
function quizDone(id){ const a=(state.coach.answers||{})[id]||{}; return coachQuiz(id).every(q=>!qNeeded(q,a)||hasVal(a[q.k])); }
// Quizze aus dem Onboarding, die noch nicht fertig sind
function openQuizzes(){ return ["haut","gesundheit","schlaf"].filter(id=>!quizDone(id)); }
// Alte Antworten übernehmen (Ernährung → Gesundheit)
function migrateCoach(s){
  const A=s.coach.answers, old=A.ernaehrung;
  if(old&&!A.gesundheit){ A.gesundheit={}; ["stil","intol","wasser","trink"].forEach(k=>{ if(old[k]!=null) A.gesundheit[k]=old[k]; }); }
  // Frisur/Gesichtsform gehört zu Haare (Okt 2026 zurück von Aussehen). Alte Länge „Kurz/Mittel/Lang“ passt nicht mehr.
  const H=A.haare||{}, L=A.aussehen||{};
  if(L.form&&H.form==null&&A.haare) H.form=L.form;
  delete L.form; delete L.laenge;
  if(H.laenge&&!HAAR_LAENGE.includes(H.laenge)) delete H.laenge;
  // Ernährungsstile umbenannt: "Alles" → "Nichts Bestimmtes", "Wenig Fleisch" → "Ausgewogen"
  const G=A.gesundheit||{}; if(G.stil==="Alles") G.stil="Nichts Bestimmtes"; if(G.stil==="Wenig Fleisch") G.stil="Ausgewogen";
  return s;
}
// Alte Coach-Routinen (4 Punkte pro Thema) einmalig zu einem Punkt zusammenfassen
function slimRoutine(){
  if(state.coachV>=2) return; state.coachV=2;
  const rt=state.coach.routine||[];
  ["haut","haare","schlaf"].forEach(t=>{
    if(!rt.some(r=>new RegExp("^"+t+"-\\d+$").test(r.id))) return;
    const r=coachAdvice(t).routine, i=rt.findIndex(x=>x.topic===t);
    const keep=rt.filter(x=>!new RegExp("^"+t+"-\\d+$").test(x.id));
    keep.splice(Math.min(i,keep.length),0,{id:t+"-r",topic:t,title:r.title,detail:r.detail,product:null});
    rt.splice(0,rt.length,...keep);
  });
  save();
}
const cjoin=(arr)=>arr.filter(Boolean).join(" → ");
const cap=t=>t?t[0].toUpperCase()+t.slice(1):"";
// Kurzer Name für die Routine-Liste (Details stehen im Coach-Thema)
// Routine-Liste: pro Coach-Bereich nur ein kurzes Wort, Details per ›
const R_LABEL={haut:"Skincare", haare:"Haarpflege", schlaf:"Schlafroutine", aussehen:"Looksmaxxing", gesundheit:"Ernährung", sups:"Supplements"};
function rLabel(r){ return R_LABEL[r.topic]||r.title; }
function rShort(r){ if(["haut","haare","schlaf","aussehen","gesundheit"].includes(r.topic)){ try{ const x=coachAdvice(r.topic).routine; if(x&&x.short) return x.short; }catch(e){} } return r.title; }
// ---------- Aus deinen Einträgen ----------
// Echte Durchschnitte aus dem Tagebuch der letzten 14 Tage. Nichts wird geschätzt oder hochgerechnet:
// Ein Wert erscheint nur mit mindestens 5 Einträgen. Heute zählt nur beim Schlaf mit (die Nacht ist vorbei, der Tag noch nicht).
// Essen zählt nur an Tagen, die ausreichend eingetragen sind.
const CF_DAYS=14, CF_MIN=5, CF_MEMO={fp:null,val:null};
// Schutz gegen Rekursion: Tages-Score → Supplement-Bewertung → coachData() während coachData() selbst noch rechnet
function coachData(){ if(CF_MEMO.busy) return {}; if(CF_MEMO.lock&&CF_MEMO.val) return CF_MEMO.val; CF_MEMO.busy=true; try{ return coachData0(); } finally{ CF_MEMO.busy=false; } }
function coachData0(){
  const t0=todayIso(), D=[]; for(let i=1;i<=CF_DAYS;i++) D.push(addDays(t0,-i));
  const SD=[t0].concat(D.slice(0,CF_DAYS-1)), g=s=>state.days[s]||null;
  const kGoal=targets().kcal||1800;
  const fp=t0+"|"+kGoal+"|"+state.customs.length+"|"+state.workouts.map(w=>w.date).join(",")+"|"+SD.concat(D[CF_DAYS-1]).map(s=>{ const d=g(s); return d?(d.sleep??"")+":"+(d.water||0)+":"+(d.steps||0)+":"+(d.skin||"")+":"+(d.meals||[]).map(m=>m&&m.id+"*"+m.portion).join(","):""; }).join(";");
  if(CF_MEMO.fp===fp) return CF_MEMO.val;
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length, r1=v=>Math.round(v*10)/10, o={};
  const sl=SD.map(s=>g(s)&&g(s).sleep).filter(v=>v!=null&&Number.isFinite(+v)&&+v>0).map(Number);
  if(sl.length>=CF_MIN) o.sleep={v:r1(avg(sl)), n:sl.length, short:sl.filter(v=>v<7).length};
  const wa=D.map(s=>g(s)&&g(s).water).filter(v=>Number.isFinite(v)&&v>0);
  if(wa.length>=CF_MIN) o.water={v:r1(avg(wa)), n:wa.length};
  const st=D.map(s=>g(s)&&g(s).steps).filter(v=>Number.isFinite(v)&&v>0);
  if(st.length>=CF_MIN) o.steps={v:Math.round(avg(st)), n:st.length};
  // Ein Tag zählt nur, wenn er weitgehend eingetragen ist (mind. 2 Einträge und 60 % des Kalorien-Richtwerts) – sonst sähe „wenig eingetragen“ aus wie „wenig gegessen“.
  // (Strenger als die Hautanalyse mit 40 %: hier geht es um Durchschnittswerte, dort nur um Ja/Nein-Merkmale.)
  const full=D.filter(s=>{ const d=g(s); if(!d||!Array.isArray(d.meals)||d.meals.filter(m=>m&&m.portion>0).length<2) return false; if(totals(s).kcal>=kGoal*0.6) return true;
    const sl=new Set(d.meals.filter(m=>m&&m.portion>0).map(m=>m.slot)); return sl.has("breakfast")&&sl.has("lunch")&&sl.has("dinner"); });   // drei Hauptmahlzeiten = voll, auch bei wenig kcal
  o.logged={full:full.length, any:D.filter(s=>{ const d=g(s); return d&&Array.isArray(d.meals)&&d.meals.length>0; }).length};
  if(full.length>=CF_MIN){ const T=full.map(s=>totals(s)); o.protein={v:Math.round(avg(T.map(x=>x.protein))), n:full.length}; o.kcal={v:Math.round(avg(T.map(x=>x.kcal))), n:full.length}; }
  // Wochentag vs. Wochenende (Kalorien)
  if(full.length>=6){ const we=s=>{ const x=parseIso(s).getDay(); return x===0||x===6; }, a=full.filter(s=>!we(s)), b=full.filter(s=>we(s));
    if(a.length>=4&&b.length>=2) o.kcalWk={wd:Math.round(avg(a.map(s=>totals(s).kcal))), we:Math.round(avg(b.map(s=>totals(s).kcal)))}; }
  // Schlaf unter der Woche vs. Wochenende, Schwankung
  { const ns=D.map(s=>({s,v:(g(s)||{}).sleep})).filter(x=>x.v!=null&&x.v>0), we=s=>{ const x=parseIso(s).getDay(); return x===0||x===6; };
    const a=ns.filter(x=>!we(x.s)).map(x=>x.v), b=ns.filter(x=>we(x.s)).map(x=>x.v);
    if(a.length>=4&&b.length>=2) o.sleepWk={wd:r1(avg(a)), we:r1(avg(b))};
    if(ns.length>=10){ const v=ns.map(x=>x.v), m=avg(v), sd=Math.sqrt(avg(v.map(x=>(x-m)**2))); o.sleepVar={min:Math.min(...v), max:Math.max(...v), sd:r1(sd)}; } }
  // Wasser an Trainings- vs. Ruhetagen
  { const wd=new Set(state.workouts.map(w=>w.date)), ws=D.filter(s=>(g(s)||{}).water>0), tr=ws.filter(s=>wd.has(s)), rs=ws.filter(s=>!wd.has(s));
    if(tr.length>=4&&rs.length>=4) o.waterTrain={train:r1(avg(tr.map(s=>g(s).water))), rest:r1(avg(rs.map(s=>g(s).water)))}; }
  // Protein an Trainingstagen vs. Ruhetagen (je mind. 3 volle Tage)
  if(full.length>=CF_MIN){ const wd=new Set(state.workouts.map(w=>w.date)), tr=full.filter(s=>wd.has(s)), rs=full.filter(s=>!wd.has(s));
    if(tr.length>=3&&rs.length>=3) o.protTrain={train:Math.round(avg(tr.map(s=>totals(s).protein))), rest:Math.round(avg(rs.map(s=>totals(s).protein))), n:tr.length}; }
  // Protein: Wochentage vs. Wochenende (mind. 5 bzw. 3 volle Tage)
  if(full.length>=8){ const we=s=>{ const x=parseIso(s).getDay(); return x===0||x===6; }, a=full.filter(s=>!we(s)), b=full.filter(we);
    if(a.length>=5&&b.length>=3) o.protWk={wd:Math.round(avg(a.map(s=>totals(s).protein))), we:Math.round(avg(b.map(s=>totals(s).protein)))}; }
  // Was steht tatsächlich im Tagebuch? (nur volle Tage, ab 7) – damit der Coach nichts rät, was schon klappt,
  // und Probleme mit eigenen Zahlen belegt
  if(full.length>=7){ try{
    const FM=SK_FM||skFoodMap(); let veg=0, soft=0, softSu=0, fish=0, dairy=0, late=0; const ds=[];
    let alc=0, alcKc=0, sweet=0, sweetLate=0;
    full.forEach(s=>{ const d=g(s); let vg=0, sf=false, fi=false, ev=0, tot=0, al=false, alK=0, sw=false, swL=false;
      (d.meals||[]).forEach(m=>{ if(!m||!(m.portion>0)) return; const p=FM.get(m.id); if(!p||p.type==="sup"||p.type==="care") return; const c=(!p.hidden&&skinCat(p))||{}, k=(p.kcal||0)*m.portion/100;
        tot+=k; if(m.slot==="dinner"||m.slot==="snack") ev+=k;
        if(["veg","skinveg","fermentedveg"].includes(c.id)) vg+=m.portion;
        if(["softdrink","nectar","juice"].includes(c.id)&&(+p.sugar||0)>=5){ sf=true; softSu+=(+p.sugar)*m.portion/100; }
        if(["fattyfish","leanfish"].includes(c.id)) fi=true;
        if(c.id==="alcohol"&&m.portion>=150){ al=true; alK+=k; }
        if(["sweets","sugar","dessert"].includes(c.id)||(c.id&&!["fruit","berries","banana","driedfruit","dairy","kefir","protdairy"].includes(c.id)&&(+p.sugar||0)>=25)){ sw=true; if(m.slot==="dinner"||m.slot==="snack") swL=true; } });
      if(al){ alc++; alcKc+=alK; } if(sw){ sweet++; if(swL) sweetLate++; }
      if(vg>=150) veg++; if(sf) soft++; if(fi) fish++; if(tot>0&&ev/tot>=0.5) late++;
      const x=skinDayInfo(s); if(x&&x.dairy) dairy++; if(x&&x.score!=null) ds.push(x.score); });
    const n=full.length;
    o.diet={n, veg, soft, softSu:soft?Math.round(softSu/soft):0, fish, fishWk:r1(fish/n*7), dairy, late, ds:ds.length>=5?Math.round(avg(ds)):null,
      alc, alcKc:alc?Math.round(alcKc/alc):0, sweet, sweetLate};
  }catch(e){} }
  // Training: Trainingstage pro Woche in den letzten 4 Wochen – nur, wenn die App schon so lange genutzt wird
  const used=Object.keys(state.days).filter(s=>{ const d=state.days[s]; return d&&((d.meals||[]).length||d.water>0||d.steps>0||d.sleep!=null||d.skin!=null); }).concat(state.workouts.map(w=>w.date)).sort()[0];
  // Training: ab 4 Wochen Nutzung über 4 Wochen, ab 2 Wochen über 2 Wochen
  const w0=addDays(t0,-27), w14=addDays(t0,-13);
  const anyWo=state.workouts.length>0;
  if(!anyWo){} else if(used&&used<=w0){ const n=new Set(state.workouts.filter(w=>w.date>=w0&&w.date<=t0).map(w=>w.date)).size; o.train={v:r1(n/4), n}; }
  else if(used&&used<=w14){ const n=new Set(state.workouts.filter(w=>w.date>=w14&&w.date<=t0).map(w=>w.date)).size; o.train={v:r1(n/2), n}; }
  // Hautbild: letzte 7 Tage und die 7 Tage davor (je mindestens 4 Bewertungen)
  const sk=(a,b)=>{ const l=[]; for(let i=a;i<=b;i++){ const d=g(addDays(t0,-i)); if(d&&Number.isFinite(d.skin)&&d.skin>=1&&d.skin<=10) l.push(d.skin); } return l; };
  const s1=sk(0,6), s2=sk(7,13);
  if(s1.length>=4&&s2.length>=4) o.skin={v:r1(avg(s1)), prev:r1(avg(s2)), n:s1.length};
  CF_MEMO.fp=fp; CF_MEMO.val=o; return o;
}
// ---------- Eigene Zusammenhänge (letzte 8 Wochen) ----------
// „Nach Tagen mit Alkohol schläfst du kürzer“: nur wenige feste Fragen, und nur gezeigt, wenn der Unterschied in den eigenen
// Einträgen groß genug UND stärker als 97,5 % von 300 Zufalls-Mischungen ist (gleiche Idee wie in hautcheck.js).
// Wochenende (man schläft ohnehin anders) und langsames Auf und Ab werden vorher herausgerechnet. Es sind Auffälligkeiten, keine Ursachen.
const CL_DAYS=56, CL_MIN=20, CL_GRP=5, CL_MEMO={fp:null,val:null};
// rows: [{d:Tag-Nummer, z:Gruppe (0/1), y:Wert, x:{id:1|0|null}}], F: [{id,dir,eff}] → [{id,diff,n,t}]
function linkTest(rows,F){
  if(rows.length<CL_MIN) return [];
  const g=skinAvg(rows.map(r=>r.y)), y=rows.map(r=>{ const l=rows.filter(q=>Math.abs(q.d-r.d)<=10).map(q=>q.y); return r.y-(l.length>=6?skinAvg(l):g); });
  // x ohne Gruppen-Schnitt (Wochentag/Wochenende getrennt verglichen); einmal vorbereiten, y wird danach oft gemischt
  const Q=F.map(f=>{ const K=[]; rows.forEach((r,k)=>{ if(r.x[f.id]!=null) K.push(k); });
    const one=K.filter(k=>rows[k].x[f.id]===1).length; if(K.length<CL_MIN||one<CL_GRP||K.length-one<CL_GRP) return null;
    const m=[0,1].map(z=>skinAvg(K.filter(k=>rows[k].z===z).map(k=>rows[k].x[f.id]))||0), xr=K.map(k=>rows[k].x[f.id]-m[rows[k].z]), sxx=xr.reduce((a,v)=>a+v*v,0);
    return sxx<3?null:{f,K,xr,sxx,one}; }).filter(Boolean);
  if(!Q.length) return [];
  const fit=(q,v)=>{ const s=[0,0], n=[0,0]; q.K.forEach(k=>{ s[rows[k].z]+=v[k]; n[rows[k].z]++; }); let xy=0, yy=0;
    q.K.forEach((k,i)=>{ const e=v[k]-s[rows[k].z]/n[rows[k].z]; xy+=q.xr[i]*e; yy+=e*e; });
    const b=xy/q.sxx, se=Math.sqrt(Math.max((yy-b*xy)/(q.K.length-3),0.04)/q.sxx); return {b,t:b/se*q.f.dir}; };
  const rnd=skinRng(rows.length*7919+Math.round(rows.reduce((a,r,i)=>a+r.y*(i+1)*31,0))), B=[], N=[];
  for(let i=0;i<y.length;i+=SK_BLOCK) B.push(y.slice(i,i+SK_BLOCK));
  for(let p=0;p<300;p++){ const c=B.slice(), off=Math.floor(rnd()*SK_BLOCK); for(let i=c.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [c[i],c[j]]=[c[j],c[i]]; }
    const flat=[].concat(...c), v=flat.slice(off).concat(flat.slice(0,off)); N.push(Math.max(...Q.map(q=>fit(q,v).t))); }
  N.sort((a,b)=>a-b); const T=Math.max(2.2,N[Math.floor(N.length*0.975)]);
  return Q.map(q=>Object.assign({id:q.f.id,eff:q.f.eff,n:q.one},fit(q,y))).filter(q=>q.t>=T&&Math.abs(q.b)>=q.eff).sort((a,b)=>b.t-a.t).map(q=>({id:q.id,diff:q.b,n:q.n,t:q.t}));
}
function coachLinks(){
  const t0=todayIso(), S=[]; for(let i=CL_DAYS;i>=0;i--) S.push(addDays(t0,-i));
  const wd=new Set(state.workouts.map(w=>w.date));
  const fp=t0+"|"+state.profile.goal+"|"+state.customs.length+"|"+S.map(s=>{ const d=state.days[s]; return d?(d.sleep??"")+":"+(d.steps||0)+":"+(wd.has(s)?1:0)+":"+(d.meals||[]).map(m=>m&&m.id+"*"+m.portion+m.slot).join(","):""; }).join(";");
  if(CL_MEMO.fp===fp) return CL_MEMO.val;
  const o={}, dn=s=>Math.round(parseIso(s).getTime()/864e5), num=s=>{ const v=(state.days[s]||{}).sleep; return v!=null&&+v>0?+v:null; };
  try{
    const FM=skFoodMap(), st=S.map(s=>(state.days[s]||{}).steps).filter(v=>v>0).sort((a,b)=>a-b), med=st.length>=CL_MIN?Math.round(st[st.length>>1]/500)*500:0;
    // 1) Was kam am Tag davor vor? → Schlaf in der Nacht danach
    const rows=S.slice(1).map(s=>{ const y=num(s); if(y==null) return null; const v=addDays(s,-1), d=state.days[v]||{}, w=parseIso(s).getDay();
      const L=(d.meals||[]).map(m=>{ const p=m&&m.portion>0&&FM.get(m.id); return p&&p.type!=="sup"&&p.type!=="care"?{m,p,c:((!p.hidden&&skinCat(p))||{}).id}:null; }).filter(Boolean), log=L.length>=2;
      const late=L.some(q=>(q.m.slot==="snack"||q.m.slot==="dinner")&&(["coffee","coffeemilk"].includes(q.c)&&!/entkoffein|koffeinfrei|decaf/i.test(q.p.name)||/energy ?drink/i.test(q.p.name)||q.p.id==="energy"));
      return {d:dn(s), z:w===0||w===6?1:0, y, x:{coffee:log?+late:null, alc:log?+L.some(q=>q.c==="alcohol"&&q.m.portion>=150):null, steps:med&&d.steps>0?+(d.steps>=med):null, train:wd.size?+wd.has(v):null}}; }).filter(Boolean);
    linkTest(rows,[{id:"coffee",dir:-1,eff:0.5},{id:"alc",dir:-1,eff:0.5},{id:"steps",dir:1,eff:0.4},{id:"train",dir:1,eff:0.4}]).forEach(r=>{ o[r.id]={h:Math.round(Math.abs(r.diff)*10)/10, n:r.n}; if(r.id==="steps") o.steps.min=med; });
    // 2) Kurze Nacht → Essen am selben Tag (Tages-Score)
    const fr=S.slice(0,-1).map(s=>{ const sl=num(s); if(sl==null||!(sl<6.5||sl>=7)) return null; const x=skinDayInfo(s), w=parseIso(s).getDay(); return x&&x.score!=null?{d:dn(s), z:w===0||w===6?1:0, y:x.score, x:{short:+(sl<6.5)}}:null; }).filter(Boolean);
    if(linkTest(fr,[{id:"short",dir:-1,eff:8}]).length){ const a=k=>Math.round(skinAvg(fr.filter(r=>r.x.short===k).map(r=>r.y))); if(a(0)-a(1)>=8) o.sleepFood={short:a(1), ok:a(0), n:fr.filter(r=>r.x.short).length}; }
  }catch(e){}
  CL_MEMO.fp=fp; CL_MEMO.val=o; return o;
}
// Ein Satz je Zusammenhang (für Schlaf-Tipps und „Tipp für heute“)
function linkTxt(k){ const x=coachLinks()[k]; if(!x) return "";
  return k==="coffee"?`Nach Kaffee als Snack oder am Abend hast du Ø ${de(x.h,1)} h kürzer geschlafen.`:k==="alc"?`Nach Tagen mit Alkohol hast du Ø ${de(x.h,1)} h kürzer geschlafen.`
    :k==="steps"?`Nach Tagen ab ${de(x.min)} Schritten hast du Ø ${de(x.h,1)} h länger geschlafen.`:`Nach Trainingstagen hast du Ø ${de(x.h,1)} h länger geschlafen.`; }
// Kraftverlauf: geschätzte Maximalkraft je Übung (Epley), letzte 3 Trainings gegen die 3 vor mindestens 4 Wochen.
// Aussage nur mit mind. 2 vergleichbaren Übungen; „steht“, wenn die meisten davon unter 1 % zugelegt haben.
function strengthTrend(){
  const from=addDays(todayIso(),-70), H={};
  state.workouts.forEach(w=>{ if(!(w.date>=from)) return; (w.exercises||[]).forEach(e=>{ const v=Math.max(0,...(e.sets||[]).filter(s=>s.done&&s.kg>0&&s.reps>0&&s.reps<=20).map(s=>s.kg*(1+s.reps/30))); if(v) (H[e.id]=H[e.id]||{})[w.date]=v; }); });
  const L=[], mid=a=>a.slice().sort((x,y)=>x-y)[1];
  Object.entries(H).forEach(([id,h])=>{ const D=Object.keys(h).sort(), l=D.slice(-3); if(D.length<6||l[0]<addDays(todayIso(),-28)) return;
    const old=D.filter(d=>d<=addDays(l[1],-28)).slice(-3); if(old.length<3) return;
    L.push({id, g:mid(l.map(d=>h[d]))/mid(old.map(d=>h[d]))-1, wk:Math.round((parseIso(l[1])-parseIso(old[1]))/6048e5)}); });
  if(L.length<2) return null;
  const flat=L.filter(x=>x.g<0.01); L.sort((a,b)=>b.g-a.g);
  return {flat:flat.length>L.length/2?flat.slice(0,2):null, n:L.length, best:L[0].g>=0.03?L[0]:null};
}
// Routine-Treue je Thema: an wie vielen der letzten 14 Tage (seit Start, mind. 7) wurde der Punkt abgehakt?
function rAdherence(id){
  const r=(state.coach.routine||[]).find(x=>x.topic===id); if(!r) return null;
  const t=todayIso(), st=state.rStart||t, days=[]; for(let i=1;i<=14;i++){ const s=addDays(t,-i); if(s>=st) days.push(s); }
  if(days.length<7) return null;
  return {c:days.filter(s=>routineOn(r.id,s)).length, n:days.length};
}
// Gewohnheiten, die laut Einträgen schon klappen (statt sie erneut zu raten) – je Thema
function doneHabits(id){
  const c=coachData(), t=targets(), p=state.profile, out=[];
  const sleepOk=c.sleep&&c.sleep.v>=7&&c.sleep.short<=2, waterOk=c.water&&c.water.v>=(p.waterTarget||8), protOk=c.protein&&c.protein.v>=t.protein*0.9&&!protWeLow(c,t.protein);
  const d=c.diet;
  if(id==="schlaf"&&sleepOk) out.push("Schlaf");
  if((id==="gesundheit"||id==="aussehen")){ if(waterOk) out.push("Wasser"); if(protOk) out.push("Protein"); if(d&&d.veg>=d.n*0.7) out.push("Gemüse"); if(d&&d.soft===0) out.push("keine Softdrinks"); if(sleepOk) out.push("Schlaf"); }
  if(id==="aussehen"&&c.steps&&c.steps.v>=Math.max(8000,p.stepGoal||8000)*0.97) out.unshift("Schritte");
  if(id==="haut"){ if(waterOk) out.push("Wasser"); if(sleepOk) out.push("Schlaf"); if(d&&d.ds!=null&&d.ds>=75) out.push("Ernährung"); }
  if(id==="haare"&&protOk) out.push("Protein");
  return out.slice(0,4);
}
// Unter der Woche passt das Protein, am Wochenende fehlt deutlich etwas
function protWeLow(c,tp){ const w=c.protWk; return !!(w&&w.wd>=tp*0.9&&w.we<tp*0.8&&w.wd-w.we>=20); }
const protWkTxt=c=>`Mo–Fr Ø ${c.protWk.wd} g, Sa–So Ø ${c.protWk.we} g. `;
// Kalorien-Tipp Abnehmen: Wochenende hebt das Defizit auf? Deutlich über dem Richtwert? Sonst „bleiben“
function loseCalTip(cd,t){
  // Zielgewicht erreicht: kein Defizit mehr empfehlen, sondern Halten
  const p=state.profile; if(+p.target>0&&(+p.weight||0)<=+p.target)
    return tip("Gewicht halten",`Bei ${de(t.kcal)} kcal bleiben`,(cd.kcal?`Dein Schnitt: ${de(cd.kcal.v)} kcal an ${cd.kcal.n} eingetragenen Tagen. `:"")+"Zielgewicht erreicht. Jetzt geht es ums Halten.",cd.kcal?{data:1}:{});
  // Kein Defizit möglich (Bedarf schon am Mindestwert): nicht von „Defizit“ sprechen
  if(tdeeFormula()*adaptRatio()-t.kcal<50) return tip("Gewicht halten",`Bei ${de(t.kcal)} kcal bleiben`,"Ein größeres Defizit ist bei deinen Werten nicht sinnvoll. Mehr Schritte und Krafttraining helfen mehr.",{});
  const wk=cd.kcalWk, lt=loseTrend(cd.kcal&&cd.kcal.v>t.kcal*1.1);
  if(wk&&wk.we-wk.wd>=500) return tip("Wochenende im Blick","Wochenende im Blick",`Mo–Fr Ø ${de(wk.wd)} kcal, Sa–So Ø ${de(wk.we)}. Das Wochenende hebt dein Defizit auf.`,{data:1});
  if(cd.kcal&&cd.kcal.v>t.kcal*1.1) return tip("Defizit",showKcal()?`Auf ${de(t.kcal)} kcal kommen`:"Etwas weniger essen",(showKcal()?`Ø ${de(cd.kcal.v)} kcal, ${de(cd.kcal.v-t.kcal)} über deinem Richtwert. `:"Dein Schnitt liegt über deinem Richtwert. ")+lt,{data:1});
  return tip("Defizit halten",`Bei ${de(t.kcal)} kcal bleiben`,(cd.kcal&&!/ kcal/.test(lt)?`Dein Schnitt: ${de(cd.kcal.v)} kcal an ${cd.kcal.n} eingetragenen Tagen. `:"")+(lt||"So verlierst du Fett und behältst deine Muskeln."),lt?{data:1}:{});
}
// Muskelaufbau: wächst das Gewicht? (gleiche Datengrenzen wie der mitlernende Bedarf)
function gainTrend(){
  let an=null; try{ an=typeof adaptAnalyze==="function"?adaptAnalyze():null; }catch(e){}
  if(!an||!an.ok) return null;
  const p=state.profile, w=+lastWeight()||70, kw=an.kgWeek, min=p.sex==="w"?0.05:0.1;
  const hid=!showKcal();
  if(kw<min&&hid) return {t:"Etwas mehr essen", d:`Dein Gewicht steigt kaum (${kgS(kw,2)} kg pro Woche). Ohne leichtes Plus wächst kaum Muskel.`};
  if(kw<min){ const tk=targets().kcal, gap=tk-an.intake;
    // Liegt der Schnitt schon deutlich unter dem Richtwert, ist das Ziel der Richtwert – nicht pauschal „+300“
    if(gap>350) return {t:`Auf ${de(tk)} kcal kommen`, d:`Ø ${de(an.intake)} kcal, ${de(gap)} unter deinem Richtwert. Dein Gewicht steigt kaum (${kgS(kw,2)} kg pro Woche). Ohne leichtes Plus wächst kaum Muskel.`};
    return {t:"Etwa 300 kcal mehr am Tag", d:`Dein Gewicht steigt kaum (${kgS(kw,2)} kg pro Woche) bei Ø ${de(an.intake)} kcal. Ohne leichtes Plus wächst kaum Muskel.`}; }
  if(kw>w*0.005) return {t:hid?"Etwas weniger essen":"Etwa 200 kcal weniger am Tag", d:`Du nimmst ${de(kw,1)} kg pro Woche zu. Langsamer bedeutet mehr Muskel und weniger Fett.`};
  return null;
}
// Zahl mit echtem Minuszeichen (−0,3)
const kgS=(v,d)=>de(v,d).replace(/^-/,"−").replace(/^−(0(?:[.,]0+)?)$/,"$1");
// Gewichtsverlauf beim Abnehmen mit den Einträgen verbinden (nur mit genug Wiegen/Tagen, siehe adaptAnalyze)
function loseTrend(over){
  let an=null; try{ an=typeof adaptAnalyze==="function"?adaptAnalyze():null; }catch(e){}
  if(!an||!an.ok) return "";
  const w=+lastWeight()||70, kw=an.kgWeek;
  if(an.unsure&&an.raw<0.8) return kw>-0.15?`${showKcal()?`Dein Gewicht sinkt trotz Ø ${de(an.intake)} kcal nicht.`:"Dein Gewicht sinkt nicht."} Wahrscheinlich fehlen Einträge, z. B. Öl, Getränke oder Snacks. `:"";
  if(kw< -w*0.01) return `Du nimmst schneller ab als geplant (${kgS(kw,1)} kg pro Woche). Etwas mehr essen schützt die Muskeln. `;
  if(kw<=-0.15){ const left=w-(+state.profile.target||w), wk=left>0?Math.ceil(left/-kw):0; return `Zuletzt ${kgS(kw,1)} kg pro Woche${wk?`, bei diesem Tempo noch etwa ${wk} Wochen bis ${de(+state.profile.target,1)} kg`:""}. `; }
  // Deutlich über dem Richtwert gegessen und Gewicht gleich: passt zusammen, da fehlt kein Eintrag
  if(over) return kw>=0.1?`Dein Gewicht steigt damit um ${de(kw,1)} kg pro Woche. `:"Damit verändert sich dein Gewicht kaum. ";
  if(Math.abs(kw)<0.1){ const kw2=coachData().kcalWk; return kw2&&kw2.we-kw2.wd>=500?"":"Dein Gewicht ist zuletzt gleich geblieben. Prüfe, ob wirklich alles eingetragen ist, z. B. Getränke und Öl. "; }
  return "";
}
// Bis zu 3 Zahlen je Thema für die Kacheln oben im Coach-Thema
function coachFacts(id){
  const c=coachData(), p=state.profile, t=targets(), out=[];
  if(id==="schlaf"&&c.sleep){ out.push(["Ø Schlaf",de(c.sleep.v,1)+" h"],["Unter 7 h",c.sleep.short+" von "+c.sleep.n]); { const f=coachLinks().sleepFood; if(f) out.push(["Tages-Score nach kurzer Nacht",f.short+" statt "+f.ok]); } }
  if(id==="gesundheit"){ if(c.water) out.push(["Ø Wasser",de(c.water.v,1)+" / "+(p.waterTarget||8)]); if(c.protein) out.push(["Ø Protein",c.protein.v+" / "+t.protein+" g"]); }
  if(id==="aussehen"){ if(c.train) out.push(["Training / Woche",de(c.train.v,1)+"×"]); if(c.steps) out.push(["Ø Schritte",de(c.steps.v)]); if(c.kcal&&showKcal()) out.push(["Ø Kalorien",de(c.kcal.v)]); }
  if(id==="haut"&&c.skin){ out.push(["Hautbild 7 Tage",de(c.skin.v,1)],["7 Tage davor",de(c.skin.prev,1)]); }
  return out.slice(0,3);
}
function coachFactsHtml(id){
  const f=coachFacts(id); if(!f.length) return "";
  return `<div class="tipgrp">Aus deinen Einträgen · ${CF_DAYS} Tage</div><div class="kpi k${f.length}">${f.map(([l,v])=>`<div><span>${l}</span><b>${esc(v)}</b></div>`).join("")}</div>`;
}
// ---------- Coach-Tipps ----------
// Ein Tipp: k = Kurzname für den Routine-Punkt (null = einmalige Sache, kommt nicht in die Routine),
// title = einfacher Tipp, detail = ganz kurze Begründung (wird in „…“ gezeigt). Beides bewusst knapp halten.
// Kalorien ausgeblendet: Titel mit kcal-Zahl → Kurzname, Sätze mit kcal-Zahl fallen weg
const tip=(k,title,detail,extra)=>{ if(!showKcal()&&/ kcal/.test(title+detail)){ if(/ kcal/.test(title)) title=k||title.replace(/[\d.,\s]+kcal/," etwas"); detail=detail.split(". ").filter(x=>!/ kcal/.test(x)).join(". "); }
  return Object.assign({k,title,detail,product:null},extra||{}); };
// Studie zu stark verarbeitetem Essen (Hall 2019)
const upfTxt=()=>showKcal()?"In einer Studie aßen Teilnehmer mit stark verarbeitetem Essen rund 500 kcal mehr pro Tag, ohne es zu merken.":"In einer Studie aßen Teilnehmer mit stark verarbeitetem Essen deutlich mehr, ohne es zu merken.";
// Wichtige Tipps (must) zuerst, dann reihum je einen Tipp aus jeder Gruppe, damit jedes gewählte Ziel vorkommt
function pickTips(groups,max){
  const gs=groups.map(g=>(g||[]).filter(Boolean)).filter(g=>g.length), out=[], seen=new Set();
  const add=t=>{ const id=t.k||t.title; if(seen.has(id)||out.length>=max) return false; seen.add(id); out.push(t); return true; };
  gs.forEach(g=>g.filter(t=>t.must).forEach(add));
  gs.forEach(g=>g.filter(t=>t.data).forEach(add));   // mit eigenen Zahlen belegte Tipps vor allgemeinen
  const pos=gs.map(()=>0);
  for(let more=true; more&&out.length<max;){
    more=false;
    gs.forEach((g,i)=>{ while(pos[i]<g.length){ const t=g[pos[i]++]; if(add(t)){ more=true; break; } } if(pos[i]<g.length) more=true; });
  }
  return out;
}
// Routine-Punkt = Zusammenfassung ALLER Tipps eines Themas (Details per › im Coach)
function sumRoutine(label,items,detail,fallback,extra){
  let keys=[...new Set(items.map(i=>i.k).concat(extra||[]).filter(Boolean))];
  if(!keys.length&&fallback) keys=[fallback];
  const s=keys.slice(0,4).join(" · ");
  return {title:label+": "+s, short:s, detail:detail||""};
}

// ---------- Haut ----------
// Bis zu 2 Probleme. Jedes Problem liefert eigene Tipps + Schritte, danach wird zusammengeführt.
function hautList(a){ const s=[].concat(a.stoert||[]).filter(x=>x&&x!=="Nichts Bestimmtes"); return s.length?s.slice(0,2):["Nichts Bestimmtes"]; }
function hautProblem(st,a,c){
  const {slow,sens,w}=c, n=slow?"2×":"3×", P={items:[],am:[],pm:[],spot:[],note:"",photo:false};
  const lsf=(d)=>tip("LSF 50","LSF 50 jeden Morgen",d,{product:"spf"});
  const bha=()=>tip("BHA 2 %",`BHA 2 % abends, ${n}/Woche`,"Löst Talg und abgestorbene Hautzellen in den Poren.",{product:"bha"});
  const nia=(when,d)=>tip("Niacinamid",`Niacinamid 4–5 % ${when}`,d,{product:"nia"});
  const aze=(pct,d)=>tip("Azelainsäure",`Azelainsäure ${pct} abends${slow?", jeden 2. Tag":""}`,d,{product:"azelain"});
  if(st==="Unreinheiten"){
    const art=a.art||"Entzündete Pickel";
    if(art==="Mitesser"){
      P.items=[bha(), nia("morgens","Reguliert den Talg und kann Mitesser verringern."), tip(null,"Nicht ausdrücken","Das reizt die Haut und kann die Poren weiten.")];
      P.pm.push("BHA"); P.am.push("Niacinamid"); P.photo=true; P.note="Erste Ergebnisse nach 6–12 Wochen. Sonst zum Hautarzt.";
    } else if(art==="Tiefe, schmerzhafte Knoten"){
      // Knoten: nur ärztlich abklären lassen – keine Wirkstoff-Empfehlung (das wäre Behandlung einer Erkrankung)
      P.items=[tip(null,"Zum Hautarzt","Tiefe, schmerzhafte Knoten sollten ärztlich abgeklärt werden, weil sie Narben hinterlassen können.",{must:1}),
        tip(null,"Nie ausdrücken","Das kann Narben hinterlassen.",{must:1}), tip(null,"Milde Pflege ohne Duft","Bis zum Termin nichts Reizendes ausprobieren.")];
      P.mild=true;
    } else if(art==="Rote/braune Male"){
      P.items=[lsf("UV-Strahlung macht Flecken dunkler."), aze("10 %","Kann dunkle Flecken aufhellen."), nia("morgens","Kann neuen Flecken vorbeugen.")];
      P.am.push("Niacinamid"); P.pm.push("Azelainsäure"); P.note="Dunkle Flecken können über mehrere Monate verblassen.";
    } else {
      P.items=[aze("10 %","Kann Unreinheiten sichtbar verringern."),
        tip("Zink punktuell","Zinkcreme nur auf entzündete Pickel","Flächig verstopft sie Poren.",{product:"zink"}),
        tip(null,"Nicht ausdrücken","Das kann dunkle Flecken hinterlassen.")];
      P.pm.push("Azelainsäure"); P.spot.push("Zink auf Pickel"); P.note="Nach 8–12 Wochen nicht besser: Hautarzt.";
    }
  } else if(st==="Glänzt / große Poren"){
    P.spf="LSF-Fluid";
    P.items=[nia("morgens + abends","Weniger Glanz, die Poren wirken kleiner."), bha(), tip(null,"LSF als Fluid statt Creme","Fühlt sich leichter an und glänzt weniger.")];
    P.am.push("Niacinamid"); P.pm.push("Niacinamid","BHA"); P.photo=true;
  } else if(st==="Rötung"){
    const rot=a.rot||"Brennt / spannt schnell";
    if(rot==="Wangen & Nase, oft mit Pickelchen"){
      // mild: bis zum Hautarzt keine reizenden Wirkstoffe (BHA, Milchsäure, Retinol, Vitamin C) aus einem zweiten Problem
      P.mild=true; P.spf="Mineral-LSF"; P.wash="Waschmilch"; P.cream="Panthenol-Creme";
      P.items=[tip(null,"Zum Hautarzt","Dauerhafte Rötung mit Pickelchen an Wangen und Nase sollte ärztlich abgeklärt werden.",{must:1}),
        tip(null,"Hitze, Alkohol, Scharfes meiden","Das sind häufige Auslöser für Rötungen."), lsf("Sonne ist der häufigste Auslöser.")];
      P.note="Bis zum Termin nur milde Produkte ohne Duft.";
    } else if(rot==="Schuppig an Nase / Brauen"){
      // Kann eine Hauterkrankung sein: nur ärztlich abklären lassen, keine Anwendung empfehlen (sonst wäre die App ein Behandlungs-Ratgeber)
      P.mild=true; P.cream="Creme ohne Öle";
      P.items=[tip(null,"Ursache ärztlich klären","Schuppige, gerötete Stellen an Nase und Brauen können verschiedene Ursachen haben. Das klärt der Hautarzt.",{must:1}),
        tip(null,"Leichte Creme, keine Öle","Reichhaltige, ölige Cremes können schuppige Stellen verstärken."), tip(null,"Milde Pflege ohne Duft","Bis zum Termin nichts Reizendes ausprobieren.")];
      P.note="Bis zum Termin nur milde Produkte ohne Duft.";
    } else {
      P.calm=true; P.wash="Waschmilch"; P.cream="Ceramid-Creme"; P.spf="Mineral-LSF";
      P.items=[tip("Nur 3 Produkte","2 Wochen nur Reinigung, Creme, LSF","So kann sich die Hautbarriere erholen."),
        tip("Ceramide","Creme mit Ceramiden + Panthenol","Unterstützt die Hautbarriere.",{product:"cerave"}),
        tip(null,"Lauwarm waschen, abtupfen","Heißes Wasser und Reiben reizen die Haut.")];
    }
  } else if(st==="Trockenheit"){
    P.wash="Waschmilch"; P.cream="Ceramid-Creme"; P.pmCream=sens?"Panthenol-Creme":"Urea-Creme 5 %";
    P.items=[tip("Ceramide","Ceramid-Creme auf feuchte Haut","So bleibt mehr Feuchtigkeit in der Haut.",{product:"cerave"}),
      sens?tip("Panthenol","Abends Panthenol-Creme","Beruhigt die Haut und spendet Feuchtigkeit."):tip("Urea 5 %","Abends Creme mit 5 % Urea","Hilft der Haut, Feuchtigkeit zu speichern."),
      tip(null,"Morgens nur Wasser","Zu häufiges Waschen trocknet die Haut aus.")];
    P.note="Rot, schuppig, juckt: Hautarzt.";
  } else if(st==="Pigmentflecken"){
    P.spf="getönter LSF";
    P.items=[tip("Getönter LSF","Getönter LSF 50, mittags nachcremen","Schützt zusätzlich vor sichtbarem Licht.",{product:"spf"}),
      sens?nia("morgens","Kann neuen Flecken vorbeugen."):tip("Vitamin C","Vitamin-C-Serum morgens","Kann Pigmentflecken aufhellen.",{product:"vitc"}),
      aze("10 %","Kann Pigmentflecken mildern.")];
    P.am.push(sens?"Niacinamid":"Vitamin C"); P.pm.push("Azelainsäure"); P.note="Wenn ein Fleck wächst oder sich verändert: zum Hautarzt.";
  } else if(st==="Wirkt stumpf"){
    P.items=[sens?nia("morgens","Gleicht den Teint aus."):tip("Vitamin C","Vitamin-C-Serum morgens","Lässt die Haut frischer aussehen.",{product:"vitc"}),
      tip("Milchsäure",`Milchsäure 5–10 % abends, ${sens?"1×":"2×"}/Woche`,"Löst abgestorbene Hautschüppchen."),
      tip(null,"Hyaluron auf feuchte Haut","Spendet Feuchtigkeit, die Haut wirkt glatter.")];
    P.am.push(sens?"Niacinamid":"Vitamin C"); P.pm.push("Milchsäure"); P.photo=true;
  } else if(st==="Erste Fältchen"){
    P.items=[sens?tip("Retinol","Retinol 0,1–0,2 %: Creme, Retinol, Creme","Die Creme davor und danach macht es verträglicher.",{product:"retinol"})
               :tip("Retinol","Retinol 0,2–0,3 % abends, 2×/Woche","Einer der am besten untersuchten Wirkstoffe gegen Fältchen.",{product:"retinol"}),
      lsf("UV-Strahlung ist die Hauptursache für Hautalterung."),
      sens?nia("morgens","Macht Retinol verträglicher."):tip("Vitamin C","Vitamin-C-Serum morgens","Unterstützt die Kollagenbildung.",{product:"vitc"})];
    P.pm.push("Retinol"); P.am.push(sens?"Niacinamid":"Vitamin C"); P.photo=true;
    P.note=w&&(+state.profile.age||0)<55?"Kein Retinol in Schwangerschaft/Stillzeit.":"";
  } else {
    P.items=[tip(null,"Reinigung, Creme, LSF reichen","Mehr Produkte sind nicht nötig."),
      tip(null,"Neues einzeln testen, 2 Wochen Abstand","So erkennst du, was deine Haut nicht verträgt.")];
  }
  return P;
}
function hautAdvice(a){
  const typ=a.bild||"Normal", w=state.profile.sex==="w";
  const sens=typ==="Sensibel"||a.empf==="Ja", dry=typ==="Trocken", oily=typ==="Fettig", mixed=typ==="Gemischt", slow=sens||dry;
  const list=hautList(a), Ps=list.map(st=>hautProblem(st,a,{slow,sens,w}));
  const calm=Ps.find(p=>p.calm), mild=Ps.some(p=>p.mild);
  // Getönter LSF ersetzt den normalen LSF-Tipp (sonst steht LSF doppelt da)
  if(Ps.some(p=>p.spf==="getönter LSF")) Ps.forEach(p=>{ p.items=p.items.filter(i=>i.k!=="LSF 50"); });
  // Rötung bis zum Hautarzt: keine reizenden Wirkstoffe aus dem zweiten Problem
  const IRR=/BHA|Milchsäure|Retinol|Vitamin C/;
  if(mild) Ps.forEach(p=>{ p.items=p.items.filter(i=>!IRR.test(i.k||"")); p.am=p.am.filter(x=>!IRR.test(x)); p.pm=p.pm.filter(x=>!IRR.test(x)); p.photo=false; if(/Retinol/.test(p.note)) p.note=""; });
  const pick=(f,def)=>{ const p=Ps.find(x=>x[f]); return p?p[f]:def; };
  const wash=pick("wash",dry||sens?"Waschmilch":"Waschgel");
  const cream=pick("cream",dry?"Ceramid-Creme":oily?"Gel-Fluid":sens?"Panthenol-Creme":"Creme");
  const spf=Ps.some(p=>p.spf==="getönter LSF")?(sens||calm?"getönter Mineral-LSF":"getönter LSF"):pick("spf",sens?"Mineral-LSF":oily||mixed?"LSF-Fluid":"LSF 50");
  let items, notes=[];
  if(calm){
    // Gereizte Haut zuerst beruhigen, Wirkstoffe für das zweite Problem erst danach
    items=calm.items.slice();
    const later=Ps.filter(p=>p!==calm).flatMap(p=>p.items.filter(i=>i.product&&i.k&&!/LSF|Ceramide/.test(i.k)).map(i=>i.k));
    notes.push(later.length?`Erst wenn es ruhig ist (ca. 2 Wochen): ${[...new Set(later)].join(", ")}.`:"Bis es ruhig ist: keine Säuren, kein Retinol, kein Duft.");
  } else {
    items=pickTips(Ps.map(p=>p.items), list.length>1?4:3);
    notes=Ps.map(p=>p.note).filter(Boolean);
  }
  const am=calm?[]:[...new Set(Ps.flatMap(p=>p.am))], pm=calm?[]:[...new Set(Ps.flatMap(p=>p.pm))], spot=calm?[]:[...new Set(Ps.flatMap(p=>p.spot))];
  // Retinol nie am selben Abend wie Säuren
  // Zwei Säuren (BHA + Milchsäure) nicht am selben Abend
  if(pm.includes("BHA")&&pm.includes("Milchsäure")){ pm.splice(pm.indexOf("BHA"),1,"BHA / Milchsäure im Wechsel"); pm.splice(pm.indexOf("Milchsäure"),1); }
  const acid=pm.find(x=>/BHA|Milchsäure/.test(x));
  if(pm.includes("Retinol")&&acid){ pm.splice(pm.indexOf("Retinol"),1,`Retinol / ${acid} im Wechsel`); pm.splice(pm.indexOf(acid),1); notes.unshift("Retinol und Säure nie am selben Abend."); }
  // Kein täglicher LSF → LSF-Tipp hat Vorrang vor einem weniger wichtigen Tipp
  const photo=!calm&&Ps.some(p=>p.photo);
  if(a.sonne!=="Täglich"&&!items.some(i=>/LSF/.test(i.k||""))){
    const t=tip("LSF 50",`${cap(spf)} jeden Morgen`,photo?"Dein Wirkstoff macht sonnenempfindlich.":"Wichtigster Schritt jeder Routine.",{product:"spf"});
    let i=-1; items.forEach((x,j)=>{ if(!x.k&&!x.must) i=j; });
    if(items.length<3) items.push(t); else if(i>=0) items[i]=t; else items[items.length-1]=t;
  }
  // Gereizte Haut: abends dieselbe beruhigende Creme (Urea kann auf gereizter Haut brennen)
  const pmCream=calm?cream:pick("pmCream",cream);
  // Trockenheit als Problem: morgens nur Wasser + Creme (passt zum Tipp „Morgens nur Wasser“), auch bei fettiger Haut
  const dryProb=list.includes("Trockenheit");
  const morning=[dry||sens||dryProb?"Wasser":wash, ...am, oily&&!dryProb?null:cream, spf].filter(Boolean);
  const evening=[wash, ...pm, pmCream, ...spot].filter(Boolean);
  const hasLsfKey=items.some(i=>/LSF/.test(i.k||""));
  const routine=sumRoutine("Haut",items,"",null,hasLsfKey?[]:["LSF"]);
  routine.am=morning; routine.pm=evening;
  const lead=list.map(st=>st==="Unreinheiten"?(a.art||st):st==="Rötung"?(a.rot||st):st).join(" + ");
  // Mehrere „…: Hautarzt.“-Hinweise zu einem Satz zusammenfassen
  const doc=notes.filter(x=>/: Hautarzt\.$/.test(x)).map(x=>x.replace(/: Hautarzt\.$/,""));
  if(doc.length>1) notes=notes.filter(x=>!/: Hautarzt\.$/.test(x)).concat(`Hautarzt, wenn: ${doc.join(" · ")}`);
  // Kosmetische Pflege, keine Behandlung: immer dazuschreiben (MDR / keine Heilversprechen)
  return {lead:`Hautbild ${typ.toLowerCase()} · ${lead}`, routine, items, note:(()=>{ const n0=notes.slice(0,2); return n0.map(x=>/[.!?]$/.test(x)?x:x+".").concat(/hautarzt/i.test(n0.join(" "))?"Pflege-Tipps, keine Behandlung von Hautkrankheiten.":"Pflege-Tipps, keine Behandlung von Hautkrankheiten. Bei starken oder anhaltenden Beschwerden: Hautarzt.").join(" "); })()};
}

// ---------- Haare ----------
function haareAdvice(a){
  const st=a.stoert||"Nichts Konkretes", heat=a.hitze&&a.hitze!=="Selten", curly=a.typ==="Lockig"||a.typ==="Kraus / Afro", w=state.profile.sex==="w";
  let tips=[], note="";
  if(st==="Fettiger Ansatz"){
    tips=[tip("Waschen nach Bedarf",a.wasch==="Täglich"?"Täglich waschen ist in Ordnung":"Waschen, wenn die Haare fettig sind – auch täglich","Seltener waschen macht die Kopfhaut nicht weniger fettig."),
      tip("Shampoo nur am Ansatz","Shampoo oben, Conditioner nur unten","Conditioner am Ansatz lässt die Haare schneller fettig wirken."),
      tip(null,"Trockenshampoo für Tag 2","Nimmt Fett am Ansatz auf. Abends gründlich ausbürsten.")];
  } else if(st==="Trocken / Spliss"){
    tips=[tip("1× Woche Maske","1×/Woche Haarmaske, 10 Min","Pflegt die Längen und verringert Haarbruch."),
      tip("Öl in die Spitzen","2–3 Tropfen Öl in die Spitzen","Schützt die Spitzen vor dem Austrocknen."),
      tip(null,"Alle 8–12 Wochen 1 cm ab","Spliss lässt sich nur durch Schneiden entfernen.")];
  } else if(st==="Schuppen"){
    if(a.schuppen==="Klein, weiß, trocken"){
      tips=[tip("Mildes Shampoo","Mildes Shampoo ohne Duft","Starke Reinigungsstoffe trocknen die Kopfhaut aus.",{product:"shampoo"}),
        tip("Kopfhaut-Serum","Kopfhaut-Serum mit Urea/Panthenol","Spendet Feuchtigkeit und beruhigt die Kopfhaut."),
        tip(null,"Lauwarm waschen, kühl föhnen","Hitze trocknet die Kopfhaut aus.")];
    } else {
      tips=[tip("Anti-Schuppen-Shampoo","Anti-Schuppen-Shampoo mit Piroctone Olamine, 2–3×/Woche","Wird es nach 4 Wochen nicht besser: Hautarzt."),
        tip(null,"3–5 Min einwirken lassen","Der Wirkstoff braucht Zeit, um zu wirken."),
        tip(null,"Nach 4 Wochen: 1×/Woche weiter","So kommen die Schuppen seltener zurück.")];
      note="Bei dicken, roten Stellen bitte zum Hautarzt.";
    }
  } else if(st==="Fallen viel aus"){
    const af=a.ausfall||"Überall dünner";
    if(af==="Geheimratsecken / Scheitel"){
      // Keine Arzneimittel oder Dosierungen empfehlen (Behandlung gehört zum Hautarzt)
      tips=[tip(null,"Früh zum Hautarzt","Es gibt wirksame Behandlungen. Welche zu dir passt, klärt der Hautarzt.",{must:1}),
        tip("Mildes Shampoo","Mildes Shampoo, wenig Hitze","Schont die Haare, die noch da sind.",{product:"shampoo"}),
        tip("Protein",`${targets().protein} g Protein, keine Crash-Diät`,"Haare brauchen genug Eiweiß.")];
      note="Je früher du gehst, desto mehr Haar lässt sich meist erhalten.";
    } else if(af==="Kahle runde Stellen"){
      tips=[tip(null,"Zeitnah zum Hautarzt","Shampoo hilft hier nicht. Die Ursache klärt der Hautarzt.",{must:1}),
        tip("Mildes Shampoo","Bis dahin mild waschen","Bitte nichts auf eigene Faust behandeln.",{product:"shampoo"})];
    } else {
      tips=[tip(null,"Blutwerte ärztlich prüfen lassen","Z. B. Ferritin, Vitamin D und Schilddrüse. Damit lassen sich häufige Ursachen abklären."),
        tip("Protein",`${targets().protein} g Protein, keine Crash-Diät`,`Am besten über ${proteinFoodTxt(dietCtx())}. Haare zeigen Veränderungen erst nach 2–3 Monaten.`),
        tip(null,"Geduld: oft 3–6 Monate","Haare wachsen langsam nach, wenn die Ursache behoben ist.")];
    }
  } else {
    if(a.wasch==="Täglich") tips.push(tip("Ein Waschtag weniger","Ein Waschtag weniger pro Woche","Schont die Längen."));
    tips.push(tip("Conditioner","Conditioner nach jeder Wäsche","Nur in die Längen geben. Schützt vor Haarbruch."));
  }
  if(a.wasch==="Täglich"&&(st==="Trocken / Spliss"||a.schuppen==="Klein, weiß, trocken"&&st==="Schuppen")) tips.unshift(tip("Ein Waschtag weniger","Ein Waschtag weniger pro Woche","Schont die Längen."));
  if(heat) tips.push(tip("Hitzeschutz","Hitzeschutz, max. 180 °C","Höhere Temperaturen schädigen das Haar."));
  if(curly) tips.push(tip("Locken","Nur nass entwirren, T-Shirt statt Handtuch","So bleiben die Locken in Form."));
  // Protein-Ziel laut Einträgen erreicht (steht unter „✓ Läuft schon“): nicht noch einmal raten
  { const c=coachData(), pt=targets().protein; if(c.protein&&c.protein.v>=pt*0.9&&!protWeLow(c,pt)) tips=tips.filter(x=>x.k!=="Protein"); }
  // Hitzeschutz bei häufigem Föhnen/Glätten nie wegschneiden (sonst fällt er bei Schnitt-Tipps oft raus)
  const cut=haarSchnitt(a), n=cut.length?2:3, hz=tips.find(x=>x.title==="Hitzeschutz, max. 180 °C"||x.name==="Hitzeschutz");
  let pick=tips.slice(0,n); if(hz&&!pick.includes(hz)) pick=pick.slice(0,n-1).concat(hz);
  const items=cut.concat(pick);
  const routine=sumRoutine("Haare",items,"","Mildes Shampoo");
  return {lead:`${a.typ||"Haar"} · ${st==="Fallen viel aus"&&a.ausfall?a.ausfall:st}`, routine, items, note};
}
// Schnitt-Tipp nach Gesichtsform, Geschlecht und Haartyp. Vergleicht mit dem jetzigen Schnitt (allgemeine Stilregeln).
// Ziel-Bereiche als Index in HAAR_SEITEN / HAAR_OBEN / HAAR_LAENGE: [min, max] – müssen zum Text passen (z. B. „oben 5–8 cm“ = nur „5–10 cm“)
const SCHNITT_M={
  "Oval":      {t:"Seiten kurz, oben 5–8 cm",                      s:[0,1], o:[2,2]},
  "Rund":      {t:"Seiten kurz (Fade), oben 5–10 cm mit Volumen", s:[0,1], o:[2,2]},
  "Eckig":     {t:"Seiten kurz bis mittel, oben 3–7 cm locker",   s:[1,2], o:[1,2]},
  "Länglich":  {t:"Seiten nicht zu kurz, oben flach 3–6 cm",      s:[2,3], o:[1,2]},
  "Herzförmig":{t:"Seiten etwas länger, oben 5–8 cm, nicht zu voll", s:[2,3], o:[2,2]}
};
const SCHNITT_W={
  "Oval":      {t:"Fast jede Länge passt",                        l:[0,3]},
  "Rund":      {t:"Ab Schulterlänge, Stufen ab Kinn, Seitenscheitel", l:[2,3], ponyNein:1},
  "Eckig":     {t:"Weiche Stufen oder Wellen ums Kinn",           l:[1,3]},
  "Länglich":  {t:"Kinn- bis schulterlang, Pony, Volumen an den Seiten", l:[1,2], ponyJa:1},
  "Herzförmig":{t:"Kinn- bis schulterlang, Volumen ab Kinn, Seitenpony", l:[1,2]}
};
// -1 = zu kurz, 1 = zu lang, 0 = passt
const haarCmp=(v,list,[lo,hi])=>{ const i=list.indexOf(v); return i<0?0:i<lo?-1:i>hi?1:0; };
function haarSchnitt(a){
  const form=a.form, w=state.profile.sex==="w", out=[];
  if(!form) return out;
  if(form==="Weiß nicht") out.push(tip(null,"Schnitt-Tipp","Frag den Friseur nach deiner Gesichtsform."));
  else if(w){
    const Z=SCHNITT_W[form], d=haarCmp(a.laenge,HAAR_LAENGE,Z.l);
    const t=[d<0?"Etwas länger wachsen lassen.":d>0?"Etwas kürzer schneiden lassen.":""];
    if(Z.ponyNein&&a.schnitt==="Mit Pony") t.push("Lieber Seitenpony statt geradem Pony.");
    if(Z.ponyJa&&a.schnitt&&a.schnitt!=="Mit Pony") t.push("Ein Pony würde gut passen.");
    out.push(tip(null,"Schnitt: "+Z.t,t.filter(Boolean).join(" ")||"Passt schon, so halten."));
  } else {
    // Locken: oben mind. 5 cm (sonst stehen sie ab), Seiten nicht kahl (Taper) – Bereich und Text vorher anpassen, damit nichts widerspricht
    const lock=a.typ==="Lockig"||a.typ==="Kraus / Afro", B=SCHNITT_M[form];
    const Z=lock?{t:B.t.replace(" (Fade)","")+(B.o[0]<2?" · bei Locken oben mind. 5 cm":"")+(B.s[0]<1?" · Seiten als Taper statt kahl":""), s:[Math.max(1,B.s[0]),Math.max(1,B.s[1])], o:[Math.max(2,B.o[0]),Math.max(2,B.o[1])]}:B;
    const ds=haarCmp(a.seiten,HAAR_SEITEN,Z.s), dob=haarCmp(a.oben,HAAR_OBEN,Z.o);
    const S={"-1":"Seiten länger","1":"Seiten kürzer"}[ds], O={"-1":"oben länger","1":"oben kürzer"}[dob];
    const txt=S&&O?`Bei dir: ${S}, ${O}.`:S?`Bei dir: ${S}.`:O?`Bei dir: ${O[0].toUpperCase()+O.slice(1)}.`:"Passt schon, so halten.";
    out.push(tip(null,"Schnitt: "+Z.t,txt));
  }
  // Styling nach Haartyp
  const T={
    Glatt: w?["Volumenspray am Ansatz","Kopfüber föhnen, sonst liegt glattes Haar flach."]:["Matte Paste oder Clay","Gibt glattem Haar oben Halt und Volumen."],
    Wellig:["Meersalzspray, dann lufttrocknen","Betont die Wellen ohne Glanz."],
    Lockig: w?["Stufen schneiden lassen","Ohne Stufen wirken Locken schnell dreieckig."]:["Locken-Creme ins nasse Haar","Definiert die Locken, ohne sie zu beschweren."],
    "Kraus / Afro": w?["Leave-in + Öl, dann Schutzfrisur","Krauses Haar ist von Natur aus trocken."]:["Taper an den Seiten, oben Leave-in","Hält Feuchtigkeit, Locken bleiben definiert."]
  }[a.typ];
  if(T) out.push(tip(null,"Styling: "+T[0],T[1]));
  return out;
}

// ---------- Schlaf ----------
function hm(min){ min=((min%1440)+1440)%1440; return Math.floor(min/60)+":"+String(min%60).padStart(2,"0"); }
function schlafAdvice(a){
  const wake={"Vor 6 Uhr":330,"6–7 Uhr":390,"7–8 Uhr":450,"Nach 8 Uhr":510}[a.aufzeit]||420;
  const bed=wake-480, caf=bed-480, dim=bed-60;
  const dAl=(coachData().diet)||null, alk=((state.coach.answers||{}).gesundheit||{}).alk==="Mehrmals pro Woche"||!!(dAl&&dAl.alc>=Math.max(3,dAl.n*0.25));
  const g=[];
  // Eingetragener Schlaf (mind. 5 Nächte) geht vor der Angabe aus dem Fragebogen
  const cdS=coachData(), ms=cdS.sleep, sw=cdS.sleepWk, sv=cdS.sleepVar, LK=coachLinks(), old65=(+state.profile.age||0)>=65;
  // Kurz = Schnitt unter 7 h ODER die meisten Nächte unter 7 h (Wochenend-Nachschlafen versteckt das sonst)
  const enough=ms?(ms.v>=7&&ms.short<=ms.n*0.4):(a.stunden==="7–8"||a.stunden==="Über 8"), short=ms?(ms.v<7||ms.short>=ms.n*0.5):(a.stunden==="Unter 6"||a.stunden==="6–7");
  const wkDebt=sw&&sw.wd<7&&sw.we-sw.wd>=1.5;
  const sway=!!(sv&&(sv.sd>=1.5||sv.max-sv.min>=4));
  if(sway) g.push([tip("Feste Schlafzeiten",`Schlaf schwankt stark (${de(sv.min,1)}–${de(sv.max,1)} h)`,LK.sleepFood?`Nach kurzen Nächten Tages-Score Ø ${LK.sleepFood.short} statt ${LK.sleepFood.ok}. Snacks vorher planen: ${foodList([["Eier",!dietCtx().noEgg],["Obst",true],["Nüsse",!dietCtx().noNuts],["Hummus",dietCtx().vegan]],3)}.`:"Möglichst gleiche Zeiten helfen der inneren Uhr, auch bei wechselnden Diensten.",{data:1})]);
  if(wkDebt) g.push([tip("Unter der Woche früher",`Unter der Woche Ø ${de(sw.wd,1)} h`,`Am Wochenende Ø ${de(sw.we,1)} h. 30 Min früher ins Bett statt nachschlafen.`,{data:1})]);
  if(a.morgen==="Gerädert"&&enough)
    g.push([tip(null,"Schnarchen? Ärztlich abklären","Wer trotz genug Schlaf müde ist, hat manchmal nächtliche Atemaussetzer.",{must:1})]);
  // Zusammenhang aus der Hautanalyse (statistisch geprüft): nach kurzen Nächten schlechteres Hautbild
  let skSl=""; try{ const si=(typeof skinInsights==="function"?skinInsights():null)||[]; const f=(Array.isArray(si)?si:[]).find(x=>/sleep/.test((x.f&&x.f.id)||"")); if(f) skSl=`Nach kurzen Nächten war dein Hautbild Ø ${de(Math.abs(skinDiff(f)),1)} Punkte niedriger. `; }catch(e){}
  const sf=LK.sleepFood, sfT=sf?`Nach kurzen Nächten lag dein Tages-Score bei Ø ${sf.short} statt ${sf.ok}. `:"";
  if(short)
    g.push([tip(`Bett ${hm(bed)}`,`Um ${hm(bed)} ins Bett`,(ms?`Dein Schnitt: ${de(ms.v,1)} h, ${ms.short} von ${ms.n} Nächten unter 7 h. `:"")+(skSl||sfT)+(old65?"Ziel sind 7–8 Stunden. ":"Ziel sind 7–9 Stunden. ")+"Jede Woche 15 Minuten früher.",Object.assign({s:"Früher ins Bett"},ms?{data:1}:{}))]);
  // Im Schnitt genug Schlaf, aber die kurzen Nächte zeigen sich in Haut oder Essen
  else if(!sway&&!wkDebt&&(skSl||sfT)&&ms) g.push([tip(null,"Möglichst jede Nacht 7 Stunden",(skSl||sfT)+`${ms.short} von ${ms.n} Nächten lagen unter 7 h.`,{data:1,s:"Kurze Nächte vermeiden",e:"🛏️"})]);
  // Eigene, statistisch geprüfte Zusammenhänge mit dem Tag davor (stärkster zuerst)
  const cofT=linkTxt("coffee"), alcT=linkTxt("alc"), movT=linkTxt("steps")||linkTxt("train");
  if(cofT) g.push([tip(`Kaffee bis ${hm(caf)}`,`Letzter Kaffee bis ${hm(caf)}`,cofT,{data:1})]);
  if(alcT) g.push([tip("Kein Alkohol abends","3 h vorm Bett kein Alkohol",alcT,{data:1})]);
  if(movT) g.push([tip(null,LK.steps?`Ab ${de(LK.steps.min)} Schritten schläfst du länger`:"Training hilft deinem Schlaf",movT,{data:1,e:LK.steps?"🚶":"🏋️",s:"Bewegung & Schlaf"})]);
  if(a.ein==="Dauert") g.push([tip("Morgenlicht","10 Min Tageslicht nach dem Aufstehen","Stellt die innere Uhr auf Tag ein."),
    tip("20-Min-Regel","Nach 20 Min wach: kurz aufstehen","So verbindet dein Kopf das Bett mit Schlaf statt mit Grübeln.")]);
  if(a.ein==="Wach in der Nacht") g.push([tip("16–19 °C","Schlafzimmer auf 16–19 °C","In einem kühlen Raum schläft man besser durch."),
    alk?tip("Kein Alkohol abends","3 h vorm Bett kein Alkohol","Alkohol macht den Schlaf in der zweiten Nachthälfte unruhig."):tip(null,"Nachts nicht auf die Uhr schauen","Wer die Stunden zählt, wird wacher.")]);
  if(a.kaffee==="Oft"&&!avoidsCaffeine()&&!cofT) g.push([tip(`Kaffee bis ${hm(caf)}`,`Letzter Kaffee bis ${hm(caf)}`,"Nach 5 Stunden ist noch etwa die Hälfte des Koffeins im Körper.")]);
  if(a.vorher==="Handy / Serie im Bett") g.push([tip("Handy weglegen","Handy 30 Min vorher weg","Videos und Nachrichten halten den Kopf wach.")]);
  if(a.vorher==="Arbeit / Lernen") g.push([tip("To-do notieren","5 Min To-dos für morgen notieren","Der Kopf kommt schneller zur Ruhe.")]);
  if(a.vorher==="Sport") g.push([tip("Sport früher","Harten Sport 1–2 h vorm Bett beenden","Sonst sind Puls und Körpertemperatur noch zu hoch.")]);
  if(a.auf==="Wechselt stark"&&!sway) g.push([tip("Feste Weckzeit",`Wochenende spätestens ${hm(wake+60)} aufstehen`,"Stark wechselnde Zeiten bringen die innere Uhr durcheinander.")]);
  let items=pickTips(g,3);
  if(!items.length) items=[tip(null,"Dein Schlaf passt","Behalte deine Zeiten bei.")];
  const routine=sumRoutine("Schlaf",items,"",null);
  routine.times=[["⏰","Aufstehen",hm(wake)],avoidsCaffeine()||a.kaffee==="Nie"?null:["☕","Letzter Kaffee",hm(caf)],["💡","Licht runter",hm(dim)],["🛏️","Ins Bett",hm(bed)]].filter(Boolean);
  if(!routine.short.includes("Bett")){ routine.short=[`Bett ${hm(bed)}`].concat(routine.short?routine.short.split(" · "):[]).slice(0,4).join(" · "); routine.title="Schlaf: "+routine.short; }
  return {lead:`Aufstehen ${hm(wake)} → Bett ${hm(bed)}`, routine, items};
}

// ---------- Aussehen ----------
// Grobe KFA-Schätzung aus BMI, Alter, Geschlecht (Deurenberg). Ungenau, nur Orientierung.
function kfaGuess(){ const p=state.profile, m=p.height/100, bmi=lastWeight()/(m*m), mn=p.sex==="m"?8:15;
  return Math.max(mn, Math.round(1.2*bmi+0.23*p.age-10.8*(p.sex==="m"?1:0)-5.4)); }   // unter ca. 8 % (Männer) / 15 % (Frauen) ist die Formel unrealistisch
function kfaLevel(a){
  const i=kfaOpts().indexOf(a.kfa);
  if(i>=0&&i<4) return i;
  const g=kfaGuess(), cut=state.profile.sex==="w"?[20,27,33]:[12,18,25];
  return g<cut[0]?0:g<cut[1]?1:g<cut[2]?2:3;
}
// Richtwert für ein anderes Ziel: ein Zielgewicht, das zum anderen Ziel nicht passt (z. B. Muskel-Ziel über dem Gewicht beim Abnehmen), zählt dabei nicht
function kcalFor(goal){ const p=state.profile, old=p.goal, ot=p.target, w=+p.weight||0; p.goal=goal;
  if((goal==="lose"&&+ot>=w&&goal!==old)||(goal==="muscle"&&+ot<=w&&goal!==old)) p.target=0;
  const k=targets(true).kcal; p.goal=old; p.target=ot; return k; }
// ---------- Muskeln (Teil von Aussehen) ----------
// Split nach Trainingstagen: jeder Muskel ca. 2× pro Woche. Anfänger nicht über Torso/Limbs hinaus.
// Wo trainiert wird: Angabe aus dem Fragebogen (nur bei Krafttraining), sonst die Coach-Antwort
function knownPlace(){ const p=state.profile; return p.trainPlace&&p.trainFreq!=="Gar nicht"&&["Krafttraining","Beides"].includes(p.trainType)?p.trainPlace:""; }
function gymAns(a){ return knownPlace()==="Zuhause"?"Zuhause":(a||{}).gym||""; }
function muskelPlanId(a,lifts){
  const gym=gymAns(a)||(lifts?"Gym, schon länger":"Noch gar nicht");
  let t=a.tage||knownTage()||"2–3 Tage";
  // Eingetragene Häufigkeit schlägt die Angabe, wenn sie deutlich abweicht
  const ct=coachData().train; if(ct){ const v=Math.round(ct.v); t=v<=3?"2–3 Tage":v===4?"4 Tage":"5–6 Tage"; }
  if(gym==="Zuhause") return "home";
  if(t==="4 Tage") return "tl";
  if(t==="5–6 Tage") return gym==="Gym, schon länger"?"ppl":"tl";
  return "gk";
}
function coachPlan(id,sex){
  if(id==="tl") return {id:"tl", name:"Torso / Limbs", days:[
    planDay("tla","Torso",[["bp_inc_smith",30],["chest_press",30,1],["pecdeck",25,1],["lat_machine",35],["row_machine",30],["ohp_machine",20],["latraise_cable",5],["rear_fly_machine",15,1],["cable_crunch",15]]),
    planDay("lia","Limbs",[["legpress",60],["hip_machine",40],["leg_ext",25],["leg_curl",20],["leg_curl_seat",20],["calf",30],["adductor",25],["preacher_machine",15],["hammer",8],["tri_rope",15],["tri_oh_cable",10]])]};
  // Zuhause (Körpergewicht + Klimmzugstange + Stühle): Ganzkörper A/B, 3×/Woche, Aufbau wie die „Recommended Routine“
  // von r/bodyweightfitness (Zug, Druck, Beine, Rumpf). Fokus je Geschlecht: Mann Oberkörper, Frau Beine/Gesäß/Bauch.
  // Max. 2 Sätze pro Übung, Fokus-Muskeln 4–5 Sätze pro Training. Plank in Sekunden (30), alles andere 6 Wdh.
  if(id==="home") return homePlan(sex===undefined?(typeof state!=="undefined"&&state.profile||{}).sex:sex);
  if(id==="ppl") return defaultRoutines()[0];
  return fullBodyPlan();
}
function homePlan(sex){
  const P={
    m:[[["pushup",0],["dip",0],["bench_dip",0],["pull",0],["chin",0],["sq_bw",0],["bulgarian_bw",0],["plank",0,2,30]],
       [["pushup",0],["dip",0],["bench_dip",0],["chin",0],["pull",0],["lunge_bw",0],["stepup_bw",0],["back_ext",0],["leg_raise",0]]],
    w:[[["sq_bw",0],["bulgarian_bw",0],["bridge",0,1],["calf_bw",0],["pushup",0],["pull",0],["plank",0,2,30],["crunch",0]],
       [["lunge_bw",0],["stepup_bw",0],["bridge",0,1],["back_ext",0],["pushup",0],["chin",0],["plank",0,2,30],["leg_raise",0]]],
    x:[[["pushup",0],["dip",0],["pull",0],["chin",0],["sq_bw",0],["bulgarian_bw",0],["bridge",0,1],["plank",0,2,30]],
       [["pushup",0],["dip",0],["chin",0],["pull",0],["lunge_bw",0],["stepup_bw",0],["back_ext",0],["leg_raise",0]]]
  }[sex==="m"||sex==="w"?sex:"x"];
  return {id:"home", name:"Zuhause Ganzkörper", days:[planDay("hoa","Zuhause A",P[0]), planDay("hob","Zuhause B",P[1])]};
}
// Plan-Infos für Coach und Training-Tab: Name, Häufigkeit, Wochenverteilung (Index = Mo..So)
const PLAN_INFO={
  gk:{name:"Ganzkörper A/B", freq:"2–3×/Woche", why:"Jeder Muskel 2–3× pro Woche.", week:["A","","B","","A","",""]},
  tl:{name:"Torso / Limbs", freq:"4×/Woche", why:"Jeder Muskel 2× pro Woche.", week:["Torso","Limbs","","Torso","Limbs","",""]},
  ppl:{name:"Push / Pull / Legs", freq:"5–6×/Woche", why:"Jeder Muskel 2× pro Woche.", week:["Push","Pull","Beine","Push","Pull","Beine",""]},
  home:{name:"Zuhause Ganzkörper", freq:"3×/Woche", why:"Körpergewicht, dazu Klimmzugstange und Stühle.", week:["A","","B","","A","",""]}
};
// Muskelaufbau als EIN kompakter Kasten statt 5 einzelner Tipps (gleiche Infos, eine Zeile pro Punkt)
function muskelTips(a,lvl,g,fatGoal,prot,lifts){
  const pid=muskelPlanId(a,lifts), P=PLAN_INFO[pid], have=(state.routines||[]).some(r=>r.id===pid);
  const gym=gymAns(a), beginner=gym==="Gym, Anfänger"||gym==="Noch gar nicht";
  const ea=(state.coach.answers||{}).gesundheit||{}, vegan=ea.stil==="Vegan";
  const noWhey=vegan||(ea.meiden||[]).includes("Milchprodukte")||(ea.intol||[]).includes("Laktose");
  const cd=coachData();
  // Nicht gleichzeitig „mehr essen“ und „Kalorien senken“ raten (hoher KFA) und kein Plus ab BMI 30
  const bmiM=(+state.profile.weight||70)/Math.pow(state.profile.height/100,2), gT=g==="muscle"&&lvl<3&&(bmiM<30||leanStated())?gainTrend():null;
  const st=strengthTrend(), pw=protWeLow(cd,prot);
  // Kraft steht: der Tipp nennt die Übungen und – wenn die eigenen Zahlen es hergeben – den wahrscheinlichsten Bremser
  const stT=st&&st.flat?`${st.flat.map(x=>exName(x.id)).join(", ")}: seit ${st.flat[0].wk} Wochen kaum Steigerung. `+(cd.sleep&&cd.sleep.v<6.8?`Ein möglicher Grund: Ø ${de(cd.sleep.v,1)} h Schlaf.`:cd.protein&&cd.protein.v<prot*0.8?`Ein möglicher Grund: Ø ${cd.protein.v} g Protein.`:"Eine Woche mit halbem Umfang, dann neu steigern.")
    :st&&st.best?`${exName(st.best.id)}: etwa ${de(st.best.g*100)} % stärker als vor ${st.best.wk} Wochen. Weiter so.`:"";
  const surplus=lvl<=1&&g!=="muscle"&&g!=="lose"&&!fatGoal&&((+state.profile.weight||70)/Math.pow(state.profile.height/100,2)<30||leanStated()), G={grp:"Training"};
  return [
    tip("Training nach Plan",`${P.name}, ${P.freq}`,P.why+(cd.train?` Bei dir zuletzt: ${de(cd.train.v,1)}× pro Woche.`:""),Object.assign({s:P.name,e:"🏋️",once:1},G,have?{act:"tab",v:"sport",label:"Zum Training"}:{act:"coach-plan",v:pid,label:"Plan übernehmen"})),
    tip("Progressive Overload",st&&st.flat?"Kraft steht gerade":"Progressive Overload",stT||(gym==="Zuhause"?"Jede Woche mehr Wiederholungen oder eine schwerere Variante.":beginner?"Erst saubere Technik, dann jede Woche eine Wiederholung mehr.":"Jede Woche +1 Wiederholung oder +2,5 kg."),Object.assign({e:"📈",once:1},stT?{data:1}:{},G)),
    tip("Protein",pw&&!surplus?`Auch am Wochenende ${prot} g Protein`:`${prot} g Protein am Tag`,surplus?(showKcal()?`Dazu ${de(kcalFor("muscle"))} kcal (+${kcalFor("muscle")-targets(true).kcal}): Muskeln statt Fett.`:"Dazu etwas mehr essen: Muskeln statt Fett."):(pw?protWkTxt(cd):cd.protTrain&&cd.protTrain.train<prot*0.85&&cd.protTrain.train<cd.protTrain.rest-8?`An Trainingstagen Ø ${cd.protTrain.train} g, sonst Ø ${cd.protTrain.rest} g. `:cd.protein?`Dein Schnitt: ${cd.protein.v} g an ${cd.protein.n} eingetragenen Tagen. `:"")+((+state.profile.weight||70)>25*Math.pow(state.profile.height/100,2)&&!leanStated()?"1,6–2,2 g pro kg gelten als ideal – bei höherem Gewicht bezogen auf das Normalgewicht.":"1,6–2,2 g pro kg Körpergewicht gelten als ideal.")+` Am einfachsten über ${proteinFoodTxt(dietCtx())}.`,Object.assign({s:`${prot} g Protein`,e:"🍗"},G,surplus?{act:"coach-goal",v:"muscle",label:"Kalorienziel anpassen"}:{})),
    gT?tip("Kalorien fürs Wachstum",gT.t,gT.d,Object.assign({e:"🍽️",data:1},G)):null,
    tip("Kohlenhydrate vorm Training","Schnelle Kohlenhydrate 30–60 Min. vorher",dietCtx().noSugar?"Reiswaffeln oder eine Banane.":vegan?"Reiswaffeln mit Marmelade oder eine Banane.":"Reiswaffeln mit Honig oder eine Banane.",Object.assign({e:"🍌"},G)),
    tip("Kreatin","3–5 g Kreatin täglich","Kreatin erhöht die körperliche Leistung bei Schnellkrafttraining im Rahmen kurzzeitiger intensiver Betätigung."+(cd.protein&&cd.protein.v>=prot*0.9?"":" Fehlt Protein im Essen, hilft "+(noWhey?"pflanzliches Proteinpulver.":"Whey.")),Object.assign({e:"💊",sup:"crea"},G,{act:"coach-sups",v:"",label:"Zum Stack"}))
  ].filter(Boolean)
   // Protein-Ziel im Schnitt schon erreicht (steht unter „✓ Läuft schon“) und kein Loch an Trainingstagen: keinen Protein-Tipp mehr
   .filter(x=>!(x.k==="Protein"&&!surplus&&!pw&&cd.protein&&cd.protein.v>=prot*0.9&&!(cd.protTrain&&cd.protTrain.train<prot*0.85&&cd.protTrain.train<cd.protTrain.rest-8)));
}
function aussehenAdvice(a){
  const ziel=a.ziel||[], lvl=kfaLevel(a), g=state.profile.goal, t=targets(), p=state.profile, cd=coachData();
  const bmiNow=(+p.weight||70)/Math.pow(p.height/100,2), under=bmiNow<18.5;   // Untergewicht: nie zum Defizit raten
  const lifts=["Krafttraining","Beides"].includes(p.trainType);
  const fatGoal=ziel.includes("Weniger Bauchfett")||ziel.includes("Gesicht definierter");
  const hm2=Math.pow(p.height/100,2), prot=t.protein;
  let cal=null;
  // KFA nur geschätzt (Formel steigt mit dem Alter): erst ab BMI 25 (ab 65 Jahren 27) zum Defizit raten
  const calOk=kfaStated()!==null||bmiNow>=((+p.age||0)>=65?27:25);
  if(!under&&calOk&&(lvl>=3||(lvl===2&&fatGoal&&g!=="muscle")))
    cal = g==="lose" ? loseCalTip(cd,t)
      : kcalFor("lose")>=t.kcal-50 ? null : tip("Leichtes Defizit",showKcal()?`Kalorien auf ${de(kcalFor("lose"))} senken`:"Etwas weniger essen","Bauch und Gesicht werden erst schlanker, wenn der Körperfettanteil sinkt.",{act:"coach-goal",v:"lose",label:"Kalorienziel senken",once:1});
  // Hoher BMI zählt nicht als „zu viel Fett“, wenn der KFA selbst als niedrig angegeben ist (muskulös)
  const lean = g==="lose"&&(under||(lvl===0&&(bmiNow<30||kfaStated()!==null))) ? tip("Muskeln aufbauen","Nicht weiter abnehmen",under?`Dein BMI liegt im Untergewicht (${de(bmiNow,1)}). Besprich dein Ziel bitte mit Ärzt:in.`:"Du bist schon schlank. Mehr Muskeln geben dir jetzt mehr Form.",{act:"coach-goal",v:"muscle",label:"Auf Muskelaufbau stellen",once:1}) : null;
  const sit = (a.sitzen||knownSitzen())==="Über 8" ? tip("Stündlich aufstehen","Jede Stunde 2 Min aufstehen","Das entlastet den Rücken und regt den Kreislauf an.") : null;
  const G={
    // Schon schlank: keine Abnehm-Tipps neben „Nicht weiter abnehmen“
    "Weniger Bauchfett":lean?[]:[cal, cd.steps&&cd.steps.v>=Math.max(8000,p.stepGoal||8000)*0.97?null:tip(`${de(Math.max(8000,p.stepGoal||8000))} Schritte`,`${de(Math.max(8000,p.stepGoal||8000))}+ Schritte am Tag`,(cd.steps?`Dein Schnitt: ${de(cd.steps.v)} Schritte an ${cd.steps.n} Tagen. `:"")+"Verbraucht Energie, ohne viel Hunger zu machen."),
      tip(null,"Bauchübungen allein reichen nicht","Fett lässt sich nicht gezielt an einer Stelle abbauen.")],
    "Gesicht definierter":[lvl>=2?cal:null, tip("Mewing","Mewing: Zunge an den Gaumen, Lippen zu","Achte auf Nasenatmung und eine aufrechte Kopfhaltung. Dass sich die Kieferform dadurch ändert, ist nicht belegt.")],
    "Bessere Haltung":[tip("Rudern & Face Pulls","Mehr ziehen als drücken","Rudern und Face Pulls ziehen die Schultern nach hinten.",{once:1}),
      tip("Brust dehnen","Täglich 30 Sek. Brust dehnen (Türrahmen)","Eine verkürzte Brustmuskulatur zieht die Schultern nach vorn."), sit],
    "Frischer wirken":[(cd.sleep&&cd.sleep.v>=7&&cd.sleep.short<=2)?null:tip("7–9 h Schlaf","7–9 Stunden schlafen",(cd.sleep?`Dein Schnitt: ${de(cd.sleep.v,1)} h. `:"")+"Zu wenig Schlaf sieht man schnell im Gesicht.",cd.sleep?{data:1}:{}),
      tip("LSF 50","Jeden Morgen LSF 50","Schützt vor Pigmentflecken und vorzeitiger Hautalterung.")]
  };
  const groups=[lean?[lean]:[]].concat(ziel.map(z=>(G[z]||[]).filter(Boolean)));
  if(a.bloat==="Oft"||a.bloat==="Manchmal"){
    // Feste Sätze (gut übersetzbar): weniger Salz / Alkohol, früher essen
    const ab=["Salziges / Fast Food","Alkohol","Spät gegessen"].filter(x=>(a.abend||[]).includes(x));
    const less=ab.filter(x=>x!=="Spät gegessen").map(x=>x==="Alkohol"?"Alkohol":"Salz"), early=ab.includes("Spät gegessen");
    const abT=less.length?`Abends weniger ${less.join(" und ")}${early?(less.length>1?", früher essen":" und früher essen"):""}`:"Abends früher essen";
    groups.push([tip("Gua Sha","Morgens 2 Min Gua Sha, nach außen","Kann morgendliche Schwellungen kurz verringern. Der Effekt hält nur einige Stunden, ein dauerhafter Effekt ist nicht belegt."),
      ab.length?tip(null,abT,"Das kann über Nacht Wasser im Gesicht einlagern."):tip(null,"Kopf beim Schlafen leicht hoch","Morgens sammelt sich weniger Wasser im Gesicht.")]);
  }
  groups.push([sit]);
  if(!ziel.length) groups.unshift([cal]);
  const mus=ziel.includes("Mehr Muskeln")?muskelTips(a,lvl,g,fatGoal,prot,lifts):[];
  let items=pickTips(groups,mus.length?3:4);   // mit Muskel-Tipps weniger andere
  if(!items.length&&!mus.length) items=[tip("Training nach Plan","Training nach Plan halten","Regelmäßigkeit bringt mehr als jedes Extra.",{once:1})];
  // Routine-Zeile: abwechselnd ein täglicher Punkt aus Muskel- und aus den anderen Zielen (Bauchfett, Haltung …),
  // damit nicht nur Muskel-Punkte drinstehen; einmalige Tipps (once) gehören nicht in die tägliche Routine
  const rMus=dailyTips(mus), rOth=dailyTips(items), rItems=mus.length?[{k:"Training nach Plan"}]:[];
  for(let i=0;i<Math.max(rMus.length,rOth.length);i++){ if(rMus[i]) rItems.push(rMus[i]); if(rOth[i]) rItems.push(rOth[i]); }
  if(mus.length){ items.forEach(i=>i.grp=i.grp||"Look & Körper"); items=mus.concat(items); }
  const kfaTxt=a.kfa==="Weiß nicht"?`KFA ca. ${kfaGuess()} % (geschätzt)`:`KFA ${a.kfa||"–"}`;
  return {lead:`${kfaTxt} · ${ziel.length?ziel.join(", "):"kein Fokus"}`,
    routine:sumRoutine("Aussehen",rItems.length?rItems:items,"","Training nach Plan"), items};
}

// ---------- Gesundheit ----------
function gesundheitAdvice(a){
  const glasses=state.profile.waterTarget||8, intol=(a.intol||[]).filter(x=>x!=="Nein, alles okay"), g=[];
  let note="";
  if(a.stil==="Vegan") g.push([tip("B12","Vitamin B12 täglich","Steckt fast nur in tierischen Lebensmitteln. Trägt zu normaler Blutbildung und einem normalen Nervensystem bei.",{product:"b12",sup:"b12"}),
    tip("Jodsalz","Mit Jodsalz kochen","Bei veganer Ernährung fehlt oft Jod.")]);
  const dc=dietCtx();
  if(a.energie==="Ständig müde") g.push([tip(null,"Blutwerte ärztlich prüfen lassen","Z. B. Ferritin, B12, Vitamin D und Schilddrüse – häufige Ursachen für dauerhafte Müdigkeit.",{must:1}),
    dc.veg?tip("Eisen",dc.noGluten?"Linsen, Quinoa, Kürbiskerne mit Paprika oder Zitrone":"Linsen, Hafer, Kürbiskerne mit Paprika oder Zitrone","Eisen aus Pflanzen wird schlechter aufgenommen. Vitamin C in derselben Mahlzeit hilft.",{e:"🫘"})
      :tip("Eisen & B12",dc.noRed?(dc.noFish?"Geflügel und Hülsenfrüchte mit Vitamin C":"Fisch, Geflügel und Hülsenfrüchte mit Vitamin C"):"Rotes Fleisch 1–2× pro Woche, Leber gelegentlich",dc.noRed?dc.noFish?"Liefern Eisen. Vitamin C aus Paprika oder Zitrone hilft bei der Aufnahme.":"Liefern Eisen, Fisch dazu B12. Vitamin C aus Paprika oder Zitrone hilft bei der Aufnahme.":"Eisen aus Fleisch nimmt der Körper deutlich besser auf als aus Pflanzen. Leber ist sehr reich an Vitamin A, darum nur gelegentlich.",{e:"🥩"}),
    tip("Tageslicht am Morgen","Morgens 10 Min raus","Tageslicht macht wach.")]);
  if(a.energie==="Tief nach dem Essen") g.push([tip("Erst Gemüse & Protein","Erst Gemüse & Protein, dann Beilage","Der Blutzucker steigt langsamer, das Tief danach ist kleiner."),
    tip("10 Min gehen","10 Min gehen nach dem Essen","Bewegung senkt den Blutzucker nach dem Essen.")]);
  if(a.bauch==="Oft"||a.bauch==="Manchmal"){
    // Hartkäse nur, wenn Milchprodukte überhaupt infrage kommen (nicht vegan, nicht „Milchprodukte meiden“)
    g.push([intol.includes("Laktose")&&a.stil!=="Vegan"&&!(a.meiden||[]).includes("Milchprodukte")?tip("Laktosefrei","Laktosefrei essen, Hartkäse geht","Hartkäse hat kaum Laktose."):tip("Langsam essen","Langsam essen, gut kauen","So schluckst du weniger Luft."),
      tip(null,"Testweise ohne Kohlensäure, Kaugummi, Süßstoff","Das sind häufige Auslöser für Blähungen.")]);
    if(a.bauch==="Oft") note="Mit Schmerzen, Gewichtsverlust oder Blut im Stuhl: Arzt.";
  }
  // Tagebuch schlägt Fragebogen: Gemüse an ≥ 70 % der Tage → kein Tipp; zu selten → mit eigener Zahl
  const dt=coachData().diet, vegLow=dt?dt.veg<dt.n*0.7:(a.gemuese==="Selten"||a.gemuese==="1× am Tag");
  if(vegLow) g.push([tip("Gemüse 2× am Tag","Mittags und abends eine Handvoll Gemüse",(dt?`Gemüse an ${dt.veg} von ${dt.n} eingetragenen Tagen. `:"")+"Liefert Ballaststoffe und Vitamine und macht satt.",dt?{data:1}:{})]);
  // Eingetragenes Wasser (mind. 5 Tage) geht vor der Angabe aus dem Fragebogen
  const cd=coachData(), lowW=cd.water?cd.water.v<glasses*0.75:a.wasser==="Unter 1 Liter";
  if(lowW) g.push([tip("Wasser zu jeder Mahlzeit","Ein Glas Wasser zu jeder Mahlzeit",(cd.water?`Dein Schnitt: ${de(cd.water.v,1)} von ${glasses} Gläsern. `:"")+"Schon leichter Flüssigkeitsmangel kann müde machen.",cd.water?{data:1}:{})]);
  const tp=targets().protein;
  const pt=cd.protTrain, ptLow=pt&&pt.train<tp*0.85&&pt.train<pt.rest-8;
  const pwLow=protWeLow(cd,tp);
  if(pwLow||cd.protein&&(cd.protein.v<tp*0.8||ptLow))
    g.push([tip("Protein",pwLow?`Auch am Wochenende ${tp} g Protein`:`${tp} g Protein am Tag`,(pwLow?protWkTxt(cd):ptLow?`An Trainingstagen Ø ${pt.train} g, sonst Ø ${pt.rest} g. `:`Dein Schnitt: ${cd.protein.v} g an ${cd.protein.n} eingetragenen Tagen. `)+((+state.profile.age||0)>=50?"Ab 50 braucht der Körper mehr Protein pro Mahlzeit, ideal 25–30 g. ":"")+`Am einfachsten über ${proteinFoodTxt(dc)}.`,{e:"🍗",data:1})]);
  // Ungewollte Abnahme bei normalem oder niedrigem Gewicht (Ziel ist nicht Abnehmen): ansprechen statt übergehen
  { let an=null; try{ an=adaptAnalyze(); }catch(e){} const w=+lastWeight()||70, bm=w/Math.pow(state.profile.height/100,2);
    if(an&&an.ok&&!["lose","muscle"].includes(state.profile.goal)&&bm<25&&an.kgWeek<=-w*0.004) g.push([tip("Genug essen",`Auf ${de(targets().kcal)} kcal kommen`,`Zuletzt ${kgS(an.kgWeek,1)} kg pro Woche, obwohl Abnehmen nicht dein Ziel ist. Hält das an, lass es ärztlich abklären.`,{e:"⚖️",data:1,must:1})]); }
  // Wasser an Trainingstagen
  const wt=cd.waterTrain; if(wt&&wt.train<=wt.rest-2) g.push([tip("Wasser beim Training",`An Trainingstagen Ø ${de(wt.train,1)} Gläser`,`An Ruhetagen ${de(wt.rest,1)}. Eine 0,5-l-Flasche zum Training mitnehmen.`,{e:"💧",data:1})]);
  // Alkohol und Süßes aus dem Tagebuch
  const dg=cd.diet;
  if(dg&&dg.alc>=Math.max(3,dg.n*0.25)) g.push([tip("Alkohol seltener",`Alkohol an ${dg.alc} von ${dg.n} Tagen`,`Ø ${de(dg.alcKc)} kcal pro Abend. `+(linkTxt("alc")||"Alkohol stört den Tiefschlaf."),{e:"🍺",data:1})]);
  if(dg&&dg.sweet>=dg.n*0.5) g.push([tip("Süßes ersetzen",`Süßes an ${dg.sweet} von ${dg.n} Tagen${dg.sweetLate>=dg.sweet*0.6?", meist abends":""}`,dc.noMilk||dc.vegan?(dc.noNuts?"Statt Schokolade: Beeren oder Datteln.":"Statt Schokolade: Beeren mit Nüssen oder Datteln."):"Statt Schokolade: Beeren mit Skyr.",{e:"🍫",data:1})]);
  // Bei Blähungen kein Sprudel empfehlen (dort steht „testweise ohne Kohlensäure“)
  const bloat=a.bauch==="Oft"||a.bauch==="Manchmal";
  const colaT=dt&&dt.softSu>=6?`Das entspricht etwa ${Math.round(dt.softSu/3)} Stück Würfelzucker.`:"0,5 l Cola enthalten rund 53 g Zucker.";
  const softT=dt?`Softdrinks an ${dt.soft} von ${dt.n} eingetragenen Tagen, Ø ${dt.softSu} g Zucker. `:"";
  if(dt?dt.soft>=Math.max(2,dt.n*0.3):a.trink==="Täglich") g.push([bloat?tip("Wasser statt Softdrink","Softdrink gegen stilles Wasser tauschen",softT+colaT,dt?{data:1}:{}):tip("Sprudel statt Softdrink","Softdrink gegen Sprudel tauschen",softT+colaT,dt?{data:1}:{})]);
  if(a.alk==="Mehrmals pro Woche"&&!(dg&&(dg.alc>=Math.max(3,dg.n*0.25)||!dg.alc))) g.push([tip("Mo–Do alkoholfrei","Montag bis Donnerstag alkoholfrei","Gut für Schlaf, Leber und Regeneration.")]);
  if(intol.includes("Gluten")) g.push([tip(null,"Vor glutenfrei: Zöliakie-Test","Ohne Gluten ist der Test sonst nicht aussagekräftig.",{must:1})]);
  if(a.stil==="Vegetarisch"){
    const noMilk=intol.includes("Laktose")||(a.meiden||[]).includes("Milchprodukte");
    // Bei „Ständig müde“ steht der Eisen-Tipp schon oben
    g.push([a.energie==="Ständig müde"?null:tip("Eisen + Vitamin C",intol.includes("Gluten")||dietCtx().noGluten?"Linsen & Quinoa mit Paprika/Zitrone":"Linsen & Hafer mit Paprika/Zitrone","Vitamin C verbessert die Aufnahme von Eisen."),
      tip("B12 im Blick",noMilk?(dietCtx().noEgg?"Vitamin B12 ergänzen":"Täglich Eier"):dietCtx().noEgg?"Täglich Milch oder Käse":"Täglich Milch, Ei oder Käse","Sonst B12 als Supplement ergänzen.",{sup:"b12"})]);
  }
  const d=dietCtx();
  // Fisch selten: Omega-3 (nicht bei vegetarisch, das deckt omegaTip mit Pflanzen/Algen ab)
  if(d.fishRare) g.push([omegaTip(d,"EPA und DHA tragen zu einer normalen Herzfunktion bei (ab 250 mg täglich).")]);
  if(d.primal||(a.meiden||[]).includes("Fertigprodukte")) g.push([
    (()=>{ const c=coachData(); return pwLow||c.protein&&c.protein.v>=targets().protein*0.9; })()?null:tip("Protein zuerst","Jede Mahlzeit um "+proteinFoodTxt(d)+" bauen","Eiweiß sättigt am stärksten. So bleibt weniger Hunger auf Snacks.",{e:"🍳"}),
    tip("Echte Lebensmittel","Einkaufen: wenige Zutaten, kaum Verpackung",upfTxt(),{e:"🥩"})]);
  if(d.primal&&!d.veg&&!d.noMilk&&!d.noEgg) g.push([tip("Echte Fette","Butter, Olivenöl, Eier statt Light-Produkte","Natürliche Fette machen satt und liefern fettlösliche Vitamine (A, D, E, K).",{e:"🧈"})]);
  let items=pickTips(g,4);
  if(!items.length) items=[tip("Echte Lebensmittel","Weiter so: "+(d.veg?"Gemüse, Hülsenfrüchte, Obst":d.noFish||d.noEgg?"Fleisch, Obst, Gemüse":"Fleisch, Fisch, Eier, Obst, Gemüse"),"Naturbelassene Lebensmittel sind die beste Grundlage.",{e:"🥗"})];
  return {lead:`${a.stil||"–"} · Energie: ${a.energie||"–"}`, routine:sumRoutine("Gesundheit",items,"",`${glasses} Gläser Wasser`), items, note};
}
// ---------- Von innen: Ernährung passend zum Thema ----------
// Naturbelassene Lebensmittel zuerst (Fleisch, Fisch, Eier, Obst, Gemüse), immer passend zu Ernährungsform,
// Unverträglichkeiten und dem, was jemand meiden will. Nur belegte Aussagen, vorsichtig formuliert.
function dietCtx(){
  const e=(state.coach.answers||{}).gesundheit||{}, m=e.meiden||[], i=e.intol||[];
  const vegan=e.stil==="Vegan", veg=vegan||e.stil==="Vegetarisch";
  return { vegan, veg, primal:["Primal","Whole Foods"].includes(e.stil), noRed:veg||m.includes("Rotes Fleisch"), noPork:m.includes("Schweinefleisch"),
    noMilk:vegan||m.includes("Milchprodukte")||i.includes("Laktose"), noNuts:i.includes("Nüsse"), noEgg:vegan||i.includes("Ei"), noFish:veg||i.includes("Fisch"), noSugar:m.includes("Zucker"),
    fishRare:(()=>{ const x=(coachData()||{}).diet; return x&&x.fishWk!=null?x.fishWk<2:state.profile.fish!=="oft"; })(), noProc:m.includes("Fertigprodukte"), noSoy:m.includes("Soja"), noGluten:i.includes("Gluten")||m.includes("Gluten") };
}
// Liste aus [Text, Bedingung] → "A, B und C" (nur erlaubte, höchstens n)
function foodList(pairs,n){ let l=pairs.filter(([,ok])=>ok!==false).map(([t])=>t).slice(0,n||3);
  // Andere Sprachen: Wörter einzeln übersetzen (klein, wie im Satz), damit der Satz-Rahmen „… {*} …“ greift
  const loc=typeof LANG!=="undefined"&&LANG!=="de"; if(loc) l=l.map(t=>tr(t).toLowerCase());
  const und=loc?tr("und"):"und"; return l.length>1?l.slice(0,-1).join(", ")+" "+und+" "+l[l.length-1]:l[0]||""; }
function omegaTip(d,why){
  if(d.noFish) return tip("Omega-3",d.noEgg?(d.noNuts?"Algenöl oder täglich Leinöl":"Algenöl oder täglich Leinöl & Walnüsse"):(d.noNuts?"Leinöl und Omega-3-Eier":"Leinöl, Walnüsse, Omega-3-Eier"),`${why} Pflanzen liefern nur die Vorstufe, Algenöl enthält EPA und DHA direkt.`,{e:"🐟",sup:"o3"});
  return tip("Fetter Fisch","2× pro Woche fetter Fisch","Lachs, Makrele, Hering oder Sardinen. "+why,{e:"🐟"});
}
function proteinFoodTxt(d){
  return foodList([["Eier",!d.noEgg],["Rindfleisch",!d.noRed],["Fisch",!d.noFish],["Hähnchen",!d.veg],["Skyr oder Quark",!d.noMilk],["Linsen",d.veg],["Tofu",d.vegan&&!d.noSoy],["Bohnen",d.vegan]],3);
}
function foodTips(id,a){
  const d=dietCtx(), out=[];
  if(id==="haut"){
    const st=hautList(a);
    // Eigene Auffälligkeit aus der Hautanalyse (falls vorhanden): als Test vorschlagen, nicht als Ursache behaupten
    let own=null; try{ own=(skinInsights()||[]).filter(x=>x.diff<0)[0]||null; }catch(e){}
    if(own){
      const W={sugar:["Weniger Zucker","2 Wochen weniger Zucker testen","Tagen mit viel Zucker"],fast:["Ohne Fast Food","2 Wochen ohne Fast Food testen","Tagen mit Fast Food"],
        dairy:["Weniger Milchprodukte","2 Wochen weniger Milchprodukte testen","Tagen mit Milchprodukten"],sleep:["Mehr Schlaf","2 Wochen mindestens 7 h schlafen","Nächten mit wenig Schlaf"],
        water:["Mehr Wasser","2 Wochen das Wasserziel einhalten","Tagen mit wenig Wasser"],"sugar+sleep":["Weniger Zucker, mehr Schlaf","2 Wochen weniger Zucker und mindestens 7 h Schlaf","Tagen mit viel Zucker und wenig Schlaf"],
        "fast+sleep":["Ohne Fast Food, mehr Schlaf","2 Wochen ohne Fast Food und mindestens 7 h Schlaf","Tagen mit Fast Food und wenig Schlaf"]}[own.f.id];
      if(W) out.push(tip(W[0],W[1],`In deinen Einträgen war dein Hautbild nach ${W[2]} um ${de(Math.abs(skinDiff(own)),1)} Punkte niedriger. Ob es daran liegt, zeigt der Test.`,{e:own.f.emo.slice(0,2),data:1}));
    }
    // Unreinheiten + täglich Milchprodukte laut Tagebuch: als zweiten Test nennen (Studienlage: v. a. Trinkmilch)
    const dD0=coachData().diet;
    if(st.includes("Unreinheiten")&&own&&own.f.id!=="dairy"&&dD0&&dD0.dairy>=dD0.n*0.7&&!d.noMilk)
      out.push(tip("Milch testen",`Danach 2 Wochen weniger Milch`,`Milchprodukte an ${dD0.dairy} von ${dD0.n} eingetragenen Tagen. Am ehesten hängt Trinkmilch mit Unreinheiten zusammen, Joghurt und Käse weniger.`,{e:"🥛",data:1}));
    if(st.includes("Unreinheiten")&&a.art!=="Tiefe, schmerzhafte Knoten"&&!(own&&/sugar|dairy/.test(own.f.id))){
      // Nur testen, was man nicht schon meidet
      const dD=coachData().diet, noDairyLog=dD&&dD.dairy===0;   // laut Tagebuch keine Milchprodukte → nicht „weniger Milch“ raten
      const L=[d.noSugar?null:"Zucker", d.noMilk||noDairyLog?null:"Milch"].filter(Boolean);
      const dTxt=dD&&dD.dairy>=dD.n*0.7&&L.includes("Milch")?`Milchprodukte an ${dD.dairy} von ${dD.n} eingetragenen Tagen. `:"";
      if(L.length) out.push(tip("4-Wochen-Test","4 Wochen wenig "+L.join(" und "),dTxt+`Bei manchen Menschen hängen Unreinheiten mit ${[d.noSugar?null:"stark zuckerhaltigem Essen", d.noMilk?null:"Milch"].filter(Boolean).join(" und ")} zusammen. Der Test zeigt, ob das bei dir so ist.`,{e:L[0]==="Milch"?"🥛":"🍬"}));
    }
    if(st.includes("Unreinheiten")||st.includes("Glänzt / große Poren"))
      out.push(tip("Zink aus dem Essen","Zinkreich essen: "+foodList([["Rindfleisch",!d.noRed],["Austern",!d.noFish],["Eier",!d.noEgg],["Kürbiskerne",true],["Linsen",d.veg]],3),"Zink trägt zur Erhaltung normaler Haut bei.",{e:d.noRed?"🫘":"🥩"}));
    if(st.some(x=>["Trockenheit","Wirkt stumpf","Rötung"].includes(x)))
      out.push(omegaTip(d,d.veg?"Omega-3 gehört zu den lebensnotwendigen Fetten.":"Fetter Fisch liefert Omega-3 (EPA und DHA)."));
    if(st.some(x=>["Erste Fältchen","Pigmentflecken","Wirkt stumpf"].includes(x)))
      out.push(tip("Vitamin C & Protein","Beeren, Paprika, Kiwi + Protein zu jeder Mahlzeit","Für die Bildung von Kollagen braucht der Körper Vitamin C und Eiweiß.",{e:"🫐"}));
    if(!out.length){ // mit eigenen Zahlen, wenn das Tagebuch etwas Klares zeigt
      const dS=coachData().diet, parts=[];
      if(dS&&dS.sweet>=dS.n*0.5&&!d.noSugar) parts.push(`Süßes an ${dS.sweet} von ${dS.n} Tagen`);
      if(dS&&dS.veg<dS.n*0.5) parts.push(`Gemüse an ${dS.veg} von ${dS.n} Tagen`);
      out.push(tip("Echte Lebensmittel",d.noSugar?"Viel Obst, Gemüse und Protein":"Wenig Zucker, viel Obst, Gemüse und Protein",(parts.length?parts.join(", ")+". ":"")+"Die Haut erneuert sich ständig und braucht dafür Eiweiß, Vitamine und Mineralstoffe.",parts.length?{e:"🥗",data:1}:{e:"🥗"})); };
  }
  if(id==="haare"){
    // Protein: mit eigenen Zahlen; ist es schon erreicht, steht es unter „✓ Läuft schon“ statt als Tipp
    const cdH=coachData(), tpH=targets().protein, pH=cdH.protein;
    if(!(pH&&pH.v>=tpH*0.9)) out.push(tip("Protein",proteinFoodTxt(d)+" täglich",(pH?`Dein Schnitt: ${pH.v} g, Ziel ${tpH} g. `:"")+"Haare bestehen fast nur aus Keratin, einem Eiweiß.",pH?{e:"🥚",data:1}:{e:"🥚"}));
    // Eisen nur bei gleichmäßig dünner werdendem Haar (dort kann Eisenmangel mitspielen) – nicht bei Spliss oder Geheimratsecken
    if(a.stoert==="Fallen viel aus"&&a.ausfall==="Überall dünner")
      out.push(d.noRed&&d.veg?tip("Eisen","Linsen & Kürbiskerne mit Paprika oder Zitrone","Eisen trägt zu einem normalen Sauerstofftransport bei. Vitamin C erhöht die Eisenaufnahme. Bei starkem Haarausfall Ferritin ärztlich prüfen lassen.",{e:"🫘"})
        :tip("Eisen",d.noRed?(d.noEgg||d.noFish?"Linsen & Kürbiskerne mit Paprika oder Zitrone":"Eier, Fisch, Linsen mit Vitamin C"):"1–2× pro Woche rotes Fleisch",d.noRed?"Eisen trägt zu einem normalen Sauerstofftransport bei. Bei starkem Haarausfall Ferritin ärztlich prüfen lassen.":"Eisen aus Fleisch nimmt der Körper deutlich besser auf als aus Pflanzen. Bei starkem Haarausfall Ferritin ärztlich prüfen lassen.",{e:"🥩"}));
  }
  if(id==="schlaf"){
    if(a.ein!=="Geht schnell"||a.morgen==="Gerädert")
      out.push(tip("Komplett dunkel","Schlafzimmer komplett dunkel","Schon wenig Licht in der Nacht bremst die Bildung des Schlafhormons Melatonin. Verdunkeln oder Schlafmaske.",{e:"🌑"}));
    const dl=(coachData().diet)||null;
    const sa=(state.coach.answers||{}).schlaf||{}, sleepProb=(sa.ein&&sa.ein!=="Geht schnell")||sa.morgen==="Gerädert";
    if(dl?dl.late>=dl.n*0.6:sleepProb) out.push(tip("Spät nicht schwer essen","Letzte große Mahlzeit 2–3 h vorm Bett",(dl?`An ${dl.late} von ${dl.n} Tagen kam mindestens die Hälfte der Kalorien aus Abendessen und Snacks. `:"")+"Ein voller Magen und Sodbrennen stören den Schlaf.",{e:"🍽️"}));
    if(a.morgen==="Gerädert"&&a.ein!=="Dauert")
      out.push(tip("Morgenlicht",avoidsCaffeine()?"Morgens 10 Min Tageslicht":"Morgens 10 Min Tageslicht, dann Kaffee","Licht am Morgen stellt die innere Uhr ein. Abends wirst du dann früher müde.",{e:"☀️"}));
  }
  if(id==="aussehen"){
    const z=a.ziel||[];
    // Schon schlank (niedrigster KFA) oder Untergewicht: keine Abnehm-Tipps (passt sonst nicht zu „Nicht weiter abnehmen“)
    const p=state.profile, slim=(+p.weight||70)/Math.pow(p.height/100,2)<18.5||kfaLevel(a)===0;
    if(!slim&&(z.includes("Weniger Bauchfett")||z.includes("Gesicht definierter"))){
      const pOk=(()=>{ const c=coachData(); return c.protein&&c.protein.v>=targets().protein*0.9; })();
      if(!z.includes("Mehr Muskeln")&&!pOk) out.push(tip("Protein zuerst","Zu jeder Mahlzeit: "+proteinFoodTxt(d),"Eiweiß sättigt gut und trägt zur Erhaltung von Muskelmasse bei.",{e:"🍳"}));
      const dsA=((coachData().diet)||{}).ds;
      if(!(dsA>=75)) out.push(tip("Echtes Essen",d.noProc?"Selbst kochen, aus wenigen Zutaten":"Hochverarbeitetes durch echte Lebensmittel ersetzen",upfTxt(),{e:"🥩"}));
    }
    const cdA=coachData(), dA=cdA.diet;
    if(z.includes("Frischer wirken")&&!(dA&&dA.soft===0&&dA.sweet<dA.n*0.3)&&!(cdA.water&&cdA.water.v>=(state.profile.waterTarget||8)&&!dA)) out.push(dA&&dA.soft===0?tip("Obst statt Süßes","Obst statt Süßes",`Süßes an ${dA.sweet} von ${dA.n} eingetragenen Tagen. Viel Zucker kann Unreinheiten fördern.`,{data:1}):tip("Wasser & Obst","Wasser statt Softdrinks, Obst statt Süßes","Viel Zucker kann Unreinheiten fördern, zu wenig Trinken kann müde machen.",{e:"💧"}));
  }
  return out.slice(0,2);
}
function coachAdvice(id){
  const a = (state.coach.answers||{})[id]||{};
  const res=({haut:hautAdvice, haare:haareAdvice, schlaf:schlafAdvice, aussehen:aussehenAdvice, gesundheit:gesundheitAdvice}[id]||(()=>({lead:"",routine:null,items:[]})))(a);
  // Ernährungstipps als eigene Gruppe unten (zählen nicht zur Routine-Zeile, die bleibt kurz)
  if(id!=="gesundheit"&&res.items&&res.items.length){
    const have=new Set(res.items.map(i=>i.k||i.title));
    const f=foodTips(id,a).filter(t=>!have.has(t.k)&&!(t.k==="Eiweiß für die Haare"&&have.has("Protein"))&&!(t.k==="Morgenlicht"&&res.items.some(i=>/Morgenlicht|Tageslicht/.test((i.k||"")+i.title))));
    if(f.length){ if(res.items.some(i=>i.grp)) res.items.forEach(i=>i.grp=i.grp||"Look & Körper"); else res.items.forEach(i=>i.grp={haut:"Pflege",haare:"Pflege",schlaf:"Abläufe",aussehen:"Look & Körper"}[id]||"Tipps");
      res.items=res.items.concat(f.map(t=>Object.assign(t,{grp:{schlaf:"Umgebung & Essen",aussehen:"Ernährung"}[id]||"Von innen",once:1}))); }
  }
  return res;
}
function routineOn(id, s){
  const d = s? (state.days[s]||{}) : day();
  if(id===SUPS_R) return !!(state.stack.length && state.stack.every(x=>(d.taken||{})[x]));
  return !!(d.routine && d.routine[id]);
}
function topicMark(id){ return {haut:"💧", haare:"✂️", schlaf:"🌙", aussehen:"🪞", gesundheit:"💚", sups:"💊"}[id] || "•"; }
// Tagesbezogene Hinweise aus Ernährung, Training, Schlaf und Wasser
function coachToday(){
  const t=targets(), tot=totals(), d=day(), hints=[], isToday=state.date===todayIso();
  const wo=state.workouts.filter(w=>w.date===state.date);
  const ea=state.coach.answers.gesundheit||{}, veg=ea.stil==="Vegan"||ea.stil==="Vegetarisch";
  const food=cap(proteinFoods());
  const gap=Math.round(t.protein-tot.protein);
  // Kurz: Titel = was los ist, d = was tun (ein paar Worte), bar = Fortschritt 0–1 (optional)
  const pBar=Math.min(1,tot.protein/t.protein);
  // Abnehmziel erreicht: zuerst feiern und auf ein neues Ziel hinweisen (die App rechnet ab jetzt mit Halten)
  { const p=state.profile; if(isToday&&p.goal==="lose"&&+p.target>0&&(+p.weight||0)<=+p.target) hints.push({e:"🎉",t:"Zielgewicht erreicht",d:"Jetzt halten oder neues Ziel setzen",go:"profil"}); }
  if(!d.meals.length) hints.push({e:"🍽️",t:"Erste Mahlzeit eintragen",d:"Dann passen die Tipps zu deinem Tag",go:"heute"});
  else if(wo.length&&gap>15) hints.push({e:"💪",t:`Noch ${gap} g Protein`,d:food,bar:pBar,go:"heute",rz:isToday&&"prot"});
  else{ // Erwarteter Anteil bis jetzt (morgens nicht schon „zu wenig“ melden)
    const h=isToday?new Date().getHours():24, exp=h<11?0.25:h<15?0.5:h<19?0.75:1;
    if(tot.protein<t.protein*exp*0.6) hints.push({e:"🥚",t:`Protein ${Math.round(tot.protein)} / ${t.protein} g`,d:food,bar:pBar,go:"heute",rz:isToday&&"prot"}); }
  let train=null;
  if(!wo.length){
    const last=[...state.workouts].filter(w=>w.date<=state.date).sort((a,b)=>a.date<b.date?1:-1)[0];
    const gapD=last?Math.round((parseIso(state.date)-parseIso(last.date))/864e5):null;
    // Abstand passend zur eigenen Trainingshäufigkeit (2× pro Woche → erst nach 4–5 Tagen erinnern)
    const fq={"1–2× pro Woche":2,"3–4× pro Woche":3.5,"5× oder öfter":5}[state.profile.trainFreq]||0;
    if(!fq&&!last) hints.push({e:"🚶",t:"20 Min spazieren",d:"Bewegung zählt auch ohne Training",go:"heute"});
    else if(gapD==null||gapD>=(fq?Math.ceil(7/fq)+1:3)) train={e:"🏋️",t:last?`${gapD} Tage kein Training`:"Erstes Training starten",d:"Eine kurze Einheit reicht",go:"sport"};
    if(train&&!(gapD>7)){ hints.push(train); train=null; }   // nach über einer Woche Pause nicht jeden Tag derselbe Tipp ganz oben: andere zuerst
  }
  if(d.sleep!=null&&d.sleep<6.5) hints.push({e:"🌙",t:`Nur ${de(d.sleep,1)} h Schlaf`,d:"Heute früher Licht aus",go:"heute"});
  else if(d.sleep==null&&isToday) hints.push({e:"🌙",t:"Schlaf eintragen",d:"Wie lange hast du geschlafen?",go:"heute"});
  if(isToday&&new Date().getHours()>=14&&d.water<state.profile.waterTarget/2) hints.push({e:"💧",t:`Erst ${d.water} von ${state.profile.waterTarget} Gläsern`,d:"Jetzt ein Glas trinken",bar:d.water/state.profile.waterTarget,go:"heute"});
  if(train) hints.push(train);
  // Lückenhaftes Tagebuch: freundlich und als letzter Hinweis (nicht als „Tipp für heute“ ganz oben)
  try{ const cd=coachData(); if(hints.length<3&&cd.logged&&cd.logged.any>=7&&cd.logged.full<5) hints.push({e:"📝",t:"Tage vollständig eintragen",d:`Bisher ${cd.logged.full} von 14 Tagen vollständig. Dann passen die Tipps genau zu dir`,go:"heute"}); }catch(e){}
  // Nichts offen: ein eigener, geprüfter Zusammenhang statt gar kein Tipp
  if(!hints.length&&isToday){ const L=coachLinks(), k=["coffee","alc","steps","train"].filter(x=>L[x]).sort((a,b)=>L[b].h-L[a].h)[0];
    if(k) hints.push({e:{coffee:"☕",alc:"🍺",steps:"🚶",train:"🏋️"}[k],t:{coffee:"Heute kein später Kaffee",alc:"Heute ohne Alkohol",steps:"Heute viel gehen",train:"Training hilft deinem Schlaf"}[k],d:linkTxt(k),area:"schlaf"}); }
  return hints.slice(0,3);
}
// Themen, die im Fragebogen als wichtig gewählt wurden, zuerst
function coachPrio(id){ const map={Haut:["haut"],Haare:["haare"],Schlaf:["schlaf"],Energie:["schlaf","gesundheit"],"Körperpflege":["aussehen"],Aussehen:["aussehen"],"Ernährung":["gesundheit"],Gesundheit:["gesundheit"]};
  const g={skin:"haut",energy:"schlaf"}[state.profile.goal];
  return id===g||(state.profile.areas||[]).some(a=>(map[a]||[]).includes(id))?1:0; }
function renderCoach(){
  const routine = state.coach.routine||[];
  const tip = coachToday()[0];
  const all=coachTopics(), own=t=>coachPrio(t.id)||routine.some(r=>r.topic===t.id), T1=all.some(own)?all.filter(own).sort((a,b)=>coachPrio(b.id)-coachPrio(a.id)):all, T0=all.filter(t=>!T1.includes(t));
  return `<div class="scroll pad">
    <div class="topbar"><div><h1>Coach</h1><div class="sub">Ein paar Fragen, dann ein einfacher Plan</div></div></div>
    ${tip?`<button class="card tipcard" ${tip.rz?`data-act="open" data-type="rezepte" data-f="${tip.rz}"`:tip.area?`data-act="open" data-type="area" data-id="${tip.area}"`:`data-act="tab" data-v="${tip.go}"`}><span class="tip-ico">${tip.e}</span><span class="grow"><span class="tipk">Tipp für heute</span><b>${tip.t}</b>${tip.bar!=null?`<span class="tip-bar"><i style="width:${Math.round(tip.bar*100)}%"></i></span>`:""}<span class="sub">${tip.d}</span></span><span class="chev">›</span></button>`:""}
    ${coachPlanCard()}
    ${[["Deine Themen",T1],["Weitere Themen",T0]].filter(x=>x[1].length).map(([h,L])=>`<div class="section"><h2>${h}</h2></div>
    <div class="card meals">
    ${L.map(t=>{
      const inRoutine = routine.some(r=>r.topic===t.id), done = quizDone(t.id);
      const status = inRoutine ? (done ? "In deiner Routine ✓" : "In deiner Routine ✓ · Noch Fragen offen") : done ? "Dein Vorschlag ist fertig" : "Ein paar kurze Fragen";
      return `<button class="meal-row" data-act="open" data-type="area" data-id="${t.id}">
        <div class="bubble">${topicMark(t.id)}</div>
        <div class="grow"><div class="meal-name">${t.title}</div><div class="sub">${status}</div></div>
        ${done||inRoutine?"":`<span class="tagp open">Offen</span>`}<span class="chev">›</span>
      </button>`;
    }).join("")}
    </div>`).join("")}
    <p class="sub note">Vorschläge kannst du in deine Routine übernehmen. Abhaken geht im Tagebuch unter „Dein Tag“.</p>
  </div>`;
}
// Voreinstellung nur mit Punkten, die der Coach nicht selbst liefert (Haut und Schlaf kommen aus dem Coach)
function starterRoutine(){ return [["u-s1","Wasser trinken (2 Liter)"],["u-s2","10 Minuten bewegen"]].map(([id,title])=>({id,topic:"eigen",title,detail:"",product:null})); }
// Keine Dopplungen: Standard-Punkte fallen weg, wenn ein Coach-Punkt dasselbe schon abdeckt
function noDupes(list){
  const txt=list.filter(r=>r.topic!=="eigen").map(r=>{ try{ return rShort(r); }catch(e){ return r.title||""; } }).join(" ");
  const drop=new Set(["u-s3","u-s4"]);   // alte Voreinstellungen „Gesicht reinigen …“ / „Vor 23 Uhr ins Bett“
  if(/Wasser/.test(txt)){ drop.add("u-s1"); drop.add("ob-wasser"); }
  if(/Schritte|Kraft|Training|aufstehen|gehen|Overload/.test(txt)){ drop.add("u-s2"); drop.add("ob-bewegen"); }
  return list.filter(r=>!drop.has(r.id));
}
// Fester Routine-Punkt „Supplements“: kommt automatisch, sobald etwas im Stack ist (außer man hat ihn gelöscht)
const SUPS_R="sups-r";
function supsPoint(){ return {id:SUPS_R,topic:"sups",title:"Supplements",detail:"",product:null}; }
function ensureRoutine(){
  if(!state.routineSeeded){ state.routineSeeded=true; if(!(state.coach.routine||[]).length) state.coach.routine=starterRoutine(); if(!state.rStart) state.rStart=todayIso(); }
  let rt=state.coach.routine||[], clean=noDupes(rt);
  const has=clean.some(r=>r.id===SUPS_R);
  if(state.stack.length&&!has&&!state.supsROff) clean=clean.concat(supsPoint());
  if(!state.stack.length&&has) clean=clean.filter(r=>r.id!==SUPS_R);
  if(clean.map(r=>r.id).join()!==rt.map(r=>r.id).join()){ state.coach.routine=clean; save(); }
}
// Ins Stack legen (z. B. Kreatin aus dem Coach) → Supplements-Punkt kommt (wieder) in die Routine
function addToStack(ids){
  const add=ids.filter(id=>SUPS.some(x=>x.id===id)&&!state.stack.includes(id));
  if(add.length) state.stack=state.stack.concat(add);
  if(ids.length) state.supsROff=0;
  return add;
}
// Was davon gehört in die tägliche Routine? Nur Dinge, die man jeden Tag macht.
// Raus: einmalige Fakten (k fehlt oder once), Supplements (eigener Punkt), Schnitt & Arzt-Tipps.
function dailyTips(items){ return (items||[]).filter(i=>i.k&&!i.once&&!i.sup&&!i.must); }
function rDone(s){ const rt=state.coach.routine||[]; return {c:rt.filter(r=>routineOn(r.id,s)).length, n:rt.length}; }
function rState(s){ const x=rDone(s); if(!x.n) return ""; if(x.c===x.n) return "on"; if(x.c) return "part"; const st=state.rStart||(state.rStart=todayIso()); return (s<todayIso()&&s>=st)?"miss":""; }
function rStreak(){ let n=0, s=todayIso(); if(!(state.coach.routine||[]).length) return 0; if(rState(s)!=="on") s=addDays(s,-1); while(rState(s)==="on"&&n<400){ n++; s=addDays(s,-1); } return n; }
// Icon je Routine-Punkt (eigene Punkte bekommen ein passendes Emoji nach Stichwort)
function rIcon(r){
  if(r.topic!=="eigen") return topicMark(r.topic);
  const M=[[/wasser|trink/i,"💧"],[/beweg|schritt|geh|spazier|lauf/i,"🚶"],[/lies|lese|buch/i,"📖"],[/medit|atm|ruhe/i,"🧘"],[/sport|training|liegest|gym/i,"💪"],
    [/schlaf|bett/i,"🛏️"],[/handy|bildschirm/i,"📵"],[/obst|gemüse|ess|koch/i,"🥦"],[/dehn|stretch/i,"🤸"],[/zahn|zähne/i,"🪥"],[/sonne|licht|raus/i,"🌤️"],[/tagebuch|schreib|journal/i,"📝"]];
  const m=M.find(([re])=>re.test(r.title)); return m?m[1]:"⭐";
}
// Routine als Kacheln: Antippen = abhaken, › = was heute zu tun ist, ✕ nur im Bearbeiten-Modus
function rTile(r,edit){
  const on=routineOn(r.id,state.date), info=coachTopics().some(t=>t.id===r.topic)||r.topic==="sups";
  return `<div class="rtile ${on?"on":""}">
    <button class="rt-main" data-act="routine-check" data-id="${r.id}" aria-pressed="${on}"><span class="rt-ico">${rIcon(r)}</span><b>${esc(rLabel(r))}</b>${edit?"":`<span class="rt-chk">${on?"✓":""}</span>`}</button>
    ${edit?`<button class="rt-x" data-act="routine-del" data-id="${r.id}" aria-label="Routine-Punkt löschen">✕</button>`:info?`<button class="rt-more" data-act="open" data-type="rarea" data-id="${r.topic}" aria-label="Details">›</button>`:""}
  </div>`;
}
function rTiles(rt,edit){ return `<div class="rtiles">${rt.map(r=>rTile(r,edit)).join("")}${edit?"":`<button class="rtile add" data-act="r-edit"><span class="rt-ico">＋</span><b>Eigener Punkt</b></button>`}</div>`; }
function routineBlock(){
  const rt=state.coach.routine||[], wk=weekStart(state.date), t=rDone(state.date), open=!!ui.rOpen&&rt.length>0;
  const when=state.date===todayIso()?"heute":labelDate(state.date);
  const list=open?`<div class="rlist">${rTiles(rt,false).replace('data-act="r-edit"','data-act="dash" data-id="routine"')}
      <button class="link mt-3" data-act="dash" data-id="routine">Kalender, Serie &amp; eigene Punkte ›</button></div>`:"";
  return `<div class="card rprev"><button class="rhead" data-act="${rt.length?"r-toggle":"dash"}" ${rt.length?"":'data-id="routine"'}><div class="row space"><b>Routine${rStreak()>=3?` <span class="rfire">🔥 ${rStreak()}</span>`:""}</b><span class="sub">${rt.length?t.c+"/"+t.n+" "+when+" "+(open?"▴":"▾"):"Anlegen ›"}</span></div></button>
    <div class="rweek">${Array.from({length:7},(_,i)=>addDays(wk,i)).map(s=>`<i class="rd ${rState(s)} ${s===todayIso()?"today":""}">${weekday(s)}</i>`).join("")}</div>${list}</div>`;
}
// Was heißt dieser Routine-Punkt heute? Nur das Tägliche, ohne Fakten (die stehen im Coach).
function routineSheet(id){
  if(id==="sups"){
    const d=day(), all=routineOn(SUPS_R,state.date);
    return `<div class="rs-head"><span class="rs-ico">💊</span><div class="grow"><h2>Supplements</h2><p class="sub">Antippen, wenn genommen</p></div></div>
      ${state.stack.map(x=>{ const p=SUPS.find(y=>y.id===x); if(!p) return ""; const on=!!(d.taken||{})[x];
        return `<button class="rs-item rs-tap ${on?"on":""}" data-act="take" data-id="${x}"><span class="ti">${esc(p.emoji)}</span><div class="grow"><b>${esc(p.name)}</b><div class="sub">${esc(p.dose)} · ${esc(p.when)}</div></div><span class="rt-chk">${on?"✓":""}</span></button>`; }).join("")||`<p class="sub mt-3">Noch nichts im Stack.</p>`}
      ${state.stack.length?`<div class="gap"></div><button class="pill ${all?"ghost":"primary"} w-full" data-act="routine-check" data-id="${SUPS_R}">${all?"Alles genommen ✓":"Alle abhaken"}</button>`:""}
      <div class="row space mt-4"><button class="link" data-act="open" data-type="area" data-id="sups-list">Stack bearbeiten ›</button><span class="sub">Kein ärztlicher Rat</span></div>`;
  }
  const topic=coachTopics().find(t=>t.id===id); if(!topic) return "<p>Kein Thema.</p>";
  const pt=(state.coach.routine||[]).find(r=>r.topic===id), on=pt&&routineOn(pt.id,state.date);
  const head=`<div class="rs-head"><span class="rs-ico">${topicMark(id)}</span><div class="grow"><h2>${R_LABEL[id]||topic.title}</h2><p class="sub">Jeden Tag</p></div></div>`;
  let body="";
  if(!quizDone(id)) body=`<p class="sub mt-3">Beantworte erst die Fragen im Coach.</p>`;
  else {
    const adv=coachAdvice(id), r=adv.routine||{};
    const steps=l=>`<ol class="rs-steps">${l.map((x,i)=>`<li><i>${i+1}</i><span>${esc(cap(x))}</span></li>`).join("")}</ol>`;
    if(id==="haut"&&r.am){
      body=`<div class="rs-box"><div class="rs-box-h">☀️ Morgens</div>${steps(r.am)}</div><div class="rs-box"><div class="rs-box-h">🌙 Abends</div>${steps(r.pm)}</div>`;
    } else {
      if(r.times) body+=`<div class="rs-times">${r.times.map(([e,l,t])=>`<div><span>${e}</span><b>${t}</b><span class="sub">${l}</span></div>`).join("")}</div>`;
      let list=dailyTips(adv.items);
      // Uhrzeiten stehen schon oben im Zeitplan → keine doppelten Tipps dazu
      if(r.times) list=list.filter(i=>!r.times.some(([,,t])=>i.title.includes(t)));
      if(!list.length&&id==="gesundheit") list=[tip("Wasser",`${state.profile.waterTarget||8} Gläser Wasser`,"")];
      body+=list.map(i=>{ const l=tipLabel(i), sub=i.title.startsWith(l+": ")?cap(i.title.slice(l.length+2)):i.title;
        return `<div class="rs-item"><span class="ti">${i.e||tipIcon(i,id)}</span><div class="grow"><b>${esc(l)}</b>${sub!==l?`<div class="sub">${esc(sub)}</div>`:""}</div></div>`; }).join("");
      if(!body) body=`<p class="sub mt-3">Heute nichts Festes. Tipps findest du im Coach.</p>`;
    }
  }
  return `${head}${body}
    ${pt?`<div class="gap"></div><button class="pill ${on?"ghost":"primary"} w-full" data-act="routine-check" data-id="${pt.id}">${on?"Erledigt ✓":"Heute abhaken"}</button>`:""}
    <div class="row space mt-4"><button class="link" data-act="open" data-type="area" data-id="${id}">Alle Tipps im Coach ›</button><span class="sub">Kein ärztlicher Rat</span></div>`;
}
function rMonth(y,mo){
  const first=new Date(y,mo,1), pad=(first.getDay()+6)%7, count=new Date(y,mo+1,0).getDate();
  const heads=["Mo","Di","Mi","Do","Fr","Sa","So"].map(d=>`<div class="sub">${d}</div>`).join("");
  let cells="<div></div>".repeat(pad);
  for(let d=1;d<=count;d++){ const s=iso(new Date(y,mo,d)), r=rDone(s); cells+=`<button class="calcell" aria-label="${fmtD(parseIso(s),{weekday:"long",day:"numeric",month:"long"})}" data-act="r-pick" data-v="${s}" ${s>todayIso()?"disabled":""}><div class="cdot ${rState(s)} ${s===todayIso()?"today":""}">${d}</div><div class="cname">${r.c?r.c+"/"+r.n:""}</div></button>`; }
  return `<h2 class="month-h">${fmtD(first,{month:"long",year:"numeric"})}</h2><div class="calgrid">${heads}${cells}</div>`;
}
function renderRoutineDash(){
  const m=ui.rcal||"day", now=new Date(), rt=state.coach.routine||[], edit=!!ui.rEdit;
  const modes=[["day","Tag"],["month","Monat"],["year","Jahr"]];
  const n=rDone(state.date), st=rStreak(), isToday=state.date===todayIso();
  let body="";
  if(m==="day"){
    body=`<div class="row space rs-title"><h2>${isToday?"Heute":labelDate(state.date)}</h2>${rt.length?`<button class="link" data-act="r-edit">${edit?"Fertig":"Bearbeiten"}</button>`:""}</div>
      ${rt.length?rTiles(rt,edit):`<p class="sub">Noch keine Routine. Leg unten deinen ersten Punkt an.</p>`}
      ${edit||!rt.length?`<div class="row mt-3"><input id="r-new" class="input grow" placeholder="Eigener Punkt, z. B. 10 Min lesen" aria-label="Eigener Routine-Punkt"><button class="plus dark" data-act="routine-add" aria-label="Routine-Punkt hinzufügen">+</button></div>`:""}`;
  } else {
    const legend=`<div class="rlegend"><span><i class="rd on"></i>Alles</span><span><i class="rd part"></i>Teilweise</span><span><i class="rd miss"></i>Verpasst</span></div>`;
    if(m==="month") body=legend+rMonth(now.getFullYear(),now.getMonth())+rMonth(now.getFullYear(),now.getMonth()-1);
    else { const y=now.getFullYear();
      body=legend+`<h2 class="month-h">${y}</h2><div class="yeargrid">${Array.from({length:12},(_,mo)=>{
        const first=new Date(y,mo,1), pad=(first.getDay()+6)%7, count=new Date(y,mo+1,0).getDate();
        let cells=Array.from({length:pad},()=>`<i class="sq empty"></i>`).join("");
        for(let d=1;d<=count;d++) cells+=`<i class="sq ${rState(iso(new Date(y,mo,d)))}"></i>`;
        return `<div><div class="sub mb-1">${fmtD(first,{month:"short"})}</div><div class="mini">${cells}</div></div>`;
      }).join("")}</div>`; }
  }
  return `<div class="calhead"><button class="navd" data-act="dash-close" aria-label="Zurück">‹</button>
    <div class="seg grow">${modes.map(([id,l])=>`<button class="${m===id?"on":""}" data-act="rcal-mode" data-v="${id}">${l}</button>`).join("")}</div></div>
    <div class="rstat">
      <div class="rs-card"><b>${st?"🔥 ":""}${st}</b><span class="sub">${st===1?"Tag":"Tage"} am Stück</span></div>
      <div class="rs-card"><b>${n.c}/${n.n}</b><span class="sub">${isToday?"heute erledigt":"erledigt"}</span><div class="rbar"><i style="width:${n.n?Math.round(n.c/n.n*100):0}%"></i></div></div>
    </div>
    ${body}`;
}
function stackSheet(){
  const d=day();
  return `<div class="rs-head"><span class="rs-ico">💊</span><div class="grow"><h2>Stack heute</h2><p class="sub">Antippen, wenn genommen</p></div></div>
    ${state.stack.map(id=>{ const s=SUPS.find(x=>x.id===id); if(!s) return ""; const on=!!(d.taken||{})[id];
      return `<button class="rs-item rs-tap ${on?"on":""}" data-act="take" data-id="${id}"><span class="ti">${esc(s.emoji||"💊")}</span><div class="grow"><b>${esc(s.name)}</b><div class="sub">${esc(s.dose)} · ${esc(s.when)}</div></div><span class="rt-chk">${on?"✓":""}</span></button>`; }).join("")||`<p class="sub mt-3">Noch nichts im Stack.</p>`}
    <div class="gap"></div><button class="pill ghost w-full" data-act="open" data-type="area" data-id="sups-list">Stack bearbeiten</button><p class="sub mt-3">Mengen laut Packung. Kein ärztlicher Rat. Bei Erkrankungen, Medikamenten oder Schwangerschaft vorher ärztlich abklären.</p>`;
}
// Supplement-Detail: gleicher Aufbau wie bei Lebensmitteln (Ring, Ziele, Pros/Cons)
function supSheet(item,sc){
  const main=state.profile.goal, all=supAllGoals(item.id), order=[main].concat(GOALS.map(x=>x.id).filter(x=>x!==main));
  const inStack=state.stack.includes(item.id), list=(arr,cls)=>arr.map(t=>`<li class="${cls}">${esc(t)}</li>`).join("");
  return `<div class="fhead"><span class="femo">${esc(item.emoji||"💊")}</span><div class="grow"><h2>${esc(item.name)}</h2><div class="sub">${esc(item.dose)} · ${esc(item.when)}</div></div></div>
    ${rateRing(sc.score)}
    <div class="fcard"><div class="fcard-h"><b>Deine Ziele</b><span class="sub">${esc(persoTags().slice(1,3).join(" · "))}</span></div>
      ${order.map(id=>{ const v=all[id]; return `<div class="fgoal ${id===main?"main":""}"><span>${GOAL_SHORT[id]}</span><i class="${qClass(v)}"><u style="width:${v}%"></u></i><b class="${qClass(v)}">${v}</b></div>`; }).join("")}
    </div>
    ${sc.good.length?`<div class="fcard"><b class="fcard-t">Stärken</b><ul class="fpc">${list(sc.good,"p")}</ul></div>`:""}
    ${sc.bad.length?`<div class="fcard"><b class="fcard-t">Schwächen</b><ul class="fpc">${list(sc.bad,"c")}</ul></div>`:""}
    ${(sc.notes||[]).length?`<div class="fcard fhint"><b class="fcard-t">Hinweis</b><ul class="fpc">${list(sc.notes,"n")}</ul><p class="sub">Ändert die Bewertung nicht.</p></div>`:""}
    <p class="sub fnote">Mengen laut Packung. Kein ärztlicher Rat. Bei Erkrankungen, Medikamenten oder Schwangerschaft vorher ärztlich abklären.</p>
    <button class="pill w-full ${inStack?"ghost":"primary"}" data-act="toggle-stack" data-id="${item.id}">${inStack?"Aus dem Stack":"In den Stack"}</button>
    ${PARTNERS_ENABLED&&state.profile.affiliates?`<div class="gap"></div><button class="pill ghost w-full" data-act="affiliate">Bezugsquelle · Anzeige</button>`:""}`;
}
function productSheet(id){
  const item=allItems().find(p=>p.id===id);
  if(!item) return `<p>Nicht gefunden.</p>`;
  const sc=scored(item);
  if(item.type==="food"||item.type==="custom") return foodSheet(item,sc);
  if(item.type==="sup") return supSheet(item,sc);
  const inStack=item.type==="sup" && state.stack.includes(item.id);
  return `<div class="row gap-3">
      <div class="score lg ${scoreClass(sc.score)}">${sc.score}</div>
      <div><div class="sub">${item.brand||""}</div><h2>${esc(item.name)}</h2><div class="sub">${goalName()}</div></div>
    </div>
    <div class="my-3">${rateList(sc)}</div>
    ${item.type==="food"||item.type==="custom"?`
      <div class="sub">${showKcal()?item.kcal+" kcal · ":""}${item.protein} g Protein / 100 g</div>
      <div class="field"><label for="portion">Portion in g</label><input id="portion" type="number" value="${ui.portion}"></div>
      <button class="pill primary" data-act="log-food" data-id="${item.id}">Zum Tagebuch · ${labelDate(state.date)}</button>
    `:item.type==="sup"?`
      <div class="sub">Üblich: ${item.dose} · ${item.when}</div><p class="sub mt-3">Mengen laut Packung. Kein ärztlicher Rat. Bei Erkrankungen, Medikamenten oder Schwangerschaft vorher ärztlich abklären.</p><div class="gap"></div>
      <button class="pill w-full ${inStack?"ghost":"primary"}" data-act="toggle-stack" data-id="${item.id}">${inStack?"Aus dem Stack":"In den Stack"}</button>
      ${PARTNERS_ENABLED&&state.profile.affiliates?`<div class="gap"></div><button class="pill ghost w-full" data-act="affiliate">Bezugsquelle · Anzeige</button>`:""}
    `:`<button class="pill ghost w-full" data-act="mark-pflege">Für Pflege merken</button>
      ${PARTNERS_ENABLED&&state.profile.affiliates?`<div class="gap"></div><button class="pill ghost w-full" data-act="affiliate">Bezugsquelle · Anzeige</button>`:""}`}
  `;
}
function areaSheet(id){
  if(id==="sups-list") return supsSheet();
  const topic=coachTopics().find(t=>t.id===id);
  if(!topic) return "<p>Kein Thema.</p>";
  const quiz=coachQuiz(id);
  const answers=state.coach.answers[id]||{};
  const ready=quizDone(id), edit=ui.quizEdit&&ui.quizEdit.id===id;
  if(!ready||edit){
    return `<h2>${topic.title}</h2><p class="sub">${topic.ask}</p>
      ${quiz.filter(item=>qNeeded(item,answers)).map(item=>`<div class="q"><b>${item.q}</b>${item.multi?`<span class="sub"> · ${item.pick?"bis zu "+item.pick:"mehrere möglich"}</span>`:""}<div class="opts">${item.opts.map(o=>`<button class="chip ${(item.multi?(answers[item.k]||[]).includes(o):answers[item.k]===o)?"on":""}" data-act="coach-answer" data-topic="${id}" data-k="${item.k}" data-v="${o}">${o}</button>`).join("")}</div></div>`).join("")}
      <div class="gap"></div>${ready?`<button class="pill primary" data-act="coach-ready">Fertig</button>`:""}<p class="sub t-c">${ready?"":(()=>{ const open=quiz.filter(item=>qNeeded(item,answers)&&!hasVal(answers[item.k])).length; return open===1?"Noch 1 Frage, dann kommt dein Vorschlag":`Noch ${open} Fragen, dann kommt dein Vorschlag`; })()}</p>`;
  }
  const advice=coachAdvice(id);
  const r=advice.routine, inRt=(state.coach.routine||[]).some(x=>x.topic===id);
  // Jeder Punkt = eine kurze Zeile. Antippen klappt die Details auf (gleiche Infos, viel ruhiger).
  const fold=(e,label,meta,more)=>`<details class="tip"><summary><span class="ti">${e}</span><span class="grow">${esc(label)}</span>${meta?`<span class="tmeta">${esc(meta)}</span>`:""}<span class="chev">›</span></summary><div class="tip-more">${more}</div></details>`;
  const rows=[];
  if(r&&r.am){
    const steps=l=>`<ol class="steps">${l.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`;
    rows.push(fold("☀️","Morgens","in "+r.am.length+" Schritten",steps(r.am)), fold("🌙","Abends","in "+r.pm.length+" Schritten",steps(r.pm)));
  }
  if(r&&r.times) rows.push(fold("🕒","Dein Zeitplan","",`<ol class="steps plain">${r.times.map(([e,l,t])=>`<li>${e} ${l} <b>${t}</b></li>`).join("")}</ol>`));
  let grp="";
  advice.items.forEach(i=>{
    if(i.grp&&i.grp!==grp){ grp=i.grp; rows.push(`<div class="tipgrp">${esc(grp)}</div>`); }
    const label=tipLabel(i), prod=i.product&&allItems().some(x=>x.id===i.product);
    const more=`${label!==i.title?`<b>${esc(i.title)}</b>`:""}${i.detail?`<span>„${esc(i.detail)}“</span>`:""}`
      +(i.act?`<button class="link" data-act="${i.act}" data-v="${i.v}">${i.label} ›</button>`:prod?`<button class="link" data-act="open" data-type="product" data-id="${i.product}">Produkt ansehen ›</button>`:"")
      +(rzF=>rzF?`<button class="link" data-act="open" data-type="rezepte" data-f="${rzF}">Passende Rezepte ›</button>`:"")(i.act||prod?"":/Fisch|Omega-3/.test((i.k||"")+i.title)?(dietCtx().noFish?"":"fish"):/Protein/.test((i.k||"")+i.title)?"prot":"");
    rows.push(fold(i.e||tipIcon(i,id),label,"",more));
  });
  if(advice.note) rows.push(fold("⚠️",/arzt/i.test(advice.note)?"Wann zum Arzt":"Wichtig","",`<span>${esc(advice.note)}</span>`));
  return `<h2>${topic.title}</h2><p class="sub">${esc(advice.lead)}</p>
    ${coachFactsHtml(id)}
    <div class="tips">${rows.join("")}</div>
    ${(()=>{ const h=doneHabits(id); return h.length?`<p class="sub mt-2">✓ Läuft schon: ${esc(h.join(", "))}</p>`:""; })()}
    ${(()=>{ const a=rAdherence(id); return a?`<p class="sub">Routine zuletzt an ${a.c} von ${a.n} Tagen erledigt.</p>`:""; })()}
    <div class="gap"></div>
    ${inRt
      ?`<button class="pill ghost w-full" data-act="coach-remove" data-topic="${id}">Aus der Routine entfernen</button>`
      :r?`<button class="pill primary" data-act="coach-add" data-topic="${id}">In die Routine</button>`:""}
    <div class="row space mt-4"><button class="link" data-act="coach-reset" data-topic="${id}">Antworten ändern</button><span class="sub">Kein ärztlicher Rat</span></div>`;
}
// Kurzer Zeilen-Name: eigener Kurzname, sonst Routine-Kürzel, sonst Teil vor „:“, sonst der Tipp selbst
const TIP_SHORT={"Testweise ohne Kohlensäure, Kaugummi, Süßstoff":"Bläh-Auslöser meiden","Neues einzeln testen, 2 Wochen Abstand":"Neues einzeln testen",
  "Bauchübungen allein reichen nicht":"Kein gezieltes Bauchfett","Wächst meist in 3–6 Monaten nach":"Geduld: 3–6 Monate","Nachts nicht auf die Uhr schauen":"Keine Uhr nachts",
  "Hitze, Alkohol, Scharfes meiden":"Auslöser meiden","Reinigung, Creme, LSF reichen":"Basis reicht","Schnarchen? Ärztlich abklären":"Schnarchen abklären",
  "Lauwarm waschen, kühl föhnen":"Lauwarm waschen","Lauwarm waschen, abtupfen":"Lauwarm waschen","LSF als Fluid statt Creme":"LSF-Fluid","Hyaluron auf feuchte Haut":"Hyaluron",
  "Leichte Creme, keine Öle":"Keine Öle","Alle 8–12 Wochen 1 cm ab":"Spitzen schneiden","3–5 Min einwirken lassen":"Einwirken lassen","Nach 4 Wochen: 1×/Woche weiter":"Dranbleiben",
  "Vor glutenfrei: Zöliakie-Test":"Zöliakie-Test","Bis dahin mild waschen":"Mild waschen"};
function tipLabel(i){ return i.s||i.k||TIP_SHORT[i.title]||(i.title.includes(": ")?i.title.split(": ")[0]:i.title); }
// Icon je Tipp, damit man die Liste schnell überfliegt
function tipIcon(i,topic){
  const t=(i.k||"")+" "+i.title;
  const M=[[/arzt|Blutbild|Zöliakie|Schnarchen/i,"🩺"],[/Handy/,"📵"],[/keine Öle/,"🧴"],[/licht/i,"🌤️"],[/Waschen,/,"💇"],[/Kohlensäure/,"🫧"],[/Nur 3 Produkte|einzeln|Reinigung, Creme/,"🧴"],[/16–19|Uhr schauen/,"🌡️"],[/Sport/,"🏃"],[/20 Min wach/,"🛏️"],
    [/Wecker|Wochenende/,"⏰"],[/ausdrücken/,"🚫"],[/Schuppen/,"🧪"],[/Zink/,"⚪"],[/LSF/,"☀️"],[/Hitze, Alkohol/,"🌶️"],[/Jodsalz/,"🧂"],[/B12|Eisen/,"💊"],
    [/Azelain|BHA|Niacinamid|Retinol|Vitamin C|Milchsäure/,"🧪"],[/Hyaluron/,"💧"],[/Kopfhaut|Trockenshampoo|Haar|Shampoo|Conditioner|Maske|Öl|Locken|Hitzeschutz|föhnen|Waschtag|einwirken/,"💇"],
    [/Creme|Ceramid|Urea|Panthenol|Wasser,|nur Wasser|waschen/,"🧴"],[/Spitzen|Schnitt/,"✂️"],[/Mewing/,"👅"],[/Gua Sha/,"🪨"],[/Kaffee|Koffein/,"☕"],
    [/Licht|raus/,"🌤️"],[/Bett|Schlaf|schlafen/,"🛏️"],[/Handy/,"📵"],[/To-do/,"📝"],[/Kraft|Training|ziehen|Muskeln/,"💪"],[/Brust|dehnen/,"🧘"],
    [/Schritte|gehen|aufstehen/,"🚶"],[/kcal|Kalorien|Defizit|abnehmen|Bauch/i,"🔥"],[/Gemüse|Salat/,"🥦"],[/Protein/,"💪"],[/Wasser|Glas|Sprudel/,"💧"],[/alkohol/i,"🍷"],
    [/Salz|Kopf beim/,"🧂"],[/Laktose/,"🥛"],[/Langsam|langsam/,"🍽️"],[/Unverarbeitet|Läuft gut/,"🥦"],[/Monaten|Dranbleiben|weiter/,"⏳"]];
  const m=M.find(([re])=>re.test(t)); return m?m[1]:topicMark(topic);
}
function planBody(id){ return areaSheet(id); }
function supsSheet(){
  const rec=recommendStack();
  const rest=SUPS.filter(p=>!rec.some(r=>r.id===p.id));
  return `<h2>Dein Stack</h2>
    <p class="sub">${goalName()} · Protein heute ${Math.round(totals().protein)} / ${targets().protein} g${dietCtx().noFish?"":` · Fisch: ${state.profile.fish==="oft"?"jede Woche":"selten"}`}</p>
    ${rec.map(r=>{ const p=SUPS.find(x=>x.id===r.id); return `<button class="food" data-act="open" data-type="product" data-id="${p.id}">
      <div class="thumb">${esc(p.emoji)}</div><div class="grow"><b>${p.name}</b><div class="sub">${r.why}</div></div>
      <div class="score ${scoreClass(r.score)}">${r.score}</div></button>`; }).join("")}
    <div class="gap"></div><button class="pill primary" data-act="apply-stack">Vorschlag übernehmen</button>
    <div class="section"><h2>Weitere</h2></div>
    ${rest.map(p=>{ const r=supScore(p.id); return `<button class="food" data-act="open" data-type="product" data-id="${p.id}"><div class="thumb">${esc(p.emoji)}</div><div class="grow"><b>${p.name}</b><div class="sub">${esc(r.why)}</div></div><div class="score ${scoreClass(r.score)}">${r.score}</div></button>`; }).join("")}<p class="sub mt-3">Mengen laut Packung. Kein ärztlicher Rat. Bei Erkrankungen, Medikamenten oder Schwangerschaft vorher ärztlich abklären.</p>`;
}
function skinSheet(){
  const q=[
    {k:"typ", label:"Hautbild", opts:["trocken","fettig","sensibel","unrein","normal"]},
    {k:"ziel", label:"Stört am meisten", opts:["Trockenheit","Unreinheiten","Rötung"]},
    {k:"sonne", label:"Sonnenschutz", opts:["Täglich","Manchmal","Selten"]}
  ];
  const ready=q.every(x=>state.skin[x.k]);
  if(state.hautPlan && ready){
    const recs=CARE.filter(c=>scoreCare(c).score>=70).slice(0,2);
    return `<h2>Hautplan</h2>
      <div class="sub">Hautbild ${state.skin.typ} · ${state.skin.ziel}</div>
      <div class="sub">${state.skin.sonne==="Täglich"?"LSF beibehalten":"LSF in den Morgen"}</div>
      ${recs.map(p=>`<button class="food" data-act="open" data-type="product" data-id="${p.id}"><div class="thumb">${esc(p.emoji)}</div><div class="grow"><b>${p.name}</b></div><div class="score ${scoreClass(scored(p).score)}">${scored(p).score}</div></button>`).join("")}
      <p class="sub">Nur ein Hinweis. Nichts zum Abhaken.</p>`;
  }
  return `<h2>Haut</h2>${q.map(item=>`<div class="q"><b>${item.label}</b><div class="opts">${item.opts.map(o=>`<button class="chip ${state.skin[item.k]===o?"on":""}" data-act="skin" data-k="${item.k}" data-v="${o}">${o}</button>`).join("")}</div></div>`).join("")}
    <div class="gap"></div><button class="pill primary" data-act="skin-done" ${ready?"":"disabled"}>Tipp anpassen</button>`;
}
