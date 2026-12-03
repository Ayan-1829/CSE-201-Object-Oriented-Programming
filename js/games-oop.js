/* ===================== games-oop.js : one small game per topic (needs core.js, java.js, demos-basics.js) =====================
   Each game is a DEMOS[id] on a "Play: …" slide just before the topic's quiz, and is also listed on games.html.
   Most are quick rounds built by quickGame(): a new question is generated every round, so replays differ.
   Keys used by a game are handled only while the game has focus, and stopped there so the slide keys still work elsewhere. */

/* ---------- shared helpers ---------- */
const gmBtn = (label, fn, cls) => h('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), onclick: fn }, label);
const gmPut = (el, ...kids) => { clear(el); kids.flat(Infinity).forEach((k) => { if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k))); }); return el; };
const gmWin = (title, ...rest) => h('div', { class: 'gm-win' }, h('b', null, title), ' ', ...rest);
const gmCode = (src) => Java.render(src, null, { nums: false });
const ri = (a, b) => a + rnd(b - a + 1);   /* random integer in [a, b] */
function gmKeys(el, map) {
  el.setAttribute('tabindex', '0');
  el.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,select,textarea')) return;
    const f = map[e.key]; if (f) { e.preventDefault(); e.stopPropagation(); f(e); }
  });
}
function gmTimer() {
  let t0 = 0, done = 0;
  return { start() { if (!t0) t0 = Date.now(); }, stop() { if (t0 && !done) done = Date.now(); }, reset() { t0 = 0; done = 0; },
    secs() { return t0 ? Math.round(((done || Date.now()) - t0) / 1000) : 0; } };
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const gmBest = (id) => Store.sub('game-best', id);
function gmSaveBest(id, score, better) {   /* better(a, b): true when a beats b */
  const old = gmBest(id);
  if (old == null || better(score, old)) { Store.setSub('game-best', id, score); return true; }
  return false;
}

/* ---------- quick rounds: one generated question per round ----------
   cfg.make() returns { code, ask, right, wrong: [...], why }; the right answer and up to three wrong ones are shuffled. */
function quickGame(root, id, cfg) {
  const ROUNDS = cfg.rounds || 10, T = gmTimer();
  let n, score, streak, cur, picked;
  const stats = h('div', { class: 'row tight' }), stage = h('div', { class: 'qg' }), foot = h('div');
  function start() { n = 0; score = 0; streak = 0; T.reset(); T.start(); next(); }
  function next() {
    if (n) started = true;
    if (n >= ROUNDS) return finish();
    let q, tries = 0;
    do { q = cfg.make(); tries++; } while (cur && q.code === cur.code && q.ask === cur.ask && tries < 8);
    const seen = new Set([String(q.right)]), wrong = [];
    q.wrong.forEach((w) => { const s = String(w); if (!seen.has(s) && wrong.length < 3) { seen.add(s); wrong.push(s); } });
    cur = q; cur.opts = shuffle([String(q.right)].concat(wrong)); picked = null; n++;
    paint();
  }
  function choose(k) {
    started = true;
    if (picked != null || !cur || k >= cur.opts.length) return;
    picked = k;
    if (cur.opts[k] === String(cur.right)) { score++; streak++; } else streak = 0;
    paint();
  }
  function finish() {
    T.stop(); cur = null; stage.classList.remove('has-code');
    const best = gmBest(id), isNew = gmSaveBest(id, score, (a, b) => a > b);
    put();
    gmPut(stage, gmWin(score === ROUNDS ? 'Perfect round!' : score >= ROUNDS * 0.7 ? 'Well played!' : 'Round over.',
      `${score} of ${ROUNDS} right in ${mmss(T.secs())}.`, isNew && best != null ? ' New best score!' : best != null ? ` Your best: ${Math.max(best, score)} / ${ROUNDS}.` : ''),
      h('p', { class: 'small muted' }, cfg.outro || 'Every round makes new questions, so you can play again.'), foot);
    gmPut(foot, h('div', { class: 'row' }, gmBtn('Play again', start, 'pri')));
  }
  function put() { gmPut(stats, kv('round', `${Math.min(n, ROUNDS)} / ${ROUNDS}`), kv('score', score), kv('streak', streak)); }
  function refocus() { if (!started) return; const a = document.activeElement; if (a === document.body || !a || box.contains(a)) box.focus({ preventScroll: true }); }
  function paint() {
    put();
    const done = picked != null, ok = done && cur.opts[picked] === String(cur.right);
    stage.classList.toggle('has-code', !!cur.code);
    gmPut(stage,
      cur.code ? h('div', { class: 'qg-code' }, gmCode(cur.code)) : null,
      h('div', { class: 'qg-side' },
        h('p', { class: 'qg-ask' }, cur.ask || cfg.ask || 'What does it print?'),
        h('div', { class: 'qg-opts' }, cur.opts.map((o, k) => h('button', {
          type: 'button', class: 'qg-opt' + (cfg.mono === false ? '' : ' mono') + (done && o === String(cur.right) ? ' right' : '') + (done && k === picked && !ok ? ' wrong' : ''),
          disabled: done, onclick: () => choose(k)
        }, h('kbd', null, String(k + 1)), h('span', null, o === '' ? '(nothing)' : o)))),
        foot));
    if (!done) { gmPut(foot, h('p', { class: 'small muted' }, 'Click an answer, or press 1–' + cur.opts.length + '.')); refocus(); return; }
    const nx = gmBtn(n >= ROUNDS ? 'See the score ▶' : 'Next ▶', next, 'pri');
    gmPut(foot, h('div', { class: 'qg-why ' + (ok ? 'is-ok' : 'is-bad') }, h('div', { class: 'qg-verdict' }, ok ? 'Right!' : 'Not quite.'), ' ', h('div', { class: 'qg-because' }, cur.why || '')), h('div', { class: 'row' }, nx));
    refocus();
  }
  const box = demoBox(cfg.title, cfg.sub, stats, stage);
  root.append(box);
  let started = false;
  gmKeys(box, Object.assign({ Enter: () => { if (picked != null || !cur) (cur ? next : start)(); } },
    ...[1, 2, 3, 4].map((d) => ({ [String(d)]: () => choose(d - 1) }))));
  start();
}

/* ================= Topic 1: What Does Java Print? ================= */
DEMOS['java-print'] = (root) => quickGame(root, 'java-print', {
  title: 'What Does Java Print?', sub: 'Integer division, casting, char arithmetic and string joining: say what each line prints.',
  outro: 'Watch the types: int / int stays an int, a char is a number, and once a String joins in, + means “join”.',
  make() {
    const t = rnd(9);
    if (t === 0) { let a, b; do { a = ri(7, 29); b = ri(2, 6); } while (a % b === 0);
      return { code: `int a = ${a}, b = ${b};\nSystem.out.println(a / b);`, right: Math.trunc(a / b), wrong: [javaDouble(a / b), Math.trunc(a / b) + 1, a % b, javaDouble(Math.trunc(a / b))],
        why: `Both are int, so the division is whole-number division: ${a} / ${b} = ${Math.trunc(a / b)} and the remainder is dropped.` }; }
    if (t === 1) { let a, b; do { a = ri(7, 29); b = ri(3, 7); } while (a % b === 0);
      return { code: `int a = ${a}, b = ${b};\nSystem.out.println(a % b);`, right: a % b, wrong: [Math.trunc(a / b), b - (a % b), (a % b) + 1, 0],
        why: `% gives the remainder: ${a} = ${b} × ${Math.trunc(a / b)} + ${a % b}.` }; }
    if (t === 2) { let a, b; do { a = ri(5, 19); b = pick([2, 4, 5, 8]); } while (a % b === 0);
      return { code: `int a = ${a}, b = ${b};\nSystem.out.println(a / (double) b);`, right: javaDouble(a / b), wrong: [Math.trunc(a / b), javaDouble(Math.trunc(a / b)), javaDouble(a / b + 1)],
        why: `The cast makes b a double, so the division is done in double: ${javaDouble(a / b)}.` }; }
    if (t === 3) { const w = ri(2, 19), f = pick([25, 5, 75, 99, 9]), x = `${w}.${f}`;
      return { code: `double x = ${x};\nSystem.out.println((int) x);`, right: w, wrong: [w + 1, x, javaDouble(w)],
        why: `Casting a double to int chops off everything after the point (it does not round): ${w}.` }; }
    if (t === 4) { const c = pick(['A', 'a', 'B', 'C']), k = ri(1, 5);
      return { code: `char c = '${c}';\nSystem.out.println(c + ${k});`, right: c.charCodeAt(0) + k, wrong: [String.fromCharCode(c.charCodeAt(0) + k), c + k, c.charCodeAt(0)],
        why: `A char is a number in arithmetic: '${c}' is ${c.charCodeAt(0)}, so c + ${k} is the int ${c.charCodeAt(0) + k}. Cast with (char) to get a letter back.` }; }
    if (t === 5) { const a = ri(2, 9), b = ri(2, 9);
      return { code: `int a = ${a}, b = ${b};\nSystem.out.println("Sum: " + a + b);`, right: `Sum: ${a}${b}`, wrong: [`Sum: ${a + b}`, `Sum: a + b`, `Sum: ${a} ${b}`],
        why: `+ works left to right. "Sum: " + a is already a String, so b is joined on as text: "Sum: ${a}${b}". Write "Sum: " + (a + b) to add first.` }; }
    if (t === 6) { const a = ri(2, 9), b = ri(2, 9);
      return { code: `int a = ${a}, b = ${b};\nSystem.out.println(a + b + " apples");`, right: `${a + b} apples`, wrong: [`${a}${b} apples`, `a + b apples`, `${a} ${b} apples`],
        why: `Left to right: a + b are both int, so they add to ${a + b} first; only then is " apples" joined.` }; }
    if (t === 7) { const a = ri(2, 9);
      return { code: `int x = ${a};\nint y = x++ + 10;\nSystem.out.println(x + " " + y);`, right: `${a + 1} ${a + 10}`, wrong: [`${a} ${a + 10}`, `${a + 1} ${a + 11}`, `${a} ${a + 11}`],
        why: `x++ gives the old value (${a}) to the sum, then adds 1 to x. So y = ${a} + 10 = ${a + 10} and x = ${a + 1}.` }; }
    const v = ri(128, 140);
    return { code: `int big = ${v};\nbyte b = (byte) big;\nSystem.out.println(b);`, right: v - 256, wrong: [v, 127, -128, 256 - v],
      why: `A byte holds −128 to 127. ${v} does not fit, so it wraps around: ${v} − 256 = ${v - 256}.` };
  }
});

/* ================= Topic 2: Count the Stars ================= */
DEMOS['star-count'] = (root) => quickGame(root, 'star-count', {
  title: 'Count the Stars', sub: 'How many stars does each loop print? Check the start, the condition and the update.',
  ask: 'How many * are printed?', outro: 'Count passes by checking the first value, the last value that still passes the test, and the step.',
  make() {
    const P = 'System.out.print("*");', t = rnd(8);
    let code, count = 0, why;
    if (t === 0) { const s = ri(0, 3), e = ri(5, 11); code = `for (int i = ${s}; i < ${e}; i++)\n    ${P}`; count = e - s; why = `i takes ${s}, ${s + 1}, …, ${e - 1}: that is ${e} − ${s} = ${count} passes (i = ${e} fails the test).`; }
    else if (t === 1) { const s = ri(1, 3), e = ri(5, 11); code = `for (int i = ${s}; i <= ${e}; i++)\n    ${P}`; count = e - s + 1; why = `<= includes the end: i = ${s} … ${e} is ${e} − ${s} + 1 = ${count} passes.`; }
    else if (t === 2) { const s = ri(0, 2), e = ri(9, 20), k = ri(2, 4); code = `for (int i = ${s}; i < ${e}; i += ${k})\n    ${P}`; const v = []; for (let i = s; i < e; i += k) v.push(i); count = v.length; why = `i = ${v.join(', ')}: ${count} passes.`; }
    else if (t === 3) { const e = ri(6, 12), s = ri(0, 2); code = `for (int i = ${e}; i > ${s}; i--)\n    ${P}`; count = e - s; why = `Counting down from ${e} while i > ${s}: i = ${e} … ${s + 1}, ${count} passes.`; }
    else if (t === 4) { const e = pick([10, 20, 30, 50, 64, 70, 100]); code = `int i = 1;\nwhile (i < ${e}) {\n    ${P}\n    i = i * 2;\n}`; const v = []; for (let i = 1; i < e; i *= 2) v.push(i); count = v.length; why = `i doubles: ${v.join(', ')}, then ${v[v.length - 1] * 2} stops the loop. ${count} passes.`; }
    else if (t === 5) { const a = ri(2, 5), b = ri(2, 6); code = `for (int i = 0; i < ${a}; i++)\n    for (int j = 0; j < ${b}; j++)\n        ${P}`; count = a * b; why = `The inner loop runs ${b} times for each of the ${a} outer passes: ${a} × ${b} = ${count}.`; }
    else if (t === 6) { const a = ri(3, 6); code = `for (int i = 1; i <= ${a}; i++)\n    for (int j = 1; j <= i; j++)\n        ${P}`; count = a * (a + 1) / 2; why = `Row i prints i stars: ${range(a).map((x) => x + 1).join(' + ')} = ${count}.`; }
    else { const s = ri(8, 15), e = ri(2, 6); code = `int i = ${s};\ndo {\n    ${P}\n    i++;\n} while (i < ${e});`; count = 1; why = `A do-while runs its body once before testing. i < ${e} is false right away, so it stops after 1 star.`; }
    const wrong = [count + 1, count - 1, count + 2, count === 1 ? 0 : count * 2].filter((x) => x >= 0);
    return { code, right: count, wrong, why };
  }
});

/* ================= Topic 3: Find the Hidden Number (binary search) ================= */
DEMOS['hidden-number'] = (root) => {
  let N = 15, arr, target, open, probes, lo, hi, done;
  const T = gmTimer(), stats = h('div', { class: 'row tight' }), board = h('div', { class: 'hs-board' }), out = h('div');
  function reset() {
    const pool = shuffle(range(98).map((i) => i + 1)).slice(0, N).sort((a, b) => a - b);
    arr = pool; target = pick(arr); open = new Map(); probes = 0; lo = 0; hi = N - 1; done = false; T.reset(); paint();
  }
  const bestFor = () => Math.ceil(Math.log2(N + 1));
  function probe(i) {
    if (done || open.has(i) || i < lo || i > hi) return;
    T.start(); probes++;
    const v = arr[i];
    if (v === target) { open.set(i, 'hit'); done = true; T.stop(); gmSaveBest('hidden-number-' + N, probes, (a, b) => a < b); }
    else if (v < target) { open.set(i, 'lo'); lo = i + 1; }
    else { open.set(i, 'hi'); hi = i - 1; }
    paint();
  }
  function paint() {
    gmPut(stats, kv('looking for', target), kv('cards opened', probes), kv('binary search needs at most', bestFor()));
    gmPut(board, arr.map((v, i) => {
      const st = open.get(i), gone = !st && (i < lo || i > hi);
      return h('button', { type: 'button', class: 'hs-card' + (st ? ' ' + st : '') + (gone ? ' out' : ''), disabled: !!st || gone || done, onclick: () => probe(i),
        'aria-label': st ? `Card ${i}: ${v}` : `Card ${i}, face down` },
      h('small', null, '[' + i + ']'), h('b', null, st || gone || done ? String(v) : '?'), st === 'lo' ? h('i', null, 'too small →') : st === 'hi' ? h('i', null, '← too big') : null);
    }));
    if (done) {
      const lin = arr.indexOf(target) + 1, best = bestFor();
      gmPut(out, gmWin(probes <= best ? 'Found it like binary search!' : 'Found it!',
        `${probes} card${probes > 1 ? 's' : ''} opened. Binary search never needs more than ${best} for ${N} sorted cards; checking from the left would have opened ${lin}.`),
      h('p', { class: 'small muted' }, 'The trick: always open the middle card of the cards still in play. Each wrong card throws away half of them.'));
    } else gmPut(out, h('p', { class: 'small muted' }, `The cards are sorted from small to large. Open a card: if it is not ${target}, every card on the wrong side of it is ruled out (greyed).`));
  }
  const lvl = seg([{ v: 15, l: '15 cards' }, { v: 31, l: '31 cards' }], N, (v) => { N = v; reset(); });
  root.append(demoBox('Find the Hidden Number', 'A sorted array hides its numbers face down. Find the target by opening as few cards as you can.',
    h('div', { class: 'row' }, lvl.el, gmBtn('New game', reset)), stats, board, out));
  reset();
};

/* ================= Topic 4: Reference Puzzle ================= */
DEMOS['ref-puzzle'] = (root) => quickGame(root, 'ref-puzzle', {
  title: 'Reference Puzzle', sub: 'A variable of a class type holds a reference (an arrow) to an object, not the object itself. Follow the arrows.',
  outro: '= copies the arrow, not the object. new makes a fresh object, and == asks “same object?”, not “same values?”.',
  make() {
    const CLS = 'class Box {\n    int w;\n    Box(int w) { this.w = w; }\n}\n\n', t = rnd(6), x = ri(1, 9), y = ri(10, 19), z = ri(20, 29);
    if (t === 0) return { code: CLS + `Box a = new Box(${x});\nBox b = a;\nb.w = ${y};\nSystem.out.println(a.w);`, right: y, wrong: [x, 0, x + y],
      why: `b = a copies the reference, so a and b point at the same Box. Changing b.w changes the object a sees: ${y}.` };
    if (t === 1) return { code: CLS + `Box a = new Box(${x});\nBox b = new Box(${x});\nSystem.out.println(a == b);`, right: 'false', wrong: ['true', `${x}`],
      why: 'Two new calls make two different objects. == compares references, so it is false even though both hold the same w.' };
    if (t === 2) return { code: CLS + `Box a = new Box(${x});\nBox b = a;\nSystem.out.println(a == b);`, right: 'true', wrong: ['false', `${x}`],
      why: 'b = a makes b point at the very same object, so == is true.' };
    if (t === 3) return { code: CLS + `Box a = new Box(${x});\nBox b = new Box(${y});\na = b;\nb.w = ${z};\nSystem.out.println(a.w);`, right: z, wrong: [x, y, x + z],
      why: `After a = b both point at the second box, so b.w = ${z} is seen through a. (The first box is now garbage.)` };
    if (t === 4) { const k = ri(2, 5);
      return { code: CLS + `static void grow(Box b) { b.w = b.w + ${k}; }\n\nBox a = new Box(${x});\ngrow(a);\nSystem.out.println(a.w);`, right: x + k, wrong: [x, k, x + 2 * k],
        why: `The method gets a copy of the reference, which still points at a’s box, so the change sticks: ${x} + ${k} = ${x + k}.` }; }
    return { code: CLS + `static void reset(Box b) { b = new Box(0); }\n\nBox a = new Box(${x});\nreset(a);\nSystem.out.println(a.w);`, right: x, wrong: [0, 'null', x + 1],
      why: `Inside reset, b is only a copy of the reference. Pointing that copy at a new Box does not change a, so a.w is still ${x}.` };
  }
});

/* ================= Topic 5: Tower of Hanoi (recursion) ================= */
DEMOS['hanoi'] = (root) => {
  let n = 3, pegs, sel = null, moves = 0, timer = null, msg = '';
  const T = gmTimer(), board = h('div', { class: 'hn-board' }), stats = h('div', { class: 'row tight' }), out = h('div');
  function reset() { stopAuto(); pegs = [range(n).map((i) => n - i), [], []]; sel = null; moves = 0; msg = ''; T.reset(); paint(); }
  const won = () => pegs[2].length === n;
  function tap(p) {
    if (won() || timer) return;
    if (sel === null) { if (pegs[p].length) sel = p; msg = ''; }
    else if (sel === p) sel = null;
    else {
      const d = pegs[sel][pegs[sel].length - 1], top = pegs[p][pegs[p].length - 1];
      if (top && top < d) msg = 'A larger disc can never go on a smaller one.';
      else { pegs[p].push(pegs[sel].pop()); moves++; T.start(); msg = ''; if (won()) { T.stop(); gmSaveBest('hanoi-' + n, moves, (a, b) => a < b); } }
      sel = null;
    }
    paint();
  }
  function paint() {
    gmPut(board, pegs.map((st, p) => h('button', { type: 'button', class: 'hn-peg' + (sel === p ? ' sel' : ''), 'aria-label': 'Peg ' + 'ABC'[p], onclick: () => tap(p) },
      h('i', { class: 'hn-pole' }), h('div', { class: 'hn-stack' }, st.map((d, i) => h('span', { class: 'hn-disc d' + d + (sel === p && i === st.length - 1 ? ' up' : ''), style: { width: (28 + d * (64 / n)) + '%' } }, String(d)))),
      h('b', { class: 'hn-name' }, 'ABC'[p]))));
    const min = 2 ** n - 1;
    gmPut(stats, kv('moves', moves), kv('fewest possible', min), kv('time', mmss(T.secs())));
    gmPut(out, won() ? gmWin(moves === min ? 'Perfect: the fewest moves!' : 'Solved!', `${moves} moves (best ${min}). The recursive method below moves n discs in 2ⁿ − 1 moves.`)
      : msg ? h('p', { class: 'bad' }, msg) : h('p', { class: 'small muted' }, 'Click a peg to lift its top disc, then click another peg to put it down.'));
  }
  function solve() {   /* the recursive method, played back */
    reset(); const seq = [];
    (function mv(k, a, b, c) { if (!k) return; mv(k - 1, a, c, b); seq.push([a, c]); mv(k - 1, b, a, c); })(n, 0, 1, 2);
    let i = 0; T.start();
    timer = setInterval(() => { if (i >= seq.length) { stopAuto(); T.stop(); paint(); return; } const [a, c] = seq[i++]; pegs[c].push(pegs[a].pop()); moves++; paint(); }, n > 4 ? 250 : 450);
  }
  function stopAuto() { if (timer) clearInterval(timer); timer = null; }
  const lvl = seg([3, 4, 5, 6].map((v) => ({ v, l: v + ' discs' })), n, (v) => { n = v; reset(); });
  root.append(demoBox('Tower of Hanoi', 'Move the whole tower from peg A to peg C. Move one disc at a time, and never put a larger disc on a smaller one.',
    h('div', { class: 'row' }, lvl.el, gmBtn('Start again', reset), gmBtn('Show the recursive solution', solve)), stats, board, out,
    h('details', { class: 'hn-code' }, h('summary', null, 'The recursive method'), gmCode(
      'static void move(int n, char from, char via, char to) {\n    if (n == 0) return;              // base case: nothing to move\n    move(n - 1, from, to, via);      // 1. park the n−1 smaller discs\n    System.out.println(from + " → " + to);   // 2. move the biggest disc\n    move(n - 1, via, from, to);      // 3. put the smaller discs back on top\n}'))));
  gmKeys(root.querySelector('.demo'), { 1: () => tap(0), 2: () => tap(1), 3: () => tap(2), a: () => tap(0), b: () => tap(1), c: () => tap(2) });
  reset();
  App.timer(() => { if (root.offsetParent && moves && !won() && !timer) gmPut(stats, kv('moves', moves), kv('fewest possible', 2 ** n - 1), kv('time', mmss(T.secs()))); }, 1000);
};

/* ================= Topic 6: Access Granted? ================= */
DEMOS['access-check'] = (root) => {
  const MODS = ['private', '', 'protected', 'public'];
  const PLACES = [
    { k: 0, name: 'the class Item itself', code: 'package shop;\npublic class Item {\n    MOD int price;\n    void show() { System.out.println(price); }\n}' },
    { k: 1, name: 'class Cart in the same package', code: 'package shop;\npublic class Item {\n    MOD int price;\n}\n\npackage shop;\nclass Cart {\n    int total(Item i) { return i.price; }\n}' },
    { k: 2, name: 'subclass Sale in another package', code: 'package shop;\npublic class Item {\n    MOD int price;\n}\n\npackage promo;\nclass Sale extends shop.Item {\n    int half() { return price / 2; }\n}' },
    { k: 3, name: 'class App in another package', code: 'package shop;\npublic class Item {\n    MOD int price;\n}\n\npackage promo;\nclass App {\n    int read(shop.Item i) { return i.price; }\n}' }];
  const RULES = [
    ['class Counter {\n    static int count;\n    static void add() { count++; }\n}', 'Yes', 'A static method can use static fields: both belong to the class.'],
    ['class Counter {\n    int count;\n    static void add() { count++; }\n}', 'No', 'count is an instance field, and a static method has no object (no this) to take it from.'],
    ['class Circle {\n    final double PI = 3.14;\n    void fix() { PI = 3.14159; }\n}', 'No', 'A final variable can be given a value only once.'],
    ['final class Shape { }\nclass Circle extends Shape { }', 'No', 'A final class cannot have subclasses.'],
    ['class Shape {\n    final void draw() { }\n}\nclass Circle extends Shape {\n    void draw() { }\n}', 'No', 'A final method cannot be overridden.'],
    ['class Student {\n    private int id;\n    int getId() { return id; }\n}', 'Yes', 'private fields are open to the class’s own methods; a getter is the usual way to share them.'],
    ['class Counter {\n    static int count;\n    Counter() { count++; }\n}', 'Yes', 'Every constructor call adds 1 to the one shared count: a classic object counter.']];
  quickGame(root, 'access-check', {
    title: 'Access Granted?', sub: 'Can this code reach the field, and does it compile? Decide with the access rules and the static and final rules.',
    mono: false, outro: 'private: the class only · (no word): the package · protected: the package + subclasses · public: everyone.',
    make() {
      if (rnd(10) < 3) { const [code, right, why] = pick(RULES); return { code, ask: 'Does this compile?', right, wrong: [right === 'Yes' ? 'No' : 'Yes'], why }; }
      const m = rnd(4), p = pick(PLACES), ok = p.k <= m, mod = MODS[m];
      const word = mod || '(no modifier)';
      const WHO = ['only inside Item itself', 'inside the package shop', 'inside shop and in subclasses anywhere', 'everywhere'];
      return { code: p.code.replace('MOD ', mod ? mod + ' ' : ''), ask: `Can ${p.name} use price?`, right: ok ? 'Yes' : 'No', wrong: [ok ? 'No' : 'Yes'],
        why: `${word === '(no modifier)' ? 'With no modifier' : word[0].toUpperCase() + word.slice(1)}, price can be used ${WHO[m]}.` };
    }
  });
};

/* ================= Topic 7: Constructor Chain ================= */
DEMOS['ctor-chain'] = (root) => {
  const FAM = [['Vehicle', 'Car', 'SportsCar'], ['Animal', 'Dog', 'Puppy'], ['Person', 'Student', 'Monitor'], ['Shape', 'Polygon', 'Rectangle'], ['Account', 'Savings', 'Junior']];
  const PAIRS = [['Car', 'Vehicle', 1], ['Car', 'Engine', 0], ['Student', 'Person', 1], ['Library', 'Book', 0], ['Square', 'Shape', 1], ['Laptop', 'Battery', 0],
    ['Teacher', 'Employee', 1], ['House', 'Room', 0], ['Dog', 'Animal', 1], ['Order', 'Customer', 0], ['Circle', 'Shape', 1], ['Phone', 'Camera', 0]];
  quickGame(root, 'ctor-chain', {
    title: 'Constructor Chain', sub: 'Who runs first when an object of a subclass is built? And should a class extend another, or just hold one?',
    outro: 'A constructor always calls its parent’s constructor first (super()), so they finish top-down. Extend only when “X is a Y” is true.',
    make() {
      const t = rnd(3);
      if (t === 0) {
        const f = pick(FAM), d = ri(2, 3), cls = f.slice(0, d), L = cls.map((c) => c[0]);
        const code = cls.map((c, i) => `class ${c}${i ? ' extends ' + cls[i - 1] : ''} {\n    ${c}() { System.out.print("${L[i]}"); }\n}`).join('\n') + `\n\nnew ${cls[d - 1]}();`;
        const right = L.join('');
        return { code, right, wrong: [L.slice().reverse().join(''), L[d - 1], L.slice(1).join(''), L.slice(0, -1).join('')],
          why: `new ${cls[d - 1]}() first calls super() up the chain, so ${cls[0]}’s constructor finishes first: ${right}.` };
      }
      if (t === 1) { const [a, b, isa] = pick(PAIRS);
        return { code: null, ask: `${a} and ${b}: which design fits?`, right: isa ? `${a} extends ${b}` : `${a} has a ${b} field`, wrong: [isa ? `${a} has a ${b} field` : `${a} extends ${b}`],
          why: isa ? `A ${a} is a ${b}, so inheritance fits.` : `A ${a} is not a ${b}; it has one. Use a field (composition).` }; }
      const k = ri(1, 9), base = ri(1, 9);
      return { code: `class A {\n    int f() { return ${base}; }\n}\nclass B extends A {\n    int f() { return super.f() + ${k}; }\n}\n\nSystem.out.println(new B().f());`, right: base + k, wrong: [k, base, base + 2 * k],
        why: `B overrides f(), and super.f() runs A’s version (${base}) inside it: ${base} + ${k} = ${base + k}.` };
    }
  });
};

/* ================= Topic 8: Who Speaks? (dynamic dispatch) ================= */
DEMOS['who-speaks'] = (root) => {
  const P = { Animal: null, Dog: 'Animal', Puppy: 'Dog', Cat: 'Animal', Kitten: 'Cat' };
  const SAY = { Animal: '...', Dog: 'Woof', Puppy: 'Yip', Cat: 'Meow' };
  const isA = (c, t) => { for (; c; c = P[c]) if (c === t) return true; return false; };
  const says = (c) => { for (; c; c = P[c]) if (SAY[c]) return SAY[c]; return ''; };
  const HIER = 'class Animal { String sound() { return "..."; } }\nclass Dog extends Animal {\n    String sound() { return "Woof"; }\n    String fetch() { return "Fetch!"; } }\nclass Puppy extends Dog {\n    String sound() { return "Yip"; } }\nclass Cat extends Animal {\n    String sound() { return "Meow"; } }\nclass Kitten extends Cat { }';
  const SPEAK = ['...', 'Woof', 'Yip', 'Meow', 'Compile error', 'ClassCastException'];
  const others = (right, pool) => shuffle(pool.filter((x) => x !== right));
  quickGame(root, 'who-speaks', {
    title: 'Who Speaks?', sub: 'The variable’s type decides what you may call; the object’s real class decides which version runs.',
    outro: 'Compile time checks the declared type. Run time picks the method of the actual object (dynamic dispatch).',
    make() {
      const t = rnd(5), real = pick(Object.keys(P));
      let decl = 'Animal', line, right, why;
      if (t === 0) { decl = pick(Object.keys(P).filter((c) => isA(real, c))); line = 'System.out.print(a.sound());'; right = says(real);
        why = `a is declared ${decl} but points at a ${real}. The ${real} object’s own sound() runs${SAY[real] ? '' : ` (it inherits ${P[real]}’s)`}: ${right}.`; }
      else if (t === 1) { decl = pick(['Dog', 'Cat', 'Puppy']); const r2 = pick(Object.keys(P)); line = 'System.out.print(a.sound());';
        if (isA(r2, decl)) { right = says(r2); why = `${r2} is a ${decl}, so this compiles, and ${r2}’s sound() runs: ${right}.`; }
        else { right = 'Compile error'; why = `A ${r2} is not a ${decl}, so a ${decl} variable cannot hold it.`; }
        return { code: HIER + `\n${decl} a = new ${r2}();\n${line}`, right, wrong: others(right, t === 2 ? SPEAK.concat('Fetch!') : t === 4 ? ['true', 'false', 'Compile error'] : SPEAK), why }; }
      else if (t === 2) { decl = pick(['Animal', 'Dog']); const r2 = decl === 'Dog' ? pick(['Dog', 'Puppy']) : pick(['Dog', 'Puppy', 'Cat']); line = 'System.out.print(a.fetch());';
        right = decl === 'Animal' ? 'Compile error' : 'Fetch!';
        why = decl === 'Animal' ? 'Animal has no fetch() method. The compiler only looks at the declared type, even if the object is a Dog.' : `a is a Dog variable, so fetch() is allowed${r2 === 'Puppy' ? ' (Puppy inherits it)' : ''}: Fetch!`;
        return { code: HIER + `\n${decl} a = new ${r2}();\n${line}`, right, wrong: others(right, t === 2 ? SPEAK.concat('Fetch!') : t === 4 ? ['true', 'false', 'Compile error'] : SPEAK), why }; }
      else if (t === 3) { line = 'System.out.print(((Dog) a).sound());';
        right = isA(real, 'Dog') ? says(real) : 'ClassCastException';
        why = isA(real, 'Dog') ? `The object really is a ${real}, so the cast works and ${real}’s sound() runs: ${right}.` : `The cast compiles (an Animal might be a Dog) but the object is a ${real}, so it fails at run time.`; }
      else { const tgt = pick(['Dog', 'Cat', 'Animal']); line = `System.out.print(a instanceof ${tgt});`; right = String(isA(real, tgt));
        why = `instanceof checks the real object: a ${real} ${right === 'true' ? 'is' : 'is not'} a ${tgt}.`; }
      return { code: HIER + `\n${decl} a = new ${real}();\n${line}`, right, wrong: others(right, t === 2 ? SPEAK.concat('Fetch!') : t === 4 ? ['true', 'false', 'Compile error'] : SPEAK), why };
    }
  });
};

/* ================= Topic 9: Does It Compile? ================= */
DEMOS['compiles'] = (root) => {
  const POOL = [
    ['interface Flyer { void fly(); }\nclass Bird implements Flyer {\n    public void fly() { }\n}', 'Yes', 'Bird implements every method of Flyer, as public.'],
    ['interface Flyer { void fly(); }\nclass Bird implements Flyer { }', 'No', 'A class that implements an interface must implement all its methods (or be declared abstract).'],
    ['interface Flyer { void fly(); }\nabstract class Bird implements Flyer { }', 'Yes', 'An abstract class may leave interface methods for its subclasses.'],
    ['class A { }\nclass B { }\nclass C extends A, B { }', 'No', 'A Java class can extend only one class.'],
    ['interface X { }\ninterface Y { }\nclass C implements X, Y { }', 'Yes', 'A class can implement any number of interfaces.'],
    ['interface Flyer { void fly(); }\n\nFlyer f = new Flyer();', 'No', 'An interface cannot be instantiated with new.'],
    ['interface Config { int MAX = 10; }\n\nConfig.MAX = 20;', 'No', 'Interface fields are public static final: constants that cannot change.'],
    ['interface Greeter {\n    default void hi() { System.out.println("hi"); }\n}\nclass G implements Greeter { }', 'Yes', 'A default method has a body, so G does not have to write it.'],
    ['interface Flyer { void fly(); }\nclass Bird implements Flyer {\n    void fly() { }\n}', 'No', 'Interface methods are public; implementing one without public makes it less visible, which is not allowed.'],
    ['abstract class Shape { abstract double area(); }\n\nShape s = new Shape();', 'No', 'An abstract class cannot be instantiated.'],
    ['abstract class Shape { abstract double area(); }\nclass Sq extends Shape {\n    double area() { return 4; }\n}\n\nShape s = new Sq();', 'Yes', 'Sq fills in area(), and a Shape variable may point at a Sq.'],
    ['interface A { void f(); }\ninterface B extends A { void g(); }', 'Yes', 'An interface can extend another interface.'],
    ['interface Shape {\n    double area() { return 0; }\n}', 'No', 'An ordinary interface method has no body; only default and static methods do.'],
    ['import java.util.ArrayList;\n\nArrayList<String> list = new ArrayList<>();', 'Yes', 'After the import, ArrayList can be used by its short name.'],
    ['package shop;\nclass Item { }\n\npackage app;\nclass Main {\n    shop.Item i = new shop.Item();\n}', 'No', 'Item has no public, so it is visible only inside the package shop.'],
    ['abstract class A {\n    void f() { }\n}', 'Yes', 'An abstract class does not need any abstract methods.'],
    ['class A {\n    abstract void f();\n}', 'No', 'A class with an abstract method must itself be declared abstract.'],
    ['interface Flyer { void fly(); }\nclass Bird implements Flyer {\n    public void fly() { }\n}\n\nFlyer f = new Bird();', 'Yes', 'An interface type can hold any object whose class implements it.']];
  let bag = [];
  quickGame(root, 'compiles', {
    title: 'Does It Compile?', sub: 'Interfaces, abstract classes and packages: decide whether each snippet compiles.', ask: 'Does this compile?', mono: false,
    outro: 'Interfaces: all methods public, fields constant, no new. Classes: one parent, many interfaces. Abstract: no objects of it.',
    make() { if (!bag.length) bag = shuffle(POOL.slice()); const [code, right, why] = bag.pop(); return { code, right, wrong: [right === 'Yes' ? 'No' : 'Yes'], why }; }
  });
};

/* ================= Topic 10: Catch It! ================= */
DEMOS['catch-it'] = (root) => {
  const UP = { Exception: null, RuntimeException: 'Exception', ArithmeticException: 'RuntimeException', NullPointerException: 'RuntimeException',
    IllegalArgumentException: 'RuntimeException', NumberFormatException: 'IllegalArgumentException', IndexOutOfBoundsException: 'RuntimeException',
    ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException', StringIndexOutOfBoundsException: 'IndexOutOfBoundsException' };
  const depth = (c) => { let d = 0; for (; UP[c]; c = UP[c]) d++; return d; };
  const isA = (c, t) => { for (; c; c = UP[c]) if (c === t) return true; return false; };
  const LINES = [['int x = 5 / 0;', 'ArithmeticException'], ['String s = null;\n    s.length();', 'NullPointerException'], ['int n = Integer.parseInt("12a");', 'NumberFormatException'],
    ['int[] a = new int[3];\n    a[3] = 7;', 'ArrayIndexOutOfBoundsException'], ['char c = "java".charAt(9);', 'StringIndexOutOfBoundsException'], ['int x = 10 / 2;', null]];
  quickGame(root, 'catch-it', {
    title: 'Catch It!', sub: 'Something may go wrong in the try block. Which catch block handles it, and what gets printed?',
    outro: 'Java checks the catch blocks from top to bottom and runs the first one whose type matches (the class or a parent). finally always runs.',
    make() {
      const [line, ex] = pick(LINES), fin = rnd(2) === 0;
      const pool = shuffle(Object.keys(UP).filter((c) => c !== 'Exception' || rnd(2)));
      const catches = pool.slice(0, fin ? 2 : ri(2, 3)).sort((a, b) => depth(b) - depth(a));
      const F = fin ? 'F' : '';
      let code = `try {\n    ${line}\n    System.out.print("A");\n}`;
      catches.forEach((c, i) => { code += ` catch (${c} e) {\n    System.out.print("${i + 1}");\n}`; });
      if (fin) code += ' finally {\n    System.out.print("F");\n}';
      const crash = F + (F ? ', then the program crashes' : 'nothing, the program crashes');
      let right, why;
      const k = ex ? catches.findIndex((c) => isA(ex, c)) : -1;
      if (!ex) { right = 'A' + F; why = `Nothing goes wrong, so the try block finishes (A), no catch runs${fin ? ', and finally prints F' : ''}.`; }
      else if (k >= 0) { right = (k + 1) + F; why = `The line throws ${ex}. The first matching catch is ${catches[k]}${catches[k] === ex ? '' : ` (a parent of ${ex})`}, so it prints ${k + 1}${fin ? ', then finally prints F' : ''}. A is skipped.`; }
      else { right = crash; why = `The line throws ${ex}, and none of the catch types is ${ex} or a parent of it${fin ? '. finally still prints F' : ''}; then the exception leaves main and the program crashes.`; }
      const wrong = shuffle(catches.map((c, i) => (i + 1) + F).concat(['A' + F, crash, 'A' + (catches.length ? '1' : '') + F]));
      return { code, right, wrong, why };
    }
  });
};

/* ================= Topic 11: Lost Update (race condition) ================= */
DEMOS['lost-update'] = (root) => {
  const STEPS = ['int r = count;', 'r = r + 1;', 'count = r;'];
  let count, th, sync, log, games = 0, lost = 0;
  const stats = h('div', { class: 'row tight' }), stage = h('div', { class: 'lu-stage' }), out = h('div');
  function reset() { count = 0; th = [{ pc: 0, r: null }, { pc: 0, r: null }]; log = []; paint(); }
  const done = () => th.every((t) => t.pc >= 3);
  function step(i) {
    const t = th[i]; if (t.pc >= 3) return;
    const once = () => {
      if (t.pc === 0) { t.r = count; log.push(`T${i + 1} reads count (${count})`); }
      else if (t.pc === 1) { t.r += 1; log.push(`T${i + 1} adds 1 in its own copy (r = ${t.r})`); }
      else { count = t.r; log.push(`T${i + 1} writes ${t.r} to count`); }
      t.pc++;
    };
    if (sync) { if (th[1 - i].pc > 0 && th[1 - i].pc < 3) return; while (t.pc < 3) once(); } else once();
    if (done()) { games++; if (count < 2) lost++; }
    paint();
  }
  function paint() {
    gmPut(stats, kv('count', count, done() ? (count === 2 ? 'ok' : 'bad') : ''), kv('rounds played', games), kv('updates lost', lost));
    const msgs = h('div', { class: 'lu-logbox' }, h('h4', null, 'What happened'), log.length ? h('ol', { class: 'lu-log small' }, log.map((l) => h('li', null, l))) : h('p', { class: 'small muted' }, 'Nothing yet.'));
    gmPut(stage, th.map((t, i) => {
      const blocked = sync && th[1 - i].pc > 0 && th[1 - i].pc < 3 && t.pc === 0;
      return h('div', { class: 'lu-th' }, h('div', { class: 'lu-head' }, h('h4', null, `Thread T${i + 1}`), kv('its r', t.r == null ? '–' : String(t.r))),
        h('ol', { class: 'lu-steps' + (sync ? ' sync' : '') }, STEPS.map((s, k) => h('li', { class: k < t.pc ? 'did' : k === t.pc ? 'next' : '' }, h('code', null, s)))),
        gmBtn(t.pc >= 3 ? 'Finished' : blocked ? 'Waiting for the lock' : sync ? `Run T${i + 1}’s count++` : `Run T${i + 1}’s next step`, () => step(i), 'pri' + (t.pc >= 3 || blocked ? ' off' : '')));
    }), msgs);
    if (done()) gmPut(out, count === 2
      ? gmWin('count = 2. Correct.', sync ? 'With synchronized, a thread runs all of count++ before the other may start, so no update can be lost.' : 'Now try to break it: let both threads read count before either one writes.')
      : gmWin('count = 1. An update was lost!', 'Both threads read 0, both wrote 1. This is a race condition. Turn on synchronized and try again.'),
    h('div', { class: 'row' }, gmBtn('Play again', reset, 'pri')));
    else gmPut(out, h('p', { class: 'small muted' }, 'count++ is really three steps. You are the scheduler: choose which thread runs next.'));
  }
  const sw = tsw('synchronized', 0, (v) => { sync = !!v; reset(); });
  sync = false;
  root.append(demoBox('Lost Update', 'Two threads each run count++ once on the same shared count, which starts at 0. Can you make the final count wrong?',
    h('div', { class: 'row' }, sw.el, gmBtn('Start again', reset)), stats, stage, out));
  reset();
};

/* ================= Topic 12: String Sprint ================= */
DEMOS['string-sprint'] = (root) => quickGame(root, 'string-sprint', {
  title: 'String Sprint', sub: 'length, charAt, substring, indexOf and friends: what does each call give?',
  outro: 'Indexes start at 0, substring(a, b) stops just before b, and a String never changes: methods return a new one.',
  make() {
    const s = pick(['Bangladesh', 'Dhaka', 'program', 'object', 'banana', 'coffee', 'Java', 'string']), L = s.length, t = rnd(8), pre = `String s = "${s}";\n`;
    if (t === 0) return { code: pre + 'System.out.println(s.length());', right: L, wrong: [L - 1, L + 1, L - 2], why: `"${s}" has ${L} characters.` };
    if (t === 1) { const i = ri(1, L - 2); return { code: pre + `System.out.println(s.charAt(${i}));`, right: s[i], wrong: [s[i - 1], s[i + 1], s[0]], why: `Index 0 is '${s[0]}', so index ${i} is '${s[i]}'.` }; }
    if (t === 2) { const a = ri(1, L - 3), b = ri(a + 1, L - 1);
      return { code: pre + `System.out.println(s.substring(${a}, ${b}));`, right: s.slice(a, b), wrong: [s.slice(a, b + 1), s.slice(a - 1, b), s.slice(a + 1, b + 1), s.slice(a)],
        why: `substring(${a}, ${b}) takes indexes ${a} up to ${b - 1} (${b} is left out): "${s.slice(a, b)}".` }; }
    if (t === 3) { const c = pick([...new Set(s)]), i = s.indexOf(c), j = s.lastIndexOf(c);
      return { code: pre + `System.out.println(s.indexOf('${c}'));`, right: i, wrong: [i + 1, j !== i ? j : i - 1, -1].filter((x) => x >= -1),
        why: `indexOf gives the first position of '${c}', counting from 0: ${i}.` }; }
    if (t === 4) return { code: pre + 's.toUpperCase();\nSystem.out.println(s);', right: s, wrong: [s.toUpperCase(), s.toLowerCase() === s ? s[0].toUpperCase() + s.slice(1) : s.toLowerCase()],
      why: 'Strings are immutable. toUpperCase() returns a new String, but the result is thrown away, so s is unchanged.' };
    if (t === 5) { const a = ri(1, 9), b = ri(1, 9); return rnd(2)
      ? { code: `System.out.println("ab" + ${a} + ${b});`, right: `ab${a}${b}`, wrong: [`ab${a + b}`, `${a + b}ab`], why: `Left to right, "ab" + ${a} is a String, so ${b} is joined as text: "ab${a}${b}".` }
      : { code: `System.out.println(${a} + ${b} + "ab");`, right: `${a + b}ab`, wrong: [`${a}${b}ab`, `ab${a + b}`], why: `Left to right, ${a} + ${b} are both int and add to ${a + b} before "ab" joins.` }; }
    if (t === 6) { const eq = rnd(2);
      return { code: `String a = "${s}";\nString b = new String("${s}");\nSystem.out.println(a${eq ? '.equals(b)' : ' == b'});`, right: eq ? 'true' : 'false', wrong: [eq ? 'false' : 'true'],
        why: eq ? 'equals compares the characters, which are the same.' : '== compares references, and new String makes a different object.' }; }
    const from = pick([...new Set(s)].filter((c) => /[a-z]/.test(c))), to = from === 'o' ? 'a' : 'o';
    return { code: pre + `System.out.println(s.replace('${from}', '${to}'));`, right: s.split(from).join(to), wrong: [s.replace(from, to), s, s.split(from).join('')],
      why: `replace changes every '${from}', not just the first.` };
  }
});

/* ================= every game: How to play, Game mode and key hints ================= */
const GAME_HELP = {
  'java-print': ['Read the code and pick what it prints.', 'Click an answer or press 1–4; Enter goes to the next round.', '10 rounds, new numbers every time. Your best score is saved in this browser.'],
  'star-count': ['Count how many times the loop body runs: that is the number of stars.', 'Check where the loop starts, the last value that still passes the test, and how much it steps.', 'Click an answer or press 1–4; Enter goes on.'],
  'hidden-number': ['The cards hold sorted numbers, face down. Find the number shown at the top.', 'Click a card to open it. If it is too small, everything to its left is ruled out; if too big, everything to its right.', 'Try to need no more cards than binary search: 4 for 15 cards, 5 for 31.'],
  'ref-puzzle': ['Each round shows a small class Box and some lines that use it. Pick what is printed.', 'Draw it on paper: variables are arrows, objects are boxes.', 'Click an answer or press 1–4; Enter goes on.'],
  hanoi: ['Goal: move the whole tower from peg A to peg C.', 'Click a peg to lift its top disc, then click another peg to put it down.', 'Never put a larger disc on a smaller one.', 'The fewest moves for n discs is 2ⁿ − 1. “Show the recursive solution” plays the recursive method.'],
  'access-check': ['Each round asks whether some code may use the field price, or whether a snippet compiles.', 'Answer Yes or No (keys 1 and 2).', 'Remember the order: private < (no word) < protected < public.'],
  'ctor-chain': ['Three kinds of rounds: the order constructors print in, is-a versus has-a, and super calls.', 'Click an answer or press 1–4; Enter goes on.'],
  'who-speaks': ['All rounds use the same five classes, shown at the top of the code.', 'Decide what the last line prints, or whether it fails to compile, or crashes with a ClassCastException.', 'Click an answer or press 1–4; Enter goes on.'],
  compiles: ['Each round is a short snippet about interfaces, abstract classes or packages.', 'Answer Yes if it compiles, No if it does not (keys 1 and 2).', 'The explanation after each answer names the rule.'],
  'catch-it': ['The try block may throw an exception. Pick exactly what is printed.', 'Catch blocks are checked from top to bottom; the first one whose type matches wins.', 'finally (when there is one) always runs.'],
  'lost-update': ['Two threads each want to add 1 to count, so the right answer is 2.', 'count++ is three steps: read, add, write. Click a thread’s button to run its next step.', 'Goal: make count end at 1. Then switch on synchronized and try again.'],
  'string-sprint': ['Pick what each String call gives.', 'Indexes start at 0; substring(a, b) leaves out index b.', 'Click an answer or press 1–4; Enter goes on.']
};
const GAME_NAME = { 'java-print': 'What Does Java Print?', 'star-count': 'Count the Stars', 'hidden-number': 'Find the Hidden Number', 'ref-puzzle': 'Reference Puzzle', hanoi: 'Tower of Hanoi',
  'access-check': 'Access Granted?', 'ctor-chain': 'Constructor Chain', 'who-speaks': 'Who Speaks?', compiles: 'Does It Compile?', 'catch-it': 'Catch It!', 'lost-update': 'Lost Update', 'string-sprint': 'String Sprint' };
const GAME_ICON = { 'java-print': '🖨️', 'star-count': '⭐', 'hidden-number': '🔎', 'ref-puzzle': '📦', hanoi: '🗼', 'access-check': '🔐', 'ctor-chain': '🔗', 'who-speaks': '🐶',
  compiles: '✅', 'catch-it': '🧤', 'lost-update': '🧵', 'string-sprint': '🔤' };
/* the key hints shown at the bottom of the game-mode screen */
const QUICK_KEYS = [['1–4', 'Answer'], ['Enter', 'Next'], ['Esc', 'Exit']];
const GAME_KEYS = { 'access-check': [['1 / 2', 'Yes / No'], ['Enter', 'Next'], ['Esc', 'Exit']], compiles: [['1 / 2', 'Yes / No'], ['Enter', 'Next'], ['Esc', 'Exit']],
  'hidden-number': [['Click', 'Open a card'], ['Esc', 'Exit']], hanoi: [['Click', 'Lift or drop a disc'], ['1 2 3', 'Peg A B C'], ['Esc', 'Exit']], 'lost-update': [['Click', 'Run a thread step'], ['Esc', 'Exit']] };
const gmIsOn = (box) => (document.fullscreenElement || document.webkitFullscreenElement) === box;
function addGameTools(box, id) {
  if (!box || box.querySelector('.gm-tools')) return;
  box.classList.add('gm');
  const title = box.querySelector(':scope > h3'), tag = box.querySelector(':scope > p.sub');
  const help = h('div', { class: 'gm-help', hidden: true, role: 'dialog', 'aria-label': 'How to play' }, h('h4', null, 'How to play'),
    h('ul', null, (GAME_HELP[id] || ['Click and play.']).map((t) => h('li', null, t))), gmBtn('Got it', () => { help.hidden = true; helpBtn.classList.remove('on'); }, 'pri sm'));
  const helpBtn = gmBtn('? How to play', () => { help.hidden = !help.hidden; helpBtn.classList.toggle('on', !help.hidden); }, 'sm');
  /* Game mode = the game box in full screen, drawn as a console screen (class gm-on) */
  const fsBtn = gmBtn('🎮 Game mode', () => {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (box.requestFullscreen || box.webkitRequestFullscreen) (box.requestFullscreen || box.webkitRequestFullscreen).call(box);
  }, 'sm');
  const sync = () => {
    const on = gmIsOn(box) || !!box.closest('.gm-host.pseudo');
    box.classList.toggle('gm-on', on);
    fsBtn.textContent = on ? '✕ Exit game mode' : '🎮 Game mode';
    if (on && box.focus) box.focus({ preventScroll: true });
  };
  box.gmSync = sync;
  document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);
  if (title && GAME_NAME[id]) title.textContent = GAME_NAME[id];
  const bar = h('div', { class: 'gm-bar' }, h('span', { class: 'gm-ico', 'aria-hidden': 'true' }, GAME_ICON[id] || '🎮'),
    h('div', { class: 'gm-id' }, title, tag), h('div', { class: 'gm-tools', role: 'toolbar', 'aria-label': 'Game tools' }, helpBtn, fsBtn));
  const hints = h('div', { class: 'gm-hints', 'aria-hidden': 'true' }, (GAME_KEYS[id] || QUICK_KEYS).map(([k, t]) => h('span', null, h('kbd', null, k), t)));
  if (!box.hasAttribute('tabindex')) box.setAttribute('tabindex', '0');
  box.prepend(bar, help);
  box.append(hints);
}
Object.keys(GAME_NAME).forEach((id) => {
  const make = DEMOS[id]; if (!make) return;
  DEMOS[id] = (root) => { make(root); addGameTools(root.querySelector('.demo'), id); };
});
/* in full screen the slide keys must not change the slide underneath the game */
document.addEventListener('keydown', (e) => {
  const fs = document.fullscreenElement || document.webkitFullscreenElement;
  if (fs && fs.classList && fs.classList.contains('gm') && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ', 'Home', 'End', 'f', 'F', 'm', 'M'].includes(e.key)) e.stopImmediatePropagation();
});
