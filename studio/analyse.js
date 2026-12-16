// Post-Analyse für das Slide-Studio. Reine Rechnung auf dem Gerät.
// Post: { id, acc, ser, t (ms), v (Views oder null), vt (wann Views eingetragen), url }
const KEY = 'hm2-posts', H = 36e5, RIPE = 48 * H, MIN = 5;
const SERN = { metoo: 'I love food – Me too', one: 'Ein-Satz-Collage', freq: 'Everyday / Never', love: 'I love carbs', dad: 'Dad, warum …?', diet: 'Diät-Kreis', mog: 'Mog-Edit', king: 'König vs. Untertan', feel: 'Feel-good-Collage', problem: 'Problem → Essen', questions: 'Fragen', real: 'Real', vs: 'Ungesund vs. gesund', rules: 'Regeln', countries: 'Länder', tier: 'Tier-Liste', day: 'Ein Tag essen', swap: 'Tausch', god: 'Gott vs. Mensch', ancestors: 'Früher vs. heute', nature: 'Natur', fix: 'Ruiniert vs. repariert', never: 'Never …', routine: 'Timing', compare: 'USA vs. Europa', duel: 'Carbs vs. Carbs', underrated: 'Unterschätzt', origin: 'Herkunft', lion: 'Löwe: Slop vs. Primal', dream: 'Dreamfood', faith: 'Religion', other: 'Anderes' };
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const accN = s => String(s || '').trim().replace(/^@/, '').toLowerCase().replace(/[^\w.]/g, '').slice(0, 30);
const uid = () => Math.random().toString(36).slice(2, 10);
// „12,3K“, „1.2M“, „12.345“, „12345“, „1,2 Mio.“ → Zahl
function views(s) {
  s = String(s == null ? '' : s).trim().toLowerCase(); if (!s) return null;
  const m = s.match(/^([\d.,\s]+)\s*(k|tsd\.?|m|mio\.?|b)?$/); if (!m) return NaN;
  let n = m[1].replace(/\s/g, '');
  if (m[2]) n = n.replace(',', '.'); else if (/^\d{1,3}([.,]\d{3})+$/.test(n)) n = n.replace(/[.,]/g, ''); else n = n.replace(',', '.');
  const v = Number(n) * (!m[2] ? 1 : /^(k|t)/.test(m[2]) ? 1e3 : /^m/.test(m[2]) ? 1e6 : 1e9);
  return Number.isFinite(v) && v >= 0 ? Math.round(v) : NaN;
}
// Uploadzeit steckt in der Nummer des Links: die oberen 32 Bit sind die Sekunden seit 1970
function linkInfo(s) {
  const m = String(s).match(/tiktok\.com\/@([\w.]+)\/(?:video|photo)\/(\d{17,20})/i); if (!m) return null;
  const t = Number(BigInt(m[2]) >> 32n) * 1000;
  return t > Date.UTC(2016, 0) && t < Date.now() + 864e5 ? { acc: accN(m[1]), t, id: m[2], url: `https://www.tiktok.com/@${m[1]}/photo/${m[2]}` } : null;
}
function clean(a) { return (Array.isArray(a) ? a : []).filter(p => p && typeof p === 'object' && Number.isFinite(+p.t)).map(p => ({ id: String(p.id || uid()).replace(/[^\w-]/g, ''), acc: accN(p.acc), ser: SERN[p.ser] ? p.ser : 'other', t: +p.t, v: p.v == null || !Number.isFinite(+p.v) ? null : +p.v, vt: +p.vt || null, url: linkInfo(p.url) ? linkInfo(p.url).url : undefined })); }
let posts = []; try { posts = clean(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) {}
const store = () => { posts.sort((a, b) => b.t - a.t); try { localStorage.setItem(KEY, JSON.stringify(posts)); return true; } catch (e) { return false; } };
const med = a => { if (!a.length) return null; a = [...a].sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const fmt = n => n == null ? '–' : Math.round(n).toLocaleString('de-DE');

// ---------- Auswertung ----------
// Accounts sind verschieden groß. Verglichen wird deshalb jeder Post mit dem mittleren Post (Median) seines Accounts:
// x = log2((Views+50) / (Median+50)). 0 = normal für den Account, 1 = doppelt so viele Views, −1 = halb so viele.
// Nur Posts ab 48 Stunden Alter (bzw. Views, die mindestens 48 h nach dem Upload eingetragen wurden).
function ripe(p) { return p.v != null && (p.vt || Date.now()) - p.t >= RIPE; }
function prepared() {
  const L = posts.filter(p => p.acc && ripe(p)), by = {}; L.forEach(p => (by[p.acc] = by[p.acc] || []).push(p.v));
  const M = {}; Object.keys(by).forEach(a => { if (by[a].length >= 3) M[a] = med(by[a]); });
  const all = posts.filter(p => p.acc).sort((a, b) => a.t - b.t);
  return L.filter(p => M[p.acc] != null).map(p => {
    const d = new Date(p.t), before = all.filter(q => q.t < p.t && q.id !== p.id), own = before.filter(q => q.acc === p.acc).pop(), oth = before.filter(q => q.acc !== p.acc).pop();
    return Object.assign({}, p, { x: Math.log2((p.v + 50) / (M[p.acc] + 50)), hour: d.getHours(), wd: d.getDay(), gOwn: own ? (p.t - own.t) / H : null, gOth: oth ? (p.t - oth.t) / H : null });
  });
}
// Zufallsprobe: Wie oft wäre eine Gruppe dieser Größe rein zufällig mindestens so gut? (fester Startwert → gleiche Daten, gleiches Ergebnis)
function chance(X, n, mean) {
  let s = 12345, hit = 0; const N = 2000, r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let k = 0; k < N; k++) { const a = X.slice(); let sum = 0; for (let i = 0; i < n; i++) { const j = i + Math.floor(r() * (a.length - i)); [a[i], a[j]] = [a[j], a[i]]; sum += a[i]; } if (sum / n >= mean - 1e-9) hit++; }
  return (hit + 1) / (N + 1);
}
function groups(L, key) {
  const g = new Map(); L.forEach(p => { const k = key(p); if (k == null) return; (g.get(k) || g.set(k, []).get(k)).push(p); });
  const used = [...g.values()].flat(), X = used.map(p => p.x), tests = [...g.values()].filter(a => a.length >= MIN && a.length < used.length).length || 1;
  return [...g].map(([k, a]) => { const n = a.length, mean = a.reduce((s, p) => s + p.x, 0) / n, est = mean * n / (n + 4);   // wenige Posts → Richtung „normal“ ziehen
    const p = n >= MIN && n < used.length ? Math.min(1, chance(X, n, mean) * tests) : 1;                                  // mehrere Vergleiche → strenger
    return { k, n, est, med: med(a.map(q => q.v)), sure: p < .02 ? 2 : p < .1 ? 1 : 0, few: n < MIN }; }).sort((a, b) => (a.few - b.few) || b.est - a.est);
}
const slotN = h => `${String(h).padStart(2, '0')}–${String((h + 3) % 24).padStart(2, '0')} Uhr`;
const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const gap = (h, L) => { if (h == null || h > 72) return null; for (const [m, t] of L) if (h < m) return t; return L[L.length - 1][1]; };
const DIMS = [
  ['Format', 'Welches Format kommt am besten an?', p => SERN[p.ser]],
  ['Uhrzeit', 'Wann hochladen?', p => slotN(Math.floor(p.hour / 3) * 3)],
  ['Wochentag', 'An welchem Tag?', p => WD[p.wd]],
  ['Abstand zum eigenen letzten Post', 'Wie lange auf demselben Account warten?', p => gap(p.gOwn, [[4, 'unter 4 Std.'], [10, '4–10 Std.'], [24, '10–24 Std.'], [72, '1–3 Tage']])],
  ['Abstand zu deinen anderen Accounts', 'Accounts direkt hintereinander posten?', p => gap(p.gOth, [[.25, 'unter 15 Min.'], [1, '15–60 Min.'], [4, '1–4 Std.'], [72, 'über 4 Std.']])]
];
const sureT = g => g.few ? `erst ${g.n} von ${MIN} Posts` : g.sure === 2 ? '<span class="ok">klarer Unterschied</span>' : g.sure === 1 ? '<span class="open">Hinweis, noch nicht sicher</span>' : 'noch kein klarer Unterschied';
const facT = e => { const f = Math.pow(2, e); return f >= 1.05 ? `${f.toFixed(1).replace('.', ',')}× so viele Views` : f <= .95 ? `${f.toFixed(1).replace('.', ',')}× so viele Views` : 'wie üblich'; };
function bars(G) { const top = Math.max(1, ...G.map(g => Math.pow(2, g.est))); return G.slice(0, 8).map(g => `<div class="bar ${g.few ? 'low' : ''}"><b>${esc(g.k)}</b><span>${facT(g.est)}</span><i><u style="width:${Math.round(Math.pow(2, g.est) / top * 100)}%"></u></i><span class="tag">${g.n} ${g.n === 1 ? 'Post' : 'Posts'} · mittlere Views ${fmt(g.med)} · ${sureT(g)}</span></div>`).join(''); }
function render() {
  const L = prepared(), ripeN = posts.filter(ripe).length, R = $('#result');
  if (L.length < 10) R.innerHTML = `<h2>Noch zu wenig Daten</h2><p class="sub">Ab 10 ausgewerteten Posts siehst du die ersten Ergebnisse, ab etwa 40 werden sie verlässlich. Gezählt wird ein Post, wenn er mindestens 48 Stunden alt ist, Views hat und der Account mindestens 3 solche Posts hat.</p><p class="big" style="margin-top:10px">${L.length} von 10</p>${ripeN > L.length ? `<p class="sub">${ripeN - L.length} weitere warten, bis ihr Account 3 Posts hat.</p>` : ''}`;
  else {
    const D = DIMS.map(([n, q, f]) => ({ n, q, G: groups(L, f) })), win = D.map(d => ({ d, g: d.G.find(g => g.sure === 2 && g.est > 0) })).filter(x => x.g);
    const slots = D[1].G, little = Array.from({ length: 6 }, (_, i) => slotN(6 + i * 3)).filter(s => !slots.some(g => g.k === s && !g.few));
    R.innerHTML = `<h2>Das solltest du tun</h2>${win.length ? `<ul class="tips">${win.map(x => `<li><b>${esc(x.d.n)}: ${esc(x.g.k)}</b> – ${facT(x.g.est)} wie sonst auf dem Account.</li>`).join('')}</ul>` : `<p>Noch gibt es keinen sicheren Gewinner. Poste weiter gemischt, sonst verwechselt man Zufall mit Können.</p>`}
      ${little.length ? `<p class="sub" style="margin-top:8px"><b>Als Nächstes testen:</b> ${little.slice(0, 2).map(esc).join(' und ')}. Dort fehlen noch Posts.</p>` : ''}<p class="sub" style="margin-top:8px">${L.length} Posts ausgewertet. Das zeigt Zusammenhänge, keine Garantie.</p>`
      + D.filter(d => d.G.length > 1).map(d => `<h2 style="margin-top:20px">${esc(d.q)}</h2>${bars(d.G)}`).join('');
  }
  const need = posts.filter(p => !p.acc || (Date.now() - p.t >= RIPE && !ripe(p))), T = $('#todo'); T.hidden = !need.length;
  if (need.length) T.innerHTML = `<h2>${need.length} ${need.length === 1 ? 'Post braucht' : 'Posts brauchen'} Angaben</h2><p class="sub">Views stehen in TikTok auf deinem Profil unter jedem Post.</p>${need.slice(0, 10).map(row).join('')}${need.length > 10 ? `<p class="sub">Danach kommen ${need.length - 10} weitere.</p>` : ''}`;
  $('#listS').textContent = `Alle Posts (${posts.length})`; $('#list').innerHTML = posts.slice(0, 300).map(row).join('') || '<p class="sub">Noch keine.</p>';
  $('#accs').innerHTML = [...new Set(posts.map(p => p.acc).filter(Boolean))].map(a => `<option value="${esc(a)}">`).join('');
}
const loc = t => { const d = new Date(t - new Date(t).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
function row(p) { return `<div class="post" data-id="${p.id}"><b>${esc(SERN[p.ser])}</b><div class="grid"><label>Account<input data-k="acc" list="accs" autocapitalize="none" value="${esc(p.acc)}" placeholder="@name"></label><label>Views<input data-k="v" inputmode="decimal" value="${p.v == null ? '' : fmt(p.v)}" placeholder="z. B. 12,3K"></label></div><div class="grid"><label>Hochgeladen<input data-k="t" type="datetime-local" value="${loc(p.t)}"></label><label>Format<select data-k="ser">${Object.entries(SERN).map(([k, l]) => `<option value="${k}" ${k === p.ser ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div><div class="row"><button data-del="${p.id}">Löschen</button>${p.url ? `<a href="${p.url}" target="_blank" rel="noopener noreferrer">Ansehen</a>` : ''}</div></div>`; }

// ---------- Eingaben ----------
function upsert(n) { const o = posts.find(p => p.id === n.id) || (n.url && posts.find(p => !p.url && p.acc === n.acc && p.v == null && Math.abs(p.t - n.t) < 3 * H)); if (o) { const s = o.ser; Object.assign(o, n, { ser: n.ser === 'other' ? s : n.ser }); return 0; } posts.push(n); return 1; }
const serOf = s => { s = String(s || '').trim().toLowerCase(); if (s.length < 3) return 'other'; return (Object.entries(SERN).find(([k, l]) => k === s || l.toLowerCase() === s) || Object.entries(SERN).find(([, l]) => l.toLowerCase().startsWith(s)) || ['other'])[0]; };
function importText(txt) {
  let n = 0, up = 0, bad = 0; const now = Date.now();
  const lines = String(txt).replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim()); if (!lines.length) return { n, up, bad };
  const split = (l, d) => { const o = []; let c = '', q = false; for (let i = 0; i < l.length; i++) { const x = l[i]; if (x === '"') { if (q && l[i + 1] === '"') { c += '"'; i++; } else q = !q; } else if (x === d && !q) { o.push(c); c = ''; } else c += x; } o.push(c); return o.map(x => x.trim()); };
  const dl = [';', '\t', ','].sort((a, b) => lines[0].split(b).length - lines[0].split(a).length)[0], head = split(lines[0], dl).map(x => x.toLowerCase()), cv = head.findIndex(h => /view|aufruf/.test(h)), cl = head.findIndex(h => /link|url/.test(h));
  if (cv >= 0 && cl >= 0) lines.slice(1).forEach(l => { const c = split(l, dl), i = linkInfo(c[cl]), v = views(c[cv]); if (!i || !Number.isFinite(v)) { bad++; return; } upsert({ id: i.id, acc: i.acc, t: i.t, url: i.url, v, vt: now, ser: 'other' }) ? n++ : up++; });
  else lines.forEach(l => { const i = linkInfo(l); if (!i) { bad++; return; } const rest = l.replace(/\S*tiktok\.com\S*/i, ' ').trim(), m = rest.match(/^([\d.,]+\s*(?:k|tsd\.?|mio\.?|m|b)?)(?=\s|$)\s*(.*)$/i), v = m ? views(m[1]) : null; if (Number.isNaN(v)) { bad++; return; }
    const o = { id: i.id, acc: i.acc, t: i.t, url: i.url, ser: serOf(m ? m[2] : rest) }; if (v != null) { o.v = v; o.vt = now; } else if (!posts.some(p => p.id === i.id)) { o.v = null; o.vt = null; } upsert(o) ? n++ : up++; });
  store(); return { n, up, bad };
}
const msg = r => `${r.n} neu, ${r.up} aktualisiert${r.bad ? `, ${r.bad} Zeilen nicht erkannt (Link zum Post und Views nötig)` : ''}.`;
if (typeof document !== 'undefined' && $('#add')) {
  $('#fSer').innerHTML = Object.entries(SERN).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join(''); $('#fT').value = loc(Date.now());
  $('#add').onclick = () => { const acc = accN($('#fAcc').value), t = new Date($('#fT').value).getTime(), v = views($('#fV').value), E = $('#fErr'); E.textContent = '';
    if (!acc) { E.textContent = 'Bitte den Account eintragen.'; return; } if (!Number.isFinite(t) || t > Date.now() + 6e4) { E.textContent = 'Bitte eine Uploadzeit in der Vergangenheit wählen.'; return; } if (Number.isNaN(v)) { E.textContent = 'Views bitte als Zahl, z. B. 12.300 oder 12,3K.'; return; }
    posts.push({ id: uid(), acc, ser: $('#fSer').value, t, v, vt: v == null ? null : Date.now() }); if (!store()) E.textContent = 'Speicher voll. Nicht gespeichert.'; $('#fV').value = ''; render(); };
  $('#imp').onclick = () => { $('#impMsg').textContent = msg(importText($('#paste').value)); $('#paste').value = ''; render(); };
  const file = (el, f) => el.onchange = () => { const x = el.files[0]; el.value = ''; if (!x) return; const r = new FileReader(); r.onload = () => f(r.result); r.readAsText(x); };
  file($('#csv'), t => { $('#impMsg').textContent = msg(importText(t)); render(); });
  file($('#rest'), t => { try { const d = JSON.parse(t), a = clean(d.posts || d); if (!a.length) throw 0; a.forEach(upsert); store(); $('#bkMsg').textContent = `${a.length} Posts geladen.`; render(); } catch (e) { $('#bkMsg').textContent = 'Datei nicht lesbar.'; } });
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'Slide-Studio', posts }, null, 1)], { type: 'application/json' })); a.download = 'post-analyse.json'; document.body.append(a); a.click(); a.remove(); };
  document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.k, r = k && e.target.closest('.post'), p = r && posts.find(x => x.id === r.dataset.id); if (!p) return;
    if (k === 'acc') p.acc = accN(e.target.value); if (k === 'ser') p.ser = e.target.value; if (k === 't') { const t = new Date(e.target.value).getTime(); if (Number.isFinite(t)) p.t = t; }
    if (k === 'v') { const v = views(e.target.value); if (Number.isNaN(v)) { e.target.value = p.v == null ? '' : fmt(p.v); return; } p.v = v; p.vt = v == null ? null : Date.now(); }
    store(); render(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; if (b.dataset.arm) { posts = posts.filter(p => p.id !== b.dataset.del); store(); render(); } else { b.dataset.arm = 1; b.textContent = 'Wirklich löschen?'; } });
  render();
}
