// Life Maxxing – Einkaufsliste zum Essensplan.
// Gemerkt wird je Zutat, WIE VIEL schon gekauft ist (e.buy). Steigt der Bedarf (anderes Rezept, mehr Personen), steht nur der fehlende Rest wieder da.
// Beim Eintragen einer Mahlzeit wird das Verbrauchte abgezogen. Eigene Einträge (e.items) bleiben auch bei einem neuen Plan stehen.
const EK_MAX=100, EK_DAYS=10, EK_BASIS=["g-olivenol","g-kokosol","g-butter","g-honig","g-sojasauce","g-sesam"];   // Vorrat: hat man meist da, wird nur zum Prüfen gezeigt
const EK_EX={"g-zwiebel":["🧅","Gemüse"],"g-knoblauch":["🧄","Gemüse"],"g-zitrone":["🍋","Obst"]};
// So steht es im Laden: [essbare Gramm pro Einheit, Einzahl, Mehrzahl]. Übliche Größen, immer aufgerundet, die genaue Menge steht daneben.
// So viel darf fehlen, ohne dass etwas Gekauftes wieder auf die Liste kommt: kleine Schwankungen der Mengen, bei ganzen Stücken etwas mehr (160 oder 200 g Birne ist beides „1 Stück“)
const ekTol=(id,g)=>Math.max(10,g*.12,EK_UNIT[id]?Math.min(EK_UNIT[id][0],g)*.25:0);
const EK_UNIT={ "g-zitrone":[80,"Stück"],"avocado":[150,"Stück"],"g-gurke":[300,"Stück"],"g-paprika":[150,"Stück"],"g-tomate":[100,"Stück"],"g-zwiebel":[80,"Stück"],"g-karotte":[80,"Stück"],"g-zucchini":[250,"Stück"],"g-aubergine":[250,"Stück"],
  "g-susskartoffel":[200,"Stück"],"banane":[120,"Stück"],"apfel":[180,"Stück"],"g-orange":[150,"Stück"],"g-kiwi":[75,"Stück"],"g-pfirsich":[150,"Stück"],"g-birne":[170,"Stück"],"g-mango":[200,"Stück"],"g-ananas":[500,"Stück"],"g-granatapfel":[150,"Stück"],"g-kurbis":[800,"Stück"],
  "g-knoblauch":[40,"Knolle","Knollen"],"g-lauch":[150,"Stange","Stangen"],"g-fruhlingszwiebel":[100,"Bund"],"g-radieschen":[150,"Bund"],"brokkoli":[350,"Kopf","Köpfe"],"g-blumenkohl":[600,"Kopf","Köpfe"],"g-salat":[250,"Kopf","Köpfe"],"g-chinakohl":[700,"Kopf","Köpfe"],"g-staudensellerie":[400,"Staude","Stauden"],
  "g-rucola":[125,"Packung","Packungen"],"g-feldsalat":[125,"Packung","Packungen"],"g-spinat":[250,"Packung","Packungen"],"g-champignons":[250,"Packung","Packungen"],"beeren":[250,"Packung","Packungen"],"g-himbeeren":[125,"Packung","Packungen"],"g-brombeeren":[125,"Packung","Packungen"],
  "g-kichererbsen":[240,"Dose","Dosen"],"g-weisse-bohnen":[240,"Dose","Dosen"],"g-kidneybohnen":[240,"Dose","Dosen"],"g-schwarze-bohnen":[240,"Dose","Dosen"],"g-mais":[240,"Dose","Dosen"],"thunfisch":[140,"Dose","Dosen"],
  "tofu":[200,"Packung","Packungen"],"g-feta":[200,"Packung","Packungen"],"g-mozzarella":[125,"Kugel","Kugeln"],"g-hummus":[200,"Becher"],"g-sahne":[200,"Becher"],"g-huttenkase":[200,"Becher"],"g-oliven":[150,"Glas","Gläser"],"g-gewurzgurken":[350,"Glas","Gläser"],"g-kokosraspel":[200,"Packung","Packungen"] };
// Gewürze und Kräuter stehen nur im Kochtext, nicht in den Zutaten. Zum Prüfen mit anzeigen
const EK_SPICE=["Petersilie","Basilikum","Dill","Minze","Koriander","Schnittlauch","Rosmarin","Salbei","Thymian","Oregano","Ingwer","Zimt","Kurkuma","Kreuzkümmel","Paprikapulver","Currypulver"];
const ekRnd=g=>g<30?Math.ceil(g/5)*5:g<100?Math.ceil(g/10)*10:Math.ceil(g/50)*50;
const ekLiq=f=>f.liquid||["g-vollmilch","g-sojadrink"].includes(f.id);
function ekClean(e){
  const o=x=>x&&typeof x==="object"&&!Array.isArray(x), old=addDays(todayIso(),-EK_DAYS), B=o(e.buy)?e.buy:{}; e.buy={};
  for(const id in B) if(o(B[id])&&B[id].g>0&&Number.isFinite(B[id].g)&&typeof B[id].d==="string"&&B[id].d>=old) e.buy[id]=Object.assign({g:Math.min(20000,B[id].g),d:B[id].d},B[id].was>0&&B[id].was<20000?{was:B[id].was}:{});
  e.miss=Array.isArray(e.miss)?e.miss.filter(x=>typeof x==="string").slice(-60):[];
  e.items=Array.isArray(e.items)?e.items.filter(x=>o(x)&&typeof x.t==="string"&&x.t.trim()).slice(-EK_MAX).map(x=>({i:String(x.i||uid()),t:x.t.trim().slice(0,60),got:!!x.got})):[];
}
// Neuer Plan: Frisches (Fleisch, Fisch, Beeren, Salat), das vor mehr als 3 Tagen gekauft wurde, zählt nicht mehr als da
function ekFresh(e){ const old=addDays(todayIso(),-3), F=[...RZ_IN.Fleisch,...RZ_IN.Fisch,...RZ_IN.Krebstiere,"beeren","g-erdbeeren","g-himbeeren","g-brombeeren","g-salat","g-rucola","g-feldsalat","g-spinat","g-champignons"]; for(const id in e.buy) if(id!=="thunfisch"&&F.includes(id)&&e.buy[id].d<old) delete e.buy[id]; }
// Mahlzeit gegessen: Verbrauchtes vom Gekauften abziehen (und merken, damit „Rückgängig“ es zurückgibt). Beim Doppelt-Kochen ist auch der nächste Mittag verbraucht.
function ekUse(d,s,x,N){
  const e=epMem(), P=e.d[d][s], bt={}, warm=ekCooked(d,P), nx=(e.d[addDays(d,1)]||{}).lunch, both=s==="dinner"&&nx&&nx.rest&&nx.id===P.id, L=x.L.concat(both?((epDay(addDays(d,1)).X.lunch||{}).L||[]):[]);
  if(!warm) L.forEach(i=>{ const id=i.f.id==="g-kartoffelpuree"?"kartoffel":i.f.id, h=e.buy[id]; if(!h) return;   // Reste von gestern sind schon abgezogen
    const t=Math.min(h.g,i.g*e.pers); h.g-=t; bt[id]=(bt[id]||0)+t; if(h.g<1) delete e.buy[id]; });
  P.u=N[0].uid; P.us=N.map(m=>m.uid); P.bt=bt; delete P.back; if(both) nx.cook=P.us;
}
// Mahlzeit wieder aus dem Tagebuch gelöscht: Verbrauchtes kommt zurück (x.back). Doch wieder da („Rückgängig“): erneut abziehen
function ekSync(e,x,eaten){
  if(!eaten===!!x.back) return;
  for(const id in x.bt||{}){ const h=(e.buy[id]||{}).g||0, g=eaten?h-x.bt[id]:h+x.bt[id]; if(g>=1) e.buy[id]={g,d:(e.buy[id]||{}).d||todayIso()}; else delete e.buy[id]; }
  if(eaten) delete x.back; else x.back=1;
}
// Reste von gestern sind schon gekocht, solange das Abendessen von gestern im Tagebuch steht
const ekCooked=(d,x)=>!!(x&&x.rest&&Array.isArray(x.cook)&&((state.days[addDays(d,-1)]||{}).meals||[]).some(m=>x.cook.includes(m.uid)));
function epShop(){
  const e=epMem(), H=rzMem().have, S=new Map(), D=epDays();
  D.forEach(d=>{ const v=epDay(d); for(const s in v.X){ if(ekCooked(d,v.P[s])) continue; v.X[s].L.forEach(i=>{ const id=i.f.id, o=S.get(id)||{f:i.f,g:0,days:new Set()}; o.g+=i.g*e.pers; o.days.add(d); S.set(id,o); }); } });
  // Kartoffelpüree kauft man als Kartoffeln
  { const k="g-kartoffelpuree", p=S.get(k); if(p){ const f=rzFood("kartoffel"), o=S.get("kartoffel")||{f,g:0,days:new Set()}; o.g+=p.g; p.days.forEach(d=>o.days.add(d)); S.set("kartoffel",o); S.delete(k); } }
  if(Array.isArray(e.got)){ e.got.forEach(id=>{ const o=S.get(id); if(o&&!e.buy[id]) e.buy[id]={g:o.g,d:todayIso()}; }); delete e.got; }   // Haken aus älteren Versionen übernehmen
  const L=[...S.values()].map(o=>{
    const id=o.f.id, basis=EK_BASIS.includes(id), dry=RZ_DRY[id]||1, U=EK_UNIT[id], have=(e.buy[id]||{}).g||0, open=o.g-have, got=!basis&&have>0&&open<=ekTol(id,o.g), g=got?o.g:open, X=RZ_NAME[id]||null;
    let a, sub="", full=o.g;   // full: was nach dem Abhaken als gekauft gilt (ganze Packungen)
    if(id==="ei"){ const n=Math.ceil(g/60-.05); a=`${n} Stück`; full=Math.max(o.g,have+n*60); }
    else if(["brot","g-knackebrot"].includes(id)){ const w=id==="brot"?45:10, n=Math.ceil(g/w-.05); a=n===1?"1 Scheibe":`${n} Scheiben`; }
    else if(U){ const n=Math.max(1,Math.ceil(g/U[0]-.08)); a=`${n} ${n>1&&U[2]||U[1]}`; full=(got?0:have)+n*U[0]; const r=ekRnd(g); sub="ca. "+(r>=1000?de(r/1000,r%1000?(r%100?2:1):0)+" kg":r+" g"); }
    else { const r=ekRnd(g*dry), liq=ekLiq(o.f); a=r>=1000?de(r/1000,r%1000?(r%100?2:1):0)+(liq?" l":" kg"):de(r)+(liq?" ml":" g"); full=(got?0:have)+r/dry; }
    return {id,n:RZ_EN[id]||(RZ_DRY[id]&&X?X.n:o.f.name),dry:!!RZ_DRY[id],e:(X||{}).e||(EK_EX[id]||[])[0]||"🧂",a,sub,full:Math.max(full,o.g),g:o.g,more:!got&&have>5,basis,got,days:[...o.days].sort(),have:!basis&&!!X&&X.id===id&&H.includes(id)&&!e.miss.includes(id)}; });
  const G=[], on=L.filter(x=>!x.basis&&!x.have&&!x.got);
  RZ_PICK.forEach(([t,K])=>{ const ids=K.map(x=>x[0]), M=on.filter(x=>RZ_NAME[x.id]?ids.includes(RZ_NAME[x.id].id):(EK_EX[x.id]||[])[1]===t); if(M.length) G.push([t,M]); });
  const done=L.filter(x=>!x.basis&&!x.have&&x.got), own=e.items.filter(x=>!x.got), ownDone=e.items.filter(x=>x.got);
  const sp=new Set(); D.forEach(d=>{ const v=epDay(d); for(const q in v.X) if(!ekCooked(d,v.P[q])){ const t=v.X[q].r.a.join(" "); EK_SPICE.forEach(w=>{ if(t.includes(w)) sp.add(w); }); } });
  return {S:[...sp],G,V:L.filter(x=>x.have),B:L.filter(x=>x.basis),done,own,ownDone,left:on.length+own.length,n:on.length+done.length+e.items.length};
}
const epName=x=>`<span class="rz-nm">${x.n.replace(/ gekocht$| \(roh\)$/,"")}</span>`;
const ekLeft=n=>n===0?"Alles eingekauft":n===1?"1 Sache offen":`${n} Sachen offen`;
function ekButton(){ const s=epShop(); return `<button class="rz-have on" data-act="open" data-type="rz-einkauf"><span class="rz-pics" aria-hidden="true"><i>🛒</i></span><span class="grow"><b>Einkaufsliste</b><span class="sub">${s.n?ekLeft(s.left):"Eigene Einträge hinzufügen"}</span></span><span class="chev">›</span></button>`; }
// Knopf neben „Mahlzeiten“ auf „Heute“: immer da, mit der Zahl der offenen Sachen
function ekHead(){ const n=epMem().items.length||epDays().length?epShop().left:0; return `<button class="link ek-head" data-act="open" data-type="rz-einkauf"><span aria-hidden="true">🛒</span> <span>Einkaufsliste</span>${n?` <span class="ek-n1 notr">${n}</span>`:""}</button>`; }
function epShopSheet(){
  epSync(); const e=epMem(), s=epShop(), D=epDays(), many=D.length>1, dn=x=>many?x.days.map(d=>fmtD(parseIso(d),{weekday:"short"})).join(" · "):"";
  const row=x=>`<button class="ep-it ${x.got||x.have?"got":""}" data-act="${x.have?"ek-buy":"ep-got"}" data-id="${x.id}" role="checkbox" aria-checked="${!!(x.got||x.have)}"><i class="ep-c" aria-hidden="true">${x.got||x.have?"✓":""}</i><span class="grow">${epName(x)}${x.dry?` <small>(<span>trocken</span>)</small>`:""}${x.got||x.have?"":`<small class="ek-d">${[x.more?"<span>Rest</span>":"",dn(x)?`<span class="notr">${dn(x)}</span>`:""].filter(Boolean).join(" · ")}</small>`}</span><span class="ek-a"><b>${x.a}</b>${x.sub&&!x.got&&!x.have?`<small>${x.sub}</small>`:""}</span></button>`;
  const own=x=>`<div class="ek-own"><button class="ep-it ${x.got?"got":""}" data-act="ek-own" data-id="${esc(x.i)}" role="checkbox" aria-checked="${x.got}"><i class="ep-c" aria-hidden="true">${x.got?"✓":""}</i><span class="grow notr">${esc(x.t)}</span></button><button class="ek-x" data-act="ek-del" data-id="${esc(x.i)}" aria-label="Entfernen">×</button></div>`;
  const late=addDays(todayIso(),3), cold=s.G.filter(([t])=>t===RZ_PICK[0][0]).flatMap(x=>x[1]).some(x=>x.id!=="ei"&&x.id!=="thunfisch"&&x.days.some(d=>d>=late)), nd=s.done.length+s.ownDone.length;
  return `<button class="link rz-back" data-act="open" data-type="rz-plan">‹ <span>Essensplan</span></button><h2>Einkaufsliste</h2>
    ${s.n?`<div class="ek-top"><span class="sub">${ekLeft(s.left)}</span><span class="sub notr">${s.n-s.left} / ${s.n}</span></div><div class="mbar zs-bar"><i style="width:${s.n?(s.n-s.left)/s.n*100:0}%"></i></div>`:""}
    <div class="ek-add"><input id="ek-in" maxlength="600" autocomplete="off" enterkeyhint="done" placeholder="Etwas hinzufügen" aria-label="Etwas hinzufügen"><button class="plus dark" data-act="ek-add" aria-label="Hinzufügen">+</button></div>
    ${D.length?`<div class="row space mt-3"><b>Personen</b><div class="seg rz-pers" role="group" aria-label="Personen">${[1,2,3,4].map(n=>`<button class="${n===e.pers?"on":""}" data-act="ep-set" data-k="pers" data-v="${n}" aria-pressed="${n===e.pers}">${n}</button>`).join("")}</div></div>`:`<p class="sub mt-3">Mit einem Essensplan füllt sich die Liste von selbst.</p>`}
    ${s.own.length?`<b class="rz-gt">Eigene Einträge</b><div class="ep-its">${s.own.map(own).join("")}</div>`:""}
    ${s.G.map(([t,L])=>`<b class="rz-gt">${t}</b><div class="ep-its">${L.map(row).join("")}</div>${cold&&t===RZ_PICK[0][0]?`<p class="sub ek-n">Fleisch und Fisch für spätere Tage einfrieren oder erst dann kaufen.</p>`:""}`).join("")}
    ${nd?`<div class="ek-h"><b>Im Wagen</b>${s.ownDone.length?`<button class="link" data-act="ek-clean">Eigene entfernen</button>`:`<span class="sub notr">${nd}</span>`}</div><div class="ep-its">${s.done.map(row).join("")}${s.ownDone.map(own).join("")}</div>`:""}
    ${s.V.length?`<b class="rz-gt">Hast du schon</b><div class="ep-its">${s.V.map(row).join("")}</div><p class="sub ek-n">Doch nicht da? Antippen, dann kommt es auf die Liste.</p>`:""}
    ${s.B.length||s.S.length?`<b class="rz-gt">Noch genug da?</b><div class="yfilter ek-b">${s.B.map(x=>x.n).concat(s.S).map(n=>{ const t=tr(n), on=e.items.some(i=>i.t.toLowerCase()===t.toLowerCase()); return `<button class="${on?"on":""}" data-act="ek-basis" data-v="${esc(t)}" aria-pressed="${on}"><span class="notr">${on?"✓":"+"} ${esc(t)}</span></button>`; }).join("")}</div>`:""}
    ${s.n?`<div class="rz-foot"><button class="pill primary" data-act="ep-share">Liste teilen</button></div>`:""}`;
}
async function epShare(){
  const s=epShop(), up=t=>t?t[0].toUpperCase()+t.slice(1):t, T=x=>up(tr(x.n.replace(/ gekocht$| \(roh\)$/,""))), all=!s.left;
  const G=all?[["Im Wagen",s.done]]:s.G, own=all?s.ownDone:s.own, line=x=>"– "+T(x)+(x.dry?" ("+tr("trocken")+")":"")+": "+tr(x.a);
  const txt=tr("Einkaufsliste")+"\n"+(own.length?"\n"+tr("Eigene Einträge")+"\n"+own.map(x=>"– "+x.t).join("\n")+"\n":"")+G.filter(g=>g[1].length).map(([t,L])=>"\n"+tr(t)+"\n"+L.map(line).join("\n")).join("\n");
  try{ const S=natPlugins().Share; if(S){ await S.share({text:txt}); return; } if(navigator.share){ await navigator.share({text:txt}); return; } await navigator.clipboard.writeText(txt); toast("Liste kopiert"); }catch(e){ if(natCancel(e)) return; try{ await navigator.clipboard.writeText(txt); toast("Liste kopiert"); }catch(_){ toast("Teilen klappt hier nicht"); } }
}
function ekAdd(e){
  const el=document.getElementById("ek-in"), T=String(el&&el.value||"").replace(/(\d),(?=\d)/g,"$1\u0001").split(/[,;\n]/).map(x=>x.replace(/\u0001/g,",").trim()).filter(Boolean);   // „1,5 l Milch“ bleibt zusammen
  if(!T.length){ if(el) el.focus(); return; }
  let full=false; T.forEach(t=>{ const old=e.items.find(x=>x.t.toLowerCase()===t.toLowerCase()); if(old) old.got=false; else if(e.items.length>=EK_MAX) full=true; else e.items.push({i:uid(),t:t.slice(0,60),got:false}); }); el.value=""; save(); render(); if(full) toast("Die Liste ist voll");
  const n=document.getElementById("ek-in"); if(n) n.focus({preventScroll:true});
}
// Aktionen der Liste. true = erledigt
function ekAct(act,el,e){
  const id=el.dataset.id;
  if(act==="ep-got"){ const x=[...epShop().G.flatMap(g=>g[1]),...epShop().done].find(y=>y.id===id); if(!x) return true; const was=(e.buy[id]||{}).was; if(x.got){ if(was&&x.g-was>ekTol(id,x.g)) e.buy[id]={g:was,d:todayIso()}; else delete e.buy[id]; } else { const h=(e.buy[id]||{}).g||0; e.buy[id]=Object.assign({g:x.full,d:todayIso()},h>5?{was:h}:{}); } }
  else if(act==="ek-buy") e.miss=[...e.miss.filter(x=>x!==id),id];
  else if(act==="ek-own"){ const x=e.items.find(y=>y.i===id); if(x) x.got=!x.got; }
  else if(act==="ek-del"){ const i=e.items.findIndex(y=>y.i===id); if(i<0) return true; const x=e.items.splice(i,1)[0]; save(); toast("Entfernt",{fn:()=>{ epMem().items.splice(i,0,x); }}); return true; }
  else if(act==="ek-clean"){ const old=e.items.slice(); e.items=e.items.filter(x=>!x.got); save(); toast("Entfernt",{fn:()=>{ epMem().items=old; }}); return true; }
  else if(act==="ek-basis"){ const t=el.dataset.v, lc=t.toLowerCase(), k=e.items.some(x=>x.t.toLowerCase()===lc); e.items=k?e.items.filter(x=>x.t.toLowerCase()!==lc):[...e.items,{i:uid(),t,got:false}]; }
  else if(act==="ek-add"){ ekAdd(e); return true; }
  else if(act==="ep-share"){ epShare(); return true; }
  else return false;
  save(); return true;
}
document.addEventListener("keydown",x=>{ if(x.target&&x.target.id==="ek-in"&&x.key==="Enter"){ x.preventDefault(); ekAdd(epMem()); } });
// ---------- Plan bleibt passend, wenn sich Antworten ändern ----------
// Ernährung, Unverträglichkeiten, „meiden“ oder „mag ich nicht“ geändert: Unpassendes wird getauscht. Neue Primal-Art oder anderer Tagesablauf: offene Tage neu geplant.
function epSync(){
  const e=epMem(), g=gesAns(), a=JSON.stringify([g.intol||[],g.meiden||[],rzMem().nope]), b=JSON.stringify([g.stil||"",primalArt(),rhythm()]); if(e.sig===a+b) return;
  const first=typeof e.sig!=="string", style=!first&&!e.sig.endsWith(b); e.sig=a+b; if(e.rh&&e.rh!==rhythm()) e.own=false; e.rh=rhythm(); const D=epDays(); if(!D.length){ save(); return; }
  let n=0; const d0=dietCtx(), A=rzAsk(); epMem();
  if(style){ const c=epCtx("neu"+b); D.forEach(d=>{ if(Object.values(e.d[d]).some(x=>!epEaten(d,x))){ epMakeDay(d,c); n++; } }); }
  else D.forEach(d=>EP_M.forEach(s=>{ const x=(e.d[d]||{})[s]; if(!x||epEaten(d,x)) return; const r=epRec(x); if(rzOk(r,d0)&&!rzClash(r,A)) return; const id=x.id; epSwap(d,s); const y=(e.d[d]||{})[s]; if(y&&y.id===id&&!rzOk(epRec(y),d0)) delete e.d[d][s]; n++; }));
  if(n&&!first) ui.epAdapted=true; save();
}
// Zum Kochen: ganze Menge, wenn für mehrere Personen oder für morgen mitgekocht wird
function epCook(plan,x){
  if(!plan) return ""; const e=epMem(), nx=(e.d[addDays(plan.d,1)]||{}).lunch, both=plan.s==="dinner"&&nx&&nx.rest&&nx.id===x.r.id; if(!both&&e.pers<2) return "";
  const S=new Map(), add=L=>L.forEach(i=>{ const o=S.get(i.f.id)||{i,g:0}; o.g+=i.g*e.pers; S.set(i.f.id,o); }); add(x.L); if(both){ const y=epDay(addDays(plan.d,1)).X.lunch; if(y) add(y.L); }
  const amt=o=>o.i.f.id==="ei"?`${Math.round(o.g/60)}×`:de(Math.round(o.g/5)*5)+(ekLiq(o.i.f)?" ml":" g");
  return `<div class="fcard ek-cook"><b class="fcard-t">Zum Kochen insgesamt</b><p class="sub">${[both?"<span>Für morgen Mittag mitkochen</span>":"",e.pers>1?`<span>${e.pers} Personen</span>`:""].filter(Boolean).join(" · ")}</p>${[...S.values()].map(o=>`<div class="rz-z"><span>${RZ_EN[o.i.f.id]||esc(o.i.f.name)}</span><b class="notr">${amt(o)}</b></div>`).join("")}</div>`;
}
