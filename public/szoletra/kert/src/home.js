// A saját ház és a szomszéd (Kata) háza a piac fölötti házsorban: berendezés szavakból, rangfal, vendégkönyv.
// A héjat (falak, ajtó, ablakok) a city.js építi; itt jön a belső: padló, falfestés, mennyezet, a megvett bútorok,
// a rangjelvények fala, a névtábla az ajtó fölött. Az adat a kert-beszelgetes._haz alatt van (szinkronizálva),
// a szomszédé a szoletra-api /hazak végpontjáról jön (helyben egy teszt-szomszéd).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CITY_MAP } from './city.js';
import { P } from './world.js';
import { TEX } from './mats.js';
import { GARDEN_WORDS } from './words.js';
import { DAYS } from './daysdata.js';
import { BAND } from './zigg.js';
import { urBoardTexture } from './ur.js';
import { HOME_ITEMS, HOME_BY, SHEKEL_PER, GUEST } from './homedata.js';
import { emblem, TIERS, STEPS } from '../../emblems.js';

const RT = Array.from({ length: STEPS }, (_, n) => 150 * n + 11 * n * (n - 1));
const rankOf = p => { let n = 0; while (n < STEPS - 1 && RT[n + 1] <= p) n++; return { t: Math.floor(n / 5), d: n % 5 + 1, n }; };
const ctex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.userData.canvas = c; return t; };
const std = o => new THREE.MeshStandardMaterial({ roughness: .85, ...o });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function buildHomes(M, q, ctx) {
  const root = new THREE.Group(), HS = CITY_MAP.homes;
  /* ---------- anyagok ---------- */
  const MT = {
    wood: M.wood, dark: M.dark, gold: M.gold, bronze: M.bronze, terra: M.terracotta, glaze: M.glaze, marble: M.marble, lamp: M.lamp, palm: M.palmBark,
    clay: std({ color: '#c49a6a', roughness: .95 }), straw: std({ color: '#d9b65c', roughness: .9 }), wicker: std({ color: '#b98a4a', roughness: .95 }),
    cloth1: std({ color: '#9a2a32' }), cloth2: std({ color: '#2a4a8a' }), cloth3: std({ color: '#d8a83a' }), cloth4: std({ color: '#2f6a46' }),
    leaf: std({ color: '#4c7a32', roughness: .7, side: THREE.DoubleSide }), petalR: std({ color: '#d8325a', roughness: .6 }), petalY: std({ color: '#f2c030', roughness: .6 }), petalW: std({ color: '#f4eee0', roughness: .6 }),
    fruitO: std({ color: '#e8741c', roughness: .5 }), fruitR: std({ color: '#b8222a', roughness: .5 }), fruitP: std({ color: '#5a2a5a', roughness: .5 }),
    iron: std({ color: '#3a3a3e', metalness: .7, roughness: .45 }), pearl: std({ color: '#f6f2ea', metalness: .25, roughness: .12 }), nacre: std({ color: '#e8dcd0', metalness: .4, roughness: .3, side: THREE.DoubleSide }),
    pigeon: std({ color: '#8a8f9a', roughness: .8 }), scroll: std({ color: '#e8d8b0', roughness: .9 }), water: M.water, ruby: std({ color: '#c0102a', metalness: .3, roughness: .2 }), emer: std({ color: '#10a060', metalness: .3, roughness: .2 }),
  };
  const floorT = TEX.pave.clone(); floorT.needsUpdate = true; floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 4);
  MT.floor = std({ color: '#d9c29a', map: floorT, roughness: .8 });
  const wallT = ctex(512, 256, (g, w, h) => {
    g.fillStyle = '#efe2c6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '120,90,50' : '255,255,255'},${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.fillStyle = '#a8553a'; g.fillRect(0, h * .72, w, h * .28);                       // terrakotta lábazat
    g.fillStyle = '#2a5aa8'; g.fillRect(0, h * .69, w, h * .03); g.fillStyle = '#e8c070'; g.fillRect(0, h * .675, w, h * .012);
    g.fillStyle = '#e8c070'; for (let x = 8; x < w; x += 32) { g.beginPath(); g.moveTo(x, h * .705); g.lineTo(x + 6, h * .697); g.lineTo(x + 12, h * .705); g.lineTo(x + 6, h * .713); g.fill(); }
  }, true);
  MT.wallIn = std({ map: wallT, roughness: .95 });
  // gyenge gépen nincsenek pontfények: a belső tér egy kis saját fényt kap, hogy éjjel se legyen koromsötét
  if (!q.lights) for (const k of ['wallIn', 'floor']) { MT[k].emissive.set('#5a4026'); MT[k].emissiveIntensity = .35; MT[k].emissiveMap = MT[k].map; }
  const beamT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#c8a870'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 2; for (let y = 0; y < h; y += 6) { g.beginPath(); g.moveTo(0, y + Math.random() * 2); g.lineTo(w, y + Math.random() * 2); g.stroke(); } g.fillStyle = '#6a4424'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 18, h); }, true);
  const starT = ctex(1024, 1024, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * .7); gr.addColorStop(0, '#1c2e66'); gr.addColorStop(1, '#0a1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,236,180,${.3 + Math.random() * .7})`; const r = Math.random() < .08 ? 3 : 1.4; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, r, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgba(232,192,112,.75)'; g.lineWidth = 2;
    for (const cs of [[[120, 200], [190, 160], [260, 190], [330, 150], [400, 210]], [[600, 120], [660, 200], [740, 180], [800, 260]], [[200, 600], [260, 680], [340, 640], [300, 560], [200, 600]], [[620, 620], [700, 560], [780, 640], [720, 720], [640, 700]], [[460, 420], [520, 470], [580, 430]]]) {
      g.beginPath(); cs.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); for (const [x, y] of cs) { g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(x, y, 5, 0, 6.3); g.fill(); } }
    g.strokeStyle = 'rgba(232,192,112,.5)'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
  });
  MT.beams = std({ map: beamT, roughness: .9 }); MT.stars = std({ map: starT, emissive: '#ffffff', emissiveMap: starT, emissiveIntensity: .55, roughness: .9 });
  const carpetT = ctex(256, 384, (g, w, h) => { g.fillStyle = '#7a1f2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c070'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#1f3a6a'; g.fillRect(34, 34, w - 68, h - 68); g.fillStyle = '#e8c070'; for (let y = 64; y < h - 50; y += 44) for (let x = 64; x < w - 50; x += 44) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); } g.fillStyle = '#c23a2a'; for (let y = 64; y < h - 50; y += 44) for (let x = 64; x < w - 50; x += 44) { g.beginPath(); g.arc(x, y, 5, 0, 6.3); g.fill(); } });
  MT.carpet = std({ map: carpetT, roughness: 1 });
  const bannerT = ctex(256, 384, (g, w, h) => { g.fillStyle = '#8a1f2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8c070'; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 60, w, 10); for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, h - 50); g.lineTo(x + 16, h); g.lineTo(x + 32, h - 50); g.fill(); } g.fillStyle = '#2a5aa8'; g.beginPath(); g.arc(w / 2, 150, 78, 0, 6.3); g.fill(); g.fillStyle = '#e8c070'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 26 : 66; g.lineTo(w / 2 + Math.cos(a) * r, 150 + Math.sin(a) * r); } g.fill(); });
  MT.banner = std({ map: bannerT, side: THREE.DoubleSide, roughness: .95 });
  const tileM = M.lion;
  const flagMs = [MT.cloth1, MT.cloth2, MT.cloth3, MT.cloth4].map(m => { const c = m.clone(); c.side = THREE.DoubleSide; return c; });
  const glowT = ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,226,150,1)'); gr.addColorStop(.35, 'rgba(255,170,60,.55)'); gr.addColorStop(1, 'rgba(255,140,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const flameT = ctex(64, 128, (g, w, h) => { const gr = g.createRadialGradient(32, 96, 4, 32, 80, 60); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(.3, 'rgba(255,190,70,.9)'); gr.addColorStop(.7, 'rgba(230,90,20,.4)'); gr.addColorStop(1, 'rgba(200,40,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(32, 2); g.bezierCurveTo(62, 60, 60, 120, 32, 124); g.bezierCurveTo(4, 120, 2, 60, 32, 2); g.fill(); });

  /* ---------- házak állapota ---------- */
  // H[0] a tiéd, H[1] a szomszédé
  const H = HS.map((h, k) => ({ k, ...h, W: h.ix1 - h.ix0, D: h.iz1 - h.iz0, g: null, dyn: [], col: [], lights: [], tabletGlow: null, plate: null, door: null }));
  let learn = null, neighbour = null, myRankFn = () => ({ t: 0, d: 1 }), towerFn = () => 0, sealFn = () => false, histFn = () => [];
  const D0 = () => { const c = learn ? learn.cd() : {}; return (c._haz ||= { name: '', items: {}, spent: 0 }); };
  const items = k => (k === 0 ? D0().items : (neighbour && neighbour.haz && neighbour.haz.items) || {});

  /* ---------- közös: belső tér egy házhoz ---------- */
  function buildHouse(h) {
    if (h.g) { root.remove(h.g); h.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    for (let i = ctx.TRIG.length - 1; i >= 0; i--) if (ctx.TRIG[i].home === h.k) ctx.TRIG.splice(i, 1);
    for (let i = P.benches.length - 1; i >= 0; i--) if (P.benches[i].home === h.k) P.benches.splice(i, 1);
    const g = new THREE.Group(); h.g = g; h.dyn = []; h.col = []; h.lights = []; h.tabletGlow = null;
    const geos = {}, W = h.W, D = h.D, ch = h.ch;
    const X = u => h.ix0 + u, Z = v => h.iz1 - v;
    const add = (k, geo) => { (geos[k] ||= []).push(geo); return geo; };
    const bx = (k, u0, y0, v0, u1, y1, v1) => { const geo = new THREE.BoxGeometry(Math.abs(u1 - u0), Math.abs(y1 - y0), Math.abs(v1 - v0)); geo.translate(X((u0 + u1) / 2), (y0 + y1) / 2, Z((v0 + v1) / 2)); return add(k, geo); };
    const cy = (k, u, y0, v, r0, r1, hh, seg = 14) => { const geo = new THREE.CylinderGeometry(r1, r0, hh, seg); geo.translate(X(u), y0 + hh / 2, Z(v)); return add(k, geo); };
    const lathe = (k, pts, u, y, v, s = 1, seg = 18) => { const geo = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a * s, b * s)), seg); geo.translate(X(u), y, Z(v)); return add(k, geo); };
    const sph = (k, u, y, v, r, sx = 1, sy = 1, sz = 1, seg = 12) => { const geo = new THREE.SphereGeometry(r, seg, Math.max(6, seg * .7 | 0)); geo.scale(sx, sy, sz); geo.translate(X(u), y, Z(v)); return add(k, geo); };
    const put = (k, geo, u, y, v, ry = 0, rx = 0, rz = 0) => { if (rz) geo.rotateZ(rz); if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); geo.translate(X(u), y, Z(v)); return add(k, geo); };
    const circ = (u, v, r) => h.col.push(['c', X(u), Z(v), r]);
    const rect = (u0, v0, u1, v1) => h.col.push(['r', Math.min(X(u0), X(u1)) - .2, Math.min(Z(v0), Z(v1)) - .2, Math.max(X(u0), X(u1)) + .2, Math.max(Z(v0), Z(v1)) + .2]);
    const trig = (w, u, v, r = 2.2) => ctx.TRIG.push({ w, x: X(u), z: Z(v), r, y: 0, home: h.k });
    const bench = (u, v, ang) => P.benches.push({ x: X(u), z: Z(v), y: 0, ry: ang + Math.PI, home: h.k });
    const light = (u, y, v, kind) => h.lights.push({ x: X(u), y, z: Z(v), kind });
    const own = items(h.k), has = w => own[w] === 1;
    const mid = W / 2, ROT_L = Math.PI / 2;   // a bal falnál +x felé néz

    /* padló, falak belül, mennyezet */
    { const fg = new THREE.PlaneGeometry(W, D); fg.rotateX(-Math.PI / 2); put('floor', fg, mid, .012, D / 2); }
    { const wg = (len, u, v, ry) => { const geo = new THREE.PlaneGeometry(len, ch); geo.attributes.uv.array.forEach((a, i, arr) => { if (i % 2 === 0) arr[i] = a * len / 3.2; }); put('wallIn', geo, u, ch / 2, v, ry); };
      wg(D, .012, D / 2, ROT_L); wg(D, W - .012, D / 2, -ROT_L);
      // hátsó fal: a bal sarokban ajtó a Szókertbe (udvar)
      { const a0 = h.yd0 - h.ix0, a1 = h.yd1 - h.ix0, dh = h.ydh;
        for (const [u0, u1, y0, y1] of [[0, a0, 0, ch], [a0, a1, dh, ch], [a1, W, 0, ch]]) {
          const geo = new THREE.PlaneGeometry(u1 - u0, y1 - y0), uv = geo.attributes.uv.array, pa = geo.attributes.position;
          for (let i = 0; i < pa.count; i++) { uv[i * 2] = (u0 + (pa.getX(i) + (u1 - u0) / 2)) / 3.2; uv[i * 2 + 1] = 1 - (ch - (y0 + pa.getY(i) + (y1 - y0) / 2)) / ch; }
          put('wallIn', geo, (u0 + u1) / 2, (y0 + y1) / 2, D - .012, 0);
        }
        bx('wood', a0 - .1, dh, D - .06, a1 + .1, dh + .14, D); bx('wood', a0 - .1, 0, D - .06, a0, dh, D); bx('wood', a1, 0, D - .06, a1 + .1, dh, D); }
      // a homlokzat belső oldala: darabokból, az ajtó és a két ablak körül (a lábazat-sáv a helyén marad)
      const dw = h.dw, wl = (mid - dw) / 2, wr = (mid + dw + W) / 2;
      for (const [u0, u1, y0, y1] of [[0, wl - .5, 0, ch], [wl - .5, wl + .5, 0, 1.25], [wl - .5, wl + .5, 2.15, ch], [wl + .5, mid - dw, 0, ch], [mid - dw, mid + dw, 2.55, ch], [mid + dw, wr - .5, 0, ch], [wr - .5, wr + .5, 0, 1.25], [wr - .5, wr + .5, 2.15, ch], [wr + .5, W, 0, ch]]) {
        const geo = new THREE.PlaneGeometry(u1 - u0, y1 - y0), uv = geo.attributes.uv.array, pa = geo.attributes.position;
        for (let i = 0; i < pa.count; i++) { uv[i * 2] = (u0 + (pa.getX(i) + (u1 - u0) / 2)) / 3.2; uv[i * 2 + 1] = 1 - (ch - (y0 + pa.getY(i) + (y1 - y0) / 2)) / ch; }
        put('wallIn', geo, (u0 + u1) / 2, (y0 + y1) / 2, .012, Math.PI);
      } }
    { const cg = new THREE.PlaneGeometry(W, D); cg.rotateX(Math.PI / 2); put(has('constellation') ? 'stars' : 'beams', cg, mid, ch - .012, D / 2); }
    for (let v = 1.2; v < D; v += 2.4) bx('wood', 0, ch - .2, v - .1, W, ch - .01, v + .1);   // gerendák

    /* alap: asztal, két zsámoly, mécses a falon */
    bx('wood', mid - .85, .72, 5.75, mid + .85, .8, 6.65);
    for (const [a, b] of [[-.75, 5.85], [.75, 5.85], [-.75, 6.55], [.75, 6.55]]) bx('wood', mid + a - .05, 0, b - .05, mid + a + .05, .72, b + .05);
    rect(mid - .85, 5.75, mid + .85, 6.65);
    for (const s of [-1, 1]) { cy('wood', mid + s * 1.3, 0, 6.2, .16, .14, .42, 10); cy('cloth' + (s < 0 ? 1 : 2), mid + s * 1.3, .42, 6.2, .22, .22, .07, 14); bench(mid + s * 1.38, 6.2, s < 0 ? ROT_L : -ROT_L); }
    bx('wood', 0, 1.78, 2.15, .22, 1.84, 2.55); { const lg = lathe('clay', [[0, 0], [.07, 0], [.09, .03], [.05, .06], [0, .06]], .12, 1.84, 2.35); } sph('lamp', .12, 1.93, 2.35, .035, 1, 1.6, 1, 8);
    light(.25, 1.95, 2.35, 'lamp');

    /* bútorok */
    if (has('rug')) { const rg = new THREE.PlaneGeometry(3.2, 4.4); rg.rotateX(-Math.PI / 2); put('carpet', rg, mid, .022, 6.2); trig('rug', mid + 1.2, 4.6); }
    if (has('bench')) {
      bx('wood', .08, .4, 3.2, .62, .48, 5.4); for (const v of [3.3, 4.3, 5.3]) bx('wood', .12, 0, v - .05, .58, .4, v + .05); bx('wood', .02, .48, 3.2, .1, 1.05, 5.4);
      bx('cloth1', .12, .48, 3.3, .58, .56, 4.25); bx('cloth2', .12, .48, 4.35, .58, .56, 5.3);
      rect(.08, 3.2, .62, 5.4); bench(.48, 3.8, ROT_L); bench(.48, 4.85, ROT_L); trig('bench', 1.3, 4.3);
    }
    if (has('bookshelf')) {
      const u0 = W - .42, u1 = W - .04; bx('wood', u0, 0, 7.2, u1, .06, 9.6); bx('wood', u0, 2.3, 7.2, u1, 2.36, 9.6); bx('wood', u0, 0, 7.2, u1, 2.36, 7.26); bx('wood', u0, 0, 9.54, u1, 2.36, 9.6);
      for (let r = 0; r < 4; r++) { const y = .06 + r * .56; bx('wood', u0, y + .5, 7.2, u1, y + .54, 9.6);
        for (let v = 7.36; v < 9.48; v += .2) { if ((r * 7 + v * 10 | 0) % 5 === 0) continue; if (r % 2) { const sg = new THREE.CylinderGeometry(.05, .05, .3, 8); sg.rotateZ(Math.PI / 2); put('scroll', sg, W - .24, y + .06, v); } else bx('clay', W - .36, y, v - .07, W - .14, y + .3 + ((v * 13 | 0) % 3) * .03, v + .07); } }
      rect(u0, 7.2, u1, 9.6); trig('bookshelf', W - 1.2, 8.4);
    }
    if (has('ink')) {
      bx('wood', W - .8, .5, 4.6, W - .1, .56, 5.8); for (const [a, b] of [[W - .75, 4.65], [W - .15, 4.65], [W - .75, 5.75], [W - .15, 5.75]]) bx('wood', a - .03, 0, b - .03, a + .03, .5, b + .03);
      cy('dark', W - .3, .56, 4.85, .05, .04, .07, 10); { const pg = new THREE.CylinderGeometry(.008, .008, .32, 6); put('straw', pg, W - .3, .7, 4.85, 0, .35, .25); }
      bx('clay', W - .62, .56, 5.15, W - .28, .6, 5.5); bx('cloth3', W - 1.35, 0, 4.85, W - .9, .12, 5.55);
      rect(W - .8, 4.6, W - .1, 5.8); trig('ink', W - 1.4, 5.2);
    }
    if (has('lantern')) {
      cy('iron', mid, 2.55, 6.2, .012, .012, ch - 2.55, 6);
      cy('bronze', mid, 2.18, 6.2, .16, .12, .05, 10); cy('bronze', mid, 2.5, 6.2, .07, .14, .06, 10);
      for (let a = 0; a < 6; a++) { const t = a / 6 * Math.PI * 2; cy('bronze', mid + Math.cos(t) * .14, 2.22, 6.2 + Math.sin(t) * .14, .012, .012, .3, 4); }
      sph('lamp', mid, 2.36, 6.2, .1, 1, 1.4, 1); light(mid, 2.3, 6.2, 'lantern'); trig('lantern', mid, 4.8, 2.4);
    }
    if (has('oven')) {
      const ou = W - .78, ov = 2.5; cy('clay', ou, 0, ov, .7, .68, .3, 20);
      { const dg = new THREE.SphereGeometry(.68, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2); put('clay', dg, ou, .3, ov); }
      { const mg = new THREE.CircleGeometry(.22, 16, 0, Math.PI); put('dark', mg, ou - .6, .32, ov, -Math.PI / 2 + .25); }
      cy('clay', ou + .2, .85, ov - .1, .11, .09, .45, 10);
      { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#ff9a40' })); sp.position.set(X(ou - .55), .42, Z(ov)); sp.scale.setScalar(.55); g.add(sp); h.dyn.push({ kind: 'glow', o: sp, b: .55 }); }
      circ(ou, ov, .78); light(ou - .7, .6, ov, 'oven'); trig('oven', W - 1.9, 2.5);
    }
    if (has('jar')) { for (const [u, v, s] of [[.5, 6.7, 1.15], [.55, 7.55, .95]]) { lathe('terra', [[0, 0], [.2, 0], [.3, .22], [.28, .55], [.15, .68], [.16, .76], [0, .76]], u, 0, v, s); circ(u, v, .32 * s); } trig('jar', 1.3, 7.1); }
    if (has('amphora')) { for (const [u, v, s] of [[W - .5, 11.15, 1.1], [W - 1.0, 11.25, .95]]) { lathe('terra', [[0, .02], [.06, 0], [.2, .25], [.24, .55], [.17, .85], [.08, .95], [.09, 1.08], [0, 1.08]], u, .06, v, s); cy('wood', u, 0, v, .17 * s, .19 * s, .1, 12); circ(u, v, .26 * s); } trig('amphora', W - 1.3, 10.4); }
    if (has('flowerpot')) {
      for (const [u, c] of [[1.2, 'petalR'], [2.05, 'petalY']]) { const v = .5; lathe('terra', [[0, 0], [.13, 0], [.19, .3], [.21, .32], [0, .32]], u, 0, v); sph('leaf', u, .42, v, .17, 1, .6, 1); for (let i = 0; i < 6; i++) { const a = i * 1.05; sph(c, u + Math.cos(a) * .1, .5 + (i % 2) * .05, v + Math.sin(a) * .1, .045); } circ(u, v, .2); }
      trig('flowerpot', 1.6, 1.4);
    }
    if (has('palm')) {
      const u = .7, v = .75; lathe('terra', [[0, 0], [.3, 0], [.38, .5], [.42, .52], [0, .52]], u, 0, v); cy('palm', u, .5, v, .09, .07, 1.5, 8);
      for (let i = 0; i < 9; i++) { const fg = new THREE.PlaneGeometry(1.3, .32, 5, 1); fg.rotateX(-Math.PI / 2); const pa = fg.attributes.position; for (let k = 0; k < pa.count; k++) { const x = pa.getX(k) + .65; pa.setX(k, x); pa.setY(k, -x * x * .3 + (i % 2) * .08); } fg.computeVertexNormals(); put('leaf', fg, u, 2.0, v, i / 9 * Math.PI * 2); }
      circ(u, v, .42); trig('palm', 1.5, 1.5);
    }
    if (has('basket')) { const u = mid - .45, v = 6.2; lathe('wicker', [[0, 0], [.14, 0], [.2, .12], [.21, .13], [0, .13]], u, .8, v); [['fruitO', 0, 0], ['fruitR', .07, .05], ['fruitP', -.07, .04], ['fruitO', .03, -.07], ['fruitR', -.04, -.06]].forEach(([m, a, b], i) => sph(m, u + a, .94 + (i > 2 ? .04 : 0), v + b, .055)); trig('basket', mid - .6, 5.1); }
    if (has('bouquet')) { const u = mid + .45, v = 6.2; lathe('glaze', [[0, 0], [.07, 0], [.09, .12], [.05, .24], [.07, .28], [0, .28]], u, .8, v); for (let i = 0; i < 7; i++) { const a = i * .9; sph(i % 3 ? 'petalR' : 'petalW', u + Math.cos(a) * .08, 1.17 + (i % 2) * .05, v + Math.sin(a) * .08, .05); } sph('leaf', u, 1.1, v, .12, 1, .5, 1); trig('bouquet', mid + .6, 5.1); }
    if (has('scroll')) { const u = W - .45, v = 10.15; cy('wicker', u, 0, v, .2, .24, .5, 14); for (let i = 0; i < 6; i++) { const a = i * 1.1, sg = new THREE.CylinderGeometry(.04, .04, .6, 8); put('scroll', sg, u + Math.cos(a) * .1, .55, v + Math.sin(a) * .1, 0, Math.cos(a) * .2, Math.sin(a) * .2); } circ(u, v, .26); trig('scroll', W - 1.3, 9.9); }
    if (has('brazier')) {
      const u = .8, v = 8.95; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, lg = new THREE.CylinderGeometry(.02, .02, .8, 5); put('bronze', lg, u + Math.cos(a) * .14, .38, v + Math.sin(a) * .14, 0, Math.sin(a) * .25, -Math.cos(a) * .25); }
      lathe('bronze', [[0, 0], [.08, 0], [.26, .14], [.3, .2], [.28, .21], [0, .1]], u, .72, v); sph('dark', u, .86, v, .2, 1, .3, 1);
      { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.position.set(X(u), 1.12, Z(v)); sp.scale.set(.42, .62, 1); g.add(sp); h.dyn.push({ kind: 'flame', o: sp, sy: .62 }); }
      circ(u, v, .4); light(u + .2, 1.3, v, 'fire'); trig('brazier', 1.7, 8.9);
    }
    if (has('banner')) { const bg = new THREE.PlaneGeometry(1.3, 1.9); put('banner', bg, .03, 2.3, 6.3, ROT_L); cy('gold', .1, 3.25, 6.3, .02, .02, .01); { const rg = new THREE.CylinderGeometry(.025, .025, 1.5, 8); put('gold', rg, .1, 3.27, 6.3, 0, Math.PI / 2); } trig('banner', 1.2, 6.3); }
    if (has('tile')) { const tg = new THREE.PlaneGeometry(2.6, 1.3); put('tile', tg, W - .03, 2.35, 5.3, -ROT_L); bx('glaze', W - .06, 1.62, 3.95, W, 1.7, 6.65); bx('glaze', W - .06, 3.0, 3.95, W, 3.08, 6.65); trig('tile', W - 1.4, 5.3); }
    if (has('pigeon')) {
      const pu = (mid - h.dw) / 2, v = .18, pg = new THREE.Group(); pg.position.set(X(pu), 1.27, Z(v)); pg.rotation.y = Math.PI + .5;
      const body = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 8), MT.pigeon); body.scale.set(.8, .75, 1.25); body.position.y = .08; pg.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), MT.pigeon); head.position.set(0, .19, .1); pg.add(head);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(.015, .05, 6), MT.straw); beak.rotation.x = Math.PI / 2; beak.position.set(0, .18, .16); head.add(beak); beak.position.set(0, -.01, .06);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(.1, .02, .14), MT.pigeon); tail.position.set(0, .07, -.15); tail.rotation.x = -.3; pg.add(tail);
      g.add(pg); h.dyn.push({ kind: 'pigeon', o: head, t: Math.random() * 9 }); trig('pigeon', pu, 1.2, 2);
    }
    if (has('fountain')) {
      const u = mid, v = 9.3; lathe('marble', [[.62, 0], [.62, .38], [.74, .44], [.78, .4], [.78, 0]], u, 0, v, 1, 28);
      { const wg = new THREE.CircleGeometry(.63, 28); wg.rotateX(-Math.PI / 2); put('water', wg, u, .33, v); }
      cy('glaze', u, 0, v, .78, .78, .12, 28); lathe('marble', [[0, 0], [.1, 0], [.07, .5], [.25, .6], [.28, .66], [0, .58]], u, .3, v, 1, 16);
      { const wg = new THREE.CircleGeometry(.25, 16); wg.rotateX(-Math.PI / 2); put('water', wg, u, .95, v); }
      circ(u, v, .82); trig('fountain', mid + 1.3, 8.6);
    }
    if (has('umbrella')) { const u = mid + 1.3, v = .45; cy('terra', u, 0, v, .14, .16, .5, 12); for (const [a, b, c] of [[.05, .03, 'cloth2'], [-.05, -.02, 'cloth1']]) { const cg = new THREE.ConeGeometry(.07, .7, 8); put(c, cg, u + a, .85, v + b, 0, Math.PI + b * 2, -a * 2); const hg = new THREE.TorusGeometry(.045, .01, 6, 10, Math.PI); put('wood', hg, u + a, 1.25, v + b + .04); } circ(u, v, .18); trig('umbrella', mid + 1.6, 1.4); }
    if (has('sheaf')) { const u = mid - 1.3, v = .4; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .02 + (i % 5) * .02, sg = new THREE.CylinderGeometry(.008, .008, 1.0, 4); put('straw', sg, u + Math.cos(a) * r, .5, v + Math.sin(a) * r, 0, Math.sin(a) * .12, -Math.cos(a) * .12); sph('straw', u + Math.cos(a) * r * 2.4, 1.02, v + Math.sin(a) * r * 2.4, .025, 1, 2.4, 1, 6); } cy('cloth3', u, .45, v, .07, .07, .06, 10); circ(u, v, .16); trig('sheaf', mid - 1.6, 1.4); }
    if (has('bunting')) {
      const line = (a, b, n) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t, y = ch - .3 - Math.sin(t * Math.PI) * .45, fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([-.12, 0, 0, .12, 0, 0, 0, -.26, 0], 3)); fg.computeVertexNormals(); const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); fg.rotateY(ang); fg.translate(X(u), y, Z(v)); const mm = flagMs[i % 4]; (h._flags ||= new Map()).set(mm, [...(h._flags.get(mm) || []), fg]); } };
      h._flags = new Map(); line([.2, .3], [W - .2, D - .3], 16); line([W - .2, .3], [.2, D - .3], 16);
      for (const [mm, arr] of h._flags) { const m = new THREE.Mesh(mergeGeometries(arr), mm); g.add(m); } trig('bunting', mid, 3.2, 2.6);
    }
    if (has('trumpet')) { const tg = new THREE.CylinderGeometry(.018, .03, 1, 10); put('gold', tg, W - .1, 2.25, 10.75, 0, Math.PI / 2); const bg = new THREE.ConeGeometry(.12, .2, 14, 1, true); put('gold', bg, W - .1, 2.25, 11.3, 0, Math.PI / 2); trig('trumpet', W - 1.3, 10.9); }
    if (has('anchor')) {
      const u = mid + h.dw + .65, v = .05; cy('iron', u, 1.0, v, .035, .035, .95, 8);
      { const tg = new THREE.TorusGeometry(.07, .018, 6, 12); put('iron', tg, u, 2.02, v); } { const sg = new THREE.CylinderGeometry(.025, .025, .55, 8); put('iron', sg, u, 1.78, v, 0, 0, Math.PI / 2); }
      { const ag = new THREE.TorusGeometry(.3, .03, 6, 16, Math.PI); put('iron', ag, u, 1.25, v, 0, 0, Math.PI); } for (const s of [-1, 1]) { const cg = new THREE.ConeGeometry(.06, .14, 6); put('iron', cg, u + s * .3, 1.28, v, 0, 0, s * .5); }
      trig('anchor', u, 1.2, 2.2);
    }
    if (has('boardgame')) {   // úti emlék Urból: a királyi játék táblája az asztal közepén
      const bm = new THREE.Mesh(new THREE.BoxGeometry(.46, .03, .17), [MT.wood, MT.wood, (MT.urboard ||= std({ map: urBoardTexture(), roughness: .6 })), MT.wood, MT.wood, MT.wood]);
      bm.position.set(X(mid), .815, Z(6.2)); bm.rotation.y = Math.PI / 2; g.add(bm);
      for (let k = 0; k < 4; k++) { const pc = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .012, 10), k % 2 ? MT.dark : MT.marble || MT.wood); pc.position.set(X(mid + .04 * (k % 2 ? 1 : -1)), .836, Z(6.05 + k * .08)); g.add(pc); }
    }
    if (has('crown')) {
      const u = mid, v = D - .75; lathe('marble', [[0, 0], [.24, 0], [.24, .06], [.15, .12], [.13, .82], [.22, .88], [.22, .95], [0, .95]], u, 0, v, 1, 18);
      bx('cloth1', u - .17, .95, v - .17, u + .17, 1.03, v + .17);
      { const rg = new THREE.CylinderGeometry(.11, .1, .08, 20, 1, true); put('gold', rg, u, 1.07, v); } for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, cg = new THREE.ConeGeometry(.022, .07, 6); put('gold', cg, u + Math.cos(a) * .105, 1.145, v + Math.sin(a) * .105); sph(i % 2 ? 'ruby' : 'emer', u + Math.cos(a) * .108, 1.07, v + Math.sin(a) * .108, .014, 1, 1, 1, 6); }
      circ(u, v, .3); trig('crown', mid + .9, D - 1.6);
    }
    if (has('pearl')) { const u = mid + 1.9, v = D - .17, y = 1.36; { const sg = new THREE.SphereGeometry(.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); sg.scale(1, .4, 1); put('nacre', sg, u, y, v - .02, 0, Math.PI); } sph('pearl', u, y + .03, v - .02, .035); trig('pearl', u, D - 1.6, 2.2); }

    /* rangfal: jelvények, alatta polc a pecséttel, a torony tégláival és az átélt napokkal */
    const RK = h.k === 0 ? myRankFn() : rankOf((neighbour && neighbour.pts) || 0), TD = h.k === 0 ? towerFn() : (neighbour && neighbour.torony) || 0;
    const SEAL = h.k === 0 ? sealFn() : !!(neighbour && neighbour.seal), HIST = h.k === 0 ? histFn() : (neighbour && neighbour.napok) || [];
    { const wt = ctex(1536, 560, (c, w, hh) => { c.fillStyle = '#3a2416'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#e8c070'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, hh - 12); c.font = '700 30px Segoe UI, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#e8c070'; c.fillText('Rangjelvények', w / 2, 40); });
      const wm = std({ map: wt, roughness: .7 }), plane = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.79), wm); plane.position.set(X(mid), 2.45, Z(D - .02)); g.add(plane);
      const cv = wt.userData.canvas, c = cv.getContext('2d'), SW = 1536 / 6;
      TIERS.slice(0, 12).forEach((tr, i) => {
        const col = i % 6, row = i / 6 | 0, cx = col * SW + SW / 2, cy0 = 58 + row * 250, got = i < RK.t || i === RK.t, d = i < RK.t ? 5 : RK.d;
        c.fillStyle = got ? '#4a3020' : '#24160e'; c.fillRect(cx - 108, cy0, 216, 236); c.strokeStyle = got ? '#c8a050' : '#5a4430'; c.lineWidth = 3; c.strokeRect(cx - 108, cy0, 216, 236);
        let svg = emblem(tr, got ? d : 0, 180); if (!/xmlns=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
        const img = new Image(); img.onload = () => { c.save(); if (!got) c.filter = 'brightness(0.12) saturate(0)'; c.drawImage(img, cx - 90, cy0 + 6, 180, 180); c.restore(); if (!got) { c.font = '54px Segoe UI Emoji, sans-serif'; c.fillText('🔒', cx, cy0 + 120); } wt.needsUpdate = true; };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        c.font = '600 19px Segoe UI, sans-serif'; c.fillStyle = got ? '#f2e6c8' : '#6a5844'; c.textAlign = 'center'; c.fillText(got ? tr.name + (i === RK.t ? ' ' + RK.d : '') : '???', cx, cy0 + 222);
      }); wt.needsUpdate = true; }
    bx('wood', mid - 2.5, 1.26, D - .32, mid + 2.5, 1.32, D - .01); for (const s of [-2.2, 0, 2.2]) bx('wood', mid + s - .04, 1.0, D - .3, mid + s + .04, 1.26, D - .02);
    BAND.forEach((c, i) => { const m = (MT['band' + i] ||= std({ color: c, roughness: .35, metalness: .1 })); const u = mid - 2.3 + i * .22; if (i < TD) bx('band' + i, u, 1.32, D - .26, u + .19, 1.43, D - .08); });
    if (SEAL) { cy('gold', mid - .55, 1.32, D - .17, .07, .07, .2, 16); trig('seal', mid - .55, D - 1.6, 2); }
    { const dt = ctex(512, 128, (c, w, hh) => { c.fillStyle = '#e8d8b0'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#8a6a48'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, hh - 6); c.font = '44px Segoe UI Emoji, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; DAYS.forEach((d, i) => { const x = 34 + i * 63; if (HIST.includes(d.id)) c.fillText(d.icon, x, 64); else { c.fillStyle = '#c8b890'; c.beginPath(); c.arc(x, 64, 18, 0, 6.3); c.fill(); } }); });
      const dp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .38), std({ map: dt, roughness: .9 })); dp.position.set(X(mid + .95), 1.53, Z(D - .2)); dp.rotation.x = -.15; g.add(dp); }

    /* vendégkönyv-tábla az asztalon, ha a másik üzent */
    const note = h.k === 0 ? (neighbour && neighbour.haz && neighbour.haz.note) : null;
    if (note) { bx('clay', mid - .2, .8, 6.45, mid + .12, .83, 6.62); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#ffe8a0' })); sp.position.set(X(mid - .04), 1.0, Z(6.53)); sp.scale.setScalar(.5); g.add(sp); h.dyn.push({ kind: 'glow', o: sp, b: .5 }); h.tabletGlow = sp; }

    /* összevonás anyagonként */
    const MAT = k => MT[k] || (k === 'tile' ? tileM : null) || M[k];
    for (const [k, arr] of Object.entries(geos)) {
      const m = new THREE.Mesh(mergeGeometries(arr.map(x => { const n = x.index ? x.toNonIndexed() : x; for (const a of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(a)) n.deleteAttribute(a); if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2)); return n; })), MAT(k));
      m.receiveShadow = true; g.add(m);
    }
    root.add(g);
    plate(h);
  }

  /* ---------- névtábla az ajtó fölött, és a szomszéd zárt ajtaja ---------- */
  function plate(h) {
    if (h.plate) { root.remove(h.plate); h.plate.material.map.dispose(); h.plate.material.dispose(); h.plate.geometry.dispose(); }
    const name = h.k === 0 ? (D0().name || 'A házad') : neighbour ? (neighbour.haz && neighbour.haz.name) || 'A szomszéd háza' : 'Üres ház';
    const t = ctex(512, 128, (c, w, hh) => { c.fillStyle = '#c49a6a'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#6a4424'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, hh - 10); c.fillStyle = '#3a2210'; c.font = '700 54px Segoe UI, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, 66, w - 40); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .48), std({ map: t, roughness: .9 })); m.position.set(h.dx, 3.05, h.z1 + .03); root.add(m); h.plate = m;
    if (h.k === 1) {
      if (!h.door) { h.door = new THREE.Mesh(new THREE.BoxGeometry(h.dw * 2, 2.55, .08), M.wood); root.add(h.door); }
      const open = !!neighbour; h.door.position.set(open ? h.dx - h.dw + .06 : h.dx, 1.275, open ? h.iz1 - h.dw - .02 : h.z1 - .15); h.door.rotation.y = open ? Math.PI / 2 : 0;
    }
  }

  /* ---------- a ház menüje (berendezés) és a vendégkönyv ---------- */
  const el = document.getElementById('home'); let quiz = null, cool = {};
  const shekels = () => Math.max(0, Math.floor(ctx.points() / SHEKEL_PER) - (D0().spent || 0));
  const fmtT = t => new Date(t).toLocaleString('hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const nbName = () => { const n = neighbour && neighbour.haz && neighbour.haz.name; return n ? n.replace(/ háza$/i, '') : 'A szomszéd'; };
  function menuHTML() {
    const d = D0(), own = d.items, sh = shekels(), nb = neighbour && neighbour.haz;
    const grp = {}; for (const r of HOME_ITEMS) (grp[r[3]] ||= []).push(r);
    const card = ([w, icon, price]) => {
      const W = GARDEN_WORDS[w], found = ctx.isFound(w), st = own[w];
      if (quiz && quiz.w === w) return `<div class="hi q"><b>${icon} Hogy mondod angolul?</b><div class="hu">${esc(W[1].split(',')[0])}</div><div class="qo">${quiz.opts.map((o, i) => `<button data-hq="${i}">${esc(o)}</button>`).join('')}</div>${quiz.msg || ''}</div>`;
      if (st) return `<div class="hi own"><span class="ic">${icon}</span><b>${esc(W[0])}</b><small>${esc(W[1].split(',')[0])}</small><button data-ht="${w}">${st === 1 ? 'Elrakom' : 'Kirakom'}</button></div>`;
      if (price < 0) return `<div class="hi lock"><span class="ic">${icon}</span><b>${esc(W[0])}</b><small>🧭 úti emlék: Ur küldetéséért jár</small></div>`;
      if (!found) return `<div class="hi lock"><span class="ic">${icon}</span><b>???</b><small>🔒 ${esc(ctx.where(w))}</small><em>🪙 ${price}</em></div>`;
      const cd = cool[w] && cool[w] > Date.now();
      return `<div class="hi"><span class="ic">${icon}</span><b>${esc(W[0])}</b><small>${esc(W[1].split(',')[0])}</small><button data-hb="${w}" ${sh < price || cd ? 'disabled' : ''}>${cd ? 'Kicsit később' : sh < price ? `Kell még 🪙${price - sh}` : `Megveszem 🪙${price}`}</button></div>`;
    };
    const visit = nb && nb.visit ? `<p class="nb">👣 ${esc(nbName())} legutóbb ${fmtT(nb.visit)}-kor járt nálad.</p>` : '';
    const note = nb && nb.note && GUEST[nb.note.i] ? `<p class="nb">📜 ${esc(nbName())} üzenete (${fmtT(nb.note.t)}): <b>${esc(GUEST[nb.note.i][1])}</b> <button class="say" data-hsay="${esc(GUEST[nb.note.i][1])}">🔊</button><br><small>${esc(GUEST[nb.note.i][0])}</small></p>` : '';
    return `<button class="x">✕</button><h2>🏠 ${esc(d.name || 'A házad')}</h2>
      <div class="hn"><input id="hname" maxlength="24" placeholder="A tábla felirata, pl. Patrik háza" value="${esc(d.name || '')}"><button data-hname>Felírom</button></div>
      <p class="sh">🪙 <b>${sh}</b> ezüst sékel <small>· ${SHEKEL_PER} Szólétra-pont = 1 sékel, a rangodból nem vesz el semmit</small></p>${visit}${note}
      <p class="pi">Minden bútor egy angol szó. Amit már megtaláltál, azt megveheted: előbb mondd meg angolul, mi az.</p>
      ${Object.entries(grp).map(([k, rs]) => `<h3>${k} · ${rs.filter(r => own[r[0]]).length} / ${rs.length}</h3><div class="hg">${rs.map(card).join('')}</div>`).join('')}`;
  }
  function guestHTML() {
    const nb = neighbour.haz || {}, d = D0(), mine = d.note && GUEST[d.note.i];
    if (quiz && quiz.guest !== undefined) { const G = GUEST[quiz.guest]; return `<button class="x">✕</button><h2>📜 Vendégkönyv</h2><p class="pi">Írd be angolul:</p><div class="hi q wide"><div class="hu">${esc(G[0])}</div><div class="qo">${quiz.opts.map((o, i) => `<button data-gq="${i}">${esc(o)}</button>`).join('')}</div>${quiz.msg || ''}</div>`; }
    return `<button class="x">✕</button><h2>🏠 ${esc(nb.name || 'A szomszéd háza')}</h2>
      ${mine ? `<p class="nb">Az üzeneted itt: <b>${esc(mine[1])}</b> <small>(${fmtT(d.note.t)})</small></p>` : ''}
      <p class="pi">Hagyj üzenetet a vendégkönyvben! ${esc(nbName())} a saját házában, az asztalon látja majd. Válassz egy mondatot:</p>
      <div class="hg">${GUEST.map((G, i) => `<div class="hi"><b style="font-size:14px">${esc(G[0])}</b><button data-gs="${i}">Ezt írom</button></div>`).join('')}</div>`;
  }
  function render(mode) { el.dataset.mode = mode; el.innerHTML = mode === 'guest' ? guestHTML() : menuHTML(); el.classList.add('on'); }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('x')) { close(); return; }
    if (b.dataset.hsay) { ctx.say(b.dataset.hsay, .9); return; }
    if (b.hasAttribute('data-hname')) { D0().name = (document.getElementById('hname').value || '').trim().slice(0, 24); learn.saveCD(); plate(H[0]); ctx.toast('Új névtábla', D0().name || 'A házad'); render('menu'); return; }
    if (b.dataset.ht) { const it = D0().items; it[b.dataset.ht] = it[b.dataset.ht] === 1 ? 2 : 1; learn.saveCD(); buildHouse(H[0]); render('menu'); return; }
    if (b.dataset.hb) { const w = b.dataset.hb, others = shuffle(Object.keys(GARDEN_WORDS).filter(x => x !== w && GARDEN_WORDS[x][0] !== GARDEN_WORDS[w][0])).slice(0, 3).map(x => GARDEN_WORDS[x][0]); quiz = { w, opts: shuffle([GARDEN_WORDS[w][0], ...others]) }; render('menu'); return; }
    if (b.dataset.hq !== undefined && quiz && !quiz.done) {
      const W = GARDEN_WORDS[quiz.w], ok = quiz.opts[+b.dataset.hq] === W[0]; quiz.done = true; ctx.say(W[0]);
      ctx.onQuiz && ctx.onQuiz(quiz.w, ok);
      if (ok) { const d = D0(), price = HOME_BY[quiz.w][2]; d.items[quiz.w] = 1; d.spent = (d.spent || 0) + price; learn.saveCD(); const w = quiz.w; quiz = null; buildHouse(H[0]); ctx.toast(`${HOME_BY[w][1]} Új a házadban: ${W[0]}`, `${W[1].split(',')[0]} · −${price} sékel`); render('menu'); }
      else { cool[quiz.w] = Date.now() + 60000; quiz.msg = `<p class="bad">✗ Nem ez: <b>${esc(W[0])}</b> = ${esc(W[1].split(',')[0])}. Egy perc múlva újra próbálhatod.</p>`; const q0 = quiz; render('menu'); setTimeout(() => { if (quiz === q0) { quiz = null; if (el.classList.contains('on') && el.dataset.mode === 'menu') render('menu'); } }, 3500); }
      return;
    }
    if (b.dataset.gs !== undefined) { const i = +b.dataset.gs, G = GUEST[i]; quiz = { guest: i, opts: shuffle([G[1], G[2][0], G[3][0]]) }; render('guest'); return; }
    if (b.dataset.gq !== undefined && quiz && !quiz.done) {
      const G = GUEST[quiz.guest], pick = quiz.opts[+b.dataset.gq], ok = pick === G[1]; ctx.say(G[1], .9);
      if (ok) { quiz.done = true; const d = D0(); d.note = { i: quiz.guest, t: Date.now() }; learn.saveCD(); quiz = null; ctx.toast('📜 Beírtad a vendégkönyvbe', G[1]); render('guest'); }
      else { const bad = [G[2], G[3]].find(x => x[0] === pick); b.disabled = true; b.classList.add('bad'); ctx.onGuestErr && ctx.onGuestErr(bad[2], bad[1], pick); quiz.msg = `<p class="bad">✗ ${esc(bad[1])} Próbáld újra!</p>`; const keep = [...el.querySelectorAll('[data-gq]')].map(x => x.disabled); render('guest'); el.querySelectorAll('[data-gq]').forEach((x, i) => { if (keep[i]) { x.disabled = true; x.classList.add('bad'); } }); }
    }
  });
  function close() { el.classList.remove('on'); quiz = null; }

  /* ---------- szomszéd betöltése ---------- */
  let lastFetch = 0, visitSaved = 0, toasted = 0;
  async function fetchNeighbour(force) {
    if (!force && Date.now() - lastFetch < 60000) return;
    lastFetch = Date.now();
    const dev = localStorage.getItem('szoletra-sync-api'), on = /(^|\.)paduch\.hu$/.test(location.hostname) || !!dev;
    let nb = null;
    if (on) { try { const r = await fetch((dev || '') + '/szoletra/api/hazak', { credentials: 'include', cache: 'no-store' }); if (r.ok) { const j = await r.json(); nb = (j.hazak || []).sort((a, b) => (b.t || 0) - (a.t || 0))[0] || null; } } catch (e) { } }
    else if (ctx.dev) nb = { id: 'teszt', szk: Array.from({ length: 230 }, (_, i) => String.fromCharCode(0x30 + ((i * 7) % 4) * 32 + (1 + (i * 5) % 7) * 4 + ((i % 9) < 6 ? 0 : (i % 9) - 5))).join(''), pts: 3100, seal: true, torony: 3, napok: ['rain', 'fair', 'wedding', 'ship'], haz: { name: 'Kata háza', items: { rug: 1, bench: 1, palm: 1, lantern: 1, bouquet: 1, fountain: 1, constellation: 1, flowerpot: 1, bunting: 1, crown: 1, pigeon: 1, umbrella: 1 }, note: { i: 0, t: Date.now() - 3 * 3600e3 }, visit: Date.now() - 5 * 3600e3 } };
    const sig = JSON.stringify(nb), changed = sig !== JSON.stringify(neighbour);
    const before = neighbour; neighbour = nb;
    if (changed) { buildHouse(H[1]); buildHouse(H[0]); plate(H[1]); }
    if (nb && nb.haz && nb.haz.note && learn) { const d = D0(), t = nb.haz.note.t; if ((!d.seenNote || d.seenNote < t) && toasted !== t) { toasted = t; setTimeout(() => ctx.toast(`📜 ${nbName()} üzenetet hagyott`, 'a házadban, az asztalon'), 4500); } }
    return changed;
  }

  /* ---------- API a main.js-nek ---------- */
  const inside = (me, k) => { const h = H[k]; return h && me.x > h.ix0 && me.x < h.ix1 && me.z > h.iz0 && me.z < h.iz1 + .05; };
  const which = me => H.findIndex((h, k) => inside(me, k));
  return {
    root,
    bindLearn(l, { rank, tower, seal, hist }) { learn = l; myRankFn = rank; towerFn = tower; sealFn = seal; histFn = hist; H.forEach(buildHouse); fetchNeighbour(true); },
    refresh() { buildHouse(H[0]); },
    fetch: fetchNeighbour,
    get neighbour() { return neighbour; },
    which,
    zone(me) { const k = which(me); if (k < 0) return null; return k === 0 ? [D0().name || 'A házad', 'a saját házad · E: berendezés'] : [(neighbour && neighbour.haz && neighbour.haz.name) || 'A szomszéd háza', 'vendégségben · E: vendégkönyv']; },
    blocked(x, z) {
      const h1 = H[1]; if (h1 && !neighbour && Math.abs(x - h1.dx) < h1.dw && z > h1.iz1 - .4 && z < h1.z1 + .5) return true;
      for (const h of H) { if (x < h.ix0 - .5 || x > h.ix1 + .5 || z < h.iz0 - .5 || z > h.iz1 + .5) continue; for (const c of h.col) if (c[0] === 'c' ? Math.hypot(x - c[1], z - c[2]) < c[3] + .25 : x > c[1] && x < c[3] && z > c[2] && z < c[4]) return true; }
      return false;
    },
    // a kamera a szobán belül marad
    // ugyanabban az irányban marad, csak közelebb jön (a falnál vagy a mennyezetnél megáll)
    clampCam(me, p, ty) {
      const k = which(me); if (k < 0) return false; const h = H[k], m = .22;
      const dx = p.x - me.x, dy = p.y - ty, dz = p.z - me.z; let t = 1;
      if (dx > 0) t = Math.min(t, (h.ix1 - m - me.x) / dx); else if (dx < 0) t = Math.min(t, (h.ix0 + m - me.x) / dx);
      if (dz > 0) t = Math.min(t, (h.iz1 - m - me.z) / dz); else if (dz < 0) t = Math.min(t, (h.iz0 + m - me.z) / dz);
      if (dy > 0) t = Math.min(t, (h.ch - .25 - ty) / dy);
      t = Math.max(0, t); p.x = me.x + dx * t; p.y = ty + dy * t; p.z = me.z + dz * t; return true;
    },
    hint(me) { const k = which(me); if (k === 0) { const nb = neighbour && neighbour.haz && neighbour.haz.note, h = H[0]; if (nb && Math.hypot(me.x - h.dx, me.z - (h.iz1 - 6.2)) < 2.2) return `E: ${nbName()} üzenete`; return 'E: a ház berendezése'; } if (k === 1) return 'E: vendégkönyv'; return null; },
    interact(me) {
      const k = which(me); if (k < 0) return false;
      if (k === 0) { const nb = neighbour && neighbour.haz && neighbour.haz.note, h = H[0]; if (nb && GUEST[nb.i] && Math.hypot(me.x - h.dx, me.z - (h.iz1 - 6.2)) < 2.2) { ctx.say(GUEST[nb.i][1], .9); ctx.toast(`📜 ${nbName()}: ${GUEST[nb.i][1]}`, GUEST[nb.i][0]); const d = D0(); if (!d.seenNote || d.seenNote < nb.t) { d.seenNote = nb.t; learn.saveCD(); } return true; } render('menu'); }
      else render('guest');
      return true;
    },
    isOpen: () => el.classList.contains('on'), close,
    lightsFor(me) { const k = which(me); return k < 0 ? null : H[k].lights; },
    update(t, dt, me) {
      for (const h of H) {
        const near = Math.abs(me.x - h.dx) < 30 && me.z > 110 && me.z < 200; if (h.g) h.g.visible = near;
        if (!near) continue;
        for (const d of h.dyn) {
          if (d.kind === 'flame') { const f = 1 + Math.sin(t * 13 + d.o.id) * .08 + Math.sin(t * 7.3) * .06; d.o.scale.set(.42 * (2 - f) * .9, d.sy * f, 1); d.o.material.opacity = .85 + Math.sin(t * 17) * .1; }
          if (d.kind === 'glow') { d.o.material.opacity = .7 + Math.sin(t * 3 + d.b * 9) * .25; }
          if (d.kind === 'pigeon') { d.t += dt; const ph = d.t % 4; d.o.position.z = .1 + (ph < .6 ? Math.sin(ph / .6 * Math.PI * 3) * .03 : 0); d.o.rotation.y = ph > 2.4 && ph < 3.2 ? Math.sin((ph - 2.4) * 4) * .6 : 0; }
        }
      }
      // a szomszéd házában: a látogatás nyoma (óránként egyszer menti)
      if (which(me) === 1 && learn && Date.now() - visitSaved > 3600e3) { visitSaved = Date.now(); const d = D0(); d.visit = Date.now(); learn.saveCD(); }
    },
    door(k) { const h = H[k]; return h ? { x: h.dx, z: h.iz1 - 1.3, out: h.z1 + 2.2 } : null; },
    homes: H,
  };
}
