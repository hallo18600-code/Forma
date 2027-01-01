// Life Maxxing – Nährwerttabelle von der Packung lesen (nur in der iPhone-App, mit Apples Texterkennung auf dem Gerät).
// Android: Googles Texterkennung meldet Nutzungsdaten an Google. Das passt nicht zu „kein Tracking“, dort tippt man die Werte ab.
// Grundsatz: lieber gar nichts eintragen als etwas Falsches. Übernommen wird nur, wenn
//   1. die Spalte „pro 100 g/ml“ eindeutig ist (nie die Portions-Spalte),  2. Kalorien, Fett, Kohlenhydrate und Eiweiß gefunden sind,
//   3. die Kalorien rechnerisch zu den Nährwerten passen und kJ zu kcal.  Danach vergleicht der Nutzer selbst und speichert.
function packOcr(){ try{ const C=window.Capacitor; return C&&C.isNativePlatform&&C.isNativePlatform()&&C.getPlatform()==="ios"&&C.Plugins&&C.Plugins.Ocr||null; }catch(e){ return null; } }
function packBtn(ziel){ return packOcr()?`<button class="pill ghost w-full ffill-btn" data-act="pack-foto" data-v="${ziel}">Nährwerttabelle fotografieren</button>`:""; }

// Zeilen der Tabelle in den Sprachen der EU (Wörter nach NORM: ohne Akzente, „ä“ = „a“). Reihenfolge wichtig: „davon …“ zuerst.
const PACK_KW=[
  ["sat",/gesattigt|saturat|saturees|saturi|saturad|verzadigd|nasycon|mattat|mattede|mettede|tyydyttyn|telitett|nasicen|zasicen/],
  ["su",/zucker|sugar|sucres|azucar|zuccheri|suiker|cukr|cukier|cukor|socker|sukker|sokeri|acucar|zaharuri|secer|sladkor/],
  ["c",/kohlenhydrat|carbohydrat|glucides|hidratos|carboidrat|hidrati|koolhydrat|weglowodan|kolhydrat|karbohydrat|kulhydrat|hiilihydra|szenhidrat|sacharid|glucide|ugljikohidrat|ogljikovi/],
  ["sa",/\bsalz|\bsalt\b|\bsel\b|\bsal\b|\bsale\b|\bzout\b|\bsol\b|\bsuola\b|\bso\b|\bsare\b/],
  ["p",/eiweiss|protein|eiwit|bialko|bilkovin|feherje|bjelancevin|beljakovin/],
  ["f",/\bfett|\bfat\b|matieres grasses|lipides|\bgrasas?\b|\bgrassi\b|\bvet(ten)?\b|tluszcz|\bfedt\b|\brasva|gordura|lipidos|\bzsir\b|\btuky\b|grasimi|\bmasti\b|\bmascobe\b/]
];
const PACK_NIX=/ballaststoff|fibre|fiber|fibra|fibras|vezels|blonnik|kostfiber|ravintokuitu|einfach ungesattigt|mehrfach|mono-?insatur|poly-?insatur|monoonverzadigd|polyols|polyole|starke|starch|amidon|vitamin|natrium|sodium/;
// „0,5 g“ → 0.5. Unsicheres ergibt null: „< 0,5“ und Zahlen, bei denen das „g“ als 9 gelesen sein kann („0,59“ statt „0,5 g“).
function packNum(t){
  const s=String(t).replace(/(\d)\s+(?=[.,]\d)/g,"$1").replace(/\b[oO](?=[.,]\d)/g,"0").replace(/([.,])[oO]\b/g,"$10").trim();
  if(/[<≤>~]/.test(s)) return null;
  const m=s.match(/^(\d{1,4}(?:[.,]\d{1,2})?)\s*(g|gr|kcal|kj|r|г)?\b/i); if(!m) return null;
  const v=+m[1].replace(",","."); if(!m[2]&&/9$/.test(m[1])) return null;
  return Number.isFinite(v)?v:null;
}
// Wörter mit Rahmen zu Tabellenzeilen ordnen. Leicht schiefe Fotos werden über die Neigung der längsten Zeilen ausgeglichen.
function packRows(blocks){
  const L=[]; (blocks||[]).forEach(b=>(b.lines||[]).forEach(l=>{ const E=(l.elements&&l.elements.length>0?l.elements:[l]).filter(e=>e&&e.text&&e.boundingBox); if(l.confidence!=null&&l.confidence<0.3) return;
    // Zahl und Einheit bleiben zusammen: ganze Zeile verwenden, wenn die Wörter keinen eigenen Rahmen haben
    const same=E.length>1&&E.every(e=>e.boundingBox.left===E[0].boundingBox.left); (same?[l]:E).forEach(e=>{ const r=e.boundingBox; L.push({t:String(e.text),x:r.left,x2:r.left+r.width,y:r.top+r.height/2,h:r.height}); }); }));
  if(!L.length) return [];
  const hs=L.map(e=>e.h).sort((a,b)=>a-b), H=hs[hs.length>>1]||1; L.sort((a,b)=>a.y-b.y);
  const R=[]; for(const e of L){ const r=R[R.length-1]; if(r&&Math.abs(e.y-r.y)<=H*0.55){ r.w.push(e); r.y=r.w.reduce((a,x)=>a+x.y,0)/r.w.length; } else R.push({y:e.y,w:[e]}); }
  R.forEach(r=>r.w.sort((a,b)=>a.x-b.x)); return R;
}
// Zahl und Einheit einer Zeile zu Werten verbinden: [{v, unit, x}]
function packCells(w){
  const out=[]; for(let i=0;i<w.length;i++){ let t=w[i].t, x=w[i].x, x2=w[i].x2; if(!/\d/.test(t)&&!/^[<≤>~]$/.test(t)) continue;
    if(/^[<≤>~]$/.test(t)&&w[i+1]){ t+=w[i+1].t; x2=w[++i].x2; }
    if(w[i+1]&&/^(g|gr|kcal|kj|г)[),;/]?$/i.test(w[i+1].t)){ t+=" "+w[i+1].t; x2=w[++i].x2; }
    // „1532 kJ/365 kcal“ in einem Stück
    const many=[...t.matchAll(/([<≤>~]?\s*[\dOo][\dOo]*(?:[.,][\dOo]{1,2})?)\s*(kcal|kj|gr?|г)?(?![\d.,%])/gi)].filter(m=>/\d/.test(m[1]));
    if(/%/.test(t)) continue;
    many.forEach((m,k)=>out.push({t:(m[1]+" "+(m[2]||"")).trim(),u:(m[2]||"").toLowerCase(),x:x+(x2-x)*(k+0.5)/many.length})); }
  return out;
}
// Ergebnis: {ok:true, v:{kcal,p,c,su,f,sa}} oder {ok:false, why:"spalte"|"werte"|"rechnung"}
function packParse(blocks){
  const R=packRows(blocks), nm=r=>NORM(r.w.map(e=>e.t).join(" ")).replace(/ł/g,"l").replace(/ø/g,"o").replace(/đ/g,"d"), H100=/(?:^|[^\d.,])(100)\s*(g|gr|ml|г)\b/i;
  // Kopfzeile: Wo steht „100 g“? Gibt es daneben Portionen („pro 30 g“, „per serving“, „%“)?
  let col=null; const heads=[];
  R.forEach((r,i)=>{ const T=r.w.map(e=>e.t).join(" "); const m=T.match(H100); if(!m||PACK_KW.some(([k,re])=>re.test(nm(r))&&!/nahrwert|nutrition|valeurs|valori|valores|voeding/.test(nm(r)))) return;
    let at=null; r.w.forEach((e,k)=>{ if(at==null&&/(^|\D)100(\s*(g|gr|ml|г)\b|$)/i.test(e.t)) at=(e.x+e.x2)/2; }); if(at!=null) heads.push({i,at}); });
  if(heads.length) col=heads[0].at; else return {ok:false,why:"spalte"};
  if(heads.some(h=>Math.abs(h.at-col)>200&&h.i!==heads[0].i)&&heads.length>3) return {ok:false,why:"spalte"};
  const found={}, dop=new Set(); let kcal=null, kj=null, tol=0;
  const allX=R.flatMap(r=>packCells(r.w).map(c=>c.x)); if(allX.length) tol=(Math.max(...allX)-Math.min(...allX));
  const pick=C=>{ if(!C.length) return null; const s=C.slice().sort((a,b)=>Math.abs(a.x-col)-Math.abs(b.x-col)); if(s[1]&&Math.abs(Math.abs(s[0].x-col)-Math.abs(s[1].x-col))<tol*0.08) return null; return s[0]; };   // zwei Spalten gleich nah: unsicher
  for(const r of R.slice(heads[0].i)){ const n=nm(r), C=packCells(r.w);
    const kc=pick(C.filter(c=>c.u==="kcal")), j=pick(C.filter(c=>c.u==="kj")); if(kc&&kcal==null) kcal=packNum(kc.t); if(j&&kj==null) kj=packNum(j.t);
    if(PACK_NIX.test(n)&&!/gesattigt|saturat|satur|verzadigd/.test(n)) continue;
    const k=(PACK_KW.find(([,re])=>re.test(n))||[])[0]; if(!k||k==="sat"&&/ungesattigt|unsaturat|insatur|onverzadigd/.test(n)) continue;
    const c=pick(C.filter(c=>c.u!=="kcal"&&c.u!=="kj")); if(!c) continue; const v=packNum(c.t);
    if(k in found){ if(found[k]!==v) dop.add(k); continue; } found[k]=v; }
  dop.forEach(k=>{ found[k]=null; });   // dieselbe Zeile zweimal mit anderem Wert (mehrere Sorten): nicht eindeutig
  const {p,c,f}=found; let su=found.su, sa=found.sa; const sat=found.sat;
  if([kcal,p,c,f].some(v=>v==null)) return {ok:false,why:"werte"};
  if(p+c+f>100.5||kcal>950) return {ok:false,why:"rechnung"};
  const calc=4*p+4*c+9*f, passt=Math.abs(kcal-calc)<=Math.max(8,0.08*Math.max(kcal,calc))||kcal>calc&&kcal-calc<=30&&kcal<=calc*1.2;   // Rest: Ballaststoffe
  if(!passt||kj!=null&&Math.abs(kj/4.184-kcal)>Math.max(4,0.04*kcal)) return {ok:false,why:"rechnung"};
  if(su!=null&&su>c+0.5) return {ok:false,why:"rechnung"}; if(sat!=null&&sat>f+0.5) return {ok:false,why:"rechnung"};
  if(sa!=null&&sa>30) sa=null;
  return {ok:true,v:{kcal,p,c,su:su==null?null:su,f,sa:sa==null?null:sa}};
}
async function packBild(file){   // gedreht und verkleinert, nur für die Erkennung im Speicher
  const url=URL.createObjectURL(file); try{ const im=new Image(); await new Promise((ok,no)=>{ im.onload=ok; im.onerror=no; im.src=url; });
    const s=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight)), cv=document.createElement("canvas"); cv.width=Math.round(im.naturalWidth*s); cv.height=Math.round(im.naturalHeight*s); cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height); return cv.toDataURL("image/jpeg",0.92); } finally{ URL.revokeObjectURL(url); }
}
const PACK_FEHLER={spalte:"Spalte „pro 100 g“ nicht gefunden. Bitte die ganze Tabelle fotografieren oder die Werte abtippen.",werte:"Nicht alles lesbar. Bitte ein gerades, scharfes Foto machen oder die Werte abtippen.",rechnung:"Die gelesenen Werte passen nicht zusammen. Bitte neu fotografieren oder die Werte abtippen."};
// ziel: "c" = neues Lebensmittel, "fx" = Werte eines Produkts korrigieren
function packFill(ziel,v){
  const t=x=>x==null?"":numIn(x);
  if(ziel==="fx") ui.fixDraft={k:t(v.kcal),p:t(v.p),c:t(v.c),s:t(v.su),f:t(v.f),sa:t(v.sa)};
  else ui.fDraft=Object.assign({},ui.fDraft,{"c-kcal":t(v.kcal),"c-p":t(v.p),"c-c":t(v.c),"c-s":t(v.su),"c-f":t(v.f),"c-sa":t(v.sa)});
  render(); toast("Gelesen. Bitte jeden Wert mit der Packung vergleichen.");
}
function packFoto(ziel){
  const O=packOcr(); if(!O) return; if(ziel!=="fx") formDraft();
  const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; inp.style.display="none"; inp.setAttribute("capture","environment");
  inp.addEventListener("change",async()=>{ const f=inp.files&&inp.files[0]; inp.remove(); if(!f) return; const m=ui.modal, id=ui.fixFor;
    toast("Tabelle wird gelesen…"); let r={ok:false,why:"werte"};
    try{ const o=await O.recognizeText({base64:await packBild(f),recognitionLevel:"accurate",usesLanguageCorrection:false}); r=packParse(o&&o.blocks); }catch(e){}
    if(ui.modal!==m||ui.fixFor!==id) return;   // Fenster inzwischen zu
    if(r.ok) packFill(ziel,r.v); else toast(PACK_FEHLER[r.why]); });
  document.body.appendChild(inp); inp.click();
}
