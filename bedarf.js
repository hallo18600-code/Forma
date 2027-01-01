// Life Maxxing – Kalorienbedarf lernt mit (Idee wie bei MacroFactor).
// Die Formel im Fragebogen ist nur eine Schätzung. Aus dem, was jemand wirklich isst, und wie sich das Gewicht
// dabei verändert, sieht man den echten Verbrauch:
//   echter Verbrauch ≈ Durchschnitt gegessen − Gewichtsänderung pro Tag × 7.700 kcal
// Einmal pro Woche (montags) wird neu gerechnet. Gespeichert wird nur ein Faktor (z. B. 1,06 = 6 % mehr als die Formel).
// So passt er auch, wenn sich Gewicht, Ziel oder Training später ändern.
//
// Sicherheit:
//  - erst ab genug Daten: mind. 10 vollständig eingetragene Tage und 6 Wiegungen über mind. 14 Tage (letzte 4 Wochen)
//  - Tage mit sehr wenig (unter 50 % der Formel) oder unrealistisch viel (über 250 %) Essen zählen nicht – meist vergessen
//  - halb eingetragene Tage (unter 65 % des eigenen üblichen Tages) zählen ebenfalls nicht
//  - gerechnet wird über bis zu 8 Wochen, damit Wasser, Zyklus und einzelne Ausreißer kaum ins Gewicht fallen
//  - Faktor bleibt zwischen 0,85 und 1,15, ändert sich pro Woche um höchstens 0,05
//  - alle bisherigen Regeln (Mindest-Kalorien, kein Defizit bei Untergewicht …) gelten danach unverändert in targets()

const AD_WIN=28, AD_LONG=56, AD_PART=0.65, AD_MIN_DAYS=10, AD_MIN_WEIGHS=6, AD_MIN_SPAN=14, AD_LO=0.85, AD_HI=1.15, AD_STEP=0.05, KCAL_PER_KG=7700;

// Verbrauch nach Formel (ohne Ziel-Plus/-Minus) – gleiche Rechnung wie in targets()
function tdeeFormula(p){
  p=p||state.profile; const w=+p.weight||70, h=+p.height||175;
  const bmr=10*w+6.25*h-5*(+p.age||30)+(p.sex==="m"?5:-161);
  return bmr*(PAL_ALLTAG[p.activity]||p.activity||1.375)+trainKcal(p);
}
// Faktor, mit dem targets() rechnet. 1 = reine Formel.
function adaptRatio(){
  if(state.profile.adaptive===false) return 1;
  const a=state.adapt, r=a&&+a.ratio, v=Number.isFinite(r)&&r>=AD_LO&&r<=AD_HI?r:1;
  // Untergewicht: nie unter die Formel (vergessene Einträge würden sonst wie ein Defizit wirken)
  const p=state.profile, m=(+p.height||175)/100;
  return v<1&&(+p.weight||70)/(m*m)<18.5?1:v;
}

// Kalorien eines Tages, ohne leere Tage anzulegen (day() würde sie anlegen)
function adDayKcal(d,map){
  if(!d||!Array.isArray(d.meals)) return 0;
  return d.meals.reduce((n,m)=>{ const p=m&&map.get(m.id); return n+(p&&m.portion>0?line(p,m.portion).kcal:0); },0);
}
// Steigung (kg pro Tag) durch die Wiegepunkte – robust (Theil-Sen: Median aller Paar-Steigungen),
// damit einzelne Ausreißer (z. B. viel Wasser nach salzigem Essen) den Bedarf nicht verziehen
function adSlope(pts){
  const s=[]; for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){ const dx=pts[j].x-pts[i].x; if(dx>=1) s.push((pts[j].y-pts[i].y)/dx); }
  if(!s.length) return 0;
  s.sort((a,b)=>a-b); const m=s.length>>1;
  return s.length%2?s[m]:(s[m-1]+s[m])/2;
}

// Ändert nichts am Zustand. Heute zählt nicht mit (noch nicht fertig).
function adaptAnalyze(today){
  today=today||todayIso();
  const to=addDays(today,-1), formula=tdeeFormula(), map=new Map(foods().map(f=>[f.id,f]));
  // Mehrere Wiegungen am selben Tag: die letzte zählt
  const byDay={}; (state.weights||[]).forEach(w=>{ if(w&&w.date>=addDays(today,-AD_LONG)&&w.date<=today&&Number.isFinite(+w.kg)&&w.kg>0) byDay[w.date]=+w.kg; });
  const look=win=>{
    const from=addDays(today,-win), K={};
    for(let s=from;s<=to;s=addDays(s,1)){ const k=adDayKcal(state.days[s],map); if(k>=formula*0.5&&k<=formula*2.5) K[s]=k; }
    // Halb eingetragene Tage: deutlich unter dem eigenen üblichen Tag (unter 65 % des Medians) zählt nicht
    const so=Object.values(K).sort((a,b)=>a-b), med=so.length?so[so.length>>1]:0; Object.keys(K).forEach(s=>{ if(K[s]<med*AD_PART) delete K[s]; });
    const kc=Object.values(K), avg=kc.length?kc.reduce((a,b)=>a+b,0)/kc.length:0;
    const dates=Object.keys(byDay).filter(d=>d>=from).sort(), t0=dates.length?parseIso(dates[0]).getTime():0;
    // y = Gewicht, z = Gewicht ohne das, was das Essen bis dahin erklärt (fehlende Tage = eigener Schnitt). Aus z folgt direkt der Verbrauch.
    let cum=0, s=dates[0]; const pts=dates.map(d=>{ for(;s<d;s=addDays(s,1)) cum+=K[s]||avg; return {x:Math.round((parseIso(d).getTime()-t0)/864e5), y:byDay[d], z:byDay[d]-cum/KCAL_PER_KG}; });
    return {kc,avg,pts,span:pts.length?pts[pts.length-1].x:0};
  };
  const a=look(AD_WIN), res={ formula:Math.round(formula), days:a.kc.length, weighs:a.pts.length, span:Math.round(a.span) };
  if(a.kc.length<AD_MIN_DAYS||a.pts.length<AD_MIN_WEIGHS||a.span<AD_MIN_SPAN) return Object.assign(res,{ok:false});
  // Der Verbrauch kommt aus bis zu 8 Wochen (Wasser und Zyklus mitteln sich dann heraus), Schnitt und Gewicht pro Woche aus den letzten 4
  const l=look(AD_LONG), u=l.span>a.span+6?l:a;
  const obs=-adSlope(u.pts.map(q=>({x:q.x,y:q.z})))*KCAL_PER_KG;
  if(!Number.isFinite(obs)||obs<=0) return Object.assign(res,{ok:false});
  // Über 20 % unter bzw. 25 % über der Formel ist selten echt – meist fehlen Einträge (oder es wurde doppelt eingetragen).
  // Dann bleibt der Faktor, wie er ist, und die App zeigt einen Hinweis.
  const raw=obs/formula, unsure=raw<0.8||raw>1.25;
  // Vertrauen: mehr Tage, mehr Wiegungen und vor allem ein längerer Zeitraum (kurze Zeiträume: Wasser täuscht)
  return Object.assign(res,{ ok:true, unsure, intake:Math.round(a.avg), kgWeek:+(adSlope(a.pts)*7).toFixed(2), obs:Math.round(obs), raw, conf:Math.min(1,u.kc.length/21)*Math.min(1,u.pts.length/10)*u.span**2/(u.span**2+200) });
}

// Neuer Faktor aus der Analyse: vorsichtig – je mehr Daten, desto mehr Vertrauen, pro Woche höchstens ±5 %
function adaptNext(prev,an){
  if(!an.ok||an.unsure) return prev;
  const raw=Math.min(AD_HI,Math.max(AD_LO,an.raw));
  const want=1+an.conf*(raw-1);
  const r=prev+Math.max(-AD_STEP,Math.min(AD_STEP,want-prev));
  return Math.round(Math.min(AD_HI,Math.max(AD_LO,r))*1000)/1000;
}

// Wöchentlicher Check (läuft beim Öffnen). Rechnet höchstens einmal pro Woche.
function adaptCheck(){
  if(!state.onboarded||state.profile.adaptive===false) return false;
  const wk=weekStart(todayIso()), a=state.adapt||{};
  if(a.week===wk) return false;
  const prev=adaptRatio(), an=adaptAnalyze(), ratio=adaptNext(prev,an);
  const k=r=>{ const t=state.adapt; state.adapt={ratio:r}; const v=targets().kcal; state.adapt=t; return v; };
  const before=k(prev), after=k(ratio);
  state.adapt={ week:wk, ratio, ok:an.ok, days:an.days, weighs:an.weighs, span:an.span, obs:an.obs||null, unsure:!!an.unsure, kgWeek:an.ok?an.kgWeek:null, from:before, to:after, seen:Math.abs(after-before)<20 };
  save(); return true;
}

// Text für Profil und Erklärung
function adaptStatus(){
  const p=state.profile, a=state.adapt||{}, r=adaptRatio(), base=Math.round(tdeeFormula()), diff=Math.round(base*r)-base;
  // short = Text, delta = Änderung in kcal (wird getrennt angezeigt, damit + und − beim Übersetzen nicht stören)
  if(p.adaptive===false) return { k:"off", short:"Aus – fester Wert aus dem Fragebogen" };
  if(r!==1||(a.ok&&a.obs)) return { k:"on", short:r===1?(a.unsure?"Aktiv – Einträge passen noch nicht":"Aktiv – Formel passt zu dir"):"Aktiv – angepasst um", delta:r===1?null:diff, obs:a.ok?a.obs:null, base, kgWeek:a.ok?a.kgWeek:null };
  return { k:"learn", short:"Lernt noch – braucht mehr Einträge" };
}
// Zahl mit Vorzeichen, z. B. „+140 kcal“ / „−0,21 kg“ (nicht übersetzt)
function adSigned(v,unit,dec){ return `<span class="notr">${v>0?"+":v<0?"−":"±"}${de(Math.abs(v),dec||0)} ${unit}</span>`; }

// Warnung je Abnehm-Tempo (Fragebogen + Richtwert)
function paceWarn(k){
  if(k==="fast") return `<div class="warn">Schneller abnehmen geht oft auf Kosten von Muskeln und Energie. Viel Protein und Krafttraining helfen.</div>`;
  if(k==="xfast") return `<div class="warn">Sehr schnelles Abnehmen ist nicht empfohlen. Es kann zu Muskelverlust, Müdigkeit, Nährstoffmangel und Gallensteinen führen. Wenn überhaupt, nur kurz und am besten mit Ärzt:in. Kein medizinischer Rat.</div>`;
  return "";
}
// Hinweis zum eigenen Richtwert: Mindestwert erreicht oder deutlich unter dem Wert der App
function ownWarn(own,raw){
  const p=state.profile, fl=kcalFloor(p);
  if(own<=fl) return `<div class="warn">Das ist der Mindestwert (${de(fl)} kcal). Tiefer geht es in der App nicht. Weniger zu essen solltest du nur mit ärztlicher Begleitung.</div>`;
  if(own<raw*0.85) return `<div class="warn">Deutlich unter dem Wert der App (${de(raw)} kcal). Achte auf genug Protein, Schlaf und Energie. Bei Schwindel oder Schwäche wieder erhöhen.</div>`;
  return `<p class="sub">Unter ${de(fl)} kcal geht es nicht. Der Wert bleibt fest, bis du ihn änderst.</p>`;
}

// Was fehlt noch? Die Zähler allein sagen nicht alles: Wiegungen müssen 14 Tage auseinanderliegen, und gerechnet wird erst montags
function adLearnTxt(an){
  if(an.ok) return "Genug Einträge. Ab Montag rechnet die App damit.";
  if(an.days>=AD_MIN_DAYS&&an.weighs>=AD_MIN_WEIGHS) return an.span<AD_MIN_SPAN?`Zwischen der ersten und der letzten Wiegung müssen ${AD_MIN_SPAN} Tage liegen, bisher sind es ${an.span}.`:"Die letzten Einträge passen nicht zum Gewichtsverlauf. Wahrscheinlich fehlt etwas.";
  return "Trag möglichst alles ein, was du isst, und wieg dich morgens nüchtern. Nur teilweise eingetragene Tage zählen nicht.";
}
function detailsSheet(){
  const t=targets(), st=adaptStatus(), p=state.profile, an=adaptAnalyze();
  const need=`<div class="adneed"><div><b>${Math.min(an.days,AD_MIN_DAYS)} / ${AD_MIN_DAYS}</b><span>Tage mit Essen</span></div><div><b>${Math.min(an.weighs,AD_MIN_WEIGHS)} / ${AD_MIN_WEIGHS}</b><span>Wiegungen</span></div></div>`;
  const body=st.k==="off"?`<p class="sub">Der Richtwert bleibt fest bei der Formel aus dem Fragebogen.</p>`
    : st.k==="learn"?`<p class="sub">Die App vergleicht, was du isst, mit deinem Gewichtsverlauf. So findet sie deinen echten Bedarf. Dafür braucht sie in den letzten 4 Wochen:</p>${need}<p class="sub">${adLearnTxt(an)}</p>`
    : `<div class="adneed"><div><b>${de(Math.round(st.base*adaptRatio()))}</b><span>kcal geschätzter Verbrauch</span></div><div><b>${de(st.base)}</b><span>kcal laut Formel</span></div></div>${st.kgWeek!=null?`<p class="sub">Gewicht pro Woche zuletzt: ${adSigned(st.kgWeek,"kg",2)}</p>`:""}${(state.adapt||{}).unsure?`<p class="sub">Die letzten Einträge passen nicht zum Gewichtsverlauf. Wahrscheinlich fehlt etwas. Der Richtwert bleibt deshalb gleich.</p>`:""}<p class="sub">Einmal pro Woche passt die App deinen Richtwert vorsichtig an (höchstens 5 % pro Woche). Sie rechnet mit deinen Einträgen aus bis zu 8 Wochen.</p>`;
  const own=ownKcal(), raw=targets(true).kcal, lose=p.goal==="lose";
  // Beim eigenen Richtwert hat das Tempo keine Wirkung, deshalb steht es dann nicht da
  const paceRow=lose&&!own?`<div class="field mt-3"><label>Abnehm-Tempo</label></div>
    <div class="opts">${Object.entries(PACES).map(([k,v])=>`<button class="chip ${(p.pace||"normal")===k?"on":""}" data-act="set" data-k="pace" data-v="${k}">${v.l}</button>`).join("")}</div>
    ${paceWarn(p.pace)}`:"";
  const ownRow=`<div class="group mt-3"><button class="g-row" data-act="own-toggle"><div class="grow"><b>Eigener Richtwert</b><div class="sub">${own?"An – "+de(own)+" kcal":"Aus – Wert der App ("+de(raw)+" kcal)"}</div></div>${tog(!!own)}</button></div>
    ${own?`<div class="ob-num mt-3"><button class="ob-nb" data-act="own-nudge" data-d="-50" aria-label="Weniger">−</button><div class="ob-val"><b>${de(own)}</b><span>kcal</span></div><button class="ob-nb" data-act="own-nudge" data-d="50" aria-label="Mehr">+</button></div>
    ${ownWarn(own,raw)}`:""}`;
  return `<h2>Richtwert</h2>
    <p class="sub">${de(t.kcal)} kcal · ${t.protein} g Protein. ${own?"Eigener Wert, auf eigene Verantwortung.":"Berechnet aus Körper, Alltag, Training pro Woche und Ziel."} Kein ärztlicher Wert. <button class="link" data-act="open" data-type="quellen">Quellen</button></p>
    ${primalArt()?`<p class="sub mt-3">Für Primal: ${t.fat} g Fett und ${t.carbs} g Kohlenhydrate. Das ist mehr Fett als der EFSA-Richtwert (20 bis 35 % der Kalorien).</p>`:""}
    ${paceRow}${ownRow}
    <div class="group mt-3"><button class="g-row" data-act="adapt-toggle"><div class="grow"><b>Bedarf lernt mit</b><div class="sub">${esc(st.short)}${st.delta!=null?" "+adSigned(st.delta,"kcal"):""}</div></div>${tog(p.adaptive!==false)}</button></div>
    <div class="gap"></div>${body}
    <div class="gap"></div><button class="pill primary" data-act="close">OK</button>`;
}

// Kleiner Hinweis im Tagebuch, wenn sich der Richtwert in dieser Woche geändert hat (wegtippbar)
function adaptNote(){
  const a=state.adapt;
  if(!a||a.seen||ownKcal()||!showKcal()||state.profile.adaptive===false||state.date!==todayIso()||a.week!==weekStart(todayIso())) return "";
  if(!Number.isFinite(a.from)||!Number.isFinite(a.to)||Math.abs(a.to-a.from)<20) return "";
  return `<div class="adnote"><button class="grow adnote-go" data-act="open" data-type="details"><span aria-hidden="true">${a.to>a.from?"📈":"📉"}</span><span class="grow"><b>Richtwert angepasst</b><span class="sub notr">${de(a.from)} → ${de(a.to)} kcal</span></span><span class="chev">›</span></button><button class="x" data-act="adapt-seen" aria-label="Hinweis schließen">×</button></div>`;
}
