// Ur, a Hold városa: messze délen, a világ egy külön szegletében (z ≈ -2300), Babilonból hajóval érhető el.
// Rakpart a folyón, lakónegyed sikátorokkal, a Hold fogadója (udvarán Ur királyi játéka), Ninsubur nagymama háza,
// az iskola (edubba), a szent körzetben Ennigaldi múzeuma és a háromszintes nagy zikkurat a Hold templomával.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { collider, rectCollider, XSTAIRS, XAREAS, srand, R, sr } from './world.js';
import { worldUV, instanced, LANTERNS } from './build.js';
import { TEX } from './mats.js';
import { makePerson } from './hero.js';
import { CITY_NPC } from './city.js';

export const UR = { x0: -72, x1: 70, z0: -2370, z1: -2230, cz: -2300 };
export const UR_ARRIVE = { x: -66.2, z: -2300, ang: Math.PI / 2 };      // a rakparton, kelet felé nézve
const ZG = { t1: [30, -2312, 60, -2288, 7], t2: [37, -2307, 57, -2293, 11], t3: [42, -2303.5, 54, -2296.5, 14], sz0: -2302, sz1: -2298 };

// Ur királyi játékának táblája (a fogadó asztalán, és emléktárgyként a házadban is)
export function urBoardTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#2a1a10'; g.fillRect(0, 0, 512, 192);
  const sq = 60, ox = 16, oy = 6;
  for (let r = 0; r < 3; r++) for (let col = 0; col < 8; col++) {
    if (r !== 1 && (col === 4 || col === 5)) continue;
    const x = ox + col * sq, y = oy + r * sq;
    g.fillStyle = (r + col) % 2 ? '#1c3f8a' : '#24499a'; g.fillRect(x + 2, y + 2, sq - 4, sq - 4);
    g.fillStyle = '#efe3c4'; g.fillRect(x + 8, y + 8, sq - 16, sq - 16);
    const ros = (r !== 1 && (col === 0 || col === 6)) || (r === 1 && col === 3);
    if (ros) { g.fillStyle = '#c23a2a'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.beginPath(); g.ellipse(x + sq / 2 + Math.cos(a) * 11, y + sq / 2 + Math.sin(a) * 11, 8, 4, a, 0, 6.3); g.fill(); } g.fillStyle = '#1c3f8a'; g.beginPath(); g.arc(x + sq / 2, y + sq / 2, 6, 0, 6.3); g.fill(); }
    else { g.fillStyle = '#1c3f8a'; for (const [a, b] of [[-11, -11], [11, -11], [-11, 11], [11, 11], [0, 0]]) { g.beginPath(); g.arc(x + sq / 2 + a, y + sq / 2 + b, 4, 0, 6.3); g.fill(); } }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildUr(M, q) {
  srand(4242);
  const root = new THREE.Group(), geos = {}, TRIG = [], NPCS = [], people = [], lights = [];
  const add = (k, g) => { (geos[k] ||= []).push(g); return g; };
  const box = (k, x0, y0, z0, x1, y1, z1) => { const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return add(k, g); };
  const cyl = (k, x, y0, z, r0, r1, h, seg = 12) => { const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(x, y0 + h / 2, z); return add(k, g); };
  const trig = (w, x, z, r = 3, y = 0) => TRIG.push({ w, x, z, r, y });
  const rc = (x0, z0, x1, z1) => rectCollider(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1));
  const nrm = s => q.maps ? { normalMap: TEX.rockN, normalScale: new THREE.Vector2(s, s) } : {};
  const std = o => new THREE.MeshStandardMaterial(o);
  const MM = {
    mud: std({ color: '#cfa676', map: TEX.brick, ...nrm(.8), roughness: 1 }),
    plaster: std({ color: '#e8d6b4', map: TEX.brick, ...nrm(.3), roughness: .95 }),
    baked: std({ color: '#b07a4c', map: TEX.brick, ...nrm(.7), roughness: .95 }),
    pave: std({ color: '#c9b593', map: TEX.pave, ...nrm(.5), roughness: .9 }),
    ground: std({ color: '#cdb085', roughness: 1 }),
    quay: std({ color: '#b3a084', map: TEX.brick, ...nrm(.7), roughness: .95 }),
    glaze: M.glaze, wood: M.wood, gold: M.gold, dark: M.dark, terra: M.terracotta, water: M.water, bark: M.palmBark, frond: M.frond, reed: M.reed, lamp: M.lamp, date: M.date || std({ color: '#7a3a1a' }),
    bed: std({ color: '#5a4330', roughness: 1 }), cloth1: std({ color: '#b8452a', roughness: .9 }), cloth2: std({ color: '#2f5f8a', roughness: .9 }), cloth3: std({ color: '#d8c48a', roughness: .9 }),
    sail: std({ color: '#efe2c2', roughness: .9, side: THREE.DoubleSide }), clay: std({ color: '#b88a5a', roughness: .9 }), shell: std({ color: '#f3ead8', roughness: .5 }), lapis: std({ color: '#2a4fa0', roughness: .35, metalness: .1 }),
  };
  const UVS = { mud: 3, plaster: 3, baked: 3, pave: 5, quay: 4 };

  /* ---------- talaj, folyó, rakpart ---------- */
  { const g = new THREE.PlaneGeometry(900, 1600); g.rotateX(-Math.PI / 2); g.translate(UR.x0 + 450, -.06, UR.cz); root.add(Object.assign(new THREE.Mesh(g, MM.ground), { receiveShadow: true })); }
  { const g = new THREE.PlaneGeometry(700, 1600); g.rotateX(-Math.PI / 2); g.translate(-262 - 350, -.06, UR.cz); root.add(Object.assign(new THREE.Mesh(g, MM.ground), { receiveShadow: true })); }   // a túlpart
  { const g = new THREE.PlaneGeometry(190, 1600); g.rotateX(-Math.PI / 2); g.translate(-167, -.35, UR.cz); const w = new THREE.Mesh(g, MM.water); w.renderOrder = 1; root.add(w);
    const b = new THREE.PlaneGeometry(190, 1600); b.rotateX(-Math.PI / 2); b.translate(-167, -2.2, UR.cz); root.add(new THREE.Mesh(b, M.dark)); }
  box('quay', -72, -1.6, UR.z0, -64, .08, UR.z1);
  box('pave', -64, 0, -2303, 8, .05, -2297);                                 // a főutca a rakparttól a szent körzetig
  for (const z of [UR.z0 + 6, -2330, -2270, UR.z1 - 6]) { cyl('quay', -71.2, .08, z, .22, .2, .7, 10); collider(-71.2, z, .35); }
  trig('quay', -67, -2296, 5);
  // nádas a parton
  { const L = []; for (let i = 0; i < 120; i++) { const z = UR.z0 - 80 + sr() * 300; if (z > UR.z0 - 2 && z < UR.z1 + 2) continue; L.push({ x: -73 + sr() * 4, y: -.4, z, ry: sr() * 6, s: R(.8, 1.4) }); }
    const rg = new THREE.ConeGeometry(.08, 2.2, 4); rg.translate(0, 1.1, 0); root.add(instanced(rg, MM.reed, L)); }

  /* ---------- a hajó a rakparton ---------- */
  { const sh = new THREE.Group(); sh.position.set(-77.5, -.3, -2304); root.add(sh);
    const hull = new THREE.Shape(); hull.moveTo(-9, 0); hull.quadraticCurveTo(-8, -1.6, -5, -1.7); hull.lineTo(6, -1.7); hull.quadraticCurveTo(9, -1.4, 10, 1.4); hull.lineTo(-10, 1.2); hull.closePath();
    const hg = new THREE.ExtrudeGeometry(hull, { depth: 4.2, bevelEnabled: false, curveSegments: 8 }); hg.translate(0, 0, -2.1); hg.rotateY(Math.PI / 2);
    const hm = new THREE.Mesh(hg, MM.wood); hm.castShadow = true; sh.add(hm);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, .1, 17), MM.wood); deck.position.y = 1; sh.add(deck);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, 10, 8), MM.wood); mast.position.set(0, 6, -1); sh.add(mast);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 5.5, 4, 4), MM.sail); sail.position.set(0, 7, -.85); sail.rotation.y = Math.PI / 2;
    sail.geometry.attributes.position.array.forEach((v, i, a) => { if (i % 3 === 2) a[i] = Math.sin((a[i - 2] + 3.25) / 6.5 * Math.PI) * .5; }); sail.geometry.computeVertexNormals(); sh.add(sail);
    const yard = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 7, 6), MM.wood); yard.rotation.x = Math.PI / 2; yard.position.set(0, 9.7, -.85); sh.add(yard);
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.6, .4, .5), MM.cloth3); s.position.set(R(-1, 1), 1.25, R(2, 6)); sh.add(s); }
    root.userData.ship = sh;
    box('wood', -74.6, .05, -2305, -72, .14, -2303.6);   // palló
    trig('ship', -72.5, -2304, 4); }

  /* ---------- házak (lakónegyed a főutca két oldalán) ---------- */
  const lot = (x0, x1, z0, z1, sgn, special) => {
    if (special) return;
    const h = R(3.6, 5.6), m = sr() < .7 ? 'mud' : 'plaster';
    box(m, x0, 0, z0, x1, h, z1); rc(x0 - .1, z0, x1 + .1, z1);
    const fz = sgn > 0 ? z1 : z0;                                    // a homlokzat (az utca felé)
    box(m, x0, h, z0, x0 + .3, h + .5, z1); box(m, x1 - .3, h, z0, x1, h + .5, z1); if (sgn > 0) box(m, x0, h, z1 - .3, x1, h + .5, z1); else box(m, x0, h, z0, x1, h + .5, z0 + .3);
    const dx = x0 + R(1.2, x1 - x0 - 1.2);
    box('dark', dx - .5, 0, fz - .02 * sgn, dx + .5, 2.1, fz + .05 * sgn);
    box('wood', dx - .62, 2.1, fz, dx + .62, 2.25, fz + .12 * sgn);
    for (let wx = x0 + .9; wx < x1 - .7; wx += R(2, 3.2)) if (Math.abs(wx - dx) > 1.1) box('dark', wx - .18, h - 1.4, fz - .02 * sgn, wx + .18, h - .9, fz + .04 * sgn);
    for (let bx = x0 + .7; bx < x1 - .4; bx += 1.1) if (sr() < .5) box('wood', bx - .06, h - .45, fz, bx + .06, h - .33, fz + .35 * sgn);
  };
  const SPECIAL = { inn: [-57, -41], grandma: [-31, -19], school: [-9, 7] };
  // északi oldal: a főutcára néző sor (z -2297-től észak felé) és mögötte két sor, sikátorokkal
  const rowsN = [[-2283, -2297, 1], [-2268, -2280, -1], [-2253, -2265, 1]], rowsS = [[-2303, -2317, -1], [-2320, -2332, 1], [-2335, -2347, -1]];
  const fillRow = (z0, z1, sgn, front) => {
    let x = -62;
    while (x < 5) {
      const w = Math.min(5 - x, R(7, 11)); if (w < 4) break;
      const a = Math.min(z0, z1), b = Math.max(z0, z1);
      if (front && sgn < 0 && a > -2300 && x < -41 && x + w > -57) { x = -41; continue; }   // a fogadó helye
      if (front && sgn > 0 && b < -2300 && ((x < -19 && x + w > -31) || (x < 7 && x + w > -9))) { x = x < -19 && x + w > -31 ? -19 : 7; continue; }
      lot(x, x + w - .1, a, b, sgn);
      x += w; if (sr() < .25) x += 2.4;                              // keresztsikátor
    }
  };
  // az utca felé eső homlokzat: északon a házak alja (z1 = -2297), délen a teteje (z0 = -2303)
  fillRow(-2283, -2297, -1, true); fillRow(-2268, -2280, 1, false); fillRow(-2253, -2265, -1, false);
  fillRow(-2317, -2303, 1, true); fillRow(-2332, -2320, -1, false); fillRow(-2347, -2335, 1, false);
  // a romház: régi, leomlott falak a déli sor végén
  { const x0 = -62, z0 = -2366, x1 = -50, z1 = -2354; box('mud', x0, 0, z0, x1, 1.6, z0 + .4); box('mud', x0, 0, z0, x0 + .4, 2.4, z1); box('mud', x1 - .4, 0, z0, x1, .9, z1 - 4); box('mud', x0, 0, z1 - .4, x0 + 5, 1.2, z1);
    for (let i = 0; i < 14; i++) box('mud', x0 + R(1, 11), 0, z0 + R(1, 11), x0 + R(1, 11) + .4, R(.15, .4), z0 + R(1, 11) + .3);
    rc(x0, z0, x1, z0 + .4); rc(x0, z0, x0 + .4, z1); rc(x1 - .4, z0, x1, z1 - 4); trig('ruin', -56, -2350.5, 5); }

  /* ---------- a Hold fogadója (udvar, pult, tűzhely, a játékasztal) ---------- */
  const INN = { x0: -57, x1: -41, z0: -2297, z1: -2283.5, dx: -49 };
  { const { x0, x1, z0, z1, dx } = INN, H = 4.8, T = .45;
    box('plaster', x0, 0, z1 - T, x1, H, z1); box('plaster', x0, 0, z0 + T, x0 + T, H, z1 - T); box('plaster', x1 - T, 0, z0 + T, x1, H, z1 - T);
    box('plaster', x0, 0, z0, dx - 1, H, z0 + T); box('plaster', dx + 1, 0, z0, x1, H, z0 + T); box('plaster', dx - 1, 2.6, z0, dx + 1, H, z0 + T);
    box('glaze', dx - 1.15, 0, z0 - .08, dx - 1, 2.75, z0 + .55); box('glaze', dx + 1, 0, z0 - .08, dx + 1.15, 2.75, z0 + .55); box('glaze', dx - 1.15, 2.6, z0 - .08, dx + 1.15, 2.78, z0 + .55);
    rc(x0, z1 - T - .1, x1, z1); rc(x0, z0, x0 + T + .1, z1); rc(x1 - T - .1, z0, x1, z1); rc(x0, z0 - .1, dx - 1, z0 + T + .1); rc(dx + 1, z0 - .1, x1, z0 + T + .1);
    box('pave', x0 + T, 0, z0 + T, x1 - T, .04, z1 - T);
    // pult és a kulcsok tábla
    box('wood', -55.4, 0, -2294, -54.6, 1.05, -2288.5); box('wood', -55.55, 1.05, -2294.1, -54.45, 1.12, -2288.4); rc(-55.5, -2294.1, -54.5, -2288.4);
    box('wood', -56.5, 1.4, -2292.8, -56.53, 2.3, -2290.2); for (let k = 0; k < 6; k++) cyl('bronze', -56.45, 1.55 + (k % 2) * .4, -2292.5 + Math.floor(k / 2) * .9, .03, .03, .14, 6);
    trig('key', -54, -2291.5, 2.2); trig('innkeeper', -54, -2289.5, 2.4);
    // tűzhely az északi falnál
    box('baked', -50.2, 0, z1 - 1.3, -47.8, .5, z1 - T); box('baked', -50.2, .5, z1 - .9, -47.8, 2.2, z1 - T); box('dark', -49.6, .5, z1 - .92, -48.4, 1.4, z1 - .85);
    rc(-50.2, z1 - 1.35, -47.8, z1); trig('hearth', -49, z1 - 2.8, 2.5); lights.push([-49, 1.2, z1 - 1.2, 'fire']);
    // alvógyékények feltekerve, a sarokban
    for (let k = 0; k < 5; k++) { const g = new THREE.CylinderGeometry(.18, .18, 1.3, 10); g.rotateZ(Math.PI / 2); g.translate(-43, .2 + k * .36 * (k < 3 ? 1 : 0) + (k >= 3 ? .36 * (k - 3) + .18 : 0), z1 - 1.2 - (k % 3) * .38 * (k < 3 ? 1 : 0)); add('cloth3', g); }
    rc(-43.8, z1 - 2.4, -41.5, z1); trig('mat', -44.5, z1 - 2.6, 2);
    // asztalok
    for (const [tx, tz] of [[-45.5, -2292.5], [-51.5, -2288.5]]) { box('wood', tx - .7, .55, tz - .45, tx + .7, .62, tz + .45); for (const [a, b] of [[-.6, -.35], [.6, -.35], [-.6, .35], [.6, .35]]) box('wood', tx + a - .04, 0, tz + b - .04, tx + a + .04, .55, tz + b + .04); collider(tx, tz, .8); for (const s of [-1, 1]) cyl('wood', tx + s * 1.05, 0, tz, .2, .18, .4, 8); }
    // a játékasztal a tábla
    { const tx = -46, tz = -2286; box('wood', tx - .55, .6, tz - .4, tx + .55, .68, tz + .4); for (const [a, b] of [[-.48, -.32], [.48, -.32], [-.48, .32], [.48, .32]]) box('wood', tx + a - .04, 0, tz + b - .04, tx + a + .04, .6, tz + b + .04);
      const bt = urBoardTexture(), bm = new THREE.Mesh(new THREE.BoxGeometry(.8, .05, .3), [MM.wood, MM.wood, std({ map: bt, roughness: .6 }), MM.wood, MM.wood, MM.wood]); bm.position.set(tx, .705, tz - .02); root.add(bm);
      collider(tx, tz, .65); trig('boardgame', tx, tz - 1.6, 2.2); trig('dice', tx + .9, tz - 1.4, 1.8); trig('rosette', tx - .9, tz - 1.4, 1.8); cyl('wood', tx, 0, tz + .85, .2, .18, .4, 8); }
    trig('inn', INN.dx, INN.z0 - 1.5, 3.2); trig('courtyard', -49, -2287, 3.5);
    lights.push([-46, 2.2, -2286, 'lamp'], [-53, 2.2, -2292, 'lamp']);
  }

  /* ---------- Ninsubur nagymama háza (bölcső, szövőszék, az ősök fülkéje) ---------- */
  { const x0 = -31, x1 = -19, z0 = -2316, z1 = -2303.5; box('mud', x0, 0, z0, x1, 4.4, z1); rc(x0, z0, x1, z1);
    box('dark', -25.6, 0, z1 - .02, -24.4, 2.2, z1 + .06); box('wood', -25.75, 2.2, z1, -24.25, 2.35, z1 + .14);
    box('mud', x0, 4.4, z1 - .3, x1, 4.9, z1); box('mud', x0, 4.4, z0, x0 + .3, 4.9, z1); box('mud', x1 - .3, 4.4, z0, x1, 4.9, z1);
    // szövőszék a kapu mellett
    { const lx = -22.3, lz = -2302.9; for (const s of [-.55, .55]) box('wood', lx + s - .04, 0, lz - .04, lx + s + .04, 1.7, lz + .04); box('wood', lx - .62, 1.6, lz - .05, lx + .62, 1.68, lz + .05); box('wood', lx - .62, .5, lz - .05, lx + .62, .56, lz + .05);
      for (let k = 0; k < 12; k++) box('cloth1', lx - .5 + k * .09, .56, lz - .01, lx - .47 + k * .09, 1.6, lz + .01); box('cloth1', lx - .5, .56, lz - .02, lx + .5, 1.1, lz + .02); collider(lx, lz, .7); trig('loom', lx, lz + 1.4, 1.8); }
    // bölcső
    { const cx = -28, cz = -2302.8; const cg = new THREE.CylinderGeometry(.32, .32, .9, 12, 1, true, 0, Math.PI); cg.rotateZ(Math.PI / 2); cg.rotateX(Math.PI); cg.translate(cx, .42, cz); add('wood', cg);
      for (const s of [-.45, .45]) box('wood', cx + s - .03, 0, cz - .3, cx + s + .03, .45, cz + .3); box('cloth3', cx - .38, .2, cz - .22, cx + .38, .3, cz + .22); collider(cx, cz, .55); trig('cradle', cx, cz + 1.4, 1.8); }
    // az ősök fülkéje a falban, kis szobrocskákkal
    { box('dark', -29.9, 1.3, z1 - .02, -29.1, 2.1, z1 + .03); for (const k of [-.2, 0, .2]) cyl('clay', -29.5 + k, 1.32, z1 + .1, .05, .04, .26 + Math.abs(k) * .3, 6); trig('ancestor', -29.5, z1 + 1.6, 1.8); }
    trig('doorway', -25, z1 + 1.8, 2); trig('grandmother', -25, -2301.4, 2.6);
    // a szomszéd: a nagynéni a kapuja előtt
    trig('aunt', -14.5, -2301.6, 2.2);
  }

  /* ---------- az iskola (udvar padokkal, tanítvány-táblák) ---------- */
  const SCH = { x0: -9, x1: 7, z0: -2319.5, z1: -2303.5, dx: -1 };
  { const { x0, x1, z0, z1, dx } = SCH, H = 4.6, T = .45;
    box('mud', x0, 0, z0, x1, H, z0 + T); box('mud', x0, 0, z0 + T, x0 + T, H, z1 - T); box('mud', x1 - T, 0, z0 + T, x1, H, z1 - T);
    box('mud', x0, 0, z1 - T, dx - 1, H, z1); box('mud', dx + 1, 0, z1 - T, x1, H, z1); box('mud', dx - 1, 2.6, z1 - T, dx + 1, H, z1);
    rc(x0, z0, x1, z0 + T + .1); rc(x0, z0, x0 + T + .1, z1); rc(x1 - T - .1, z0, x1, z1); rc(x0, z1 - T - .1, dx - 1, z1 + .1); rc(dx + 1, z1 - T - .1, x1, z1 + .1);
    box('pave', x0 + T, 0, z0 + T, x1 - T, .04, z1 - T);
    // a nagy lecke-tábla a déli falon
    box('clay', dx - 2, 1.2, z0 + T, dx + 2, 3, z0 + T + .12); for (let r = 0; r < 6; r++) box('dark', dx - 1.8, 1.4 + r * .27, z0 + T + .12, dx + 1.6 - (r % 3) * .5, 1.46 + r * .27, z0 + T + .14);
    trig('lesson', dx, z0 + 3.2, 2.4);
    // padok, rajtuk agyagtáblák és íróvesszők
    for (const bz of [-2313.4, -2311.2, -2309.0]) { for (const bx of [-5.5, 2.5]) { box('baked', bx - 2, 0, bz - .25, bx + 2, .42, bz + .25); rc(bx - 2, bz - .3, bx + 2, bz + .3);
      for (let k = 0; k < 3; k++) { box('clay', bx - 1.5 + k * 1.3, .42, bz + .02, bx - 1.1 + k * 1.3, .45, bz + .24); const sg = new THREE.CylinderGeometry(.008, .008, .22, 5); sg.rotateZ(Math.PI / 2); sg.translate(bx - 1.3 + k * 1.3, .47, bz + .05); add('wood', sg); } } }
    trig('stylus', -5.5, -2307.8, 1.8); trig('pupil', 2.5, -2307.8, 2.2); trig('grandson', -3.5, -2307.4, 1.8);
    // kosár házi feladatokkal a bejáratnál
    { const g = new THREE.CylinderGeometry(.3, .25, .45, 12); g.translate(dx + 2.2, .22, z1 - 1.3); add('wood', g); for (let k = 0; k < 5; k++) box('clay', dx + 2.0 + k * .07, .4, z1 - 1.45, dx + 2.08 + k * .07, .62, z1 - 1.2); collider(dx + 2.2, z1 - 1.3, .4); trig('homework', dx + 2.2, z1 - 2.6, 1.8); }
    trig('school', dx, z1 + 1.6, 3); trig('schoolmaster', dx, z0 + 4.4, 2.2);
  }

  /* ---------- a szent körzet: fal, kapu, felajánlások asztala, Ennigaldi múzeuma ---------- */
  { const X = 8, T = .6, H = 5.5;
    box('baked', X, 0, -2352, X + T, H, -2303); box('baked', X, 0, -2297, X + T, H, -2248); rc(X - .1, -2352, X + T + .1, -2303); rc(X - .1, -2297, X + T + .1, -2248);
    for (const z of [-2304.6, -2295.4]) { box('baked', X - .6, 0, z - 1.4, X + 1.2, H + 1.5, z + 1.4); rc(X - .7, z - 1.4, X + 1.3, z + 1.4); box('glaze', X - .62, 1, z - 1.2, X - .6, H, z + 1.2); }
    box('baked', X, 0, -2352, 70, H, -2351.4); box('baked', X, 0, -2248.6, 70, H, -2248); rc(X, -2352.1, 70, -2351.3); rc(X, -2248.7, 70, -2247.9);
    box('pave', X + T, 0, -2351.4, 69, .03, -2248.6);
    // a felajánlások asztala a zikkurat lépcsője előtt
    { const ox = 15.5, oz = -2306; box('baked', ox - .9, 0, oz - .5, ox + .9, .9, oz + .5); rc(ox - .95, oz - .55, ox + .95, oz + .55);
      for (let k = 0; k < 4; k++) cyl('date', ox - .6 + k * .4, .9, oz - .1, .12, .1, .14, 8); cyl('cloth3', ox + .5, .9, oz + .2, .18, .2, .12, 10); trig('offering', ox, oz + 1.5, 2); }
    trig('priestess', 15.5, -2309.5, 2.2);
  }
  const MUS = { x0: 10, x1: 26, z0: -2348, z1: -2333 };
  { const { x0, x1, z0, z1 } = MUS, H = 4.4, T = .45;
    box('plaster', x0, 0, z0, x1, H, z0 + T); box('plaster', x0, 0, z0, x0 + T, H, z1); box('plaster', x1 - T, 0, z0, x1, H, z1);
    rc(x0, z0, x1, z0 + T + .1); rc(x0, z0, x0 + T + .1, z1); rc(x1 - T - .1, z0, x1, z1);
    for (const cx of [x0 + 1.2, x0 + 5.6, x1 - 5.6, x1 - 1.2]) { cyl('plaster', cx, 0, z1 - .3, .32, .28, H, 12); collider(cx, z1 - .3, .4); }
    box('wood', x0, H, z1 - .5, x1, H + .3, z1 - .1); for (let bx = x0 + .4; bx < x1; bx += 1.2) box('wood', bx - .08, H, z0, bx + .08, H + .22, z1 - .1);
    box('marble', x0 + T, 0, z0 + T, x1 - T, .06, z1);
    // talapzatok a régi kincsekkel, előttük címke-táblák
    const ped = (px, k) => { box('baked', px - .45, 0, z0 + 1.6, px + .45, 1, z0 + 2.4); rc(px - .5, z0 + 1.55, px + .5, z0 + 2.45); box('clay', px - .18, .62, z0 + 2.42, px + .18, .86, z0 + 2.46); };
    [12.6, 15.8, 19, 22.2].forEach(ped);
    { const g = new THREE.CylinderGeometry(.18, .24, 1.2, 10); g.translate(12.6, 1.6, z0 + 2); add('plaster', g); const hd = new THREE.SphereGeometry(.17, 10, 8); hd.translate(12.6, 2.36, z0 + 2); add('plaster', hd); trig('statue', 12.6, z0 + 3.8, 1.6); }
    { const g = new THREE.SphereGeometry(.24, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.6); g.translate(15.8, 1.12, z0 + 2); add('gold', g); trig('helmet', 15.8, z0 + 3.8, 1.6); }
    { box('wood', 18.7, 1, z0 + 1.9, 19.3, 1.12, z0 + 2.1); box('wood', 18.7, 1.1, z0 + 1.95, 18.78, 1.9, z0 + 2.05); box('wood', 19.22, 1.1, z0 + 1.95, 19.3, 2.05, z0 + 2.05); box('wood', 18.7, 1.85, z0 + 1.95, 19.3, 1.93, z0 + 2.05);
      for (let k = 0; k < 6; k++) box('gold', 18.82 + k * .07, 1.12, z0 + 1.99, 18.83 + k * .07, 1.88, z0 + 2.01); const bh = new THREE.SphereGeometry(.09, 10, 8); bh.translate(18.7, 2, z0 + 2); add('gold', bh); trig('exhibit', 19, z0 + 3.8, 1.6); }
    { const bt = urBoardTexture(), bm = new THREE.Mesh(new THREE.BoxGeometry(.7, .05, .26), [MM.wood, MM.wood, std({ map: bt, roughness: .6 }), MM.wood, MM.wood, MM.wood]); bm.position.set(22.2, 1.03, z0 + 2); root.add(bm); }
    trig('label', 17.4, z0 + 3.9, 1.8); trig('museum', 18, z1 + 1.5, 3.5); trig('curator', 18, z0 + 6.3, 2.2);
    lights.push([18, 3.4, z0 + 5, 'lamp']);
  }

  /* ---------- a nagy zikkurat (három terasz, egyenes lépcsősor, a Hold temploma a csúcson) ---------- */
  { const tier = ([x0, z0, x1, z1, h], hPrev) => {
      box('baked', x0, hPrev, z0, x1, h, z1);
      for (let x = x0 + 1.2; x < x1 - .6; x += 2.4) { box('baked', x - .35, hPrev, z0 - .25, x + .35, h - .2, z0); box('baked', x - .35, hPrev, z1, x + .35, h - .2, z1 + .25); }
      for (let z = z0 + 1.2; z < z1 - .6; z += 2.4) { box('baked', x1, hPrev, z - .35, x1 + .25, h - .2, z + .35); }
      box('mud', x0 - .1, h - .25, z0 - .1, x1 + .1, h + .35, z0 + .3); box('mud', x0 - .1, h - .25, z1 - .3, x1 + .1, h + .35, z1 + .1); box('mud', x1 - .3, h - .25, z0, x1 + .1, h + .35, z1);
      box('mud', x0 - .1, h - .25, z0, x0 + .3, h + .35, ZG.sz0 - .1); box('mud', x0 - .1, h - .25, ZG.sz1 + .1, x0 + .3, h + .35, z1);
    };
    tier(ZG.t1, 0); tier(ZG.t2, ZG.t1[4]); tier(ZG.t3, ZG.t2[4]);
    // lépcsők: alulról az első teraszra, onnan a másodikra, majd a harmadikra
    const stair = (xa, xb, h0, h1) => {
      const n = Math.round((h1 - h0) / .35), run = (xb - xa) / n;
      for (let i = 0; i < n; i++) box('baked', xa + i * run, 0, ZG.sz0, xa + (i + 1) * run, h0 + (i + 1) * (h1 - h0) / n, ZG.sz1);
      box('mud', xa, 0, ZG.sz0 - .4, xb, h1 + .5, ZG.sz0); box('mud', xa, 0, ZG.sz1, xb, h1 + .5, ZG.sz1 + .4);
      XSTAIRS.push({ x0: xa, x1: xb, z0: ZG.sz0, z1: ZG.sz1, ax: 'x', a0: xa, a1: xb, h0, h1 });
      rc(xa, ZG.sz0 - .45, xb, ZG.sz0 + .1); rc(xa, ZG.sz1 - .1, xb, ZG.sz1 + .45);
    };
    stair(18, 30, 0, ZG.t1[4]); stair(30, 37, ZG.t1[4], ZG.t2[4]); stair(37, 42, ZG.t2[4], ZG.t3[4]);
    // a teraszok lapos tetői (a lépcsők után, hogy a lépcső számítson először)
    for (const t of [ZG.t3, ZG.t2, ZG.t1]) XSTAIRS.push({ x0: t[0], x1: t[2], z0: t[1], z1: t[3], ax: 'x', a0: 0, a1: 0, h0: t[4], h1: t[4] });
    // ütközők a teraszok szélén (a lépcső bejáratánál nyitva)
    const edge = ([x0, z0, x1, z1]) => { rc(x0 - .25, z0 - .25, x1 + .25, z0 + .25); rc(x0 - .25, z1 - .25, x1 + .25, z1 + .25); rc(x1 - .25, z0, x1 + .25, z1); rc(x0 - .25, z0, x0 + .25, ZG.sz0 - .05); rc(x0 - .25, ZG.sz1 + .05, x0 + .25, z1); };
    edge(ZG.t1); edge(ZG.t2); edge(ZG.t3);
    // a Hold temploma: kék mázas falak, arany holdsarló a tetején
    const [s0, , s1] = [45, 0, 53], y0 = ZG.t3[4];
    box('glaze', s0, y0, -2303, s1, y0 + 3.6, -2297); box('gold', s0 - .1, y0 + 3.6, -2303.1, s1 + .1, y0 + 3.8, -2296.9);
    box('dark', s0 - .03, y0, -2300.6, s0 + .05, y0 + 2.4, -2299.4); box('gold', s0 - .08, y0 + 2.4, -2300.75, s0 + .06, y0 + 2.55, -2299.25);
    rc(s0 - .1, -2303.1, s1 + .1, -2296.9);
    { const cr = new THREE.TorusGeometry(.75, .12, 8, 24, Math.PI * 1.3); cr.rotateY(Math.PI / 2); cr.rotateX(-.3); cr.translate(49, y0 + 4.9, -2300); add('gold', cr); cyl('gold', 49, y0 + 3.8, -2300, .06, .06, .5, 6); }
    trig('moon', 44, -2300, 2.6, y0);
    lights.push([44, y0 + 2.5, -2301.5, 'lamp'], [44, y0 + 2.5, -2298.5, 'lamp']);
  }

  /* ---------- pálmaligetek és lámpák ---------- */
  { const P = [];
    const grove = (x0, z0, x1, z1, n) => { for (let i = 0; i < n; i++) P.push({ x: R(x0, x1), z: R(z0, z1), h: R(5, 8.5), ry: sr() * 6.3, lean: R(-.12, .12) }); };
    grove(-60, -2249, 4, -2236, 22); grove(-46, -2366, -10, -2352, 12); grove(12, -2246, 66, -2234, 14); grove(20, -2366, 66, -2356, 12);
    for (const p of P) collider(p.x, p.z, .35);
    const tg = new THREE.CylinderGeometry(.13, .2, 1, 7, 6); tg.translate(0, .5, 0);
    root.add(instanced(tg, MM.bark, P.map(p => ({ x: p.x, z: p.z, rz: p.lean, ry: p.ry, sx: 1, sy: p.h, sz: 1 }))));
    const fr = []; for (let k = 0; k < 9; k++) { const g = new THREE.PlaneGeometry(.7, 3, 1, 5); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) + 1.5; a.setZ(i, -y * y * .09); a.setY(i, y * .9); } g.rotateX(-.35); g.rotateY(k / 9 * Math.PI * 2); fr.push(g); }
    const crown = mergeGeometries(fr); crown.computeVertexNormals();
    root.add(instanced(crown, MM.frond, P.map(p => ({ x: p.x + Math.sin(p.lean) * -p.h * .9 * Math.cos(p.ry) * 0, y: p.h, z: p.z, ry: p.ry, s: R(.9, 1.15) })), { cast: true }));
    const dg = new THREE.SphereGeometry(.28, 8, 6); dg.scale(1, 1.3, 1);
    root.add(instanced(dg, MM.date, P.filter((p, i) => i % 2).map(p => ({ x: p.x + .2, y: p.h - .45, z: p.z + .1 }))));
    trig('grove', -30, -2242, 8); trig('grove', 38, -2240, 8);
  }
  { const L = [[-62, -2306], [-40, -2306], [-18, -2294], [4, -2306], [12, -2310], [12, -2290], [26, -2296], [-62, -2294]];
    for (const [x, z] of L) { cyl('bronze', x, 0, z, .09, .06, 2.3, 8); cyl('bronze', x, 0, z, .22, .2, .12, 10); const lb = new THREE.BoxGeometry(.3, .42, .3); lb.translate(x, 2.25, z); add('lamp', lb); LANTERNS.push([x, 2.5, z]); collider(x, z, .22); } }
  for (const [x, y, z] of lights) LANTERNS.push([x, y, z]);

  /* ---------- szereplők ---------- */
  const NPC = (id, x, z, tx, tz, name, look, y = 0, extra = {}) => { const n = { id, x, z, ry: Math.atan2(tx - x, tz - z), name, look, talkX: tx, talkZ: tz, ...(y ? { y } : {}), ...extra }; NPCS.push(n); CITY_NPC.push(n);
    const p = makePerson(look); p.object.position.set(x, y + .05, z); p.object.rotation.y = n.ry; root.add(p.object); n.person = p; people.push({ p, still: true, x, z }); collider(x, z, .45); return n; };
  NPC('urcaptain', -67.2, -2306.2, -66.4, -2304.4, 'Ziusudra, a hajóskapitány', 1);
  NPC('innkeeper', -56, -2291, -53.9, -2291, 'Kubatum, a fogadósné', 2);
  NPC('grandma', -25, -2302.9, -25, -2300.9, 'Ninsubur nagymama', 4, 0, { scale: .94 });
  NPC('teacher', -1, -2317.6, -1, -2315.5, 'Lu-Enlil, a tanító', 5);
  NPC('ennigaldi', 18, -2341.4, 18, -2339.2, 'Ennigaldi-Nanna, a főpapnő', 3);
  NPC('gamer', -46, -2285.1, -46, -2287.4, 'Lu-Nanna, a játékos', 6);
  NPC('moonpriest', 44.3, -2300, 42.5, -2300, 'Sin-leqi, a holdpap', 0, ZG.t3[4]);
  // statikus járókelők: a halász nagyapa, a nagynéni, unokatestvérek, tanulók, papnő
  const extra = (look, x, z, ry, s = 1) => { const p = makePerson(look, s); p.object.position.set(x, .05, z); p.object.rotation.y = ry; root.add(p.object); people.push({ p, still: true, x, z }); collider(x, z, .35 * s); };
  extra(3, -69.5, -2322, Math.PI / 2); trig('grandfather', -68, -2322, 2.4);
  extra(2, -14.5, -2303.2, 0);
  extra(5, -18.4, -2300.4, Math.PI / 2, .72); extra(6, -17.2, -2300.4, -Math.PI / 2, .7); trig('cousin', -17.8, -2299.6, 2);
  for (const [x, z] of [[-6.5, -2312.95], [-4.5, -2312.95], [1.5, -2312.95], [3.5, -2310.75], [-5.5, -2310.75]]) extra(2 + Math.abs(Math.round(x * 7)) % 5, x, z, Math.PI, .74);
  extra(4, 15.5, -2307.8, Math.PI);
  // a holdpap a teraszon áll, nem az alsó szinten
  for (const w of people) w.p.object.traverse(o => { if (o.isMesh) o.castShadow = false; });
  // járókelők a főutcán
  const ROUTES = [[[-62, -2299], [6, -2299]], [[-30, -2301.5], [-60, -2301.5]], [[5, -2300.5], [-20, -2300.5]]];
  for (const [i, rt] of ROUTES.entries()) { const p = makePerson(i + 1); p.object.traverse(o => { if (o.isMesh) o.castShadow = false; }); root.add(p.object); people.push({ p, rt, i: 0, x: rt[0][0], z: rt[0][1], sp: R(.8, 1.2) }); }

  /* ---------- összevonás ---------- */
  for (const [k, list] of Object.entries(geos)) {
    if (UVS[k]) list.forEach(g => worldUV(g, UVS[k]));
    const mesh = new THREE.Mesh(mergeGeometries(list), MM[k] || M[k] || MM.mud); mesh.castShadow = k !== 'pave' && k !== 'lamp'; mesh.receiveShadow = true; root.add(mesh);
  }
  XAREAS.push([UR.x0 + .5, UR.z0 + 2, UR.x1 - 1, UR.z1 - 2]);
  rc(UR.x0, UR.z1 - 2, UR.x1, UR.z1); rc(UR.x0, UR.z0, UR.x1, UR.z0 + 2);

  // a térkép rajzához: [x0, z0, x1, z1, szín]
  const MAP = [[UR.x0 - 30, UR.z0, UR.x0, UR.z1, '#3d7f9a'], [UR.x0, UR.z0, -64, UR.z1, '#a89478'], [-64, -2303, 8, -2297, '#d8c6a0'], [8, -2352, 70, -2248, '#cbb48c'],
    [ZG.t1[0], ZG.t1[1], ZG.t1[2], ZG.t1[3], '#a8744a'], [ZG.t2[0], ZG.t2[1], ZG.t2[2], ZG.t2[3], '#b8845a'], [ZG.t3[0], ZG.t3[1], ZG.t3[2], ZG.t3[3], '#c8946a'], [45, -2303, 53, -2297, '#2a5fa8'], [18, -2302, 37, -2298, '#c8a070'],
    [INN.x0, INN.z0, INN.x1, INN.z1, '#e8d6b4'], [SCH.x0, SCH.z0, SCH.x1, SCH.z1, '#cfa676'], [MUS.x0, MUS.z0, MUS.x1, MUS.z1, '#e8d6b4'], [-31, -2316, -19, -2303.5, '#cfa676']];
  const LABELS = [['⛵', -68, -2300], ['🏮', -49, -2288], ['👵', -25, -2308], ['📜', -1, -2313], ['🏛', 18, -2341], ['🌙', 45, -2300]];

  let tAcc = 0;
  return {
    root, TRIG, NPCS, MAP, LABELS,
    inside: me => me.z < -2000,
    // az udvaros épületekben (fogadó, iskola, múzeum) a kamera a falakon belül marad, csak feljebb emelkedik
    clampCam(me, p, ty) {
      if (me.z > -2000) return false;
      // a zikkurat tömbje: ha a kamera beleérne egy teraszba, fölé emeljük
      { let fl = -1; for (const t of [ZG.t3, ZG.t2, ZG.t1]) if (p.x > t[0] - .4 && p.x < t[2] + .4 && p.z > t[1] - .4 && p.z < t[3] + .4) { fl = t[4]; break; }
        if (p.x > 45 - .3 && p.x < 53.3 && p.z > -2303.3 && p.z < -2296.7) fl = Math.max(fl, ZG.t3[4] + 3.8);
        if (fl >= 0 && p.y < fl + 1.2) { p.y = fl + 1.2; return true; } }
      if (me.y > 1) return false;
      const Rr = [INN, SCH, MUS].find(r => me.x > r.x0 && me.x < r.x1 && me.z > r.z0 && me.z < r.z1); if (!Rr) return false;
      const m = .7, dx = p.x - me.x, dz = p.z - me.z; let t = 1;
      if (dx > 0) t = Math.min(t, (Rr.x1 - m - me.x) / dx); else if (dx < 0) t = Math.min(t, (Rr.x0 + m - me.x) / dx);
      if (dz > 0) t = Math.min(t, (Rr.z1 - m - me.z) / dz); else if (dz < 0) t = Math.min(t, (Rr.z0 + m - me.z) / dz);
      t = Math.max(0, t); if (t < 1) { const dy = p.y - ty; p.x = me.x + dx * t; p.z = me.z + dz * t; p.y = ty + dy * Math.max(t, .5) + (1 - t) * 1.6; } return true;
    },
    zone(me) {
      const { x, z, y } = me;
      if (y > 1) { if (y > 13) return ['A Hold temploma', 'a zikkurat csúcsa · Nanna temploma']; if (y > 10) return ['A zikkurat, 2. terasz', `${Math.round(y)} méter magasan`]; return ['A nagy zikkurat', `${Math.round(y)} méter magasan`]; }
      if (x < -63.5) return ['Ur rakpartja', 'a nagy hajó, halászok'];
      if (x > INN.x0 && x < INN.x1 && z > INN.z0 && z < INN.z1) return ['A Hold fogadója', 'szállás, tűzhely, királyi játék'];
      if (x > SCH.x0 && x < SCH.x1 && z > SCH.z0 && z < SCH.z1) return ['Az iskola', 'a „táblaház”, ahol írni tanulnak'];
      if (x > MUS.x0 && x < MUS.x1 && z > MUS.z0 && z < MUS.z1 + 1) return ['Ennigaldi múzeuma', 'Ur régi királyainak kincsei'];
      if (x > 8) return ['A szent körzet', 'Nanna, a holdisten szentélye'];
      if (z > -2303 && z < -2297) return ['Ur főutcája', 'a rakparttól a szent körzetig'];
      if (z > -2252 || z < -2350) return ['Pálmaliget', 'datolyapálmák a városfal tövében'];
      return ['Ur lakónegyede', 'sikátorok, udvaros házak'];
    },
    update(t, dt, me) {
      if (me.z > -2000) return;
      const ship = root.userData.ship; if (ship) { ship.position.y = -.3 + Math.sin(t * .8) * .05; ship.rotation.z = Math.sin(t * .6) * .015; }
      for (const w of people) {
        const far = Math.hypot(w.x - me.x, w.z - me.z) > 70; w.p.object.visible = !far; if (far) continue;
        if (w.still) { w.p.update(dt, 0); continue; }
        const [tx, tz] = w.rt[w.i], dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz);
        if (d < .3) { w.i = (w.i + 1) % w.rt.length; continue; }
        w.x += dx / d * w.sp * dt; w.z += dz / d * w.sp * dt; w.p.object.position.set(w.x, .05, w.z); w.p.object.rotation.y = Math.atan2(dx, dz); w.p.update(dt, w.sp);
      }
    },
  };
}
