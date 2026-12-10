/* MontaPC 3D – aplicação principal */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PCWorld } from './world.js';
import { RUNNERS } from './missions.js';

const $ = (s, r = document) => r.querySelector(s);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const DIRS = { frente: V(0.12, 0.32, 1), traseira: V(-1, 0.28, 0.08), cima: V(0.05, 1, 0.35), lado: V(1, 0.3, 0.2) };
const VIEWS = {
  geral: { t: V(-6, 18, -6), p: V(-42, 62, 122), nome: 'Geral' },
  placa: { t: V(20.7, 29, -19), p: V(15, 35, 50), nome: 'Placa-mãe' },
  traseira: { t: V(8, 32, -11), p: V(-58, 42, 14), nome: 'Traseira' },
  bancada: { t: V(30, 2, 30), p: V(30, 48, 72), nome: 'Bancada' },
  mesa: { t: V(-25, 16, -4), p: V(-22, 46, 82), nome: 'Mesa' }
};
const LABELED = ['cpu', 'cooler', 'ram1', 'm2', 'gpu', 'fonte', 'hd', 'ssdSata', 'placa', 'fanFrontal1', 'fanTraseira', 'chipset', 'bateria', 'monitor', 'teclado', 'mouse', 'caixasSom', 'webcam', 'pendrive'];

class App {
  constructor() {
    this.P = window.PECAS3D || {};
    this.A = window.AULAS3D || [];
    this.mode = null; this.runner = null;
    this.initThree();
    this.world = new PCWorld(this.scene);
    this.initUI();
    this.loop();
    const q = new URLSearchParams(location.search);
    const aula = q.get('aula'), modo = q.get('modo');
    if (aula) { const i = this.A.findIndex(a => a.n === aula || a.n.split('-').includes(aula)); if (i >= 0) { this.setMode('aulas'); this.openAula(i, q.get('m') != null ? +q.get('m') : null); } else this.setMode('explorar'); }
    else this.setMode(modo === 'montar' ? 'montar' : modo === 'aulas' ? 'aulas' : 'explorar');
    $('#loading')?.remove();
  }

  /* ---------------- three.js ---------------- */
  initThree() {
    const stage = $('#stage');
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.2;
    stage.appendChild(r.domElement);
    this.labels = new CSS2DRenderer(); this.labels.domElement.className = 'labels'; stage.appendChild(this.labels.domElement);
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0x0d1320); s.fog = new THREE.Fog(0x0d1320, 260, 520);
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    s.add(new THREE.HemisphereLight(0xcfe3ff, 0x2a2018, 0.6));
    const d = new THREE.DirectionalLight(0xffffff, 1.5); d.position.set(-40, 90, 70); s.add(d);
    const d2 = new THREE.DirectionalLight(0x9fc4ff, 0.6); d2.position.set(60, 40, 120); s.add(d2);
    const cam = this.camera = new THREE.PerspectiveCamera(40, 1, 0.5, 1500);
    cam.position.copy(VIEWS.geral.p);
    const c = this.controls = new OrbitControls(cam, r.domElement);
    c.target.copy(VIEWS.geral.t); c.enableDamping = true; c.dampingFactor = 0.08;
    c.minDistance = 6; c.maxDistance = 260; c.maxPolarAngle = Math.PI * 0.49; c.screenSpacePanning = true;
    c.addEventListener('start', () => { this.camTween = null; });
    this.ray = new THREE.Raycaster(); this.ndc = new THREE.Vector2();
    this.clock = new THREE.Clock();
    const resize = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      r.setSize(w, h); this.labels.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize); resize();
    this.resize = resize;
    const el = r.domElement;
    let down = null;
    el.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointerup', e => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) this.onClick(e);
      down = null;
    });
    el.addEventListener('pointermove', e => { this.lastMove = e; this.needHover = true; });
    el.addEventListener('pointerleave', () => { this.world.setMark('hover', null); $('#tip').hidden = true; });
  }

  loop() {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(this.clock.getDelta(), 0.05), t = this.clock.elapsedTime;
    if (this.camTween) {
      const tw = this.camTween; tw.k = Math.min(1, tw.k + dt / tw.dur);
      const e = 1 - Math.pow(1 - tw.k, 3);
      this.camera.position.lerpVectors(tw.p0, tw.p1, e); this.controls.target.lerpVectors(tw.t0, tw.t1, e);
      if (tw.k >= 1) this.camTween = null;
    }
    if (this.needHover && this.lastMove) { this.needHover = false; this.onHover(this.lastMove); }
    this.world.update(dt, t);
    this.runner?.tick?.(dt);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
  }

  /* ---------------- câmera ---------------- */
  flyTo(target, pos, dur = 0.9) {
    this.camTween = { p0: this.camera.position.clone(), t0: this.controls.target.clone(), p1: pos.clone(), t1: target.clone(), k: 0, dur };
  }
  view(name) { const v = VIEWS[name]; if (v) { if (!this.runner?.keepXray) this.world.setXray(null); this.flyTo(v.t, v.p); } }
  autoXray(id) {
    const W = this.world, ids = [].concat(id || []);
    if (this.runner?.keepXray) return;
    const cool = W.part('cooler');
    const coolerShown = cool.visible || (W.xrayHidden || []).includes('cooler');
    const under = ids.some(i => i === 'cpu' || i === 'soquete') && coolerShown && W.explodeT < 0.3;
    W.setXray(under ? ['cooler'] : null);
  }
  focus(id, dirName, zoom = 1) {
    if (Array.isArray(id)) id = id[0];
    if (VIEWS[id]) return this.view(id);
    const p = this.world.part(id); if (!p) return;
    this.autoXray(id);
    const box = this.world.boxOf(id), c = box.getCenter(V(0, 0, 0)), size = box.getSize(V(0, 0, 0)).length();
    let dir;
    if (dirName && DIRS[dirName]) dir = DIRS[dirName].clone().normalize();
    else {
      dir = this.camera.position.clone().sub(this.controls.target).normalize();
      if (this.isInside(p)) dir.lerp(DIRS.frente.clone().normalize(), 0.75).normalize();
    }
    const dist = (Math.max(size * 1.5, 16) + 8) * zoom;
    this.flyTo(c, c.clone().addScaledVector(dir, dist));
  }
  isInside(p) { for (let o = p; o; o = o.parent) if (o === this.world.caseRoot) return p.userData.partId !== 'gabinete' && p.userData.partId !== 'tampa'; return false; }

  /* ---------------- seleção ---------------- */
  raycast(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const W = this.world;
    const roots = [W.caseRoot, W.binGroup, ...['monitor', 'webcam', 'teclado', 'mouse', 'caixasSom'].map(i => W.part(i))];
    const hits = this.ray.intersectObjects(roots, true);
    const wantsTampa = this.runner?.wantsTampa?.();
    for (const h of hits) {
      const o = h.object;
      if (!W.isShown(o)) continue;
      if (o.userData.isFlow) continue;
      let gh = null; for (let a = o; a; a = a.parent) if (a.userData.ghostOf) { gh = a; break; }
      if (gh) return { ghost: gh, hit: h };
      if (o.userData.screwRef) return { screw: o.userData.screwRef, hit: h };
      if (o.userData.bin != null) return { bin: o.userData.bin, hit: h };
      let part = null; for (let a = o; a; a = a.parent) if (a.userData.partId) { part = a; break; }
      if (!part) continue;
      const id = part.userData.partId;
      if (id === 'tampa' && !wantsTampa) continue;
      return { id, part, info: part.userData.info, hit: h };
    }
    return null;
  }
  onHover(e) {
    const r = this.raycast(e);
    const tip = $('#tip');
    let txt = null;
    if (r?.id) txt = this.nome(r.id);
    else if (r?.screw) txt = r.screw.tight ? 'Parafuso apertado' : '🪛 Parafuso solto – clique para apertar';
    else if (r?.ghost) txt = '✅ ' + (r.ghost.userData.ghostLabel || 'Encaixar aqui');
    else if (r?.bin != null) txt = ['Reaproveitar / doar', 'Reciclar (logística reversa)', 'Resíduo perigoso (coleta especial)'][r.bin];
    this.world.setMark('hover', r?.id && this.mode !== 'montar' ? r.id : null);
    this.renderer.domElement.style.cursor = r ? 'pointer' : 'grab';
    if (txt && !this.runner?.hideTips) {
      tip.textContent = txt; tip.hidden = false;
      const rect = $('#stage').getBoundingClientRect();
      tip.style.left = (e.clientX - rect.left + 14) + 'px'; tip.style.top = (e.clientY - rect.top + 12) + 'px';
    } else tip.hidden = true;
  }
  onClick(e) {
    const r = this.raycast(e);
    if (this.runner && this.runner.onPick) { if (this.runner.onPick(r || {})) return; }
    if (r?.id && this.mode === 'explorar') this.select(r.id);
    else if (!r && this.mode === 'explorar') this.select(null);
  }
  nome(id) { const p = this.world.part(id); const info = p?.userData.info || id; return this.P[info]?.nome || this.P[id]?.nome || id; }
  infoOf(id) { const p = this.world.part(id); return this.P[p?.userData.info] || this.P[id] || { nome: id }; }

  select(id, fly = true) {
    this.world.setMark('sel', id);
    const box = $('#info');
    if (!id) { box.hidden = true; this.world.setXray(null); return; }
    const d = this.infoOf(id);
    const aula = d.aula ? this.A.findIndex(a => a.n === d.aula) : -1;
    box.innerHTML = '<button class="x" data-close>✕</button><h3>' + esc(d.nome) + '</h3>' +
      (d.funcao ? '<p class="fn">' + esc(d.funcao) + '</p>' : '') +
      (d.detalhe ? '<p>' + esc(d.detalhe) + '</p>' : '') +
      (d.curiosidade ? '<p class="cur">💡 ' + esc(d.curiosidade) + '</p>' : '') +
      (aula >= 0 ? '<button class="pri small" data-aula="' + aula + '">📚 Missão da Aula ' + esc(this.A[aula].n) + '</button>' : '');
    box.hidden = false;
    box.querySelector('[data-close]').onclick = () => this.select(null);
    const ab = box.querySelector('[data-aula]'); if (ab) ab.onclick = () => { this.setMode('aulas'); this.openAula(+ab.dataset.aula); };
    if (fly) this.focus(id);
  }

  /* ---------------- interface ---------------- */
  initUI() {
    document.querySelectorAll('#tabs [data-mode]').forEach(b => b.onclick = () => this.setMode(b.dataset.mode));
    const bar = $('#bar');
    bar.innerHTML =
      '<div class="grp">' + Object.entries(VIEWS).map(([k, v]) => '<button data-view="' + k + '">' + v.nome + '</button>').join('') + '</div>' +
      '<div class="grp"><label>💥 Explodir <input id="explode" type="range" min="0" max="1" step="0.01" value="0"></label></div>' +
      '<div class="grp"><button id="tTampa" class="on">🪟 Tampa</button><button id="tLabels">🏷️ Rótulos</button><button id="tPower" class="on">⚡ Ligado</button><button id="tFull">⛶</button></div>';
    bar.querySelectorAll('[data-view]').forEach(b => b.onclick = () => this.view(b.dataset.view));
    $('#explode').oninput = (e) => { if (this.runner?.lockExplode) { e.target.value = 0; return; } this.world.setExplode(+e.target.value); if (this.labelsOn) this.makeLabels(); };
    $('#tTampa').onclick = () => { if (this.runner?.lockTampa) return this.toast('Nesta atividade a tampa faz parte do desafio.'); this.setTampa(!this.world.part('tampa').visible); };
    $('#tLabels').onclick = () => { this.labelsOn = !this.labelsOn; $('#tLabels').classList.toggle('on', this.labelsOn); this.makeLabels(); };
    $('#tPower').onclick = () => { if (this.runner?.lockPower) return this.toast('Nesta atividade, quem liga o PC é você, no fim da missão.'); this.world.powered = !this.world.powered; $('#tPower').classList.toggle('on', this.world.powered); };
    $('#tFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };
    $('#btnHelp').onclick = () => this.help();
    window.addEventListener('keydown', e => { if (e.key === 'Escape') { this.closeModal(); this.select(null); } });
  }
  setTampa(v) { this.world.part('tampa').visible = v; $('#tTampa').classList.toggle('on', v); }
  makeLabels() {
    (this.labelObjs || []).forEach(o => o.parent && o.parent.remove(o)); this.labelObjs = [];
    if (!this.labelsOn) return;
    for (const id of LABELED) {
      const p = this.world.part(id); if (!p || !this.world.isShown(p)) continue;
      const b = this.world.boxOf(id); const top = V((b.min.x + b.max.x) / 2, b.max.y + 0.8, (b.min.z + b.max.z) / 2);
      const div = document.createElement('div'); div.className = 'lbl'; div.textContent = this.nome(id);
      const o = new CSS2DObject(div); p.updateMatrixWorld(true); o.position.copy(p.worldToLocal(top)); p.add(o); this.labelObjs.push(o);
    }
  }

  panel(html) {
    const el = $('#panel'); el.innerHTML = html; el.scrollTop = 0;
    el.querySelectorAll('[data-act]').forEach(b => b.onclick = (ev) => { ev.preventDefault(); this.runner?.act?.(b.dataset.act, b); });
    return el;
  }
  toast(msg, kind = 'info', ms = 3800) {
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = msg;
    $('#toasts').appendChild(t); setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 500);
  }
  modal(html, wide) {
    const m = $('#modal'); m.innerHTML = '<div class="box ' + (wide ? 'wide' : '') + '">' + html + '</div>'; m.hidden = false;
    m.querySelectorAll('[data-close]').forEach(b => b.onclick = () => this.closeModal());
    m.querySelectorAll('[data-act]').forEach(b => b.onclick = () => this.runner?.act?.(b.dataset.act, b));
    return m;
  }
  closeModal() { $('#modal').hidden = true; }
  help() {
    this.modal('<h2>Como usar o MontaPC 3D</h2><ul>' +
      '<li><b>Girar:</b> arraste com o botão esquerdo • <b>Zoom:</b> rodinha do mouse ou pinça no celular • <b>Mover:</b> botão direito ou dois dedos</li>' +
      '<li><b>Clique</b> em uma peça para ver o nome e a função. <b>Explodir</b> separa as peças para ver as que estão escondidas.</li>' +
      '<li><b>Aulas:</b> uma missão 3D para cada aula do INF3. Abra direto pelo link <code>lab3d/index.html?aula=09</code>.</li>' +
      '<li><b>Montar 3D:</b> monte o PC passo a passo, aperte os parafusos, ligue os cabos e veja se ele passa no POST.</li>' +
      '<li>Sem placa de vídeo dedicada ou com computador fraco? Use o MontaPC 2D (link no topo).</li></ul>' +
      '<div class="btns"><button class="pri" data-close>Entendi</button></div>');
  }

  /* ---------------- modos ---------------- */
  setMode(mode) {
    this.stopRunner();
    this.mode = mode;
    document.querySelectorAll('#tabs [data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    this.resetScene();
    this.select(null);
    if (mode === 'explorar') this.explorarPanel();
    if (mode === 'aulas') this.aulasPanel();
    if (mode === 'montar') this.startRunner('montar', { titulo: 'Montagem completa' }, null);
  }
  stopRunner() { this.runner?.stop?.(); this.runner = null; }
  resetScene() {
    const W = this.world;
    W.clearFlows(); W.clearGhosts(); W.setThermal(null); W.setDim(null); W.setXray(null); W.setMission([]);
    W.marks.sel = null; W.marks.hover = null;
    W.tweens = [];
    for (const p of W.parts.values()) {
      if (p.userData.home && p.parent !== p.userData.home) p.userData.home.add(p);
      p.visible = true; p.scale.set(1, 1, 1);
      p.userData.base = p.userData.base0.clone();
      p.position.copy(p.userData.base); p.quaternion.copy(p.userData.baseQuat);
    }
    W.boardPose('instalada', false);
    W.setExplode(0); $('#explode').value = 0;
    W.ihs.position.set(0, 0, 0.57); W.cpuDie.visible = false; W.paste.visible = false;
    W.dustCooler.visible = false; W.dustFans.visible = false; W.binGroup.visible = false; W.benchMat.visible = false;
    for (const s of W.screws) { s.tight = true; s.mesh.visible = true; s.mesh.position.copy(s.basePos || s.mesh.position); s.mat.emissiveIntensity = 0; }
    W.rotors.forEach(r => r.userData.spin = true);
    W.powered = true; $('#tPower')?.classList.add('on');
    this.setTampa(true);
    W.screen(['MontaPC 3D', '', 'Clique em uma peça para conhecê-la.'], { title: true });
    W.refreshMarks();
    if (this.labelsOn) this.makeLabels();
  }

  explorarPanel() {
    const groups = [
      ['Processamento', ['cpu', 'cooler', 'gpu']], ['Memória e armazenamento', ['ram1', 'm2', 'ssdSata', 'hd', 'pendrive']],
      ['Placa-mãe', ['placa', 'soquete', 'dimmA1', 'slotPCIe', 'slotM2', 'chipset', 'vrm', 'bateria', 'chipUEFI', 'ioShield']],
      ['Energia e refrigeração', ['fonte', 'fanFrontal1', 'fanTraseira', 'caboATX', 'caboEPS', 'caboPCIe']],
      ['Conectores', ['conATX24', 'conEPS', 'conCPUFAN', 'conSATA', 'conFPANEL', 'portUSB', 'portHDMI', 'portRJ45', 'portAudio']],
      ['Periféricos', ['monitor', 'teclado', 'mouse', 'webcam', 'caixasSom']], ['Gabinete', ['gabinete', 'tampa', 'botaoPower']]
    ];
    this.runner = { act: (a, b) => { if (a === 'peca') { const id = b.dataset.id; if (id === 'tampa') this.setTampa(true); this.select(id); } } };
    this.panel('<h2>🔍 Explorar o computador</h2><p class="muted">Gire, aproxime e clique nas peças. Use <b>Explodir</b> para separar as peças e <b>Traseira</b> para ver as portas.</p>' +
      groups.map(([g, ids]) => '<h4>' + g + '</h4><div class="chips">' + ids.map(id => '<button data-act="peca" data-id="' + id + '">' + esc(this.nome(id)) + '</button>').join('') + '</div>').join('') +
      '<div class="tipbox">🎓 Professor: abra uma aula direto pelo link <code>?aula=NN</code> (ex.: <code>lab3d/index.html?aula=10</code>).</div>');
  }

  aulasPanel() {
    this.stopRunner();
    this.resetScene();
    this.panel('<h2>📚 Missões 3D por aula</h2><p class="muted">Escolha a aula. Cada uma tem um tour guiado e/ou um desafio.</p><div class="aulas">' +
      this.A.map((a, i) => '<button class="aula" data-i="' + i + '"><b>' + esc(a.n) + '</b><span>' + esc(a.t) + '</span><small>' + a.missoes.map(m => m.icone || '•').join(' ') + '</small></button>').join('') + '</div>');
    $('#panel').querySelectorAll('.aula').forEach(b => b.onclick = () => this.openAula(+b.dataset.i));
  }
  openAula(i, mi = null) {
    const a = this.A[i]; if (!a) return;
    if (mi != null && a.missoes[mi]) return this.startMission(i, mi);
    this.stopRunner(); this.resetScene();
    this.panel('<button class="back" id="bk">⟵ Todas as aulas</button><h2>Aula ' + esc(a.n) + '</h2><p class="lead">' + esc(a.t) + '</p>' +
      a.missoes.map((m, k) => '<button class="mission" data-k="' + k + '"><span class="ic">' + (m.icone || '🎯') + '</span><span><b>' + esc(m.titulo) + '</b><small>' + esc(m.resumo || '') + '</small></span></button>').join('') +
      (a.dica ? '<div class="tipbox">🎓 ' + esc(a.dica) + '</div>' : ''));
    $('#bk').onclick = () => this.aulasPanel();
    $('#panel').querySelectorAll('.mission').forEach(b => b.onclick = () => this.startMission(i, +b.dataset.k));
  }
  startMission(i, k) {
    const a = this.A[i], m = a.missoes[k];
    this.curAula = i; this.curMission = k;
    this.startRunner(m.tipo, m, a);
  }
  startRunner(tipo, m, aula) {
    this.stopRunner(); this.resetScene(); this.select(null);
    const R = RUNNERS[tipo];
    if (!R) { this.toast('Tipo de missão desconhecido: ' + tipo, 'err'); return; }
    this.runner = new R(this, m, aula);
    this.applySetup(m.setup || {});
    this.runner.start();
  }
  applySetup(s) {
    const W = this.world;
    if (s.nua) ['cpu', 'cooler', 'ram1', 'ram2', 'm2', 'gpu', 'caboATX', 'caboEPS', 'caboPCIe', 'caboSATA', 'caboFPanel', 'caboCPUFan'].forEach(id => { W.part(id).visible = false; });
    if (s.nua) W.screws.forEach(sc => { if (sc.group !== 'placa') sc.mesh.visible = false; });
    if (s.tampa === false) this.setTampa(false);
    if (s.semCooler) W.part('cooler').visible = false;
    if (s.explode != null) { W.setExplode(s.explode); $('#explode').value = s.explode; }
    if (s.vista) this.view(s.vista);
  }
  backToAula() {
    if (this.curAula != null && this.mode === 'aulas') this.openAula(this.curAula); else this.setMode(this.mode || 'explorar');
  }
  nextMission() {
    const a = this.A[this.curAula];
    if (a && this.curMission + 1 < a.missoes.length) this.startMission(this.curAula, this.curMission + 1);
    else this.backToAula();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  try {
    const c = document.createElement('canvas');
    if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('sem WebGL');
    window.LAB3D = new App();
  } catch (err) {
    console.error(err);
    const l = document.getElementById('loading');
    if (l) l.innerHTML = '<div class="box"><h2>Não foi possível abrir o modo 3D</h2><p>Este navegador ou computador não suporta WebGL (' + esc(err.message) + ').</p><p><a href="../index.html">Abrir o MontaPC Lab 2D</a></p></div>';
  }
});
