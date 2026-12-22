// Life Maxxing – Übungs-Bibliothek: Liste, Suche, Detailseite mit Männchen, Muskeln und Fortschritts-Diagramm.
// Wird nach data.js und figur.js geladen und füllt EX.

const MUSKEL = {
  brust:"Brust", schultern:"Schultern", trizeps:"Trizeps", bizeps:"Bizeps", unterarme:"Unterarme",
  lat:"Latissimus", ruecken:"Oberer Rücken", nacken:"Nacken", unterer:"Unterer Rücken", bauch:"Bauch",
  quads:"Quadrizeps", beinbeuger:"Beinbeuger", gesaess:"Gesäß", waden:"Waden", adduktoren:"Adduktoren", abduktoren:"Abduktoren"
};
const EX_GROUPS = ["Brust","Rücken","Schultern","Arme","Beine","Gesäß","Core","Ganzkörper"];
// [id, Name, Gruppe, Gerät, Bewegungsmuster, Primär, Sekundär]
const EX_LIST = [
  ["bp","Bankdrücken","Brust","Langhantel","bench","brust","trizeps,schultern"],
  ["bp_db","Bankdrücken","Brust","Kurzhantel","bench","brust","trizeps,schultern"],
  ["bp_smith","Bankdrücken","Brust","Smith-Maschine","bench","brust","trizeps,schultern"],
  ["bp_inc","Schrägbankdrücken","Brust","Langhantel","incline","brust","schultern,trizeps"],
  ["bp_inc_db","Schrägbankdrücken","Brust","Kurzhantel","incline","brust","schultern,trizeps"],
  ["bp_inc_smith","Schrägbankdrücken","Brust","Smith-Maschine","incline","brust","schultern,trizeps"],
  ["bp_dec","Negativbankdrücken","Brust","Langhantel","decline","brust","trizeps,schultern"],
  ["bp_dec_db","Negativbankdrücken","Brust","Kurzhantel","decline","brust","trizeps,schultern"],
  ["chest_press","Brustpresse","Brust","Maschine","chest_press","brust","trizeps,schultern"],
  ["fly_db","Fliegende","Brust","Kurzhantel","fly_lying","brust","schultern"],
  ["fly_cable","Cable Crossover","Brust","Kabel","fly","brust","schultern"],
  ["pecdeck","Butterfly","Brust","Maschine","fly_seat","brust","schultern"],
  ["pushup","Liegestütz","Brust","Körpergewicht","pushup","brust","trizeps,schultern,bauch"],
  ["dip","Dips","Brust","Körpergewicht","dip","brust,trizeps","schultern"],
  ["dip_assist","Dips unterstützt","Brust","Maschine","dip","brust,trizeps","schultern"],
  ["pullover","Überzüge","Brust","Kurzhantel","pullover","brust,lat","trizeps"],

  ["row","Rudern vorgebeugt","Rücken","Langhantel","row_bent","lat,ruecken","bizeps,unterer"],
  ["row_db","Einarmiges Rudern","Rücken","Kurzhantel","row_bent","lat,ruecken","bizeps"],
  ["row_tbar","T-Bar-Rudern","Rücken","Langhantel","row_bent","ruecken,lat","bizeps,unterer"],
  ["row_cable","Rudern sitzend","Rücken","Kabel","row_seat","lat,ruecken","bizeps"],
  ["row_machine","Rudern","Rücken","Maschine","row_seat","ruecken,lat","bizeps"],
  ["lat","Latzug","Rücken","Kabel","pulldown","lat","bizeps,ruecken"],
  ["lat_close","Latzug eng","Rücken","Kabel","pulldown","lat","bizeps,ruecken"],
  ["lat_machine","Latzug","Rücken","Maschine","pulldown","lat","bizeps,ruecken"],
  ["pull","Klimmzug","Rücken","Körpergewicht","pullup","lat","bizeps,ruecken,unterarme"],
  ["chin","Chin-up","Rücken","Körpergewicht","pullup","lat,bizeps","ruecken,unterarme"],
  ["pull_assist","Klimmzug unterstützt","Rücken","Maschine","pullup","lat","bizeps,ruecken"],
  ["straight_pd","Lat-Überzug am Kabel","Rücken","Kabel","straight_pd","lat","trizeps,bauch"],
  ["dl","Kreuzheben","Rücken","Langhantel","deadlift","unterer,gesaess,beinbeuger","quads,nacken,unterarme"],
  ["dl_db","Kreuzheben","Rücken","Kurzhantel","deadlift","unterer,gesaess,beinbeuger","quads,unterarme"],
  ["back_ext","Rückenstrecker","Rücken","Körpergewicht","back_ext","unterer","gesaess,beinbeuger"],
  ["back_ext_machine","Rückenstrecker","Rücken","Maschine","back_ext","unterer","gesaess,beinbeuger"],
  ["good_morning","Good Morning","Rücken","Langhantel","good_morning","beinbeuger,unterer","gesaess"],
  ["shrug","Shrugs","Rücken","Langhantel","shrug","nacken","unterarme"],
  ["shrug_db","Shrugs","Rücken","Kurzhantel","shrug","nacken","unterarme"],

  ["ohp","Schulterdrücken","Schultern","Langhantel","ohp","schultern","trizeps,bauch"],
  ["ohp_db","Schulterdrücken sitzend","Schultern","Kurzhantel","ohp_seat","schultern","trizeps"],
  ["ohp_smith","Schulterdrücken sitzend","Schultern","Smith-Maschine","ohp_seat","schultern","trizeps"],
  ["ohp_machine","Schulterpresse","Schultern","Maschine","ohp_seat","schultern","trizeps"],
  ["arnold","Arnold Press","Schultern","Kurzhantel","ohp_seat","schultern","trizeps"],
  ["latraise","Seitheben","Schultern","Kurzhantel","lat_raise","schultern","nacken"],
  ["latraise_cable","Seitheben","Schultern","Kabel","lat_raise","schultern","nacken"],
  ["latraise_machine","Seitheben","Schultern","Maschine","lat_raise","schultern","nacken"],
  ["front_raise","Frontheben","Schultern","Kurzhantel","front_raise","schultern","brust"],
  ["front_raise_cable","Frontheben","Schultern","Kabel","front_raise","schultern","brust"],
  ["rear_fly","Reverse Flys","Schultern","Kurzhantel","rear_fly","schultern,ruecken","nacken"],
  ["rear_fly_cable","Reverse Flys","Schultern","Kabel","rear_fly","schultern,ruecken","nacken"],
  ["rear_fly_machine","Reverse Butterfly","Schultern","Maschine","rev_fly_seat","schultern,ruecken","nacken"],
  ["face","Face Pull","Schultern","Kabel","face_pull","schultern,ruecken","nacken"],
  ["upright","Aufrechtes Rudern","Schultern","Langhantel","upright","schultern,nacken","bizeps"],

  ["curl","Bizepscurl","Arme","Langhantel","curl","bizeps","unterarme"],
  ["curl_db","Bizepscurl","Arme","Kurzhantel","curl","bizeps","unterarme"],
  ["curl_ez","Bizepscurl","Arme","SZ-Stange","curl","bizeps","unterarme"],
  ["curl_cable","Bizepscurl","Arme","Kabel","curl_cable","bizeps","unterarme"],
  ["hammer","Hammer Curl","Arme","Kurzhantel","curl","bizeps","unterarme"],
  ["hammer_cable","Hammer Curl mit Seil","Arme","Kabel","curl_cable","bizeps","unterarme"],
  ["preacher","Scott-Curl","Arme","SZ-Stange","preacher","bizeps","unterarme"],
  ["preacher_db","Scott-Curl","Arme","Kurzhantel","preacher","bizeps","unterarme"],
  ["preacher_machine","Bizepsmaschine","Arme","Maschine","preacher","bizeps","unterarme"],
  ["conc","Konzentrationscurl","Arme","Kurzhantel","preacher","bizeps","unterarme"],
  ["reverse_curl","Reverse Curl","Arme","SZ-Stange","curl","unterarme,bizeps",""],
  ["tri","Trizepsdrücken","Arme","Kabel","pushdown","trizeps",""],
  ["tri_rope","Trizepsdrücken mit Seil","Arme","Kabel","pushdown","trizeps",""],
  ["tri_oh","Trizepsdrücken über Kopf","Arme","Kurzhantel","tri_oh","trizeps",""],
  ["tri_oh_cable","Trizepsdrücken über Kopf","Arme","Kabel","tri_oh","trizeps",""],
  ["skull","Skullcrusher","Arme","SZ-Stange","skull","trizeps",""],
  ["skull_db","Skullcrusher","Arme","Kurzhantel","skull","trizeps",""],
  ["kickback","Trizeps-Kickback","Arme","Kurzhantel","kickback","trizeps",""],
  ["kickback_cable","Trizeps-Kickback","Arme","Kabel","kickback","trizeps",""],
  ["bench_dip","Bankdips","Arme","Körpergewicht","bench_dip","trizeps","brust,schultern"],
  ["bp_close","Enges Bankdrücken","Arme","Langhantel","bench","trizeps","brust,schultern"],
  ["dip_machine","Dip-Maschine","Arme","Maschine","dip","trizeps","brust,schultern"],

  ["sq","Kniebeuge","Beine","Langhantel","squat","quads,gesaess","beinbeuger,unterer,adduktoren"],
  ["sq_smith","Kniebeuge","Beine","Smith-Maschine","squat","quads,gesaess","beinbeuger,adduktoren"],
  ["sq_front","Frontkniebeuge","Beine","Langhantel","squat_front","quads","gesaess,bauch"],
  ["sq_goblet","Goblet Squat","Beine","Kurzhantel","squat_goblet","quads,gesaess","bauch,adduktoren"],
  ["sq_goblet_kb","Goblet Squat","Beine","Kettlebell","squat_goblet","quads,gesaess","bauch,adduktoren"],
  ["sq_bw","Kniebeuge","Beine","Körpergewicht","squat_bw","quads,gesaess","beinbeuger"],
  ["sq_hack","Hackenschmidt","Beine","Maschine","squat","quads","gesaess"],
  ["legpress","Beinpresse","Beine","Maschine","legpress","quads,gesaess","beinbeuger"],
  ["lunge","Ausfallschritt","Beine","Kurzhantel","lunge","quads,gesaess","beinbeuger,adduktoren"],
  ["lunge_bb","Ausfallschritt","Beine","Langhantel","lunge_bb","quads,gesaess","beinbeuger,adduktoren"],
  ["lunge_bw","Ausfallschritt","Beine","Körpergewicht","lunge","quads,gesaess","beinbeuger"],
  ["walk_lunge","Ausfallschritt gehend","Beine","Kurzhantel","lunge","quads,gesaess","beinbeuger,adduktoren"],
  ["bulgarian","Bulgarische Kniebeuge","Beine","Kurzhantel","split_squat","quads,gesaess","beinbeuger,adduktoren"],
  ["stepup","Step-up","Beine","Kurzhantel","stepup","quads,gesaess","beinbeuger"],
  ["bulgarian_bw","Bulgarische Kniebeuge","Beine","Körpergewicht","split_squat","quads,gesaess","beinbeuger,adduktoren"],
  ["stepup_bw","Step-up (Stuhl)","Beine","Körpergewicht","stepup","quads,gesaess","beinbeuger"],
  ["leg_ext","Beinstrecker","Beine","Maschine","leg_ext","quads",""],
  ["leg_curl","Beinbeuger liegend","Beine","Maschine","leg_curl_lying","beinbeuger","waden"],
  ["leg_curl_seat","Beinbeuger sitzend","Beine","Maschine","leg_curl_seat","beinbeuger","waden"],
  ["rdl","Rumänisches Kreuzheben","Beine","Langhantel","rdl","beinbeuger,gesaess","unterer"],
  ["rdl_db","Rumänisches Kreuzheben","Beine","Kurzhantel","rdl","beinbeuger,gesaess","unterer"],
  ["dl_sumo","Sumo-Kreuzheben","Beine","Langhantel","deadlift","gesaess,quads","adduktoren,unterer,beinbeuger"],
  ["calf","Wadenheben stehend","Beine","Maschine","calf","waden",""],
  ["calf_db","Wadenheben","Beine","Kurzhantel","calf","waden",""],
  ["calf_bw","Wadenheben","Beine","Körpergewicht","calf","waden",""],
  ["calf_seat","Wadenheben sitzend","Beine","Maschine","calf_seat","waden",""],
  ["adductor","Adduktoren","Beine","Maschine","adduct","adduktoren",""],

  ["hip","Hip Thrust","Gesäß","Langhantel","hip_thrust","gesaess","beinbeuger,quads"],
  ["hip_smith","Hip Thrust","Gesäß","Smith-Maschine","hip_thrust","gesaess","beinbeuger,quads"],
  ["hip_machine","Hip Thrust","Gesäß","Maschine","hip_thrust","gesaess","beinbeuger,quads"],
  ["bridge","Glute Bridge","Gesäß","Körpergewicht","bridge","gesaess","beinbeuger"],
  ["bridge_bb","Glute Bridge","Gesäß","Langhantel","bridge","gesaess","beinbeuger"],
  ["glute_kick","Glute Kickback","Gesäß","Kabel","glute_kick","gesaess","beinbeuger"],
  ["glute_kick_machine","Glute Kickback","Gesäß","Maschine","glute_kick","gesaess","beinbeuger"],
  ["abductor","Abduktoren","Gesäß","Maschine","abduct","abduktoren,gesaess",""],
  ["kb_swing","Kettlebell Swing","Gesäß","Kettlebell","swing","gesaess,beinbeuger","unterer,schultern,bauch"],

  ["crunch","Crunch","Core","Körpergewicht","crunch","bauch",""],
  ["situp","Sit-up","Core","Körpergewicht","situp","bauch",""],
  ["plank","Plank","Core","Körpergewicht","plank","bauch","schultern,unterer"],
  ["leg_raise","Beinheben liegend","Core","Körpergewicht","leg_raise","bauch",""],
  ["hang_raise","Beinheben hängend","Core","Körpergewicht","hang_raise","bauch","unterarme"],
  ["cable_crunch","Kabel-Crunch","Core","Kabel","cable_crunch","bauch",""],
  ["ab_wheel","Ab Roller","Core","Körpergewicht","ab_wheel","bauch","lat,schultern"],
  ["mountain","Mountain Climber","Core","Körpergewicht","mountain","bauch","schultern,quads"],

  ["jacks","Hampelmann","Ganzkörper","Körpergewicht","jacks","waden,schultern","quads,gesaess"]
];
// Anzeigename: Gerät in Klammern, wenn es denselben Namen mehrfach gibt oder ein Gerät gebraucht wird.
// Steht das Gerät schon im Namen (z. B. „Dip-Maschine“, „Kabel-Crunch“), nicht doppelt anhängen.
(function(){
  const count={};
  EX_LIST.forEach(r=>count[r[1]]=(count[r[1]]||0)+1);
  Object.keys(EX).forEach(k=>delete EX[k]);
  EX_LIST.forEach(([id,name,group,eq,pattern,prim,sec])=>{
    const inName = count[name]===1 && name.toLowerCase().includes(eq.toLowerCase());
    const full = ((eq==="Körpergewicht" && count[name]===1) || inName) ? name : name+" ("+eq+")";
    EX[id]={ id, name:full, base:name, group, eq, pattern, primary:prim?prim.split(","):[], secondary:sec?sec.split(","):[] };
  });
})();

function exInfoOf(id){
  if(EX[id]) return EX[id];
  const c=(state.customEx||[]).find(x=>x.id===id);
  return c ? { id:c.id, name:c.name, group:"Eigene", eq:"", pattern:null, primary:[], secondary:[] } : null;
}
const exThumbCache={};
function exThumb(id){
  if(!exThumbCache[id]) exThumbCache[id]=FIG.svg(exInfoOf(id)||{});
  return `<span class="ex-thumb">${exThumbCache[id]}</span>`;
}
const musLabel=list=>(list||[]).map(m=>MUSKEL[m]||m).join(", ");

// ---------- Daten für Diagramm und Rekorde ----------
function exSessions(id){
  const out=[];
  state.workouts.forEach(w=>(w.exercises||[]).forEach(e=>{
    if(e.id!==id) return;
    const sets=(e.sets||[]).filter(s=>s.done);
    if(!sets.length) return;
    const as=exAssist(id); let kg=as?Infinity:0, reps=0, vol=0, orm=0, sec=0, best=sets[0];
    sets.forEach(s=>{
      const k=+s.kg||0, r=+s.reps||0;
      kg=as?Math.min(kg,k):Math.max(kg,k); reps=Math.max(reps,r); vol+=setVol(id,s); if(!r) sec=Math.max(sec,+s.sec||0);
      if(r&&!as) orm=Math.max(orm, r<=1?k:k*(1+r/30));
      if(k>best.kg||(k===+best.kg&&r>best.reps)) best=s;
    });
    out.push({ date:w.date, kg, reps, sec, vol:Math.round(vol), orm:Math.round(orm*2)/2, best, sets });
  }));
  return out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
}
const kgTxt=v=>de(v, v%1?(v*4%1?1:v*2%1?2:1):0);   // 61,25 bleibt 61,25 (kleine Scheiben), krumme lbs-Werte auf eine Stelle
const secTxt=v=>v>=120?de(v/60,v%60?1:0)+" min":Math.round(v)+" s";
function dYear(s){ return s.slice(0,4)===todayIso().slice(0,4)?dShort(s):fmtD(parseIso(s),{day:"numeric",month:"short",year:"numeric"}); }   // Vorjahre mit Jahreszahl
// Sehr viele Trainings (z. B. 5 Jahre aus einer anderen App): je Zeitabschnitt nur das beste zeigen, sonst ist die Linie nicht lesbar
function exThin(L,m,low){
  if(L.length<=60) return L;
  const t=s=>parseIso(s.date).getTime(), a=t(L[0]), w=(t(L[L.length-1])-a)/50||1, B=new Map();
  L.forEach(s=>{ const k=Math.min(49,Math.floor((t(s)-a)/w)), o=B.get(k); if(!o||(low&&m==="kg"?s[m]<=o[m]:s[m]>=o[m])) B.set(k,s); });
  return [...B.values()];
}
function dShort(s){ return fmtD(parseIso(s),{day:"numeric", month:"short"}); }

// ---------- Liste (Dashboard, Auswahl im Training, Routine) ----------
function exAllIds(){
  return [...Object.keys(EX), ...(state.customEx||[]).map(c=>c.id)];
}
const EX_ADD={plan:"plan-add-ex", swap:"ex-swap", edit:"wo-add-ex"};
function exLibList(mode){
  const q=(ui.exQuery||"").trim().toLowerCase();
  const g=ui.exGroup||"Alle";
  const ids=exAllIds().filter(id=>{
    const x=exInfoOf(id); if(!x) return false;
    if(g!=="Alle" && x.group!==g) return false;
    if(!q) return true;
    return (x.name+" "+x.group+" "+musLabel(x.primary)+" "+musLabel(x.secondary)).toLowerCase().includes(q);
  });
  if(!ids.length) return `<div class="sub li">Keine Übung gefunden. Du kannst sie oben als eigene Übung anlegen.</div>`;
  const add=EX_ADD[mode]||"add-ex";
  const lastBy=lastSets(), row=id=>{
    const x=exInfoOf(id), last=setLast(lastBy.get(id));
    const sub=[musLabel(x.primary)||x.group, last!=="–"?"Zuletzt "+last:""].filter(Boolean).join(" · ");
    if(mode==="dash") return `<button class="exrow" data-act="exi-open" data-id="${id}">${exThumb(id)}<span class="grow"><b>${esc(x.name)}</b><span class="sub">${esc(sub)}</span></span><span class="exrow-go">›</span></button>`;
    return `<div class="exrow"><button class="exrow-main" data-act="${add}" data-id="${id}">${exThumb(id)}<span class="grow"><b>${esc(x.name)}</b><span class="sub">${esc(sub)}</span></span></button><button class="exi-btn" data-act="exi-open" data-id="${id}" data-mode="${mode}" aria-label="Details zu ${esc(x.name)}">i</button></div>`;
  };
  // Ohne Suche: zuerst die zuletzt trainierten, dann nach Muskelgruppe
  if(!q && g==="Alle"){
    const recent=[...new Set([...state.workouts].reverse().flatMap(w=>(w.exercises||[]).filter(e=>(e.sets||[]).some(s=>s.done)).map(e=>e.id)))].filter(id=>exInfoOf(id)).slice(0,6);
    // Beim Tauschen zuerst Übungen für denselben Muskel (Gerät besetzt)
    const old=mode==="swap"&&ui.swap&&(exMenuList(ui.swap)[ui.swap.e]||{}).id, om=old&&(exInfoOf(old)||{primary:[]}).primary[0];
    const same=om?ids.filter(id=>id!==old&&exInfoOf(id).primary[0]===om):[];
    let html=same.length?`<div class="exhead">Gleicher Muskel</div>${same.map(row).join("")}`:recent.length?`<div class="exhead">Zuletzt trainiert</div>${recent.map(row).join("")}`:"";
    [...EX_GROUPS,"Eigene"].forEach(grp=>{
      const list=ids.filter(id=>exInfoOf(id).group===grp);
      if(list.length) html+=`<div class="exhead">${grp}</div>${list.map(row).join("")}`;
    });
    return html;
  }
  return ids.sort((a,b)=>exInfoOf(a).name.localeCompare(exInfoOf(b).name,"de")).map(row).join("");
}
function exFilterBar(mode){
  ui.exlMode=mode;
  const groups=["Alle",...EX_GROUPS, ...((state.customEx||[]).length?["Eigene"]:[])];
  return `<div class="exsearch"><input type="search" data-act="exl-query" value="${esc(ui.exQuery||"")}" placeholder="Übung oder Muskel suchen" autocomplete="off" aria-label="Übung suchen"></div>
    <div class="exchips">${groups.map(x=>`<button class="chip ${(ui.exGroup||"Alle")===x?"on":""}" data-act="exl-group" data-v="${x}">${x}</button>`).join("")}</div>`;
}

// ---------- Detailseite ----------
function exChart(id){
  const all=exSessions(id);
  if(!all.length) return `<div class="exc empty"><div class="exc-ghost">${[22,30,28,40,38,52].map(h=>`<i style="height:${h}%"></i>`).join("")}</div><b>Noch keine Daten</b><div class="sub">Hake Sätze im Training ab – dann siehst du hier, wie dein Gewicht steigt.</div></div>`;
  const hasKg=all.some(s=>s.kg>0), timed=all.some(s=>s.sec>0)&&!all.some(s=>s.reps>0);   // Plank, Laufen: Zeit statt Wiederholungen
  const metrics=timed?[["sec","Längste Zeit"],...(hasKg?[["kg","Schwerstes Gewicht"]]:[])]:exAssist(id)?[["kg","Geringste Unterstützung"],["reps","Meiste Wdh."]]:hasKg?[["kg","Schwerstes Gewicht"],["orm","1RM geschätzt"],["vol","Volumen"]]:[["reps","Meiste Wdh."]];
  let m=ui.exiMetric; if(!metrics.some(x=>x[0]===m)) m=metrics[0][0];
  const range=ui.exiRange||"3m";
  const from=range==="3m"?addDays(todayIso(),-91):range==="1j"?addDays(todayIso(),-365):"0000";
  const data=exThin(all.filter(s=>s.date>=from), m, exAssist(id));
  const inMin=m==="sec"&&data.some(s=>s.sec>=120), unit=m==="reps"?"Wdh.":m==="sec"?(inMin?"min":"s"):"kg";
  const ranges=[["3m","3 Monate"],["1j","1 Jahr"],["all","Alles"]];
  const head=(v,d)=>`<div class="exc-top"><div><b class="exc-val">${v}</b> <span class="exc-date">${d}</span></div></div>`;
  let body;
  if(!data.length){
    body=head("–","")+`<div class="sub t-c py-10">Kein Training in diesem Zeitraum.</div>`;
  } else {
    const W=330, H=176, pl=38, pr=12, pt=14, pb=24;
    const vals=data.map(s=>inMin?s.sec/60:s[m]);
    const max=Math.max(...vals,1);
    const step=niceStep(max/2.2);
    const top=Math.ceil(max/step)*step;
    const t0=parseIso(data[0].date).getTime(), t1=Math.max(parseIso(data[data.length-1].date).getTime(), t0+1);
    const xs=data.map((s,i)=>data.length===1?pl+(W-pl-pr)/2:pl+(parseIso(s.date).getTime()-t0)/(t1-t0)*(W-pl-pr));
    // Zwei Trainings am selben Tag leicht versetzen, damit die Punkte nicht übereinander liegen
    for(let i=1;i<xs.length;i++) if(data[i].date===data[i-1].date) xs[i]=Math.min(W-pr, xs[i-1]+4);
    const ys=vals.map(v=>pt+(1-v/top)*(H-pt-pb));
    let sel=ui.exiPt; if(sel==null||sel>=data.length) sel=data.length-1;
    const ticks=[]; for(let v=0; v<=top+1e-9; v+=step) ticks.push(v);
    const end=data.length-1, mid=Math.round(end/2), xl=[...new Set([0,...(xs[mid]-xs[0]>75&&xs[end]-xs[mid]>75?[mid]:[]),...(xs[end]-xs[0]>50||!end?[end]:[])])];   // Beschriftungen dürfen sich nicht überdecken
    const dLab=s=>daysBetween(data[0].date,data[end].date)>330?fmtD(parseIso(s),{month:"short",year:"2-digit"}):dShort(s);   // über ein Jahr: Monat und Jahr
    const pts=xs.map((x,i)=>x.toFixed(1)+","+ys[i].toFixed(1)).join(" ");
    const area=`M${xs[0].toFixed(1)},${H-pb} L${pts.replace(/ /g," L")} L${xs[xs.length-1].toFixed(1)},${H-pb} Z`;
    body=head(`${kgTxt(vals[sel])} ${unit}`, dYear(data[sel].date))+
    `<svg class="exc-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf ${unit}">
      <defs><linearGradient id="excg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${tc("accent")}" stop-opacity=".18"/><stop offset="1" stop-color="${tc("accent")}" stop-opacity="0"/></linearGradient></defs>
      ${ticks.map(v=>{ const y=pt+(1-v/top)*(H-pt-pb); return `<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="${tc("line")}"/><text x="${pl-6}" y="${y+4}" text-anchor="end" class="exc-ax">${kgTxt(v)}</text>`; }).join("")}
      ${xl.map(i=>`<text x="${xs[i]}" y="${H-6}" text-anchor="${i===0&&data.length>1?"start":i===data.length-1&&data.length>1?"end":"middle"}" class="exc-ax">${dLab(data[i].date)}</text>`).join("")}
      ${data.length>1?`<path d="${area}" fill="url(#excg)"/><polyline points="${pts}" fill="none" stroke="${tc("accent")}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`:""}
      <line x1="${xs[sel]}" x2="${xs[sel]}" y1="${pt-4}" y2="${H-pb}" stroke="${tc("accent")}" stroke-opacity=".35" stroke-dasharray="3 3"/>
      ${xs.map((x,i)=>`<circle cx="${x}" cy="${ys[i]}" r="${i===sel?5.5:data.length>30?2:3.2}" fill="${i===sel?tc("surface"):tc("accent")}" stroke="${tc("accent")}" stroke-width="${i===sel?3:0}"/>`).join("")}
      ${xs.map((x,i)=>{ const x0=i?(xs[i-1]+x)/2:0, x1=i<xs.length-1?(x+xs[i+1])/2:W; return `<rect x="${x0.toFixed(1)}" y="0" width="${Math.max(1,x1-x0).toFixed(1)}" height="${H}" fill="transparent" data-act="exi-pt" data-i="${i}" class="hit"/>`; }).join("")}
    </svg>`;
  }
  return `<div class="exc">
    <div class="seg exc-range">${ranges.map(([k,l])=>`<button class="${range===k?"on":""}" data-act="exi-range" data-v="${k}">${l}</button>`).join("")}</div>
    ${body}
    <div class="exc-metrics">${metrics.map(([k,l])=>`<button class="chip ${m===k?"on":""}" data-act="exi-metric" data-v="${k}">${l}</button>`).join("")}</div>
  </div>`;
}
function niceStep(x){
  const p=Math.pow(10, Math.floor(Math.log10(Math.max(x,.1))));
  const n=x/p;
  return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p;
}
function exRecords(id){
  const all=exSessions(id); if(!all.length) return "";
  const hasKg=all.some(s=>s.kg>0);
  const bestKg=all.reduce((a,s)=>s.kg>a.kg?s:a, all[0]);
  const bestSet=all.flatMap(s=>s.sets).reduce((a,s)=>(+s.kg*+s.reps)>(+a.kg*+a.reps)?s:a);
  const orm=Math.max(...all.map(s=>s.orm));
  const vol=Math.max(...all.map(s=>s.vol));
  const reps=Math.max(...all.map(s=>s.reps));
  const timed=all.some(s=>s.sec>0)&&!all.some(s=>s.reps>0), low=all.reduce((a,s)=>s.kg<a.kg?s:a, all[0]);
  const tiles=timed?[
    ["Längste Zeit", secTxt(Math.max(...all.map(s=>s.sec))), "in einem Satz"],
    ["Trainings", all.length+"", "mit dieser Übung"]
  ]:exAssist(id)?[
    ["Geringste Unterstützung", kgTxt(low.kg)+" kg", dYear(low.date)],
    ["Meiste Wdh.", reps+"", "in einem Satz"]
  ]:hasKg?[
    ["Schwerstes Gewicht", kgTxt(bestKg.kg)+" kg", dYear(bestKg.date)],
    ["Bester Satz", kgTxt(+bestSet.kg)+" kg × "+bestSet.reps, "Gewicht × Wdh."],
    ["1RM geschätzt", kgTxt(orm)+" kg", "Formel, kein Test"],
    ["Bestes Volumen", de(vol)+" kg", "in einem Training"]
  ]:[
    ["Meiste Wdh.", reps+"", "in einem Satz"],
    ["Trainings", all.length+"", "mit dieser Übung"]
  ];
  return `<h2 class="exi-h">Rekorde</h2><div class="exrec">${tiles.map(([l,v,s])=>`<div><span>${l}</span><b>${v}</b><em>${s}</em></div>`).join("")}</div>`;
}
function renderExInfo(){
  if(!ui.exInfo) return "";
  const id=ui.exInfo.id, x=exInfoOf(id);
  if(!x){ ui.exInfo=null; return ""; }
  const mode=ui.exInfo.mode;
  const hist=exSessions(id).reverse().slice(0,6);
  const cues=CUES[x.pattern]||[];
  const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const playing=!figPaused&&!reduce;
  return `<div class="exi" data-once="exi:${esc(id)}" role="dialog" aria-label="${esc(x.name)}">
    <div class="exi-scroll">
      <div class="exi-hero">
        <button class="exi-back" data-act="exi-close" aria-label="Zurück">‹</button>
        ${x.pattern?FIG.svg(x,{anim:playing, cls:"big"}):`<div class="exi-none">${FIG.svg(x,{cls:"big"})}</div>`}
        ${x.pattern?`<button class="exi-play" data-act="exi-play" aria-label="${playing?"Pause":"Abspielen"}">${playing?"❚❚":"▶"}</button>`:""}
      </div>
      <div class="exi-body">
        <h1>${esc(x.name)}</h1>
        <div class="exi-tags">${x.eq?`<span class="chip">${esc(x.eq)}</span>`:""}<span class="chip">${esc(x.group)}</span></div>
        ${x.primary.length||x.secondary.length?`<div class="exi-mus">
          ${x.primary.length?`<div><i class="mdot p"></i><span>Primär</span><b>${musLabel(x.primary)}</b></div>`:""}
          ${x.secondary.length?`<div><i class="mdot s"></i><span>Sekundär</span><b>${musLabel(x.secondary)}</b></div>`:""}
        </div>`:exMapBox(id,x)}
        <h2 class="exi-h">Fortschritt</h2>
        ${exChart(id)}
        ${exRecords(id)}
        ${cues.length?`<h2 class="exi-h">So geht's</h2><ol class="excue">${cues.map(c=>`<li>${c}</li>`).join("")}</ol>`:""}
        ${hist.length?`<h2 class="exi-h">Verlauf</h2><div class="exhist">${hist.map(s=>`<div><b>${labelDate(s.date)}</b><span>${s.sets.map(t=>setTxt(t)).join(" · ")}</span></div>`).join("")}</div>`:""}
      </div>
    </div>
    ${mode?`<div class="exi-foot"><button class="pill primary" data-act="${EX_ADD[mode]||"add-ex"}" data-id="${id}">${mode==="swap"?"Übung tauschen":`Zum ${mode==="plan"?"Trainingstag":"Training"} hinzufügen`}</button></div>`:""}
  </div>`;
}

// Eigene Übung einer bekannten zuordnen: Vorschläge + Suche. Der Verlauf bleibt erhalten.
function exMapBox(id,x){
  if(!/^x-/.test(id)) return `<p class="sub">Eigene Übung – ohne Männchen und Muskel-Angaben.</p>`;
  const sug=gymSuggest(x.name,3).filter(r=>r.score>=0.25);
  return `<div class="exmap">
    <b>Welche Übung ist das?</b>
    <p class="sub">Dann gibt es Männchen, Muskeln und Tipps. Dein Verlauf bleibt.</p>
    ${sug.map(r=>`<button class="exmap-row" data-act="exi-merge" data-from="${id}" data-to="${r.id}">${exThumb(r.id)}<span class="grow">${esc(EX[r.id].name)}</span><span class="exmap-go">Wählen</span></button>`).join("")}
    <button class="pill ghost w-full" data-act="open" data-type="ex-map" data-id="${id}">🔍 Andere Übung suchen</button>
  </div>`;
}
function exMapSheet(from){
  const c=(state.customEx||[]).find(x=>x.id===from); if(!c) return "";
  return `<h2>Übung zuordnen</h2><p class="sub">„${esc(c.name)}“ ist …</p>
    <div class="exsearch mt-3"><input type="search" data-act="exmap-q" placeholder="Übung suchen" value="${esc(ui.exMapQ||"")}" autocomplete="off" aria-label="Übung suchen"></div>
    <div class="group mt-3" id="exmap-list">${exMapList(from)}</div>`;
}
function exMapList(from){
  const c=(state.customEx||[]).find(x=>x.id===from), q=gymNorm(ui.exMapQ||"");
  const rank=Object.fromEntries(gymSuggest(c?c.name:"",400).map((r,i)=>[r.id,i]));
  const list=Object.values(EX).filter(x=>!q||gymNorm(x.name).includes(q)||gymNorm(x.group).includes(q))
    .sort((a,b)=>q?a.name.localeCompare(b.name,"de"):(rank[a.id]??999)-(rank[b.id]??999)).slice(0,60);
  return list.map(x=>`<button class="g-row" data-act="exi-merge" data-from="${from}" data-to="${x.id}">${exThumb(x.id)}<div class="grow"><b>${esc(x.name)}</b><div class="sub">${esc(x.group)}</div></div><span class="chev">›</span></button>`).join("")||`<p class="sub">Nichts gefunden.</p>`;
}

// Nach dem Zeichnen: gewählten Filter-Chip sichtbar halten
function exAfterRender(){
  document.querySelectorAll(".exchips").forEach(bar=>{
    const on=bar.querySelector(".on"); if(!on) return;
    bar.scrollLeft=Math.max(0, on.offsetLeft-bar.clientWidth/2+on.offsetWidth/2);
  });
}

// ---------- Ereignisse (laufen vor dem Haupt-Handler in app.js, der danach neu zeichnet) ----------
document.getElementById("app").addEventListener("click", e=>{
  const el=e.target.closest("[data-act]"); if(!el) return;
  const act=el.dataset.act;
  if(act==="exi-open"){ ui.exInfo={ id:el.dataset.id, mode:el.dataset.mode||null }; ui.exiPt=null; ui.exiMetric=null; }
  else if(act==="exi-close"){ ui.exInfo=null; }
  else if(act==="exi-play"){ figPaused=!figPaused; }
  else if(act==="exi-range"||act==="exi-metric"||act==="exi-pt"){
    if(act==="exi-range"){ ui.exiRange=el.dataset.v; ui.exiPt=null; }
    if(act==="exi-metric") ui.exiMetric=el.dataset.v;
    if(act==="exi-pt") ui.exiPt=+el.dataset.i;
    // Nur das Diagramm austauschen: kein Neuaufbau der Seite, kein Flackern, nichts springt
    const box=el.closest(".exc");
    if(box&&ui.exInfo){ box.outerHTML=exChart(ui.exInfo.id); e.stopImmediatePropagation(); return; }
  }
  else if(act==="exi-merge"){
    const from=el.dataset.from, to=el.dataset.to; gymMerge(from,to);
    if(ui.exInfo&&ui.exInfo.id===from) ui.exInfo.id=to;
    ui.modal=null; ui.exMapQ=""; save(); toast("Zugeordnet: "+EX[to].name);
  }
  else if(act==="exl-group"){ ui.exGroup=el.dataset.v; }
  else if((act==="add-ex"||act==="plan-add-ex"||act==="ex-swap"||act==="wo-add-ex") && ui.exInfo){ ui.exInfo=null; }
  else if(act==="dash" && el.dataset.id==="exercises"){ ui.exQuery=""; ui.exGroup="Alle"; }
  else if(act==="open-day-ex" || (act==="open" && el.dataset.type==="ex")){ ui.exQuery=""; ui.exGroup="Alle"; }
});
// Mit dem Finger übers Diagramm fahren: Punkt folgt dem Finger (wie bei der Gewichtskurve)
(function(){
  const app=document.getElementById("app"); let on=false;
  const pick=(x,y)=>{
    const hit=document.elementFromPoint(x,y), r=hit&&hit.closest&&hit.closest('[data-act="exi-pt"]');
    if(!r||!ui.exInfo||+r.dataset.i===ui.exiPt) return;
    ui.exiPt=+r.dataset.i; const box=r.closest(".exc"); if(box) box.outerHTML=exChart(ui.exInfo.id);
  };
  app.addEventListener("pointerdown",e=>{ if(e.target.closest&&e.target.closest(".exc-svg")){ on=true; pick(e.clientX,e.clientY); } });
  app.addEventListener("pointermove",e=>{ if(on) pick(e.clientX,e.clientY); });
  ["pointerup","pointercancel","pointerleave"].forEach(t=>app.addEventListener(t,()=>{ on=false; }));
})();
document.getElementById("app").addEventListener("input", e=>{
  const mq=e.target.closest('[data-act="exmap-q"]');
  if(mq){ ui.exMapQ=mq.value; const box=document.getElementById("exmap-list"); if(box&&ui.modal) box.innerHTML=exMapList(ui.modal.payload); return; }
  const el=e.target.closest('[data-act="exl-query"]'); if(!el) return;
  ui.exQuery=el.value;
  const box=document.getElementById("exl-list"); if(box) box.innerHTML=exLibList(ui.exlMode);
});
