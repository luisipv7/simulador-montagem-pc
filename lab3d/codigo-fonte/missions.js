/* MontaPC 3D – tipos de missão */
import * as THREE from 'three';
import { tempColor } from './world.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const col = (c) => typeof c === 'number' ? c : new THREE.Color(c || '#58a6ff').getHex();
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

class Runner {
  constructor(app, m, aula) { this.app = app; this.W = app.world; this.m = m; this.aula = aula; }
  head() {
    const back = this.aula ? '⟵ Aula ' + esc(this.aula.n) : '⟵ Explorar';
    return '<button class="back" data-act="voltar">' + back + '</button><h2>' + (this.m.icone || '🎯') + ' ' + esc(this.m.titulo) + '</h2>';
  }
  act(a) {
    if (a === 'voltar') { if (this.aula) this.app.backToAula(); else this.app.setMode('explorar'); return true; }
    if (a === 'proxima') { this.app.nextMission(); return true; }
    if (a === 'repetir') { this.app.startRunner(this.m.tipo, this.m, this.aula); return true; }
    return false;
  }
  ids(list) {
    const out = [];
    for (const [id, p] of this.W.parts) if (list.includes(id) || list.includes(p.userData.info)) out.push(id);
    return out;
  }
  focusMany(ids, dir) {
    const b = new THREE.Box3(); ids.forEach(id => { if (this.W.part(id) && this.W.isShown(this.W.part(id))) b.union(this.W.boxOf(id)); });
    if (b.isEmpty()) return;
    const c = b.getCenter(V(0, 0, 0)), size = b.getSize(V(0, 0, 0)).length();
    const inside = ids.every(id => this.app.isInside(this.W.part(id)));
    const d = (dir || (inside ? V(0.15, 0.3, 1) : this.app.camera.position.clone().sub(this.app.controls.target))).clone().normalize();
    this.app.flyTo(c, c.clone().addScaledVector(d, Math.max(size * 1.2, inside ? 26 : 14) + (inside ? 14 : 8)));
  }
  endButtons() {
    const more = this.aula && this.app.curMission + 1 < this.aula.missoes.length;
    return '<div class="btns"><button data-act="repetir">↺ De novo</button>' + (more ? '<button class="pri" data-act="proxima">Próxima missão ➜</button>' : '<button class="pri" data-act="voltar">Concluir</button>') + '</div>';
  }
  screen(s) {
    if (!s) return;
    const lines = Array.isArray(s) ? s : [s];
    this.W.screen(lines, this.m.telaTitulo || lines.length < 3 ? { title: true } : {});
  }
}

/* ---------------- tour guiado ---------------- */
class Tour extends Runner {
  start() { this.i = 0; this.show(); }
  show() {
    const s = this.m.passos[this.i], W = this.W, A = this.app;
    clearTimeout(this.ft); W.clearFlows();
    const marks = [].concat(s.foco || [], s.destaque || []).filter(id => W.part(id));
    W.setMission(marks, 0x58a6ff);
    if (s.abrirCPU != null) W.setCPUOpen(s.abrirCPU);
    if (s.explodir != null) { W.setExplode(s.explodir); document.querySelector('#explode').value = s.explodir; }
    if (s.tampa != null) A.setTampa(s.tampa);
    if (s.ocultar) s.ocultar.forEach(id => W.part(id) && (W.part(id).visible = false));
    if (s.mostrar) s.mostrar.forEach(id => W.part(id) && (W.part(id).visible = true));
    if (s.tela) W.screen(Array.isArray(s.tela) ? s.tela : [s.tela], s.telaEstilo === 'titulo' ? { title: true } : { color: s.telaCor });
    this.ft = setTimeout(() => { if (A.runner === this) (s.fluxo || []).forEach(([a, b, c]) => W.flowBetween(a, b, col(c), { speed: 0.45 })); }, 350);
    if (s.foco && !s.vista) A.focus(s.foco, s.direcao, s.zoom);
    else if (s.vista) A.view(s.vista);
    else if (s.foco) A.focus(s.foco, s.direcao, s.zoom);
    const n = this.m.passos.length, last = this.i === n - 1;
    A.panel(this.head() + (this.m.intro && this.i === 0 ? '<p class="muted">' + esc(this.m.intro) + '</p>' : '') +
      '<div class="step"><div class="prog"><span style="width:' + ((this.i + 1) / n * 100) + '%"></span></div><small>Passo ' + (this.i + 1) + ' de ' + n + '</small>' +
      (s.titulo ? '<h3>' + esc(s.titulo) + '</h3>' : (s.foco ? '<h3>' + esc(A.nome([].concat(s.foco)[0])) + '</h3>' : '')) +
      '<p>' + esc(s.texto) + '</p>' + (s.pergunta ? '<p class="ask">🤔 ' + esc(s.pergunta) + '</p>' : '') + '</div>' +
      '<div class="btns"><button data-act="ant" ' + (this.i ? '' : 'disabled') + '>⟵ Anterior</button>' +
      (last ? '' : '<button class="pri" data-act="prox">Próximo ➜</button>') + '</div>' + (last ? '<div class="done">✅ Tour concluído!</div>' + this.endButtons() : ''));
  }
  act(a, b) {
    if (super.act(a, b)) return;
    if (a === 'prox' && this.i < this.m.passos.length - 1) { this.i++; this.show(); }
    if (a === 'ant' && this.i > 0) { this.i--; this.show(); }
  }
  onPick(r) { if (r.id) { this.app.select(r.id, false); return true; } return false; }
  stop() { clearTimeout(this.ft); this.W.clearFlows(); this.app.select(null); }
}

/* ---------------- encontre a peça ---------------- */
class Encontre extends Runner {
  start() {
    let qs = this.m.perguntas || [];
    if (this.m.de === 'todas') {
      qs = [];
      for (const a of this.app.A) for (const m of a.missoes) if (m.tipo === 'encontre' && m !== this.m && !(m.setup && m.setup.nua)) qs.push(...(m.perguntas || []));
    }
    if (this.m.embaralhar !== false) qs = shuffle(qs);
    if (this.m.sortear) qs = qs.slice(0, this.m.sortear);
    this.qs = qs; this.i = 0; this.ok = 0; this.t0 = performance.now();
    if (!this.m.setup || !this.m.setup.vista) this.app.view(this.m.vista || 'geral');
    this.ask();
  }
  ask() {
    const q = this.qs[this.i]; this.answered = false; this.tries = 0;
    this.W.setMission([]); this.W.clearFlows();
    if (q.vista) this.app.view(q.vista);
    this.timeLeft = this.m.tempo || 0;
    this.render();
  }
  render(fb) {
    const q = this.qs[this.i], n = this.qs.length;
    this.app.panel(this.head() + '<div class="score">✅ ' + this.ok + ' / ' + n + '</div>' +
      '<div class="step"><div class="prog"><span style="width:' + ((this.i) / n * 100) + '%"></span></div><small>Pergunta ' + (this.i + 1) + ' de ' + n + '</small>' +
      '<h3 class="q">' + esc(q.p) + '</h3>' + (this.m.tempo ? '<div class="timer"><span id="tbar"></span></div>' : '') +
      '<p class="muted">Clique na peça certa no modelo 3D. Gire e aproxime se precisar.</p>' + (fb || '') + '</div>' +
      (this.answered ? '<div class="btns"><button class="pri" data-act="seg">' + (this.i + 1 < n ? 'Próxima ➜' : 'Ver resultado') + '</button></div>' : '<div class="btns"><button data-act="pular">Mostrar resposta</button></div>'));
  }
  tick(dt) {
    if (!this.m.tempo || this.answered || this.done) return;
    this.timeLeft -= dt;
    const b = document.getElementById('tbar'); if (b) b.style.width = Math.max(0, this.timeLeft / this.m.tempo * 100) + '%';
    if (this.timeLeft <= 0) this.reveal(null, true);
  }
  onPick(r) {
    if (this.done) return false;
    if (this.answered) { if (r.id) this.app.select(r.id, false); return true; }
    if (!r.id) return true;
    const q = this.qs[this.i];
    const good = q.r.includes(r.id) || q.r.includes(r.info);
    this.reveal(r.id, false, good);
    return true;
  }
  reveal(clicked, timeout, good) {
    const q = this.qs[this.i]; this.answered = true;
    const right = this.ids(q.r);
    const m = new Map(right.map(id => [id, 0x3fb950]));
    if (clicked && !good && !['gabinete', 'placa', 'tampa'].includes(clicked)) m.set(clicked, 0xf85149);
    this.W.marks.mission = m; this.W.refreshMarks();
    if (good) this.ok++;
    const vis = right.filter(id => this.W.isShown(this.W.part(id)));
    if (!good && vis.length) this.app.focus(vis[0]);
    let fb = good ? '<div class="fb ok">🎉 Isso! ' + esc(this.app.nome(clicked)) + '.</div>'
      : timeout ? '<div class="fb bad">⏰ Tempo esgotado! A resposta está em verde.</div>'
        : clicked ? '<div class="fb bad">❌ Você clicou em <b>' + esc(this.app.nome(clicked)) + '</b>. A resposta certa está em verde.</div>'
          : '<div class="fb">A resposta está em verde.</div>';
    if (q.exp) fb += '<p class="exp">' + esc(q.exp) + '</p>';
    this.render(fb);
  }
  act(a, b) {
    if (super.act(a, b)) return;
    if (a === 'pular' && !this.answered) this.reveal(null, false);
    if (a === 'seg') { if (this.i + 1 < this.qs.length) { this.i++; this.ask(); } else this.finish(); }
  }
  finish() {
    this.done = true; this.W.setMission([]);
    const n = this.qs.length, pct = Math.round(this.ok / n * 100);
    const stars = pct >= 90 ? '⭐⭐⭐' : pct >= 60 ? '⭐⭐' : pct >= 30 ? '⭐' : '💪';
    const t = (performance.now() - this.t0) / 1000;
    this.app.panel(this.head() + '<div class="result"><div class="big">' + stars + '</div><h3>' + this.ok + ' de ' + n + ' acertos (' + pct + '%)</h3><p class="muted">Tempo: ' + mmss(t) + '</p>' +
      '<p>' + (pct >= 90 ? 'Excelente! Você conhece este computador por dentro.' : pct >= 60 ? 'Muito bom! Revise as peças que errou e tente de novo.' : 'Continue explorando o modelo 3D e tente outra vez.') + '</p></div>' + this.endButtons());
  }
  stop() { this.app.select(null); }
}

/* ---------------- camadas (von Neumann) ---------------- */
class Camadas extends Runner {
  get keepXray() { return true; }
  start() {
    this.app.view(this.m.vista || 'geral');
    this.all();
  }
  all() {
    const W = this.W; W.setDim(null); W.clearFlows(); W.setXray(['cooler']);
    const m = new Map();
    this.m.grupos.forEach(g => this.ids(g.pecas).forEach(id => m.set(id, col(g.cor))));
    W.marks.mission = m; W.refreshMarks();
    (this.m.fluxos || []).forEach(([a, b, c]) => W.flowBetween(a, b, col(c), { speed: 0.4 }));
    this.render(null);
  }
  render(gi) {
    const g = gi != null ? this.m.grupos[gi] : null;
    this.app.panel(this.head() + '<p class="muted">' + esc(this.m.intro || '') + '</p><div class="legend">' +
      this.m.grupos.map((x, i) => '<button data-act="g" data-i="' + i + '" class="' + (gi === i ? 'on' : '') + '"><i style="background:' + x.cor + '"></i>' + esc(x.nome) + '</button>').join('') +
      '<button data-act="todos" class="' + (gi == null ? 'on' : '') + '">👁️ Mostrar todos</button></div>' +
      (g ? '<div class="step"><h3>' + esc(g.nome) + '</h3><p>' + esc(g.texto) + '</p></div>' : '<div class="step"><p>' + esc(this.m.textoGeral || '') + '</p></div>') +
      this.endButtons());
  }
  act(a, b) {
    if (super.act(a, b)) return;
    if (a === 'todos') { this.all(); this.app.view(this.m.vista || 'geral'); }
    if (a === 'g') {
      const i = +b.dataset.i, g = this.m.grupos[i], W = this.W, ids = this.ids(g.pecas);
      W.clearFlows(); W.setDim([...ids, 'gabinete', 'placa']);
      W.marks.mission = new Map(ids.map(id => [id, col(g.cor)])); W.refreshMarks();
      (g.fluxos || []).forEach(([x, y, c]) => W.flowBetween(x, y, col(c), { speed: 0.4 }));
      this.focusMany(ids);
      this.render(i);
    }
  }
  onPick(r) { if (r.id) { this.app.select(r.id, false); return true; } return false; }
  stop() { this.W.setDim(null); this.W.setXray(null); this.W.clearFlows(); this.app.select(null); }
}

/* ---------------- hierarquia de memória ---------------- */
class Hierarquia extends Runner {
  get keepXray() { return true; }
  start() { this.W.setXray(['cooler']); this.app.view('placa'); this.render(); }
  render(sel) {
    const nv = this.m.niveis, max = Math.log10(nv[nv.length - 1].ns * 10);
    this.app.panel(this.head() + '<p class="muted">' + esc(this.m.intro || '') + '</p><div class="lvls">' +
      nv.map((n, i) => {
        const w = Math.max(4, Math.log10(n.ns * 10) / max * 100);
        return '<button data-act="nv" data-i="' + i + '" class="lvl ' + (sel === i ? 'on' : '') + '"><b>' + esc(n.nome) + '</b><span class="bar"><i style="width:' + w + '%;background:' + n.cor + '"></i></span><small>' + esc(n.real) + ' • se 1 ns fosse 1 s: <b>' + esc(n.humano) + '</b></small></button>';
      }).join('') + '</div>' +
      (sel != null ? '<div class="step"><h3>' + esc(nv[sel].nome) + '</h3><p>' + esc(nv[sel].texto) + '</p><div id="race" class="race"><span></span></div></div>' : '<div class="tipbox">Clique nos níveis em ordem e compare: o dado sai do processador, busca a informação e volta.</div>') +
      this.endButtons());
  }
  act(a, b) {
    if (super.act(a, b)) return;
    if (a !== 'nv') return;
    const i = +b.dataset.i, n = this.m.niveis[i], W = this.W;
    W.clearFlows(); W.setMission([n.alvo], col(n.cor));
    this.render(i);
    const dur = n.anim || 1;
    const bar = document.querySelector('#race span');
    const t0 = performance.now();
    const tick = () => { const k = Math.min(1, (performance.now() - t0) / 1000 / dur); if (bar) bar.style.width = (k * 100) + '%'; if (k < 1 && this.app.runner === this) requestAnimationFrame(tick); };
    tick();
    const c = W.centerOf('cpu');
    let pts;
    if (n.alvo === 'cpu') { const r = n.raio || 2.5; pts = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => c.clone().add(V(Math.cos(k / 8 * Math.PI * 2) * r, 2 + Math.sin(k / 8 * Math.PI * 2) * r, 3))); }
    else {
      const t = W.centerOf(n.alvo), mid = c.clone().lerp(t, 0.5).add(V(0, 4, 6));
      pts = [c, mid, t, mid.clone().add(V(0, -2, 2)), c];
    }
    W.addFlow(pts, col(n.cor), { loop: false, speed: 1 / dur, count: 1, size: 0.9, line: true });
    if (n.alvo !== 'cpu') this.focusMany(['cpu', n.alvo]); else this.app.focus('cpu', 'frente', 1.1);
  }
  stop() { this.W.clearFlows(); this.W.setXray(null); }
}

/* ---------------- laboratório térmico (manutenção) ---------------- */
class Termico extends Runner {
  start() { this.ci = 0; this.score = 0; this.extra = 0; this.setupCase(); }
  setupCase() {
    const c = this.m.casos[this.ci], W = this.W;
    this.app.resetScene();
    this.state = { dust: c.problema === 'poeira', pasteDry: c.problema === 'pasta', fanOff: c.problema === 'ventoinha', solved: false };
    this.tool = null; this.thermal = false; this.log = [];
    W.dustCooler.visible = this.state.dust; W.dustFans.visible = this.state.dust;
    if (this.state.fanOff) { W.part('caboCPUFan').visible = false; W.coolerFan.userData.rotor.userData.spin = false; }
    this.app.view('placa');
    this.update();
  }
  temps() {
    const s = this.state;
    const cpu = Math.min(100, 41 + (s.dust ? 51 : 0) + (s.pasteDry ? 49 : 0) + (s.fanOff ? 56 : 0));
    const gpu = 56 + (s.dust ? 14 : 0);
    return { cpu, cooler: cpu - 12, vrm: Math.max(45, cpu - 14), soquete: cpu - 5, gpu, ram1: 42, ram2: 43, m2: 51, chipset: 52, fonte: 44, placa: 37, hd: 38, ssdSata: 35, conATX24: 40, _ambiente: 27 };
  }
  update() {
    const T = this.temps(), W = this.W;
    if (this.thermal) W.setThermal(T);
    const c = this.m.casos[this.ci];
    const cpuC = '#' + tempColor(T.cpu).getHexString();
    W.screen(['MONITOR DE HARDWARE', '', 'CPU ............ ' + T.cpu + ' °C' + (T.cpu >= 90 ? '  ⚠ CRÍTICO' : ''), 'GPU ............ ' + T.gpu + ' °C',
      'Ventoinha CPU .. ' + (this.state.fanOff ? '0 RPM  ⚠' : (this.state.dust ? '2100 RPM' : '1250 RPM')), 'SSD NVMe ....... ' + T.m2 + ' °C', '', this.state.solved ? 'Sistema estável ✓' : (T.cpu >= 90 ? 'Desligamento térmico em breve…' : '')], { color: T.cpu >= 90 ? '#ff7b72' : '#c9d1d9' });
    const tools = [['termica', '🌡️ Câmera térmica', this.thermal], ['pincel', '🖌️ Pincel e soprador', this.tool === 'pincel'], ['cabos', '🔌 Conferir cabos', this.tool === 'cabos'], ['pasta', '🧴 Trocar pasta térmica', false]];
    this.app.panel(this.head() + '<div class="case"><small>Ordem de serviço ' + (this.ci + 1) + ' de ' + this.m.casos.length + '</small><h3>' + esc(c.titulo) + '</h3><p>' + esc(c.sintoma) + '</p></div>' +
      '<div class="gauge"><span>CPU</span><b style="color:' + cpuC + '">' + T.cpu + ' °C</b><span>GPU ' + T.gpu + ' °C</span></div>' +
      '<div class="tools">' + tools.map(([k, n, on]) => '<button data-act="' + k + '" class="' + (on ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
      (this.tool === 'pincel' ? '<p class="hint">Clique no cooler ou nas ventoinhas da frente para limpar.</p>' : '') +
      (this.tool === 'cabos' ? '<p class="hint">Clique no conector que parece estar com problema.</p>' : '') +
      '<div class="log">' + this.log.map(l => '<div>' + l + '</div>').join('') + '</div>' +
      '<div class="btns">' + (this.state.solved ? (this.ci + 1 < this.m.casos.length ? '<button class="pri" data-act="caso">Próxima OS ➜</button>' : '') : '<button class="pri" data-act="teste">▶ Teste de estresse</button>') + '</div>' +
      (this.state.solved && this.ci + 1 >= this.m.casos.length ? '<div class="done">🏆 Todas as ordens de serviço resolvidas! Ações desnecessárias: ' + this.extra + '</div>' + this.endButtons() : '') +
      (c.dica ? '<details><summary>Precisa de uma dica?</summary><p>' + esc(c.dica) + '</p></details>' : ''));
  }
  airflow(on) {
    const W = this.W; W.clearFlows(); if (!on) return;
    const L = (x, y, z) => W.caseRoot.localToWorld(V(x, y, z));
    W.addFlow([L(0, 31, 26), L(0, 31, 12), L(-2, 36, -6), L(-3, 38.5, -20), L(-3, 38.5, -28)], 0x58a6ff, { color2: 0xf85149, speed: 0.25, count: 8, size: 0.6, line: false });
    W.addFlow([L(0, 18.5, 26), L(0, 19, 10), L(-1, 24, -4), L(-2, 34, -15), L(-3, 37, -28)], 0x58a6ff, { color2: 0xf0883e, speed: 0.22, count: 8, size: 0.6, line: false });
    W.addFlow([L(0, -1, -12), L(0, 2, -14.6), L(0, 6, -20), L(0, 5, -26)], 0x58a6ff, { color2: 0xf0883e, speed: 0.3, count: 4, size: 0.5, line: false });
  }
  act(a, b) {
    if (super.act(a, b)) return;
    const W = this.W;
    if (a === 'termica') { this.thermal = !this.thermal; W.setThermal(this.thermal ? this.temps() : null); this.airflow(this.thermal); this.update(); }
    if (a === 'pincel' || a === 'cabos') { this.tool = this.tool === a ? null : a; this.update(); }
    if (a === 'pasta') {
      const cool = W.part('cooler'), base = cool.userData.base.clone();
      this.tool = null;
      W.tween(cool, { pos: base.clone().add(V(0, 0, 9)) }, 0.8, () => {
        W.paste.visible = true;
        setTimeout(() => W.tween(cool, { pos: base }, 0.8, () => { W.paste.visible = false; }), 700);
      });
      if (this.state.pasteDry) { this.state.pasteDry = false; this.say('🧴 Pasta seca removida com álcool isopropílico e pasta nova aplicada. A temperatura caiu!'); }
      else { this.extra++; this.say('🧴 Pasta trocada, mas a temperatura quase não mudou: este não era o problema.'); }
      setTimeout(() => this.update(), 1700);
    }
    if (a === 'teste') {
      const T = this.temps();
      if (T.cpu < 75) { this.state.solved = true; this.say('✅ Teste de estresse: CPU estável a ' + T.cpu + ' °C. Problema resolvido!'); this.score++; }
      else this.say('❌ Teste de estresse: a CPU chegou a ' + T.cpu + ' °C e o PC desligou. Continue investigando.');
      this.update();
    }
    if (a === 'caso') { this.ci++; this.setupCase(); }
  }
  say(t) { this.log.unshift(t); this.log = this.log.slice(0, 6); this.update(); }
  onPick(r) {
    const W = this.W;
    if (!r.id) return true;
    if (this.tool === 'pincel') {
      if (r.id === 'cooler' || r.info === 'fan') {
        const wasDust = r.id === 'cooler' ? W.dustCooler.visible : W.dustFans.visible;
        if (r.id === 'cooler') W.dustCooler.visible = false; else W.dustFans.visible = false;
        if (wasDust) { if (!W.dustCooler.visible && !W.dustFans.visible) this.state.dust = false; this.say('🖌️ Poeira removida de: ' + this.app.nome(r.id) + (this.state.dust ? '. Ainda há poeira em outra peça.' : '. Tudo limpo!')); }
        else { this.extra++; this.say('🖌️ ' + this.app.nome(r.id) + ' já estava limpo.'); }
      } else this.say('🖌️ Essa peça não precisa de limpeza agora.');
      return true;
    }
    if (this.tool === 'cabos' || r.id === 'conCPUFAN') {
      if ((r.id === 'conCPUFAN' || r.id === 'cooler') && this.state.fanOff) {
        this.state.fanOff = false; W.part('caboCPUFan').visible = true; W.coolerFan.userData.rotor.userData.spin = true;
        this.say('🔌 O cabo da ventoinha estava solto do conector CPU_FAN. Reconectado: a ventoinha voltou a girar!');
      } else if (this.tool === 'cabos') { this.extra++; this.say('🔌 ' + this.app.nome(r.id) + ': está tudo certo aqui.'); }
      return true;
    }
    this.app.select(r.id, false);
    return true;
  }
  stop() { this.W.clearFlows(); this.W.setThermal(null); this.app.select(null); }
}

/* ---------------- montagem 3D ---------------- */
const ITENS = [
  { k: 'pulseira', fase: 1, nome: 'Pulseira antiestática', tipo: 'toggle', ic: '🧷' },
  { k: 'cpu', fase: 1, nome: 'Processador', part: 'cpu', ic: '🔲' },
  { k: 'pasta', fase: 1, nome: 'Pasta térmica', tipo: 'acao', ic: '🧴' },
  { k: 'cooler', fase: 1, nome: 'Cooler', part: 'cooler', ic: '🌀' },
  { k: 'ram1', fase: 1, nome: 'Memória RAM – pente 1', part: 'ram1', ram: true, ic: '📏' },
  { k: 'ram2', fase: 1, nome: 'Memória RAM – pente 2', part: 'ram2', ram: true, ic: '📏' },
  { k: 'm2', fase: 1, nome: 'SSD M.2 NVMe', part: 'm2', ic: '💾' },
  { k: 'fonte', fase: 2, nome: 'Fonte', part: 'fonte', ic: '🔌' },
  { k: 'placa', fase: 2, nome: 'Placa-mãe → gabinete', tipo: 'placa', ic: '🟩' },
  { k: 'gpu', fase: 2, nome: 'Placa de vídeo', part: 'gpu', ic: '🎮' },
  { k: 'hd', fase: 2, nome: 'HD 3,5"', part: 'hd', ic: '🗄️' },
  { k: 'caboATX', fase: 3, nome: 'Cabo ATX 24 pinos', part: 'caboATX', alvo: 'conATX24', ic: '〰️' },
  { k: 'caboEPS', fase: 3, nome: 'Cabo EPS 8 pinos (CPU)', part: 'caboEPS', alvo: 'conEPS', ic: '〰️' },
  { k: 'caboPCIe', fase: 3, nome: 'Cabo PCIe 8 pinos (vídeo)', part: 'caboPCIe', alvo: 'gpu', ic: '〰️' },
  { k: 'caboSATA', fase: 3, nome: 'Cabos SATA (HD)', part: 'caboSATA', alvo: 'hd', ic: '〰️' },
  { k: 'caboFPanel', fase: 3, nome: 'Painel frontal (F_PANEL)', part: 'caboFPanel', alvo: 'conFPANEL', ic: '〰️' },
  { k: 'caboCPUFan', fase: 3, nome: 'Ventoinha do cooler (CPU_FAN)', part: 'caboCPUFan', alvo: 'conCPUFAN', ic: '〰️' },
  { k: 'tampa', fase: 4, nome: 'Fechar a tampa lateral', tipo: 'tampa', ic: '🪟' },
  { k: 'ligar', fase: 4, nome: 'Ligar o computador', tipo: 'ligar', ic: '⚡' }
];
const FASES = { 1: 'Na bancada (placa-mãe sobre o tapete)', 2: 'No gabinete', 3: 'Cabos', 4: 'Finalização' };
const SLOTS = { A1: 4.0, A2: 5.1, B1: 6.2, B2: 7.3 };

class Montar extends Runner {
  start() {
    const W = this.W;
    this.lockExplode = true; this.lockTampa = true; this.lockPower = true;
    this.s = { done: {}, wrist: false, ramSlots: {}, pen: 0, errs: [], tries: 0, t0: performance.now(), semPasta: false, wristWarned: false };
    W.powered = false; document.querySelector('#tPower')?.classList.remove('on');
    ['cpu', 'cooler', 'ram1', 'ram2', 'm2', 'fonte', 'gpu', 'hd', 'ssdSata', 'pendrive', 'caboATX', 'caboEPS', 'caboPCIe', 'caboSATA', 'caboFPanel', 'caboCPUFan'].forEach(id => W.part(id).visible = false);
    this.app.setTampa(false);
    W.screws.forEach(sc => { sc.mesh.visible = false; sc.tight = false; });
    W.benchMat.visible = true;
    W.boardPose('bancada', false);
    W.screen(['Monitor sem sinal'], { title: true });
    this.sel = null;
    this.app.view('bancada');
    this.render();
    if (!this.aula) this.app.toast('🛠️ Escolha uma peça na lista e clique no contorno verde para encaixar.', 'info', 5000);
  }
  wantsTampa() { return false; }
  penal(msg, pts) { this.s.pen += pts; this.s.errs.push(msg + ' (−' + pts + ')'); this.app.toast('⚠️ ' + msg + ' <b>(−' + pts + ')</b>', 'warn', 5200); }
  screwsLeft(group) { return this.W.screws.filter(s => s.group === group && s.mesh.visible && !s.tight).length; }
  render() {
    const s = this.s;
    const st = (it) => {
      if (it.tipo === 'toggle') return s.wrist ? 'ok' : '';
      return s.done[it.k] ? 'ok' : '';
    };
    let html = this.head() + '<p class="muted">Selecione um item e clique no <b style="color:#3fb950">contorno verde</b> no 3D. Parafusos soltos piscam em amarelo: clique para apertar.</p>';
    for (const f of [1, 2, 3, 4]) {
      html += '<h4>' + f + '. ' + FASES[f] + '</h4><div class="tray">';
      ITENS.filter(i => i.fase === f).forEach(it => {
        let extra = '';
        if (it.k === 'm2' && s.done.m2) extra = this.screwsLeft('m2') ? ' <em>🪛 1 parafuso</em>' : '';
        if (it.k === 'placa' && s.done.placa) { const l = this.screwsLeft('placa'); extra = l ? ' <em>🪛 ' + l + ' parafusos</em>' : ''; }
        if (it.k === 'gpu' && s.done.gpu) { const l = this.screwsLeft('gpu'); extra = l ? ' <em>🪛 ' + l + ' parafusos</em>' : ''; }
        if (it.ram && s.done[it.k]) extra = ' <em>slot ' + s.ramSlots[it.k] + '</em>';
        html += '<button data-act="item" data-k="' + it.k + '" class="it ' + st(it) + (this.sel === it.k ? ' sel' : '') + '"><span>' + it.ic + '</span>' + esc(it.nome) + extra + '</button>';
      });
      html += '</div>';
    }
    html += '<div class="score">Penalidades: −' + s.pen + ' • Tentativas de ligar: ' + s.tries + '</div><div class="btns"><button data-act="repetir">↺ Recomeçar</button></div>';
    this.app.panel(html);
  }
  req(k) {
    const d = this.s.done;
    const need = {
      pasta: d.cpu ? (d.cooler ? 'O cooler já está instalado: a pasta vai antes dele.' : null) : 'Instale o processador primeiro: a pasta vai sobre ele.',
      cooler: d.cpu ? null : 'O cooler vai sobre o processador. Instale o processador primeiro!',
      gpu: d.placa ? null : 'A placa de vídeo é instalada com a placa-mãe já dentro do gabinete.',
      caboATX: d.placa && d.fonte ? null : 'Precisa da fonte e da placa-mãe no gabinete.',
      caboEPS: d.placa && d.fonte ? null : 'Precisa da fonte e da placa-mãe no gabinete.',
      caboPCIe: d.gpu && d.fonte ? null : 'Precisa da fonte e da placa de vídeo instaladas.',
      caboSATA: d.hd && d.fonte && d.placa ? null : 'Precisa do HD, da fonte e da placa-mãe no gabinete.',
      caboFPanel: d.placa ? null : 'Instale a placa-mãe no gabinete primeiro.',
      caboCPUFan: d.cooler ? null : 'Instale o cooler primeiro.',
      placa: null
    };
    return need[k] ?? null;
  }
  act(a, b) {
    if (super.act(a, b)) return;
    if (a === 'item') this.pickItem(b.dataset.k);
  }
  pickItem(k) {
    const W = this.W, s = this.s, it = ITENS.find(i => i.k === k);
    W.clearGhosts(); this.sel = null;
    if (it.tipo === 'toggle') {
      s.wrist = !s.wrist; this.app.toast(s.wrist ? '🧷 Pulseira antiestática presa ao gabinete. Pode manusear as peças.' : 'Pulseira retirada.');
      return this.render();
    }
    if (s.done[k] && it.tipo !== 'ligar') { this.app.toast('✓ Já instalado.'); return this.render(); }
    const r = this.req(k);
    if (r) { this.app.toast('🚫 ' + r, 'warn'); if (k === 'cooler') this.penal('Tentou instalar o cooler antes do processador', 5); return this.render(); }
    if (it.tipo === 'acao') return this.doPaste();
    if (it.tipo === 'tampa') return this.doTampa();
    if (it.tipo === 'ligar') return this.powerOn();
    this.sel = k;
    if (it.tipo === 'placa') {
      const gh = W.makeGhost(W.caseRoot, V(0.4, 30.5, 24.4), V(9.4, 28.75, -9.3));
      gh.userData.ghostOf = 'placa'; gh.userData.ghostLabel = 'Instalar a placa-mãe aqui (sobre os espaçadores)';
      this.app.view('geral');
    } else if (it.ram) {
      for (const [slot, x] of Object.entries(SLOTS)) {
        if (Object.values(s.ramSlots).includes(slot)) continue;
        const p = W.part(k);
        const gh = W.ghostOf(p, V(x, 6.5, 0), null, W.board);
        gh.userData.ghostOf = k; gh.userData.slot = slot; gh.userData.ghostLabel = 'Slot ' + slot + (slot === 'A2' || slot === 'B2' ? ' (recomendado para 2 pentes)' : '');
      }
      this.focusBoard();
    } else if (it.alvo) {
      const p = W.part(it.part);
      const gh = W.ghostOf(p, p.userData.base, null); gh.userData.ghostOf = k; gh.userData.ghostLabel = 'Conectar: ' + it.nome;
      W.setMission([it.alvo], 0x3fb950);
      this.app.view('placa');
    } else {
      const p = W.part(it.part);
      const gh = W.ghostOf(p, p.userData.base, null); gh.userData.ghostOf = k; gh.userData.ghostLabel = 'Encaixar: ' + it.nome;
      if (p.parent === W.board) this.focusBoard(); else this.app.view('geral');
    }
    this.render();
  }
  focusBoard() { this.app.view(this.W.boardState === 'bancada' ? 'bancada' : 'placa'); }
  checkWrist() { if (!this.s.wrist && !this.s.wristWarned) { this.s.wristWarned = true; this.penal('Manuseou peças sem a pulseira antiestática', 10); } }
  install(k, slot) {
    const W = this.W, s = this.s, it = ITENS.find(i => i.k === k);
    W.clearGhosts(); W.setMission([]); this.sel = null;
    if (it.tipo === 'placa') {
      this.checkWrist();
      s.done.placa = true;
      W.boardPose('instalada', true, () => {
        W.screws.filter(sc => sc.group === 'placa').forEach(sc => this.loosen(sc));
        this.app.view('placa'); this.render();
      });
      this.app.toast('🟩 Placa-mãe encaixada no espelho traseiro. Agora aperte os 6 parafusos.');
      return this.render();
    }
    const p = W.part(it.part);
    if (!it.alvo) this.checkWrist();
    if (it.ram) {
      s.ramSlots[k] = slot; p.userData.base.x = SLOTS[slot];
      const vals = Object.values(s.ramSlots);
      if (vals.length === 2) {
        const set = vals.sort().join(',');
        if (set === 'A2,B2') this.app.toast('✅ Dual channel nos slots recomendados (A2 e B2)!', 'ok');
        else if (set === 'A1,B1') this.app.toast('ℹ️ Dual channel funcionando, mas o manual recomenda A2 e B2.', 'info');
        else this.penal('As duas memórias ficaram no mesmo canal: sem dual channel', 5);
      }
    }
    s.done[k] = true;
    p.visible = true;
    const base = p.userData.base.clone();
    if (it.alvo) { p.position.copy(base); this.app.toast('🔌 ' + it.nome + ' conectado.', 'ok'); }
    else {
      const from = base.clone().add(p.parent === W.board ? V(0, 0, 12) : V(-16, 8, 0));
      p.position.copy(from);
      W.tween(p, { pos: base }, 0.9, () => {
        if (k === 'm2') W.screws.filter(sc => sc.group === 'm2').forEach(sc => this.loosen(sc));
        if (k === 'gpu') W.screws.filter(sc => sc.group === 'gpu').forEach(sc => this.loosen(sc));
        this.render();
      });
      if (k === 'cooler' && !W.paste.visible) { s.semPasta = true; this.app.toast('⚠️ Cooler instalado sem pasta térmica…', 'warn'); }
      if (k === 'cooler') W.paste.visible = false;
    }
    this.render();
  }
  loosen(sc) { sc.tight = false; sc.mesh.visible = true; sc.mesh.position.copy(sc.basePos).addScaledVector(sc.axisVec, 0.7); }
  tighten(sc) {
    if (sc.tight) return;
    sc.tight = true; sc.mat.emissiveIntensity = 0;
    this.W.tween(sc.mesh, { pos: sc.basePos.clone() }, 0.35, () => this.render());
  }
  doPaste() {
    const W = this.W; this.checkWrist();
    W.paste.visible = true; this.s.done.pasta = true;
    this.app.focus('cpu', W.boardState === 'bancada' ? 'cima' : 'frente', 1.2);
    this.app.toast('🧴 Um pouquinho de pasta (do tamanho de um grão de ervilha) no centro do processador.', 'ok');
    this.render();
  }
  doTampa() {
    const W = this.W, t = W.part('tampa');
    t.visible = true; t.position.copy(t.userData.base).add(V(-20, 0, 0));
    W.tween(t, { pos: t.userData.base.clone() }, 0.9);
    this.s.done.tampa = true; this.app.toast('🪟 Tampa lateral fechada e parafusada.', 'ok');
    this.app.view('geral'); this.render();
  }
  powerOn() {
    const s = this.s, d = s.done, W = this.W;
    s.tries++;
    const fail = [];
    const rams = !!(d.ram1 || d.ram2);
    if (!d.fonte || !d.placa || !d.caboATX) fail.push(['Nada acontece: nenhuma luz, nenhuma ventoinha.', 'Sem energia na placa-mãe: confira a fonte e o cabo ATX de 24 pinos.', 'conATX24']);
    else if (!d.caboFPanel) fail.push(['Você aperta o botão e nada acontece.', 'O botão do gabinete não está ligado: conecte o painel frontal no F_PANEL.', 'conFPANEL']);
    else {
      if (!d.cpu) fail.push(['Ventoinhas giram, sem imagem. LED CPU aceso.', 'Não há processador no soquete!', 'soquete']);
      else if (!d.caboEPS) fail.push(['Ventoinhas giram, sem imagem. LED CPU aceso.', 'O cabo EPS de 8 pinos alimenta o processador. Ele está desconectado.', 'conEPS']);
      else if (!d.cooler) fail.push(['O PC desliga em poucos segundos.', 'Processador sem cooler: proteção térmica acionada. Nunca ligue sem cooler!', 'cpu']);
      else if (!rams) fail.push(['Bipes e LED DRAM aceso.', 'Nenhuma memória RAM instalada.', 'dimmA2']);
      else if (!d.gpu) fail.push(['Sem imagem. LED VGA aceso.', 'O monitor está ligado na placa de vídeo, que não foi instalada.', 'slotPCIe']);
      else if (!d.caboPCIe) fail.push(['Sem imagem. LED VGA aceso.', 'A placa de vídeo precisa do cabo PCIe de 8 pinos da fonte.', 'gpu']);
      else if (!d.m2 && !d.hd) fail.push(['Mensagem: “Nenhum dispositivo de inicialização encontrado”.', 'Não há SSD nem HD com sistema operacional.', 'slotM2']);
    }
    if (fail.length) {
      const [sint, causa, alvo] = fail[0];
      this.penal('Tentou ligar com defeito: ' + causa.split(':')[0], 5);
      W.setMission([alvo], 0xf85149);
      W.screen(['POST FALHOU', '', sint], { color: '#ff7b72', title: true });
      this.app.modal('<h2>⚡ O PC não iniciou</h2><p><b>Sintoma:</b> ' + esc(sint) + '</p><p><b>Diagnóstico:</b> ' + esc(causa) + '</p><p class="muted">O ponto com problema está marcado em vermelho. Corrija e tente ligar de novo.</p><div class="btns"><button class="pri" data-close>Entendi</button></div>');
      if (W.part(alvo) && W.isShown(W.part(alvo))) this.app.focus(alvo, 'frente', 1.3);
      return this.render();
    }
    // inicializou: avisos
    const warn = [];
    if (!d.caboCPUFan) warn.push('Aviso “CPU Fan Error”: a ventoinha do cooler não foi ligada no CPU_FAN (−5)');
    if (s.semPasta) warn.push('Cooler sem pasta térmica: o processador superaquece e desliga depois de alguns minutos (−10)');
    const ls = this.screwsLeft('placa') + this.screwsLeft('gpu') + this.screwsLeft('m2');
    if (ls) warn.push(ls + ' parafuso(s) solto(s): peças podem se soltar ou fazer mau contato (−' + (2 * ls) + ')');
    if (d.hd && !d.caboSATA) warn.push('O HD não aparece no sistema: faltaram os cabos SATA (−3)');
    if (!d.tampa) warn.push('PC ligado sem a tampa lateral: pior fluxo de ar e risco de acidentes (−2)');
    let extra = (!d.caboCPUFan ? 5 : 0) + (s.semPasta ? 10 : 0) + 2 * ls + (d.hd && !d.caboSATA ? 3 : 0) + (!d.tampa ? 2 : 0);
    W.setMission([]);
    W.powered = true; document.querySelector('#tPower')?.classList.add('on'); if (!d.caboCPUFan) W.coolerFan.userData.rotor.userData.spin = false;
    W.screen(['MONTAPC UEFI', 'CPU: Processador 6 núcleos 4,6 GHz', 'Memória: ' + (d.ram1 && d.ram2 ? '32 GB' : '16 GB') + (this.dual() ? ' (dual channel)' : ' (single channel)'), 'Boot: ' + (d.m2 ? 'SSD NVMe 1 TB' : 'HD 2 TB'), warn.length ? '⚠ Verifique os avisos' : 'POST OK ✓'], { title: true });
    const score = Math.max(0, 100 - s.pen - extra);
    const t = (performance.now() - s.t0) / 1000;
    const errs = s.errs.concat(warn);
    this.app.modal('<div class="report"><h2>🎉 O computador ligou!</h2><p class="big">' + score + ' pontos</p><p class="muted">Tempo: ' + mmss(t) + ' • Tentativas de ligar: ' + s.tries + '</p>' +
      (errs.length ? '<h4>Pontos de atenção</h4><ul>' + errs.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul>' : '<p>✅ Montagem perfeita, sem nenhum erro!</p>') +
      '<p class="muted">Nome do aluno: ____________________________ Turma: ________</p>' +
      '<div class="btns noprint"><button data-close>Fechar</button><button onclick="window.print()">🖨️ Imprimir / salvar PDF</button><button class="pri" data-act="repetir">↺ Montar de novo</button></div></div>', true);
    this.render();
  }
  dual() { const v = Object.values(this.s.ramSlots).sort().join(','); return v === 'A2,B2' || v === 'A1,B1'; }
  onPick(r) {
    if (r.screw) { if (!r.screw.tight) { this.tighten(r.screw); this.app.toast('🪛 Parafuso apertado.', 'ok', 1500); } return true; }
    if (r.ghost) { this.install(r.ghost.userData.ghostOf, r.ghost.userData.slot); return true; }
    if (r.id && this.sel) {
      const it = ITENS.find(i => i.k === this.sel);
      if (it.alvo && (r.id === it.alvo || r.info === it.alvo)) { this.install(this.sel); return true; }
    }
    if (r.id) this.app.toast(this.app.nome(r.id), 'info', 1600);
    return true;
  }
  stop() { this.W.clearGhosts(); this.W.setMission([]); this.app.closeModal(); }
}

/* ---------------- desmontagem e descarte ---------------- */
const REQ = {
  caboATX: ['tampa'], caboEPS: ['tampa'], caboPCIe: ['tampa'], caboSATA: ['tampa'], caboFPanel: ['tampa'], caboCPUFan: ['tampa'],
  gpu: ['tampa', 'caboPCIe'], cooler: ['tampa', 'caboCPUFan'], cpu: ['cooler'], ram1: ['tampa'], ram2: ['tampa'], m2: ['tampa'], bateria: ['tampa'],
  fonte: ['caboATX', 'caboEPS', 'caboPCIe', 'caboSATA'], hd: ['caboSATA'], ssdSata: ['caboSATA'],
  fanFrontal1: ['tampa'], fanFrontal2: ['tampa'], fanTraseira: ['tampa'],
  placa: ['caboATX', 'caboEPS', 'caboFPanel', 'gpu', 'cpu', 'ram1', 'ram2', 'm2', 'bateria'],
  gabinete: ['placa', 'fonte', 'hd', 'ssdSata', 'fanFrontal1', 'fanFrontal2', 'fanTraseira']
};
class Descarte extends Runner {
  start() {
    this.lockExplode = true; this.lockTampa = true;
    this.left = new Set(Object.keys(this.m.pecas)); this.removed = new Set();
    this.ok = 0; this.total = [...this.left].filter(k => this.m.pecas[k][0] != null).length;
    this.W.binGroup.visible = true; this.W.powered = false;
    this.app.flyTo(V(-8, 12, 8), V(-30, 78, 128));
    this.render();
  }
  wantsTampa() { return this.left.has('tampa'); }
  render(msg) {
    const rem = [...this.left];
    this.app.panel(this.head() + '<div class="case"><p>' + esc(this.m.intro) + '</p></div>' +
      '<div class="score">♻️ Destinos corretos: ' + this.ok + ' / ' + this.total + '</div>' + (msg ? '<div class="fb">' + msg + '</div>' : '') +
      '<p class="muted">Clique em uma peça no 3D para retirá-la. Algumas só saem depois de outras (ex.: o cooler antes do processador).</p>' +
      '<div class="chips small">' + rem.map(k => '<span>' + esc(this.app.nome(k)) + '</span>').join('') + '</div>' +
      (rem.length ? '' : '<div class="done">🏁 Computador totalmente desmontado e destinado!</div>' + this.endButtons()));
  }
  onPick(r) {
    if (!r.id) return true;
    let id = ({ botaoPower: 'gabinete', usbFrontal: 'gabinete', webcam: 'monitor' })[r.id] || r.id;
    if (!this.left.has(id)) {
      const owner = [...this.left].find(k => { const p = this.W.part(k); let o = r.part; while (o) { if (o === p) return true; o = o.parent; } return false; });
      if (owner && owner !== id) id = owner; else { this.app.toast(this.app.nome(r.id) + ': não faz parte desta desmontagem.', 'info', 1800); return true; }
    }
    const miss = (REQ[id] || []).filter(x => this.left.has(x));
    if (miss.length) { this.app.toast('🚫 Antes, retire: ' + miss.map(x => this.app.nome(x)).join(', '), 'warn'); return true; }
    const [bin, exp, rot] = this.m.pecas[id];
    if (bin == null) { this.remove(id, null); this.render('🔌 ' + esc(rot || this.app.nome(id)) + ' desconectado.'); return true; }
    this.cur = id;
    this.W.setMission([id], 0xe3b341);
    this.app.modal('<h2>Para onde vai?</h2><h3>' + esc(rot || this.app.nome(id)) + '</h3><div class="binbtns">' +
      ['♻️ Reaproveitar / doar', '🔄 Reciclar (logística reversa)', '☣️ Resíduo perigoso (coleta especial)'].map((n, i) => '<button data-act="bin" data-i="' + i + '" class="b' + i + '">' + n + '</button>').join('') + '</div>');
    return true;
  }
  act(a, b) {
    if (super.act(a, b)) return;
    if (a === 'bin') {
      const i = +b.dataset.i, id = this.cur, [bin, exp, rot] = this.m.pecas[id];
      this.app.closeModal(); this.W.setMission([]);
      const good = i === bin; if (good) this.ok++;
      this.remove(id, bin);
      this.render((good ? '✅ Certo! ' : '❌ O destino correto era: <b>' + ['Reaproveitar / doar', 'Reciclar', 'Resíduo perigoso'][bin] + '</b>. ') + esc(exp));
    }
  }
  remove(id, bin) {
    const W = this.W, p = W.part(id);
    this.left.delete(id); this.removed.add(id);
    if (id === 'monitor') W.part('webcam').visible = false;
    if (id === 'gabinete') ['botaoPower', 'usbFrontal'].forEach(x => W.part(x).visible = false);
    if (bin == null) { p.visible = false; return; }
    W.scene.attach(p);
    const b = W.bins[bin]; const dest = b.position.clone().add(V((Math.random() - 0.5) * 8, 3 + this.removed.size * 0.3, (Math.random() - 0.5) * 6));
    const box = W.boxOf(id), size = box.getSize(V(0, 0, 0)).length();
    const s = Math.min(1, 14 / Math.max(size, 1)); p.scale.setScalar(s);
    W.tween(p, { pos: dest }, 1.1);
  }
  stop() { this.W.binGroup.visible = false; this.app.closeModal(); }
}

export const RUNNERS = { tour: Tour, encontre: Encontre, camadas: Camadas, hierarquia: Hierarquia, termico: Termico, montar: Montar, descarte: Descarte };
