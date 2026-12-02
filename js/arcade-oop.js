/* ===================== arcade-oop.js : Code Arcade, one per topic (needs core.js, java.js, demos-basics.js, games-oop.js, arcade-data.js) =====================
   <div data-demo="code-arcade" data-topic="N"> (the topic defaults to the page's own). A menu offers three modes on the topic's code:
     out  : Find the output   - read the code, pick what it prints
     fill : Fill the blank    - pick the missing piece so the code prints the target (or reaches the goal)
     bug  : Find the bug      - click the one wrong line (or move with ↑ ↓ and press Enter)
   A round is 5 questions drawn from that mode's bank. Best scores are kept per topic and mode. */
DEMOS['code-arcade'] = (root) => {
  const tn = +(root.getAttribute('data-topic') || (window.OOP_TOPIC && OOP_TOPIC.id) || 1), T = ARCADE[tn];
  if (!T) { root.append(h('p', { class: 'bad' }, 'No Code Arcade for this topic yet.')); return; }
  const ROUNDS = 5;
  const MODES = [
    { id: 'out', icon: '🖨️', name: 'Find the output', line: 'Read the code. What does it print?' },
    { id: 'fill', icon: '✏️', name: 'Fill the blank', line: 'Pick the missing piece of code.' },
    { id: 'bug', icon: '🐞', name: 'Find the bug', line: 'One line is wrong. Find it.' }];
  const Tm = gmTimer();
  let mode = null, list = [], n = 0, score = 0, streak = 0, cur = null, picked = null, sel = null, finished = false, started = false;
  const stats = h('div', { class: 'row tight' }), stage = h('div', { class: 'ca-stage' });
  const box = demoBox('Code Arcade', `Topic ${tn}: ${T.name}. Three ways to practise this topic's code.`, stats, stage);
  root.append(box);
  const bestKey = (m) => `arcade-${tn}-${m}`;
  const modeOf = (id) => MODES.find((m) => m.id === id);
  function refocus() { if (!started) return; const a = document.activeElement; if (a === document.body || !a || box.contains(a)) box.focus({ preventScroll: true }); }

  /* ---------- menu ---------- */
  function menu() {
    mode = null; cur = null; finished = false;
    gmPut(stats);
    gmPut(stage, h('div', { class: 'ca-menu' }, MODES.map((m, k) => {
      const b = gmBest(bestKey(m.id));
      return h('button', { type: 'button', class: 'ca-mode', onclick: () => start(m.id) },
        h('span', { class: 'ca-ico', 'aria-hidden': 'true' }, m.icon), h('b', null, m.name), h('span', null, m.line),
        h('small', null, b == null ? 'Not played yet' : `Best: ${b} / ${Math.min(ROUNDS, T[m.id].length)}`), h('kbd', null, String(k + 1)));
    })));
    refocus();
  }

  /* ---------- a round ---------- */
  function start(m) { started = true; mode = m; list = shuffle(T[m]).slice(0, ROUNDS); n = 0; score = 0; streak = 0; finished = false; Tm.reset(); Tm.start(); next(); }
  function next() {
    if (n >= list.length) return finish();
    cur = list[n++]; picked = null; sel = null;
    if (mode !== 'bug') {
      const right = cur.o != null && mode === 'out' ? cur.o : cur.a, seen = new Set([right]), wrong = [];
      cur.w.forEach((w) => { if (!seen.has(w) && wrong.length < 3) { seen.add(w); wrong.push(w); } });
      cur.right = right; cur.opts = shuffle([right].concat(wrong));
    }
    paint();
  }
  function choose(k) {
    started = true;
    if (!cur || picked != null || finished) return;
    if (mode === 'bug') { if (k < 1 || k > cur.c.split('\n').length) return; picked = k; }
    else { if (k >= cur.opts.length) return; picked = k; }
    if (isRight()) { score++; streak++; } else streak = 0;
    paint();
  }
  const isRight = () => (mode === 'bug' ? picked === cur.l : cur.opts[picked] === cur.right);
  const label = (o) => (o === '' ? '(nothing)' : o);

  /* the code with its blank drawn as a box (the right piece goes in once answered) */
  function gapCode(src, text, cls) {
    const pre = Java.render(src.replace('___', 'GAPXQZ'), null, { nums: false });
    const walk = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      const i = t.data.indexOf('GAPXQZ'); if (i < 0) continue;
      const after = t.splitText(i); after.data = after.data.slice(6);
      after.parentNode.insertBefore(h('span', { class: 'ca-gap' + (cls ? ' ' + cls : '') }, text), after);
      break;
    }
    return pre;
  }
  function goal(lead) {
    return h('div', { class: 'ca-goal' }, cur.o != null
      ? [h('p', { class: 'qg-ask' }, lead), h('div', { class: 'console' }, h('div', { class: 'console-h' }, 'Output'), h('pre', { class: 'console-body' }, cur.o))]
      : [h('p', { class: 'qg-ask' }, 'Goal: ' + cur.g)]);
  }
  function paint() {
    gmPut(stats, kv('mode', modeOf(mode).name), kv('round', `${n} / ${list.length}`), kv('score', score), kv('streak', streak));
    const done = picked != null, ok = done && isRight();
    const foot = h('div');
    if (!done) gmPut(foot, h('p', { class: 'small muted' }, mode === 'bug' ? 'Click the wrong line, or use ↑ ↓ and press Enter.' : 'Click an answer, or press 1–' + cur.opts.length + '.'));
    else gmPut(foot, h('div', { class: 'qg-why ' + (ok ? 'is-ok' : 'is-bad') }, h('div', { class: 'qg-verdict' }, ok ? 'Right!' : 'Not quite.'), ' ', h('div', { class: 'qg-because' }, cur.y || '')),
      mode === 'bug' ? h('div', { class: 'ca-fix' }, h('p', { class: 'small muted' }, `Line ${cur.l}, fixed:`), gmCode(cur.f.trim())) : null,
      h('div', { class: 'row' }, gmBtn(n >= list.length ? 'See the score ▶' : 'Next ▶', next, 'pri')));
    let codeEl, side;
    if (mode === 'bug') {
      codeEl = Java.render(cur.c, null, { nums: true });
      Array.from(codeEl.querySelectorAll('.cl')).forEach((el, i) => {
        const ln = i + 1;
        if (done && ln === cur.l) el.classList.add('ca-right');
        else if (done && ln === picked) el.classList.add('ca-wrong');
        else if (!done && ln === sel) el.classList.add('ca-sel');
        if (!done) el.addEventListener('click', () => choose(ln));
      });
      side = h('div', { class: 'qg-side ca-side' }, goal('It should print:'), h('p', { class: 'qg-ask' }, 'Which line is wrong?'), foot);
    } else {
      codeEl = mode === 'fill' ? gapCode(cur.c, done ? cur.a : '?', done ? 'ok' : '') : gmCode(cur.c);
      side = h('div', { class: 'qg-side ca-side' },
        mode === 'fill' ? goal('Fill the blank so it prints:') : h('p', { class: 'qg-ask' }, 'What does it print?'),
        h('div', { class: 'qg-opts' }, cur.opts.map((o, k) => h('button', {
          type: 'button', class: 'qg-opt mono' + (done && o === cur.right ? ' right' : '') + (done && k === picked && !ok ? ' wrong' : ''),
          disabled: done, onclick: () => choose(k)
        }, h('kbd', null, String(k + 1)), h('span', null, label(o))))),
        foot);
    }
    gmPut(stage, h('div', { class: 'qg has-code' + (mode === 'bug' ? ' ca-bug' + (done ? ' done' : '') : '') }, h('div', { class: 'qg-code' }, codeEl), side));
    refocus();
  }
  function finish() {
    Tm.stop(); finished = true; cur = null;
    const total = list.length, best = gmBest(bestKey(mode)), isNew = gmSaveBest(bestKey(mode), score, (a, b) => a > b);
    gmPut(stats, kv('mode', modeOf(mode).name), kv('score', `${score} / ${total}`), kv('time', mmss(Tm.secs())));
    gmPut(stage, gmWin(score === total ? 'Perfect round!' : score >= total * 0.7 ? 'Well played!' : 'Round over.',
      `${score} of ${total} right in ${mmss(Tm.secs())}.`, isNew && best != null ? ' New best score!' : best != null ? ` Your best: ${Math.max(best, score)} / ${total}.` : ''),
    h('div', { class: 'ca-end' }, gmBtn('Play again', () => start(mode), 'pri'), gmBtn('Choose another mode', menu)));
    refocus();
  }

  /* ---------- keys (only while the game has focus) ---------- */
  const lines = () => (cur ? cur.c.split('\n').length : 0);
  const keymap = {
    Enter: () => {
      if (!mode) return;
      if (finished) return start(mode);
      if (picked != null) return next();
      if (mode === 'bug' && sel) choose(sel);
    },
    ArrowDown: () => { if (mode === 'bug' && cur && picked == null) { sel = sel ? Math.min(lines(), sel + 1) : 1; paint(); } },
    ArrowUp: () => { if (mode === 'bug' && cur && picked == null) { sel = sel ? Math.max(1, sel - 1) : 1; paint(); } }
  };
  [1, 2, 3, 4].forEach((d) => { keymap[String(d)] = () => { if (!mode) { if (d <= 3) start(MODES[d - 1].id); } else if (mode !== 'bug' && cur) choose(d - 1); }; });
  gmKeys(box, keymap);
  /* used by the layout checks: play one given question of a mode */
  box.caOne = (m, i) => { mode = m; list = [T[m][i]]; n = 0; score = 0; streak = 0; finished = false; next(); };

  GAME_NAME['code-arcade'] = 'Code Arcade'; GAME_ICON['code-arcade'] = '🕹️';
  GAME_HELP['code-arcade'] = ['Pick a mode: Find the output, Fill the blank or Find the bug (keys 1–3).',
    'Each round has 5 questions on this topic’s code. Every answer is checked against what Java really does.',
    'Answers: click, or press 1–4. Find the bug: click a line, or move with ↑ ↓ and press Enter.',
    'After each answer you see why, and for bugs the fixed line.'];
  GAME_KEYS['code-arcade'] = [['1–4', 'Choose'], ['↑ ↓', 'Pick a line'], ['Enter', 'Confirm / Next'], ['Esc', 'Exit']];
  addGameTools(box, 'code-arcade');
  menu();
};
