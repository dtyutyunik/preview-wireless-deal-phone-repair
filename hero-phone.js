// Hero: a generic phone built in code with three.js, shown taken apart along its
// depth axis, then gliding together. No model file and no real brand: every part
// (glass, display, midframe, board, camera, battery, speaker, port, screws, back)
// is extruded from rounded rectangles and painted with canvas textures.
// Without WebGL, or with reduced motion, the still image in the HTML stays.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const stage = document.querySelector('[data-phone]');
const canvas = stage && stage.querySelector('[data-phone-canvas]');
const params = new URLSearchParams(location.search);
const forced = (params.get('state') || '').replace(/[^a-z]/g, '') || null; // "exploded" | "assembled" (screenshots)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 899px)').matches || matchMedia('(pointer: coarse)').matches;

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

if (stage && canvas && webglOK() && (!reduce || forced)) {
  if (params.has('capture')) document.documentElement.classList.add('capture');
  start().catch((e) => { console.warn('3D phone unavailable, keeping the still image.', e); });
}

async function start() {
  try { await Promise.all([document.fonts.load('800 100px "Barlow Condensed"'), document.fonts.load('700 30px Manrope')]); } catch (e) { /* fonts are optional */ }

  /* ---------- sizes (scene units) ---------- */
  const W = 0.74, H = 1.52, R = 0.115, T = 0.078;
  const SEG = small ? 10 : 18;

  /* ---------- geometry helpers ---------- */
  function rrPath(p, w, h, r, cx = 0, cy = 0) {
    const x = cx - w / 2, y = cy - h / 2;
    p.moveTo(x + r, y);
    p.lineTo(x + w - r, y); p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
    p.lineTo(x + w, y + h - r); p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    p.lineTo(x + r, y + h); p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    p.lineTo(x, y + r); p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return p;
  }
  const rrShape = (w, h, r, cx, cy) => rrPath(new THREE.Shape(), w, h, r, cx, cy);
  function remapUV(g) {
    g.computeBoundingBox();
    const b = g.boundingBox, uv = g.attributes.uv, pos = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - b.min.x) / (b.max.x - b.min.x), (pos.getY(i) - b.min.y) / (b.max.y - b.min.y));
    return g;
  }
  function extrude(shape, depth, bevel = 0.003) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: small ? 2 : 4, curveSegments: SEG });
    g.translate(0, 0, -depth / 2);
    return g;
  }
  const face = (shape, mat) => new THREE.Mesh(remapUV(new THREE.ShapeGeometry(shape, SEG)), mat);
  const rbox = (w, h, d, r, mat) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
  function cnv(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }

  /* ---------- canvas textures ---------- */
  const screenTex = cnv(900, 1848, (x) => {
    const w = 600, h = 1232; x.scale(1.5, 1.5);
    x.fillStyle = '#05070c'; x.fillRect(0, 0, w, h);
    x.save(); x.beginPath(); x.roundRect(14, 14, w - 28, h - 28, 70); x.clip();
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0E1F4D'); g.addColorStop(0.5, '#1F4FB8'); g.addColorStop(1, '#0B1736');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const blob = (cx, cy, r, col) => { const b = x.createRadialGradient(cx, cy, 0, cx, cy, r); b.addColorStop(0, col); b.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = b; x.fillRect(0, 0, w, h); };
    blob(470, 980, 420, 'rgba(255,210,31,.55)');
    blob(90, 1120, 360, 'rgba(224,38,43,.55)');
    blob(160, 260, 380, 'rgba(120,170,255,.14)');
    const dim = x.createLinearGradient(0, 150, 0, 650); dim.addColorStop(0, 'rgba(6,14,40,.35)'); dim.addColorStop(1, 'rgba(6,14,40,0)'); x.fillStyle = dim; x.fillRect(0, 0, w, 700);
    // soft ribbons
    x.globalAlpha = 0.2; x.strokeStyle = '#fff'; x.lineWidth = 2;
    for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(-20, 760 + k * 40); x.bezierCurveTo(200, 640 + k * 30, 380, 980 + k * 20, 640, 820 + k * 30); x.stroke(); }
    x.globalAlpha = 1;
    x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '600 32px Manrope, system-ui, sans-serif'; x.globalAlpha = 0.85; x.fillText('Open daily', 300, 250); x.globalAlpha = 1;
    x.font = '500 172px Manrope, system-ui, sans-serif'; x.fillText('10:00', 300, 430);
    x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.roundRect(140, 474, 320, 70, 35); x.fill();
    x.fillStyle = '#fff'; x.font = '700 31px Manrope, system-ui, sans-serif'; x.fillText('10am to 7pm', 300, 520);
    x.restore();
    x.fillStyle = '#000'; x.beginPath(); x.roundRect(220, 44, 160, 46, 23); x.fill(); // camera pill
    x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.roundRect(210, h - 52, 180, 9, 5); x.fill(); // home bar
  });

  const pcbTex = cnv(768, 1024, (x, w, h) => {
    const r = rng(11);
    x.fillStyle = '#0B4A33'; x.fillRect(0, 0, w, h);
    const n = x.createRadialGradient(w * .4, h * .3, 50, w * .4, h * .3, w);
    n.addColorStop(0, 'rgba(60,140,90,.25)'); n.addColorStop(1, 'rgba(0,0,0,.25)');
    x.fillStyle = n; x.fillRect(0, 0, w, h);
    x.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
      x.strokeStyle = r() < .7 ? 'rgba(214,170,84,.55)' : 'rgba(120,200,150,.35)';
      x.lineWidth = 1 + r() * 2.5;
      let px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 4; k++) { if (r() < .5) px += (r() - .5) * 260; else py += (r() - .5) * 260; x.lineTo(px, py); }
      x.stroke();
      x.fillStyle = '#E0C070'; x.beginPath(); x.arc(px, py, 3 + r() * 2, 0, 7); x.fill();
    }
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '600 18px monospace';
    for (let i = 0; i < 26; i++) {
      const bx = r() * (w - 80), by = r() * (h - 60), bw = 24 + r() * 70, bh = 16 + r() * 50;
      x.strokeRect(bx, by, bw, bh); x.fillText((r() < .5 ? 'C' : 'R') + Math.floor(r() * 90 + 1), bx, by - 4);
    }
    for (let i = 0; i < 400; i++) { x.fillStyle = r() < .5 ? '#C9A24E' : '#8a7a5a'; x.fillRect(r() * w, r() * h, 3, 3); }
  });

  const batteryTex = cnv(640, 1040, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#22262E'); g.addColorStop(1, '#14171C');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#EEF2F7'; x.fillRect(0, 70, w, 160);
    x.fillStyle = '#0E1525'; x.textAlign = 'left';
    x.font = '800 74px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('Li-ion POLYMER', 44, 160);
    x.font = '700 30px Manrope, system-ui, sans-serif'; x.fillText('Rechargeable battery', 46, 206);
    x.fillStyle = 'rgba(255,255,255,.82)'; x.font = '600 26px Manrope, system-ui, sans-serif';
    ['Do not puncture, crush', 'or expose to heat.', 'Do not dispose of in fire.', 'Recycle properly.'].forEach((s, i) => x.fillText(s, 46, 310 + i * 40));
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 5;
    // recycle-style triangle
    x.beginPath(); x.moveTo(110, 560); x.lineTo(160, 650); x.lineTo(60, 650); x.closePath(); x.stroke();
    // crossed bin
    x.strokeRect(220, 575, 60, 75); x.beginPath(); x.moveTo(205, 560); x.lineTo(295, 665); x.moveTo(295, 560); x.lineTo(205, 665); x.stroke();
    // barcode
    const r = rng(5); let bx = 46;
    x.fillStyle = 'rgba(255,255,255,.9)';
    while (bx < 560) { const bw = 2 + Math.floor(r() * 6); x.fillRect(bx, 740, bw, 110); bx += bw + 2 + Math.floor(r() * 5); }
    x.font = '600 22px monospace'; x.fillText('0 48392 10357 2', 46, 884);
    x.fillStyle = '#E8C21C'; x.fillRect(0, h - 54, w, 54);
    x.fillStyle = '#0E1525'; x.font = '800 28px Manrope, system-ui, sans-serif'; x.fillText('PULL', 46, h - 17);
  });

  const meshTex = cnv(256, 128, (x, w, h) => {
    x.fillStyle = '#16181d'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#3a3e47';
    for (let yy = 8; yy < h; yy += 10) for (let xx = 8 + ((yy / 10) % 2) * 5; xx < w; xx += 10) { x.beginPath(); x.arc(xx, yy, 3, 0, 7); x.fill(); }
  });

  const brushed = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); const r = rng(3);
    x.fillStyle = '#888'; x.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 900; i++) { const v = 100 + r() * 90; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, r() * 64, 512, 1); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 8); return t;
  })();

  /* ---------- materials ---------- */
  const M = {
    glass: small
      ? new THREE.MeshPhysicalMaterial({ color: '#dfe9ff', roughness: .03, metalness: 0, transparent: true, opacity: .2, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false })
      : new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .03, metalness: 0, transmission: 1, thickness: .04, ior: 1.5, transparent: true, clearcoat: 1, clearcoatRoughness: .02, attenuationColor: new THREE.Color('#eef4ff'), attenuationDistance: 2, envMapIntensity: .7, specularIntensity: .6 }),
    glassClear: new THREE.MeshPhysicalMaterial({ color: '#e8f0ff', roughness: .02, transparent: true, opacity: .1, clearcoat: 1, envMapIntensity: 1.5, depthWrite: false }),
    glassInk: new THREE.MeshStandardMaterial({ color: '#05070c', roughness: .3 }),
    screen: new THREE.MeshStandardMaterial({ map: screenTex, emissiveMap: screenTex, emissive: '#ffffff', emissiveIntensity: .85, roughness: .35 }),
    panel: new THREE.MeshPhysicalMaterial({ color: '#2a2e36', metalness: .7, roughness: .38, clearcoat: .4 }),
    flex: new THREE.MeshStandardMaterial({ color: '#C77A1E', roughness: .45, metalness: .2 }),
    alu: new THREE.MeshPhysicalMaterial({ color: '#CDD3DC', metalness: .95, roughness: .2, roughnessMap: brushed, anisotropy: .7, clearcoat: .35, clearcoatRoughness: .2 }),
    plate: new THREE.MeshPhysicalMaterial({ color: '#7D8694', metalness: .85, roughness: .32, roughnessMap: brushed }),
    plateDark: new THREE.MeshPhysicalMaterial({ color: '#4A515C', metalness: .8, roughness: .5 }),
    band: new THREE.MeshStandardMaterial({ color: '#3a3f48', roughness: .55 }),
    pcbEdge: new THREE.MeshStandardMaterial({ color: '#0A3E2B', roughness: .5 }),
    pcb: new THREE.MeshPhysicalMaterial({ map: pcbTex, roughness: .5, clearcoat: .6, clearcoatRoughness: .25 }),
    chip: new THREE.MeshStandardMaterial({ color: '#121419', roughness: .45, metalness: .1 }),
    shield: new THREE.MeshPhysicalMaterial({ color: '#D7DCE3', metalness: 1, roughness: .3 }),
    gold: new THREE.MeshStandardMaterial({ color: '#D9B25A', metalness: 1, roughness: .28 }),
    batt: new THREE.MeshPhysicalMaterial({ map: batteryTex, metalness: .15, roughness: .55, clearcoat: .25, clearcoatRoughness: .4 }),
    foil: new THREE.MeshPhysicalMaterial({ color: '#9aa1ac', metalness: .9, roughness: .3 }),
    darkMetal: new THREE.MeshPhysicalMaterial({ color: '#2b2f37', metalness: .85, roughness: .35 }),
    lensBody: new THREE.MeshStandardMaterial({ color: '#0d0f13', roughness: .4, metalness: .3 }),
    lensGlass: new THREE.MeshPhysicalMaterial({ color: '#0a0d1a', roughness: .05, metalness: .2, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 600], envMapIntensity: 2 }),
    ring: new THREE.MeshPhysicalMaterial({ color: '#E6EAF0', metalness: 1, roughness: .12 }),
    mesh: new THREE.MeshStandardMaterial({ map: meshTex, roughness: .7 }),
    back: new THREE.MeshPhysicalMaterial({ color: '#E4EAF2', roughness: .2, metalness: .05, clearcoat: 1, clearcoatRoughness: .12, sheen: .6, sheenRoughness: .4, sheenColor: new THREE.Color('#d8e4ff'), iridescence: .25, iridescenceIOR: 1.3 }),
    screw: new THREE.MeshPhysicalMaterial({ color: '#B8BEC8', metalness: 1, roughness: .22 }),
  };

  /* ---------- parts ---------- */
  const root = new THREE.Group();
  let glassMesh;
  const parts = [];
  function part(name, label, build, exp, opt = {}) {
    const g = new THREE.Group(); build(g); root.add(g);
    g.userData = { name, label, exp: new THREE.Vector3(...exp.p), expR: new THREE.Euler(...(exp.r || [0, 0, 0])), home: new THREE.Vector3(...(opt.home || [0, 0, 0])), delay: opt.delay || 0, anchor: opt.anchor ? new THREE.Vector3(...opt.anchor) : null, side: opt.side || 'r', mobile: opt.mobile !== false };
    parts.push(g); return g;
  }

  // Back glass with camera island
  part('back', 'Back glass', (g) => {
    const bs = rrShape(W, H, R); bs.holes.push(rrPath(new THREE.Path(), .27, .29, .06, -.18, .51));
    g.add(new THREE.Mesh(extrude(bs, .006, .004), M.back));
    const is = rrShape(.3, .32, .07, -.18, .51); is.holes.push(rrPath(new THREE.Path(), .27, .29, .06, -.18, .51));
    const isl = new THREE.Mesh(extrude(is, .012, .003), M.alu); isl.position.z = -.006; g.add(isl);
    const win = new THREE.Mesh(extrude(rrShape(.27, .29, .06, -.18, .51), .004, .001), M.glassInk); win.position.z = -.008; g.add(win);
    [[-.24, .58], [-.12, .44], [-.24, .44]].forEach(([x, y], i) => {
      const rr = new THREE.Mesh(new THREE.TorusGeometry(i === 2 ? .018 : .05, .008, 10, 40), M.ring); rr.position.set(x, y, -.016); g.add(rr);
      const lg = new THREE.Mesh(new THREE.CircleGeometry(i === 2 ? .018 : .05, 32), M.lensGlass); lg.position.set(x, y, -.0165); lg.rotation.y = Math.PI; g.add(lg);
    });
  }, { p: [.12, -.1, -.95], r: [.05, .1, -.04] }, { home: [0, 0, -.036], delay: .28, anchor: [.22, -H / 2 + .02, 0], side: 'r', mobile: false });

  // Battery
  part('battery', 'Battery', (g) => {
    const bw = .44, bh = .76, cy = -.24, cx = -.09;
    g.add(new THREE.Mesh(extrude(rrShape(bw, bh, .03, cx, cy), .03, .004), M.foil));
    const f = face(rrShape(bw - .012, bh - .012, .026, cx, cy), M.batt); f.position.z = .0191; g.add(f);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(.06, .1, .004), M.flex); tab.position.set(cx + .14, cy + bh / 2 + .04, .012); g.add(tab);
    const conn = rbox(.07, .035, .008, .002, M.chip); conn.position.set(cx + .14, cy + bh / 2 + .09, .014); g.add(conn);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(bw - .03, .003, .002), M.foil); seam.position.set(cx, cy + bh / 2 - .012, .0195); g.add(seam);
  }, { p: [.26, -.3, -.4], r: [.06, .32, .05] }, { home: [0, 0, -.012], delay: 0, anchor: [-.26, -.56, .02], side: 'l' });

  // Logic board (L shaped) with chips, shields and connectors
  part('board', 'Logic board', (g) => {
    const s = new THREE.Shape();
    s.moveTo(-.05, .16); s.lineTo(.33, .16); s.lineTo(.33, -.38); s.lineTo(.16, -.38); s.lineTo(.16, .05); s.lineTo(-.05, .05); s.lineTo(-.05, .16);
    const s2 = new THREE.Shape(); // upper block
    rrPath(s2, .38, .58, .05, .14, .42);
    [s, s2].forEach((sh) => {
      g.add(new THREE.Mesh(extrude(sh, .008, .0015), M.pcbEdge));
      const f = face(sh, M.pcb); f.position.z = .0056; g.add(f);
    });
    const add = (mesh, x, y, z) => { mesh.position.set(x, y, z); g.add(mesh); };
    add(rbox(.2, .16, .012, .003, M.shield), .2, .56, .012);
    add(rbox(.11, .11, .008, .002, M.chip), .03, .58, .01);
    add(rbox(.16, .12, .01, .003, M.shield), .14, .34, .011);
    add(rbox(.07, .07, .007, .002, M.chip), .27, .27, .009);
    add(rbox(.09, .06, .007, .002, M.chip), .25, -.05, .009);
    add(rbox(.08, .12, .009, .002, M.shield), .25, -.22, .01);
    add(rbox(.05, .03, .006, .001, M.chip), .03, .22, .009);
    [[-.0, .7, .1, .022], [.27, .12, .04, .07], [.27, -.33, .06, .03]].forEach(([x, y, w, h]) => {
      add(rbox(w, h, .008, .002, M.gold), x, y, .01);
    });
  }, { p: [.08, .1, .02], r: [-.05, .1, .03] }, { home: [0, 0, -.006], delay: .02, anchor: [.33, .55, .01], side: 'r' });

  // Rear camera module
  part('camera', 'Camera', (g) => {
    g.add(at(rbox(.28, .32, .012, .03, M.alu), -.18, .51, -.012));
    g.add(at(rbox(.26, .3, .03, .028, M.darkMetal), -.18, .51, 0));
    [[-.24, .58, .045], [-.12, .44, .045]].forEach(([x, y, r]) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .05, 40), M.lensBody); b.rotation.x = Math.PI / 2; b.position.set(x, y, .02); g.add(b);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .006, 10, 40), M.ring); ring.position.set(x, y, .045); g.add(ring);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(r * .66, .003, 8, 40), M.ring); ring2.position.set(x, y, .04); g.add(ring2);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(r * .9, 32, 12, 0, Math.PI * 2, 0, .5), M.lensGlass); gl.rotation.x = Math.PI / 2; gl.position.set(x, y, .03); gl.scale.z = .5; g.add(gl);
    });
    const fl = new THREE.Mesh(new THREE.BoxGeometry(.05, .12, .003), M.flex); fl.position.set(-.04, .36, -.01); g.add(fl);
  }, { p: [-.06, .44, .2], r: [.15, .4, .06] }, { home: [0, 0, -.034], delay: .04, anchor: [-.31, .62, .02], side: 'l' });

  // Loudspeaker
  part('speaker', null, (g) => { // loudspeaker: shown, not labeled (the bottom gets crowded)
    g.add(at(rbox(.22, .09, .016, .012, M.chip), -.2, -.68, -.004));
    g.add(at(rbox(.19, .07, .022, .01, M.chip), -.2, -.68, .002));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.165, .05), M.mesh); f.position.set(-.2, -.68, .0132); g.add(f);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(.03, .02, .004), M.gold); pad.position.set(-.07, -.66, .006); g.add(pad);
  }, { p: [-.02, -.2, .12], r: [.2, .3, -.08] }, { home: [0, 0, -.012], delay: .06, anchor: [-.1, -.68, .013], side: 'r', mobile: false });

  // Charging port
  part('port', 'Charging port', (g) => {
    g.add(at(rbox(.13, .05, .034, .012, M.shield), 0, -.7, 0));
    const rim = rbox(.1, .03, .012, .014, M.ring); rim.position.set(0, -.7, .014); g.add(rim);
    const slot = rbox(.086, .02, .01, .009, M.lensBody); slot.position.set(0, -.7, .017); g.add(slot);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(.06, .006, .004), M.gold); tongue.position.set(0, -.7, .0225); g.add(tongue);
    const brk = rbox(.18, .03, .006, .004, M.alu); brk.position.set(0, -.67, .004); g.add(brk);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(.2, .05, .003), M.flex); fl.position.set(.07, -.65, -.008); g.add(fl);
  }, { p: [.12, -.2, .06], r: [.25, .35, .06] }, { home: [0, 0, -.012], delay: .06, anchor: [.07, -.7, .02], side: 'r' });

  // Vibration motor (unlabeled detail)
  part('taptic', null, (g) => {
    g.add(at(rbox(.13, .06, .022, .01, M.foil), .22, -.66, 0));
  }, { p: [.24, -.24, -.02], r: [.1, .1, .12] }, { home: [0, 0, -.012], delay: .06 });

  // Screws (one label for the set)
  const screwSpots = [[.31, .68], [-.02, .7], [.31, .2], [.2, -.1], [-.31, -.68], [.31, -.6]];
  screwSpots.forEach(([x, y], i) => {
    part('screw' + i, i === 0 ? 'Screws' : null, (g) => {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .008, 24), M.screw); head.rotation.x = Math.PI / 2; head.position.set(x, y, .003); g.add(head);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .03, 10), M.darkMetal); shaft.rotation.x = Math.PI / 2; shaft.position.set(x, y, -.012); g.add(shaft);
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(.024, .004, .002), M.chip); c1.position.set(x, y, .0075); g.add(c1);
      const c2 = c1.clone(); c2.rotation.z = Math.PI / 2; g.add(c2);
    }, { p: [x * .18 + .04, y * .18 + .04, .2 + (i % 3) * .04], r: [.5 + i * .2, .3 * i, .3] }, { home: [0, 0, .003], delay: .1 + i * .012, anchor: i === 0 ? [x + .025, y, .006] : null, side: 'r', mobile: false });
  });

  // Midframe: aluminum band with buttons and antenna lines, and the mid plate
  part('frame', 'Midframe', (g) => {
    const s = rrShape(W, H, R); s.holes.push(rrPath(new THREE.Path(), W - .028, H - .028, R - .014));
    g.add(new THREE.Mesh(extrude(s, T - .006, .003), M.alu));
    // mid plate: openings for camera, board connectors and the port flex
    const ps = rrShape(W - .03, H - .03, R - .015);
    ps.holes.push(rrPath(new THREE.Path(), .24, .27, .05, -.18, .51), rrPath(new THREE.Path(), .06, .14, .02, .26, .02), rrPath(new THREE.Path(), .16, .05, .02, .05, -.6));
    const plate = new THREE.Mesh(extrude(ps, .004, .0012), M.plate); plate.position.z = .016; g.add(plate);
    // recessed battery bay outline, ribs and screw posts
    const bay = rrShape(.47, .8, .04, -.09, -.24); bay.holes.push(rrPath(new THREE.Path(), .45, .78, .035, -.09, -.24));
    const bayM = new THREE.Mesh(extrude(bay, .01, .001), M.alu); bayM.position.z = .021; g.add(bayM);
    const bayFloor = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(.45, .78, .035, -.09, -.24), SEG), M.plateDark); bayFloor.position.z = .0186; g.add(bayFloor);
    [[.05, .17, .38, .012], [.24, -.12, .012, .5], [-.09, .2, .012, .1], [.15, .78 / 2 - .2, .012, .3]].forEach(([x, y, w, h]) => {
      const rib = rbox(w, h, .012, .004, M.alu); rib.position.set(x, y, .022); g.add(rib);
    });
    [[.31, .68], [-.02, .7], [.31, .2], [.2, -.1], [-.31, -.68], [.31, -.6]].forEach(([x, y]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.022, .024, .014, 20), M.alu); post.rotation.x = Math.PI / 2; post.position.set(x, y, .022); g.add(post);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(.009, 16), M.chip); hole.position.set(x, y, .0292); g.add(hole);
    });
    const btn = (x, y, h) => { const b = rbox(.012, h, .02, .005, M.alu); b.position.set(x, y, 0); g.add(b); };
    btn(W / 2 + .004, .28, .2); btn(-W / 2 - .004, .36, .1); btn(-W / 2 - .004, .22, .1); btn(-W / 2 - .004, .5, .05);
    [[-.25, H / 2], [.25, -H / 2]].forEach(([x, y]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.012, .016, T - .01), M.band); b.position.set(x, y, 0); g.add(b); });
    [[W / 2, .62], [-W / 2, -.6]].forEach(([x, y]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.016, .012, T - .01), M.band); b.position.set(x, y, 0); g.add(b); });
    for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .02, 10), M.chip); h.position.set(-.2 + i * .022, -H / 2, 0); g.add(h); }
  }, { p: [.0, .04, .36], r: [-.04, .12, -.03] }, { home: [0, 0, 0], delay: .14, anchor: [-W / 2 + .06, H / 2 - .015, 0], side: 'l', mobile: false });

  // Display panel with screen and flex cable
  part('display', 'Display', (g) => {
    g.add(new THREE.Mesh(extrude(rrShape(W - .02, H - .02, R - .01), .006, .001), M.panel));
    const f = face(rrShape(W - .024, H - .024, R - .012), M.screen); f.position.z = .0042; g.add(f);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(.16, .1, .003), M.flex); fl.position.set(.06, -H / 2 + .08, -.006); g.add(fl);
  }, { p: [-.1, .08, .86], r: [-.03, .1, .02] }, { home: [0, 0, .033], delay: .2, anchor: [-W / 2 + .02, -.25, 0], side: 'l', mobile: false });

  // Front glass
  part('glass', 'Front glass', (g) => {
    glassMesh = new THREE.Mesh(extrude(rrShape(W - .004, H - .004, R - .002), .006, .002), M.glass); g.add(glassMesh);
    const ink = rrShape(W - .01, H - .01, R - .005); ink.holes.push(rrPath(new THREE.Path(), W - .05, H - .05, R - .025));
    const inkM = new THREE.Mesh(new THREE.ShapeGeometry(ink, SEG), M.glassInk); inkM.position.z = -.0031; g.add(inkM);
  }, { p: [-.24, .14, 1.18], r: [-.05, .12, .03] }, { home: [0, 0, .043], delay: .26, anchor: [-W / 2, .55, 0], side: 'l' });

  /* ---------- renderer, scene, lights ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!forced });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .85;
  const key = new THREE.DirectionalLight('#fff6e8', 2.4); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#a9c6ff', 3); rim.position.set(4, 1.5, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight('#cfdcff', .8); fill.position.set(4, -1, 3); scene.add(fill);
  const warm = new THREE.DirectionalLight('#FFD21F', 1.4); warm.position.set(-4, -2, -3); scene.add(warm);
  scene.add(new THREE.HemisphereLight('#dbe6ff', '#1F4FB8', .35));
  scene.add(root);

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 50);

  /* ---------- labels ---------- */
  const labelBox = stage.querySelector('[data-phone-labels]');
  const labeled = parts.filter((p) => p.userData.label && p.userData.anchor && (!small || p.userData.mobile));
  labeled.forEach((p) => {
    const li = document.createElement('li');
    li.className = 'phone3d__label' + (p.userData.side === 'l' ? ' is-left' : '');
    li.innerHTML = '<i></i><span></span>';
    li.querySelector('span').textContent = p.userData.label;
    labelBox.appendChild(li); p.userData.el = li;
  });

  /* ---------- state ---------- */
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let target = forced === 'assembled' ? 1 : 0;
  let drive = target, prog = target;  // drive moves linearly toward target; prog follows smoothly
  let mode = forced ? 'fixed' : 'auto';
  const btn = stage.querySelector('[data-phone-toggle]');
  const user = { x: 0, y: 0, vx: 0, vy: 0, down: false, lx: 0, ly: 0 };
  const EXP_R = new THREE.Euler(.3, -.62, .06), WHOLE_R = new THREE.Euler(.12, -.56, .03);
  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();

  function paintButton() {
    if (!btn) return;
    btn.textContent = target > .5 ? 'Take it apart' : 'Put it back together';
    btn.setAttribute('aria-pressed', target > .5 ? 'false' : 'true');
  }
  if (btn && !forced) {
    btn.hidden = false; paintButton();
    btn.addEventListener('click', () => { mode = 'manual'; target = target > .5 ? 0 : 1; paintButton(); wake(); });
  }
  if (mode === 'auto') {
    // hold the exploded view for a moment once most of the stage is on screen, then assemble
    const seen = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return;
      seen.disconnect();
      setTimeout(() => { if (mode === 'auto') { target = 1; paintButton(); wake(); } }, 1600);
    }, { threshold: .55 });
    seen.observe(stage);
    const startTop = Math.min(stage.getBoundingClientRect().top + scrollY, innerHeight - stage.offsetHeight * .6);
    addEventListener('scroll', () => {
      if (mode !== 'auto') return;
      const sp = clamp((startTop - stage.getBoundingClientRect().top) / (stage.offsetHeight * .45));
      if (sp > .02) { target = 1; paintButton(); }
      drive = Math.max(drive, sp);
      wake();
    }, { passive: true });
  }

  // drag to rotate
  canvas.addEventListener('pointerdown', (e) => { user.down = true; user.lx = e.clientX; user.ly = e.clientY; canvas.setPointerCapture(e.pointerId); wake(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!user.down) return;
    const dx = e.clientX - user.lx, dy = e.clientY - user.ly; user.lx = e.clientX; user.ly = e.clientY;
    user.vy = dx * .009; user.vx = dy * .006; user.y += user.vy; user.x = clamp(user.x + user.vx, -.6, .6);
  });
  const up = () => { user.down = false; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  /* ---------- layout ---------- */
  let vw = 1, vh = 1;
  const clock = new THREE.Clock();
  let running = false, visible = true, idleT = 0;
  function resize() {
    vw = stage.clientWidth; vh = stage.clientHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
    wake();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  /* ---------- frame ---------- */
  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), .05);
    idleT += dt;
    if (mode !== 'fixed') {
      const step = dt * .42;
      drive += clamp(target - drive, -step, step);
      prog += (drive - prog) * (1 - Math.exp(-dt * 6));
    } else { drive = prog = target; }

    // per part
    const span = .66;
    parts.forEach((p) => {
      const u = p.userData;
      const k = target >= .5 || mode === 'fixed' ? u.delay : (.3 - u.delay);
      const lt = ease(clamp((prog - k) / span));
      p.position.lerpVectors(u.exp, u.home, lt);
      qa.setFromEuler(u.expR); qb.identity(); tmpQ.slerpQuaternions(qa, qb, lt); p.quaternion.copy(tmpQ);
      u.lt = lt;
    });

    // whole-object rotation: view angle + idle sway + drag
    if (!user.down) { user.y *= Math.exp(-dt * .5); user.x *= Math.exp(-dt * .8); }
    const sway = mode === 'fixed' ? 0 : 1;
    const e = ease(clamp(prog));
    root.rotation.set(
      THREE.MathUtils.lerp(EXP_R.x, WHOLE_R.x, e) + Math.sin(idleT * .5) * .035 * sway + user.x,
      THREE.MathUtils.lerp(EXP_R.y, WHOLE_R.y, e) + Math.sin(idleT * .32) * .07 * sway + user.y,
      THREE.MathUtils.lerp(EXP_R.z, WHOLE_R.z, e)
    );
    root.position.set(THREE.MathUtils.lerp(.1, small ? .24 : .12, e), Math.sin(idleT * .8) * .015 * sway + THREE.MathUtils.lerp(0, small ? -.02 : .06, e), 0);
    glassMesh.material = parts.find((p) => p.userData.name === 'glass').userData.lt > .85 ? M.glassClear : M.glass;

    // camera distance fits the stage (portrait stages need to back off)
    const fitH = THREE.MathUtils.lerp(small ? 2.45 : 2.9, small ? 2.15 : 1.98, e), fitW = THREE.MathUtils.lerp(small ? 2.9 : 3.1, 1.6, e);
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(fitH / 2 / tanH, fitW / 2 / (tanH * camera.aspect));
    camera.position.set(0, small ? -.02 : 0, dist);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);

    // labels follow their parts
    root.updateMatrixWorld();
    labeled.forEach((p) => {
      const u = p.userData;
      tmpV.copy(u.anchor).applyMatrix4(p.matrixWorld).project(camera);
      const x = (tmpV.x * .5 + .5) * vw, y = (-tmpV.y * .5 + .5) * vh;
      const op = 1 - clamp(u.lt / .35);
      u.el.style.opacity = op.toFixed(3);
      if (!u.w) u.w = u.el.offsetWidth || 120;
      let side = u.side;
      if (side === 'l' && x - u.w < 10) side = 'r';
      else if (side === 'r' && x + u.w > vw - 10) side = 'l';
      if (u.shown !== side) { u.el.classList.toggle('is-left', side === 'l'); u.shown = side; }
      u.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(${side === 'l' ? '-100%' : '0'}, -50%)`;
    });

    stage.classList.toggle('is-whole', prog > .96);
    if (forced) { stage.dataset.ready = '1'; document.title = 'READY'; }
    requestAnimationFrame(frame);
  }
  function wake() {
    if (running || !visible || document.hidden) return;
    running = true; clock.getDelta(); requestAnimationFrame(frame);
  }
  function sleep() { running = false; }

  new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); else sleep(); }, { rootMargin: '80px' }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); else wake(); });

  stage.classList.add('is-live');
  wake();
}
