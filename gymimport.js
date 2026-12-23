// Life Maxxing – Trainingsverlauf aus anderen Gym-Apps übernehmen (Hevy, Strong).
// Die Datei wird nur im Browser gelesen, nichts geht ins Internet.
// Bekannte Übungen werden auf eigene Übungen gelegt, unbekannte als "Eigene Übung" angelegt.

const GYM_APPS = {
  hevy:   { name:"Hevy",   emo:"🏋️", path:["Hevy öffnen","Profil → ⚙️ Einstellungen","„Daten exportieren“ → Workouts"] },
  strong: { name:"Strong", emo:"💪", path:["Strong öffnen","Profil → ⚙️ Einstellungen","„Strong-Daten exportieren“"] },
  fitbod: { name:"Fitbod", emo:"🤖", path:["Fitbod öffnen","Profil → ⚙️ Einstellungen","„Workout-Daten exportieren“"] },
  fitnotes:{ name:"FitNotes", emo:"📒", path:["FitNotes öffnen","⚙️ Einstellungen → Tabellen-Export","„Workouts exportieren“"] },
  other:  { name:"Andere App", emo:"📱", path:["Deine App öffnen","Einstellungen → „Export“ oder „CSV“","Datei speichern"] }
};

// Englische Namen (Hevy/Strong) → passende Übungen hier. Bei mehreren entscheidet das Gerät in Klammern.
const GYM_ALIAS = {
  "bench press":["bp","bp_db","bp_smith"], "incline bench press":["bp_inc","bp_inc_db","bp_inc_smith"],
  "decline bench press":["bp_dec","bp_dec_db"], "close grip bench press":["bp_close"], "bench press close grip":["bp_close"],
  "chest press":["chest_press"], "incline chest press":["chest_press"], "chest fly":["fly_db","fly_cable","pecdeck"],
  "dumbbell fly":["fly_db"], "cable crossover":["fly_cable"], "cable fly":["fly_cable"], "pec deck":["pecdeck"], "butterfly":["pecdeck"],
  "push up":["pushup"], "chest dip":["dip","dip_assist"], "triceps dip":["dip","dip_machine","dip_assist"], "dip":["dip","dip_assist"],
  "bench dip":["bench_dip"], "seated dip":["dip_machine"], "pullover":["pullover"],
  "bent over row":["row","row_db"], "dumbbell row":["row_db"], "t bar row":["row_tbar"], "seated cable row":["row_cable"], "cable row":["row_cable"],
  "seated row":["row_cable","row_machine"], "iso lateral row":["row_machine"], "machine row":["row_machine"],
  "lat pulldown":["lat","lat_machine"], "close grip lat pulldown":["lat_close"], "lat pulldown close grip":["lat_close"],
  "straight arm":["straight_pd"], "straight arm lat pulldown":["straight_pd"], "straight arm pulldown":["straight_pd"], "pull up":["pull","pull_assist"], "chin up":["chin"],
  "deadlift":["dl","dl_db"], "romanian deadlift":["rdl","rdl_db"], "sumo deadlift":["dl_sumo"],
  "back extension":["back_ext","back_ext_machine"], "hyperextension":["back_ext","back_ext_machine"], "good morning":["good_morning"], "shrug":["shrug","shrug_db"],
  "overhead press":["ohp","ohp_db","ohp_smith","ohp_machine"], "shoulder press":["ohp_db","ohp_machine","ohp_smith","ohp"], "military press":["ohp"],
  "arnold press":["arnold"], "lateral raise":["latraise","latraise_cable","latraise_machine"], "front raise":["front_raise","front_raise_cable"],
  "reverse fly":["rear_fly","rear_fly_machine","rear_fly_cable"], "rear delt fly":["rear_fly","rear_fly_machine","rear_fly_cable"], "face pull":["face"], "upright row":["upright"],
  "bicep curl":["curl","curl_db","curl_ez","curl_cable"], "biceps curl":["curl","curl_db","curl_ez","curl_cable"], "barbell curl":["curl"], "ez bar curl":["curl_ez"],
  "hammer curl":["hammer","hammer_cable"], "preacher curl":["preacher","preacher_db","preacher_machine"], "concentration curl":["conc"], "reverse curl":["reverse_curl"],
  "triceps pushdown":["tri"], "tricep pushdown":["tri"], "triceps rope pushdown":["tri_rope"], "rope pushdown":["tri_rope"],
  "overhead triceps extension":["tri_oh","tri_oh_cable"], "triceps extension":["tri_oh","tri_oh_cable"], "skullcrusher":["skull","skull_db"], "skull crusher":["skull","skull_db"],
  "lying triceps extension":["skull","skull_db"], "triceps kickback":["kickback","kickback_cable"], "tricep kickback":["kickback","kickback_cable"],
  "squat":["sq","sq_smith","sq_bw"], "front squat":["sq_front"], "goblet squat":["sq_goblet","sq_goblet_kb"], "hack squat":["sq_hack"], "leg press":["legpress"],
  "lunge":["lunge","lunge_bb","lunge_bw"], "walking lunge":["walk_lunge"], "bulgarian split squat":["bulgarian"], "step up":["stepup"],
  "leg extension":["leg_ext"], "lying leg curl":["leg_curl"], "seated leg curl":["leg_curl_seat"], "leg curl":["leg_curl","leg_curl_seat"],
  "calf raise":["calf","calf_db","calf_bw"], "seated calf raise":["calf_seat"], "hip adduction":["adductor"], "hip abduction":["abductor"],
  "hip thrust":["hip","hip_smith","hip_machine"], "glute bridge":["bridge","bridge_bb"], "glute kickback":["glute_kick","glute_kick_machine"], "kettlebell swing":["kb_swing"],
  "crunch":["crunch","cable_crunch"], "cable crunch":["cable_crunch"], "sit up":["situp"], "plank":["plank"], "leg raise":["leg_raise"], "lying leg raise":["leg_raise"],
  "hanging leg raise":["hang_raise"], "ab wheel":["ab_wheel"], "mountain climber":["mountain"], "jumping jack":["jacks"]
};
// Deutsche Namen (z. B. Hevy auf Deutsch) – gleiche Logik
Object.assign(GYM_ALIAS, {
  "bankdrücken":["bp","bp_db","bp_smith"], "schrägbankdrücken":["bp_inc","bp_inc_db","bp_inc_smith"], "schrägbank":["bp_inc","bp_inc_db","bp_inc_smith"],
  "negativbankdrücken":["bp_dec","bp_dec_db"], "enges bankdrücken":["bp_close"], "bankdrücken eng":["bp_close"], "brustpresse":["chest_press"],
  "fliegende":["fly_db","fly_cable"], "kabel fliegende":["fly_cable"], "kabelzug fliegende":["fly_cable"], "butterfly":["pecdeck"], "reverse butterfly":["rear_fly_machine","rear_fly"],
  "liegestütz":["pushup"], "dips":["dip","dip_assist"], "trizeps dips":["dip","dip_machine"], "bankdips":["bench_dip"], "bank dips":["bench_dip"], "überzug":["pullover"], "überzüge":["pullover"],
  "rudern vorgebeugt":["row","row_db"], "vorgebeugtes rudern":["row","row_db"], "einarmiges rudern":["row_db"], "kurzhantelrudern":["row_db"], "t bar rudern":["row_tbar"],
  "rudern sitzend":["row_cable","row_machine"], "sitzendes rudern":["row_cable","row_machine"], "kabelrudern":["row_cable"], "rudern":["row_machine","row_cable","row","row_db"],
  "latzug":["lat","lat_machine"], "latziehen":["lat","lat_machine"], "latzug eng":["lat_close"], "enger latzug":["lat_close"], "lat überzug":["straight_pd"],
  "klimmzug":["pull","pull_assist"], "klimmzüge":["pull","pull_assist"], "klimmzug untergriff":["chin"], "kreuzheben":["dl","dl_db"], "rumänisches kreuzheben":["rdl","rdl_db"],
  "sumo kreuzheben":["dl_sumo"], "rückenstrecker":["back_ext","back_ext_machine"], "rückenstreckung":["back_ext","back_ext_machine"], "schulterheben":["shrug","shrug_db"],
  "schulterdrücken":["ohp_db","ohp","ohp_smith","ohp_machine"], "schulterpresse":["ohp_machine"], "überkopfdrücken":["ohp","ohp_db"], "militärpresse":["ohp"],
  "seitheben":["latraise","latraise_cable","latraise_machine"], "seitliches heben":["latraise","latraise_cable","latraise_machine"], "frontheben":["front_raise","front_raise_cable"],
  "vorgebeugtes seitheben":["rear_fly","rear_fly_machine","rear_fly_cable"], "aufrechtes rudern":["upright"],
  "bizeps curl":["curl","curl_db","curl_ez","curl_cable"], "bizepscurl":["curl","curl_db","curl_ez","curl_cable"], "langhantelcurl":["curl"], "kurzhantelcurl":["curl_db"],
  "hammercurl":["hammer","hammer_cable"], "scott curl":["preacher","preacher_db","preacher_machine"], "scottcurl":["preacher","preacher_db","preacher_machine"],
  "bizepsmaschine":["preacher_machine"], "bizeps maschine":["preacher_machine"], "konzentrationscurl":["conc"],
  "trizeps pushdown":["tri","tri_rope"], "trizepsdrücken":["tri","tri_rope"], "trizeps drücken":["tri","tri_rope"], "pushdown":["tri","tri_rope"],
  "trizeps über kopf":["tri_oh","tri_oh_cable"], "überkopf trizepsdrücken":["tri_oh","tri_oh_cable"], "überkopf trizepsstrecken":["tri_oh","tri_oh_cable"], "überkopf trizeps":["tri_oh","tri_oh_cable"], "trizepsstrecken über kopf":["tri_oh","tri_oh_cable"], "trizepsdrücken über kopf":["tri_oh","tri_oh_cable"],
  "trizepsstrecken":["tri_oh","tri_oh_cable","skull"], "french press":["skull","skull_db"], "stirndrücken":["skull","skull_db"], "kickback":["kickback","kickback_cable"], "dip maschine":["dip_machine"],
  "kniebeuge":["sq","sq_smith","sq_bw"], "frontkniebeuge":["sq_front"], "goblet":["sq_goblet","sq_goblet_kb"], "hackenschmidt":["sq_hack"], "hack kniebeuge":["sq_hack"],
  "beinpresse":["legpress"], "ausfallschritt":["lunge","lunge_bb","lunge_bw"], "ausfallschritte gehend":["walk_lunge"], "gehende ausfallschritte":["walk_lunge"],
  "bulgarische kniebeuge":["bulgarian"], "aufsteiger":["stepup"], "beinstrecker":["leg_ext"], "beinstreckung":["leg_ext"],
  "beinbeuger liegend":["leg_curl"], "beinbeuger sitzend":["leg_curl_seat"], "beinbeuger":["leg_curl","leg_curl_seat"], "beincurl":["leg_curl","leg_curl_seat"],
  "wadenheben":["calf","calf_db","calf_bw"], "wadenheben sitzend":["calf_seat"], "adduktoren":["adductor"], "adduktion":["adductor"], "abduktoren":["abductor"], "abduktion":["abductor"],
  "hüftstoß":["hip","hip_smith","hip_machine"], "beckenheben":["bridge","bridge_bb"], "gesäß kickback":["glute_kick","glute_kick_machine"],
  "bauchpresse":["crunch","cable_crunch"], "kabel crunch":["cable_crunch"], "kabelcrunch":["cable_crunch"], "unterarmstütz":["plank"],
  "beinheben liegend":["leg_raise"], "beinheben hängend":["hang_raise"], "hängendes beinheben":["hang_raise"], "beinheben":["leg_raise","hang_raise"],
  "bauchroller":["ab_wheel"], "ab roller":["ab_wheel"], "bergsteiger":["mountain"], "hampelmann":["jacks"]
});
// Weitere häufige Namen aus Hevy, Strong, Fitbod und FitNotes
GYM_ALIAS["chest press"].push("bp_db"); GYM_ALIAS["incline chest press"].push("bp_inc_db"); GYM_ALIAS.squat.push("sq_goblet"); GYM_ALIAS["bicep curl"].push("preacher_machine"); GYM_ALIAS["biceps curl"].push("preacher_machine");
Object.assign(GYM_ALIAS, { "split squat":["lunge","lunge_bb","lunge_bw"], "stiff leg deadlift":["rdl","rdl_db"], "stiff legged deadlift":["rdl","rdl_db"], "straight leg deadlift":["rdl","rdl_db"],
  "calf press":["calf"], "calf extension":["calf"], "leg raise parallel bars":["hang_raise"], "knee raise parallel bars":["hang_raise"], "pendlay row":["row"],
  "chest supported row":["row_machine","row_db"], "chest supported incline row":["row_db"], "incline row":["row_db"], "high row":["row_machine"], "seated press":["ohp_db","ohp","ohp_smith"],
  "bayesian curl":["curl_cable"], "behind the back curl":["curl_cable"], "rope cable curl":["hammer_cable"], "rear kick":["glute_kick_machine"], "vertical traction":["lat_machine"], "seated machine curl":["preacher_machine"], "rückenstrecker maschine":["back_ext_machine"] });
// Nur wenn sonst nichts im Namen steht (Gerät und Füllwörter ausgenommen): „Barbell Row“, „Machine Fly“, „Single Arm Curl (Cable)“
const GYM_SHORT = { "row":["row","row_cable","row_machine","row_db"], "fly":["fly_db","fly_cable","pecdeck"], "seated fly":["pecdeck"], "curl":["curl","curl_db","curl_ez","curl_cable","preacher_machine"], "single arm curl":["curl_cable","curl_db"], "one arm row":["row_db"], "single arm row":["row_db"] };
// Eigene Bewegung, die es hier nicht gibt: bleibt eine eigene Übung, sonst landen fremde Gewichte bei Kniebeuge, Kreuzheben und Co.
const GYM_NOT = /(^| )(walking$|treadmill|side plank|seitstütz|pistol|jump|sumo squat|zercher|sissy|overhead squat|trap bar|hex bar|high pull|landmine|inverted row|renegade|squat row|deficit|spazieren|gehen$)/;
const GYM_EQ = { barbell:"Langhantel", dumbbell:"Kurzhantel", cable:"Kabel", machine:"Maschine", "smith machine":"Smith-Maschine",
  "ez bar":"SZ-Stange", kettlebell:"Kettlebell", bodyweight:"Körpergewicht", weighted:"Körpergewicht", assisted:"Maschine", "plate loaded":"Maschine", band:"Kabel",
  langhantel:"Langhantel", kurzhantel:"Kurzhantel", kurzhanteln:"Kurzhantel", kabelzug:"Kabel", kabel:"Kabel", seilzug:"Kabel", maschine:"Maschine", gerät:"Maschine",
  "smith maschine":"Smith-Maschine", multipresse:"Smith-Maschine", "sz stange":"SZ-Stange", "ez stange":"SZ-Stange", körpergewicht:"Körpergewicht", unterstützt:"Maschine",
  widerstandsband:"Kabel", "mit gewicht":"Körpergewicht" };
const GYM_EQK = Object.keys(GYM_EQ).sort((a,b)=>b.length-a.length);
const GYM_KEYS = Object.keys(GYM_ALIAS).sort((a,b)=>b.length-a.length);   // längste zuerst: "incline bench press" vor "bench press"
const gymNorm = s => String(s||"").toLowerCase().replace(/[‐-―-]/g," ").replace(/[^a-zäöüß0-9 ]/g," ").replace(/\s+/g," ").trim();
const gymWord = k => new RegExp("(^| )"+k.replace(/ /g," ?")+"(s|es|e|n|en|er)?( |$)");
const GYM_STOP = /\b(mit|am|an|der|die|das|und|im|auf|the|with|on|a|an|of|machine|variante|version)\b/g;
// Name ohne Gerät und Füllwörter, zusammengeschrieben ("Trizeps-Pushdown mit Seil" → "trizepspushdownseil")
function gymCore(n){ let t=" "+gymNorm(n)+" "; GYM_EQK.forEach(k=>{ t=t.replace(new RegExp(" "+k+"(?= )","g")," "); }); return t.replace(GYM_STOP," ").replace(/[^a-zäöüß0-9]/g,""); }
function gymTri(s){ const o=new Set(), t="  "+s+" "; for(let i=0;i<t.length-2;i++) o.add(t.slice(i,i+3)); return o; }
function gymSim(a,b){ if(!a||!b) return 0; if(a===b) return 1; const A=gymTri(a), B=gymTri(b); let n=0; A.forEach(x=>{ if(B.has(x)) n++; }); return 2*n/(A.size+B.size); }
// Aus mehreren Varianten die mit passendem Gerät, Seil oder Unterstützung
function gymPick(ids, full, eq){
  ids=ids.filter(id=>EX[id]); if(!ids.length) return null;
  const byEq=eq?ids.filter(id=>EX[id].eq===eq):[]; if(byEq.length) ids=byEq;   // Gerät zuerst
  if(/überkopf|über kopf|overhead/.test(full)){ const o=ids.filter(id=>/über Kopf/.test(EX[id].name)); if(o.length) ids=o; }
  const rope=/(^| )(seil|rope)( |$)/.test(full);
  if(rope){ const r=ids.find(id=>/seil/i.test(EX[id].name)); if(r) return r; }
  else { const nr=ids.filter(id=>!/seil/i.test(EX[id].name)); if(nr.length) ids=nr; }
  if(/assist|unterstützt/.test(full)){ const a=ids.find(id=>/assist/.test(id)); if(a) return a; }
  return (eq && ids.find(id=>EX[id].eq===eq)) || ids[0];
}
// Gerät steht im Namen, aber keine Variante hier nutzt es (Lang- und SZ-Stange zählen als gleich): nicht zuordnen
function gymEqBad(ids,eq){ if(!eq||eq==="Körpergewicht") return false; const same=eq==="Langhantel"||eq==="SZ-Stange"?["Langhantel","SZ-Stange"]:[eq]; return !ids.some(id=>EX[id]&&same.includes(EX[id].eq)); }
function gymEqOf(full){ const k=GYM_EQK.find(k=>gymWord(k).test(full)); return k?GYM_EQ[k]:null; }

// Übungsname → id hier, oder null (dann wird es eine eigene Übung)
function gymMatch(title){
  const full=gymNorm(title), eq=gymEqOf(full);
  const m=String(title).match(/^(.*?)\s*\(([^)]*)\)\s*$/), base=gymNorm(m?m[1]:title);
  // 1. Genau ein Name aus dieser App
  const own=Object.values(EX).find(x=>gymNorm(x.name)===full); if(own) return own.id;
  if(GYM_NOT.test(full)) return null;
  const same=Object.values(EX).filter(x=>gymNorm(x.base)===base).map(x=>x.id);
  if(same.length&&(!eq||same.some(id=>EX[id].eq===eq))) return gymPick(same, full, eq);
  // 2. Bekannte Namen (Englisch/Deutsch), längster Treffer zuerst – auch ohne das Gerät mitten im Namen („Incline Dumbbell Bench Press“)
  // Steht ein Gerät dabei, aber diese Übung gibt es hier nur anders (z. B. „Pendulum Squat (Machine)“, „Upright Row (Dumbbell)“):
  // lieber eigene Übung als falsche Rekorde bei einer anderen Variante
  const eqw=GYM_EQK.filter(k=>k!=="weighted"&&k!=="assisted"), bare=(" "+full+" ").replace(new RegExp(" ("+eqw.join("|")+")(?= )","g")," ").replace(/\s+/g," ").trim();
  for(const key of GYM_KEYS){ const re=gymWord(key); if(re.test(full)||re.test(bare)) return gymEqBad(GYM_ALIAS[key],eq)?null:gymPick(GYM_ALIAS[key], full, eq); }
  if(GYM_SHORT[bare]) return gymEqBad(GYM_SHORT[bare],eq)?null:gymPick(GYM_SHORT[bare], full, eq);
  // 3. Ähnlichster Name (Tippfehler, andere Schreibweise)
  const best=gymSuggest(title,1)[0];
  return best&&best.score>=0.62&&!gymEqBad([best.id],eq) ? best.id : null;
}
// Ähnlichste Übungen mit Punktzahl 0–1 (für Zuordnen von Hand)
function gymSuggest(title, n){
  const full=gymNorm(title), eq=gymEqOf(full), core=gymCore(title), out={};
  const add=(ids,sc)=>{ const id=gymPick(ids, full, eq); if(id&&(!out[id]||out[id]<sc)) out[id]=sc; };
  Object.values(EX).forEach(x=>add([x.id], gymSim(core, gymCore(x.base))+(eq&&x.eq===eq?0.05:0)));
  GYM_KEYS.forEach(k=>add(GYM_ALIAS[k], gymSim(core, gymCore(k))));
  return Object.keys(out).map(id=>({id, score:out[id]})).sort((a,b)=>b.score-a.score).slice(0,n||3);
}
// Eigene Übung durch eine bekannte ersetzen (in allen Trainings und Plänen)
function gymMerge(from, to){
  if(!EX[to]) return;
  const fix=list=>(list||[]).forEach(e=>{ if(e&&e.id===from) e.id=to; });
  state.workouts.forEach(w=>fix(w.exercises));
  (state.routines||[]).forEach(r=>(r.days||[]).forEach(d=>fix(d.exercises)));
  if(typeof ui!=="undefined"&&ui.workout) fix(ui.workout.exercises);
  if(state.exNotes&&state.exNotes[from]){ if(!state.exNotes[to]) state.exNotes[to]=state.exNotes[from]; delete state.exNotes[from]; }   // Notiz mitnehmen
  state.customEx=(state.customEx||[]).filter(c=>c.id!==from);
}
// Beim Start: eigene Übungen aus einem früheren Import nachträglich erkennen
function gymRemap(){
  let n=0;
  (state.customEx||[]).slice().forEach(c=>{
    const used=state.workouts.filter(w=>(w.exercises||[]).some(e=>e.id===c.id));
    const fromImport=c.imp || (used.length && used.every(w=>w.imp));
    if(!fromImport) return;
    const id=gymMatch(c.name); if(id){ gymMerge(c.id,id); n++; }
  });
  return n;
}

// CSV lesen (Komma oder Semikolon, Anführungszeichen)
function gymCsv(text){
  text = String(text||"").replace(/^\uFEFF/,"").replace(/^\s+/,"");
  const first = text.split(/\r?\n/)[0]||"", sep = [",",";","\t"].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
  const rows=[]; let row=[], cell="", q=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(q){ if(ch==='"'){ if(text[i+1]==='"'){ cell+='"'; i++; } else q=false; } else cell+=ch; continue; }
    if(ch==='"'&&!cell.trim()){ q=true; cell=""; }   // nur am Feldanfang: „Step Ups 16"“ (Zoll) steht in manchen Dateien ohne Schutz
    else if(ch===sep){ row.push(cell); cell=""; }
    else if(ch==="\n"||ch==="\r"){ if(ch==="\r"&&text[i+1]==="\n") i++; row.push(cell); rows.push(row); row=[]; cell=""; }
    else cell+=ch;
  }
  if(cell||row.length){ row.push(cell); rows.push(row); }
  const head=(rows.shift()||[]).map(h=>h.trim().toLowerCase());
  return rows.filter(r=>r.some(c=>c.trim())).map(r=>Object.fromEntries(head.map((h,i)=>[h,(r[i]||"").trim()])));
}

// Datum lesen: "26 Mar 2024, 18:05", "21 août 2024, 18:00", "Mar 26, 2024, 6:05 PM", "2024-03-26 18:05:00" … → {date:"2024-03-26", t:Millisekunden}
// Hevy schreibt den Monat in der Sprache der App: Namen auf Englisch, Deutsch, Französisch, Spanisch, Italienisch, Niederländisch (ohne Akzente)
const GYM_MON={jan:1,ene:1,gen:1,feb:2,fev:2,mar:3,mrz:3,mrt:3,maa:3,apr:4,avr:4,abr:4,may:5,mai:5,mei:5,mag:5,jun:6,juin:6,giu:6,jul:7,juil:7,lug:7,aug:8,aou:8,ago:8,sep:9,set:9,oct:10,okt:10,ott:10,nov:11,dec:12,dez:12,dic:12};
function gymMon(w){ w=String(w||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); return GYM_MON[w.slice(0,4)]||GYM_MON[w.slice(0,3)]||0; }
function gymDate(s, dmy){
  s=String(s||"").trim(); let y,mo,d,rest="", m;
  if(/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(s)){ const x=new Date(s); if(isNaN(x)) return null; return { date:iso(x), t:x.getTime() }; }   // mit Zeitzone: Ortszeit des Geräts
  if((m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)(.*)$/))){ y=+m[1]; mo=+m[2]; d=+m[3]; rest=m[4]; }
  else if((m=s.match(/^(?:\p{L}+\.?,?\s+)?(\d{1,2})\.?\s*(?:de\s+)?(\p{L}+)\.?,?\s*(?:de\s+)?(\d{4})(.*)$/u))&&gymMon(m[2])){ d=+m[1]; mo=gymMon(m[2]); y=+m[3]; rest=m[4]; }
  else if((m=s.match(/^(?:\p{L}+,\s+)?(\p{L}+)\.?\s+(\d{1,2}),?\s+(\d{4})(.*)$/u))&&gymMon(m[1])){ mo=gymMon(m[1]); d=+m[2]; y=+m[3]; rest=m[4]; }
  else if((m=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?!\d)(.*)$/))){ d=+m[1]; mo=+m[2]; y=+m[3]; rest=m[4]; }
  // Schrägstrich-Datum: dmy=true → 26/03/2024 (Tag zuerst), dmy=false → US-Format 03/26/2024.
  // Ohne Angabe: Tag zuerst nur, wenn die erste Zahl über 12 ist (gymParse legt es für die ganze Datei fest)
  else if((m=s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4}|\d{2})(?!\d)(.*)$/))){ const a=+m[1], b=+m[2]; [d,mo]=(dmy===undefined?a>12:dmy)?[a,b]:[b,a]; y=+m[3]; rest=m[4]; }
  else { const t=Date.parse(s); if(isNaN(t)) return null; const x=new Date(t); return { date:iso(x), t }; }
  if(y<100) y+=2000;
  if(!(y>1990&&y<2100&&mo>=1&&mo<=12&&d>=1&&d<=new Date(y,mo,0).getDate())) return null;   // kein 31.02.
  let h=0, mi=0; const z=rest.match(/(\d{1,2})[:.](\d{2})(?::\d{2})?(?:\s*([ap])\.?\s?m)?/i);
  if(z){ h=+z[1]; mi=+z[2]; if(z[3]) h=h%12+(/p/i.test(z[3])?12:0); }
  const p=n=>String(n).padStart(2,"0");
  return { date:`${y}-${p(mo)}-${p(d)}`, t:new Date(y,mo-1,d,h,mi).getTime() };
}
const GYM_LB = 0.45359237;   // 1 lb in kg (exakt)
const gymNum = s => { const n=parseFloat(String(s||"").replace(",",".")); return isFinite(n)?n:0; };
const gymClean = (s,n) => String(s||"").replace(/[<>]/g,"").trim().slice(0,n||60);

// Datei → Trainings. Erkennt Hevy und Strong am Spaltenkopf.
function gymParse(text){
  const rows=gymCsv(text), today=todayIso(); if(!rows.length) return null;
  const k=Object.keys(rows[0]);
  let app, get, unit=true;   // unit=false: in der Datei steht nicht, ob kg oder lbs
  if(k.includes("exercise_title")&&k.includes("start_time")){
    app="hevy";
    const lbs=k.includes("weight_lbs")&&!k.includes("weight_kg");
    get=r=>({ key:r.title+"|"+r.start_time, name:r.title, start:r.start_time, end:r.end_time, ex:r.exercise_title,
      kg:lbs?gymNum(r.weight_lbs)*GYM_LB:gymNum(r.weight_kg), reps:gymNum(r.reps), sec:gymNum(r.duration_seconds), warm:/warm/i.test(r.set_type) });
  } else if(k.includes("exercise name")&&k.includes("date")){
    app="strong";
    const wkS=k.find(h=>/^weight(?! unit)/.test(h))||"weight", dkS=k.find(h=>/^(workout )?duration/.test(h))||"duration", secS=/sec/.test(dkS), lbS=/lb/.test(wkS);
    unit=/kg|lb/.test(wkS)||rows.some(r=>r["weight unit"]);   // ältere Dateien nennen keine Einheit; neuere: „Weight (kg)“, „Duration (sec)“
    get=r=>{ const dur=String(r[dkS]||""), hh=+(dur.match(/(\d+)\s*h/)||[0,0])[1], mm=+(dur.match(/(\d+)\s*m/)||[0,0])[1];
      return { key:r.date+"|"+r["workout name"], name:r["workout name"], start:r.date, min:secS&&/^\d+$/.test(dur.trim())?Math.max(1,Math.round(+dur/60)):hh*60+mm, ex:r["exercise name"],
        kg:gymNum(r[wkS])*(lbS||/lb/i.test(r["weight unit"]||"")?GYM_LB:1), reps:gymNum(r.reps), sec:gymNum(r.seconds), warm:/^w/i.test(r["set order"]||""), skip:/rest/i.test(r["set order"]||"") }; };
  } else if(k.includes("exercise")&&k.includes("iswarmup")){
    app="fitbod";   // eine Zeile pro Satz, ohne Trainingsname: ein Training pro Tag
    const wk=k.find(h=>/^weight/.test(h))||"weight(kg)", lbs=/lb/.test(wk);
    get=r=>({ day:1, key:String(r.date).slice(0,10), name:"Training", start:r.date, ex:r.exercise,
      kg:gymNum(r[wk])*(lbs?GYM_LB:1), reps:gymNum(r.reps), sec:gymNum(r["duration(s)"]), warm:/true|1/i.test(r.iswarmup) });
  } else if(k.includes("exercise")&&k.includes("category")&&k.includes("date")){
    app="fitnotes";
    // Android: „Weight“ + „Weight Unit“ (kgs/lbs, je Zeile), iPhone: „Weight (kg)“ und „Weight (lbs)“ nebeneinander, ältere: „Weight (kgs)“
    const wK=k.find(h=>/^weight.*kg/.test(h)), wL=k.find(h=>/^weight.*lb/.test(h)), wO=k.find(h=>h==="weight");
    unit=!!(wK||wL||rows.some(r=>r["weight unit"]));
    get=r=>{ const t=String(r.time||"").split(":").map(Number), sec=t.length===3?t[0]*3600+t[1]*60+t[2]:t.length===2?t[0]*60+t[1]:0;
      const kg=wK&&r[wK]?gymNum(r[wK]):wL&&r[wL]?gymNum(r[wL])*GYM_LB:gymNum(r[wO])*(/lb/i.test(r["weight unit"]||"")?GYM_LB:1);
      return { day:1, key:r.date, name:"Training", start:r.date, ex:r.exercise, kg, reps:gymNum(r.reps), sec, warm:false }; };
  } else {
    // Andere App: Spalten am Namen erkennen (Englisch oder Deutsch)
    const col=(re,not)=>k.find(h=>re.test(h)&&!(not&&not.test(h)));
    const cD=col(/date|datum|^day$|^tag$|start/,/end|update/), cE=col(/exercise|übung|uebung|movement|lift/,/note|categ|id$|type|group|muscle/),
      cW=col(/weight|gewicht|^kg$|^lbs?$|load/,/unit|body|körper/), cR=col(/^reps?$|reps|wdh|wiederhol/), cS=col(/^sets?$|^sätze$|^saetze$/),
      cN=col(/workout|routine|training|session|einheit/,/date|datum|time|zeit|dur|note|id$/), cT=col(/second|sekunde/)||col(/duration|dauer/,/workout|training/), cM=col(/^(duration|dauer|workout.?dauer|trainingsdauer)$/), cU=col(/unit|einheit/,/workout|training/), cY=col(/warm|set.?type|satzart/);
    if(!cD||!cE||!(cR||cW)) return null;
    app="other";
    const lbsCol=/lb/.test(cW||""); unit=!cW||/lb|kg/.test(cW)||rows.some(r=>/lb|kg/i.test(r[cU]||""));
    get=r=>{ const lbs=lbsCol||/lb/i.test(r[cU]||"");
      const durS=cM?String(r[cM]||""):"", durMin=/[hm]/i.test(durS)?(+(durS.match(/(\d+)\s*h/i)||[0,0])[1])*60+(+(durS.match(/(\d+)\s*m/i)||[0,0])[1]):0;
      return { day:1, key:"|"+(cN?r[cN]:""), name:cN?r[cN]:"Training", start:r[cD], min:durMin||undefined, ex:r[cE],
        kg:gymNum(r[cW])*(lbs?GYM_LB:1), reps:gymNum(r[cR]), sec:cT&&!(cT===cM&&/[hm]/i.test(String(r[cT]||"")))?gymNum(r[cT]):0, warm:cY?/warm|aufwärm|^w$|true|yes|^1$/i.test(r[cY]||""):false, n:cS?Math.min(20,Math.max(1,Math.round(gymNum(r[cS])))):1 }; };
  }

  // Schrägstrich-Daten einheitlich für die ganze Datei lesen (sonst 12/03 = 3. Dez., aber 13/03 = 13. März)
  let dmy;
  { let first=false, second=false;
    rows.forEach(r=>{ const x=get(r); [x.start,x.end].forEach(v=>{ const m=String(v||"").trim().match(/^(\d{1,2})\/(\d{1,2})\/\d{4}/); if(m){ if(+m[1]>12) first=true; if(+m[2]>12) second=true; } }); });
    dmy = first&&!second ? true : second&&!first ? false : first&&second ? undefined : null;
    // Kein Tag über 12: Liegt eine Lesart in der Zukunft, gilt die andere, sonst entscheidet die Gerätesprache (nur USA schreibt den Monat zuerst)
    if(dmy===null){ const fut=v=>rows.some(r=>{ const d=gymDate(get(r).start,v); return d&&d.date>todayIso(); }), us=/^en-us/i.test(navigator.language||""); dmy = fut(true)&&!fut(false) ? false : fut(false)&&!fut(true) ? true : !us; } }
  const wos=new Map(), names=new Map(), dc=new Map(); let bad=0;
  const dat=v=>{ let d=dc.get(v); if(d===undefined){ d=gymDate(v, dmy); dc.set(v,d); } return d; };   // jede Zeile eines Trainings trägt dasselbe Datum: nur einmal lesen
  rows.forEach(r=>{
    const x=get(r); if(x.skip||x.warm||!x.ex) return;
    if(!(x.reps>0||x.kg>0||x.sec>0)) return;
    const d=dat(x.start);
    if(!d||d.date>today||x.kg<0||x.kg>1000||x.reps<0||x.reps>1000){ bad++; return; }   // Datum fehlt oder in der Zukunft, unmögliche Werte: kaputte Zeile, nicht übernehmen
    const key=x.day?d.date+x.key.replace(/^[^|]*/,""):x.key;
    let w=wos.get(key);
    if(!w){ const e=x.end&&dat(x.end);   // Dauer steht nicht in jeder Datei: dann 0 = unbekannt (nichts erfinden)
      w={ imp:app+":"+key, date:d.date, t:d.t, name:gymClean(x.name)||"Training", min:Math.min(300,x.min||(e&&e.t>d.t?Math.max(1,Math.round((e.t-d.t)/60000)):0)), ex:new Map() }; wos.set(key,w); }
    const title=gymClean(x.ex,80);
    if(!w.ex.has(title)) w.ex.set(title,[]);
    for(let i=0;i<(x.n||1);i++) w.ex.get(title).push({ kg:Math.round(x.kg*100)/100, ...(x.reps>0?{reps:Math.round(x.reps)}:{reps:0,sec:Math.min(86400,Math.round(x.sec||0))}), done:true });   // wie bei der Eingabe: 0–1000 kg, 2 Nachkommastellen
    names.set(title,1);
  });
  return { app, unit, bad, workouts:[...wos.values()].sort((a,b)=>a.t-b.t), names:[...names.keys()] };   // Hevy schreibt das neueste zuerst: nach Uhrzeit sortieren, sonst stimmt „letztes Mal“ bei zwei Trainings am Tag nicht
}
// Einheit steht nicht in der Datei: gleiche Trainings noch einmal in lbs gelesen
function gymLbs(res){ return { ...res, workouts:res.workouts.map(w=>({ ...w, ex:new Map([...w.ex].map(([n,L])=>[n,L.map(s=>({...s,kg:Math.round(s.kg*GYM_LB*100)/100}))])) })) }; }

// Übernehmen: hängt die Trainings an, doppelte (schon importierte) werden übersprungen
function gymApply(res){
  const have=new Set(state.workouts.map(w=>w.imp).filter(Boolean));
  state.customEx=state.customEx||[];
  const idOf=Object.create(null), exIds=[]; let newEx=0;
  res.names.forEach(n=>{
    let id=gymMatch(n);
    if(!id){
      const own=state.customEx.find(c=>gymNorm(c.name)===gymNorm(n));
      if(own) id=own.id; else { id="x-"+uid(); state.customEx.push({id, name:n, imp:1}); exIds.push(id); newEx++; }
    }
    idOf[n]=id;
  });
  let added=0, sets=0, first=null; const ids=[];
  // Schon übernommen? Auch erkennen, wenn dieselbe Datei in anderer Sprache oder anderem Datumsformat kommt.
  // Ohne Übungs-Kennung: Die Zuordnung der Namen wird mit Updates besser, sonst käme ein altes Training doppelt
  const sig=(date,name,L)=>date+"|"+name+"|"+L.map(e=>e.sets.map(s=>s.reps||s.sec||0).join(",")).join(";"), old=new Set(state.workouts.filter(w=>w.imp).map(w=>sig(w.date,w.name,w.exercises||[])));
  res.workouts.forEach(w=>{
    if(have.has(w.imp)||old.has(sig(w.date,w.name,[...w.ex].map(([n,s])=>({id:idOf[n],sets:s}))))) return;
    const exercises=[...w.ex].map(([n,s])=>({ id:idOf[n], sets:s }));
    const n=exercises.reduce((a,e)=>a+e.sets.length,0);
    const vol=Math.round(exercises.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+setVol(e.id,s),0),0)), wid=uid(); ids.push(wid);
    state.workouts.push({ id:wid, imp:w.imp, date:w.date, name:w.name, min:w.min, seconds:w.min*60, volume:vol, sets:n, exercises });
    if(state.days[w.date]) state.days[w.date].checks.sport=1;
    added++; sets+=n; if(!first||w.date<first) first=w.date;
  });
  state.workouts.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  const matched=res.names.length-newEx;
  return { app:res.app, added, sets, first, exercises:res.names.length, matched, skipped:res.workouts.length-added, bad:res.bad||0, ids, newEx, exIds };
}

// Bytes → Text: normal UTF-8; nach dem Speichern in Excel auch Windows-1252 oder UTF-16 (sonst werden Umlaute zu �)
function gymText(buf){
  const b=new Uint8Array(buf), dec=(c,o)=>new TextDecoder(c,o).decode(b);
  if(b[0]===0xFF&&b[1]===0xFE) return dec("utf-16le"); if(b[0]===0xFE&&b[1]===0xFF) return dec("utf-16be");
  try{ return dec("utf-8",{fatal:true}); }catch(e){ return dec("windows-1252"); }
}
// Trainings übernehmen und speichern. Passt es nicht in den Speicher, bleibt alles wie vorher.
// lbs=true: gleiche Datei noch einmal, Gewichte als lbs gelesen (Knopf im Ergebnis, wenn die Einheit nicht in der Datei steht)
function gymTake(res,lbs){
  // Andere Einheit (kg/lbs) nach dem Übernehmen der Pläne: Pläne mit den neuen Gewichten noch einmal anlegen
  const replan=!!(ui.gymRes&&ui.gymRaw===res&&state.gymU&&state.gymU.plan), rk=[state.routines,state.planPicked,state.gymU&&state.gymU.plan]; if(replan) gymPlanUndo();
  const again=ui.gymRes&&ui.gymRes.ids&&ui.gymRaw===res?ui.gymRes:null, keep=[state.workouts,state.customEx,ui.gymRes,state.gymU], chk={};
  if(again) state.workouts=state.workouts.filter(w=>!again.ids.includes(w.id)); else state.workouts=state.workouts.slice();
  state.customEx=(state.customEx||[]).slice();
  res.workouts.forEach(w=>{ const d=state.days[w.date]; if(d) chk[w.date]=d.checks.sport; });
  const r=gymApply(lbs?gymLbs(res):res); if(again){ r.matched=again.matched; r.newEx=again.newEx; r.exIds=again.exIds.concat(r.exIds); }
  // Für „Import rückgängig“: was dazukam und an welchen Tagen Sport schon vorher abgehakt war
  if(r.added) state.gymU={ d:todayIso(), ids:r.ids, ex:r.exIds, on:again&&keep[3]?keep[3].on:Object.keys(chk).filter(s=>chk[s]) };
  ui.gymErr=false; ui.gymRaw=res; ui.gymRes=Object.assign(r,{unit:res.unit,lbs});
  ui.gymPlanOk=replan&&gymPlanTake();
  if(!save()){ [state.workouts,state.customEx,ui.gymRes,state.gymU]=keep; if(replan){ [state.routines,state.planPicked]=rk; if(state.gymU) state.gymU.plan=rk[2]; ui.gymPlanOk=true; } if(!state.gymU) delete state.gymU; Object.keys(chk).forEach(s=>{ state.days[s].checks.sport=chk[s]; }); save(); toast("Die Datei ist zu groß für den Speicher. Deine bisherigen Daten bleiben."); }
  render();
}
// Eigene Pläne aus übernommenen Trainings: gleicher Name, mindestens 2× in den letzten 6 Monaten und zuletzt noch aktuell
// (höchstens 60 Tage vor dem neuesten Training). Reihenfolge wie beim ersten Mal, höchstens 7. Übungen und Sätze vom letzten Mal.
const GYM_NONAME=/^((early |late )?(morning|midday|noon|lunch|lunchtime|afternoon|evening|night) (workout|training|session)|(früh|morgen|vormittags?|mittags?|nachmittags?|abend|nacht)s? ?(workout|training|einheit)|(training|workout|session|einheit|quick workout|new workout|empty workout|leeres training|schnelles training|neues training|entrenamiento|allenamento|entraînement|séance)( ?\d+)?|(entraînement|séance|entrenamiento|allenamento) .*(matin|midi|soir|nuit|mañana|tarde|noche|mattina|pomeriggio|sera|notte).*|(ochtend|middag|avond|nacht)(training|workout))$/;
function gymPlanDays(){
  const G=new Map(), key=n=>String(n).toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim(), from=addDays(todayIso(),-180), W=state.workouts.filter(w=>w.imp&&(w.exercises||[]).length);
  W.forEach((w,i)=>{ const k=key(w.name); if(!k||GYM_NONAME.test(k)) return; const g=G.get(k)||{first:i,L:[]}; g.L.push(w); G.set(k,g); });
  const last=W.length?addDays(W[W.length-1].date,-60):"";
  return [...G.values()].map(g=>({first:g.first, L:g.L.filter(w=>w.date>=from)})).filter(g=>g.L.length>1&&g.L[g.L.length-1].date>=last)
    .sort((a,b)=>b.L.length-a.L.length).slice(0,7).sort((a,b)=>a.first-b.first).map(g=>{
      // Letztes Training – außer es wurde deutlich früher abgebrochen als die beiden davor
      const R=g.L.slice(-3).reverse(), n=w=>w.exercises.length, max=Math.max(...R.map(n)), w=R.find(x=>n(x)>=max*.6), ex=new Map();
      w.exercises.forEach(e=>{ const S=(e.sets||[]).filter(s=>s.done).map(setCopy); if(S.length) ex.set(e.id,(ex.get(e.id)||[]).concat(S).slice(0,10)); });
      return { name:gymClean(w.name), exercises:[...ex].map(([id,sets])=>({id,sets})) }; }).filter(d=>d.exercises.length);
}
// Was noch nicht als Routine da ist (sonst entstünden Doppelte). Unveränderte Vorlagen zählen nicht: Ihre Tage heißen auch „Push“ und „Pull“, sind aber nicht der Plan aus der anderen App
function gymPlanOffer(){ const L=gymPlanDays(), k=d=>d.name.toLowerCase(); return L.length&&!(state.routines||[]).some(r=>{ if(isTplPlan(r)) return false; const S=new Set((r.days||[]).map(k)); return L.every(d=>S.has(k(d))); })?L:[]; }
// Übernehmen: eine Routine mit einem Trainingstag je Plan. Eigene Routinen bleiben, nur ein nie benutzter Startplan wird ersetzt.
function gymPlanTake(){
  const L=gymPlanOffer(); if(!L.length) return false;
  const r={ id:"g-"+uid(), name:"Mein Plan", days:L.map(d=>({id:uid(),...d})) }, was=plansFree()?state.routines[0].id:"", keep=[state.routines,state.planPicked];
  state.routines=[r].concat(was?[]:state.routines||[]);
  if(gymUndoInfo()) state.gymU.plan={ id:r.id, was, sig:JSON.stringify(r), pick:state.planPicked||"" };
  if(!state.planPicked) state.planPicked="none";   // Vorschlag im Training-Tab ist damit erledigt
  if(!save()){ [state.routines,state.planPicked]=keep; if(state.gymU) delete state.gymU.plan; save(); return false; }
  return true;
}
// Mit dem Import wieder weg, solange der Plan nicht geändert und nicht damit trainiert wurde. Ein ersetzter Startplan kommt zurück.
function gymPlanUndo(){
  const u=state.gymU&&state.gymU.plan; if(!u) return; delete state.gymU.plan;
  const r=(state.routines||[]).find(x=>x.id===u.id); if(!r||JSON.stringify(r)!==u.sig||state.workouts.some(w=>!w.imp&&String(w.name).startsWith(r.name+" · "))) return;
  state.routines=state.routines.filter(x=>x!==r);
  if(["ppl","gk","tl","home"].includes(u.was)&&!state.routines.length) state.routines=[coachPlan(u.was)];
  if(u.pick) state.planPicked=u.pick; else delete state.planPicked;
}
function gymPlanBtn(){
  if(ui.gymPlanOk) return `<p class="sub gi-plan" role="status">✓ <span>Dein Plan liegt im Training-Tab.</span></p>`;
  const L=gymPlanOffer(); return L.length?`<button class="pill primary mt-3 gi-take" data-act="gym-plan"><span><b>${L.length===1?"Deinen Plan übernehmen":"Deine Pläne übernehmen"}</b><span class="notr">${L.map(d=>esc(d.name)).join(", ")}</span></span></button>`:"";
}
// Letzten Import rückgängig: 7 Tage lang möglich, solange noch Trainings daraus da sind
function gymUndoInfo(){ const u=state.gymU; if(!u||u.d<addDays(todayIso(),-7)) return null; const S=new Set(u.ids), n=state.workouts.filter(w=>S.has(w.id)).length; return n?{n,d:u.d,S}:null; }
function gymUndo(){
  const i=gymUndoInfo(), u=state.gymU; if(!i) return 0;
  gymPlanUndo(); ui.gymPlanOk=false;
  const days=new Set(state.workouts.filter(w=>i.S.has(w.id)).map(w=>w.date)); state.workouts=state.workouts.filter(w=>!i.S.has(w.id));
  days.forEach(s=>{ syncSport(s); if(state.days[s]&&u.on.includes(s)) state.days[s].checks.sport=1; });
  // Dabei angelegte Übungen nur entfernen, wenn sie sonst nirgends vorkommen (Plan, anderes Training)
  const used=new Set(); state.workouts.forEach(w=>(w.exercises||[]).forEach(e=>used.add(e.id))); (state.routines||[]).forEach(r=>(r.days||[]).forEach(d=>(d.exercises||[]).forEach(e=>used.add(e.id))));
  state.customEx=(state.customEx||[]).filter(c=>!u.ex.includes(c.id)||used.has(c.id)||state.exNotes[c.id]);
  delete state.gymU; ui.gymRes=ui.gymRaw=null; save(); return i.n;
}
function gymUndoBtn(){ const i=gymUndoInfo(); if(!i) return "";
  return `<button class="pill ${ui.gymAsk?"danger":"ghost"} w-full mt-3" data-act="gym-undo">${ui.gymAsk?(i.n===1?"1 Training wieder entfernen?":i.n+" Trainings wieder entfernen?"):"Letzten Import rückgängig"}</button>`; }
// Datei auswählen und direkt übernehmen
function gymPickFile(){
  const inp=document.createElement("input");
  inp.type="file"; inp.accept=".csv,text/csv,text/plain,text/comma-separated-values,application/csv,application/vnd.ms-excel"; inp.style.display="none";
  inp.addEventListener("change",()=>{
    const f=inp.files&&inp.files[0]; inp.remove(); if(!f) return;
    if(f.size>30*1024*1024){ toast("Datei ist zu groß"); return; }
    const r=new FileReader();
    r.onload=()=>{ const res=gymParse(gymText(r.result));
      if(!res||!res.workouts.length){ ui.gymErr=true; ui.gymRes=null; render(); return; }
      gymTake(res,false); };
    r.onerror=()=>toast("Datei konnte nicht gelesen werden");
    r.readAsArrayBuffer(f);
  });
  document.body.appendChild(inp); inp.click();
}

// Inhalt: Anleitung in 3 Schritten oder Ergebnis. Wird im Fragebogen und im Profil benutzt.
function gymBody(app){
  const A=GYM_APPS[app]||GYM_APPS.hevy, r=ui.gymRes;
  if(r) return `<div class="gi-done">
      <div class="gi-ok">✓</div>
      <div class="gi-big">${de(r.added)}</div>
      <div class="gi-lbl">${r.added===1?"Training":"Trainings"} übernommen</div>
      <div class="gi-stats">
        <div><b>${de(r.sets)}</b><span>Sätze</span></div>
        <div><b>${r.exercises}</b><span>Übungen</span></div>
        <div><b>${r.first?fmtD(parseIso(r.first),{month:"short",year:"2-digit"}):"–"}</b><span>seit</span></div>
      </div>
      ${r.unit===false&&r.added?`<p class="sub">In der Datei steht keine Einheit. Womit hast du trainiert?</p>
      <div class="seg gi-unit">${[["kg",false],["lbs",true]].map(([l,v])=>`<button class="${!!r.lbs===v?"on":""}" data-act="gym-unit" data-v="${v?1:0}" aria-pressed="${!!r.lbs===v}">${l}</button>`).join("")}</div>`:""}
      ${r.skipped?`<p class="sub">Schon vorhanden: ${de(r.skipped)}</p>`:""}
      ${r.bad?`<p class="sub">Nicht lesbare Zeilen: ${de(r.bad)}</p>`:""}
      ${gymPlanBtn()}
      ${r.added?gymUndoBtn():""}
    </div>`;
  return `<div class="gi-app"><span class="gi-emo">${A.emo}</span><b>${A.name}</b><span class="gi-arrow">→</span><img class="gi-emo gi-hm" src="icon-192.png" alt=""><b>Life Maxxing</b></div>
    <ol class="gi-steps">${A.path.concat("Datei hier auswählen").map((t,i)=>`<li><span>${i+1}</span>${esc(t)}</li>`).join("")}</ol>
    ${ui.gymErr?`<div class="warn">${app==="other"?"Die Datei konnte nicht gelesen werden. Sie braucht Spalten für Datum, Übung und Wiederholungen oder Gewicht.":`Das ist keine ${A.name}-Datei. Bitte die exportierte CSV-Datei wählen.`}</div>`:""}
    ${app==="other"&&!ui.gymErr?`<p class="gi-note">Klappt mit fast jeder App, die eine CSV-Datei mit Datum, Übung, Gewicht und Wiederholungen exportiert.</p>`:""}
    <p class="gi-note">🔒 Die Datei bleibt auf deinem Handy.</p>`;
}
// Auswahl im Profil: erst App wählen, dann gleiche Anleitung
function gymSheet(app){
  if(!app) return `<h2>Aus anderer App übernehmen</h2><p class="sub">Dein Trainingsverlauf mit allen Sätzen und Gewichten.</p>
    <div class="ob-opts">${Object.keys(GYM_APPS).map(k=>obOpt({v:k,l:GYM_APPS[k].name,e:GYM_APPS[k].emo},false,false,"gym-app")).join("")}</div>${gymUndoBtn()}`;
  return `<h2>${app==="other"?"Aus anderer App":"Aus "+GYM_APPS[app].name} übernehmen</h2>${gymBody(app)}<div class="gap"></div>
    ${ui.gymRes?`<button class="pill primary" data-act="close">Fertig</button>`:`<button class="pill primary" data-act="gym-pick">📂 Datei auswählen</button>`}`;
}
