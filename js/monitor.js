/* MontaPC Lab – ligar o PC, LEDs de diagnóstico, POST, UEFI, instalação do sistema e área de trabalho */
'use strict';

const LED_STAGES = ['CPU', 'DRAM', 'VGA', 'BOOT'];

const Mon = {
  timers: [], tick: null,
  clear() { this.timers.forEach(clearTimeout); this.timers = []; clearInterval(this.tick); this.tick = null; },
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); },

  /* ---------- botão liga/desliga ---------- */
  press() {
    if (S.power.on) { this.shutdown('Computador desligado pelo botão.'); return; }
    const r = evaluate();
    S.lastEval = r;
    if (r.state === 'off') {
      S.lastWhy = r.why;
      S.standby = !!r.standby;
      log('Botão pressionado: nada acontece.' + (r.standby ? ' Uma luz verde de standby está acesa na placa-mãe.' : ' Nenhuma luz, nenhuma ventoinha.'), 'warn');
      UI.toast('Nada acontece…', 'warn');
      UI.render();
      return;
    }
    S.power.on = true;
    S.run = Object.assign({}, r, { temp: 34, ledStage: null, posted: false, prevScr: null, busy: false });
    S.scr = { name: 'black' };
    log('PC ligado: as ventoinhas começaram a girar.');
    r.warnings.forEach(w => log(w, 'warn'));
    this.tick = setInterval(() => this.thermal(), 500);
    UI.render();
    this.seq(0);
  },

  seq(i) {
    if (!S.power.on) return;
    const st = LED_STAGES[i];
    S.run.ledStage = st;
    UI.renderStatus(); UI.renderBoardLeds();
    if (S.run.stop === st) { this.later(() => this.stopped(), 700); return; }
    if (i < 3) this.later(() => this.seq(i + 1), 420);
    else this.later(() => this.posted(), 420);
  },

  stopped() {
    const r = S.run;
    S.lastWhy = r.why;
    log('O LED de diagnóstico “' + r.stop + '” ficou aceso' + (r.beep ? ' e a placa emitiu ' + r.beep : '') + '. Consulte o manual da placa-mãe.', 'warn');
    UI.toast('LED ' + r.stop + ' aceso' + (r.beep ? ' • ' + r.beep : ''), 'warn');
    S.scr = { name: 'nosignal' };
    UI.render();
  },

  posted() {
    S.run.ledStage = null; S.run.posted = true;
    if (!S.run.video) {
      S.scr = { name: 'nosignal' };
      S.lastWhy = S.rear.monitor
        ? 'O monitor está ligado na saída HDMI ' + (S.rear.monitor === 'gpu' ? 'da placa de vídeo' : 'da placa-mãe') + ', mas a imagem sai pela ' + (S.run.output === 'gpu' ? 'placa de vídeo.' : 'placa-mãe (vídeo integrado do processador).')
        : 'O cabo do monitor não está conectado em nenhuma saída de vídeo.';
      log('Os LEDs de diagnóstico apagaram (o POST passou), mas o monitor mostra “Sem sinal”.', 'warn');
      UI.render();
      return;
    }
    this.showPost();
  },

  videoChanged() {
    if (!S.run) return;
    const had = S.run.video;
    S.run.video = !S.run.stop && S.rear.monitor === S.run.output;
    if (!S.run.posted) return;
    if (had && !S.run.video) { S.run.prevScr = S.scr; S.scr = { name: 'nosignal' }; }
    else if (!had && S.run.video) {
      if (S.run.prevScr) { S.scr = S.run.prevScr; S.run.prevScr = null; }
      else this.showPost();
    }
    UI.render();
  },

  showPost() {
    S.flags.postOk = true;
    let err = null;
    if (S.run.fanErr) err = 'fan';
    else if (!S.bios.timeSet || S.battery !== 'ok') err = 'cmos';
    S.scr = { name: 'post', err };
    UI.openMonitor();
    UI.render();
    if (!err) this.later(() => { if (S.scr.name === 'post') this.boot(); }, 3800);
  },

  reboot(msg) {
    this.timers.forEach(clearTimeout); this.timers = [];
    if (msg) log(msg);
    S.scr = { name: 'black' };
    UI.render();
    const r = evaluate();
    Object.assign(S.run, { stop: r.stop, why: r.why, output: r.output, cooling: r.cooling, fanErr: r.fanErr, video: r.video, posted: false });
    if (r.state === 'off') { this.forceOff('O PC não religou.'); return; }
    this.later(() => this.seq(0), 600);
  },

  shutdown(msg) {
    this.clear();
    S.power.on = false; S.run = null; S.scr = { name: 'off' };
    log(msg);
    UI.render();
  },
  forceOff(msg) {
    this.clear();
    S.power.on = false; S.run = null; S.scr = { name: 'off' };
    log(msg, 'warn'); UI.toast(msg, 'warn');
    UI.render();
  },

  thermal() {
    const r = S.run; if (!r) return;
    const load = (S.scr.name === 'inst' && S.scr.step === 'copy') ? 12 : 0;
    if (r.cooling === 'ok') r.temp += ((44 + load) - r.temp) * 0.25;
    else if (r.cooling === 'poor') r.temp += 1.35 + load / 12;
    else r.temp += 9;
    r.temp += (Math.random() - 0.5) * 0.6;
    if (r.temp >= 100) {
      if (S.mode === 'missao') mistake('thermal', 'O PC desligou sozinho por proteção térmica! Verifique cooler, parafusos do cooler, pasta térmica e cabo CPU_FAN.', 30);
      this.forceOff('Desligamento por proteção térmica: a CPU passou de 100 °C.');
      S.lastWhy = r.cooling === 'none' ? 'Não há cooler sobre o processador.' : 'O resfriamento está ruim: confira pasta térmica, parafusos do cooler, poeira e o cabo CPU_FAN.';
      return;
    }
    UI.renderStatus();
    if (S.scr.name === 'uefi') UI.renderScreen();
  },

  /* ---------- teclas ---------- */
  key(k) {
    const sc = S.scr;
    if (!S.power.on) return;
    if (sc.name === 'post') {
      if (k === 'DEL') { S.scr = { name: 'uefi', tab: 'main' }; S.flags.uefiVisited = true; UI.renderScreen(); return; }
      if (k === 'F11') { S.scr = { name: 'bootmenu' }; UI.renderScreen(); return; }
      if (k === 'F1' && sc.err) {
        sc.err = null; UI.renderScreen();
        this.later(() => { if (S.scr.name === 'post') this.boot(); }, 1500);
      }
      return;
    }
    if (sc.name === 'uefi') {
      if (k === 'F10') this.uefiSave();
      if (k === 'ESC') this.uefiSave(true);
      return;
    }
    if (sc.name === 'nobootdev' && (k === 'ENTER' || k === 'ESC' || k === 'F1')) { this.reboot('Reiniciando…'); return; }
    if (sc.name === 'inst' && sc.os === 'ubuntu' && sc.step === 'done' && k === 'ENTER') { this.reboot('Reiniciando após a instalação do Ubuntu…'); return; }
  },

  /* ---------- boot ---------- */
  boot(override) {
    if (!S.power.on) return;
    const order = override ? [override] : S.bios.bootOrder;
    for (const dev of order) {
      if (dev === 'usb') {
        if (S.rear.usb === 'win11' || S.rear.usb === 'ubuntu') {
          if (S.os.installed && S.os.justInstalled === S.rear.usb && !override) {
            mistake('bootloop', 'O PC iniciou pelo pendrive de novo e abriu o instalador outra vez! Depois de instalar, retire o pendrive ou coloque o disco em 1º lugar na ordem de boot.', 15);
          }
          this.startInstaller(S.rear.usb); return;
        }
      } else if (dev === 'disk' || (dev && dev.startsWith('uid'))) {
        const d = disks().find(x => !x.failed && x.uid === S.os.diskUid && (dev === 'disk' || dev === 'uid' + x.uid));
        if (d && S.os.installed) { this.startOS(); return; }
      }
    }
    S.scr = { name: 'nobootdev' };
    UI.renderScreen(); UI.render();
  },

  startInstaller(os) {
    S.scr = { name: 'inst', os, step: 'lang', lang: 'pt', kb: os === 'win11' ? 'US' : 'us', disk: null, prog: 0, user: '' };
    log('Iniciou pelo pendrive: instalador do ' + (os === 'win11' ? 'Windows 11' : 'Ubuntu Linux') + '.');
    UI.render();
  },

  startOS() {
    S.os.justInstalled = null;
    if (!S.os.configured) { S.scr = { name: 'oobe', step: 'region', kb: S.os.kb || 'US', user: '' }; UI.render(); return; }
    S.scr = { name: 'desk', win: null };
    S.flags.desktopOk = true;
    if (S.mode === 'diagnostico' && !defectActive() && S.run && S.run.cooling === 'ok') S.flags.desktopAfterFix = true;
    log('Sistema operacional carregado: área de trabalho na tela.', 'ok');
    if (S.mode === 'diagnostico' && S.flags.desktopAfterFix) UI.toast('O PC iniciou normalmente. Teste por alguns segundos e emita o laudo.', 'ok');
    UI.render();
  },

  /* ---------- UEFI ---------- */
  uefiAct(a, v) {
    const b = S.bios;
    if (a === 'tab') S.scr.tab = v;
    if (a === 'toggle') b[v] = !b[v];
    if (a === 'up') { const i = +v; if (i > 0) { [b.bootOrder[i - 1], b.bootOrder[i]] = [b.bootOrder[i], b.bootOrder[i - 1]]; } }
    if (a === 'time') { b.timeSet = true; log('Data e hora ajustadas no UEFI.', 'ok'); }
    if (a === 'save') return this.uefiSave();
    if (a === 'discard') return this.uefiSave(true);
    UI.renderScreen();
  },
  uefiSave(discard) {
    this.reboot(discard ? 'Saindo do UEFI sem salvar…' : 'Configurações do UEFI salvas. Reiniciando…');
  },

  /* ---------- instalador ---------- */
  inst(a, v) {
    const sc = S.scr;
    if (a === 'set') { sc[v.k] = v.val; return; }
    if (a === 'quit') return this.reboot('Instalador fechado. Reiniciando…');
    if (sc.os === 'win11') {
      if (a === 'next') {
        if (sc.step === 'lang') {
          if (!S.bios.tpm || !S.bios.secureBoot) sc.step = 'reqfail';
          else sc.step = 'key';
        } else if (sc.step === 'key') sc.step = 'disk';
        else if (sc.step === 'disk') {
          if (!sc.disk) return UI.toast('Selecione uma unidade para instalar.', 'warn');
          sc.step = 'copy'; this.progress('Windows 11');
        }
      }
    } else {
      if (a === 'next') {
        if (sc.step === 'lang') sc.step = 'kb';
        else if (sc.step === 'kb') sc.step = 'disk';
        else if (sc.step === 'disk') { if (!sc.disk) return UI.toast('Selecione o disco.', 'warn'); sc.step = 'user'; }
        else if (sc.step === 'user') {
          if (!sc.user.trim()) return UI.toast('Digite um nome de usuário.', 'warn');
          sc.step = 'copy'; this.progress('Ubuntu');
        }
      }
    }
    UI.renderScreen();
  },

  progress(name) {
    const sc = S.scr;
    sc.prog = 0;
    const step = () => {
      if (!S.power.on || S.scr !== sc) return;
      sc.prog = Math.min(100, sc.prog + 3 + Math.random() * 4);
      UI.renderScreen();
      if (sc.prog >= 100) this.finishInstall(); else this.later(step, 260);
    };
    this.later(step, 300);
  },

  finishInstall() {
    const sc = S.scr;
    const d = disks().find(x => x.uid === sc.disk);
    const os = sc.os;
    S.os = { installed: os, diskUid: sc.disk, configured: os === 'ubuntu', drivers: false, user: sc.user || '', kb: os === 'ubuntu' ? (sc.kb === 'br' ? 'ABNT2' : 'US') : sc.kb, justInstalled: os, onHd: d && d.kind.startsWith('HD') };
    log((os === 'win11' ? 'Windows 11' : 'Ubuntu') + ' instalado em ' + (d ? d.name : 'disco') + '.', 'ok');
    if (d && d.kind.startsWith('HD') && disks().some(x => x.kind.startsWith('SSD') && !x.failed)) {
      mistake('hdOs', 'Sistema instalado no HD mesmo havendo um SSD: o PC ficará bem mais lento. O ideal é o sistema no SSD e o HD para arquivos.', 15);
    }
    if (os === 'ubuntu') { sc.step = 'done'; UI.renderScreen(); }
    else this.reboot('Instalação concluída. O PC vai reiniciar…');
  },

  oobe(a, v) {
    const sc = S.scr;
    if (a === 'set') { sc[v.k] = v.val; return; }
    if (a === 'next') {
      if (sc.step === 'region') sc.step = 'kb';
      else if (sc.step === 'kb') { S.os.kb = sc.kb; sc.step = 'net'; }
      else if (sc.step === 'net') sc.step = 'user';
      else if (sc.step === 'user') {
        if (!sc.user.trim()) return UI.toast('Digite um nome para a conta.', 'warn');
        S.os.user = sc.user.trim(); S.os.configured = true;
        if (S.os.kb !== 'ABNT2') mistake('kb', 'Layout de teclado “' + S.os.kb + '” em um teclado brasileiro: ç, acentos e alguns símbolos sairão errados. O correto é ABNT2.', 10);
        this.startOS(); return;
      }
      UI.renderScreen();
    }
  },

  /* ---------- área de trabalho ---------- */
  desk(a, v) {
    const sc = S.scr;
    if (a === 'open') sc.win = v;
    if (a === 'close') sc.win = null;
    if (a === 'off') return this.shutdown('Sistema desligado pelo menu Iniciar.');
    if (a === 'restart') return this.reboot('Reiniciando pelo sistema…');
    if (a === 'drivers') {
      if (S.os.drivers) return UI.toast('Os drivers já estão instalados.', 'ok');
      if (v === 'usb' && S.rear.usb !== 'drivers') return UI.toast('Conecte o pendrive com os drivers do fabricante na porta USB (traseira).', 'warn');
      if (v === 'online' && S.os.installed === 'win11') return UI.toast('Sem conexão com a internet: o adaptador de rede ainda está sem driver. Use o pendrive de drivers.', 'warn');
      sc.installing = 0;
      const step = () => {
        if (!S.power.on || S.scr !== sc) return;
        sc.installing += 12; UI.renderScreen();
        if (sc.installing >= 100) {
          sc.installing = null; S.os.drivers = true;
          good('Drivers instalados: vídeo, rede e chipset funcionando.');
          if (S.mode === 'missao') UI.toast('Tudo funcionando! Desligue, feche o gabinete e clique em Finalizar.', 'ok');
          UI.renderScreen(); UI.render();
        } else this.later(step, 250);
      };
      this.later(step, 250);
    }
    UI.renderScreen();
  }
};

/* ---------- renderização das telas ---------- */
function screenHTML() {
  const sc = S.scr;
  const P = S.parts;
  if (!S.power.on || sc.name === 'off') return '<div class="scr-off">Monitor em espera<br><small>O computador está desligado.</small></div>';
  if (sc.name === 'black') return '<div class="scr-black"></div>';
  if (sc.name === 'nosignal') return '<div class="scr-black"><div class="nosignal">SEM SINAL<br><small>HDMI</small></div></div>';
  if (sc.name === 'post') {
    const ri = ramInfo();
    const ds = disks();
    let h = '<div class="scr-post"><div class="post-logo">MontaPC Lab • UEFI</div>';
    h += '<p>Processador: ' + P.cpu.def.name + '</p>';
    h += '<p>Memória: ' + ri.total + ' GB ' + ri.type + ' @ ' + ri.speed + ' MT/s (' + ri.mode + ')</p>';
    h += '<p>Armazenamento: ' + (ds.length ? ds.map(d => d.name + (d.failed ? ' <span class="err">[SMART: FALHA IMINENTE]</span>' : '')).join(' • ') : '<span class="err">nenhum dispositivo detectado</span>') + '</p>';
    h += '<p>Vídeo: ' + (S.run.output === 'gpu' ? P.gpu.def.name : 'Vídeo integrado do processador') + '</p>';
    if (sc.err === 'fan') h += '<p class="err blink">CPU Fan Error! A ventoinha do processador não foi detectada.<br>Pressione F1 para continuar.</p>';
    if (sc.err === 'cmos') h += '<p class="err blink">CMOS checksum error – configurações padrão carregadas. Data/hora: 01/01/2020 00:00.<br>Pressione F1 para continuar ou DEL para entrar na configuração.</p>';
    h += '<div class="post-foot">DEL: Configuração do UEFI &nbsp;|&nbsp; F11: Menu de inicialização</div></div>';
    return h;
  }
  if (sc.name === 'uefi') return uefiHTML();
  if (sc.name === 'bootmenu') {
    let h = '<div class="scr-uefi"><div class="uefi-title">Menu de inicialização (F11)</div><div class="bootmenu">';
    if (S.rear.usb) h += '<button data-mon="boot:usb">UEFI: Pendrive USB – ' + USB_LABEL[S.rear.usb] + '</button>';
    disks().forEach(d => { h += '<button data-mon="boot:uid' + d.uid + '">' + (d.failed ? '⚠ ' : '') + d.name + ' (' + d.slot + ')</button>'; });
    h += '<button data-mon="boot:">Continuar com a ordem padrão</button></div></div>';
    return h;
  }
  if (sc.name === 'nobootdev') return '<div class="scr-post"><p>Nenhum dispositivo de inicialização encontrado.</p><p>Insira uma mídia de boot e pressione qualquer tecla (Enter).</p></div>';
  if (sc.name === 'inst') return sc.os === 'win11' ? winInstHTML(sc) : ubuInstHTML(sc);
  if (sc.name === 'oobe') return oobeHTML(sc);
  if (sc.name === 'desk') return deskHTML(sc);
  return '';
}

function uefiHTML() {
  const sc = S.scr, b = S.bios, P = S.parts, ri = ramInfo();
  const tab = (id, t) => '<button class="' + (sc.tab === id ? 'on' : '') + '" data-mon="uefi:tab:' + id + '">' + t + '</button>';
  const tg = (k, label, note) => '<div class="urow"><span>' + label + (note ? '<small>' + note + '</small>' : '') + '</span><button class="tg ' + (b[k] ? 'on' : '') + '" data-mon="uefi:toggle:' + k + '">' + (b[k] ? 'Ativado' : 'Desativado') + '</button></div>';
  let h = '<div class="scr-uefi"><div class="uefi-title">UEFI – Configuração da placa ' + P.mb.def.name.replace('Placa-mãe ', '') + '</div>';
  h += '<div class="uefi-tabs">' + tab('main', 'Principal') + tab('adv', 'Avançado') + tab('boot', 'Boot') + tab('exit', 'Sair') + '</div><div class="uefi-body">';
  if (sc.tab === 'main') {
    h += '<div class="urow"><span>Data / hora do sistema</span><span>' + (b.timeSet ? new Date().toLocaleString('pt-BR') : '<b class="err">01/01/2020 00:00</b> <button data-mon="uefi:time:1">Ajustar</button>') + '</span></div>';
    h += '<div class="urow"><span>Processador</span><span>' + P.cpu.def.name + '</span></div>';
    h += '<div class="urow"><span>Temperatura da CPU</span><span class="' + (S.run.temp > 80 ? 'err' : '') + '">' + Math.round(S.run.temp) + ' °C</span></div>';
    h += '<div class="urow"><span>Ventoinha CPU_FAN</span><span>' + (S.run.fanErr ? '<b class="err">N/D</b>' : (S.run.cooling === 'ok' ? '1150 rpm' : '2650 rpm')) + '</span></div>';
    h += '<div class="urow"><span>Memória</span><span>' + ri.total + ' GB ' + ri.type + ' @ ' + ri.speed + ' MT/s</span></div>';
    h += '<div class="urow"><span>Modo de memória</span><span class="' + (ri.mode === 'Dual channel' ? '' : 'err') + '">' + ri.mode + (ri.count === 2 && !ri.recommended ? ' (o manual recomenda A2 e B2)' : '') + '</span></div>';
    disks().forEach(d => { h += '<div class="urow"><span>' + d.slot + '</span><span>' + d.name + ' – SMART: ' + (d.failed ? '<b class="err">FALHA IMINENTE</b>' : 'OK') + '</span></div>'; });
    if (S.parts.drive && !(S.cables.sataData && S.cables.sataPower)) h += '<div class="urow"><span>SATA 1</span><span class="err">Nenhum dispositivo (cabos SATA?)</span></div>';
  }
  if (sc.tab === 'adv') {
    h += tg('xmp', 'Perfil de memória ' + brandBoost(), 'Faz a memória trabalhar na velocidade anunciada');
    h += tg('tpm', (P.cpu.def.brand === 'AMD' ? 'AMD fTPM' : 'Intel PTT') + ' (TPM 2.0)', 'Exigido pelo Windows 11');
    h += tg('secureBoot', 'Inicialização Segura (Secure Boot)', 'Exigida pelo Windows 11');
  }
  if (sc.tab === 'boot') {
    const name = d => d === 'usb' ? 'Pendrive USB' + (S.rear.usb ? ' (' + USB_LABEL[S.rear.usb] + ')' : ' (vazio)') : 'Disco do sistema' + (disks().length ? ' (' + disks().map(x => x.name).join(', ') + ')' : ' (nenhum)');
    h += '<p>Ordem de inicialização:</p>';
    b.bootOrder.forEach((d, i) => { h += '<div class="urow"><span>' + (i + 1) + 'ª opção: ' + name(d) + '</span>' + (i > 0 ? '<button data-mon="uefi:up:' + i + '">↑ Subir</button>' : '<span></span>') + '</div>'; });
  }
  if (sc.tab === 'exit') {
    h += '<div class="urow"><button data-mon="uefi:save:1">Salvar alterações e reiniciar (F10)</button></div>';
    h += '<div class="urow"><button data-mon="uefi:discard:1">Sair sem salvar (Esc)</button></div>';
  }
  h += '</div><div class="post-foot">F10: Salvar e sair &nbsp;|&nbsp; Esc: Sair sem salvar</div></div>';
  return h;
}

function sel(k, val, opts, fn) {
  return '<select data-monsel="' + fn + ':' + k + '">' + opts.map(([v, t]) => '<option value="' + v + '"' + (v === val ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>';
}
function diskList(sc, fn) {
  const ds = disks();
  if (!ds.length) return '<p class="err">Nenhuma unidade encontrada. Verifique se o disco está instalado e com os cabos conectados.</p>';
  return '<div class="disklist">' + ds.map(d => '<label class="' + (d.failed ? 'dis' : '') + '"><input type="radio" name="dk" ' + (d.failed ? 'disabled' : '') + ' data-monsel="' + fn + ':disk" value="' + d.uid + '"' + (sc.disk === d.uid ? ' checked' : '') + '> ' + d.slot + ': ' + d.name + ' – ' + (d.size >= 1000 ? d.size / 1000 + ' TB' : d.size + ' GB') + (d.failed ? ' (falha – não é possível instalar)' : '') + '</label>').join('') + '</div>';
}

function winInstHTML(sc) {
  let h = '<div class="scr-win"><div class="win-box"><div class="win-title">Instalação do Windows 11</div>';
  if (sc.step === 'lang') {
    h += '<p>Selecione as configurações de idioma e teclado.</p>';
    h += '<div class="frow">Idioma: ' + sel('lang', sc.lang, [['pt', 'Português (Brasil)'], ['en', 'English (United States)']], 'inst') + '</div>';
    h += '<div class="frow">Teclado: ' + sel('kb', sc.kb, [['US', 'Estados Unidos (US)'], ['ABNT2', 'Português (Brasil ABNT2)'], ['US-Int', 'Estados Unidos-Internacional']], 'inst') + '</div>';
    h += '<div class="btns"><button data-mon="inst:quit">Fechar instalador</button><button class="pri" data-mon="inst:next">Avançar</button></div>';
  } else if (sc.step === 'reqfail') {
    h += '<p class="err"><b>Este PC não pode executar o Windows 11.</b></p><p>Requisitos não atendidos: ' + [!S.bios.tpm && 'TPM 2.0 desativado', !S.bios.secureBoot && 'Inicialização Segura desativada'].filter(Boolean).join(' e ') + '.</p><p>Reinicie, entre no UEFI (tecla DEL durante o POST) e ative as opções na aba Avançado.</p>';
    h += '<div class="btns"><button class="pri" data-mon="inst:quit">Reiniciar</button></div>';
  } else if (sc.step === 'key') {
    h += '<p>Ativar o Windows: digite a chave do produto.</p><input disabled placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX">';
    h += '<div class="btns"><button class="pri" data-mon="inst:next">Não tenho uma chave de produto</button></div>';
  } else if (sc.step === 'disk') {
    h += '<p>Onde deseja instalar o Windows 11?</p>' + diskList(sc, 'inst');
    h += '<div class="btns"><button class="pri" data-mon="inst:next">Avançar</button></div>';
  } else if (sc.step === 'copy') {
    const st = ['Copiando arquivos do Windows', 'Preparando arquivos para instalação', 'Instalando recursos', 'Instalando atualizações', 'Concluindo'];
    h += '<p>' + st[Math.min(4, Math.floor(sc.prog / 20))] + '… ' + Math.floor(sc.prog) + '%</p><div class="bar"><i style="width:' + sc.prog + '%"></i></div><p><small>O PC vai reiniciar algumas vezes.</small></p>';
  }
  return h + '</div></div>';
}

function ubuInstHTML(sc) {
  let h = '<div class="scr-ubu"><div class="ubu-box"><div class="ubu-title">Instalar o Ubuntu</div>';
  if (sc.step === 'lang') {
    h += '<p>Bem-vindo! Escolha o idioma:</p>' + sel('lang', sc.lang, [['pt', 'Português do Brasil'], ['en', 'English']], 'inst');
    h += '<div class="btns"><button data-mon="inst:quit">Fechar</button><button class="pri" data-mon="inst:next">Instalar o Ubuntu</button></div>';
  } else if (sc.step === 'kb') {
    h += '<p>Layout do teclado:</p>' + sel('kb', sc.kb, [['us', 'English (US)'], ['br', 'Português (Brasil)'], ['br-nd', 'Português (Brasil) – sem teclas mortas']], 'inst');
    h += '<div class="btns"><button class="pri" data-mon="inst:next">Avançar</button></div>';
  } else if (sc.step === 'disk') {
    h += '<p>Tipo de instalação: <b>Apagar disco e instalar o Ubuntu</b>. Escolha o disco:</p>' + diskList(sc, 'inst');
    h += '<div class="btns"><button class="pri" data-mon="inst:next">Avançar</button></div>';
  } else if (sc.step === 'user') {
    h += '<p>Quem é você?</p><div class="frow">Nome de usuário: <input data-moninput="inst:user" value="' + (sc.user || '') + '" placeholder="ex.: aluno"></div>';
    h += '<div class="btns"><button class="pri" data-mon="inst:next">Instalar agora</button></div>';
  } else if (sc.step === 'copy') {
    h += '<p>Instalando o sistema… ' + Math.floor(sc.prog) + '%</p><div class="bar"><i style="width:' + sc.prog + '%"></i></div>';
  } else if (sc.step === 'done') {
    h += '<p><b>Instalação concluída.</b></p><p>Remova a mídia de instalação e pressione ENTER.</p>';
  }
  return h + '</div></div>';
}

function oobeHTML(sc) {
  let h = '<div class="scr-win"><div class="win-box">';
  if (sc.step === 'region') {
    h += '<div class="win-title">Este é o país ou região certo?</div>' + sel('region', 'BR', [['BR', 'Brasil'], ['PT', 'Portugal'], ['US', 'Estados Unidos']], 'oobe');
  } else if (sc.step === 'kb') {
    h += '<div class="win-title">Este é o layout de teclado ou método de entrada correto?</div>' + sel('kb', sc.kb,[['ABNT2', 'Português (Brasil ABNT2)'], ['US', 'Estados Unidos (US)'], ['US-Int', 'Estados Unidos-Internacional']], 'oobe');
  } else if (sc.step === 'net') {
    h += '<div class="win-title">Vamos conectar você a uma rede</div><p class="err">Nenhuma rede encontrada (o adaptador de rede está sem driver).</p><p>Continue com a configuração limitada e instale os drivers depois.</p>';
  } else if (sc.step === 'user') {
    h += '<div class="win-title">Quem vai usar este dispositivo?</div><input data-moninput="oobe:user" value="' + (sc.user || '') + '" placeholder="Nome da conta local">';
  }
  h += '<div class="btns"><button class="pri" data-mon="oobe:next">' + (sc.step === 'net' ? 'Continuar com configuração limitada' : 'Sim / Avançar') + '</button></div></div></div>';
  return h;
}

function deskHTML(sc) {
  const win = S.os.installed === 'win11';
  const P = S.parts, ri = ramInfo();
  const low = !S.os.drivers;
  const vid = P.gpu ? P.gpu.def.name.replace('Placa de vídeo ', '') : (P.cpu.def.brand === 'AMD' ? 'AMD Radeon Graphics (integrado)' : 'Intel UHD Graphics');
  let h = '<div class="scr-desk ' + (win ? 'w' : 'u') + (low ? ' lowres' : '') + '">';
  h += '<div class="icons">';
  if (win) {
    h += '<button data-mon="desk:open:devmgr">🖥️<br>Gerenciador de<br>Dispositivos</button>';
    h += '<button data-mon="desk:open:update">🔄<br>Windows<br>Update</button>';
  } else {
    h += '<button data-mon="desk:open:devmgr">⚙️<br>Drivers<br>adicionais</button>';
  }
  h += '<button data-mon="desk:open:info">ℹ️<br>Sobre este<br>computador</button></div>';
  if (low) h += '<div class="res-note">Resolução 1024×768 (driver de vídeo básico)</div>';
  if (sc.win === 'devmgr') {
    const it = (ok, t) => '<li class="' + (ok ? '' : 'warnI') + '">' + (ok ? '✔ ' : '⚠ ') + t + '</li>';
    h += '<div class="dwin"><div class="dwt">' + (win ? 'Gerenciador de Dispositivos' : 'Software e atualizações – Drivers adicionais') + '<button data-mon="desk:close">✕</button></div><ul>';
    if (win) {
      h += it(true, 'Processadores: ' + P.cpu.def.name);
      h += it(S.os.drivers, 'Adaptadores de vídeo: ' + (S.os.drivers ? vid : 'Adaptador de Vídeo Básico da Microsoft'));
      h += it(S.os.drivers, 'Adaptadores de rede: ' + (S.os.drivers ? 'Controlador Ethernet 2.5 GbE' : 'Controlador Ethernet (sem driver)'));
      h += it(S.os.drivers, 'Dispositivos do sistema: ' + (S.os.drivers ? 'Chipset ' + P.mb.def.name.split(' ')[1] : 'Controlador SM Bus (sem driver)'));
      disks().forEach(d => { h += it(true, 'Unidades de disco: ' + d.name); });
      h += '</ul><div class="btns"><button data-mon="desk:drivers:usb">Instalar drivers do pendrive do fabricante</button></div>';
    } else {
      h += it(true, 'Rede e chipset: drivers do kernel Linux (já incluídos)');
      h += it(S.os.drivers || !P.gpu, 'Vídeo: ' + (P.gpu ? (S.os.drivers ? 'Driver NVIDIA proprietário (testado)' : 'nouveau – driver aberto genérico') : vid));
      h += '</ul><div class="btns"><button data-mon="desk:drivers:online">' + (P.gpu ? 'Usar driver NVIDIA proprietário e aplicar' : 'Verificar e aplicar') + '</button></div>';
    }
    if (sc.installing != null) h += '<div class="bar"><i style="width:' + sc.installing + '%"></i></div>';
    h += '</div>';
  }
  if (sc.win === 'update') {
    h += '<div class="dwin"><div class="dwt">Windows Update<button data-mon="desk:close">✕</button></div><p>' + (S.os.drivers ? 'Você está atualizado.' : 'Não foi possível verificar atualizações: sem conexão com a internet.') + '</p><div class="btns"><button data-mon="desk:drivers:online">Verificar atualizações</button></div></div>';
  }
  if (sc.win === 'info') {
    h += '<div class="dwin"><div class="dwt">Sobre este computador<button data-mon="desk:close">✕</button></div><ul>';
    h += '<li>Sistema: ' + (win ? 'Windows 11' : 'Ubuntu Linux') + ' • usuário: ' + (S.os.user || '-') + '</li><li>Processador: ' + P.cpu.def.name + '</li>';
    h += '<li>Memória: ' + ri.total + ' GB ' + ri.type + ' @ ' + ri.speed + ' MT/s (' + ri.mode + ')</li><li>Vídeo: ' + vid + '</li>';
    h += '<li>Disco do sistema: ' + (disks().find(d => d.uid === S.os.diskUid) || { name: '-' }).name + '</li><li>Teclado: ' + (S.os.kb || '-') + '</li></ul></div>';
  }
  h += '<div class="taskbar"><span>' + (win ? '⊞ Iniciar' : '◉ Atividades') + '</span><span><button data-mon="desk:restart">Reiniciar</button><button data-mon="desk:off">Desligar</button></span></div></div>';
  return h;
}
