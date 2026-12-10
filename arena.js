/* Arena INF3 – motor dos minijogos (classificar, ordenar, pares, quiz, binário) */
'use strict';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get() { try { return JSON.parse(localStorage.getItem('arena-inf3') || '{}'); } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem('arena-inf3', JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
};

const Arena = {
  g: null, id: null, timer: null,

  home() {
    clearInterval(this.timer);
    const st = store.get(), best = st.best || {};
    let h = '<header class="ahead"><div><h1>🎮 Arena INF3</h1><p>Minijogos para cada aula de Informática 3 – no laboratório ou no projetor, em equipes.</p></div>' +
      '<div class="aopts"><label class="sw"><input type="checkbox" id="teams"' + (st.teams ? ' checked' : '') + '> Modo turma (2 equipes no projetor)</label><a class="btn" href="../index.html">🖥️ MontaPC Lab</a></div></header><div class="aulas">';
    AULAS.forEach(a => {
      h += '<section class="aula"><h2><span>Aula ' + a.n + '</span> ' + esc(a.t) + '</h2><div class="jgrid">';
      a.jogos.forEach(id => {
        const j = JOGOS[id];
        h += '<button class="jcard" data-jogo="' + id + '"><span class="ji">' + j.icone + '</span><b>' + esc(j.titulo) + '</b><small>' + this.tipoNome(j.tipo) + (best[id] != null ? ' • recorde ★ ' + best[id] : '') + '</small></button>';
      });
      h += '</div></section>';
    });
    h += '</div><footer>Projeto educacional – ETE Mascarenhas • Os jogos funcionam com mouse, toque ou teclado (1, 2, 3, 4).</footer>';
    $('#app').innerHTML = h;
    $('#teams').onchange = e => { const s = store.get(); s.teams = e.target.checked; store.set(s); };
    document.querySelectorAll('[data-jogo]').forEach(b => { b.onclick = () => this.start(b.dataset.jogo); });
  },
  tipoNome(t) { return { classificar: 'Classificar', ordenar: 'Colocar em ordem', pares: 'Jogo da memória', quiz: 'Quiz', binario: 'Desafio binário', link: 'Simulador' }[t]; },

  start(id) {
    const j = JOGOS[id];
    if (j.tipo === 'link') { location.href = j.href; return; }
    this.id = id;
    const teams = !!store.get().teams;
    this.g = { j, score: 0, ok: 0, err: 0, turn: 0, teams, team: [0, 0], t0: Date.now(), done: false };
    this.frame();
    this['init_' + j.tipo]();
    clearInterval(this.timer);
    this.timer = setInterval(() => { const el = $('#clock'); if (el) el.textContent = '⏱ ' + this.fmt(this.secs()); }, 1000);
  },
  secs() { return Math.floor(((this.g.tEnd || Date.now()) - this.g.t0) / 1000); },
  fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); },

  frame() {
    const j = this.g.j;
    $('#app').innerHTML = '<div class="gwrap"><div class="gtop"><button class="btn ghost" id="back">← Jogos</button><div class="gt">' + j.icone + ' ' + esc(j.titulo) + '</div>' +
      '<div class="gstats"><span id="clock">⏱ 00:00</span><span id="sc"></span></div></div>' +
      (j.instr ? '<p class="instr">' + esc(j.instr) + '</p>' : '') + '<div id="stage" class="stage"></div><div id="fb" class="fb"></div></div>';
    $('#back').onclick = () => this.home();
    this.updScore();
  },
  updScore() {
    const g = this.g;
    $('#sc').innerHTML = g.teams
      ? '<span class="team a ' + (g.turn === 0 ? 'on' : '') + '">Azul ' + g.team[0] + '</span><span class="team b ' + (g.turn === 1 ? 'on' : '') + '">Laranja ' + g.team[1] + '</span>'
      : '★ ' + g.score;
  },
  point(correct, pts) {
    const g = this.g;
    if (correct) { g.ok++; g.score += pts; if (g.teams) g.team[g.turn] += pts; }
    else g.err++;
    if (g.teams) g.turn = 1 - g.turn;
    this.updScore();
  },
  fb(html, kind) { const f = $('#fb'); f.className = 'fb show ' + (kind || ''); f.innerHTML = html; },
  teamLabel() { return this.g.teams ? '<div class="vez ' + (this.g.turn ? 'b' : 'a') + '">Vez da equipe ' + (this.g.turn ? 'Laranja' : 'Azul') + '</div>' : ''; },

  finish(extra) {
    const g = this.g; g.done = true; g.tEnd = Date.now();
    clearInterval(this.timer);
    const st = store.get(); st.best = st.best || {};
    if (!g.teams && (st.best[this.id] == null || g.score > st.best[this.id])) st.best[this.id] = g.score;
    store.set(st);
    const tot = g.ok + g.err, pct = tot ? Math.round(g.ok * 100 / tot) : 100;
    let win = '';
    if (g.teams) win = g.team[0] === g.team[1] ? '🤝 Empate!' : (g.team[0] > g.team[1] ? '🏆 Vitória da equipe Azul!' : '🏆 Vitória da equipe Laranja!');
    $('#stage').innerHTML = '<div class="end"><h2>' + (g.teams ? win : (pct >= 80 ? '🏆 Mandou bem!' : pct >= 50 ? '👍 Bom trabalho!' : '📚 Vale revisar e tentar de novo!')) + '</h2>' +
      '<div class="kp"><div><b>' + (g.teams ? g.team[0] + ' × ' + g.team[1] : '★ ' + g.score) + '</b><small>' + (g.teams ? 'Azul × Laranja' : 'pontos') + '</small></div><div><b>' + pct + '%</b><small>acertos</small></div><div><b>' + this.fmt(this.secs()) + '</b><small>tempo</small></div></div>' +
      (extra || '') + '<div class="row"><button class="btn" id="again">↻ Jogar de novo</button><button class="btn pri" id="home">Outros jogos</button></div></div>';
    $('#fb').className = 'fb';
    $('#again').onclick = () => this.start(this.id);
    $('#home').onclick = () => this.home();
  },

  /* ---------- CLASSIFICAR ---------- */
  init_classificar() {
    const g = this.g;
    g.deck = shuffle(g.j.cartas); g.i = 0; g.miss = [];
    this.draw_classificar();
  },
  draw_classificar() {
    const g = this.g, j = g.j;
    if (g.i >= g.deck.length) {
      return this.finish(g.miss.length ? '<div class="rev"><b>Para revisar:</b><ul>' + g.miss.map(m => '<li>' + esc(m[0]) + ' → <b>' + esc(j.cestos[m[1]]) + '</b>' + (m[2] ? ' – ' + esc(m[2]) : '') + '</li>').join('') + '</ul></div>' : '');
    }
    const c = g.deck[g.i];
    $('#stage').innerHTML = this.teamLabel() + '<div class="prog">' + (g.i + 1) + ' / ' + g.deck.length + '</div><div class="bigcard">' + esc(c[0]) + '</div>' +
      '<div class="bins n' + j.cestos.length + '">' + j.cestos.map((b, k) => '<button class="bin" data-k="' + k + '"><small>' + (k + 1) + '</small>' + esc(b) + '</button>').join('') + '</div>';
    document.querySelectorAll('.bin').forEach(b => { b.onclick = () => this.ans_classificar(+b.dataset.k); });
    this.keys = k => { if (k >= 1 && k <= j.cestos.length && !g.lock) this.ans_classificar(k - 1); };
  },
  ans_classificar(k) {
    const g = this.g, c = g.deck[g.i];
    if (g.lock) return; g.lock = true;
    const ok = k === c[1];
    this.point(ok, 10);
    if (!ok) g.miss.push(c);
    document.querySelectorAll('.bin').forEach(b => { const kk = +b.dataset.k; if (kk === c[1]) b.classList.add('right'); else if (kk === k) b.classList.add('wrong'); b.disabled = true; });
    this.fb((ok ? '✅ Correto!' : '❌ Era <b>' + esc(g.j.cestos[c[1]]) + '</b>.') + (c[2] ? ' ' + esc(c[2]) : '') + ' <button class="btn pri" id="nx">Próximo →</button>', ok ? 'ok' : 'err');
    $('#nx').onclick = () => { g.lock = false; g.i++; $('#fb').className = 'fb'; this.draw_classificar(); };
    $('#nx').focus();
  },

  /* ---------- ORDENAR ---------- */
  init_ordenar() {
    const g = this.g;
    g.correct = g.j.itens.map((it, i) => i);
    do { g.order = shuffle(g.correct); } while (g.order.every((v, i) => v === i));
    g.sel = null; g.tries = 0;
    this.draw_ordenar();
  },
  draw_ordenar(check) {
    const g = this.g, j = g.j;
    let h = this.teamLabel() + '<div class="olabel">▲ ' + esc(j.topo) + '</div><ol class="olist">';
    g.order.forEach((idx, pos) => {
      const it = j.itens[idx];
      const cls = check ? (idx === pos ? 'right' : 'wrong') : (g.sel === pos ? 'sel' : '');
      h += '<li class="oitem ' + cls + '" data-pos="' + pos + '"><span class="onum">' + (pos + 1) + '</span><span class="ot">' + esc(it[0]) + (check && it[1] ? ' <em>(' + esc(it[1]) + ')</em>' : '') + '</span>' +
        '<span class="oarr"><button data-up="' + pos + '" title="Subir">▲</button><button data-dn="' + pos + '" title="Descer">▼</button></span></li>';
    });
    h += '</ol><div class="olabel">▼ ' + esc(j.base) + '</div><div class="row"><button class="btn pri" id="chk">Verificar ordem</button></div>';
    $('#stage').innerHTML = h;
    const swap = (a, b) => { if (b < 0 || b >= g.order.length) return; [g.order[a], g.order[b]] = [g.order[b], g.order[a]]; g.sel = null; $('#fb').className = 'fb'; this.draw_ordenar(); };
    document.querySelectorAll('[data-up]').forEach(b => { b.onclick = e => { e.stopPropagation(); swap(+b.dataset.up, +b.dataset.up - 1); }; });
    document.querySelectorAll('[data-dn]').forEach(b => { b.onclick = e => { e.stopPropagation(); swap(+b.dataset.dn, +b.dataset.dn + 1); }; });
    document.querySelectorAll('.oitem').forEach(li => {
      li.onclick = () => {
        const p = +li.dataset.pos;
        if (g.sel == null) { g.sel = p; this.draw_ordenar(); }
        else if (g.sel === p) { g.sel = null; this.draw_ordenar(); }
        else swap(g.sel, p);
      };
    });
    $('#chk').onclick = () => this.check_ordenar();
    this.keys = null;
  },
  check_ordenar() {
    const g = this.g;
    g.tries++;
    const right = g.order.filter((v, i) => v === i).length, all = right === g.order.length;
    this.draw_ordenar(true);
    if (all) {
      const pts = Math.max(10, 100 - (g.tries - 1) * 20);
      this.point(true, pts);
      this.fb('✅ Ordem perfeita' + (g.tries > 1 ? ' em ' + g.tries + ' tentativas' : ' de primeira') + '! +' + pts + ' pts <button class="btn pri" id="nx">Ver resultado</button>', 'ok');
      $('#nx').onclick = () => this.finish();
    } else {
      this.point(false, 0);
      this.fb('🔎 ' + right + ' de ' + g.order.length + ' na posição certa (verde). Clique em dois itens para trocá-los ou use ▲▼. <button class="btn" id="nx">Continuar ajustando</button>', 'err');
      $('#nx').onclick = () => { $('#fb').className = 'fb'; this.draw_ordenar(); };
    }
  },

  /* ---------- PARES (memória) ---------- */
  init_pares() {
    const g = this.g;
    g.cards = shuffle(g.j.pares.flatMap((p, i) => [{ id: i, t: p[0], k: 'a' }, { id: i, t: p[1], k: 'b' }]));
    g.open = []; g.found = new Set(); g.moves = 0;
    this.draw_pares();
  },
  draw_pares() {
    const g = this.g;
    $('#stage').innerHTML = this.teamLabel() + '<div class="mgrid">' + g.cards.map((c, i) => {
      const up = g.open.includes(i) || g.found.has(c.id);
      return '<button class="mc ' + c.k + (up ? ' up' : '') + (g.found.has(c.id) ? ' found' : '') + '" data-i="' + i + '">' + (up ? esc(c.t) : '?') + '</button>';
    }).join('') + '</div><div class="prog">Jogadas: ' + g.moves + ' • Pares: ' + g.found.size + '/' + g.j.pares.length + '</div>';
    document.querySelectorAll('.mc').forEach(b => { b.onclick = () => this.flip(+b.dataset.i); });
    this.keys = null;
  },
  flip(i) {
    const g = this.g, c = g.cards[i];
    if (g.busy || g.found.has(c.id) || g.open.includes(i)) return;
    g.open.push(i);
    this.draw_pares();
    if (g.open.length === 2) {
      g.moves++;
      const [a, b] = g.open.map(k => g.cards[k]);
      const ok = a.id === b.id;
      g.busy = true;
      setTimeout(() => {
        if (ok) g.found.add(a.id);
        this.point(ok, ok ? 10 : 0);
        g.open = []; g.busy = false;
        this.draw_pares();
        if (g.found.size === g.j.pares.length) {
          const bonus = Math.max(0, (g.j.pares.length * 2 - g.moves) * 5);
          g.score += bonus;
          this.finish('<p class="rev">Jogadas: ' + g.moves + (bonus ? ' • bônus de memória: +' + bonus : '') + '</p>');
        }
      }, ok ? 450 : 1100);
    }
  },

  /* ---------- QUIZ ---------- */
  init_quiz() {
    const g = this.g;
    let qs = shuffle(g.j.q);
    if (g.j.sortear) qs = qs.slice(0, g.j.sortear);
    g.qs = qs; g.i = 0; g.miss = [];
    this.draw_quiz();
  },
  draw_quiz() {
    const g = this.g, j = g.j;
    clearInterval(g.qt);
    if (g.i >= g.qs.length) return this.finish(g.miss.length ? '<div class="rev"><b>Para revisar:</b><ul>' + g.miss.map(q => '<li>' + esc(q[0]) + ' → <b>' + esc(q[1][q[2]]) + '</b></li>').join('') + '</ul></div>' : '');
    const q = g.qs[g.i];
    g.order = shuffle(q[1].map((o, k) => k));
    const T = j.tempo || 20;
    g.left = T; g.lock = false;
    $('#stage').innerHTML = this.teamLabel() + '<div class="prog">Pergunta ' + (g.i + 1) + ' / ' + g.qs.length + '</div><div class="tbar"><i id="tb"></i></div>' +
      '<div class="qq">' + esc(q[0]) + '</div><div class="opts">' + g.order.map((k, n) => '<button class="opt" data-k="' + k + '"><small>' + (n + 1) + '</small>' + esc(q[1][k]) + '</button>').join('') + '</div>';
    document.querySelectorAll('.opt').forEach(b => { b.onclick = () => this.ans_quiz(+b.dataset.k); });
    this.keys = n => { if (n >= 1 && n <= g.order.length && !g.lock) this.ans_quiz(g.order[n - 1]); };
    const tb = $('#tb');
    g.qt = setInterval(() => {
      g.left -= 0.1;
      if (tb) tb.style.width = Math.max(0, g.left / T * 100) + '%';
      if (g.left <= 0) { clearInterval(g.qt); this.ans_quiz(-1); }
    }, 100);
  },
  ans_quiz(k) {
    const g = this.g, q = g.qs[g.i];
    if (g.lock) return; g.lock = true;
    clearInterval(g.qt);
    const ok = k === q[2];
    const pts = ok ? 10 + Math.round(Math.max(0, g.left) / (g.j.tempo || 20) * 10) : 0;
    this.point(ok, pts);
    if (!ok) g.miss.push(q);
    document.querySelectorAll('.opt').forEach(b => { const kk = +b.dataset.k; if (kk === q[2]) b.classList.add('right'); else if (kk === k) b.classList.add('wrong'); b.disabled = true; });
    this.fb((k === -1 ? '⏰ Tempo esgotado! ' : ok ? '✅ Correto! +' + pts + ' ' : '❌ Não foi dessa vez. ') + esc(q[3] || '') + ' <button class="btn pri" id="nx">Próxima →</button>', ok ? 'ok' : 'err');
    $('#nx').onclick = () => { g.i++; $('#fb').className = 'fb'; this.draw_quiz(); };
    $('#nx').focus();
  },

  /* ---------- BINÁRIO ---------- */
  init_binario() {
    const g = this.g;
    g.round = 0; g.rounds = 10;
    this.next_bin();
  },
  next_bin() {
    const g = this.g;
    if (g.round >= g.rounds) return this.finish('<p class="rev">Você converteu ' + g.ok + ' números do decimal para o binário. É exatamente assim que o processador guarda números e letras (tabela ASCII).</p>');
    g.round++;
    g.bits = g.round <= 4 ? 5 : 8;
    const max = 2 ** g.bits - 1;
    if (g.round >= 8) { const ch = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; g.target = ch.charCodeAt(0); g.letter = ch; }
    else { g.target = 1 + Math.floor(Math.random() * max); g.letter = null; }
    g.on = new Array(g.bits).fill(false); g.lock = false;
    this.draw_bin();
  },
  draw_bin() {
    const g = this.g;
    const vals = g.on.map((_, i) => 2 ** (g.bits - 1 - i));
    const sum = vals.reduce((a, v, i) => a + (g.on[i] ? v : 0), 0);
    const dots = v => { let d = ''; const n = Math.min(v, 32); for (let i = 0; i < n; i++) d += '<i></i>'; return d + (v > 32 ? '<em>' + v + '</em>' : ''); };
    $('#stage').innerHTML = this.teamLabel() + '<div class="prog">Rodada ' + g.round + ' / ' + g.rounds + (g.bits === 8 ? ' • 8 bits = 1 byte' : ' • 5 bits') + '</div>' +
      '<div class="target">' + (g.letter ? 'Escreva a letra <b>' + g.letter + '</b> (código ASCII ' + g.target + ')' : 'Forme o número <b>' + g.target + '</b>') + '</div>' +
      '<div class="bcards b' + g.bits + '">' + vals.map((v, i) => '<button class="bc ' + (g.on[i] ? 'on' : '') + '" data-i="' + i + '"><div class="dots">' + (g.on[i] ? dots(v) : '') + '</div><b>' + (g.on[i] ? v : '') + '</b><span>' + (g.on[i] ? '1' : '0') + '</span></button>').join('') + '</div>' +
      '<div class="bsum">Binário: <code>' + g.on.map(b => b ? 1 : 0).join('') + '</code> = <b>' + sum + '</b></div>' +
      '<div class="row"><button class="btn pri" id="ok">Conferir</button><button class="btn" id="skip">Pular</button></div>';
    document.querySelectorAll('.bc').forEach(b => { b.onclick = () => { if (g.lock) return; const i = +b.dataset.i; g.on[i] = !g.on[i]; this.draw_bin(); }; });
    $('#ok').onclick = () => {
      if (g.lock) return;
      const ok = sum === g.target;
      if (!ok) { this.fb('A soma está em ' + sum + '. ' + (sum > g.target ? 'Passou! Desvire algum cartão.' : 'Falta ' + (g.target - sum) + '.'), 'err'); return; }
      g.lock = true;
      this.point(true, g.bits === 8 ? 15 : 10);
      this.fb('✅ ' + g.target + ' em binário é <code>' + g.target.toString(2).padStart(g.bits, '0') + '</code>. <button class="btn pri" id="nx">Próximo →</button>', 'ok');
      $('#nx').onclick = () => { $('#fb').className = 'fb'; this.next_bin(); };
    };
    $('#skip').onclick = () => { if (g.lock) return; this.point(false, 0); this.fb('Resposta: <code>' + g.target.toString(2).padStart(g.bits, '0') + '</code>', 'err'); g.lock = true; setTimeout(() => { $('#fb').className = 'fb'; this.next_bin(); }, 1800); };
    this.keys = null;
  }
};

document.addEventListener('keydown', e => {
  if (!Arena.g || !Arena.keys || Arena.g.done) return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 9) Arena.keys(n);
});
window.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('jogo');
  if (id && JOGOS[id]) Arena.start(id); else Arena.home();
});
