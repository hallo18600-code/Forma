"""Prüfung von Sprachen und Zusammenhängen mit zufälligen Personen.

1. Sprachen: Coach- und Rezept-Texte für hunderte zufällige Antworten erzeugen und in jede Sprache übersetzen.
   Gemeldet wird jedes deutsche Wort der App, das in der Fremdsprache noch auftaucht, und jeder kaputte Text (undefined, NaN …).
2. Widersprüche: Zu jeder Ernährungsform und Unverträglichkeit darf kein Tipp und kein Rezept etwas nennen, das nicht passt.

Lokal starten (im Repo-Ordner): python3 -m http.server 8765 &   dann   python3 tests/sprachen.py
"""
import os, re, sys
from playwright.sync_api import sync_playwright

URL = os.environ.get("APP_URL", "http://localhost:8765/index.html")
HERE = os.path.dirname(os.path.abspath(__file__))
SEED = re.search(r'SEED = r"""(.*?)"""', open(os.path.join(HERE, "browser.py"), encoding="utf-8").read(), re.S).group(1)
# Kein Fehler: in der Fremdsprache richtige Wörter, die zufällig wie ein deutsches Wort (oder ein Teil davon) aussehen
OK = {"nl": {"bowl"}, "es": {"cons", "seit"}, "fr": {"lange", "halt", "termin", "import", "omega", "server"}}

HELP = r"""()=>{
 window.R=a=>a[Math.floor(Math.random()*a.length)];
 window.texts=(h,S)=>{ const b=document.createElement("div"); b.innerHTML=h; const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT); let x;
  while(x=w.nextNode()){ const t=x.nodeValue.trim(); if(t&&!(x.parentElement&&x.parentElement.closest(".notr"))) S.add(t); }
  b.querySelectorAll("[aria-label],[placeholder]").forEach(e=>["aria-label","placeholder"].forEach(a=>e.getAttribute(a)&&S.add(e.getAttribute(a)))); };
 // Zufällige Person mit zufälligen Einträgen; ans = feste Antworten für „Gesundheit“
 window.person=(keep,ans)=>{ state=normalize(JSON.parse(keep)); Object.assign(state.profile,{sex:R(["m","w"]),goal:R(["muscle","lose","skin","energy"]),age:R([19,30,45,66]),fish:R(["wenig","oft"]),trainFreq:R(["Gar nicht","1–2× pro Woche","3–4× pro Woche","5× oder öfter",""])});
  state.coach.answers={gesundheit:Object.assign({},ans||{}),haut:{},schlaf:{},haare:{},aussehen:{}};
  if(R([0,1])) state.days={}; for(const k in state.days){ const d=state.days[k]; if(R([0,1])) d.sleep=R([4,5,6,7,8,9]); if(R([0,1])) d.water=R([1,4,8]); if(R([0,1])) d.skin=R([3,5,8]); if(R([0,0,1])) d.meals=[{uid:uid(),id:R(["cola","banane","reis"]),slot:"lunch",portion:R([100,300])}]; }
  for(const t of ["gesundheit","haut","schlaf","haare","aussehen"]){ const A=state.coach.answers[t];
   for(let r=0;r<3;r++) for(const q of coachQuiz(t)) if(A[q.k]==null&&qNeeded(q,A)) A[q.k]=!q.multi?R(ans&&q.k==="stil"?["Ausgewogen","Primal","Whole Foods"]:q.opts):ans&&(q.k==="intol"||q.k==="meiden")?[q.none||q.opts[q.opts.length-1]]:[...new Set([R(q.opts),R(q.opts)])]; }
  R_SC.clear(); RZ_MEMO.k=""; };
 window.pages=()=>{ const S=new Set(); ["haut","schlaf","haare","aussehen","gesundheit"].forEach(t=>{ texts(areaSheet(t),S); texts(routineSheet(t),S); });
  // Routine-Kacheln und Coach-Start; dazu ein Bereich, in dem noch Fragen offen sind
  state.coach.routine=buildRoutine(); texts(rTiles(state.coach.routine,false),S); texts(renderCoach(),S); { const t=R(["haut","schlaf","haare","aussehen","gesundheit"]), A=state.coach.answers, a=A[t]; A[t]={}; for(const k in a) if(R([0,1])||k==="stil"||k==="intol"||k==="meiden") A[t][k]=a[k]; texts(areaSheet(t).replace(/<div class="q">.*?<\/div><\/div>/gs,""),S); texts(routineSheet(t),S); A[t]=a; }
  ui.rzSlot=R(["breakfast","lunch","dinner","snack"]); ui.rzMore=true; texts(rzSheet(),S);
  const L=rzList(ui.rzSlot).L; if(L.length) texts(rzDetail(R(L).r.id),S); state.tab="profil"; ui.modal=null; texts(renderProfil(),S); return S; };
}"""
LANG_JS = r"""(n)=>{ const keep=JSON.stringify(state), A=new Set(), bad=[];
 for(let i=0;i<n;i++){ person(keep); pages().forEach(t=>A.add(t)); }
 state=normalize(JSON.parse(keep)); BASE_FOODS.forEach(f=>A.add(f.name)); RZ.forEach(r=>{ A.add(r.n); r.a.forEach(x=>A.add(x)); });
 for(const g of ["muscle","lose","skin","energy"]){ state.profile.goal=g; R_SC.clear(); BASE_FOODS.forEach(f=>{ const s=scored(f); Object.values(s).forEach(v=>Array.isArray(v)&&v.forEach(x=>typeof x==="string"&&A.add(x))); }); }
 state=normalize(JSON.parse(keep));
 A.forEach(t=>{ if(/undefined|NaN|\bnull\b|\{\d|\[object|Infinity|,,|\.\. |[a-zäöüß)] Pflege-Tipps/.test(t)) bad.push(["kaputt",t.slice(0,120),""]); });
 if(LANG!=="de"){ const D=I18N[LANG], W=(s,re)=>s.toLowerCase().match(re)||[], de=new Set(), fo=new Set();
  for(const k in D){ W(k,/[a-zäöüß]{4,}/g).forEach(w=>de.add(w)); W(String(D[k]),/[a-zäöüßàâçéèêëîïôûùñæœáíóúìò]{4,}/g).forEach(w=>fo.add(w)); }
  A.forEach(s=>{ const t=tr(s), h=W(t,/[a-zäöüß]{4,}/g).filter(x=>de.has(x)&&!fo.has(x)); if(h.length) bad.push([h.join(","),s.slice(0,110),t.slice(0,110)]); }); }
 return [A.size,bad]; }"""
CHECK = [("Vegan", {"stil": "Vegan"}, r"\b(Fleisch|Rindfleisch|Hähnchen|Fisch|Lachs|Thunfisch|Eier|Ei|Skyr|Quark|Joghurt|Käse|Milch|Butter|Honig|Whey|Pute|Hüttenkäse|Austern|Makrele)\b"),
 ("Vegetarisch", {"stil": "Vegetarisch"}, r"\b(Rindfleisch|Hähnchen|Fisch|Lachs|Thunfisch|Pute|Austern|Makrele|Hering|Sardinen)\b"),
 ("Nüsse", {"intol": ["Nüsse"]}, r"\b(Nüsse|Walnüsse|Mandeln|Erdnuss\w*|Cashew\w*|Nussmus|Mandelmus)\b"),
 ("Ei", {"intol": ["Ei"]}, r"\b(Eier|Ei|Rührei|Omelett|Spiegelei\w*)\b"),
 ("Fisch", {"intol": ["Fisch"]}, r"\b(Lachs|Thunfisch|Makrele|Hering|Sardinen|Kabeljau|Garnelen|Austern)\b"),
 ("Laktose", {"intol": ["Laktose"]}, r"\b(Milch|Quark|Joghurt|Skyr|Käse|Sahne|Hüttenkäse)\b"),
 ("Gluten", {"intol": ["Gluten"]}, r"\b(Vollkornbrot|Haferflocken|Hafer|Vollkornnudeln|Brot|Weizen|Toast)\b"),
 ("Soja", {"meiden": ["Soja"]}, r"\b(Tofu|Soja\w*|Edamame|Tempeh)\b"),
 ("Rotes Fleisch", {"meiden": ["Rotes Fleisch"]}, r"\b(Rindfleisch|Steak|[Rr]otes Fleisch)\b"),
 ("Koffein", {"meiden": ["Koffein"]}, r"\b(Kaffee|Espresso)\b")]
DIET_JS = r"""([ans,re,n])=>{ const keep=JSON.stringify(state), rx=new RegExp(re), out={}; for(let i=0;i<n;i++){ person(keep,ans); pages().forEach(t=>{ if(rx.test(t.replace(/laktosefreier Skyr/gi,""))&&!/^(Ohne|Weniger) \S+( \S+)?$/.test(t)&&!Object.values(ans).flat().includes(t)) out[t.slice(0,120)]=1; }); } state=normalize(JSON.parse(keep)); return Object.keys(out); }"""


def main():
    bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for lg in ("de", "en", "fr", "es", "it", "nl"):
            pg = b.new_context(locale=lg, service_workers="block").new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(URL); pg.wait_for_timeout(800); pg.evaluate(SEED); pg.wait_for_timeout(1500); pg.evaluate(HELP)
            n, r = pg.evaluate(LANG_JS, 300)
            # Mehrfaches Übersetzen darf nichts mehr ändern (Pause → Rest → „Others“)
            r += pg.evaluate("""()=>{ if(LANG==="de") return []; const b=[]; for(const [k,v] of Object.entries(I18N[LANG])){ if(typeof v!=="string"||v===k||I18N[LANG][v]==null||I18N[LANG][v]===v||/[{]/.test(k)) continue; const d=document.createElement("div"); d.innerHTML="<b></b>"; d.firstChild.textContent=k; trDom(d); trDom(d); trDom(d); if(d.textContent!==v) b.push([k,v,d.textContent]); } return b; }""")
            r = [x for x in r if not set(x[0].split(",")) <= OK.get(lg, set())]
            print(f"=== Sprache {lg}: {n} Texte geprüft")
            for x in r[:10]: print("    ❌", *x, sep=" | ")
            for e in errs[:3]: print("    ❌ JavaScript:", e)
            if not r and not errs: print("    ✅ alles in Ordnung")
            bad += len(r) + len(errs)
            if lg == "de":
                for name, ans, rx in CHECK:
                    r = pg.evaluate(DIET_JS, [ans, rx, 120]); bad += len(r)
                    print(f"=== {name}: 120 zufällige Personen"); [print("    ❌ passt nicht:", t) for t in r[:6]]
                    if not r: print("    ✅ kein Widerspruch")
        b.close()
    print("\nERGEBNIS:", "✅ Alle Prüfungen bestanden" if not bad else f"❌ {bad} Probleme")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
