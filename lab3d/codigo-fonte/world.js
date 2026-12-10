/* MontaPC 3D – modelo procedural do computador (unidades em centímetros) */
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BT = 0.08;              // metade da espessura da placa-mãe (face superior em z = BT)
const PLACA_INST = { pos: V(9.4, 28.75, -9.3), quat: quatBasis(V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0)) };
const PLACA_BANC = { pos: V(-42, 0.55, 0), quat: quatBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)) };

function quatBasis(x, y, z) {
  const m = new THREE.Matrix4().makeBasis(x, y, z);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

export function mat(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({
    color, metalness: o.metal ?? 0.15, roughness: o.rough ?? 0.6,
    transparent: o.opacity != null && o.opacity < 1, opacity: o.opacity ?? 1,
    map: o.map || null, side: o.side || THREE.FrontSide, depthWrite: o.depthWrite ?? true
  });
  if (o.emissive) { m.emissive.set(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  m.userData.e0 = m.emissive.clone(); m.userData.ei0 = m.emissiveIntensity;
  m.userData.op0 = m.opacity; m.userData.tr0 = m.transparent; m.userData.dw0 = m.depthWrite;
  return m;
}
const mats = (m) => Array.isArray(m.material) ? m.material : (m.material ? [m.material] : []);
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
function cyl(r, h, m, axis = 'y', seg = 24, r2) {
  const g = new THREE.CylinderGeometry(r, r2 ?? r, h, seg);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  if (axis === 'x') g.rotateZ(Math.PI / 2);
  return new THREE.Mesh(g, m);
}
function at(obj, x, y, z) { obj.position.set(x, y, z); return obj; }

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.userData = { canvas: c, ctx: g };
  return t;
}
function label(g, text, x, y, size = 22, color = '#e8eef5', align = 'center', bold = true) {
  g.font = (bold ? 'bold ' : '') + size + 'px Arial, sans-serif';
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}

export class PCWorld {
  constructor(scene) {
    this.scene = scene;
    this.parts = new Map();
    this.rotors = [];
    this.flows = [];
    this.tweens = [];
    this.screws = [];
    this.powered = true;
    this.explodeT = 0;
    this.marks = { hover: null, sel: null, mission: new Map() };
    this.dimSet = null;
    this.thermal = null;

    this.ghostMat = new THREE.MeshBasicMaterial({ color: 0x3fb950, transparent: true, opacity: 0.4, depthWrite: false });
    this.caseRoot = new THREE.Group();
    this.caseRoot.position.set(30, 0, -10);
    this.caseRoot.rotation.y = Math.PI / 2;
    scene.add(this.caseRoot);

    this.buildTable();
    this.buildCase();
    this.buildBoard();
    this.buildBoardComponents();
    this.buildInternals();
    this.buildCables();
    this.buildPeripherals();
    this.buildBins();
    this.caseRoot.updateMatrixWorld(true);
    for (const p of this.parts.values()) this.collectMeshes(p);
    this.screen(['MontaPC 3D', '', 'Clique em uma peça para conhecê-la.'], { title: true });
  }

  /* ---------- registro de peças ---------- */
  addPart(id, obj, parent, o = {}) {
    obj.userData.partId = id;
    obj.userData.info = o.info || id;
    obj.userData.base = obj.position.clone();
    obj.userData.baseQuat = obj.quaternion.clone();
    obj.userData.explode = o.explode || V(0, 0, 0);
    obj.userData.home = parent;
    obj.userData.base0 = obj.position.clone();
    parent.add(obj);
    this.parts.set(id, obj);
    return obj;
  }
  collectMeshes(part) {
    const list = [];
    const walk = (o) => {
      if (o !== part && o.userData.partId) return;
      if (o.isMesh) list.push(o);
      o.children.forEach(walk);
    };
    walk(part);
    part.userData.meshes = list;
  }
  part(id) { return this.parts.get(id); }

  isShown(obj) {
    for (let o = obj; o; o = o.parent) if (!o.visible) return false;
    return true;
  }
  centerOf(id) {
    const p = this.part(id); if (!p) return V(0, 0, 0);
    return this.boxOf(id).getCenter(new THREE.Vector3());
  }
  boxOf(id) {
    const p = this.part(id); const b = new THREE.Box3();
    p.updateMatrixWorld(true);
    (p.userData.meshes || []).forEach(m => { if (m.visible) b.expandByObject(m); });
    if (b.isEmpty()) b.expandByObject(p);
    return b;
  }

  /* ---------- explosão ---------- */
  setExplode(t) {
    this.explodeT = t;
    for (const p of this.parts.values()) {
      if (p.userData.noExplode) continue;
      p.position.copy(p.userData.base).addScaledVector(p.userData.explode, t);
    }
  }

  /* ---------- destaque / transparência ---------- */
  setMark(kind, id) { this.marks[kind] = id; this.refreshMarks(); }
  setMission(ids, color = 0x3fb950) {
    this.marks.mission = new Map((ids || []).map(i => [i, color]));
    this.refreshMarks();
  }
  addMission(id, color) { this.marks.mission.set(id, color); this.refreshMarks(); }
  refreshMarks() {
    for (const p of this.parts.values()) for (const m of p.userData.meshes || []) for (const mt of mats(m)) {
      if (!mt.userData || mt.userData.op0 == null) continue;
      if (mt.userData.e0) { mt.emissive.copy(mt.userData.e0); mt.emissiveIntensity = mt.userData.ei0; }
      const dim = this.dimSet && !this.dimSet.has(p.userData.partId) && !p.userData.noDim;
      mt.transparent = dim ? true : mt.userData.tr0;
      mt.opacity = dim ? Math.min(0.12, mt.userData.op0) : mt.userData.op0;
      mt.depthWrite = dim ? false : (mt.userData.dw0 ?? true);
    }
    const paint = (id, color, k) => {
      const p = this.part(id); if (!p) return;
      p.traverse(o => { if (o.isMesh) for (const mt of mats(o)) if (mt.emissive) { mt.emissive.set(color); mt.emissiveIntensity = k; } });
    };
    for (const [id, c] of this.marks.mission) paint(id, c, 0.55);
    if (this.marks.sel) paint(this.marks.sel, 0x4c8eda, 0.6);
    if (this.marks.hover) paint(this.marks.hover, 0xe3b341, 0.45);
  }
  setDim(ids) { this.dimSet = ids ? new Set(ids) : null; this.refreshMarks(); }
  setXray(ids) {
    (this.xrayHidden || []).forEach(id => { const p = this.part(id); if (p) p.visible = true; });
    this.xrayHidden = [];
    (ids || []).forEach(id => { const p = this.part(id); if (p && p.visible) { p.visible = false; this.xrayHidden.push(id); } });
  }

  /* ---------- modo térmico ---------- */
  setThermal(temps) {
    this.thermal = temps;
    for (const p of this.parts.values()) {
      const id = p.userData.partId;
      for (const m of p.userData.meshes || []) {
        if (!m.userData.mat0) m.userData.mat0 = m.material;
        if (!temps || p.userData.noThermal) { m.material = m.userData.mat0; continue; }
        const t = temps[id] ?? temps._ambiente ?? 28;
        const c = tempColor(t);
        if (!m.userData.matT) { m.userData.matT = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); }
        const mt = m.userData.matT;
        mt.color.copy(c);
        mt.opacity = m.userData.mat0.opacity; mt.transparent = m.userData.mat0.transparent; mt.userData.op0 = mt.opacity; mt.userData.tr0 = mt.transparent;
        m.material = mt;
      }
    }
    this.refreshMarks();
  }

  /* ---------- tela do monitor ---------- */
  screen(lines, o = {}) {
    const t = this.screenTex; const g = t.userData.ctx; const W = 640, H = 360;
    g.fillStyle = o.bg || (o.title ? '#10243f' : '#000'); g.fillRect(0, 0, W, H);
    if (o.title) {
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0d1320'); gr.addColorStop(1, '#1b3a66');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    lines.forEach((l, i) => {
      const big = o.title && i === 0;
      label(g, l, o.title ? W / 2 : 24, (o.title ? 120 : 30) + i * (big ? 50 : 30), big ? 40 : 20,
        o.color || (o.title ? '#ffffff' : '#c9d1d9'), o.title ? 'center' : 'left', big);
    });
    t.needsUpdate = true;
  }

  /* ---------- animações ---------- */
  tween(obj, to, dur = 0.8, done) {
    this.tweens = this.tweens.filter(t => t.obj !== obj);
    this.tweens.push({ obj, p0: obj.position.clone(), q0: obj.quaternion.clone(), to, t: 0, dur, done });
  }
  update(dt, time) {
    if (this.powered) for (const r of this.rotors) if (r.userData.spin !== false) r.rotation[r.userData.axis] += dt * (r.userData.speed || 14);
    for (const tw of [...this.tweens]) {
      tw.t = Math.min(1, tw.t + dt / tw.dur);
      const k = tw.t < 0.5 ? 2 * tw.t * tw.t : 1 - Math.pow(-2 * tw.t + 2, 2) / 2;
      if (tw.to.pos) tw.obj.position.lerpVectors(tw.p0, tw.to.pos, k);
      if (tw.to.quat) tw.obj.quaternion.slerpQuaternions(tw.q0, tw.to.quat, k);
      if (tw.t >= 1) { this.tweens.splice(this.tweens.indexOf(tw), 1); tw.done && tw.done(); }
    }
    for (const f of this.flows) f.update(dt);
    const pulse = 0.5 + 0.5 * Math.sin(time * 5);
    this.ghostMat.opacity = 0.22 + 0.33 * pulse;
    for (const s of this.screws) if (!s.tight && s.mesh.visible) s.mat.emissiveIntensity = 0.3 + 0.7 * pulse;
  }

  /* ---------- fluxos de dados / ar ---------- */
  clearFlows() { this.flows.forEach(f => f.dispose()); this.flows = []; }
  addFlow(points, color, o = {}) {
    const f = new Flow(this.scene, points, color, o); this.flows.push(f); return f;
  }
  flowBetween(a, b, color = 0x58a6ff, o = {}) {
    const p1 = typeof a === 'string' ? this.centerOf(a) : a, p2 = typeof b === 'string' ? this.centerOf(b) : b;
    const mid = p1.clone().lerp(p2, 0.5); mid.y += o.arc ?? 3; mid.z += o.bulge ?? 4;
    return this.addFlow([p1, mid, p2], color, o);
  }

  /* ---------- poses da placa-mãe ---------- */
  boardPose(name, animate = true, done) {
    const P = name === 'bancada' ? PLACA_BANC : PLACA_INST;
    const b = this.board;
    b.userData.base = P.pos.clone(); b.userData.baseQuat = P.quat.clone();
    if (animate) this.tween(b, { pos: P.pos.clone(), quat: P.quat.clone() }, 1.4, done);
    else { b.position.copy(P.pos); b.quaternion.copy(P.quat); done && done(); }
    this.boardState = name;
  }

  setCPUOpen(open) {
    const ihs = this.ihs, die = this.cpuDie;
    die.visible = true;
    this.tween(ihs, { pos: V(0, open ? 5.2 : 0, open ? 3.5 : 0.57) }, 0.9, () => { if (!open) die.visible = false; });
  }

  /* ======================================================================== */
  buildTable() {
    const wood = canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = '#6b4a2f'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        g.strokeStyle = `rgba(${40 + Math.random() * 30},${25 + Math.random() * 20},10,${0.15 + Math.random() * 0.2})`;
        g.lineWidth = 1 + Math.random() * 3; g.beginPath();
        const y = Math.random() * h; g.moveTo(0, y);
        for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 4);
        g.stroke();
      }
    });
    wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(2, 1);
    const t = at(box(230, 4, 110, mat(0xffffff, { map: wood, rough: 0.75 })), -25, -2, 12);
    this.scene.add(t);
    const mat2 = at(box(46, 0.3, 36, mat(0x2b4c7e, { rough: 0.9 })), 30, 0.15, 32);
    mat2.visible = false; this.scene.add(mat2); this.benchMat = mat2;
  }

  buildCase() {
    const R = this.caseRoot;
    const metal = () => mat(0x1c2027, { metal: 0.55, rough: 0.45 });
    const g = new THREE.Group();
    g.add(at(box(0.4, 46, 45, metal()), 10.3, 23, 0));                 // lateral direita
    g.add(at(box(21, 0.6, 45, metal()), 0, 45.7, 0));                  // topo
    g.add(at(box(21, 0.6, 45, metal()), 0, 0.3, 0));                   // fundo
    // painel traseiro com aberturas
    const s = new THREE.Shape();
    s.moveTo(-10.5, 0); s.lineTo(10.5, 0); s.lineTo(10.5, 46); s.lineTo(-10.5, 46); s.lineTo(-10.5, 0);
    const hole = (x1, y1, x2, y2) => { const h = new THREE.Path(); h.moveTo(x1, y1); h.lineTo(x2, y1); h.lineTo(x2, y2); h.lineTo(x1, y2); h.lineTo(x1, y1); s.holes.push(h); };
    hole(4.5, 34.4, 9.5, 43.6); hole(-7.6, 0.7, 7.6, 9.1); hole(-4.2, 13, 9.0, 27.2);
    const fh = new THREE.Path(); fh.absarc(-3, 38.5, 5.6, 0, Math.PI * 2, false); s.holes.push(fh);
    const back = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }), metal());
    back.position.z = -22.7; g.add(back);
    // frente com tela perfurada
    const meshTex = canvasTex(256, 512, (c, w, h) => {
      c.fillStyle = '#15181d'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#05070a';
      for (let y = 6; y < h; y += 12) for (let x = (y / 12 % 2) * 6 + 6; x < w; x += 12) { c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); }
    });
    g.add(at(box(21, 46, 0.8, mat(0xffffff, { map: meshTex, rough: 0.7, metal: 0.3 })), 0, 23, 22.1));
    // gaiola de discos
    const cage = mat(0x2a2f37, { metal: 0.5, rough: 0.5 });
    g.add(at(box(0.3, 12, 15, cage), 3.6, 6.6, 13.5));
    for (const y of [1.0, 5.4, 9.6]) g.add(at(box(1.2, 0.3, 15, cage), -7.2, y, 13.5));
    g.add(at(box(1.2, 12, 0.3, cage), -7.2, 6.6, 6.1));
    // pés
    for (const [x, z] of [[-8, -19], [8, -19], [-8, 19], [8, 19]]) g.add(at(cyl(1.2, 1, mat(0x111111)), x, -0.4, z));
    this.addPart('gabinete', g, R, { info: 'gabinete' });
    g.userData.noExplode = true;

    // tampa de vidro
    const glass = new THREE.Group();
    const gm = mat(0x9fc4ff, { opacity: 0.1, rough: 0.1, metal: 0, depthWrite: false }); gm.envMapIntensity = 0.25;
    glass.add(at(box(0.3, 45, 44, gm), 0, 0, 0));
    const fr = mat(0x0e1014, { metal: 0.4 });
    glass.add(at(box(0.35, 0.6, 44.6, fr), 0, 22.6, 0)); glass.add(at(box(0.35, 0.6, 44.6, fr), 0, -22.6, 0));
    glass.add(at(box(0.35, 45.8, 0.6, fr), 0, 0, 22.2)); glass.add(at(box(0.35, 45.8, 0.6, fr), 0, 0, -22.2));
    glass.position.set(-10.55, 23, 0);
    this.addPart('tampa', glass, R, { explode: V(-34, 0, 0) });
    glass.userData.noThermal = true;

    // botão e USB frontais (no topo)
    const btn = at(cyl(0.9, 0.4, mat(0x333944, { metal: 0.6, emissive: 0x2f81f7, ei: 0.4 }), 'y'), 0, 46.15, 18.5);
    this.addPart('botaoPower', btn, R);
    const usbF = new THREE.Group();
    for (const x of [-4.5, -2.8]) usbF.add(at(box(0.6, 0.2, 1.4, mat(0x1f6feb)), x, 46.1, 18.5));
    usbF.add(at(box(0.9, 0.2, 0.9, mat(0x111111)), 3.5, 46.1, 18.5));
    this.addPart('usbFrontal', usbF, R);
    const pen = new THREE.Group();
    pen.add(at(box(1.6, 5, 0.8, mat(0xd29922, { rough: 0.4 })), 0, 2.9, 0));
    pen.add(at(box(1.2, 1.1, 0.5, mat(0xc0c0c0, { metal: 0.9, rough: 0.3 })), 0, 0, 0));
    pen.position.set(-4.5, 46.6, 18.5); pen.rotation.y = Math.PI / 2;
    this.addPart('pendrive', pen, R, { explode: V(0, 8, 0) });
  }

  buildBoard() {
    const R = this.caseRoot;
    const W = 24.4, H = 30.5;
    const px = (x) => (x + W / 2) / W * 1024, py = (y) => (H / 2 - y) / H * 1280;
    const tex = canvasTex(1024, 1280, (g) => {
      g.fillStyle = '#16211d'; g.fillRect(0, 0, 1024, 1280);
      g.strokeStyle = 'rgba(70,140,110,0.35)'; g.lineWidth = 2;
      for (let i = 0; i < 160; i++) {
        g.beginPath(); let x = Math.random() * 1024, y = Math.random() * 1280; g.moveTo(x, y);
        for (let k = 0; k < 4; k++) { if (k % 2) x += (Math.random() - 0.5) * 300; else y += (Math.random() - 0.5) * 300; g.lineTo(x, y); }
        g.stroke();
      }
      const L = (t, x, y, s = 24, ang = 0) => { g.save(); g.translate(px(x), py(y)); g.rotate(ang); label(g, t, 0, 0, s, '#e9f2ee'); g.restore(); };
      L('CPU', -3, 3.6, 26); L('DDR4_A1', 4.0, -1.6, 15, -Math.PI / 2); L('DDR4_A2', 5.1, -1.6, 15, -Math.PI / 2);
      L('DDR4_B1', 6.2, -1.6, 15, -Math.PI / 2); L('DDR4_B2', 7.3, -1.6, 15, -Math.PI / 2);
      L('PCIEX16_1', -6, -2.3, 20); L('PCIEX1_1', -9.5, -7.0, 18); L('M.2_1 (SOCKET 3)', -5, 2.0, 18);
      L('ATX_24P', 9.8, 2, 18, -Math.PI / 2); L('EPS_8P', -9, 15.2, 18); L('CPU_FAN', 0.5, 14.8, 16);
      L('SATA6G', 9.6, -8.5, 16, -Math.PI / 2); L('F_PANEL', 8, -13.6, 16); L('USB', 3, -13.6, 16);
      L('CMOS', -3.5, -9.8, 16); L('UEFI', -9.3, -11.4, 14); L('CHIPSET', 5.5, -11.8, 16);
      g.strokeStyle = '#e9f2ee'; g.lineWidth = 3; g.strokeRect(px(-5.6), py(9.6), 5.2 / W * 1024, 5.2 / H * 1280);
      for (const [x, y] of [[-11, 14], [-11, -4.5], [-11, -14], [1, 14], [11, 14], [11, -14]]) {
        g.fillStyle = '#b7b7a4'; g.beginPath(); g.arc(px(x), py(y), 14, 0, 7); g.fill();
        g.fillStyle = '#16211d'; g.beginPath(); g.arc(px(x), py(y), 7, 0, 7); g.fill();
      }
      label(g, 'PLACA-MÃE ATX • MONTAPC B760', px(3), py(-6), 22, '#9fb7ad');
    });
    const edge = mat(0x0f1714);
    const top = mat(0xffffff, { map: tex, rough: 0.55, metal: 0.1 });
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.16), [edge, edge, edge, edge, top, edge]);
    const board = new THREE.Group(); board.add(pcb);
    board.position.copy(PLACA_INST.pos); board.quaternion.copy(PLACA_INST.quat);
    this.addPart('placa', board, R, { info: 'placaMae' });
    board.userData.noExplode = true;
    this.board = board; this.boardState = 'instalada';

    const B = board;
    const feat = (id, obj, x, y, o = {}) => { obj.position.set(x, y, obj.position.z); return this.addPart(id, obj, B, o); };
    const zc = (d) => BT + d / 2;
    const black = () => mat(0x15171a, { rough: 0.5 });

    // soquete
    const sk = new THREE.Group();
    const sm = mat(0xb8bcc2, { metal: 0.85, rough: 0.35 });
    sk.add(at(box(5.2, 0.5, 0.4, sm), 0, 2.35, zc(0.4))); sk.add(at(box(5.2, 0.5, 0.4, sm), 0, -2.35, zc(0.4)));
    sk.add(at(box(0.5, 4.2, 0.4, sm), 2.35, 0, zc(0.4))); sk.add(at(box(0.5, 4.2, 0.4, sm), -2.35, 0, zc(0.4)));
    sk.add(at(box(4.2, 4.2, 0.12, mat(0x8a6d2b, { metal: 0.7, rough: 0.4 })), 0, 0, zc(0.12)));
    sk.add(at(cyl(0.08, 5, mat(0xcfd3d8, { metal: 0.9 }), 'y'), 2.85, 0, zc(0.3)));
    feat('soquete', sk, -3, 7);

    // slots de memória
    ['A1', 'A2', 'B1', 'B2'].forEach((n, i) => {
      const s = new THREE.Group();
      s.add(at(box(0.75, 14.2, 0.9, black()), 0, 0, zc(0.9)));
      const latch = mat(0xdcdcdc);
      s.add(at(box(0.8, 0.6, 1.1, latch), 0, 7.3, zc(1.1))); s.add(at(box(0.8, 0.6, 1.1, latch), 0, -7.3, zc(1.1)));
      feat('dimm' + n, s, 4.0 + i * 1.1, 6.5, { info: 'dimm' });
    });

    // PCIe
    const pcie = new THREE.Group(); pcie.add(at(box(8.9, 0.8, 1.1, black()), 0, 0, zc(1.1)));
    pcie.add(at(box(8.9, 0.15, 0.02, mat(0xb8bcc2, { metal: 0.8 })), 0, 0.4, BT + 1.1));
    feat('slotPCIe', pcie, -6.55, -3.5);
    const pcie1 = new THREE.Group(); pcie1.add(at(box(2.5, 0.8, 1.1, black()), 0, 0, zc(1.1)));
    feat('slotPCIe1', pcie1, -9.75, -8, { info: 'slotPCIe1' });

    // M.2
    const m2s = new THREE.Group(); m2s.add(at(box(0.8, 2.4, 0.6, black()), 0, 0, zc(0.6)));
    m2s.add(at(cyl(0.25, 0.6, mat(0xd4af37, { metal: 0.9 }), 'z'), 8.3, 0, zc(0.6)));
    feat('slotM2', m2s, -9.2, 0.5);

    // dissipadores e I/O
    const hs = mat(0x3a3f47, { metal: 0.7, rough: 0.4 });
    const vrm = new THREE.Group();
    vrm.add(at(box(1.8, 8, 2.2, hs), -8.2, 7, zc(2.2))); vrm.add(at(box(7, 1.8, 2.2, hs), -3, 12.2, zc(2.2)));
    for (let i = 0; i < 6; i++) vrm.add(at(box(1.4, 0.1, 0.02, mat(0x8b949e)), -8.2, 3.6 + i * 1.3, BT + 2.21));
    this.addPart('vrm', vrm, B);
    const chip = new THREE.Group(); chip.add(at(box(4.5, 4.5, 0.8, hs), 0, 0, zc(0.8)));
    chip.add(at(box(3.4, 0.4, 0.05, mat(0x58a6ff, { emissive: 0x1f6feb, ei: 0.5 })), 0, -1.4, BT + 0.83));
    feat('chipset', chip, 5.5, -9);

    const io = new THREE.Group();
    io.add(at(box(2.2, 8.5, 4.4, mat(0x2b3038, { metal: 0.5, rough: 0.5 })), 0, 0, zc(4.4)));
    io.position.set(-11.1, 10.25, 0); this.addPart('ioShield', io, B, { info: 'ioShield' });
    const port = (id, parts) => { const g = new THREE.Group(); parts.forEach(p => g.add(p)); return this.addPart(id, g, io, { info: id }); };
    const fx = -1.15;
    const usbM = () => mat(0x1f6feb, { emissive: 0x0b3d91, ei: 0.4 });
    port('portUSB', [at(box(0.12, 1.3, 0.55, usbM()), fx, 3.0, BT + 0.9), at(box(0.12, 1.3, 0.55, usbM()), fx, 3.0, BT + 1.9),
      at(box(0.12, 1.3, 0.55, usbM()), fx, 1.4, BT + 0.9), at(box(0.12, 1.3, 0.55, usbM()), fx, 1.4, BT + 1.9)]);
    port('portHDMI', [at(box(0.12, 1.5, 0.55, mat(0x111111)), fx, -0.4, BT + 1.0)]);
    port('portDP', [at(box(0.12, 1.6, 0.6, mat(0x111111)), fx, -0.4, BT + 2.3)]);
    port('portRJ45', [at(box(0.14, 1.6, 1.4, mat(0x1a1a1a)), fx, -2.0, BT + 1.4), at(box(0.15, 0.3, 0.3, mat(0x3fb950, { emissive: 0x3fb950, ei: 0.8 })), fx, -1.5, BT + 2.3)]);
    port('portUSBC', [at(box(0.12, 0.9, 0.35, mat(0x111111)), fx, -2.0, BT + 3.2)]);
    port('portAudio', [0, 1, 2].map(i => at(cyl(0.3, 0.14, mat([0x3fb950, 0xff7eb6, 0x58a6ff][i], { emissive: [0x3fb950, 0xff7eb6, 0x58a6ff][i], ei: 0.25 }), 'x', 16), fx, -3.4, BT + 0.9 + i * 1.0)));

    // conectores
    const conn = (id, w, h, d, x, y, color = 0x1a1a1a) => { const g = new THREE.Group(); g.add(at(box(w, h, d, mat(color, { rough: 0.5 })), 0, 0, zc(d))); return feat(id, g, x, y); };
    conn('conATX24', 1.0, 5.2, 1.0, 11.3, 2);
    conn('conEPS', 2.3, 1.0, 1.0, -9, 14.4);
    conn('conCPUFAN', 1.0, 0.3, 0.6, 0.5, 13.9, 0xf0f0f0);
    const sata = new THREE.Group();
    for (let i = 0; i < 4; i++) sata.add(at(box(1.0, 0.7, 0.6, mat(0x111111)), 0, -i * 0.9, zc(0.6)));
    feat('conSATA', sata, 11.4, -7.2);
    const fp = new THREE.Group(); fp.add(at(box(2.6, 0.5, 0.15, mat(0x111111)), 0, 0, zc(0.15)));
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) fp.add(at(box(0.08, 0.08, 0.6, mat(0xd4af37, { metal: 0.9 })), -1 + i * 0.5, -0.12 + j * 0.24, zc(0.6)));
    feat('conFPANEL', fp, 8, -14.6);
    conn('conUSB', 1.2, 0.5, 0.6, 3, -14.6);
    const bat = new THREE.Group(); bat.add(at(cyl(1.0, 0.32, mat(0xd0d4da, { metal: 0.95, rough: 0.25 }), 'z'), 0, 0, zc(0.32)));
    feat('bateria', bat, -3.5, -11.5, { explode: V(0, 0, 3) });
    conn('chipUEFI', 0.8, 0.5, 0.15, -9.3, -12.3);
    // capacitores decorativos
    const capM = mat(0x2d333b, { metal: 0.6 });
    for (let i = 0; i < 7; i++) { const c = at(cyl(0.3, 0.8, capM, 'z', 12), -6.3, 3.4 + i * 1.0, zc(0.8)); B.add(c); }

    // parafusos da placa-mãe
    for (const [x, y] of [[-11, 14], [-11, -4.5], [-11, -14], [1, 14], [11, 14], [11, -14]]) this.addScrew(B, x, y, BT, 'placa');
  }

  addScrew(parent, x, y, z, group, axis = 'z') {
    const m = mat(0xc9ced6, { metal: 0.9, rough: 0.3, emissive: 0xe3b341, ei: 0 });
    m.userData.e0 = new THREE.Color(0x000000);
    const s = new THREE.Group();
    s.add(at(cyl(0.38, 0.22, m, 'z', 16), 0, 0, 0.11));
    s.add(at(box(0.5, 0.08, 0.02, mat(0x30363d)), 0, 0, 0.23));
    s.position.set(x, y, z);
    if (axis === 'x') s.rotation.y = -Math.PI / 2;
    parent.add(s);
    const sc = { mesh: s, group, tight: true, z0: z, mat: m, basePos: s.position.clone(), axisVec: axis === 'x' ? V(-1, 0, 0) : V(0, 0, 1) };
    s.userData.screw = sc; s.traverse(o => { o.userData.screwRef = sc; });
    this.screws.push(sc);
    return sc;
  }

  buildBoardComponents() {
    const B = this.board;
    // processador
    const cpu = new THREE.Group();
    cpu.add(at(box(4.5, 3.75, 0.12, mat(0x1d5c3a, { rough: 0.5 })), 0, 0, 0.36));
    const ihsTex = canvasTex(256, 220, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d7dbe0'); gr.addColorStop(1, '#9aa1aa');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      label(g, 'PROCESSADOR', w / 2, 80, 24, '#3a3f47'); label(g, '6 núcleos • 4,6 GHz', w / 2, 120, 18, '#3a3f47', 'center', false);
      label(g, 'MONTAPC X6', w / 2, 160, 18, '#3a3f47');
    });
    const ihsMat = mat(0xffffff, { map: ihsTex, metal: 0.75, rough: 0.35 });
    const side = mat(0xaeb4bb, { metal: 0.8, rough: 0.35 });
    const ihs = new THREE.Mesh(new THREE.BoxGeometry(3.9, 3.4, 0.3), [side, side, side, side, ihsMat, side]);
    ihs.position.set(0, 0, 0.57); cpu.add(ihs); this.ihs = ihs;
    cpu.add(at(box(0.3, 0.3, 0.02, mat(0xd4af37, { metal: 1 })), -2.0, -1.6, 0.43));
    const dieTex = canvasTex(512, 380, (g, w, h) => {
      g.fillStyle = '#1b1530'; g.fillRect(0, 0, w, h);
      const blk = (x, y, bw, bh, c, t, s = 18) => { g.fillStyle = c; g.fillRect(x, y, bw, bh); g.strokeStyle = '#0008'; g.strokeRect(x, y, bw, bh); label(g, t, x + bw / 2, y + bh / 2, s, '#fff'); };
      for (let i = 0; i < 6; i++) blk(14 + (i % 3) * 112, 14 + Math.floor(i / 3) * 112, 104, 104, '#6f42c1', 'Núcleo ' + (i + 1));
      blk(14, 238, 328, 58, '#1f6feb', 'Cache L3 compartilhada', 20);
      blk(356, 14, 142, 150, '#238636', 'Vídeo integrado', 17);
      blk(356, 172, 142, 124, '#9e6a03', 'Controlador de memória', 15);
      blk(14, 304, 484, 62, '#8b949e', 'PCIe • barramentos • E/S', 18);
    });
    const die = at(box(3.0, 2.2, 0.05, mat(0xffffff, { map: dieTex, emissive: 0x221144, ei: 0.3 })), 0, 0, 0.45);
    const dieG = new THREE.Group(); dieG.add(die); dieG.visible = false; cpu.add(dieG); this.cpuDie = dieG;
    const paste = at(cyl(1.4, 0.06, mat(0x9aa0a6, { rough: 0.9 }), 'z', 24), 0, 0, 0.75);
    cpu.add(paste); this.paste = paste;
    cpu.position.set(-3, 7, 0);
    this.addPart('cpu', cpu, B, { explode: V(0, 0, 4) });

    // cooler torre
    const cool = new THREE.Group();
    const cu = mat(0xb87333, { metal: 0.9, rough: 0.3 }), al = mat(0xc7ccd3, { metal: 0.85, rough: 0.35 });
    cool.add(at(box(4, 4, 0.8, cu), 0, 0, 1.2));
    for (let i = 0; i < 4; i++) cool.add(at(cyl(0.3, 14.5, cu, 'z', 12), -1.2 + i * 0.8, (i % 2 ? 0.6 : -0.6), 8.5));
    for (let i = 0; i < 31; i++) cool.add(at(box(5, 12, 0.06, al), 0, 0, 3.2 + i * 0.41));
    const capTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#16191e'; g.fillRect(0, 0, w, h); g.fillStyle = '#b87333'; g.fillRect(0, h / 2 - 10, w, 20); g.save(); g.translate(w / 2, h / 2 + 70); g.rotate(-Math.PI / 2); label(g, 'TORRE 120', 0, 0, 40, '#c9d1d9'); g.restore(); });
    const capM = mat(0xffffff, { map: capTex, metal: 0.5, rough: 0.4 }), capS = mat(0x16191e, { metal: 0.5 });
    const cap = new THREE.Mesh(new THREE.BoxGeometry(5.2, 12.2, 0.4), [capS, capS, capS, capS, capM, capS]); cap.position.set(0, 0, 15.8); cool.add(cap);
    const fan = this.makeFan(12, 2.4, 'x', 0x1b1f24, 0xd1d5da);
    fan.position.set(3.8, 0, 9.3); cool.add(fan); this.coolerFan = fan;
    const dust = new THREE.Group();
    const dm = mat(0x8d877d, { rough: 1, opacity: 0.85 });
    dust.add(at(box(5.3, 12.3, 0.5, dm), 0, 0, 16.3)); dust.add(at(box(0.6, 12.2, 12.3, dm), 2.7, 0, 9.4));
    dust.visible = false; cool.add(dust); this.dustCooler = dust;
    cool.position.set(-3, 7, 0);
    this.addPart('cooler', cool, B, { explode: V(0, 0, 16) });

    // memórias
    const ramTex = canvasTex(512, 128, (g, w, h) => {
      g.fillStyle = '#1e2229'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#b62324'; g.fillRect(0, 0, w, 18);
      label(g, 'DDR4 • 16 GB • 3200 MT/s', w / 2, 72, 28, '#e6edf3');
    });
    const mkRam = () => {
      const r = new THREE.Group();
      const sideM = mat(0xffffff, { map: ramTex, metal: 0.5, rough: 0.4 }), e = mat(0x23272e, { metal: 0.5 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 13.3, 3.2), [sideM, sideM, e, e, e, e]);
      body.position.set(0, 0, 2.4); r.add(body);
      r.add(at(box(0.15, 13.3, 0.5, mat(0xd4af37, { metal: 1, rough: 0.3 })), 0, 0, 0.75));
      return r;
    };
    const r1 = mkRam(); r1.position.set(5.1, 6.5, 0); this.addPart('ram1', r1, B, { info: 'ram', explode: V(0, 0, 9) });
    const r2 = mkRam(); r2.position.set(7.3, 6.5, 0); this.addPart('ram2', r2, B, { info: 'ram', explode: V(0, 0, 11) });

    // SSD M.2
    const m2 = new THREE.Group();
    m2.add(at(box(8, 2.2, 0.12, mat(0x0f3d23)), 0, 0, 0));
    const m2Tex = canvasTex(512, 140, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); label(g, 'SSD NVMe • 1 TB', w / 2, 50, 34, '#fff'); label(g, 'PCIe 4.0 x4', w / 2, 100, 26, '#9da7b3', 'center', false); });
    m2.add(at(box(6.2, 1.9, 0.12, mat(0xffffff, { map: m2Tex })), 0.6, 0, 0.12));
    m2.add(at(box(0.4, 2.0, 0.06, mat(0xd4af37, { metal: 1 })), -4.0, 0, 0.0));
    m2.position.set(-5.0, 0.5, BT + 0.55);
    this.addPart('m2', m2, B, { explode: V(0, 0, 5) });
    this.addScrew(B, -0.7, 0.5, BT + 0.62, 'm2');

    // placa de vídeo
    const gpu = new THREE.Group();
    gpu.add(at(box(25, 0.15, 11, mat(0x0d2b1a)), 0.6, 0, 6.6));
    gpu.add(at(box(9, 0.2, 0.9, mat(0xd4af37, { metal: 1 })), -6.5, 0, 0.9));
    const shroudTex = canvasTex(1024, 128, (g, w, h) => {
      g.fillStyle = '#20242b'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2f81f7'); gr.addColorStop(0.5, '#a371f7'); gr.addColorStop(1, '#f85149');
      g.fillStyle = gr; g.fillRect(0, h - 26, w, 12);
      label(g, 'MONTAPC GPU • 8 GB GDDR6', w * 0.62, 52, 42, '#e6edf3');
    });
    const sh = mat(0xffffff, { map: shroudTex, metal: 0.4, rough: 0.5, emissive: 0x222222, ei: 0.2 }), sh2 = mat(0x23272e, { metal: 0.45, rough: 0.45 });
    const shroud = new THREE.Mesh(new THREE.BoxGeometry(25.6, 3.0, 11.6), [sh2, sh2, sh2, sh2, sh, sh2]);
    shroud.position.set(0.6, -1.65, 6.6); gpu.add(shroud);
    for (const x of [-5.5, 6.5]) { const f = this.makeFan(9, 0.6, 'y', 0x111111, 0x30363d, true); f.position.set(x, -3.25, 6.6); gpu.add(f); }
    gpu.add(at(box(25, 0.2, 11, mat(0x2d333b, { metal: 0.7 })), 0.6, 0.25, 6.6));
    const br = mat(0xc0c4ca, { metal: 0.9, rough: 0.35 });
    gpu.add(at(box(0.12, 4.0, 12.2, br), -12.6, -1.4, 6.4));
    for (const z of [3, 6, 9]) gpu.add(at(box(0.14, 0.7, 1.6, mat(0x111111)), -12.7, -1.2, z));
    gpu.add(at(box(2.2, 0.9, 0.9, mat(0x111111)), 8.0, -0.5, 12.3));
    gpu.position.set(0, -3.5, 0);
    this.addPart('gpu', gpu, B, { explode: V(0, -2, 12) });
    this.addScrew(gpu, -12.75, -1.4, 3.5, 'gpu', 'x');
    this.addScrew(gpu, -12.75, -1.4, 9.5, 'gpu', 'x');
  }

  makeFan(size, depth, axis, frameColor, bladeColor, open = false) {
    const g = new THREE.Group();
    const fm = mat(frameColor, { rough: 0.6 }), bm = mat(bladeColor, { rough: 0.5 });
    const s = size, t = 0.6;
    const bar = (w, h, d, x, y, z) => g.add(at(box(w, h, d, fm), x, y, z));
    if (!open) {
      if (axis === 'x') { bar(depth, t, s, 0, s / 2 - t / 2, 0); bar(depth, t, s, 0, -s / 2 + t / 2, 0); bar(depth, s, t, 0, 0, s / 2 - t / 2); bar(depth, s, t, 0, 0, -s / 2 + t / 2); }
      else if (axis === 'z') { bar(s, t, depth, 0, s / 2 - t / 2, 0); bar(s, t, depth, 0, -s / 2 + t / 2, 0); bar(t, s, depth, s / 2 - t / 2, 0, 0); bar(t, s, depth, -s / 2 + t / 2, 0, 0); }
    } else {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(s / 2, 0.25, 8, 32), fm);
      if (axis === 'y') ring.rotation.x = Math.PI / 2; g.add(ring);
    }
    const rotor = new THREE.Group();
    rotor.add(cyl(s * 0.16, depth * 0.9, fm, axis, 20));
    for (let i = 0; i < 7; i++) {
      const b = box(axis === 'x' ? depth * 0.5 : s * 0.38, axis === 'y' ? depth * 0.4 : (axis === 'x' ? s * 0.38 : s * 0.12), axis === 'z' ? depth * 0.5 : s * 0.12, bm);
      const piv = new THREE.Group();
      if (axis === 'x') { b.position.set(0, s * 0.27, 0); b.rotation.y = 0.5; piv.rotation.x = i / 7 * Math.PI * 2; }
      if (axis === 'y') { b.position.set(s * 0.27, 0, 0); b.rotation.x = 0.5; piv.rotation.y = i / 7 * Math.PI * 2; }
      if (axis === 'z') { b.position.set(s * 0.27, 0, 0); b.rotation.x = 0.5; piv.rotation.z = i / 7 * Math.PI * 2; }
      piv.add(b); rotor.add(piv);
    }
    rotor.userData.axis = axis; rotor.userData.speed = 16;
    g.add(rotor); this.rotors.push(rotor); g.userData.rotor = rotor;
    return g;
  }

  buildInternals() {
    const R = this.caseRoot;
    // fonte
    const psu = new THREE.Group();
    const psuTex = canvasTex(512, 300, (g, w, h) => {
      g.fillStyle = '#16181c'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e3b341'; g.fillRect(20, 20, w - 40, 6);
      label(g, 'FONTE ATX 650 W', w / 2, 100, 40, '#f0f6fc');
      label(g, '80 PLUS BRONZE', w / 2, 160, 30, '#e3b341');
      label(g, '+12 V • +5 V • +3,3 V', w / 2, 220, 26, '#9da7b3', 'center', false);
    });
    const ps = mat(0x1b1e23, { metal: 0.5, rough: 0.5 }), pl = mat(0xffffff, { map: psuTex, metal: 0.4, rough: 0.5 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(15, 8.6, 14), [ps, pl, ps, ps, ps, ps]);
    psu.add(body);
    const grill = new THREE.Mesh(new THREE.CircleGeometry(5.5, 32), mat(0x0b0c0e, { side: THREE.DoubleSide }));
    grill.rotation.x = Math.PI / 2; grill.position.y = -4.31; psu.add(grill);
    psu.add(at(box(2.4, 1.8, 0.3, mat(0x111111)), 4, 0, -7.1));
    psu.add(at(box(1.2, 1.6, 0.35, mat(0xb62324)), 0.6, 0, -7.1));
    psu.position.set(0, 4.95, -14.6);
    this.addPart('fonte', psu, R, { explode: V(-20, -2, -6) });

    // HD e SSD SATA
    const hd = new THREE.Group();
    const hdTex = canvasTex(512, 300, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c9ced6'); gr.addColorStop(1, '#8b949e');
      g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(40, 40, 300, 160);
      label(g, 'HD 2 TB', 190, 90, 40, '#222'); label(g, '7200 RPM • SATA 6 Gb/s', 190, 150, 24, '#444', 'center', false);
    });
    const hm = mat(0xffffff, { map: hdTex, metal: 0.7, rough: 0.4 }), hs = mat(0x9aa1aa, { metal: 0.7 });
    const hb = new THREE.Mesh(new THREE.BoxGeometry(10.2, 2.6, 14.7), [hs, hs, hm, hs, hs, hs]);
    hd.add(hb); hd.add(at(box(9.5, 2.2, 0.3, mat(0x0d2b1a)), 0, -0.2, -7.4));
    hd.position.set(-2, 2.4, 13.6);
    this.addPart('hd', hd, R, { explode: V(-14, 0, 14) });
    const ss = new THREE.Group();
    const ssTex = canvasTex(512, 360, (g, w, h) => { g.fillStyle = '#1d2026'; g.fillRect(0, 0, w, h); label(g, 'SSD SATA', w / 2, 140, 54, '#fff'); label(g, '480 GB • 2,5"', w / 2, 220, 34, '#9da7b3', 'center', false); });
    const sm = mat(0xffffff, { map: ssTex, metal: 0.3 }), sm2 = mat(0x1d2026);
    ss.add(new THREE.Mesh(new THREE.BoxGeometry(7, 0.7, 10), [sm2, sm2, sm, sm2, sm2, sm2]));
    ss.position.set(-2, 7.6, 15);
    this.addPart('ssdSata', ss, R, { explode: V(-16, 5, 14) });

    // ventoinhas do gabinete
    const f1 = this.makeFan(12, 2.5, 'z', 0x111418, 0x3a3f47); f1.position.set(0, 31, 20.4);
    this.addPart('fanFrontal1', f1, R, { info: 'fan', explode: V(0, 0, 9) });
    const f2 = this.makeFan(12, 2.5, 'z', 0x111418, 0x3a3f47); f2.position.set(0, 18.5, 20.4);
    this.addPart('fanFrontal2', f2, R, { info: 'fan', explode: V(0, 0, 9) });
    const f3 = this.makeFan(12, 2.5, 'z', 0x111418, 0x3a3f47); f3.position.set(-3, 38.5, -21.0);
    this.addPart('fanTraseira', f3, R, { info: 'fan', explode: V(0, 0, -9) });
    const dm = mat(0x8d877d, { rough: 1, opacity: 0.8 });
    const dustF = new THREE.Group();
    for (const y of [31, 18.5]) dustF.add(at(box(11.5, 11.5, 0.3, dm), 0, y, 21.75));
    dustF.visible = false; R.add(dustF); this.dustFans = dustF;
  }

  boardPoint(x, y, z) {
    const m = new THREE.Matrix4().compose(PLACA_INST.pos, PLACA_INST.quat, V(1, 1, 1));
    return V(x, y, z).applyMatrix4(m);
  }

  buildCables() {
    const R = this.caseRoot;
    const tube = (pts, r, color, seg = 64) => {
      const c = new THREE.CatmullRomCurve3(pts);
      return new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 10, false), mat(color, { rough: 0.7 }));
    };
    const bp = (x, y, z) => this.boardPoint(x, y, z);
    const cable = (id, meshes, explode) => { const g = new THREE.Group(); meshes.forEach(m => g.add(m)); return this.addPart(id, g, R, { explode: explode || V(-5, 0, 0) }); };

    const atx = bp(11.3, 2, 1.3);
    cable('caboATX', [tube([V(4, 9.2, -9), V(7.4, 14, -3), V(8.0, 22, 3.5), V(8.0, 28, 4.2), V(atx.x - 0.2, atx.y, atx.z + 1.4), atx], 0.85, 0x22262c),
      at(box(1.2, 5.4, 1.4, mat(0x111111)), atx.x - 0.2, atx.y, atx.z)]);
    const eps = bp(-9, 14.4, 1.3);
    cable('caboEPS', [tube([V(-3, 9.2, -17), V(5, 10.5, -17.6), V(9.8, 12.8, eps.z), V(9.85, 30, eps.z), V(9.8, 44.6, eps.z), V(8.6, 45.0, eps.z), V(eps.x - 0.3, eps.y + 0.9, eps.z), eps], 0.4, 0x22262c, 96),
      at(box(1.4, 1.2, 2.5, mat(0x111111)), eps.x - 0.2, eps.y, eps.z)]);
    const pc = bp(8.0, -4.0, 12.6);
    cable('caboPCIe', [tube([V(-4, 9.2, -8), V(-5.5, 15, -3), V(pc.x - 2.5, pc.y - 3, pc.z), V(pc.x - 0.8, pc.y - 0.6, pc.z), pc], 0.5, 0x22262c),
      at(box(1.0, 1.0, 2.4, mat(0x111111)), pc.x - 0.3, pc.y, pc.z)]);
    const sp = bp(11.4, -7.2, 0.9);
    cable('caboSATA', [tube([V(-5.5, 6.5, -7.5), V(-5.5, 6.5, 2), V(-3, 2.4, 6.0)], 0.35, 0x22262c),
      tube([V(sp.x - 0.4, sp.y, sp.z), V(6, 15, 4), V(1.5, 6, 5.5), V(0.5, 2.4, 6.1)], 0.18, 0xd73a49)]);
    const fpp = bp(8, -14.6, 0.8);
    const wires = [0xd73a49, 0x58a6ff, 0xe6edf3].map((c, i) => tube([V(i * 0.4 - 0.4, 45.2, 18.5), V(7.5, 41, 19.5), V(8.6, 16, 12), V(fpp.x - 0.3, fpp.y + 0.4, fpp.z + 1.5), V(fpp.x, fpp.y, fpp.z + i * 0.2)], 0.09, c, 48));
    cable('caboFPanel', wires);
    const cf = bp(0.5, 13.9, 0.8);
    cable('caboCPUFan', [tube([V(0.2, 40.5, -8.6), V(4, 43.5, -8.7), V(cf.x - 0.4, cf.y + 0.5, cf.z), cf], 0.08, 0x111111, 32)]);
  }

  buildPeripherals() {
    const S = this.scene;
    const mon = new THREE.Group();
    mon.add(at(box(24, 1, 16, mat(0x1b1f24, { metal: 0.5 })), 0, 0.5, 2));
    mon.add(at(box(4, 14, 2, mat(0x1b1f24, { metal: 0.5 })), 0, 8, -1));
    mon.add(at(box(55, 33, 2.4, mat(0x111316, { metal: 0.3 })), 0, 27, 0));
    this.screenTex = canvasTex(640, 360, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360); });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(52, 29.25), mat(0xffffff, { map: this.screenTex, emissive: 0xffffff, ei: 0.0, rough: 0.3 }));
    scr.material.emissiveMap = this.screenTex; scr.material.emissive.set(0xffffff); scr.material.emissiveIntensity = 0.9;
    scr.material.userData.e0 = new THREE.Color(0xffffff); scr.material.userData.ei0 = 0.9;
    scr.position.set(0, 27.4, 1.25); mon.add(scr);
    mon.position.set(-35, 0, -20);
    this.addPart('monitor', mon, S, { explode: V(0, 0, 0) });
    mon.userData.noExplode = true;
    const cam = new THREE.Group();
    cam.add(at(box(5, 2, 2.4, mat(0x16181c)), 0, 0, 0));
    cam.add(at(cyl(0.6, 0.3, mat(0x0b1d3a, { metal: 0.8, rough: 0.1 }), 'z'), 0, 0, 1.25));
    cam.position.set(-35, 44.6, -19.6);
    this.addPart('webcam', cam, S); cam.userData.noExplode = true;

    const kbTex = canvasTex(1024, 320, (g, w, h) => {
      g.fillStyle = '#16181c'; g.fillRect(0, 0, w, h);
      const rows = ['ESC F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12', '1 2 3 4 5 6 7 8 9 0 - =', 'Q W E R T Y U I O P ´ [', 'A S D F G H J K L Ç ~ ]', 'Z X C V B N M , . ; /', 'CTRL WIN ALT ESPAÇO ALT CTRL'];
      rows.forEach((r, i) => {
        const keys = r.split(' '); const kw = (w - 40) / Math.max(keys.length, 12);
        let x = 20; keys.forEach(k => { const ww = k === 'ESPAÇO' ? kw * 5 : kw - 6; g.fillStyle = '#2a2f37'; g.fillRect(x, 16 + i * 50, ww, 42); label(g, k, x + ww / 2, 37 + i * 50, 16, '#c9d1d9'); x += ww + 6; });
      });
    });
    const kb = at(box(44, 1.6, 14, mat(0xffffff, { map: kbTex, rough: 0.7 })), -35, 0.8, 8);
    kb.material = [mat(0x16181c), mat(0x16181c), mat(0xffffff, { map: kbTex, rough: 0.7 }), mat(0x16181c), mat(0x16181c), mat(0x16181c)];
    kb.material.forEach(m => { m.userData.e0 = m.emissive.clone(); m.userData.ei0 = 1; m.userData.op0 = 1; m.userData.tr0 = false; });
    const kbG = new THREE.Group(); kbG.add(kb);
    this.addPart('teclado', kbG, S); kbG.userData.noExplode = true;
    const mouse = new THREE.Group();
    const ms = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat(0x22262c, { rough: 0.4 }));
    ms.scale.set(3, 1.6, 5.2); ms.position.y = 1.2; mouse.add(ms);
    mouse.position.set(-5, 0, 10);
    this.addPart('mouse', mouse, S); mouse.userData.noExplode = true;
    const sp = new THREE.Group();
    for (const x of [-70, -1]) {
      const b = at(box(8, 15, 8, mat(0x1d2026, { rough: 0.6 })), x, 7.5, -16); sp.add(b);
      sp.add(at(cyl(2.4, 0.3, mat(0x0b0c0e), 'z'), x, 9.5, -11.9)); sp.add(at(cyl(1.1, 0.3, mat(0x0b0c0e), 'z'), x, 3.8, -11.9));
    }
    this.addPart('caixasSom', sp, S); sp.userData.noExplode = true;
  }

  buildBins() {
    const g = new THREE.Group();
    const defs = [['Reaproveitar / doar', 0x3fb950, -62], ['Reciclar (logística reversa)', 0x58a6ff, -40], ['Resíduo perigoso', 0xf85149, -18]];
    this.bins = defs.map(([nome, c, x], i) => {
      const b = new THREE.Group();
      const m = mat(c, { rough: 0.6, opacity: 0.9 });
      b.add(at(box(18, 1, 16, m), 0, 0.5, 0));
      b.add(at(box(18, 12, 0.6, m), 0, 6, 8)); b.add(at(box(18, 12, 0.6, m), 0, 6, -8));
      b.add(at(box(0.6, 12, 16, m), 9, 6, 0)); b.add(at(box(0.6, 12, 16, m), -9, 6, 0));
      const tex = canvasTex(512, 128, (cx, w, h) => { cx.fillStyle = '#0d1117'; cx.fillRect(0, 0, w, h); label(cx, nome, w / 2, h / 2, 34, '#fff'); });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.5), mat(0xffffff, { map: tex, emissive: 0xffffff, ei: 0.2 }));
      sign.position.set(0, 14.5, 8.4); b.add(sign);
      b.position.set(x, 0, 36); g.add(b);
      b.userData.binIndex = i; b.traverse(o => o.userData.bin = i);
      return b;
    });
    g.visible = false; this.scene.add(g); this.binGroup = g;
  }

  /* ---------- fantasmas (montagem) ---------- */
  makeGhost(parent, size, pos, quat) {
    const gh = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), this.ghostMat);
    gh.position.copy(pos); if (quat) gh.quaternion.copy(quat);
    parent.add(gh); (this.ghostList = this.ghostList || []).push(gh);
    return gh;
  }
  ghostOf(src, pos, quat, parent) {
    const m = this.ghostMat;
    const copy = (s) => {
      const g = new THREE.Group(); g.position.copy(s.position); g.quaternion.copy(s.quaternion); g.scale.copy(s.scale);
      for (const c of s.children) {
        if (c.userData.screw || c.userData.isLabel || c.visible === false) continue;
        if (c.isMesh) { const mm = new THREE.Mesh(c.geometry, m); mm.position.copy(c.position); mm.quaternion.copy(c.quaternion); mm.scale.copy(c.scale); g.add(mm); }
        else if (c.children.length) g.add(copy(c));
      }
      return g;
    };
    const g = copy(src);
    if (pos) g.position.copy(pos); if (quat) g.quaternion.copy(quat);
    (parent || src.parent).add(g); (this.ghostList = this.ghostList || []).push(g);
    return g;
  }
  clearGhosts() { (this.ghostList || []).forEach(g => { g.parent && g.parent.remove(g); }); this.ghostList = []; }
}

export function tempColor(t) {
  const stops = [[27, 0x10185a], [40, 0x1f4fbf], [52, 0x139a8f], [62, 0x3fb950], [74, 0xe3b341], [84, 0xf0883e], [93, 0xff2d2d]];
  if (t <= stops[0][0]) return new THREE.Color(stops[0][1]);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
    const k = (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]);
    return new THREE.Color(stops[i - 1][1]).lerp(new THREE.Color(stops[i][1]), k);
  }
  return new THREE.Color(stops[stops.length - 1][1]);
}

class Flow {
  constructor(scene, points, color, o = {}) {
    this.scene = scene;
    this.curve = new THREE.CatmullRomCurve3(points);
    this.speed = o.speed ?? 0.35;
    this.loop = o.loop ?? true;
    this.t = 0; this.done = false;
    this.onEnd = o.onEnd;
    const n = o.count ?? 6;
    this.group = new THREE.Group();
    const c1 = new THREE.Color(color), c2 = new THREE.Color(o.color2 ?? color);
    this.dots = [];
    for (let i = 0; i < n; i++) {
      const m = new THREE.MeshBasicMaterial({ color: c1.clone().lerp(c2, 0), transparent: true, opacity: 0.95, depthTest: o.depthTest ?? false });
      const d = new THREE.Mesh(new THREE.SphereGeometry(o.size ?? 0.55, 12, 8), m);
      d.renderOrder = 10; d.userData.k = i / n; this.group.add(d); this.dots.push(d);
    }
    this.c1 = c1; this.c2 = c2;
    if (o.line !== false) {
      const g = new THREE.BufferGeometry().setFromPoints(this.curve.getPoints(60));
      this.line = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35, depthTest: false }));
      this.line.renderOrder = 9; this.group.add(this.line);
    }
    scene.add(this.group);
    this.update(0);
  }
  update(dt) {
    if (this.done) return;
    this.t += dt * this.speed;
    if (!this.loop && this.t >= 1) { this.t = 1; this.done = true; this.dots.forEach(d => d.visible = false); this.onEnd && this.onEnd(); return; }
    for (const d of this.dots) {
      const u = this.loop ? (this.t + d.userData.k) % 1 : Math.max(0, Math.min(1, this.t - d.userData.k * 0.15));
      d.position.copy(this.curve.getPoint(u));
      d.material.color.copy(this.c1).lerp(this.c2, u);
    }
  }
  dispose() { this.scene.remove(this.group); this.group.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); }
}
