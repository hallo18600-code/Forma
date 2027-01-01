# Slide-Studio: Zufall, Regeln, Bilddateien, Erzeugen → Öffnen → Sichern (Chrome und Safari-Technik)
# STUDIO_URL=http://localhost:8766/studio/index.html python3 tests/studio.py
import json, os, sys, time
from playwright.sync_api import sync_playwright
URL = os.environ.get("STUDIO_URL") or os.environ.get("APP_URL", "http://localhost:8766/index.html").replace("/index.html", "/studio/index.html")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "studio")
bad = []
def ok(name, cond, info=""):
    print(("ok   " if cond else "FEHLER ") + name, info if not cond else "")
    if not cond: bad.append(name)

# Dateien: alles, was die Listen nennen, muss es geben
foto = json.load(open(f"{ROOT}/foto/foto.json")); cuts = json.load(open(f"{ROOT}/cut/cut.json")); lib = json.load(open(f"{ROOT}/lib/library.json")); tier = json.load(open(f"{ROOT}/tier/tier.json"))
miss = [c["f"] for v in cuts.values() for c in v if not os.path.exists(f"{ROOT}/{c['f']}")] + [f for v in lib.values() for f in v if not os.path.exists(f"{ROOT}/lib/{f}")] + [i["img"] for t in tier for i in t["items"] if not os.path.exists(f"{ROOT}/tier/{i['img']}")]
fotos = [f"s-{x['id']}-{k}.webp" for x in foto["split"] for k in "ab"] + [f"h-{x['id']}-{i}.webp" for x in foto["habits"] for i in range(len(x["lines"]) + 1)] + [f"d-{x['id']}-{k}.webp" for x in foto["hard"] for k in "ab"] + [f"n-{x['id']}-{k}.webp" for x in foto["then"] for k in "ab"] + [f"p-{x['id']}-{i}.webp" for x in foto["plate"] for i in range(len(x["pics"]))]
miss += [f for f in fotos if not os.path.exists(f"{ROOT}/foto/{f}")]; quellen = open(f"{ROOT}/foto/QUELLEN.txt").read()
ok("Foto-Formate: Quelle für jedes Bild", all(f + "\t" in quellen for f in fotos))
ok("keine Bilder übrig, die niemand nutzt", set(os.listdir(f"{ROOT}/foto")) == {*fotos, "foto.json", "QUELLEN.txt"})
ok("alle Bilddateien vorhanden", not miss, miss[:5])

LOGIK = '''() => { feedGen++; feed = []; const err = [], N = 150;
  recent = { series: [], hooks: [], q: [] };
  for (const s of Object.keys(SERIES)) { let prev = '', same = 0;
    for (let i = 0; i < N; i++) { const P = planPost(s, 4, i % 5 ? 'en' : 'de');
      if (s === 'dream' && P.slides.length !== 3) err.push('Dreamfood nicht 3');
      if (['lion', 'year', 'metoo'].includes(s) && P.slides.length !== 2) err.push(s + ' nicht 2');
      if (s === 'split' && (P.slides.length !== 4 || P.slides.some(sl => sl.items.length !== 2 || !sl.t.a.text || !sl.t.b.text) || new Set(P.slides.map(sl => sl.hook)).size !== 4)) err.push('split falsch');
      if (s === 'habits' && (P.slides.length !== 6 || !P.slides[0].t.title || P.slides.slice(1).some(sl => sl.t.title))) err.push('habits falsch');
      if (s === 'hard' && (P.slides.length !== 4 || P.slides.some(sl => sl.items.length !== 2 || !sl.t.a.tag || !sl.t.b.tag || sl.t.a.tag === sl.t.b.tag))) err.push('hard falsch');
      if (s === 'plate' && (P.slides.length !== 6 || new Set(P.slides.map(sl => sl.hook)).size !== 6 || P.slides.some(sl => sl.items[0].food.id === 'other'))) err.push('plate falsch');
      if (s === 'then' && (P.slides.length !== 2 || P.slides.some((sl, k) => !sl.items[0].src.endsWith(k ? '-b.webp' : '-a.webp')) || P.slides[0].items[0].src.slice(0, -7) !== P.slides[1].items[0].src.slice(0, -7))) err.push('then: nicht derselbe Ort');
      if (SERIES.steps) err.push('Kochanleitung ist abgelehnt');
      if (s === 'one' && P.slides.length !== 1) err.push('one nicht 1');
      const tags = P.desc.split('\\n').pop().split(' ');
      if (tags[0] !== '#primal' || tags.length !== 5 || tags.includes('#lifemaxxing')) err.push(s + ' Hashtags ' + tags);
      const seen = P.slides.flatMap(sl => sl.items.map(x => x.food.id)), nic = P.slides.map(sl => sl.niche).filter(Boolean);
      if (new Set(tags).size !== 5 || tags.some(t => !/^#[a-z]+$/.test(t)) || /eatrealfood|pasturedeggs|medjool|wildcaught|looksmaxxing|nutrition|healthtips/.test(tags.join(' '))) err.push(s + ' Hashtag nicht erlaubt ' + tags);
      if (tags.includes('#rawmilk') && !seen.includes('milk') || tags.includes('#steak') && !seen.includes('steak') || tags.includes('#eggs') && !seen.includes('eggs')) err.push(s + ' Hashtag für Essen, das nicht zu sehen ist ' + tags);
      if (nic.length && !SERIES[s].niche && !nic.some(n => tags.includes(n[0]))) err.push(s + ' Thema fehlt in den Hashtags ' + tags);
      if (tagsFor(s, P.slides).join() !== tags.join()) err.push(s + ' Hashtags gewürfelt');
      P.slides.forEach(sl => { const ids = sl.items.map(x => x.food.id).filter(x => x !== 'other');
        if (/broccoli|matcha|orange juice|brokkoli|orangensaft/i.test(sl.hook)) err.push('abgelehntes Essen ' + sl.hook);
        if (!['rules', 'swap'].includes(s) && new Set(ids).size < ids.length) err.push(s + ' Art doppelt: ' + ids);
        if (sl.items.some(x => x.demo)) err.push(s + ' ohne Foto'); });
      if (s === 'countries') { const f = P.slides.map(x => x.flag); if (new Set(f).size < f.length) err.push('Flagge doppelt'); if (f.length !== 4) err.push('Länder nicht 4');
        // ein Post = eine Frage, Essen passt zu Land und Frage, etwas Typisches ist immer dabei
        const L = i % 5 ? 'en' : 'de', q = COUNTRY_Q.find(x => P.slides.every(sl => countryHook(COUNTRIES.find(c => c.flag === sl.flag), x, L) === sl.hook));
        if (!q) err.push('Länder: Fragen gemischt ' + P.slides.map(sl => sl.hook));
        else P.slides.forEach(sl => { const c = COUNTRIES.find(x => x.flag === sl.flag), ids = sl.items.map(x => x.food.id), ok = countryFoods(c, q);
          if (!c.q.includes(q.id)) err.push('Frage passt nicht zu ' + c.en);
          if (ids.some(x => !ok.includes(x))) err.push('Essen passt nicht: ' + sl.hook + ' ' + ids);
          if (!ids.some(x => c.sig.includes(x))) err.push('nichts Typisches: ' + sl.hook + ' ' + ids);
          if (ids.some((a, k) => ids.slice(0, k).some(b => twinOf(a, b)))) err.push('fast gleiches Essen: ' + sl.hook + ' ' + ids);
          if (sl.items.some(x => C_NOPIC.includes(x.id))) err.push('unpassendes Foto: ' + sl.hook); }); }
      const k = JSON.stringify(P.slides.map(sl => [sl.hook, sl.items.map(x => x.id), sl.figure && sl.figure.id])); if (k === prev) same++; prev = k; }
    if (same) err.push(s + ': gleicher Post zweimal hintereinander'); }
  { const eu = 'nl it es gr pt fr de at ch se no dk fi is ie gb pl'.split(' '); if (COUNTRIES.some(c => !eu.includes(c.flag)) || new Set(COUNTRIES.map(c => c.flag)).size < COUNTRIES.length) err.push('Länder: nur bekannte europäische, jedes einmal');
    if (COUNTRY_Q.some(q => !/^why /.test(q.en) || COUNTRIES.filter(c => c.q.includes(q.id)).length < 5)) err.push('Länder: Frage falsch oder zu wenige Länder'); }
  // Caption: immer „Follow“, abwechselnd, nie zweimal dieselbe hintereinander
  { recent = { series: [], hooks: [], q: [] }; const C = [], M = 300; for (let i = 0; i < M; i++) C.push(captionFor(pick(Object.keys(SERIES)))); const F = C.map(c => c.split('\\n').find(l => /^Follow/.test(l)));
    if (F.some(x => !x)) err.push('Caption ohne Follow'); if (C.some(c => /better (health|looks)/i.test(c))) err.push('alte Caption'); if (F.some((x, i) => F.slice(Math.max(0, i - 10), i).includes(x))) err.push('Follow-Zeile zu schnell wiederholt');
    if (new Set(C).size < M * .7) err.push('Captions zu ähnlich ' + new Set(C).size); const n = C.filter(c => /comment|tag someone|send this|save this/i.test(c)).length; if (n < M * .6 || n > M * .9) err.push('Mitmach-Zeilen ' + n);
    if (Object.keys(ENGAGE_S).some(k => !SERIES[k])) err.push('Caption für unbekanntes Format'); }
  // Statuen: keine feste Reihenfolge
  const nxt = {}; let last = null; for (let i = 0; i < 400; i++) { const f = planPost('questions', 4, 'en').fig.strong.id; if (last) (nxt[last] = nxt[last] || new Set()).add(f); last = f; }
  if (Object.values(nxt).some(s => s.size < 2)) err.push('Statuen immer in derselben Reihenfolge');
  const pf = new Set(); for (let i = 0; i < 300; i++) planPost('problem', 4, 'en').slides.forEach(s => pf.add(s.hook));
  const all = PROBLEMS.reduce((n, p) => n + Object.keys(SHORTWHY[p.id]).filter(hasPhoto).length, 0); if (pf.size < all * .95) err.push('Problem → Essen: nur ' + pf.size + ' von ' + all);
  return [...new Set(err)].slice(0, 12); }'''
def wait(pg, js, sec=120):
    t = time.time()
    while time.time() - t < sec:
        try:
            if pg.evaluate(js): return True
        except Exception: pass   # Seite lädt gerade neu
        time.sleep(.2)
    return False
SHARE = '''Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
Object.defineProperty(navigator, 'share', { value: d => { window.__s = d.files; return Promise.resolve(); }, configurable: true });'''
with sync_playwright() as p:
    for eng in ("chromium", "webkit"):
        b = getattr(p, eng).launch(); d = dict(p.devices["iPhone 13"]); d.pop("default_browser_type", None)
        c = b.new_context(**d, service_workers="block"); c.add_init_script(SHARE); pg = c.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL); ok(f"{eng}: Vorschauen", wait(pg, "()=>typeof feed!=='undefined'&&feed.length===6&&feed.every(d=>d.blobs[0])"))
        ok(f"{eng}: Vorschau klein", pg.evaluate("()=>document.querySelector('#feed .tile img').naturalWidth") == 540)
        ok(f"{eng}: kein seitliches Scrollen", pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"))
        pg.locator("#feed .tile").nth(4).click()
        ok(f"{eng}: Entwurf fertig", wait(pg, "()=>!document.querySelector('#btnSaveAll').disabled"))
        n = pg.evaluate("()=>openDraft.slides.length"); wait(pg, f"()=>document.querySelectorAll('#ovList img').length==={n}", 20)
        ok(f"{eng}: alle Slides sichtbar", pg.evaluate("()=>document.querySelectorAll('#ovList img').length") == n)
        pg.click("#btnSaveAll"); time.sleep(.4)
        s = pg.evaluate("async()=>{const o=[];for(const f of window.__s){const i=await createImageBitmap(f);o.push([f.type,i.width,i.height,f.size]);i.close()}return o}")
        ok(f"{eng}: {n} Bilder in 4K geteilt", len(s) == n and all(x[:3] == ["image/jpeg", 2160, 3840] and x[3] > 60000 for x in s), s)
        ok(f"{eng}: als gesichert gemerkt", pg.evaluate("()=>feed[4].saved"))
        # Update nur, wenn kein Entwurf offen ist
        ok(f"{eng}: kein Neuladen bei offenem Entwurf", pg.evaluate("async()=>{const f=window.fetch;window.fetch=async()=>({text:async()=>\"const BUILD = 'neu'\"});updAt=0;window.__da=1;await checkUpdate();window.fetch=f;const r=updTo==='neu'&&window.__da===1;updTo=null;sessionStorage.removeItem('hm2-upd');return r}"))
        pg.click("#ovClose")
        # Wiederherstellen: gelöschte Bilder und gelöschte Formate machen nichts kaputt
        ids = pg.evaluate("()=>{const k='hm2-feed3',f=JSON.parse(localStorage[k]);f.drafts[0].series='gibtesnicht';f.drafts.forEach(d=>d.slides.forEach(s=>{if(s.items[0]&&s.items[0].cut&&!s.items[0].src.startsWith('tier/'))s.items[0].src='cut/weg.webp'}));localStorage[k]=JSON.stringify(f);return f.drafts.map(d=>d.id)}")
        pg.reload(); ok(f"{eng}: Entwürfe nach Neuladen", wait(pg, "()=>typeof feed!=='undefined'&&feed.length===5&&feed.every(d=>d.blobs[0])"))
        ok(f"{eng}: fehlende Bilder ersetzt", pg.evaluate("()=>feed.every(d=>d.slides.every(s=>s.items.every(i=>i.src!=='cut/weg.webp')))"))
        if eng == "chromium": r = pg.evaluate(LOGIK); ok("Zufall und Regeln", not r, r)
        ok(f"{eng}: keine Fehler", not errs, errs[:3]); b.close()
print("FEHLER:" if bad else "Alles in Ordnung.", bad or ""); sys.exit(bool(bad))
