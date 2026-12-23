"""Automatische Prüfung der neuen Funktionen: Vorschläge, Bedarf lernt mit, Tages-Score, Erinnerungen.

Teil 1 rechnet tausende zufällige Tagebücher durch (Logik).
Teil 2 klickt die App wie ein Mensch durch (Knöpfe, Blätter, Sprachen, Dunkelmodus) und meldet jeden JavaScript-Fehler.

Lokal starten (im Repo-Ordner):
  python3 -m http.server 8765 &
  python3 tests/funktionen.py
"""
import os, sys
from playwright.sync_api import sync_playwright

URL = os.environ.get("APP_URL", "http://localhost:8765/index.html")

# Gemeinsame Helfer im Browser
HELP = r"""
window.F={}; window.fail=(k,ex)=>{ (F[k]=F[k]||{n:0,ex:[]}).n++; if(F[k].ex.length<3) F[k].ex.push(ex); };
window.rnd=a=>a[Math.floor(Math.random()*a.length)];
window.ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
window.newState=()=>{ state=fresh(); state.onboarded=true; state.profile.adult=true; state.profile.termsOk=TERMS_V; state.date=todayIso();
  Object.assign(state.profile,{sex:"m",age:30,height:180,weight:80,activity:1.55,trainFreq:"3–4× pro Woche",trainType:"Krafttraining",goal:"energy"}); };
"""

# ---------- 1) Vorschläge ----------
VORSCHLAEGE = r"""()=>{ F={}; let n=0;
 const pool=foods().filter(p=>!p.hidden), T0=todayIso(), slots=SLOTS.map(s=>s.id);
 for(let it=0;it<3000;it++){
  newState();
  // Zufällige Gewohnheiten: einige Lebensmittel fest zu einer Mahlzeit, dazu Zufälliges
  const habit=pool.slice().sort(()=>Math.random()-.5).slice(0,ri(0,4)).map(p=>({p,slot:rnd(slots),every:ri(1,3)}));
  const days=ri(0,70);
  for(let i=days;i>=0;i--){ const s=addDays(T0,-i); if(Math.random()<.15) continue; const d=state.days[s]=blankDay();
   habit.forEach(h=>{ if(i%h.every===0){ const us=unitsFor(h.p), u=rnd(us), q=rnd([1,2,0.5]); const e={uid:uid(),id:h.p.id,slot:h.slot,portion:u.k==="g"?ri(20,400):Math.round(u.g*q)}; if(u.k!=="g"){ e.u=u.k; e.q=q; } d.meals.push(e); } });
   for(let k=ri(0,4);k>0;k--) d.meals.push({uid:uid(),id:rnd(pool).id,slot:rnd(slots),portion:ri(10,500)});
   if(Math.random()<.05) d.meals.push({uid:uid(),id:"geloescht-"+uid(),slot:"lunch",portion:100});   // gelöschtes Lebensmittel
  }
  if(Math.random()<.1){ const s=addDays(T0,-ri(0,days)); state.days[s]=state.days[s]||blankDay(); state.days[s].meals.push(null,{x:1}); state.days[addDays(T0,-ri(0,days))]={meals:"kaputt"}; state=normalize(JSON.parse(JSON.stringify(state))); }   // kaputte Einträge → beim Laden bereinigt
  if(Math.random()<.3){ state.customs.push({id:"q-x",type:"custom",hidden:true,name:"Schnell",kcal:500,protein:0,carbs:0,fat:0}); state.days[addDays(T0,-1)]=state.days[addDays(T0,-1)]||blankDay(); state.days[addDays(T0,-1)].meals.push({uid:uid(),id:"q-x",slot:"lunch",portion:100}); }
  for(const slot of slots){ n++;
   ui.addSlot=slot; let list;
   try{ list=foodSuggest(slot); }catch(e){ fail("Absturz foodSuggest",String(e)); continue; }
   const d0=`Durchlauf ${it} ${slot}`;
   if(list.length>SUG_MAX) fail("Zu viele Vorschläge",d0);
   const ids=list.map(s=>s.food.id); if(new Set(ids).size!==ids.length) fail("Vorschlag doppelt",d0);
   list.forEach(s=>{ if(!foods().some(f=>f.id===s.food.id)||s.food.hidden) fail("Vorschlag ohne gültiges Lebensmittel",d0+" "+s.food.id);
    if(!(s.amt.portion>0)||!Number.isFinite(s.amt.portion)) fail("Ungültige Menge",d0+" "+JSON.stringify(s.amt));
    if(s.amt.u&&!unitsFor(s.food).some(u=>u.k===s.amt.u)) fail("Einheit gibt es nicht",d0+" "+s.amt.u); });
   // Feste Gewohnheit (jeden Tag zur gleichen Mahlzeit, mind. 10 Tage) steht unter den Vorschlägen dieser Mahlzeit
   habit.filter(h=>h.slot===slot&&h.every===1&&days>=20).forEach(h=>{ if(!ids.includes(h.p.id)&&list.length<SUG_MAX) fail("Tägliche Gewohnheit fehlt",d0+" "+h.p.name); });
   // HTML baut ohne Fehler, keine Doppelten zwischen Vorschlägen und Liste darunter
   let html=""; ui.query=""; try{ html=scanResults(); }catch(e){ fail("Absturz scanResults",String(e)); }
   const plus=[...html.matchAll(/data-act="(?:sug-add|quick-add)" data-id="([^"]+)"/g)].map(m=>m[1]);
   if(new Set(plus).size!==plus.length) fail("Lebensmittel doppelt im Plus-Blatt",d0);
   if(/undefined|NaN/.test(html)) fail("undefined/NaN im Plus-Blatt",d0);
   // „Wie gestern“ und Zeit-Texte sind ausgebaut
   if(/yrep|sug-repeat|Wie gestern|· oft|· gestern|vor \d+ (Tagen|Wochen)|letzte Woche/.test(html)) fail("Ausgebautes taucht wieder auf",d0);
  }
 }
 // Gezielt: Reihenfolge und letzte Menge
 newState(); const T=todayIso(), ei=foods().find(x=>x.id==="ei"), hf=foods().find(x=>x.id==="hafer"), la=foods().find(x=>x.id==="lachs");
 for(let i=1;i<=14;i++){ const d=state.days[addDays(T,-i)]=blankDay(); d.meals.push({uid:uid(),id:"hafer",slot:"breakfast",portion:i===1?65:50}); d.meals.push({uid:uid(),id:"lachs",slot:"dinner",portion:150}); }
 state.days[addDays(T,-30)]={...blankDay(),meals:[{uid:uid(),id:"ei",slot:"breakfast",portion:120,u:"stueck",q:2}]};
 [2,4,6].forEach(i=>state.days[addDays(T,-i)].meals.push({uid:uid(),id:"skyr",slot:"breakfast",portion:200}));
 let L=foodSuggest("breakfast"); n++;
 if(!L.length||L[0].food.id!=="hafer") fail("Täglich zum Frühstück steht nicht oben",JSON.stringify(L.map(s=>s.food.id)));
 if(L[0]&&L[0].amt.portion!==65) fail("Letzte Menge falsch",JSON.stringify(L[0]&&L[0].amt));
 // 3× Frühstück in der letzten Woche schlägt täglich Abendessen
 if(L.findIndex(s=>s.food.id==="lachs")<L.findIndex(s=>s.food.id==="skyr")) fail("Abendessen-Lebensmittel steht beim Frühstück über Frühstücks-Lebensmittel",JSON.stringify(L.map(s=>s.food.id)));
 const le=lastAmount("ei","breakfast"); if(!le||le.u!=="stueck"||le.q!==2) fail("lastAmount mit Einheit falsch",JSON.stringify(le));
 if(lastAmount("lachs","breakfast").portion!==150) fail("lastAmount andere Mahlzeit falsch","");
 if(lastAmount("banane","breakfast")!==null) fail("lastAmount ohne Verlauf nicht null","");
 // Der bearbeitete Tag zählt nicht (sonst springt die Liste beim Tippen)
 day().meals.push({uid:uid(),id:"cola",slot:"breakfast",portion:330}); L=foodSuggest("breakfast"); if(L.some(s=>s.food.id==="cola")) fail("Heutiger Eintrag wird schon vorgeschlagen","");
 // Suche mit Text bleibt gleich wie ohne Verlauf
 ["ei","hähnchen","skyr","brot","cola","xyzq"].forEach(q=>{ ui.query=q; const a=scanResults(); const keep=state.days; state.days={}; const b=scanResults(); state.days=keep; if(a!==b) fail("Suche verändert durch Verlauf",q); });
 // Leerer Zustand: kein Vorschlag, keine Überschrift
 newState(); ui.query=""; ui.addSlot="breakfast"; if(sugBlock()!=="") fail("Vorschlagsblock ohne Verlauf","");
 // Favoriten: an/aus, keine Doppelten, übersteht Speichern/Import, kaputte Werte werden bereinigt
 newState(); n++;
 if(!favToggle("ei")||!favToggle("lachs")||favs().join()!=="lachs,ei") fail("Favorit hinzufügen falsch",favs().join());
 if(favToggle("ei")||favOn("ei")) fail("Favorit entfernen falsch","");
 if(favToggle("gibtsnicht")!==false||favOn("gibtsnicht")) fail("Unbekanntes Lebensmittel als Favorit","");
 favToggle("ei"); const st=normalize(JSON.parse(JSON.stringify(state))); if(st.favs.join()!=="ei,lachs") fail("Favoriten nach Laden weg",st.favs.join());
 const im=checkImport('{"app":"Life Maxxing","data":{"profile":{},"favs":["ei","ei",5,null,"<b>x","lachs"]}}');
 if(!im||im.favs.join()!=="ei,bx,lachs") fail("Favoriten aus Datei nicht bereinigt",im&&JSON.stringify(im.favs));
 // Filter „Alle · Favoriten“: unten steht immer „Alle Lebensmittel“, nichts doppelt, kein Ausgebautes
 const plusIds=h=>[...h.matchAll(/data-act="(?:sug-add|quick-add)" data-id="([^"]+)"/g)].map(m=>m[1]);
 for(let it=0;it<3000;it++){ n++;
  newState(); const T=todayIso();
  for(let i=ri(0,40);i>=1;i--){ if(Math.random()<.3) continue; const d=state.days[addDays(T,-i)]=blankDay(); for(let k=ri(0,4);k>0;k--) d.meals.push({uid:uid(),id:rnd(pool).id,slot:rnd(slots),portion:ri(5,400)}); }
  state.favs=pool.slice().sort(()=>Math.random()-.5).slice(0,ri(0,8)).map(p=>p.id); if(Math.random()<.1) state.favs.push("weg-"+uid());
  ui.addSlot=rnd(slots); ui.query="";
  for(const t of ["alle","fav",undefined,"quatsch"]){ ui.scanTab=t; const h=scanResults(), ids=plusIds(h), d0=`${it} ${t}`;
   if(/undefined|NaN/.test(h)) fail("undefined/NaN im Filter",d0);
   if(new Set(ids).size!==ids.length) fail("Lebensmittel doppelt im Filter",d0);
   if(/Zuletzt|zuletzt gegessen|Für dich|yrep|Wie gestern/.test(h)) fail("Ausgebautes taucht wieder auf",d0);
   const want=state.favs.filter(id=>foods().some(f=>f.id===id&&!f.hidden));
   if(t==="fav"){
    if(!h.includes("Deine Favoriten")||!h.includes("Alle Lebensmittel")) fail("Favoriten-Filter: Überschriften fehlen",d0);
    if(ids.slice(0,want.length).join()!==want.join()) fail("Favoriten-Filter: Favoriten nicht oben in richtiger Reihenfolge",d0);
    if(ids.length<=want.length) fail("Favoriten-Filter: Alle Lebensmittel fehlen darunter",d0);
    if(!want.length&&!h.includes("Noch keine Favoriten")) fail("Favoriten-Filter: Hinweis fehlt",d0);
    if(h.includes("weg-")) fail("Gelöschter Favorit angezeigt",d0);
   } else {
    if(h.includes("Deine Favoriten")) fail("Alle-Filter zeigt Favoriten-Bereich",d0);
    if(!ids.length) fail("Alle-Filter leer",d0);
   }
   // Jeder Favorit trägt einen Stern, kein anderes Lebensmittel
   const tmp=document.createElement("div"); tmp.innerHTML=h;
   tmp.querySelectorAll(".yrow").forEach(r=>{ const id=(r.querySelector("[data-act=sug-add],[data-act=quick-add]")||{}).dataset; if(!id) return; const star=!!r.querySelector(".yfav-dot"); if(star!==favOn(id.id)) fail("Stern falsch",d0+" "+id.id); });
  }
  // Filter-Knöpfe: genau zwei, Zahl der Favoriten richtig
  const ft=scanTabs(); ui.scanTab="fav"; const ft2=scanTabs();
  if((ft.match(/data-act="scan-tab"/g)||[]).length!==2) fail("Nicht genau zwei Filter","");
  const nf=favList().length; if(nf&&!ft2.includes(`<em class="yf-n notr">${nf}</em>`)) fail("Favoriten-Zahl falsch",nf); if(!nf&&ft2.includes("yf-n")) fail("Zahl ohne Favoriten","");
  // Beim Suchen: kein oberer Bereich
  ui.query=rnd(["ei","sk","hähn","xyzq"]); const hs=scanResults(); if(/Deine Favoriten|Oft gegessen|data-act="sug-add"/.test(hs)) fail("Suche zeigt Filter-Bereich",ui.query);
 }
 ui.scanTab="alle"; ui.query="";
 return {n,F};
}"""

# ---------- 2) Bedarf lernt mit ----------
BEDARF = r"""()=>{ F={}; let n=0; const T0=todayIso();
 function sim(o){
  newState(); Object.assign(state.profile,o.prof||{});
  const f=tdeeFormula(), trueT=f*o.tf; let kg=+state.profile.weight;
  state.customs.push({id:"c-t",type:"custom",name:"T",kcal:100,protein:5,carbs:12,fat:3});
  for(let i=o.days;i>=1;i--){ const s=addDays(T0,-i), eat=f*o.ef*(1+(Math.random()-.5)*o.var);
   const logged=Math.random()<o.log;
   if(logged){ state.days[s]=blankDay(); state.days[s].meals=[{uid:uid(),id:"c-t",portion:Math.round(eat),slot:"lunch"}]; }
   else if(Math.random()<.5){ state.days[s]=blankDay(); state.days[s].meals=[{uid:uid(),id:"c-t",portion:Math.round(eat*0.3),slot:"lunch"}]; }  // halb vergessener Tag
   kg+=(eat-trueT)/7700;
   if(Math.random()<o.weigh) state.weights.push({date:s,kg:+(kg+(Math.random()-.5)*o.noise).toFixed(1)});
  }
  return {f,trueT};
 }
 for(let it=0;it<4000;it++){ n++;
  const o={tf:.75+Math.random()*.55, ef:.7+Math.random()*.6, days:ri(0,45), var:Math.random()*.3, log:rnd([1,1,.9,.6,.3]), weigh:rnd([1,.8,.5,.25,.1]), noise:rnd([0,.4,.8,1.5]),
   prof:{sex:rnd(["m","w"]),age:ri(18,80),height:ri(150,200),weight:ri(45,140),activity:rnd([1.3,1.4,1.55,1.7]),goal:rnd(["muscle","lose","skin","energy"])}};
  const r=sim(o), an=adaptAnalyze(), d=JSON.stringify(o).slice(0,160);
  if(an.ok){
   if(!Number.isFinite(an.obs)||!Number.isFinite(an.raw)) fail("Ungültige Zahl in Analyse",d);
   if(an.days<AD_MIN_DAYS||an.weighs<AD_MIN_WEIGHS||an.span<AD_MIN_SPAN) fail("Analyse ok trotz zu wenig Daten",d);
   // Bei vollständigem Eintragen und normalem Rauschen nah an der Wahrheit
   if(o.log===1&&o.noise<=.8&&o.days>=28&&o.weigh>=.8&&Math.abs(an.obs-r.trueT)/r.trueT>.1) fail("Echter Verbrauch zu ungenau (>10 %)",d+` obs ${an.obs} true ${Math.round(r.trueT)}`);
  }
  // Mehrere Wochen-Checks hintereinander: Faktor bleibt in den Grenzen, Schritte ≤ 5 %
  let prev=1; for(let w=0;w<10;w++){ const nx=adaptNext(prev,an); if(!(nx>=AD_LO&&nx<=AD_HI)) fail("Faktor außerhalb 0,85–1,15",d+" "+nx); if(Math.abs(nx-prev)>AD_STEP+1e-9) fail("Wochenschritt über 5 %",d); if(!an.ok&&nx!==prev) fail("Faktor ändert sich ohne Daten",d); prev=nx; }
  // Mit Faktor gelten alle Sicherheitsregeln weiter
  state.adapt={ratio:prev}; const t=targets(), p=state.profile, bmiv=p.weight/((p.height/100)**2);
  if(![t.kcal,t.protein,t.carbs,t.fat].every(x=>Number.isFinite(x)&&x>=0)) fail("Ungültiger Richtwert mit Faktor",d);
  if(t.kcal<Math.min(p.sex==="m"?1500:1200, Math.round(tdeeFormula(p)*adaptRatio()/10)*10)-10) fail("Unter Mindest-Kalorien mit Faktor",d);
  if(p.goal==="lose"&&bmiv<18.5){ const g=p.goal; p.goal="energy"; const k=targets().kcal; p.goal=g; if(t.kcal<k) fail("Defizit bei Untergewicht mit Faktor",d); }
  // Ausschalten → reine Formel
  p.adaptive=false; const off=targets().kcal; state.adapt=null; p.adaptive=true; const fo=targets().kcal; if(off!==fo) fail("Ausgeschaltet nicht reine Formel",d);
 }
 // Wochen-Check: nur einmal pro Woche, speichert sauber
 newState(); n++;
 if(!adaptCheck()) fail("Erster Check läuft nicht","");
 if(adaptCheck()) fail("Check läuft zweimal in einer Woche","");
 if(!state.adapt||state.adapt.week!==weekStart(T0)||state.adapt.ratio!==1) fail("Check speichert falsch",JSON.stringify(state.adapt));
 state.profile.adaptive=false; state.adapt.week="2000-01-03"; if(adaptCheck()) fail("Check läuft trotz Aus","");
 // Kaputte Daten dürfen nichts kaputt machen
 newState(); state.days[addDays(T0,-2)]={meals:null}; state.days[addDays(T0,-3)]={meals:[null,{id:"weg",portion:100},{id:"skyr",portion:"x"}]};
 state.weights=[{date:addDays(T0,-1),kg:"abc"},null,{date:"kaputt",kg:70},{date:addDays(T0,-1),kg:-5}];
 try{ const a=adaptAnalyze(); if(a.ok) fail("Kaputte Daten ergeben ok",""); adaptCheck(); detailsSheet(); adaptNote(); }catch(e){ fail("Absturz bei kaputten Daten",String(e)); }
 // Alle Wiegungen am selben Tag → Spanne 0 → nicht ok
 newState(); for(let i=0;i<20;i++){ state.weights.push({date:addDays(T0,-1),kg:80}); state.days[addDays(T0,-i-1)]={...blankDay(),meals:[{uid:uid(),id:"skyr",portion:3000,slot:"lunch"}]}; }
 if(adaptAnalyze().ok) fail("Gleicher Tag ergibt ok","");
 // Import mit kaputtem Faktor wird bereinigt
 for(const bad of ['"x"','{"ratio":"abc"}','{"ratio":null}','5']){ const d=checkImport('{"app":"Life Maxxing","data":{"profile":{},"adapt":'+bad+'}}'); n++; if(d&&d.adapt) fail("Kaputter Faktor nach Import",bad); }
 const ok=checkImport('{"app":"Life Maxxing","data":{"profile":{},"adapt":{"ratio":1.1,"week":"2026-01-05"}}}'); if(!ok||!ok.adapt||ok.adapt.ratio!==1.1) fail("Gültiger Faktor geht beim Import verloren","");
 state.adapt={ratio:5}; if(adaptRatio()!==1) fail("Faktor 5 wird benutzt",""); state.adapt={ratio:"1.1"}; if(adaptRatio()!==1.1) fail("Faktor als Text nicht gelesen","");
 return {n,F};
}"""

# ---------- 3) Tages-Score ----------
TAGESSCORE = r"""()=>{ F={}; let n=0; const pool=foods().filter(p=>!p.hidden).concat(FOODDB.ok?FOODDB.rows.slice(0,500).map(dbItem).filter(x=>!rMissing(x).length&&!rImplausible(x).length):[]);
 for(let it=0;it<20000;it++){ n++;
  newState(); state.profile.goal=rnd(["muscle","lose","skin","energy"]); state.customs=pool.filter(p=>String(p.id).startsWith("db-"));
  state.customs.push({id:"q-1",type:"custom",hidden:true,name:"Schnell",kcal:700,protein:0,carbs:0,fat:0});
  const d=day(), k=ri(0,8);
  for(let i=0;i<k;i++) d.meals.push({uid:uid(),id:Math.random()<.1?"q-1":rnd(pool).id,slot:rnd(SLOTS).id,portion:rnd([0,1,5,30,100,250,600])});
  const ds=dayScore(), real=d.meals.filter(m=>m.portion>0&&!String(m.id).startsWith("q-"));
  const row=dayScoreRow();
  if(!real.length){ if(ds) fail("Score ohne echte Lebensmittel",JSON.stringify(d.meals)); if(row) fail("Zeile ohne Lebensmittel sichtbar",""); continue; }
  if(!ds){ fail("Kein Score trotz Lebensmitteln",JSON.stringify(real)); continue; }
  if(!row||!row.includes(">"+ds.score+"<")) fail("Zeile fehlt oder falsche Zahl","");
  // Nachrechnen (unabhängig): Summe je Lebensmittel, Gewicht = max(20, kcal)
  const agg={}; real.forEach(m=>{ const p=foods().find(x=>x.id===m.id); const kc=line(p,m.portion).kcal; const a=agg[m.id]||(agg[m.id]={s:scored(p).score,k:0,w:0}); a.k+=kc; a.w+=Math.max(20,kc); });
  const v=Object.values(agg), want=Math.round(v.reduce((a,x)=>a+x.s*x.w,0)/v.reduce((a,x)=>a+x.w,0));
  if(ds.score!==want) fail("Rechenfehler im Tages-Score",`${ds.score} statt ${want}`);
  if(!(ds.score>=0&&ds.score<=100)) fail("Score außerhalb 0–100",ds.score);
  const mn=Math.min(...v.map(x=>x.s)), mx=Math.max(...v.map(x=>x.s));
  if(ds.score<mn||ds.score>mx) fail("Score liegt nicht zwischen bestem und schlechtestem Lebensmittel",`${ds.score} [${mn},${mx}]`);
  if(v.length===1&&ds.score!==v[0].s) fail("Ein Lebensmittel: Score ungleich seinem Score","");
  if(ds.best.score!==mx) fail("Top ist nicht das beste","");
  if(ds.worst&&ds.worst.score!==mn) fail("Schwächste Wahl ist nicht die schlechteste","");
  if(ds.worst&&ds.worst.p.id===ds.best.p.id) fail("Top und Schwächste gleich","");
  if(/undefined|NaN/.test(row+dayScoreSheet())) fail("undefined/NaN in Tages-Score","");
 }
 // Leerer und fremder Tag
 newState(); if(dayScore()!==null||dayScoreRow()!=="") fail("Leerer Tag zeigt Score",""); n++;
 if(dayScore("1999-01-01")!==null) fail("Unbekannter Tag zeigt Score","");
 if(state.days["1999-01-01"]) fail("dayScore legt leere Tage an","");
 return {n,F};
}"""

# ---------- 4) Erinnerungen ----------
ERINNERUNGEN = r"""async ()=>{ F={}; let n=0; const T0=todayIso();
 // Uhrzeiten
 [["23:30",30,"00:00"],["00:00",-30,"23:30"],["08:00",30,"08:30"],["12:15",-30,"11:45"]].forEach(([a,d,w])=>{ n++; const r=remHHMM(remMin(a)+d); if(r!==w) fail("Uhrzeit falsch",`${a}${d}→${r}`); });
 newState(); state.profile.rem={essen:true,t:{breakfast:"25:00",lunch:"abc",dinner:null,wiegen:"07:3",sups:"09:00"}};
 const c=remCfg(); if(c.t.breakfast!=="08:00"||c.t.lunch!=="12:30"||c.t.dinner!=="19:00"||c.t.wiegen!=="07:30") fail("Kaputte Uhrzeiten nicht bereinigt",JSON.stringify(c.t));
 state.profile.rem="kaputt"; try{ remCfg(); remSheet(); remSubTxt(); }catch(e){ fail("Absturz bei kaputten Einstellungen",String(e)); }
 // Nur wenn offen
 for(let it=0;it<5000;it++){ n++;
  newState(); state.stack=rnd([[],["crea"],["crea","d3"]]); state.profile.waterTarget=ri(4,14);
  state.profile.rem={essen:Math.random()<.7,wasser:Math.random()<.7,wiegen:Math.random()<.7,sups:Math.random()<.7};
  const d=day(); SLOTS.forEach(s=>{ if(Math.random()<.5) d.meals.push({uid:uid(),id:"skyr",slot:s.id,portion:100}); });
  d.water=ri(0,14); if(Math.random()<.5) state.weights.push({date:T0,kg:80}); state.stack.forEach(id=>{ if(Math.random()<.5) d.taken[id]=1; });
  const L=remList(T0), cf=remCfg();
  L.forEach(r=>{
   if(r.id.startsWith("m-")){ const has=d.meals.some(m=>m.slot===r.id.slice(2)); if(r.open===has) fail("Essen-Erinnerung falsch",r.id); }
   if(r.id.startsWith("w-")){ const h=+r.id.slice(2), want=Math.floor(state.profile.waterTarget*(h-8)/12); if(r.open!==(d.water<want)) fail("Wasser-Erinnerung falsch",`${h} ${d.water}/${want}`); }
   if(r.id==="g"&&r.open===state.weights.some(w=>w.date===T0)) fail("Wiegen-Erinnerung falsch","");
   if(r.id==="s"&&r.open!==state.stack.some(id=>!d.taken[id])) fail("Supplement-Erinnerung falsch","");
   if(!r.title||!r.body&&r.id!=="s"||/undefined|NaN/.test(r.title+r.body)) fail("Erinnerung ohne Text",r.id);
  });
  if(!cf.essen&&L.some(r=>r.id.startsWith("m-"))) fail("Ausgeschaltet trotzdem da","essen");
  if(!cf.wasser&&L.some(r=>r.id.startsWith("w-"))) fail("Ausgeschaltet trotzdem da","wasser");
  if(!state.stack.length&&L.some(r=>r.id==="s")) fail("Supplements ohne Stack","");
  if(state.days[addDays(T0,1)]) fail("remList legt Tage an","");
  remList(addDays(T0,3)); if(state.days[addDays(T0,3)]) fail("remList legt künftige Tage an","");
 }
 // Zeitfenster: höchstens 60 Minuten nach der Uhrzeit, nicht doppelt
 newState(); state.profile.rem={essen:true,wasser:false,wiegen:false,sups:false}; localStorage.removeItem(REM_FIRED);
 const at=(h,m)=>{ const x=new Date(); x.setHours(h,m,0,0); return x; };
 if(remDue(at(7,59)).length) fail("Zu früh fällig",""); if(remDue(at(8,0)).map(r=>r.id).join()!=="m-breakfast") fail("Pünktlich nicht fällig",JSON.stringify(remDue(at(8,0))));
 if(!remDue(at(8,59)).length) fail("Nach 59 Min. nicht mehr fällig",""); if(remDue(at(9,0)).length) fail("Nach 60 Min. noch fällig","");
 remMark("m-breakfast"); if(remDue(at(8,30)).length) fail("Zweimal am Tag","");
 day().meals.push({uid:uid(),id:"skyr",slot:"lunch",portion:100}); if(remDue(at(12,40)).length) fail("Mittag trotz Eintrag","");
 localStorage.removeItem(REM_FIRED); n+=6;
 // Store-App: Planung mit nachgebautem Plugin
 const mk=()=>{ const M={pend:[{id:42,title:"fremd"},{id:7003,title:"alt"}],sched:[],canceled:[],
   getPending:async()=>({notifications:M.pend.slice()}), cancel:async o=>{ M.canceled.push(...o.notifications.map(x=>x.id)); M.pend=M.pend.filter(p=>!o.notifications.some(x=>x.id===p.id)); },
   schedule:async o=>{ M.sched=o.notifications; M.pend.push(...o.notifications); }, requestPermissions:async()=>({display:"granted"}), addListener:()=>{} }; return M; };
 const keepCap=window.Capacitor;
 for(let it=0;it<300;it++){ n++;
  const M=mk(); window.Capacitor={isNativePlatform:()=>true,Plugins:{LocalNotifications:M}};
  newState(); state.stack=rnd([[],["crea"]]); state.profile.rem={essen:Math.random()<.8,wasser:Math.random()<.8,wiegen:Math.random()<.8,sups:Math.random()<.8};
  if(Math.random()<.5) day().meals.push({uid:uid(),id:"skyr",slot:"dinner",portion:100});
  const ok=await remPlanNative(); if(!ok) fail("Planung schlägt fehl","");
  if(!M.canceled.includes(7003)||M.canceled.includes(42)) fail("Löscht falsche Mitteilungen",JSON.stringify(M.canceled));
  const now=Date.now(), ids=M.sched.map(x=>x.id);
  if(M.sched.length>60) fail("Mehr als 60 geplant",M.sched.length);
  if(new Set(ids).size!==ids.length) fail("Doppelte IDs","");
  if(M.sched.some(x=>!(x.schedule.at.getTime()>now))) fail("Mitteilung in der Vergangenheit","");
  if(M.sched.some(x=>x.id<REM_ID0||x.id>=REM_ID0+1000)) fail("ID außerhalb des Bereichs","");
  if(M.sched.some(x=>!x.title||/undefined|NaN/.test(x.title+x.body))) fail("Mitteilung ohne Text","");
  const t=parseIso(T0).getTime()+864e5;
  if(day().meals.some(m=>m.slot==="dinner")&&M.sched.some(x=>x.schedule.at.getTime()<t&&x.title==="Abendessen eintragen")) fail("Heute erledigt, trotzdem geplant","");
  if(!remAny()&&M.sched.length) fail("Alles aus, trotzdem geplant","");
 }
 window.Capacitor=keepCap;
 return {n,F};
}"""

# ---------- 4b) Durchsicht Nov 2026: Daten ohne Schätzung, Bewertung ohne Ausreißer, Training bleibt erhalten ----------
DURCHSICHT = r"""async ()=>{ F={}; let n=0; newState(); state.coach.answers={};
 const G=["muscle","lose","skin","energy"], base=nm=>BASE_FOODS.find(z=>z.name===nm);
 // Naturbelassenes Obst darf nie wie Limo bewertet werden (früher: Banane 15)
 for(const nm of ["Banane","Apfel","Orange","Erdbeeren","Mango","Blaubeeren"]) for(const g of G){ n++; const a=scoreFood(base(nm),g).score, c=scoreFood(base("Cola"),g).score;
  if(!(a>=45&&a>c+25)) fail("Obst zu schlecht bewertet",`${nm} (${g}) ${a}, Cola ${c}`); }
 // Käse: 1,9 g und 2,0 g Salz dürfen keinen Sprung machen
 const kaese=sa=>({id:"t-k"+sa,type:"custom",src:"off",name:"Gouda Holland mittelalt",brand:"Test",kcal:400,protein:25,carbs:0,fat:33,sugar:0,fiber:0,salt:sa,sat:22,nova:4,processed:true});
 for(const g of G){ n++; const d=Math.abs(scoreFood(kaese(1.9),g).score-scoreFood(kaese(2.0),g).score); if(d>4) fail("Käse springt bei 2 g Salz",g+" "+d); }
 // Marke „River Valley“ (Obstkonserven) ist keine Limo-Marke
 n++; if(brandCat({brand:"River Valley"})==="softdrink"||brandCat({brand:"Fritz Mühlenbäckerei"})==="softdrink"||brandCat({brand:"River"})!=="softdrink"||brandCat({brand:"Lindt & Sprüngli"})!=="sweets") fail("Marken-Erkennung falsch","");
 // Datenbank: keine Zeile ohne Protein/Kohlenhydrate/Fett, nichts mit unmöglich wenigen Kalorien
 if(FOODDB.ok){ n++; const bad=FOODDB.rows.filter(x=>x[4]==null||x[5]==null||x[6]==null); if(bad.length) fail("Produkt ohne Protein/KH/Fett in der Liste",bad[0][1]);
  const low=FOODDB.rows.filter(x=>x[3]<0.5*(x[4]*4+x[6]*9)-5); if(low.length) fail("Unmöglich wenige Kalorien in der Liste",low[0][1]+" "+low[0][3]); }
 // Eigenes Lebensmittel: ohne Zucker/Salz kein Score, mit beidem ein Score; alte Einträge (Zucker 0 als Platzhalter) werden „unbekannt“
 const own=o=>Object.assign({id:"c-t"+uid(),type:"custom",v:2,name:"Testkuchen",brand:"Eigen",kcal:400,protein:5,carbs:55,fat:18,processed:false},o);
 n++; if(scoreFood(own({}),"energy").score!==null) fail("Eigenes Lebensmittel ohne Zucker hat Score","");
 n++; if(scoreFood(own({sugar:30}),"energy").score!==null) fail("Eigenes Lebensmittel ohne Salz hat Score","");
 n++; const so=scoreFood(own({sugar:30,salt:0.4}),"energy").score; if(!Number.isFinite(so)) fail("Eigenes Lebensmittel mit Zucker+Salz ohne Score",String(so));
 n++; const alt=normalize({profile:{},customs:[{id:"c-alt",type:"custom",name:"Alt",kcal:300,protein:5,carbs:50,fat:9,sugar:0,processed:false},{id:"c-neu",type:"custom",v:2,name:"Neu",kcal:300,protein:5,carbs:50,fat:9,sugar:0,salt:0.1}]});
 if(alt.customs[0].sugar!==undefined||alt.customs[1].sugar!==0) fail("Alte eigene Lebensmittel falsch umgestellt",JSON.stringify(alt.customs));
 // Barcode-Abfrage: fehlende Angaben werden nie zu 0
 const of=window.fetch, mk=nu=>async()=>({ok:true,json:async()=>({status:1,product:{product_name:"X",brands:"B",nutriments:nu}})});
 try{
  window.fetch=mk({"energy-kcal_100g":100,"carbohydrates_100g":20,"fat_100g":1}); n++; if(await offLookup("12345678")!==null) fail("Barcode ohne Protein übernommen",""); if(!offPart||offPart["c-kcal"]!=="100"||offPart["c-p"]!=="") fail("Unvollständiges Produkt füllt das Formular nicht vor",JSON.stringify(offPart));
  window.fetch=mk({"energy-kcal_100g":0,"proteins_100g":0,"carbohydrates_100g":0,"fat_100g":0}); n++; const z=await offLookup("12345678"); if(!z||z.kcal!==0) fail("0-kcal-Getränk nicht gefunden","");
  window.fetch=mk({"energy-kcal_100g":1,"proteins_100g":20,"carbohydrates_100g":5,"fat_100g":3}); n++; if(await offLookup("12345678")!==null) fail("Unmögliche Kalorien übernommen","");
  window.fetch=mk({"energy-kcal_100g":66,"proteins_100g":4,"carbohydrates_100g":5,"fat_100g":3.5}); n++; const o=await offLookup("12345678"); if(!o||o.kcal!==66||o.sugar!==undefined||o.salt!==undefined||o.warn) fail("Normales Produkt falsch übernommen",JSON.stringify(o));
 } finally { window.fetch=of; }
 // Laufendes Training: wird gesichert, kommt nach Neustart zurück, alte/kaputte Stände werden verworfen
 const keepW=ui.workout, keepL=localStorage.getItem(LIVE_KEY);
 try{
  ui.workout={name:"Test",t0:Date.now()-60000,routineId:null,exercises:[{id:"bp",sets:[{kg:42.5,reps:6,done:true},{kg:40,reps:6,done:false}]}]}; liveSave();
  ui.workout=null; liveRestore(); stopTick(); n++;
  if(!ui.workout||ui.workout.exercises[0].sets[0].kg!==42.5||ui.workout.exercises[0].sets[0].done!==true||ui.workout.exercises[0].sets[1].done!==false) fail("Training kommt nicht zurück",JSON.stringify(ui.workout));
  ui.workout=null; localStorage.setItem(LIVE_KEY,JSON.stringify({name:"x",t0:Date.now()-13*3600e3,exercises:[]})); liveRestore(); stopTick(); n++; if(ui.workout||localStorage.getItem(LIVE_KEY)) fail("Altes Training nicht verworfen","");
  localStorage.setItem(LIVE_KEY,"kaputt{"); liveRestore(); stopTick(); n++; if(ui.workout||localStorage.getItem(LIVE_KEY)) fail("Kaputter Stand nicht verworfen","");
  localStorage.setItem(LIVE_KEY,JSON.stringify({name:"<b>x</b>",t0:Date.now()-5000,exercises:[{id:"a\"><img>",sets:[{kg:"x",reps:-3,done:1}]}]})); liveRestore(); stopTick(); n++;
  if(!ui.workout||/[<>"]/.test(ui.workout.name+ui.workout.exercises[0].id)||ui.workout.exercises[0].sets[0].kg!==0||ui.workout.exercises[0].sets[0].reps!==0) fail("Stand nicht bereinigt",JSON.stringify(ui.workout));
 } finally { ui.workout=keepW; liveLast=null; if(keepL==null) localStorage.removeItem(LIVE_KEY); else localStorage.setItem(LIVE_KEY,keepL); }
 // Wasser- und Schrittziel folgen Gewicht und Ziel, außer sie wurden von Hand gesetzt
 newState(); state.obDone=true; state.profile.stepAuto=true; autoGoals(); n++;
 if(state.profile.waterTarget!==waterGoal()||state.profile.stepGoal!==stepGoalFor()) fail("Ziele folgen nicht","");
 state.profile.waterManual=true; state.profile.waterTarget=5; state.profile.stepAuto=false; state.profile.stepGoal=6000; state.profile.weight=130; autoGoals(); n++;
 if(state.profile.waterTarget!==5||state.profile.stepGoal!==6000) fail("Eigene Ziele überschrieben","");
 return {n,F};
}"""

# ---------- 4c) Coach „Aus deinen Einträgen“ und Hautanalyse: jede gezeigte Zahl wird unabhängig nachgerechnet ----------
EINTRAEGE = r"""()=>{ F={}; let n=0; const T0=todayIso(), pool=BASE_FOODS.filter(f=>f.type==="food"||!f.type).slice(0,120);
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length, r1=v=>Math.round(v*10)/10;
 const fill=()=>{ const a={}; for(const ar of ["haut","schlaf","aussehen","gesundheit"]){ const x={}; a[ar]=x; for(const q of coachQuiz(ar)){ if(q.skip&&q.skip(x)) continue; x[q.k]=q.multi?[rnd(q.opts.filter(o=>o!==q.none))]:rnd(q.opts); } } return a; };
 for(let it=0;it<1500;it++){ n++;
  newState(); state.obDone=true; state.profile.goal=rnd(["muscle","lose","skin","energy"]); state.profile.waterTarget=ri(6,12); state.profile.stepGoal=rnd([6000,8000,10000,12000]);
  const span=ri(0,45), pS=Math.random(), pW=Math.random(), pSt=Math.random(), pM=Math.random(), pSk=Math.random();
  for(let i=0;i<=span;i++){ const s=addDays(T0,-i); if(Math.random()<.15) continue; const d=day(s);
   if(Math.random()<pS) d.sleep=rnd([0,4.5,5,5.5,6,6.5,7,7.5,8,9]); if(Math.random()<pW) d.water=ri(0,12); if(Math.random()<pSt) d.steps=ri(0,16000); if(Math.random()<pSk) d.skin=ri(1,10);
   if(Math.random()<pM){ const k=ri(1,6); for(let j=0;j<k;j++) d.meals.push({uid:uid(),id:rnd(pool).id,slot:rnd(SLOTS).id,portion:rnd([0,30,100,250,500])}); } }
  const nW=ri(0,14); for(let j=0;j<nW;j++) state.workouts.push({id:uid(),date:addDays(T0,-ri(0,40)),name:"T",min:30,seconds:1800,volume:0,sets:0,exercises:[]});
  state.workouts.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  state.coach.answers=fill();
  const keys0=Object.keys(state.days).length, c=coachData();
  if(Object.keys(state.days).length!==keys0) fail("coachData legt Tage an","");
  // Unabhängig nachrechnen
  const D=[]; for(let i=1;i<=14;i++) D.push(addDays(T0,-i)); const SD=[T0].concat(D.slice(0,13)), g=s=>state.days[s];
  const sl=SD.map(s=>g(s)&&g(s).sleep).filter(v=>v!=null&&v>0), wa=D.map(s=>g(s)&&g(s).water).filter(v=>v>0), st=D.map(s=>g(s)&&g(s).steps).filter(v=>v>0);
  const chk=(k,list,val,raw)=>{ if(list.length<5){ if(c[k]) fail("Wert trotz weniger als 5 Einträgen",k+" "+list.length); return; } if(!c[k]) return fail("Wert fehlt trotz genug Einträgen",k); const halb=raw!=null&&Math.abs(raw%1-.5)<1e-6&&Math.abs(c[k].v-raw)<.51;   /* genau auf ,5: Auf- und Abrunden ist beides richtig */ if(c[k].n!==list.length||Math.abs(c[k].v-val)>1e-9&&!halb) fail("Durchschnitt falsch",`${k}: ${c[k].v} statt ${val}`); };
  chk("sleep",sl,sl.length?r1(avg(sl)):0); chk("water",wa,wa.length?r1(avg(wa)):0); chk("steps",st,st.length?Math.round(avg(st)):0);
  if(c.sleep&&c.sleep.short!==sl.filter(v=>v<7).length) fail("Anzahl kurzer Nächte falsch","");
  const kG=targets().kcal, sum=(s,f)=>g(s).meals.reduce((a,m)=>{ const p=foods().find(x=>x.id===m.id); return p?a+(f==="kcal"?Math.round(p.kcal*m.portion/100):+((p.protein||0)*m.portion/100).toFixed(1)):a; },0);
  // voll = mind. 2 Einträge und (60 % des Richtwerts ODER Frühstück, Mittag und Abend eingetragen)
  const full=D.filter(s=>{ const d=g(s); if(!d||d.meals.filter(m=>m.portion>0).length<2) return false; if(sum(s,"kcal")>=kG*0.6) return true; const sl=new Set(d.meals.filter(m=>m.portion>0).map(m=>m.slot)); return sl.has("breakfast")&&sl.has("lunch")&&sl.has("dinner"); });
  chk("protein",full,full.length?Math.round(avg(full.map(s=>sum(s,"protein")))):0,full.length?avg(full.map(s=>sum(s,"protein"))):null); chk("kcal",full,full.length?Math.round(avg(full.map(s=>sum(s,"kcal")))):0,full.length?avg(full.map(s=>sum(s,"kcal"))):null);
  const used=Object.keys(state.days).filter(s=>{ const d=g(s); return d.meals.length||d.water>0||d.steps>0||d.sleep!=null||d.skin!=null; }).concat(state.workouts.map(w=>w.date)).sort()[0];
  const w0=addDays(T0,-27), tn=new Set(state.workouts.filter(w=>w.date>=w0&&w.date<=T0).map(w=>w.date)).size;
  // ab 4 Wochen Nutzung über 4 Wochen, ab 2 Wochen über 2 Wochen, vorher gar nicht
  const w14=addDays(T0,-13), tn2=new Set(state.workouts.filter(w=>w.date>=w14&&w.date<=T0).map(w=>w.date)).size;
  if(!state.workouts.length){ if(c.train) fail("Training gezeigt, obwohl nie trainiert wurde",""); }
  else if(used&&used<=w0){ if(!c.train||c.train.n!==tn||c.train.v!==r1(tn/4)) fail("Trainingstage falsch",JSON.stringify(c.train)+" "+tn); }
  else if(used&&used<=w14){ if(!c.train||c.train.n!==tn2||c.train.v!==r1(tn2/2)) fail("Trainingstage (2 Wochen) falsch",JSON.stringify(c.train)+" "+tn2); }
  else if(c.train) fail("Training gezeigt, obwohl die App noch keine 2 Wochen genutzt wird","");
  const sk=(a,b)=>{ const l=[]; for(let i=a;i<=b;i++){ const d=g(addDays(T0,-i)); if(d&&d.skin) l.push(d.skin); } return l; }, s1=sk(0,6), s2=sk(7,13);
  if(s1.length>=4&&s2.length>=4){ if(!c.skin||c.skin.v!==r1(avg(s1))||c.skin.prev!==r1(avg(s2))) fail("Hautbild-Durchschnitt falsch",""); } else if(c.skin) fail("Hautbild gezeigt trotz zu wenig Bewertungen","");
  // Anzeige und Tipps: keine kaputten Zahlen, Text passt zu den Daten
  const A=state.coach.answers;
  for(const ar of ["haut","schlaf","aussehen","gesundheit"]){ let adv, h; try{ adv=coachAdvice(ar); h=coachFactsHtml(ar)+areaSheet(ar); }catch(e){ fail("Absturz im Coach ("+ar+")",e.message); continue; }
   if(/undefined|NaN|null|Infinity/.test(h)) fail("Kaputte Zahl im Coach",ar);
   const txt=JSON.stringify(adv.items);
   // Bett-Tipp, wenn der Schnitt unter 7 h liegt ODER mindestens die Hälfte der Nächte kurz war
   if(ar==="schlaf"){ const bed=/Um \d+:\d+ ins Bett/.test(txt), m=txt.match(/Dein Schnitt: ([\d.,]+) h, (\d+) von (\d+) Nächten unter 7 h/);
    if(c.sleep){ const want=c.sleep.v<7||c.sleep.short>=c.sleep.n*0.5; if(bed!==want) fail("Schlaf-Tipp passt nicht zum eingetragenen Schlaf",c.sleep.v+" "+bed); if(bed&&(!m||m[1]!==de(c.sleep.v,1)||+m[2]!==c.sleep.short||+m[3]!==c.sleep.n)) fail("Schlaf-Zahl im Tipp falsch",txt.slice(0,160)); }
    else { if(m) fail("Schlaf-Schnitt ohne Daten",""); if(bed!==(A.schlaf.stunden==="Unter 6"||A.schlaf.stunden==="6–7")) fail("Schlaf-Tipp passt nicht zur Antwort",""); } }
   if(ar==="gesundheit"){ const m=txt.match(/Dein Schnitt: ([\d.,]+) von (\d+) Gläsern/); if(m&&(!c.water||m[1]!==de(c.water.v,1)||+m[2]!==state.profile.waterTarget||!(c.water.v<state.profile.waterTarget*0.75))) fail("Wasser-Zahl im Tipp falsch",txt.slice(0,200));
    const mp=txt.match(/Dein Schnitt: (\d+) g an (\d+) eingetragenen Tagen/); if(mp&&(!c.protein||+mp[1]!==c.protein.v||+mp[2]!==c.protein.n||!(c.protein.v<targets().protein*0.8))) fail("Protein-Zahl im Tipp falsch",""); }
   if(ar==="aussehen"){ if(/Dein Schnitt: [\d.]+ Schritte/.test(txt)&&!c.steps) fail("Schritte ohne Daten",""); if(/Bei dir zuletzt/.test(txt)&&!c.train) fail("Training ohne Daten",""); if(/Dein Schnitt: [\d.]+ kcal/.test(txt)&&!c.kcal) fail("Kalorien ohne Daten",""); }
  }
  { const th=JSON.stringify(coachAdvice("haare").items), mh=th.match(/Dein Schnitt: (\d+) g, Ziel (\d+) g/);
    // Haare: einzige erlaubte Zahl ist der eigene Protein-Schnitt – nur mit Daten, richtig und nur wenn das Ziel nicht erreicht ist
    if(mh&&(!c.protein||+mh[1]!==c.protein.v||+mh[2]!==targets().protein||!(c.protein.v<targets().protein*0.9))) fail("Haare: Protein-Zahl falsch",th.slice(0,120));
    if(/Bei dir zuletzt|In deinen Einträgen/.test(th)||/Dein Schnitt/.test(th.replace(/Dein Schnitt: \d+ g, Ziel \d+ g/g,""))) fail("Haare: Zahl ohne Datengrundlage",""); }
 }
 // Ohne Einträge: keine Kacheln, keine „Dein Schnitt“-Sätze (alles wie vorher)
 newState(); state.coach.answers=fill(); n++;
 for(const ar of ["haut","schlaf","aussehen","gesundheit","haare"]){ if(coachFactsHtml(ar)!=="") fail("Kacheln ohne Einträge",ar); if(/Dein Schnitt|Bei dir zuletzt|In deinen Einträgen/.test(JSON.stringify(coachAdvice(ar).items))) fail("Persönliche Zahl ohne Einträge",ar); }
 // Hautanalyse: Durchschnitte, Vergleichs-Status und der Coach-Tipp müssen zu den Rohdaten passen
 let shown=0;
 for(let it=0;it<120;it++){ n++;
  newState(); state.obDone=true; state.coach.answers=fill(); state.coach.answers.haut={bild:"Normal",stoert:["Unreinheiten"],art:"Entzündete Pickel",sonne:"Täglich",empf:"Nein"};
  const days=ri(10,45), eff=it%3===0?0:-ri(2,3), cola=BASE_FOODS.find(f=>f.name==="Cola"), base=["Haferflocken","Hähnchenbrust (roh)","Reis gekocht"].map(x=>BASE_FOODS.find(f=>f.name===x));
  for(let i=days;i>=0;i--){ const s=addDays(T0,-i), d=day(s), sweet=Math.random()<.35; d._sw=sweet;
   d.meals=base.map(p=>({uid:uid(),id:p.id,slot:"lunch",portion:300})); if(sweet) d.meals.push({uid:uid(),id:cola.id,slot:"snack",portion:1000});
   d.sleep=rnd([6,6.5,7,7.5,8]); d.water=ri(3,10); const y=state.days[addDays(s,-1)];
   d.skin=Math.max(1,Math.min(10,Math.round(6.5+(y&&y._sw?eff:0)+(Math.random()*2-1)))); }
  let ins, info; try{ ins=skinInsights(); info=skinInfo(); }catch(e){ fail("Absturz in der Hautanalyse",e.message); continue; }
  if(ins.length&&info.flat) fail("Auffälligkeit trotz gleichbleibender Bewertung","");
  for(const cv of (info.cov||[])){ if(cv.ok!==(cv.ones>=3&&cv.zeros>=3&&cv.ones+cv.zeros>=7)) fail("Vergleichs-Status falsch",JSON.stringify(cv)); }
  const all=skinDays(), sugarDay=s=>{ const i=skinDayInfo(addDays(s,-1)); return i&&i.sugar!=null?i.sugar:null; };
  for(const x of ins){ if(Math.sign(x.diff)!==x.f.dir||Math.sign(skinDiff(x))!==x.f.dir) fail("Falsche Richtung","");
   if((x.m1!=null)!==(ins.length===1)) fail("Durchschnitte nur bei genau einer Auffälligkeit","");
   if(x.m1!=null&&Math.abs((x.m1-x.m0)-x.diff)>0.11) fail("Durchschnitte passen nicht zur Differenz",`${x.m1} ${x.m0} ${x.diff}`);
   const c=(info.cov||[]).find(q=>q.id===x.f.id); if(c&&!c.ok) fail("Auffälligkeit ohne genug Vergleichstage",x.f.id);
   if(x.f.id==="sugar"&&x.m1!=null){ shown++; const thr=+x.f.sub.match(/\d+/)[0], a=[], b=[]; all.forEach(s=>{ const q=sugarDay(s); if(q==null) return; (q>=thr?a:b).push(state.days[s].skin); });
    if(r1(avg(a))!==x.m1||r1(avg(b))!==x.m0||a.length!==x.n) fail("Hautbild-Durchschnitt stimmt nicht mit den Rohdaten",`${r1(avg(a))}/${x.m1} ${r1(avg(b))}/${x.m0} ${a.length}/${x.n}`); } }
  const h=skinCard(); if(/undefined|NaN|null|Infinity/.test(h)) fail("Kaputte Zahl in der Hautanalyse","");
  const neg=ins.filter(x=>x.diff<0)[0], tips=JSON.stringify(foodTips("haut",state.coach.answers.haut)), m=tips.match(/um ([\d.,]+) Punkte niedriger/);
  if(!!m!==!!neg) fail("Coach-Hauttipp passt nicht zur Analyse",String(!!neg));
  if(m&&m[1]!==de(Math.abs(skinDiff(neg)),1)) fail("Coach nennt andere Zahl als die Hautanalyse",m[1]);
  if(m&&neg.m1!=null&&!h.includes("−"+de(Math.abs(skinDiff(neg)),1))) fail("Karte zeigt andere Zahl","");
 }
 if(shown<10) fail("Prüfung hat zu wenige Auffälligkeiten gesehen",String(shown));
 return {n,F};
}"""

# ---------- 5) Klick-Test wie ein Mensch ----------
def klicktest(b):
    probleme = []
    # Jeder Durchlauf in einer anderen Zeitzone und zu einer anderen Uhrzeit (auch kurz vor/nach Mitternacht und Zeitumstellung),
    # damit nichts davon abhängt, wann und wo die Prüfung läuft
    LAEUFE = [("de","light","Europe/Berlin","2026-11-05T00:05:00+01:00"),("de","dark","UTC","2026-11-05T19:18:00Z"),
              ("en","light","America/Los_Angeles","2026-11-05T07:59:00-08:00"),("en","dark","Asia/Tokyo","2026-11-08T23:58:00+09:00"),
              ("fr","light","Pacific/Kiritimati","2026-11-09T12:30:00+14:00"),("fr","dark","Europe/Berlin","2026-03-29T03:10:00+02:00"),
              ("de","light","Pacific/Pago_Pago","2026-12-31T23:59:00-11:00"),("de","dark","Europe/Berlin",None)]
    for lang, theme, tz, zeit in LAEUFE:
        if True:
            ctx = b.new_context(locale="de-DE", viewport={"width": 390, "height": 844}, timezone_id=tz)
            ctx.grant_permissions(["notifications"], origin=URL.split("/index")[0])
            pg = ctx.new_page(); errs = []
            if os.environ.get("TEST_SLOW"):   # langsamen Rechner nachstellen
                ctx.new_cdp_session(pg).send("Emulation.setCPUThrottlingRate", {"rate": float(os.environ["TEST_SLOW"])})
            if zeit: pg.clock.set_fixed_time(zeit)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append("console: " + m.text) if m.type == "error" else None)
            pg.goto(URL); pg.wait_for_timeout(400)
            pg.evaluate(f"()=>{{ seedDemo(); state.profile.termsOk=TERMS_V; state.profile.lang='{lang}'; state.profile.theme='{theme}'; save(); }}")
            pg.reload(); pg.wait_for_timeout(600)
            def ev(js): return pg.evaluate("()=>{" + js + "}")
            def click(sel):
                el = pg.locator(sel).first
                if el.count() == 0: probleme.append(f"[{lang}/{theme}/{tz}/{zeit}] nicht gefunden: {sel}"); return False
                el.click(); pg.wait_for_timeout(120); return True
            def check(cond, msg):
                if not cond: probleme.append(f"[{lang}/{theme}/{tz}/{zeit}] {msg}")
            # Tagebuch: ohne Einträge heute kein Tages-Score
            check(pg.locator(".dsrow[data-type=dayscore]").count() == 0, "Tages-Score sichtbar ohne Einträge")
            # Frühstück: Plus → Vorschläge → + mit letzter Menge
            click('[data-type="scan"][data-slot="breakfast"]')
            check(pg.locator('[data-act="sug-add"]').count() > 0, "keine Vorschläge im Plus-Blatt")
            check(pg.locator('.yrep').count() == 0, "„Wie gestern“ ist noch da")
            first = pg.locator('[data-act="sug-add"]').first.get_attribute("data-id")
            want = ev(f"return lastAmount('{first}','breakfast').portion")
            click('[data-act="sug-add"]')
            got = ev("const m=day().meals[day().meals.length-1]; return [m.id,m.portion,m.slot]")
            check(got == [first, want, "breakfast"], f"Vorschlag falsch eingetragen {got} statt {first},{want}")
            # Lebensmittel-Blatt übernimmt letzte Menge
            click('.yrow [data-act="open"][data-type="product"]')
            pid = ev("return ui.modal&&ui.modal.payload")
            la = ev(f"const a=lastAmount('{pid}','breakfast'); return a&&a.portion")
            if la: check(ev("return ui.portion") == la, "Blatt zeigt nicht die letzte Menge")
            # Favorit setzen (Stern), dann Reiter prüfen
            click('[data-act="fav"]'); check(ev(f"return favOn('{pid}')"), "Stern macht keinen Favoriten")
            check(pg.locator('.yfav.on').count() == 1, "Stern zeigt Favorit nicht an")
            click('[data-act="log-food"]')
            check(ev("return ui.modal&&ui.modal.type") == "scan" and pg.locator('input[data-act="query"]').input_value() == "", "Nach Hinzufügen aus der Suche nicht zurück zur leeren Suche")
            click('.yfoot [data-act="close"]')
            check(ev("return ui.modal") is None, "Fertig schließt die Suche nicht")
            # Jetzt Tages-Score sichtbar und Zahl richtig
            check(pg.locator(".dsrow[data-type=dayscore]").count() == 1, "Tages-Score fehlt nach Eintrag")
            if pg.locator(".dsrow[data-type=dayscore]").count():
                shown = pg.locator(".dsrow[data-type=dayscore] .score").inner_text().strip()
                check(shown == str(ev("return dayScore().score")), "Tages-Score Zahl falsch")
                click(".dsrow[data-type=dayscore]"); check(ev("return ui.modal&&ui.modal.type") == "dayscore", "Tages-Score-Blatt öffnet nicht")
                click('.sheet-card [data-act="close"]')
            # Filter im Plus-Blatt: Alle · Favoriten
            click('[data-type="scan"][data-slot="snack"]')
            check(pg.locator('[data-act="scan-tab"]').count() == 2, "Filter fehlen")
            check(pg.locator('[data-act="scan-tab"][data-v="alle"].on').count() == 1, "Alle ist nicht vorausgewählt")
            check(pg.locator('.yfilter .yf-n').inner_text().strip() == "1", "Favoriten-Zahl falsch")
            click('[data-act="scan-tab"][data-v="fav"]')
            check(pg.locator('[data-act="scan-tab"][data-v="fav"].on').count() == 1, "Favoriten-Filter nicht aktiv")
            check(pg.locator('#scan-results [data-act="sug-add"]').count() == 1 and pg.locator('#scan-results [data-act="sug-add"]').first.get_attribute("data-id") == pid, "Favoriten-Filter falsch")
            check(pg.locator('#scan-results [data-act="quick-add"]').count() > 0, "Unter den Favoriten fehlen alle Lebensmittel")
            n0 = ev("return day().meals.length"); click('#scan-results [data-act="sug-add"]')
            check(ev("return day().meals.length") == n0 + 1 and ev("return day().meals[day().meals.length-1].slot") == "snack", "+ bei Favoriten trägt nicht ein")
            click('#scan-results [data-act="quick-add"]')
            check(ev("return day().meals.length") == n0 + 2, "+ unter den Favoriten trägt nicht ein")
            pg.locator('input[data-act="query"]').fill("ba"); pg.wait_for_timeout(200)
            check(pg.locator('[data-act="scan-tab"]').count() == 0, "Filter bleiben beim Suchen")
            pg.locator('input[data-act="query"]').fill(""); pg.wait_for_timeout(200)
            check(pg.locator('[data-act="scan-tab"]').count() == 2 and pg.locator('[data-act="scan-tab"][data-v="fav"].on').count() == 1, "Filter nach dem Suchen falsch")
            # Favorit wieder entfernen → Hinweis, darunter weiter alle Lebensmittel
            click('#scan-results .ynm'); click('[data-act="fav"]'); click('[data-act="back-scan"]')
            check(pg.locator('.yfav-empty').count() == 1 and pg.locator('#scan-results [data-act="quick-add"]').count() > 0, "Leerer Favoriten-Filter falsch")
            click('[data-act="scan-tab"][data-v="alle"]')
            check(pg.locator('.yfav-empty').count() == 0, "Alle zeigt Favoriten-Hinweis")
            click('.sheet-card [data-act="close"]')
            click('[data-type="scan"][data-slot="snack"]')
            check(pg.locator('[data-act="scan-tab"][data-v="alle"].on').count() == 1, "Beim Öffnen nicht wieder auf Alle")
            click('.sheet-card [data-act="close"]')
            ev("state.favs=[]; save(); day().meals=day().meals.filter(m=>m.slot!=='snack'); save(); render();")
            # Alles löschen per Eintrag → Score verschwindet
            ev("day().meals=[]; save(); render();"); check(pg.locator(".dsrow[data-type=dayscore]").count() == 0, "Score bleibt nach Löschen")
            # Profil: Richtwert-Blatt, Schalter aus/an
            click('[data-act="tab"][data-v="profil"]')
            k0 = ev("return targets().kcal")
            click('[data-type="details"]'); click('[data-act="adapt-toggle"]')
            check(ev("return state.profile.adaptive") is False, "Bedarf lässt sich nicht ausschalten")
            click('[data-act="adapt-toggle"]'); check(ev("return state.profile.adaptive") is True, "Bedarf lässt sich nicht einschalten")
            check(ev("return targets().kcal") == k0, "Richtwert nach Aus/An verändert")
            click('.sheet-card [data-act="close"]')
            # Erinnerungen: alle an, Uhrzeit ändern, aus
            click('[data-type="rem"]')
            for k in ["essen", "wasser", "wiegen", "sups"]:
                click(f'[data-act="rem-tog"][data-k="{k}"]'); pg.wait_for_timeout(150)
                check(ev(f"return remCfg().{k}") is True, f"Erinnerung {k} geht nicht an")
            click('[data-act="rem-time"][data-k="breakfast"][data-d="30"]')
            check(ev("return remCfg().t.breakfast") == "08:30", "Uhrzeit + geht nicht")
            for _ in range(3): click('[data-act="rem-time"][data-k="breakfast"][data-d="-30"]')
            check(ev("return remCfg().t.breakfast") == "07:00", "Uhrzeit − geht nicht")
            click('[data-act="rem-tog"][data-k="wasser"]'); pg.wait_for_timeout(150)
            check(ev("return remCfg().wasser") is False, "Erinnerung geht nicht aus")
            # Mitteilung im Hintergrund wirklich zeigen (Browser-Weg)
            # Nur Frühstück offen (Mittag/Abend eingetragen, Rest aus), damit das Ergebnis nicht von der Uhrzeit abhängt
            n_shown = ev("let c=0; const o=remShow; remShow=r=>{c++;}; localStorage.removeItem(REM_FIRED); const d=new Date(), c0=remCfg(); c0.t.breakfast=remHHMM(d.getHours()*60+d.getMinutes()); Object.assign(c0,{essen:true,wasser:false,wiegen:false,sups:false}); remSave(c0); day().meals=day().meals.filter(m=>m.slot!=='breakfast'); ['lunch','dinner'].forEach(sl=>day().meals.push({uid:uid(),id:'skyr',slot:sl,portion:100})); Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true}); Object.defineProperty(Notification,'permission',{value:'granted',configurable:true}); remTick(); remTick(); delete document.visibilityState; delete Notification.permission; remShow=o; return c;")
            check(n_shown == 1, f"Mitteilung im Hintergrund {n_shown}× statt 1×")
            click('.sheet-card [data-act="close"]')
            # Bedarf-Hinweis im Tagebuch: erscheint bei Änderung, × schließt ihn
            ev("state.adapt={week:weekStart(todayIso()),ratio:1.05,ok:true,obs:3000,from:2900,to:3050,seen:false}; state.tab='heute'; state.date=todayIso(); save(); render();")
            check(pg.locator(".adnote").count() == 1, "Bedarf-Hinweis fehlt")
            click('[data-act="adapt-seen"]'); check(pg.locator(".adnote").count() == 0, "Bedarf-Hinweis geht nicht weg")
            # Alte Funktionen: alle Tabs und Blätter öffnen
            for tab in ["heute", "coach", "sport", "verlauf", "profil"]:
                click(f'[data-act="tab"][data-v="{tab}"]')
            for t in ["goal", "body", "weigh", "steps", "entries", "stack", "legal", "privacy", "impressum", "lang", "gym", "custom", "details", "rem", "dayscore"]:
                ev(f"openModal('{t}')"); pg.wait_for_timeout(60); ev("closeModal()")
            ev("state.tab='heute'; render();")
            click('[data-act="water-add"]'); check(ev("return day().water") >= 1, "Wasser + geht nicht mehr")
            click('[data-type="scan"][data-slot="lunch"]')
            pg.locator('input[data-act="query"]').fill("ei"); pg.wait_for_timeout(200)
            check(pg.locator('[data-act="quick-add"]').count() > 0, "Suche findet nichts mehr")
            check(pg.locator('[data-act="sug-add"]').count() == 0, "Vorschläge trotz Suchtext")
            click('[data-act="quick-add"]'); click('.sheet-card [data-act="close"]')
            check(ev("return day().meals.some(m=>m.slot==='lunch')"), "Suche + trägt nicht ein")
            # Neu laden: alles gespeichert, keine Fehler
            pg.reload(); pg.wait_for_timeout(500)
            check(ev("return remCfg().essen&&remCfg().t.breakfast") is not None, "Erinnerungen nicht gespeichert")
            for e in errs: probleme.append(f"[{lang}/{theme}/{tz}/{zeit}] JS-Fehler: {e}")
            ctx.close()
    return probleme

# ---------- 6) Fortschrittsfotos ----------
def fototest(b):
    import tempfile, struct, zlib
    probleme = []
    tmp = tempfile.mkdtemp()
    def png(path, w, h, rgb):
        # kleines PNG ohne Zusatz-Bibliotheken
        raw = b"".join(b"\x00" + bytes(rgb) * w for _ in range(h))
        def chunk(t, d): return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
        open(path, "wb").write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))
        return path
    big = png(tmp + "/gross.png", 3000, 4000, (180, 160, 140))
    klein = png(tmp + "/klein.png", 300, 400, (120, 140, 130))
    quer = png(tmp + "/quer.png", 1600, 900, (90, 90, 120))
    falsch = tmp + "/text.txt"; open(falsch, "w").write("kein Bild")
    for theme in ["light", "dark"]:
        ctx = b.new_context(locale="de-DE", viewport={"width": 390, "height": 844}); pg = ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append("console: " + m.text) if m.type == "error" else None)
        if theme == "dark":   # einmal wie ein langsames Handy (Prozessor 6× gebremst)
            ctx.new_cdp_session(pg).send("Emulation.setCPUThrottlingRate", {"rate": 6})
        pg.goto(URL); pg.wait_for_timeout(400)
        pg.evaluate(f"()=>{{ seedDemo(); state.profile.termsOk=TERMS_V; state.profile.theme='{theme}'; save(); }}"); pg.reload(); pg.wait_for_timeout(900)
        ev = lambda js: pg.evaluate("async ()=>{" + js + "}")
        def check(c, m):
            if not c: probleme.append(f"[{theme}] {m}")
        def wait(cond):
            try: pg.wait_for_function(cond, timeout=15000)
            except Exception: pass
        def open_add():
            el = pg.locator('[data-type="ph-add"], [data-act="ph-add"]').first; el.click(); pg.wait_for_timeout(200)
            check(ev("return ui.modal&&ui.modal.type") == "ph-add", "Foto-Auswahl öffnet nicht")
        def add(path, soll, mode="cam", date=None):
            # Wartet auf echte Ergebnisse (große Bilder brauchen auf langsamen Rechnern länger)
            open_add()
            with pg.expect_file_chooser() as fc: pg.locator(f'[data-act="ph-pick"][data-v="{mode}"]').click()
            cap = fc.value.element.get_attribute("capture")
            check((cap == "environment") if mode == "cam" else (cap is None), f"Kamera-Einstellung falsch ({mode}: {cap})")
            fc.value.set_files(path)
            if mode == "lib" and date is not None:
                wait("()=>ui.modal&&ui.modal.type==='ph-date'")
                check(ev("return ui.modal&&ui.modal.type") == "ph-date", "Datum wird bei „Aus Fotos“ nicht gefragt")
                pg.locator("#ph-date-in").fill(date); pg.locator('[data-act="ph-date-save"]').click()
            wait(f"()=>PH&&PH.length==={soll}")
            pg.wait_for_timeout(300)
        D = lambda n: ev(f"return addDays(todayIso(),{n})")
        ev("state.tab='verlauf'; render();")
        # Ganz unten: leerer Foto-Bereich ist das Letzte auf der Seite
        check(ev("const c=document.querySelector('.scroll').lastElementChild; return !!(c&&c.classList.contains('pf-empty'))"), "Leerer Foto-Bereich nicht ganz unten")
        # Kamera: kein Datum fragen, Datum = heute
        add(big, 1, "cam")
        check(ev("return PH.length") == 1, "Kamera-Foto nicht gespeichert")
        check(ev("return ui.modal") is None, "Nach Kamera-Foto wird trotzdem etwas gefragt")
        check(ev("return PH[0].date") == D(0), "Kamera-Foto hat nicht das heutige Datum")
        size = ev("const r=await phTx('readonly',st=>st.getAll()); const b=r[0].blob; const i=await createImageBitmap(b); return [i.width,i.height,b.type]")
        check(max(size[0], size[1]) <= 1280 and size[2] == "image/jpeg", f"Foto nicht verkleinert {size}")
        check(ev("return document.querySelectorAll('.pf-two .pf-cell').length===2&&!!document.querySelector('.pf-two .pf-next')"), "Ein Foto: rechts fehlt der Platzhalter")
        # Falsche Datei: nichts speichern, nichts fragen
        add(falsch, 2, "lib"); check(ev("return PH.length") == 1 and ev("return ui.modal&&ui.modal.type") != "ph-date", "Falsche Datei wurde angenommen")
        # Aus Fotos: Datum wird gefragt; ungültig/zukünftig wird abgelehnt; Abbrechen speichert nichts
        open_add()
        with pg.expect_file_chooser() as fc: pg.locator('[data-act="ph-pick"][data-v="lib"]').click()
        fc.value.set_files(klein); wait("()=>ui.modal&&ui.modal.type==='ph-date'")
        check(ev("return document.getElementById('ph-date-in').value") == D(0), "Datum nicht mit heute vorbelegt")
        for bad in ["", D(1)]:
            pg.locator("#ph-date-in").fill(bad) if bad else ev("document.getElementById('ph-date-in').value=''")
            pg.locator('[data-act="ph-date-save"]').click(); pg.wait_for_timeout(400)
            check(ev("return PH.length") == 1 and ev("return ui.modal&&ui.modal.type") == "ph-date", f"Ungültiges Datum angenommen ({bad or 'leer'})")
        pg.locator('.sheet-card [data-act="close"]').last.click(); pg.wait_for_timeout(400)
        check(ev("return PH.length") == 1 and ev("return ui.phPending") is None, "Abbrechen speichert trotzdem")
        add(klein, 2, "lib", D(-60)); add(quer, 3, "lib", D(-30))
        check(ev("return PH.map(p=>p.date)") == [D(-60), D(-30), D(0)], "Fotos falsch nach Datum sortiert")
        # Links immer das erste, rechts immer das neueste; Gewichtsunterschied richtig
        ev("state.weights=[{date:addDays(todayIso(),-61),kg:80.4},{date:addDays(todayIso(),-31),kg:78.0},{date:todayIso(),kg:76.9}]; save(); render();"); pg.wait_for_timeout(300)
        cells = ev("return [...document.querySelectorAll('.scroll > .card .pf-two .pf-cell')].map(c=>c.dataset.id)")
        check(cells == [ev("return PH[0].id"), ev("return PH[2].id")], f"Links/rechts nicht erstes/neuestes {cells}")
        check(ev("return document.querySelector('.pf-diff b').textContent.trim()") == "−3,5 kg", "Gewichtsunterschied falsch")
        check(ev("return document.querySelector('.scroll').lastElementChild.querySelector('.pf-two')!==null"), "Foto-Bereich nicht ganz unten")
        check(ev("return document.querySelectorAll('.scroll .pf-g').length") == 0, "Im Verlauf werden schon alle Fotos gezeigt")
        # Antippen → Seite mit allen Fotos (neueste zuerst)
        pg.locator('.scroll > .card .pf-cell').first.click(); pg.wait_for_timeout(400)
        check(ev("return ui.dash") == "photos", "Antippen öffnet nicht alle Fotos")
        check(ev("return [...document.querySelectorAll('.pf-g')].map(x=>x.dataset.id)") == ev("return PH.slice().reverse().map(p=>p.id)"), "Alle Fotos falsch")
        # Datum ändern: mittleres Foto auf ganz alt → wird zum Vorher-Foto
        mid = ev("return PH[1].id")
        pg.locator(f'.pf-g[data-id="{mid}"]').click(); pg.wait_for_timeout(200)
        check(ev("return ui.modal&&ui.modal.type") == "photo", "Foto-Blatt öffnet nicht")
        pg.locator('[data-act="ph-redate"]').click(); pg.wait_for_timeout(150)
        pg.locator("#ph-redate").fill(D(1)); pg.locator('[data-act="ph-redate-save"]').click(); pg.wait_for_timeout(400)
        check(ev("return PH.find(p=>p.id==='"+mid+"').date") == D(-30), "Zukunftsdatum angenommen")
        pg.locator("#ph-redate").fill(D(-90)); pg.locator('[data-act="ph-redate-save"]').click()
        wait(f"()=>PH[0].id==='{mid}'")
        check(ev("return PH[0].id") == mid, "Datum ändern sortiert nicht neu")
        pg.locator('.sheet-card [data-act="close"]').last.click(); pg.wait_for_timeout(300)
        check(ev("return document.querySelector('.pf-two .pf-cell').dataset.id") == mid, "Vorher-Foto nach Datum ändern falsch")
        # Löschen braucht zwei Tipps
        pg.locator('.pf-g').first.click(); pg.wait_for_timeout(200)
        pg.locator('[data-act="ph-del"]').click(); pg.wait_for_timeout(200)
        check(ev("return PH.length") == 3, "Löscht schon beim ersten Tipp")
        pg.locator('[data-act="ph-del"]').click(); wait("()=>PH.length===2&&!ui.modal")
        check(ev("return PH.length") == 2 and ev("return ui.modal") is None, "Löschen klappt nicht")
        # Aufnahmedatum aus Bilddaten
        ex = ev("const t=s=>new File([new Blob(['JFIF...Exif..'+s+'...'])],'a.jpg',{type:'image/jpeg'}); return [await phExifDate(t('2024:05:17 10:11:12')), await phExifDate(t('2099:01:01 00:00:00')), await phExifDate(t('2024:13:40 00:00:00')), await phExifDate(t('nichts'))]")
        check(ex == ["2024-05-17", None, None, None], f"Aufnahmedatum falsch gelesen {ex}")
        # Zurück, Neuladen: alles noch da
        pg.locator('[data-act="dash-close"]').click(); pg.wait_for_timeout(200)
        check(ev("return ui.dash") is None and ev("return state.tab") == "verlauf", "Zurück führt nicht zum Verlauf")
        pg.reload(); wait("()=>PH&&PH.length===2")
        check(ev("return PH&&PH.length") == 2, "Fotos nach Neuladen weg")
        # Datensicherung enthält keine Fotos (Datei bleibt klein)
        check(ev("return JSON.stringify(state).length<200000"), "Sicherung wird durch Fotos groß")
        # Alles löschen löscht auch Fotos
        ev("ui.resetTxt='LÖSCHEN'; openModal('reset');"); pg.locator('#reset-go').click()
        try: pg.wait_for_function("()=>PH&&PH.length===0", timeout=15000)
        except Exception: pass
        pg.wait_for_timeout(300)
        check(ev("const r=await phTx('readonly',st=>st.getAll()); return r.length") == 0, "Alles löschen lässt Fotos übrig")
        for e in errs: probleme.append(f"[{theme}] JS-Fehler: {e}")
        ctx.close()
    return probleme

def main():
    bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(locale="de-DE", timezone_id=os.environ.get("TEST_TZ") or None); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{" + HELP + "}")
        pg.evaluate("()=>new Promise(r=>{ const t=setInterval(()=>{ if(FOODDB.ok){ clearInterval(t); r(); } },200); setTimeout(()=>{ clearInterval(t); r(); },15000); })")
        for name, js in [("Vorschläge", VORSCHLAEGE), ("Bedarf lernt mit", BEDARF), ("Tages-Score", TAGESSCORE), ("Erinnerungen", ERINNERUNGEN), ("Durchsicht", DURCHSICHT), ("Einträge & Hautanalyse", EINTRAEGE)]:
            r = pg.evaluate(js)
            print(f"\n=== {name}: {r['n']:,} Fälle geprüft".replace(",", "."))
            if not r["F"]: print("    ✅ alles in Ordnung")
            for k, v in r["F"].items():
                bad += 1; print(f"    ❌ {k}: {v['n']}×")
                for e in v["ex"]: print("       z. B.", e)
        if errs: bad += 1; print("\n❌ JavaScript-Fehler:", errs[:5])
        print("\n=== Klick-Test (3 Sprachen, hell/dunkel, 8 Zeitzonen/Uhrzeiten)")
        pr = klicktest(b)
        if not pr: print("    ✅ alles in Ordnung")
        for x in pr: bad += 1; print("    ❌", x)
        print("\n=== Fortschrittsfotos (echte Bilddateien, hell/dunkel)")
        pf = fototest(b)
        if not pf: print("    ✅ alles in Ordnung")
        for x in pf: bad += 1; print("    ❌", x)
        b.close()
    print("\nERGEBNIS:", "❌ Probleme gefunden" if bad else "✅ Alle Prüfungen bestanden")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
