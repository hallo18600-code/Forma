// Life Maxxing – Wochenrückblick (im Verlauf), auch als Bild zum Teilen
// Den Monat gibt es hier bewusst nicht: der kommt einmal im Monat als Story (wrapped.js)
// Zählt nur echte Einträge: Tage ohne Essen, Schlaf usw. ziehen keinen Durchschnitt nach unten.
// Der laufende Zeitraum zählt bis heute (z. B. Mittwoch = 3 von 7 Tagen).

// Zeitraum: Woche (Mo–So) oder Kalendermonat; off = 0 jetzt, -1 davor …
function rbRange(mode,off){
  const t=todayIso();
  if(mode==="m"){
    const d=parseIso(t), a=new Date(d.getFullYear(),d.getMonth()+off,1), b=new Date(a.getFullYear(),a.getMonth()+1,0);
    return { from:iso(a), to:iso(b) };
  }
  const from=addDays(weekStart(t),off*7);
  return { from, to:addDays(from,6) };
}
function rbDays(r){ const out=[], end=r.to<todayIso()?r.to:todayIso(); for(let s=r.from;s<=end&&out.length<40;s=addDays(s,1)) out.push(s); return out; }
function rbLabel(mode,r){
  if(mode==="m") return fmtD(parseIso(r.from),{month:"long",year:"numeric"});
  const o={day:"numeric",month:"short"};
  return fmtD(parseIso(r.from),o)+" – "+fmtD(parseIso(r.to),o);
}
const rbAvg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;

// Alle Zahlen eines Zeitraums
function rbStats(mode,off){
  const r=rbRange(mode,off), days=rbDays(r), F=new Map(foods().map(x=>[x.id,x]));
  const total=mode==="m"?daysBetween(r.from,r.to)+1:7;
  // Der heutige Tag ist noch nicht vorbei: Essen, Score, Schritte und Wasser von heute zählen nur, wenn es keinen anderen Tag gibt
  const now=todayIso(), part={}, put=(a,k,v,s)=>{ if(s===now) part[k]=[a,v]; else a.push(v); };
  let logged=0;
  const kc=[], pr=[], sc=[], sl=[], st=[], wa=[], sk=[], eaten=new Map();
  days.forEach(s=>{
    const d=state.days[s]; if(!d) return;
    const meals=Array.isArray(d.meals)?d.meals.filter(m=>m&&m.portion>0):[];
    if(meals.length){
      let k=0, p=0;
      meals.forEach(m=>{ const f=F.get(m.id); if(!f) return; const l=line(f,m.portion); k+=l.kcal||0; p+=l.protein||0;
        if(!f.hidden&&m.id!=="quick"){ const e=eaten.get(m.id)||{f,n:0}; e.n++; eaten.set(m.id,e); } });
      logged++; put(kc,"k",k,s); put(pr,"p",p,s);
      const ds=dayScore(s); if(ds) put(sc,"s",ds.score,s);
    }
    if(Number.isFinite(d.sleep)&&d.sleep>0) sl.push(d.sleep);
    if((d.steps||0)>0) put(st,"st",d.steps,s);
    if((d.water||0)>0) put(wa,"w",d.water,s);
    const v=skinVal(s); if(v!=null) sk.push(v);
  });
  Object.values(part).forEach(([a,v])=>{ if(!a.length) a.push(v); });
  const end=days.length?days[days.length-1]:r.from;
  const wos=state.workouts.filter(w=>w&&w.date>=r.from&&w.date<=end);
  const ws=state.weights.filter(w=>w&&w.date>=r.from&&w.date<=end).slice().sort((a,b)=>a.date<b.date?-1:1);
  // Top: am häufigsten gegessen, mit gutem Score (ab 75), höchstens 3
  const top=[...eaten.values()].map(e=>({f:e.f,n:e.n,s:scored(e.f).score})).filter(e=>e.s!=null&&e.s>=75).sort((a,b)=>b.n-a.n||b.s-a.s).slice(0,3);
  return { mode, off, r, days:days.length, total, logged,
    kcal:rbAvg(kc), protein:rbAvg(pr), score:sc.length?Math.round(rbAvg(sc)):null,
    sleep:rbAvg(sl), steps:rbAvg(st), water:rbAvg(wa), skin:rbAvg(sk),
    wo:wos.length, vol:wos.reduce((n,w)=>n+(w.volume||0),0), min:wos.reduce((n,w)=>n+(w.min||0),0),
    wDelta:ws.length>=2?+(ws[ws.length-1].kg-ws[0].kg).toFixed(1):null, top };
}
function rbSigned(v,d){ return (v>0?"+":v<0?"−":"±")+de(Math.abs(v),d); }
// Kacheln (nur mit Daten) – gleiche Liste für Blatt und Bild
function rbTiles(S){
  const t=targets(), out=[];
  out.push(["Eingetragen", S.logged+" / "+S.days+" "+(S.days===1?"Tag":"Tage")]);
  if(S.kcal!=null&&showKcal()) out.push(["Ø Kalorien", de(S.kcal)+" kcal", "Richtwert "+de(t.kcal)]);
  if(S.protein!=null) out.push(["Ø Protein", de(S.protein)+" g", "Richtwert "+de(t.protein)+" g"]);
  if(S.wo) out.push(["Trainings", String(S.wo), S.vol?de(S.vol)+" kg bewegt":""]);
  if(S.wDelta!=null) out.push(["Gewicht", rbSigned(S.wDelta,1)+" kg"]);
  if(S.sleep!=null) out.push(["Ø Schlaf", de(S.sleep,1)+" h"]);
  if(S.steps!=null) out.push(["Ø Schritte", de(S.steps)]);
  if(S.skin!=null) out.push(["Ø Hautbild", de(S.skin,1)+" / 10"]);
  return out;
}
function rbTitle(mode){ return mode==="m"?"Monatsrückblick":"Wochenrückblick"; }

// Zeile im Verlauf (unter den Wochentagen)
function rbRow(off){
  const S=rbStats("w",off||0);
  const bits=[S.logged?S.logged+" "+(S.logged===1?"Tag":"Tage")+" eingetragen":"Noch keine Einträge", S.wo?S.wo+" "+(S.wo===1?"Training":"Trainings"):""].filter(Boolean).join(" · ");
  return `<button class="dsrow" data-act="open" data-type="rueckblick" data-off="${off||0}"><div class="score ${scoreClass(S.score)}">${S.score!=null?S.score:"–"}</div><div class="grow"><b>Wochenrückblick</b><div class="sub">${bits}</div></div><span class="chev">›</span></button>`;
}

// Blatt
function rbSheet(){
  const st=ui.rb||(ui.rb={mode:"w",off:0}); st.mode="w"; const S=rbStats(st.mode,st.off), prev=rbStats(st.mode,st.off-1);
  const cur=st.off===0, any=S.logged||S.wo||S.sleep!=null||S.steps!=null||S.skin!=null||S.wDelta!=null;
  const dS=S.score!=null&&prev.score!=null?S.score-prev.score:null, vs=st.mode==="m"?"Vormonat":"Vorwoche";
  return `<h2>${rbTitle(st.mode)}</h2>
    <div class="row space mt-3">
      <button class="pill ghost icon" data-act="rb-shift" data-d="-1" aria-label="Früherer Zeitraum">‹</button>
      <div class="rb-per"><b>${rbLabel(st.mode,S.r)}</b><div class="sub">${cur?(st.mode==="m"?"Dieser Monat":"Diese Woche")+" · läuft noch":"Abgeschlossen"}</div></div>
      <button class="pill ghost icon" data-act="rb-shift" data-d="1" aria-label="Späterer Zeitraum" ${cur?"disabled":""}>›</button>
    </div>
    ${!any?`<p class="sub mt-4">Keine Einträge in diesem Zeitraum.</p>`:`
    <div class="dsring">${rateRing(S.score,"Noch kein Tages-Score")}</div>
    <p class="sub rb-c">Ø Tages-Score${dS!=null?` · ${vs}: ${dS===0?"gleich":rbSigned(dS)}`:""}</p>
    <div class="rb-grid">${rbTiles(S).map(([l,v,s])=>`<div><span>${l}</span><b>${v}</b>${s?`<small>${s}</small>`:""}</div>`).join("")}</div>
    ${S.top.length?`<div class="field mt-4"><label>Am häufigsten gegessen</label></div>${S.top.map(e=>`<button class="yrow w-full" data-act="open" data-type="product" data-id="${esc(e.f.id)}"><span class="grow ynm"><b>${esc(e.f.name)}</b><span class="sub">${e.n}×</span></span><div class="score ${scoreClass(e.s)}">${e.s}</div></button>`).join("")}`:""}
    ${ui.rbImg?`<div class="rb-img"><img src="${ui.rbImg}" alt="${rbTitle(st.mode)} als Bild"><p class="sub">Bild lange drücken, um es zu sichern oder zu teilen.</p></div>`:`<button class="pill primary w-full mt-4" data-act="rb-share">Als Bild teilen</button>`}`}
    <button class="pill ghost w-full mt-2" data-act="close">Schließen</button>`;
}

// ---------- Bild zum Teilen (1080 × 1350, Hochformat für Story/TikTok) ----------
const RB_ICON=new Image(); RB_ICON.src="icon-192.png";
function rbCanvas(S){
  const W=1080, H=1350, c=document.createElement("canvas"); c.width=W; c.height=H;
  const g=c.getContext("2d"), F='-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif';
  const AC="#2fc679", INK="#f2f3f5", INK2="#a3a9b1", TILE="#1b1c1f";
  const txt=(s,x,y,size,w,col,al)=>{ g.font=`${w||600} ${size}px ${F}`; g.fillStyle=col||INK; g.textAlign=al||"left"; g.fillText(s,x,y); };
  g.fillStyle="#0b0c0e"; g.fillRect(0,0,W,H);
  const glow=g.createRadialGradient(W/2,430,40,W/2,430,520); glow.addColorStop(0,"rgba(47,198,121,.22)"); glow.addColorStop(1,"rgba(47,198,121,0)");
  g.fillStyle=glow; g.fillRect(0,0,W,H);
  txt(T(rbTitle(S.mode)),80,140,64,800);
  txt(rbLabel(S.mode,S.r),80,200,36,500,INK2);
  // Ring mit Tages-Score
  const cx=W/2, cy=400, R=130;
  g.lineWidth=28; g.lineCap="round"; g.strokeStyle="#26282c"; g.beginPath(); g.arc(cx,cy,R,0,Math.PI*2); g.stroke();
  if(S.score!=null){ g.strokeStyle=AC; g.beginPath(); g.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*S.score/100); g.stroke(); }
  txt(S.score!=null?String(S.score):"–",cx,cy+36,110,800,INK,"center");
  txt(T("Ø Tages-Score"),cx,cy+R+70,34,600,INK2,"center");
  // Kacheln 2 × n
  const tiles=rbTiles(S).slice(0,6), tw=(W-160-30)/2, th=140; let y=660;
  tiles.forEach(([l,v],i)=>{ const x=80+(i%2)*(tw+30); if(i&&i%2===0) y+=th+30;
    g.fillStyle=TILE; g.beginPath(); if(g.roundRect) g.roundRect(x,y,tw,th,32); else g.rect(x,y,tw,th); g.fill();
    txt(T(l),x+36,y+54,30,600,INK2); txt(T(v),x+36,y+110,46,800); });
  // Fuß: Logo + Name
  if(RB_ICON.complete&&RB_ICON.naturalWidth) g.drawImage(RB_ICON,80,H-140,72,72);
  txt("Life Maxxing",172,H-92,40,800);
  return c;
}
async function rbShare(){
  const st=ui.rb||{mode:"w",off:0}, S=rbStats(st.mode,st.off);
  let url;
  try{ url=rbCanvas(S).toDataURL("image/png"); }catch(e){ toast("Bild konnte nicht erstellt werden"); return; }
  // Datei sofort (ohne Warten) bauen: Teilen muss direkt nach dem Tippen passieren, sonst blockiert das iPhone
  try{
    const b=atob(url.split(",")[1]), a=new Uint8Array(b.length); for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i);
    const file=new File([a],(st.mode==="m"?"monatsrueckblick":"wochenrueckblick")+".png",{type:"image/png"});
    if(await natShareFile(file)) return;
    if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file]}); return; }
  }catch(e){ if(natCancel(e)) return; }
  // Kein Teilen möglich (z. B. Computer): Bild im Blatt zeigen, dort lange drücken oder rechts klicken zum Sichern
  ui.rbImg=url; render();
}
