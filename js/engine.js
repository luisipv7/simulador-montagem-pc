/* MontaPC Lab – estado do jogo e regras da montagem */
'use strict';

let S = null;
let UID = 1;

/* Geometria da bancada (viewBox 1000 x 640). Lado esquerdo = traseira do gabinete visto de lado. */
const MBX = 170, MBY = 50;
const rel = (x, y, w, h) => ({ x: MBX + x, y: MBY + y, w, h });
const G = {
  caseIn: { x: 140, y: 20, w: 580, h: 600 },
  mb: { x: MBX, y: MBY, w: 400, h: 430 },
  socket: rel(150, 70, 80, 80),
  lever: rel(234, 70, 10, 80),
  eps8: rel(36, 4, 48, 18),
  cpuFan: rel(258, 40, 28, 12),
  ram: [0, 1, 2, 3].map(i => rel(272 + i * 18, 45, 12, 170)),
  atx24: rel(362, 80, 24, 100),
  m2: rel(110, 222, 150, 18),
  pcie: rel(30, 300, 300, 16),
  sataPorts: rel(362, 300, 24, 46),
  fpanel: rel(300, 404, 64, 16),
  cmos: rel(366, 238, 30, 30),
  leds: rel(272, 252, 96, 14),
  gpu: { x: 196, y: 338, w: 334, h: 76 },
  pcie8: { x: 468, y: 326, w: 50, h: 16 },
  cooler: { x: 300, y: 100, w: 120, h: 120 },
  psu: { x: 170, y: 508, w: 240, h: 100 },
  bay: { x: 560, y: 498, w: 150, h: 112 },
  drive: { x: 572, y: 512, w: 126, h: 84 },
  rear: { x: 740, y: 20, w: 240, h: 600 },
  rearUsb: { x: 770, y: 78, w: 64, h: 44 },
  rearHdmiMb: { x: 770, y: 150, w: 56, h: 22 },
  rearHdmiGpu: { x: 770, y: 330, w: 56, h: 22 },
  rearCord: { x: 892, y: 520, w: 46, h: 34 },
  rearSwitch: { x: 900, y: 566, w: 26, h: 28 }
};

const SCREW_SPOTS = {
  side: [[968, 36], [968, 610]],
  mb: [[12, 12], [388, 12], [12, 215], [388, 215], [12, 418], [388, 418]].map(([x, y]) => [MBX + x, MBY + y]),
  cooler: [[307, 107], [413, 107], [307, 213], [413, 213]],
  m2: [[440, 281]],
  gpu: [[186, 352], [186, 398]],
  psu: [[772, 518], [946, 518], [772, 592], [866, 592]],
  drive: [[566, 530], [704, 530]]
};

function addScrews(owner, p) {
  SCREW_SPOTS[owner].forEach(([x, y], i) => S.screws.push({ id: owner + i, owner, x, y, p }));
}
function removeScrews(owner) { S.screws = S.screws.filter(s => s.owner !== owner); }
function screwsOf(owner) { return S.screws.filter(s => s.owner === owner); }
function allTight(owner) { const l = screwsOf(owner); return l.length > 0 && l.every(s => s.p >= 1); }
function allLoose(owner) { return screwsOf(owner).every(s => s.p <= 0); }

function newState(mode, cfg) {
  S = {
    mode, cfg,
    tool: 'hand', wrist: false,
    score: 1000, mistakes: [], log: [], hints: 0,
    start: Date.now(), end: null, finished: false,
    inventory: [], scrap: [],
    power: { cord: true, psuSwitch: true, on: false },
    side: { open: false },
    screws: [],
    parts: { mb: null, cpu: null, cooler: null, ram: [null, null, null, null], m2: null, gpu: null, psu: null, drive: null },
    battery: null,
    socketOpen: false, paste: 0, pasteDry: false, dust: false,
    cables: { atx24: false, eps8: false, pcie8: false, sataPower: false, sataData: false, cpuFan: false,
      fpanel: { pwr: false, rst: false, pled: false, hdd: false } },
    fpanelMap: { pled: null, pwr: null, hdd: null, rst: null },
    rear: { monitor: null, usb: null },
    bios: { xmp: false, tpm: false, secureBoot: false, bootOrder: ['usb', 'disk'], timeSet: true },
    os: { installed: null, diskUid: null, configured: false, drivers: false, user: '', kb: null, onHd: false },
    defects: {},
    flags: { esdWarned: false, postOk: false, uefiVisited: false, desktopOk: false, desktopAfterFix: false, opened: false },
    run: null,
    scr: { name: 'off' },
    lastWhy: null
  };
  addScrews('side', 1);
  if (mode === 'missao') S.power.cord = false;
  const inv = mode === 'missao' ? cfg.inventory : cfg.spares;
  inv.forEach(id => S.inventory.push({ uid: UID++, id, rot: PARTS[id].type === 'cpu' ? 2 : 0 }));
  if (mode === 'diagnostico') buildFromConfig(cfg.build);
}

function mk(id) { return { uid: UID++, id, def: PARTS[id] }; }

function buildFromConfig(b) {
  const P = S.parts;
  P.mb = mk(b.mb); addScrews('mb', 1); S.battery = 'ok';
  P.cpu = mk(b.cpu);
  P.cooler = mk('cooler_box'); addScrews('cooler', 1); S.paste = 1;
  b.ram.forEach((id, i) => { if (id) { P.ram[i] = mk(id); P.ram[i].seated = true; } });
  if (b.m2) { P.m2 = mk(b.m2); addScrews('m2', 1); }
  if (b.drive) { P.drive = mk(b.drive); addScrews('drive', 1); }
  if (b.gpu) { P.gpu = mk(b.gpu); addScrews('gpu', 1); }
  P.psu = mk(b.psu); addScrews('psu', 1);
  Object.assign(S.cables, { atx24: true, eps8: true, pcie8: !!b.gpu, sataPower: !!b.drive, sataData: !!b.drive, cpuFan: true,
    fpanel: { pwr: true, rst: true, pled: true, hdd: true } });
  S.fpanelMap = { pled: 'pled', pwr: 'pwr', hdd: 'hdd', rst: 'rst' };
  S.rear.monitor = b.gpu ? 'gpu' : 'mb';
  S.bios = { xmp: true, tpm: true, secureBoot: true, bootOrder: ['disk', 'usb'], timeSet: true };
  S.os = { installed: b.os, diskUid: P.m2.uid, configured: true, drivers: true, user: 'escola', kb: 'ABNT2', onHd: false };
  S.flags.opened = true;
  S.cfg.apply(S);
  if (S.defects.psuDead) P.psu.dead = true;
  if (S.defects.diskFail) P.m2.failed = true;
  if (S.defects.cmosWeak) S.battery = 'weak';
}

/* ---------- registro, pontuação ---------- */
function elapsed() { return Math.floor(((S.end || Date.now()) - S.start) / 1000); }
function fmtTime(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
function log(msg, kind) { S.log.unshift({ t: fmtTime(elapsed()), msg, kind: kind || 'info' }); if (S.log.length > 80) S.log.pop(); }
function mistake(code, msg, pts) {
  const m = S.mistakes.find(x => x.code === code);
  if (m) { m.count++; pts = Math.ceil(pts / 2); } else S.mistakes.push({ code, msg, count: 1 });
  S.score = Math.max(0, S.score - pts);
  log(msg + ' (−' + pts + ' pts)', 'err');
  UI.toast(msg, 'err');
}
function good(msg) { log(msg, 'ok'); UI.toast(msg, 'ok'); }
function warn(msg) { UI.toast(msg, 'warn'); }

/* ---------- pré-condições ---------- */
function canWorkInside(silent) {
  if (S.power.on) { if (!silent) warn('Desligue o computador antes de mexer nos componentes.'); return false; }
  if (!S.side.open) { if (!silent) warn('Abra a tampa lateral primeiro: solte os 2 parafusos na traseira e clique na tampa.'); return false; }
  if (S.power.cord && S.parts.psu) {
    if (!silent) mistake('cord', 'Cabo de força ainda na tomada! Retire o cabo de força da fonte (traseira) antes de mexer dentro do gabinete.', 50);
    return false;
  }
  if (!S.wrist && !S.flags.esdWarned) {
    S.flags.esdWarned = true;
    mistake('esd', 'Sem pulseira antiestática! A eletricidade estática do corpo pode danificar componentes. Coloque a pulseira (barra de ferramentas).', 30);
  }
  return true;
}

function invTake(uid) {
  const i = S.inventory.findIndex(x => x.uid === uid);
  return i < 0 ? null : S.inventory.splice(i, 1)[0];
}

/* ---------- instalar peças ---------- */
function install(uid, zone) {
  const item = S.inventory.find(x => x.uid === uid);
  if (!item) return false;
  const def = PARTS[item.id];
  const P = S.parts;
  const z = zone.id;
  if (!canWorkInside()) return false;

  const place = () => { invTake(uid); return { uid: item.uid, id: item.id, def }; };

  if (z === 'mb') {
    if (def.type !== 'mb') return wrongPlace(def);
    if (P.mb) { warn('Já existe uma placa-mãe no gabinete.'); return false; }
    P.mb = place(); addScrews('mb', 0); S.battery = 'ok';
    log('Placa-mãe ' + def.name + ' posicionada sobre os espaçadores. Aperte os 6 parafusos.');
    return true;
  }
  if (z === 'socket') {
    if (def.type === 'cooler') return installCooler(item, def);
    if (def.type !== 'cpu') return wrongPlace(def);
    if (P.cpu) { warn('Já existe um processador no soquete.'); return false; }
    if (def.socket !== P.mb.def.socket) {
      mistake('socket', 'Incompatível: o ' + def.name + ' usa soquete ' + def.socket + ', mas a placa-mãe tem soquete ' + P.mb.def.socket + '.', 20);
      return false;
    }
    if (!S.socketOpen) { warn('Abra a trava (alavanca metálica ao lado do soquete) antes de colocar o processador.'); return false; }
    if (item.rot !== 0) {
      mistake('orient', 'Orientação errada! Gire o processador até o triângulo dourado ficar no canto inferior esquerdo, igual à marca do soquete. Forçar entorta os pinos.', 40);
      return false;
    }
    P.cpu = place();
    log('Processador ' + def.name + ' assentado no soquete sem força. Agora feche a trava.');
    warn('Agora feche a trava do soquete (clique na alavanca).');
    return true;
  }
  if (z.startsWith('ram')) {
    if (def.type !== 'ram') return wrongPlace(def);
    const i = +z.slice(3);
    if (P.ram[i]) { warn('Este slot já tem um pente de memória.'); return false; }
    if (def.ramType !== P.mb.def.ram) {
      mistake('ramtype', 'Incompatível: pente ' + def.ramType + ' em slot ' + P.mb.def.ram + '. O chanfro (corte) do pente fica em outra posição e não encaixa.', 20);
      return false;
    }
    P.ram[i] = place(); P.ram[i].seated = false;
    warn('Pressione o pente (clique nele com a Mão) até as travas fecharem.');
    return true;
  }
  if (z === 'm2') {
    if (def.type !== 'm2') return wrongPlace(def);
    if (P.m2) { warn('O slot M.2 já está ocupado.'); return false; }
    P.m2 = place(); addScrews('m2', 0);
    log('SSD M.2 encaixado inclinado e abaixado. Fixe com o parafuso.');
    return true;
  }
  if (z === 'pcie') {
    if (def.type !== 'gpu') return wrongPlace(def);
    if (P.gpu) { warn('Já existe uma placa de vídeo instalada.'); return false; }
    P.gpu = place(); addScrews('gpu', 0);
    log('Placa de vídeo encaixada no slot PCIe x16 (ouviu o clique da trava). Fixe os 2 parafusos no suporte traseiro.');
    return true;
  }
  if (z === 'psu') {
    if (def.type !== 'psu') return wrongPlace(def);
    if (P.psu) { warn('Já existe uma fonte instalada.'); return false; }
    P.psu = place(); addScrews('psu', 0);
    log('Fonte ' + def.name + ' posicionada. Fixe os 4 parafusos na traseira do gabinete.');
    return true;
  }
  if (z === 'bay') {
    if (def.type !== 'drive') return wrongPlace(def);
    if (P.drive) { warn('A baia já está ocupada.'); return false; }
    P.drive = place(); addScrews('drive', 0);
    log(def.name + ' colocado na baia. Fixe com os parafusos e ligue os cabos SATA (dados e energia).');
    return true;
  }
  if (z === 'cmos') {
    if (def.type !== 'battery') return wrongPlace(def);
    if (S.battery) { warn('Retire a bateria antiga primeiro (clique nela com a Mão).'); return false; }
    invTake(uid); S.battery = 'ok'; S.defects.cmosWeak = false;
    good('Bateria CR2032 nova instalada. Ajuste a data e a hora no UEFI.');
    return true;
  }
  return wrongPlace(def);
}

function installCooler(item, def) {
  const P = S.parts;
  if (!P.cpu) { warn('Instale o processador antes do cooler.'); return false; }
  if (P.cooler) { warn('Já existe um cooler instalado.'); return false; }
  if (S.socketOpen) { warn('Feche a trava do soquete antes de instalar o cooler.'); return false; }
  invTake(item.uid);
  P.cooler = { uid: item.uid, id: item.id, def };
  addScrews('cooler', 0);
  log('Cooler apoiado sobre o processador. Aperte os 4 parafusos em X (diagonal) e ligue o cabo da ventoinha no CPU_FAN.');
  return true;
}

function wrongPlace(def) {
  const where = { mb: 'na área da placa-mãe (espaçadores)', cpu: 'no soquete da placa-mãe', cooler: 'sobre o processador',
    ram: 'em um slot de memória (DIMM)', m2: 'no slot M.2', gpu: 'no slot PCI Express x16', psu: 'no compartimento da fonte (embaixo)',
    drive: 'na baia de discos (direita, embaixo)', battery: 'no suporte da bateria do CMOS' }[def.type];
  warn('Esta peça vai ' + where + '.');
  return false;
}

/* ---------- remover / ações sobre peças ---------- */
function toInventory(p, failed) {
  if (failed) {
    S.scrap.push(p.def.name);
    log(p.def.name + ' defeituosa separada para descarte correto (logística reversa – Aula 15).', 'ok');
  } else S.inventory.push({ uid: p.uid, id: p.id, rot: p.def.type === 'cpu' ? 0 : 0 });
}

function needLoose(owner, label) {
  if (!allLoose(owner)) { warn('Solte primeiro os parafusos ' + label + ' com a Chave Phillips.'); return false; }
  return true;
}

function removePart(slot, idx) {
  if (!canWorkInside()) return;
  const P = S.parts, C = S.cables;
  switch (slot) {
    case 'cooler':
      if (!needLoose('cooler', 'do cooler')) return;
      toInventory(P.cooler); P.cooler = null; removeScrews('cooler'); C.cpuFan = false;
      if (S.paste) log('Pasta térmica antiga ficou no processador: limpe e aplique de novo antes de recolocar o cooler.');
      S.pasteDry = S.pasteDry || S.paste > 0; if (S.pasteDry) S.paste = 0;
      log('Cooler removido.');
      break;
    case 'cpu':
      if (P.cooler) return warn('Remova o cooler antes do processador.');
      if (!S.socketOpen) return warn('Abra a trava do soquete para retirar o processador.');
      toInventory(P.cpu); P.cpu = null; S.paste = 0; S.pasteDry = false;
      log('Processador retirado do soquete.');
      break;
    case 'ram':
      toInventory(P.ram[idx]); P.ram[idx] = null;
      log('Travas abertas: pente de memória retirado do slot.');
      break;
    case 'm2':
      if (!needLoose('m2', 'do SSD M.2')) return;
      toInventory(P.m2, P.m2.failed); P.m2 = null; removeScrews('m2');
      log('SSD M.2 removido.');
      break;
    case 'gpu':
      if (!needLoose('gpu', 'do suporte da placa de vídeo')) return;
      toInventory(P.gpu); P.gpu = null; removeScrews('gpu'); C.pcie8 = false;
      if (S.rear.monitor === 'gpu') S.rear.monitor = null;
      log('Placa de vídeo removida (lembre de soltar a trava do slot PCIe).');
      break;
    case 'psu':
      if (!needLoose('psu', 'da fonte (traseira)')) return;
      ['atx24', 'eps8', 'pcie8', 'sataPower'].forEach(k => { C[k] = false; });
      toInventory(P.psu, P.psu.dead); P.psu = null; removeScrews('psu');
      log('Fonte removida (todos os cabos dela foram desconectados).');
      break;
    case 'drive':
      if (!needLoose('drive', 'da baia')) return;
      C.sataPower = false; C.sataData = false;
      toInventory(P.drive, P.drive.failed); P.drive = null; removeScrews('drive');
      log('Disco removido da baia.');
      break;
    case 'mb':
      if (P.cpu || P.cooler || P.ram.some(Boolean) || P.m2 || P.gpu) return warn('Retire processador, cooler, memórias, SSD M.2 e placa de vídeo antes de remover a placa-mãe.');
      if (!needLoose('mb', 'da placa-mãe')) return;
      ['atx24', 'eps8', 'sataData', 'cpuFan'].forEach(k => { C[k] = false; });
      C.fpanel = { pwr: false, rst: false, pled: false, hdd: false };
      S.fpanelMap = { pled: null, pwr: null, hdd: null, rst: null };
      if (S.rear.monitor === 'mb') S.rear.monitor = null;
      toInventory(P.mb); P.mb = null; removeScrews('mb'); S.battery = null; S.socketOpen = false;
      log('Placa-mãe removida.');
      break;
    case 'battery':
      if (S.battery === 'weak') { S.scrap.push('Bateria CR2032 descarregada'); log('Bateria fraca retirada e separada para descarte em ponto de coleta de pilhas e baterias.', 'ok'); }
      else S.inventory.push({ uid: UID++, id: 'battery_cr2032', rot: 0 });
      S.battery = null; S.bios.timeSet = false;
      log('Sem bateria, o CMOS perde data, hora e configurações quando o PC sai da tomada.');
      break;
  }
  UI.render();
}

function toggleLever() {
  if (!canWorkInside()) return;
  if (S.parts.cooler) return warn('Remova o cooler para acessar a trava do soquete.');
  S.socketOpen = !S.socketOpen;
  log(S.socketOpen ? 'Trava do soquete aberta.' : 'Trava do soquete fechada' + (S.parts.cpu ? ': processador preso.' : '.'));
  UI.render();
}

function seatRam(i) {
  if (!canWorkInside()) return;
  const r = S.parts.ram[i];
  if (!r) return;
  if (r.seated) return warn('Este pente já está encaixado. Para retirar, use “Remover”.');
  r.seated = true;
  good('Clique! As travas fecharam: pente encaixado no slot ' + ['A1', 'A2', 'B1', 'B2'][i] + '.');
  UI.render();
}

function usePaste() {
  if (!canWorkInside()) return;
  const P = S.parts;
  if (!P.cpu) return warn('Não há processador para receber pasta térmica.');
  if (P.cooler) return warn('Remova o cooler para acessar o processador.');
  if (S.pasteDry) {
    S.pasteDry = false; S.paste = 0;
    good('Pasta antiga e ressecada removida com álcool isopropílico e pano sem fiapos. Agora aplique pasta nova.');
  } else if (S.paste === 0) {
    S.paste = 1; good('Pasta térmica aplicada: uma pequena porção no centro (tamanho de um grão de ervilha).');
  } else if (S.paste === 1) {
    S.paste = 2; mistake('pasteExcess', 'Pasta térmica demais! O excesso pode escorrer para o soquete. Uma pequena porção basta.', 10);
  } else warn('Já há pasta mais do que suficiente.');
  UI.render();
}

function useBrush(target) {
  if (!canWorkInside()) return;
  if (S.dust && (target === 'cooler' || target === 'gpu' || target === 'psu' || target === 'mb')) {
    S.dust = false; good('Poeira removida do dissipador e das ventoinhas com pincel e soprador.');
  } else warn('Esta peça já está limpa.');
  UI.render();
}

function useMeter(target) {
  const P = S.parts;
  if (target === 'psu') {
    if (!P.psu) return;
    if (!S.power.cord || !S.power.psuSwitch) return warn('A fonte está sem energia: conecte o cabo de força e ligue a chave para medir (cuidado com as partes energizadas).');
    if (P.psu.dead) { log('Multímetro na fonte: +12 V = 0,0 V • +5 V = 0,0 V • 5VSB = 0,0 V → a fonte não fornece nenhuma tensão.', 'warn'); UI.toast('Leitura: 0,0 V em todas as saídas (inclusive 5VSB).', 'warn'); }
    else { log('Multímetro na fonte: +12 V = 12,1 V • +5 V = 5,0 V • +3,3 V = 3,3 V • 5VSB = 5,0 V → tensões normais.', 'ok'); UI.toast('Leitura: 12,1 V / 5,0 V / 3,3 V / 5VSB 5,0 V – normal.', 'ok'); }
    S.flags.metered = true;
    return;
  }
  if (target === 'battery') {
    if (!canWorkInside()) return;
    if (!S.battery) return warn('Não há bateria no suporte.');
    if (S.battery === 'weak') { log('Multímetro na bateria CR2032: 2,1 V (o normal é cerca de 3 V) → bateria fraca.', 'warn'); UI.toast('Bateria: 2,1 V (normal ≈ 3 V).', 'warn'); }
    else { log('Multímetro na bateria CR2032: 3,0 V → bateria OK.', 'ok'); UI.toast('Bateria: 3,0 V – OK.', 'ok'); }
    return;
  }
  warn('Use o multímetro na fonte ou na bateria do CMOS.');
}

/* ---------- parafusos ---------- */
function screwAllowed(sc) {
  if (S.tool !== 'screwdriver') { warn('Selecione a Chave Phillips para apertar ou soltar parafusos.'); return false; }
  if (sc.owner === 'side') {
    if (S.power.on && sc.p >= 1) { warn('Desligue o computador antes de abrir o gabinete.'); return false; }
    return true;
  }
  if (sc.owner === 'psu' && !S.side.open) {
    if (S.power.on) { warn('Desligue o computador antes.'); return false; }
    if (S.power.cord) { mistake('cord', 'Cabo de força ainda na tomada! Retire o cabo de força antes de mexer na fonte.', 50); return false; }
    return true;
  }
  return canWorkInside();
}
function screwDone(sc) {
  const owner = sc.owner;
  if (sc.p >= 1 && allTight(owner)) {
    const msg = { side: 'Tampa lateral fixada.', mb: 'Placa-mãe parafusada (6/6).', cooler: 'Cooler parafusado com pressão uniforme.',
      m2: 'SSD M.2 fixado.', gpu: 'Placa de vídeo fixada no suporte traseiro.', psu: 'Fonte fixada na traseira (4/4).', drive: 'Disco fixado na baia.' }[owner];
    if (msg) log(msg, 'ok');
  }
  if (sc.p <= 0 && owner === 'side' && allLoose('side')) log('Parafusos da tampa soltos: clique na tampa para retirá-la.');
}

/* ---------- tampa lateral ---------- */
function openSide() {
  if (S.side.open) return;
  if (S.power.on) return warn('Desligue o computador antes de abrir o gabinete.');
  if (!allLoose('side')) return warn('Solte os 2 parafusos da tampa (na traseira, à direita) com a Chave Phillips.');
  if (S.power.cord && S.parts.psu) mistake('cordOpen', 'Você abriu o gabinete com o cabo de força conectado. Primeiro desligue e retire da tomada!', 30);
  S.side.open = true; S.flags.opened = true;
  log('Tampa lateral removida.');
  UI.render();
}
function closeSide() {
  if (!S.side.open) return;
  S.side.open = false;
  log('Tampa lateral recolocada. Aperte os 2 parafusos na traseira.');
  UI.render();
}

/* ---------- cabos ---------- */
const CABLES = {
  c_atx24: { fits: 'atx24', label: 'Cabo 24 pinos (ATX) – placa-mãe', from: 'psu' },
  c_eps8: { fits: 'eps8', label: 'Cabo 8 pinos CPU (EPS 4+4)', from: 'psu' },
  c_pcie8: { fits: 'pcie8', label: 'Cabo 8 pinos PCIe (6+2) – vídeo', from: 'psu' },
  c_sataPower: { fits: 'sataPower', label: 'Cabo de energia SATA', from: 'psu' },
  c_sataData: { fits: 'sataData', label: 'Cabo de dados SATA', from: 'mb' },
  c_cpuFan: { fits: 'cpuFan', label: 'Cabo da ventoinha do cooler (4 pinos)', from: 'cooler' },
  c_fpanel: { fits: 'fpanel', label: 'Conectores do painel frontal (POWER SW, RESET, LEDs)', from: 'case' }
};
function availableCables() {
  const P = S.parts, l = [];
  if (P.psu) { l.push('c_atx24', 'c_eps8'); if (P.psu.def.pcie) l.push('c_pcie8'); l.push('c_sataPower'); }
  if (P.mb) l.push('c_sataData');
  if (P.cooler) l.push('c_cpuFan');
  l.push('c_fpanel');
  return l;
}
function cableConnected(key) {
  const f = CABLES[key].fits;
  return f === 'fpanel' ? Object.values(S.cables.fpanel).some(Boolean) : S.cables[f];
}
function connect(key, target) {
  if (!canWorkInside()) return;
  const c = CABLES[key];
  if (c.fits === 'fpanel' && target === 'fpanel') { UI.openFpanel(); return; }
  if (c.fits !== target) {
    if (key === 'c_pcie8' && target === 'eps8') return mistake('pcieEps', 'Cuidado! O conector PCIe (6+2) parece com o EPS de 8 pinos do processador, mas a pinagem é diferente. Forçar pode queimar a placa.', 30);
    if (key === 'c_eps8' && target === 'pcie8') return mistake('pcieEps', 'Cuidado! O cabo EPS (CPU) parece com o PCIe de 8 pinos, mas não é o mesmo. Use o cabo marcado “PCIe” na placa de vídeo.', 30);
    return warn('Este conector não encaixa aí. Observe o formato e a quantidade de pinos.');
  }
  const P = S.parts;
  if (target === 'sataPower' || target === 'sataData') { if (!P.drive) return warn('Não há disco SATA instalado.'); }
  if (target === 'pcie8' && !P.gpu) return warn('Não há placa de vídeo instalada.');
  if (target === 'sataData' && !P.mb) return warn('Instale a placa-mãe primeiro.');
  S.cables[target] = true;
  log({ atx24: 'Cabo de 24 pinos conectado à placa-mãe (até a trava encaixar).', eps8: 'Cabo EPS de 8 pinos conectado perto do soquete do processador.',
    pcie8: 'Cabo PCIe de 8 pinos conectado à placa de vídeo.', sataPower: 'Energia SATA conectada ao disco.',
    sataData: 'Cabo de dados SATA ligado entre o disco e a porta SATA da placa-mãe.', cpuFan: 'Ventoinha do cooler ligada no conector CPU_FAN.' }[target], 'ok');
  UI.render();
}
function disconnect(target) {
  if (!canWorkInside()) return;
  if (target === 'fpanel') { S.cables.fpanel = { pwr: false, rst: false, pled: false, hdd: false }; S.fpanelMap = { pled: null, pwr: null, hdd: null, rst: null }; }
  else S.cables[target] = false;
  log('Cabo desconectado.');
  UI.render();
}
function setFpanel(map) {
  S.fpanelMap = map;
  const f = S.cables.fpanel;
  ['pwr', 'rst', 'pled', 'hdd'].forEach(k => { f[k] = map[k] === k; });
  const wrong = Object.entries(map).filter(([slot, plug]) => plug && plug !== slot);
  if (wrong.length) log('Painel frontal: ' + wrong.length + ' conector(es) em posição diferente do manual.', 'warn');
  else if (Object.values(map).every(Boolean)) log('Painel frontal conectado conforme o manual da placa.', 'ok');
  UI.render();
}

/* ---------- traseira ---------- */
function toggleCord() {
  S.power.cord = !S.power.cord;
  if (!S.power.cord && S.power.on) { Mon.forceOff('O cabo de força foi retirado com o PC ligado (desligamento abrupto).'); }
  if (!S.power.cord && S.battery !== 'ok' && S.parts.mb) {
    S.bios.timeSet = false; S.bios.tpm = false; S.bios.secureBoot = false; S.bios.xmp = false;
  }
  log(S.power.cord ? 'Cabo de força conectado à fonte.' : 'Cabo de força retirado da fonte.');
  UI.render();
}
function toggleSwitch() {
  if (!S.parts.psu) return;
  S.power.psuSwitch = !S.power.psuSwitch;
  if (!S.power.psuSwitch && S.power.on) Mon.forceOff('A chave da fonte foi desligada com o PC ligado.');
  log('Chave da fonte em ' + (S.power.psuSwitch ? 'I (ligada).' : 'O (desligada).'));
  UI.render();
}
function plugRear(kind, target) {
  if (kind === 'hdmi') {
    if (target !== 'rearHdmiMb' && target !== 'rearHdmiGpu') return warn('Ligue o cabo HDMI em uma saída HDMI.');
    S.rear.monitor = target === 'rearHdmiGpu' ? 'gpu' : 'mb';
    log('Monitor ligado na saída HDMI ' + (S.rear.monitor === 'gpu' ? 'da placa de vídeo.' : 'da placa-mãe (vídeo integrado).'));
    if (S.power.on) Mon.videoChanged();
  } else {
    if (target !== 'rearUsb') return warn('Conecte o pendrive em uma porta USB.');
    if (S.rear.usb) return warn('Já há um pendrive na porta USB. Clique nele para retirar.');
    S.rear.usb = kind;
    log('Pendrive conectado: ' + USB_LABEL[kind] + '.');
  }
  UI.render();
}
function unplugRear(what) {
  if (what === 'hdmi') { S.rear.monitor = null; if (S.power.on) Mon.videoChanged(); log('Cabo do monitor desconectado.'); }
  if (what === 'usb') { log('Pendrive retirado.'); S.rear.usb = null; }
  UI.render();
}
const USB_LABEL = { win11: 'instalador do Windows 11', ubuntu: 'instalador do Ubuntu Linux', drivers: 'drivers do fabricante' };

/* ---------- avaliação elétrica / POST ---------- */
function evaluate() {
  const P = S.parts, C = S.cables;
  const off = (why, code, standby) => ({ state: 'off', why, code, standby: !!standby });
  if (!P.psu) return off('Não há fonte de alimentação instalada.');
  if (!S.power.cord) return off('O cabo de força não está conectado na fonte.');
  if (!S.power.psuSwitch) return off('A chave da fonte (traseira) está em O (desligada).');
  if (P.psu.dead) return off('Nenhuma luz acende e nenhuma ventoinha gira.', 'psu');
  if (!P.mb) return off('Não há placa-mãe para receber energia.');
  if (!C.atx24) return off('A placa-mãe não recebe energia: o cabo de 24 pinos não está conectado.');
  if (!C.fpanel.pwr) return off('O LED de standby da placa acende, mas o botão do gabinete não liga: o conector POWER SW não está no lugar certo do painel frontal (F_PANEL).', 'fpanel', true);

  const r = { state: 'on', warnings: [] };
  if (!P.cpu) { r.stop = 'CPU'; r.why = 'Não há processador no soquete.'; }
  else if (S.socketOpen) { r.stop = 'CPU'; r.why = 'A trava do soquete está aberta: o processador não faz contato.'; }
  else if (!C.eps8) { r.stop = 'CPU'; r.why = 'O processador não recebe energia: o cabo EPS de 8 pinos não está conectado.'; }
  if (!r.stop) {
    const st = P.ram.filter(Boolean);
    if (!st.length) { r.stop = 'DRAM'; r.why = 'Não há memória RAM instalada.'; r.beep = '3 bipes curtos'; }
    else if (st.some(x => !x.seated)) { r.stop = 'DRAM'; r.why = 'Um pente de memória não está totalmente encaixado (travas abertas).'; r.beep = '3 bipes curtos'; }
  }
  if (!r.stop) {
    if (P.gpu) {
      if (!C.pcie8) { r.stop = 'VGA'; r.why = 'A placa de vídeo não recebe energia: falta o cabo PCIe de 8 pinos' + (P.psu.def.pcie ? '.' : ' – e esta fonte nem tem esse cabo!'); r.beep = '1 bipe longo e 3 curtos'; }
      else r.output = 'gpu';
    } else if (P.cpu.def.igpu) r.output = 'mb';
    else { r.stop = 'VGA'; r.why = 'O ' + P.cpu.def.name + ' não tem vídeo integrado e não há placa de vídeo instalada.'; r.beep = '1 bipe longo e 3 curtos'; }
  }
  r.fanErr = !!P.cooler && !C.cpuFan;
  r.cooling = !P.cooler ? 'none' : (S.paste === 0 || S.pasteDry || S.dust || !allTight('cooler') || r.fanErr) ? 'poor' : 'ok';
  r.video = !r.stop && S.rear.monitor === r.output;
  const need = (P.cpu ? P.cpu.def.tdp : 0) + (P.gpu ? P.gpu.def.tdp : 0) + 90;
  if (P.psu.def.watts < need * 1.3) r.warnings.push('Fonte no limite para esta configuração.');
  if (!allTight('mb')) r.warnings.push('Placa-mãe não está totalmente parafusada: pode encostar no gabinete e causar curto.');
  if (P.gpu && !allTight('gpu')) r.warnings.push('Placa de vídeo sem parafusos: pode “cair” do slot com o peso.');
  return r;
}

/* ---------- informações para POST/UEFI ---------- */
function ramInfo() {
  const P = S.parts;
  const st = P.ram.map((r, i) => r ? i : -1).filter(i => i >= 0);
  const total = st.reduce((a, i) => a + P.ram[i].def.size, 0);
  const type = P.mb ? P.mb.def.ram : '';
  const speed = type === 'DDR5' ? (S.bios.xmp ? 5600 : 4800) : (S.bios.xmp ? 3200 : 2133);
  let mode = 'Canal único';
  if (st.length === 2) {
    if ((st.includes(0) || st.includes(1)) && (st.includes(2) || st.includes(3))) mode = 'Dual channel';
  } else if (st.length === 4) mode = 'Dual channel';
  const recommended = st.length !== 2 || (st[0] === 1 && st[1] === 3);
  return { total, type, speed, mode, recommended, count: st.length };
}
function disks() {
  const P = S.parts, l = [];
  if (P.m2) l.push({ uid: P.m2.uid, name: P.m2.def.name, kind: P.m2.def.diskKind, size: P.m2.def.size, failed: !!P.m2.failed, slot: 'M.2' });
  if (P.drive) {
    const ok = S.cables.sataData && S.cables.sataPower;
    if (ok) l.push({ uid: P.drive.uid, name: P.drive.def.name, kind: P.drive.def.diskKind, size: P.drive.def.size, failed: !!P.drive.failed, slot: 'SATA 1' });
  }
  return l;
}
function brandBoost() { return S.parts.cpu && S.parts.cpu.def.brand === 'AMD' ? 'EXPO' : 'XMP'; }

/* ---------- checklist da missão ---------- */
function checklist() {
  const P = S.parts, C = S.cables, m = S.cfg;
  const ri = ramInfo();
  const items = [
    ['Pulseira antiestática colocada', S.wrist],
    ['PC fora da tomada ao abrir o gabinete', !S.mistakes.some(x => x.code === 'cordOpen' || x.code === 'cord') && S.flags.opened],
    ['Placa-mãe instalada e parafusada (6 parafusos)', !!P.mb && allTight('mb')],
    ['Processador compatível no soquete e trava fechada', !!P.cpu && !S.socketOpen],
    ['Pasta térmica + cooler parafusado + cabo CPU_FAN', !!P.cooler && S.paste > 0 && !S.pasteDry && allTight('cooler') && C.cpuFan],
    ['Memórias encaixadas em dual channel (A2 e B2)', ri.count >= 2 && ri.mode === 'Dual channel' && ri.recommended && P.ram.filter(Boolean).every(r => r.seated)],
    ['Armazenamento instalado e fixado', (!!P.m2 && allTight('m2')) || (!!P.drive && allTight('drive') && C.sataData && C.sataPower)],
  ];
  if (m.needGpu) items.push(['Placa de vídeo fixada e com cabo PCIe', !!P.gpu && allTight('gpu') && C.pcie8]);
  items.push(
    ['Fonte adequada instalada e parafusada', !!P.psu && allTight('psu') && (!m.needGpu || P.psu.def.pcie)],
    ['Cabos 24 pinos e EPS 8 pinos conectados', C.atx24 && C.eps8],
    ['Painel frontal conectado conforme o manual', Object.values(C.fpanel).every(Boolean)],
    ['Monitor na saída de vídeo correta e POST com sucesso', S.flags.postOk],
    ['UEFI: perfil ' + (P.cpu ? brandBoost() : 'XMP/EXPO') + ' ativado' + (m.os === 'win11' ? ', TPM e Secure Boot ativos' : ''), S.bios.xmp && (m.os !== 'win11' || (S.bios.tpm && S.bios.secureBoot))],
    ['Sistema operacional instalado' + (m.os === 'win11' ? ' (Windows 11)' : ''), !!S.os.installed && S.os.configured && (m.os !== 'win11' || S.os.installed === 'win11')],
    ['Drivers instalados', S.os.drivers],
    ['Tampa lateral fechada e parafusada', !S.side.open && allTight('side')]
  );
  return items.map(([t, ok]) => ({ t, ok: !!ok }));
}

function defectActive() {
  const P = S.parts;
  switch (S.cfg.cause) {
    case 'psu': return !P.psu || !!P.psu.dead;
    case 'ram': return P.ram.some(r => r && !r.seated) || !P.ram.some(Boolean);
    case 'thermal': return S.dust || S.pasteDry || S.paste === 0;
    case 'monitor': return S.rear.monitor !== 'gpu';
    case 'disk': return disks().some(d => d.failed) || !S.os.installed;
    case 'cmos': return S.battery !== 'ok' || !S.bios.timeSet;
    case 'fpanel': return !S.cables.fpanel.pwr;
    case 'eps': return !S.cables.eps8;
  }
  return false;
}
