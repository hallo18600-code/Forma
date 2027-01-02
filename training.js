// Satz als Text: „60 kg×8“ bzw. bei Zeit-Sätzen (z. B. Plank, Laufen aus einer anderen App) „60 s“ / „30 min“
// Zeit-Übung (Plank, Zeit-Sätze aus anderer App): Eingabe in Sekunden statt Wiederholungen
function isTimed(e){ return (EX[e.id]||{}).pattern==="plank"&&!(e.sets||[]).some(s=>s.reps>0)||(e.sets||[]).some(s=>s.sec!=null&&!(s.reps>0)); }   // auch bei geleertem Feld (0 s) eine Zeit-Übung bleiben
function setTxt(s){
  if(s.sec>0&&!(s.reps>0)){ const t=s.sec>=120?Math.round(s.sec/60)+" min":Math.round(s.sec)+" s"; return (+s.kg>0?kgTxt(+s.kg)+" kg · ":"")+t; }
  return +s.kg>0?kgTxt(+s.kg)+"×"+s.reps:s.reps+" Wdh.";   // Körpergewicht: keine „0 kg“
}
// Alle Sätze einer Übung in einer Zeile. Körpergewicht mit lauter gleichen Sätzen kurz: „2 × 6 Wdh.“
function setsTxt(L){ const a=L.map(setTxt); return a.length>1&&a.every(x=>x===a[0])&&!L.some(s=>+s.kg>0)?a.length+" × "+a[0]:a.join(" · "); }
// Unterstützte Übungen (Klimmzug/Dips mit Gegengewicht): Das Gewicht hilft. Weniger ist schwerer, und es zählt nicht als bewegtes Gewicht.
const exAssist=id=>/_assist$/.test(id);
const setVol=(id,s)=>exAssist(id)?0:(+s.kg||0)*(+s.reps||0);
// Life Maxxing – Training: Übungen, Pläne, Live-Training, Kalender, Statistik

// Wählbare Pausenzeiten in Sekunden (Auswahl liegt in state.profile.restSec)
const REST_OPTS=[60,90,120,180];

function exName(id){
  if(EX[id]) return EX[id].name;
  const c = (state.customEx||[]).find(x=>x.id===id);
  return c ? esc(c.name) : "Übung";   // eigener Name: als Text ausgeben, nie als HTML
}
function lastSet(id){
  const l=lastDone(id), s=l&&l.sets[l.sets.length-1];   // nur abgehakte Sätze: ein ausgelassener Satz ist kein „Zuletzt“
  return setLast(s);
}
// Startwerte für eine neu hinzugefügte Übung: die abgehakten Sätze vom letzten Mal,
// sonst n Sätze mit 20 kg × 6 (wenn es noch keinen Verlauf gibt).
// Körpergewicht-Übungen starten ohne Zusatzgewicht (0 kg), Plank mit 30 Sekunden (wie im Zuhause-Plan).
function startSets(id, n){
  for(const w of [...state.workouts].reverse()){
    const hit=(w.exercises||[]).find(e=>e.id===id);
    const done=hit ? (hit.sets||[]).filter(s=>s.done) : [];
    if(done.length) return done.map(s=>Object.assign({kg:s.kg, reps:s.reps},s.sec>0&&!(s.reps>0)?{sec:s.sec}:{}));
  }
  const x=EX[id], bw=x&&x.eq==="Körpergewicht";
  return Array.from({length:n||1},()=>x&&x.pattern==="plank"?{kg:0, reps:0, sec:30}:{kg:bw?0:20, reps:6});
}
const setLast=s=>s?s.sec&&!s.reps||!(+s.kg>0)?setTxt(s):kgTxt(+s.kg||0)+" kg × "+s.reps:"–";
// Letzter abgehakter Satz jeder Übung in einem Durchgang (für lange Listen, auch mit Jahren an übernommenen Trainings schnell)
function lastSets(){ const m=new Map(); for(let i=state.workouts.length-1;i>=0;i--) (state.workouts[i].exercises||[]).forEach(e=>{ if(m.has(e.id)) return; const L=(e.sets||[]).filter(s=>s.done&&(s.reps>0||s.sec>0)); if(L.length) m.set(e.id,L[L.length-1]); }); return m; }
// Abgehakte Sätze vom letzten Training mit dieser Übung (mit Datum), sonst null
function lastDone(id){
  for(const w of [...state.workouts].reverse()){
    const hit=(w.exercises||[]).find(e=>e.id===id), sets=hit?(hit.sets||[]).filter(s=>s.done&&(s.reps>0||s.sec>0)):[];
    if(sets.length) return {date:w.date, sets};
  }
  return null;
}
const setCopy=s=>Object.assign({kg:+s.kg||0, reps:s.reps||0},s.sec>0&&!(s.reps>0)?{sec:s.sec}:{});
// Sätze beim Start eines Plan-Trainings: so viele wie im Plan, Gewicht und Wdh vom letzten Mal.
// Ausnahme: Im Plan wurde seitdem selbst etwas an der Übung geändert (e.ed), dann gilt der Plan.
function planSets(e){
  const l=lastDone(e.id), use=l&&!(e.ed&&e.ed>l.date);
  return (e.sets||[]).map((s,i)=>Object.assign({done:false},setCopy(use?l.sets[i]||l.sets[l.sets.length-1]:s)));
}
const stepBreak=l=>Math.round((parseIso(todayIso())-parseIso(l.date))/864e5)>=21;
// Nächster kleiner Schritt (wie im Coach: +1 Wiederholung oder mehr Gewicht). Erst Wiederholungen sammeln, dann Gewicht rauf.
// Nach dem Gewichtssprung so viele Wdh, wie rechnerisch gleich schwer sind (Epley-Formel), nie mehr als vorher.
function nextStep(id){
  const l=lastDone(id); if(!l) return null;
  if(l.sets.some(s=>s.sec>0&&!(s.reps>0))) return (EX[id]||{}).pattern==="plank"?l.sets.map(s=>({kg:+s.kg||0,reps:0,sec:Math.min(180,(s.sec||30)+5)})):null;
  // Nach 3 Wochen Pause leichter einsteigen statt steigern (etwa 10 % weniger Gewicht bzw. 20 % weniger Wiederholungen)
  if(stepBreak(l)) return exAssist(id)?null:l.sets.map(s=>{ const k=+s.kg||0, i=k<10?1:2.5; return k?{kg:Math.max(i,Math.min(k-i,Math.round(k*.9/i)*i)), reps:s.reps}:{kg:0, reps:Math.max(3,Math.round(s.reps*.8))}; });
  const top=Math.max(...l.sets.map(s=>+s.kg||0)), low=Math.min(...l.sets.map(s=>s.reps)), inc=top<10?1:2.5;
  if(exAssist(id)) return l.sets.map(s=>{ const k=+s.kg||0; return low>=10&&k>0?{kg:Math.max(0,k-inc), reps:Math.max(5,s.reps-3)}:{kg:k, reps:s.reps+1}; });   // Steigern heißt hier: weniger Unterstützung
  if(top>0&&low>=(top<20?12:10)) return l.sets.map(s=>{ const k=+s.kg||0, n=k?k+inc:0; return {kg:n, reps:n?Math.max(5,Math.min(s.reps,Math.floor(30*(k*(1+s.reps/30)/n-1)+.01))):s.reps}; });
  return l.sets.map(s=>({kg:+s.kg||0, reps:s.reps+1}));
}
// Knopf „Steigern“ im Live-Training: solange noch kein Satz abgehakt und der Schritt nicht schon eingetragen ist
function stepChip(e,ei){
  const L=workSets(e); if(L.some(s=>s.done)) return "";
  const n=nextStep(e.id); if(!n||L.every((s,i)=>{ const x=n[i]||n[n.length-1]; return (+s.kg||0)===x.kg&&(x.sec?s.sec===x.sec:s.reps===x.reps); })) return "";
  return `<button class="ex-chip" data-act="step-up" data-e="${ei}">${stepBreak(lastDone(e.id))?"📉 Nach der Pause":"📈 Steigern"}: ${n[0].kg||n[0].sec?setTxt(n[0]):n[0].reps+" Wdh"}</button>`;
}
// Aufwärmsätze (w:1) stehen nur während des Trainings bei den Sätzen. Beim Speichern kommen sie nach e.warm:
// So zählen sie nirgends mit – nicht beim Volumen, bei Rekorden, bei „Zuletzt“ und auch nicht beim nächsten Start.
const workSets=e=>(e.sets||[]).filter(s=>!s.w);
const liveVol=w=>w.exercises.reduce((n,e)=>n+workSets(e).filter(s=>s.done).reduce((a,s)=>a+setVol(e.id,s),0),0);
function addWarm(e){ const L=workSets(e), f=L[0]||{kg:0,reps:6}, k=(+f.kg||0)/2; e.sets.splice(e.sets.length-L.length,0,Object.assign({kg:k<10?Math.round(k):Math.round(k/2.5)*2.5, reps:f.reps||0, done:false, w:1},f.sec>0&&!(f.reps>0)?{sec:Math.round(f.sec/2)}:{})); }
// n Sätze für eine Übung: Werte vom letzten Mal, sonst Startwerte
function freshSets(id,n){ return planSets({id, sets:Array.from({length:Math.max(1,n||1)},()=>startSets(id,1)[0])}); }
// Live-Training speichern (nur abgehakte Sätze). Zählt für den Tag, an dem es begonnen hat; wer „Fertig“ vergisst, bekommt keine 9-Stunden-Einheit.
// Gibt die id zurück, null = kein Satz erledigt oder Speicher voll
function woStore(w){
  const exercises=w.exercises.map(e=>{ const warm=e.sets.filter(s=>s.w&&s.done).map(setCopy); return Object.assign({id:e.id, sets:workSets(e).filter(s=>s.done)},warm.length?{warm}:{}); }).filter(e=>e.sets.length);
  const sets=exercises.reduce((n,e)=>n+e.sets.length,0); if(!sets) return null;
  const now=Date.now(), end=w.tl&&now-w.tl>45*60e3?w.tl:now, t=iso(new Date(w.t0)), wid=uid(), chk=state.days[t]&&state.days[t].checks.sport;
  state.workouts.push({ id:wid, date:t, name:w.name, min:Math.max(1,Math.floor((end-w.t0)/60000)), seconds:Math.floor((end-w.t0)/1000), volume:Math.round(liveVol(w)), sets, exercises });
  state.workouts.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  day(t).checks.sport=1;
  if(!save()){ state.workouts=state.workouts.filter(x=>x.id!==wid); day(t).checks.sport=chk; return null; }
  return wid;
}
function clock(t0){
  const s=Math.max(0, Math.floor((Date.now()-t0)/1000));
  return [Math.floor(s/3600), Math.floor((s%3600)/60), s%60].map(n=>String(n).padStart(2,"0")).join(":");
}
function prevSet(id, index){
  for(const w of [...state.workouts].reverse()){
    const hit=(w.exercises||[]).find(e=>e.id===id);
    if(!hit) continue;
    const done=(hit.sets||[]).filter(s=>s.done);
    const s=done[index]||done[done.length-1];
    if(s) return setTxt(s);
  }
  return "–";
}
// Nur eine unveränderte Vorlage als Routine? (Zuhause-Plan egal für welches Geschlecht) – plansFree: außerdem nie damit trainiert
function isHomePlan(r){ return ["m","w",""].some(x=>JSON.stringify(r)===JSON.stringify(homePlan(x))); }
function isTplPlan(r){ return isHomePlan(r)||["gk","tl","ppl"].some(id=>JSON.stringify(coachPlan(id))===JSON.stringify(r)); }
function plansAuto(){ const L=state.routines||[]; return L.length===1&&isTplPlan(L[0]); }
function plansFree(){ return plansAuto()&&!state.workouts.some(w=>!w.imp&&String(w.name).startsWith(state.routines[0].name+" · ")); }
// Plan-Vorschlag beim ersten Öffnen: aus Coach-Antworten (Muskeln) oder der Trainingshäufigkeit im Fragebogen
// Gleiche Regel wie im Coach (muskelPlanId): Push/Pull/Legs nur, wenn schon länger Krafttraining gemacht wird.
function suggestPlanId(){
  const a=(state.coach.answers||{}).aussehen||{}, p=state.profile;
  return muskelPlanId(a,["Krafttraining","Beides"].includes(p.trainType));
}
// Plan-Auswahl als 4 Kacheln: Name, wie oft, Wochen-Rhythmus als Punkte. ⭐ = passt zu deinen Angaben.
const PLAN_ICON={gk:"🔁", tl:"💪", ppl:"🏋️", home:"🏠"};
const PLAN_SHORT={gk:"Ganzkörper", tl:"Torso / Limbs", ppl:"Push / Pull / Legs", home:"Zuhause"};
function planSuggest(){
  if(state.planPicked) return "";
  const rec=suggestPlanId(), pid=ui.planPrev||rec;
  const dots=w=>`<div class="pdots">${[0,1,2,3,4,5,6].map(i=>fmtD(new Date(2024,0,1+i),{weekday:"narrow"})).map((d,i)=>`<span class="${w[i]?"on":""}"><i></i>${d}</span>`).join("")}</div>`;
  return `<div class="card psug">
    <div class="row space"><b>Dein Trainingsplan</b><button class="x" data-act="plan-skip" aria-label="Vorschlag ausblenden">✕</button></div>
    <div class="pcards">${Object.keys(PLAN_INFO).map(id=>{ const P=PLAN_INFO[id];
      return `<button class="pcard ${id===pid?"on":""}" data-act="plan-prev" data-v="${id}">
        ${id===rec?`<span class="prec">⭐ Passt zu dir</span>`:""}
        <span class="pc-ico">${PLAN_ICON[id]}</span><b>${PLAN_SHORT[id]}</b><span class="sub">${id==="home"?"Klimmzugstange":P.freq}</span>${dots(P.week)}</button>`; }).join("")}</div>
    <button class="pill primary mt-3" data-act="coach-plan" data-v="${pid}">Plan übernehmen</button>
  </div>`;
}
// Balken fürs Volumen (P = Trainings je Tag oder Woche). Hat ein Abschnitt mit Training kein Volumen (Körpergewicht), zählen überall die Sätze.
function woBars(P){
  const vol=L=>L.reduce((n,w)=>n+(w.volume||0),0), sets=P.some(L=>L.length&&!vol(L)), v=P.map(L=>sets?L.reduce((n,w)=>n+(w.sets||1),0):vol(L));
  return {sets, v, max:Math.max(1,...v)};
}
// Kurzliste der Übungen eines Trainingstags. Beginnen zwei Tage fast gleich („Zuhause A“ und „B“), stehen zuerst die Übungen, die nur hier vorkommen.
function daySub(r,d){
  const N=x=>(x.exercises||[]).map(e=>(EX[e.id]&&EX[e.id].base)||exName(e.id)), L=N(d);
  const same=(r.days||[]).filter(x=>x!==d).map(N).filter(x=>x.slice(0,3).filter(n=>L.indexOf(n)>=0&&L.indexOf(n)<3).length>1), own=L.filter(n=>!same.some(x=>x.includes(n)));
  return (same.length?[...own,...L.filter(n=>!own.includes(n))]:L).slice(0,3).join(", ")||"Leer";
}
function renderSport(){
  const plans=state.routines||[];
  const list=[...state.workouts].reverse().slice(0,6);
  const marks={stats:"📈", exercises:"🏋️", measures:"📏", calendar:"📅"};
  const start=weekStart(todayIso());
  const days=Array.from({length:7},(_,i)=>addDays(start,i));
  const week=state.workouts.filter(w=>w.date>=start);
  const vol=week.reduce((n,w)=>n+(w.volume||0),0);
  const B=woBars(days.map(workoutOn)), sum=k=>week.reduce((n,w)=>n+(w[k]||0),0);
  return `<div class="scroll pad">
    <div class="topbar"><div><h1>Training</h1><div class="sub">Diese Woche</div></div>
      <button class="plus dark" data-act="new-plan" aria-label="Neuer Trainingsplan">+</button></div>
    <div class="card">
      <div class="kpi">
        <div><span>Trainings</span><b>${week.length}</b></div>
        <div><span>Sätze</span><b>${sum("sets")}</b></div>
        ${week.length&&!vol?`<div><span>Minuten</span><b>${sum("min")}</b></div>`:`<div><span>Volumen in kg</span><b>${de(Math.round(vol))}</b></div>`}
      </div>
      <div class="wbars${week.length?"":" leer0"}">${days.map((s,i)=>{
        const v=B.v[i];
        return `<div class="wbar ${v?"has":""} ${s===todayIso()?"on":""}"><i style="height:${Math.max(6, Math.round(v/B.max*78))}px"></i><span>${weekday(s)}</span></div>`;
      }).join("")}</div>
    </div>
    ${planSuggest()}
    <div class="section"><h2>Trainingspläne</h2><button class="link" data-act="new-plan">Neu</button></div>
    ${plans.map(r=>`<div class="card meals mb-3">
      <div class="row space py-2"><div class="meal-name">${esc(r.name)}</div><button class="link" data-act="edit-plan" data-id="${r.id}">Bearbeiten</button></div>
      ${(r.days||[]).map(d=>`<div class="meal-row">
        <div class="bubble">🏋️</div>
        <div class="grow"><div class="meal-name">${esc(d.name)}</div><div class="sub">${daySub(r,d)}</div></div>
        <button class="plus dark" data-act="start-wo" data-rid="${r.id}" data-did="${d.id}" aria-label="${esc(d.name)} starten">›</button>
      </div>`).join("")}
    </div>`).join("")||`<div class="card sub mb-3">Noch kein Trainingsplan</div>`}
    <button class="pill ghost w-full" data-act="start-empty">Leeres Training</button>
    <div class="section"><h2>Dashboard</h2></div>
    <div class="dash">
      ${[["stats","Statistiken"],["exercises","Übungen"],["measures","Messungen"],["calendar","Kalender"]].map(([id,label])=>`<button data-act="dash" data-id="${id}"><span class="bubble">${marks[id]}</span>${label}</button>`).join("")}
    </div>
    <div class="section"><h2>Workouts</h2>${state.workouts.length>list.length?`<button class="link" data-act="dash" data-id="calendar">Alle (${state.workouts.length}) ›</button>`:""}</div>
    <div class="card meals">${list.length?list.map(w=>`<button class="meal-row" data-act="open" data-type="wo-detail" data-id="${w.id}">
      <div class="bubble">✅</div>
      <div class="grow"><div class="meal-name">${esc(w.name)}</div><div class="sub">${labelDate(w.date)}${w.min>0?` · ${w.min} min`:""} · ${w.sets} ${w.sets===1?"Satz":"Sätze"}</div></div>
    </button>`).join(""):`<div class="sub li">Noch kein gespeichertes Training.</div>`}</div>
  </div>`;
}
function renderPlan(){
  const plan=ui.plan;
  plan.days=plan.days||[];
  return `<div class="screen plain">
    <div class="scroll full">
      <div class="wo-head">
        <button class="x" data-act="cancel-plan" aria-label="Abbrechen">✕</button><h1>Trainingsplan</h1>
        <button class="pill primary sm" data-act="save-plan">Sichern</button>
      </div>
      <div class="field"><label for="plan-name">Name</label><input id="plan-name" data-act="plan-name" value="${esc(plan.name)}" placeholder="Push Pull Legs"></div>
      ${plan.days.map((d,di)=>`<div class="card plan-day">
        <div class="row space"><input class="input-plain grow" data-act="day-name" data-d="${di}" value="${esc(d.name)}" aria-label="Name des Trainingstags"><button class="x" data-act="del-day" data-d="${di}" aria-label="Trainingstag löschen">✕</button></div>
        ${(d.exercises||[]).map((e,ei)=>`<div class="plan-ex">
          <div class="row space"><button class="ex-open" data-act="exi-open" data-id="${e.id}">${exThumb(e.id)}<span class="grow"><b>${exName(e.id)}</b><span class="sub">${setsTxt(planSets(e))}</span></span></button><button class="x" data-act="ex-menu" data-d="${di}" data-e="${ei}" aria-label="${esc(T("Übung bearbeiten"))}: ${esc(exName(e.id))}">⋯</button></div>
        </div>`).join("")}
        <button class="pill ghost w-full mt-2" data-act="open-day-ex" data-d="${di}">+ Übung</button>
      </div>`).join("")}
      <div class="gap"></div>
      <button class="pill ghost w-full" data-act="add-day">+ Trainingstag</button>
      ${plan.id?`<div class="gap"></div><button class="pill ${ui.planDel?"danger":"ghost"} w-full" data-act="del-plan">${ui.planDel?"Wirklich löschen?":"Trainingsplan löschen"}</button>`:""}
    </div>
  </div>`;
}
function renderLive(){
  const w=ui.workout;
  const sets=w.exercises.reduce((n,e)=>n+workSets(e).length,0);
  const done=w.exercises.reduce((n,e)=>n+workSets(e).filter(s=>s.done).length,0);
  const vol=liveVol(w);
  return `<div class="screen plain">
    <div class="scroll full">
      <div class="wo-head">
        <button class="x" data-act="cancel-wo" aria-label="Training abbrechen">✕</button>
        <div class="t-c"><div class="clock">${clock(w.t0)}</div><div class="sub">${esc(w.name)}</div></div>
        <button class="pill primary sm" data-act="finish-wo">Fertig</button>
      </div>
      <div class="stats">
        <div><b>${de(Math.round(vol))} kg</b><span>Volumen</span></div>
        <div><b>${done}/${sets}</b><span>Sätze</span></div>
        <div><b class="t-rest">${ui.rest||0}s</b><span>Pause</span></div>
      </div>
      <div class="rest-pick"><span class="sub">Pausenzeit</span>
        <div class="seg grow">${REST_OPTS.map(v=>`<button class="${(state.profile.restSec||90)===v?"on":""}" data-act="rest-pick" data-v="${v}" aria-pressed="${(state.profile.restSec||90)===v}">${v} s</button>`).join("")}</div>
      </div>
      ${ui.rest>0?`<div class="rest"><span>Pause ${ui.rest}s</span><div class="row"><button data-act="rest-adj" data-v="-15" aria-label="15 Sekunden weniger">−15</button><button data-act="rest-adj" data-v="15" aria-label="15 Sekunden mehr">+15</button><button data-act="rest-skip">Überspringen</button></div></div>`:""}
      ${w.exercises.map((e,ei)=>{
        let n=0;
        return `<div class="wo-ex">
          <div class="row space"><button class="ex-open" data-act="exi-open" data-id="${e.id}">${exThumb(e.id)}<span><span class="ex-name">${exName(e.id)}</span><span class="sub">Zuletzt ${lastSet(e.id)}</span></span></button><button class="x" data-act="ex-menu" data-e="${ei}" aria-label="${esc(T("Übung bearbeiten"))}: ${esc(exName(e.id))}">⋯</button></div>
          ${exNoteBlock(e.id,stepChip(e,ei))}
          <table class="sets"><tr><th>SATZ</th><th>ZUVOR</th><th>KG</th><th>${isTimed(e)?"SEK":"WDH"}</th><th></th></tr>
            ${e.sets.map((s,si)=>{ const wi=s.w?0:n++, sec=isTimed(e); return `<tr class="${s.done?"done":""}">
              <td>${s.w?`<span class="warm" role="img" aria-label="Aufwärmsatz">W</span>`:n}</td>
              <td class="muted">${s.w?"–":prevSet(e.id, wi)}</td>
              <td><input inputmode="decimal" data-act="set-kg" data-e="${ei}" data-s="${si}" value="${numIn(s.kg)}" aria-label="kg"></td>
              <td><input inputmode="numeric" data-act="set-reps" data-e="${ei}" data-s="${si}" ${sec?`data-sec="1" value="${s.sec||0}" aria-label="Sekunden"`:`value="${s.reps}" aria-label="Wiederholungen"`}></td>
              <td><button class="chk ${s.done?"on":""}" data-act="toggle-set" data-e="${ei}" data-s="${si}" aria-pressed="${s.done?"true":"false"}" aria-label="${esc(T(s.w?"Aufwärmsatz":"Satz "+n+" erledigt"))}">${s.done?"✓":""}</button></td>
            </tr>`; }).join("")}
          </table>
          <button class="pill ghost w-full mt-2" data-act="add-set" data-e="${ei}">+ Satz</button>
        </div>`;
      }).join("")}
      <button class="pill ghost w-full" data-act="open" data-type="ex">Übung hinzufügen</button>
    </div>
  </div>`;
}
// Notiz pro Übung: bleibt gespeichert (state.exNotes) und erscheint bei jedem Training wieder.
// Ohne Notiz nur ein kleiner „Notiz“-Knopf, nach Antippen ein Textfeld. ✕ löscht die Notiz.
const NOTE_ICO=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5"/><path d="M14 3v5h5"/><path d="M14 3l5 5v5"/><path d="M18 16v6M15 19h6"/></svg>`;
function exNoteBlock(id,chip){
  const t=(state.exNotes||{})[id]||"";
  if(!t&&ui.noteOpen!==id) return `<div class="ex-tools"><button class="ex-chip" data-act="note-open" data-id="${esc(id)}">${NOTE_ICO}<span>Notiz</span></button>${chip||""}</div>`;
  return (chip?`<div class="ex-tools">${chip}</div>`:"")+`<div class="ex-note">${NOTE_ICO}<textarea rows="1" maxlength="300" data-act="ex-note" data-id="${esc(id)}" placeholder="Notiz zur Übung hinzufügen" aria-label="Notiz zur Übung">${esc(t)}</textarea><button class="x" data-act="note-del" data-id="${esc(id)}" aria-label="Notiz löschen">✕</button></div>`;
}
// Textfeld wächst mit dem Text mit
function noteGrow(t){ t.style.height="auto"; t.style.height=t.scrollHeight+"px"; }
// Menü ⋯ einer Übung, im Training (d=null) und in der Routine (d=Tag): tauschen, verschieben, Sätze, entfernen
function exMenuList(m){ return m.d!=null?((ui.plan&&ui.plan.days[m.d]||{}).exercises||[]):(ui.workout||{}).exercises||[]; }
function exMenuSheet(m){
  const L=exMenuList(m), e=L[m.e]; if(!e) return "";
  const at=`${m.d!=null?`data-d="${m.d}" `:""}data-e="${m.e}"`, row=(act,ico,txt,cls)=>`<button class="g-row ${cls||""}" data-act="${act}" ${at}><span class="exm-i" aria-hidden="true">${ico}</span><div class="grow"><b>${txt}</b></div></button>`;
  let top="", mid="";
  if(m.d!=null){ const S=planSets(e), f=S[0]||{kg:0,reps:6}, sec=isTimed({id:e.id,sets:S});
    const st=(l,k,v,d)=>`<div class="field"><label>${l}</label><div class="stepper"><button class="plus" data-act="plan-set" data-k="${k}" data-v="-${d}" ${at} aria-label="Weniger">−</button><b>${v}</b><button class="plus" data-act="plan-set" data-k="${k}" data-v="${d}" ${at} aria-label="Mehr">+</button></div></div>`;
    top=st("Sätze","n",S.length,1)+(sec?st("Sekunden","sec",f.sec||0,5):st("Wiederholungen","reps",f.reps,1))+`<div class="field"><label for="pl-kg">Gewicht in kg</label><input id="pl-kg" inputmode="decimal" autocomplete="off" data-act="plan-kg" ${at} value="${numIn(f.kg)}"></div>`;
  } else mid=row("ex-warm","🔥","Aufwärmsatz hinzufügen")+(e.sets.some(s=>s.w)?row("ex-warm-del","−","Aufwärmsatz entfernen"):"")+(workSets(e).length>1?row("ex-set-del","−","Letzten Satz entfernen"):"");
  return `<h2>${exName(e.id)}</h2>${top}
    <div class="group mt-3">${row("ex-swap-open","🔄","Übung tauschen")}${m.e>0?row("ex-up","↑","Nach oben"):""}${m.e<L.length-1?row("ex-down","↓","Nach unten"):""}${mid}${row(m.d!=null?"plan-del-ex":"del-ex","✕","Übung entfernen","t-bad")}</div>
    <div class="gap"></div><button class="pill primary" data-act="close">Fertig</button>`;
}
function exPicker(mode){
  return `<h2>${mode==="swap"?"Übung tauschen":"Übung hinzufügen"}</h2>
    ${exFilterBar(mode)}
    <div class="excustom"><input id="custom-ex" placeholder="Eigene Übung anlegen" aria-label="Eigene Übung"><button class="plus" data-act="add-custom-ex" data-mode="${mode}" aria-label="Eigene Übung anlegen">+</button></div>
    <div id="exl-list">${exLibList(mode)}</div>`;
}
// Neue Rekorde in einem Training, verglichen mit allen Trainings davor: mehr Gewicht als je zuvor,
// mehr Wiederholungen beim bisher schwersten Gewicht, ohne Gewicht mehr Wiederholungen bzw. Sekunden. Das erste Mal zählt nicht.
function woRecords(id){
  const i=state.workouts.findIndex(w=>w.id===id); if(i<0) return [];
  const best=(ws,ex)=>{ let b=null; ws.forEach(w=>(w.exercises||[]).forEach(e=>{ if(e.id===ex) (e.sets||[]).forEach(s=>{ if(!s.done||!(s.reps>0||s.sec>0)) return;
    const k=+s.kg||0, n=s.reps>0?+s.reps:+s.sec; if(!b||(as(ex)?k<b.k:k>b.k)||(k===b.k&&n>b.n)) b={k,n,s,t:!(s.reps>0)}; }); })); return b; }, as=exAssist;
  return [...new Set((state.workouts[i].exercises||[]).map(e=>e.id))].map(ex=>{ const a=best([state.workouts[i]],ex), b=best(state.workouts.slice(0,i),ex);
    return a&&b&&a.t===b.t&&((as(ex)?a.k<b.k:a.k>b.k)||(a.k===b.k&&a.n>b.n))?{id:ex,now:a.s,old:b.s}:null; }).filter(Boolean);
}
function woDoneSheet(id){
  const w=state.workouts.find(x=>x.id===id), R=woRecords(id); if(!w) return "";
  const txt=s=>s.kg>0||s.sec>0&&!(s.reps>0)?setTxt(s):s.reps+" Wdh";
  return `<div class="t-c wo-cup" aria-hidden="true">🏆</div><h2 class="t-c">${R.length===1?"Neuer Rekord":R.length+" neue Rekorde"}</h2>
    <p class="sub t-c">${esc(w.name)}${w.min>0?` · ${w.min} min`:""}${w.volume?` · ${de(w.volume)} kg`:""}</p>
    ${R.map(r=>`<div class="li row space"><div><b>${exName(r.id)}</b><div class="sub"><span>vorher</span> <span>${txt(r.old)}</span></div></div><b class="t-good">${txt(r.now)}</b></div>`).join("")}
    <div class="gap"></div><button class="pill primary" data-act="close">Fertig</button>`;
}
// „Nochmal trainieren“: gleiche Übungen und Satzzahl, Gewicht und Wdh vom letzten Mal mit dieser Übung
function woAgain(w){ return (w.exercises||[]).map(e=>({id:e.id, sets:(e.sets||[]).filter(s=>s.done)})).filter(e=>e.sets.length).map(e=>({id:e.id, sets:planSets(e)})); }
function woDetail(id){
  const w=state.workouts.find(x=>x.id===id);
  if(!w) return "<p>Nicht gefunden.</p>";
  const rec=new Set(woRecords(id).map(r=>r.id));
  return `<h2>${esc(w.name)}</h2><p class="sub">${labelDate(w.date)}${w.min>0?` · ${w.min} min`:""}${w.volume?` · ${de(w.volume)} kg`:""}</p>
    ${(w.exercises||[]).map(e=>`<div class="li"><b>${exName(e.id)}</b>${rec.has(e.id)?` <span role="img" aria-label="Neuer Rekord">🏆</span>`:""}<div class="sub">${setsTxt((e.sets||[]).filter(s=>s.done))||"keine Sätze"}</div>${Array.isArray(e.warm)&&e.warm.length?`<div class="sub"><span>Aufwärmen</span>: ${esc(setsTxt(e.warm))}</div>`:""}</div>`).join("")}
    <div class="gap"></div><button class="pill primary" data-act="close">OK</button>
    ${woAgain(w).length?`<div class="gap"></div><button class="pill ghost w-full" data-act="wo-again" data-id="${w.id}">Nochmal trainieren</button>`:""}
    <div class="gap"></div><div class="row"><button class="pill ghost grow" data-act="wo-edit" data-id="${w.id}">Bearbeiten</button><button class="pill ghost grow t-bad" data-act="wo-del-ask" data-id="${w.id}">Löschen</button></div>`;
}
// Gespeichertes Training bearbeiten (Kopie liegt in ui.woEdit, erst "Speichern" ändert die Daten)
function woEditSheet(){
  const w=ui.woEdit; if(!w) return "";
  const inp='class="inp-s"';
  return `<h2>${w.id==null?"Training nachtragen":"Training bearbeiten"}</h2>
    <div class="field"><label for="wo-name">Name</label><input id="wo-name" data-act="wo-f" data-k="name" value="${esc(w.name)}"></div>
    <div class="field"><label for="wo-date">Datum</label><input id="wo-date" type="date" data-act="wo-f" data-k="date" max="${todayIso()}" value="${w.date}"></div>
    <div class="field"><label for="wo-min">Dauer in Minuten</label><input id="wo-min" type="number" inputmode="numeric" min="0" data-act="wo-f" data-k="min" value="${w.min>0?w.min:""}"></div>
    <div class="gap"></div>${w.exercises.map((e,ei)=>`<div class="plan-ex">
      <b>${exName(e.id)}</b>
      ${e.sets.map((st,si)=>`<div class="row mt-2"><span class="sub set-lbl">Satz ${si+1}</span>
        <input ${inp} type="text" inputmode="decimal" data-act="wo-set" data-f="kg" data-e="${ei}" data-s="${si}" value="${numIn(st.kg)}" aria-label="kg"><span class="sub">kg ×</span>
        ${st.sec!=null&&!(st.reps>0)?`<input ${inp} type="number" inputmode="numeric" data-act="wo-set" data-f="sec" data-e="${ei}" data-s="${si}" value="${st.sec}" aria-label="Sekunden"><span class="sub">Sek.</span>`:`<input ${inp} type="number" inputmode="numeric" data-act="wo-set" data-f="reps" data-e="${ei}" data-s="${si}" value="${st.reps}" aria-label="Wiederholungen"><span class="sub">Wdh.</span>`}
        <button class="x" data-act="wo-del-set" data-e="${ei}" data-s="${si}" aria-label="Satz entfernen">✕</button></div>`).join("")}
      <button class="link" data-act="wo-add-set" data-e="${ei}">+ Satz</button>
    </div>`).join("")}
    <div class="gap"></div><button class="pill ghost w-full" data-act="wo-add-open">+ Übung</button>
    <div class="gap"></div><button class="pill primary" data-act="wo-save">Speichern</button>
    <div class="gap"></div><button class="pill ghost w-full" data-act="close">Abbrechen</button>`;
}
// Tag im Kalender: mehrere Trainings zur Auswahl, sonst eins nachtragen (leer oder mit den Übungen eines Trainingstags)
function woDaySheet(date){
  const hits=workoutOn(date), row=(act,at,ico,t,sub)=>`<button class="g-row" data-act="${act}" ${at}><span class="bubble">${ico}</span><div class="grow"><b>${t}</b>${sub?`<div class="sub">${sub}</div>`:""}</div><span class="chev">›</span></button>`;
  if(hits.length) return `<h2>${labelDate(date)}</h2><div class="group mt-3">${hits.map(w=>row("open",`data-type="wo-detail" data-id="${w.id}"`,"✅",esc(w.name),`${w.min>0?w.min+" min · ":""}${w.sets} ${w.sets===1?"Satz":"Sätze"}`)).join("")}</div>
    <div class="gap"></div><button class="pill ghost w-full" data-act="close">Schließen</button>`;
  return `<h2>Training nachtragen</h2><p class="sub">${labelDate(date)}</p>
    <div class="group mt-3">${(state.routines||[]).flatMap(r=>(r.days||[]).map(d=>row("wo-late",`data-v="${date}" data-rid="${r.id}" data-did="${d.id}"`,"🏋️",esc(d.name),esc(r.name)))).join("")}${row("wo-late",`data-v="${date}"`,"➕","Leeres Training")}</div>
    <div class="gap"></div><button class="pill ghost w-full" data-act="close">Abbrechen</button>`;
}
// Übung tauschen: Schon erledigte Sätze der alten Übung bleiben, die offenen macht man mit der neuen
function exSwap(id){
  const m=ui.swap, L=m?exMenuList(m):[], e=L[m&&m.e]; ui.swap=null; ui.modal=null; if(!e) return;
  if(m.d!=null){ L[m.e]={id, sets:freshSets(id,e.sets.length).map(setCopy)}; return; }
  const done=workSets(e).filter(s=>s.done).length, nu={id, sets:freshSets(id,workSets(e).length-done)};
  if(done){ e.sets=e.sets.filter(s=>s.done); L.splice(m.e+1,0,nu); } else L[m.e]=nu;
}
// Sätze einer Übung in der Routine ändern. Andere Wdh/Gewichte gelten ab dem nächsten Training (e.ed); nur mehr oder weniger Sätze: Werte vom letzten Mal bleiben
function planSetEdit(d,ei,k,v){
  const e=((ui.plan&&ui.plan.days[+d]||{}).exercises||[])[+ei]; if(!e||!k||!isFinite(v)) return;
  let S=planSets(e).map(setCopy); const f=S[0]||{kg:0,reps:6};
  if(k==="n"){ const n=Math.max(1,Math.min(10,S.length+v)); while(S.length<n) S.push({...S[S.length-1]}); S.length=n; }
  else { const x=k==="kg"?v:Math.max(k==="sec"?5:1,Math.min(k==="sec"?3600:100,(f[k]||0)+v)); S.forEach(s=>{ s[k]=x; }); e.ed=todayIso(); }
  e.sets=S;
}
function woAddEx(id){ if(!ui.woEdit){ ui.modal=null; return; } ui.woEdit.exercises.push({id, sets:freshSets(id,2).map(s=>({...s,done:true}))}); ui.modal={type:"wo-edit"}; }
function woDelSheet(id){
  const w=state.workouts.find(x=>x.id===id); if(!w) return "";
  return `<h2>Training löschen?</h2>
    <p class="sub"><b>${esc(w.name)}</b><br>${labelDate(w.date)} · ${w.sets} ${w.sets===1?"Satz":"Sätze"}</p>
    <p class="sub">Das Training wird gelöscht. Das lässt sich nicht rückgängig machen.</p>
    <div class="gap"></div><button class="pill danger" data-act="wo-del-go" data-id="${w.id}">Ja, löschen</button>
    <div class="gap"></div><button class="pill ghost w-full" data-act="open" data-type="wo-detail" data-id="${w.id}">Abbrechen</button>`;
}
// Haken "Sport" am Tag passend setzen, nachdem Trainings geändert wurden
function syncSport(date){ if(state.days[date]) state.days[date].checks.sport = state.workouts.some(w=>w.date===date)?1:0; }

function workoutOn(date){
  return state.workouts.filter(w=>w.date===date);
}
// Serie in Wochen: Die laufende Woche bricht sie noch nicht ab, solange sie nicht vorbei ist.
function weekStreak(){
  const W=new Set(state.workouts.map(w=>weekStart(w.date)));
  let n=0, cursor=weekStart(todayIso());
  if(!W.has(cursor)) cursor=addDays(cursor,-7);
  while(W.has(cursor)){ n++; cursor=addDays(cursor,-7); }
  return n;
}
function restDays(){
  const start=weekStart(todayIso());
  let n=0;
  for(let i=0;i<7;i++){
    const s=addDays(start,i);
    if(s>todayIso()) break;
    if(!workoutOn(s).length) n++;
  }
  return n;
}
function monthBlock(year, month, nav){
  const first=new Date(year, month, 1);
  const label=fmtD(first,{month:"long", year:"numeric"});
  const pad=(first.getDay()+6)%7;
  const count=new Date(year, month+1, 0).getDate();
  const heads=["Mo","Di","Mi","Do","Fr","Sa","So"].map(d=>`<div class="sub">${d}</div>`).join("");
  let cells=Array.from({length:pad},()=>`<div></div>`).join("");
  for(let d=1;d<=count;d++){
    const s=iso(new Date(year, month, d));
    const hits=workoutOn(s);
    const name=hits[0]?hits[0].name.split("·").pop().trim():"";
    cells+=`<button class="calcell" aria-label="${fmtD(parseIso(s),{weekday:"long",day:"numeric",month:"long"})}" data-act="cal-day" data-v="${s}"><div class="cdot ${hits.length?"on":""} ${s===todayIso()?"today":""}">${d}</div><div class="cname">${esc(name)}</div></button>`;
  }
  return `${nav?`<div class="calnav">${nav[0]}<h2 class="month-h">${label}</h2>${nav[1]}</div>`:`<h2 class="month-h">${label}</h2>`}<div class="calgrid">${heads}${cells}</div>`;
}
function renderCalendar(){
  const now=new Date();
  const modes=[["month","Monat"],["year","Jahr"],["multi","Verlauf"]];
  let body="";
  const on=new Set(state.workouts.map(w=>w.date)), y0=Math.min(now.getFullYear(), ...state.workouts.map(w=>+w.date.slice(0,4))), allY=Array.from({length:now.getFullYear()-y0+1},(_,i)=>now.getFullYear()-i);
  if(ui.cal==="month"){
    // ‹ › blättert, damit auch ältere Trainings erreichbar sind; „Jahr“ springt direkt in einen Monat
    const m=new Date(now.getFullYear(), now.getMonth()-(ui.calOff||0), 1), btn=(d,l,off)=>`<button class="navd" data-act="cal-shift" data-v="${d}" aria-label="${l}" ${off?"disabled":""}>${d>0?"‹":"›"}</button>`;
    body=monthBlock(m.getFullYear(), m.getMonth(), [btn(1,"Früherer Monat"), btn(-1,"Späterer Monat",!(ui.calOff>0))])+monthBlock(m.getFullYear(), m.getMonth()-1);
  } else if(ui.cal==="year"){
    body=allY.filter((y,i)=>!i||state.workouts.some(w=>w.date.startsWith(y+"-"))).map(y=>`<h2 class="month-h">${y}</h2><div class="yeargrid">${Array.from({length:12},(_,m)=>{
      const first=new Date(y,m,1), pad=(first.getDay()+6)%7, count=new Date(y,m+1,0).getDate();
      let cells=Array.from({length:pad},()=>`<i class="sq empty"></i>`).join("");
      for(let d=1;d<=count;d++){
        const s=iso(new Date(y,m,d));
        cells+=`<i class="sq ${on.has(s)?"on":""}"></i>`;
      }
      const off=(now.getFullYear()-y)*12+now.getMonth()-m;
      return `<button class="ymon" data-act="cal-jump" data-v="${off}" ${off<0?"disabled":""}><div class="sub mb-1">${fmtD(first,{month:"short"})}</div><div class="mini">${cells}</div></button>`;
    }).join("")}</div>`).join("");
  } else {
    const years=[now.getFullYear(), now.getFullYear()-1].filter((y,i)=>!i||state.workouts.some(w=>w.date.startsWith(y+"-")));   // Vorjahr nur mit Trainings
    // Jedes Jahr in zwei Hälften (Jan–Jun, Jul–Dez): größere Kästchen, passt ohne Scrollen auf den Bildschirm
    const M=Array.from({length:12},(_,m)=>LANG==="de"?["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"][m]:fmtD(new Date(2024,m,1),{month:"short"}));
    const half=(y,h)=>{
      const start=new Date(y,h*6,1), days=[];
      for(let i=0;i<(start.getDay()+6)%7;i++) days.push("");
      for(let d=new Date(start); d.getFullYear()===y&&d.getMonth()<h*6+6; d.setDate(d.getDate()+1)) days.push(iso(new Date(d)));
      return `<div class="sub months">${M.slice(h*6,h*6+6).map(m=>`<span>${m}</span>`).join("")}</div>
        <div class="heat">${days.map(s=>`<i class="${s&&on.has(s)?"on":""}"></i>`).join("")}</div>`;
    };
    body=years.map(y=>`<h2 class="month-h">${y}</h2>${half(y,0)}${half(y,1)}`).join("");
  }
  return `<div class="calhead">
      <button class="navd" data-act="dash-close" aria-label="Zurück">‹</button>
      <div class="seg grow">${modes.map(([id,l])=>`<button class="${ui.cal===id?"on":""}" data-act="cal-mode" data-v="${id}">${l}</button>`).join("")}</div>
    </div>
    <div class="card split">
      <div><b>${weekStreak()}-Wochen-Serie</b><div class="sub">Mindestens ein Training</div></div>
      <div><b>${restDays()} ${restDays()===1?"Ruhetag":"Ruhetage"}</b><div class="sub">Diese Woche bisher</div></div>
    </div>
    ${body}`;
}
function renderStats(){
  const sets=state.workouts.reduce((n,w)=>n+(w.sets||0),0);
  // Balken, „Diese Woche“ und „Vorwoche“ zählen gleich: immer Montag bis Sonntag
  const B=woBars(Array.from({length:8},(_,i)=>{
    const from=addDays(weekStart(todayIso()), -(7-i)*7);
    return state.workouts.filter(w=>w.date>=from && w.date<addDays(from,7));
  })), unit=n=>B.sets?n+(n===1?" Satz":" Sätze"):de(Math.round(n))+" kg", streak=weekStreak();
  return `<div class="calhead"><button class="navd" data-act="dash-close" aria-label="Zurück">‹</button><h1>Statistiken</h1><span class="tap-sp"></span></div>
    <div class="kpi">
      <div><span>Serie</span><b>${streak}</b><span>${streak===1?"Woche":"Wochen"}</span></div>
      <div><span>Trainings</span><b>${state.workouts.length}</b><span>gesamt</span></div>
      <div><span>Sätze</span><b>${sets}</b><span>abgehakt</span></div>
    </div>
    <div class="gap"></div>
    <div class="card">
      <b>${B.sets?"Sätze pro Woche":"Volumen pro Woche"}</b>
      ${state.workouts.length?`<div class="vbars">${B.v.map(v=>`<i class="${v?"":"null"}" style="height:${Math.max(4,v/B.max*72)}px"></i>`).join("")}</div>
      <div class="sub mt-2">${B.sets?"8 Wochen, abgehakte Sätze":"8 Wochen, kg × Wiederholungen"}</div>
      <div class="kpi k2"><div><span>Vorwoche</span><b>${unit(B.v[6])}</b></div><div><span>Diese Woche</span><b>${unit(B.v[7])}</b></div></div>`:`<div class="leer">Noch kein gespeichertes Training.</div>`}
    </div>`;
}
function renderExercises(){
  return `<div class="calhead"><button class="navd" data-act="dash-close" aria-label="Zurück">‹</button><h1>Übungen</h1><span class="sub">${exAllIds().length}</span></div>
    ${exFilterBar("dash")}
    <div class="card exlist" id="exl-list">${exLibList("dash")}</div>`;
}
function exHist(id){
  const rows=[];
  state.workouts.forEach(w=>(w.exercises||[]).filter(e=>e.id===id).forEach(e=>{
    rows.push({date:w.date, name:w.name, sets:(e.sets||[]).filter(s=>s.done)});
  }));
  return `<h2>${exName(id)}</h2>${rows.reverse().map(r=>`<div class="li"><b>${labelDate(r.date)}</b><div class="sub">${setsTxt(r.sets)||"keine Sätze"}</div></div>`).join("")||"<p class=sub>Kein Verlauf.</p>"}<div class="gap"></div><button class="pill primary" data-act="close">OK</button>`;
}
// Kurzer leiser Doppelton am Ende der Pause (iPhones können aus dem Browser nicht vibrieren).
// Der Ton muss beim Antippen „freigeschaltet“ werden, deshalb ruft das Abhaken eines Satzes restAudio() auf.
let restCtx=null;
function restAudio(){ try{ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; if(!restCtx) restCtx=new A(); if(restCtx.state!=="running") restCtx.resume().catch(()=>{}); }catch(e){} }
function restBeep(){ try{ if(!restCtx||restCtx.state!=="running") return; [0,.22].forEach(d=>{ const t=restCtx.currentTime+d, o=restCtx.createOscillator(), g=restCtx.createGain(); o.frequency.value=880; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.18,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.16); o.connect(g).connect(restCtx.destination); o.start(t); o.stop(t+.18); }); }catch(e){} }
function startTick(){
  stopTick();
  ui.tick=setInterval(()=>{
    const was=ui.rest>0; if(ui.rest>0) ui.rest=ui.restEnd?Math.max(0,Math.ceil((ui.restEnd-Date.now())/1000)):ui.rest-1;   // nach der Uhr, damit die Pause auch bei gesperrtem Handy weiterläuft
    if(!ui.workout) return;
    const c=document.querySelector(".clock"); if(c&&ui.workout) c.textContent=clock(ui.workout.t0);
    if(was&&ui.rest===0){ const r=document.querySelector(".rest"); if(r) r.remove(); const pb0=document.querySelector(".t-rest"); if(pb0) pb0.textContent="0s"; if(Date.now()-(ui.restEnd||0)<5000){ if(navigator.vibrate) try{ navigator.vibrate(200); }catch(e){} restBeep(); } return; }   // Pause längst vorbei (Handy war gesperrt): kein verspäteter Ton
    const pb=document.querySelector(".t-rest"); if(pb) pb.textContent=(ui.rest||0)+"s";
    const rb=document.querySelector(".rest span"); if(rb) rb.textContent="Pause "+ui.rest+"s";
  }, 1000);
}
function stopTick(){ if(ui.tick){ clearInterval(ui.tick); ui.tick=null; } }
// Bildschirm anlassen: nur im laufenden Training (höchstens 3 Stunden) und solange ein Rezept offen ist. iPhone ab iOS 18.4, sonst passiert nichts.
let wakeL=null, wakeBusy=false;
function wakeWanted(){ return document.visibilityState==="visible"&&!!((ui.workout&&Date.now()-ui.workout.t0<108e5)||(ui.modal&&ui.modal.type==="rezept")); }
async function wakeSync(){
  if(!navigator.wakeLock||wakeBusy) return; const w=wakeWanted(); if(w===!!wakeL) return;
  wakeBusy=true;
  try{ if(w){ const l=await navigator.wakeLock.request("screen"); wakeL=l; l.addEventListener("release",()=>{ if(wakeL===l) wakeL=null; }); } else { const l=wakeL; wakeL=null; await l.release(); } }
  catch(e){ wakeBusy=false; return; }   // z. B. Stromsparmodus: still weiter
  wakeBusy=false; if(wakeWanted()!==!!wakeL) wakeSync();   // während des Wartens geändert
}
document.addEventListener("visibilitychange",wakeSync);
setInterval(wakeSync,60000);
