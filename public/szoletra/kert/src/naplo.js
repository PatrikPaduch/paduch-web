// Tanulási napló és heti kimutatás: mit tanultál, melyik szavakat felejted, melyik nyelvtani pontnál hibázol,
// és ebből: kivel beszélgess legközelebb. Az adat a kert-beszelgetes._naplo alatt van (így szinkronizálódik):
//   d: { 'ÉÉÉÉ-HH-NN': { nw, w: [szó], qo, qb, cv, cf, cs, e: { pont: db } } }   napi összesítő
//   m: { szó: [hibák, utolsó hiba napja] }                                         elrontott szavak
//   x: { pont: [magyarázat, a rossz válasz, nap, kivel] }                          utolsó példa pontonként
import { GRAM, GRAM_IDS, classify, convProfile } from './naplodata.js';
import { GARDEN_WORDS } from './words.js';

const dstr = (off = 0, base = new Date()) => { const d = new Date(base); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const HUD = ['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'];
const hu1 = id => GARDEN_WORDS[id] ? GARDEN_WORDS[id][1].split(',')[0].split(' (')[0] : id;

export function createNaplo(ctx) {
  const CD = () => ctx.learn().cd(), save = () => ctx.learn().saveCD();
  const N = () => { const c = CD(); const n = (c._naplo ||= { d: {}, m: {}, x: {} }); n.d ||= {}; n.m ||= {}; n.x ||= {}; return n; };
  const day = () => { const n = N(), k = dstr(0); const d = (n.d[k] ||= { nw: 0, w: [], qo: 0, qb: 0, cv: 0, cf: 0, cs: 0, e: {} }); if (!n.since) n.since = k; return d; };
  function prune() { const n = N(), cut = dstr(-70); for (const k of Object.keys(n.d)) if (k < cut) delete n.d[k]; for (const [id, v] of Object.entries(n.m)) if (v[1] < cut) delete n.m[id]; }
  const err = (cat, why, reply, who) => { const d = day(); d.e[cat] = (d.e[cat] || 0) + 1; N().x[cat] = [String(why || '').slice(0, 160), String(reply || '').slice(0, 90), dstr(0), who || '']; };

  /* ---------- naplózás (a learn.js és a main.js hívja) ---------- */
  const log = {
    word(id) { const d = day(); d.nw++; if (d.w.length < 60 && !d.w.includes(id)) d.w.push(id); save(); },
    quiz(id, ok) { const d = day(); if (ok) d.qo++; else { d.qb++; const m = N().m; m[id] = [((m[id] || [0])[0]) + 1, dstr(0)]; } save(); },
    reply(id, r, who) { if (r[1] === 1) return; err(classify(r[3], r[4]), r[3], r[0], who); save(); },
    conv(id, first, n) { const d = day(); d.cv++; d.cf += first; d.cs += n; prune(); save(); },
    trial(kind, ok, why, wordId, right) {
      if (ok) return;
      if (kind === 'pick' && wordId) { const m = N().m; m[wordId] = [((m[wordId] || [0])[0]) + 1, dstr(0)]; day().qb++; }
      else err(kind === 'order' ? 'mond' : kind === 'idiom' ? 'kif' : kind === 'listen' ? 'ert' : classify(why), why, right, 'Bábel tornya');
      save();
    },
    guest(cat, why, pick) { err(cat, why, pick, 'vendégkönyv'); save(); },
    free(cat, why, said, who) { err(cat, why, said, (who || '') + ' (szabad)'); save(); },
  };

  /* ---------- összesítés: az elmúlt 7 nap és az előtte lévő 7 ---------- */
  function sums(off) {
    const n = N(), S = ctx.readS() || {}, L = S.log || {}, r = { pts: 0, nw: 0, nwS: 0, rev: 0, qo: 0, qb: 0, cv: 0, cf: 0, cs: 0, e: {}, w: [], days: [] };
    for (let i = 6; i >= 0; i--) {
      const k = dstr(-i - off), d = n.d[k] || {}, l = L[k] || {};
      r.days.push({ k, wd: new Date(k + 'T12:00').getDay(), pts: l.points || 0, nw: (d.nw || 0) + (l.newWords || 0), act: !!(l.points || d.cv || d.nw || d.qo || d.qb) });
      r.pts += l.points || 0; r.nw += d.nw || 0; r.nwS += l.newWords || 0; r.rev += l.reviews || 0;
      r.qo += d.qo || 0; r.qb += d.qb || 0; r.cv += d.cv || 0; r.cf += d.cf || 0; r.cs += d.cs || 0;
      for (const [c, v] of Object.entries(d.e || {})) r.e[c] = (r.e[c] || 0) + v;
      if (d.w) r.w.push(...d.w);
    }
    return r;
  }
  const weakness = () => { const a = sums(0).e, b = sums(7).e, w = {}; for (const c of GRAM_IDS) w[c] = (a[c] || 0) + .5 * (b[c] || 0); return w; };

  /* ---------- ajánló: kivel beszélgess legközelebb ---------- */
  let PROF = null;
  const profiles = () => PROF ||= Object.fromEntries(Object.entries(ctx.convos()).map(([id, list]) => [id, list.map(convProfile)]));
  function recommend(max = 3) {
    const W = weakness(), cd = CD(), today = dstr(0), out = [], P = profiles();
    const anyErr = Object.values(W).some(v => v > 0);
    for (const [id, list] of Object.entries(ctx.convos())) {
      const n = ctx.npcOf(id); if (!n) continue;
      const lock = ctx.npcOpen(n, id); if (lock && lock.startsWith('🔒')) continue;
      let best = null;
      list.forEach((c, ci) => {
        const key = id + ci; if (cd[key] === today) return;
        const prof = P[id][ci]; let sc = 0, top = null, topV = 0;
        for (const [cat, k] of Object.entries(prof)) { if (cat === 'ert') { sc += k * .3; continue; } const v = k * (1 + 2 * (W[cat] || 0)); sc += v; if ((W[cat] || 0) * k > topV || (!top && !anyErr && k > topV)) { top = cat; topV = anyErr ? (W[cat] || 0) * k : k; } }
        const never = !cd[key]; if (never) sc += 4; if (lock) sc -= 3;
        if (!best || sc > best.sc) best = { id, ci, c, sc, top, never, lock, n };
      });
      if (best) out.push(best);
    }
    out.sort((a, b) => b.sc - a.sc);
    return out.slice(0, max).map(r => {
      const g = r.top && GRAM[r.top], wn = r.top ? Math.round(W[r.top] || 0) : 0;
      const why = g && wn ? `${g.icon} ${g.name}: a héten ${wn}× hibáztál benne` : g ? `${g.icon} ${g.name} gyakorlása${r.never ? ', és még nem beszéltetek erről' : ''}` : r.never ? 'Még nem beszéltetek erről' : 'Jó ismétlés';
      return { ...r, why, title: r.c.title };
    });
  }

  /* ---------- a kimutatás ---------- */
  const el = document.getElementById('report');
  let mainWords = null;
  async function loadMain() { if (mainWords) return mainWords; try { const [a, b] = await Promise.all([import('../../data/core.js'), import('../../data/extra.js')]); mainWords = new Map(); for (const r of [...a.CORE, ...b.EXTRA, ...(((ctx.readS() || {}).custom) || [])]) { const k = String(r[0]).toLowerCase().trim(); if (!mainWords.has(k)) mainWords.set(k, r); } } catch (e) { mainWords = new Map(); } return mainWords; }
  function forgotten() {
    const n = N(), cut = dstr(-14), kert = Object.entries(n.m).filter(([id, v]) => v[1] >= cut && GARDEN_WORDS[id]).sort((a, b) => b[1][0] - a[1][0] || (b[1][1] > a[1][1] ? 1 : -1)).slice(0, 8).map(([id, v]) => ({ id, en: GARDEN_WORDS[id][0], hu: hu1(id), n: v[0], kert: true }));
    const S = ctx.readS() || {}, WS = S.words || {}, mw = mainWords || new Map();
    const main = Object.entries(WS).filter(([id, p]) => (p.bad || 0) >= 2 && (p.box || 0) <= 2 && mw.has(id)).sort((a, b) => (b[1].bad || 0) - (a[1].bad || 0)).slice(0, 8).map(([id, p]) => ({ id, en: mw.get(id)[0], hu: String(mw.get(id)[1]).split(',')[0], n: p.bad, kert: false }));
    return { kert, main };
  }
  async function open() {
    el.innerHTML = '<p style="padding:20px">Számolom...</p>'; el.classList.add('on');
    await loadMain(); render();
  }
  function render() {
    const A = sums(0), B = sums(7), n = N(), mx = Math.max(10, ...A.days.map(d => d.pts));
    const diff = (a, b) => b ? `<em class="${a >= b ? 'up' : 'dn'}">${a >= b ? '▲' : '▼'} ${Math.abs(a - b)}</em>` : '';
    const first = A.cs ? Math.round(A.cf / A.cs * 100) : null, quizN = A.qo + A.qb;
    const S = ctx.readS() || {}, streak = (S.streak || {}).days || 0, act = A.days.filter(d => d.act).length;
    const fg = forgotten(), errs = GRAM_IDS.map(c => [c, A.e[c] || 0, B.e[c] || 0]).filter(r => r[1] || r[2]).sort((a, b) => b[1] - a[1] || b[2] - a[2]), emx = Math.max(1, ...errs.map(r => Math.max(r[1], r[2])));
    const rec = recommend(3);
    const since = n.since ? new Date(n.since + 'T12:00').toLocaleDateString('hu-HU', { month: 'long', day: 'numeric' }) : 'ma';
    const range = `${new Date(A.days[0].k + 'T12:00').toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' })} és ${new Date(A.days[6].k + 'T12:00').toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' })} között`;
    el.innerHTML = `<button class="x">✕</button><h2>📊 Heti kimutatás</h2><p class="rs">Az elmúlt 7 nap (${range}), zárójelben az előző héthez képest.</p>
      <div class="tiles">
        <div class="t"><b>${A.pts.toLocaleString('hu-HU')}</b><span>pont</span>${diff(A.pts, B.pts)}</div>
        <div class="t"><b>${A.nw + A.nwS}</b><span>új szó</span><small>kert ${A.nw} · Szólétra ${A.nwS}</small></div>
        <div class="t"><b>${A.rev + A.qo}</b><span>jó ismétlés</span><small>${quizN ? `kertben ${A.qo}/${quizN}` : 'a Szólétrában'}</small></div>
        <div class="t"><b>${A.cv}</b><span>beszélgetés</span><small>${first !== null ? `${first}% elsőre jó` : 'még egy sem'}</small></div>
        <div class="t"><b>${act}/7</b><span>aktív nap</span><small>sorozat: ${streak} nap</small></div>
      </div>
      <div class="bars">${A.days.map(d => `<div class="b${d.k === dstr(0) ? ' now' : ''}" title="${d.k}: ${d.pts} pont"><i style="height:${Math.round(d.pts / mx * 100)}%"></i><span>${d.pts || ''}</span><small>${HUD[d.wd]}</small></div>`).join('')}</div>
      <h3>🗣 Kivel beszélgess legközelebb?</h3>
      ${rec.length ? `<div class="rec">${rec.map((r, i) => `<div class="r"><div><b>${esc(r.n.name)}</b><small>${esc(r.title)} · ${esc(ctx.zoneOfNpc(r.n))}</small><span>${esc(r.why)}</span>${r.lock ? `<span class="lk">⏰ ${esc(r.lock)}</span>` : ''}</div><button data-rgo="${i}">Odamegyek</button></div>`).join('')}</div>` : '<p class="pi">Ma már mindenkivel beszélgettél, akivel lehetett. Szép munka!</p>'}
      <h3>✏️ Nyelvtani pontok, ahol hibáztál</h3>
      ${errs.length ? `<div class="gr">${errs.map(([c, a, b]) => { const g = GRAM[c], x = n.x[c]; return `<div class="g"><div class="gh"><span>${g.icon} <b>${g.name}</b></span><span>${a}× <small>(előző hét ${b}×)</small></span></div><div class="gb"><i style="width:${a / emx * 100}%"></i><u style="width:${b / emx * 100}%"></u></div><small class="tip">${esc(g.tip)}</small>${x ? `<small class="ex">Legutóbb${x[3] ? ' (' + esc(x[3]) + ')' : ''}: „${esc(x[1])}” · ${esc(x[0])}</small>` : ''}</div>`; }).join('')}</div>` : `<p class="pi">A héten még nincs hibád a beszélgetésekben. A napló ${since} óta gyűjti a rossz válaszokat.</p>`}
      <h3>🧠 Ezeket a szavakat felejted</h3>
      ${fg.kert.length || fg.main.length ? `<div class="fw">${fg.kert.map(w => `<button data-rmis="${esc(w.id)}" title="Küldetésnek veszem: keresd meg a kertben"><b>${esc(w.en)}</b> ${esc(w.hu)} <small>${w.n}× · 🎯</small></button>`).join('')}${fg.main.map(w => `<span class="m"><b>${esc(w.en)}</b> ${esc(w.hu)} <small>${w.n}× · Szólétra</small></span>`).join('')}</div><p class="pi">A 🎯-os kertszavakra kattintva küldetés lesz belőlük: keresd meg, és mondd meg angolul.</p>` : '<p class="pi">Nincs olyan szó, amit többször is elrontottál. Így tovább!</p>'}
      ${A.w.length ? `<h3>🆕 A héten megtalált kertszavak · ${A.w.length}</h3><div class="fw">${A.w.map(id => GARDEN_WORDS[id] ? `<span class="m"><b>${esc(GARDEN_WORDS[id][0])}</b> ${esc(hu1(id))}</span>` : '').join('')}</div>` : ''}`;
    el._rec = rec;
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('x')) { el.classList.remove('on'); return; }
    if (b.dataset.rgo !== undefined) { const r = el._rec[+b.dataset.rgo]; el.classList.remove('on'); ctx.go(r.n, r); return; }
    if (b.dataset.rmis) { ctx.learn().setMission(b.dataset.rmis); ctx.toast('🎯 Új küldetés', `Keresd meg: ${hu1(b.dataset.rmis)}`); el.classList.remove('on'); }
  });

  /* ---------- napi javaslat (egyszer naponta, a nap felirata után) ---------- */
  function dailyTip() {
    const n = N(); if (n.tip === dstr(0)) return null;
    const r = recommend(1)[0]; if (!r) return null; n.tip = dstr(0); save();
    return r;
  }
  // a legtöbbször elrontott kertszavak (a szabad beszélgetésben a szereplő ezeket próbálja beleszőni)
  const weak = (k = 6) => Object.entries(N().m).sort((a, b) => b[1][0] - a[1][0] || (b[1][1] > a[1][1] ? 1 : -1)).slice(0, k).map(e => e[0]);
  return { log, weak, open, isOpen: () => el.classList.contains('on'), close: () => el.classList.remove('on'), recommend, dailyTip, sums };
}
