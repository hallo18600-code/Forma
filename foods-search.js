// Netz/Dateien abrufbar? Im Browser über http(s), in der Store-App (Capacitor, z. B. capacitor://) immer
function webOk(){ return location.protocol.startsWith("http")||!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()); }
// Life Maxxing – Lebensmittel-Datenbank und Suche (die Texterkennung steht in texterkennung.js)
const BC_ICON=`<svg width="34" height="34" viewBox="0 0 34 34"><g fill="currentColor"><rect x="4" y="7" width="2" height="16"/><rect x="8" y="7" width="3" height="16"/><rect x="13" y="7" width="1.5" height="16"/><rect x="17" y="7" width="3" height="16"/><rect x="22" y="7" width="2" height="16"/><rect x="26" y="7" width="3" height="16"/></g><rect x="3" y="15" width="28" height="2" fill="#e5483a"/></svg>`;  // Balken in Textfarbe, Laser-Strich rot
const FOODDB={rows:[],nm:[],lc:[],by:new Map(),ok:false};
// Große Datei in Häppchen lesen und aufbereiten: zwischendurch darf das Handy zeichnen und auf Tippen reagieren.
// Am Stück gelesen (JSON.parse über 9 MB) stand die App auf einfachen Handys beim Start etwa eine Sekunde still.
async function jsonRows(t,each,file){
  // Abgebrochener Download (schlechtes Netz): nicht still mit einer halben Datenbank weiterarbeiten, gespeicherte Kopie weg, nächster Start lädt neu
  if(!/\]\s*\}\s*$/.test(t.slice(-40))){ if(window.caches&&file) caches.open("forma-data").then(c=>c.delete(file)).catch(()=>{}); throw new Error("unvollständig"); }
  let a=t.indexOf('"rows":['), n=0; const z=t.lastIndexOf("]");
  try{ if(a<0) throw 0; a+=8;
    while(a<z){ let e=a+250000<z?t.indexOf('],["',a+250000):-1; e=e<0?z:e+1; const L=JSON.parse("["+t.slice(a,e)+"]"); each(L); n+=L.length; a=e+1; await new Promise(r=>setTimeout(r,0)); }
  }catch(e){ if(n) throw e; each(JSON.parse(t).rows||[]); }   // andere Schreibweise der Datei: am Stück lesen
}
// ---------- Land: welche Produktliste passt? (Tabelle LAENDER in laender.js) ----------
// Erkannt an der Zeitzone des Handys, ohne Standort-Abfrage. Wird einmal gemerkt (sonst wechselt die Liste im Urlaub) und ist im Profil änderbar.
// "welt" = Land ohne eigene Liste.
function landGuess(){
  let z=""; try{ z=Intl.DateTimeFormat().resolvedOptions().timeZone||""; }catch(e){}
  for(const k of Object.keys(LAENDER)) if(LAENDER[k].z.split(" ").some(x=>x.endsWith("/*")?z.startsWith(x.slice(0,-1)):x===z)) return k;
  // Zeitzone unbekannt oder UTC: Land aus der Spracheinstellung („pt-BR“)
  if(!z||/^(UTC|GMT|Etc\/)/.test(z)){ const l=(navigator.languages&&navigator.languages[0])||navigator.language||"", r=(l.match(/-([A-Za-z]{2})\b/)||[])[1]; if(r&&LAENDER[r.toLowerCase()]) return r.toLowerCase(); if(/^de\b/i.test(l)) return "de"; }
  return "welt";
}
function landOk(k){ return k==="welt"||Object.prototype.hasOwnProperty.call(LAENDER,k); }
function land(){
  const p=state.profile; if(landOk(p.land)) return p.land;
  let k=landGuess();
  // Wer die App schon auf Deutsch nutzt, behält die deutsche Liste (z. B. gerade im Urlaub beim Update)
  if(state.onboarded&&LANG==="de"&&!["at","ch"].includes(k)) k="de";
  if(state.onboarded){ p.land=k; save(); }
  return k;
}
function landName(k){ if(k==="welt") return T("Anderes Land"); try{ return new Intl.DisplayNames([LOC],{type:"region"}).of(k.toUpperCase()); }catch(e){ return k.toUpperCase(); } }
// Dateien eines Landes: eigene Liste, bei kleinen Ländern die der Nachbarn dazu, am Ende weltweit bekannte Produkte
const LAND_MIN=30000;
const landFile=k=>k==="de"?"foods.json":"laender/"+k+".json";
function landFiles(k){ return k==="de"?["foods.json"]:k==="welt"?["laender/welt.json"]:[k,...LAENDER[k].n.split(" ").filter(Boolean)].map(landFile).concat("laender/top.json"); }
let dbRun=0;
async function loadFoodDb(){
  if(!webOk()) return;
  const run=++dbRun, files=landFiles(land()), rows=[], nm=[], lc=[], bn=new Map(), by=new Map(), used=[]; let own=0;
  for(const file of files){
    if(file!==files[0]&&file!=="laender/top.json"&&rows.length>=LAND_MIN) continue;   // Nachbarn nur, solange die Auswahl klein ist
    try{ const r=await fetch(file); if(!r.ok) continue;
      // Erster Besuch (noch ohne Service Worker): Datei gleich für offline speichern, sonst fehlt sie beim ersten Offline-Start
      if(window.caches&&!(navigator.serviceWorker&&navigator.serviceWorker.controller)){ const cp=r.clone(); caches.open("forma-data").then(c=>c.put(file,cp)).catch(()=>{}); }
      // Fehlen Protein, Kohlenhydrate oder Fett, müsste die App 0 g anzeigen – solche Zeilen fliegen raus (auch aus einer alten gespeicherten Datei)
      await jsonRows(await r.text(),L=>{ if(run!==dbRun) throw new Error("anderes Land"); for(const x of L){ if(!x||x[3]==null||x[4]==null||x[5]==null||x[6]==null||by.has(x[0])) continue;
        const n=NORM(x[1]).replace(/'/g,""); let b=bn.get(x[2]); if(b===undefined){ b=NORM(x[2]||"").replace(/'/g,""); bn.set(x[2],b); }
        by.set(x[0],rows.length); rows.push(x); nm.push(n); lc.push(n+" "+b); } },file);
      used.push(file); if(file===files[0]) own=rows.length;
    }catch(e){}
    if(run!==dbRun) return;   // inzwischen anderes Land gewählt
  }
  if(!rows.length) return;
  Object.assign(FOODDB,{rows,nm,lc,by,ok:true,own}); dbLast=null; if(typeof R_DUP!=="undefined") R_DUP=null;
  // Listen eines früher gewählten Landes löschen (nur wenn alles Neue da ist)
  if(window.caches&&own) caches.open("forma-data").then(async c=>{ for(const q of await c.keys()){ const f=(q.url.match(/(laender\/[a-z]+\.json|foods\.json)$/)||[])[1]; if(f&&!files.includes(f)) await c.delete(q); } }).catch(()=>{});
  dbRefresh();
  // Tippt jemand gerade (Suche, Name, Text)? Dann nur die Trefferliste auffrischen, sonst geht die Tastatur zu.
  const a=document.activeElement;
  if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)){
    const box=document.getElementById("scan-results"); if(box) box.innerHTML=scanResults();
    if(a.id==="ai-text"&&typeof aiTyped==="function") aiTyped(a.value);
  } else render();
}
function landSet(k){ if(!landOk(k)) return; state.profile.land=k; save(); Object.assign(FOODDB,{rows:[],nm:[],lc:[],by:new Map(),ok:false}); dbLast=null; loadFoodDb(); }
// Art aus der Kategorie bei Open Food Facts (gleich wie art() in build_foods.py): die genaueste bekannte Kategorie zählt
let OFF_ART=null;
function offArt(tags){
  if(!Array.isArray(tags)) return null;
  if(!OFF_ART){ OFF_ART=new Map(); Object.keys(OFF_KAT).forEach(a=>OFF_KAT[a].split(" ").forEach(t=>OFF_ART.set(t.includes(":")?t:"en:"+t,a))); }
  if(tags.includes("en:protein-powders")) return "whey"; if(tags.includes("en:protein-bars")) return "proteinbar";
  if(["en:dietary-supplements","en:baby-foods","en:baby-milks","en:bodybuilding-supplements","en:food-additives"].some(t=>tags.includes(t))) return null;
  for(let i=tags.length-1;i>=0;i--) if(OFF_ART.has(tags[i])) return OFF_ART.get(tags[i]);
  return null;
}
const OFF_AL={"en:milk":"m","en:gluten":"g","en:nuts":"n","en:peanuts":"n","en:eggs":"e","en:fish":"f","en:crustaceans":"f","en:molluscs":"f"};
// ---------- Bundeslebensmittelschlüssel (bls.json, gebaut mit tools/build_bls.py): ca. 6.300 Grundnahrungsmittel und Gerichte ----------
const BLSDB={rows:[],nm:[],by:new Map(),ok:false};
async function loadBls(){
  if(!webOk()) return;
  try{ const r=await fetch("bls.json"); if(!r.ok) return; const rows=[], nm=[], by=new Map();
    await jsonRows(await r.text(),L=>L.forEach(x=>{ if(!Array.isArray(x)||x.length<12) return; by.set(x[0],rows.length); rows.push(x); nm.push(" "+NORM(x[1]).replace(/[^a-z0-9%]+/g," ").trim()+" "); }));
    Object.assign(BLSDB,{rows,nm,by,ok:rows.length>0});
    (state.customs||[]).forEach(c=>{ if(c&&c.src==="bls"&&c.name) c.name=blsName(c.name); });   // schon Gespeichertes heißt gleich
    const box=document.getElementById("scan-results"); if(box&&ui.query.trim().length>=2) box.innerHTML=scanResults();
  }catch(e){}
}
function blsItem(x){ const it={id:"bls-"+x[0],code:x[0],type:"custom",src:"bls",name:blsName(x[1]),brand:"",kcal:x[2],protein:x[3]||0,carbs:x[4]||0,fat:x[5]||0,sugar:x[6]??undefined,fiber:x[7]??undefined,salt:x[8]??undefined,sat:x[9]??undefined,processed:false,mic:x[11]||undefined};
  if("NP".includes(x[0][0])||/(saft|nektar|drink)\b/i.test(x[1])&&!/\b(im|in) [^,]*saft/i.test(x[1])) it.liquid=true;
  it.emoji=(typeof catEmoji==="function"&&catEmoji(it))||"🍽️"; return it; }
function blsGet(code){ const i=BLSDB.by.get(code); return i==null?null:blsItem(BLSDB.rows[i]); }
// Passende Einträge: alle Wörter müssen vorkommen; Name beginnt mit dem Suchwort und kurze Namen zuerst.
// „roh“ und „gekocht“ vor Spezialformen (Konserve, getrocknet …), damit oben das Übliche steht.
// Fleisch steht im Bundeslebensmittelschlüssel als „Rind Leber, roh“, „Rind Hochrippe“. Wer „Leber“, „Rinderhackfleisch“ oder „Ribeye“ sucht,
// bekommt das reine Stück zuerst statt Leberkäse, Chili con Carne oder nichts.
const BLS_CUT={"ribeye":"rind hochrippe","rib eye":"rind hochrippe","ribeye steak":"rind hochrippe","rib eye steak":"rind hochrippe","entrecote":"rind hochrippe","rumpsteak":"rind roastbeef","leber":"rind leber","tatar":"rind tatar","schweinenacken":"schwein kamm","nackensteak":"schwein kammsteak","schweinenackensteak":"schwein kammsteak","raw milk":"rohmilch","beef liver":"rind leber","liver":"rind leber","ground beef":"rind hackfleisch","talg":"rindertalg","tallow":"rindertalg","beef tallow":"rindertalg",
  // Zuschnitte, die im Bundeslebensmittelschlüssel anders heißen: Tomahawk ist die Hochrippe mit Knochen, T-Bone vor allem Roastbeef, Brisket die Rinderbrust
  "tomahawk":"rind hochrippe","tomahawk steak":"rind hochrippe","rinderhochrippe":"rind hochrippe","t bone":"rind roastbeef","t bone steak":"rind roastbeef","tbone":"rind roastbeef","tbone steak":"rind roastbeef","porterhouse":"rind roastbeef","porterhouse steak":"rind roastbeef","rumpsteaks":"rind roastbeef","strip loin":"rind roastbeef",
  "suppenfleisch":"rind kochfleisch","rindersuppenfleisch":"rind kochfleisch","brisket":"rind brustkern","beef brisket":"rind brustkern","rinderbrust":"rind brustkern","rinderbrustkern":"rind brustkern","bone marrow":"rind knochenmark","knochenmark":"rind knochenmark","rinderknochenmark":"rind knochenmark","rindermark":"rind knochenmark","markknochen":"rind knochenmark",
  "auster":"europaische auster","austern":"europaische auster","oyster":"europaische auster","oysters":"europaische auster","lebertran":"lebertran","cod liver oil":"lebertran","eigelb":"huhnerei eigelb","eigelbe":"huhnerei eigelb","eidotter":"huhnerei eigelb","egg yolk":"huhnerei eigelb","egg yolks":"huhnerei eigelb","eiklar":"huhnerei eiklar","egg white":"huhnerei eiklar","egg whites":"huhnerei eiklar",
  "lamm":"lamm muskelfleisch","lammfleisch":"lamm muskelfleisch","lamb":"lamm muskelfleisch","hirsch":"hirsch fleisch","hirschfleisch":"hirsch fleisch","hirschsteak":"hirsch rucken","hirsch steak":"hirsch rucken","hirschfilet":"hirsch rucken","venison":"hirsch fleisch","reh":"reh rucken","rehfleisch":"reh rucken","rehsteak":"reh rucken","rentier":"rentier fleisch","wildschwein":"wildschwein fleisch","wildschweinfleisch":"wildschwein fleisch","rindfleisch":"rind muskelfleisch"};
// Steht so nicht in den Daten: Das Ähnlichste zeigen, aber ausdrücklich dazuschreiben (nie still als dasselbe ausgeben)
const BLS_NEAR={"bison":"rind muskelfleisch","bisonfleisch":"rind muskelfleisch","bisonsteak":"rind muskelfleisch","bison steak":"rind muskelfleisch","buffel":"rind muskelfleisch","elch":"hirsch fleisch","elchfleisch":"hirsch fleisch","elk":"hirsch fleisch","picanha":"rind hufte","tafelspitz":"rind hufte",
  "short ribs":"rind brustkern","short rib":"rind brustkern","beef ribs":"rind brustkern","qurrippe":"rind brustkern","rinderrippe":"rind brustkern","rinderrippen":"rind brustkern"};
const blsNear=q=>BLS_NEAR[NORM(q).replace(/[^a-z0-9]+/g," ").trim()]||"";
// Anzeigename: Unter „Hochrippe“ findet niemand sein Ribeye. Die Werte bleiben die des Bundeslebensmittelschlüssels.
const blsName=n=>n.replace(/^Rind Hochrippe/,"Ribeye (Hochrippe)");
function blsCut(q){
  const s=NORM(q).replace(/[^a-z0-9]+/g," ").trim(); let t=BLS_CUT[s]||BLS_NEAR[s];
  if(!t){ const m=s.match(/^(rinder|schweine|kalbs|lamm|puten|hahnchen|hirsch|reh|enten|ganse)([a-z]{4,}?)s?$/); if(m) t={rinder:"rind",schweine:"schwein",kalbs:"kalb",lamm:"lamm",puten:"pute",hahnchen:"hahnchen",hirsch:"hirsch",reh:"reh",enten:"ente",ganse:"gans"}[m[1]]+" "+m[2]; }
  if(!t) return [];
  const L=blsSearch(t,12).filter(x=>{ const n=BLSDB.nm[BLSDB.by.get(x.code)]; return t.split(" ").every(w=>n.includes(" "+w+" ")); });
  if(!t.includes(" ")) return L.slice(0,1);
  return [L.find(x=>/ roh$/.test(x.name)),L.find(x=>/ohne Fett|gekocht$/.test(x.name))].filter(Boolean);
}
// Steht das Wort getrennt im Namen („Reh Rücken“ zu „rehrücken“)? 1 = am Anfang, 2 = weiter hinten, 0 = nein. Nur ab Wortanfang, nicht quer durch Wörter.
function joinAt(n,w){ if(!n.replace(/ /g,"").includes(w)) return 0; const W=n.trim().split(" "); for(let i=0;i<W.length;i++) if(w.startsWith(W[i].slice(0,w.length))&&W.slice(i,i+4).join("").startsWith(w)) return i?2:1; return 0; }
function blsSearch(q,limit){
  const ts=NORM(q).replace(/[^a-z0-9% ]+/g," ").split(/\s+/).filter(Boolean).map(w=>w.length>=7?w.replace(/(en|n|e|s)$/,""):w.length>=5?w.replace(/n$/,""):w); if(!ts.length||!BLSDB.ok) return [];
  const out=[];
  for(let i=0;i<BLSDB.nm.length;i++){ const n=BLSDB.nm[i]; let sc=0, ok=true;
    for(const w of ts){ const p=n.indexOf(w);
      if(p<0){ if(w.length>=6){ const j=joinAt(n,w); if(j){ sc+=j===1?6:3; continue; } } ok=false; break; }   // „Rehrücken“ findet „Reh Rücken“
      sc+=p===1?4:n[p-1]===" "?2:0; if(n.includes(" "+w+" ")) sc+=2; }
    if(!ok) continue; if(sc<2&&ts[0].length<4) continue;
    sc-=Math.min(n.length,90)/30; if(/ (konserve|tiefgefroren|getrocknet|pulver|gesaurt|prase?rve|innereien) /.test(n)) sc-=1; if(/ (roh|gekocht) /.test(n)) sc+=.3; if("DSR".includes(BLSDB.rows[i][0][0])) sc-=1; if("XY".includes(BLSDB.rows[i][0][0])) sc-=1.2; if(/ (blut|milz|herz|magen|hirn|lunge|niere|bries|zunge|mehl) /.test(n)&&!ts.some(w=>/^(blut|milz|herz|mage|hirn|lunge|niere|bries|zunge|mehl)/.test(w))) sc-=2;
    out.push([sc,i]); }
  return out.sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,limit||8).map(x=>blsItem(BLSDB.rows[x[1]]));
}
const neverMl=p=>p.protein>=15&&/steak|entrec[oô]te|schnitzel|filet|hackfleisch|schinken|salami|lachs|hähnchen|rinder/i.test(p.name);
function dbItem(x){ const it={id:"db-"+x[0],type:"custom",src:"off",name:x[1],brand:x[2]||"",emoji:"📦",kcal:Math.round(x[3]),protein:x[4]||0,carbs:x[5]||0,fat:x[6]||0,sugar:x[7]??undefined,fiber:x[8]??undefined,salt:x[9]??undefined,sat:x[10]??undefined,processed:(x[11]||0)>=4,nova:x[11]>0?x[11]:undefined,warn:x[12]&1?1:undefined,liquid:x[12]&2?true:x[12]&4?false:undefined,fibIn:x[12]&8?1:undefined,kat:x[13]||undefined,allg:x[14]||undefined,bc:x[0]};
  // Fleisch und Fisch sind nie flüssig, auch wenn die Packung bei Open Food Facts versehentlich in ml steht (sonst „1 EL Entrecôte“)
  if(it.liquid&&neverMl(it)) it.liquid=false;
  if(typeof supEmoji==="function") it.emoji=supEmoji(it)||catEmoji(it)||"📦";
  return it; }
// Spalte 12 (Bits, siehe build_foods.py): 1 = Kalorien passen nicht zu den Makros, 2 = Packung in ml, 4 = Packung in g, 8 = Ballaststoffe in den Kohlenhydraten enthalten
// Spalte 13 und 14 (nur laender/): Art nach Kategorie („?“ = unbekannt), Allergene laut Packung
// „Kelloggs“ = „Kellogg's“, „gut und günstig“ = „GUT&GÜNSTIG“: Apostroph und „und“/„&“ zählen beim Suchen nicht
function qTokens(q){ const t0=NORM(q).replace(/'/g,"").split(/\s+/).filter(Boolean), t1=t0.filter(w=>!/^(und|&|\+)$/.test(w)); return (t1.length?t1:t0).map(w=>w.length>=7?w.replace(/(en|n|e|s)$/,""):w); }
// Tippfehler-Toleranz für die Grundlebensmittel: „bannane“, „jogurt“, „kartofeln“, „hänchen“, „skir“ finden trotzdem.
// Vergleicht das Suchwort mit dem Wortanfang (±1 Buchstabe); erlaubt 1 Fehler (ab 8 Buchstaben 2), inkl. vertauschter Buchstaben.
function dlDist(a,b,max){ const m=a.length,n=b.length; if(Math.abs(m-n)>max) return max+1; let p2=null,p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){ const c=[i]; let lo=i; for(let j=1;j<=n;j++){ let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
    if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) v=Math.min(v,p2[j-2]+1); c[j]=v; if(v<lo) lo=v; } if(lo>max) return max+1; p2=p; p=c; } return p[n]; }
function qFuzzy(t,x){ return qFuzz(t,x)<9; }
function qFuzz(t,x){ if(t.length<4) return 9; const tol=t.length>=8?2:1; let best=9;   // Zahl der Fehler (9 = passt nicht)
  for(const w of x.split(/[^a-z0-9]+/)){ if(w.length<3||w[0]!==t[0]) continue; for(let L=t.length>=6?t.length-1:t.length;L<=t.length+1&&L<=w.length;L++){ const d=dlDist(t,w.slice(0,L),tol); if(d<=tol&&d<best) best=d; } } return best; }
// In anderen Sprachen zählt auch der angezeigte Name („Salmon fillet“), sonst findet „salmon“ nur Markenprodukte
const TRN=new Map();
function trName(p){ if(typeof LANG==="undefined"||LANG==="de"||p.type==="custom") return ""; let t=TRN.get(p.name); if(t===undefined){ t=NORM(T(p.name)); TRN.set(p.name,t); } return t; }
// Suchwort auf Deutsch („eggs“ → „eier“, „oeufs“ → „eier“). Leer, wenn es nichts zu übersetzen gibt.
function qGerman(q){ if(typeof teLang!=="function"||!q) return ""; const n=NORM(q).replace(/[^a-z0-9œ% ]+/g," ").replace(/\s+/g," ").trim(), g=qRegio(teLang(" "+n+" ").replace(/\s+/g," ").trim()); return (LANG!=="de"&&qBls(n))||(g&&g!==n?g:""); }
// „cod“, „côte d’agneau“ → Name im Bundeslebensmittelschlüssel (Umkehrung von BLS_TR)
let QBLS=null;
function qBls(n){ const B=window.BLS_TR; if(!B) return ""; if(!QBLS){ QBLS=new Map(); const c=x=>NORM(x.replace(/\(.*?\)|,.*/g," ")).replace(/[^a-z0-9œ]+/g," ").trim(); Object.keys(B.s).forEach(k=>{ const t=c(B.s[k]); if(t&&!QBLS.has(t)) QBLS.set(t,c(k.split("/")[0])); }); }
  const g=QBLS.get(n)||(n.length>4&&n.endsWith("s")&&QBLS.get(n.slice(0,-1)))||""; return g&&teLang(" "+n+" ").replace(/\s+/g," ").trim()===n?g:""; }
// Bayerische und österreichische Wörter (auch in zusammengesetzten Wörtern: „Topfenstrudel“ → „Quarkstrudel“)
const REGIO=[["weiderind","rind"],["rohhonig","honig"],["imkerhonig","honig"],["eierschwammerl","pfifferling"],["schwammerl","pilz"],["schlagobers","schlagsahne"],["sauerobers","saure sahne"],["topfen","quark"],["erdapfel","kartoffel"],["paradeiser","tomaten"],["karfiol","blumenkohl"],["fisolen","grune bohnen"],
  ["kren","meerrettich"],["faschierte laibchen","frikadelle"],["faschiertes","hackfleisch"],["brathendl","brathahnchen"],["backhendl","backhahnchen"],["hendl","hahnchen"],["vogerlsalat","feldsalat"],["krautwickel","kohlroulade"],["krautroulade","kohlroulade"],["ribisel","johannisbeere"],["zwetschke","zwetschge"],
  ["melanzani","aubergine"],["kukuruz","mais"],["gelbe ruben","karotten"],["gelbe rube","karotte"],["weckerl","brotchen"],["radi","rettich"],["schweinsbraten","schweinebraten"],["schweinslende","schweinefilet"],["schweinelendchen","schweinefilet"],["schweinslendchen","schweinefilet"],["schweinelende","schweinefilet"],["reiberdatschi","kartoffelpuffer"],["schweinsschnitzel","schnitzel"],["powidl","pflaumenmus"],["shawarma","doner"],["schawarma","doner"]]
  .map(([a,b])=>[new RegExp(a.length<5?"\\b"+a+"\\b":"\\b"+a,"g"),b]);
function qRegio(n){ for(const [a,b] of REGIO) n=n.replace(a,b); return n; }
const HAYC=new WeakMap();   // Suchtext je Lebensmittel merken (gilt, solange Name und Marke gleich bleiben)
function hay(p){ let h=HAYC.get(p); if(!h||h[0]!==p.name||h[1]!==p.brand) HAYC.set(p,h=[p.name,p.brand,(NORM(p.name+" "+(p.brand||"")+" "+((p.al||[]).join(" ")))+" "+trName(p)).replace(/'/g,"")]); return h[2]; }
// Ähnliche Wörter (Tippfehler) erst nach den echten Treffern zeigen, wenn es das gesuchte Wort wirklich gibt:
// „Hirse“ ist nicht „Hirtenkäse“, „Apfelkuchen“ nicht „Apfelschorle“, „Milka“ nicht „Milchshake“
// 2 = steht im Bundeslebensmittelschlüssel oder ist eine Marke, 1 = kommt nur als Produktname vor (dort stehen auch Tippfehler wie „Jogurt“)
function isRealWord(q){ const t=NORM(q).replace(/[^a-z0-9% ]+/g," ").trim(); if(t.length<4) return 0;
  if(BLSDB.ok&&BLSDB.nm.some(n=>n.startsWith(" "+t))) return 2;
  if(!FOODDB.ok) return 0; let c=0, m=0; for(const n of FOODDB.lc){ if(n.endsWith(" "+t)&&++c>=30) return 2; if(n.startsWith(t+" ")) m++; } return m>=8?1:0; }   // Marke (steht am Ende)
// Zusammengesetztes Wort ohne Treffer („Leberkässemmel“, „Butterbreze“): in seine Teile zerlegen, das Grundwort (hinten) zuerst
function splitFind(q,pool){ const t=qTokens(q); if(t.length!==1||t[0].length<8) return []; const w=NORM(q).replace(/[^a-z0-9]+/g,""), hs=pool.map(hay);
  const hit=x=>pool.filter((p,i)=>hs[i].split(/[^a-z0-9]+/).some(y=>y.startsWith(x))), bls=x=>{ if(x.length<6) return []; const L=blsSearch(x,12), W=p=>NORM(p.name).split(/[^a-z0-9]+/), e=L.filter(p=>W(p).includes(x)); return (e.length?e:L.filter(p=>W(p).some(y=>y.startsWith(x)))).slice(0,3); };
  for(let i=w.length-4;i>=4;i--){ const a=hit(w.slice(0,i)); if(!a.length) continue;
    let y=w.slice(i); const f=x=>{ const h=hit(x); return h.length?h:bls(x); }; let c=f(y); if(!c.length&&y.length>4){ y=y.slice(1); c=f(y); }
    if(c.length) return [...new Set([...rankSort(c,y).slice(0,3),...rankSort(a,w.slice(0,i)).slice(0,3)])]; }
  return []; }
// Beginnt für jedes Suchwort ein Wort im Namen damit? „ente“ steckt auch in „Studentenfutter“, „lachsfilet“ in „Seelachsfilet“: solche Treffer nach hinten
function qStrong(name,ts){ const n=" "+NORM(name).replace(/'/g,"").replace(/[^a-z0-9%.,]+/g," ")+" "; return (ts.length>1&&n.includes(" "+ts.join(""))) /* „hafer flocken“ */ ||ts.every(t=>n.includes(" "+t.replace(/[^a-z0-9%.,]+/g," ").trim())||(t.length>=6&&joinAt(n,t.replace(/[^a-z0-9]+/g,"")))); }
// „2 Eier“, „200 g Skyr“, „eine halbe Avocado“: nur das Lebensmittel suchen. Leer, wenn keine Menge dabeisteht.
function qBare(q){ if(typeof teSpec!=="function"||!/\s/.test(q.trim())) return ""; const w0=teN(q).split(" ")[0]; if(!/^\d/.test(w0)&&TE_NUM[w0]==null&&!TE_U[w0]&&!/^(etwas|paar)$/.test(w0)&&LANG==="de") return ""; const sp=teSpec(tePrep(q).replace(/§/g,".").replace(/\s+/g," ").trim()); if(sp.qty==null&&sp.wg==null&&!sp.unit&&!sp.few&&!sp.little) return ""; const n=sp.name.map(w=>w.replace(/^rei_/,"")).join(" "); return n&&n!==teN(q)?n:""; }
// Menge vorn oder hinten abtrennen, bevor gesucht wird: „3 Eier“, „Ribeye 300g“, „200 ml Milch“, „Austern 6 Stück“ → nur der Name.
// Steht die Zahl im Produktnamen („7 Up“, „Omega 3“, „5 Minuten Terrine“) oder ist sie eine Prozentangabe („Milch 3,5 %“), bleibt sie. Leer = keine Menge.
const Q_NUM="(?:\\d+\\s+\\d\\/\\d|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?\\s*[½¼¾]?|[½¼¾])", Q_UNIT="(?:gramm|grams?|gr|g|kilo|kg|milliliter|ml|cl|dl|liter|litres?|l|essloffel|el|teeloffel|tl|tbsp|tsp|stucke?|stk|stck|pieces?|scheiben?|slices?|dosen?|glas|glaser|portion|portionen|handvoll|oz|x)";
const Q_FRONT=new RegExp("^(?:"+Q_NUM+"\\s*("+Q_UNIT+")\\s+|("+Q_NUM+")\\s+)(?=[a-zœ])"), Q_BACK=new RegExp("\\s+(?:"+Q_NUM+"\\s*("+Q_UNIT+")|("+Q_NUM+"))$");
function qAmt(q){
  const n=NORM(q).trim(); if(!/[\d½¼¾]/.test(n)&&!TE_NUM[n.split(" ")[0]]) return "";
  const lit=(re)=>FOODDB.ok&&FOODDB.nm.some(re);   // kommt der Text so in einem Produktnamen vor?
  let m=n.match(Q_FRONT), r="";
  if(m){ if(m[1]||!/[.,]/.test(m[2])&&!lit(x=>x.startsWith(n))) r=n.slice(m[0].length); }
  else { const w=n.split(" ")[0]; if(TE_NUM[w]>0&&n.length>w.length+1&&!lit(x=>x.startsWith(n))) r=n.slice(w.length+1).replace(new RegExp("^"+Q_UNIT+"\\s+(?=[a-z])"),""); }
  if(!r&&(m=n.match(Q_BACK))&&(m[1]||!/[.,]/.test(m[2])&&!lit(x=>(" "+x+" ").includes(" "+n+" ")))) r=n.slice(0,m.index);
  r=r.trim(); return r.length>=2&&r!==n?r:"";
}
// Gar kein Treffer: 1) zusammen- oder auseinandergeschrieben („Kinderriegel“ = „kinder Riegel“)  2) mit weniger Wörtern („Döner Teller“ → Döner)
const Q_STOP=/^(mit|und|oder|in|vom|von|aus|auf|zum|der|die|das|with|and|of|the|on|de|du|des|la|le|les|et|au|aux|con|y|del|e|di|al|alla|met|en|van)$/;
function qRelax(q,qd,own){
  const w=NORM(q).replace(/[^a-z0-9]+/g,"");
  if(w.length>=7&&FOODDB.ok){ const a=w.slice(0,3), hit=[]; for(let i=0;i<FOODDB.nm.length&&hit.length<200;i++){ const n=FOODDB.nm[i]; if(n.includes(a)&&n.replace(/[^a-z0-9]+/g,"").includes(w)&&joinAt(" "+n.replace(/[^a-z0-9]+/g," ").trim()+" ",w)) hit.push(i); }
    if(hit.length) return dbGroup(hit.sort((x,y)=>FOODDB.nm[x].length-FOODDB.nm[y].length),[]).slice(0,30).map(i=>dbItem(FOODDB.rows[i])); }
  // „Flohsamenschalen“: kein Eintrag, aber der vordere Teil („Flohsamen“) ist bekannt
  if(w.length>=10&&FOODDB.ok&&!/\s/.test(q)) for(let i=w.length-3;i>=8&&i>=w.length*.55;i--){ const L=dbGroup(dbTop(w.slice(0,i),20),[]).map(i=>dbItem(FOODDB.rows[i])).filter(p=>qStrong(p.name,[w.slice(0,i)])); if(L.length) return L.slice(0,8); }
  const back=/^(fr|es|it)$/.test(LANG)&&!qd;   // „chuleta de cerdo“: Hauptwort vorn; deutsch, englisch, niederländisch: hinten
  const T0=qTokens(qd||q).filter(t=>!Q_STOP.test(t)&&t.length>2).slice(0,5); if(!T0.length) return [];
  let L=[T0];
  for(let k=T0.length;k>=1;k--){
    const out=[], add=p=>{ if(!out.some(o=>o.id===p.id)) out.push(p); };
    for(const t of L){ rankSort(own(t),t.join(" ")).filter(p=>foodRank(p,t.join(" "))<=(k>1?5:3)&&qStrong(p.name+" "+(p.al||[]).join(" ")+" "+trName(p),t)).slice(0,3).forEach(add); }
    if(!out.length) for(const t of L) blsSearch(t.join(" "),8).filter(p=>qStrong(p.name,t)&&(k>1||t[0].length>=5)).slice(0,4).forEach(add);
    if(!out.length&&k>1&&FOODDB.ok) for(const t of L){ dbGroup(dbTop(t.join(" "),20),[]).map(i=>dbItem(FOODDB.rows[i])).filter(p=>qStrong(p.name+" "+p.brand,t)).slice(0,6).forEach(add); }
    if(out.length) return out.slice(0,12);
    const nx=new Map(); L.forEach(t=>t.forEach((_,i)=>{ const x=t.filter((_,j)=>j!==(back?t.length-1-i:i)); if(x.length) nx.set(x.join(" "),x); })); L=[...nx.values()];
  }
  return [];
}
function foodRank(p,q){
  const qn=NORM(q).trim(); if(!qn) return 5;
  const n=NORM(p.name), als=(p.al||[]).map(NORM), tn=trName(p); if(tn) als.push(tn);
  if(n===qn||n===qn+" (roh)") return 0; if(als.includes(qn)) return 1;
  // Ganzes Wort („Linsen gekocht“) vor Zusammensetzung („Linseneintopf“). Das letzte Wort bestimmt die Sache: „Vollmilchschokolade“ ist Schokolade, „Schokoladenriegel“ nicht.
  if(n.startsWith(qn+" ")) return 1.5; if(LANG==="de"&&qn.length>=5&&!n.includes(" ")&&n.endsWith(qn)) return 1.8;
  if(n.startsWith(qn)) return 2; if(als.some(a=>a.startsWith(qn))) return 3;
  if((n+" "+tn).split(" ").some(w=>w.startsWith(qn))) return 4; return 5;
}
function rankSort(list,q,q2){ const k=p=>{ const r=q2?Math.min(foodRank(p,q),foodRank(p,q2)):foodRank(p,q); return r*1000+(r>=2?Math.min(p.name.length,200):0); }; return list.map((p,i)=>[k(p),i,p]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]); }
// Letzte Suche merken: Wird der Suchtext nur länger (Buchstabe für Buchstabe), reicht es, die letzten Treffer weiter zu filtern.
let dbLast=null;
function dbSearch(q,limit){ return dbTop(q,limit).map(i=>dbItem(FOODDB.rows[i])); }
function dbTop(q,limit){   // Zeilen-Nummern der besten Treffer
  const ts=qTokens(q); if(!ts.length) return [];
  const narrow=dbLast&&dbLast.ts.every(o=>ts.some(t=>t.includes(o)));
  const cand=narrow?dbLast.hit:null, hit=[], n0=cand?cand.length:FOODDB.lc.length, K=limit||30;
  // Nur die besten K behalten (statt zehntausende Treffer zu sortieren): absteigend nach Punkten, bei Gleichstand frühere Zeile zuerst
  const top=[]; const add=(sc,i)=>{ if(top.length>=K&&sc<=top[top.length-1][0]) return; let lo=0, hi=top.length; while(lo<hi){ const m=(lo+hi)>>1; if(top[m][0]>=sc) lo=m+1; else hi=m; } top.splice(lo,0,[sc,i]); if(top.length>K) top.pop(); };
  for(let j=0;j<n0;j++){
    const i=cand?cand[j]:j, s=FOODDB.lc[i]; let sc=0, ok=true;
    for(const w of ts){ const p=s.indexOf(w); if(p<0){ ok=false; break; } sc+=p===0?3:(s[p-1]===" "?2:0); }
    if(!ok) continue;
    hit.push(i);
    const n=FOODDB.nm[i]; if(n.startsWith(ts[0])) sc+=2;
    sc-=Math.min(n.length,60)/60;
    const r=FOODDB.rows[i]; if((r[7]==null&&(r[5]||0)>0.5)||r[9]==null) sc-=1.5;   // Zucker oder Salz fehlen (kein Score): weiter nach hinten
    add(sc,i);
  }
  dbLast={ts,hit};
  return top.map(r=>r[1]);
}
// Gleiches Produkt in mehreren Packungen (eigener Barcode, sonst gleich) steht in der Trefferliste nur einmal.
// Gleich heißt: gleicher Name ohne Packungsgröße, gleiche Marke UND fast gleiche Nährwerte. Der Barcode-Scan findet weiter jede Packung.
const DUP_SIZE=/\b\d+ ?x ?(?=\d)|\b\d+(?:[.,]\d+)? ?(?:ml|cl|dl|l|liter|litre|g|gr|kg)\b|\b0[.,]0*[1-9]\d*\b(?! ?%)/g, DUP_FIRM=/\b(gmbh|co|kg|ag|ab|srl|spa|sa|nv|services|technical|company|emea|the|deutschland|germany|group|inc|ltd)\b/g, DUP_NOISE=new Set(["original","taste","gout","the","bio","organic"]);
function dupKey(name,brand){
  const bw=NORM(brand||"").replace(DUP_FIRM," ").replace(/[^a-z0-9]+/g," ").trim(), B=new Set(bw.split(" ")), W=[...new Set(NORM(name).replace(DUP_SIZE," ").replace(/[^a-z0-9%]+/g," ").trim().split(" "))];
  const w=W.filter(x=>!B.has(x)&&!DUP_NOISE.has(x)); return { n:(w.length?w:W.filter(x=>!DUP_NOISE.has(x))).sort().join(" ")+(/\b(bio|organic)\b|[a-z]bio\b/.test(W.join(" ")+" "+bw)?" +bio":""), b:bw.replace(/ /g,""), all:W.join("") };
}
function dupSame(a,b){   // a, b: { k, v:[kcal,Protein,Kohlenhydrate,Fett,Zucker,Salz] }
  const A=a.k, B=b.k, inn=(x,y)=>y.length>3&&x.includes(y); if(!(A.b===B.b||inn(A.b,B.b)||inn(B.b,A.b)||inn(A.all,B.b)||inn(B.all,A.b))) return false;
  const near=(i,t,r)=>{ const x=a.v[i], y=b.v[i]; return x==null||y==null?i>3:Math.abs(x-y)<=Math.max(t,Math.max(x,y)*r)+1e-9; };
  return near(0,3,.05)&&near(1,.5,.07)&&near(2,.5,.07)&&near(3,.5,.07)&&near(4,.5,.07)&&near(5,.15,.1);
}
// idx: Zeilen in Reihenfolge der Treffer, known: schon gezeigte Produkte. Je Gruppe die erste Zeile, bei der Zucker und Salz bekannt sind.
function dbGroup(idx,known){
  const M=new Map(), out=[], put=(g)=>{ const L=M.get(g.k.n); if(L) L.push(g); else M.set(g.k.n,[g]); };
  (known||[]).forEach(p=>put({k:dupKey(p.name,p.brand),v:[p.kcal,p.protein,p.carbs,p.fat,p.sugar,p.salt],full:true}));
  idx.forEach(i=>{ const r=FOODDB.rows[i], g={k:dupKey(r[1],r[2]),v:[r[3],r[4],r[5],r[6],r[7],r[9]],i,full:r[7]!=null&&r[9]!=null}, h=(M.get(g.k.n)||[]).find(x=>dupSame(x,g));
    if(!h){ put(g); out.push(g); } else if(!h.full&&g.full){ h.i=i; h.v=g.v; h.full=true; } });
  return out.map(g=>g.i);
}
function dbGet(code){ let i=FOODDB.by.get(code); if(i==null) i=FOODDB.by.get("0"+code); if(i==null&&code.length===13&&code[0]==="0") i=FOODDB.by.get(code.slice(1)); return i==null?null:dbItem(FOODDB.rows[i]); }
// Schon gespeicherte Datenbank-Produkte mit der neuen Datenbank abgleichen (Nährwerte, Verarbeitungsgrad, Kalorien-Hinweis, Einheit).
// Datenbank-Produkte lassen sich in der App nicht bearbeiten, es geht also nichts Eigenes verloren.
function dbRefresh(){
  let ch=false;
  (state.customs||[]).forEach(c=>{ if(!c||!String(c.id).startsWith("db-")) return; const i=FOODDB.by.get(c.bc||String(c.id).slice(3)); if(i==null) return;
    const f=dbItem(FOODDB.rows[i]);
    // Von der Packung korrigierte Werte bleiben (die Datenbank hatte dort offensichtliche Fehler)
    if(c.fix){ Object.assign(f,c.fix); delete f.warn; }
    if(c.novaEst!=null){ delete c.novaEst; ch=true; }   // alte Schätzung (gibt es nicht mehr)
    // Nährwerte mit abgleichen: Wird ein Fehler in der Datenbank korrigiert, stimmt auch das gespeicherte Produkt wieder
    // Selbst von der Packung ergänzte Werte (Zucker, Salz) bleiben, solange die Datenbank dazu nichts hat
    if(c.fill){ for(const k of ["sugar","salt"]) if(c.fill[k]!=null){ if(f[k]==null) f[k]=k==="sugar"?Math.min(c.fill[k],+f.carbs||0):c.fill[k]; else { delete c.fill[k]; ch=true; } } if(!Object.keys(c.fill).length){ delete c.fill; ch=true; } }
    if(c.emoji==="📦"&&f.emoji&&f.emoji!=="📦"){ c.emoji=f.emoji; ch=true; }   // altes Kisten-Bild durch passendes ersetzen
    for(const k of ["name","brand","kcal","protein","carbs","fat","sugar","fiber","salt","sat","nova","processed","warn","liquid","fibIn","kat","allg"]) if(c[k]!==f[k]&&!(c[k]==null&&f[k]==null)){ if(f[k]==null) delete c[k]; else c[k]=f[k]; ch=true; } });
  if(ch){ if(typeof SK_CAT!=="undefined") SK_CAT.clear(); save(); }
}
function ensureDb(id){ id=String(id);
  if(id.startsWith("bls-")&&!foods().some(x=>x.id===id)){ const it=blsGet(id.slice(4)); if(it){ state.customs.push(it); save(); } return; }
  if(id.startsWith("db-")&&!foods().some(x=>x.id===id)){ const it=dbGet(id.slice(3)); if(it){ state.customs.push(it); save(); } } }
