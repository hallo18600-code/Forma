// Life Maxxing – „Was passt heute noch?“: Rezepte, deren Mengen an die übrigen Kalorien und das fehlende Eiweiß angepasst werden.
// Texte selbst geschrieben, Fotos von Pexels (rezepte/QUELLEN.txt). Nährwerte werden aus den Zutaten (BASE_FOODS) gerechnet, nichts ist geschätzt.
//
// Zutat: [Lebensmittel-ID, Menge für 1 Portion in g, Rolle]
// Rollen: p = Eiweiß-Teil, c = Beilage, f = Fett/Topping, v = Gemüse/Obst (bleibt gleich). Jede Rolle wird getrennt größer oder kleiner.
const RZ=[
 {id:"porridge",n:"Porridge mit Blaubeeren und Walnüssen",t:10,s:["breakfast"],z:[["hafer",55,"c"],["g-vollmilch",200,"p"],["banane",60,"v"],["beeren",60,"v"],["g-walnusse",12,"f"]],a:["Haferflocken mit der Milch aufkochen.","Bei kleiner Hitze 5 Minuten rühren, bis der Brei cremig ist.","Mit Blaubeeren, Bananenscheiben und Walnüssen belegen."]},
 {id:"bananen",n:"Bananen-Porridge",t:10,s:["breakfast"],z:[["hafer",70,"c"],["banane",120,"v"],["g-leinsamen",10,"f"]],a:["Haferflocken und Leinsamen mit der dreifachen Menge Wasser aufkochen.","Bei kleiner Hitze 5 Minuten rühren, bis der Brei cremig ist.","Banane in Scheiben schneiden und mit etwas Zimt darauf geben."]},
 {id:"skyr",n:"Skyr-Bowl mit Erdbeeren und Mandeln",t:5,s:["breakfast","snack"],z:[["skyr",250,"p"],["g-erdbeeren",120,"v"],["g-granatapfel",30,"v"],["hafer",30,"c"],["mandeln",12,"f"]],a:["Skyr in eine Schale geben und glatt rühren.","Erdbeeren waschen und in Stücke schneiden.","Mit Haferflocken, Granatapfelkernen und Mandeln bestreuen."]},
 {id:"ruehrei",n:"Rührei mit Toast und Salat",t:10,s:["breakfast","dinner"],z:[["ei",3,"p","st"],["g-vollkorntoast",2,"c","st"],["g-salat",50,"v"],["g-butter",8,"f"]],a:["Eier verquirlen und mit Salz und Pfeffer würzen.","Butter in der Pfanne schmelzen und die Eier bei mittlerer Hitze stocken lassen.","Mit geröstetem Vollkorntoast und Salat servieren."]},
 {id:"omelett",n:"Omelett mit Pilzen und Feta",t:15,s:["breakfast","lunch","dinner"],z:[["ei",3,"p","st"],["g-champignons",60,"v"],["g-feta",40,"f"],["g-gurke",80,"v"],["g-tomate",80,"v"],["g-butter",6,"f"]],a:["Eier verquirlen und mit Salz und Pfeffer würzen.","Pilze in Butter anbraten, Eier darübergeben und stocken lassen.","Mit Feta, Gurke und Tomate servieren."]},
 {id:"avobrot",n:"Vollkornbrot mit Avocado und Ei",t:15,s:["breakfast","dinner"],z:[["brot",2,"c","st"],["avocado",80,"f"],["ei",2,"p","st"],["g-sonnenblumenkerne",8,"f"]],a:["Eier 9 Minuten kochen, abschrecken und schälen.","Brot toasten und mit Avocado belegen.","Eier halbieren, darauflegen und mit Kernen, Salz und Pfeffer bestreuen."]},
 {id:"eiteller",n:"Rührei-Teller mit Avocado und Walnüssen",t:10,s:["breakfast","lunch"],z:[["ei",3,"p","st"],["avocado",80,"f"],["g-salat",60,"v"],["beeren",50,"v"],["g-walnusse",12,"f"],["g-butter",5,"f"]],a:["Eier verquirlen und mit Salz und Pfeffer würzen.","Butter in der Pfanne schmelzen und die Eier bei mittlerer Hitze stocken lassen.","Mit Avocado, Salat, Blaubeeren und Walnüssen anrichten."]},
 {id:"lachs",n:"Lachs mit Kartoffeln und grünen Bohnen",t:25,s:["lunch","dinner"],z:[["lachs",150,"p"],["kartoffel",250,"c"],["g-grune-bohnen",150,"v"],["g-olivenol",8,"f"]],a:["Kartoffeln und Bohnen in Salzwasser garen.","Lachs in Olivenöl von jeder Seite 3–4 Minuten braten, bis er innen nicht mehr glasig ist.","Kartoffeln kurz in der Pfanne anrösten und alles zusammen servieren."]},
 {id:"steaksalat",n:"Steak auf buntem Salat",t:20,s:["lunch","dinner"],z:[["g-rindersteak",180,"p"],["kartoffel",120,"c"],["g-salat",80,"v"],["g-tomate",120,"v"],["g-zwiebel",30,"v"],["g-olivenol",12,"f"]],a:["Kartoffeln garen und halbieren.","Steak in der heißen Pfanne von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen.","Salat, Tomate und Zwiebel mit Olivenöl mischen und das Steak in Streifen darauflegen."]},
 {id:"steakofen",n:"Steak mit Ofenkartoffeln",t:40,s:["lunch","dinner"],z:[["g-rindersteak",200,"p"],["kartoffel",300,"c"],["g-kurbis",100,"v"],["g-olivenol",10,"f"]],a:["Kartoffeln und Kürbis in Stücke schneiden und mit Olivenöl und Salz mischen.","Bei 200 °C etwa 30 Minuten im Ofen rösten.","Steak in der heißen Pfanne von jeder Seite 2–4 Minuten braten, dann 5 Minuten ruhen lassen."]},
 {id:"hreis",n:"Hähnchen-Paprika-Pfanne mit Reis",t:25,s:["lunch","dinner"],z:[["huhn",160,"p"],["reis",180,"c"],["g-paprika",120,"v"],["g-lauch",50,"v"],["g-olivenol",8,"f"]],a:["Reis nach Packung kochen.","Hähnchen in Streifen schneiden und in Olivenöl braten, bis es innen nicht mehr rosa ist.","Gemüse dazugeben, 5 Minuten mitbraten, würzen und mit dem Reis servieren."]},
 {id:"rindreis",n:"Rindfleisch-Pfanne mit Paprika und Reis",t:25,s:["lunch","dinner"],z:[["g-rindersteak",150,"p"],["reis",180,"c"],["g-paprika",150,"v"],["g-zwiebel",50,"v"],["g-olivenol",8,"f"]],a:["Reis nach Packung kochen.","Rindfleisch in dünne Streifen schneiden und in heißem Olivenöl scharf anbraten.","Gemüse dazugeben, 5 Minuten mitbraten, würzen und mit dem Reis servieren."]},
 {id:"haehnchen",n:"Hähnchenschenkel mit Ofengemüse",t:50,s:["lunch","dinner"],z:[["g-hahnchenschenkel",180,"p"],["kartoffel",200,"c"],["brokkoli",100,"v"],["g-karotte",100,"v"],["g-champignons",60,"v"],["g-olivenol",5,"f"]],a:["Hähnchen (ohne Knochen gewogen), Kartoffeln und Karotten mit Olivenöl, Salz und Paprikapulver mischen.","Bei 200 °C etwa 40 Minuten im Ofen garen, bis das Fleisch innen nicht mehr rosa ist.","Brokkoli und Pilze die letzten 15 Minuten mitgaren."]},
 {id:"bolo",n:"Vollkornnudeln Bolognese",t:30,s:["lunch","dinner"],z:[["rind",120,"p"],["g-vollkornnudeln-gekocht",220,"c"],["g-tomate",200,"v"],["g-zwiebel",40,"v"],["g-karotte",40,"v"],["g-parmesan",10,"f"],["g-olivenol",5,"f"]],a:["Nudeln nach Packung kochen.","Hackfleisch in Olivenöl krümelig braten, bis es durch ist, dann Zwiebel und Karotte mitbraten.","Gehackte Tomaten dazugeben, 15 Minuten köcheln lassen und mit Parmesan servieren."]},
 {id:"garnelen",n:"Garnelen mit Reis und Karotten",t:20,s:["lunch","dinner"],z:[["g-garnelen",180,"p"],["reis",200,"c"],["g-karotte",100,"v"],["g-lauch",30,"v"],["g-knoblauch",5,"v"],["g-olivenol",8,"f"]],a:["Reis nach Packung kochen.","Karotten, Lauch und Knoblauch in Olivenöl 5 Minuten anbraten.","Garnelen dazugeben, 3–4 Minuten braten, bis sie rosa sind, und mit dem Reis mischen."]},
 {id:"linsen",n:"Linsensuppe",t:30,s:["lunch","dinner"],z:[["linsen",250,"p"],["kartoffel",100,"c"],["g-karotte",100,"v"],["g-zwiebel",50,"v"],["g-tomate",100,"v"],["g-olivenol",10,"f"]],a:["Zwiebel, Karotte und Kartoffel klein schneiden und in Olivenöl anbraten.","Linsen, Tomate und Wasser dazugeben und 20 Minuten köcheln lassen.","Pürieren oder stückig lassen und mit Salz, Pfeffer und Kreuzkümmel würzen."]},
 {id:"chili",n:"Bohnen-Chili mit Mais",t:30,s:["lunch","dinner"],z:[["g-kidneybohnen",200,"p"],["g-mais",80,"c"],["g-tomate",250,"v"],["g-paprika",100,"v"],["g-zwiebel",50,"v"],["g-olivenol",10,"f"]],a:["Zwiebel und Paprika in Olivenöl anbraten.","Bohnen, Mais und Tomaten dazugeben und 20 Minuten köcheln lassen.","Mit Salz, Chili und Paprikapulver abschmecken."]},
 {id:"grsalat",n:"Griechischer Salat mit Brot",t:10,s:["lunch","dinner"],z:[["g-feta",80,"p"],["brot",1,"c","st"],["g-tomate",150,"v"],["g-gurke",150,"v"],["g-salat",50,"v"],["g-zwiebel",30,"v"],["g-oliven",30,"f"],["g-olivenol",8,"f"]],a:["Tomate, Gurke und Zwiebel klein schneiden.","Mit Salat, Oliven und Olivenöl mischen.","Feta in Würfeln darübergeben und mit dem Brot servieren."]},
 {id:"kicher",n:"Kichererbsen-Salat mit Tomaten",t:10,s:["lunch","dinner"],z:[["g-kichererbsen",200,"p"],["g-tomate",150,"v"],["g-paprika",80,"v"],["g-zitrone",15,"v"],["g-olivenol",10,"f"]],a:["Kichererbsen abspülen und abtropfen lassen.","Tomaten und Paprika klein schneiden und untermischen.","Mit Olivenöl, Zitronensaft, Salz und Kreuzkümmel würzen."]},
 {id:"bowl",n:"Süßkartoffel-Bowl mit Kichererbsen",t:35,s:["lunch","dinner"],z:[["g-susskartoffel",180,"c"],["g-kichererbsen",120,"p"],["g-quinoa-gekocht",100,"c"],["avocado",60,"f"],["g-spinat",40,"v"],["g-zitrone",10,"v"]],a:["Süßkartoffel würfeln und bei 200 °C etwa 25 Minuten im Ofen rösten.","Quinoa nach Packung kochen.","Alles mit Kichererbsen, Spinat und Avocado anrichten und mit Zitronensaft beträufeln."]},
 {id:"quark",n:"Quark mit Himbeeren und Honig",t:5,s:["snack","breakfast"],z:[["quark",200,"p"],["g-himbeeren",100,"v"],["g-honig",8,"c"],["g-walnusse",8,"f"]],a:["Quark mit einem Schuss Mineralwasser cremig rühren.","Himbeeren darauf verteilen.","Mit Honig und gehackten Walnüssen servieren."]},
 {id:"joghurt",n:"Griechischer Joghurt mit Walnüssen",t:5,s:["snack"],z:[["g-griechischer-joghurt",150,"p"],["g-walnusse",12,"f"],["g-honig",8,"c"]],a:["Joghurt in eine Schale geben.","Walnüsse grob hacken und darüberstreuen.","Mit Honig beträufeln."]},
 {id:"apfel",n:"Apfelspalten mit Cashewkernen",t:5,s:["snack"],z:[["apfel",150,"c"],["g-cashewkerne",20,"f"]],a:["Apfel waschen und in Spalten schneiden.","Mit den Cashewkernen servieren."]},
 {id:"beerenbowl",n:"Beeren-Bowl mit Chiasamen",t:10,s:["breakfast","snack"],z:[["banane",150,"c"],["beeren",100,"v"],["g-brombeeren",80,"v"],["g-chiasamen",20,"f"]],a:["Banane, die Hälfte der Beeren und einen Schuss Wasser fein pürieren.","In eine Schale geben.","Mit den übrigen Beeren und den Chiasamen bestreuen."]},
 {id:"hummus",n:"Gemüsesticks mit Hummus",t:10,s:["snack"],z:[["g-hummus",60,"p"],["g-karotte",80,"v"],["g-gurke",80,"v"],["g-paprika",80,"v"]],a:["Karotte, Gurke und Paprika in Streifen schneiden.","Mit dem Hummus zum Dippen servieren."]},
 {id:"tofupfanne",n:"Tofu-Pfanne mit Aubergine und Reis",t:25,s:["lunch","dinner"],z:[["tofu",180,"p"],["reis",180,"c"],["g-aubergine",150,"v"],["g-paprika",100,"v"],["g-olivenol",10,"f"]],a:["Reis nach Packung kochen.","Tofu würfeln und in der Hälfte des Olivenöls goldbraun braten, dann herausnehmen.","Aubergine und Paprika im restlichen Öl weich braten, Tofu dazugeben, würzen und mit dem Reis servieren."]},
 {id:"tofubowl",n:"Tofu-Bowl mit Quinoa",t:25,s:["lunch","dinner"],z:[["tofu",180,"p"],["g-quinoa-gekocht",180,"c"],["g-karotte",80,"v"],["g-champignons",60,"v"],["g-salat",50,"v"],["g-olivenol",8,"f"]],a:["Quinoa nach Packung kochen.","Tofu in Scheiben schneiden und mit den Pilzen in Olivenöl goldbraun braten.","Karotte raspeln und alles mit dem Salat in einer Schale anrichten."]},
 {id:"obst",n:"Obstsalat",t:10,s:["snack","breakfast"],z:[["g-kiwi",80,"c"],["g-erdbeeren",100,"c"],["banane",60,"c"],["g-orange",80,"c"]],a:["Obst waschen, schälen und klein schneiden.","Mischen und sofort servieren."]}
];
// Was steckt drin? (für Ernährungsform, Unverträglichkeiten und die Zeile „Enthält“)
const RZ_IN={
  Milch:["g-vollmilch","skyr","g-butter","g-feta","g-parmesan","quark","g-griechischer-joghurt"], Ei:["ei"],
  Gluten:["hafer","g-vollkorntoast","brot","g-vollkornnudeln-gekocht"], Nüsse:["g-walnusse","mandeln","g-cashewkerne"],
  Fisch:["lachs"], Krebstiere:["g-garnelen"], Soja:["tofu"], Sesam:["g-hummus"], Fleisch:["huhn","g-rindersteak","rind","g-hahnchenschenkel"], Rot:["g-rindersteak","rind"], Honig:["g-honig"] };
const rzHas=(r,k)=>r.z.some(x=>RZ_IN[k].includes(x[0]));
function rzOk(r,d){
  d=d||dietCtx();
  if(d.veg&&["Fleisch","Fisch","Krebstiere"].some(k=>rzHas(r,k))) return false;
  if(d.vegan&&["Milch","Ei","Honig"].some(k=>rzHas(r,k))) return false;
  if(d.noRed&&rzHas(r,"Rot")||d.noMilk&&rzHas(r,"Milch")||d.noSoy&&rzHas(r,"Soja")||d.noNuts&&rzHas(r,"Nüsse")||d.noGluten&&rzHas(r,"Gluten")||d.noSugar&&rzHas(r,"Honig")) return false;
  return true;
}
// Gekocht gewogen → wie viel trocken? (Verhältnis der kcal-Werte roh/gekocht aus dem BLS)
const RZ_DRY={reis:.33,"g-vollkornnudeln-gekocht":.37,"g-quinoa-gekocht":.29,linsen:.38};
const rzFood=id=>BASE_FOODS.find(f=>f.id===id);
const rzStep=g=>g<20?1:g<60?5:10;
// Zutatenliste mit Faktoren je Rolle → [{f,g,u,q}], gerundet auf küchentaugliche Mengen
function rzScale(r,k){
  return r.z.map(([id,n,role,st])=>{ const f=rzFood(id), x=n*(k[role]||1);
    if(st){ const u=unitsFor(f).find(y=>y.d&&y.k!=="g")||{g:60,k:"g"}, q=Math.max(1,Math.round(x)); return {f,g:Math.round(u.g*q),u:u.k,q}; }
    const s=rzStep(x); return {f,g:Math.max(s,Math.round(x/s)*s)}; });
}
function rzSum(L){ return L.reduce((a,x)=>{ const l=line(x.f,x.g); a.kcal+=l.kcal; a.p+=l.protein; a.c+=l.carbs; a.f+=l.fat; return a; },{kcal:0,p:0,c:0,f:0}); }
// Beste Mengen für Ziel-kcal T und Ziel-Eiweiß P: nah an den kcal, genug Eiweiß, aber immer noch dasselbe Gericht
function rzFit(r,T,P){
  let best=null;
  for(let p=.6;p<1.65;p+=.1) for(let c=.3;c<1.75;c+=.1) for(let f=.5;f<1.45;f+=.3){
    const L=rzScale(r,{p,c,f}), s=rzSum(L);
    const cost=Math.abs(s.kcal-T)/T*10+Math.max(0,P-s.p)/Math.max(10,P)*2+(p-c)*(p-c)*.5+(f-1)*(f-1)*.4+(p-1)*(p-1)*.15;
    if(!best||cost<best.cost) best={L,s,cost};
  }
  // Kleiner als das Ziel ist in Ordnung (Portion bleibt realistisch), deutlich größer nie
  return best.s.kcal-T<=Math.max(40,T*.1)?Object.assign(best,{r}):null;
}
// Mahlzeit schon gegessen? Ein Apfel zum Abendessen zählt noch nicht als Abendessen (unter 40 % des üblichen Anteils)
function rzDone(slot){ const sh=SLOTS.find(s=>s.id===slot).share*targets().kcal; return day().meals.filter(m=>m.slot===slot).reduce((n,m)=>{ const f=foods().find(x=>x.id===m.id); return n+(f?line(f,m.portion).kcal:0); },0)>=sh*.4; }
// Welche Mahlzeit ist dran? Die nächste offene ab der Uhrzeit, sonst ein Snack
function rzNextSlot(){
  const h=new Date().getHours()+new Date().getMinutes()/60, from=h<10.5?0:h<15?1:2, M=["breakfast","lunch","dinner"];
  for(let i=from;i<3;i++) if(!rzDone(M[i])) return M[i];
  return "snack";
}
// Ziel für eine Mahlzeit: Anteil an dem, was heute übrig ist – aufgeteilt auf alle Mahlzeiten, die noch kommen. Nie unrealistisch groß.
function rzTarget(slot){
  const t=targets(), tot=totals(), left=Math.round(t.kcal-tot.kcal), pLeft=Math.max(0,t.protein-tot.protein), M=["breakfast","lunch","dinner"];
  const sh=id=>SLOTS.find(s=>s.id===id).share, next=rzNextSlot(), i0=next==="snack"?3:M.indexOf(next);
  const open=[...M.filter((m,i)=>i>=i0),"snack"].filter(m=>m===slot||!rzDone(m)); if(!open.includes(slot)) open.push(slot);
  const part=sh(slot)/open.reduce((n,m)=>n+sh(m),0), done=left<120;
  const cap=slot==="snack"?Math.min(350,t.kcal*.2):Math.min(slot==="breakfast"?700:850,t.kcal*.45);
  const T=done?(slot==="snack"?150:300):Math.max(120,Math.min(cap,left*part));
  return {T:Math.round(T), P:Math.min(60,pLeft*part), left, pLeft:Math.round(pLeft), done};
}
let RZ_MEMO={k:"",v:null};
const rzHash=s=>{ let h=7; for(const c of s) h=(h*31+c.charCodeAt(0))%9973; return h/9973; };
// Passende Rezepte, beste zuerst: Kalorien und Eiweiß treffen, Zutaten gut fürs Ziel, jeden Tag etwas gemischt, nicht zweimal dasselbe an einem Tag
function rzList(slot){
  const z=rzTarget(slot), d=dietCtx(), eaten=day().meals.map(m=>m.id), key=[slot,z.T,Math.round(z.P),state.date,state.profile.goal,JSON.stringify(d),eaten.join()].join("|");
  if(RZ_MEMO.k===key) return RZ_MEMO.v;
  let F=RZ.filter(r=>r.s.includes(slot)&&rzOk(r,d)).map(r=>rzFit(r,z.T,z.P)).filter(Boolean);
  // Viel zu kleine nur zeigen, wenn es nichts Passenderes gibt; bei sehr wenig übrig helfen die Snacks aus
  const gut=F.filter(x=>x.s.kcal>=z.T*.6); if(gut.length) F=gut;
  if(!F.length) F=RZ.filter(r=>r.s.includes("snack")&&rzOk(r,d)).map(r=>rzFit(r,z.T,z.P)).filter(Boolean);
  const L=F.map(x=>{
    let w=0,n=0; x.L.forEach(i=>{ const s=scored(i.f).score, k=line(i.f,i.g).kcal; if(s!=null&&k){ w+=s*k; n+=k; } });
    const main=x.r.z.find(i=>i[2]==="p"); x.rank=x.cost-(n?w/n:60)/25+(main&&eaten.includes(main[0])?1.2:0)+rzHash(state.date+x.r.id)*1.2; return x; }).sort((a,b)=>a.rank-b.rank);
  const v={z,L}; RZ_MEMO={k:key,v}; return v;
}
const rzImg=(r,c)=>`<img class="${c}" src="rezepte/${r.id}.jpg" alt="" width="720" height="540" loading="lazy" decoding="async">`;
const rzMeta=x=>`<span>${x.r.t} Min.</span>${showKcal()?` · <span>${de(x.s.kcal)} kcal</span>`:""} · <span>${Math.round(x.s.p)} g Eiweiß</span>`;
// Zeile auf „Heute“
function rzRow(){
  if(state.date!==todayIso()) return "";
  const z=rzTarget(rzNextSlot());
  return `<button class="dsrow" data-act="open" data-type="rezepte"><div class="rz-ico" aria-hidden="true">🍳</div><div class="grow"><b>Was passt heute noch?</b><div class="sub">${showKcal()&&!z.done?`Rezepte für deine übrigen ${de(z.left)} kcal`:"Rezepte passend zu deinem Tag"}</div></div><span class="chev">›</span></button>`;
}
function rzSheet(){
  const slot=ui.rzSlot||(ui.rzSlot=rzNextSlot()), {z,L}=rzList(slot), n=ui.rzMore?L.length:3;
  return `<h2>Was passt heute noch?</h2>
    <p class="sub">${z.done?"Dein Richtwert für heute ist erreicht. Wenn du noch Hunger hast, hier etwas Leichtes.":showKcal()?`Noch ${de(z.left)} kcal und ${z.pLeft} g Eiweiß übrig`:`Noch ${z.pLeft} g Eiweiß übrig`}</p>
    <div class="seg rz-seg">${SLOTS.map(s=>`<button class="${s.id===slot?"on":""}" data-act="rz-slot" data-v="${s.id}" aria-pressed="${s.id===slot}">${{breakfast:"Frühstück",lunch:"Mittag",dinner:"Abend",snack:"Snack"}[s.id]}</button>`).join("")}</div>
    ${L.slice(0,n).map(x=>`<button class="rz-card" data-act="open" data-type="rezept" data-id="${x.r.id}">${rzImg(x.r,"rz-pic")}<span class="rz-tx"><b>${x.r.n}</b><span class="sub">${rzMeta(x)}</span></span></button>`).join("")||`<p class="sub li">Dafür gibt es gerade kein passendes Rezept. Probier eine andere Mahlzeit.</p>`}
    ${L.length>n?`<button class="pill ghost w-full mt-3" data-act="rz-more">Mehr Ideen</button>`:""}`;
}
function rzDetail(id){
  const slot=ui.rzSlot||(ui.rzSlot=rzNextSlot()), x=rzList(slot).L.find(y=>y.r.id===id); if(!x) return rzSheet();
  const r=x.r, N=ui.rzP||1, inn=["Milch","Ei","Gluten","Nüsse","Fisch","Krebstiere","Soja","Sesam"].filter(k=>rzHas(r,k));
  const amt=i=>{ const g=i.g*N; return i.u&&i.u!=="g"?amtTxt(i.f,{portion:g,u:i.u,q:i.q*N}):de(g)+(i.f.liquid||i.f.id==="g-vollmilch"?" ml":" g"); };
  return `<button class="link rz-back" data-act="open" data-type="rezepte" data-keep="1">‹ <span>Alle Ideen</span></button>
    ${rzImg(r,"rz-hero")}
    <h2 class="mt-3">${r.n}</h2><p class="sub">${rzMeta(x)}</p>
    <div class="row space mt-3"><b>Zutaten</b><div class="seg rz-pers" role="group" aria-label="Portionen">${[1,2,3,4].map(n=>`<button class="${n===N?"on":""}" data-act="rz-pers" data-v="${n}" aria-pressed="${n===N}" aria-label="${n===1?"1 Portion":n+" Portionen"}">${n}×</button>`).join("")}</div></div>
    ${x.L.map(i=>`<div class="rz-z"><span>${i.f.id==="kartoffel"?"Kartoffeln":esc(i.f.name)}</span><b><span class="notr">${esc(amt(i))}</span>${RZ_DRY[i.f.id]?` <small>ca. ${Math.max(5,Math.round(i.g*N*RZ_DRY[i.f.id]/5)*5)} g trocken</small>`:""}</b></div>`).join("")}
    <b class="rz-h">So geht’s</b><ol class="rz-ol">${r.a.map(s=>`<li>${s}</li>`).join("")}</ol>
    ${inn.length?`<p class="sub"><span>Enthält:</span> ${inn.map(k=>`<span>${k}</span>`).join(", ")}</p>`:""}
    <p class="sub">Gewürze sind nicht mitgerechnet. Bei Allergien bitte die Packungen prüfen.</p>
    <button class="pill primary w-full mt-3" data-act="rz-add" data-id="${r.id}">1 Portion eintragen</button>`;
}
// 1 Portion ins Tagebuch: jede Zutat einzeln, damit Nährwerte, Score und Zusammenhänge stimmen
function rzAdd(id){
  const slot=ui.rzSlot||rzNextSlot(), x=rzList(slot).L.find(y=>y.r.id===id); if(!x) return null;
  const N=x.L.map(i=>Object.assign({uid:uid(),id:i.f.id,slot,portion:i.g},i.u&&i.u!=="g"?{u:i.u,q:i.q}:{})); day().meals.push(...N); return N.map(m=>m.uid);
}
// Fotos einmal im Hintergrund laden (zusammen ca. 1,6 MB), damit sie auch ohne Netz da sind. Fehlt doch eines: leere Fläche statt „kaputtes Bild“-Symbol.
document.addEventListener("error",e=>{ const i=e.target; if(i&&i.tagName==="IMG"&&/^rz-/.test(i.className)) i.style.visibility="hidden"; },true);
setTimeout(async()=>{ try{ if(!window.caches||!navigator.serviceWorker||!navigator.serviceWorker.controller||navigator.onLine===false||(navigator.connection||{}).saveData) return;
  for(const r of RZ){ const u="rezepte/"+r.id+".jpg"; if(!await caches.match(u)) await fetch(u); } }catch(e){} },8000);
