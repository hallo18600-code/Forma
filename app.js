// Life Maxxing – Kern: Zustand, Speichern, Bewertung, Grund-Bausteine, Rendern, Events, Start.
// Wird als letzte Datei geladen.

function iso(d){
  const x = d instanceof Date ? d : new Date(d);
  return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");
}
function parseIso(s){ const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); }
// Ergebnis merken: wird für Kalender, Serien und Analysen sehr oft mit denselben Daten gerufen
const AD_CACHE=new Map();
function addDays(s,n){ const k=s+"|"+n; let r=AD_CACHE.get(k); if(r===undefined){ const d=parseIso(s); d.setDate(d.getDate()+n); r=iso(d); if(AD_CACHE.size>50000) AD_CACHE.clear(); AD_CACHE.set(k,r); } return r; }
function todayIso(){ return iso(new Date()); }
function weekday(s){ return ["So","Mo","Di","Mi","Do","Fr","Sa"][parseIso(s).getDay()]; }
function weekStart(s){ const d=parseIso(s); const off=(d.getDay()+6)%7; d.setDate(d.getDate()-off); return iso(d); }
// Datums- und Zahlenformate einmal anlegen und wiederverwenden (neu anlegen ist auf Handys spürbar langsam)
const FMT_CACHE=new Map();
function fmtD(d,o){ const k="d"+JSON.stringify(o); let f=FMT_CACHE.get(k); if(!f){ f=new Intl.DateTimeFormat(LOC,o); FMT_CACHE.set(k,f); } return f.format(d); }
function labelDate(s){
  const t=todayIso();
  if(s===t) return "Heute";
  if(s===addDays(t,-1)) return "Gestern";
  // Fast ein Jahr oder länger her: mit Jahr, sonst sehen zwei Einträge gleich aus
  return fmtD(parseIso(s),s<addDays(t,-300)?{day:"numeric", month:"short", year:"numeric"}:{weekday:"short", day:"numeric", month:"short"});
}
// Zusatz für Überschriften, wenn gerade nicht „Heute“ offen ist (damit nichts am falschen Tag landet)
function dayTag(){ return state.date===todayIso()?"":" · "+labelDate(state.date); }
function uid(){ return Math.random().toString(36).slice(2,9); }
function blankDay(){ return { meals:[], water:0, checks:{}, taken:{}, routine:{} }; }
function fresh(){
  return {
    onboarded:false, step:null, tab:"heute", date:todayIso(),
    profile:{ name:"", goal:"muscle", sex:"m", age:24, height:178, weight:76, activity:1.55, adult:false, target:74, reminders:true, health:false, calories:true, affiliates:true, fish:"wenig", waterTarget:8, theme:"system", restSec:90 },
    days:{}, weights:[], workouts:[], routines:defaultRoutines(), measures:[], stack:["crea","d3"], customs:[], customEx:[], exNotes:{}, skin:{}, hautPlan:false, coach:{answers:{}, routine:[], skipped:[]}, ob:{}
  };
}
const MAX_G=10000;   // mehr als 10 kg auf einmal ist ein Tippfehler
var loadBroken=false;
const bootHad=(()=>{ try{ return !!localStorage.getItem(KEY); }catch(e){ return true; } })();   // waren beim Start schon Daten da? (mirInit)
let state = load();
slimRoutine();
// Deutsche Tausenderpunkte („1.000“, „2.500,5“) in Zahlenfeldern: Punkte weg, sonst wäre „1.000“ = 1
// Englisch schreibt es umgekehrt: „1,500“ = tausendfünfhundert, „1.500“ = 1,5. „0.125“ bleibt 0,125
const DE_THOUS=LANG==="en"?/^\s*[1-9]\d{0,2}(?:,\d{3})+(?=\.\d*\s*$|\s*$)/:/^\s*[1-9]\d{0,2}(?:\.\d{3})+(?=,\d*\s*$|\s*$)/;
let ui = { modal:null, toast:null, scanMode:"text", query:"", addSlot:"breakfast", draftKg:76, portion:100, workout:null, rest:0, tick:null, wrange:"30", plan:null, planDay:0, exQuery:"", dash:null, cal:"month" };
try{ if(gymRemap()) save(); }catch(e){}   // früher importierte Übungen nachträglich erkennen

// Laufendes Training übersteht Neuladen und Schließen (Handys beenden Apps im Hintergrund oft von selbst).
// Es liegt getrennt vom übrigen Speicher und ist nicht in der Datensicherung.
// Genauso die Routine, die gerade bearbeitet wird (nur solange es ungespeicherte Änderungen gibt).
const LIVE_KEY="forma-live-v1", PLAN_KEY="forma-plan-v1"; let liveLast=null, liveSaved=0, planLast=null, planBack=false;
function liveSave(){
  try{ const q=ui.plan&&ui.planWas!==JSON.stringify(ui.plan)?JSON.stringify({plan:ui.plan,was:ui.planWas}):null;
    if(q!==planLast){ planLast=q; if(q) localStorage.setItem(PLAN_KEY,q); else localStorage.removeItem(PLAN_KEY); } }catch(e){}
  try{ const s=ui.workout?JSON.stringify(Object.assign({},ui.workout,{rest:ui.rest>0&&ui.restEnd||0})):null; if(s===liveLast) return; liveLast=s;
    if(s) localStorage.setItem(LIVE_KEY,s); else localStorage.removeItem(LIVE_KEY); }catch(e){}
}
function liveRestore(){
  try{
    const raw=localStorage.getItem(LIVE_KEY); if(!raw) return;
    const w=JSON.parse(raw), now=Date.now();
    if(!state.onboarded||!w||typeof w!=="object"||!Array.isArray(w.exercises)||!Number.isFinite(w.t0)||w.t0>now){ localStorage.removeItem(LIVE_KEY); return; }
    const c=x=>String(x==null?"":x).replace(/[^\w-]/g,""), num=(v,max)=>{ v=+v; return Number.isFinite(v)?Math.max(0,Math.min(max,v)):0; };
    const x={ name:String(w.name||"Training").replace(/[<>]/g,"").slice(0,80), t0:w.t0, routineId:w.routineId?c(w.routineId):null, dayId:w.dayId?c(w.dayId):undefined,
      exercises:w.exercises.filter(e=>e&&typeof e==="object"&&e.id!=null).map(e=>({id:c(e.id), sets:(Array.isArray(e.sets)?e.sets:[]).filter(s=>s&&typeof s==="object").map(s=>Object.assign({kg:num(s.kg,1000), reps:Math.round(num(s.reps,1000)), done:!!s.done},s.sec!=null?{sec:Math.round(num(s.sec,86400))}:{},s.w?{w:1}:{}))})) };
    if(Number.isFinite(w.tl)&&w.tl>=w.t0&&w.tl<=now) x.tl=w.tl;
    // Höchstens 12 Stunden alt: weitermachen. Älter: „Fertig“ wurde vergessen – erledigte Sätze speichern statt still verwerfen
    if(now-w.t0>12*3600e3){ x.tl=x.tl||x.t0+36e5; if(woStore(x)) liveSaved=x.t0; localStorage.removeItem(LIVE_KEY); return; }
    ui.workout=x; if(w.rest>now&&w.rest-now<=600e3){ ui.restEnd=w.rest; ui.rest=Math.ceil((w.rest-now)/1000); }
    startTick();
  }catch(e){ try{ localStorage.removeItem(LIVE_KEY); }catch(_){} }
}
function planRestore(){
  try{
    const raw=localStorage.getItem(PLAN_KEY); if(!raw) return;
    const x=JSON.parse(raw), r=x&&x.plan, O=v=>v&&typeof v==="object"&&!Array.isArray(v), A=Array.isArray;
    if(!state.onboarded||!O(r)||!A(r.days)||!r.days.every(d=>O(d)&&A(d.exercises)&&d.exercises.every(e=>O(e)&&e.id!=null&&A(e.sets)&&e.sets.every(O)))){ localStorage.removeItem(PLAN_KEY); return; }
    cleanIds({routines:[r]}); if(r.id&&!(state.routines||[]).some(y=>y.id===r.id)) r.id=null;   // Routine gibt es nicht mehr: als neue sichern
    ui.plan=r; ui.planWas=String(x.was||""); ui.planDel=false; planLast=raw; planBack=true;
  }catch(e){ try{ localStorage.removeItem(PLAN_KEY); }catch(_){} }
}
liveRestore(); planRestore();
// Wasser- und Schrittziel folgen Gewicht, Training und Ziel – solange sie nicht von Hand eingestellt wurden
function autoGoals(){ const p=state.profile; if(!state.obDone) return; if(!p.waterManual) p.waterTarget=waterGoal(); if(p.stepAuto) p.stepGoal=stepGoalFor(); }

function load(){
  try {
    const raw = localStorage.getItem(KEY);
    if(!raw) return fresh();
    const s=normalize(JSON.parse(raw)); if(s.onboarded&&!s.profile.adult){ s.onboarded=false; s.obRedo=true; s.step=0; }   // ohne bestätigtes Alter: erst die Altersfrage
    s.date=todayIso();   // App startet immer auf „Heute“ (sonst bleibt sie nach Mitternacht auf gestern)
    return s;
  } catch(e){
    // Nicht lesbar: Original aufheben, bevor der erste neue Eintrag es überschreibt
    try{ const raw=localStorage.getItem(KEY); if(raw&&raw.length>2){ localStorage.setItem(KEY+"-kaputt",raw); loadBroken=true; } }catch(_){}
    return fresh(); }
}
// Ergänzt fehlende Felder. Wirft einen Fehler, wenn die Daten kaputt sind.
function normalize(s){
    s.profile = Object.assign(fresh().profile, s.profile||{});
    s.days = s.days||{}; s.weights = s.weights||[]; s.workouts = s.workouts||[];
    // Ältere Pläne: Plank mit „30 Wdh.“ gespeichert → 30 Sekunden
    (Array.isArray(s.routines)?s.routines:[]).forEach(r=>(r&&r.days||[]).forEach(d=>(d&&d.exercises||[]).forEach(e=>{ if(e&&e.id==="plank") (e.sets||[]).forEach(st=>{ if(st&&st.reps>0&&!(st.sec>0)){ st.sec=st.reps; st.reps=0; } }); })));
    s.stack = s.stack||[]; s.customs = s.customs||[]; s.customEx = s.customEx||[]; s.exNotes = (s.exNotes&&typeof s.exNotes==="object"&&!Array.isArray(s.exNotes))?s.exNotes:{}; s.skin = s.skin||{}; s.coach = s.coach||{answers:{}, routine:[]}; s.coach.answers=s.coach.answers||{}; s.coach.routine=s.coach.routine||[]; s.coach.skipped=s.coach.skipped||[]; s.routines = normalizeRoutines(s.routines,(s.profile||{}).sex); s.measures = s.measures||[];
    { const D=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&iso(parseIso(x))===x, O=x=>x&&typeof x==="object"&&!Array.isArray(x), A=x=>Array.isArray(x)?x:[];
      // Kaputte Einträge (beschädigte oder fremde Datei) entfernen, sonst stürzen ganze Seiten ab
      s.weights=A(s.weights).filter(w=>O(w)&&D(w.date)&&Number.isFinite(+w.kg)&&+w.kg>0); s.measures=A(s.measures).filter(w=>O(w)&&D(w.date));
      s.workouts=A(s.workouts).filter(w=>O(w)&&D(w.date)); s.workouts.forEach(w=>{ if(w.id==null) w.id=uid(); w.name=String(w.name||"Training"); w.exercises=A(w.exercises).filter(e=>O(e)&&e.id!=null); w.exercises.forEach(e=>{ e.sets=A(e.sets).filter(O); }); });
      s.customs=A(s.customs); s.customEx=A(s.customEx).filter(x=>O(x)&&x.id!=null); s.stack=A(s.stack); }
    if(s.bk!=null&&!(typeof s.bk==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s.bk)&&s.bk<=todayIso()&&iso(parseIso(s.bk))===s.bk)) delete s.bk;   // Tag der letzten Sicherung
    if(s.bkSeen!=null&&!(typeof s.bkSeen==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s.bkSeen)&&s.bkSeen<=todayIso())) delete s.bkSeen;   // „Daten sichern“ weggetippt
    if(s.gymU!=null&&!(typeof s.gymU==="object"&&typeof s.gymU.d==="string"&&["ids","ex","on"].every(k=>Array.isArray(s.gymU[k])))) delete s.gymU;   // letzter Gym-Import (gymimport.js)
    s.hDel=(s.hDel&&typeof s.hDel==="object"&&!Array.isArray(s.hDel))?s.hDel:{};
    s.date = s.date || todayIso(); s.ob = s.ob||{}; migrateCoach(s);
    // Verlauf der Routine (coach.js): nur heile Einträge, sonst von vorn beginnen
    if(s.rLog!=null){ const D=x=>/^\d{4}-\d{2}-\d{2}$/.test(x); s.rLog=(Array.isArray(s.rLog)?s.rLog:[]).filter((x,i)=>x&&typeof x==="object"&&Array.isArray(x.r)&&Array.isArray(x.s)&&(i?D(x.d):x.d===""&&D(x.m)));
      s.rLog.forEach(x=>{ x.r=x.r.filter(r=>r&&typeof r==="object"&&r.id!=null).map(r=>({...r,id:String(r.id),topic:String(r.topic||"eigen")})); x.s=x.s.map(String); }); if(!s.rLog.length||s.rLog[0].d!=="") delete s.rLog; }
    s.wrap=(s.wrap&&typeof s.wrap==="object"&&!Array.isArray(s.wrap))?s.wrap:{};
    s.favs=Array.isArray(s.favs)?[...new Set(s.favs.filter(x=>typeof x==="string"&&x))]:[];
    s.dishes=Array.isArray(s.dishes)?s.dishes.filter(d=>d&&typeof d==="object"&&d.id!=null&&Array.isArray(d.items)).map(d=>({id:String(d.id),name:String(d.name||"Mahlzeit").slice(0,50),items:d.items.filter(m=>m&&m.id!=null&&m.portion>0)})):[];
    if(s.adapt!=null&&(typeof s.adapt!=="object"||s.adapt.ratio==null||s.adapt.ratio===""||!Number.isFinite(+s.adapt.ratio))) delete s.adapt;
    // Eigene Lebensmittel aus älteren Versionen: Zucker wurde nie abgefragt, „0“ war nur ein Platzhalter → als unbekannt führen (kein geschätzter Score)
    s.customs=s.customs.filter(c=>c&&typeof c==="object"&&c.id!=null);
    s.customs.forEach(c=>{ if(!c.type) c.type="custom"; c.name=String(c.name||"Lebensmittel"); ["kcal","protein","carbs","fat"].forEach(k=>{ c[k]=Number.isFinite(+c[k])?Math.max(0,+c[k]):0; }); ["sugar","fiber","salt","sat"].forEach(k=>{ if(c[k]!=null&&!Number.isFinite(+c[k])) delete c[k]; }); });
    s.customs.forEach(c=>{ if(c.type==="custom"&&!c.src&&!c.v&&c.sugar===0&&c.salt===undefined&&/^(c|q)-/.test(String(c.id))) delete c.sugar; });
    // Kaputte Tagebuch-Einträge (z. B. aus einer fremden Datei) entfernen, sonst stürzen Rechnungen ab
    Object.keys(s.days).forEach(k=>{ const d=s.days[k]; if(!d||typeof d!=="object"){ delete s.days[k]; return; } d.meals=Array.isArray(d.meals)?d.meals.filter(m=>m&&typeof m==="object"&&m.id!=null&&Number.isFinite(+m.portion)&&+m.portion>0):[];
      // Ohne Menge entstünde „NaN“, ohne Kennung ließe sich der Eintrag nicht bearbeiten, ohne Mahlzeit wäre er unsichtbar
      d.meals.forEach(m=>{ m.portion=Math.min(MAX_G,+m.portion); if(!m.uid) m.uid=uid(); if(!SLOTS.some(x=>x.id===m.slot)) m.slot="snack"; });
      ["steps","sleep","skin"].forEach(x=>{ if(d[x]!=null&&(typeof d[x]==="object"||!Number.isFinite(+d[x]))) delete d[x]; else if(typeof d[x]==="string") d[x]=+d[x]; });
      ["checks","taken","routine"].forEach(x=>{ if(!d[x]||typeof d[x]!=="object"||Array.isArray(d[x])) d[x]={}; }); if(!Number.isFinite(+d.water)||d.water<0) d.water=0; else d.water=+d.water; });
    return s;
}
var saveWarned=false;   // var: save() läuft schon beim Start (vor ui)
function save(){
  let ok=true; try{ rTrack(); }catch(e){}   // welche Routine-Punkte ab heute gelten (coach.js)
  try { localStorage.setItem(KEY, JSON.stringify(state)); saveWarned=false; }
  catch(e){ ok=false; if(!saveWarned){ saveWarned=true; setTimeout(()=>{ saveWarned=false; try{ toast("Nicht gespeichert: Speicher voll. Bitte Daten sichern (Profil → Daten exportieren)"); }catch(_){} },0); } }
  try { remSoon(); mirSoon(); } catch(e){}   // Store-App: Erinnerungen neu einplanen (erinnerungen.js), zweite Kopie der Daten schreiben
  return ok;
}
function day(s){ s=s||state.date; if(!state.days[s]) state.days[s]=blankDay(); return state.days[s]; }
function foods(){ return [...BASE_FOODS, ...state.customs]; }
function allItems(){ return [...foods(), ...CARE, ...SUPS]; }
// Kurzer Hinweis unten. Beim Ausblenden nur das Element entfernen (kein Neuaufbau, damit Tastatur und Eingaben bleiben).
// undo (optional): was „Rückgängig“ zurücknimmt – gehört immer genau zu dieser Meldung (nie zu einer früheren)
function toast(m,undo){
  ui.undo=undo||null;
  ui.toast=m; render(); clearTimeout(ui.toastT);
  ui.toastT=setTimeout(()=>{ if(ui.toast!==m) return; ui.toast=null; const t=document.querySelector("#app > .toast"); if(t){ t.classList.add("out"); setTimeout(()=>t.remove(),180); } }, ui.undo?5000:1600);
}
// Ein neues Blatt geht auf: eine alte Meldung (und ihr „Rückgängig“) gehört nicht mehr dazu
function clearToast(){ if(!ui.toast) return; clearTimeout(ui.toastT); ui.toast=null; ui.undo=null; }
// Gewicht fürs Wiegen: Wert dieses Tages, sonst der letzte davor
function weighDraft(){ const L=state.weights.filter(w=>w.date<=state.date); return +(L.length?L[L.length-1].kg:lastWeight())||76; }
function openModal(type, payload){ clearToast(); if(type==="weigh") ui.draftKg=weighDraft();
  // Woher ein Lebensmittel geöffnet wurde: Zurück führt wieder dorthin (Suche, Tages-Score, Coach …)
  ui.from=type!=="product"||!ui.modal?null:ui.modal.type==="product"?ui.from||null:{type:ui.modal.type,payload:ui.modal.payload};
  ui.modal={type, payload}; ui.quizEdit=null; ui.quizNow=[]; ui.amtOpen=false; ui.editUid=null; ui.amtFor=null; ui.altBack=null; ui.fillFor=null; ui.fixFor=null; ui.fixDraft=null; ui.fixWarn=null; ui.wJump=null; ui.gymAsk=false; render(); }
// Produkte mit unstimmigen Werten erst nach Prüfung eintragen: statt einzutragen die Produktseite öffnen
function implBlock(it){
  if(!it||typeof rImplausible!=="function"||!rImplausible(it).length) return false;
  openModal("product",it.id); toast("Bitte zuerst die Werte prüfen"); return true;
}
// Menge für einen Tagebuch-Eintrag: Gramm plus (falls gewählt) Einheit und Anzahl
// 0 oder leer eingegeben → null (nicht still 100 g eintragen)
function amtEntry(){
  if(ui.portion!=null&&!(+ui.portion>0)){ toast("Bitte Menge eingeben"); return null; }
  const g=Math.max(1,Math.min(MAX_G,Math.round(+ui.portion||100)));
  return ui.unit&&ui.unit!=="g"?{portion:g,u:ui.unit,q:ui.qty||1}:{portion:g};
}
// „Rückgängig“ für gerade Eingetragenes (Einträge und Wassergläser)
function addedUndo(uids,water){ return {date:state.date,uids,water:water||0}; }
// Blatt mit neuem Inhalt (gleiche Art): oben anfangen statt an der alten Rollposition
function sheetTop(){ const c=document.querySelector("#app > .sheet:not(.out) .sheet-card"); if(c) c.scrollTop=0; }
function closeModal(){ stopCam();
  if(ui.modal&&ui.modal.type==="wo-add"&&ui.woEdit){ ui.modal={type:"wo-edit"}; render(); return; }   // Übungsauswahl zu: zurück zum Bearbeiten
  if(ui.modal&&ui.modal.type==="ph-date") phPendingCancel(); ui.modal=null; ui.altBack=null; ui.fillFor=null; render(); }

// Richtwerte aus dem Fragebogen. Grundumsatz nach Mifflin-St Jeor, Alltag (ohne Sport) + Training getrennt.
// Gespeichert ist die Alltags-Stufe (1.3/1.4/1.55/1.7), gerechnet wird mit dem Faktor ohne Sport.
const PAL_ALLTAG={1.3:1.25,1.4:1.375,1.55:1.5,1.7:1.65};
function protPerKg(p){
  p=p||state.profile;
  const lifts=["Krafttraining","Beides"].includes(p.trainType)&&p.trainFreq&&p.trainFreq!=="Gar nicht";
  const want=((((state.coach||{}).answers||{}).aussehen||{}).ziel||[]).includes("Mehr Muskeln");   // gleicher Wert überall (Tagesziel, Coach)
  return p.goal==="lose"?(lifts?2.0:1.6):p.goal==="muscle"?1.8:lifts||want?1.6:1.3;
}
// Selbst angegebener Körperfettanteil (Fragebogen/Coach): 0 = schlank … 3 = hoch, null = nicht angegeben.
// Wichtig für muskulöse Menschen: Ihr BMI ist hoch, obwohl sie wenig Fett haben.
function kfaStated(){
  const a=((state.coach||{}).answers||{}).aussehen||{}, o=typeof kfaOpts==="function"?kfaOpts():[], i=o.indexOf(a.kfa);
  return i>=0&&i<4?i:null;
}
// Muskulös statt übergewichtig: KFA selbst als niedrig angegeben (Männer unter 18 %, Frauen unter 27 %)
function leanStated(){ const k=kfaStated(); return k!==null&&k<=1; }
// Abnehm-Tempo (Fragebogen/Richtwert): % Körpergewicht pro Woche und höchstes Defizit (Anteil vom Bedarf)
const PACES={slow:{pct:0.0025,cap:0.2,l:"Gemütlich",e:"🐢"},normal:{pct:0.005,cap:0.2,l:"Normal",e:"🚶"},fast:{pct:0.0075,cap:0.25,l:"Schnell",e:"🏃"},xfast:{pct:0.01,cap:0.3,l:"Sehr schnell",e:"⚡"}};
function paceOf(p){ return PACES[(p||state.profile).pace]||PACES.normal; }
// Mindestwert (Männer 1500, Frauen 1200) – darunter geht auch der eigene Wert nicht
function kcalFloor(p){ return (p||state.profile).sex==="m"?1500:1200; }
// Eigener Richtwert (auf eigene Verantwortung): nie unter dem Mindestwert, bei Untergewicht nie unter dem Bedarf
function ownKcal(rawKcal){
  const p=state.profile, v=Math.round(+p.kcalOwn||0); if(!p.kcalOwnOn||!v) return null;
  const m=(+p.height||175)/100, under=(+p.weight||70)/(m*m)<18.5;
  let lo=kcalFloor(p); if(under) lo=Math.max(lo, Math.round(tdeeFormula(p)*adaptRatio()/10)*10);
  return Math.max(lo, Math.min(6000, v));
}
function targets(raw){
  const p=state.profile, w=+p.weight||70, h=+p.height||175, m=h/100;
  // Verbrauch = Formel (tdeeFormula in bedarf.js) × gelernter Faktor aus Essen + Gewichtsverlauf (1 = reine Formel)
  const tdee=tdeeFormula(p)*adaptRatio();
  let kcal=tdee; const bmiNow=w/(m*m), lean=leanStated();
  // Abnehmen: ca. 0,5 % Körpergewicht pro Woche (1 kg Fett ≈ 7.700 kcal), höchstens 20 % unter Bedarf.
  // Bei Untergewicht (BMI < 18,5) KEIN Defizit, nur Halten – dazu zeigt safetyNote() eine Warnung.
  // Zielgewicht schon erreicht (oder darunter): kein Defizit mehr, nur Halten – safetyNote() sagt es
  const reached=p.goal==="lose"&&+p.target>0&&w<=+p.target;
  const pc=paceOf(p);
  if(p.goal==="lose"&&bmiNow>=18.5&&!reached) kcal-=Math.min(tdee*pc.cap, w*pc.pct*7700/7);
  // Muskeln: kleines Plus (ca. 10 %, 200–300 kcal), damit möglichst wenig Fett dazukommt.
  // Ab BMI 30 kein Plus (Muskelaufbau klappt dann auch beim Halten) – außer der KFA ist laut Angabe niedrig (z. B. Bodybuilder).
  if(p.goal==="muscle"&&(bmiNow<30||lean)) kcal+=Math.min(300,Math.max(200,tdee*0.1));
  // Mindestwert (Männer 1500, Frauen 1200) nur als Untergrenze fürs Defizit – nie über dem eigenen Bedarf,
  // sonst würde aus „Abnehmen“ ein Plus (z. B. bei sehr kleinen, leichten oder älteren Personen).
  const floor=p.sex==="m"?1500:1200;
  if(kcal<floor) kcal=Math.max(kcal, Math.min(floor, tdee));
  kcal=Math.round(kcal/10)*10;
  if(!raw){ const own=ownKcal(kcal); if(own) kcal=own; }
  // Protein je kg – bei hohem BMI aufs Gewicht bei BMI 25 bezogen (sonst unrealistisch hoch).
  // Ist der KFA laut Angabe niedrig, zählt das echte Gewicht (viel Muskelmasse braucht mehr Protein).
  const ref=lean?w:Math.min(w,25*m*m); let protein=Math.round(ref*protPerKg(p));
  // Fett nach Ernährungsform (fatShare in zuschnitt.js, Standard 28 %, mind. 0,8 g/kg), Carbs = der Rest. So ergeben die Makros genau die Kalorien.
  let fat=Math.round(Math.max(kcal*fatShare(p)/9, ref*0.8));
  { const cc=carbCap(kcal); if(cc!=null) fat=Math.max(fat,Math.round((kcal-protein*4-cc*4)/9)); }
  // Niedriger (eigener) Richtwert: Protein + Fett dürfen die Kalorien nicht sprengen. Erst Fett senken (mind. 0,6 g/kg), dann Protein (mind. 1,6 bzw. der normale Wert).
  const over=()=>protein*4+fat*9+200-kcal;   // 200 kcal = 50 g Kohlenhydrate bleiben frei
  if(over()>0) fat=Math.max(Math.round(ref*0.6), Math.floor((kcal-200-protein*4)/9));
  if(over()>0) protein=Math.max(Math.min(protein,Math.round(ref*1.2)), Math.floor((kcal-200-fat*9)/4));
  const carbs=Math.max(0,Math.round((kcal-protein*4-fat*9)/4));
  return { kcal, protein, carbs, fat };
}
// Training pro Woche (aus dem Fragebogen) → Einheiten im Schnitt
const TRAIN_PER_WEEK={"Gar nicht":0,"1–2× pro Woche":1.5,"3–4× pro Woche":3.5,"5× oder öfter":5.5};
// Je Einheit: [MET, Stunden]. Kraft ca. 60 Min. mit Pausen, Ausdauer ca. 45 Min.
const TRAIN_MET={"Krafttraining":[5,1],"Ausdauer":[7,0.75],"Beides":[6,1]};
// Mehrbedarf pro Tag durch Training, fest im Richtwert: (MET − 1, der Ruheumsatz ist schon drin) × kg × Stunden, auf 7 Tage verteilt
function trainKcal(p){ p=p||state.profile; const [met,hrs]=TRAIN_MET[p.trainType]||[5.5,0.75]; return Math.round((TRAIN_PER_WEEK[p.trainFreq]||0)*(+p.weight||70)*(met-1)*hrs/7); }
// Wasser (Gläser à 250 ml): ca. 28 ml je kg aus Getränken (der Rest kommt übers Essen) + ca. 0,5 l je Training.
// Wie beim Protein zählt bei hohem BMI das Gewicht bei BMI 25: Fettgewebe braucht kaum Wasser, 130 kg ergäben sonst 3,5 Liter
// (EFSA-Richtwert aus Getränken: rund 2,0 l Männer, 1,6 l Frauen).
function waterGoal(p){ p=p||state.profile; const w=+p.weight||70, m=(+p.height||175)/100, ml=28*(leanStated()?w:Math.min(w,25*m*m))+(TRAIN_PER_WEEK[p.trainFreq]||0)*500/7; return Math.max(6,Math.min(14,Math.round(ml/250))); }
// Schritte: nach Alltag, beim Abnehmen etwas mehr
const STEPS_BY_ACT={1.3:7000,1.4:8000,1.55:10000,1.7:12000};
function stepGoalFor(p){ p=p||state.profile; return Math.min(12000,(STEPS_BY_ACT[p.activity]||8000)+(p.goal==="lose"?2000:0)); }
// Wiegung eintragen oder ändern. Beim allerersten Eintrag das Gewicht davor merken: Wird er wieder gelöscht, gilt es wieder.
function weightPut(date,kg){
  const p=state.profile, more=state.weights.some(w=>w.date!==date), old=state.weights.find(w=>w.date===date);
  if(more) delete p.wPrev; else if(p.wPrev==null) p.wPrev=+p.weight;
  state.weights=state.weights.filter(w=>w.date!==date).concat(Object.assign({},old,{date,kg})).sort((a,b)=>a.date<b.date?-1:1);
  p.weight=lastWeight(); autoGoals();
}
// Neues Hauptziel (Profil und Coach gleich): Wunschgewicht in die falsche Richtung neu vorschlagen, eigener Richtwert und Zieldatum galten dem alten Ziel.
// Gibt true zurück, wenn dabei ein eigener Richtwert ausgeschaltet wurde
function goalSet(v){
  const p=state.profile, old=p.goal, own=ownKcal()!=null, w=+lastWeight(), t=+p.target; p.goal=v;
  if((v==="lose"&&t>=w)||(v==="muscle"&&t<=w)||v!==old&&!["lose","muscle"].includes(v)){ p.weight=w; p.target=obDefaultTarget(); }
  if(v!==old){ p.kcalOwnOn=false; delete p.goalDate; }
  autoGoals(); return own&&v!==old;
}
// Eintrag aus einer Liste nehmen, mit „Rückgängig“ in der Meldung
function cutUndo(L,i,msg){ const x=(L||[])[i]; if(!x) return; L.splice(i,1); toast(msg,{fn:()=>{ L.splice(Math.min(i,L.length),0,x); }}); }
// Zahlenfeld in „Körperdaten“ (Alter, Größe, Zielgewicht): nur gültige Werte übernehmen
function bodyNum(el){ const v=parseFloat(String(el.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",",".")); return v>=+el.dataset.min&&v<=+el.dataset.max?+v.toFixed(el.dataset.k==="target"?1:0):null; }
function lastWeight(){ return state.weights.length ? state.weights[state.weights.length-1].kg : state.profile.weight; }
function bmi(){ const m=state.profile.height/100; return +(lastWeight()/(m*m)).toFixed(1); }
function bmiLabel(v){ return v<18.5?"Untergewicht":v<25?"Normalbereich":v<30?"Übergewicht":"Adipositas"; }
// Gleicher Bereich wie bmiLabel („Normalbereich“, WHO: BMI 18,5–25), sonst widersprechen sich die Angaben auf einem Bildschirm
function weightSpan(){ const m=state.profile.height/100; return { low:Math.ceil(18.5*m*m), high:Math.floor(24.9*m*m) }; }
function goalName(){ return (GOALS.find(g=>g.id===state.profile.goal)||GOALS[0]).name; }
function showKcal(){ return state.profile.calories; }
// Rechte Spalte in Trefferlisten: Kalorien oder – wenn ausgeblendet – Eiweiß
function kcOrP(kc,pro){ return `<span class="ykc">${showKcal()?kc+" kcal":Math.round(pro||0)+" g Eiweiß"}</span>`; }
// Bewertungs-Texte mit Kalorien-Zahl („Sehr kalorienreich (539 kcal)“): Zahl weglassen, wenn Kalorien ausgeblendet sind
function noKc(t){ return showKcal()?t:String(t).replace(/^Nur \d+ kcal pro 100 g$/,"Wenig Kalorien").replace(/ \(\d+ kcal\)/,""); }
function kcalTxt(n){ return showKcal()? n+" kcal" : ""; }

function line(item, portion){
  const f = portion/100;
  return {
    kcal:Math.round((item.kcal||0)*f),
    protein:+((item.protein||0)*f).toFixed(1),
    carbs:+((item.carbs||0)*f).toFixed(1),
    fat:+((item.fat||0)*f).toFixed(1)
  };
}
function totals(s){
  const d = day(s);
  return d.meals.reduce((a,m)=>{
    const p=foods().find(x=>x.id===m.id);
    if(!p) return a;
    const l=line(p, m.portion);
    a.kcal+=l.kcal; a.protein+=l.protein; a.carbs+=l.carbs; a.fat+=l.fat;
    return a;
  }, {kcal:0, protein:0, carbs:0, fat:0});
}
function scoreClass(n){ return n==null?"s-none":n>=75?"s-good":n>=50?"s-mid":"s-bad"; }
// Score-Kästchen in Listen; ohne Score (Angaben fehlen in der Datenbank) ein Strich
function scoreChip(n){ return `<div class="score ${scoreClass(n)}">${n==null?"–":n}</div>`; }
function finish(parts){
  const raw=parts.reduce((a,x)=>a+x[1],0);
  const ps=parts.slice(1).filter(x=>x[1]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  return { score:Math.max(8,Math.min(98,Math.round(raw))), good:ps.filter(x=>x[1]>0).map(x=>x[0]).slice(0,3), bad:ps.filter(x=>x[1]<0).map(x=>x[0]).slice(0,3), reasons:[] };
}
// Erkennung am Produktnamen (Stichwörter). Nur ein Hinweis, keine Garantie.
const FOOD_KW={
  lak:{has:["milch","joghurt","jogurt","quark","kase","skyr","sahne","butter","rahm","schmand","mozzarella","pudding","kefir","molke","whey","feta","gouda","parmesan","cheese","cappuccino","=latte","=eis","pizza","lasagne","carbonara","pfannkuchen","eierkuchen","kaiserschmarrn","griessbrei","milchreis","nutella","schokolade","gratin","tiramisu","risotto","quiche","waffel","crepe","ricotta","mascarpone","chocolate"],not:["laktosefrei","lactosefrei","hafermilch","sojamilch","mandelmilch","kokosmilch","reismilch","vegan","erdnussbutter","kakaobutter","mandelbutter","leberkas","fleischkas"]},
  glu:{has:["brot","toast","nudel","pasta","spaghetti","penne","fusilli","lasagne","pizza","weizen","dinkel","roggen","gerste","couscous","bulgur","keks","kuchen","croissant","brezel","breze","semmel","schrippe","cracker","musli","granola","hafer","zwieback","waffel","muffin","baguette","wrap","gnocchi","maultasche","spatzle","knodel","paniert","seitan","=bier","malz","schnitzel","fischstabchen","nugget","backfisch","burger","sandwich","doner","durum","burrito","ramen","ravioli","tortellini","donut","griess","kaiserschmarrn","pfannkuchen","eierkuchen","brownie","salzstange","sojasauce","sojasosse","radler","frikadelle","cordon bleu","crepe","quiche","strudel","torte","grunkern","einkorn","emmer","triticale"],not:["glutenfrei","reiswaffel","maiswaffel","aufstrich","buchweizen","schmalz"]},
  nut:{has:["nuss","mandel","cashew","pistazie","pekan","macadamia","nutella","nougat","marzipan","praline","studentenfutter","trail mix","pesto","granola","musli","almond","hazelnut","walnut","peanut","pistach","pecan","noisette","nocciol","tahin","snickers","hanuta","toffif","rocher","giotto","knoppers","duplo","bueno"],not:["kokos","muskat","genuss"]},
  meat:{has:["fleisch","huhn","hahnchen","hendl","pute","truthahn","rind","schwein","kalb","lamm","salami","schinken","wurst","speck","bacon","hack","doner","kebab","gyros","chicken","beef","leberkas","frikadelle","bulette","schnitzel","steak","lachs","thunfisch","fisch","garnele","shrimp","krabbe","hering","makrele","sardine","forelle","kabeljau","surimi","gelatine","gummibar","gulasch","con carne","bolognese","carbonara","cevapcici","burger","currywurst","nugget","cordon bleu","lasagne"],not:["vegan","veggie","vegetar","fleischlos","flammkuchen"]},
  egg:{has:["=ei","=eier","eier","ruhrei","spiegelei","omelett","mayonnaise","=mayo","honig","pfannkuchen","eierkuchen","kaiserschmarrn","carbonara","tiramisu"],not:["vegan"]},
  caf:{has:["kaffee","espresso","cappuccino","cola","=latte","=energy","energydrink","=mate","matcha","schwarztee"],not:["entkoffeiniert","koffeinfrei"]}
};
const AL_KW={lak:"m",glu:"g",nut:"n",egg:"e"};
const AL_FREI={lak:/(laktosefrei|lactosefrei|lactose.?free|sans lactose|sin lactosa|senza lattosio|lactosevrij|laktosfri|laktosefri|laktoositon|bez laktozy|bez laktozy|sem lactose|laktozmentes)/,glu:/(glutenfrei|gluten.?free|sans gluten|sin gluten|senza glutine|glutenvrij|glutenfri|gluteeniton|bezglutenow|bez glutenu|sem gluten|glutenmentes)/,nut:/$^/,egg:/$^/};
function foodHas(item,kind){
  const h=NORM(item.name||""), kw=FOOD_KW[kind]; if(!h||!kw) return false;
  // Allergene laut Packung (Open Food Facts): zählen zusätzlich zum Namen, in jeder Sprache. Fehlt die Angabe, heißt das nicht „frei davon“.
  const al=AL_KW[kind]; if(al&&item.allg&&item.allg.includes(al)&&!AL_FREI[kind].test(h)) return true;
  if(kw.not.some(x=>h.includes(x))) return false;
  const words=h.split(/[^a-z0-9]+/);
  return kw.has.some(x=>x[0]==="="?words.includes(x.slice(1)):h.includes(x));
}
// Worauf der Score achtet, abgeleitet aus den Antworten. Score und Plan-Anzeige nutzen dieselbe Liste.
function foodFocus(){
  const A=state.coach.answers, e=A.gesundheit||{}, au=A.aussehen||{}, h=A.haut||{}, s=A.schlaf||{}, f=new Set(e.fokus||[]);
  if(e.trink==="Täglich"||e.energie==="Tief nach dem Essen") f.add("Weniger Zucker");
  if((au.abend||[]).includes("Salziges / Fast Food")||au.bloat==="Oft") f.add("Weniger Salz");
  if((e.huerde||[]).includes("Heißhunger")) f.add("Sättigung");
  if(s.kaffee==="Oft"||(s.ein&&s.ein!=="Geht schnell")) f.add("Koffein am Abend");
  if([].concat(h.stoert||[]).includes("Unreinheiten")&&state.profile.goal!=="skin"&&!(e.meiden||[]).includes("Zucker")) f.add("Zucker & Haut");
  return [...f];
}
const RED_MEAT=["rind","schwein","salami","wurst","schinken","speck","bacon","hack","doner","leberkas","steak","kalb","lamm"];
// scoreFood steht in bewertung.js
function scoreCare(item){
  const typ=skinType(), ok=(item.skin||[]).includes(typ), parts=[["Basis",70],[ok?"Passt zum Hauttyp":"Anderer Hauttyp",ok?12:-8]];
  if(item.fragrance) parts.push(["Duftstoffe",-12]);
  if(item.alcohol) parts.push(["Alkohol",-16]);
  if((item.actives||[]).includes("UV-Filter")) parts.push(["Lichtschutz",8]);
  const ha=state.coach.answers.haut||{}, act=item.actives||[];
  if(item.fragrance && ha.empf==="Ja") parts.push(["Du reagierst auf Duft",-10]);
  const FOC={"Unreinheiten":["Niacinamid","Azelainsäure","Salicylsäure","Zinkoxid"],"Glänzt / große Poren":["Niacinamid","Salicylsäure"],"Rötung":["Azelainsäure","Ceramides"],"Trockenheit":["Ceramides"],"Pigmentflecken":["Vitamin C","Azelainsäure","Niacinamid","UV-Filter"],"Wirkt stumpf":["Vitamin C","Niacinamid"],"Erste Fältchen":["Retinol","Vitamin C","UV-Filter"]}; const focus=[].concat(ha.stoert||[]).flatMap(x=>FOC[x]||[]);
  if(focus.some(x=>act.includes(x))) parts.push(["Passt zu deinem Fokus",8]);
  if((ha.bild==="Sensibel"||ha.empf==="Ja")&&(act.includes("Retinol")||act.includes("Salicylsäure"))) parts.push(["Langsam einschleichen, kann reizen",-6]);
  if(([].concat(ha.stoert||[]).includes("Rötung")||ha.bild==="Sensibel")&&item.alcohol) parts.push(["Alkohol reizt empfindliche Haut",-8]);
  if(ha.sonne&&ha.sonne!=="Täglich"&&act.includes("UV-Filter")) parts.push(["Du brauchst mehr Sonnenschutz",6]);
  return finish(parts);
}
// Proteinquellen, die zur Person passen (Ernährungsform, Unverträglichkeiten, was sie meiden will)
function proteinFoods(n){
  const e=(state.coach.answers||{}).gesundheit||{}, st=e.stil, intol=e.intol||[], mei=e.meiden||[];
  const vegan=st==="Vegan", veg=vegan||st==="Vegetarisch";
  const noDairy=vegan||mei.includes("Milchprodukte"), noSoy=mei.includes("Soja"), noNuts=intol.includes("Nüsse");
  const L=[], primal=st==="Primal", noRed=mei.includes("Rotes Fleisch");
  if(primal){ if(!noRed) L.push("Rindfleisch"); if(!intol.includes("Ei")) L.push("Eier"); }
  if(!noDairy) L.push(intol.includes("Laktose")?"laktosefreier Skyr":"Skyr");
  if(!vegan&&!primal&&!intol.includes("Ei")) L.push("Eier");
  if(!veg) L.push("Hähnchen"); if(!veg&&!intol.includes("Fisch")) L.push("Fisch");
  if(!noSoy&&!primal) L.push("Tofu");
  if(!primal) L.push("Linsen", "Kichererbsen");
  if(!noNuts&&!primal) L.push("Erdnüsse");
  // Schon hier übersetzen: die Liste wird in andere Sätze eingesetzt
  const x=L.slice(0,n||3).map(w=>LANG==="de"?w:tr(w).toLowerCase()), oder=({en:"or",fr:"ou",es:"o",it:"o",nl:"of"})[LANG]||"oder";
  return x.length>1?x.slice(0,-1).join(", ")+" "+oder+" "+x[x.length-1]:x[0];
}
// Realistische Dauer bis zum Wunschgewicht (in Wochen) aus dem eigenen Richtwert. null = nicht berechenbar.
function goalWeeks(wNow){
  const p=state.profile, w=+(wNow||lastWeight())||70, diff=(+p.target||w)-w;
  if(Math.abs(diff)<0.5) return null;
  let rate=0;   // kg pro Woche
  if(p.goal==="lose"&&diff<0) rate=Math.max(0,kcalFor("energy")-targets().kcal)*7/7700;
  else if(p.goal==="muscle"&&diff>0) rate=p.sex==="w"?0.15:0.25;   // realistischer Muskelaufbau, kein reines Fett
  if(rate<0.05) return null;
  return Math.max(4,Math.min(520,Math.ceil(Math.abs(diff)/rate)));
}
function safetyNote(){
  const p=state.profile, m=p.height/100, tb=p.target/(m*m), nb=(+p.weight||70)/(m*m), lose=p.goal==="lose", fl=kcalFloor(p), M=[];
  const reached=lose&&+p.target>0&&(+p.weight||0)<=+p.target;
  if(lose&&nb<18.5) M.push("Dein BMI liegt im Untergewicht ("+de(nb,1)+"). Abnehmen wird nicht empfohlen. Die App rechnet deshalb ohne Defizit. Besprich dein Ziel bitte mit Ärzt:in.");
  // Deutliches Untergewicht (BMI unter 17,5, auch Grenzwert in ICD-10 F50.0): bei jedem Ziel einmal ruhig ansprechen
  else if(nb<17.5) M.push("Dein BMI liegt deutlich im Untergewicht ("+de(nb,1)+"). Das kann viele Gründe haben. Lass es bitte ärztlich abklären.");
  else if(tb<18.5) M.push("Dein Zielgewicht liegt im Untergewicht (BMI "+de(tb,1)+"). Besprich so ein Ziel bitte mit Ärzt:in.");
  else if(reached) M.push("Zielgewicht erreicht – stark! Die App rechnet jetzt mit Halten. Ein neues Ziel kannst du im Profil setzen.");
  else {
    if(nb>=40) M.push(lose?"Bei einem BMI über 40 ("+de(nb,1)+") lass dein Abnehmen bitte ärztlich begleiten. Die Richtwerte hier sind nur ein Startpunkt.":"Bei einem BMI über 40 ("+de(nb,1)+") besprich Ernährung und Training bitte mit Ärzt:in. Die Richtwerte hier sind nur ein Startpunkt.");
    if(lose&&tdeeFormula(p)*adaptRatio()<=fl+20) M.push("Bei deinen Werten ist ein Kaloriendefizit nicht sinnvoll möglich. Die App rechnet deshalb mit Halten. Mehr Bewegung hilft trotzdem.");
    else if(lose){
      if(targets().kcal<=fl) M.push("Dein Richtwert liegt am Mindestwert. Nicht weiter darunter gehen.");
      if(p.pace==="xfast"&&!ownKcal()) M.push("Sehr schnelles Abnehmen ist nicht empfohlen. Es kann zu Muskelverlust, Müdigkeit und Nährstoffmangel führen. Besprich das am besten mit Ärzt:in.");
    }
  }
  return M.map(x=>`<div class="warn">${x}</div>`).join("");
}
function insight(){
  const t=targets(); let days=0,sum=0;
  for(let i=1;i<=7;i++){ const s=addDays(state.date,-i); if(state.days[s]&&state.days[s].meals.length){ days++; sum+=totals(s).protein; } }
  if(days<3) return "";
  const avg=Math.round(sum/days);
  const txt=t.protein-avg>10?`Protein im Schnitt ${avg} g, Richtwert ${t.protein} g. Mehr Protein: ${proteinFoods()}.`:`Protein im Schnitt ${avg} g, nah am Richtwert ${t.protein} g.`;
  return `<div class="insight"><b>Wochen-Check</b><span>${txt}</span></div>`;
}
// ---------- Supplements: Bewertung je Ziel (Muskeln, Abnehmen, Haut & Look, Energie) ----------
// Alle hier sind gute, verbreitete Supplements, deshalb hohe Grundwerte. Je Ziel und Profil wird angepasst.
// [Muskeln, Abnehmen, Haut & Look, Energie], dazu kurze Pros/Cons (keine Heilversprechen)
const SUP_RATE={
  crea:{g:[95,84,74,82], good:["Kreatin erhöht die körperliche Leistung bei Schnellkrafttraining im Rahmen kurzzeitiger intensiver Betätigung (ab 3 g täglich)","Eines der am besten untersuchten Supplements"], bad:["Wirkt nur bei täglicher Einnahme"]},
  whey:{g:[92,87,72,76], good:["Schnell viel Eiweiß, wenig Kalorien","Hilft, den Protein-Richtwert zu schaffen"], bad:["Echtes Essen bleibt die beste Eiweißquelle"]},
  d3:{g:[86,84,88,91], good:["Fehlt vielen bei wenig Sonne","Oktober bis März besonders sinnvoll","Trägt zu normalen Knochen, Muskelfunktion und Immunsystem bei"], bad:["Dosis nicht selbst hochdrehen"]},
  o3:{g:[88,88,95,90], good:["EPA und DHA tragen zu einer normalen Herzfunktion bei (ab 250 mg täglich)","DHA trägt zur Erhaltung einer normalen Gehirnfunktion bei (ab 250 mg DHA täglich)"], bad:[]},
  mg:{g:[86,80,78,88], good:["Trägt zu normaler Muskel- und Nervenfunktion bei","Trägt zur Verringerung von Müdigkeit bei"], bad:["Wirkung auf Schlaf kaum belegt"]},
  b12:{g:[76,76,78,82], good:["Trägt zu normalem Energiestoffwechsel und Nervensystem bei","Bei veganer Ernährung empfohlen"], bad:[]},
  col:{g:[76,72,86,70], good:["Zusätzliches Eiweiß"], bad:["Nutzen noch nicht sicher belegt","Schlaf, LSF und Essen wirken stärker"]},
  // Sonstige aus der Datenbank (Zink, Multivitamin, Vitamin C …)
  gen:{g:[76,76,80,80], good:["Kann Lücken in der Ernährung schließen"], bad:["Ersetzt keine ausgewogene Ernährung","Nicht über der Packungsdosis einnehmen"]}
};
function supScore(id,goal){
  const R=SUP_RATE[id]; if(!R) return {score:70,good:[],bad:[],why:""};
  const p=state.profile, g=goal||p.goal, gi=Math.max(0,["muscle","lose","skin","energy"].indexOf(g));
  const ea=state.coach.answers.gesundheit||{}, sa=state.coach.answers.schlaf||{}, vegan=ea.stil==="Vegan";
  // Fisch aus dem Tagebuch (14 Tage, ab 2× pro Woche), sonst Fragebogen
  let cdD=null; try{ cdD=coachData(); }catch(e){}
  const hasFish=cdD&&cdD.diet?cdD.diet.fishWk>=2:p.fish==="oft";
  // Protein aus dem 14-Tage-Schnitt (nicht „heute“: morgens wäre es sonst immer zu wenig). Ohne genug Einträge: neutral.
  const t=targets(); let cdP=null; try{ cdP=(coachData().protein||{}).v; }catch(e){}
  const lowProt=cdP!=null&&cdP<t.protein*0.8, protOk=cdP!=null&&!lowProt;
  const lifts=["Krafttraining","Beides"].includes(p.trainType)&&p.trainFreq&&p.trainFreq!=="Gar nicht";
  const winter=[9,10,11,0,1,2].includes(new Date().getMonth());
  let sc=R.g[gi]; const good=[...R.good], bad=[...R.bad]; let why="";
  if(id==="crea"&&lifts){ sc+=3; why="Passt zu deinem Krafttraining. Sehr gut untersucht."; }
  else if(id==="crea"&&p.trainFreq){ sc-=15; bad.unshift("Bringt vor allem etwas bei Krafttraining"); }
  const notes=[];
  if(id==="whey"&&vegan) notes.push("Enthält Milch – passt nicht zu deiner veganen Ernährung");
  else if(id==="whey"&&(ea.meiden||[]).includes("Milchprodukte")) notes.push("Milcheiweiß – du willst Milchprodukte meiden. Pflanzliches Proteinpulver passt besser");
  else if(id==="whey"&&(ea.intol||[]).includes("Laktose")) notes.push("Enthält Laktose – wenn, dann laktosefreies Isolat oder pflanzliches Pulver");
  if(id==="o3"&&(ea.intol||[]).includes("Fisch")) notes.push("Meist aus Fisch – bei Fischallergie nur Algenöl");
  if(id==="col"&&(vegan||ea.stil==="Vegetarisch")) notes.push("Kollagen ist tierisch – passt nicht zu deiner Ernährung");
  if(id==="whey"){
    const pimples=[].concat(((state.coach.answers||{}).haut||{}).stoert||[]).includes("Unreinheiten");
    if(g==="skin"){ sc=Math.min(sc,pimples?68:75); bad.unshift("Milcheiweiß kann bei manchen Unreinheiten fördern"); }   // für die Haut nur 70–75, bei Unreinheiten höchstens 68
    else { if(pimples){ sc-=6; bad.unshift("Milcheiweiß kann bei manchen Unreinheiten fördern"); }
      if(lowProt){ sc+=3; why=`Dein Protein liegt im Schnitt bei ${cdP} g, Richtwert ${t.protein} g.`; } else if(protOk){ sc-=15; bad.unshift("Dein Protein passt im Schnitt schon"); } }
  }
  if(id==="d3"&&winter){ sc+=3; why="Gerade jetzt (Oktober bis März) gibt es wenig Sonne."; }
  if(id==="o3"){ if(hasFish){ sc-=8; bad.unshift(cdD&&cdD.diet?"Laut Tagebuch isst du schon 2× pro Woche oder öfter Fisch":"Du isst schon oft Fisch"); } else { sc+=2; why="Du isst wenig Fisch."; } }
  if(id==="o3"&&(vegan||ea.stil==="Vegetarisch")){ why="Als Algenöl: rein pflanzlich, mit EPA und DHA."; }
  if(id==="mg"&&((cdD&&cdD.sleep&&cdD.sleep.short>=4)||(sa.ein&&sa.ein!=="Geht schnell"))){ sc+=3; why="Viele nehmen es abends."; }
  if(id==="b12"){ if(vegan){ sc=97; why="Vegan: B12 steckt fast nur in tierischen Lebensmitteln."; } else bad.push(ea.stil==="Vegetarisch"?"Mit Ei und Milch oft genug – Blutwert prüfen lassen":"Mit Fleisch, Ei und Milch meist genug"); }
  if(id==="col"){ sc=Math.min(sc,78); } if(id==="col"&&g==="skin") why="Viele nutzen es für die Haut. Ein Nutzen ist nicht sicher belegt.";
  return {score:Math.max(40,Math.min(99,Math.round(sc))), good, bad, notes, why:why||R.good[0]+"."};
}
function supAllGoals(id){ const o={}; ["muscle","lose","skin","energy"].forEach(g=>o[g]=supScore(id,g).score); return o; }
// Vorschlag: die 3 am besten passenden für dein Ziel und Profil
function recommendStack(){
  return SUPS.map(x=>({id:x.id,...supScore(x.id)})).filter(x=>!x.notes.length).sort((a,b)=>b.score-a.score).slice(0,3);
}
function scoreSup(item){
  const r=supScore(item.id);
  return { score:r.score, good:r.good, bad:r.bad, notes:r.notes, reasons:[r.why] };
}
function scored(item){
  if(item.type==="care") return scoreCare(item);
  if(item.type==="sup") return scoreSup(item);
  return scoreFood(item);
}
function taskOn(id, s){
  const d=day(s||state.date);
  if(id==="essen") return d.meals.length>0;
  if(id==="wasser") return d.water>=state.profile.waterTarget;
  if(id==="sups") return state.stack.length>0 && state.stack.every(x=>d.taken[x]);
  if(id==="sport") return state.workouts.some(w=>w.date===(s||state.date)) || !!d.checks.sport;
  return !!d.checks[id];
}
function syncAuto(s){
  const d=day(s);
  d.checks.essen = d.meals.length?1:0;
  d.checks.wasser = d.water>=state.profile.waterTarget?1:0;
  d.checks.sups = routineOn(SUPS_R,s) ? 1 : 0;
  d.checks.sport = state.workouts.some(w=>w.date===s) || d.checks.sport ? 1 : 0;
}

function de(v,d){ d=d||0; const k="n"+d; let f=FMT_CACHE.get(k); if(!f){ f=new Intl.NumberFormat(LOC,{minimumFractionDigits:d,maximumFractionDigits:d}); FMT_CACHE.set(k,f); } return f.format(Number(v||0)); }
// Zahl für Eingabefelder: Komma in allen Sprachen außer Englisch (12,5)
function numIn(v){ const t=String(v==null?"":v); return LANG==="en"?t:t.replace(".",","); }
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/'/g,"&#39;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
// Bestätigungswort fürs Löschen: deutsch oder in der eingestellten Sprache (die Oberfläche zeigt das übersetzte Wort)
function resetOk(v){ const x=String(v||"").trim().toUpperCase(); return x==="LÖSCHEN"||x===String(T("LÖSCHEN")).trim().toUpperCase(); }

function glyph(name){
  const d = {
    scale:"M4 8h16M7 8v10h10V8M9 12h6",
    flag:"M6 4v16M6 5h10l-2 3 2 3H6",
    target:"M12 12m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M12 12m-3 0a3 3 0 1 0 6 0",
    drop:"M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z",
    hair:"M8 5c2 6 2 8 0 14M12 4c2 6 2 9 0 15M16 5c2 6 2 8 0 14",
    body:"M12 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 21l1.5-6L8 11h8l-1.5 4L16 21",
    moon:"M16 4a8 8 0 1 0 4 12 6 6 0 0 1-4-12z",
    cap:"M8 8h8v8a4 4 0 0 1-8 0zM7 8h10",
    leaf:"M5 19C5 10 12 5 19 5 19 14 12 19 5 19zM8 16c2-2 5-5 8-8",
    bowl:"M5 10h14l-1.5 8H6.5zM8 10V8a4 4 0 0 1 8 0v2",
    fish:"M4 12c4-4 8-4 12-1 1 2 3 2 4 1-1 2-3 2-4 1-4 3-8 3-12-1z",
    egg:"M12 4c4 2 6 6 6 9a6 6 0 0 1-12 0c0-3 2-7 6-9z",
    bread:"M5 11c0-3 3-5 7-5s7 2 7 5v7H5zM5 13h14",
    cup:"M7 6h8v8a4 4 0 0 1-8 0zM15 8h2a2 2 0 0 1 0 4h-2"
  };
  const path = d[name] || d.leaf;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
}
function foodGlyph(id){
  const map = {skyr:"bowl",hafer:"bowl",banane:"leaf",ei:"egg",huhn:"leaf",reis:"bowl",salat:"leaf",lachs:"fish",brot:"bread",cola:"cup",riegel:"bread",pizza:"bread"};
  return glyph(map[id] || "bowl");
}
function icon(n){
  const d={
    heute:"M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z",
    coach:"M5 7h14M5 12h14M5 17h10",
    sport:"M6.5 6v12M17.5 6v12M3 9v6M21 9v6M6.5 12h11",
    verlauf:"M5 16l4-4 3 3 7-8",
    profil:"M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zM4 20a8 8 0 0 1 16 0"
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d[n]}"/></svg>`;
}
function tog(on){ return `<span class="tog ${on?"on":""}"><i></i></span>`; }
function mealGlyph(id, color){
  const p={
    breakfast:"M12 3v2M8 5.2l1.2 1.6M16 5.2l-1.2 1.6M6 14a6 6 0 0 1 12 0H6zM8 18h8",
    lunch:"M4 10h16v2a8 8 0 0 1-16 0zM8 6v4M12 5v5M16 6v4",
    dinner:"M5 4v10a3 3 0 0 0 3 3h0M19 4c-3 3-3 7 0 10M19 14v6",
    snack:"M12 3c4 3 6 6 6 9a6 6 0 1 1-12 0c0-3 2-6 6-9z"
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${p[id]}"/></svg>`;
}
function waterGlyph(){ return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M8 7h8l-1 12H9L8 7zM9 7c0-3 6-3 6 0"/></svg>`; }
function miniRing(pct, color){
  const C=2*Math.PI*20, off=C*(1-Math.min(1,Math.max(0,pct)));
  return `<svg class="mini" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" fill="none" stroke="${tc("track")}" stroke-width="3"/>
    <circle cx="22" cy="22" r="20" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" transform="rotate(-90 22 22)" stroke-dasharray="${C}" stroke-dashoffset="${off}"/></svg>`;
}
function ringSvg(pct){
  // Offener Bogen (drei Viertel, unten offen) statt geschlossenem Ring
  const C=2*Math.PI*46, A=C*0.75, v=A*Math.min(1,Math.max(0,pct));
  return `<svg viewBox="0 0 118 118"><circle cx="59" cy="59" r="46" fill="none" stroke="${tc("track")}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${A} ${C}"/>
    ${v>0?`<circle cx="59" cy="59" r="46" fill="none" stroke="${tc("accent")}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${v} ${C}"/>`:""}</svg>`;
}
function spark(arr){
  if(arr.length<2) return `<div class="sub">Noch zu wenig Punkte für eine Kurve.</div>`;
  const min=Math.min(...arr)-0.4, max=Math.max(...arr)+0.4;
  const w=320,h=64,p=6;
  const pts=arr.map((v,i)=>`${p+i*((w-2*p)/(arr.length-1))},${h-p-((v-min)/(max-min))*(h-2*p)}`).join(" ");
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline fill="none" stroke="${tc("accent")}" stroke-width="3" points="${pts}"/></svg>`;
}

// ---------- Darstellung: Hell / Dunkel / System ----------
// Farben stehen in styles.css. tc("accent") liest den aktuellen Wert, z. B. für SVG-Grafiken.
const darkMQ = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
let TC = {};
function tc(name){
  if(!(name in TC)) TC[name]=getComputedStyle(document.documentElement).getPropertyValue("--"+name).trim();
  return TC[name];
}
function applyTheme(){
  const t=state.profile.theme||"system";
  const dark=t==="dark"||(t==="system"&&!!darkMQ&&darkMQ.matches);
  document.documentElement.dataset.theme=dark?"dark":"light";
  TC={};
  if(typeof exThumbCache!=="undefined") Object.keys(exThumbCache).forEach(k=>delete exThumbCache[k]);
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute("content", tc("bg"));
}
if(darkMQ){
  const onSys=()=>{ if((state.profile.theme||"system")==="system"){ applyTheme(); render(); } };
  if(darkMQ.addEventListener) darkMQ.addEventListener("change", onSys); else if(darkMQ.addListener) darkMQ.addListener(onSys);
}

function renderApp(){
  if(ui.workout) return renderLive();
  if(ui.plan) return renderPlan();
  if(ui.dash) return renderDash();
  const views={heute:renderHeute, coach:renderCoach, sport:renderSport, verlauf:renderVerlauf, profil:renderProfil};
  return `<div class="screen">${(views[state.tab]||renderHeute)()}
    <div class="tabfade"></div><nav class="tabs">${[["heute","Tagebuch"],["coach","Coach"],["sport","Training"],["verlauf","Verlauf"],["profil","Profil"]].map(([id,l])=>`
      <button class="tab ${state.tab===id?"on":""}" data-act="tab" data-v="${id}" ${state.tab===id?`aria-current="page"`:""}>${icon(id)}${l}</button>`).join("")}
    </nav></div>`;
}
function renderDash(){
  const body=ui.dash==="meal"?renderMealPage():ui.dash==="routine"?renderRoutineDash():ui.dash==="calendar"?renderCalendar():ui.dash==="stats"?renderStats():ui.dash==="exercises"?renderExercises():ui.dash==="photos"?renderPhotos():renderMeasures();
  return `<div class="screen"><div class="scroll pad">${body}</div></div>`;
}

function dashSheet(id){ return ""; }
// Impressum + Datenschutz stehen in recht.js (gleicher Text wie auf den Webseiten)
// Sicherheitsabfrage vor "Alles löschen"
function resetSheet(){
  const ok=resetOk(ui.resetTxt);
  return `<h2>Wirklich alles löschen?</h2>
    <p class="sub">Das wird gelöscht und lässt sich nicht rückgängig machen:</p>
    <p><b>${state.weights.length} Wiegepunkte</b> · <b>${state.workouts.length} Trainings</b> · <b>${(n=>n+(n===1?" Tag":" Tage")+" mit Einträgen")(Object.keys(state.days).length)}</b></p>
    <p class="sub">Dazu dein Profil, deine Pläne und alle Fortschrittsfotos. Es gibt keine Kopie.</p>
    <p class="sub"><b>Tipp:</b> Sichere deine Daten vorher als Datei.</p>
    <button class="pill ghost w-full" data-act="backup">⬇️ Erst Daten sichern</button>
    <div class="gap"></div>
    <div class="field"><label for="reset-input">Zum Bestätigen <b>LÖSCHEN</b> eintippen</label></div>
    <input id="reset-input" class="reset-input" data-act="reset-type" value="${esc(ui.resetTxt||"")}" placeholder="LÖSCHEN" autocomplete="off" autocapitalize="characters" spellcheck="false">
    <div class="gap"></div>
    <button id="reset-go" class="pill danger" data-act="reset-go" ${ok?"":"disabled"}>Endgültig löschen</button>
    <div class="gap"></div>
    <button class="pill ghost w-full" data-act="close">Abbrechen</button>`;
}
// ---------- Datensicherung (eine Datei, gültiges JSON) ----------
// Erste Zeile: alle Daten. Danach eine Zeile je Fortschrittsfoto. So lässt sich die Datei Zeile für Zeile
// schreiben und lesen, ohne 100 Fotos gleichzeitig im Arbeitsspeicher zu halten. Alte Dateien (ohne Fotos) bleiben lesbar.
const BK_HEAD=/^\{"app":"Life Maxxing","version":2,/, BK_TEXT=20*1024*1024, BK_MAX=600*1024*1024;
function bkFile(parts,n){
  const head=JSON.stringify({ app:"Life Maxxing", version:2, exported:new Date().toISOString(), photoCount:n||0, data:state }).slice(0,-1)+',"photos":[\n';
  return new File([head].concat(parts||[],["]}\n"]),"life-maxxing-daten-"+todayIso()+".json",{type:"application/json"});
}
// Ohne Fotos geht es mit einem Tipp. Mit Fotos kommt erst ein Blatt: Die Datei braucht einen Moment, und Teilen klappt nur direkt nach einem Tipp.
function downloadBackup(){
  if(PH===null){ phLoad().then(downloadBackup); return; }
  const back=ui.modal&&["reset","import"].includes(ui.modal.type)?ui.modal.type:null;
  if(!(PH||[]).length&&!PH_ERR){ let f; try{ f=bkFile(); }catch(e){ toast("Export fehlgeschlagen"); return; } bkSend(f); return; }
  ui.bk={ph:!PH_ERR,back,file:null}; openModal("backup"); bkPrep();
}
async function bkPrep(){
  const B=ui.bk; if(!B) return; B.file=null; B.err=false; const run=B.run=(B.run||0)+1;
  try{ const P=B.ph?await phParts(()=>ui.bk!==B||B.run!==run):[]; if(ui.bk!==B||B.run!==run) return; B.file=bkFile(P,P.length); }
  catch(e){ if(ui.bk!==B||B.run!==run) return; B.err=true; }
  if(ui.modal&&ui.modal.type==="backup") render();
}
function bkSheet(){
  const B=ui.bk; if(!B) return ""; const n=(PH||[]).length;
  return `<h2>Daten sichern</h2>
    <p class="sub">${(n=>n+(n===1?" Tag":" Tage")+" mit Einträgen")(Object.keys(state.days).length)} · ${state.workouts.length} Trainings · ${state.weights.length} Wiegepunkte${B.ph?` · ${n===1?"1 Foto":n+" Fotos"}`:""}</p>
    ${n?`<div class="group mt-3"><button class="g-row" data-act="bk-ph" aria-pressed="${!!B.ph}"><div class="grow"><b>Fortschrittsfotos mitsichern</b></div>${tog(B.ph)}</button></div>`:""}
    ${PH_ERR||B.err?`<div class="warn">Die Fotos konnten nicht geladen werden. Sichere die Daten ohne Fotos.</div>`:""}
    <p class="sub mt-3">Die Datei ist nicht verschlüsselt. Bewahre sie so auf, dass nur du sie öffnen kannst.</p>
    <div class="gap"></div><button class="pill primary" data-act="bk-go" ${B.file?"":"disabled"}>${B.file||B.err?"Datei sichern":"Datei wird vorbereitet…"}</button>
    <div class="gap"></div><button class="pill ghost w-full" data-act="bk-back">Abbrechen</button>`;
}
// ---------- Store-App: zweite Kopie der Daten als Datei ----------
// iPhone und Android dürfen den Browser-Speicher einer App bei Platzmangel leeren. Deshalb liegt in der Store-App alles noch einmal als Datei
// im App-Ordner. Zwei Dateien im Wechsel: Bricht das Schreiben ab, ist die andere noch ganz. Ist der Speicher beim Start leer, kommt die neuere zurück.
const MIR=["daten-a.json","daten-b.json"]; let mirT=0, mirZeit=0, mirNext=0, mirRun=null, mirReady=false;
const mirFs=()=>natPlugins().Filesystem||null;
function mirSoon(){ if(!mirReady||!mirFs()) return; clearTimeout(mirT); mirT=setTimeout(mirWrite,1500); }
function mirWrite(){
  clearTimeout(mirT); mirT=0; const F=mirFs(); if(!mirReady||!F||!state.onboarded) return mirRun;
  const data=JSON.stringify({t:mirZeit=Math.max(Date.now(),mirZeit+1),state}), path=MIR[mirNext]; mirNext=1-mirNext;
  return mirRun=Promise.resolve(mirRun).then(()=>F.writeFile({path,directory:"DATA",data,encoding:"utf8"})).catch(()=>{});
}
async function mirRead(){
  const F=mirFs(), L=await Promise.all(MIR.map(async path=>{ try{ const x=JSON.parse((await F.readFile({path,directory:"DATA",encoding:"utf8"})).data); return x&&x.t>0&&x.state&&x.state.onboarded?x:null; }catch(e){ return null; } }));
  const i=L[0]&&(!L[1]||L[0].t>=L[1].t)?0:L[1]?1:-1; return i<0?null:{i,t:L[i].t,state:L[i].state};
}
// had: War beim Start etwas im Browser-Speicher? Dann gilt das und die Datei bleibt nur Reserve
async function mirInit(had){
  if(!mirFs()) return;
  const x=await mirRead(); if(x){ mirNext=1-x.i; mirZeit=x.t; }
  if(x&&!had&&!state.onboarded){ try{ state=normalize(x.state); state.date=todayIso(); mirReady=true; save(); applyTheme(); toast("Daten wiederhergestellt"); }catch(e){ state=fresh(); render(); } }
  mirReady=true; mirSoon(); try{ await phMirInit(); }catch(e){}
}
async function mirWipe(){ clearTimeout(mirT); const F=mirFs(); if(!F) return; try{ await mirRun; }catch(e){} for(const path of MIR) try{ await F.deleteFile({path,directory:"DATA"}); }catch(e){} }
// Store-App mit den Plugins @capacitor/filesystem und @capacitor/share: Datei über das Teilen-Menü des Handys weitergeben
// (Android kennt in der App kein Teilen aus dem Browser). false = Plugins fehlen, dann den Browser-Weg nehmen. Abbruch wirft einen Fehler.
function natPlugins(){ return istStoreApp()&&window.Capacitor.Plugins||{}; }
function natCancel(e){ return /cancel|abort/i.test(String(e&&(e.name+" "+e.message))); }
async function natShareFile(file){
  const P=natPlugins(); if(!P.Filesystem||!P.Share) return false;
  const o={path:file.name,directory:"CACHE"}; await P.Filesystem.writeFile(Object.assign({data:""},o));
  for(let i=0;i<file.size;i+=1500000) await P.Filesystem.appendFile(Object.assign({data:await phB64(file.slice(i,i+1500000))},o));
  const u=await P.Filesystem.getUri(o); await P.Share.share({files:[u.uri]}); return true;
}
// Handy: Teilen-Menü („In Dateien sichern“). Computer oder Teilen nicht möglich: herunterladen. Gemeldet wird nur, was wirklich passiert ist.
async function bkSend(file){
  const nat=istStoreApp();
  try{
    if(await natShareFile(file)){ bkDone("Daten gesichert"); return; }
    if(navigator.canShare&&navigator.canShare({files:[file]})&&(nat||matchMedia("(pointer:coarse)").matches)){
      try{ await navigator.share({files:[file]}); bkDone("Daten gesichert"); return; }
      catch(e){ if(e&&e.name==="AbortError") return; }   // abgebrochen: nichts melden. Sonst (Dateityp nicht erlaubt): herunterladen
    }
    if(nat){ toast("Sichern ist auf diesem Gerät nicht möglich"); return; }
    const a=document.createElement("a"); a.href=URL.createObjectURL(file); a.download=file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    bkDone("Datei wird heruntergeladen");
  }catch(e){ if(!natCancel(e)) toast("Export fehlgeschlagen"); }
}
function bkDone(msg){ state.bk=todayIso(); save(); if(ui.modal&&ui.modal.type==="backup") bkBack(); toast(msg); }
function bkBack(){ const b=ui.bk&&ui.bk.back; ui.bk=null; if(b) openModal(b); else ui.modal=null; }
// Datei auswählen lassen und einlesen
function pickImport(){
  const inp=document.createElement("input");
  inp.type="file"; inp.accept=".json,application/json"; inp.style.display="none";
  inp.addEventListener("change",async()=>{
    const f=inp.files&&inp.files[0]; inp.remove(); if(!f) return;
    if(f.size>BK_MAX){ toast("Datei ist zu groß"); return; }
    let r; try{ if(f.size>5e6) toast("Datei wird gelesen…"); r=await bkRead(f); }catch(e){ toast(e&&e.message==="big"?"Datei ist zu groß":"Datei konnte nicht gelesen werden"); return; }
    if(!r.data){ toast("Ungültige Datei – keine Life-Maxxing-Daten"); return; }
    ui.importData=r.data; ui.importPh=r.photos; ui.importLost=r.lost; ui.toast=null; openModal("import");
  });
  document.body.appendChild(inp); inp.click();
}
// Liest eine Sicherung: { data, photos:[{id,date,t,blob}], lost } – geprüft, aber noch nichts übernommen
async function bkRead(f){
  const R={data:null,photos:[],lost:0}, seen=new Set(), top=await f.slice(0,200).text();
  const add=x=>{ const p=R.photos.length<PH_IMAX?phCheck(x):null; if(!p){ R.lost++; return; } if(!seen.has(p.id)){ seen.add(p.id); R.photos.push(p); } };
  if(!BK_HEAD.test(top)){   // ältere oder von Hand geänderte Datei: am Stück
    if(f.size>BK_TEXT) throw new Error("big");
    const t=await f.text(); R.data=checkImport(t); if(!R.data) return R;
    try{ const P=JSON.parse(t).photos; (Array.isArray(P)?P:[]).forEach(add); }catch(e){}
  } else {
    let buf=[], size=0, n=0, end=false;
    const line=async()=>{ let t=await new Blob(buf).text(); buf=[]; size=0;
      if(!n++){ R.data=checkImport(t.endsWith(',"photos":[')?t+"]}":t); return; }
      t=t.trim().replace(/,$/,""); if(!t||t==="]}"){ end=end||t==="]}"; return; }
      let x=null; try{ x=JSON.parse(t); }catch(e){} add(x); };
    for(let o=0;o<f.size&&!end;o+=2097152){
      const a=new Uint8Array(await f.slice(o,o+2097152).arrayBuffer()); let s=0, i;
      while((i=a.indexOf(10,s))>=0){ buf.push(a.subarray(s,i)); await line(); s=i+1; if(n===1&&!R.data) return R; }
      if(s<a.length){ buf.push(a.subarray(s)); size+=a.length-s; if(size>BK_TEXT) throw new Error("big"); }
    }
    if(buf.length) await line(); if(!R.data) return R;
    const want=+(top.match(/"photoCount":(\d+)/)||[0,0])[1]; R.lost=Math.max(R.lost,want-R.photos.length);   // abgeschnittene Datei: fehlende Fotos nennen
  }
  const d=(top.match(/"exported": ?"(\d{4}-\d{2}-\d{2})/)||[])[1]; if(phDateOk(d)) R.data.bk=d;
  return R;
}
// Sicherung mit anderer Sprache: neu laden wie beim Umstellen der Sprache, sonst bliebe die App bis zum nächsten Start in der alten
function impDone(){ toast("Daten importiert"); if(langPick(state.profile.lang)!==LANG) setTimeout(()=>location.reload(),60); }
// Prüft die Datei. Gibt die Daten zurück oder null, wenn sie ungültig ist.
function checkImport(text){
  try{
    let d=JSON.parse(text);
    if(d&&(d.app==="Life Maxxing"||d.app==="Health Maxxing"||d.app==="FORMA")&&d.data) d=d.data;          // neues Format (auch alte Health-Maxxing- und FORMA-Dateien)
    const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
    if(!isObj(d)||!isObj(d.profile)) return null;
    if(d.days!=null&&!isObj(d.days)) return null;
    if(d.weights!=null&&!Array.isArray(d.weights)) return null;
    if(d.workouts!=null&&!Array.isArray(d.workouts)) return null;
    if((d.weights||[]).some(w=>!w||typeof w.date!=="string"||typeof w.kg!=="number")) return null;
    // Texte aus fremden Dateien dürfen kein HTML enthalten: < und > überall entfernen
    d=JSON.parse(JSON.stringify(d),(k,v)=>k==="__proto__"?undefined:typeof v==="string"?v.replace(/[<>]/g,""):v);
    // Tage nur mit echtem Datum als Schlüssel übernehmen (z. B. 2026-10-25)
    if(d.days) Object.keys(d.days).forEach(k=>{ if(!/^\d{4}-\d{2}-\d{2}$/.test(k)) delete d.days[k]; });
    return cleanNums(cleanIds(normalize(d)));  // wirft Fehler bei kaputten Daten
  }catch(e){ return null; }
}
// IDs aus fremden Dateien landen in HTML-Attributen: nur Buchstaben, Ziffern, - und _ erlauben
function cleanIds(d){
  const c=x=>x==null?x:String(x).replace(/[^\w-]/g,""), each=(a,f)=>(Array.isArray(a)?a:[]).forEach(x=>{ if(x&&typeof x==="object") f(x); });
  each(d.workouts,w=>{ w.id=c(w.id); each(w.exercises,e=>e.id=c(e.id)); });
  each(d.routines,r=>{ r.id=c(r.id); each(r.days,x=>{ x.id=c(x.id); each(x.exercises,e=>e.id=c(e.id)); }); });
  each(d.coach&&d.coach.routine,r=>{ r.id=c(r.id); r.topic=c(r.topic); }); each(d.rLog,x=>{ each(x.r,r=>{ r.id=c(r.id); r.topic=c(r.topic); }); x.s=x.s.map(c); });
  each(d.customs,x=>x.id=c(x.id)); each(d.customEx,x=>x.id=c(x.id)); d.stack=(d.stack||[]).map(c); d.favs=(d.favs||[]).map(c).filter(Boolean);
  each(d.dishes,x=>{ x.id=c(x.id); each(x.items,m=>{ m.id=c(m.id); if(m.u!=null) m.u=c(m.u); }); });
  Object.values(d.days||{}).forEach(day=>each(day&&day.meals,m=>{ m.uid=c(m.uid); m.id=c(m.id); }));
  return d;
}
// Zahlen und Auswahl-Werte aus fremden Dateien: nur echte Zahlen im erlaubten Bereich, wie bei der Eingabe in der App.
// Sonst ließen sich Mindest-Kalorien, Untergewichts-Schutz und Altersgrenze über eine bearbeitete Datei umgehen.
function cleanNums(d){
  const num=(v,lo,hi,def)=>{ v=v===""||v==null||typeof v==="boolean"||typeof v==="object"?NaN:+v; return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):def; };
  const set=(o,k,lo,hi,def)=>{ if(!o||o[k]===undefined) return; const v=num(o[k],lo,hi,def); if(v===undefined) delete o[k]; else o[k]=v; };
  const own=(o,k)=>typeof k==="string"&&Object.prototype.hasOwnProperty.call(o,k), arr=a=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==="object");
  const p=d.profile, f=fresh().profile;
  p.adult=p.adult===true&&num(p.age,0,200,0)>=18;   // unter 18 oder ohne Alter: erst wieder die Altersfrage
  p.name=String(p.name==null?"":p.name).slice(0,30);
  if(!["m","w"].includes(p.sex)) p.sex=f.sex; if(!GOALS.some(g=>g.id===p.goal)) p.goal=f.goal; if(!["light","dark","system"].includes(p.theme)) p.theme=f.theme;
  if(p.pace!==undefined&&!own(PACES,p.pace)) delete p.pace; if(p.lang!==undefined&&!own(LANGS,p.lang)) delete p.lang; if(p.land!==undefined&&!landOk(p.land)) delete p.land;
  set(p,"age",18,90,f.age); set(p,"height",140,220,f.height); set(p,"activity",1.2,1.9,f.activity); set(p,"waterTarget",4,14,f.waterTarget); set(p,"restSec",15,600,f.restSec); set(p,"stepGoal",1000,50000); set(p,"kcalOwn",kcalFloor(p),6000);
  d.weights=d.weights.filter(w=>w.kg>=35&&w.kg<=220).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  p.weight=d.weights.length?d.weights[d.weights.length-1].kg:num(p.weight,40,200,f.weight);   // gleiche Zahl wie im Verlauf (Untergewichts-Schutz rechnet damit)
  set(p,"wPrev",35,220);
  p.target=Math.max(Math.ceil(18.5*(p.height/100)**2*2)/2, num(p.target,35,220,p.weight));   // wie im Fragebogen: kein Ziel im Untergewicht
  // Freigaben gelten nur auf dem Gerät, auf dem sie erteilt wurden
  ["hsync","hsyncAt","hsyncErr","micOk"].forEach(k=>delete p[k]);
  arr(d.measures).forEach(m=>["chest","waist","arm","hip","thigh"].forEach(k=>set(m,k,0,300,0)));
  arr(d.workouts).forEach(w=>["min","seconds","volume","sets"].forEach(k=>set(w,k,0,1e7,0)));
  const sets=e=>arr(e.sets).forEach(s=>{ set(s,"kg",0,1000,0); set(s,"reps",0,1000,0); set(s,"sec",0,86400); });
  arr(d.workouts).forEach(w=>arr(w.exercises).forEach(sets)); arr(d.routines).forEach(r=>arr(r.days).forEach(x=>arr(x.exercises).forEach(sets)));
  const M=m=>{ m.portion=num(m.portion,0,10000,0); set(m,"q",0,50); };
  Object.values(d.days).forEach(x=>{ x.meals.forEach(M); set(x,"water",0,60,0); set(x,"steps",0,200000); if(x.sleep!=null) set(x,"sleep",0,14); if(x.skin!=null) set(x,"skin",1,10); });
  arr(d.dishes).forEach(x=>arr(x.items).forEach(M));
  d.customs.forEach(c=>{ if(c.kat!=null&&!/^(\?|[a-z]+)$/.test(String(c.kat))) delete c.kat; if(c.allg!=null&&!/^[efgmn]+$/.test(String(c.allg))) delete c.allg;
    ["kcal","protein","carbs","fat"].forEach(k=>{ c[k]=num(c[k],0,10000,0); });   // „Schnell hinzufügen“ speichert ganze Mahlzeiten, darf über 950 liegen
    ["sugar","fiber","salt","sat"].forEach(k=>set(c,k,0,100)); set(c,"nova",1,4); });
  return d;
}
function importSheet(){
  const d=ui.importData; if(!d) return "";
  const n=(x,f)=>`${x.weights.length} Wiegepunkte, ${x.workouts.length} Trainings, ${Object.keys(x.days).length} Tage${f?", "+(f===1?"1 Foto":f+" Fotos"):""}`;
  const pn=(ui.importPh||[]).length, ph=(PH||[]).length, lost=ui.importLost||0;
  // Neues Handy: Am Startbildschirm gibt es noch nichts zu ersetzen
  if(!state.onboarded&&!state.obDone&&!state.workouts.length&&!Object.keys(state.days).length&&!ph) return `<h2>Sicherung übernehmen?</h2>
    <p class="sub"><b>In der Datei:</b> ${n(d,pn)}</p>
    ${lost?`<div class="warn">${lost===1?"1 Foto in der Datei ist beschädigt und fehlt.":lost+" Fotos in der Datei sind beschädigt und fehlen."}</div>`:""}
    <div class="gap"></div>
    <button class="pill primary w-full" data-act="import-go">Übernehmen</button>
    <div class="gap"></div>
    <button class="pill ghost w-full" data-act="close">Abbrechen</button>`;
  return `<h2>Daten ersetzen?</h2>
    <p class="sub">Die Datei ist gültig.</p>
    <div class="gap"></div>
    <p class="sub"><b>In der Datei:</b> ${n(d,pn)}<br><b>Jetzt auf dem Gerät:</b> ${n(state,ph)}</p>
    ${lost?`<div class="warn">${lost===1?"1 Foto in der Datei ist beschädigt und fehlt.":lost+" Fotos in der Datei sind beschädigt und fehlen."}</div>`:""}
    <div class="gap"></div>
    <p class="sub">Deine aktuellen Daten werden komplett <b>ersetzt</b> und gehen verloren. Sichere sie vorher, wenn du sie behalten willst.${ph?" Fotos auf dem Gerät bleiben erhalten.":""}</p>
    <button class="pill ghost w-full" data-act="backup">⬇️ Aktuelle Daten erst exportieren</button>
    <div class="gap"></div>
    <button class="pill danger" data-act="import-go">Ja, Daten ersetzen</button>
    <div class="gap"></div>
    <button class="pill ghost w-full" data-act="close">Abbrechen</button>`;
}
function renderModal(){
  if(!ui.modal) return "";
  const {type,payload}=ui.modal;
  let inner="";
  if(type==="scan") inner=scanSheet();
  if(type==="product") inner=productSheet(payload);
  if(type==="area") inner=areaSheet(payload);
  if(type==="rarea") inner=routineSheet(payload);
  if(type==="land"){ const cur=land(), L=Object.keys(LAENDER).map(k=>[k,landName(k)]).sort((a,b)=>a[1].localeCompare(b[1],LOC)).concat([["welt",landName("welt")]]);
    inner=`<h2>Land für Lebensmittel</h2><p class="sub">Bestimmt, welche Markenprodukte du in der Suche findest. Der Barcode-Scan findet Produkte aus allen Ländern.</p><div class="group mt-3">${L.map(([k,n])=>`<button class="g-row" data-act="set-land" data-v="${k}" aria-pressed="${k===cur}"><div class="grow notr"><b>${esc(n)}</b></div>${k===cur?"✓":""}</button>`).join("")}</div>`; }
  if(type==="lang") inner=`<h2>Sprache</h2><div class="group mt-3">${Object.keys(LANGS).map(k=>`<button class="g-row" data-act="set-lang" data-v="${k}"><div class="grow notr"><b>${LANGS[k]}</b></div>${k===LANG?"✓":""}</button>`).join("")}</div>`;
  if(type==="details") inner=detailsSheet();
  if(type==="rem") inner=remSheet();
  if(type==="dayscore") inner=dayScoreSheet();
  if(type==="rueckblick") inner=rbSheet();
  if(type==="photo") inner=photoSheet(payload);
  if(type==="ph-add") inner=phAddSheet();
  if(type==="ph-date") inner=phDateSheet();
  if(type==="pref") inner=prefSheet(payload);
  else if(type==="rhythm") inner=rhythmSheet();
  if(type==="goal") inner=`<h2>Ziel</h2>${GOALS.map(g=>`<button class="choice ${state.profile.goal===g.id?"on":""}" data-act="set" data-k="goal" data-v="${g.id}"><b>${g.name}</b></button>`).join("")}<button class="pill primary" data-act="close">Fertig</button>`;
  if(type==="body") inner=`<h2>Körperdaten</h2>
    ${[["age","Alter",state.profile.age,18,90,1],["height","Größe cm",state.profile.height,140,220,1],["target","Zielgewicht",state.profile.target,obMinTarget(),200,0.5],["waterTarget","Wassergläser",state.profile.waterTarget,4,14,1]].map(([k,l,v,min,max,step])=>`<div class="field"><label ${k==="waterTarget"?"":`for="bd-${k}"`}>${l}</label><div class="stepper"><button class="plus" aria-label="${l}: weniger" data-act="nudge" data-k="${k}" data-d="-${step}" data-min="${min}" data-max="${max}">−</button>${k==="waterTarget"?`<b>${v}</b>`:`<input id="bd-${k}" class="st-in" data-act="body-num" data-k="${k}" data-min="${min}" data-max="${max}" type="text" inputmode="${k==="target"?"decimal":"numeric"}" autocomplete="off" value="${numIn(v)}">`}<button class="plus" aria-label="${l}: mehr" data-act="nudge" data-k="${k}" data-d="${step}" data-min="${min}" data-max="${max}">+</button></div>${k==="target"?`<p class="sub mt-2" id="tg-hint">${targetHint(lastWeight())}</p>`:""}</div>`).join("")}
    <div class="field"><label>Training pro Woche</label></div>
    <div class="opts">${[["Gar nicht","Gar nicht"],["1–2× pro Woche","1–2×"],["3–4× pro Woche","3–4×"],["5× oder öfter","5× +"]].map(([v,l])=>`<button class="chip ${state.profile.trainFreq===v?"on":""}" data-act="set" data-k="trainFreq" data-v="${v}">${l}</button>`).join("")}</div>
    ${!state.profile.trainFreq||state.profile.trainFreq==="Gar nicht"?"":`<div class="field"><label>Welches Training?</label></div>
    <div class="opts">${[["Krafttraining","Kraft"],["Ausdauer","Ausdauer"],["Beides","Beides"],["Weiß ich noch nicht","Weiß ich noch nicht"]].map(([v,l])=>`<button class="chip ${state.profile.trainType===v?"on":""}" data-act="set" data-k="trainType" data-v="${v}">${l}</button>`).join("")}</div>`}
    ${dietCtx().noFish?"":`<div class="field"><label>Fisch</label></div>
    <div class="opts">${[["wenig","Selten"],["oft","Oft"]].map(([v,l])=>`<button class="chip ${state.profile.fish===v?"on":""}" data-act="set" data-k="fish" data-v="${v}">${l}</button>`).join("")}</div>`}
    <div class="gap"></div><button class="pill primary" data-act="close">Fertig</button>`;
  if(type==="weigh") inner=weighSheet();
  if(type==="legal") inner=`<h2>Hinweise</h2><p class="sub">Nur für Erwachsene. Richtwerte, keine medizinische Beratung.</p><p class="sub">Die App ist kein Medizinprodukt. Sie dient nicht dazu, Krankheiten zu erkennen, zu behandeln, zu heilen oder zu verhindern. Bei Beschwerden bitte ärztlich abklären.</p><p class="sub">Supplements ersetzen kein Essen.</p><p class="sub">Nährwerte aus dem Bundeslebensmittelschlüssel 4.0 (Max Rubner-Institut, CC BY 4.0) und von Open Food Facts (© Open Food Facts-Mitwirkende, ODbL 1.0).</p><p class="sub">Deine Daten bleiben auf diesem Gerät.</p><p class="sub">Die Scores sind eine Einschätzung der App nach eigenen Regeln. Sie sind kein Test und kein Urteil über einzelne Marken.</p><button class="pill ghost w-full" data-act="open" data-type="quellen">Quellen ansehen</button><div class="gap"></div><button class="pill primary" data-act="close">OK</button>`;
  if(type==="privacy") inner=privacySheet(true,!!ui.privDe);
  if(type==="impressum") inner=impressumSheet();
  if(type==="stack") inner=stackSheet();
  if(type==="custom") inner=customSheet();
  if(type==="quick-edit") inner=quickEditSheet(payload);
  if(type==="ex"||type==="plan-ex") inner=exPicker(type==="plan-ex"?"plan":"live");
  if(type==="ex-swap"||type==="wo-add") inner=exPicker(type==="ex-swap"?"swap":"edit");
  if(type==="ex-menu") inner=exMenuSheet(payload);
  if(type==="wo-day") inner=woDaySheet(payload);
  if(type==="ex-hist") inner=exHist(payload);
  if(type==="wo-detail") inner=woDetail(payload);
  if(type==="wo-done") inner=woDoneSheet(payload);
  if(type==="m-edit") inner=measureSheet(payload);
  if(type==="goaldate"){ const gw=goalWeeks(), gd=state.profile.goalDate; inner=`<h2>Zieldatum</h2>${gd?`<p><b>${gd.split("-").reverse().join(".")}</b></p>`:""}<p class="sub">${gw?`Bei deinem Richtwert realistisch in ca. ${gw} Wochen. Nur eine Markierung.`:"Nur eine Markierung. Kein Countdown-Druck."}</p><div class="gap"></div><button class="pill primary" data-act="goal-weeks">In ${gw||8} Wochen</button>${gd?`<div class="gap"></div><button class="pill ghost w-full t-bad" data-act="goal-date-del">Datum löschen</button>`:""}<div class="gap"></div><button class="pill ghost w-full" data-act="close">${gd?"Schließen":"Später"}</button>`; }
  if(type==="steps") inner=stepsSheet();
  if(type==="entries") inner=`<h2>Einträge</h2><p class="sub">Tippe auf einen Eintrag, um ihn zu ändern oder zu löschen.</p>${state.weights.slice().reverse().map(w=>`<button class="row space li-btn" data-act="w-edit" data-v="${w.date}"><span>${labelDate(w.date)}</span><span><b>${de(w.kg,1)} kg</b> <span class="sub">›</span></span></button>`).join("")||"<p class=sub>Noch keine Waage.</p>"}<div class="gap"></div><button class="pill primary" data-act="open" data-type="weigh">Gewicht erfassen</button>`;
  if(type==="w-edit") inner=weightEditSheet(payload);
  if(type==="wo-edit") inner=woEditSheet();
  if(type==="wo-del") inner=woDelSheet(payload);
  if(type==="import") inner=importSheet();
  if(type==="gym") inner=gymSheet(payload);
  if(type==="ex-map") inner=exMapSheet(payload);
  if(type==="backup") inner=bkSheet();
  if(type==="reset") inner=resetSheet();
  if(type==="quellen") inner=quellenSheet();
  if(type==="dish") inner=dishSheet(payload);
  if(type==="rezepte") inner=rzSheet();
  if(type==="rezept") inner=rzDetail(payload);
  if(type==="rz-plan"){ if(ui.rzCtx) ui.rzCtx=null; inner=epSheet(); }
  if(type==="rz-einkauf") inner=epShopSheet();
  if(type==="rz-ich") inner=rzMeSheet();
  if(type==="rz-zutaten"){ ui.rzAll=false; inner=rzPickSheet(); }
  if(type==="dish-save") inner=dishSaveSheet();
  if(type==="broken") inner=`<h2>Daten nicht lesbar</h2><p class="sub">Deine gespeicherten Daten ließen sich nicht öffnen. Die App hat eine Kopie aufgehoben.</p><p class="sub">Sichere sie als Datei und schick sie an diese Adresse, dann können wir helfen: <b class="notr nw">${ANBIETER.mail}</b></p><p class="sub">Achtung: Darin stehen deine Einträge.</p><div class="gap"></div><button class="pill primary" data-act="broken-save">Kopie sichern</button><div class="gap"></div><button class="pill ghost w-full" data-act="close">Später</button>`;
  if(type==="micok") inner=`<h2>Spracheingabe</h2><p class="sub">Das Gesprochene verarbeitet die Spracherkennung deines Geräts oder Browsers, z. B. Apple oder Google, eventuell auch in den USA. Daraus können Angaben zu deiner Ernährung hervorgehen. Die App selbst speichert keine Aufnahme.</p><p class="sub">Freiwillig. Widerrufen kannst du jederzeit unter Profil → Datenschutz.</p><div class="gap"></div><button class="pill primary" data-act="mic-ok">Einverstanden</button><div class="gap"></div><button class="pill ghost w-full" data-act="mic-no">Lieber tippen</button>`;
  return `<div class="sheet ${type==="ex-map"?"top":""}" data-act="close"><div class="sheet-card" role="dialog" aria-modal="true" tabindex="-1" data-act="stop"><div class="grab"></div>${type==="scan"||type==="product"&&inner.includes('class="yhead"')?"":`<div class="sheet-xw"><button class="sheet-x" data-act="close" aria-label="Schließen">✕</button></div>`}${inner}</div></div>`;
}
// „Weniger Bewegung“ im System eingestellt?
function calm(){ return !!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches); }
// Beschriftungen für Screenreader an einer Stelle ergänzen: Auswahl-Knöpfe sagen, ob sie gewählt sind, Schalter sagen an/aus,
// reine Schmuck-Zeichen werden übersprungen, und unter einem offenen Fenster ist die Seite dahinter nicht erreichbar.
function a11y(root){
  root.querySelectorAll("button.chip[data-act],.seg button,button.choice,.pcard,.amt-seg button,.unit").forEach(b=>{ if(!b.hasAttribute("role")&&!b.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed",b.classList.contains("on")?"true":"false"); });
  root.querySelectorAll(".tog").forEach(t=>{ const b=t.closest("button"); if(b&&!b.hasAttribute("role")){ b.setAttribute("role","switch"); b.setAttribute("aria-checked",t.classList.contains("on")?"true":"false"); } });
  root.querySelectorAll(".bubble,.chev,.grab,.rt-ico,.tip-ico,.falt-emo,.falt-go,.exrow-go").forEach(x=>x.setAttribute("aria-hidden","true"));
  const sh=root.querySelector(":scope > .sheet"), ex=root.querySelector(":scope > .exi"), top=sh&&sh.classList.contains("top")?sh:ex||sh;
  if(top) [root.querySelector(":scope > .screen"),sh,ex].forEach(n=>{ if(n&&n!==top) n.inert=true; });
}
function render(){ try{ ensureRoutine(); }catch(e){} try{ adaptCheck(); }catch(e){} liveSave();
  const root=document.getElementById("app");
  const gate=state.onboarded&&(!termsOk()||ui.termsPending);
  let html = !state.onboarded ? (state.step==null ? renderWelcome() : renderOnboard()) : gate ? renderTermsGate() : renderApp();
  html += renderModal();
  if(state.onboarded) html += renderExInfo();
  if(state.onboarded&&!gate) html += wrLayer();
  if(ui.toast) html += `<div class="toast" role="status">${esc(ui.toast)}${ui.undo?` <button class="toast-undo" data-act="undo-meal">Rückgängig</button>`:""}</div>`;
  // Scroll-Positionen merken, damit ein Neuaufbau (Tipp, Toast, Timer) nicht nach oben springt
  // Jede Art von Scroll-Bereich einzeln merken (auch Übungs-Detailseite und Leisten zum Wischen)
  const SCR=[".scroll",".sheet-card",".exi-scroll",".units",".rz-chips"];
  const keep=SCR.map(q=>[...root.querySelectorAll(q)].map(n=>[n.scrollTop,n.scrollLeft]));
  const view=!state.onboarded?"ob:"+state.step:ui.workout?"w":ui.plan?"p":ui.dash?"d:"+ui.dash:"t:"+state.tab;
  const was=ui._view, had=!!ui._modal, same=was===view, exSame=ui._exi===(ui.exInfo&&ui.exInfo.id), mSame=ui._modal===(ui.modal&&ui.modal.type);
  // Rollposition einer Seite merken: Wer aus einer Unterseite (Mahlzeit, Kalender, Training …) zurückkommt, steht wieder an derselben Stelle
  ui._pos=ui._pos||{}; if(was&&!same) ui._pos[was]=keep[0][0]?keep[0][0][0]:0;
  // Fenster schließt: altes Fenster kurz behalten und nach unten hinausschieben (statt abrupt zu verschwinden)
  const gone=had&&!ui.modal&&!ui._noOut&&!calm()?root.querySelector(":scope > .sheet:not(.out)"):null, goneTop=gone?gone.firstElementChild.scrollTop:0; ui._noOut=false;
  ui._view=view; ui._exi=ui.exInfo&&ui.exInfo.id; ui._modal=ui.modal&&ui.modal.type;
  // Einblend-Animationen nur beim ersten Öffnen, nicht bei jedem Neuaufbau
  const seen=new Set([...root.querySelectorAll("[data-once]")].map(n=>n.dataset.once));
  // Fokus merken (Tastatur/Screenreader): nach dem Neuaufbau wieder auf denselben Knopf
  const fa=document.activeElement, fk=fa&&root.contains(fa)&&fa.dataset&&fa.dataset.act&&fa.tagName==="BUTTON"?JSON.stringify(fa.dataset):null, fi=fk?[...root.querySelectorAll("button[data-act]")].filter(n=>JSON.stringify(n.dataset)===fk).indexOf(fa):-1;
  if(gone) gone.remove();
  // Neuaufbau im Hintergrund (Fotos oder Datenbank fertig geladen), während jemand tippt: Eingetipptes und Cursor behalten.
  // Nicht bei Klicks (window.event): Dort leert die App Felder absichtlich, z. B. nach dem Speichern.
  const typed=same&&mSame&&!window.event?[...root.querySelectorAll("input[id],textarea[id]")].filter(n=>!/^(range|checkbox|radio|file)$/.test(n.type)&&(n.value!==n.defaultValue||n===fa)).map(n=>[n.id,n.value,n.defaultValue,n===fa,n===fa&&n.selectionStart]):[];
  root.innerHTML = html;
  typed.forEach(([id,v,d0,f,c])=>{ const n=document.getElementById(id); if(!n||n.defaultValue!==d0) return; if(n.value!==v) n.value=v; if(f) try{ n.focus({preventScroll:true}); if(c!=null) n.setSelectionRange(c,c); }catch(e){} });
  a11y(root);
  if(was&&!same){ const n=root.querySelector(".scroll"); if(n){ const y=/^(d:|w$|p$)/.test(was)&&view.startsWith("t:")?ui._pos[view]:0; if(y) n.scrollTop=y; else n.classList.add("enter"); } }
  if(ui.modal&&!had){ const s=root.querySelector(":scope > .sheet"); if(s) s.classList.add("in"); ui._opener=fk; }
  if(ui.toast&&ui.toast!==ui._toast){ const t=root.querySelector(":scope > .toast"); if(t) t.classList.add("in"); } ui._toast=ui.toast;
  if(gone){ gone.classList.remove("in"); gone.classList.add("out"); gone.inert=true; gone.setAttribute("aria-hidden","true"); root.append(gone); if(goneTop) gone.firstElementChild.scrollTop=goneTop; setTimeout(()=>gone.remove(),200); }
  if(fk){ const n=[...root.querySelectorAll("button[data-act]")].filter(x=>JSON.stringify(x.dataset)===fk)[Math.max(0,fi)]; if(n) try{ n.focus({preventScroll:true}); }catch(e){} }
  // Fenster zu: Fokus zurück auf den Knopf, der es geöffnet hat (Tastatur/Screenreader)
  if(had&&!ui.modal){ const o=ui._opener; ui._opener=null; if(o&&document.activeElement===document.body){ const n=[...root.querySelectorAll("button[data-act]")].find(x=>!x.closest(".sheet")&&JSON.stringify(x.dataset)===o); if(n) try{ n.focus({preventScroll:true}); }catch(e){} } }
  root.querySelectorAll("[data-once]").forEach(n=>{ if(seen.has(n.dataset.once)) n.style.animation="none"; });
  root.querySelectorAll('textarea[data-act="ex-note"]').forEach(noteGrow);   // Übungs-Notizen in voller Länge zeigen
  SCR.forEach((q,k)=>{
    if(q===".exi-scroll"?!exSame:q===".sheet-card"?!(same&&mSame):!same) return;
    // nur setzen, wenn wirklich gescrollt war (jedes Setzen erzwingt ein Neu-Layout)
    [...root.querySelectorAll(q)].forEach((n,i)=>{ const v=keep[k][i]; if(v&&(v[0]||v[1])){ if(v[0]) n.scrollTop=v[0]; if(v[1]) n.scrollLeft=v[1]; } });
  });
  if(ui.modal&&!mSame){ const c=root.querySelector(".sheet-card"); if(c&&!c.contains(document.activeElement)) try{ c.focus({preventScroll:true}); }catch(e){} }
  if(ui.exInfo) figKick();
  exAfterRender();
  histSync();
  wakeSync();
}
// Zurück-Taste (Android/Browser): schließt zuerst das offene Fenster bzw. die Detailseite statt die App zu verlassen
let histOpen=false, histIgnore=false;
// Nach einem Neuladen (z. B. mitten im Training) liegt noch unser Eintrag oben: übernehmen statt sofort zurückzuspringen.
// (Ein sofortiges history.back() lief asynchron gegen das neue pushState – „Fertig“ verließ danach die App.)
try{ if(history.state&&history.state.lm) histOpen=true; }catch(e){}
// history.back() läuft verzögert. Öffnet sich währenddessen schon das nächste Fenster, sprang Safari einen Schritt zu weit und verließ die App.
// Deshalb: erst zurückgehen, wenn eine halbe Sekunde nichts mehr offen ist, und bis dahin denselben Eintrag weiterbenutzen.
let histT=0;
const histWant=()=>!!(ui.modal||ui.exInfo||ui.wr||!state.onboarded&&state.step!=null||state.onboarded&&(ui.dash||ui.workout||ui.plan));
function histSync(){
  try{
    if(histWant()){ clearTimeout(histT); histT=0; if(!histOpen&&!histIgnore){ history.pushState({lm:1},""); histOpen=true; } }
    else if(histOpen&&!histT) histT=setTimeout(()=>{ histT=0; if(histWant()||!histOpen) return; histOpen=false; histIgnore=true; try{ history.back(); }catch(e){ histIgnore=false; } },500);
  }catch(e){}
}
document.addEventListener("keydown",e=>{ if(e.key!=="Escape") return; if(ui.exInfo&&!(ui.modal&&ui.modal.type==="ex-map")){ ui.exInfo=null; render(); } else if(ui.modal) closeModal(); });
window.addEventListener("popstate",()=>{
  if(histIgnore){ histIgnore=false; histSync(); return; }   // inzwischen wieder etwas offen? Dann neuen Eintrag anlegen
  if(!histOpen) return; histOpen=false;
  if(histT){ clearTimeout(histT); histT=0; return; }        // alles schon zu, nur der Eintrag lag noch da
  // Oberste Ebene zuerst: Übungs-Info liegt über der Übungsliste
  if(ui.wr){ ui.wr=null; render(); } else if(ui.exInfo){ ui.exInfo=null; render(); } else if(ui.modal){ if(!modalBack()) closeModal(); }
  else if(!state.onboarded&&state.step!=null){ if(state.step>0||state.obRedo) obBack(); else state.step=null; render(); }   // Fragebogen: eine Frage zurück statt die App zu verlassen
  else if(ui.dash){ ui.dash=null; render(); }
  else if(ui.plan){ render(); toast("Zum Verlassen ✕ tippen (ungespeicherte Änderungen gehen verloren)"); }
  else if(ui.workout){ render(); toast("Training läuft – mit ✕ abbrechen oder Fertig tippen"); }   // Training nicht per Zurück verlieren
});
// Android-App: Ohne diesen Empfänger beendet die Zurück-Taste die ganze App, auch mitten im Training.
// Offenes Fenster → schließen (gleicher Weg wie im Browser), anderer Reiter → Tagebuch, sonst App in den Hintergrund.
function natBack(){
  if(histOpen||histWant()){ if(histOpen) history.back(); else if(ui.modal){ if(!modalBack()) closeModal(); } return; }
  if(state.onboarded&&state.tab!=="heute"){ state.tab="heute"; render(); return; }
  const A=natPlugins().App; if(A&&A.minimizeApp) A.minimizeApp();
}
try{ const A=natPlugins().App; if(A&&A.addListener) A.addListener("backButton",natBack); }catch(e){}
function seedDemo(){
  state = fresh();
  state.onboarded=true; state.step=0;
  state.profile.name="Alex"; state.profile.adult=true; state.profile.goal="muscle"; state.obDone=true;
  Object.assign(state.profile,{trainFreq:"3–4× pro Woche", trainType:"Krafttraining", stepGoal:10000, areas:["Haut","Schlaf"], routineTime:"15 Minuten"});
  const t=todayIso();
  state.date=t;
  for(let i=6;i>=0;i--){
    const s=addDays(t,-i);
    const kg=+(76.8-i*0.12).toFixed(1);
    state.weights.push({date:s, kg});
    state.days[s]=blankDay();
    if(i>0){
      state.days[s].meals=[
        {uid:uid(), id:"skyr", portion:200, slot:"breakfast"},
        {uid:uid(), id:"hafer", portion:50, slot:"breakfast"},
        {uid:uid(), id:"huhn", portion:180, slot:"lunch"},
        {uid:uid(), id:"reis", portion:150, slot:"lunch"}
      ];
      state.days[s].water = i%2?8:5;
      state.days[s].checks={pflege:1, schlaf:i%2?1:0, sport:i%3===0?1:0};
      state.days[s].taken={crea:1, d3:i%2?1:0};
    }
  }
  ["Push","Pull","Beine","Push","Pull"].forEach((name,i)=>state.workouts.push({ id:uid(), date:addDays(t,-1-i*2), name:name, min:40, volume:2000+i*120, sets:9, exercises:[] }));
  state.profile.weight=lastWeight(); state.profile.waterTarget=waterGoal();
  state.profile.target=obDefaultTarget();   // Ziel passend zu „Muskeln aufbauen“ (nicht unter dem aktuellen Gewicht)
  save();
}

// Zurück-Taste in einem Fenster: erst eine Ebene zurück (Lebensmittel → Suche, Barcode → Suche, Rezept → alle Ideen), dann schließen
function modalBack(){
  const m=ui.modal;
  if(m.type==="product"){
    if(ui.altBack){ const b=ui.altBack; openModal("product",b.id); ui.editUid=b.editUid||null; ui.altBack=b.prev||null; render(); return true; }
    if(ui.editUid||!ui.from) return false;
    const f=ui.from; if(f.type==="scan") ui.scanView="list"; openModal(f.type,f.payload); return true;
  }
  if(m.type==="scan"&&ui.scanView&&ui.scanView!=="list"){ stopCam(); ui.scanView="list"; render(); return true; }
  if(m.type==="rz-einkauf"||m.type==="rezept"&&ui.rzCtx){ openModal("rz-plan"); return true; }
  if(["rezept","rz-zutaten","rz-ich"].includes(m.type)){ openModal("rezepte"); return true; }
  if(m.type==="backup"&&ui.bk&&ui.bk.back){ bkBack(); return true; }
  return false;
}
// Doppeltippen: Schließt der erste Tipp ein Fenster, darf der zweite nicht treffen, was darunter liegt (z. B. einen anderen Tab)
let tapLast=null;
function ghostTap(e,el){
  if(!e.isTrusted||!e.detail) return false;
  const p=tapLast, n={t:e.timeStamp,x:e.clientX,y:e.clientY,k:JSON.stringify(el.dataset),open:!!ui.modal+!!ui.dash};
  if(p&&n.t-p.t<350&&Math.abs(n.x-p.x)<24&&Math.abs(n.y-p.y)<24&&n.k!==p.k&&n.open<p.open) return true;   // nur wenn der erste Tipp etwas geschlossen hat
  tapLast=n; return false;
}
document.getElementById("app").addEventListener("click", e=>{
  const el=e.target.closest("[data-act]"); if(!el) return;
  const act=el.dataset.act;
  if(ghostTap(e,el)) return;
  if(act==="stop"){ e.stopPropagation(); return; }
  if((el.tagName==="INPUT"&&!["checkbox","radio","range","button"].includes(el.type))||el.tagName==="TEXTAREA") return;
  const p=state.profile;
  if(act.startsWith("wr-")&&wrAct(act,el)) return;
  if(act==="start-onboard"){ state.step=0; }
  else if(act==="skip-demo"){ if(state.obDone||state.workouts.length||state.weights.length>1) return;   // nie echte Daten durch Beispieldaten ersetzen
    if(p.adult){ seedDemo(); toast("Beispieldaten geladen"); } else { state.demoNext=true; state.step=0; save(); } }   // erst Altersfrage
  else if(act==="ob-adult"){ if(el.dataset.v==="1"){ p.adult=true; state.obMinor=false; } else { p.adult=false; state.obMinor=true; } save(); }
  else if(act==="ob-terms"){ const on=!termsOk(); p.termsOk=on?TERMS_V:0; p.termsAt=on?todayIso():undefined; if(state.onboarded) ui.termsPending=true; save(); }
  else if(act==="terms-go"){ if(termsOk()){ ui.termsPending=false; render(); } return; }
  else if(act==="ob-pick"){ obPick(el.dataset.v,el.dataset.k); }
  else if(act==="ob-next"){   // Doppeltipp auf „Weiter“ überspringt keine Frage (sonst gelten voreingestelltes Alter, Größe oder Gewicht ungesehen)
    const t=Date.now(); if(Math.abs(t-(ui.obAt||0))<350) return; ui.obAt=t; obNext(); }
  else if(act==="ob-back"){ obBack(); }
  else if(act==="ob-skip"){ obSkip(); }
  else if(act==="gym-pick"){ gymPickFile(); return; }
  else if(act==="gym-unit"){ const v=el.dataset.v==="1"; if(ui.gymRaw&&ui.gymRes&&!!ui.gymRes.lbs!==v) gymTake(ui.gymRaw,v); return; }
  else if(act==="gym-plan"){ if(gymPlanTake()) ui.gymPlanOk=true; }
  else if(act==="gym-undo"){ if(!ui.gymAsk) ui.gymAsk=true; else { ui.gymAsk=false; const n=gymUndo(); if(n){ toast(n===1?"1 Training entfernt":n+" Trainings entfernt"); return; } } }
  else if(act==="gym-app"){ ui.gymAsk=false; ui.gymPlanOk=false; ui.gymRes=null; ui.gymErr=false; openModal("gym", el.dataset.v); return; }
  else if(act==="ob-nudge"){ obNudge(+el.dataset.d,el.dataset.k); }
  else if(act==="ob-finish"){ obFinish(); }
  else if(act==="ob-close"){ if(!p.adult) return; obRedoKeep(); state.obRedo=false; state.onboarded=true; state.step=null; save(); }
  else if(act==="ob-redo"){ state.ob=Object.assign({},state.ob,{sex:1,goal:1,activity:1,fish:1,sups:1,target:1,weight:1,age:1,height:1}); state.obRedo=true; state.obPrev={age:p.age,height:p.height,weight:p.weight,target:p.target,goal:p.goal,own:!!p.kcalOwnOn,date:p.goalDate}; state.onboarded=false; state.step=Math.max(1,obSteps().findIndex(x=>x.id==="name")); ui.modal=null; save(); }
  else if(act==="set"){
    if(el.dataset.k==="goal"){ const off=goalSet(el.dataset.v); save(); if(off) toast(showKcal()?`Eigener Richtwert aus · Neuer Richtwert: ${de(targets().kcal)} kcal`:"Eigener Richtwert aus"); }
    else { p[el.dataset.k]=el.dataset.v; autoGoals(); save(); } }
  else if(act==="pref"){ prefSet(el.dataset.id,el.dataset.v); }
  else if(act==="rhythm"){ if(RHYTHM[el.dataset.v]){ state.profile.rhythm=el.dataset.v; SHARE_MEMO.k=""; save(); } }
  else if(act==="set-num"){ p[el.dataset.k]=parseFloat(el.dataset.v); save(); }
  else if(act==="set-bool"){ p.adult=true; save(); }
  else if(act==="nudge"){ if(el.dataset.k==="waterTarget") p.waterManual=true; p[el.dataset.k]=Math.min(+el.dataset.max, Math.max(+el.dataset.min, +(p[el.dataset.k]+ +el.dataset.d).toFixed(1)));
    if(el.dataset.k==="height") { p.target=Math.max(obMinTarget(),+p.target); autoGoals(); }   // größer → Zielgewicht nicht im Untergewicht lassen
    save(); }
  else if(act==="tab"){
    // Aktiven Tab nochmal antippen: nach oben scrollen (wie in iOS-Apps)
    if(state.tab===el.dataset.v&&!ui.modal){ const s=document.querySelector("#app .scroll"); if(s&&s.scrollTop>0){ s.scrollTo({top:0,behavior:calm()?"auto":"smooth"}); return; } }
    state.tab=el.dataset.v; ui.modal=null; save(); }
  else if(act==="shift"){ const next=addDays(state.date, +el.dataset.d); if(next<=todayIso()){ state.date=next; save(); } }
  else if(act==="today"){ state.date=todayIso(); save(); }
  else if(act==="pick-day"){ const v=el.dataset.v; if(/^\d{4}-\d{2}-\d{2}$/.test(v||"")&&v<=todayIso()){ state.date=v; save(); } }
  else if(act==="dash"){ ui.dash=el.dataset.id; ui.modal=null; }
  else if(act==="open"){
    if(el.dataset.slot) ui.addSlot=el.dataset.slot;
    if(el.dataset.type==="rezepte"&&!el.dataset.keep){ ui.rzSlot=rzNextSlot(); ui.rzMore=false; ui.rzF=null; ui.rzRate=false; state.date=todayIso(); const f=el.dataset.f; ui.rzAll=!!f; if(f&&RZ_FILTER[f]){ const has=s=>rzList(s).L.some(RZ_FILTER[f][1]); if(!has(ui.rzSlot)) ui.rzSlot=["dinner","lunch"].find(has)||ui.rzSlot; if(has(ui.rzSlot)) ui.rzF=[f]; } }
    if(el.dataset.type==="rezept"){ ui.rzP=1; ui.rzEd=null; ui.rzRate=false; ui.rzCtx=el.dataset.pd?{d:el.dataset.pd,s:el.dataset.ps}:null; }
    if(el.dataset.type==="rz-zutaten") ui.rzPick=el.dataset.pick||"have";
    if(el.dataset.type==="rz-plan"&&!el.dataset.keep){ state.date=todayIso(); ui.epNew=false; if(el.dataset.today) ui.epD=todayIso(); }
    if(el.dataset.type==="rueckblick"){ ui.rb={mode:"w",off:Math.min(0,+el.dataset.off||0)}; ui.rbImg=null; }
    if(el.dataset.type==="weigh"&&state.tab==="profil") state.date=todayIso();   // aus dem Profil immer heute, nicht der zuletzt angesehene Tag
    if(el.dataset.type==="gym"){ ui.gymRes=null; ui.gymErr=false; }
    if(el.dataset.type==="scan"){ ui.query=""; ui.scanView="list"; ui.scanTab="alle"; }
    if(el.dataset.type==="custom") ui.addSlot=rzNextSlot();   // von „Heute“ aus: passende Mahlzeit vorwählen (umstellbar)
    if(el.dataset.type==="scan"||el.dataset.type==="custom") ui.fDraft=null;
    if(el.dataset.type==="product") ensureDb(el.dataset.id); openModal(el.dataset.type, el.dataset.id); return;
  }
  else if(act==="close"){
    // Tipp auf den Hintergrund: ein halb ausgefülltes Formular federt nur kurz (✕ und „Abbrechen“ schließen weiter)
    const c=el.classList.contains("sheet")&&el.firstElementChild;
    if(c&&formDirty(c)){ if(!calm()&&c.animate) c.animate([{transform:"none"},{transform:"translateY(10px)"},{transform:"none"}],{duration:220,easing:"ease-out"}); return; }
    closeModal(); return; }
  else if(act==="scan-view"){ stopCam(); ui.scanView=el.dataset.v; ui.camMsg=""; if(el.dataset.v==="barcode") camAuto(); if(el.dataset.v==="ai"){ aiParse(); setTimeout(()=>{ const t=document.getElementById("ai-text"); if(t&&!t.value) t.focus(); },60); } }
  else if(act==="cam-start"){ startCam(); return; }
  else if(act==="bc-lookup"){ const i=document.getElementById("bc-input"); bcLookup(i&&i.value); return; }
  else if(act==="more-go"){ ui.fDraft=null; const v=el.dataset.v; if(v==="quick") ui.scanView="quick"; else { ui.newBc=v==="bc"?"":null; ui.newBack="more"; ui.scanView="newfood"; } }
  else if(act==="quick-add"){
    // „+“ in der Suche: eine übliche Portion (1 Banane, 1 EL Öl, 1 Glas Saft) statt pauschal 100 g
    ensureDb(el.dataset.id); const it=foods().find(x=>x.id===el.dataset.id); if(!it) return;
    if(implBlock(it)) return;
    const d=unitsFor(it).find(x=>x.d), m={uid:uid(),id:it.id,portion:d?d.g:100,slot:ui.addSlot||"snack"};
    if(d){ m.u=d.k; m.q=1; }
    day().meals.push(m); syncAuto(state.date); save(); toast(T("Hinzugefügt")+" · "+amtTxt(it,m),addedUndo([m.uid]));
  }
  else if(act==="sug-add"){
    // Vorschlag: mit der zuletzt gegessenen Menge eintragen
    const it=foods().find(x=>x.id===el.dataset.id); if(!it) return;
    if(implBlock(it)) return;
    const a=lastAmount(it.id, ui.addSlot||"snack")||sugDefault(it), m=Object.assign({uid:uid(),id:it.id,slot:ui.addSlot||"snack"},a);
    day().meals.push(m); syncAuto(state.date); save(); toast(T("Hinzugefügt")+" · "+amtTxt(it,m),addedUndo([m.uid]));
  }
  else if(act==="dish-save"){ const i=document.getElementById("dish-name"), n=(i&&i.value||"").trim().replace(/[<>]/g,""); if(!n){ toast("Name fehlt"); return; } if(dishSave(n)){ ui.modal=null; save(); toast("Mahlzeit gespeichert"); } }
  else if(act==="dish-add"){ const n=dishAdd(el.dataset.id); if(!n) return; if(ui.modal&&ui.modal.type==="dish") ui.modal=null; syncAuto(state.date); save(); toast("Im Tagebuch",addedUndo(n)); }
  else if(act==="dish-del"){ if(ui.dishDel!==el.dataset.id) ui.dishDel=el.dataset.id; else { state.dishes=dishes().filter(x=>x.id!==el.dataset.id); ui.dishDel=null; ui.modal=null; save(); toast("Gelöscht"); } }
  else if(act==="rz-slot"){ ui.rzSlot=el.dataset.v; ui.rzMore=false; }
  else if(act==="rz-more"){ ui.rzMore=true; }
  else if(act==="rz-filter"){ const F=rzFs(), k=el.dataset.v; ui.rzF=F.includes(k)?F.filter(x=>x!==k):[...F,k]; ui.rzMore=false; }
  else if(act==="rz-have"){ rzHaveToggle(el.dataset.v); { const e=epMem(); e.miss=e.miss.filter(x=>x!==el.dataset.v); } save(); }
  else if(act==="rz-pick"){ ui.rzPick=el.dataset.v; }
  else if(act==="rz-step"){ rzStepBy(el.dataset.id,+el.dataset.v); }
  else if(act==="rz-ed"){ const id=(ui.modal||{}).payload; ui.rzEd=ui.rzEd&&ui.rzEd.id===id?Object.assign(ui.rzEd,{on:!ui.rzEd.on}):{id,g:{},on:true}; }
  else if(act==="rz-ed0"){ ui.rzEd=null; const c=ui.rzCtx; if(c){ delete ((epMem().d[c.d]||{})[c.s]||{}).g; save(); } }
  else if(act==="ek-add"){ ekAdd(epMem()); return; }   // zeichnet selbst neu und lässt die Tastatur offen
  else if(act==="ep-eat"){ state.date=el.dataset.d; const n=epAdd(el.dataset.d,el.dataset.s); if(!n) return; syncAuto(state.date); save(); toast("Im Tagebuch",addedUndo(n)); }
  else if(/^e[pk]-/.test(act)){ if(act==="ep-swap"&&ui.modal&&ui.modal.type==="rezept"){ epAct(act,el); openModal("rz-plan"); return; } epAct(act,el); }
  else if(act==="rz-have0"){ rzMem()[ui.rzPick==="no"?"nope":"have"]=[]; ui.rzMore=false; save(); }
  else if(act==="rz-fav"){ rzFav(el.dataset.id); save(); }
  else if(act==="rz-me"){ rzMeSet(el.dataset.k,el.dataset.v); ui.rzMore=false; ui.rzF=null; save(); }
  else if(act==="rz-hide"){ const c=ui.rzCtx, old=JSON.stringify(epMem().d), hide=rzHide(el.dataset.id), back=()=>{ hide(); epMem().d=JSON.parse(old); }; epDrop(el.dataset.id); save(); openModal(c?"rz-plan":"rezepte"); toast("Wird nicht mehr vorgeschlagen",{fn:back}); return; }
  else if(act==="rz-allback"){ rzMem().no=[]; save(); }
  else if(act==="rz-pers"){ ui.rzP=+el.dataset.v||1; }
  else if(act==="rz-add"){ const pd=ui.rzCtx&&ui.rzCtx.d, n=rzAdd(el.dataset.id); if(!n) return; if(pd) state.date=pd; ui.modal=null; syncAuto(state.date); save(); toast("Im Tagebuch",addedUndo(n)); }
  else if(act==="undo-meal"){ const u=ui.undo; ui.undo=null; ui.toast=null; if(u&&u.fn){ u.fn(); save(); } else if(u&&u.uids){ const d=day(u.date); d.meals=d.meals.filter(x=>!u.uids.includes(x.uid)); if(u.water) d.water=Math.max(0,(d.water||0)-u.water); syncAuto(u.date); save(); } else if(u&&u.m){ day(u.date).meals.splice(Math.min(u.i,day(u.date).meals.length),0,u.m); syncAuto(u.date); save(); } }
  else if(act==="scan-tab"){ ui.scanTab=el.dataset.v==="fav"?"fav":"alle"; }
  else if(act==="fav"){ const on=favToggle(el.dataset.id); toast(on?"Zu den Favoriten":"Aus den Favoriten"); return; }
  else if(act==="ai-mic"){ if(!p.micOk&&!ui.listening){ ui.aiText=(document.getElementById("ai-text")||{}).value||ui.aiText; openModal("micok"); return; } aiMic(); return; }
  else if(act==="mic-ok"||act==="mic-no"){ if(act==="mic-ok"){ p.micOk=todayIso(); save(); } openModal("scan"); ui.scanView="ai"; render(); if(act==="mic-ok") aiMic(); return; }
  else if(act==="mic-revoke"){ delete p.micOk; save(); toast("Einwilligung widerrufen"); return; }
  else if(act==="priv-de"){ ui.privDe=!ui.privDe; }
  else if(act==="broken-save"){ try{ const b=new Blob([localStorage.getItem(KEY+"-kaputt")||""],{type:"application/json"}), x=document.createElement("a"); x.href=URL.createObjectURL(b); x.download="life-maxxing-kopie-"+todayIso()+".json"; document.body.appendChild(x); x.click(); x.remove(); }catch(e){} return; }
  else if(act==="ai-ex"){ ui.aiText=el.dataset.v; ui.aiOv={}; aiParse(); }
  else if(act==="ai-alt"){ const k=+el.dataset.i; ui.aiOpen=ui.aiOpen===k?null:k; }
  else if(act==="ai-swap"){
    const it=(ui.aiRes||[])[+el.dataset.i], f=it&&(it.altFoods||[]).find(x=>x.id===el.dataset.id);
    if(f){ teSwap(it,f); ui.aiOv=ui.aiOv||{}; ui.aiOv[it.key]={food:f}; } ui.aiOpen=null;
  }
  else if(act==="ai-find"){ ui.query=el.dataset.v||""; ui.scanMax=30; ui.scanView="list"; }
  else if(act==="ai-add"){
    // Essen ins Tagebuch (Mahlzeit aus dem Text, sonst die gewählte), Wasser in den Wasser-Zähler
    let n=0, gl=0; const skip=[], added=[];
    (ui.aiRes||[]).forEach(i=>{
      if(!(i.grams>0)) return;
      if(i.water){ gl+=i.glasses||Math.max(1,Math.round(i.grams/250)); return; }
      ensureDb(i.ref); const fi=foods().find(f=>f.id===i.ref); if(!fi) return;
      if(typeof rImplausible==="function"&&rImplausible(fi).length){ skip.push(fi.name); return; }
      const m={uid:uid(), id:i.ref, portion:i.grams, slot:i.slot||ui.addSlot||"snack"};
      if(i.u&&i.q){ m.u=i.u; m.q=i.q; }
      day().meals.push(m); added.push(m.uid); n++;
    });
    if(gl) day().water=(day().water||0)+gl;
    ui.aiRes=null; ui.aiText=""; ui.aiOv={}; ui.aiOpen=null; ui.aiMiss=[]; ui.aiIgn=[]; ui.scanView="list"; syncAuto(state.date); save();
    if(skip.length){ toast(T("Nicht eingetragen (Werte unstimmig)")+": "+skip.slice(0,2).join(", ")); return; }
    toast(n?(gl?T("Im Tagebuch")+" · 💧 +"+gl:"Im Tagebuch"):gl?"💧 +"+gl:"Nichts hinzugefügt",n||gl?addedUndo(added,gl):null);
  }
  else if(act==="save-quick"){
    const v=quickRead(); if(!v) return;
    const it=quickNew(v), m={uid:uid(),id:it.id,portion:100,slot:ui.addSlot||"snack"}; state.customs.push(it); day().meals.push(m);
    ui.fDraft=null; ui.scanView="list"; syncAuto(state.date); save(); toast("Hinzugefügt",addedUndo([m.uid]));
  }
  else if(act==="quick-save"){
    const m=day().meals.find(x=>x.uid===ui.editUid), p=m&&state.customs.find(x=>x&&x.id===m.id); if(!p) return;
    const v=quickRead(); if(!v) return;
    // Immer ein eigener neuer Wert: So nimmt „Rückgängig“ genau diese Änderung zurück
    const it=quickNew(v), old=Object.assign({},m), d=state.date; state.customs.push(it); delete m.u; delete m.q; m.id=it.id; m.portion=100;
    ui.fDraft=null; ui.editUid=null; ui.modal=null; syncAuto(d); save();
    toast("Gespeichert",{fn:()=>{ const x=day(d).meals.find(y=>y.uid===old.uid); if(x){ delete x.u; delete x.q; Object.assign(x,old); syncAuto(d); } }});
  }
  else if(act==="scan-mode") ui.scanMode=el.dataset.v;
  else if(act==="meal-open"){ ui.addSlot=el.dataset.slot; ui.dash="meal"; ui.modal=null; }
  else if(act==="meal-edit"){ const m=day().meals.find(x=>x.uid===el.dataset.uid); if(m){ clearToast(); const q=String(m.id).startsWith("q-"); if(q) ui.fDraft=null; ui.modal=q?{type:"quick-edit",payload:m.uid}:{type:"product",payload:m.id}; ui.amtOpen=false; ui.editUid=m.uid; ui.from=null; ui.amtFor=null; ui.altBack=null; ui.fillFor=null; } }
  else if(act==="slot-set"){   // andere Mahlzeit: beim Bearbeiten den Eintrag verschieben, im Formular nur vorwählen
    if(!SLOTS.some(s=>s.id===el.dataset.v)) return; ui.addSlot=el.dataset.v;
    const m=ui.editUid&&day().meals.find(x=>x.uid===ui.editUid); if(m){ m.slot=ui.addSlot; save(); } if(!m||ui.modal&&ui.modal.type==="quick-edit") formDraft(); }
  else if(act==="save-meal"){ const m=day().meals.find(x=>x.uid===ui.editUid); if(m){ const e=amtEntry(); if(!e) return; delete m.u; delete m.q; Object.assign(m,e); } ui.editUid=null; ui.amtFor=null; ui.modal=null; syncAuto(state.date); save(); toast("Gespeichert"); }
  else if(act==="del-meal2"){ const ix=day().meals.findIndex(x=>x.uid===ui.editUid); const un=ix>=0?{date:state.date,m:day().meals[ix],i:ix}:null; day().meals=day().meals.filter(x=>x.uid!==ui.editUid); ui.editUid=null; ui.modal=null; syncAuto(state.date); save(); toast("Gelöscht",un); }
  else if(act==="ai-del"){ const it=(ui.aiRes||[])[+el.dataset.i]; if(it){ ui.aiOv=ui.aiOv||{}; ui.aiOv[it.key]={del:true}; ui.aiRes.splice(+el.dataset.i,1); } ui.aiOpen=null; if(!(ui.aiRes||[]).length) ui.aiRes=null; }
  else if(act==="steps-add"){ const i=document.getElementById("st-input"); if(i) i.value=(+String(i.value||"").replace(/[\s.,'’]/g,"")||0)+ +el.dataset.v; return; }
  else if(act==="steps-save"){ const i=document.getElementById("st-input"); day().steps=Math.max(0,Math.min(200000,Math.round(+String(i&&i.value||"").replace(/[\s.,'’]/g,"")||0))); day().stepsSrc="m"; ui.modal=null; save(); toast("Gespeichert"); }   // „10.000“ = zehntausend, nicht 10
  else if(act==="step-goal"){ const i=document.getElementById("st-input"), v=i&&i.value; state.profile.stepGoal=+el.dataset.v; state.profile.stepAuto=false; save();
    render(); const n=document.getElementById("st-input"); if(n&&v!=null) n.value=v; return; }   // getippte Schritte stehen lassen
  else if(act==="scan-more"){ ui.scanMax=(ui.scanMax||30)+30; const bx=document.getElementById("scan-results"); if(bx) bx.innerHTML=scanResults(); return; }
  else if(act==="amt-open"||act==="amt-toggle"){
    const a=document.querySelector(".amt"); if(!a) return;
    const open=act==="amt-open"?true:!a.classList.contains("open");
    a.classList.toggle("open",open); ui.amtOpen=open;
    const i=document.getElementById("portion"); if(i){ if(open){ i.focus(); i.select(); } else i.blur(); }
    return;
  }
  // Bessere Alternative antippen: Produkt öffnen, Zurück führt wieder zum vorherigen Lebensmittel
  else if(act==="alt-open"){ const m=ui.modal; if(!m||m.type!=="product") return; const back={id:m.payload,editUid:ui.editUid,prev:ui.altBack,rep:ui.editUid||(ui.altBack&&ui.altBack.rep)||null}; openModal("product",el.dataset.id); ui.altBack=back; render(); sheetTop(); return; }
  else if(act==="alt-replace"){   // beim Bearbeiten: die Alternative ersetzt den Eintrag, statt zusätzlich dazuzukommen
    const it=foods().find(x=>x.id===el.dataset.id), r=ui.altBack&&ui.altBack.rep, m=r&&day().meals.find(x=>x.uid===r); if(!it||!m) return;
    if(implBlock(it)) return; const e=amtEntry(); if(!e) return;
    const old=Object.assign({},m), d=state.date; delete m.u; delete m.q; Object.assign(m,e,{id:it.id});
    ui.amtFor=null; ui.altBack=null; ui.editUid=null; ui.modal=null; syncAuto(d); save();
    toast("Ersetzt",{fn:()=>{ const x=day(d).meals.find(y=>y.uid===old.uid); if(x){ delete x.u; delete x.q; Object.assign(x,old); syncAuto(d); } }}); }
  else if(act==="alt-back"){ const b=ui.altBack; if(!b) return; openModal("product",b.id); ui.editUid=b.editUid||null; ui.altBack=b.prev||null; render(); sheetTop(); return; }
  else if(act==="back-scan"){ ui.scanView="list"; openModal("scan"); return; }
  else if(act==="back-from"){ if(!modalBack()) closeModal(); return; }
  else if(act==="portion-set"){ ui.unit="g"; ui.qty=null; ui.portion=+el.dataset.v; const it=allItems().find(p=>p.id===(ui.modal&&ui.modal.payload)); if(it){ amtRefresh(it); return; } }
  else if(act==="amt-mode"){
    // Umschalter in der zugeklappten Leiste: Einheit ↔ Gramm
    const it=allItems().find(p=>p.id===el.dataset.id); if(!it) return;
    if(el.dataset.v==="g"){ if(ui.unit!=="g"){ ui.lastUnit=ui.unit; ui.lastQty=ui.qty; ui.unit="g"; ui.qty=null; } }
    else if(ui.unit==="g"){ const u=amtAlt(it); ui.unit=u.k; ui.qty=ui.lastUnit===u.k&&ui.lastQty?ui.lastQty:1; ui.portion=Math.round(u.g*ui.qty); }
    amtRefresh(it); return;
  }
  else if(act==="unit-set"||act==="qty"){
    const it=allItems().find(p=>p.id===el.dataset.id); if(!it) return;
    const us=unitsFor(it);
    if(act==="unit-set"){
      const u=us.find(x=>x.k===el.dataset.k); if(!u) return;
      if(u.k==="g"){ if(ui.unit!=="g"){ ui.lastUnit=ui.unit; ui.lastQty=ui.qty; } ui.unit="g"; ui.qty=null; ui.portion=Math.round(ui.portion||100); }
      else { ui.unit=u.k; ui.qty=1; ui.portion=u.g; }
    } else {
      const u=us.find(x=>x.k===ui.unit); if(!u) return;
      qtySet(u,qtyStep(u,ui.qty||1,+el.dataset.v));
    }
    amtRefresh(it,act==="qty"); return;
  }
  else if(act==="log-food"){
    { const it=foods().find(x=>x.id===el.dataset.id); if(it&&typeof rImplausible==="function"&&rImplausible(it).length){ toast("Bitte zuerst die Werte prüfen"); return; } }
    const e=amtEntry(); if(!e) return;
    const m={ uid:uid(), id:el.dataset.id, slot:ui.addSlot||"snack", ...e }; day().meals.push(m);
    ui.amtFor=null;
    // Aus der Suche (auch per Barcode dort): zurück zur leeren Suche fürs nächste Lebensmittel, „Fertig“ schließt
    const it=ui.from&&ui.from.type==="scan"&&foods().find(x=>x.id===m.id);
    syncAuto(state.date); ui.modal=null; save();
    if(it){ ui.query=""; ui.scanMax=30; ui.scanView="list"; openModal("scan"); toast(T("Hinzugefügt")+" · "+amtTxt(it,m),addedUndo([m.uid])); }
    else toast("Im Tagebuch",addedUndo([m.uid]));
  }
  else if(act==="del-meal"){ day().meals=day().meals.filter(m=>m.uid!==el.dataset.id); syncAuto(state.date); save(); }
  else if(act==="save-custom"){
    formDraft();
    const name=(document.getElementById("c-name").value||"").trim().slice(0,70);
    if(!name){ toast("Name fehlt"); return; }
    // Leeres Feld = keine Angabe (nicht 0). Keine negativen Werte.
    const num=id=>{ const el=document.getElementById(id), t=el?String(el.value).trim().replace(DE_THOUS,x=>x.replace(/[.,]/g,"")).replace(",","."):""; if(t==="") return undefined; const n=+t; return Number.isFinite(n)&&n>=0?n:NaN; };
    const kcal=num("c-kcal"), pr=num("c-p"), cb=num("c-c"), fa=num("c-f"), su=num("c-s"), sa=num("c-sa");
    if([kcal,pr,cb,fa].some(v=>v===undefined)){ toast("Bitte Kalorien, Protein, Kohlenhydrate und Fett eintragen"); return; }
    // Grobe Prüfung gegen Tippfehler: Werte gelten pro 100 g
    if([kcal,pr,cb,fa,su,sa].some(v=>Number.isNaN(v))||kcal>950||pr+cb+fa>100.5||(su!==undefined&&su>cb+0.5)||(sa!==undefined&&sa>100)){ toast("Bitte Werte prüfen (pro 100 g)"); return; }
    const item={ id:"c-"+uid(), type:"custom", v:2, name, brand:"Eigen", emoji:"🍽", kcal:Math.round(kcal), protein:pr, carbs:cb, fat:fa, sugar:su===undefined?undefined:Math.min(su,cb), salt:sa, processed:false };
    const gEl=document.getElementById("c-g"), gv=num("c-g"); if(gEl&&!(gv>0&&gv<=MAX_G)){ toast("Bitte Menge eingeben"); return; }
    const bcEl=document.getElementById("c-bc"); if(bcEl&&bcEl.value.trim()) item.bc=bcEl.value.replace(/\D/g,"");
    // Werte passen nicht zusammen (Tippfehler?): einmal darauf hinweisen, beim zweiten Speichern gelten sie
    { const bad=typeof rImplausible==="function"?rImplausible(item):[], sig=typeof rImplSig==="function"?rImplSig(item):"";
      if(bad.length){ if(ui.customWarn!==sig){ ui.customWarn=sig; toast(T("Bitte nochmal prüfen")+": "+T(rImplTxt(bad)[0])); return; } item.ok=sig; }
      ui.customWarn=null; }
    state.customs.push(item);
    ui.fDraft=null; ui.scanView="list";
    const m={ uid:uid(), id:item.id, portion:gEl?Math.max(1,Math.round(gv)):100, slot:ui.addSlot||"snack" }; day().meals.push(m);
    syncAuto(state.date); ui.modal=null; save(); toast("Eingetragen",addedUndo([m.uid]));
  }
  else if(act==="impl-hint"){ toast("Bitte zuerst die Werte prüfen"); return; }
  else if(act==="impl-ok"){
    const id=el.dataset.id; ensureDb(id); const c=(state.customs||[]).find(x=>x&&x.id===id); if(!c) return;
    c.ok=rImplSig(c); if(typeof SK_CAT!=="undefined") SK_CAT.clear(); save(); toast("Bestätigt"); return;
  }
  else if(act==="pack-foto"){ packFoto(el.dataset.v); return; }
  else if(act==="fix-open"){ ui.fixFor=el.dataset.id; ui.fixDraft=null; ui.fixWarn=null; render(); setTimeout(()=>{ const i=document.getElementById("fx-k"); if(i) i.focus(); },60); return; }
  else if(act==="fix-save"){
    const id=el.dataset.id; ensureDb(id); const c=(state.customs||[]).find(x=>x&&x.id===id); if(!c) return;
    const raw=k=>{ const e=document.getElementById(k); return e?String(e.value).trim().slice(0,12):""; };
    const num=k=>{ const t=raw(k).replace(DE_THOUS,x=>x.replace(/[.,]/g,"")).replace(",","."); if(t==="") return undefined; const n=+t; return Number.isFinite(n)&&n>=0?n:NaN; };
    ui.fixDraft={k:raw("fx-k"),p:raw("fx-p"),c:raw("fx-c"),s:raw("fx-s"),f:raw("fx-f"),sa:raw("fx-sa")};
    const v={kcal:num("fx-k"),protein:num("fx-p"),carbs:num("fx-c"),sugar:num("fx-s"),fat:num("fx-f"),salt:num("fx-sa")};
    if(Object.values(v).some(x=>x===undefined)){ toast("Bitte alle Felder ausfüllen"); return; }
    if(Object.values(v).some(x=>Number.isNaN(x))||v.kcal>950||v.protein+v.carbs+v.fat>100.5||v.salt>100){ toast("Bitte Werte prüfen (pro 100 g)"); return; }
    if(v.sugar>v.carbs+0.5){ toast("Zucker kann nicht mehr sein als die Kohlenhydrate"); return; }
    const test=Object.assign({},c,v,{kcal:Math.round(v.kcal),ok:undefined}), sig=rImplSig(test), still=rImplausible(test);
    // Passen die eingetippten Werte noch immer nicht zusammen: einmal nachfragen, beim zweiten Speichern gelten sie
    if(still.length&&ui.fixWarn!==sig){ ui.fixWarn=sig; toast(T("Bitte nochmal prüfen")+": "+T(rImplTxt(still)[0])); return; }
    Object.assign(c,{kcal:Math.round(v.kcal),protein:v.protein,carbs:v.carbs,sugar:Math.min(v.sugar,v.carbs),fat:v.fat,salt:v.salt});
    c.fix={kcal:c.kcal,protein:c.protein,carbs:c.carbs,sugar:c.sugar,fat:c.fat,salt:c.salt}; delete c.warn; delete c.fill;
    c.ok=rImplSig(c);
    ui.fixFor=null; ui.fixDraft=null; ui.fixWarn=null; if(typeof SK_CAT!=="undefined") SK_CAT.clear(); save(); toast("Gespeichert"); return;
  }
  else if(act==="fill-open"){ ui.fillFor=el.dataset.id; ui.fillDraft=null; render(); setTimeout(()=>{ const i=document.getElementById("fill-s")||document.getElementById("fill-sa"); if(i) i.focus(); },60); return; }
  else if(act==="fill-save"){
    const id=el.dataset.id; ensureDb(id);
    const c=(state.customs||[]).find(x=>x&&x.id===id&&(x.src==="off"||x.type==="custom"&&!x.hidden)); if(!c) return;
    const num=k=>{ const e=document.getElementById(k); if(!e) return null; const t=String(e.value).trim().replace(DE_THOUS,x=>x.replace(/[.,]/g,"")).replace(",","."); if(t==="") return undefined; const n=+t; return Number.isFinite(n)&&n>=0?n:NaN; };
    const dv=k=>{ const e=document.getElementById(k); return e?String(e.value).slice(0,12):""; }; ui.fillDraft={s:dv("fill-s"),sa:dv("fill-sa")};
    const su=num("fill-s"), sa=num("fill-sa"), cb=+c.carbs||0;
    if(su===undefined||sa===undefined){ toast("Bitte alle Felder ausfüllen"); return; }
    if(Number.isNaN(su)||Number.isNaN(sa)){ toast("Bitte Werte prüfen"); return; }
    if(su!=null&&su>cb+0.5){ toast("Zucker kann nicht mehr sein als die Kohlenhydrate ("+numIn(cb)+" g)"); return; }
    if(sa!=null&&sa>100){ toast("Bitte Werte prüfen"); return; }
    c.fill=Object.assign({},c.fill);
    if(su!=null){ c.sugar=Math.min(su,cb); c.fill.sugar=c.sugar; }
    if(sa!=null){ c.salt=sa; c.fill.salt=sa; }
    ui.fillFor=null; ui.fillDraft=null; if(typeof SK_CAT!=="undefined") SK_CAT.clear(); save(); toast("Gespeichert"); return;
  }
  else if(act==="water"){ day().water = day().water===+el.dataset.v ? +el.dataset.v-1 : +el.dataset.v; syncAuto(state.date); save(); }
  else if(act==="skin-rate"){ const d=day(); d.skin=Math.max(1,Math.min(10,Math.round(+el.dataset.v))); delete d.skinSkip; ui.skinEdit=false; save(); }
  else if(act==="skin-adj"){ const d=day(), v=skinVal(state.date); d.skin=v==null?(+el.dataset.v<0?4:5):Math.max(1,Math.min(10,v+ +el.dataset.v)); save(); }
  else if(act==="skin-edit"){ ui.skinEdit=true; }
  else if(act==="rb-shift"){ const r=ui.rb||(ui.rb={mode:"w",off:0}); r.off=Math.min(0,Math.max(Math.min(-60,r.off),r.off+(+el.dataset.d||0))); ui.rbImg=null; }
  else if(act==="rb-share"){ rbShare(); return; }
  else if(act==="health-toggle"){ healthToggle().then(()=>render()); return; }
  else if(act==="sleep-adj"){ const d=day(); d.sleepSrc="m"; d.sleep=d.sleep==null?(+el.dataset.v<0?6.5:7):Math.max(0,Math.min(14,Math.round((d.sleep+ +el.dataset.v)*2)/2)); save(); }
  else if(act==="water-add"){ day().water=(day().water||0)+1; syncAuto(state.date); save(); }
  else if(act==="water-sub"){ day().water=Math.max(0,(day().water||0)-1); syncAuto(state.date); save(); }
  else if(act==="task"){
    const id=el.dataset.id;
    if(id==="wasser"){ state.tab="heute"; }
    else if(id==="sups"){ openModal("stack"); return; }
    else if(id==="sport"){ if(!taskOn("sport")){ state.tab="sport"; } else day().checks.sport=0; }
    else if(id==="essen"){ state.tab="heute"; }
    else day().checks[id]=day().checks[id]?0:1;
    save();
  }
  else if(act==="check"){ day().checks[el.dataset.id]=1; syncAuto(state.date); ui.modal=null; save(); toast("Notiert"); }
  else if(act==="take"){ day().taken[el.dataset.id]=day().taken[el.dataset.id]?0:1; syncAuto(state.date); save(); }
  else if(act==="toggle-stack"){
    const id=el.dataset.id;
    state.stack = state.stack.includes(id) ? state.stack.filter(x=>x!==id) : state.stack.concat(id);
    if(state.stack.includes(id)) state.supsROff=0;
    save(); toast(state.stack.includes(id)?"Im Stack":"Entfernt");
  }
  else if(act==="apply-stack"){ state.stack=recommendStack().map(x=>x.id); state.supsROff=0; save(); toast("Stack aktualisiert"); }
  else if(act==="coach-answer"){
    const A=state.coach.answers[el.dataset.topic]=state.coach.answers[el.dataset.topic]||{};
    const qd=coachQuiz(el.dataset.topic).find(q=>q.k===el.dataset.k);
    A[el.dataset.k]=qd&&qd.multi?toggleMulti(A[el.dataset.k],el.dataset.v,qd.none,qd.pick):el.dataset.v;
    (ui.quizNow=ui.quizNow||[]).push(el.dataset.topic+el.dataset.k);   // gerade beantwortet: bleibt sichtbar, bis das Fenster zugeht
    // Mehrfach-Auswahl: erst mit „Fertig“ weiter, sonst wäre nach der ersten Antwort Schluss
    const id=el.dataset.topic, all=ui.quizEdit&&ui.quizEdit.all; if(!all) ui.quizEdit=qd&&qd.multi?{id}:null; save();
  }
  else if(act==="coach-ready"){ ui.quizEdit=null; save(); }
  // „Antworten ändern“: Fragen mit den bisherigen Antworten zeigen, nichts löschen (sonst fehlten z. B. Unverträglichkeiten in der Bewertung)
  else if(act==="coach-reset"){ ui.quizEdit={id:el.dataset.topic,all:1}; save(); }
  else if(act==="coach-add"){
    const topic=el.dataset.topic;
    const advice=coachAdvice(topic);
    if(!advice.routine) return;
    // Schon in der Routine: gleicher Platz und gleiche Kennung, sonst gingen alte Haken verloren
    const pt={id:topic+"-r", topic, title:advice.routine.title, detail:advice.routine.detail, product:null}, i=state.coach.routine.findIndex(r=>r.topic===topic);
    if(i<0) state.coach.routine=state.coach.routine.concat(pt); else state.coach.routine[i]={...pt,id:state.coach.routine[i].id};
    // Empfohlene Supplements (z. B. Kreatin, B12) landen automatisch im Stack → Punkt „Supplements“
    const added=addToStack(advice.items.filter(i=>i.sup).map(i=>i.sup));
    ui.modal=null; ensureRoutine(); save(); toast(added.length?"In der Routine · "+added.map(id=>SUPS.find(x=>x.id===id).name).join(", ")+" im Stack":"In der Routine");
  }
  else if(act==="coach-plan"){
    const pl=coachPlan(el.dataset.v), isHome=isHomePlan;
    // Unveränderte Start-Pläne ersetzen, damit nichts doppelt herumliegt; eigene Pläne bleiben
    if(plansAuto()) state.routines=[pl];
    else { const i=state.routines.findIndex(r=>r.id===pl.id); if(i<0) state.routines=[pl].concat(state.routines); else if(isHome(state.routines[i])) state.routines[i]=pl; }
    state.planPicked=pl.id; ui.planPrev=null; ui.modal=null; state.tab="sport"; save(); toast(pl.name+" übernommen");
  }
  else if(act==="plan-prev"){ ui.planPrev=el.dataset.v; }
  else if(act==="plan-skip"){ state.planPicked="none"; save(); }
  else if(act==="coach-sups"){ openModal("area","sups-list"); return; }
  else if(act==="coach-goal"){ goalSet(el.dataset.v); p.kcalOwnOn=false; const r=(state.coach.routine||[]).find(x=>x.topic==="aussehen"); if(r) r.title=coachAdvice("aussehen").routine.title; save(); toast(`Neuer Richtwert: ${de(targets().kcal)} kcal`); }
  else if(act==="coach-remove"){ state.coach.routine=(state.coach.routine||[]).filter(r=>r.topic!==el.dataset.topic); ui.modal=null; save(); toast("Aus der Routine entfernt"); }
  else if(act==="r-toggle"){ ui.rOpen=!ui.rOpen; }
  else if(act==="c-toggle"){ ui.cOpen=!ui.cOpen; }
  else if(act==="rhint"){ state.rHint=1; save(); }
  else if(act==="r-pick"){ const v=el.dataset.v; if(/^\d{4}-\d{2}-\d{2}$/.test(v||"")&&v<=todayIso()){ state.date=v; ui.rcal="day"; save(); } }
  else if(act==="rcal-mode"){ ui.rcal=el.dataset.v; ui.rOff=0; }
  else if(act==="rcal-nav"){ ui.rOff=Math.min(0,(ui.rOff||0)+ +el.dataset.v); }
  else if(act==="routine-add"){
    const i=document.getElementById("r-new"), t=(i&&i.value||"").trim();
    if(!t){ toast("Name fehlt"); return; }
    if(rTaken(t)){ toast("Gibt es schon"); return; }
    state.coach.routine=(state.coach.routine||[]).concat([{id:"u-"+uid(),topic:"eigen",title:t.slice(0,60),detail:"",product:null}]); save();
  }
  else if(act==="routine-del"){ if(el.dataset.id===SUPS_R) state.supsROff=1; state.coach.routine=(state.coach.routine||[]).filter(r=>r.id!==el.dataset.id); save(); }
  else if(act==="r-edit"){ ui.rEdit=!ui.rEdit; if(!ui.dash){ ui.dash="routine"; ui.rcal="day"; ui.rEdit=true; } }
  else if(act==="routine-check"&&el.dataset.id===SUPS_R){
    // Supplements abhaken = alles aus dem Stack genommen (und umgekehrt)
    const d=day(), all=routineOn(SUPS_R,state.date); d.taken=d.taken||{};
    rOf(state.date).s.forEach(x=>d.taken[x]=all?0:1); syncAuto(state.date); save();
  }
  else if(act==="routine-check"){
    day().routine=day().routine||{};
    const id=el.dataset.id, on=routineOn(id,state.date); rIds(id).forEach(x=>{ if(day().routine[x]) day().routine[x]=0; }); day().routine[id]=on?0:1;
    save();
  }
  else if(act==="skin"){ state.skin[el.dataset.k]=el.dataset.v; save(); }
  else if(act==="skin-done"){ state.hautPlan=true; save(); toast("Plan gespeichert"); }
  else if(act==="mark-pflege"){ day().checks.pflege=1; ui.modal=null; save(); toast("Pflege notiert"); }
  else if(act==="draft"){ const i=document.getElementById("w-new-kg"), v=i?+String(i.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",","."):NaN; ui.draftKg=Math.max(35, Math.min(220, +((Number.isFinite(v)&&v>0?v:ui.draftKg)+ +el.dataset.d).toFixed(1))); if(i){ i.value=numIn(ui.draftKg.toFixed(1)); return; } }
  else if(act==="save-weight"){
    const i=document.getElementById("w-new-kg"), v=i?+String(i.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",","."):+ui.draftKg;
    if(!(v>=35&&v<=220)){ toast("Bitte 35–220 kg eingeben"); return; }
    ui.draftKg=+v.toFixed(1); if(weightAsk(ui.draftKg,state.date)) return;
    weightPut(state.date,+ui.draftKg); ui.modal=null; save(); toast("Gewicht gespeichert");
  }
  else if(act==="toggle"){ p[el.dataset.k]=!p[el.dataset.k]; save(); }
  else if(act==="adapt-toggle"){ p.adaptive=p.adaptive===false; if(state.adapt) state.adapt.seen=true; save(); }
  else if(act==="ph-add"){ openModal("ph-add"); return; }
  else if(act==="ph-pick"){ phPick(el.dataset.v); ui.modal=null; }
  else if(act==="ph-page"){ ui.dash="photos"; ui.modal=null; }
  else if(act==="ph-open"){ ui.phDel=null; ui.phRedate=null; openModal("photo", el.dataset.id); return; }
  else if(act==="ph-redate"){ ui.phRedate=el.dataset.id; ui.phDel=null; }
  else if(act==="ph-redate-save"){ phSetDate(el.dataset.id); return; }
  else if(act==="ph-date-save"){ phPendingSave(); return; }
  else if(act==="ph-del"){ if(ui.phDel===el.dataset.id){ ui.phDel=null; phDelete(el.dataset.id); return; } ui.phDel=el.dataset.id; }
  else if(act==="rem-tog"){ remToggle(el.dataset.k); return; }
  else if(act==="rem-time"){ remTime(el.dataset.k,+el.dataset.d); }
  else if(act==="own-toggle"){ p.kcalOwnOn=!p.kcalOwnOn; if(p.kcalOwnOn&&!+p.kcalOwn) p.kcalOwn=targets(true).kcal; save(); }
  else if(act==="own-nudge"){ p.kcalOwn=(ownKcal()||targets(true).kcal)+(+el.dataset.d); p.kcalOwn=ownKcal(); save(); }
  else if(act==="adapt-seen"){ if(state.adapt){ state.adapt.seen=true; save(); } }
  else if(act==="bk-seen"){ state.bkSeen=todayIso(); save(); }
  else if(act==="set-land"){ ui.modal=null; if(el.dataset.v!==land()) landSet(el.dataset.v); toast("Gespeichert"); render(); return; }
  else if(act==="set-lang"){ p.lang=el.dataset.v; ui.modal=null; save(); render(); setTimeout(()=>location.reload(),60); return; }
  else if(act==="theme"){ p.theme=el.dataset.v; save(); applyTheme(); }
  else if(act==="start-empty"){
    ui.workout={ name:"Training", t0:Date.now(), routineId:null, exercises:[] };
    ui.modal=null; startTick();
  }
  else if(act==="start-wo"){
    const r=(state.routines||[]).find(x=>x.id===el.dataset.rid);
    const d=r && (r.days||[]).find(x=>x.id===el.dataset.did);
    if(!d){ toast("Trainingstag fehlt"); return; }
    ui.workout={ name:r.name+" · "+d.name, routineId:r.id, dayId:d.id, t0:Date.now(), exercises:(d.exercises||[]).map(e=>({id:e.id, sets:planSets(e)})) };
    ui.modal=null; startTick();
  }
  else if(act==="new-plan"){ ui.plan={ id:null, name:"", days:[{id:uid(), name:"Tag 1", exercises:[]}] }; ui.planWas=JSON.stringify(ui.plan); ui.planDel=false; ui.modal=null; }
  else if(act==="edit-plan"){
    const r=(state.routines||[]).find(x=>x.id===el.dataset.id);
    if(!r) return;
    ui.plan=JSON.parse(JSON.stringify(r)); ui.planWas=JSON.stringify(r); ui.planDel=false;
  }
  else if(act==="cancel-plan"){
    if(ui.planWas&&ui.planWas!==JSON.stringify(ui.plan)&&!ui.planArm){ ui.planArm=true; setTimeout(()=>{ ui.planArm=false; },3000); toast("Nochmal tippen, um die Änderungen zu verwerfen"); return; }
    ui.plan=null; }
  else if(act==="save-plan"){
    const name=(ui.plan.name||"").trim()||"Plan";
    ui.plan.name=name;
    if(ui.plan.id){
      state.routines=state.routines.map(r=>r.id===ui.plan.id?ui.plan:r);
    } else {
      ui.plan.id=uid();
      state.routines=state.routines.concat(ui.plan);
    }
    ui.plan=null; save(); toast("Plan gespeichert");
  }
  else if(act==="del-plan"){
    if(!ui.planDel){ ui.planDel=true; render(); return; }
    state.routines=state.routines.filter(r=>r.id!==ui.plan.id);
    ui.plan=null; save(); toast("Plan gelöscht");
  }
  else if(act==="add-day"){ const D=ui.plan.days; let n=D.length+1; while(D.some(d=>d.name==="Tag "+n)) n++; D.push({id:uid(), name:"Tag "+n, exercises:[]}); }
  else if(act==="del-day"){ cutUndo(ui.plan.days,+el.dataset.d,"Trainingstag entfernt"); }
  else if(act==="open-day-ex"){ ui.planDay=+el.dataset.d; openModal("plan-ex"); return; }
  else if(act==="plan-add-ex"){
    if(!ui.plan){ ui.modal=null; render(); return; }
    if(!ui.plan.days.length) ui.plan.days.push({id:uid(), name:"Tag 1", exercises:[]});
    const pd=ui.plan.days[ui.planDay]||ui.plan.days[0];
    // Planvorlage: immer 2 Sätze à 6 Wdh., Gewicht vom letzten Training. Plank zählt Sekunden (Wert bleibt), Körpergewicht startet bei 0 kg.
    const id=el.dataset.id, hold=id==="plank", hist=(state.workouts||[]).some(w=>(w.exercises||[]).some(e=>e.id===id&&(e.sets||[]).some(s=>s.done)));
    const last=startSets(id, 2), bw=!hist&&(EX[id]||{}).eq==="Körpergewicht";
    pd.exercises.push({id, sets:[0,1].map(i=>{ const s=last[i]||last[last.length-1]; return {kg:bw?0:s.kg, ...(hold?{reps:0,sec:s.sec||30}:{reps:6})}; })});
    ui.modal=null;
  }
  else if(act==="plan-del-ex"){ ui.modal=null; cutUndo(ui.plan.days[+el.dataset.d].exercises,+el.dataset.e,"Übung entfernt"); }
  // Menü ⋯ einer Übung (Training und Routine)
  else if(act==="ex-menu"){ openModal("ex-menu",{d:el.dataset.d!=null?+el.dataset.d:null, e:+el.dataset.e}); return; }
  else if(act==="ex-up"||act==="ex-down"){ const m={d:el.dataset.d!=null?+el.dataset.d:null, e:+el.dataset.e}, L=exMenuList(m), j=m.e+(act==="ex-up"?-1:1); if(L[m.e]&&L[j]){ [L[m.e],L[j]]=[L[j],L[m.e]]; ui.modal={type:"ex-menu",payload:{d:m.d,e:j}}; } }
  else if(act==="ex-warm"){ const x=ui.workout&&ui.workout.exercises[+el.dataset.e]; if(x) addWarm(x); ui.modal=null; }
  else if(act==="ex-warm-del"){ const x=ui.workout&&ui.workout.exercises[+el.dataset.e], i=x?x.sets.map(s=>!!s.w).lastIndexOf(true):-1; if(i>=0) x.sets.splice(i,1); ui.modal=null; }
  else if(act==="ex-set-del"){ const x=ui.workout&&ui.workout.exercises[+el.dataset.e]; if(x&&workSets(x).length>1) x.sets.pop(); ui.modal=null; }
  else if(act==="ex-swap-open"){ ui.swap={d:el.dataset.d!=null?+el.dataset.d:null, e:+el.dataset.e}; ui.exQuery=""; ui.exGroup="Alle"; openModal("ex-swap"); return; }
  else if(act==="ex-swap"){ exSwap(el.dataset.id); }
  else if(act==="plan-set"){ planSetEdit(el.dataset.d,el.dataset.e,el.dataset.k,+el.dataset.v); }
  else if(act==="add-custom-ex"){
    const input=document.getElementById("custom-ex");
    const name=(input&&input.value||"").trim();
    if(!name){ toast("Name fehlt"); return; }
    const id="x-"+uid();
    state.customEx=state.customEx||[];
    state.customEx.push({id, name});
    if(el.dataset.mode==="swap"){ exSwap(id); save(); }
    else if(el.dataset.mode==="edit"){ woAddEx(id); save(); render(); return; }
    else if(el.dataset.mode==="plan" && ui.plan){ if(!ui.plan.days.length) ui.plan.days.push({id:uid(), name:"Tag 1", exercises:[]}); const pd=ui.plan.days[ui.planDay]||ui.plan.days[0]; pd.exercises.push({id, sets:[{kg:20,reps:6},{kg:20,reps:6}]}); }
    else if(ui.workout) ui.workout.exercises.push({id, sets:[{kg:20,reps:6,done:false}]});
    ui.modal=null; save();
  }
  else if(act==="cancel-wo"){
    // Schon Sätze erledigt: erst nach zweitem Tippen verwerfen (sonst ist das Training mit einem Fehltipp weg)
    const done=(ui.workout&&ui.workout.exercises||[]).some(x=>(x.sets||[]).some(st=>st.done));
    if(done&&!ui.woCancelArm){ ui.woCancelArm=true; clearTimeout(ui.woCancelT); ui.woCancelT=setTimeout(()=>{ ui.woCancelArm=false; },3000); toast("Nochmal tippen, um das Training zu verwerfen"); return; }
    ui.woCancelArm=false; ui.workout=null; ui.rest=0; ui.restEnd=0; stopTick(); if(done) toast("Training verworfen"); }
  else if(act==="finish-wo"){
    const w=ui.workout, L=w.exercises.flatMap(workSets), open=L.filter(x=>!x.done).length;
    if(open===L.length){ toast("Mindestens einen Satz abhaken"); return; }
    // Noch offene Sätze: erst nach zweitem Tippen beenden (ein gespeichertes Training lässt sich nicht fortsetzen)
    if(open&&!ui.woFinArm){ ui.woFinArm=true; clearTimeout(ui.woFinT); ui.woFinT=setTimeout(()=>{ ui.woFinArm=false; },4000); toast(`Noch ${open} ${open===1?"Satz":"Sätze"} offen – zum Beenden nochmal tippen`); return; }
    ui.woFinArm=false;
    const wid=woStore(w); if(!wid) return;   // Speicher voll: Training offen lassen statt verlieren
    ui.workout=null; ui.rest=0; ui.restEnd=0; stopTick();
    if(woRecords(wid).length) openModal("wo-done",wid); else toast("Training gespeichert");
  }
  else if(act==="toggle-set"){
    const s=ui.workout&&((ui.workout.exercises[+el.dataset.e]||{}).sets||[])[+el.dataset.s]; if(!s) return;
    if(!s.done&&!(s.reps>0||s.sec>0)){ toast(isTimed(ui.workout.exercises[+el.dataset.e])?"Erst Sekunden eintragen":"Erst Wiederholungen eintragen"); return; }
    s.done=!s.done;
    if(s.done){ ui.workout.tl=Date.now(); ui.rest=state.profile.restSec||90; ui.restEnd=Date.now()+ui.rest*1000; restAudio(); }
  }
  else if(act==="step-up"){   // Steigerung übernehmen: nur noch nicht abgehakte Sätze ändern
    const e=ui.workout&&ui.workout.exercises[+el.dataset.e], n=e&&nextStep(e.id); if(!n) return;
    workSets(e).forEach((s,i)=>{ if(!s.done) Object.assign(s,n[i]||n[n.length-1]); });
  }
  else if(act==="rest-pick"){ const v=+el.dataset.v; if(REST_OPTS.includes(v)){ state.profile.restSec=v; save(); } }
  else if(act==="add-set"){ const sets=ui.workout.exercises[+el.dataset.e].sets; const last=sets[sets.length-1]||{kg:20,reps:6}; sets.push(Object.assign({kg:last.kg,reps:last.reps,done:false},last.sec>0?{sec:last.sec}:{})); }
  else if(act==="del-ex"){ ui.modal=null; cutUndo(ui.workout.exercises,+el.dataset.e,"Übung entfernt"); }
  else if(act==="add-ex"){ if(!ui.workout){ ui.modal=null; render(); return; } ui.workout.exercises.push({id:el.dataset.id, sets:startSets(el.dataset.id, 1).map(s=>({...s, done:false}))}); ui.modal=null; }
  else if(act==="note-open"){
    ui.noteOpen=el.dataset.id; render();
    const t=[...document.querySelectorAll('textarea[data-act="ex-note"]')].find(x=>x.dataset.id===ui.noteOpen); if(t) t.focus();
    return;
  }
  else if(act==="note-del"){ const id=el.dataset.id; const had=!!(state.exNotes||{})[id]; if(state.exNotes) delete state.exNotes[id]; ui.noteOpen=null; save(); if(had) toast("Notiz gelöscht"); }
  else if(act==="rest-adj"){ if(ui.rest>0){ ui.rest=Math.max(0,Math.min(600,ui.rest+(+el.dataset.v||0))); ui.restEnd=ui.rest?Date.now()+ui.rest*1000:0; restAudio(); } }
  else if(act==="rest-skip"){ ui.rest=0; ui.restEnd=0; }
  else if(act==="dash-close"){ ui.dash=null; ui.rEdit=false; }
  else if(act==="cal-mode"){ ui.cal=el.dataset.v; ui.calOff=0; }
  else if(act==="cal-shift") ui.calOff=Math.max(0,(ui.calOff||0)+(+el.dataset.v));
  else if(act==="cal-jump"){ ui.cal="month"; ui.calOff=Math.max(0,+el.dataset.v); }
  else if(act==="cal-day"){
    const hits=workoutOn(el.dataset.v);
    if(hits.length===1) openModal("wo-detail", hits[0].id);
    else if(hits.length||el.dataset.v<=todayIso()) openModal("wo-day", el.dataset.v);
    else toast("Kein Training an dem Tag");
    return;
  }
  else if(act==="save-measure"){
    state.measures=state.measures||[];
    // Heute schon gemessen: die neuen Werte ergänzen die von vorhin
    const row=Object.assign({date:todayIso()},state.measures.find(m=>m.date===todayIso())), N=M_FIELDS.map(([k])=>[k,measNum("m-"+k)]);
    if(!N.some(x=>x[1])){ toast("Bitte mindestens einen Wert eintragen"); return; }
    N.forEach(([k,v])=>{ row[k]=v||row[k]||0; });
    state.measures=state.measures.filter(m=>m.date!==todayIso()).concat(row);
    save(); toast("Messung gespeichert");
  }
  else if(act==="m-edit"){ openModal("m-edit",el.dataset.v); return; }
  else if(act==="m-save"){
    const m=state.measures.find(x=>x.date===el.dataset.v), N=M_FIELDS.map(([k])=>[k,measNum("me-"+k)]); if(!m) return;
    if(!N.some(x=>x[1])){ toast("Bitte mindestens einen Wert eintragen"); return; }
    N.forEach(([k,v])=>{ m[k]=v; }); ui.modal=null; save(); toast("Gespeichert");
  }
  else if(act==="m-del"){ ui.modal=null; cutUndo(state.measures,state.measures.findIndex(x=>x.date===el.dataset.v),"Messung gelöscht"); save(); }
  else if(act==="wrange"){ ui.wrange=el.dataset.v; ui.wpick=null; }
  else if(act==="w-pick"){ ui.wpick = ui.wpick===el.dataset.v ? null : el.dataset.v; }
  else if(act==="plan-step"){
    const key="p-"+el.dataset.id+"-"+el.dataset.i;
    day().checks[key]=day().checks[key]?0:1;
    if(el.dataset.id==="schlaf") day().checks.schlaf = coachPlans().schlaf.steps.every((_,i)=>day().checks["p-schlaf-"+i])?1:0;
    if(el.dataset.id==="haut"||el.dataset.id==="haare"||el.dataset.id==="koerper"){
      const id=el.dataset.id;
      day().checks.pflege = coachPlans()[id].steps.every((_,i)=>day().checks["p-"+id+"-"+i])?1:day().checks.pflege;
    }
    save();
  }
  else if(act==="haut-reset"){ state.hautPlan=false; save(); }
  else if(act==="goal-weeks"){ const gw=goalWeeks()||8; state.profile.goalDate=addDays(todayIso(), 7*gw); save(); toast(`Ziel in ${gw} Wochen`); }
  else if(act==="goal-date-del"){ delete p.goalDate; ui.modal=null; save(); toast("Datum gelöscht"); }
  else if(act==="affiliate") toast("Anzeige · Score bleibt gleich");
  else if(act==="w-edit"){ const w=state.weights.find(x=>x.date===el.dataset.v); if(!w) return; ui.draftKg=w.kg; openModal("w-edit", w.date); ui.confirmDel=false; render(); return; }
  else if(act==="w-edit-step"){ const i=document.getElementById("w-edit-kg"); const v=+((i&&i.value)||ui.draftKg).toString().replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",","."); ui.draftKg=Math.max(35,Math.min(220,+((v||ui.draftKg)+ +el.dataset.d).toFixed(1))); if(i){ i.value=numIn(ui.draftKg.toFixed(1)); return; } }
  else if(act==="w-save"){
    const i=document.getElementById("w-edit-kg"), kg=+(String(i&&i.value||"").replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",","."));
    if(!(kg>=35&&kg<=220)){ toast("Bitte 35–220 kg eingeben"); return; }
    const w=state.weights.find(x=>x.date===el.dataset.v); if(!w) return;
    if(weightAsk(+kg.toFixed(1),w.date)) return;
    weightPut(w.date,+kg.toFixed(1)); ui.modal={type:"entries"}; save(); toast("Gespeichert");
  }
  else if(act==="w-del-ask"){ ui.confirmDel=true; }
  else if(act==="del-cancel"){ ui.confirmDel=false; }
  else if(act==="w-del-go"){
    const d=ui.modal&&ui.modal.payload;
    state.weights.filter(x=>x.date===d&&x.src==="h").forEach(()=>{ state.hDel=state.hDel||{}; state.hDel[d]=1; });   // aus Apple Health gelöscht: nicht wieder holen
    state.weights=state.weights.filter(x=>x.date!==d);
    if(state.weights.length) p.weight=lastWeight(); else if(+p.wPrev>0) p.weight=+p.wPrev;   // letzter Eintrag weg: wieder das Gewicht davor
    if(!state.weights.length) delete p.wPrev; autoGoals();
    ui.confirmDel=false; ui.modal={type:"entries"}; save(); toast("Eintrag gelöscht");
  }
  else if(act==="wo-edit"){
    const w=state.workouts.find(x=>x.id===el.dataset.id); if(!w) return;
    const c=JSON.parse(JSON.stringify(w));
    c.exercises=(c.exercises||[]).map(e=>({...e, sets:(e.sets||[]).filter(s=>s.done)})).filter(e=>e.sets.length);
    ui.woEdit=c; openModal("wo-edit"); return;
  }
  else if(act==="wo-again"){
    const w=state.workouts.find(x=>x.id===el.dataset.id), L=w?woAgain(w):[]; if(!L.length||ui.workout) return;
    ui.workout={ name:w.name, t0:Date.now(), exercises:L }; ui.modal=null; ui.dash=null; startTick();
  }
  else if(act==="wo-late"){   // Training nachtragen: leer oder mit den Übungen eines Trainingstags
    const r=(state.routines||[]).find(x=>x.id===el.dataset.rid), d=r&&(r.days||[]).find(x=>x.id===el.dataset.did);
    ui.woEdit={ id:null, date:el.dataset.v, name:d?r.name+" · "+d.name:"Training", min:0, exercises:d?(d.exercises||[]).map(e=>({id:e.id, sets:planSets(e).map(s=>({...s,done:true}))})):[] };
    openModal(d?"wo-edit":"wo-add"); return;
  }
  else if(act==="wo-add-open"){ ui.exQuery=""; ui.exGroup="Alle"; openModal("wo-add"); return; }
  else if(act==="wo-add-ex"){ woAddEx(el.dataset.id); }
  else if(act==="wo-add-set"){ const L=ui.woEdit.exercises[+el.dataset.e].sets; L.push({...L[L.length-1],done:true}); }
  else if(act==="wo-del-set"){ const e=ui.woEdit.exercises[+el.dataset.e]; e.sets.splice(+el.dataset.s,1); if(!e.sets.length) ui.woEdit.exercises.splice(+el.dataset.e,1); }
  else if(act==="wo-save"){
    const c=ui.woEdit; if(!c) return;
    const orig=c.id==null?{exercises:[1]}:state.workouts.find(x=>x.id===c.id); if(!orig) return;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(c.date||"")||c.date>todayIso()){ toast("Bitte ein gültiges Datum wählen"); return; }
    c.name=String(c.name||"").trim().slice(0,60)||"Training";
    c.min=Math.max(0,Math.min(1440,Math.round(+c.min||0))); c.seconds=c.min*60;   // leer = unbekannt
    c.exercises.forEach(e=>{ e.sets=e.sets.filter(s=>s.reps>0||s.sec>0); }); c.exercises=c.exercises.filter(e=>e.sets.length);
    if((orig.exercises||[]).length){
      c.sets=c.exercises.reduce((n,e)=>n+e.sets.length,0);
      if(!c.sets){ toast(c.id==null?"Bitte mindestens eine Übung hinzufügen":"Kein Satz mehr übrig – lösch das Training stattdessen"); return; }
      c.volume=Math.round(c.exercises.reduce((n,e)=>n+e.sets.reduce((a,s)=>a+setVol(e.id,s),0),0));
    }
    const oldDate=orig.date;
    if(c.id==null){ c.id=uid(); state.workouts=state.workouts.concat(c); }
    state.workouts=state.workouts.map(x=>x.id===c.id?c:x).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
    if(oldDate) syncSport(oldDate); syncSport(c.date); if(!state.days[c.date]){ day(c.date); syncSport(c.date); }
    ui.woEdit=null; ui.modal={type:"wo-detail",payload:c.id}; save(); toast("Gespeichert");
  }
  else if(act==="wo-del-ask"){ openModal("wo-del", el.dataset.id); return; }
  else if(act==="wo-del-go"){
    const w=state.workouts.find(x=>x.id===el.dataset.id); if(!w) return;
    state.workouts=state.workouts.filter(x=>x.id!==w.id); syncSport(w.date);
    ui.modal=null; save(); toast("Training gelöscht");
  }
  else if(act==="import-pick"){ pickImport(); return; }
  else if(act==="import-go"){
    if(!ui.importData) return;
    const old=state, ph=ui.importPh||[];
    state=ui.importData; state.onboarded=!!state.profile.adult; state.tab=old.onboarded?"profil":"heute"; state.date=todayIso();   // nicht auf dem Tag des Exports stehen bleiben
    // Alter in der Datei nicht bestätigt: direkt die Altersfrage, nicht die Startseite (dort ersetzt „Mit Beispieldaten ansehen“ alles)
    if(!state.onboarded){ state.obRedo=true; state.step=0; }
    ui.importData=ui.importPh=null; ui.modal=null;
    // Passt die Datei nicht in den Speicher: alte Daten behalten (sonst wäre der Import nach dem Schließen still verschwunden)
    if(!save()){ state=old; save(); toast("Die Datei ist zu groß für den Speicher. Deine bisherigen Daten bleiben."); return; }
    ui.workout=null; ui.plan=null; ui.dash=null;
    applyTheme();
    // Fotos in einem Schritt dazulegen: Passen sie nicht, gelten wieder die alten Daten (nichts halb übernehmen)
    if(ph.length){ toast("Fotos werden übernommen…"); phImport(ph).then(impDone,()=>{ state=old; save(); applyTheme(); toast("Die Fotos passen nicht in den Speicher. Deine bisherigen Daten bleiben."); }); return; }
    impDone();
  }
  else if(act==="reset"){ ui.resetTxt=""; openModal("reset"); return; }
  else if(act==="backup"){ downloadBackup(); return; }
  else if(act==="bk-ph"){ if(ui.bk){ ui.bk.ph=!ui.bk.ph; bkPrep(); } }
  else if(act==="bk-go"){ if(ui.bk&&ui.bk.file) bkSend(ui.bk.file); return; }
  else if(act==="bk-back"){ bkBack(); }
  else if(act==="reset-go"){
    if(!resetOk(ui.resetTxt)) return;
    try{ [KEY,KEY+"-kaputt",LIVE_KEY,PLAN_KEY,REM_FIRED].forEach(k=>localStorage.removeItem(k)); }catch(e){} liveLast=planLast=null; loadBroken=false; state=fresh(); ui.resetTxt=""; ui.modal=null; ui.workout=null; ui.plan=null; ui.dash=null; stopTick(); applyTheme(); remSoon(); mirWipe(); toast("Alle Daten gelöscht");
    phClearAll().then(()=>render());   // Fortschrittsfotos (IndexedDB) auch löschen
  }
  render();
});
// Anzahl fertig getippt (2,3 → 2½, leer → alter Wert): Anzeige nachziehen
document.getElementById("app").addEventListener("change", e=>{ const t=e.target;
  if(t.dataset.act==="body-num"){ if(bodyNum(t)==null) toast(`Bitte einen Wert zwischen ${de(+t.dataset.min,+t.dataset.min%1?1:0)} und ${t.dataset.max} eingeben.`); t.value=t.defaultValue=numIn(state.profile[t.dataset.k]); return; }   // ungültig: alter Wert bleibt
  if(t.id!=="qty-in"||!ui.qty) return; t.value=numIn(ui.qty); });
// Eigenen Routine-Punkt umbenennen: gilt beim Verlassen des Feldes. Leer oder doppelt: alter Name bleibt
document.getElementById("app").addEventListener("change", e=>{ const el=e.target; if(el.dataset.act!=="r-name") return;
  const r=(state.coach.routine||[]).find(x=>x.id===el.dataset.id), t=el.value.trim().slice(0,60); if(!r) return;
  if(!t||rTaken(t,r.id)){ el.value=r.title; if(t) setTimeout(()=>toast("Gibt es schon"),0); return; }
  r.title=t; r.own=1; el.value=t; save(); });
document.getElementById("app").addEventListener("input", e=>{
  const el=e.target.closest("[data-act]"); if(!el) return;
  if(el.dataset.act==="input"){ state.profile[el.dataset.k]=el.value; save(); }
  if(el.dataset.act==="ob-num"){
    const k=el.dataset.k, v=parseFloat(String(el.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",","."));
    if(isFinite(v)){ state.profile[k]=v; obMark(k); if(k==="weight"&&!state.ob.target&&!obNumBad("weight")) state.profile.target=obDefaultTarget(); save(); }
    else if(String(el.value).trim()===""&&OB_RANGE_KEYS.includes(k)){ state.profile[k]=""; save(); }
    const h=document.getElementById("ob-hint"); if(h) h.innerHTML=OB_RANGE_KEYS.includes(k)?obNumsHint():obNumHint(k);
    const nb=document.querySelector('[data-act="ob-next"]'); if(nb&&OB_RANGE_KEYS.includes(k)) nb.disabled=OB_RANGE_KEYS.some(obNumBad);
  }
  if(el.dataset.act==="body-num"){
    const v=bodyNum(el), p=state.profile, k=el.dataset.k; if(v==null) return;
    p[k]=v; el.defaultValue=el.value;   // schon gespeichert: Das Fenster lässt sich normal schließen
    if(k==="height"){ p.target=Math.max(obMinTarget(),+p.target); const t=document.getElementById("bd-target"); if(t){ t.dataset.min=obMinTarget(); t.value=t.defaultValue=numIn(p.target); } }
    autoGoals(); save(); const h=document.getElementById("tg-hint"); if(h) h.textContent=targetHint(lastWeight());
  }
  if(el.dataset.act==="reset-type"){ ui.resetTxt=el.value; const b=document.getElementById("reset-go"); if(b) b.disabled=!resetOk(el.value); }
  if(el.dataset.act==="query"){
    ui.query=el.value; ui.scanMax=30;
    const box=document.getElementById("scan-results"), tabs=document.getElementById("scan-tabs");
    if(tabs) tabs.innerHTML=ui.query.trim()?"":scanTabs();
    if(box) box.innerHTML=scanResults(); else render();
  }
  if(el.dataset.act==="ai-type") aiTyped(el.value);
  if(el.dataset.act==="ai-g"){
    const k=+el.dataset.i, it=(ui.aiRes||[])[k]; if(!it) return;
    const v=parseFloat(String(el.value).replace(DE_THOUS,x=>x.replace(/[.,]/g,"")).replace(",","."));
    it.grams=isFinite(v)?Math.max(0,Math.min(10000,Math.round(v))):0; it.u=null; it.q=null; it.txt="";
    if(it.water) it.glasses=Math.max(1,Math.round(it.grams/250));
    ui.aiOv=ui.aiOv||{}; ui.aiOv[it.key]=Object.assign(ui.aiOv[it.key]||{},{grams:it.grams});
    const fo=ui.aiRes.filter(x=>!x.water), kc=document.getElementById("ai-k"+k), tt=document.getElementById("ai-tot"), tp=document.getElementById("ai-pro");
    if(kc) kc.textContent=showKcal()?aiK(it):aiP(it); if(tt) tt.textContent=fo.reduce((t,x)=>t+aiK(x),0); if(tp) tp.textContent=Math.round(fo.reduce((t,x)=>t+x.protein*x.grams/100,0));
  }
  if(el.dataset.act==="qty-in"){ const it=allItems().find(p=>p.id===el.dataset.id), u=it&&unitsFor(it).find(x=>x.k===ui.unit), v=+String(el.value).replace(",","."); if(u&&v>0){ qtySet(u,v); amtSync(it); } }
  if(el.dataset.act==="portion-in"){ ui.unit="g"; ui.qty=null; ui.portion=Math.max(0,+String(el.value).replace(DE_THOUS,x=>x.replace(/[.,]/g,"")).replace(",",".")||0); if(ui.portion>MAX_G){ ui.portion=MAX_G; el.value=MAX_G; } const it=allItems().find(p=>p.id===el.dataset.id); if(it) amtSync(it); }
  if(el.dataset.act==="w-kg"){ const v=+String(el.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",","."); if(v) ui.draftKg=v; }
  if(el.dataset.act==="wo-f"&&ui.woEdit){ ui.woEdit[el.dataset.k]=el.value; }
  if(el.dataset.act==="wo-set"&&ui.woEdit){ const st=ui.woEdit.exercises[+el.dataset.e].sets[+el.dataset.s]; const v=Math.max(0,+String(el.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",",".")||0); st[el.dataset.f]=el.dataset.f==="kg"?Math.min(1000,Math.round(v*100)/100):Math.min(el.dataset.f==="sec"?86400:1000,Math.round(v)); }
  if(el.dataset.act==="plan-kg"){ planSetEdit(el.dataset.d,el.dataset.e,"kg",Math.max(0,Math.min(1000,Math.round((+String(el.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",",".")||0)*100)/100))); liveSave(); }
  if((el.dataset.act==="set-kg"||el.dataset.act==="set-reps")&&ui.workout){
    const st=((ui.workout.exercises[+el.dataset.e]||{}).sets||[])[+el.dataset.s]; if(!st) return;
    const v=parseFloat(String(el.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",","."));
    if(el.dataset.act==="set-kg"){
      // Noch offene Sätze darunter mit demselben alten Gewicht ziehen mit (gemerkt beim ersten Tippen, sonst zählten Zwischenstände wie „5“ von „55“)
      const S=ui.workout.exercises[+el.dataset.e].sets;
      if(!ui.kgPull||ui.kgPull.st!==st) ui.kgPull={st,L:st.w?[]:S.slice(+el.dataset.s+1).filter(s=>!s.w&&!s.done&&(+s.kg||0)===(+st.kg||0))};
      st.kg=isFinite(v)?Math.max(0,Math.min(1000,Math.round(v*100)/100)):0;
      if(isFinite(v)) ui.kgPull.L.forEach(s=>{ if(s.done) return; s.kg=st.kg; const i=document.querySelector(`input[data-act="set-kg"][data-e="${el.dataset.e}"][data-s="${S.indexOf(s)}"]`); if(i) i.value=numIn(s.kg); });
    }
    else if(el.dataset.sec) st.sec=isFinite(v)?Math.max(0,Math.min(86400,Math.round(v))):0;
    else st.reps=isFinite(v)?Math.max(0,Math.min(1000,Math.round(v))):0;
    liveSave();
  }
  if(el.dataset.act==="ex-note"){
    const id=el.dataset.id, v=String(el.value).slice(0,300);
    state.exNotes=state.exNotes||{};
    if(v.trim()) state.exNotes[id]=v; else delete state.exNotes[id];
    noteGrow(el); save();
    // gleiche Übung zweimal im Training: anderes Feld mitziehen
    document.querySelectorAll('textarea[data-act="ex-note"]').forEach(t=>{ if(t!==el&&t.dataset.id===id) t.value=v; });
  }
  if(el.dataset.act==="plan-name"){ ui.plan.name=el.value; liveSave(); }
  if(el.dataset.act==="day-name"){ ui.plan.days[+el.dataset.d].name=el.value; liveSave(); }
  if(el.dataset.act==="ex-query"){
    ui.exQuery=el.value; render();
    const n=document.querySelector('input[data-act="ex-query"]');
    if(n){ n.focus(); n.setSelectionRange(ui.exQuery.length, ui.exQuery.length); }
  }
});
// Gewicht/Wdh antippen: Zahl ist markiert und wird beim Tippen ersetzt (kein Löschen nötig)
document.getElementById("app").addEventListener("focusin",e=>{ const t=e.target; ui.kgPull=null; if(t.matches&&t.matches("table.sets input,.inp-s,#pl-kg,.st-in")) setTimeout(()=>{ try{ if(document.activeElement===t) t.select(); }catch(_){} },0); });
applyTheme();
render();
// Tageswechsel: Wer gerade „Heute“ ansieht, landet nach Mitternacht automatisch beim neuen Tag
// (beim Zurückkehren in die App und jede Minute, solange sie offen ist)
let shownToday=todayIso();
function dayRoll(back){
  const t=todayIso(); if(t===shownToday) return;
  // Zurück in der App nach Mitternacht: offenes Fenster schließen, sonst landet der Eintrag beim Vortag
  if(back===true&&ui.modal&&state.date===shownToday) closeModal();
  // Am nächsten Tag zurück in der App: immer bei „Heute“ beginnen, auch wenn zuletzt ein älterer Tag offen war (sonst landet das Frühstück dort)
  if(state.date===shownToday||(back===true&&!ui.modal)){ if(ui.modal) return; state.date=t; render(); }   // offenes Fenster: später erneut versuchen
  else if(!ui.modal&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||"")) render();   // „Gestern“ stimmt sonst nicht mehr
  // Neuer Monat, ohne dass die App neu gestartet wurde (Handys halten sie tagelang im Hintergrund): Hinweis auf die Monats-Story
  if(back===true&&t.slice(0,7)!==shownToday.slice(0,7)) setTimeout(()=>{ if(!ui.workout&&!ui.plan&&!ui.modal&&!ui.wr&&!ui.wrBanner) wrStart(); },700);
  shownToday=t;
}
setInterval(()=>dayRoll(),60000);
let awayDay=null;   // Tag, an dem die App in den Hintergrund ging
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState!=="visible"){ awayDay=todayIso(); return; }
  dayRoll(true); const t=todayIso(); if(awayDay&&awayDay!==t&&state.date!==t&&!ui.modal){ state.date=t; render(); } awayDay=null; });
// Zweites Fenster/zweiter Tab hat gespeichert: dessen Stand übernehmen, sonst überschreiben sich beide
addEventListener("storage",e=>{ if(e.key!==KEY||!e.newValue) return;
  try{ const n=normalize(JSON.parse(e.newValue)); n.date=state.date; n.tab=state.tab; n.step=state.step; state=n; }catch(_){ return; }
  const a=document.activeElement; if(!ui.modal&&!ui.plan&&!ui.woEdit&&!(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))) render(); });
// Speicher dauerhaft anfragen, damit der Browser die Daten nicht bei Platzmangel löscht
try{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); }catch(e){}
try{ remSoon(); }catch(e){}


mirInit(bootHad); document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden"&&mirT) mirWrite(); });
// In der Store-App liegen alle Dateien schon auf dem Gerät. Ein Zwischenspeicher würde nach einem Update nur alte Dateien zeigen
if("serviceWorker" in navigator && webOk() && !istStoreApp()) window.addEventListener("load",()=>{ try{ navigator.serviceWorker.register("sw.js").catch(()=>{}); }catch(e){} });

// Halb ausgefülltes Formular? Dann schließt es weder ein Wisch noch ein Tipp auf den Hintergrund.
// (nach einem Neuaufbau gilt Getipptes als Vorgabe: Formular-Felder und bearbeitete Trainings deshalb eigens prüfen)
function formDirty(c){
  return (ui.modal&&ui.modal.type==="wo-edit")||FORM_IDS.some(id=>{ const i=document.getElementById(id); return i&&!["c-g","c-bc"].includes(id)&&i.value.trim(); })||[...c.querySelectorAll("input,textarea")].some(i=>!i.closest(".amt")&&!["query","ex-query"].includes(i.dataset.act)&&!["checkbox","radio"].includes(i.type)&&i.value!==i.defaultValue);
}
let swipeY=null;
// Tagebuch: waagerecht wischen wechselt den Tag (rechts = Tag zurück, links = Tag vor, nie in die Zukunft).
// 40 px an beiden Rändern bleiben frei für die Zurück-Geste des Handys. Zählt nur, wenn der Finger klar waagerecht und zügig
// geht und die Seite dabei nicht gerollt ist – sonst landet man beim Scrollen aus Versehen am falschen Tag.
{ const root=document.getElementById("app"); let s=null;
  root.addEventListener("touchstart",e=>{ s=null; const t=e.touches[0]; if(e.touches.length!==1||state.tab!=="heute"||!state.onboarded||ui.modal||ui.dash||ui.workout||ui.plan||ui.wr||ui.exInfo) return;
    const sc=e.target.closest(".scroll"); if(!sc||t.clientX<40||t.clientX>innerWidth-40) return; s={x:t.clientX,y:t.clientY,t:Date.now(),sc,top:sc.scrollTop}; },{passive:true});
  root.addEventListener("touchmove",e=>{ if(!s) return; const t=e.touches[0], x=Math.abs(t.clientX-s.x), y=Math.abs(t.clientY-s.y); if(e.touches.length!==1||y>12&&y>x*.5) s=null; },{passive:true});
  root.addEventListener("touchend",e=>{ const g=s; s=null; const t=e.changedTouches[0]; if(!g||!t||ui.modal) return; const x=t.clientX-g.x, y=Math.abs(t.clientY-g.y);
    if(Math.abs(x)<70||y>Math.abs(x)*.4||Date.now()-g.t>600||Math.abs(g.sc.scrollTop-g.top)>4) return;
    const next=addDays(state.date,x>0?-1:1); if(next>todayIso()) return; state.date=next; save(); render(); },{passive:true});
  root.addEventListener("touchcancel",()=>{ s=null; },{passive:true}); }
document.getElementById("app").addEventListener("touchstart",e=>{ swipeY=e.target.closest(".amt.open")?e.touches[0].clientY:null; },{passive:true});
document.getElementById("app").addEventListener("touchend",e=>{
  if(swipeY==null) return; const dy=e.changedTouches[0].clientY-swipeY; swipeY=null;
  if(dy>50){ const a=document.querySelector(".amt"); if(a){ a.classList.remove("open"); ui.amtOpen=false; const i=document.getElementById("portion"); if(i) i.blur(); } }
},{passive:true});
// Fenster nach unten wischen schließt es (nur wenn der Inhalt ganz oben steht). Folgt dem Finger, zu kurz gewischt = springt zurück.
let sw=null;
(()=>{ const root=document.getElementById("app");
  root.addEventListener("touchstart",e=>{ sw=null; if(e.touches.length!==1) return; const c=e.target.closest(".sheet:not(.out) > .sheet-card"); if(!c||c.scrollTop>0||e.target.closest(".amt,input,textarea,select,.units,.exchips,video")) return;
    sw={c,x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now(),d:0,on:false}; },{passive:true});
  root.addEventListener("touchmove",e=>{ if(!sw) return; const x=e.touches[0].clientX-sw.x, y=e.touches[0].clientY-sw.y;
    if(!sw.on){ if(Math.abs(x)>10&&Math.abs(x)>Math.abs(y)||y<-6||sw.c.scrollTop>0){ sw=null; return; } if(y<10) return; sw.on=true; sw.y+=10; sw.c.style.animation="none"; sw.c.style.transition="none"; }
    sw.d=Math.max(0,e.touches[0].clientY-sw.y); sw.c.style.transform=`translateY(${sw.d}px)`; },{passive:true});
  const end=e=>{ const s=sw; sw=null; if(!s||!s.on||!s.c.isConnected) return;
    const fast=s.d/Math.max(1,Date.now()-s.t)>.6, go=e.type==="touchend"&&(s.d>Math.min(140,s.c.offsetHeight*.35)||s.d>40&&fast);
    const dirty=formDirty(s.c);   // halb ausgefülltes Formular nicht mit einem Wisch verlieren
    s.c.style.transition=calm()?"none":"transform .2s cubic-bezier(.3,.7,.3,1)";
    if(!go||dirty){ s.c.style.transform=""; return; }
    s.c.style.transform="translateY(100%)"; s.c.parentElement.style.transition="background .2s"; s.c.parentElement.style.background="transparent";
    setTimeout(()=>{ if(ui.modal&&s.c.isConnected){ ui._noOut=true; closeModal(); } },calm()?0:180); };
  root.addEventListener("touchend",end,{passive:true}); root.addEventListener("touchcancel",end,{passive:true});
})();
loadBls(); loadFoodDb();
try{ healthAuto(); }catch(e){}
if(loadBroken) openModal("broken");
else if(liveSaved) toast("Gespeichert: "+T("Training")+" · "+labelDate(iso(new Date(liveSaved))));
else if(planBack) toast("Nicht gesicherte Routine wieder geöffnet");
setTimeout(()=>{ try{ if(!ui.workout&&!ui.plan&&!ui.modal) wrStart(); }catch(e){} },700);   // Monats-Story (wrapped.js)
