// Ur királyi játéka (a British Museum táblája és Irving Finkel szabályai alapján, egyszerűsítve).
// 7-7 bábu, 4 tetraéder-kocka (0-4 lépés). Az út 14 mező: 4 a saját soron, 8 a közös középső soron, 2 újra a saját soron,
// a 15. lépéssel pontosan kell kijutni. Rozettán (4., 8., 14.) újra dobhatsz, a középső rozetta (8.) védett.
// A közös soron az ellenfél bábujára lépve leütöd, visszamegy a startra.
// Angol csavar: ha rozettára lépsz, csak akkor dobhatsz újra, ha egy gyors angol kérdésre jól felelsz.
import { IRREG, GAME_LINES, UR_WORDS } from './urdata.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ROS = new Set([4, 8, 14]), N = 7, END = 15;
// mező -> rács (sor 0 = ellenfél, 1 = közös, 2 = te; oszlop 0..7)
const cell = (side, pos) => pos >= 5 && pos <= 12 ? [1, pos - 5] : pos <= 4 ? [side ? 0 : 2, 4 - pos] : [side ? 0 : 2, 20 - pos];
const posAt = (side, r, c) => { if (r === 1) return c + 5; if (r !== (side ? 0 : 2)) return -1; if (c <= 3) return 4 - c; if (c >= 6) return 20 - c; return -1; };

export function createUrGame(ctx) {
  const el = document.getElementById('urgame');
  let G = null;
  const roll = () => [0, 0, 0, 0].map(() => Math.random() < .5 ? 1 : 0);
  const occ = (side, pos) => G.p[side].indexOf(pos);
  function legal(side, n) {
    if (!n) return [];
    const out = [], seen = new Set();
    G.p[side].forEach((pos, i) => {
      if (pos >= END) return; if (pos === 0 && seen.has(0)) return; if (pos === 0) seen.add(0);
      const to = pos + n; if (to > END) return;
      if (to < END && occ(side, to) >= 0) return;
      if (to >= 5 && to <= 12 && to === 8 && occ(1 - side, 8) >= 0) return;   // a védett középső rozetta foglalt
      out.push({ i, from: pos, to });
    });
    return out;
  }
  function apply(side, m) {
    G.p[side][m.i] = m.to; let cap = false;
    if (m.to >= 5 && m.to <= 12) { const j = occ(1 - side, m.to); if (j >= 0) { G.p[1 - side][j] = 0; cap = true; } }
    return { cap, ros: ROS.has(m.to) && m.to < END };
  }
  const home = side => G.p[side].filter(p => p >= END).length;

  /* ---------- a gép lépése: ütés > rozetta > kijutás > biztonság > haladás ---------- */
  function aiPick(ms) {
    if (Math.random() < .22) return ms[Math.random() * ms.length | 0];   // néha ő is hibázik
    const danger = (to) => to >= 5 && to <= 12 && to !== 8 && G.p[0].some(p => p > 0 && p < to && to - p <= 4 && p >= 1);
    let best = null, bs = -1e9;
    for (const m of ms) {
      let s = m.to * .1;
      if (m.to >= 5 && m.to <= 12 && occ(0, m.to) >= 0) s += 6;
      if (ROS.has(m.to)) s += 5; if (m.to === END) s += 4;
      if (danger(m.to)) s -= 3; if (m.from >= 5 && m.from <= 12 && danger(m.from) && !danger(m.to)) s += 2.5;
      if (m.from === 0) s += .8;
      s += Math.random() * .6;
      if (s > bs) { bs = s; best = m; }
    }
    return best;
  }

  /* ---------- angol kérdés a rozettán ---------- */
  function question() {
    if (Math.random() < .6) {
      const [b, p] = IRREG[Math.random() * IRREG.length | 0], wrong = shuffle(IRREG.filter(x => x[1] !== p).map(x => x[1])).slice(0, 2);
      const fake = b.endsWith('e') ? b + 'd' : b + 'ed';
      return { q: `Múlt idő: <b>${esc(b)}</b> → ?`, opts: shuffle([p, fake !== p ? fake : wrong[1], wrong[0]]), a: p };
    }
    const ids = Object.keys(UR_WORDS), id = ids[Math.random() * ids.length | 0], w = UR_WORDS[id];
    const others = shuffle(ids.filter(x => x !== id)).slice(0, 2).map(x => UR_WORDS[x][0]);
    return { q: `Hogy mondod angolul: <b>${esc(w[1].split(',')[0])}</b>?`, opts: shuffle([w[0], ...others]), a: w[0] };
  }

  /* ---------- megjelenítés ---------- */
  function render() {
    const dice = G.dice ? G.dice.map(d => `<i class="${d ? 'on' : ''}">▲</i>`).join('') : '<i>▲</i><i>▲</i><i>▲</i><i>▲</i>';
    const movable = new Set(G.moves.map(m => m.from === 0 ? 's' : m.from));
    let grid = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
      if (r !== 1 && (c === 4 || c === 5)) { grid += '<div class="gap"></div>'; continue; }
      const p0 = posAt(0, r, c), p1 = posAt(1, r, c), ros = ROS.has(r === 1 ? c + 5 : (r === 2 ? p0 : p1));
      const mine = p0 > 0 && occ(0, p0) >= 0, theirs = p1 > 0 && occ(1, p1) >= 0;
      const can = G.turn === 0 && !G.q && mine && movable.has(p0);
      const tgt = G.turn === 0 && G.sel !== null && G.moves.some(m => m.from === G.sel && m.to === p0);
      grid += `<div class="sq${ros ? ' ros' : ''}${tgt ? ' tgt' : ''}" ${can ? `data-m="${p0}"` : tgt ? `data-t="${p0}"` : ''}>${mine ? `<b class="pc w${can ? ' can' : ''}${G.sel === p0 ? ' sel' : ''}"></b>` : theirs ? '<b class="pc k"></b>' : ''}</div>`;
    }
    const pile = (side) => { const n = G.p[side].filter(p => p === 0).length, can = side === 0 && G.turn === 0 && !G.q && movable.has('s'); return `<div class="pile ${side ? 'k' : 'w'}" ${can ? 'data-m="0"' : ''}>${Array.from({ length: n }, () => `<b class="pc ${side ? 'k' : 'w'}${can ? ' can' : ''}${can && G.sel === 0 ? ' sel' : ''}"></b>`).join('')}<small>${side ? 'Lu-Nanna' : 'Te'}: ${n} vár · ${home(side)} / ${N} célban</small></div>`; };
    const endTgt = G.turn === 0 && G.sel !== null && G.moves.some(m => m.from === G.sel && m.to === END);
    el.innerHTML = `<button class="x">✕</button><span class="tag">🎲 Ur királyi játéka · Lu-Nanna ellen</span>
      ${pile(1)}<div class="board">${grid}</div>${pile(0)}
      <div class="ctl"><div class="dice">${dice}</div><b class="n">${G.dice ? G.dice.reduce((a, b) => a + b, 0) : ''}</b>
        ${G.over ? `<button data-g="again" class="pri">↺ Új játék</button>` : G.turn === 0 && !G.dice && !G.q ? '<button data-g="roll" class="pri">Dobás 🎲</button>' : ''}
        ${endTgt ? '<button data-g="off" class="pri">Kijutás ✓</button>' : ''}</div>
      <p class="msg">${G.msg || ''}</p>
      ${G.q ? `<div class="gq"><p>✿ Rozetta! Ha jól felelsz, újra dobhatsz.</p><p>${G.q.q}</p><div class="qo">${G.q.opts.map((o, i) => `<button data-q="${i}">${esc(o)}</button>`).join('')}</div></div>` : ''}
      <p class="rules">Dobás után kattints a bábudra, aztán a célmezőre (a kezdőhalomból is). A középső soron leütheted az ellenfelet; a középső rozetta védett. Pontosan kell kijutni.</p>`;
    el.querySelector('.x').onclick = close;
  }
  el.addEventListener('click', e => {
    if (!G) return; const b = e.target.closest('[data-g],[data-m],[data-t],[data-q]'); if (!b) return;
    if (b.dataset.g === 'roll') myRoll();
    if (b.dataset.g === 'again') start();
    if (b.dataset.g === 'off') doMove(G.moves.find(m => m.from === G.sel && m.to === END));
    // egy dobásnál minden bábunak egyetlen célmezője van: rákattintva lép, a kijutást külön meg kell erősíteni
    if (b.dataset.m !== undefined) { const from = +b.dataset.m, m = G.moves.find(x => x.from === from); if (!m) return; if (m.to === END) { G.sel = from; G.msg = 'Ez a bábu kijuthat: nyomd meg a „Kijutás” gombot.'; render(); } else doMove(m); }
    if (b.dataset.t !== undefined) doMove(G.moves.find(m => m.from === G.sel && m.to === +b.dataset.t));
    if (b.dataset.q !== undefined && G.q) {
      const ok = G.q.opts[+b.dataset.q] === G.q.a; G.qn = (G.qn || 0) + 1; G.qok = (G.qok || 0) + (ok ? 1 : 0);
      ctx.say(G.q.a, .9); G.q = null;
      if (ok) { G.msg = '✓ Helyes! Dobhatsz újra.'; G.dice = null; G.moves = []; render(); }
      else { G.msg = `✗ Nem ez volt (${esc(b.textContent)}). Lu-Nanna jön.`; render(); setTimeout(aiTurn, 900); }
    }
  });

  function myRoll() {
    G.dice = roll(); const n = G.dice.reduce((a, b) => a + b, 0); G.moves = legal(0, n); G.sel = null;
    if (!n) { G.msg = 'Nulla! Nem léphetsz.'; render(); setTimeout(aiTurn, 1100); return; }
    if (!G.moves.length) { G.msg = 'Nincs szabályos lépés. Lu-Nanna jön.'; render(); setTimeout(aiTurn, 1100); return; }
    G.msg = `${n}-et dobtál. Válassz bábut!`; render();
  }
  function doMove(m) {
    if (!m || G.turn !== 0) return;
    const r = apply(0, m); G.sel = null; G.moves = [];
    if (r.cap) { ctx.say(GAME_LINES.captured[0], .95); G.msg = '💥 Leütötted Lu-Nanna bábuját!'; }
    else G.msg = m.to === END ? '✓ Egy bábud célba ért.' : '';
    if (home(0) === N) { finish(true); return; }
    if (r.ros) { G.q = question(); render(); return; }
    render(); setTimeout(aiTurn, 900);
  }
  function aiTurn() {
    if (!G || G.over) return;
    G.turn = 1; G.dice = roll(); const n = G.dice.reduce((a, b) => a + b, 0), ms = legal(1, n); render();
    setTimeout(() => {
      if (!G || G.over) return;
      if (!n || !ms.length) { G.msg = n ? GAME_LINES.nomove[1] : GAME_LINES.zero[1]; endAi(); return; }
      const m = aiPick(ms), r = apply(1, m);
      if (r.cap) { ctx.say(GAME_LINES.capture[0], .95); G.msg = '😬 Lu-Nanna leütötte a bábudat.'; } else G.msg = '';
      if (home(1) === N) { render(); finish(false); return; }
      if (r.ros) { G.msg += ' Lu-Nanna rozettára lépett, újra dob.'; ctx.say(GAME_LINES.myRosette[0], .95); render(); setTimeout(aiTurn, 1300); return; }
      endAi();
    }, 900);
  }
  function endAi() { G.turn = 0; G.dice = null; G.moves = []; render(); }
  function finish(win) {
    G.over = true; G.turn = 0; G.dice = null; G.moves = [];
    G.msg = win ? `🏆 ${GAME_LINES.win[1]} (${G.qok || 0} / ${G.qn || 0} rozetta-kérdés jó)` : `Lu-Nanna nyert, ${home(0)} / ${N} bábud ért célba. ${GAME_LINES.lose[1]}`;
    ctx.say(win ? GAME_LINES.win[0] : GAME_LINES.lose[0], .92); render();
    ctx.onEnd && ctx.onEnd(win, { qok: G.qok || 0, qn: G.qn || 0 });
  }
  function start() { G = { p: [Array(N).fill(0), Array(N).fill(0)], turn: 0, dice: null, moves: [], sel: null, q: null, msg: GAME_LINES.start[1], over: false }; el.classList.add('on'); ctx.say(GAME_LINES.start[0], .92); render(); }
  function close() { el.classList.remove('on'); G = null; }
  return { open: start, close, isOpen: () => el.classList.contains('on') };
}
