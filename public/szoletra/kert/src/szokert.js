// A Szókert: a házad mögötti belső udvarban minden megtanult szavad egy növény.
// Ha ismétled (öntözöd), nő és kivirágzik; ha elhanyagolod, szomjas lesz, hervad, végül kiszárad.
// A Szólétra szavai (szoletra-v1 words: box 1..7, due) és a kertben talált szavak (kert-ismetles: box 1..6, due) is itt nőnek.
// Az öntözés valódi ismétlés: ugyanúgy lépteti a dobozt, mint a Szólétra vagy a kert kvíze.
// A szomszéd (Kata) udvarában az ő kertje látszik: a szinkronnal érkező tömör leírásból (kert-beszelgetes._szk).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GARDEN_WORDS } from './words.js';
import { UR_WORDS } from './urdata.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dstr = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 10000) / 10000; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const INT_S = [0, 1, 2, 4, 7, 14, 30, 60], MASTERED = 5;      // a Szólétra dobozai (app.js)
const STAGE_K = [0, 1, 2, 3, 4, 5, 7];                          // kert-doboz -> növekedési szakasz
const TYPE_OF = { a1: 0, a2: 0, b1: 1, b2: 2, c1: 2, kert: 3 };
const TYPES = [
  { name: 'margaréta', icon: '🌼', cols: ['#ffd84a', '#fff4d6', '#ffb02e'] },     // A2
  { name: 'tulipán', icon: '🌷', cols: ['#e8352e', '#ff7a2e', '#d81e5b'] },       // B1
  { name: 'rózsa', icon: '🌹', cols: ['#a83ad8', '#e85aa8', '#7a3ae8'] },         // B2, C1
  { name: 'lótusz', icon: '🪷', cols: ['#ff9ac8', '#fff0f6', '#ffb8d8'] },        // a kertben talált szavak
  { name: 'datolyapálma', icon: '🌴', cols: ['#4f9a3a', '#6aa83a', '#3f8a46'] },  // Ur szavai
];
const THIRST = ['', 'szomjas', 'hervad', 'kiszáradt'];

export function buildSzokert(M, q, ctx) {
  const root = new THREE.Group(), YS = ctx.homes.map((h, k) => ({ k, ...h, g: null, plants: [], slots: [], beds: [], board: null, im: null }));
  const el = document.getElementById('szk');
  const std = o => new THREE.MeshStandardMaterial(o);
  const MT = {
    pave: std({ color: '#cdbb9c', roughness: .95 }), brick: std({ color: '#a86a46', roughness: .9 }), soil: std({ color: '#4a3324', roughness: 1 }),
    wood: std({ color: '#7a5434', roughness: .8 }), water: std({ color: '#4f8f96', roughness: .08, metalness: .1, transparent: true, opacity: .9 }),
    stone: std({ color: '#e6dccb', roughness: .7 }), copper: std({ color: '#b8743a', roughness: .35, metalness: .7 }), lamp: std({ color: '#ffd9a0', emissive: '#ffb35a', emissiveIntensity: 1.4 }),
    leaf: std({ roughness: .75, side: THREE.DoubleSide }), stem: std({ roughness: .8 }), head: std({ roughness: .55, side: THREE.DoubleSide }), bud: std({ roughness: .6 }),
  };
  // soil: kicsit rögös
  { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#6a4a34'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${20 + Math.random() * 40 | 0},${12 + Math.random() * 25 | 0},${6 + Math.random() * 12 | 0},${.25 + Math.random() * .4})`; g.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 3, 2 + Math.random() * 2); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 10); MT.soil.map = t; MT.soil.color.set('#ffffff'); }

  /* ---------- a növény darabjai (egységméretben, példányonként skálázva) ---------- */
  const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(.05, .07, 0, .2); leafShape.quadraticCurveTo(-.05, .07, 0, 0);
  const G = {};
  { const ls = []; for (let i = 0; i < 5; i++) { const lg = new THREE.ShapeGeometry(leafShape, 4); lg.rotateX(-.75 - (i % 2) * .25); lg.rotateY(i / 5 * Math.PI * 2); ls.push(lg); } G.leaf = mergeGeometries(ls); }
  G.stem = new THREE.CylinderGeometry(.011, .016, 1, 5); G.stem.translate(0, .5, 0);
  G.bud = new THREE.SphereGeometry(.028, 8, 6); G.bud.scale(1, 1.6, 1);
  { const ps = []; for (let i = 0; i < 12; i++) { const pg = new THREE.SphereGeometry(.03, 6, 4); pg.scale(1, .18, .38); pg.translate(.04, 0, 0); pg.rotateY(i / 12 * Math.PI * 2); ps.push(pg); } const cg = new THREE.SphereGeometry(.022, 8, 5); cg.scale(1, .5, 1); cg.translate(0, .006, 0); ps.push(cg); G.h0 = mergeGeometries(ps); }   // margaréta
  G.h1 = new THREE.LatheGeometry([[0, 0], [.03, .006], [.046, .04], [.05, .08], [.042, .105]].map(([a, b]) => new THREE.Vector2(a, b)), 10);   // tulipán
  { const rs = []; for (let r = 0; r < 3; r++) { const rg = new THREE.LatheGeometry([[0, 0], [.022 + r * .016, .01], [.03 + r * .02, .045 - r * .006], [.026 + r * .019, .062 - r * .012]].map(([a, b]) => new THREE.Vector2(a, b)), 9); rg.rotateY(r * .7); rs.push(rg); } G.h2 = mergeGeometries(rs); }   // rózsa
  { const ps = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const pg = new THREE.ConeGeometry(.022, .07, 4); pg.scale(1, 1, .35); pg.translate(0, .035, 0); pg.rotateX(r ? .55 : 1.0); pg.translate(0, 0, 0); pg.rotateY(i / 8 * Math.PI * 2 + r * .4); ps.push(pg); } G.h3 = mergeGeometries(ps); }   // lótusz
  { const fs = []; for (let i = 0; i < 7; i++) { const fg = new THREE.ShapeGeometry(leafShape, 4); fg.scale(.9, 1.3, 1); fg.rotateX(-1.15); fg.rotateY(i / 7 * Math.PI * 2); fs.push(fg); } const dg = new THREE.SphereGeometry(.018, 6, 4); dg.translate(.02, -.02, 0); fs.push(dg); G.h4 = mergeGeometries(fs.map(g => g.index ? g.toNonIndexed() : g)); }   // kis pálma
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _v = new THREE.Vector3();
  const GREEN = new THREE.Color('#3f8a2e'), YGREEN = new THREE.Color('#8aa83a'), OLIVE = new THREE.Color('#8a7a3a'), BROWN = new THREE.Color('#7a5a34');

  /* ---------- az udvar: burkolat, ágyások, medence, tábla, lámpa ---------- */
  function buildYard(Y) {
    const g = new THREE.Group(); Y.g = g; root.add(g);
    const W = Y.ix1 - Y.ix0, geos = {}, add = (k, geo) => (geos[k] ||= []).push(geo);
    const bx = (k, x0, y0, z0, x1, y1, z1) => { const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); add(k, geo); };
    { const pg = new THREE.PlaneGeometry(W, Y.yz1 - Y.yz0); pg.rotateX(-Math.PI / 2); pg.translate((Y.ix0 + Y.ix1) / 2, .015, (Y.yz0 + Y.yz1) / 2); add('pave', pg); }
    // ágyások: négy hosszú sáv észak-déli irányban, köztük ösvény
    // az ajtóval szemben széles ösvény, a többi ágyás között keskenyebb
    const nb = 4, bw = 1.2, p0 = Y.yd1 - Y.ix0 + .1, pw = (W - p0 - nb * bw) / nb, bz0 = Y.yz0 + 1.6, bz1 = Y.yz1 - 1.5;
    Y.beds = [];
    for (let i = 0; i < nb; i++) {
      const x0 = Y.ix0 + p0 + i * (bw + pw), x1 = x0 + bw; Y.beds.push([x0, bz0, x1, bz1]);
      bx('brick', x0 - .08, 0, bz0 - .08, x1 + .08, .16, bz0); bx('brick', x0 - .08, 0, bz1, x1 + .08, .16, bz1 + .08);
      bx('brick', x0 - .08, 0, bz0, x0, .16, bz1); bx('brick', x1, 0, bz0, x1 + .08, .16, bz1);
      const sg = new THREE.PlaneGeometry(bw, bz1 - bz0); sg.rotateX(-Math.PI / 2); sg.translate((x0 + x1) / 2, .12, (bz0 + bz1) / 2); add('soil', sg);
    }
    // medence a túlsó végén, rézkannával
    { const cx = (Y.ix0 + Y.ix1) / 2, z0 = Y.yz0 + .25, z1 = Y.yz0 + 1.25, x0 = cx - 1.6, x1 = cx + 1.6;
      bx('stone', x0, 0, z0, x1, .42, z0 + .14); bx('stone', x0, 0, z1 - .14, x1, .42, z1); bx('stone', x0, 0, z0, x0 + .14, .42, z1); bx('stone', x1 - .14, 0, z0, x1, .42, z1);
      const wg = new THREE.PlaneGeometry(x1 - x0 - .28, z1 - z0 - .28); wg.rotateX(-Math.PI / 2); wg.translate(cx, .34, (z0 + z1) / 2); add('water', wg);
      const can = new THREE.CylinderGeometry(.11, .13, .24, 12); can.translate(x1 - .35, .54, z1 - .07); add('copper', can);
      const sp = new THREE.CylinderGeometry(.015, .025, .3, 6); sp.rotateZ(-.9); sp.translate(x1 - .19, .6, z1 - .07); add('copper', sp);
      Y.col = [[x0, z0, x1, z1]]; Y.can = { x: x1 - .35, z: z1 - .07 }; }
    // tábla az ajtó mellett, rajta a kert állapota; mellette lámpaoszlop
    { const bxp = Math.min(Y.yd1 + .9, Y.ix1 - .8), bzp = Y.yz1 - .35;
      bx('wood', bxp - .55, 0, bzp - .03, bxp - .49, 1.5, bzp + .03); bx('wood', bxp + .49, 0, bzp - .03, bxp + .55, 1.5, bzp + .03);
      const tc = document.createElement('canvas'); tc.width = 512; tc.height = 256; const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace;
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), std({ map: tt, roughness: .85 })); bm.position.set(bxp, 1.2, bzp + .04); bm.rotation.y = Math.PI; g.add(bm);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.16, .61, .05), MT.wood); back.position.set(bxp, 1.2, bzp + .07); g.add(back);
      Y.board = { x: bxp, z: bzp - .6, c: tc, t: tt };
      const lx = Y.ix1 - .35, lz = Y.yz1 - .35; bx('copper', lx - .04, 0, lz - .04, lx + .04, 2.1, lz + .04);
      const lp = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), MT.lamp); lp.position.set(lx, 2.2, lz); g.add(lp); ctx.lanterns.push([lx, 2.4, lz]); }
    for (const [k, list] of Object.entries(geos)) { const mesh = new THREE.Mesh(mergeGeometries(list), MT[k]); mesh.receiveShadow = true; mesh.castShadow = k === 'brick' || k === 'stone' || k === 'wood'; g.add(mesh); }
    Y.fx = new THREE.Group(); g.add(Y.fx);
  }

  /* ---------- a szavak összegyűjtése ---------- */
  let mainWords = null;
  async function loadWords() {
    if (mainWords) return mainWords;
    const S = ctx.readS() || {}, mods = [import('../../data/core.js'), import('../../data/extra.js')];
    if (S.settings && S.settings.szodoboz) mods.push(import('../../data/szodoboz.js'));
    mainWords = new Map();
    try {
      const got = await Promise.all(mods), rows = [...(S.custom || []), ...got[0].CORE, ...got[1].EXTRA, ...(got[2] ? got[2].SZODOBOZ : [])];
      for (const r of rows) { const k = String(r[0]).toLowerCase().trim(); if (k && !mainWords.has(k)) mainWords.set(k, { en: r[0], hu: r[1], sen: r[2] || '', shu: r[3] || '', level: r[5] || 'b1' }); }
    } catch (e) { }
    return mainWords;
  }
  const stageOf = p => p.src === 's' ? Math.max(1, Math.min(7, p.box)) : STAGE_K[Math.max(1, Math.min(6, p.box))];
  const thirstOf = p => { const t = dstr(0); if (!p.due || p.due > t) return 0; const od = dayDiff(p.due, t); return od <= 2 ? 1 : od <= 9 ? 2 : 3; };
  async function collect() {
    const S = ctx.readS() || {}, WS = S.words || {}, map = await loadWords(), out = [];
    for (const [id, p] of Object.entries(WS)) { if (!p || !(p.box >= 1)) continue; const w = map.get(id); if (!w) continue; out.push({ src: 's', id, en: w.en, hu: w.hu, sen: w.sen, shu: w.shu, type: TYPE_OF[w.level] ?? 1, box: p.box, due: p.due, learned: p.learned || '2000-01-01' }); }
    const L = ctx.learn(), RV = L ? L.rv() : {}, nd = ((L && L.cd()._naplo) || {}).d || {}, seen = {};
    for (const [d, v] of Object.entries(nd)) for (const id of (v.w || [])) if (!seen[id] || d < seen[id]) seen[id] = d;
    for (const [id, r] of Object.entries(RV)) { const gw = GARDEN_WORDS[id]; if (!gw || !ctx.isFound(id)) continue; out.push({ src: 'k', id, en: gw[0], hu: gw[1], sen: gw[2] || '', shu: gw[3] || '', type: UR_WORDS[id] ? 4 : 3, box: r.box, due: r.due, learned: seen[id] || '2000-01-01' }); }
    out.sort((a, b) => (a.learned < b.learned ? -1 : a.learned > b.learned ? 1 : 0) || (hash(a.id) - hash(b.id)));
    for (const p of out) { p.st = stageOf(p); p.th = thirstOf(p); }
    return out;
  }
  // tömör leírás a szomszéd udvarához (szinkronnal megy át): egy karakter növényenként
  const encode = list => list.slice(-800).map(p => String.fromCharCode(0x30 + Math.min(3, p.type) * 32 + p.st * 4 + p.th)).join('');
  const decode = s => [...String(s || '')].slice(0, 800).map(ch => { const v = ch.charCodeAt(0) - 0x30; return v < 0 || v > 127 ? null : { type: v >> 5, st: (v >> 2) & 7, th: v & 3, id: '' }; }).filter(p => p && p.st >= 1 && p.type < 4);

  /* ---------- elrendezés és rajzolás ---------- */
  function layout(Y, n) {
    const [b0] = Y.beds, bw = b0[2] - b0[0], bl = b0[3] - b0[1];
    let s = .46; const cap = s => Y.beds.length * Math.floor((bw - .1) / s) * Math.floor((bl - .1) / s);
    while (s > .25 && cap(s) < n) s -= .01;
    const cols = Math.max(1, Math.floor((bw - .1) / s)), rows = Math.floor((bl - .1) / s), slots = [];
    // legrégebbi hátul (északon), a legújabbak elöl, az ajtó felé; ágyásonként sorban
    for (let r = 0; r < rows; r++) for (const b of Y.beds) for (let c = 0; c < cols; c++) slots.push({ x: b[0] + (bw - (cols - 1) * s) / 2 + c * s, z: b[1] + .05 + s / 2 + r * s });
    return { slots: slots.slice(0, Math.max(n, 0)), s, cap: slots.length };
  }
  function draw(Y) {
    if (Y.im) { for (const m of Object.values(Y.im)) { Y.g.remove(m); m.dispose(); } }
    const list = Y.plants, L = layout(Y, list.length), show = list.slice(-L.cap), k = Math.min(1.15, Math.max(.62, L.s / .4));
    Y.slots = L.slots; Y.shown = show;
    const cnt = { leaf: 0, stem: 0, bud: 0, h0: 0, h1: 0, h2: 0, h3: 0, h4: 0 }, N = show.length;
    const im = Y.im = {
      leaf: new THREE.InstancedMesh(G.leaf, MT.leaf, N || 1), stem: new THREE.InstancedMesh(G.stem, MT.stem, 3 * N || 1), bud: new THREE.InstancedMesh(G.bud, MT.bud, N || 1),
      h0: new THREE.InstancedMesh(G.h0, MT.head, 3 * N || 1), h1: new THREE.InstancedMesh(G.h1, MT.head, 3 * N || 1), h2: new THREE.InstancedMesh(G.h2, MT.head, 3 * N || 1), h3: new THREE.InstancedMesh(G.h3, MT.head, 3 * N || 1), h4: new THREE.InstancedMesh(G.h4, MT.head, 3 * N || 1),
    };
    const put = (key, x, y, z, rx, ry, rz, sc, col) => { _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(sc, sc, sc)); const i = cnt[key]++; im[key].setMatrixAt(i, _m); im[key].setColorAt(i, col); };
    show.forEach((p, i) => {
      const sl = L.slots[i], ry = hash(p.id + i) * Math.PI * 2, st = p.st, th = p.th, y0 = .12;
      const leafS = [0, .45, .6, .75, .85, .95, 1.02, 1.1][st] * k * (th === 3 ? .75 : 1);
      _c.copy(GREEN).lerp(th === 0 ? GREEN : th === 1 ? YGREEN : th === 2 ? OLIVE : BROWN, 1).offsetHSL((hash(p.id) - .5) * .04, 0, (hash(p.id + 'l') - .5) * .06);
      put('leaf', sl.x, y0, sl.z, th >= 2 ? .25 : 0, ry, 0, leafS, _c);
      const stemH = [0, .03, .1, .22, .32, .4, .46, .52][st] * k * (th === 3 ? .7 : 1), droop = [0, .18, .55, .9][th];
      _c.copy(th >= 2 ? OLIVE : GREEN); if (th === 3) _c.copy(BROWN);
      _e.set(droop, ry, 0, 'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(sl.x, y0, sl.z), _q, _s.set(k, stemH, k)); im.stem.setMatrixAt(cnt.stem, _m); im.stem.setColorAt(cnt.stem++, _c);
      _v.set(0, stemH, 0).applyQuaternion(_q); const tx = sl.x + _v.x, ty = y0 + _v.y, tz = sl.z + _v.z;
      if (th === 3 || st < 3) return;
      const T = TYPES[p.type], fc = _c.set(T.cols[Math.floor(hash(p.id + 'c') * T.cols.length)]);
      if (th === 2) fc.lerp(BROWN, .45); else if (th === 1) fc.offsetHSL(0, -.15, .05);
      if (st <= 4) { const bc = fc.clone().lerp(GREEN, .55); put('bud', tx, ty, tz, droop, ry, 0, k * (st === 3 ? .75 : 1), bc); return; }
      const hs = k * [0, 0, 0, 0, 0, 1, 1.15, 1.3][st] * (th === 2 ? .8 : 1), key = 'h' + p.type;
      put(key, tx, ty, tz, droop * 1.2, ry, 0, hs, fc);
      for (let e = 0; e < (st === 6 ? 1 : st === 7 ? 2 : 0); e++) {   // bokrosodik: oldalvirágok
        const a = ry + 2.1 + e * 2.1, eh = stemH * (.62 + e * .12);
        _e.set(droop + .3, a, 0, 'YXZ'); _q.setFromEuler(_e); _m.compose(_p.set(sl.x, y0, sl.z), _q, _s.set(k * .8, eh, k * .8)); im.stem.setMatrixAt(cnt.stem, _m); im.stem.setColorAt(cnt.stem++, GREEN);
        _v.set(0, eh, 0).applyQuaternion(_q); put(key, sl.x + _v.x, y0 + _v.y, sl.z + _v.z, droop + .3, a, 0, hs * .78, fc);
      }
    });
    for (const [key, m] of Object.entries(im)) { m.count = cnt[key]; if (m.instanceMatrix) m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.castShadow = key !== 'leaf'; m.receiveShadow = true; m.frustumCulled = false; Y.g.add(m); }
    board(Y);
  }
  const counts = list => { const c = { bloom: 0, grow: 0, thirsty: 0, dry: 0 }; for (const p of list) { if (p.th === 3) c.dry++; else if (p.th >= 1) c.thirsty++; else if (p.st >= 5) c.bloom++; else c.grow++; } return c; };
  function board(Y) {
    const B = Y.board; if (!B) return; const g = B.c.getContext('2d'), c = counts(Y.plants);
    g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#e8d6b0'; g.fillRect(10, 10, 492, 236);
    g.fillStyle = '#3a2a1a'; g.font = 'bold 40px Georgia, serif'; g.textAlign = 'center';
    g.fillText(Y.k === 0 ? 'Szókert' : (ctx.nbName() + ' kertje'), 256, 58);
    g.font = '30px Georgia, serif';
    g.fillText(`🌸 ${c.bloom}   🌿 ${c.grow}`, 256, 118); g.fillText(`💧 ${c.thirsty}   🍂 ${c.dry}`, 256, 166);
    g.font = '22px Georgia, serif'; g.fillStyle = '#6a5034'; g.fillText(Y.plants.length ? `${Y.plants.length} szó nő itt` : 'még üres', 256, 214);
    B.t.needsUpdate = true;
  }

  /* ---------- frissítés ---------- */
  let busy = false, lastOwn = 0;
  async function refreshOwn() {
    if (busy) return; busy = true;
    try {
      const Y = YS[0]; Y.plants = await collect(); draw(Y); lastOwn = performance.now();
      const L = ctx.learn(); if (L) { const cd = L.cd(), enc = encode(Y.plants); if (cd._szk !== enc) { cd._szk = enc; L.saveCD(); } }
    } finally { busy = false; }
  }
  let nbSig = null;
  function refreshNeighbour() {
    const Y = YS[1]; if (!Y) return; const nb = ctx.neighbour(), s = (nb && nb.szk) || '';
    if (s === nbSig && Y.im) return; nbSig = s; Y.plants = decode(s).map((p, i) => ({ ...p, id: 'n' + i })); draw(Y);
  }

  /* ---------- kölcsönhatás: melyik növénynél állsz ---------- */
  const inYard = (me, k) => { const Y = YS[k]; return Y && me.x > Y.ix0 && me.x < Y.ix1 && me.z > Y.yz0 && me.z < Y.yz1 + .05; };
  const whichYard = me => YS.findIndex((Y, k) => inYard(me, k));
  function nearPlant(me, Y) {
    let best = -1, bd = .8; (Y.shown || []).forEach((p, i) => { const s = Y.slots[i]; if (!s) return; const d = Math.hypot(s.x - me.x, s.z - me.z); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  const nearBoard = (me, Y) => Y.board && Math.hypot(Y.board.x - me.x, Y.board.z - me.z) < 1.5;
  const stateText = p => p.th ? `${THIRST[p.th]}${p.th < 3 ? ' 💧' : ' 🍂'}` : p.st >= 5 ? 'virágzik 🌸' : p.st >= 3 ? 'bimbózik' : 'csírázik 🌱';

  /* ---------- panel: kártya, öntözés (kvíz), locsolókör ---------- */
  let cur = null;   // { mode: 'card'|'quiz'|'round'|'board', p, opts, queue, i, ok, n }
  function close() { el.classList.remove('on'); cur = null; }
  function open(html) { el.innerHTML = `<button class="x">✕</button>${html}`; el.classList.add('on'); el.querySelector('.x').onclick = close; }
  const daysTo = p => p.due ? dayDiff(dstr(0), p.due) : 0;
  function card(p) {
    cur = { mode: 'card', p };
    open(`<span class="tag">${TYPES[p.type].icon} ${TYPES[p.type].name} · ${stateText(p)}</span><h2>${esc(p.en)} <button data-z="say">🔊</button></h2><p class="hu">${esc(p.hu)}</p>
      ${p.sen ? `<p class="en">${esc(p.sen)} <button data-z="sen">🔊</button></p><p class="pi">${esc(p.shu)}</p>` : ''}
      <p class="pi">${p.src === 's' ? 'Szólétra-szó' : 'A kertben találtad'} · ${p.st}. szakasz a 7-ből${p.th ? '' : ` · legközelebb ${daysTo(p) <= 0 ? 'ma' : daysTo(p) + ' nap múlva'} kell megöntözni`}</p>`);
    el.onclick = clickZ;
  }
  function optionsFor(p) {
    const pool = YS[0].plants.filter(x => x.en.toLowerCase() !== p.en.toLowerCase()), same = pool.filter(x => x.type === p.type), src = same.length >= 3 ? same : pool;
    const others = [...new Set(shuffle(src.map(x => x.en)))].slice(0, 3);
    if (others.length < 3 && mainWords) for (const w of shuffle([...mainWords.values()]).slice(0, 10)) if (others.length < 3 && w.en.toLowerCase() !== p.en.toLowerCase() && !others.includes(w.en)) others.push(w.en);
    return shuffle([p.en, ...others]);
  }
  function quiz(p, round) {
    const opts = optionsFor(p);
    cur = { ...(round || {}), mode: round ? 'round' : 'quiz', p, opts, answered: false };
    const head = round ? `<span class="tag">💧 Locsolókör · ${round.i + 1} / ${round.queue.length}</span>` : `<span class="tag">💧 ${esc(stateText(p))}</span>`;
    open(`${head}<h3>Mi ez angolul?</h3><div class="big">${esc(p.hu.split(',')[0])}</div><div class="qo">${opts.map((o, i) => `<button data-o="${i}">${esc(o)}</button>`).join('')}</div><div class="res"></div>`);
    el.onclick = clickZ;
  }
  function answer(i) {
    if (!cur || cur.answered) return; cur.answered = true;
    const p = cur.p, ok = cur.opts[i] === p.en;
    el.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; if (cur.opts[+b.dataset.o] === p.en) b.classList.add('ok'); else if (+b.dataset.o === i) b.classList.add('bad'); });
    const gain = water(p, ok);
    ctx.say(p.en, .9);
    const res = el.querySelector('.res');
    res.innerHTML = ok ? `<p class="good">✓ Megöntözted! ${gain.mastered ? '🌸 Kivirágzott, ez a szó megszilárdult.' : ''}</p>` : `<p class="bad">✗ Ez „${esc(p.en)}” volt. A növény holnap újra szomjas lesz.</p>`;
    if (cur.mode === 'round') { cur.ok = (cur.ok || 0) + (ok ? 1 : 0); cur.n = (cur.n || 0) + 1; res.innerHTML += `<div class="row2"><button data-z="next" class="pri">${cur.i + 1 < cur.queue.length ? 'Tovább ⏎' : 'Befejezés'}</button></div>`; }
  }
  // az öntözés = ismétlés: ugyanúgy lépteti a dobozt, mint a Szólétra (Szólétra-szó) vagy a kert kvíze (kertszó)
  function water(p, ok) {
    let mastered = false;
    if (p.src === 's') {
      const S = ctx.readS(); const w = S && S.words && S.words[p.id]; if (!w) return {};
      if (ok) { w.box = Math.min(7, w.box + 1); w.due = dstr(INT_S[w.box]); w.ok = (w.ok || 0) + 1; mastered = w.box === MASTERED; const t = dstr(0); S.log ||= {}; S.log[t] ||= { points: 0, newWords: 0, reviews: 0, sentences: 0, shades: 0, done: false }; S.log[t].reviews++; }
      else { w.box = 1; w.due = dstr(1); w.bad = (w.bad || 0) + 1; }
      localStorage.setItem('szoletra-v1', JSON.stringify(S)); p.box = w.box; p.due = w.due;
      if (ok) ctx.addPts(3 + (mastered ? 15 : 0), `💧 Megöntözted: ${p.en}`, mastered ? '+18 pont · kivirágzott, megszilárdult' : '+3 pont · ismétlés a Szókertben');
    } else {
      const L = ctx.learn(); L.review(p.id, ok); const r = L.rv()[p.id]; if (r) { p.box = r.box; p.due = r.due; }
      if (ok) ctx.addPts(3, `💧 Megöntözted: ${p.en}`, '+3 pont · ismétlés a Szókertben');
    }
    p.st = stageOf(p); p.th = thirstOf(p); draw(YS[0]); splash(p);
    const L = ctx.learn(); if (L) { const cd = L.cd(), enc = encode(YS[0].plants); if (cd._szk !== enc) { cd._szk = enc; L.saveCD(); } }
    return { mastered };
  }
  function boardPanel(k) {
    const Y = YS[k], c = counts(Y.plants);
    if (k !== 0) { cur = { mode: 'board' }; open(`<span class="tag">🌿 ${esc(ctx.nbName())} kertje</span><h2>${esc(ctx.nbName())} Szókertje</h2><p class="pi">Itt az ő szavai nőnek: minden növény egy megtanult szó.</p><div class="st"><span>🌸 ${c.bloom}<small>virágzik</small></span><span>🌿 ${c.grow}<small>nő</small></span><span>💧 ${c.thirsty}<small>szomjas</small></span><span>🍂 ${c.dry}<small>kiszáradt</small></span></div>${Y.plants.length ? '' : '<p class="pi">Még nem látszik semmi: a kertje akkor jelenik meg, amikor legközelebb megnyitja a kertet.</p>'}`); el.onclick = clickZ; return; }
    const due = Y.plants.filter(p => p.th >= 1).sort((a, b) => b.th - a.th || (a.due < b.due ? -1 : 1));
    cur = { mode: 'board' };
    open(`<span class="tag">🌿 A Szókerted</span><h2>Szókert</h2><p class="pi">Minden megtanult szavad egy növény. Ha időben ismétled, nő és kivirágzik; ha elhanyagolod, hervadni kezd. Az öntözés ismétlés: ugyanúgy számít, mint a Szólétrában.</p>
      <div class="st"><span>🌸 ${c.bloom}<small>virágzik</small></span><span>🌿 ${c.grow}<small>nő</small></span><span>💧 ${c.thirsty}<small>szomjas</small></span><span>🍂 ${c.dry}<small>kiszáradt</small></span></div>
      <p class="pi">${TYPES.map(t => `${t.icon} ${t.name}`).join(' · ')}: A2, B1, B2 szavak, a kertben talált szavak és Ur szavai.</p>
      ${due.length ? `<div class="row2"><button data-z="round" class="pri">💧 Locsolókör (${Math.min(due.length, 20)} szomjas növény)</button></div>${due.length > 20 ? `<p class="pi">Egyszerre legfeljebb 20; utána indíthatsz újat.</p>` : ''}` : '<p class="good">✓ Ma minden növény meg van öntözve.</p>'}
      ${due.length ? `<h3>A legszomjasabbak</h3><div class="fw">${due.slice(0, 12).map(p => `<span class="m">${TYPES[p.type].icon} ${esc(p.hu.split(',')[0])} <small>${THIRST[p.th]}</small></span>`).join('')}</div>` : ''}`);
    el.onclick = clickZ;
  }
  function clickZ(e) {
    const b = e.target.closest('button'); if (!b || !cur) return;
    if (b.dataset.o !== undefined) { answer(+b.dataset.o); return; }
    const z = b.dataset.z;
    if (z === 'say') ctx.say(cur.p.en, .9);
    if (z === 'sen') ctx.say(cur.p.sen, .88);
    if (z === 'round') { const q2 = YS[0].plants.filter(p => p.th >= 1).sort((a, b) => b.th - a.th || (a.due < b.due ? -1 : 1)).slice(0, 20); if (q2.length) quiz(q2[0], { queue: q2, i: 0, ok: 0, n: 0 }); }
    if (z === 'next' && cur.mode === 'round') {
      const R = { queue: cur.queue, i: cur.i + 1, ok: cur.ok, n: cur.n };
      if (R.i < R.queue.length) quiz(R.queue[R.i], R);
      else { cur = { mode: 'board' }; open(`<span class="tag">💧 Locsolókör vége</span><h2>${R.ok === R.n ? '🌸 Minden növény felfrissült!' : 'Kész a locsolás'}</h2><p class="pi">${R.ok} / ${R.n} szót tudtál. ${R.ok < R.n ? 'A tévesztett növények holnap újra szomjasak lesznek.' : ''}</p><div class="row2"><button data-z="board" class="pri">Vissza a táblához</button></div>`); el.onclick = clickZ; }
    }
    if (z === 'board') boardPanel(0);
  }

  /* ---------- víz-effekt ---------- */
  const dropG = new THREE.SphereGeometry(.018, 5, 4), dropM = new THREE.MeshBasicMaterial({ color: '#9ad8ff', transparent: true, opacity: .85 });
  const drops = [];
  function splash(p) {
    const Y = YS[0], i = Y.shown.indexOf(p), s = Y.slots[i]; if (!s) return;
    for (let n = 0; n < 18; n++) { const d = new THREE.Mesh(dropG, dropM); d.position.set(s.x + (Math.random() - .5) * .25, .9 + Math.random() * .35, s.z + (Math.random() - .5) * .25); d.userData.v = -1.2 - Math.random(); Y.fx.add(d); drops.push(d); }
  }

  YS.forEach(buildYard);
  return {
    root,
    async init() { await refreshOwn(); refreshNeighbour(); },
    refresh: refreshOwn,
    which: whichYard,
    zone(me) { const k = whichYard(me); if (k < 0) return null; const c = counts(YS[k].plants); return k === 0 ? ['A Szókerted', `🌸 ${c.bloom} · 🌿 ${c.grow} · 💧 ${c.thirsty} · 🍂 ${c.dry}`] : [`${ctx.nbName()} kertje`, 'az ő szavai nőnek itt']; },
    blocked(x, z) { for (const Y of YS) if (Y.col) for (const c of Y.col) if (x > c[0] - .2 && x < c[2] + .2 && z > c[1] - .2 && z < c[3] + .2) return true; return false; },
    clampCam(me, p, ty) {   // az udvar falain belül marad a kamera (fölötte szabad az ég)
      const k = whichYard(me); if (k < 0) return false; const Y = YS[k], m = .25, dx = p.x - me.x, dz = p.z - me.z; let t = 1;
      if (dx > 0) t = Math.min(t, (Y.ix1 - m - me.x) / dx); else if (dx < 0) t = Math.min(t, (Y.ix0 + m - me.x) / dx);
      if (dz > 0) t = Math.min(t, (Y.yz1 - m - me.z) / dz); else if (dz < 0) t = Math.min(t, (Y.yz0 + m - me.z) / dz);
      t = Math.max(0, t); const dy = p.y - ty; if (t < 1) { p.x = me.x + dx * t; p.z = me.z + dz * t; p.y = ty + dy * Math.max(t, .5) + (1 - t) * 1.2; } return true;
    },
    hint(me) {
      const k = whichYard(me); if (k < 0) return null; const Y = YS[k];
      if (nearBoard(me, Y)) return k === 0 ? 'E: a Szókert táblája · locsolókör' : `E: ${ctx.nbName()} kertje`;
      if (k !== 0) { const i = nearPlant(me, Y); return i >= 0 ? `${TYPES[Y.shown[i].type].icon} ${ctx.nbName()} egyik szava · ${stateText(Y.shown[i])}` : null; }
      const i = nearPlant(me, Y); if (i < 0) return null; const p = Y.shown[i];
      return `${TYPES[p.type].icon} ${p.en} · ${stateText(p)} · E: ${p.th ? 'öntözés' : 'megnézed'}`;
    },
    interact(me) {
      const k = whichYard(me); if (k < 0) return false; const Y = YS[k];
      if (nearBoard(me, Y)) { boardPanel(k); return true; }
      if (k !== 0) return false;
      const i = nearPlant(me, Y); if (i < 0) return false; const p = Y.shown[i];
      if (p.th) quiz(p); else card(p);
      return true;
    },
    isOpen: () => el.classList.contains('on'), close,
    update(t, dt, me) {
      for (const Y of YS) { const near = Math.abs(me.x - (Y.ix0 + Y.ix1) / 2) < 32 && me.z > 100 && me.z < 190; if (Y.g) Y.g.visible = near; }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.userData.v -= 6 * dt; d.position.y += d.userData.v * dt; if (d.position.y < .14) { d.parent && d.parent.remove(d); drops.splice(i, 1); } }
      const k = whichYard(me);
      if (k === 0 && performance.now() - lastOwn > 60000 && !el.classList.contains('on')) refreshOwn();   // pl. közben a Szólétrában ismételtél
      if (k === 1 || (Math.abs(me.x - (YS[1] ? YS[1].ix0 : 0)) < 20)) refreshNeighbour();
      if (el.classList.contains('on') && k < 0 && cur && cur.mode !== 'board') close();
    },
  };
}
