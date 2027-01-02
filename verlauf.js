// Life Maxxing – Verlauf: Gewicht, Schritte, Schlaf, Maße
// Tage zwischen zwei ISO-Daten (JJJJ-MM-TT), ohne Zeitzonen-Fehler
function daysBetween(a,b){ const t=x=>Date.UTC(+x.slice(0,4),+x.slice(5,7)-1,+x.slice(8,10)); return Math.round((t(b)-t(a))/864e5); }
function weightView(){
  const all = state.weights.slice().sort((a,b)=>a.date<b.date?-1:1);
  const days = ui.wrange==="7"?7:ui.wrange==="30"?30:ui.wrange==="90"?90:9999;   // „Jahre“ = alle Einträge
  const from = addDays(todayIso(), -days+1);
  const ws = days>3000 ? all : all.filter(w=>w.date>=from);
  const last = lastWeight();
  const goal = +state.profile.target, pg = state.profile.goal;
  let from0 = all[0] || {kg:last, date:todayIso()}, dir = goal>=from0.kg ? 1 : -1;
  // Neues Ziel in die andere Richtung (z. B. früher zugenommen, jetzt abnehmen): ab dem Wendepunkt rechnen, sonst stünde dort sofort „100 %“
  const want = pg==="lose"?-1:pg==="muscle"?1:0;
  if(want&&want!==dir&&(want<0?last>goal:last<goal)){ dir=want; from0=all.reduce((a,w)=>(want<0?w.kg>=a.kg:w.kg<=a.kg)?w:a,from0); }
  const start = from0.kg, startDate = from0.date;
  const span = Math.abs(goal-start) || 1;
  const moved = Math.max(0, dir*(last-start));
  // Zwischenziel nie hinter dem Ziel; Ziel erreicht → Ziel selbst
  // Gewicht halten (Ziel = Start, z. B. bei „Haut & Look“): kein „Fortschritt 0 %“, sondern ob es im Zielbereich liegt
  const tol = Math.max(1,goal*0.015), keep = !want&&goal>0&&Math.abs(goal-start)<=tol, off1 = +(last-goal).toFixed(1), inR = keep&&Math.abs(off1)<=tol;
  const reached = keep ? inR : dir>0 ? last>=goal : last<=goal;
  if(keep) dir = last<goal ? 1 : -1;
  const pct = reached ? 1 : keep ? Math.max(.05,1-Math.abs(off1)/(goal*.06)) : Math.min(1, moved/span);
  const next = reached ? goal : +(dir>0 ? Math.min(goal,last+0.5) : Math.max(goal,last-0.5)).toFixed(1);
  const avg = ws.length ? ws.reduce((n,w)=>n+w.kg,0)/ws.length : last;
  const C = 2*Math.PI*70;
  const off = C*(1-pct);
  const vals = (ws.length?ws:[{kg:last}]).map(w=>w.kg);
  // Ziel nur mit im Bild, wenn es in der Nähe liegt – sonst wäre der Verlauf nur ein flacher Strich
  const lo=Math.min(...vals), hi=Math.max(...vals), showGoal=goal>0&&(goal<lo?lo-goal:goal>hi?goal-hi:0)<=Math.max(8,(hi-lo)*2);
  const min = Math.min(lo, showGoal?goal:lo)-0.8, max = Math.max(hi, showGoal?goal:hi)+0.8;
  const W=320,H=140,pad=8,pl=34,pb=22;
  // x nach Datum (nicht nach Eintrags-Nummer), sonst sähe eine Lücke von 2 Monaten aus wie ein Tag
  const dts=(ws.length?ws:[{date:todayIso()}]).map(w=>w.date), t0=dts[0], tSpan=Math.max(1,daysBetween(t0,dts[dts.length-1]));
  const Y = v => H-pb - ((v-min)/(max-min))*(H-pb-pad);
  const step = Math.max(1,niceStep((max-min)/3)), ticks=[]; for(let v=Math.ceil(min/step)*step; v<=max; v+=step) ticks.push(v);
  const dLab = s => tSpan>330 ? fmtD(parseIso(s),{month:"short",year:"2-digit"}) : dShort(s);
  const grid = ticks.map(v=>`<line x1="${pl}" x2="${W-pad}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="${tc("line")}"/><text x="${pl-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" font-size="12" fill="${tc("ink-2")}">${de(v,0)}</text>`).join("")
    + (!ws.length?"":vals.length===1||dts[0]===dts[dts.length-1] ? `<text x="${pl+(W-pl-pad)/2}" y="${H-4}" text-anchor="middle" font-size="12" fill="${tc("ink-2")}">${dLab(dts[0])}</text>`
      : `<text x="${pl}" y="${H-4}" font-size="12" fill="${tc("ink-2")}">${dLab(dts[0])}</text><text x="${W-pad}" y="${H-4}" text-anchor="end" font-size="12" fill="${tc("ink-2")}">${dLab(dts[dts.length-1])}</text>`);
  const pts = vals.map((v,i)=>{
    const x = pl + (vals.length===1? (W-pl-pad)/2 : daysBetween(t0,dts[i])/tSpan*(W-pl-pad));
    const y = Y(v);
    return [x,y];
  });
  const line = pts.map(p=>p.join(",")).join(" ");
  const sel = ui.wpick ? ws.findIndex(w=>w.date===ui.wpick) : -1;
  const selW = sel>=0 ? ws[sel] : null;
  const hits = ws.length ? pts.map((p,i)=>{ const x0 = i===0 ? 0 : (pts[i-1][0]+p[0])/2; const x1 = i===pts.length-1 ? W : (p[0]+pts[i+1][0])/2; return `<rect aria-hidden="true" x="${x0}" y="0" width="${Math.max(1,x1-x0)}" height="${H}" fill="transparent" data-act="w-pick" data-v="${ws[i].date}"/>`; }).join("") : "";
  const dots = !ws.length||pts.length>80 ? "" : pts.map((p,i)=>i===sel ? "" : `<circle cx="${p[0]}" cy="${p[1]}" r="2.2" fill="${tc("accent")}"/>`).join("");
  // Ausgewählter Eintrag: senkrechte Linie + hohler Punkt (wie ein "Fadenkreuz")
  const selMark = (selW && pts[sel]) ? `<line x1="${pts[sel][0]}" y1="0" x2="${pts[sel][0]}" y2="${H-pb}" stroke="${tc("accent")}" stroke-width="1.5"/><circle cx="${pts[sel][0]}" cy="${pts[sel][1]}" r="6" fill="${tc("surface")}" stroke="${tc("accent")}" stroke-width="3"/>` : "";
  const dirTxt = (d,label)=>{ if(d===null) return ""; /* noch kein Vergleichswert: „– In 30 Tagen“ las sich wie eine leere Prognose */ const w=d>0.05?"zugenommen":d<-0.05?"abgenommen":"unverändert"; return `<div class="wdelta"><b>${rbSigned(d,1)} kg</b><span class="sub">${label.replace("X",w)}</span></div>`; };
  // Vergleichswert von vor n Tagen: nur ein Eintrag, der auch ungefähr so alt ist (nicht ein halbes Jahr alter Wert als „vor 30 Tagen“).
  // Gibt es keinen, aber der erste Eintrag ist schon ≥ 60 % so alt, zählt der – mit der echten Tageszahl.
  const back = (n,tol) => { const T=todayIso(), dd=addDays(T,-n); const c=all.filter(w=>w.date<=dd&&w.date>=addDays(dd,-tol));
    if(c.length) return {kg:c[c.length-1].kg,n}; const f=all[0]; if(f){ const k=daysBetween(f.date,T); if(k>=n*0.6&&k<n) return {kg:f.kg,n:k}; } return null; };
  const b30 = back(30,14), b90 = back(90,30);
  const d30 = b30 ? +(last-b30.kg).toFixed(1) : null, n30 = b30 ? b30.n : 30;
  const d90 = b90 ? +(last-b90.kg).toFixed(1) : null, n90 = b90 ? b90.n : 90;
  const picked = ws.length ? "" : `<div class="sub">Noch keine Einträge</div>`;
  const hm = state.profile.height/100;
  const head = selW
    ? `<div class="row baseline"><b class="t-l">${de(selW.kg,1)} kg</b><span class="sub">BMI ${de(selW.kg/(hm*hm),1)} · <b style="color:var(--accent)">${selW.date.split("-").reverse().join(".")}</b></span></div>`
    : `<div class="row baseline"><b class="t-l">${de(avg,1)} kg</b><span class="sub">BMI ${de(avg/(hm*hm),1)} · Schnitt</span></div>`;
  const area = pts.length>1 ? `M${pts[0][0]},${H-pb} L${line.replace(/ /g," L")} L${pts[pts.length-1][0]},${H-pb} Z` : "";
  return `<div class="card">
    <div class="wgrid">
      <div class="wside"><span class="sub">BMI</span><b>${de(bmi(),1)}</b><span class="sub">${leanStated()&&bmi()>=25?"Muskulös":bmiLabel(bmi())}</span></div>
      <div class="wring">
        <svg viewBox="0 0 168 168">
          <circle cx="84" cy="84" r="70" fill="none" stroke="${tc("track")}" stroke-width="12"/>
          <circle cx="84" cy="84" r="70" fill="none" stroke="${tc("accent")}" stroke-width="12" stroke-linecap="round" transform="rotate(-90 84 84)" stroke-dasharray="${C}" stroke-dashoffset="${off}"/>
        </svg>
        <div class="mid"><span class="sub">${keep?(inR?"Im Zielbereich":off1<0?"Unter dem Ziel":"Über dem Ziel"):`Fortschritt ${Math.round(pct*100)} %`}</span><b>${de(last,1)}</b><span class="sub">kg · ${(x=>x>=addDays(todayIso(),-1)?labelDate(x):fmtD(parseIso(x),{day:"numeric",month:"short"}))(all.length?all[all.length-1].date:todayIso())}</span></div>
      </div>
      <div class="wside"><span class="sub">${keep?"Abstand":"Zwischenziel"}</span><b>${keep?rbSigned(off1,1):de(next,1)}</b><span class="sub">kg</span></div>
    </div>
    <div class="row space mt-2">
      <div><span class="sub">Start</span><b class="d-block">${de(start,1)} kg</b><span class="sub">${startDate.split("-").reverse().join(".")}</span></div>
      <div class="t-r"><span class="sub">Ziel</span><b class="d-block">${de(goal,1)} kg</b><button class="link" data-act="open" data-type="goaldate">${state.profile.goalDate?state.profile.goalDate.split("-").reverse().join("."):"Datum festlegen"}</button></div>
    </div>
    <div class="gap"></div>
    <button class="pill primary" data-act="open" data-type="weigh">Gewicht erfassen</button>
  </div>
  <div class="gap"></div>
  <div class="card">
    <div class="row space"><h2>Gewichtsfortschritt</h2><span class="sub">${rbSigned(+(last-start).toFixed(1),1)} kg seit Start</span></div>
    <div class="seg my-3">
      ${[["7","Tage"],["30","Wochen"],["90","Monate"],["365","Jahre"]].map(([id,l])=>`<button class="${ui.wrange===id?"on":""}" data-act="wrange" data-v="${id}">${l}</button>`).join("")}
    </div>
    ${head}
    <svg class="spark tall" viewBox="0 0 ${W} ${H}">
      ${grid}
      <path d="${area}" fill="${tc("accent")}" opacity=".12"/>
      ${showGoal?`<line x1="${pl}" y1="${Y(goal).toFixed(1)}" x2="${W-pad}" y2="${Y(goal).toFixed(1)}" stroke="${tc("accent")}" stroke-dasharray="4 4" stroke-width="1"/><text x="${Math.abs(vals[0]-goal)>Math.abs(vals[vals.length-1]-goal)?pl+4:W-pad}" y="${(Y(goal)-4).toFixed(1)}" text-anchor="${Math.abs(vals[0]-goal)>Math.abs(vals[vals.length-1]-goal)?"start":"end"}" font-size="12" fill="${tc("ink-2")}">Ziel ${de(goal,goal%1?1:0)}</text>`:""}
      <polyline fill="none" stroke="${tc("accent")}" stroke-width="3" points="${line}"/>
      ${dots}${selMark}${hits}
    </svg>
    ${picked}
    ${d30===null&&d90===null?"":`<div class="wdeltas${d30===null||d90===null?" one":""}">${dirTxt(d30,`In ${n30} Tagen X`)}${dirTxt(d90,`In ${n90} Tagen X`)}</div>`}
    <p class="sub">Richtwert ${weightSpan().low}–${weightSpan().high} kg. Die Linie ist der Verlauf, kein Versprechen.</p>
  </div>`;
}
function dayKcal(s){
  const meals=((state.days[s]||{}).meals)||[];
  return meals.reduce((n,m)=>{ const food=foods().find(x=>x.id===m.id); return n+(food?line(food,m.portion).kcal:0); },0);
}
function stepsSheet(){
  const goal=state.profile.stepGoal||10000, n=day().steps||0;
  return `<h2>Schritte</h2><p class="sub">${labelDate(state.date)} · Ziel ${goal.toLocaleString(LOC)}</p>
    <div class="field"><label for="st-input">Schritte</label><input id="st-input" type="text" inputmode="numeric" autocomplete="off" value="${n||""}" placeholder="z. B. 8500"></div>
    <div class="quickadd">${[500,1000,2500].map(v=>`<button data-act="steps-add" data-v="${v}"><b>+${v.toLocaleString(LOC)}</b><span>Schritte</span></button>`).join("")}</div>
    <button class="pill primary w-full" data-act="steps-save">Speichern</button>
    <div class="field"><label>Tagesziel</label></div>
    <div class="opts">${[6000,8000,10000,12000].map(v=>`<button class="chip ${goal===v?"on":""}" data-act="step-goal" data-v="${v}">${v/1000}k</button>`).join("")}</div>`;
}
function stepsCard(){
  const goal=state.profile.stepGoal||10000, fmt=v=>Math.round(v).toLocaleString(LOC);
  const sel=(state.days[state.date]||{}).steps||0, pct=Math.min(1,sel/goal);
  const pts=Array.from({length:14},(_,i)=>addDays(state.date,i-13)).map((s,i)=>({s,i,v:(state.days[s]||{}).steps||0}));
  // Wie im Wochenrückblick: Der laufende Tag ist noch nicht vorbei und zählt nur, wenn es sonst keinen gibt
  const run=state.date===todayIso(), full=pts.slice(run?6:7,run?13:14).filter(q=>q.v>0), last7=full.length?full:pts.slice(13).filter(q=>q.v>0), avg=last7.length?last7.reduce((a,q)=>a+q.v,0)/last7.length:0;
  const best=Math.max(0,...pts.map(q=>q.v));
  let streak=0, d=todayIso(); const got=x=>((state.days[x]||{}).steps||0)>=goal;
  if(!got(d)) d=addDays(d,-1); while(got(d)&&streak<400){ streak++; d=addDays(d,-1); }
  const R=34, C=2*Math.PI*R;
  const ring=`<svg viewBox="0 0 84 84" width="84" height="84"><circle cx="42" cy="42" r="${R}" fill="none" stroke="${tc("track")}" stroke-width="9"/><circle cx="42" cy="42" r="${R}" fill="none" stroke="${tc("accent")}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(C*pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="47" text-anchor="middle" font-size="16" font-weight="700" fill="${tc("ink")}">${Math.round(pct*100)}%</text></svg>`;
  const W=300,H=120,P=16,L=18, mx=Math.max(goal*1.15,...pts.map(q=>q.v)), step=(W-2*P)/14, bw=step-5, Y=v=>H-L-(v/mx)*(H-L-8);
  const bars=pts.map(q=>{ const h=Math.max(0,H-L-Y(q.v)), on=q.v>=goal&&q.v>0, cur=q.s===state.date, x=P+q.i*step;
    return `<rect x="${x.toFixed(1)}" y="${Y(q.v).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${on?tc("accent"):(q.v?tc("accent-mid"):tc("track"))}" ${cur?`stroke="${tc("on-accent-soft")}" stroke-width="1.5"`:""}/><text x="${(x+bw/2).toFixed(1)}" y="${H-5}" text-anchor="middle" font-size="12" fill="${cur?tc("ink"):tc("ink-2")}" font-weight="${cur?700:400}">${T(weekday(q.s))[0]}</text>`; }).join("");
  const svg=`<svg class="chart" viewBox="0 0 ${W} ${H}"><line x1="${P-4}" x2="${W-P+4}" y1="${Y(goal).toFixed(1)}" y2="${Y(goal).toFixed(1)}" stroke="${tc("line-strong")}" stroke-dasharray="4 4"/><text x="${W-P+4}" y="${(Y(goal)-4).toFixed(1)}" text-anchor="end" font-size="12" fill="${tc("ink-2")}">Ziel ${fmt(goal)}</text>${bars}</svg>`;
  const left=goal-sel;
  return `<div class="section"><h2>Schritte</h2><span class="sub">${labelDate(state.date)}</span></div>
  <div class="card">
    <div class="row gap-4">${ring}<div class="grow"><b class="t-xl">${fmt(sel)}</b><div class="sub">${sel>=goal?"Ziel erreicht ✓":"noch "+fmt(left)+" bis zum Ziel"}</div></div></div>
    <div class="mt-4">${svg}</div>
    <div class="kpi"><div><span>Ø 7 Tage</span><b>${avg?fmt(avg):"–"}</b></div><div><span>Bester Tag</span><b>${best?fmt(best):"–"}</b></div><div><span>Serie</span><b>${streak} ${streak===1?"Tag":"Tage"}</b></div></div>
    <button class="pill primary mt-3" data-act="open" data-type="steps">Schritte eintragen</button>
  </div>`;
}
function sleepCard(){
  const h=day().sleep, fmt=v=>numIn(v)+" h";
  const pts=Array.from({length:14},(_,i)=>addDays(state.date,i-13)).map((s,i)=>({s,i,v:(state.days[s]||{}).sleep||0}));
  const W=300,H=120,P=16,mn=4,mx=10, X=i=>P+i*(W-2*P)/13, Y=v=>H-P-(Math.max(mn,Math.min(mx,v))-mn)/(mx-mn)*(H-2*P);
  const tp=pts.filter(q=>q.v>0), path=tp.map((q,j)=>(j?"L":"M")+X(q.i).toFixed(1)+" "+Y(q.v).toFixed(1)).join(" ");
  const avg=tp.length?numIn((tp.reduce((a,q)=>a+q.v,0)/tp.length).toFixed(1)):"–";
  const svg=`<svg class="chart" viewBox="0 0 ${W} ${H}">
    <line x1="${P}" x2="${W-P}" y1="${Y(7)}" y2="${Y(7)}" stroke="${tc("line-strong")}" stroke-dasharray="4 4"/>
    <text x="${P}" y="${Y(7)-4}" text-anchor="start" font-size="12" fill="${tc("ink-2")}">7 h</text>
    ${tp.length>1?`<path d="${path}" fill="none" stroke="${tc("accent")}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`:""}
    ${tp.map(q=>`<circle cx="${X(q.i).toFixed(1)}" cy="${Y(q.v).toFixed(1)}" r="${q.s===state.date?4.5:3}" fill="${q.s===state.date?tc("accent"):tc("surface")}" stroke="${tc("accent")}" stroke-width="2"/>`).join("")}
    <text x="${P}" y="${H-2}" font-size="12" fill="${tc("ink-2")}">${T(weekday(pts[0].s))} ${parseIso(pts[0].s).getDate()}.</text>
    <text x="${W-P}" y="${H-2}" text-anchor="end" font-size="12" fill="${tc("ink-2")}">${T(weekday(state.date))} ${parseIso(state.date).getDate()}.</text>
  </svg>`;
  return `<div class="section"><h2>Schlaf</h2><span class="sub">Ø ${avg} h · 14 Tage</span></div>
  <div class="card">
    <div class="row space">
      <div><b>${labelDate(state.date)}</b><div class="sub">Wie lange hast du geschlafen?</div></div>
      <div class="row">
        <button class="pill ghost icon" data-act="sleep-adj" data-v="-0.5" aria-label="Eine halbe Stunde weniger">−</button>
        <b class="num-w">${h==null?"–":fmt(h)}</b>
        <button class="pill ghost icon" data-act="sleep-adj" data-v="0.5" aria-label="Eine halbe Stunde mehr">+</button>
      </div>
    </div>
    <div class="mt-3">${tp.length?svg:`<div class="sub li">Trag deine Stunden ein, dann erscheint hier der Verlauf.</div>`}</div>
  </div>
`;
}
function renderVerlauf(){
  const start=weekStart(state.date), off=Math.min(0,Math.round(daysBetween(weekStart(todayIso()),start)/7));   // 0 = diese Woche, -1 = die davor …
  const days=Array.from({length:7},(_,i)=>addDays(start,i));
  const d=day();
  const t=targets();
  const kcal=dayKcal(state.date);
  const wo=state.workouts.filter(w=>w.date===state.date);
  const routine=state.coach.routine||[];
  const weekDone=days.reduce((n,s)=>n+routine.filter(r=>routineOn(r.id,s)).length,0);
  return `<div class="scroll pad">
    <div class="topbar"><div><h1>Verlauf</h1><div class="sub">${off?rbLabel("w",rbRange("w",off)):"Diese Woche"}</div></div>${off?`<button class="link" data-act="today">Heute</button>`:""}</div>
    <div class="weekdays">${days.map(s=>`<button class="daydot ${s===state.date?"on":""}" data-act="pick-day" data-v="${s}" ${s>todayIso()?"disabled":""}><span>${weekday(s)}</span><b>${parseIso(s).getDate()}</b></button>`).join("")}</div>
    ${rbRow(off)}
    <div class="gap"></div>
    ${routineBlock()}
    <div class="section"><h2>Gewicht</h2><button class="link" data-act="open" data-type="entries">Einträge</button></div>
    ${weightView()}
    ${sleepCard()}
    ${skinCard()}
    ${stepsCard()}
    ${photoSection()}
  </div>`;
}
const M_FIELDS=[["chest","Brust"],["waist","Taille"],["arm","Arm"],["hip","Hüfte"],["thigh","Bein"]];
// Zahl aus einem Maß-Feld (leer oder ungültig = 0)
function measNum(id){ const n=document.getElementById(id), v=n?parseFloat(String(n.value).replace(DE_THOUS,x=>x.replace(/\./g,"")).replace(",",".")):0; return isFinite(v)&&v>0?Math.min(300,Math.round(v*10)/10):0; }
// Felder starten leer, der letzte Wert steht nur als Platzhalter da: Gespeichert wird nur, was heute wirklich eingetippt wurde
function renderMeasures(){
  const last=k=>(state.measures.slice().reverse().find(m=>m[k]>0)||{})[k];
  return `<div class="calhead"><button class="navd" data-act="dash-close" aria-label="Zurück">‹</button><h1>Messungen</h1><span class="tap-sp"></span></div>
    <div class="card">${M_FIELDS.map(([k,l])=>`<div class="field"><label for="m-${k}">${l} cm</label><input id="m-${k}" inputmode="decimal" autocomplete="off" value="" placeholder="${last(k)?"Zuletzt "+numIn(last(k)):""}"></div>`).join("")}
      <div class="gap"></div><button class="pill primary" data-act="save-measure">Speichern</button>
    </div>
    <div class="section"><h2>Verlauf</h2></div>
    ${state.measures.length?`<div class="group">${state.measures.slice().reverse().map(m=>`<button class="g-row" data-act="m-edit" data-v="${m.date}"><div class="grow"><b>${labelDate(m.date)}</b><div class="sub">${M_FIELDS.map(([k,l])=>m[k]?`<span class="nw">${l} ${de(m[k],m[k]%1?1:0)}</span>`:"").filter(Boolean).join(" · ")}</div></div><span class="chev">›</span></button>`).join("")}</div>`:`<div class="card leer">Noch keine Messung.</div>`}`;
}
// Eine gespeicherte Messung ändern oder löschen
function measureSheet(date){
  const m=state.measures.find(x=>x.date===date); if(!m) return "";
  return `<h2>Messung bearbeiten</h2><p class="sub">${labelDate(date)}</p>
    ${M_FIELDS.map(([k,l])=>`<div class="field"><label for="me-${k}">${l} cm</label><input id="me-${k}" inputmode="decimal" autocomplete="off" value="${m[k]?numIn(m[k]):""}"></div>`).join("")}
    <div class="gap"></div><button class="pill primary" data-act="m-save" data-v="${date}">Speichern</button>
    <div class="gap"></div><button class="pill ghost w-full t-bad" data-act="m-del" data-v="${date}">Messung löschen</button>`;
}
// Tippfehler beim Wiegen (48 statt 84 kg): Rückfrage, der zweite Tipp speichert trotzdem.
// Verglichen wird mit dem zeitlich nächsten anderen Tag. Erlaubt sind 4 % (mind. 3 kg) Schwankung durch Wasser, Essen und Salz,
// dazu 1,5 % pro Woche Abstand (schneller nimmt kaum jemand ab oder zu), zusammen höchstens 25 %.
function weightJump(kg,date){
  const days=d=>Math.abs(Math.round((parseIso(d)-parseIso(date))/864e5)), L=(state.weights||[]).filter(w=>w.date!==date).sort((a,b)=>days(a.date)-days(b.date)), r=L[0], ref=r?+r.kg:+state.profile.weight||0;
  if(!ref) return null;
  const lim=Math.min(ref*.25, Math.max(3,ref*.04)+ref*.015*(r?days(r.date)/7:99));
  return Math.abs(kg-ref)>lim+.05?{ref,when:!r?"p":r.date<date?"v":"n"}:null;
}
// true = noch nicht speichern (Rückfrage steht jetzt im Fenster)
function weightAsk(kg,date){ const sig=date+"|"+kg; if(ui.wJump===sig){ ui.wJump=null; return false; } if(!weightJump(kg,date)) return false; ui.wJump=sig; ui.draftKg=kg; render(); return true; }
function weightAskHtml(date){ const j=ui.wJump===date+"|"+ui.draftKg?weightJump(ui.draftKg,date):null; if(!j) return "";
  return `<div class="warn" role="status">${de(ui.draftKg,1)} kg? ${j.when==="p"?"Im Profil stehen":j.when==="v"?"Der Eintrag davor war":"Der Eintrag danach war"} ${de(j.ref,1)} kg.</div>`; }
function weighSheet(){
  const span=weightSpan();
  return `<h2>Waage</h2>
    <div class="sub">${labelDate(state.date)}</div>
    <div class="field"><label for="w-new-kg">Gewicht in kg</label><input id="w-new-kg" class="bigw-in" data-act="w-kg" type="text" inputmode="decimal" autocomplete="off" value="${numIn(Number(ui.draftKg).toFixed(1))}"></div>
    <div class="stepper"><button class="plus" data-act="draft" data-d="-0.1" aria-label="0,1 kg weniger">−</button><span class="sub">0,1 kg</span><button class="plus" data-act="draft" data-d="0.1" aria-label="0,1 kg mehr">+</button></div>
    <div class="kpi"><div><span>BMI</span><b>${de(ui.draftKg/((state.profile.height/100)**2),1)}</b></div><div><span>Richtwert</span><b>${span.low}–${span.high}</b></div><div><span>Ziel</span><b>${de(state.profile.target,state.profile.target%1?1:0)}</b></div></div>
    ${weightAskHtml(state.date)}<div class="gap"></div><button class="pill primary" data-act="save-weight">${ui.wJump?"Trotzdem speichern":"Speichern"}</button>`;
}
// Einen Wiegepunkt bearbeiten oder löschen
function weightEditSheet(date){
  const w=state.weights.find(x=>x.date===date);
  if(!w) return `<h2>Eintrag</h2><p class="sub">Nicht gefunden.</p><div class="gap"></div><button class="pill primary" data-act="close">OK</button>`;
  const when=date.split("-").reverse().join(".");
  if(ui.confirmDel) return `<h2>Eintrag löschen?</h2>
    <p class="sub">${when}: <b>${de(w.kg,1)} kg</b> wird gelöscht. Das lässt sich nicht rückgängig machen.</p>
    <div class="gap"></div><button class="pill danger" data-act="w-del-go">Ja, löschen</button>
    <div class="gap"></div><button class="pill ghost w-full" data-act="del-cancel">Abbrechen</button>`;
  return `<h2>Gewicht bearbeiten</h2>
    <div class="sub">${when}</div>
    <div class="field"><label for="w-edit-kg">Gewicht in kg</label><input id="w-edit-kg" data-act="w-kg" type="text" inputmode="decimal" autocomplete="off" value="${numIn(Number(ui.draftKg).toFixed(1))}"></div>
    <div class="stepper"><button class="plus" aria-label="Weniger" data-act="w-edit-step" data-d="-0.1">−</button><span class="sub">0,1 kg</span><button class="plus" aria-label="Mehr" data-act="w-edit-step" data-d="0.1">+</button></div>
    ${weightAskHtml(date)}<div class="gap"></div><button class="pill primary" data-act="w-save" data-v="${date}">${ui.wJump?"Trotzdem speichern":"Speichern"}</button>
    <div class="gap"></div><button class="pill ghost w-full t-bad" data-act="w-del-ask">Eintrag löschen</button>`;
}
