// Life Maxxing – Essensplan: 1 bis 7 Tage aus den Rezepten, jeder Tag auf Kalorien und Eiweiß abgestimmt, dazu die Einkaufsliste.
// Gespeichert wird nur, WELCHES Rezept wann dran ist. Die Mengen werden bei jeder Anzeige neu gerechnet. Dadurch passt sich der Plan
// von selbst an: wenn heute etwas anderes gegessen wurde, das Gewicht sich ändert oder ein neues Ziel gilt.
const EP_M=["breakfast","lunch","dinner","snack"], EP_N={breakfast:"Frühstück",lunch:"Mittag",dinner:"Abend",snack:"Snack"};
// Gerichte, die am nächsten Tag aufgewärmt noch gut schmecken (für „Doppelt kochen“)
const EP_PREP=["gulasch","rindsuppe","rindreis","bolo","hreis","brokkolireis","haehnchen","suppe","linsen","bohnensuppe","linsencurry","curry","chili","tofupfanne","kicher","rindbrokkoli"];
function epMem(){
  const m=rzMem(), o=x=>x&&typeof x==="object"&&!Array.isArray(x); let e=m.ep; if(!o(e)) e=m.ep={};
  e.n=[1,3,5,7].includes(e.n)?e.n:3; e.max=[0,15,30].includes(e.max)?e.max:0; e.pers=[1,2,3,4].includes(e.pers)?e.pers:1; e.prep=!!e.prep; e.off=e.off==="weg"?"weg":"frei";
  if(e.own==null) e.own=typeof e.sig!=="string"&&Array.isArray(e.slots)&&e.slots.length<4;   // schon selbst gewählt (Stand vor dem Tagesrhythmus)
  e.slots=e.own&&Array.isArray(e.slots)?EP_M.filter(s=>e.slots.includes(s)):EP_M.filter(slotUsed); if(!e.slots.length) e.slots=EP_M.filter(slotUsed);
  ekClean(e); if(!o(e.d)) e.d={};
  const t=todayIso(); for(const k in e.d){ if(!/^\d{4}-\d\d-\d\d$/.test(k)||k<t||!o(e.d[k])){ delete e.d[k]; continue; } for(const s in e.d[k]){ const x=e.d[k][s]; if(!EP_M.includes(s)||!o(x)||!RZ.some(r=>r.id===x.id)) delete e.d[k][s]; else { if(x.u&&k===t) ekSync(e,x,epEaten(k,x)); if(x.g&&(!o(x.g)||!Object.values(x.g).every(n=>Number.isFinite(n)&&n>=0&&n<=1000))) delete x.g; } } if(!Object.keys(e.d[k]).length) delete e.d[k]; }
  return e;
}
// Anteil am Tag. Eine selbst dazu gewählte Mahlzeit, die es im Tagesrhythmus nicht gibt, bekommt den üblichen Anteil
const epShare1=s=>slotShare(s)||(epMem().slots.includes(s)||Object.values(epMem().d).some(P=>P[s])?SLOTS.find(x=>x.id===s).share:0);
const epDays=()=>Object.keys(epMem().d).sort();
// Eingetragen gilt, solange noch mindestens eine Zutat davon im Tagebuch steht (eine einzelne zu löschen öffnet die Mahlzeit nicht wieder)
const epEaten=(d,x)=>!!x.u&&((state.days[d]||{}).meals||[]).some(m=>x.us?x.us.includes(m.uid):m.uid===x.u);
// Fällt weg: selbst weggelassen oder heute schon etwas anderes gegessen (außer „Doch essen“). Zählt dann nicht mehr zum Tag und nicht zur Einkaufsliste
const epSkip=(d,s,x)=>!epEaten(d,x)&&(!!x.skip||!x.force&&d===todayIso()&&rzDone(s,d));
// Nur ein oder zwei Mahlzeiten geplant und der Rest soll mit rein: dann dürfen sie größer werden
const epCap=(s,k)=>{ const e=epMem(); return s!=="snack"&&e.off==="weg"&&e.slots.length<=2?Math.max(rzCap(s,k),k*.5):rzCap(s,k); };
// Ziele je Mahlzeit für einen Tag. Heute zählt nur, was noch übrig ist. Mahlzeiten ohne Plan behalten ihren Anteil („frei“) oder fallen weg.
function epGoal(d){
  const e=epMem(), t=targets(), now=d===todayIso(), P=e.d[d]||{}, tot=now?totals(d):{kcal:0,protein:0,carbs:0,fat:0};
  let open=EP_M.filter(s=>P[s]?!epEaten(d,P[s])&&!epSkip(d,s,P[s]):e.off==="frei"&&!e.slots.includes(s)&&slotUsed(s));
  if(now){ const nx=rzNextSlot(), i0=nx==="snack"?3:EP_M.indexOf(nx); open=open.filter(s=>P[s]||!rzDone(s,d)&&(s==="snack"||EP_M.indexOf(s)>=i0)); }
  // Selbst geänderte Mengen stehen fest, der Rest des Tages gleicht sie aus
  const fix={}; EP_M.forEach(s=>{ const y=P[s]; if(y&&y.g&&!epEaten(d,y)&&!epSkip(d,s,y)) fix[s]=epFixed(y); }); open=open.filter(s=>!fix[s]); const fs=k=>Object.values(fix).reduce((n,x)=>n+x.s[k],0);
  const left=t.kcal-tot.kcal-fs("kcal"), pl=Math.max(0,t.protein-tot.protein-fs("p")), fl=Math.max(0,t.fat-tot.fat-fs("f")), T={}; let rest=Math.max(0,left), S=open.slice();
  // Anteil nach Tagesrhythmus. Was über der Höchstmenge einer Mahlzeit liegt, geht an die anderen
  for(let i=0;i<4&&S.length;i++){ const sum=S.reduce((n,s)=>n+epShare1(s),0)||1, hit=S.filter(s=>rest*epShare1(s)/sum>epCap(s,t.kcal)); if(!hit.length){ S.forEach(s=>T[s]=rest*epShare1(s)/sum); break; } hit.forEach(s=>{ T[s]=epCap(s,t.kcal); rest-=T[s]; }); S=S.filter(s=>!hit.includes(s)); }
  const all=open.reduce((n,s)=>n+T[s],0)||1, o={}; open.forEach(s=>{ o[s]={T:Math.max(80,Math.round(T[s])),P:pl*T[s]/all,F:fl*T[s]/all}; });
  return {t,tot,left,o,fix,free:open.filter(s=>!P[s])};
}
const epRec=x=>RZ.find(y=>y.id===x.id);
// Rezept auf ein Ziel zuschneiden. Ist fast nichts mehr übrig, kommt die kleinste sinnvolle Portion
function epFit(r,g){ const x=rzFit(r,g.T,g.P,g.F); if(x) return x; const L=rzScale(r,{p:.6,c:.3,f:.5,v:1}); return {r,L,s:rzSum(L),cost:20}; }
// Gericht mit selbst festgelegten Mengen (g: Zutat → Gramm bzw. Stück). all = auch die auf 0 gesetzten
function epFixed(y){
  const r=epRec(y), all=rzScale(r,{p:1,c:1,f:1,v:1}).map(i=>{ const n=y.g[i.f.id]; return n==null?i:i.u&&i.u!=="g"?Object.assign({},i,{q:n,g:Math.round(i.g/i.q*n)}):Object.assign({},i,{g:n}); }), L=all.filter(i=>i.g>0);
  return {r,L,all,s:rzSum(L),cost:0,fixed:true};
}
let EP_MEMO={};
function epDay(d){
  const e=epMem(), P=e.d[d]||{}, G=epGoal(d), k=d+JSON.stringify([P,G,state.profile.goal,rzAsk()]); if(EP_MEMO[d]&&EP_MEMO[d].k===k) return EP_MEMO[d].v;
  const X={}, sum={kcal:G.tot.kcal,p:G.tot.protein,c:G.tot.carbs,f:G.tot.fat}; let w=0,n=0;
  const F={}, own=EP_M.filter(s=>P[s]&&G.o[s]); own.forEach(s=>F[s]=epFit(epRec(P[s]),G.o[s]));
  // Gibt ein Rezept nicht so viel her (z. B. Obstsalat), werden die anderen Portionen etwas größer
  for(const s of own.slice().sort((a,b)=>rzCap(b,G.t.kcal)-rzCap(a,G.t.kcal))){ const gap=own.reduce((n,q)=>n+G.o[q].T-F[q].s.kcal,0); if(gap<G.t.kcal*.02) break; const T=Math.min(F[s].s.kcal+gap,epCap(s,G.t.kcal)*1.15); if(T>F[s].s.kcal+30){ const y=rzFit(epRec(P[s]),T,G.o[s].P,G.o[s].F); if(y&&y.s.kcal>F[s].s.kcal) F[s]=y; } }
  EP_M.forEach(s=>{ const y=P[s]; if(!y||epEaten(d,y)||epSkip(d,s,y)) return; const x=G.fix[s]||F[s]; x.score=x.L.length?rzScore(x.L):null; x.tr=x.L.length?rzTraits(x):[]; x.need=null; x.me=x.L.length?rzFor(x,s,rzAsk()):null; X[s]=x; for(const q of ["kcal","p","c","f"]) sum[q]+=x.s[q]; if(x.score!=null){ w+=x.score*x.s.kcal; n+=x.s.kcal; } });
  const free=G.free.reduce((a,s)=>a+G.o[s].T,0), v={P,X,G,sum,free,score:n?Math.round(w/n):null}; EP_MEMO[d]={k,v}; return v;
}
// ---------- Plan erstellen ----------
// Für jede Mahlzeit die besten Rezepte, dann die Kombination, die den ganzen Tag am besten trifft
function epTaste(r,Y,d,m){
  const main=rzMain(r), liked=r.z.filter(i=>(Y.likes.get(i[0])||0)>=3).length;
  return -Math.min(3,liked)*.25-(m.fav.includes(r.id)?.9:0)+(Y.milk&&rzHas(r,"Milch")?1:0)+(Y.sugar&&rzHas(r,"Honig")?.8:0)+(r.ov?.5:0)+(main?0:.3);
}
function epCand(slot,g,c){
  const {e,m,d,Y,seed,use,near,buy,H}=c, all=RZ.filter(r=>r.s.includes(slot)&&!m.no.includes(r.id)).filter(r=>rzOk(r,d)), lim=e.max?Math.max(e.max,(all.map(r=>r.t).sort((a,b)=>a-b)[2]||0)):999, quick=all.filter(r=>r.t<=lim);   // zu wenig schnelle Rezepte: die drei schnellsten
  const L=rzStyle(quick.length?quick:all,c.A).map(r=>{ const x=rzFit(r,g.T,g.P,g.F); if(!x) return null; const sc=rzScore(x.L), main=rzMain(r), n=use[r.id]||0, ids=r.z.map(z=>z[0]).filter(i=>!RZ_BASIS.includes(i));
    x.b=x.cost-(sc==null?60:sc)/22+rzFor(x,slot,c.A).c+epTaste(r,Y,d,m)+n*(slot==="breakfast"||slot==="snack"?.7:2)+(near.ids.has(r.id)?slot==="breakfast"||slot==="snack"?.6:1.5:0)+(main&&near.main.has(main)?.7:0)
      +ids.filter(i=>!buy.has(i)&&!H.includes((RZ_NAME[i]||{}).id)).length*.28+(H.length?rzNeed(r,H).w*3:0)+(e.prep&&slot==="dinner"&&!EP_PREP.includes(r.id)?1.2:0)+(sc!=null&&sc<55?1.5:0)+(slot==="breakfast"&&RZ_FHERZ.includes(r.id)&&!c.A.primal?1.2:0)+(rzHas(r,"Fisch")&&(use.fisch||0)>=2?1.8:0)+rzHash(seed+slot+r.id)*1.4;   // Fisch höchstens etwa zweimal pro Plan
    x.main=main; return x; }).filter(Boolean).sort((a,b)=>a.b-b.b);
  // Bei hohem Bedarf sind die Lieblinge oft zu klein: dann kommen zwei dazu, die satt genug machen
  const ok=x=>x.s.kcal>=g.T*.93, V=L.slice(0,7); return V.filter(ok).length<2?V.concat(L.slice(7).filter(ok).slice(0,2)):V;
}
function epMakeDay(d,c,keep){
  const e=c.e, now=d===todayIso(), nx=rzNextSlot(), i0=nx==="snack"?3:EP_M.indexOf(nx), old=e.d[d]||{}, P={};
  EP_M.forEach(s=>{ if(old[s]&&(epEaten(d,old[s])||ekCooked(d,old[s])&&rzOk(epRec(old[s]),c.d)||keep&&keep!==s)) P[s]=old[s]; });
  const yest=(e.d[addDays(d,-1)]||{}).dinner; if(e.prep&&e.slots.includes("lunch")&&!P.lunch&&yest&&EP_PREP.includes(yest.id)&&!(now&&(i0>1||rzDone("lunch",d)))) P.lunch={id:yest.id,rest:1};
  const want=e.slots.filter(s=>!P[s]&&!(now&&(rzDone(s,d)||s!=="snack"&&EP_M.indexOf(s)<i0))&&epShare1(s)>=(s==="snack"?0:.06));
  want.forEach(s=>P[s]={id:RZ[0].id}); e.d[d]=P; const G=epGoal(d); want.forEach(s=>delete P[s]);
  const prev=e.d[addDays(d,-1)]||{}; c.near={ids:new Set(Object.values(prev).map(x=>x.id)),main:new Set(Object.values(prev).map(x=>rzMain(RZ.find(r=>r.id===x.id))))};
  const C=want.map(s=>epCand(s,G.o[s],c).filter(x=>!(keep&&(c.not||[]).includes(x.r.id)))), fix=EP_M.filter(s=>P[s]&&(G.fix[s]||G.o[s])).map(s=>G.fix[s]||epFit(epRec(P[s]),G.o[s])), Z={kcal:0,p:0,f:0};
  want.forEach(s=>{ Z.kcal+=G.o[s].T; Z.p+=G.o[s].P; Z.f+=G.o[s].F; });
  Z.c=Math.max(20,(Z.kcal-Z.p*4-Z.f*9)/4);   // Kohlenhydrate: was nach Eiweiß und Fett übrig bleibt
  let best=null; const go=(i,L,b)=>{ if(i===C.length){ let k=0,p=0,f=0,cb=0,fb=0; const M=new Map(), I=new Set(); let dup=0; L.concat(fix).forEach((x,j)=>{ if(j<L.length){ k+=x.s.kcal; p+=x.s.p; f+=x.s.f; cb+=x.s.c; } fb+=x.s.b; const mn=rzMain(x.r); if(mn){ if(M.has(mn)) dup+=1.2; M.set(mn,1); } if(I.has(x.r.id)) dup+=4; I.add(x.r.id); });
      const cost=b+Math.abs(k-Z.kcal)/Z.kcal*14+Math.max(0,Math.abs(k-Z.kcal)/Z.kcal-.04)*60+Math.max(0,Z.p-p)/Math.max(20,Z.p)*7+Math.max(0,p-Z.p*1.15)/Math.max(20,Z.p)*5+(c.A.art==="Low Carb"?0:Math.max(0,Z.c*.92-cb)/Z.c*6)+(c.A.art==="Low Carb"?Math.max(0,cb-Z.c*1.1)/Z.c*7:0)+Math.max(0,f-Z.f*1.2)/Math.max(15,Z.f)*3+Math.max(0,25-fb)*.05*(C.length>2?1:0)+Math.max(0,fb-48)*.05+dup; if(!best||cost<best.cost) best={cost,L}; return; }
    if(!C[i].length) return go(i+1,L.concat([]),b+3); C[i].forEach(x=>go(i+1,L.concat([Object.assign(x,{slot:want[i]})]),b+x.b*.6)); };
  if(want.length) go(0,[],0);
  (best?best.L:[]).forEach(x=>{ P[x.slot]={id:x.r.id}; });
  EP_M.forEach(s=>{ if(P[s]){ c.use[P[s].id]=(c.use[P[s].id]||0)+1; if(rzHas(epRec(P[s]),"Fisch")) c.use.fisch=(c.use.fisch||0)+1; epRec(P[s]).z.forEach(z=>c.buy.add(z[0])); } });
  if(Object.keys(P).length) e.d[d]=P; else delete e.d[d];
  // Wenige, große Mahlzeiten reichen bei hohem Bedarf oft nicht: dann kommt etwas Kleines dazu (nur wenn die Mahlzeiten nicht selbst gewählt sind)
  if(!keep&&!e.own&&!P.snack&&e.d[d]&&!e.slots.includes("snack")){ const x=epDay(d); if(x.sum.kcal<x.G.t.kcal*.955){ e.slots=EP_M.filter(s=>s==="snack"||e.slots.includes(s)); epMakeDay(d,c,"snack"); } }
}
function epCtx(seed){ return {e:epMem(),m:rzMem(),d:dietCtx(),A:rzAsk(),Y:rzYou(),seed,use:{},buy:new Set(),H:rzMem().have,near:{ids:new Set(),main:new Set()}}; }
function epMake(){
  const e=epMem(), t=todayIso(), c=epCtx(String(Date.now())), alt=e.d; e.d={}; e.miss=[]; ekFresh(e); Object.keys(e.buy).forEach(id=>c.buy.add(id));   // was schon gekauft ist, wird bevorzugt verkocht
  // Gegessenes und schon gekochte Reste bleiben stehen
  for(const d in alt){ const o={}; for(const s in alt[d]) if(epEaten(d,alt[d][s])||ekCooked(d,alt[d][s])&&rzOk(epRec(alt[d][s]),c.d)) o[s]=alt[d][s]; if(Object.keys(o).length) e.d[d]=o; }
  for(let i=0;i<e.n;i++) epMakeDay(addDays(t,i),c);
  if(e.n===1&&!e.d[t]) epMakeDay(addDays(t,1),c);   // heute ist schon alles gegessen: dann für morgen
}
// Eine Mahlzeit austauschen: nächstbestes Rezept, das zum Rest des Tages passt. Reste am Tag danach ziehen mit
function epSwap(d,s){
  const e=epMem(), x=(e.d[d]||{})[s]; if(!x) return; ui.epNo=ui.epNo||{}; const k=d+s; let N=ui.epNo[k]=(ui.epNo[k]||[]).concat(x.id); if(N.length>5) N=ui.epNo[k]=[x.id];
  const c=epCtx(k+N.length); c.not=N; for(const q in e.d) for(const z in e.d[q]) if(q!==d||z!==s) c.use[e.d[q][z].id]=(c.use[e.d[q][z].id]||0)+1;
  const P=e.d[d], old=P[s], pr=e.prep; if(s==="lunch"&&old.rest) e.prep=false; delete P[s]; e.d[d]=Object.assign({},P,{[s]:old}); epMakeDay(d,c,s); e.prep=pr;
  if(!(e.d[d]||{})[s]){ e.d[d]=Object.assign({},e.d[d],{[s]:old}); ui.epNo[k]=[]; }
  const nx=e.d[addDays(d,1)]; if(s==="dinner"&&nx&&nx.lunch&&nx.lunch.rest){ const y=e.d[d].dinner; nx.lunch={id:y.id,rest:1}; }
}
function epAdd(d,s){
  const x=epDay(d).X[s]; if(!x) return null; const N=rzMeals(x,s); if(!N.length) return null; day(d).meals.push(...N); delete epMem().d[d][s].skip; ekUse(d,s,x,N); rzMem().log.push({id:x.r.id,d,u:N[0].uid}); return N.map(m=>m.uid);
}
// Reste gibt es nur, wenn das Abendessen von gestern auch gekocht wird
const epRest=(d,y)=>{ const q=addDays(d,-1), z=(epMem().d[q]||{}).dinner; return ekCooked(d,y)||!!(z&&z.id===y.id&&!epSkip(q,"dinner",z)); };
// Rezept ausgeblendet: überall austauschen, wo es noch nicht gegessen oder gekocht ist
function epDrop(id){ const D=epMem().d; epDays().forEach(d=>EP_M.forEach(s=>{ const x=(D[d]||{})[s]; if(x&&x.id===id&&!epEaten(d,x)&&!ekCooked(d,x)) epSwap(d,s); })); }
// ---------- Anzeige ----------
const EP_SWAP=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4L3 9.5M3 4v5.5h5.5M4 13a8 8 0 0 0 14.3 4l2.7-2.5M21 20v-5.5h-5.5"/></svg>`;
const epLab=(d,long)=>d===todayIso()?"Heute":d===addDays(todayIso(),1)&&long?"Morgen":fmtD(parseIso(d),long?{weekday:"long"}:{weekday:"short"});
function epSetup(first){
  const e=epMem(), seg=(act,L,on)=>`<div class="seg rz-seg">${L.map(([v,t])=>`<button class="${v===on?"on":""}" data-act="ep-set" data-k="${act}" data-v="${v}" aria-pressed="${v===on}">${t}</button>`).join("")}</div>`;
  const days=`<b class="rz-gt">Für wie viele Tage?</b>${seg("n",[[1,"1"],[3,"3"],[5,"5"],[7,"7"]],e.n)}`, go=`<button class="pill primary w-full ep-go" data-act="ep-make">${first?"Plan erstellen":"Neuen Plan erstellen"}</button>`;
  const more=`<b class="rz-gt">Welche Mahlzeiten?</b><div class="yfilter ep-meals">${EP_M.map(s=>`<button class="${e.slots.includes(s)?"on":""}" data-act="ep-slot" data-v="${s}" aria-pressed="${e.slots.includes(s)}">${EP_N[s]}</button>`).join("")}</div>
    ${e.slots.length<4?`<p class="sub mt-3">Kalorien der anderen Mahlzeiten</p>${seg("off",[["frei","Frei lassen"],["weg","Mit verteilen"]],e.off)}`:""}
    <b class="rz-gt">Wie lange kochen?</b>${seg("max",[[0,"Egal"],[30,"Bis 30 Min."],[15,"Bis 15 Min."]],e.max)}
    ${e.n>1&&e.slots.includes("lunch")&&e.slots.includes("dinner")?`<button class="g-row ep-prep" data-act="ep-prep"><div class="grow"><b>Doppelt kochen</b><div class="sub">Abends für den nächsten Mittag mit</div></div>${tog(e.prep)}</button>`:""}`;
  // Beim ersten Mal reicht ein Tipp: alles Weitere ist eingeklappt und schon passend eingestellt
  return first?days+go+`<details class="ep-fold ep-new" ${ui.epNew?"open":""}><summary><b class="grow">Mahlzeiten und Kochzeit</b><span class="chev">›</span></summary>${more}</details>`:days+more+go;
}
// Der Plan zeigt zuerst, WAS es gibt. Zahlen und Einstellungen sind eingeklappt
function epSheet(){
  epSync(); const D=epDays(); if(!D.length) return `<h2>Dein Essensplan</h2><p class="sub">Ein Tipp, und du hast passende Rezepte samt Einkaufsliste.</p>${epSetup(true)}`;
  const d=D.includes(ui.epD)?ui.epD:ui.epD=D[0], v=epDay(d), now=d===todayIso(), t=v.G.t, goal=t.kcal-v.free, gap=goal-v.sum.kcal, pc=(a,b)=>Math.min(100,b?a/b*100:0);
  const rows=EP_M.map(s=>{ const y=v.P[s]; if(!y) return ""; const r=epRec(y), x=v.X[s];
    if(!x&&!epEaten(d,y)) return `<div class="ep-row done">${rzImg(r,"rz-th",1)}<div class="grow"><span class="ep-l">${EP_N[s]}</span><b>${r.n}</b><span class="sub">${y.skip?"Weggelassen":"Du hast etwas anderes gegessen"}</span></div><button class="link" data-act="ep-skip" data-d="${d}" data-s="${s}">Doch essen</button></div>`;
    if(!x) return `<div class="ep-row done">${rzImg(r,"rz-th",1)}<div class="grow"><span class="ep-l">${EP_N[s]}</span><b>${r.n}</b><span class="sub">Gegessen</span></div><span class="ep-ok" role="img" aria-label="Erledigt">✓</span></div>`;
    return `<div class="ep-row ep-meal"><button class="ep-open" data-act="open" data-type="rezept" data-id="${r.id}" data-pd="${d}" data-ps="${s}">${rzImg(r,"rz-th",1)}<span class="grow"><span class="ep-l">${EP_N[s]}${y.rest&&epRest(d,y)?` · <span>Von gestern</span>`:""}</span><b>${r.n}</b><span class="sub"><span>${rzTime(r)}</span>${showKcal()?` · <span>${de(x.s.kcal)} kcal</span>`:""}</span></span><span class="chev">›</span></button><div class="ep-do">${now?`<button class="pill" data-act="ep-eat" data-d="${d}" data-s="${s}">✓ <span>Gegessen</span></button>`:""}<button class="pill ghost" data-act="ep-swap" data-d="${d}" data-s="${s}">${EP_SWAP} <span>Tauschen</span></button></div></div>`; }).join("");
  return `<h2>Dein Essensplan</h2>
    ${D.length>1?`<div class="ep-days">${D.map(q=>`<button class="${q===d?"on":""}" data-act="ep-day" data-v="${q}" aria-pressed="${q===d}" aria-label="${fmtD(parseIso(q),{weekday:"long",day:"numeric",month:"long"})}"><span>${epLab(q)}</span><b>${parseIso(q).getDate()}</b></button>`).join("")}</div>`:`<p class="sub">${epLab(d,1)}</p>`}
    ${ui.epAdapted?`<p class="sub ep-note">✓ An deine neuen Antworten angepasst.</p>`:""}
    <div class="ep-list">${rows}</div>
    ${showKcal()&&gap>goal*.06?(now&&gap>600?`<p class="sub ep-note">Für heute sind nur die Mahlzeiten geplant, die noch kommen.</p>`:(h=>h?`<p class="ep-note"><b>Dazu noch eins davon:</b></p>${h}`:"")(fillIdeas(gap,{p:t.protein-v.sum.p,c:t.carbs-v.sum.c,f:t.fat-v.sum.f}))):""}
    <div class="ep-shop">${ekButton()}</div>
    <details class="fcard ep-fold ep-num" ${ui.epNum?"open":""}><summary><b class="grow">Nährwerte</b><span class="sub">${showKcal()?`${de(Math.round(v.sum.kcal))} von ${de(Math.round(goal))} kcal`:`${Math.round(v.sum.p)} g Eiweiß`}</span><span class="chev">›</span></summary>
      <div class="macros">${[["Eiweiß",v.sum.p,t.protein,"protein"],["Kohlenhydrate",v.sum.c,t.carbs,"carbs"],["Fett",v.sum.f,t.fat,"fat"]].map(([n,a,b,c])=>`<div class="mac" style="--mc:var(--c-${c})"><span>${n}</span><div class="dotbar"><i style="width:${pc(a,b)}%"></i><b style="left:${Math.min(96,pc(a,b))}%"></b></div><b>${Math.round(a)} / ${b} g</b></div>`).join("")}</div>${v.score!=null?`<div class="row space mt-3"><span class="sub">Bewertung</span><span class="score ${scoreClass(v.score)}" aria-label="Score ${v.score}">${v.score}</span></div>`:""}${v.free>0&&v.G.free.length&&showKcal()?`<p class="sub">${de(Math.round(v.free))} kcal bleiben frei</p>`:""}</details>
    <details class="fcard ep-fold ep-new" ${ui.epNew?"open":""}><summary><b class="grow">Plan ändern</b><span class="chev">›</span></summary>${epSetup()}</details>`;
}
// Aktionen (aus app.js). true = neu zeichnen
function epAct(act,el){
  const e=epMem(), v=el.dataset.v;
  ui.epAdapted=false; if(ekAct(act,el,e)) return;
  if(act==="ep-skip"){ const x=(e.d[el.dataset.d]||{})[el.dataset.s]; if(!x) return; if(epSkip(el.dataset.d,el.dataset.s,x)){ delete x.skip; x.force=1; } else { x.skip=1; delete x.force; ui.rzCtx=null; if(ui.modal&&ui.modal.type==="rezept") ui.modal={type:"rz-plan"}; } save(); return; }
  if(act==="ep-set"){ const k=el.dataset.k; e[k]=k==="off"?v:+v; ui.epNew=true; }
  else if(act==="ep-slot"){ const on=e.slots.includes(v); if(on&&e.slots.length===1) return; e.own=true; e.slots=EP_M.filter(s=>s===v?!on:e.slots.includes(s)); ui.epNew=true; }
  else if(act==="ep-prep"){ e.prep=!e.prep; ui.epNew=true; }
  else if(act==="ep-make"){ const old=JSON.stringify([e.d,e.buy,e.miss]), had=epDays().length; ui.epNo={}; epMake(); ui.epD=epDays()[0]; ui.epNew=false; save(); render(); const c=document.querySelector(".sheet-card"); if(c) c.scrollTop=0; toast(epDays().length?"Plan erstellt":"Dafür gibt es gerade kein passendes Rezept.",had?{fn:()=>{ const m=epMem(); [m.d,m.buy,m.miss]=JSON.parse(old); ui.epD=null; }}:null); return; }
  else if(act==="ep-day") ui.epD=v;
  else if(act==="ep-swap"){ const {d,s}=el.dataset, a=((e.d[d]||{})[s]||{}).id; epSwap(d,s); if(((e.d[d]||{})[s]||{}).id===a){ save(); toast("Kein anderes Rezept passt gerade"); return; } }
  save();
}
document.addEventListener("toggle",x=>{ const c=x.target.classList; if(!c) return; if(c.contains("ep-new")) ui.epNew=x.target.open; if(c.contains("ep-num")) ui.epNum=x.target.open; },true);
