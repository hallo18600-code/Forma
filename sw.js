// Life Maxxing – Service Worker: macht die App offline nutzbar.
// C = App-Dateien (Version bei jeder Änderung an index.html/JS hochzählen).
// D = Produktdatenbank (bleibt über App-Updates erhalten, wird im Hintergrund aktualisiert).
const C="forma-v196", D="forma-data",
  A=["./","index.html","styles.css","data.js","bls-basis.js","bls.json","laender.js","foods-search.js","portionen.js","texterkennung.js","scanner.js","packung.js","vorschlaege.js","rezepte.js","zuschnitt.js","essensplan.js","einkauf.js","bedarf.js","erinnerungen.js","tagesscore.js","hautcheck.js","fotos.js","tagebuch.js","coach.js","onboarding.js","training.js","verlauf.js","rueckblick.js","wrapped.js","profil.js","figur.js","uebungen.js","gymimport.js","bewertung.js","alternativen.js","recht.js","gesundheit.js","i18n.js","app.js","manifest.webmanifest","impressum.html","datenschutz.html","vendor/zxing.min.js","i18n/en.js","i18n/fr.js","i18n/es.js","i18n/it.js","i18n/nl.js","icon.svg","icon-192.png","icon-512.png","apple-touch-icon.png"];
// cache:"reload": beim Einrichten immer die frischen Dateien vom Server holen (nicht aus dem Browser-Zwischenspeicher)
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(a=>new Request(a,{cache:"reload"})))).then(()=>self.skipWaiting()));});
// App-Dateien dieser Version: sofort aus dem Speicher (schneller Start, auch bei schlechtem Empfang).
// Neue Versionen kommen über die Nummer oben (C): Der Browser prüft sw.js bei jedem Start und lädt dann alles neu.
const PRE=new Set(A.map(a=>new URL(a,self.location).href));
// Alte Versionen löschen. foods.json aus einer alten Version vorher übernehmen (kein neuer 9-MB-Download).
async function keepFoods(old){ const d=await caches.open(D); if(await d.match("foods.json")) return; for(const k of old){ const h=await (await caches.open(k)).match("foods.json"); if(h){ await d.put("foods.json",h); return; } } }
// Sprachdateien der alten Version mitnehmen: Wer nach einem Update ohne Netz startet, bekommt sonst plötzlich Deutsch.
async function keepLang(old){ const n=await caches.open(C); for(const k of old){ const o=await caches.open(k); for(const r of await o.keys()) if(new URL(r.url).pathname.match(/\/(i18n|rezepte)\//)&&!await n.match(r)) await n.put(r,await o.match(r)); } }
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>{ const old=k.filter(x=>x!==C&&x!==D); return keepFoods(old).catch(()=>{}).then(()=>keepLang(old)).catch(()=>{}).then(()=>Promise.all(old.map(x=>caches.delete(x)))); }).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.hostname.endsWith("openfoodfacts.org")) return;
  if(u.pathname.includes("/studio/")) return;   // Slide-Studio (Marketing) gehört nicht in den App-Speicher
  // Produktdatenbank (Deutschland: foods.json, andere Länder: laender/…): sofort aus dem Speicher, im Hintergrund auffrischen
  if(u.origin===location.origin&&/\/(foods|laender\/[a-z]+)\.json$/.test(u.pathname)){
    e.respondWith(caches.open(D).then(c=>c.match(e.request).then(h=>{
      const tag=x=>x&&(x.headers.get("etag")||x.headers.get("last-modified"));
      // Unverändert? Dann die 9 MB nicht bei jedem Start neu auf das Handy schreiben
      const net=fetch(e.request).then(r=>{ if(r.ok&&!(h&&tag(h)&&tag(h)===tag(r))) return c.put(e.request,r.clone()).then(()=>r); return r; });
      if(h){ e.waitUntil(net.catch(()=>{})); return h; }
      return net;
    })));
    return;
  }
  if(u.origin===location.origin&&PRE.has(u.origin+u.pathname)){
    e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(h=>h||fetch(e.request).then(r=>{ if(r.ok) c.put(e.request,r.clone()); return r; }))));
    return;
  }
  // Rezeptfotos: sofort aus dem Speicher, sonst laden und merken
  if(u.origin===location.origin&&/\/rezepte\/.+\.webp$/.test(u.pathname)){
    e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{ if(r.ok){ const cp=r.clone(); e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp))); } return r; })));
    return;
  }
  // Übrige eigene Dateien (Übersetzungen, Scanner, Rechtstexte): erst Netz, offline aus dem Speicher
  if(u.origin===location.origin){
    e.respondWith(fetch(e.request).then(r=>{ if(r.ok){ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); } return r; }).catch(()=>caches.match(e.request).then(h=>h||(e.request.mode==="navigate"?caches.match("index.html"):Response.error()))));
    return;
  }
  e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request)));
});
// Tippen auf eine Erinnerung: offene App nach vorne holen, sonst öffnen
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{ const c=cs.find(x=>"focus" in x); return c?c.focus():self.clients.openWindow("./"); }));
});
