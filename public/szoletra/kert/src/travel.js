// Utazás más városokba: a babiloni rakparton Tabni-Ea kapitány nagy hajója, a térkép az úti célokkal,
// a hajóút (térképes átvezető jelenet a kapitány meséjével és egy hallás utáni kérdéssel), az útlevél-pecsétek,
// és Ur városi küldetése ("Ur emlékei"), aminek a végén emléktárgy kerül a házadba.
import * as THREE from 'three';
import { CAPTAINS, DESTS, VOYAGE, FARE_UR, UR_QUEST, UR_WORDS } from './urdata.js';
import { CITY_NPC } from './city.js';
import { makePerson } from './hero.js';
import { collider } from './world.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dstr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const BAB_QUAY = { x: 28, z: 226.2, ang: Math.PI, npc: [28, 228.3] };   // a babiloni kapitány helye (a rakparton)
const BAB = { x: .56, y: .5 };
const TIERS = ['Bronz csillag', 'Ezüst csillag', 'Arany csillag'];

export function createTravel(ctx) {
  const trip = document.getElementById('trip'), voy = document.getElementById('voyage'), hud = document.getElementById('utq');
  const U = () => { const c = ctx.cd(); const u = (c._utak ||= {}); u.ur ||= { step: 0, done: false, stamp: null, wins: 0, gameDay: '', visited: null }; return u; };
  const save = () => ctx.saveCD();

  /* ---------- a babiloni kapitány a rakparton ---------- */
  let capP = null;
  { const [x, z] = BAB_QUAY.npc, n = { id: 'captain', x, z, ry: Math.atan2(BAB_QUAY.x - x, BAB_QUAY.z - z), name: CAPTAINS.captain.name, look: 1, talkX: BAB_QUAY.x, talkZ: BAB_QUAY.z };
    const p = makePerson(1, 1.04); p.object.position.set(x, .05, z); p.object.rotation.y = n.ry; ctx.scene.add(p.object); n.person = p; CITY_NPC.push(n); collider(x, z, .45);
    p.object.traverse(o => { if (o.isMesh) o.castShadow = false; }); capP = p; }

  /* ---------- a térkép (a menü és a hajóút is ezt rajzolja) ---------- */
  function drawMap(c, boat) {
    const g = c.getContext('2d'), W = c.width, H = c.height;
    g.fillStyle = '#d9c095'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7fb0c2'; g.beginPath(); g.moveTo(0, H * .2); g.bezierCurveTo(W * .12, H * .3, W * .1, H * .6, W * .02, H); g.lineTo(0, H); g.fill();           // Földközi-tenger
    g.beginPath(); g.moveTo(W * .66, H); g.bezierCurveTo(W * .74, H * .82, W * .86, H * .74, W, H * .7); g.lineTo(W, H); g.fill();                                   // Perzsa-öböl
    g.strokeStyle = '#4f8fb0'; g.lineCap = 'round';
    const river = (pts, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0] * W, pts[0][1] * H); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] * W, pts[i][1] * H); g.stroke(); };
    river([[.32, .08], [.4, .24], [.48, .36], [.56, .5], [.62, .62], [.7, .74], [.74, .84]], 4);    // Eufrátesz
    river([[.5, .05], [.56, .2], [.62, .34], [.66, .48], [.7, .62], [.74, .84]], 3);                 // Tigris
    g.fillStyle = 'rgba(120,90,50,.18)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc((i * 97 % 100) / 100 * W, (i * 53 % 100) / 100 * H, 2, 0, 6.3); g.fill(); }
    for (const d of DESTS) { g.strokeStyle = d.soon ? 'rgba(90,60,30,.35)' : '#8a3a1a'; g.setLineDash([5, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(BAB.x * W, BAB.y * H); g.lineTo(d.x * W, d.y * H); g.stroke(); }
    g.setLineDash([]); g.textAlign = 'center'; g.textBaseline = 'middle';
    const dot = (x, y, label, col, big) => { g.fillStyle = col; g.beginPath(); g.arc(x * W, y * H, big ? 8 : 6, 0, 6.3); g.fill(); g.strokeStyle = '#3a2410'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#3a2410'; g.font = `${big ? 'bold ' : ''}15px Georgia, serif`; g.fillText(label, x * W, y * H - 16); };
    dot(BAB.x, BAB.y, 'Babilon', '#ffd54a', true);
    for (const d of DESTS) dot(d.x, d.y, d.name, d.soon ? '#a89070' : (U()[d.id] && U()[d.id].stamp ? '#7fe0a0' : '#e8592a'));
    if (boat) { g.font = '26px system-ui'; g.fillText('⛵', boat[0] * W, boat[1] * H - 4); }
  }

  /* ---------- a kapitány menüje: térkép és úti célok ---------- */
  let fare = null;
  function open(id) {
    if (id === 'urcaptain') { // Urból csak haza
      trip.innerHTML = `<button class="x">✕</button><span class="tag">⛵ ${esc(CAPTAINS.urcaptain.name)}</span><h2>Vissza Babilonba?</h2><p class="pi">A hajóút árral szemben kicsit tovább tart. Ur bármikor visszavár: a kapitány újra elhoz ide.</p><div class="row2"><button data-v="home" class="pri">⛵ Indulás Babilonba</button><button data-v="x">Maradok még</button></div>`;
      trip.classList.add('on'); return;
    }
    const tier = ctx.rank().tier;
    trip.innerHTML = `<button class="x">✕</button><span class="tag">⛵ ${esc(CAPTAINS.captain.name)}</span><h2>Hová hajózzunk?</h2>
      <canvas width="560" height="320"></canvas>
      <div class="dl">${DESTS.map(d => { const lock = d.soon ? 'hamarosan' : (tier < d.tier && !ctx.dev ? `🔒 ${TIERS[d.tier]}tól` : ''), st = U()[d.id] && U()[d.id].stamp;
        return `<button data-d="${d.id}" ${lock ? 'disabled' : ''}><span>${d.icon} <b>${esc(d.name)}</b>${st ? ' <em>✓ pecsét</em>' : ''}</span><small>${esc(d.sub)}${lock ? ` · ${lock}` : ''}</small></button>`; }).join('')}</div>
      <p class="pi">Minden városnak saját szavai, szereplői és küldetése van. A küldetés végén pecsét kerül az útleveledbe, és emléktárgy a házadba.</p>`;
    drawMap(trip.querySelector('canvas'));
    trip.classList.add('on');
  }
  function askFare(note) {
    const pool = FARE_UR.filter(k => UR_WORDS[k] && k !== fare?.k), k = pool[Math.random() * pool.length | 0], w = UR_WORDS[k];
    const opts = shuffle([k, ...shuffle(FARE_UR.filter(x => x !== k)).slice(0, 3)]); fare = { k, opts };
    trip.innerHTML = `<button class="x">✕</button><span class="tag">⛵ A hajóút ára</span><h2>Egy angol szó</h2><p class="pi">„A viteldíjam egy angol szó.” Hogy mondod angolul: <b style="color:#fff">${esc(w[1].split(',')[0])}</b>?</p>
      ${note ? `<p class="bad">${esc(note)}</p>` : ''}<div class="qo">${opts.map(o => `<button data-f="${o}">${esc(UR_WORDS[o][0])}</button>`).join('')}</div>`;
    ctx.say(`My fare is one English word.`, .9);
  }
  trip.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('x') || b.dataset.v === 'x') { trip.classList.remove('on'); return; }
    if (b.dataset.d === 'ur') { askFare(); return; }
    if (b.dataset.f) { if (b.dataset.f !== fare.k) { askFare(`Nem ez volt: „${UR_WORDS[fare.k][1].split(',')[0]}” = ${UR_WORDS[fare.k][0]}. Kérdezek mást!`); return; } ctx.say('Correct! Welcome on board.', .9); trip.classList.remove('on'); sail('ur'); return; }
    if (b.dataset.v === 'home') { trip.classList.remove('on'); sail('bab'); }
  });

  /* ---------- a hajóút: térkép, mozgó hajó, a kapitány meséje, a végén egy kérdés ---------- */
  let V = null;
  const DUR = 34;
  function sail(to) {
    V = { to, t: 0, i: 0, q: null, answered: false, lines: VOYAGE[to] };
    voy.innerHTML = `<div class="vin"><span class="tag">⛵ ${to === 'ur' ? 'Hajóút Urba · lefelé az Eufráteszen' : 'Hajóút haza, Babilonba'}</span><canvas width="640" height="360"></canvas><div class="vt"></div><div class="vq"></div><div class="row2"><button data-v="skip">Átugrás ⏭ <small>(szóköz)</small></button></div></div>`;
    voy.classList.add('on'); ctx.prepare && ctx.prepare(to);
  }
  function line(k) {
    const L = V.lines[k]; ctx.say(L[0], .9);
    voy.querySelector('.vt').innerHTML = `<p class="en">“${esc(L[0])}” <button data-v="again" data-k="${k}">🔊</button></p><p class="hu" hidden>${esc(L[1])}</p><button data-v="hu">Fordítás</button>`;
    if (L[2]) { V.q = L; voy.querySelector('.vq').innerHTML = `<small>🎧 Mit mondott a kapitány?</small>${L[2].map((o, i) => `<button data-q="${i}">${esc(o)}</button>`).join('')}`; }
  }
  voy.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !V) return;
    if (b.dataset.v === 'skip') { V.t = DUR; return; }
    if (b.dataset.v === 'again') ctx.say(V.lines[+b.dataset.k][0], .85);
    if (b.dataset.v === 'hu') { const h = voy.querySelector('.vt .hu'); h.hidden = !h.hidden; }
    if (b.dataset.q !== undefined && V.q && !V.answered) {
      const ok = +b.dataset.q === V.q[3]; V.answered = true;
      voy.querySelectorAll('[data-q]').forEach(x => { x.disabled = true; if (+x.dataset.q === V.q[3]) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
      if (ok) ctx.addPts(5, 'Hallás utáni értés a hajón', '+5 pont'); ctx.say(ok ? 'Well done! You listen carefully.' : 'Not quite. Listen again next time!', .9);
    }
  });
  function arrive() {
    const to = V.to; V = null; voy.classList.remove('on');
    if (to === 'ur') {
      const u = U().ur, first = !u.visited; u.visited = u.visited || dstr(); save();
      ctx.go('ur');
      if (first) setTimeout(() => { ctx.toast('🌙 Megérkeztél Urba!', 'a Hold városa · új szavak, új küldetés'); }, 600);
      setTimeout(() => step(), first ? 3600 : 900);
    } else ctx.go('bab');
    renderHud();
  }

  /* ---------- Ur emlékei: a küldetés ---------- */
  const inUr = () => ctx.me.z < -2000;
  function step(msg) { const u = U().ur; if (u.done) return; const s = UR_QUEST[u.step]; if (s) ctx.toast(`🧭 Ur emlékei · ${u.step + 1}/${UR_QUEST.length}`, msg || s.hu); renderHud(); }
  function advance() {
    const u = U().ur; u.step++; save();
    if (u.step >= UR_QUEST.length) { complete(); return; }
    setTimeout(() => { ctx.addPts(10, '🧭 Ur emlékei: egy lépéssel közelebb', '+10 pont · küldetés'); step(); }, 1800);
  }
  function complete() {
    const u = U().ur; u.done = true; u.stamp = dstr(); save();
    const H = ctx.cd()._haz ||= { name: '', items: {}, spent: 0 }; H.items ||= {}; H.items.boardgame = 1; save(); ctx.home() && ctx.home().refresh();
    setTimeout(() => ctx.addPts(50, '🌙 Ur pecsétje az útleveledben!', '+50 pont · emléktárgy: Ur királyi játéka a házad asztalán'), 2200);
    renderHud();
  }
  function renderHud() {
    if (!hud) return; const u = U().ur;
    if (!inUr() || V) { hud.classList.remove('on'); return; }
    const s = UR_QUEST[u.step];
    hud.innerHTML = u.done ? `<b>🌙 Ur emlékei ✓</b><div>A pecsét az útleveledben, a játéktábla a házadban.</div>` : `<b>🧭 Ur emlékei · ${u.step + 1}/${UR_QUEST.length}</b><div>${esc(s.hu)}</div><small>${esc(s.sub)}</small>`;
    hud.classList.add('on');
  }

  return {
    open, drawMap,
    get active() { return !!V; },
    skip() { if (V) V.t = DUR; },
    // a learn.js hívja egy beszélgetés végén
    onConv(id) { const u = U().ur; if (!inUr() || u.done) return; const s = UR_QUEST[u.step]; if (s && s.npc === id && s.npc !== 'gamer') advance(); },
    onGame(win) {
      const u = U().ur; if (!win) return; u.wins = (u.wins || 0) + 1;
      const s = UR_QUEST[u.step];
      if (!u.done && s && s.npc === 'gamer') { save(); setTimeout(() => ctx.addPts(20, '🎲 Legyőzted Lu-Nannát!', '+20 pont · Ur királyi játéka'), 900); advance(); return; }
      if (u.gameDay !== dstr()) { u.gameDay = dstr(); save(); setTimeout(() => ctx.addPts(5, '🎲 Nyertél Ur királyi játékában', '+5 pont'), 900); } else save();
    },
    mapHint() { const u = U().ur; if (!inUr() || u.done) return null; const s = UR_QUEST[u.step]; const n = s && CITY_NPC.find(n => n.id === s.npc); return n ? { x: n.talkX, z: n.talkZ } : null; },
    visited: id => !!(U()[id] && U()[id].visited),
    passport: () => DESTS.filter(d => U()[d.id] && U()[d.id].stamp).map(d => d.id),
    update(dt) {
      if (capP && ctx.me.z > 200 && ctx.me.z < 250) capP.update(dt, 0);
      if (V) {
        V.t += dt; const u = Math.min(1, V.t / DUR), A = V.to === 'ur' ? [BAB.x, BAB.y] : [DESTS[0].x, DESTS[0].y], B = V.to === 'ur' ? [DESTS[0].x, DESTS[0].y] : [BAB.x, BAB.y];
        const e = u * u * (3 - 2 * u), c = voy.querySelector('canvas'); if (c) drawMap(c, [A[0] + (B[0] - A[0]) * e + Math.sin(u * Math.PI) * .02, A[1] + (B[1] - A[1]) * e]);
        for (const [k, at] of [[0, 2.5], [1, 11], [2, 20]]) if (V.i === k && V.t > at) { V.i = k + 1; line(k); }
        if (V.t >= DUR) arrive();
      }
    },
    slow() { renderHud(); },
  };
}
