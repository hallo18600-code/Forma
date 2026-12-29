// Life Maxxing – Monats-Story („Wrapped“)
// Einmal im Monat erscheint beim Öffnen unten ein Hinweis „Dein <Monat>-Rückblick“ für den Vormonat.
// Nur Antippen öffnet die Story; ✕ schließt; sonst verschwindet er nach 4 Sekunden von selbst.
// Wurde er nur ignoriert (weggelaufen), kommt er beim nächsten Öffnen wieder – höchstens 3-mal pro Monat.
// Bewusst KEIN Knopf in der App, um die Story vorher anzusehen (Spannung).
// Zahlen: nur echte Einträge des Monats; Tage vor dem ersten Tag in der App zählen nicht mit.
// Folien ohne Daten (z. B. kein Hautbild) werden übersprungen.
// Zum Testen (versteckt, kein Knopf): Adresse mit ?wrapped=test (eigene Daten, Vormonat) oder ?wrapped=demo (Beispieldaten, nichts wird gespeichert)

const WR_SHOW_MS=4000, WR_MAX_SHOWN=3, WR_MIN_DAYS=3;
const WR={ G:"#2fc679", BG:"#0b0c0e", INK:"#f2f3f5", INK2:"#a3a9b1", TILE:"#1b1c1f", TRACK:"#26282c", DARK:"#06140c", MID:"#f0b429", BAD:"#ef5350" };

// ---------- Zeit ----------
function wrMonthOf(s){ return s.slice(0,7); }
function wrPrevMonth(){ const d=parseIso(todayIso()); return iso(new Date(d.getFullYear(),d.getMonth()-1,1)).slice(0,7); }
function wrMonthDays(m){ const [y,mo]=m.split("-").map(Number), n=new Date(y,mo,0).getDate(), out=[]; for(let i=1;i<=n;i++) out.push(m+"-"+String(i).padStart(2,"0")); return out; }
function wrMonthName(m){ const [y,mo]=m.split("-").map(Number); return fmtD(new Date(y,mo-1,1),{month:"long"}); }
function wrMonthLabel(m){ const [y,mo]=m.split("-").map(Number); return fmtD(new Date(y,mo-1,1),{month:"long",year:"numeric"}); }
function wrHasMeals(s){ const d=state.days[s]; return !!(d&&Array.isArray(d.meals)&&d.meals.some(x=>x&&x.portion>0)); }
// Tag 1 = frühester Tag mit irgendeinem Eintrag (Essen, Gewicht, Training, Schlaf, Schritte, Wasser, Hautbild)
function wrDay1(){
  let a=null; const take=s=>{ if(typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&(!a||s<a)) a=s; };
  Object.keys(state.days).forEach(s=>{ const d=state.days[s]; if(!d) return;
    if(wrHasMeals(s)||(d.sleep>0)||(d.steps>0)||(d.water>0)||skinVal(s)!=null) take(s); });
  state.weights.forEach(w=>w&&take(w.date)); state.workouts.forEach(w=>w&&!w.imp&&take(w.date));   // aus anderen Apps übernommene Trainings sind nicht „Tag 1“ hier
  return a;
}

// ---------- Daten eines Monats (reine Zahlen; null = nicht genug für eine Story) ----------
function wrData(m){
  const all=wrMonthDays(m), first=all[0], last=all[all.length-1], d1=wrDay1();
  if(!d1||d1>last) return null;
  const days=all.filter(s=>s>=d1);                       // Tage ab Tag 1
  const logged=days.filter(wrHasMeals);
  const active=days.filter(s=>{ const d=state.days[s]||{}; return wrHasMeals(s)||d.sleep>0||d.steps>0||skinVal(s)!=null; }).length+state.workouts.filter(w=>w&&w.date>=first&&w.date<=last).length;
  if(logged.length<WR_MIN_DAYS&&active<WR_MIN_DAYS) return null;
  const F=new Map(foods().map(x=>[x.id,x]));
  // Serie: längste Folge von Tagen mit Essen im Monat
  let best=0, run=0; all.forEach(s=>{ if(wrHasMeals(s)){ run++; best=Math.max(best,run); } else run=0; });
  const sinceAll=[]; for(let s=d1;s<=last&&sinceAll.length<4000;s=addDays(s,1)) sinceAll.push(s);
  // Tages-Score
  const sc=[]; logged.forEach(s=>{ const r=dayScore(s); if(r&&Number.isFinite(r.score)) sc.push({s,v:r.score}); });
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  const score=sc.length?Math.round(avg(sc.map(x=>x.v))):null;
  let bestDay=null; sc.forEach(x=>{ if(!bestDay||x.v>bestDay.v) bestDay=x; });
  const pm=iso(new Date(+m.slice(0,4),+m.slice(5,7)-2,1)).slice(0,7), pd=wrMonthDays(pm).filter(wrHasMeals).map(s=>dayScore(s)).filter(r=>r&&Number.isFinite(r.score)).map(r=>r.score);
  const prevScore=pd.length?Math.round(avg(pd)):null;
  // Top-Lebensmittel (Einträge zählen, gleiche Lebensmittel zusammen; „Schnell hinzugefügt“ ist kein Lebensmittel)
  const cnt=new Map(); logged.forEach(s=>state.days[s].meals.forEach(x=>{ if(!x||!(x.portion>0)) return; const f=F.get(x.id); if(!f||f.hidden) return; const e=cnt.get(x.id)||{f,n:0}; e.n++; cnt.set(x.id,e); }));
  const top=[...cnt.values()].sort((a,b)=>b.n-a.n||String(a.f.name).localeCompare(String(b.f.name))).slice(0,5).map(e=>{ let s=null; try{ s=scored(e.f).score; }catch(_){} return {name:e.f.type==="custom"?e.f.name:T(e.f.name), n:e.n, s:Number.isFinite(s)?s:null}; });
  // Training
  const wos=state.workouts.filter(w=>w&&w.date>=first&&w.date<=last).sort((a,b)=>a.date<b.date?-1:1);
  const vol=wos.reduce((n,w)=>n+(+w.volume||0),0), mins=wos.reduce((n,w)=>n+(+w.min||0),0);
  const setsBy=new Map(), firstMax=new Map(), lastMax=new Map();
  wos.forEach(w=>(w.exercises||[]).forEach(e=>{ if(!e||e.id==null) return; const done=(e.sets||[]).filter(x=>x&&x.done!==false&&(+x.reps>0||+x.sec>0));
    if(!done.length) return; setsBy.set(e.id,(setsBy.get(e.id)||0)+done.length);
    const mx=Math.max(...done.map(x=>+x.kg||0)); if(mx>0&&!exAssist(e.id)){ if(!firstMax.has(e.id)) firstMax.set(e.id,mx); lastMax.set(e.id,mx); } }));
  let fav=null; setsBy.forEach((n,id)=>{ if(!fav||n>fav.n) fav={id,n}; });
  let jump=null; lastMax.forEach((v,id)=>{ const j=Math.round((v-firstMax.get(id))*10)/10; if(j>0&&(!jump||j>jump.kg)) jump={id,kg:j}; });
  const exN=id=>{ try{ const n=EX[id]?T(EX[id].base):exName(id); return n&&n!=="Übung"?String(n).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&"):null; }catch(_){ return null; } };
  // Gewicht: Tag 1 bis Monatsende
  const ws=state.weights.filter(w=>w&&w.date<=last&&Number.isFinite(+w.kg)).slice().sort((a,b)=>a.date<b.date?-1:1);
  const weight=ws.length>=2&&ws[ws.length-1].date>=first?{from:ws[0], to:ws[ws.length-1], pts:ws.map(w=>({d:w.date,kg:+w.kg})), delta:Math.round((ws[ws.length-1].kg-ws[0].kg)*10)/10}:null;
  // Schlaf & Schritte
  const sleepBy=days.map(s=>{ const v=(state.days[s]||{}).sleep; return Number.isFinite(v)&&v>0?+v:null; });
  const sl=sleepBy.filter(v=>v!=null), steps=days.reduce((n,s)=>n+(+((state.days[s]||{}).steps)||0),0);
  // Hautbild: Wochen 1–7, 8–14, 15–21, 22–Ende
  const wk=[[1,7],[8,14],[15,21],[22,31]].map(([a,b],i)=>{ const v=days.filter(s=>{ const d=+s.slice(8); return d>=a&&d<=b; }).map(skinVal).filter(x=>x!=null); return {w:i+1,v:v.length?Math.round(avg(v)*10)/10:null}; });
  const skinN=days.filter(s=>skinVal(s)!=null).length, wkHas=wk.filter(x=>x.v!=null);
  let tip=null; try{ const ins=skinInsights(); if(ins&&ins.length){ const x=ins[0], df=skinDiff(x); if(Number.isFinite(df)) tip={t:x.f.t, sub:x.f.sub||"", d:df}; } }catch(_){}
  return { m, label:wrMonthLabel(m), name:wrMonthName(m), d1, sinceDays:sinceAll.length,
    days:days.length, monthDays:all.length, cal:all.map(s=>s<d1?0:wrHasMeals(s)?2:1),
    logged:logged.length, sinceLogged:sinceAll.filter(wrHasMeals).length, streak:best,
    score, scoreN:sc.length, bestDay:bestDay&&{s:bestDay.s,v:bestDay.v}, prevScore, top,
    wo:wos.length, vol:Math.round(vol), mins, fav:fav&&exN(fav.id), favN:fav?fav.n:0, jump:jump&&exN(jump.id)?{name:exN(jump.id),kg:jump.kg}:null,
    weight, goal:state.profile.goal, under:!!weight&&weight.to.kg/((+state.profile.height||175)/100)**2<18.5,   // Abnehmen ins Untergewicht nicht loben
    sleep:sl.length>=3?{avg:Math.round(avg(sl)*10)/10, by:sleepBy}:null, steps:steps>0?steps:null,
    skin:skinN>=4&&wkHas.length>=2?{wk, m:avg(days.map(skinVal).filter(x=>x!=null)), a:wkHas[0], b:wkHas[wkHas.length-1], tip}:null };
}

// Folien, die Daten haben (Intro und Zusammenfassung immer)
function wrSlides(D){
  const s=["intro"];
  if(D.logged) s.push("streak");
  if(D.score!=null) s.push("score");
  if(D.top.length) s.push("top");
  if(D.wo) s.push("train");
  if(D.weight) s.push("body");
  if(D.sleep||D.steps) s.push("sleep");
  if(D.skin) s.push("skin");
  s.push("sum");
  return s;
}

// ---------- Zeichnen (Leinwand 1080 breit; Maße in „Design-Pixeln“ wie ein 390 breites Handy) ----------
const WR_K=1080/390;
function wrFont(){ try{ return getComputedStyle(document.body).fontFamily||"system-ui,sans-serif"; }catch(e){ return "system-ui,sans-serif"; } }
function wrScoreCol(n){ return n==null?WR.INK2:n>=75?WR.G:n>=50?WR.MID:WR.BAD; }
function wrSigned(v,d){ return (v>0?"+":v<0?"−":"±")+de(Math.abs(v),d||0); }
// Kleiner Zeichen-Helfer: erst messen (dry), dann zeichnen – so lässt sich alles senkrecht mittig setzen
function wrPen(g,dry,x0,w){
  const F=wrFont(), K=WR_K;
  const P={ y:0, g, dry, x0, w,
    font(sz,wt){ g.font=`${wt||400} ${sz*K}px ${F}`; },
    lines(s,sz,wt,maxW){ P.font(sz,wt); const out=[]; String(s).split("\n").forEach(par=>{ let cur=""; par.split(" ").forEach(word=>{ const t=cur?cur+" "+word:word; if(cur&&g.measureText(t).width>maxW*K){ out.push(cur); cur=word; } else cur=t; }); out.push(cur); }); return out; },
    text(s,sz,wt,col,o){ o=o||{}; const lh=(o.lh||1.25)*sz, mw=o.maxW||P.w, ls=P.lines(s,sz,wt,mw);
      ls.forEach((l,i)=>{ if(!P.dry){ P.font(sz,wt); g.fillStyle=col; g.textAlign=o.align||"left"; g.textBaseline="alphabetic"; const x=o.align==="center"?P.x0+P.w/2:o.align==="right"?P.x0+P.w:P.x0; g.globalAlpha=o.alpha||1; g.fillText(l,x*K,(P.y+sz*0.82+i*lh)*K); g.globalAlpha=1; } });
      P.y+=(ls.length-1)*lh+sz*1.02; return P; },
    gap(h){ P.y+=h; return P; },
    box(h,fn){ if(!P.dry) fn(P.y); P.y+=h; return P; }
  };
  return P;
}
function wrRR(g,x,y,w,h,r){ const K=WR_K; g.beginPath(); if(g.roundRect) g.roundRect(x*K,y*K,w*K,h*K,r*K); else g.rect(x*K,y*K,w*K,h*K); }
function wrTile(P,x,y,w,h,label,val,col,vsz,sub){ const g=P.g, K=WR_K; g.fillStyle=WR.TILE; wrRR(g,x,y,w,h,18); g.fill();
  P.font(13,500); g.fillStyle=WR.INK2; g.textAlign="left"; g.fillText(T(label),(x+14)*K,(y+26)*K);
  P.font(vsz||19,800); g.fillStyle=col||WR.INK; let v=T(val); while(g.measureText(v).width>(w-28)*K&&v.length>4) v=v.slice(0,-2)+"…"; g.fillText(v,(x+14)*K,(y+54)*K);
  if(sub){ P.font(13,500); g.fillStyle=WR.INK2; let t=T(sub); while(g.measureText(t).width>(w-28)*K&&t.length>4) t=t.slice(0,-2)+"…"; g.fillText(t,(x+14)*K,(y+76)*K); } }
function wrLogo(g,x,y,s,col){ const K=WR_K; g.save(); g.strokeStyle=col; g.lineWidth=2.6*s/24*K; g.lineCap="round"; g.lineJoin="round";
  [[13,7],[19,13]].forEach(([a,b])=>{ g.beginPath(); g.moveTo((x+5*s/24)*K,(y+a*s/24)*K); g.lineTo((x+12*s/24)*K,(y+(a-6)*s/24)*K); g.lineTo((x+19*s/24)*K,(y+a*s/24)*K); g.stroke(); }); g.restore(); }

// Inhalt einer Folie; P.y läuft von 0 an nach unten
function wrDraw(kind,D,P,col){
  const g=P.g, K=WR_K, W=P.w, X=P.x0, ink=col.ink, sub=col.sub;
  const big=(s,sz,c)=>P.text(s,sz||120,900,c||ink,{lh:0.95});
  if(kind==="intro"){
    P.text(T("Seit Tag 1 · "+D.sinceDays+" "+(D.sinceDays===1?"Tag":"Tage")),15,600,ink,{alpha:.7}).gap(12);
    P.text(T("Dein")+"\n"+D.name+".",64,900,ink,{lh:1}).gap(20);
    P.text(T("Was du gegessen, trainiert und durchgezogen hast – Monat für Monat."),18,400,ink,{maxW:300,lh:1.45});
  }
  if(kind==="streak"){
    P.text(T("Längste Serie"),16,600,sub); big(String(D.streak)).gap(6);
    P.text(T(D.streak===1?"Tag durchgezogen":"Tage am Stück durchgezogen"),22,700,ink).gap(28);
    const cols=10, gp=7, dsz=(W-gp*(cols-1))/cols, rows=Math.ceil(D.cal.length/cols);
    P.box(rows*dsz+(rows-1)*gp,y=>D.cal.forEach((v,i)=>{ const cx=X+(i%cols)*(dsz+gp)+dsz/2, cy=y+Math.floor(i/cols)*(dsz+gp)+dsz/2;
      g.beginPath(); g.arc(cx*K,cy*K,dsz/2*K,0,Math.PI*2);
      if(v===2){ g.fillStyle=WR.G; g.fill(); } else if(v===1){ g.fillStyle=WR.TRACK; g.fill(); } else { g.strokeStyle=WR.TRACK; g.lineWidth=2*K; g.stroke(); } })).gap(16);
    P.text(T(D.logged+" von "+D.days+" Tagen eingetragen."),15,400,sub,{lh:1.45});
    if(D.d1<D.m+"-01") P.gap(2).text(T("Seit Tag 1: "+D.sinceLogged+" von "+D.sinceDays+" Tagen."),15,400,sub,{lh:1.45});
  }
  if(kind==="score"){
    P.text(T("Dein Ø Tages-Score"),16,600,sub,{align:"center"}).gap(18);
    P.box(230,y=>{ const cx=(X+W/2)*K, cy=(y+115)*K; g.lineWidth=18*K; g.lineCap="butt";
      g.strokeStyle=WR.TRACK; g.beginPath(); g.arc(cx,cy,106*K,0,Math.PI*2); g.stroke();
      g.strokeStyle=wrScoreCol(D.score); g.beginPath(); g.arc(cx,cy,106*K,-Math.PI/2,-Math.PI/2+Math.PI*2*D.score/100); g.stroke();
      P.font(88,900); g.fillStyle=ink; g.textAlign="center"; g.fillText(String(D.score),cx,cy+22*K);
      P.font(14,400); g.fillStyle=sub; g.fillText(T("von 100"),cx,cy+52*K); }).gap(28);
    const tw=(W-10)/2, bd=D.bestDay, dLab=bd?fmtD(parseIso(bd.s),{weekday:"short",day:"numeric",month:"short"})+" · "+bd.v:"–";
    const dS=D.prevScore!=null?D.score-D.prevScore:null, pmn=wrMonthName(iso(new Date(+D.m.slice(0,4),+D.m.slice(5,7)-2,1)).slice(0,7));
    P.box(72,y=>{ wrTile(P,X,y,tw,72,"Bester Tag",dLab,ink,17);
      if(dS!=null) wrTile(P,X+tw+10,y,tw,72,T("Zum "+pmn),dS===0?T("gleich"):T(wrSigned(dS)+(Math.abs(dS)===1?" Punkt":" Punkte")),dS>0?WR.G:dS<0?WR.MID:ink,17);
      else wrTile(P,X+tw+10,y,tw,72,"Tage mit Score",T(D.scoreN+(D.scoreN===1?" Tag":" Tage")),ink,17); });
  }
  if(kind==="top"){
    P.text(T(D.top.length===1?"Dein Top-Lebensmittel":"Deine Top "+D.top.length),40,900,ink,{lh:1.05}).gap(8);
    P.text(T("Am häufigsten gegessen"),16,400,sub).gap(18);
    D.top.forEach((f,i)=>{ const h=i===0?72:60;
      P.box(h,y=>{ const mid=y+h/2; P.font(i===0?40:28,900); g.fillStyle=i===0?WR.G:sub; g.textAlign="left"; g.fillText(String(i+1),X*K,(mid+(i===0?14:10))*K);
        let nm=f.name; P.font(i===0?22:18,800); while(g.measureText(nm).width>(W-120)*K&&nm.length>4) nm=nm.slice(0,-2)+"…";
        g.fillStyle=ink; g.fillText(nm,(X+54)*K,(mid-2)*K); P.font(13,400); g.fillStyle=sub; g.fillText(T(f.n+"× gegessen"),(X+54)*K,(mid+18)*K);
        if(f.s!=null){ const c=wrScoreCol(f.s); g.fillStyle=c; g.globalAlpha=.16; wrRR(g,X+W-50,mid-16,50,32,10); g.fill(); g.globalAlpha=1; P.font(16,800); g.fillStyle=c; g.textAlign="center"; g.fillText(String(f.s),(X+W-25)*K,(mid+6)*K); }
        g.fillStyle="#222428"; g.fillRect(X*K,(y+h-1)*K,W*K,1*K); }); });
  }
  if(kind==="train"){
    P.text(T(D.wo===1?"Training":"Trainings"),16,600,sub); big(String(D.wo));
    P.gap(26).box(1,y=>{ g.fillStyle=WR.TRACK; g.fillRect(X*K,y*K,W*K,1*K); }).gap(26);
    if(D.vol>0){ P.text(T("Insgesamt bewegt"),16,600,sub).gap(6); P.text(de(D.vol)+" kg",56,900,ink,{lh:1});
      const cars=Math.round(D.vol/1400); if(cars>=1) P.gap(8).text(T(cars===1?"Etwa so schwer wie ein Auto.":"Etwa so schwer wie "+de(cars)+" Autos."),18,700,WR.G); }
    else { P.text(T("Trainingszeit"),16,600,sub).gap(6); P.text(de(D.mins)+" min",56,900,ink,{lh:1}); }
    const t=[]; if(D.fav) t.push(["Meiste Sätze",D.fav,D.favN+(D.favN===1?" Satz":" Sätze")]); if(D.jump) t.push(["Größter Sprung","+"+de(D.jump.kg,D.jump.kg%1?1:0)+" kg",D.jump.name]);
    if(D.vol>0&&D.mins>0&&t.length<2) t.push(["Trainingszeit",de(D.mins)+" min"]);
    if(t.length){ P.gap(26); const tw=(W-10)/2; const th=t.some(x=>x[2])?90:72; P.box(th,y=>t.slice(0,2).forEach((x,i)=>wrTile(P,X+i*(tw+10),y,t.length===1?W:tw,th,x[0],x[1],ink,17,x[2]))); }
  }
  if(kind==="body"){
    const w=D.weight, dl=w.delta, good=(D.goal==="muscle"&&dl>0)||(D.goal==="lose"&&dl<0&&!D.under);
    P.text(T("Gewicht seit Tag 1"),16,600,sub); P.text(wrSigned(dl,1),96,900,good?WR.G:ink,{lh:1}).gap(4);
    P.text(T(good?(D.goal==="muscle"?"Kilo – auf Kurs Richtung Muskelaufbau":"Kilo – auf Kurs Richtung Wunschgewicht"):"Kilo"),22,700,ink,{lh:1.3}).gap(30);
    P.box(150,y=>{ const pts=w.pts, t0=parseIso(pts[0].d).getTime(), t1=Math.max(t0+1,parseIso(pts[pts.length-1].d).getTime());
      const lo=Math.min(...pts.map(p=>p.kg)), hi=Math.max(...pts.map(p=>p.kg)), rg=Math.max(0.5,hi-lo);
      const px=p=>(X+8+(parseIso(p.d).getTime()-t0)/(t1-t0)*(W-16))*K, py=p=>(y+140-(p.kg-lo)/rg*120)*K;
      g.strokeStyle=WR.G; g.lineWidth=5*K; g.lineCap="round"; g.lineJoin="round"; g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(px(p),py(p)):g.moveTo(px(p),py(p))); g.stroke();
      const a=pts[0], b=pts[pts.length-1]; g.fillStyle=sub; g.beginPath(); g.arc(px(a),py(a),6*K,0,Math.PI*2); g.fill(); g.fillStyle=WR.G; g.beginPath(); g.arc(px(b),py(b),8*K,0,Math.PI*2); g.fill(); }).gap(10);
    P.box(18,y=>{ P.font(14,400); g.fillStyle=sub; g.textAlign="left"; g.fillText(T("Tag 1")+" · "+de(w.from.kg,1)+" kg",X*K,(y+14)*K); g.textAlign="right"; g.fillText(T("Ende "+D.name)+" · "+de(w.to.kg,1)+" kg",(X+W)*K,(y+14)*K); });
  }
  if(kind==="sleep"){
    if(D.sleep){ const h=22+15+6+72+16+60+22;
      P.box(h,y=>{ g.fillStyle=WR.TILE; wrRR(g,X,y,W,h,26); g.fill();
        P.font(15,600); g.fillStyle=sub; g.textAlign="left"; g.fillText(T("Ø Schlaf"),(X+22)*K,(y+36)*K);
        P.font(72,900); g.fillStyle=ink; g.fillText(de(D.sleep.avg,1)+" h",(X+22)*K,(y+43+62)*K);
        const by=D.sleep.by, n=by.length, gp=n>20?3:5, bw=(W-44-gp*(n-1))/n;
        by.forEach((v,i)=>{ const bh=v==null?4:Math.max(6,Math.min(1,v/10)*60); g.fillStyle=v==null?WR.TRACK:v>=7?WR.G:"#3a3d42"; wrRR(g,X+22+i*(bw+gp),y+h-22-bh,bw,bh,Math.min(4,bw/2)); g.fill(); }); });
      if(D.steps) P.gap(12); }
    if(D.steps){ const km=Math.round(D.steps*0.75/1000), h=22+15+6+56+(km>=1?8+22:0)+22;
      P.box(h,y=>{ g.fillStyle=WR.TILE; wrRR(g,X,y,W,h,26); g.fill();
        P.font(15,600); g.fillStyle=sub; g.textAlign="left"; g.fillText(T("Schritte"),(X+22)*K,(y+36)*K);
        P.font(56,900); g.fillStyle=ink; g.fillText(de(D.steps),(X+22)*K,(y+43+48)*K);
        if(km>=1){ P.font(17,700); g.fillStyle=WR.G; g.fillText(T("Ungefähr "+de(km)+" km zu Fuß."),(X+22)*K,(y+43+56+8+18)*K); } }); }
  }
  if(kind==="skin"){
    const s=D.skin;
    P.text(T("Dein Hautbild"),16,600,sub).gap(6);
    P.box(96,y=>{ P.font(56,900); g.textAlign="left"; g.fillStyle=sub; const a=de(s.a.v,1); g.fillText(a,X*K,(y+80)*K); let x=X+g.measureText(a).width/K+14;
      P.font(30,400); g.fillText("→",x*K,(y+76)*K); x+=g.measureText("→").width/K+14; P.font(96,900); g.fillStyle=s.b.v>=s.a.v?WR.G:ink; g.fillText(de(s.b.v,1),x*K,(y+84)*K); }).gap(4);
    P.text(T("Woche "+s.a.w+" bis Woche "+s.b.w),18,700,ink).gap(28);
    P.box(150,y=>{ const n=s.wk.length, gp=14, bw=(W-gp*(n-1))/n;
      s.wk.forEach((x,i)=>{ const bh=x.v==null?4:x.v/10*118; g.fillStyle=x.w===s.b.w?WR.G:"#2a2d31"; wrRR(g,X+i*(bw+gp),y+122-bh,bw,bh,12); g.fill();
        P.font(13,400); g.fillStyle=sub; g.textAlign="center"; g.fillText("W"+x.w,(X+i*(bw+gp)+bw/2)*K,(y+144)*K); }); });
    if(s.tip){ const txt=T("Auffällig")+": "+T(s.tip.t)+(s.tip.sub?" ("+T(s.tip.sub)+")":"")+" · "+T("Hautbild")+" "+wrSigned(s.tip.d,1);
      const ls=P.lines(txt,16,400,W-32), h=32+ls.length*16*1.45; P.gap(22).box(h,y=>{ g.fillStyle=WR.TILE; wrRR(g,X,y,W,h,18); g.fill(); P.font(16,400); g.fillStyle=ink; g.textAlign="left"; ls.forEach((l,i)=>g.fillText(l,(X+16)*K,(y+16+13+i*16*1.45)*K)); }); }
  }
  if(kind==="sum"){
    const tiles=[]; if(D.score!=null) tiles.push(["Ø Tages-Score",String(D.score)]); if(D.logged) tiles.push(["Längste Serie",D.streak+(D.streak===1?" Tag":" Tage")]);
    if(D.wo) tiles.push([D.wo===1?"Training":"Trainings",String(D.wo)]); if(D.weight) tiles.push(["Gewicht seit Tag 1",wrSigned(D.weight.delta,1)+" kg"]);
    if(D.sleep) tiles.push(["Ø Schlaf",de(D.sleep.avg,1)+" h"]); if(D.skin) tiles.push(["Ø Hautbild",de(D.skin.m,1)+" / 10"]);
    if(D.steps&&tiles.length<6) tiles.push(["Schritte",de(D.steps)]);
    const tl=tiles.slice(0,6), rows=Math.ceil(tl.length/2), topTxt=D.top.length?T("Top-Lebensmittel")+": "+D.top.slice(0,3).map(f=>f.name).join(" · "):"";
    const tlines=topTxt?P.lines(topTxt,14,400,W-44):[], h=22+22+18+80+(tlines.length?8+tlines.length*20:0)+(rows?18+rows*73-10:0)+22;
    P.box(h,y=>{ const gr=g.createLinearGradient(X*K,y*K,(X+W*0.55)*K,(y+h*0.9)*K); gr.addColorStop(0,"#173a26"); gr.addColorStop(1,WR.BG);
      g.fillStyle=gr; wrRR(g,X,y,W,h,30); g.fill(); g.strokeStyle=WR.TRACK; g.lineWidth=1*K; wrRR(g,X,y,W,h,30); g.stroke();
      wrLogo(g,X+22,y+22,22,WR.G); P.font(14,700); g.fillStyle=ink; g.textAlign="left"; g.fillText("Life Maxxing",(X+52)*K,(y+38)*K);
      P.font(40,900); g.fillText(D.name,(X+22)*K,(y+62+36)*K); g.fillText(D.m.slice(0,4),(X+22)*K,(y+62+76)*K);
      let yy=y+62+80; if(tlines.length){ yy+=8; P.font(14,400); g.fillStyle=sub; tlines.forEach((l,i)=>g.fillText(l,(X+22)*K,(yy+15+i*20)*K)); yy+=tlines.length*20; }
      if(rows){ yy+=18; const tw=(W-44-10)/2; tl.forEach((x,i)=>{ const tx=X+22+(i%2)*(tw+10), ty=yy+Math.floor(i/2)*73; g.fillStyle="rgba(27,28,31,.92)"; wrRR(g,tx,ty,tw,63,18); g.fill();
        P.font(12,500); g.fillStyle=sub; g.fillText(T(x[0]),(tx+14)*K,(ty+24)*K); P.font(24,900); g.fillStyle=ink; g.fillText(T(x[1]),(tx+14)*K,(ty+52)*K); }); } });
  }
}
function wrColors(kind){ return kind==="intro"?{bg:WR.G, ink:WR.DARK, sub:"rgba(6,20,12,.6)"}:{bg:WR.BG, ink:WR.INK, sub:WR.INK2}; }
// Ein Bild der Folie: ohne Kopfzeile für die Anzeige in der App, mit Kopfzeile (Logo, Monat) zum Teilen (1080 × 1920)
function wrCanvas(kind,D,share){
  const K=WR_K, Hd=share?1920/K:600, c=document.createElement("canvas"); c.width=1080; c.height=Math.round(Hd*K);
  const g=c.getContext("2d"), col=wrColors(kind); g.fillStyle=col.bg; g.fillRect(0,0,c.width,c.height);
  const top=share?80:0, area=share?Hd-80-40:Hd;
  const m=wrPen(g,true,20,350); wrDraw(kind,D,m,col);
  const P=wrPen(g,false,20,350); P.y=top+Math.max(0,(area-m.y)/2);
  // Nicht genug Platz (sehr viele Zeilen): oben anfangen statt abschneiden
  if(m.y>area) P.y=top;
  wrDraw(kind,D,P,col);
  if(share){ wrLogo(g,20,30,22,col.ink===WR.DARK?WR.DARK:WR.G); P.font(14,700); g.fillStyle=col.ink; g.textAlign="left"; g.fillText("Life Maxxing",50*K,46*K);
    const w1=g.measureText("Life Maxxing").width/K; P.font(13,400); g.fillStyle=col.sub; g.fillText("· "+D.label,(50+w1+8)*K,46*K); }
  return c;
}

// ---------- Ablauf: Hinweis, Story ----------
function wrStart(){
  try{
    if(!state.onboarded||(typeof termsOk==="function"&&!termsOk())) return;
    const q=new URLSearchParams(location.search).get("wrapped");
    if(q==="test"||q==="demo"){ wrOpenBanner(wrPrevMonth(),q==="demo"); return; }
    const m=wrPrevMonth(), st=state.wrap||(state.wrap={});
    if(st.done===m) return;
    if(st.m!==m){ st.m=m; st.shown=0; }
    if(st.shown>=WR_MAX_SHOWN){ st.done=m; save(); return; }
    if(!wrData(m)){ st.done=m; save(); return; }    // zu wenig Einträge im Vormonat: dieses Mal keine Story
    st.shown++; save(); wrOpenBanner(m,false);
  }catch(e){}
}
function wrOpenBanner(m,demo){
  let D=null; try{ D=demo?wrDemo(m):wrData(m); }catch(e){}
  if(!D){ if(demo||new URLSearchParams(location.search).get("wrapped")) toast("Zu wenig Einträge im Vormonat für einen Rückblick"); return; }
  ui.wrBanner={m, demo, D, t0:Date.now()}; render();
  clearTimeout(ui.wrT); ui.wrT=setTimeout(()=>{ if(!ui.wrBanner) return; ui.wrLast=ui.wrBanner; ui.wrBanner=null; const n=document.querySelector("#app > .wr-banner"); if(n){ n.classList.add("out"); setTimeout(()=>n.remove(),200); } },WR_SHOW_MS);
}
function wrDone(m){ const st=state.wrap||(state.wrap={}); st.done=m; save(); }
function wrLayer(){
  if(ui.wr){ const w=ui.wr, kind=w.slides[w.i], col=wrColors(kind);
    if(!w.img[w.i]){ try{ w.img[w.i]=wrCanvas(kind,w.D,false).toDataURL("image/png"); }catch(e){ w.img[w.i]=""; } }
    const bars=w.slides.map((_,i)=>`<i class="${i<=w.i?"on":""}"></i>`).join("");
    return `<div class="wr${kind==="intro"?" wr-light":""}" style="background:${col.bg};color:${col.ink}" role="dialog" aria-modal="true" aria-label="${esc(T("Dein "+w.D.name+"-Rückblick"))}">
      <div class="wr-bars">${bars}</div>
      <div class="wr-head"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="${kind==="intro"?WR.DARK:WR.G}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l7-6 7 6"/><path d="M5 19l7-6 7 6"/></svg><b class="notr">Life Maxxing</b><span class="grow" style="color:${col.sub}">· ${esc(w.D.label)}</span><button class="wr-x" data-act="wr-close" aria-label="Schließen">${WR_X}</button></div>
      <div class="wr-stage">${w.img[w.i]?`<img src="${w.img[w.i]}" alt="">`:""}<button class="wr-prev" data-act="wr-nav" data-d="-1" aria-label="Zurück"></button><button class="wr-next" data-act="wr-nav" data-d="1" aria-label="Weiter"></button></div>
      ${w.i===0?`<p class="wr-hint">Tippe rechts für weiter, links für zurück</p>`:""}
      <div class="wr-btns"><button class="wr-b ghost" data-act="wr-save">Speichern</button><button class="wr-b" data-act="wr-share">Teilen</button></div>
    </div>`; }
  if(ui.wrBanner){ const b=ui.wrBanner, el=Date.now()-b.t0;
    return `<div class="wr-banner"><button class="wr-open" data-act="wr-open"><span class="wr-tile">${b.D.score!=null?`<b>${b.D.score}</b><small>Ø Score</small>`:WR_LOGO}</span><span class="grow"><small>Neu</small><b>${esc(T("Dein "+b.D.name+"-Rückblick"))}</b></span></button><button class="wr-x" data-act="wr-dismiss" aria-label="Schließen">${WR_X}</button><i class="wr-run" style="animation-duration:${WR_SHOW_MS}ms;animation-delay:-${Math.min(el,WR_SHOW_MS)}ms"></i></div>`; }
  return "";
}
const WR_X='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const WR_LOGO='<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l7-6 7 6"/><path d="M5 19l7-6 7 6"/></svg>';

// Klicks (aus dem zentralen Klick-Verteiler in app.js); true = erledigt
function wrAct(act,el){
  if(act==="wr-open"){ const b=ui.wrBanner||ui.wrLast; ui.wrLast=null; if(!b) return true; clearTimeout(ui.wrT); ui.wrBanner=null; if(!b.demo) wrDone(b.m);
    ui.wr={m:b.m, D:b.D, slides:wrSlides(b.D), i:0, img:[]}; render(); return true; }
  if(act==="wr-dismiss"){ const b=ui.wrBanner; clearTimeout(ui.wrT); ui.wrBanner=null; if(b&&!b.demo) wrDone(b.m); render(); return true; }
  if(act==="wr-close"){ ui.wr=null; render(); return true; }
  if(act==="wr-nav"){ const w=ui.wr; if(!w) return true; const n=w.i+(+el.dataset.d||0);
    if(n>=w.slides.length){ ui.wr=null; } else w.i=Math.max(0,n); render(); return true; }
  if(act==="wr-save"||act==="wr-share"){ wrShare(act==="wr-save"); return true; }
  return false;
}
async function wrShare(saveOnly){
  const w=ui.wr; if(!w) return; const kind=w.slides[w.i];
  let url; try{ url=wrCanvas(kind,w.D,true).toDataURL("image/png"); }catch(e){ toast("Bild konnte nicht erstellt werden"); return; }
  const name="life-maxxing-"+w.m+"-"+(w.i+1)+".png";
  // Datei sofort bauen: Teilen muss direkt nach dem Tippen passieren (iPhone)
  try{ const b=atob(url.split(",")[1]), a=new Uint8Array(b.length); for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i);
    const file=new File([a],name,{type:"image/png"});
    if(await natShareFile(file)) return;
    if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file]}); return; }
  }catch(e){ if(natCancel(e)) return; }
  if(istStoreApp()){ toast("Teilen klappt hier nicht"); return; }   // in der Store-App gibt es keinen Download
  // Kein Teilen möglich (Computer): herunterladen
  try{ const a=document.createElement("a"); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); toast(saveOnly?"Gespeichert":"Bild heruntergeladen – jetzt teilen"); }catch(e){ toast("Bild konnte nicht gespeichert werden"); }
}

// ---------- Beispieldaten zum Testen (?wrapped=demo) – nur im Speicher, wird nie gespeichert ----------
function wrDemo(m){
  const real=state, days=wrMonthDays(m), start=addDays(days[0],-8), S=JSON.parse(JSON.stringify(real));
  S.days={}; S.weights=[]; S.workouts=[]; S.profile.goal=real.profile.goal||"muscle";
  const ids=["ei","skyr","hafer","lachs","rind","huhn","reis","banane","kartoffel"].filter(id=>foods().some(f=>f.id===id));
  let i=0; for(let s=start;s<=days[days.length-1];s=addDays(s,1),i++){
    const d={meals:[],water:6+(i%3),sleep:6+((i*7)%5)*0.5,steps:5000+((i*1733)%7000)};
    if(i%9!==4) ids.slice(0,3+(i%4)).forEach((id,k)=>d.meals.push({uid:"d"+i+k,id:ids[(k+i)%ids.length]===id?id:ids[(k*2+i)%ids.length],slot:["breakfast","lunch","dinner","snack"][k%4],portion:120+k*40}));
    if(i%2) d.skin=Math.min(10,Math.max(1,5+Math.round(i/8)+(i%3===0?-1:0)));
    S.days[s]=d;
    if(i%3===0) S.weights.push({date:s,kg:+(78+i*0.04).toFixed(1)});
    if(i%2===0) S.workouts.push({id:"w"+i,date:s,name:"Training",min:45+(i%3)*5,volume:4200+i*40,sets:12,exercises:[{id:"bp",sets:[{kg:60+Math.floor(i/6)*2.5,reps:6,done:true},{kg:60+Math.floor(i/6)*2.5,reps:6,done:true}]}]});
  }
  state=S; try{ return wrData(m); } finally { state=real; }
}
