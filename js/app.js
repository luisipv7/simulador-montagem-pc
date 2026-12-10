/* MontaPC Lab – menus, relatório e inicialização */
'use strict';

const Store = {
  get() {
    try {
      return JSON.parse(localStorage.getItem('montapc-lab') || '{}');
    } catch (e) {
      return {};
    }
  },
  set(v) {
    try {
      localStorage.setItem('montapc-lab', JSON.stringify(v));
    } catch (e) {
      /* armazenamento indisponível */
    }
  },
};

const App = {
  menu() {
    Mon.clear();
    S = null;
    UI.monitorOpen = false;
    const st = Store.get();
    const best = st.best || {};
    const card = (id, title, sub, extra) =>
      '<button class="mcard" data-start="' +
      id +
      '"><b>' +
      esc(title) +
      '</b><small>' +
      esc(sub) +
      '</small>' +
      (best[id] != null
        ? '<span class="best">Melhor: ★ ' + best[id] + '</span>'
        : '') +
      (extra || '') +
      '</button>';
    $('#app').innerHTML =
      '<div class="menu"><header><div class="logo">🖥️🔧</div><h1>MontaPC Lab</h1><p>Simulador de montagem e manutenção de computadores • Informática 3</p></header>' +
      '<section class="who"><label>Nome do(a) aluno(a) <input id="nome" value="' +
      esc(st.nome || '') +
      '" placeholder="Seu nome"></label>' +
      '<label>Turma <input id="turma" value="' +
      esc(st.turma || '') +
      '" placeholder="ex.: INF3-A"></label><button id="howto" class="ghost">❓ Como jogar</button></section>' +
      '<a class="arena-link lab3d-link" href="lab3d/index.html">🧊 <b>MontaPC 3D</b> – computador em 3D com uma missão para cada aula (boot, CPU por dentro, câmera térmica, montagem e descarte) →</a>' +
      '<a class="arena-link" href="arena/index.html">🎮 <b>Arena INF3</b> – minijogos para todas as aulas (linha do tempo, golpe ou seguro, cartões binários, quiz em equipes…) →</a>' +
      '<h2>🛠️ Missões de montagem</h2><div class="grid">' +
      MISSIONS.map((m) =>
        card(m.id, m.title, m.level + ' • ' + m.brief.slice(0, 110) + '…'),
      ).join('') +
      '</div>' +
      '<h2>🩺 Assistência técnica – ordens de serviço</h2><p class="muted">Cada ordem de serviço traz um computador com defeito. Observe os sintomas, investigue, corrija e emita o laudo.</p>' +
      '<div class="grid">' +
      CASES.map((c) => card(c.id, c.title, 'Cliente: ' + c.client)).join('') +
      card(
        'random',
        '🎲 Ordem de serviço aleatória',
        'Um defeito sorteado – sem saber qual é!',
      ) +
      '</div>' +
      '<footer>Projeto educacional para a disciplina Informática 3 ETE Mascarenhas. Funciona no navegador, sem instalação, também em Chromebooks e telas de toque.</footer></div>' +
      '<div id="modal" class="modal hidden"></div><div id="toasts"></div>';
    const save = () => {
      const s = Store.get();
      s.nome = $('#nome').value.trim();
      s.turma = $('#turma').value.trim();
      Store.set(s);
    };
    $('#nome').oninput = save;
    $('#turma').oninput = save;
    $('#howto').onclick = () => this.howto();
    document.querySelectorAll('[data-start]').forEach((b) => {
      b.onclick = () => {
        save();
        this.start(b.dataset.start);
      };
    });
  },

  start(id) {
    let mode = 'missao',
      cfg = MISSIONS.find((m) => m.id === id);
    if (!cfg) {
      mode = 'diagnostico';
      cfg =
        id === 'random'
          ? Object.assign({}, CASES[Math.floor(Math.random() * CASES.length)], {
              title: 'OS aleatória – defeito desconhecido',
              randomOf: true,
            })
          : CASES.find((c) => c.id === id);
    }
    newState(mode, cfg);
    UI.mount();
    log(
      mode === 'missao'
        ? 'Missão iniciada: ' +
            cfg.title +
            '. O gabinete está vazio e fechado; as peças estão na bancada.'
        : 'Ordem de serviço recebida. Leia a reclamação do cliente e comece observando os sintomas.',
    );
    UI.render();
    if (!Store.get().sawHowto) this.howto();
  },

  howto() {
    const s = Store.get();
    s.sawHowto = true;
    Store.set(s);
    UI.modal(
      '<h3>❓ Como jogar</h3><ol class="howto">' +
        '<li><b>Segurança primeiro:</b> coloque a <b>pulseira antiestática</b> e retire o <b>cabo de força</b> (clique no plugue, na traseira) antes de abrir o gabinete.</li>' +
        '<li><b>Abrir o gabinete:</b> escolha a <b>Chave Phillips</b> e <b>segure o clique</b> sobre cada parafuso da tampa (traseira, à direita) até soltar. Depois clique na tampa com a <b>Mão</b>.</li>' +
        '<li><b>Montar:</b> arraste as peças da coluna da esquerda até os locais que ficam destacados em verde. Use a chave para apertar os parafusos de cada peça.</li>' +
        '<li><b>Processador:</b> abra a trava do soquete (clique na alavanca), gire o processador com “↻ Girar” até o triângulo ficar no canto inferior esquerdo, solte-o no soquete e feche a trava.</li>' +
        '<li><b>Memórias:</b> depois de soltar o pente no slot, clique nele para pressionar até as travas fecharem.</li>' +
        '<li><b>Cabos:</b> arraste os cabos (coluna da esquerda) até os conectores. O painel frontal abre o manual da placa.</li>' +
        '<li><b>Testar:</b> conecte o cabo de força, o monitor (HDMI) e aperte o <b>botão liga/desliga</b>. Observe os LEDs de diagnóstico, a temperatura e o monitor.</li>' +
        '<li><b>No monitor:</b> use as teclas na tela (DEL = UEFI, F11 = menu de boot) para configurar e instalar o sistema a partir do pendrive.</li>' +
        '<li><b>Ferramentas:</b> pasta térmica (clique no processador), pincel (limpa poeira), multímetro (mede fonte e bateria). Com a Mão, clique em uma peça para inspecionar ou remover.</li>' +
        '</ol><p class="small muted">Cada erro de segurança ou de compatibilidade desconta pontos e aparece no relatório final para o professor.</p><div class="btns"><button class="pri" onclick="UI.closeModal()">Começar</button></div>',
      'wide',
    );
  },

  confirmMenu() {
    UI.modal(
      '<h3>Voltar ao menu?</h3><p>O progresso desta atividade será perdido.</p><div class="btns"><button onclick="UI.closeModal()">Continuar jogando</button><button class="pri" id="goMenu">Ir para o menu</button></div>',
    );
    $('#goMenu').onclick = () => {
      clearInterval(UI.clock);
      this.menu();
    };
  },

  finishPrompt() {
    const items = checklist(),
      pend = items.filter((i) => !i.ok);
    UI.modal(
      '<h3>Finalizar a montagem?</h3>' +
        (pend.length
          ? '<p>Ainda há ' +
            pend.length +
            ' item(ns) pendente(s) no checklist (−20 pts cada):</p><ul>' +
            pend.map((i) => '<li>' + esc(i.t) + '</li>').join('') +
            '</ul>'
          : '<p>Checklist completo. Excelente trabalho!</p>') +
        '<div class="btns"><button onclick="UI.closeModal()">Voltar</button><button class="pri" id="finOk">Finalizar e ver relatório</button></div>',
    );
    $('#finOk').onclick = () => this.finish();
  },

  laudo() {
    const keys = Object.keys(CAUSES);
    UI.modal(
      '<h3>📝 Laudo técnico – ' +
        esc(S.cfg.title) +
        '</h3><p class="small">Qual foi a causa do defeito? Antes de emitir, corrija o problema e teste o PC até a área de trabalho.</p>' +
        '<div class="causes">' +
        keys
          .map(
            (k) =>
              '<label><input type="radio" name="cause" value="' +
              k +
              '"> ' +
              esc(CAUSES[k]) +
              '</label>',
          )
          .join('') +
        '</div>' +
        '<div class="btns"><button onclick="UI.closeModal()">Cancelar</button><button class="pri" id="lOk">Emitir laudo</button></div>',
      'wide',
    );
    $('#lOk').onclick = () => {
      const r = document.querySelector('input[name=cause]:checked');
      if (!r) return UI.toast('Escolha uma causa.', 'warn');
      S.attempts = (S.attempts || 0) + 1;
      if (r.value !== S.cfg.cause) {
        UI.closeModal();
        mistake(
          'laudo',
          'Laudo incorreto: “' +
            CAUSES[r.value] +
            '” não explica os sintomas. Investigue mais.',
          100,
        );
        UI.render();
        return;
      }
      if (defectActive() || !S.flags.desktopAfterFix) {
        UI.closeModal();
        UI.toast(
          'Diagnóstico correto! Agora corrija o defeito e teste: o PC precisa iniciar até a área de trabalho com o resfriamento normal.',
          'warn',
        );
        log(
          'Diagnóstico correto, mas o conserto ainda não foi testado.',
          'warn',
        );
        S.diagOk = true;
        UI.render();
        return;
      }
      S.diagOk = true;
      this.finish();
    };
  },

  finish() {
    Mon.clear();
    UI.closeMonitor();
    S.end = Date.now();
    S.finished = true;
    const items = S.mode === 'missao' ? checklist() : [];
    const pend = items.filter((i) => !i.ok).length;
    let final = S.score - pend * 20;
    if (S.mode === 'diagnostico' && S.attempts === 1) final += 50;
    final = Math.max(0, Math.min(1050, final));
    S.final = final;
    const st = Store.get();
    st.best = st.best || {};
    const key = S.cfg.randomOf ? 'random' : S.cfg.id;
    if (st.best[key] == null || final > st.best[key]) st.best[key] = final;
    Store.set(st);
    this.report(items);
  },

  report(items) {
    const st = Store.get();
    const now = new Date().toLocaleString('pt-BR');
    let h =
      '<div id="report"><h2>Relatório – MontaPC Lab</h2>' +
      '<p><b>Aluno(a):</b> ' +
      esc(st.nome || '—') +
      ' &nbsp; <b>Turma:</b> ' +
      esc(st.turma || '—') +
      ' &nbsp; <b>Data:</b> ' +
      now +
      '</p>' +
      '<p><b>Atividade:</b> ' +
      (S.mode === 'missao' ? 'Missão – ' : 'Assistência técnica – ') +
      esc(S.cfg.title) +
      '</p>' +
      '<div class="kpis"><div><b>★ ' +
      S.final +
      '</b><small>pontuação</small></div><div><b>' +
      fmtTime(elapsed()) +
      '</b><small>tempo</small></div><div><b>' +
      S.hints +
      '</b><small>dicas usadas</small></div><div><b>' +
      S.mistakes.reduce((a, m) => a + m.count, 0) +
      '</b><small>erros</small></div></div>';
    if (S.mode === 'missao')
      h +=
        '<h3>Checklist</h3><ul class="check">' +
        items
          .map(
            (i) =>
              '<li class="' +
              (i.ok ? 'ok' : '') +
              '">' +
              (i.ok ? '✔' : '✘') +
              ' ' +
              esc(i.t) +
              '</li>',
          )
          .join('') +
        '</ul>';
    else
      h +=
        '<h3>Laudo</h3><p>Causa: <b>' +
        esc(CAUSES[S.cfg.cause]) +
        '</b> • laudo correto na ' +
        S.attempts +
        'ª tentativa' +
        (S.attempts === 1 ? ' (+50 pts)' : '') +
        '.</p><p class="small">Reclamação do cliente: “' +
        esc(S.cfg.complaint) +
        '”</p>';
    h +=
      '<h3>Erros e alertas</h3>' +
      (S.mistakes.length
        ? '<ul>' +
          S.mistakes
            .map(
              (m) =>
                '<li>' +
                esc(m.msg) +
                (m.count > 1 ? ' <b>(' + m.count + 'x)</b>' : '') +
                '</li>',
            )
            .join('') +
          '</ul>'
        : '<p>Nenhum erro registrado. 👏</p>');
    if (S.scrap.length)
      h +=
        '<h3>Peças separadas para descarte</h3><ul>' +
        S.scrap.map((s) => '<li>' + esc(s) + '</li>').join('') +
        '</ul>';
    h +=
      '</div><div class="btns noprint"><button onclick="window.print()">🖨️ Imprimir / salvar PDF</button><button id="again">↻ Jogar de novo</button><button class="pri" id="toMenu">Menu</button></div>';
    UI.modal(h, 'wide report');
    $('#again').onclick = () => {
      UI.closeModal();
      clearInterval(UI.clock);
      this.start(S.cfg.randomOf ? 'random' : S.cfg.id);
    };
    $('#toMenu').onclick = () => {
      UI.closeModal();
      clearInterval(UI.clock);
      this.menu();
    };
  },
};

document.addEventListener('keydown', (e) => {
  if (!S || !UI.monitorOpen) return;
  if (
    e.target &&
    (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') &&
    e.key !== 'Enter'
  )
    return;
  const map = {
    Delete: 'DEL',
    F1: 'F1',
    F10: 'F10',
    F11: 'F11',
    Escape: 'ESC',
    Enter: 'ENTER',
  };
  const k = map[e.key];
  if (!k) return;
  e.preventDefault();
  if (k === 'ESC' && S.scr.name !== 'uefi') {
    UI.closeMonitor();
    return;
  }
  Mon.key(k);
});

window.addEventListener('DOMContentLoaded', () => App.menu());
