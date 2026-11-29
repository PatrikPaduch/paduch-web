// Szabad beszélgetés: a szereplő tényleg szóba áll veled. Azt írod (vagy mondod a mikrofonba), amit akarsz,
// ő szerepben felel (Claude, a szoletra-api Workeren át), és minden mondatodra kapsz visszajelzést.
// A hibák a heti kimutatás nyelvtani pontjai közé kerülnek. Helyben (localhost, API nélkül) egy egyszerű
// teszt-válaszoló felel, hogy a felület kipróbálható legyen.
import { FREE, freeLevel } from './freedata.js';
import { GRAM } from './naplodata.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dstr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const MAX_TURNS = 20, DAY_CAP = 60, CONV_CAP = 10, GOAL_PTS = 15;

export function createFree(ctx) {
  const el = document.getElementById('free');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let S = null, rec = null;
  const api = () => { const dev = localStorage.getItem('szoletra-sync-api'); return (/(^|\.)paduch\.hu$/.test(location.hostname) || dev) ? (dev || '') + '/szoletra/api/beszelget' : null; };
  const FS = () => { const c = ctx.cd(); const f = (c._szabad ||= { g: {}, day: '', pts: 0, n: 0 }); f.g ||= {}; if (f.day !== dstr()) { f.day = dstr(); f.pts = 0; } return f; };
  const autoSay = () => localStorage.getItem('kert-szabad-hang') !== '0';

  /* ---------- 1. cél kiválasztása ---------- */
  function open(id, n) {
    const P = FREE[id]; if (!P) return;
    close(true);
    S = { id, npc: n, name: (n && n.name) || P.name, gi: -1, pos: n ? { x: n.talkX ?? n.x, z: n.talkZ ?? n.z } : ctx.gardener() };
    const f = FS(), lv = freeLevel(ctx.rank().tier);
    el.innerHTML = `<button class="x">✕</button><span class="tag">🗣 Szabad beszélgetés · ${esc(S.name)}</span>
      <p class="pi">Itt nincsenek megadott válaszok: azt mondod, amit akarsz, angolul. Írhatsz, vagy a 🎤 gombbal ki is mondhatod. Minden mondatodra kapsz visszajelzést.</p>
      <h3>Mit szeretnél elérni?</h3>
      <div class="goals">${P.goals.map((g, i) => `<button data-g="${i}"><span>🎯 ${esc(g.hu)}</span>${f.g[id + i] ? `<small>✓ sikerült (${esc(f.g[id + i])})</small>` : ''}</button>`).join('')}</div>
      <p class="pi">Szint: <b>${lv}</b> (a Szólétra-rangodhoz igazítva) · ${SR ? '🎤 a mikrofon használható' : '🎤 ebben a böngészőben nincs beszédfelismerés (Chrome vagy Edge kell)'}</p>`;
    el.classList.add('on');
    el.querySelector('.x').onclick = () => close();
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => start(+b.dataset.g));
  }

  /* ---------- 2. a beszélgetés ---------- */
  function start(gi) {
    const P = FREE[S.id], g = P.goals[gi];
    Object.assign(S, { gi, hist: [], log: [{ npc: g.open[0], hu: g.open[1] }], done: false, ended: false, pts: 0, ok: 0, n: 0, busy: false, hint: null, err: '', left: null, level: freeLevel(ctx.rank().tier), words: ctx.words() });
    el.innerHTML = `<button class="x">✕</button><span class="tag">🗣 ${esc(S.name)} · szint: ${S.level}</span>
      <div class="goal"></div><div class="log"></div><div class="hintb" hidden></div><p class="ferr" hidden></p>
      <div class="inp"><textarea rows="2" maxlength="300" placeholder="Írd angolul… (Enter: küldés)"></textarea>${SR ? '<button class="mic" title="Mondd angolul">🎤</button>' : ''}<button class="send pri">Küldés</button></div>
      <div class="ft"><button data-f="hint">💡 Mit mondhatnék?</button><label><input type="checkbox" class="auto" ${autoSay() ? 'checked' : ''}> 🔊 felolvassa</label><button data-f="end">Befejezés</button><small class="left"></small></div>`;
    const ta = el.querySelector('textarea');
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') { ta.blur(); return; } e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(ta.value, false); } });
    ta.addEventListener('keyup', e => e.stopPropagation());
    el.querySelector('.x').onclick = () => close();
    el.querySelector('.send').onclick = () => send(ta.value, false);
    if (SR) el.querySelector('.mic').onclick = mic;
    el.querySelector('.auto').onchange = e => localStorage.setItem('kert-szabad-hang', e.target.checked ? '1' : '0');
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.f === 'say') { ctx.say(S.log[+b.dataset.i].npc, .9); ctx.talk(S, 3); }
      if (b.dataset.f === 'hu') { const p = b.closest('.b').querySelector('.hu'); p.hidden = !p.hidden; }
      if (b.dataset.f === 'hint') showHint();
      if (b.dataset.f === 'end') { finish(); close(); }
      if (b.dataset.f === 'again') { const gi2 = S.gi; finish(); start(gi2); }
    };
    render(); speak(g.open[0]); setTimeout(() => ta.focus(), 50);
  }
  function speak(en) { if (autoSay()) ctx.say(en, .9); ctx.talk(S, Math.min(6, en.length / 14)); }

  function fbHtml(f) {
    if (!f) return '<div class="fb wait">…</div>';
    if (f.ok) return `<div class="fb ok">✓ ${esc(f.why_hu || 'Szép!')}</div>${f.pron_hu ? `<div class="fb pr">🗣 ${esc(f.pron_hu)}</div>` : ''}`;
    const c = GRAM[f.cat];
    return `<div class="fb bad"><b>Így jobb:</b> „${esc(f.corrected)}” <button data-f="sayc" data-t="${esc(f.corrected)}" title="Felolvasás">🔊</button><br>${esc(f.why_hu)}${c ? ` <small>${c.icon} ${esc(c.name)}</small>` : ''}</div>${f.pron_hu ? `<div class="fb pr">🗣 ${esc(f.pron_hu)}</div>` : ''}`;
  }
  function render() {
    if (!S || S.gi < 0) return;
    const g = FREE[S.id].goals[S.gi];
    el.querySelector('.goal').innerHTML = `🎯 ${esc(g.hu)} ${S.done ? '<b class="gd">✓ Sikerült!</b>' : ''}`;
    el.querySelector('.log').innerHTML = S.log.map((m, i) => m.npc !== undefined
      ? `<div class="b npc"><p class="en">${esc(m.npc)}</p><p class="hu" hidden>${esc(m.hu)}</p><span class="bt"><button data-f="say" data-i="${i}" title="Még egyszer">🔊</button><button data-f="hu">HU</button></span></div>`
      : `<div class="b me"><p>${m.spoken ? '🎤 ' : ''}${esc(m.me)}</p>${fbHtml(m.fb)}</div>`).join('') + (S.busy ? '<div class="b npc typing"><p>…</p></div>' : '')
      + (S.ended ? `<div class="endc">${S.done ? '🎉 Elérted a célt!' : 'Vége a beszélgetésnek.'} ${S.ok}/${S.n} mondat volt hibátlan.<div class="row2"><button data-f="again">↺ Újra ezt</button><button data-f="end" class="pri">Bezárás</button></div></div>` : '');
    el.querySelectorAll('[data-f="sayc"]').forEach(b => b.onclick = e => { e.stopPropagation(); ctx.say(b.dataset.t, .88); });
    const lg = el.querySelector('.log'); lg.scrollTop = lg.scrollHeight;
    const er = el.querySelector('.ferr'); er.hidden = !S.err; er.textContent = S.err ? '⚠ ' + S.err : '';
    el.querySelector('.left').textContent = S.left !== null ? `ma még ${S.left} kör` : '';
    const lock = S.busy || S.ended || S.n >= MAX_TURNS;
    el.querySelector('.send').disabled = lock; el.querySelector('textarea').disabled = S.ended || S.n >= MAX_TURNS;
    if (S.n >= MAX_TURNS && !S.ended) { er.hidden = false; er.textContent = 'Ez már hosszú beszélgetés volt. Köszönj el, és kezdj újat!'; }
  }
  function showHint() {
    const h = el.querySelector('.hintb');
    const H = S.hint && S.hint[0] ? S.hint : null;
    h.hidden = false;
    h.innerHTML = H ? `💡 Például: <b>„${esc(H[0])}”</b><br><small>${esc(H[1])}</small> <button data-f="sayh">🔊</button>` : `💡 ${esc(FREE[S.id].goals[S.gi].hu)} Kezdd egy köszönéssel, aztán mondd el, mit szeretnél.`;
    const b = h.querySelector('[data-f="sayh"]'); if (b) b.onclick = e => { e.stopPropagation(); ctx.say(H[0], .85); };
  }

  async function send(text, spoken) {
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (!S || S.gi < 0 || !text || S.busy || S.ended || S.n >= MAX_TURNS) return;
    const ta = el.querySelector('textarea'); ta.value = '';
    el.querySelector('.hintb').hidden = true;
    S.hist.push({ role: 'user', content: (spoken ? '(spoken) ' : '') + text });
    S.log.push({ me: text, spoken, fb: null }); S.busy = true; S.err = ''; render();
    const mine = S;
    let res;
    try { res = await (api() ? call() : mock(text)); }
    catch (e) { res = { hiba: 'Nem értem el a szervert. Van internet?' }; }
    if (S !== mine) return;                       // közben bezártad
    S.busy = false;
    if (res.hiba) { S.hist.pop(); S.log.pop(); S.err = res.hiba; if (res.maradt !== undefined) S.left = res.maradt; ta.value = text; render(); return; }
    S.hist.push({ role: 'assistant', content: res.raw });
    const f = res.feedback || { ok: true }; S.log[S.log.length - 1].fb = f; S.n++;
    if (f.ok) { S.ok++; if (S.pts < CONV_CAP) S.pts += 2; }
    else ctx.log.err(GRAM[f.cat] ? f.cat : 'kif', f.why_hu, f.corrected, S.name);
    S.log.push({ npc: res.reply, hu: res.reply_hu });
    S.hint = [res.hint_en, res.hint_hu]; if (res.maradt !== undefined) S.left = res.maradt;
    if (res.goal_done && !S.done) {
      S.done = true; const fs = FS(), key = S.id + S.gi, fresh = fs.g[key] !== dstr();
      fs.g[key] = dstr(); ctx.saveCD();
      if (fresh && fs.pts < DAY_CAP) { const p = Math.min(GOAL_PTS, DAY_CAP - fs.pts), gh = FREE[S.id].goals[S.gi].hu; fs.pts += p; ctx.saveCD(); setTimeout(() => ctx.addPts(p, '🎯 Cél elérve: ' + gh, `+${p} pont · szabad beszélgetés`), 900); }
    }
    if (res.end) S.ended = true;
    render(); speak(res.reply);
  }
  async function call() {
    const r = await fetch(api(), { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ npc: S.id, goal: S.gi, level: S.level, words: S.words, hist: S.hist }) });
    let j = {}; try { j = await r.json(); } catch (e) { }
    if (!r.ok) return { hiba: j.hiba || `A szerver hibát jelzett (${r.status}).`, maradt: j.maradt };
    return j;
  }
  // helyi teszt-válaszoló (localhost, API nélkül): csak a felület kipróbálásához
  function mock(text) {
    const n = S.hist.filter(m => m.role === 'user').length, bad = /\bi is\b|\bhe go\b|\bi go yesterday\b/i.test(text);
    const out = { feedback: bad ? { ok: false, corrected: text.replace(/\bi is\b/i, 'I am').replace(/\bhe go\b/i, 'he goes').replace(/\bi go yesterday\b/i, 'I went yesterday'), why_hu: 'Teszt: az "I" után "am", a he után -s, tegnap = múlt idő.', cat: /yesterday/i.test(text) ? 'mult' : 'ige', pron_hu: '' } : { ok: true, corrected: '', why_hu: 'Szép mondat!', cat: 'none', pron_hu: '' },
      reply: n >= 4 ? 'It was lovely to talk to you. Goodbye, my friend!' : ['That sounds interesting! Tell me more.', 'Really? Why do you think so?', 'Good idea. What else do you need?', 'Hmm, let me think about it.'][n % 4],
      reply_hu: n >= 4 ? 'Öröm volt veled beszélgetni. Viszlát, barátom!' : ['Érdekesen hangzik! Mesélj még.', 'Tényleg? Miért gondolod?', 'Jó ötlet. Mi kell még?', 'Hmm, hadd gondolkodjak.'][n % 4],
      goal_done: n >= 3, end: n >= 4, hint_en: 'Could you tell me a bit more about it?', hint_hu: 'Mesélnél egy kicsit többet róla?' };
    return new Promise(res => setTimeout(() => res({ ...out, raw: JSON.stringify(out), maradt: 80 - n }), 600));
  }

  /* ---------- mikrofon ---------- */
  function mic() {
    const b = el.querySelector('.mic'), ta = el.querySelector('textarea');
    if (rec) { rec.stop(); return; }
    if (!S || S.busy || S.ended) return;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    let fin = '', heard = '';
    rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    rec.onresult = e => { let t = '', f = ''; for (const r of e.results) { t += r[0].transcript; if (r.isFinal) f += r[0].transcript; } heard = t; fin = f || fin; ta.value = t; };
    rec.onerror = e => { S && (S.err = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'A mikrofon nincs engedélyezve. A címsor melletti lakatnál engedélyezheted.' : e.error === 'no-speech' ? 'Nem hallottam semmit. Nyomd meg újra a 🎤-t, és beszélj!' : 'A beszédfelismerés most nem ment (' + e.error + ').'); render(); };
    rec.onend = () => { rec = null; b.classList.remove('on'); const t = (fin || heard).trim(); if (t && S) send(t, true); };
    try { rec.start(); b.classList.add('on'); ta.value = ''; ta.placeholder = 'Hallgatlak… beszélj angolul!'; }
    catch (e) { rec = null; }
  }

  /* ---------- befejezés: a pontok és a napló ---------- */
  function finish() {
    if (!S || S.gi < 0 || S.counted) return;
    S.counted = true;
    if (S.n) {
      ctx.log.conv('szabad:' + S.id, S.ok, S.n);
      const fs = FS(); fs.n = (fs.n || 0) + 1;
      const p = Math.min(S.pts, Math.max(0, DAY_CAP - fs.pts));
      const title = '🗣 Szabad beszélgetés: ' + S.name.split(',')[0], sub = `+${p} pont · ${S.ok}/${S.n} mondat hibátlan`;
      if (p) { fs.pts += p; setTimeout(() => ctx.addPts(p, title, sub), 300); }
      ctx.saveCD();
    }
  }
  function close(silent) {
    if (rec) { try { rec.abort(); } catch (e) { } rec = null; }
    if (S) finish();
    S = null; el.classList.remove('on');
    if (!silent && 'speechSynthesis' in window) speechSynthesis.cancel();
  }

  return {
    open, close: () => close(), isOpen: () => el.classList.contains('on'),
    has: id => !!FREE[id],
    slow(me) {   // ha elsétálsz a szereplőtől, a beszélgetés véget ér
      if (S && S.pos && Math.hypot(S.pos.x - me.x, S.pos.z - me.z) > 7) { close(); ctx.toast('A beszélgetés véget ért', 'elsétáltál a szereplőtől'); }
    },
  };
}
