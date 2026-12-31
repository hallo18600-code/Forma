// Life Maxxing – Willkommen, Fragebogen (eine Frage pro Seite) und persönlicher Plan

const OB_GOALS = {
  muscle:["💪","Kraft und Masse aufbauen, mit leichtem Kalorienplus"],
  lose:["🔥","Fett verlieren und dabei Muskeln halten"],
  skin:["✨","Haut, Haare und Ausstrahlung im Fokus"],
  energy:["⚡","Fitter durch den Tag und besser schlafen"]
};
const OB_FEATURES = [
  ["🍽️","Kalorientracker"],["⭐","Essensbewerter"],["🏋️","Trainingstracker"],["⚖️","Gewicht & Maße"],["💧","Hautguide"],
  ["🌙","Schlafcoach"],["✂️","Haare & Pflege"],["💊","Supplements"],["👟","Schritte & Wasser"],["✅","Routine"]
];
const OB_TOPICS = [["gesundheit","Gesundheit"],["aussehen","Aussehen"],["haut","Haut"],["haare","Haare"],["schlaf","Schlaf"]];
function hasVal(v){ return Array.isArray(v) ? v.length>0 : v!=null && v!==""; }
// pick = höchstens so viele Antworten; bei mehr fällt die älteste raus
function toggleMulti(arr, v, none, pick){
  arr = [].concat(arr||[]);
  if(arr.includes(v)) return arr.filter(x=>x!==v);
  if(v===none) return [v];
  const out=arr.filter(x=>x!==none).concat(v);
  return pick&&out.length>pick?out.slice(-pick):out;
}
// Welche Themen im Fragebogen abgefragt werden: was unter "verbessern" gewählt wurde, plus das Hauptziel.
// Der Rest bleibt im Coach offen und kann dort später beantwortet werden.
const OB_AREA_TOPIC={Haut:["haut"],Haare:["haare"],Schlaf:["schlaf"],Energie:["schlaf","gesundheit"],Aussehen:["aussehen"],Gesundheit:["gesundheit"]};
function obTopics(){
  const p=state.profile, set=new Set();
  (p.areas||[]).forEach(a=>(OB_AREA_TOPIC[a]||[]).forEach(t=>set.add(t)));
  if(p.goal==="skin") set.add("haut");
  if(p.goal==="energy") set.add("schlaf");
  return OB_TOPICS.filter(([t])=>set.has(t));
}
// Ernährungsfragen, die jeder beantwortet (Score warnt sonst nicht bei Unverträglichkeiten)
const OB_CORE=["stil","art","intol","meiden"];
function obAns(t){ return state.coach.answers[t] || (state.coach.answers[t]={}); }
function obProf(k){ return (state.ob||{})[k] ? state.profile[k] : undefined; }
function obMark(k){ state.ob = state.ob||{}; state.ob[k]=1; }
function obMinTarget(){ const m=state.profile.height/100; return Math.ceil(18.5*m*m*2)/2; }
// Vorschlag fürs Wunschgewicht: Abnehmen höchstens bis BMI 25 und nicht mehr als 8 % auf einmal (mind. 3 kg),
// Muskeln +3 kg (Männer) bzw. +2 kg (Frauen). Sonst bleibt das Gewicht.
function obDefaultTarget(){
  const p=state.profile, w=+p.weight||70, m=(+p.height||175)/100;
  const t = p.goal==="lose" ? Math.max(w*0.92, Math.min(w-3, 24.9*m*m)) : p.goal==="muscle" ? w+(p.sex==="w"?2:3) : w;
  return Math.max(obMinTarget(), Math.round(t*2)/2);
}
// Wunschgewicht in die falsche Richtung (z. B. „Muskeln aufbauen“ mit einem Ziel unter dem Gewicht): neu vorschlagen
function obFixTarget(){ const p=state.profile, w=+p.weight, t=+p.target; if(p.goal==="lose"&&t>=w||p.goal==="muscle"&&t<=w) p.target=obDefaultTarget(); }
// Selbst gegen das Ziel eingestellt: ruhiger Hinweis statt still ändern
function targetHint(w){
  const p=state.profile, t=+p.target, kg=" ("+de(w,1)+" kg)"; w=+w;
  return p.goal==="lose"&&t>w&&w>obMinTarget()?"Das Ziel liegt über deinem Gewicht"+kg+". Zum Abnehmen passt ein niedrigeres."
    :p.goal==="muscle"&&t<w?"Das Ziel liegt unter deinem Gewicht"+kg+". Zum Muskelaufbau passt ein höheres.":"";
}
function obNeedsTarget(){ return ["lose","muscle"].includes(state.profile.goal); }

// Alter, Größe und Gewicht stehen zusammen auf einer Seite: [Name, min, max, Schritt, Einheit]
const OB_RANGE={age:["Alter",18,90,1,"Jahre"],height:["Größe",140,220,1,"cm"],weight:["Gewicht",40,200,0.5,"kg"]}, OB_RANGE_KEYS=Object.keys(OB_RANGE);
function obNumDef(k){ const r=OB_RANGE[k]; return r?{k,q:r[0],min:r[1],max:r[2],step:r[3],unit:r[4]}:obSteps().find(x=>x.id===k&&x.kind==="num"); }
// Alle Fragen in Reihenfolge. Kleine Zusatzfragen stehen in „more“ auf derselben Seite darunter. Themen-Fragen kommen aus coachQuiz(), damit Coach und Fragebogen gleich bleiben.
function obSteps(){
  const p=state.profile, S=[];
  const num=(id,sec,q,min,max,step,unit)=>S.push({id,sec,kind:"num",k:id,q,min,max,step,unit});
  const list=(arr)=>arr.map(([v,l,e,d])=>({v,l,e,d}));
  S.push({id:"adult",sec:"Start",kind:"adult",q:"Bist du 18 oder älter?"});
  S.push({id:"terms",sec:"Start",kind:"terms",q:"Kurz vorab"});
  S.push({id:"name",sec:"Über dich",kind:"text",k:"name",q:"Wie heißt du?"});
  S.push({id:"sex",sec:"Über dich",kind:"single",req:1,q:"Dein Geschlecht",opts:list([["m","Mann","👨"],["w","Frau","👩"]]), get:()=>obProf("sex"), set:v=>{ p.sex=v; obMark("sex");
    // Startwerte passend zum Geschlecht, solange nichts eingegeben ist (sonst sieht eine Frau mit 165 cm zuerst „BMI 27,9“)
    if(!state.ob.height) p.height=v==="w"?166:178; if(!state.ob.weight) p.weight=v==="w"?64:76; }});
  S.push({id:"body",sec:"Über dich",kind:"nums",q:"Deine Körperdaten",nums:OB_RANGE_KEYS});
  S.push({id:"goal",sec:"Dein Ziel",kind:"single",req:1,q:"Dein Hauptziel?",
    opts:GOALS.map(g=>({v:g.id,l:g.name,e:OB_GOALS[g.id][0]})), get:()=>obProf("goal"),
    set:v=>{ const old=p.goal, o=state.obPrev; p.goal=v; obMark("goal");
      // Fragebogen neu: Eigener Richtwert, Zieldatum und Wunschgewicht galten dem alten Ziel. Wieder das alte gewählt: alles wie vorher
      if(o&&o.goal&&v!==old){ const same=v===o.goal; p.kcalOwnOn=same&&!!o.own; if(same&&o.date) p.goalDate=o.date; else delete p.goalDate; if(same) p.target=o.target; }
      if(!state.ob.target||v!==old&&!obNeedsTarget()&&!(o&&o.goal===v)) p.target=obDefaultTarget(); else obFixTarget(); }});
  if(obNeedsTarget()) num("target","Dein Ziel","Dein Wunschgewicht",obMinTarget(),200,0.5,"kg");
  if(p.goal==="lose") S.push({id:"pace",sec:"Dein Ziel",kind:"single",req:1,q:"Wie schnell willst du abnehmen?",sub:"Du kannst das später im Richtwert ändern.",
    opts:Object.entries(PACES).map(([k,v])=>({v:k,l:v.l+(k==="normal"?" (empfohlen)":""),e:v.e,d:"ca. "+de((+p.weight||70)*v.pct,2)+" kg pro Woche"})),
    get:()=>p.pace, set:v=>{ p.pace=v; }, note:()=>paceWarn(p.pace)});
  S.push({id:"areas",sec:"Dein Ziel",kind:"multi",q:"Was willst du noch verbessern?",sub:"Nur dazu kommen gleich ein paar Fragen.",
    opts:list([["Haut","Haut","💧"],["Haare","Haare","✂️"],["Schlaf","Schlaf","🌙"],["Energie","Energie","⚡"],["Aussehen","Aussehen","🪞"],["Gesundheit","Gesundheit","💚"],["Gewohnheiten","Gewohnheiten","✅"]]),
    get:()=>p.areas, set:v=>{ p.areas=v; }});
  S.push({id:"activity",sec:"Alltag & Training",kind:"single",req:1,q:"Wie aktiv ist dein Alltag?",
    sub:"Ohne Sport – der kommt gleich.",
    opts:list([["1.3","Meist sitzend","🪑","Büro, Auto, wenig Wege"],["1.4","Leicht aktiv","🚶","Viel zu Fuß oder öfter stehen"],["1.55","Aktiv","🚴","Job auf den Beinen, Rad statt Auto"],["1.7","Sehr aktiv","🏗️","Körperliche Arbeit, z. B. Bau, Pflege"]]),
    get:()=>state.ob&&state.ob.activity?String(p.activity):undefined, set:v=>{ p.activity=+v; obMark("activity"); }});
  S.push({id:"trainFreq",sec:"Alltag & Training",kind:"single",req:1,q:"Wie oft trainierst du pro Woche?",sub:"Gym, Sport, Laufen – fließt in deine Kalorien ein.",
    opts:list([["Gar nicht","Gar nicht","🛋️"],["1–2× pro Woche","1–2× pro Woche","🙂"],["3–4× pro Woche","3–4× pro Woche","💪"],["5× oder öfter","5× oder öfter","🔥"]]),
    get:()=>p.trainFreq, set:v=>{ p.trainFreq=v; }});
  if(p.trainFreq!=="Gar nicht") S.push({id:"trainType",sec:"Alltag & Training",kind:"single",two:1,q:"Welches Training?",
    opts:list([["Krafttraining","Kraft","🏋️","Gym, Geräte, Hanteln"],["Ausdauer","Ausdauer","🏃","Laufen, Rad, Schwimmen"],["Beides","Beides","⚡"],["Weiß ich noch nicht","Weiß ich noch nicht","🤔"]]),
    get:()=>p.trainType, set:v=>{ p.trainType=v; },
    // Wer Kraft trainiert: Ort dazu, davon hängt der Startplan ab. Frühere Coach-Antwort gilt als Vorauswahl.
    more:["Krafttraining","Beides"].includes(p.trainType)?[{id:"trainPlace",q:"Wo trainierst du?",opts:list([["Gym","Gym","🏋️"],["Zuhause","Zuhause","🏠"]]),
      get:()=>{ const g=(state.coach.answers.aussehen||{}).gym||""; return p.trainPlace||(g==="Zuhause"?"Zuhause":/^Gym/.test(g)?"Gym":undefined); },
      set:v=>{ p.trainPlace=v; const a=state.coach.answers.aussehen; if(a&&a.gym&&(v==="Gym")!==/^Gym/.test(a.gym)) delete a.gym; }}]:[]});
  // Verlauf aus einer anderen Gym-App übernehmen (nur wer trainiert, nicht bei reiner Ausdauer – im Profil geht es immer)
  if(p.trainFreq!=="Gar nicht"&&p.trainType!=="Ausdauer"){
    S.push({id:"prevApp",sec:"Alltag & Training",kind:"single",q:"Hast du vorher eine Gym-App benutzt?",sub:"Dann übernehmen wir deinen Verlauf.",
      opts:Object.keys(GYM_APPS).map(k=>({v:k,l:GYM_APPS[k].name,e:GYM_APPS[k].emo})).concat({v:"none",l:"Nein",e:"🆕"}),
      get:()=>p.prevApp, set:v=>{ p.prevApp=v; ui.gymErr=false; }});
    if(GYM_APPS[p.prevApp]) S.push({id:"gym",sec:"Alltag & Training",kind:"gym",q:"Verlauf übernehmen"});
  }
  // Schrittziel wird aus dem Alltag abgeleitet (änderbar im Verlauf)
  const quizStep=(t,title,q,extra)=>S.push(Object.assign({id:t+"-"+q.k, sec:title, topic:t, opt:1, kind:q.multi?"multi":"single", q:q.q, sub:q.sub, none:q.none, pick:q.pick,
      opts:q.opts.map(o=>({v:o,l:o,e:qEmo(t,q,o),d:(q.desc||{})[o]})), get:()=>obAns(t)[q.k], set:v=>{ obAns(t)[q.k]=v; }},extra||{}));
  const gq=coachQuiz("gesundheit"), veg=["Vegan","Vegetarisch"].includes(obAns("gesundheit").stil);
  quizStep("gesundheit","Ernährung",gq.find(q=>q.k==="stil"),{opt:0,req:1,
    set:v=>{ obAns("gesundheit").stil=v; if(["Vegan","Vegetarisch"].includes(v)){ p.fish="wenig"; obMark("fish"); } }});
  if(obAns("gesundheit").stil==="Primal") quizStep("gesundheit","Ernährung",gq.find(q=>q.k==="art"),{opt:0,
    note:()=>obAns("gesundheit").art==="Low Carb"?`<p class="sub mt-3">Mit Diabetes oder Medikamenten vorher ärztlich klären.</p>`:""});
  S.push({id:"rhythm",sec:"Ernährung",kind:"single",q:"Wie isst du über den Tag?",sub:"So teilen wir deine Kalorien auf.",
    opts:Object.entries(RHYTHM).map(([k,v])=>({v:k,l:v.l,e:v.e})), get:()=>p.rhythm, set:v=>{ p.rhythm=v; SHARE_MEMO.k=""; }});
  quizStep("gesundheit","Ernährung",gq.find(q=>q.k==="intol"),{opt:0,req:1,two:1,set:v=>{ obAns("gesundheit").intol=v; if((v||[]).includes("Fisch")){ p.fish="wenig"; obMark("fish"); } }, more:veg||(obAns("gesundheit").intol||[]).includes("Fisch")?[]:[{id:"fish",req:1,q:"Wie oft isst du Fisch?",
    opts:list([["wenig","Selten","🥦"],["oft","Jede Woche","🐟"]]), get:()=>obProf("fish"), set:v=>{ p.fish=v; obMark("fish"); }}]});
  quizStep("gesundheit","Ernährung",gq.find(q=>q.k==="meiden"),{opt:0});
  // Haut-Probleme fragen wir alle: fließt in jede Lebensmittel-Bewertung ein
  quizStep("haut","Ernährung",Object.assign({},coachQuiz("haut").find(q=>q.k==="stoert"),{q:"Hast du Haut-Probleme?",sub:"Die Bewertung achtet dann darauf."}),{opt:0});
  obTopics().forEach(([t,title])=>{
    const a=obAns(t);
    coachQuiz(t).filter(q=>!(t==="gesundheit"&&OB_CORE.includes(q.k))&&!(t==="haut"&&q.k==="stoert")&&qNeeded(q,a)).forEach(q=>quizStep(t,title,q));
  });
  S.push({id:"sups",sec:"Supplements & Routine",opt:1,kind:"multi",none:"none",q:"Nimmst du Supplements?",
    opts:SUPS.map(s=>({v:s.id,l:s.name,e:s.emoji})).concat({v:"none",l:"Nichts davon",e:"🚫"}),
    get:()=>state.ob&&state.ob.sups?(state.stack.length?state.stack.slice():["none"]):undefined,
    set:v=>{ state.stack=v.filter(x=>x!=="none"); obMark("sups"); if(!v.length) delete state.ob.sups; }});
  S.push({id:"routineTime",sec:"Supplements & Routine",opt:1,kind:"single",q:"Zeit pro Tag für deine Routine?",
    opts:list([["5 Minuten","5 Minuten","⏱️"],["15 Minuten","15 Minuten","🕒"],["30 Minuten oder mehr","30 Minuten +","🗓️"]]),
    get:()=>p.routineTime, set:v=>{ p.routineTime=v; }});
  S.push({id:"theme",sec:"Darstellung",kind:"single",q:"Hell oder dunkel?",sub:"Kannst du später im Profil ändern.",
    opts:list([["light","Hell","☀️"],["dark","Dunkel","🌙"],["system","Wie mein Handy","📱"]]),
    get:()=>p.theme||"system", set:v=>{ p.theme=v; applyTheme(); }});
  S.push({id:"plan",sec:"Dein Plan",kind:"plan",q:"Dein Plan"});
  return S;
}

// ---------- Rendern ----------
// Startbildschirm: Die drei Pfeile aus dem App-Icon leuchten nacheinander auf („Level up“),
// danach gleiten drei Momente aus der App herein. Ein Ablauf beim Öffnen, danach nur ein ruhiges Pulsieren.
// --wl-t verschiebt alle Animationen um die schon vergangene Zeit: Ein Neuaufbau (Sprache, Datenbank geladen)
// startet sie nicht von vorn, sondern sie laufen nahtlos weiter.
function renderWelcome(){
  if(ui.wlT0==null) ui.wlT0=Date.now();
  const t=Math.min(60000,Date.now()-ui.wlT0), C=2*Math.PI*15;
  const rows=["M28 80 L50 60 L72 80","M28 62 L50 42 L72 62","M28 44 L50 24 L72 44"];
  return `<div class="screen wlscreen" style="--wl-t:-${t}ms">
    <div class="scroll wl">
      <div class="row space wl-top"><div class="logo">life maxxing</div><button class="chip notr" data-act="open" data-type="lang" aria-label="Sprache">🌐 ${LANG.toUpperCase()}</button></div>
      <div class="wl-stage" aria-hidden="true">
        <svg class="wl-chev" viewBox="0 0 100 100">
          <g class="wl-glow">${rows.map((d,i)=>`<path class="c${i}" d="${d}"/>`).join("")}</g>
          <g class="wl-line">${rows.map((d,i)=>`<path class="c${i}" d="${d}" pathLength="1"/>`).join("")}</g>
        </svg>
        <div class="wl-card wl-c1"><span class="wl-emo">🐟</span><span class="wl-ct"><b>Lachsfilet</b><span>Sehr gut</span></span><span class="wl-score">94</span></div>
        <div class="wl-card wl-c2"><svg class="wl-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" class="trk"/><circle cx="18" cy="18" r="15" class="val" style="stroke-dasharray:${C.toFixed(1)};--off:${(C*0.24).toFixed(1)};--c:${C.toFixed(1)}"/></svg><span class="wl-ct"><b>${de(1840)} kcal</b><span>Heute</span></span></div>
        <div class="wl-card wl-c3"><span class="wl-fire">🔥</span><span class="wl-ct"><b>7</b><span>Tage am Stück</span></span></div>
      </div>
      <h1 class="wl-h"><span class="wl-l1">Alles für deine Gesundheit</span> <span class="wl-l2">in einer App.</span></h1>
      <p class="wl-sub">Essen, Training, Haut, Schlaf und mehr.</p>
      <ul class="wl-feats">${OB_FEATURES.map(([e,f],i)=>`<li style="--d:${900+i*45}ms"><span>${e}</span>${f}</li>`).join("")}</ul>
      <p class="wl-privacy">🔒 Deine Daten bleiben auf deinem Handy.</p>
    </div>
    <div class="wl-cta">
      <button class="pill primary" data-act="start-onboard">Los geht's</button>
      <div class="wl-links"><button class="link" data-act="skip-demo">Mit Beispieldaten ansehen</button><button class="link" data-act="import-pick">Sicherung laden</button></div>
    </div>
  </div>`;
}
// Eingabe außerhalb des erlaubten Bereichs (z. B. 17 Jahre, 1,65 statt 165 cm): nicht still ändern, sondern Hinweis + Weiter sperren
function obNumBad(k){
  if(!OB_RANGE_KEYS.includes(k)) return false;
  const st=obNumDef(k), v=+state.profile[k];
  return state.profile[k]===""||!isFinite(v)||v<st.min||v>st.max;
}
function obNumHint(k){
  const p=state.profile, m=p.height/100;
  if(obNumBad(k)){
    const st=obNumDef(k), v=+p[k];
    if(k==="age"&&isFinite(v)&&v>0&&v<18) return `<div class="warn">Life Maxxing ist erst ab 18.</div>`;
    if(k==="height") return `<div class="warn">Bitte in cm eingeben, z. B. 175 (${st.min}–${st.max} cm).</div>`;
    return `<div class="warn">Bitte einen Wert zwischen ${st.min} und ${st.max} ${st.unit} eingeben.</div>`;
  }
  if(k==="weight"){ const b=p.weight/(m*m); return `BMI <b>${de(b,1)}</b>`; }
  if(k==="target"){
    const b=p.target/(m*m), d=p.target-p.weight, min=obMinTarget();
    // Zu niedriges Ziel: klare Warnung statt still korrigieren
    if(+p.target<min) return `<div class="warn">⚠️ ${de(+p.target,+p.target%1?1:0)} kg ist zu wenig für deine Größe (BMI ${de(b,1)}). Das wäre Untergewicht und ungesund. Mindestens <b>${de(min,min%1?1:0)} kg</b>, die App stellt das beim Weiter ein.</div>`;
    if(p.goal==="lose"&&p.weight/(m*m)<18.5) return `<div class="warn">Dein BMI liegt im Untergewicht (${de(p.weight/(m*m),1)}). Abnehmen wird nicht empfohlen. Die App rechnet deshalb ohne Defizit. Besprich dein Ziel bitte mit Ärzt:in.</div>`;
    if(p.goal==="lose"&&+p.target===min) return `BMI <b>${de(b,1)}</b> · Das ist das niedrigste gesunde Ziel für deine Größe.`;
    // Gesundes Tempo: abnehmen ca. 0,5 % pro Woche, zunehmen ca. 0,25 kg pro Woche (Muskeln brauchen Zeit)
    // Abnehmen: Dauer aus dem echten Richtwert (goalWeeks). Ist kein Defizit möglich, keine Zeitangabe.
    const wk=Math.abs(d)<0.5?0:d<0?(p.goal==="lose"?(goalWeeks(+p.weight)||0):0):Math.ceil(Math.abs(d)/(p.sex==="w"?0.15:0.25));
    return `BMI <b>${de(b,1)}</b>${wk?` · ${d<0?"−":"+"}${de(Math.abs(d),1)} kg · ca. ${wk>=8?Math.round(wk/4.3)+" Monate":wk+" Wochen"}`:""}${targetHint(p.weight)?`<p class="sub mt-2">${targetHint(p.weight)}</p>`:""}`;
  }
  return "";
}
function obNumsHint(){ const b=OB_RANGE_KEYS.find(obNumBad); return obNumHint(b||"weight"); }   // erst die falsche Zahl erklären, sonst BMI
function obOpt(o, on, multi, act, k){
  return `<button class="ob-opt ${multi?"multi":""} ${on?"on":""}" aria-pressed="${!!on}" data-act="${act||"ob-pick"}" ${k?`data-k="${k}" `:""}data-v="${esc(o.v)}">
    ${o.e?`<span class="ob-e">${o.e}</span>`:""}
    <div class="grow"><b>${esc(o.l)}</b>${o.d?`<span>${esc(o.d)}</span>`:""}</div>
    <i class="ob-check">${on?"✓":""}</i></button>`;
}
function renderOnboard(){
  const S=obSteps();
  state.step=Math.max(0,Math.min(S.length-1,state.step||0));
  const st=S[state.step], p=state.profile;
  const pct=Math.round(state.step/(S.length-1)*100);
  let body="", can=true;
  if(st.kind==="adult"){
    body=`<div class="ob-opts">${obOpt({v:"1",l:"Ja, ich bin 18 oder älter",e:"✅"},p.adult,false,"ob-adult")}${obOpt({v:"0",l:"Nein",e:"✋"},state.obMinor,false,"ob-adult")}</div>
      ${state.obMinor?`<div class="warn">Life Maxxing ist erst ab 18.</div>`:""}`;
    can=!!p.adult;
  } else if(st.kind==="terms"){
    body=termsBody();
    can=termsOk();
  } else if(st.kind==="text"){
    body=`<input class="ob-text" data-act="input" data-k="${st.k}" value="${esc(p[st.k]||"")}" placeholder="Vorname (optional)" autocomplete="given-name" maxlength="30">`;
  } else if(st.kind==="num"){
    const v=p[st.k];
    body=`<div class="ob-num">
        <button class="ob-nb" data-act="ob-nudge" data-d="-${st.step}" aria-label="Weniger">−</button>
        <label class="ob-val"><input id="ob-in" data-act="ob-num" data-k="${st.k}" type="text" inputmode="decimal" autocomplete="off" aria-label="${st.q}" value="${numIn(v)}"><span>${st.unit}</span></label>
        <button class="ob-nb" data-act="ob-nudge" data-d="${st.step}" aria-label="Mehr">+</button>
      </div><div class="ob-hint" id="ob-hint">${obNumHint(st.k)}</div>`;
    can=!obNumBad(st.k);
  } else if(st.kind==="nums"){
    body=st.nums.map(k=>{ const n=obNumDef(k), l=esc(T(n.q)); return `<div class="ob-nrow"><b>${n.q}</b>
        <button class="ob-nb" data-act="ob-nudge" data-k="${k}" data-d="-${n.step}" aria-label="${l}: ${esc(T("Weniger"))}">−</button>
        <label class="ob-val"><input data-act="ob-num" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" aria-label="${n.q}" value="${numIn(p[k])}"><span>${n.unit}</span></label>
        <button class="ob-nb" data-act="ob-nudge" data-k="${k}" data-d="${n.step}" aria-label="${l}: ${esc(T("Mehr"))}">+</button></div>`; }).join("")+`<div class="ob-hint" id="ob-hint">${obNumsHint()}</div>`;
    can=!st.nums.some(obNumBad);
  } else if(st.kind==="single"||st.kind==="multi"){
    const cur=st.get(), multi=st.kind==="multi";
    body=`${multi?`<div class="ob-multi">${st.pick?`Bis zu ${st.pick} auswählen`:"Mehrere möglich"}</div>`:""}<div class="ob-opts ${st.two||st.opts.length>5?"two":""}">${st.opts.map(o=>obOpt(o, multi?(cur||[]).includes(o.v):cur===o.v, multi)).join("")}</div>`;
    if(st.note) body+=st.note();
    if(st.req) can=hasVal(cur);
    (st.more||[]).forEach(m=>{ const c=m.get(); if(m.req&&!hasVal(c)) can=false;
      body+=`<h2 class="ob-more">${m.q}</h2><div class="ob-opts two">${m.opts.map(o=>obOpt(o,c===o.v,false,"",m.id)).join("")}</div>`; });
  } else if(st.kind==="gym"){
    body=gymBody(p.prevApp);
  } else if(st.kind==="plan"){
    body=renderObPlan();
  }
  const foot = st.kind==="plan"
    ? `<button class="pill primary" data-act="ob-finish">Los geht's</button>`
    : st.kind==="gym"&&!ui.gymRes
    ? `<button class="pill primary" data-act="gym-pick">📂 Datei auswählen</button>
       <button class="pill skip" data-act="ob-next">Später machen</button>`
    : `<button class="pill primary" data-act="ob-next" ${can?"":"disabled"}>Weiter</button>
       ${st.opt?`<button class="pill skip" data-act="ob-skip">Abschnitt überspringen</button>`:""}`;
  return `<div class="screen ob">
    <div class="ob-top">
      <button class="ob-back" data-act="ob-back" aria-label="Zurück">‹</button>
      <div class="ob-prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3,pct)}%"></i></div>
      ${state.obRedo&&p.adult?`<button class="link" data-act="ob-close">Schließen</button>`:""}
    </div>
    <div class="scroll ob-body">
      ${st.kind==="plan"?"":`<div class="ob-sec">${st.sec}</div>`}
      <h1>${st.kind==="plan"&&p.name?`Dein Plan, ${esc(p.name)}`:st.q}</h1>
      ${st.sub?`<p class="sub">${st.sub}</p>`:""}
      ${body}
    </div>
    <div class="ob-foot">${foot}</div>
  </div>`;
}

// Was der Essens-Score für diese Person besonders beachtet
function persoTags(){
  const e=state.coach.answers.gesundheit||{}, out=[goalName()];
  if(e.stil&&!["Alles","Nichts Bestimmtes"].includes(e.stil)) out.push(e.stil==="Wenig Fleisch"?"Ausgewogen":e.stil);
  (e.meiden||[]).filter(x=>x!=="Nichts").forEach(x=>out.push(x==="Samenöle"?"Samenöle meiden":"Ohne "+x));   // „Ohne Samenöle“ klänge auf der Produktseite wie eine Zusage
  ((state.coach.answers.haut||{}).stoert||[]).filter(x=>x!=="Nichts Bestimmtes").slice(0,2).forEach(x=>out.push("Haut: "+x));
  (e.intol||[]).filter(x=>x!=="Nein, alles okay").forEach(x=>out.push("Ohne "+x));
  foodFocus().filter(x=>x!=="Nichts Bestimmtes"&&!(x==="Weniger Zucker"&&(e.meiden||[]).includes("Zucker"))).forEach(x=>out.push(x));
  return [...new Set(out)];
}
function fullBodyPlan(){
  return { id:"gk", name:"Ganzkörper", days:[
    planDay("gka","Ganzkörper A",[["bp_inc_smith",30],["pecdeck",25],["lat_machine",35],["row_machine",30],["legpress",60],["hip_machine",40],["leg_ext",25],["leg_curl",20],["leg_curl_seat",20],["latraise_cable",5],["tri_rope",15]]),
    planDay("gkb","Ganzkörper B",[["chest_press",30],["pecdeck",25],["ohp_machine",20],["lat_close",35],["row_cable",30],["legpress",60],["hip_machine",40],["leg_ext",25],["leg_curl_seat",20],["leg_curl",20],["preacher_machine",15],["cable_crunch",15]])
  ]};
}
// Startplan nur ersetzen, solange er automatisch angelegt und nie benutzt wurde
function obAutoPlan(){ return (!state.planPicked||state.planPicked==="none")&&plansFree(); }
// Tägliche Routine aus den Antworten
function buildRoutine(){
  const p=state.profile, A=state.coach.answers, e=A.gesundheit||{}, c=[];
  const area={haut:"Haut",haare:"Haare",schlaf:"Schlaf",aussehen:"Aussehen",gesundheit:"Gesundheit"};
  // Pro beantwortetem Thema genau ein Punkt, damit die Liste kurz bleibt
  ["schlaf","haut","aussehen","gesundheit","haare"].forEach(t=>{
    if(!Object.keys(A[t]||{}).length) return;
    // Haut-Frage im Ernährungsteil bekommt jeder: „Nichts Bestimmtes“ allein ist kein Grund für Skincare in der Routine
    if(t==="haut"&&!quizDone("haut")&&![].concat(A.haut.stoert||[]).some(x=>x!=="Nichts Bestimmtes")) return;
    const r=coachAdvice(t).routine; if(r) c.push({id:"ob-"+t, topic:t, title:r.title, detail:r.detail, product:null, area:area[t], fine:!!r.ok});
  });
  // „Gewohnheiten“ gewählt: die beiden einfachen Alltagspunkte dazu (fallen weg, wenn ein Coach-Punkt sie schon abdeckt)
  const hab=(p.areas||[]).includes("Gewohnheiten");
  if(p.trainFreq==="Gar nicht"||hab) c.push({id:"ob-bewegen", topic:"eigen", title:"10 Minuten bewegen", detail:"", product:null, area:hab?"Gewohnheiten":"Energie"});
  // Gleiche Zahl wie oben im Plan (eigener Wert oder der berechnete)
  if(!Object.keys(e).length||hab) c.push({id:"ob-wasser", topic:"eigen", title:`${p.waterManual?p.waterTarget:waterGoal()} Gläser Wasser trinken`, detail:"", product:null, area:"Gewohnheiten"});
  // Gewählte Bereiche und das Hauptziel zuerst (Energie = Schlaf + Ernährung, Haut-Ziel = Haut)
  const areas=(p.areas||[]).flatMap(a=>({"Körperpflege":["Aussehen"],"Ernährung":["Gesundheit"],Energie:["Schlaf","Gesundheit"]}[a]||[a]))
    .concat({skin:["Haut"],energy:["Schlaf","Gesundheit"],lose:["Aussehen"],muscle:["Aussehen"]}[p.goal]||[]);
  // Bereiche, in denen alles passt, ganz nach hinten
  const rank=x=>(x.fine?2:0)+(areas.includes(x.area)?0:1);
  c.sort((a,b)=>rank(a)-rank(b));
  const max={"5 Minuten":2,"15 Minuten":4,"30 Minuten oder mehr":6}[p.routineTime]||3, own=x=>x.topic==="eigen", L=noDupes(c);
  // Mehr Zeit angegeben: mit einfachen Punkten auffüllen, die noch kein Coach-Punkt abdeckt
  const txt=L.map(x=>own(x)?x.title:rShort(x)).join(" "), more=[["ob-licht","10 Minuten Tageslicht",/licht|raus/i],["ob-dehnen","5 Minuten dehnen",/dehnen/i],["ob-lesen","10 Minuten lesen",/lesen/i]].filter(x=>!x[2].test(txt)).map(([id,title])=>({id,topic:"eigen",title,detail:"",product:null,area:"Gewohnheiten"}));
  if(hab&&!L.some(own)&&more.length) L.push(more.shift());
  const fill={"15 Minuten":3,"30 Minuten oder mehr":4}[p.routineTime]||0; while(L.length<fill&&more.length) L.push(more.shift());
  let out=L.slice(0,max);
  // „Gewohnheiten“ gewählt: mindestens ein eigener Punkt bleibt in der gekürzten Liste
  if(hab&&!out.some(own)){ const k=L.find(own); if(k) out=out.slice(0,max-1).concat(k); }
  return out.map(({area,fine,...r})=>r);
}
function renderObPlan(){
  const p=state.profile, t=targets(), rt=buildRoutine();
  // Gleicher Vorschlag wie im Training-Tab (Häufigkeit aus dem Fragebogen bzw. Coach-Antworten)
  const plan = obAutoPlan() ? PLAN_INFO[suggestPlanId()].name : "Deine Pläne";
  const open = OB_TOPICS.filter(([t])=>!quizDone(t)).map(x=>x[1]);
  const stack = state.obDone||(state.ob||{}).sups ? state.stack : [];   // beim ersten Durchlauf ohne Antwort bleibt der Stack leer
  const sups = (stack.length?stack:recommendStack().map(r=>r.id)).map(id=>(SUPS.find(x=>x.id===id)||{}).name).filter(Boolean);
  return `<div class="obp-hero">
      ${showKcal()?`<div class="obp-k">${de(t.kcal)} kcal</div>`:""}
      <div class="obp-row"><div><b>${t.protein} g</b><span>Protein</span></div><div><b>${p.waterManual?p.waterTarget:waterGoal()}</b><span>Gläser</span></div><div><b>${de(p.stepGoal&&!p.stepAuto?p.stepGoal:stepGoalFor())}</b><span>Schritte</span></div></div>
      <div class="obp-mac">${t.carbs} g Kohlenhydrate · ${t.fat} g Fett</div>
    </div>
    ${safetyNote()}
    ${eatCard("obp")}
    <div class="card obp"><h3>⭐ Dein Score achtet auf</h3><div class="opts">${persoTags().map(x=>`<span class="chip">${esc(x)}</span>`).join("")}</div></div>
    <div class="card obp"><h3>✅ Routine</h3>${rt.map(r=>`<div class="obp-li">${esc(rLabel(r))}${(x=>x?`<span class="sub">${esc(x)}</span>`:"")(rSub(r))}</div>`).join("")}</div>
    ${open.length?`<p class="sub obp-note">Später im Coach: ${open.join(", ")}</p>`:""}
    <div class="obp-2">
      <div class="card obp"><h3>🏋️ Training</h3><p>${plan}</p></div>
      <div class="card obp"><h3>💊 ${stack.length?"Supplements":"Optional"}</h3><p>${sups.join(", ")}</p></div>
    </div>
    <p class="sub obp-note">Richtwerte, keine medizinische Beratung.</p>`;
}

// ---------- Aktionen ----------
function obGo(n){ const S=obSteps(); state.step=Math.max(0,Math.min(S.length-1,(state.step||0)+n)); save(); }
// mark=false (Zurück): nur voreingestellte Werte gelten nicht als Antwort, damit sie noch zu Geschlecht und Ziel passen
function obClampNum(k,mark){
  const st=obNumDef(k); if(!st) return;
  const p=state.profile; let v=+p[k]; if(!isFinite(v)||!v) v=st.min;
  p[k]=Math.max(st.min,Math.min(st.max,+v.toFixed(1))); if(mark!==false) obMark(k);
  if(k==="weight"&&!state.ob.target) p.target=obDefaultTarget();
}
function obPick(v,k){
  let st=obSteps()[state.step]; if(!st||!st.opts) return;
  if(k){ st=(st.more||[]).find(m=>m.id===k); if(!st) return; }
  if(st.kind==="multi"){ st.set(toggleMulti(st.get(),v,st.none,st.pick)); save(); return; }
  st.set(v); save();   // nur auswählen – weiter geht es erst mit "Weiter"
}
// Hinweise vor der Nutzung (Version hochzählen, wenn sich der Text wesentlich ändert – dann bestätigen alle neu)
const TERMS_V=2;
function termsOk(){ return (+state.profile.termsOk||0)>=TERMS_V; }
function termsBody(){
  const pt=(e,t)=>`<div class="terms-li"><span>${e}</span><p>${t}</p></div>`;
  return `<div class="terms">
      ${pt("📊","Alle Werte sind Richtwerte für gesunde Erwachsene. Keine medizinische Beratung.")}
      ${pt("🩺","Nicht geeignet bei Essstörungen, in Schwangerschaft oder Stillzeit. Bei Erkrankungen oder Medikamenten vorher ärztlich abklären.")}
      ${pt("🤝","Bei Essstörungen hilft ein Gespräch mit Ärzt:in oder einer Beratungsstelle.")}
      ${pt("🥜","Bei Allergien: Zutaten immer selbst auf der Packung prüfen, auch bei Rezepten und Vorschlägen.")}
      ${pt("✅","Du nutzt die Empfehlungen auf eigene Verantwortung.")}
    </div>
    <div class="ob-opts">${obOpt({v:"1",l:"Gelesen und verstanden",e:"👍"},termsOk(),false,"ob-terms")}</div>
    <p class="sub mt-3">Gewicht, Essen, Schlaf und Haut speichert die App nur auf diesem Gerät. <button class="link" data-act="open" data-type="privacy">Datenschutz</button></p>`;
}
// Für alle, die die App schon vorher eingerichtet haben: einmal bestätigen, dann geht es normal weiter
function renderTermsGate(){
  return `<div class="screen ob">
    <div class="scroll ob-body"><h1>Kurz vorab</h1>${termsBody()}</div>
    <div class="ob-foot"><button class="pill primary" data-act="terms-go" ${termsOk()?"":"disabled"}>Weiter</button></div>
  </div>`;
}
function obNext(){
  const st=obSteps()[state.step]; if(!st) return;
  if(st.kind==="adult"&&!state.profile.adult) return;
  if(st.kind==="terms"&&!termsOk()) return;
  if(st.kind==="adult"&&state.demoNext){ seedDemo(); toast("Beispieldaten geladen"); return; }   // kam über "Mit Beispieldaten ansehen"
  if(st.kind==="num"){ if(obNumBad(st.k)) return; obClampNum(st.k); }
  if(st.kind==="nums"){ if(st.nums.some(obNumBad)) return; st.nums.forEach(k=>obClampNum(k)); }
  if([st].concat(st.more||[]).some(x=>x.req&&!hasVal(x.get()))) return;
  if(st.id==="goal") obFixTarget();   // Gewicht geändert: Wunschgewicht prüfen, bevor es gleich gezeigt wird
  obGo(1);
}
function obNudge(d,k){
  const cur=obSteps()[state.step], st=cur&&(cur.kind==="num"?cur:cur.kind==="nums"&&cur.nums.includes(k)?obNumDef(k):null); if(!st) return;
  const p=state.profile, v=(+p[st.k]||st.min)+d;
  p[st.k]=Math.max(st.min,Math.min(st.max,+v.toFixed(1))); obMark(st.k);
  if(st.k==="weight"&&!state.ob.target) p.target=obDefaultTarget();
  save();
}
function obSkip(){
  const S=obSteps(), st=S[state.step]; if(!st||!st.opt) return;
  let i=state.step; while(i<S.length-1&&S[i].sec===st.sec) i++;
  state.step=i; save();
}
// Fragebogen vorzeitig geschlossen: unfertige oder unmögliche Zahlen (z. B. „1,65“ statt 165 cm) zurücknehmen,
// ein geändertes Gewicht wie eine Wiegung eintragen und die Ziele anpassen
function obRedoKeep(){
  const p=state.profile, o=state.obPrev||{};
  OB_RANGE_KEYS.forEach(k=>{ if(obNumBad(k)&&+o[k]>0) p[k]=+o[k]; else p[k]=+p[k]; });
  if(o.target!=null&&!(+p.target>=obMinTarget()&&+p.target<=200)) p.target=Math.max(obMinTarget(),+o.target||0);
  if((o.goal&&o.goal!==p.goal||o.weight!=null&&+p.weight!==+o.weight)&&+p.target===+o.target) obFixTarget();
  if(o.weight!=null&&Math.abs(p.weight-o.weight)>0.05) delete p.wPrev, state.weights=state.weights.filter(w=>w.date!==todayIso()).concat({date:todayIso(),kg:+p.weight}).sort((a,b)=>a.date<b.date?-1:1);
  delete state.obPrev; if(typeof autoGoals==="function") autoGoals();
}
function obBack(){
  const st=obSteps()[state.step];
  if(st&&st.kind==="num"&&!obNumBad(st.k)) obClampNum(st.k,false);
  if(st&&st.kind==="nums") st.nums.filter(k=>!obNumBad(k)).forEach(k=>obClampNum(k,false));
  // Fragebogen neu gemacht: am Anfang „Zurück“ schließt ihn (nicht zur Startseite mit „Beispieldaten“ – die würden alles ersetzen)
  if(!state.step&&state.obRedo&&!state.profile.adult) return;   // „unter 18“ angegeben: nicht zurück in die App
  if(!state.step&&state.obRedo){ obRedoKeep(); state.obRedo=false; state.onboarded=true; state.step=null; }
  else if(!state.step){ state.step=null; state.demoNext=false; } else obGo(-1);
  save();
}
function obFinish(){
  const p=state.profile; if(!p.adult) return;
  if(OB_RANGE_KEYS.some(obNumBad)){ const i=obSteps().findIndex(x=>x.id==="body"); if(i>=0){ state.step=i; save(); } return; }
  const first=!state.obDone;
  ["age","height","weight","target"].forEach(k=>obClampNum(k));
  if(!state.ob.target) p.target=obDefaultTarget();
  p.target=Math.max(obMinTarget(),p.target);
  if(!state.weights.length||Math.abs(lastWeight()-p.weight)>0.05)
    delete p.wPrev, state.weights=state.weights.filter(w=>w.date!==todayIso()).concat({date:todayIso(),kg:+p.weight}).sort((a,b)=>a.date<b.date?-1:1);
  if(!p.stepGoal||p.stepAuto){ p.stepGoal=stepGoalFor(); p.stepAuto=true; }
  if(!p.waterManual) p.waterTarget=waterGoal();
  // Routine: neu aus den Antworten, eigene Punkte bleiben erhalten
  // Ein Coach-Bereich, der schon in der Routine ist, bleibt derselbe Punkt (nicht doppelt, alte Haken zählen weiter)
  const old=state.coach.routine||[], fresh=buildRoutine().map(r=>{ const x=old.find(o=>r.topic==="eigen"?o.id===r.id&&o.own:o.topic===r.topic); return x?r.topic==="eigen"?x:{...r,id:x.id}:r; });
  const own=old.filter(r=>(r.own||!/^ob-|^u-s\d$/.test(r.id))&&!fresh.some(x=>x.id===r.id));
  state.coach.routine=fresh.concat(own); state.routineSeeded=true; if(!state.rStart) state.rStart=todayIso();
  if(obAutoPlan()) state.routines=[coachPlan(suggestPlanId())];
  if(first&&!state.ob.sups) state.stack=[];
  state.coach.skipped=OB_TOPICS.map(x=>x[0]).filter(t=>!quizDone(t));
  state.obDone=true; state.obRedo=false; delete state.obPrev; state.obMinor=false;
  state.onboarded=true; state.step=null; state.date=todayIso(); state.tab="heute";
  save(); toast("Alles auf dich eingestellt");
}
