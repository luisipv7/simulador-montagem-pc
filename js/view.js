/* MontaPC Lab – interface: bancada em SVG, arrastar e soltar, painéis e janelas */
'use strict';

const $ = (s, el) => (el || document).querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ICON = { mb: '🟩', cpu: '🔲', cooler: '🌀', ram: '📏', m2: '💾', drive: '🗄️', gpu: '🎮', psu: '🔌', battery: '🔋' };
const TYPE_ORDER = ['mb', 'cpu', 'cooler', 'ram', 'm2', 'drive', 'gpu', 'psu', 'battery'];
const R = (r, a) => '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" ' + (a || '') + '/>';
const TX = (x, y, t, a) => '<text x="' + x + '" y="' + y + '" ' + (a || '') + '>' + t + '</text>';
const cx = r => r.x + r.w / 2, cy = r => r.y + r.h / 2;

const DIAG_HINTS = {
  psu: ['Sem nenhuma luz e sem ventoinha, o problema está antes da placa-mãe: na alimentação de energia.',
    'Descarte memória, vídeo, disco e sistema: nenhum deles impede as ventoinhas de girarem.',
    'Meça as saídas da fonte com o multímetro (inclusive 5VSB). Se tudo der 0 V com a fonte na tomada e a chave em I, troque a fonte.'],
  ram: ['Ventoinhas girando + sem imagem + bipes = o POST parou cedo. Observe qual LED de diagnóstico fica aceso.',
    'Fonte, processador e disco estão funcionando; o problema é algo que pode ter se soltado no transporte.',
    'O LED DRAM fica aceso: abra o gabinete, inspecione os pentes e pressione até as travas fecharem.'],
  thermal: ['Desligar sozinho depois de um tempo, com ventoinha barulhenta, aponta para temperatura alta.',
    'Não é fonte (o PC liga normalmente) nem memória (o POST passa). Observe a temperatura da CPU na barra de status ou no UEFI.',
    'Limpe a poeira do cooler (pincel), retire o cooler, limpe a pasta antiga, aplique pasta nova e parafuse o cooler novamente.'],
  monitor: ['Se os LEDs de diagnóstico apagam e o PC liga normal, o computador está funcionando; o problema é o caminho da imagem.',
    'O processador i5-14400F não tem vídeo integrado (sufixo F).',
    'Veja na traseira em qual saída HDMI o monitor está ligado: ele deve ir na placa de vídeo, não na placa-mãe.'],
  disk: ['“Nenhum dispositivo de inicialização” + lentidão e travamentos antes = suspeite do armazenamento.',
    'Fonte, memória e vídeo estão bons: o POST passa e há imagem.',
    'No UEFI, o SMART do SSD indica falha iminente. Troque o SSD e reinstale o sistema pelo pendrive.'],
  cmos: ['Data e hora que voltam ao passado sempre que o PC sai da tomada indicam que o CMOS perde a memória.',
    'Não é vírus nem defeito do sistema: a mensagem aparece antes do sistema carregar (no POST).',
    'Meça a bateria CR2032 da placa-mãe com o multímetro (≈ 3 V é o normal). Troque-a e ajuste a data e a hora no UEFI.'],
  fpanel: ['A luz verde dentro do gabinete é o LED de standby: a fonte está mandando energia para a placa.',
    'Se a placa recebe energia, mas o botão não faz nada, o problema está entre o botão do gabinete e a placa.',
    'Confira o conector F_PANEL com o manual da placa: o POWER SW precisa estar nos pinos certos.'],
  eps: ['Ventoinhas girando + LED vermelho na placa + sem imagem: o POST parou. Qual LED está aceso?',
    'O LED CPU aceso após uma troca de fonte sugere problema de alimentação do processador, não de peça queimada.',
    'Conecte o cabo EPS de 8 pinos (CPU) no canto superior esquerdo da placa-mãe.']
};

const UI = {
  monitorOpen: false,
  drag: null,

  /* ---------- montagem da tela do jogo ---------- */
  mount() {
    $('#app').innerHTML =
      '<div class="game">' +
      '<header class="topbar"><div class="brand">🖥️ MontaPC Lab</div><div id="title" class="ttl"></div>' +
      '<div class="stats"><span id="clock">⏱ 00:00</span><span id="score">★ 1000</span><button id="btnMenu" class="ghost">☰ Menu</button></div></header>' +
      '<aside class="left"><h3>Peças na bancada</h3><div id="inv"></div><h3>Cabos</h3><div id="cables"></div><h3>Acessórios</h3><div id="acc"></div><div id="scrap"></div></aside>' +
      '<main class="center"><div id="toolbar" class="toolbar"></div>' +
      '<div class="bench"><svg id="bench" viewBox="130 0 870 640" preserveAspectRatio="xMidYMid meet"></svg></div>' +
      '<div id="status" class="statusbar"></div><div id="actions" class="actions"></div></main>' +
      '<aside class="right"><div id="brief"></div><div id="check"></div><h3>Registro</h3><div id="log" class="log"></div></aside>' +
      '</div>' +
      '<div id="mon" class="modal hidden"><div class="mon-wrap"><div class="mon-frame"><div id="screen" class="screen"></div><div class="mon-led"></div></div>' +
      '<div class="kbd"><span>Teclado:</span>' + ['DEL', 'F1', 'F10', 'F11', 'ESC', 'ENTER'].map(k => '<button data-key="' + k + '">' + (k === 'ESC' ? 'Esc' : k === 'ENTER' ? 'Enter ↵' : k) + '</button>').join('') +
      '<button id="monClose" class="pri">Voltar para a bancada</button></div><div id="monStatus" class="monstatus"></div></div></div>' +
      '<div id="modal" class="modal hidden"></div><div id="ctx" class="ctx hidden"></div><div id="toasts"></div>';

    const svg = $('#bench');
    svg.addEventListener('pointerdown', e => this.svgDown(e));
    svg.addEventListener('click', e => this.svgClick(e));
    $('#btnMenu').onclick = () => App.confirmMenu();
    $('#monClose').onclick = () => this.closeMonitor();
    $('#mon').addEventListener('click', e => {
      const k = e.target.closest('[data-key]'); if (k) { Mon.key(k.dataset.key); return; }
      const b = e.target.closest('[data-mon]'); if (b) this.monAction(b.dataset.mon);
    });
    $('#mon').addEventListener('change', e => { const s = e.target.closest('[data-monsel]'); if (s) this.monSel(s.dataset.monsel, s.value); });
    $('#mon').addEventListener('input', e => { const s = e.target.closest('[data-moninput]'); if (s) this.monSel(s.dataset.moninput, s.value); });
    $('#inv').addEventListener('pointerdown', e => this.invDown(e));
    $('#cables').addEventListener('pointerdown', e => this.cableDown(e));
    $('#acc').addEventListener('pointerdown', e => this.accDown(e));
    $('#toolbar').addEventListener('click', e => {
      const t = e.target.closest('[data-tool]');
      if (t) { S.tool = t.dataset.tool; this.render(); }
      if (e.target.closest('#wrist')) { S.wrist = !S.wrist; log(S.wrist ? 'Pulseira antiestática colocada e presa ao gabinete.' : 'Pulseira antiestática retirada.'); this.render(); }
    });
    $('#actions').addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const a = b.dataset.act;
      if (a === 'power') Mon.press();
      if (a === 'monitor') this.openMonitor();
      if (a === 'closeSide') closeSide();
      if (a === 'hint') this.hint();
      if (a === 'finish') App.finishPrompt();
      if (a === 'laudo') App.laudo();
    });
    document.addEventListener('click', e => { if (!e.target.closest('#ctx')) this.hideCtx(); }, true);
    this.clock = setInterval(() => { if (S) $('#clock') && ($('#clock').textContent = '⏱ ' + fmtTime(elapsed())); }, 1000);
  },

  /* ---------- renderização ---------- */
  render() {
    if (!S || !$('#bench')) return;
    $('#title').textContent = (S.mode === 'missao' ? 'Missão: ' : 'Assistência técnica: ') + S.cfg.title;
    $('#score').textContent = '★ ' + S.score;
    this.renderToolbar(); this.renderInv(); this.renderSvg(); this.renderStatus(); this.renderActions(); this.renderRight();
    if (this.monitorOpen) this.renderScreen();
  },
  renderBoardLeds() { this.renderSvg(); },

  renderToolbar() {
    $('#toolbar').innerHTML = TOOLS.map(t => '<button class="tool ' + (S.tool === t.id ? 'on' : '') + '" data-tool="' + t.id + '" title="' + esc(t.tip) + '"><span>' + t.icon + '</span>' + t.label + '</button>').join('') +
      '<button id="wrist" class="tool wrist ' + (S.wrist ? 'on' : '') + '" title="Pulseira antiestática presa ao gabinete"><span>🧷</span>Pulseira antiestática: ' + (S.wrist ? 'colocada' : 'não') + '</button>';
  },

  renderInv() {
    const items = S.inventory.slice().sort((a, b) => TYPE_ORDER.indexOf(PARTS[a.id].type) - TYPE_ORDER.indexOf(PARTS[b.id].type));
    $('#inv').innerHTML = items.length ? items.map(it => {
      const d = PARTS[it.id];
      let rot = '';
      if (d.type === 'cpu') rot = '<div class="rotbox"><svg viewBox="0 0 40 40" class="minicpu" style="transform:rotate(' + it.rot * 90 + 'deg)"><rect x="3" y="3" width="34" height="34" rx="3" fill="#c9a94a"/><rect x="9" y="9" width="22" height="22" fill="#d8d2c2"/><polygon points="4,36 4,28 12,36" fill="#7a5c00"/></svg><button class="rot" data-rot="' + it.uid + '">↻ Girar</button></div>';
      return '<div class="card" data-uid="' + it.uid + '"><div class="ci">' + ICON[d.type] + '</div><div class="cb"><b>' + esc(d.name) + '</b><small>' + esc(d.desc) + '</small></div>' + rot + '</div>';
    }).join('') : '<p class="muted">Nenhuma peça disponível.</p>';
    $('#inv').querySelectorAll('[data-rot]').forEach(b => {
      b.onpointerdown = e => e.stopPropagation();
      b.onclick = () => { const it = S.inventory.find(x => x.uid === +b.dataset.rot); it.rot = (it.rot + 1) % 4; this.renderInv(); };
    });
    $('#cables').innerHTML = availableCables().map(k => {
      const on = cableConnected(k);
      return '<div class="chip ' + (on ? 'done' : '') + '" data-cable="' + k + '">' + (on ? '✔ ' : '⇢ ') + esc(CABLES[k].label) + '</div>';
    }).join('');
    const acc = [['hdmi', '🖥️ Cabo HDMI do monitor', !!S.rear.monitor], ['win11', '💽 Pendrive – Windows 11', S.rear.usb === 'win11'],
      ['ubuntu', '💽 Pendrive – Ubuntu Linux', S.rear.usb === 'ubuntu'], ['drivers', '💽 Pendrive – drivers do fabricante', S.rear.usb === 'drivers']];
    $('#acc').innerHTML = acc.map(([k, t, on]) => '<div class="chip ' + (on ? 'done' : '') + '" data-acc="' + k + '">' + (on ? '✔ ' : '') + t + (on ? ' (conectado)' : '') + '</div>').join('') +
      '<p class="muted small">Arraste até a traseira do gabinete. Clique no item conectado (na traseira) para retirá-lo.</p>';
    $('#scrap').innerHTML = S.scrap.length ? '<h3>♻️ Separado para descarte</h3><ul class="small">' + S.scrap.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul>' : '';
  },

  renderStatus() {
    const r = S.run;
    const led = n => '<span class="led ' + (r && r.ledStage === n ? 'lit ' + n : '') + '">' + n + '</span>';
    let pw = S.power.on ? '<b class="ok">Ligado</b>' : (S.standby && S.lastEval && S.lastEval.standby && S.power.cord ? 'Desligado (standby)' : 'Desligado');
    const t = r ? Math.round(r.temp) : null;
    $('#status').innerHTML = '<span>Energia: ' + pw + '</span><span>Cabo de força: ' + (S.power.cord ? '<b class="warnT">na tomada</b>' : 'fora da tomada') + '</span>' +
      '<span class="leds">LEDs de diagnóstico: ' + LED_STAGES.map(led).join('') + '</span>' +
      '<span>CPU: ' + (t == null ? '--' : '<b class="' + (t > 85 ? 'err' : t > 70 ? 'warnT' : 'ok') + '">' + t + ' °C</b>') + '</span>';
    const ms = $('#monStatus');
    if (ms) ms.innerHTML = $('#status').innerHTML;
  },

  renderActions() {
    let h = '<button class="big ' + (S.power.on ? 'red' : 'green') + '" data-act="power">⏻ ' + (S.power.on ? 'Desligar' : 'Botão liga/desliga') + '</button>';
    h += '<button data-act="monitor">🖥️ Ver monitor</button>';
    if (S.side.open) h += '<button data-act="closeSide">🧱 Recolocar tampa lateral</button>';
    h += '<button data-act="hint">💡 Dica</button>';
    h += S.mode === 'missao' ? '<button class="pri" data-act="finish">✔ Finalizar montagem</button>' : '<button class="pri" data-act="laudo">📝 Emitir laudo</button>';
    $('#actions').innerHTML = h;
  },

  renderRight() {
    const c = S.cfg;
    if (S.mode === 'missao') {
      $('#brief').innerHTML = '<h3>' + esc(c.title) + ' <span class="tag">' + c.level + '</span></h3><p class="small">' + esc(c.brief) + '</p>';
      $('#check').innerHTML = '<h3>Checklist</h3><ul class="check">' + checklist().map(i => '<li class="' + (i.ok ? 'ok' : '') + '">' + (i.ok ? '✔' : '○') + ' ' + esc(i.t) + '</li>').join('') + '</ul>';
    } else {
      $('#brief').innerHTML = '<h3>' + esc(c.title) + '</h3><p class="small"><b>Cliente:</b> ' + esc(c.client) + '</p><blockquote>“' + esc(c.complaint) + '”</blockquote>';
      $('#check').innerHTML = '<h3>Procedimento</h3><ol class="small proc"><li>Ligue e observe: luzes, ventoinhas, LEDs, bipes, tela.</li><li>Desligue, retire da tomada e coloque a pulseira.</li><li>Abra o gabinete e inspecione (Mão), meça (multímetro).</li><li>Corrija o defeito.</li><li>Teste: o PC deve chegar à área de trabalho.</li><li>Emita o laudo técnico.</li></ol>';
    }
    $('#log').innerHTML = S.log.map(l => '<div class="' + l.kind + '"><span>' + l.t + '</span> ' + esc(l.msg) + '</div>').join('');
  },

  /* ---------- SVG da bancada ---------- */
  renderSvg() { $('#bench').innerHTML = svgDefs() + svgCase() + svgRear() + svgScrews() + svgZones(); },

  /* ---------- monitor ---------- */
  openMonitor() { this.monitorOpen = true; $('#mon').classList.remove('hidden'); this.renderScreen(); this.renderStatus(); },
  closeMonitor() { this.monitorOpen = false; $('#mon').classList.add('hidden'); },
  renderScreen() {
    if (!this.monitorOpen) return;
    const el = $('#screen');
    const focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.moninput : null;
    el.innerHTML = screenHTML();
    if (focus) { const i = el.querySelector('[data-moninput="' + focus + '"]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
    $('.mon-led').className = 'mon-led ' + (S.power.on && S.scr.name !== 'nosignal' && S.scr.name !== 'black' ? 'on' : S.power.on ? 'stby' : '');
  },
  monAction(s) {
    const [a, b, c] = s.split(':');
    if (a === 'uefi') Mon.uefiAct(b, c);
    else if (a === 'inst') Mon.inst(b);
    else if (a === 'oobe') Mon.oobe(b);
    else if (a === 'desk') Mon.desk(b, c);
    else if (a === 'boot') Mon.boot(b || undefined);
  },
  monSel(s, val) {
    const [fn, k] = s.split(':');
    const v = { k, val: k === 'disk' ? +val : val };
    if (fn === 'inst') Mon.inst('set', v); else Mon.oobe('set', v);
    if (k === 'disk') this.renderScreen();
  },

  /* ---------- avisos ---------- */
  toast(msg, kind) {
    const box = $('#toasts'); if (!box) return;
    const d = document.createElement('div');
    d.className = 'toast ' + (kind || 'info'); d.textContent = msg;
    box.appendChild(d);
    while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(() => d.classList.add('out'), 4200);
    setTimeout(() => d.remove(), 4700);
  },
  modal(html, cls) {
    const m = $('#modal');
    m.innerHTML = '<div class="mbox ' + (cls || '') + '">' + html + '</div>';
    m.classList.remove('hidden');
    return m;
  },
  closeModal() { $('#modal').classList.add('hidden'); $('#modal').innerHTML = ''; },

  /* ---------- menu de contexto ---------- */
  ctx(e, items) {
    const c = $('#ctx');
    c.innerHTML = items.map((it, i) => '<button data-i="' + i + '">' + it[0] + '</button>').join('');
    c.classList.remove('hidden');
    c.style.left = Math.min(e.clientX + 6, innerWidth - 220) + 'px';
    c.style.top = Math.min(e.clientY + 6, innerHeight - 40 * items.length - 10) + 'px';
    c.querySelectorAll('button').forEach(b => { b.onclick = () => { this.hideCtx(); items[+b.dataset.i][1](); }; });
  },
  hideCtx() { const c = $('#ctx'); if (c) c.classList.add('hidden'); },

  /* ---------- cliques na bancada ---------- */
  svgClick(e) {
    const h = e.target.closest('[data-hit]');
    if (!h) return;
    e.stopPropagation();
    this.onHit(h.dataset.hit, e);
  },
  onHit(hit, e) {
    const t = S.tool;
    if (hit === 'side') { if (t === 'hand') openSide(); else if (t === 'screwdriver') warn('Os parafusos da tampa ficam na traseira (à direita).'); else warn('Use a Mão para retirar a tampa.'); return; }
    if (hit === 'rearCord') return toggleCord();
    if (hit === 'rearSwitch') return toggleSwitch();
    if (hit === 'rearUsb') { if (S.rear.usb) unplugRear('usb'); return; }
    if (hit === 'rearHdmi') return unplugRear('hdmi');
    if (hit === 'rearPsu') { if (t === 'meter') useMeter('psu'); else warn('Use o multímetro para medir a fonte, ou clique no cabo de força/chave I-O.'); return; }
    if (t === 'paste') { if (hit === 'cpu' || hit === 'socket') usePaste(); else warn('A pasta térmica vai sobre o processador.'); return; }
    if (t === 'brush') return useBrush(hit);
    if (t === 'meter') { if (hit === 'psu') useMeter('psu'); else if (hit === 'battery') useMeter('battery'); else warn('Use o multímetro na fonte ou na bateria do CMOS.'); return; }
    if (t === 'screwdriver') { warn('Segure o clique sobre um parafuso para apertar ou soltar.'); return; }
    if (hit === 'lever' || hit === 'socket') return toggleLever();
    if (hit.startsWith('ram')) {
      const i = +hit.slice(3), r = S.parts.ram[i];
      if (!r) return;
      if (!r.seated) return seatRam(i);
      return this.ctx(e, [['🔍 Inspecionar', () => this.inspect('ram', i)], ['⏏ Remover (abrir travas)', () => removePart('ram', i)]]);
    }
    if (hit.startsWith('conn:')) {
      const k = hit.slice(5);
      if (k === 'fpanel') { if (canWorkInside()) this.openFpanel(); return; }
      return this.ctx(e, [['🔌 Desconectar cabo', () => disconnect(k)]]);
    }
    if (hit === 'fpanelHdr') { if (canWorkInside()) this.openFpanel(); return; }
    if (hit === 'battery') return this.ctx(e, [['🔍 Inspecionar', () => this.inspect('battery')], ['⏏ Remover bateria', () => removePart('battery')]]);
    if (['cpu', 'cooler', 'm2', 'gpu', 'psu', 'drive', 'mb'].includes(hit))
      this.ctx(e, [['🔍 Inspecionar', () => this.inspect(hit)], ['⏏ Remover', () => removePart(hit)]]);
  },

  inspect(slot, i) {
    const P = S.parts;
    const p = slot === 'ram' ? P.ram[i] : P[slot];
    let lines = [];
    if (slot === 'battery') {
      return this.modal('<h3>🔋 Bateria do CMOS (CR2032)</h3><p>Mantém data, hora e configurações do UEFI quando o PC está fora da tomada.</p><p>' + (S.battery === 'weak' ? 'A bateria parece antiga (data de fabricação de 2019).' : 'Bateria em bom estado aparente.') + ' Para ter certeza, meça a tensão com o multímetro.</p><div class="btns"><button class="pri" onclick="UI.closeModal()">Fechar</button></div>');
    }
    if (!p) return;
    if (slot === 'mb') lines = ['Soquete ' + p.def.socket + ', memória ' + p.def.ram + ', formato ' + p.def.form + '.', 'Parafusos: ' + screwsOf('mb').filter(s => s.p >= 1).length + '/6 apertados.', 'Bateria do CMOS: ' + (S.battery ? 'presente' : 'ausente') + '.'];
    if (slot === 'cpu') lines = ['Orientação correta (triângulo alinhado à marca do soquete).', 'Pasta térmica: ' + (S.pasteDry ? 'antiga e ressecada (precisa ser limpa e reaplicada)' : S.paste === 0 ? 'nenhuma' : S.paste === 1 ? 'quantidade adequada' : 'em excesso') + '.', 'Trava do soquete: ' + (S.socketOpen ? 'aberta' : 'fechada') + '.'];
    if (slot === 'cooler') lines = ['Parafusos: ' + screwsOf('cooler').filter(s => s.p >= 1).length + '/4 apertados.', 'Cabo da ventoinha: ' + (S.cables.cpuFan ? 'ligado no CPU_FAN' : 'desconectado') + '.', S.dust ? '⚠ Dissipador entupido de poeira! As aletas quase não deixam o ar passar.' : 'Dissipador limpo.'];
    if (slot === 'ram') lines = [p.seated ? 'Pente encaixado, travas fechadas.' : '⚠ Uma das travas está aberta: o pente não está totalmente encaixado no slot.', 'Slot ' + ['A1', 'A2', 'B1', 'B2'][i] + '.'];
    if (slot === 'psu') lines = [p.def.watts + ' W, ' + (p.def.pcie ? 'com' : 'sem') + ' cabo PCIe para placa de vídeo.', p.dead ? '⚠ Há um leve cheiro de queimado vindo da fonte e a ventoinha dela não gira.' : 'Nada de anormal na aparência.', 'Use o multímetro para medir as tensões.'];
    if (slot === 'gpu') lines = ['Cabo PCIe 8 pinos: ' + (S.cables.pcie8 ? 'conectado' : 'desconectado') + '.', 'Parafusos no suporte: ' + screwsOf('gpu').filter(s => s.p >= 1).length + '/2.'];
    if (slot === 'm2' || slot === 'drive') lines = [p.failed ? 'Aparência normal. Defeitos de armazenamento costumam não ser visíveis: confira o SMART no UEFI.' : 'Aparência normal.', slot === 'drive' ? 'Cabos SATA: dados ' + (S.cables.sataData ? '✔' : '✘') + ', energia ' + (S.cables.sataPower ? '✔' : '✘') + '.' : 'Parafuso: ' + (allTight('m2') ? 'apertado' : 'solto') + '.'];
    this.modal('<h3>' + ICON[p.def.type] + ' ' + esc(p.def.name) + '</h3><p class="small">' + esc(p.def.desc) + '</p><ul>' + lines.map(l => '<li>' + esc(l) + '</li>').join('') + '</ul><div class="btns"><button class="pri" onclick="UI.closeModal()">Fechar</button></div>');
  },

  /* ---------- parafusos (segurar para girar) ---------- */
  svgDown(e) {
    const g = e.target.closest('[data-screw]');
    if (!g) return;
    e.preventDefault();
    const sc = S.screws.find(s => s.id === g.dataset.screw);
    if (!sc || !screwAllowed(sc)) return;
    const dir = sc.p >= 1 ? -1 : sc.p <= 0 ? 1 : (sc.dir || 1);
    sc.dir = dir;
    let last = performance.now(), holding = true;
    const stop = () => { holding = false; window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); this.renderSvg(); this.renderRight(); };
    window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop);
    const step = now => {
      if (!holding) return;
      sc.p = Math.max(0, Math.min(1, sc.p + dir * (now - last) / 650)); last = now;
      const el = $('[data-screw="' + sc.id + '"]'); if (el) el.outerHTML = svgScrew(sc);
      if ((dir > 0 && sc.p >= 1) || (dir < 0 && sc.p <= 0)) { holding = false; screwDone(sc); this.render(); return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  /* ---------- arrastar e soltar ---------- */
  invDown(e) {
    const c = e.target.closest('.card'); if (!c || e.button > 0) return;
    const it = S.inventory.find(x => x.uid === +c.dataset.uid);
    this.startDrag(e, { kind: 'part', uid: it.uid, type: PARTS[it.id].type }, ICON[PARTS[it.id].type] + ' ' + PARTS[it.id].name);
  },
  cableDown(e) {
    const c = e.target.closest('[data-cable]'); if (!c || e.button > 0) return;
    const k = c.dataset.cable;
    if (k === 'c_fpanel') { if (canWorkInside()) this.openFpanel(); return; }
    if (cableConnected(k)) { warn('Este cabo já está conectado. Para desconectar, clique no conector dentro do gabinete.'); return; }
    this.startDrag(e, { kind: 'cable', key: k }, '⇢ ' + CABLES[k].label);
  },
  accDown(e) {
    const c = e.target.closest('[data-acc]'); if (!c || e.button > 0) return;
    const k = c.dataset.acc;
    if (k === 'hdmi' && S.rear.monitor) return warn('O cabo do monitor já está conectado. Clique nele, na traseira, para retirar.');
    if (k !== 'hdmi' && S.rear.usb === k) return warn('Este pendrive já está conectado.');
    this.startDrag(e, { kind: 'acc', key: k }, c.textContent);
  },
  startDrag(e, payload, label) {
    e.preventDefault();
    this.hideCtx();
    const gh = document.createElement('div');
    gh.className = 'dragghost'; gh.textContent = label;
    document.body.appendChild(gh);
    const move = ev => { gh.style.left = ev.clientX + 12 + 'px'; gh.style.top = ev.clientY + 12 + 'px'; };
    move(e);
    this.drag = payload; this.renderSvg();
    const up = ev => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      gh.remove();
      const p = this.drag; this.drag = null;
      this.drop(p, ev);
      this.render();
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  },
  toSvg(ev) {
    const svg = $('#bench');
    const r = svg.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return null;
    const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  },
  drop(p, ev) {
    const pt = this.toSvg(ev);
    if (!pt) return;
    if (p.kind === 'part') {
      if (!S.side.open && pt.x < 725) return warn('Abra a tampa lateral antes de instalar peças.');
      const z = pickZone(partZones(), pt, p.type);
      if (!z) return warn('Solte a peça sobre um local destacado em verde.');
      install(p.uid, z);
    } else if (p.kind === 'cable') {
      if (!S.side.open) return warn('Abra a tampa lateral para ligar os cabos.');
      const z = pickZone(connZones(), pt);
      if (!z) return warn('Solte o cabo sobre o conector de destino.');
      connect(p.key, z.id);
    } else if (p.kind === 'acc') {
      const z = pickZone(rearZones(), pt);
      if (!z) return warn('Solte sobre a porta correspondente, na traseira do gabinete.');
      plugRear(p.key === 'hdmi' ? 'hdmi' : p.key, z.id);
    }
  },

  /* ---------- painel frontal (F_PANEL) ---------- */
  openFpanel() {
    const map = Object.assign({}, S.fpanelMap);
    const PL = { pwr: 'POWER SW', rst: 'RESET SW', pled: 'POWER LED +/−', hdd: 'HDD LED +/−' };
    const draw = () => {
      const used = Object.values(map);
      const slot = (k, pins) => '<div class="fslot ' + (map[k] ? 'has' : '') + '" data-fdrop="' + k + '"><small>pinos ' + pins + '</small>' + (map[k] ? '<span class="plug" data-fplug="' + map[k] + '">' + PL[map[k]] + '</span>' : '') + '</div>';
      this.modal('<h3>Conector do painel frontal (F_PANEL)</h3><p class="small">Arraste cada conector do gabinete para o par de pinos correto, consultando o manual. Clique em um conector já encaixado para devolvê-lo.</p>' +
        '<div class="fp"><div class="manual"><b>📘 Manual da placa – pág. 18</b><table><tr><td>2<br>PLED+</td><td>4<br>PLED−</td><td>6<br>PWR</td><td>8<br>PWR</td><td>10<br>—</td></tr><tr><td>1<br>HDD+</td><td>3<br>HDD−</td><td>5<br>RST</td><td>7<br>RST</td><td>9<br>NC</td></tr></table><small>Linha de cima: pinos pares • linha de baixo: pinos ímpares. O pino 1 tem marcação quadrada.</small></div>' +
        '<div class="hdr"><b>Na placa-mãe:</b><div class="frow2">' + slot('pled', '2–4') + slot('pwr', '6–8') + '<div class="fslot nc"><small>10</small></div></div><div class="frow2">' + slot('hdd', '1–3') + slot('rst', '5–7') + '<div class="fslot nc"><small>9</small></div></div></div></div>' +
        '<div class="plugs">' + Object.keys(PL).filter(k => !used.includes(k)).map(k => '<span class="plug" data-fplug="' + k + '">' + PL[k] + '</span>').join('') + '</div>' +
        '<div class="btns"><button onclick="UI.closeModal()">Cancelar</button><button class="pri" id="fpOk">Concluir</button></div>', 'wide');
      $('#fpOk').onclick = () => { setFpanel(map); this.closeModal(); };
      $('#modal').querySelectorAll('[data-fplug]').forEach(pl => {
        pl.onpointerdown = e => {
          e.preventDefault();
          const k = pl.dataset.fplug;
          const from = Object.keys(map).find(s => map[s] === k);
          const gh = document.createElement('div'); gh.className = 'dragghost'; gh.textContent = PL[k]; document.body.appendChild(gh);
          let moved = false;
          const mv = ev => { moved = true; gh.style.left = ev.clientX + 10 + 'px'; gh.style.top = ev.clientY + 10 + 'px'; };
          mv(e); moved = false;
          const up = ev => {
            window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); gh.remove();
            const el = document.elementFromPoint(ev.clientX, ev.clientY);
            const dz = el && el.closest('[data-fdrop]');
            if (dz) { const s = dz.dataset.fdrop; if (from) map[from] = null; map[s] = k; }
            else if (from && !moved) map[from] = null;
            draw();
          };
          window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
        };
      });
    };
    draw();
  },

  /* ---------- dicas ---------- */
  hint() {
    if (S.mode === 'missao') {
      const next = checklist().find(i => !i.ok);
      let txt = S.lastWhy && !S.power.on ? 'Último teste: ' + S.lastWhy : '';
      if (!txt && next) txt = 'Próximo passo: ' + next.t + '.';
      if (!txt) txt = 'Tudo certo! Clique em Finalizar montagem.';
      S.score = Math.max(0, S.score - 10); S.hints++;
      log('Dica usada (−10 pts): ' + txt, 'warn');
      this.modal('<h3>💡 Dica (−10 pts)</h3><p>' + esc(txt) + '</p><div class="btns"><button class="pri" onclick="UI.closeModal()">Entendi</button></div>');
      this.render();
      return;
    }
    const lv = S.hints;
    if (lv >= 3) return this.modal('<h3>💡 Dicas</h3><p>Você já usou as três dicas:</p><ol>' + DIAG_HINTS[S.cfg.cause].map(t => '<li>' + esc(t) + '</li>').join('') + '</ol><div class="btns"><button class="pri" onclick="UI.closeModal()">Fechar</button></div>');
    const cost = [20, 40, 60][lv];
    const names = ['Análise dos sintomas', 'Eliminar hipóteses', 'Parecer de um técnico experiente'];
    this.modal('<h3>💡 ' + names[lv] + ' (−' + cost + ' pts)</h3><p>Usar esta dica?</p><div class="btns"><button onclick="UI.closeModal()">Cancelar</button><button class="pri" id="hOk">Usar dica</button></div>');
    $('#hOk').onclick = () => {
      S.score = Math.max(0, S.score - cost); S.hints++;
      const t = DIAG_HINTS[S.cfg.cause][lv];
      log('Dica ' + (lv + 1) + ' (−' + cost + ' pts): ' + t, 'warn');
      this.modal('<h3>💡 ' + names[lv] + '</h3><p>' + esc(t) + '</p><div class="btns"><button class="pri" onclick="UI.closeModal()">Entendi</button></div>');
      this.render();
    };
  }
};

/* ---------- zonas de soltura ---------- */
function partZones() {
  const P = S.parts, z = [];
  if (!P.mb) z.push(Object.assign({ id: 'mb', accept: 'mb' }, G.mb));
  else {
    if (!P.cpu) z.push(Object.assign({ id: 'socket', accept: 'cpu' }, G.socket));
    else if (!P.cooler) z.push(Object.assign({ id: 'socket', accept: 'cooler' }, G.cooler));
    P.ram.forEach((r, i) => { if (!r) z.push(Object.assign({ id: 'ram' + i, accept: 'ram' }, G.ram[i])); });
    if (!P.m2) z.push(Object.assign({ id: 'm2', accept: 'm2' }, G.m2));
    if (!P.gpu) z.push({ id: 'pcie', accept: 'gpu', x: G.pcie.x, y: G.pcie.y - 14, w: G.pcie.w, h: 44 });
    if (!S.battery) z.push(Object.assign({ id: 'cmos', accept: 'battery' }, G.cmos));
  }
  if (!P.psu) z.push(Object.assign({ id: 'psu', accept: 'psu' }, G.psu));
  if (!P.drive) z.push(Object.assign({ id: 'bay', accept: 'drive' }, G.bay));
  return z;
}
function drivePorts() {
  const d = G.drive;
  return { pwr: { x: d.x + d.w - 20, y: d.y + 8, w: 18, h: 34 }, data: { x: d.x + d.w - 20, y: d.y + 48, w: 18, h: 22 } };
}
function connZones() {
  const P = S.parts, z = [];
  if (P.mb) {
    z.push(Object.assign({ id: 'atx24' }, G.atx24), Object.assign({ id: 'eps8' }, G.eps8), Object.assign({ id: 'cpuFan' }, G.cpuFan), Object.assign({ id: 'fpanel' }, G.fpanel));
  }
  if (P.gpu) z.push(Object.assign({ id: 'pcie8' }, G.pcie8));
  if (P.drive) { const dp = drivePorts(); z.push(Object.assign({ id: 'sataPower' }, dp.pwr), Object.assign({ id: 'sataData' }, dp.data)); }
  return z;
}
function rearZones() {
  const z = [Object.assign({ id: 'rearUsb' }, G.rearUsb)];
  if (S.parts.mb) z.push(Object.assign({ id: 'rearHdmiMb' }, G.rearHdmiMb));
  if (S.parts.gpu) z.push(Object.assign({ id: 'rearHdmiGpu' }, G.rearHdmiGpu));
  return z;
}
function pickZone(zones, pt, kind) {
  const pad = 16;
  const inside = zones.filter(z => pt.x >= z.x - pad && pt.x <= z.x + z.w + pad && pt.y >= z.y - pad && pt.y <= z.y + z.h + pad);
  if (!inside.length) return null;
  const pref = kind ? inside.filter(z => z.accept === kind) : [];
  const list = pref.length ? pref : inside;
  list.sort((a, b) => Math.hypot(cx(a) - pt.x, cy(a) - pt.y) - Math.hypot(cx(b) - pt.x, cy(b) - pt.y));
  return list[0];
}

/* ---------- desenho ---------- */
function svgDefs() {
  return '<defs>' +
    '<linearGradient id="gCase" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2029"/><stop offset="1" stop-color="#11151c"/></linearGradient>' +
    '<linearGradient id="gPanel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b6573"/><stop offset=".5" stop-color="#3f4752"/><stop offset="1" stop-color="#2e353f"/></linearGradient>' +
    '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2c66b"/><stop offset="1" stop-color="#a8862c"/></linearGradient>' +
    '<linearGradient id="gAlu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4d9e0"/><stop offset="1" stop-color="#8e98a5"/></linearGradient>' +
    '<pattern id="pPins" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="#b9a15a"/></pattern>' +
    '<pattern id="pFins" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="3" height="6" fill="#b8c0ca"/><rect x="3" width="3" height="6" fill="#8a94a0"/></pattern>' +
    '<pattern id="pVent" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="#232830"/></pattern>' +
    '<pattern id="pDust" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="2" fill="#9d8f74"/><circle cx="7" cy="7" r="1.6" fill="#b3a68b"/></pattern>' +
    '</defs>';
}

function fan(cxp, cyp, r, spin) {
  let b = '';
  for (let i = 0; i < 7; i++) b += '<path d="M0 0 Q ' + (r * 0.5) + ' ' + (-r * 0.25) + ' ' + (r * 0.85) + ' ' + (-r * 0.05) + ' Q ' + (r * 0.4) + ' ' + (r * 0.15) + ' 0 0" fill="#3a404a" transform="rotate(' + (i * 360 / 7) + ')"/>';
  return '<g transform="translate(' + cxp + ' ' + cyp + ')"><circle r="' + r + '" fill="#15181d" stroke="#555" /><g class="' + (spin ? 'spin' : '') + '">' + b + '</g><circle r="' + (r * 0.22) + '" fill="#262b33"/></g>';
}

function svgCase() {
  const P = S.parts, C = S.cables, on = S.power.on;
  let h = R(G.caseIn, 'fill="url(#gCase)" stroke="#3b4350" stroke-width="3" rx="6"');
  h += '<rect x="140" y="20" width="22" height="600" fill="#2a303a"/>';
  h += '<rect x="143" y="62" width="16" height="170" fill="#0c0f14" rx="2"/>';
  for (let i = 0; i < 4; i++) if (!(P.gpu && i < 2)) h += '<rect x="143" y="' + (330 + i * 24) + '" width="16" height="18" fill="#5a6370" rx="1"/>';
  h += TX(151, 470, 'TRASEIRA', 'class="vlabel" transform="rotate(-90 151 470)"') + TX(712, 300, 'FRENTE', 'class="vlabel" transform="rotate(90 712 300)"');
  h += '<rect x="162" y="490" width="392" height="128" fill="#0f1218" stroke="#2c333d" rx="4"/>' + TX(360, 612, 'Compartimento da fonte', 'class="lbl dim" text-anchor="middle"');
  h += R(G.bay, 'fill="#0f1218" stroke="#2c333d" stroke-dasharray="5 4" rx="4"') + TX(cx(G.bay), G.bay.y + 106, 'Baia de discos', 'class="lbl dim" text-anchor="middle"');
  h += '<circle cx="706" cy="470" r="6" fill="#333" stroke="#777"/>';

  if (!P.mb) {
    h += R(G.mb, 'fill="none" stroke="#56606d" stroke-dasharray="8 6" rx="4"') + TX(cx(G.mb), cy(G.mb), 'Área da placa-mãe', 'class="lbl dim big" text-anchor="middle"');
    SCREW_SPOTS.mb.forEach(([x, y]) => { h += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#b8963b" stroke="#6b5520"/>'; });
  } else h += svgBoard();

  if (P.psu) {
    const p = G.psu;
    h += '<g data-hit="psu" class="hit">' + R(p, 'fill="#1e2126" stroke="#4a515c" rx="4"') + fan(p.x + 70, p.y + 50, 36, on && !P.psu.dead) +
      TX(p.x + 160, p.y + 44, P.psu.def.watts + ' W', 'class="lbl big" text-anchor="middle"') + TX(p.x + 160, p.y + 64, '80 PLUS', 'class="lbl" text-anchor="middle"') + '</g>';
  }
  if (P.drive) {
    const d = G.drive, hd = P.drive.def.diskKind.startsWith('HD');
    h += '<g data-hit="drive" class="hit">' + R(d, 'fill="' + (hd ? 'url(#gAlu)' : '#22262d') + '" stroke="#555" rx="4"') + TX(d.x + 50, d.y + 46, hd ? 'HD 2 TB' : 'SSD SATA', 'class="lbl ' + (hd ? 'dark' : '') + '" text-anchor="middle"') + '</g>';
    const dp = drivePorts();
    h += R(dp.pwr, 'fill="#111" stroke="#666"') + R(dp.data, 'fill="#111" stroke="#666"');
  }
  h += svgCables();

  if (!S.side.open) {
    const loose = allLoose('side');
    h += '<g data-hit="side" class="hit">' + R(G.caseIn, 'fill="url(#gPanel)" stroke="#6b7684" stroke-width="3" rx="6"') +
      '<rect x="560" y="60" width="130" height="200" fill="url(#pVent)" opacity=".8"/>' +
      TX(430, 300, 'Tampa lateral', 'class="lbl big" text-anchor="middle"') +
      TX(430, 326, loose ? 'Parafusos soltos: clique para retirar a tampa' : 'Solte os 2 parafusos na traseira (à direita) com a Chave Phillips', 'class="lbl" text-anchor="middle"') + '</g>';
  }
  return h;
}
function svgScrews() {
  return S.screws.filter(s => s.owner === 'side' || s.owner === 'psu' || S.side.open).map(svgScrew).join('');
}

function svgBoard() {
  const P = S.parts, mb = G.mb, d = P.mb.def, on = S.power.on;
  let h = '<g data-hit="mb" class="hit">' + R(mb, 'fill="' + d.color + '" stroke="#0b0f0c" stroke-width="2" rx="3"');
  for (let i = 0; i < 9; i++) h += '<path d="M' + (mb.x + 40 + i * 38) + ' ' + (mb.y + 180) + ' l20 20 l0 60" stroke="#ffffff10" fill="none"/>';
  h += '<rect x="' + (mb.x + 2) + '" y="' + (mb.y + 20) + '" width="34" height="150" fill="#8b939e" rx="2"/>';
  h += '<rect x="' + (mb.x + 100) + '" y="' + (mb.y + 66) + '" width="40" height="92" fill="#3d4450" rx="3"/><rect x="' + (mb.x + 140) + '" y="' + (mb.y + 26) + '" width="96" height="34" fill="#3d4450" rx="3"/>';
  h += '<rect x="' + (mb.x + 250) + '" y="' + (mb.y + 336) + '" width="80" height="50" fill="#3d4450" rx="4"/>' + TX(mb.x + 290, mb.y + 366, 'chipset', 'class="lbl" text-anchor="middle"');
  h += TX(mb.x + 200, mb.y + 400, d.name.replace('Placa-mãe ', ''), 'class="lbl dim" text-anchor="middle"');
  h += '</g>';
  h += R(G.pcie, 'fill="#101317" stroke="#777" rx="2"') + TX(G.pcie.x + 4, G.pcie.y - 3, 'PCIe x16', 'class="lbl sm"');
  h += '<rect x="' + (mb.x + 30) + '" y="' + (mb.y + 362) + '" width="150" height="10" fill="#101317" stroke="#555"/>';
  h += R(G.m2, 'fill="none" stroke="#c9ced6" stroke-dasharray="4 3"') + TX(G.m2.x + 4, G.m2.y + 13, 'M.2', 'class="lbl sm"');
  G.ram.forEach((r, i) => {
    h += R(r, 'fill="' + (i % 2 ? '#3b4048' : '#15181d') + '" stroke="#666" rx="1"');
    h += TX(cx(r), r.y + r.h + 10, ['A1', 'A2', 'B1', 'B2'][i], 'class="lbl sm" text-anchor="middle"');
  });
  h += '<g data-hit="conn:eps8">' + R(G.eps8, 'fill="#e8e8e8" stroke="#888"') + TX(cx(G.eps8), G.eps8.y + 13, 'CPU 8p', 'class="lbl sm dark" text-anchor="middle"') + '</g>';
  h += '<g data-hit="conn:atx24">' + R(G.atx24, 'fill="#e8e8e8" stroke="#888"') + TX(cx(G.atx24), cy(G.atx24), '24p', 'class="lbl sm dark" text-anchor="middle"') + '</g>';
  h += R(G.cpuFan, 'fill="#e8e8e8" stroke="#888"') + TX(cx(G.cpuFan), G.cpuFan.y - 3, 'CPU_FAN', 'class="lbl sm" text-anchor="middle"');
  h += R(G.sataPorts, 'fill="#222" stroke="#777"') + TX(cx(G.sataPorts), G.sataPorts.y - 3, 'SATA', 'class="lbl sm" text-anchor="middle"');
  h += '<g data-hit="fpanelHdr">' + R(G.fpanel, 'fill="#111" stroke="#aaa"');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) h += '<circle cx="' + (G.fpanel.x + 8 + i * 12) + '" cy="' + (G.fpanel.y + 5 + j * 7) + '" r="1.8" fill="#d6b65a"/>';
  h += TX(cx(G.fpanel), G.fpanel.y + 28, 'F_PANEL', 'class="lbl sm" text-anchor="middle"') + '</g>';
  // bateria CMOS
  const bc = G.cmos;
  h += '<g data-hit="battery" class="hit"><circle cx="' + cx(bc) + '" cy="' + cy(bc) + '" r="15" fill="#222" stroke="#999"/>' + (S.battery ? '<circle cx="' + cx(bc) + '" cy="' + cy(bc) + '" r="12" fill="url(#gAlu)"/>' + TX(cx(bc), cy(bc) + 3, 'CR2032', 'class="lbl xs dark" text-anchor="middle"') : '') + '</g>';
  // LEDs de diagnóstico + standby
  const r = S.run;
  LED_STAGES.forEach((n, i) => {
    const lx = G.leds.x + 8 + i * 24, ly = G.leds.y + 4;
    const lit = r && r.ledStage === n;
    h += '<circle cx="' + lx + '" cy="' + ly + '" r="4" fill="' + (lit ? { CPU: '#ff3b3b', DRAM: '#ffc233', VGA: '#ffffff', BOOT: '#3bff6a' }[n] : '#333') + '" class="' + (lit ? 'glow' : '') + '"/>' + TX(lx, ly + 13, n, 'class="lbl xs" text-anchor="middle"');
  });
  const stby = S.parts.psu && !S.parts.psu.dead && S.power.cord && S.power.psuSwitch && S.cables.atx24;
  h += '<circle cx="' + (mb.x + 390) + '" cy="' + (mb.y + 200) + '" r="4" fill="' + (stby ? '#39ff6b' : '#2a2a2a') + '" class="' + (stby ? 'glow' : '') + '"/>';

  // soquete
  const s = G.socket;
  h += '<g data-hit="socket">' + R(s, 'fill="#cfcfcf" stroke="#888"') + '<rect x="' + (s.x + 6) + '" y="' + (s.y + 6) + '" width="68" height="68" fill="url(#pPins)"/>' +
    '<polygon points="' + (s.x + 2) + ',' + (s.y + 78) + ' ' + (s.x + 2) + ',' + (s.y + 66) + ' ' + (s.x + 14) + ',' + (s.y + 78) + '" fill="#555"/></g>';
  const L = G.lever;
  h += '<g data-hit="lever" class="hit">' + R({ x: L.x - 4, y: L.y - 4, w: 18, h: 88 }, 'fill="transparent"') +
    (S.socketOpen ? '<line x1="' + (L.x + 4) + '" y1="' + (L.y + 78) + '" x2="' + (L.x + 44) + '" y2="' + (L.y + 8) + '" stroke="#ddd" stroke-width="4" stroke-linecap="round"/>'
      : '<line x1="' + (L.x + 4) + '" y1="' + (L.y + 78) + '" x2="' + (L.x + 4) + '" y2="' + (L.y + 4) + '" stroke="#ddd" stroke-width="4" stroke-linecap="round"/>') + '</g>';
  if (P.cpu) {
    h += '<g data-hit="cpu" class="hit">' + R({ x: s.x + 6, y: s.y + 6, w: 68, h: 68 }, 'fill="url(#gGold)" stroke="#7a5c00" rx="3"') +
      R({ x: s.x + 16, y: s.y + 16, w: 48, h: 48 }, 'fill="#d9d4c6" rx="2"') + TX(cx(s), cy(s) + 4, P.cpu.def.brand, 'class="lbl dark" text-anchor="middle"') +
      '<polygon points="' + (s.x + 8) + ',' + (s.y + 72) + ' ' + (s.x + 8) + ',' + (s.y + 62) + ' ' + (s.x + 18) + ',' + (s.y + 72) + '" fill="#7a5c00"/>';
    if (!P.cooler && S.paste > 0) h += '<ellipse cx="' + cx(s) + '" cy="' + cy(s) + '" rx="' + (S.paste > 1 ? 26 : 9) + '" ry="' + (S.paste > 1 ? 22 : 8) + '" fill="#9aa3ad" stroke="#6d757e"/>';
    if (!P.cooler && S.pasteDry) h += '<path d="M' + (cx(s) - 20) + ' ' + (cy(s) - 8) + ' l12 -6 l10 10 l14 -4 l-4 18 l-18 6 z" fill="#8b7e66" opacity=".9"/>';
    h += '</g>';
  }
  // memórias
  P.ram.forEach((m, i) => {
    if (!m) return;
    const r = G.ram[i], off = m.seated ? 0 : -14;
    h += '<g data-hit="ram' + i + '" class="hit">' + R({ x: r.x - 2, y: r.y + off, w: 16, h: r.h + 2 }, 'fill="#1f6b3a" stroke="#0e3a1e"') +
      R({ x: r.x - 1, y: r.y + off + 6, w: 14, h: r.h - 12 }, 'fill="#2b2f37"') + TX(cx(r) + 3, r.y + off + 90, m.def.ramType, 'class="lbl xs" transform="rotate(-90 ' + (cx(r) + 3) + ' ' + (r.y + off + 90) + ')" text-anchor="middle"') + '</g>';
    if (!m.seated) h += '<line x1="' + (r.x - 4) + '" y1="' + (r.y + r.h) + '" x2="' + (r.x - 10) + '" y2="' + (r.y + r.h - 10) + '" stroke="#ccc" stroke-width="3"/>';
  });
  if (P.m2) h += '<g data-hit="m2" class="hit">' + R({ x: G.m2.x + 2, y: G.m2.y + 1, w: 142, h: 16 }, 'fill="#10141a" stroke="#4a5563"') + '<rect x="' + (G.m2.x + 20) + '" y="' + (G.m2.y + 3) + '" width="30" height="12" fill="#333"/><rect x="' + (G.m2.x + 60) + '" y="' + (G.m2.y + 3) + '" width="30" height="12" fill="#333"/>' + TX(G.m2.x + 115, G.m2.y + 13, 'NVMe', 'class="lbl xs" text-anchor="middle"') + '</g>';
  if (P.cooler) {
    const c = G.cooler;
    h += '<g data-hit="cooler" class="hit">' + R(c, 'fill="url(#pFins)" stroke="#6d7782" rx="4"') + fan(cx(c), cy(c), 50, on) + (S.dust ? R(c, 'fill="url(#pDust)" opacity=".85" rx="4"') : '') + '</g>';
  }
  if (P.gpu) {
    const g = G.gpu;
    h += '<g data-hit="gpu" class="hit"><rect x="180" y="' + (g.y - 10) + '" width="14" height="96" fill="url(#gAlu)"/>' + R(g, 'fill="#1b1d22" stroke="#5a606a" rx="6"') +
      fan(g.x + 85, cy(g), 30, on) + fan(g.x + 225, cy(g), 30, on) + TX(g.x + 300, g.y + 44, 'RTX', 'class="lbl" text-anchor="middle"') + '</g>';
    h += '<g data-hit="conn:pcie8">' + R(G.pcie8, 'fill="#0b0b0b" stroke="#999"') + TX(cx(G.pcie8), G.pcie8.y - 3, 'PCIe 8p', 'class="lbl xs" text-anchor="middle"') + '</g>';
  }
  return h;
}

function cablePath(x1, y1, x2, y2, via) {
  if (via) return 'M' + x1 + ' ' + y1 + ' C ' + via + ' ' + y1 + ', ' + via + ' ' + y2 + ', ' + x2 + ' ' + y2;
  const mx = (x1 + x2) / 2;
  return 'M' + x1 + ' ' + y1 + ' C ' + mx + ' ' + (y1 - 40) + ', ' + mx + ' ' + (y2 + 40) + ', ' + x2 + ' ' + y2;
}
function svgCables() {
  const P = S.parts, C = S.cables;
  let h = '';
  const po = P.psu ? { x: G.psu.x + G.psu.w - 24, y: G.psu.y + 6 } : null;
  const draw = (key, x1, y1, tgt, color, w, via) => {
    h += '<path d="' + cablePath(x1, y1, cx(tgt), cy(tgt), via) + '" stroke="' + color + '" stroke-width="' + w + '" fill="none" stroke-linecap="round" opacity=".95"/>';
    h += '<g data-hit="conn:' + key + '">' + R({ x: tgt.x - 2, y: tgt.y - 2, w: tgt.w + 4, h: tgt.h + 4 }, 'fill="' + color + '" stroke="#fff" stroke-width="1" rx="2"') + '</g>';
  };
  if (po && C.atx24) draw('atx24', po.x, po.y, G.atx24, '#191919', 10, 690);
  if (po && C.eps8) draw('eps8', G.psu.x + 20, po.y, G.eps8, '#2b2b2b', 6, 150);
  if (po && C.pcie8 && P.gpu) draw('pcie8', po.x - 16, po.y, G.pcie8, '#303030', 6, 640);
  if (P.drive) {
    const dp = drivePorts();
    if (po && C.sataPower) draw('sataPower', po.x + 6, po.y + 20, dp.pwr, '#444', 5);
    if (C.sataData && P.mb) draw('sataData', cx(G.sataPorts), cy(G.sataPorts), dp.data, '#c0262d', 3);
  }
  if (P.cooler && C.cpuFan) draw('cpuFan', G.cooler.x + 112, G.cooler.y + 8, G.cpuFan, '#111', 2);
  if (P.mb && Object.values(C.fpanel).some(Boolean)) {
    h += '<path d="' + cablePath(706, 470, cx(G.fpanel), cy(G.fpanel)) + '" stroke="#e33" stroke-width="2" fill="none"/><path d="' + cablePath(706, 473, cx(G.fpanel) + 3, cy(G.fpanel) + 3) + '" stroke="#3a7" stroke-width="2" fill="none"/>';
    h += '<g data-hit="conn:fpanel">' + R({ x: G.fpanel.x - 2, y: G.fpanel.y - 3, w: G.fpanel.w + 4, h: G.fpanel.h + 6 }, 'fill="#e0e0e080" stroke="#fff" rx="2"') + '</g>';
  }
  return h;
}

function svgRear() {
  const P = S.parts, r = G.rear;
  let h = R(r, 'fill="#262b33" stroke="#4b5360" stroke-width="2" rx="6"') + TX(cx(r), 54, 'TRASEIRA DO GABINETE', 'class="lbl dim" text-anchor="middle"');
  // espelho I/O
  if (P.mb) {
    h += '<rect x="760" y="66" width="120" height="190" fill="#8b939e" rx="3"/>';
    h += '<g data-hit="rearUsb">' + R(G.rearUsb, 'fill="#5d6570"') + [0, 1].map(i => [0, 1].map(j => '<rect x="' + (774 + i * 32) + '" y="' + (84 + j * 20) + '" width="24" height="9" fill="' + (j ? '#1f5fbf' : '#111') + '"/>').join('')).join('') + '</g>';
    h += TX(802, 134, 'USB', 'class="lbl xs dark" text-anchor="middle"');
    h += R(G.rearHdmiMb, 'fill="#111" stroke="#333" rx="2"') + TX(cx(G.rearHdmiMb), G.rearHdmiMb.y + 34, 'HDMI (placa-mãe)', 'class="lbl xs dark" text-anchor="middle"');
    h += '<rect x="772" y="196" width="28" height="24" fill="#222"/>' + TX(786, 232, 'LAN', 'class="lbl xs dark" text-anchor="middle"');
    ['#4aa3ff', '#7ee05a', '#ff6fb0'].forEach((c, i) => { h += '<circle cx="' + (850) + '" cy="' + (90 + i * 22) + '" r="7" fill="' + c + '" stroke="#333"/>'; });
  } else h += '<rect x="760" y="66" width="120" height="190" fill="#11151b" stroke="#555" stroke-dasharray="4 3" rx="3"/>' + TX(820, 165, 'abertura do espelho I/O', 'class="lbl xs dim" text-anchor="middle"');
  // slots de expansão
  for (let i = 0; i < 4; i++) if (!(P.gpu && i < 2)) h += '<rect x="760" y="' + (300 + i * 30) + '" width="120" height="22" fill="#5a6370" rx="2"/>';
  if (P.gpu) {
    h += '<rect x="760" y="300" width="120" height="52" fill="url(#gAlu)" rx="2"/>';
    h += R(G.rearHdmiGpu, 'fill="#111" stroke="#333" rx="2"') + '<rect x="836" y="330" width="16" height="20" fill="#111"/><rect x="856" y="330" width="16" height="20" fill="#111"/>' + TX(820, 324, 'HDMI   DP   DP', 'class="lbl xs dark" text-anchor="middle"');
    h += TX(820, 366, '(placa de vídeo)', 'class="lbl xs" text-anchor="middle"');
  }
  // fonte
  if (P.psu) {
    h += '<g data-hit="rearPsu">' + '<rect x="760" y="505" width="200" height="100" fill="#1d2025" stroke="#4a515c" rx="4"/>' + '<circle cx="820" cy="555" r="38" fill="url(#pVent)" stroke="#555"/></g>';
    h += '<g data-hit="rearCord">' + R(G.rearCord, 'fill="#0d0d0d" stroke="#888" rx="4"') + '<rect x="903" y="530" width="6" height="12" fill="#666"/><rect x="913" y="530" width="6" height="12" fill="#666"/><rect x="923" y="530" width="6" height="12" fill="#666"/></g>';
    h += '<g data-hit="rearSwitch">' + R(G.rearSwitch, 'fill="#111" stroke="#888" rx="2"') + TX(cx(G.rearSwitch), G.rearSwitch.y + (S.power.psuSwitch ? 11 : 22), S.power.psuSwitch ? 'I' : 'O', 'class="lbl" text-anchor="middle"') + '</g>';
    if (S.power.cord) h += '<g data-hit="rearCord"><rect x="896" y="524" width="38" height="26" fill="#222" stroke="#000" rx="4"/><path d="M915 550 C 915 600, 960 600, 975 640" stroke="#111" stroke-width="9" fill="none"/></g>' + TX(940, 618, 'cabo de força', 'class="lbl xs" text-anchor="end"');
    else h += TX(915, 518, 'tomada', 'class="lbl xs" text-anchor="middle"');
  } else h += '<rect x="760" y="505" width="200" height="100" fill="#11151b" stroke="#555" stroke-dasharray="4 3" rx="4"/>' + TX(860, 560, 'abertura da fonte', 'class="lbl xs dim" text-anchor="middle"');
  // cabo do monitor e pendrive
  if (S.rear.monitor) {
    const p = S.rear.monitor === 'gpu' ? G.rearHdmiGpu : G.rearHdmiMb;
    if ((S.rear.monitor === 'gpu' && P.gpu) || (S.rear.monitor === 'mb' && P.mb))
      h += '<g data-hit="rearHdmi"><rect x="' + (p.x + 4) + '" y="' + (p.y - 2) + '" width="48" height="26" fill="#1e3a8a" rx="3"/><path d="M' + (p.x + 52) + ' ' + (p.y + 11) + ' C 940 ' + (p.y + 11) + ', 950 ' + (p.y + 80) + ', 980 ' + (p.y + 90) + '" stroke="#1e3a8a" stroke-width="7" fill="none"/></g>';
  }
  if (S.rear.usb && P.mb) {
    const col = { win11: '#2563eb', ubuntu: '#ea580c', drivers: '#16a34a' }[S.rear.usb];
    h += '<g data-hit="rearUsb"><rect x="800" y="98" width="70" height="16" fill="' + col + '" rx="3"/>' + TX(835, 110, S.rear.usb === 'win11' ? 'WIN11' : S.rear.usb === 'ubuntu' ? 'UBUNTU' : 'DRIVERS', 'class="lbl xs" text-anchor="middle"') + '</g>';
  }
  return h;
}

function svgScrew(s) {
  const prog = s.p;
  const tight = prog >= 1, loose = prog <= 0;
  const rot = prog * 540;
  const arc = (!tight && !loose) ? '<circle r="10" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="' + (62.8 * prog) + ' 62.8" transform="rotate(-90)"/>' : '';
  return '<g data-screw="' + s.id + '" class="screw ' + (tight ? 'tight' : loose ? 'loose' : 'mid') + '" transform="translate(' + s.x + ' ' + s.y + ')">' +
    '<circle r="12" fill="transparent"/>' + (loose ? '<circle r="9" fill="#000" opacity=".35" cx="2" cy="2"/>' : '') +
    '<circle r="' + (loose ? 7.5 : 6.5) + '" fill="' + (tight ? '#cfd6de' : '#e0b84f') + '" stroke="#555"/>' +
    '<g transform="rotate(' + rot + ')"><line x1="-4" y1="0" x2="4" y2="0" stroke="#444" stroke-width="1.6"/><line x1="0" y1="-4" x2="0" y2="4" stroke="#444" stroke-width="1.6"/></g>' + arc + '</g>';
}

function svgZones() {
  const d = UI.drag;
  if (!d) return '';
  let zs = [];
  if (d.kind === 'part') zs = partZones().filter(z => z.accept === d.type);
  if (d.kind === 'cable') { const f = CABLES[d.key].fits; zs = connZones().filter(z => S.mode === 'missao' ? z.id === f : true); }
  if (d.kind === 'acc') zs = rearZones().filter(z => d.key === 'hdmi' ? z.id !== 'rearUsb' : z.id === 'rearUsb');
  return zs.map(z => R({ x: z.x - 4, y: z.y - 4, w: z.w + 8, h: z.h + 8 }, 'class="dz" rx="4"')).join('');
}
