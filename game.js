// $ exit 0: a 60-second command rush. Type real commands; each new one adds a carriage to your train.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const AUD = window.ExitAudio, BANK = window.BANK, EXPRESS = window.EXPRESS, FORMS = window.FORMS, ALIAS = window.ALIAS, PLUGIN = window.PLUGIN;
  const ADMIN = new Set(window.ADMIN), BUILTINS = new Set(window.BUILTINS), HELP_FLAG = new Set(window.HELP_FLAG);
  const ROUND = 60000, CAP = 120000, BONUS = 10000, COMBO_GAP = 5000, HOT_EVERY = 20000, NROWS = 7, WHY_GUARD = 1200;
  // Points: everyday Linux tools 50, RHEL admin tools 100, container / OpenShift / Ansible CLIs 150; the common form adds 100.
  const FORM_BONUS = 100;
  const baseOf = (n) => BANK[n][0] !== 'lin' ? 150 : ADMIN.has(n) ? 100 : 50;
  // The commands the title card shows as examples: their forms are on screen, so they earn no form bonus.
  const TITLE_SHOWN = ['pwd', 'podman', 'ansible-playbook', 'ls', 'oc', 'systemctl'];
  const START_TGT = { lin: 5, con: 2, ocp: 2, ans: 2 }, STEP = { lin: 5, con: 2, ocp: 2, ans: 2 };
  const LINES = ['lin', 'con', 'ocp', 'ans'];
  const LINE_NAME = { lin: 'LINUX', con: 'CONTAINERS', ocp: 'OPENSHIFT', ans: 'ANSIBLE' };
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';
  const HINT = '<b>Enter</b> send &nbsp; <b>Esc</b> pause';
  // Learn mode: each train shows its commands and what they do, then leaves; you rebuild it by naming the command for each job.
  const TRAINS = [
    { name: 'Linux basics', cmds: ['ls', 'cd', 'pwd', 'cp', 'mv', 'mkdir', 'rm'] },
    { name: 'Reading files', cmds: ['cat', 'less', 'grep', 'find', 'tail', 'chmod', 'chown'] },
    { name: 'Running a host', cmds: ['systemctl', 'journalctl', 'dnf', 'ps', 'kill', 'df', 'ssh'] },
    { name: 'More Linux', cmds: ['tar', 'curl', 'git', 'useradd', 'passwd', 'hostnamectl', 'ip'] },
    { name: 'Containers and OpenShift', cmds: ['podman', 'skopeo', 'buildah', 'toolbox', 'oc', 'kubectl', 'helm'] },
    { name: 'Ansible', cmds: ['ansible', 'ansible-playbook', 'ansible-vault', 'ansible-galaxy', 'ansible-doc', 'ansible-lint', 'ansible-navigator'] },
    { name: 'RHEL admin', cmds: ['firewall-cmd', 'nmcli', 'subscription-manager', 'semanage', 'restorecon', 'sos', 'timedatectl'] },
    { name: 'Deep cuts', cmds: ['roxctl', 'oc-mirror', 'leapp', 'opm', 'kn', 'crictl', 'insights-client'] }
  ];
  // after trains 2, 4 and 6 a connecting train reviews earlier commands, with no study time (spaced review)
  const SEQ = [];
  TRAINS.forEach((t, i) => { SEQ.push(t); if (i === 1 || i === 3 || i === 5) SEQ.push({ name: 'Connecting train', review: true, cmds: [] }); });
  const REVIEW_N = 5;
  const trainNo = (k) => SEQ.slice(0, k + 1).filter((t) => !t.review).length;
  const STUDY_MS = 45000, LEARN_PTS = [100, 50, 25], LEARN_WRONG = 25; // first try, after one wrong pick, second try
  // the sentence a learn train shows for a command and then asks about: its Express job if it has one, else its one-liner
  const jobOf = (n) => { const e = EXPRESS.find((x) => !x.need && x.a[0] === n); const d = BANK[n][1]; return e ? e.c : d[0].toUpperCase() + d.slice(1) + '.'; };

  // ---------- settings ----------
  // storage can throw (blocked cookies, some private modes): the game must still start, it just won't remember
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, String(v)); } catch { /* not saved */ } } };
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.dataset.theme = store.get('exit0.theme') === 'light' ? 'light' : 'dark';
  const savedMotion = store.get('exit0.motion');
  root.dataset.motion = savedMotion === 'on' || savedMotion === 'off' ? savedMotion : (prefersReduced ? 'off' : 'on');
  const motion = () => root.dataset.motion === 'on';

  // ---------- state ----------
  let S = fresh();
  function fresh(mode) {
    return { mode: mode || 'expert', train: 0, set: [], queue: [], done: new Map(), cars: new Map(), hist: new Map(), wrong: 0, firstTry: 0, asked: 0, trainsDone: 0, phase: 'title', start: 0, remain: ROUND, score: 0, mult: 1, lastHit: 0, typed: new Set(), list: [],
      counts: { lin: 0, con: 0, ocp: 0, ans: 0 }, hot: pickHot(new Set(), null), hotSince: 0, lastSec: 60, expressHits: 0,
      total: ROUND, tgt: { ...START_TGT }, cleared: { lin: 0, con: 0, ocp: 0, ans: 0 }, bonus: 0, wind: null,
      // learning state: forms used, what was shown (no form bonus then), misses to bring back, misses for the end screen
      forms: 0, prompted: new Set(TITLE_SHOWN), used: new Set(), redo: [], sinceMiss: 9, hotRedo: false, reserved: new Map(),
      tierHits: 0, missed: [], shortMiss: [], typos: [], formDone: new Set() };
  }
  function pickHot(typed, cur) { return pickClue({ typed, used: new Set(), tierHits: 0, formDone: new Set() }, cur); }
  function tierNow(st) { return Math.min(4, 1 + Math.floor(st.tierHits / 2)); } // 0-1 solves: tier 1, 2-3: 2, 4-5: 3, 6+: deep cuts
  function pickClue(st, cur) {
    const ok = (e) => e !== cur && !st.used.has(e) && (e.t === 3 ? !st.formDone.has(e) : !e.a.some((a) => st.typed.has(a)));
    let opts = EXPRESS.filter((e) => e.t === tierNow(st) && ok(e));
    if (!opts.length) opts = EXPRESS.filter((e) => e.t <= tierNow(st) && ok(e)); // never a deep cut early
    if (!opts.length) opts = EXPRESS.filter(ok);
    return opts.length ? opts[Math.floor(Math.random() * opts.length)] : null;
  }

  // ---------- commands, forms and help ----------
  const showForm = (f) => f.replace(/\|[^\s]+/g, '').replace(/[{}]/g, '');
  const primaryForm = (n) => showForm(FORMS[n][0]);
  const helpFor = (n) => n === 'oc-mirror' ? 'oc mirror --help' : BUILTINS.has(n) ? `help ${n}` : HELP_FLAG.has(n) ? `${n} --help` : `man ${n}`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // what was typed: the command (after sudo, aliases and oc plugins) and its words
  function parse(raw) {
    let t = raw.trim().replace(/^\$\s*/, '').split(/\s+/).filter(Boolean);
    if (!t.length) return null;
    t[0] = t[0].toLowerCase();
    if (t[0] === 'sudo' && t.length > 1 && (BANK[t[1].toLowerCase()] || ALIAS[t[1].toLowerCase()])) { t = t.slice(1); t[0] = t[0].toLowerCase(); }
    let name = ALIAS[t[0]] || t[0];
    if (t.length > 1 && PLUGIN[t[0] + ' ' + t[1]]) name = PLUGIN[t[0] + ' ' + t[1]];
    return { name, tokens: t, args: t.slice(1) };
  }
  // a template word is a literal (must be typed) unless it holds a capital, a quote, a slash, a $ or {braces}
  function literals(tmpl, name) {
    const w = tmpl.split(/\s+/), lits = [];
    if (w[0] !== name) lits.push({ first: w[0] });
    for (const tok of w.slice(1)) {
      if (/^--/.test(tok)) lits.push({ alts: tok.split('|').map((a) => a.split('=')[0]) });
      else if (/^-/.test(tok)) lits.push({ alts: tok.split('|') });
      else if (/^[a-z0-9+_][a-z0-9.+_:|-]*$/.test(tok)) lits.push({ alts: tok.split('|') });
    }
    return lits;
  }
  function matchTpl(p, tmpl) {
    const lits = literals(tmpl, p.name);
    if (!lits.length) return false;
    const args = p.tokens.slice(1), words = args.filter((a) => !a.startsWith('-'));
    const letters = new Set();
    args.forEach((a) => { const m = /^-([a-zA-Z]+)/.exec(a); if (m && !a.startsWith('--')) [...m[1]].forEach((c) => letters.add(c)); });
    if (p.name === 'tar' && args[0] && /^[a-zA-Z]+$/.test(args[0])) [...args[0]].forEach((c) => letters.add(c)); // old style: tar xzf
    let wi = 0;
    for (const l of lits) {
      if (l.first) { if (p.tokens[0] !== l.first) return false; continue; }
      const one = (a) => {
        if (a.startsWith('--')) return args.some((x) => x === a || x.startsWith(a + '='));
        if (a.startsWith('-')) return args.includes(a) || (/^-[a-zA-Z]+$/.test(a) && [...a.slice(1)].every((c) => letters.has(c)));
        return null; // a word: checked in order below
      };
      if (l.alts[0].startsWith('-')) { if (!l.alts.some(one)) return false; continue; }
      let found = -1;
      for (let i = wi; i < words.length && found < 0; i++) if (l.alts.includes(words[i])) found = i;
      if (found < 0) return false;
      wi = found + 1;
    }
    return true;
  }
  const matchForm = (p) => (FORMS[p.name] || []).find((f) => matchTpl(p, f)) || null;
  // saved bests must be whole, non-negative numbers; anything else (hand-edited, corrupt) counts as 0
  const savedInt = (k) => { const n = Number(store.get(k)); return Number.isSafeInteger(n) && n >= 0 ? n : 0; };
  const best = () => ({ score: savedInt('exit0.best'), cars: savedInt('exit0.bestCars') });

  // ---------- flaps ----------
  const tileHTML = (ch, cls = '') => `<span class="f ${cls}">${ch === ' ' ? '&nbsp;' : ch}</span>`;
  const flap = (t, n, cls = '') => [...String(t).toUpperCase().padEnd(n, ' ')].map((c) => tileHTML(c, cls)).join('');
  const spins = new Set(); let spinTimer = null, lastClack = 0;
  function spinTiles(container, text) {
    // animate each tile through random letters, settling left to right
    const tiles = [...container.querySelectorAll('.f')], t0 = performance.now();
    tiles.forEach((el, i) => {
      const target = (text[i] || ' ').toUpperCase();
      if (!motion() || target === ' ') { el.innerHTML = target === ' ' ? '&nbsp;' : target; return; }
      spins.add({ el, target, until: t0 + 160 + i * 45 });
    });
    if (!spinTimer && spins.size) spinTimer = setInterval(spinStep, 40);
  }
  function spinStep() {
    const now = performance.now();
    for (const s of spins) {
      if (now >= s.until) { s.el.textContent = s.target; s.el.classList.remove('spin'); spins.delete(s); }
      else { s.el.textContent = CHARS[Math.floor(Math.random() * CHARS.length)]; s.el.classList.add('spin'); }
    }
    if (spins.size && now - lastClack > 55) { AUD.clack(); lastClack = now; }
    if (!spins.size) { clearInterval(spinTimer); spinTimer = null; }
  }

  // ---------- layout ----------
  let L = {};
  function layout() {
    const iw = innerWidth, ih = innerHeight, port = iw / ih < 0.9;
    let W, H, oy = 0, ox = 0;
    if (port) { H = Math.max(1400, Math.round(900 * ih / iw)); W = Math.max(900, Math.round(H * iw / ih)); ox = (W - 900) / 2; }
    else { H = 900; W = Math.round(900 * iw / ih); if (W < 1600) { W = 1600; H = Math.round(1600 * ih / iw); oy = (H - 900) / 2; } ox = (W - 1600) / 2; }
    const st = $('stage'); st.style.width = W + 'px'; st.style.height = H + 'px';
    st.style.transform = `translate(-50%, -50%) scale(${Math.min(iw / W, ih / H)})`;
    const P = port ? {
      board: [20, 330, 860], clock: [24, 20, 270], express: [312, 40, 260], plats: [596, 40, 284],
      console: [20, 1000, 860], hint: [24, 1104], train: [0, 1150, 900, 200], big: [0, 520], cmdN: 13, cols: '92px 1fr 150px 74px', floor: 1290
    } : {
      board: [250, 92, 1100], clock: [1376, 34, 200], express: [36, 70, 196], plats: [36, 330, 196],
      console: [330, 612, 940], hint: [338, 704], train: [0, 728, 1600, 170], big: [0, 220], cmdN: 17, cols: '92px 1fr 190px 110px 150px', floor: 700
    };
    for (const k in P) if (Array.isArray(P[k])) { P[k][0] += ox; P[k][1] += oy; }
    P.floor += port ? 0 : oy;
    P.train[0] = 0; P.train[2] = W;
    P.big[0] = 0;
    const pos = (id, a) => { const e = $(id); e.style.left = a[0] + 'px'; e.style.top = a[1] + 'px'; if (a[2]) e.style.width = a[2] + 'px'; if (a[3]) e.style.height = a[3] + 'px'; };
    ['board', 'express', 'plats', 'console', 'hint', 'big'].forEach((id) => pos(id, P[id]));
    pos('clock', P.clock); $('clock').style.height = (P.clock[2] * 270 / 220) + 'px';
    pos('train', P.train);
    $('big').style.width = W + 'px';
    L = { port, W, H, P };
    $('cols').style.gridTemplateColumns = P.cols;
    $('cols').innerHTML = '<span>AT</span><span>COMMAND</span><span>LINE</span><span style="justify-self:end">PTS</span>' + (port ? '' : '<span>STATUS</span>');
    drawHall(); drawClockFace(); renderRows(false); renderSigns(); drawTrain(false); updateClock();
  }

  // ---------- board rows ----------
  function rowHTML(e, i) {
    const cls = i > 2 ? 'old' : '';
    if (!e) return `<div class="row empty ${cls}" style="grid-template-columns:${L.P.cols}"><span class="flaps at">${flap('', 4)}</span><span class="flaps cmd">${flap('', L.P.cmdN, L.port ? 'sm' : '')}</span><span></span><span></span>${L.port ? '' : '<span></span>'}</div>`;
    const set = e.express ? 'exp' : e.line, label = e.express ? `EXPRESS ×${e.xm}` : LINE_NAME[e.line];
    return `<div class="row ${cls}" style="grid-template-columns:${L.P.cols}"><span class="flaps at">${flap(e.at, 4)}</span><span class="flaps cmd">${flap(i === 0 && e.fresh ? '' : e.name, L.P.cmdN, L.port ? 'sm' : '')}</span>` +
      `<span class="set ${set}">${label}</span><span class="pts">+${e.pts}</span>${L.port ? '' : `<span class="status ${e.express ? 'gold' : ''}">${e.express ? '★ EXPRESS' : e.form ? '✔ FORM' : '✔ EXIT 0'}</span>`}</div>`;
  }
  function learnRowHTML(n) {
    const d = S.done.get(n), line = BANK[n][0], car = S.cars.get(n) || 'wait';
    const st = d ? '✔ DEPARTED' : car === 'side' ? 'ON SIDING' : car === 'lost' ? '✗ MISSED' : 'BOARDING';
    return `<div class="row ${d ? 'boarded' : ''} ${car === 'side' || car === 'lost' ? 'siding' : ''}" style="grid-template-columns:${L.P.cols}"><span class="flaps at">${flap(d ? '✓' : '', 4)}</span><span class="flaps cmd">${flap(n, L.P.cmdN, L.port ? 'sm' : '')}</span>` +
      `<span class="set ${line}">${LINE_NAME[line]}</span><span class="pts">${d ? '+' + d : ''}</span>${L.port ? '' : `<span class="status ${d ? '' : 'gold'}">${st}</span>`}</div>`;
  }
  // the parked train at the bottom: names stay, sentences are blanked; answered carriages leave, misses wait on the siding
  const nameHTML = (n) => esc(n).replace(/-/g, '-<wbr>');
  const chipHTML = (n, cls = '') => `<div class="chip ${cls}" data-n="${esc(n)}" data-l="${BANK[n][0]}"><b>${nameHTML(n)}</b><span class="sent"></span></div>`; // the sentence comes back only as the carriage departs
  function renderStrip(enter) {
    const main = S.set.filter((n) => (S.cars.get(n) || 'wait') === 'wait'), side = S.set.filter((n) => S.cars.get(n) === 'side');
    $('lt-main').innerHTML = main.map((n) => chipHTML(n, enter === n ? 'couple' : '')).join('') + '<div class="chip loco"><b>$ exit 0</b></div>';
    $('lt-siding').innerHTML = side.map((n) => chipHTML(n, enter === n ? 'arrive' : '')).join('');
    $('lt-side').classList.toggle('hidden', !side.length);
  }
  function chipEl(n) { return $('ltrain').querySelector(`.chip[data-n="${CSS.escape(n)}"]`); }
  function animateChip(n, cls, ms, then) {
    const el = chipEl(n);
    if (!el || !motion()) { if (then) then(); return; }
    el.classList.add(cls); setTimeout(() => { if (then) then(); }, ms);
  }
  function renderRows(animateTop) {
    if (S.mode === 'learn') {
      const rows = (S.phase === 'study' ? [] : S.set).map(learnRowHTML);
      while (rows.length < NROWS) rows.push(rowHTML(null, rows.length));
      $('rows').innerHTML = rows.join('');
      return;
    }
    const rows = [];
    for (let i = 0; i < NROWS; i++) rows.push(rowHTML(S.list[S.list.length - 1 - i], i));
    $('rows').innerHTML = rows.join('');
    const top = S.list[S.list.length - 1];
    if (top && top.fresh) {
      const cmd = $('rows').querySelector('.row .cmd');
      if (animateTop) spinTiles(cmd, top.name.slice(0, L.P.cmdN)); else cmd.innerHTML = flap(top.name, L.P.cmdN, L.port ? 'sm' : '');
      top.fresh = false;
    }
  }
  function renderSigns() {
    $('score').innerHTML = flap(String(S.score).padStart(5, '0'), 5);
    LINES.forEach((k) => {
      const base = S.tgt[k] - STEP[k], got = S.counts[k] - base;
      $('n-' + k).innerHTML = flap(String(S.counts[k]).padStart(2, '0'), 2, 'sm');
      $('t-' + k).textContent = '/' + String(S.tgt[k]).padStart(2, '0');
      $('p-' + k).style.width = Math.max(0, Math.min(1, got / STEP[k])) * 100 + '%';
    });
    $('mult').textContent = '×' + S.mult; $('lamp').classList.toggle('on', S.mult > 1);
    renderClue();
  }
  // the express describes a job, never the tool's name; tier 1 and second tries show the answer's length
  // halfway through its time, every clue shows the answer's first letter
  const halfway = () => !!(S.hot && S.phase === 'play' && performance.now() - S.hotSince > HOT_EVERY / 2);
  const clueKey = () => S.hot ? S.hot.c + (S.hotRedo ? '#2' : '') + (halfway() ? '#h' : '') : '';
  function renderClue() {
    if ($('hot').dataset.c === clueKey()) return;
    $('hot').dataset.c = clueKey();
    const c = S.hot, half = halfway();
    $('hot').textContent = c ? c.c : 'Every express is on your train!';
    if (S.mode === 'learn') $('hotlbl').textContent = !c ? 'TRAIN COMPLETE' : S.hotRedo ? 'SECOND TRY' : `WHICH COMMAND? ${Math.min(S.asked, S.set.length)} OF ${S.set.length}`;
    else $('hotlbl').textContent = !c ? 'NEXT EXPRESS' : S.hotRedo ? 'SECOND TRY ×1' : c.t === 4 ? 'DEEP CUT ×5' : `NEXT EXPRESS ×${c.t + 1}`;
    $('hotjob').textContent = !c ? '' : S.mode === 'learn' ? 'Type the command on the train that does this:' : c.need ? 'Type the tool and its common form for this job:' : 'Type the tool for this job:';
    const showLen = c && (c.t === 1 || S.hotRedo) && S.mode !== 'learn', a = c ? c.a[0] : '';
    const word = showLen ? (half ? a[0] : '') + a.slice(half ? 1 : 0).replace(/[^-]/g, '_') : half ? a[0] + '…' : '';
    $('hotlen').textContent = !c ? '' : word + (c.need ? (word ? ' + FORM' : 'NAME + FORM') : '');
    $('hotlen').setAttribute('aria-label', !c ? '' : [showLen ? a.length + ' characters' : '', half ? 'starts with ' + a[0] : '', c.need ? 'name and common form' : ''].filter(Boolean).join(', '));
    $('console').querySelector('.hot').classList.toggle('redo', !!(c && S.hotRedo));
  }

  // ---------- ticker ----------
  function ticker(text, bad) {
    const sp = $('ticker'), box = $('marquee');
    sp.textContent = text.toUpperCase(); sp.className = bad ? 'bad' : '';
    sp.style.removeProperty('--dist');
    requestAnimationFrame(() => {
      const over = sp.scrollWidth - (box.clientWidth - 36);
      if (over > 0 && motion()) { sp.style.setProperty('--dist', -(over + 10) + 'px'); sp.style.setProperty('--dur', Math.max(4, over / 60 + 2) + 's'); sp.classList.add('scroll'); }
    });
    $('live').textContent = text;
  }

  // ---------- clock ----------
  function drawClockFace() {
    let s = `<defs><radialGradient id="cface" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e3ddd0"/></radialGradient></defs>`;
    s += `<line x1="0" y1="-104" x2="0" y2="-160" stroke="#555" stroke-width="5"/>`;
    s += `<circle r="104" fill="#151515"/><circle r="98" fill="url(#cface)" stroke="#000" stroke-width="2"/><path id="cw" fill="#ee0000" opacity=".16"/>`;
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2 - Math.PI / 2, big = i % 5 === 0, r1 = big ? 78 : 84;
      s += `<line x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(Math.sin(a) * r1).toFixed(1)}" x2="${(Math.cos(a) * 92).toFixed(1)}" y2="${(Math.sin(a) * 92).toFixed(1)}" stroke="#151515" stroke-width="${big ? 4 : 1.6}"/>`;
      if (big) s += `<text x="${(Math.cos(a) * 64).toFixed(1)}" y="${(Math.sin(a) * 64 + 5).toFixed(1)}" text-anchor="middle" font-family="Red Hat Display" font-weight="700" font-size="14" fill="#151515">${(60 - i) % 60 || 60}</text>`;
    }
    s += `<text y="-30" text-anchor="middle" font-family="Red Hat Text" font-weight="800" font-size="9" letter-spacing="2" fill="#777">SECONDS LEFT</text>`;
    s += `<text id="cd" y="36" text-anchor="middle" font-family="Red Hat Mono" font-weight="700" font-size="22" fill="#151515">1:00</text>`;
    s += `<g id="ch"><line x1="0" y1="18" x2="0" y2="-86" stroke="#ee0000" stroke-width="3.5" stroke-linecap="round"/><circle cy="-70" r="7" fill="#ee0000"/></g><circle r="6" fill="#ee0000"/><circle r="2.5" fill="#fff"/>`;
    $('clock').innerHTML = s;
  }
  function updateClock() {
    const learn = S.mode === 'learn' && (S.phase === 'play' || S.phase === 'why'), span = learn ? HOT_EVERY : ROUND;
    let left = learn ? Math.max(0, HOT_EVERY - ((S.phase === 'why' ? S.pausedAt : performance.now()) - S.hotSince)) : Math.max(0, S.remain);
    if (S.wind) { const k = (performance.now() - S.wind.t) / 700; if (k >= 1) S.wind = null; else left = Math.max(0, left - S.wind.amt * (1 - k) * (1 - k)); }
    const used = Math.max(0, Math.min(1, (span - left) / span)), a = used * Math.PI * 2;
    $('ch').setAttribute('transform', `rotate(${(used * 360).toFixed(2)})`);
    if (used <= 0) $('cw').setAttribute('d', '');
    else {
      const x = Math.sin(a) * 86, y = -Math.cos(a) * 86, large = used > 0.5 ? 1 : 0;
      $('cw').setAttribute('d', used >= 0.999 ? 'M0 -86 A86 86 0 1 1 -0.1 -86 Z' : `M0 0 L0 -86 A86 86 0 ${large} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z`);
    }
    const sec = Math.ceil(left / 1000);
    $('cd').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    $('cd').setAttribute('fill', sec <= (learn ? 5 : 10) && S.phase === 'play' ? '#ee0000' : '#151515');
  }

  // ---------- hall ----------
  function drawHall() {
    const { W, H, port, P } = L, dark = root.dataset.theme !== 'light', floorY = P.floor;
    let s = `<defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--wall1)"/><stop offset="1" stop-color="var(--wall2)"/></linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--floor1)"/><stop offset="1" stop-color="var(--floor2)"/></linearGradient>
      <linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--winglow)" stop-opacity=".9"/><stop offset="1" stop-color="var(--win)"/></linearGradient>
      <radialGradient id="lampg"><stop offset="0" stop-color="var(--lamp)" stop-opacity=".55"/><stop offset="1" stop-color="var(--lamp)" stop-opacity="0"/></radialGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--beam)"/><stop offset="1" stop-color="var(--beam)" stop-opacity="0"/></linearGradient></defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#wall)"/>`;
    const n = port ? 3 : Math.max(5, Math.round(W / 320)), ww = port ? 210 : 230, gap = (W - n * ww) / (n + 1), top = port ? 120 : floorY - 660, wh = port ? 1100 : 560;
    for (let i = 0; i < n; i++) {
      const x = gap + i * (ww + gap), r = ww / 2;
      s += `<path d="M${x} ${top + wh} V${top + r} A${r} ${r} 0 0 1 ${x + ww} ${top + r} V${top + wh} Z" fill="url(#win)" opacity="${dark ? .55 : .9}"/>`;
      for (let k = 1; k < 4; k++) s += `<line x1="${x + k * ww / 4}" y1="${top + 20}" x2="${x + k * ww / 4}" y2="${top + wh}" stroke="var(--mull)" stroke-width="5"/>`;
      for (let k = 1; k < 7; k++) s += `<line x1="${x}" y1="${top + r + k * (wh - r) / 7}" x2="${x + ww}" y2="${top + r + k * (wh - r) / 7}" stroke="var(--mull)" stroke-width="4"/>`;
      s += `<path d="M${x} ${top + wh} V${top + r} A${r} ${r} 0 0 1 ${x + ww} ${top + r} V${top + wh}" fill="none" stroke="var(--mull)" stroke-width="10"/>`;
      if (dark) for (let k = 0; k < 14; k++) s += `<rect x="${x + 10 + ((k * 53) % (ww - 20))}" y="${top + wh - 30 - ((k * 37) % 160)}" width="4" height="3" fill="#ffd27a" opacity=".55"/>`;
      s += `<polygon points="${x},${top + r} ${x + ww},${top + r} ${x + ww + 260},${floorY + 200} ${x - 60},${floorY + 200}" fill="url(#beam)"/>`;
    }
    for (let i = 0; i <= n; i++) s += `<rect x="${i * (ww + gap) + gap / 2 - 16}" y="0" width="32" height="${floorY}" fill="var(--col)" opacity=".9"/>`;
    s += `<rect y="${floorY}" width="${W}" height="${H - floorY}" fill="url(#floor)"/><rect y="${floorY}" width="${W}" height="6" fill="var(--edge)" opacity=".85"/>`;
    for (let x = 0; x < W; x += 40) s += `<rect x="${x}" y="${floorY + 8}" width="20" height="4" fill="var(--edge)" opacity=".5"/>`;
    const lamps = port ? 3 : Math.round(W / 270);
    for (let i = 0; i < lamps; i++) {
      const x = (i + .5) * W / lamps, y = port ? 300 : Math.max(30, floorY - 670);
      s += `<line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="#000" stroke-width="2" opacity=".6"/><circle cx="${x}" cy="${y + 8}" r="70" fill="url(#lampg)"/><path d="M${x - 16} ${y + 8} Q${x} ${y - 12} ${x + 16} ${y + 8} Z" fill="#111"/><circle cx="${x}" cy="${y + 9}" r="4" fill="var(--lamp)"/>`;
    }
    s += `<ellipse cx="${W / 2}" cy="${floorY + 60}" rx="${W * .38}" ry="40" fill="#ee0000" opacity="${dark ? .12 : .06}"/>`;
    $('hall').setAttribute('viewBox', `0 0 ${W} ${H}`); $('hall').innerHTML = s;
  }

  // ---------- train ----------
  function drawTrain(animate) {
    const W = L.P.train[2], H = L.P.train[3], port = L.port;
    const cs = getComputedStyle(root);
    const col = { lin: '#ee0000', con: cs.getPropertyValue('--con').trim(), ocp: cs.getPropertyValue('--ocp').trim(), ans: '#f0ab00' };
    const cw = port ? 150 : 96, gap = 8, loco = port ? 210 : 170, railY = H - 34, lx = W - 24 - loco, ly = railY - 92;
    const fit = Math.ceil((lx) / (cw + gap)) + 1;
    const cars = S.list.slice(-fit).reverse(); // newest first, right behind the loco
    let s = `<defs><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <pattern id="expg" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#f0ab00"/><rect width="8" height="16" fill="#ffcc17"/></pattern></defs>`;
    for (let k = 0; k < W; k += 22) s += `<rect x="${k}" y="${railY + 10}" width="12" height="8" fill="#3a2a1a" opacity=".8"/>`;
    s += `<rect x="0" y="${railY + 6}" width="${W}" height="4" fill="#9aa3b3"/><rect x="0" y="${railY + 16}" width="${W}" height="3" fill="#6b7280" opacity=".7"/>`;
    let g = '';
    cars.forEach((e, i) => {
      const x = lx - (i + 1) * (cw + gap), cy = railY - 66, fill = e.express ? 'url(#expg)' : col[e.line];
      const dark = e.express || e.line === 'ans';
      g += `<rect x="${x + cw}" y="${cy + 40}" width="${gap}" height="6" fill="#333"/><rect x="${x}" y="${cy}" width="${cw}" height="66" rx="10" fill="${fill}"/><rect x="${x}" y="${cy}" width="${cw}" height="66" rx="10" fill="url(#gl)"/>`;
      g += `<rect x="${x + 8}" y="${cy + 8}" width="${cw - 16}" height="20" rx="4" fill="#0b0b0b" opacity=".85"/>`;
      for (let k = 0; k < 4; k++) g += `<rect x="${(x + 12 + k * (cw - 24) / 4).toFixed(1)}" y="${cy + 11}" width="${((cw - 24) / 4 - 4).toFixed(1)}" height="14" rx="2" fill="#ffe7a8" opacity=".7"/>`;
      const fs = Math.min(port ? 18 : 14, (cw - 12) / (e.name.length * .62));
      g += `<text x="${x + cw / 2}" y="${cy + 51}" text-anchor="middle" font-family="Red Hat Mono" font-weight="700" font-size="${fs.toFixed(1)}" fill="${dark ? '#151515' : '#fff'}">${e.name}</text>`;
      g += `<circle cx="${x + 18}" cy="${railY}" r="9" fill="#151515" stroke="#666" stroke-width="2.5"/><circle cx="${x + cw - 18}" cy="${railY}" r="9" fill="#151515" stroke="#666" stroke-width="2.5"/>`;
    });
    s += `<g id="cars">${g}</g>`;
    const body = `M${lx} ${ly + 92} V${ly + 18} Q${lx} ${ly} ${lx + 18} ${ly} H${lx + loco - 60} Q${lx + loco - 4} ${ly + 8} ${lx + loco} ${ly + 70} V${ly + 92} Z`;
    s += `<path d="${body}" fill="#ee0000"/><path d="${body}" fill="url(#gl)"/>`;
    s += `<path d="M${lx + loco - 64} ${ly + 12} H${lx + loco - 34} Q${lx + loco - 14} ${ly + 22} ${lx + loco - 10} ${ly + 44} H${lx + loco - 64} Z" fill="#151515"/>`;
    s += `<rect x="${lx + 14}" y="${ly + 54}" width="${loco - 30}" height="10" fill="#151515"/><text x="${lx + 22}" y="${ly + 40}" font-family="Red Hat Mono" font-weight="700" font-size="${port ? 24 : 20}" fill="#fff">$ exit 0</text>`;
    s += `<circle cx="${lx + loco - 6}" cy="${ly + 76}" r="6" fill="#fff4c2"/><polygon points="${lx + loco},${ly + 70} ${lx + loco + 120},${ly + 50} ${lx + loco + 120},${ly + 100}" fill="#fff4c2" opacity=".12"/>`;
    [24, 64, loco - 50].forEach((wx) => s += `<circle cx="${lx + wx}" cy="${railY}" r="12" fill="#151515" stroke="#666" stroke-width="3"/>`);
    s += `<g id="pops"></g>`;
    const t = $('train'); t.setAttribute('viewBox', `0 0 ${W} ${H}`); t.innerHTML = s;
    L.trainGeo = { lx, cw, gap, railY };
    if (animate && motion() && cars.length) {
      const c = $('cars'); c.style.transition = 'none'; c.style.transform = `translateX(${cw + gap}px)`;
      c.getBoundingClientRect(); c.style.transition = ''; c.style.transform = 'translateX(0)';
    }
  }
  function popText(text, gold) {
    const { lx, cw, gap, railY } = L.trainGeo;
    const x = lx - gap - cw / 2;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    el.setAttribute('x', x); el.setAttribute('y', railY - 86); el.setAttribute('text-anchor', 'middle');
    el.setAttribute('font-family', 'Red Hat Display'); el.setAttribute('font-weight', '900'); el.setAttribute('font-size', L.port ? 40 : 30);
    el.setAttribute('fill', gold ? '#ffcc17' : '#ffffff'); el.setAttribute('stroke', '#000'); el.setAttribute('stroke-width', '1.5');
    el.textContent = text; if (motion()) el.classList.add('pop');
    $('pops').appendChild(el); setTimeout(() => el.remove(), 950);
  }

  // ---------- input ----------
  function lev(a, b) {
    const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function suggest(w) {
    let bestW = null, bd = 9;
    for (const k in BANK) { const d = lev(w, k); if (d < bd) { bd = d; bestW = k; } }
    return bd <= (w.length <= 4 ? 1 : 2) ? bestW : null;
  }
  function flash(cls) {
    const c = $('console'); c.classList.remove('ok', 'no', 'shake'); c.getBoundingClientRect();
    c.classList.add(cls); if (cls === 'no' && motion()) c.classList.add('shake');
    clearTimeout(flash.t); flash.t = setTimeout(() => c.classList.remove('ok', 'no', 'shake'), 420);
  }
  // a mistake: the why line stays under the command field (and on the board) until the next command scores
  function mistake(text) {
    AUD.miss(); flash('no'); ticker(text, true);
    const h = $('hint'); h.textContent = '✗ ' + text; h.classList.add('why');
    $('fb').textContent = '';
  }
  function clearWhyLine() { const h = $('hint'); if (h.classList.contains('why')) { h.classList.remove('why'); h.innerHTML = HINT; } }
  function submit(raw) {
    const p = parse(raw);
    if (!p || S.phase !== 'play') return;
    const now = performance.now(), w = p.name, hit = BANK[w], c = S.hot;
    if (S.mode === 'learn') return learnSubmit(w, now);
    // the Express: the right tool for the job (and its form, at tier 3)
    if (c && hit && c.a.includes(w) && (!c.need || matchTpl(p, w + ' ' + c.need))) return expressHit(p, now);
    if (!hit) {
      const sg = suggest(w);
      if (sg && S.typos.length < 6) S.typos.push({ typed: w, meant: sg });
      S.mult = 1; renderSigns();
      return mistake(sg ? `${w}: not a command we know. Did you mean ${sg}?` : `${w}: not a command we know (yet)`);
    }
    if (S.reserved.has(w)) return mistake(`Save ${w} for its second try: its Express clue comes back soon.`);
    if (S.typed.has(w)) { AUD.dup(); flash('no'); ticker(`${w} is already on your train. Try another!`, true); $('fb').textContent = ''; return; }
    if (w.length <= 2 && !p.args.length) {
      S.prompted.add(w); if (!S.shortMiss.includes(w)) S.shortMiss.push(w);
      return mistake(`${w} on its own doesn't count: short names need their common form, like ${primaryForm(w)}`);
    }
    const form = matchForm(p), bonus = form && !S.prompted.has(w) && literals(form, w).length ? FORM_BONUS : 0;
    S.mult = S.lastHit && now - S.lastHit < COMBO_GAP ? Math.min(4, S.mult + 1) : 1;
    S.lastHit = now;
    const pts = (baseOf(w) + bonus) * S.mult;
    if (form) S.forms++;
    addCar(w, pts, { form, formShown: !!form && !bonus }, now);
    AUD.hit(S.mult);
    let msg = `${w} · ${hit[1]}`;
    msg += form ? ` · ✓ form ${showForm(form)}${bonus ? ' +' + FORM_BONUS : ' (shown on screen, no bonus)'}` : ` · common form: ${primaryForm(w)}`;
    S.prompted.add(w);
    afterHit(w, pts, false, msg, now);
  }
  // learn mode: the answer is one of the commands on the board; a wrong pick costs points, two wrong picks miss the question
  function learnSubmit(w, now) {
    const c = S.hot; if (!c) return;
    if (w === c.a[0]) {
      const pts = c.redo ? LEARN_PTS[2] : LEARN_PTS[S.wrong ? 1 : 0];
      if (!c.redo && !S.wrong) S.firstTry++;
      const m = S.missed.find((x) => x.clue === (c.orig || c)); if (m) m.second = 'solved';
      S.done.set(w, pts); S.cars.set(w, 'gone'); S.mult = 1;
      if (!S.hist.has(w) || !c.redo && !S.wrong) S.hist.set(w, !c.redo && !S.wrong);
      { const el = chipEl(w); if (el) el.querySelector('.sent').textContent = jobOf(w); }
      animateChip(w, 'leaving', 900, () => { if (S.mode === 'learn') renderStrip(); });
      addCar(w, pts, { learn: true }, now); AUD.hit(1);
      afterHit(w, pts, false, `${w} · ${BANK[w][1]} · common form: ${primaryForm(w)}`, now);
      return nextClue(now);
    }
    if (!S.set.includes(w)) {
      const sg = S.set.map((k) => [lev(w, k), k]).sort((a, b) => a[0] - b[0])[0];
      return mistake(sg[0] <= 2 ? `${w}: not on this train. Did you mean ${sg[1]}?` : `${w} is not on this train. Pick one of the commands on the board.`);
    }
    if (S.done.has(w)) return mistake(`${w} is already on board: ${BANK[w][1]}. This job needs another one.`);
    S.wrong++; S.score = Math.max(0, S.score - LEARN_WRONG); renderSigns(); // guessing down the train costs points
    animateChip(w, 'shunt', 500, () => { const el = chipEl(w); if (el) el.classList.remove('shunt'); });
    if (S.wrong >= 2) { mistake(`${w} ${BANK[w][1]}. Not this one either.`); return missExpress(now); }
    mistake(`${w} ${BANK[w][1]}. Not this one: −${LEARN_WRONG} points, try again.`);
  }
  function addCar(w, pts, extra, now) {
    const hit = BANK[w], elapsed = Math.floor((now - S.start) / 1000), fresh = !S.typed.has(w);
    S.score += pts;
    if (fresh) { S.typed.add(w); S.counts[hit[0]]++; }
    S.list.push(Object.assign({ name: w, line: hit[0], desc: hit[1], pts, express: false, counts: fresh,
      at: `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`, fresh: true }, extra));
  }
  function afterHit(w, pts, express, msg, now) {
    clearWhyLine(); flash('ok'); renderRows(true); renderSigns(); drawTrain(true);
    popText(`+${pts}`, express || S.mult > 1);
    $('fb').textContent = S.mult > 1 ? `×${S.mult}` : '';
    ticker(msg);
    const k = BANK[w][0];
    if (S.mode !== 'learn' && S.list[S.list.length - 1].counts && S.counts[k] >= S.tgt[k]) clearLine(k, now); // line targets are the Expert rush's
  }
  function expressHit(p, now) {
    const c = S.hot, w = p.name, redo = S.hotRedo, before = tierNow(S);
    S.mult = S.lastHit && now - S.lastHit < COMBO_GAP ? Math.min(4, S.mult + 1) : 1;
    S.lastHit = now;
    const form = matchForm(p), xm = redo ? 1 : c.t + 1;
    const bonus = form && !redo && !S.prompted.has(w) && !c.need && literals(form, w).length ? FORM_BONUS : 0;
    const pts = (baseOf(w) * xm + bonus) * S.mult;
    if (form) S.forms++;
    c.a.forEach((a) => S.reserved.delete(a));
    if (c.t === 3) S.formDone.add(c);
    const miss = S.missed.find((m) => m.clue === c); if (miss) miss.second = 'solved';
    if (!redo) S.tierHits++;
    S.expressHits++;
    addCar(w, pts, { express: true, xm, form }, now);
    S.prompted.add(w);
    AUD.express();
    let msg = `★ Express${redo ? ' second try' : ''}! ${c.need ? w + ' ' + showForm(c.need) : w} · ${BANK[w][1]}`;
    if (tierNow(S) > before) msg += [, , ' · Express tier 2: Red Hat tools, no length hint, ×3', ' · Express tier 3: name the tool AND its common form, ×4', ' · Deep cuts: specialist tools, ×5'][tierNow(S)];
    nextClue(now);
    afterHit(w, pts, true, msg, now);
  }
  function nextClue(now) {
    if (S.mode === 'learn') {
      S.hotRedo = false; S.wrong = 0;
      S.hot = S.queue.shift() || null;
      if (S.hot) { S.hotRedo = !!S.hot.redo; if (!S.hot.redo) S.asked++; else { S.cars.set(S.hot.a[0], 'wait'); renderStrip(S.hot.a[0]); renderRows(false); } S.hotSince = now; renderSigns(); const h = $('console').querySelector('.hot'); h.classList.remove('flip'); h.getBoundingClientRect(); h.classList.add('flip'); }
      else trainComplete();
      return;
    }
    S.hotRedo = false;
    if (S.redo.length && (S.sinceMiss >= 1 || S.remain < HOT_EVERY * 1.5)) { S.hot = S.redo.shift(); S.hotRedo = true; }
    else { S.hot = pickClue(S, S.hot); if (S.hot) S.used.add(S.hot); S.sinceMiss++; }
    S.hotSince = now; renderSigns();
    const h = $('console').querySelector('.hot'); h.classList.remove('flip'); h.getBoundingClientRect(); h.classList.add('flip');
  }
  // the last answer of a learn train: the train leaves, then the station. Pausing in between must not strand it,
  // so resume() calls this again; the run check keeps an old timer from acting on a newer game.
  function trainComplete() {
    renderSigns();
    const run = S, live = () => S === run && S.mode === 'learn' && S.phase === 'play' && !S.hot;
    setTimeout(() => { if (!live()) return; $('ltrain').classList.add('done'); AUD.whistle(); }, motion() ? 950 : 0);
    setTimeout(() => { if (live()) station(); }, motion() ? 2000 : 900);
  }
  // a missed Express clue: play stops on a card that says what the answer was and why, until the player moves on
  function missExpress(now) {
    const c = S.hot, redo = S.hotRedo, ans = c.a[0];
    let m = S.missed.find((x) => x.clue === (c.orig || c));
    if (!m) { m = { clue: c, second: 'pending' }; S.missed.push(m); }
    if (redo) m.second = 'missed';
    else if (S.mode === 'learn') S.queue.push(Object.assign({}, c, { redo: true, orig: c }));
    if (S.mode === 'learn') {
      const n = c.a[0]; S.cars.set(n, redo ? 'lost' : 'side'); S.hist.set(n, false);
      animateChip(n, redo ? 'lost' : 'toside', 450, () => { if (S.mode === 'learn') { renderStrip(redo ? null : n); renderRows(false); } });
    }
    else {
      S.redo.push(c); S.sinceMiss = 0;
      if (!c.need) c.a.forEach((a) => S.reserved.set(a, c)); // name clues: the answer is saved for its second try
    }
    c.a.forEach((a) => S.prompted.add(a));
    S.phase = 'why'; S.pausedAt = now; S.whyAt = now; cancelAnimationFrame(raf); AUD.miss();
    $('w-kick').textContent = redo ? 'Second try missed' : S.mode === 'learn' ? 'Missed' : 'Express missed';
    $('w-clue').textContent = c.c;
    $('w-ans').textContent = c.need ? `${ans} ${showForm(c.need)}` : ans;
    $('w-desc').textContent = `${ans}: ${BANK[ans][1]}.` + (c.a.length > 1 ? ` (${c.a.slice(1).join(' or ')} works too.)` : '');
    $('w-form').textContent = primaryForm(ans);
    $('w-help').textContent = helpFor(ans);
    $('w-next').textContent = redo ? 'It is on your end-of-shift list to learn.' : S.mode === 'learn' ? 'It comes back at the end of this train for a second try. Remember the answer!' : 'This clue comes back later in this shift for a second try. Remember the answer!';
    $('b-why').innerHTML = (S.mode === 'learn' ? 'Next question' : 'Back to the rush') + ' <kbd>Enter</kbd>';
    const b = $('b-why'); b.disabled = true; setTimeout(() => { b.disabled = false; if (S.phase === 'why') b.focus(); }, WHY_GUARD);
    $('cmd').value = ''; $('cmd').blur(); show('ov-why');
    $('live').textContent = `Express missed. The job: ${c.c} The answer: ${$('w-ans').textContent}. ${$('w-desc').textContent}`;
  }
  function closeWhy() {
    if (S.phase !== 'why' || performance.now() - S.whyAt < WHY_GUARD) return;
    const now = performance.now(), d = now - S.pausedAt;
    S.start += d; S.lastHit += d; S.wind = null;
    S.remain = S.total - (now - S.start);
    S.phase = 'play'; show(null); nextClue(now); $('cmd').focus(); loop();
  }
  function clearLine(k, now) {
    S.cleared[k]++; S.tgt[k] += STEP[k];
    const add = Math.min(BONUS, CAP - S.total);
    let msg;
    if (add > 0) {
      S.total += add; S.bonus += add; S.remain += add; S.wind = { t: now, amt: add };
      msg = `${LINE_NAME[k]} line cleared! +${Math.round(add / 1000)} seconds. Next target: ${S.tgt[k]}`;
      bigFlash(`+${Math.round(add / 1000)}s`);
    } else {
      S.score += 500; msg = `${LINE_NAME[k]} line cleared! Clock is full, so +500 points`; bigFlash('+500');
    }
    AUD.bell(); renderSigns();
    const el = $('plat-' + k); el.classList.remove('clear'); el.getBoundingClientRect(); el.classList.add('clear');
    setTimeout(() => el.classList.remove('clear'), 1600);
    clearTimeout(clearLine.t); clearLine.t = setTimeout(() => { if (S.phase === 'play') ticker(msg); }, 1300);
    $('live').textContent = msg;
  }
  function bigFlash(text) {
    const big = $('big'); big.textContent = text; big.classList.add('bonus');
    clearTimeout(bigFlash.t); bigFlash.t = setTimeout(() => { if (big.classList.contains('bonus')) { big.textContent = ''; big.classList.remove('bonus'); } }, 1100);
  }

  // ---------- game flow ----------
  let raf = null;
  function show(id) { ['ov-title', 'ov-pause', 'ov-results', 'ov-why', 'ov-station'].forEach((o) => $(o).classList.toggle('hidden', o !== id)); }
  function toTitle() {
    S = fresh(); S.phase = 'title'; cancelAnimationFrame(raf); $('ltrain').classList.add('hidden'); $('study').classList.add('hidden'); $('stage').classList.remove('learnmode', 'studying');
    $('cmd').value = ''; $('cmd').blur(); show('ov-title'); clearWhyLine(); layout();
    ticker('Type any real command. Every new one adds a carriage to your train.');
    const b = best(); $('t-best').textContent = b.score ? `Your best: ${b.score.toLocaleString()} points · ${b.cars} carriages` : 'Tip: container, OpenShift and Ansible CLIs score the most.';
    AUD.music('title'); setTimeout(() => { if (S.phase === 'title' && !DEMO.on) $('b-start').focus(); }, 50);
    armIdle();
  }
  // ---------- learn mode: study the train, it leaves, rebuild it from memory ----------
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function reviewSet() {
    const seen = [...S.hist.keys()], weak = shuffle(seen.filter((n) => !S.hist.get(n))), strong = shuffle(seen.filter((n) => S.hist.get(n)));
    return weak.concat(strong).slice(0, REVIEW_N);
  }
  function study(k) {
    const T = SEQ[k];
    Object.assign(S, { phase: 'study', train: k, set: T.review ? reviewSet() : T.cmds.slice(), done: new Map(), cars: new Map(), queue: [], asked: 0, hot: null, list: [], typed: new Set() });
    $('ltrain').classList.add('hidden'); $('ltrain').classList.remove('done');
    if (T.review) return quiz(`Connecting train: ${S.set.length} commands from earlier trains, no study time. Their names are on the train below.`);
    S.studyAt = performance.now();
    show(null); clearWhyLine(); $('cmd').value = ''; $('cmd').blur();
    $('s-kick').textContent = `Train ${trainNo(k)} of ${TRAINS.length} · ${T.name}`;
    $('s-cars').innerHTML = T.cmds.map((n) => `<li class="car" data-l="${BANK[n][0]}"><b>${esc(n)}</b><span>${esc(jobOf(n))}</span><i></i></li>`).join('') +
      '<li class="car" data-l="loco" aria-hidden="true"><b>$ exit 0</b><i></i></li>';
    const st = $('study'); st.classList.remove('hidden', 'depart'); $('stage').classList.add('studying');
    renderRows(false); renderSigns(); drawTrain(false); updateStudy();
    ticker('Look at the train below. Remember what each command does.');
    $('live').textContent = `Train ${trainNo(k)}: ${T.name}. ` + T.cmds.map((n) => `${n}: ${jobOf(n)}`).join(' ');
    AUD.music('title'); setTimeout(() => { if (S.phase === 'study') $('b-ready').focus(); }, 60);
    cancelAnimationFrame(raf);
    const tick = () => { if (S.phase !== 'study') return; updateStudy(); if (performance.now() - S.studyAt >= STUDY_MS) return depart(); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  function updateStudy() { const left = Math.max(0, STUDY_MS - (performance.now() - S.studyAt)); $('s-bar').style.width = (left / STUDY_MS * 100) + '%'; $('s-left').textContent = Math.ceil(left / 1000) + ' s'; }
  function depart() {
    if (S.phase !== 'study') return;
    S.phase = 'depart'; cancelAnimationFrame(raf); AUD.whistle();
    const st = $('study'); st.classList.add('depart');
    setTimeout(() => { st.classList.add('hidden'); quiz('The sentences are gone. Type the command on the train that does each job.'); }, motion() ? 700 : 0);
  }
  function quiz(msg) {
    $('stage').classList.remove('studying'); $('study').classList.add('hidden'); show(null);
    S.queue = shuffle(S.set).map((n) => ({ t: 0, a: [n], c: jobOf(n), learn: true }));
    S.phase = 'play'; S.start = performance.now(); S.total = Infinity; S.remain = Infinity;
    const lt = $('ltrain'); lt.classList.remove('hidden', 'done'); renderStrip();
    renderRows(false); nextClue(performance.now());
    ticker(msg);
    AUD.music('play'); $('cmd').focus(); loop();
  }
  function station() {
    S.phase = 'station'; S.trainsDone = trainNo(S.train); cancelAnimationFrame(raf); AUD.bell(); $('ltrain').classList.add('hidden');
    const T = SEQ[S.train], first = S.set.filter((n) => S.done.get(n) === LEARN_PTS[0]).length, last = S.train + 1 >= SEQ.length;
    $('st-kick').textContent = T.review ? 'Connecting train cleared · review' : `Train ${trainNo(S.train)} rebuilt · ${T.name}`;
    $('st-sub').textContent = `${first} of ${S.set.length} on the first try · ${S.score.toLocaleString()} points so far`;
    $('st-list').innerHTML = S.set.map((n) => li(n, BANK[n][0], `${S.done.get(n) === LEARN_PTS[0] ? '<em class="ok">✓ first try</em> ' : S.done.has(n) ? '<em>got it</em> ' : '<em>missed: learn this one</em> '}${esc(jobOf(n))} <small>Common form: <code>${esc(primaryForm(n))}</code></small>`)).join('');
    const nx = SEQ[S.train + 1];
    $('b-next').innerHTML = last ? 'See what you learned <kbd>Enter</kbd>' : nx.review ? 'Next: a connecting train to review <kbd>Enter</kbd>' : `Next train: ${esc(nx.name)} <kbd>Enter</kbd>`;
    $('b-stend').classList.toggle('hidden', last);
    S.stationAt = performance.now(); show('ov-station'); setTimeout(() => $('b-next').focus(), 60);
  }
  function nextTrain() {
    if (S.phase !== 'station' || performance.now() - S.stationAt < 500) return;
    if (S.train + 1 >= SEQ.length) return endGame(true);
    S.all = (S.all || []).concat(S.list); study(S.train + 1);
  }
  function startGame(mode, demo) {
    if (!demo) AUD.unlock(); // the attract demo never wakes the audio
    if (mode !== 'expert' && mode !== 'learn') mode = 'learn';
    $('stage').classList.toggle('learnmode', mode === 'learn');
    if (mode === 'learn') { S = fresh('learn'); S.firstStart = performance.now(); layout(); return study(0); }
    S = fresh('expert'); S.demo = !!demo; S.phase = 'count'; show(null); clearWhyLine(); layout();
    const inp = $('cmd'); inp.value = ''; if (!demo) inp.focus();
    ticker('Get ready…'); AUD.music('play');
    const big = $('big'); let n = 3;
    const step = () => {
      if (S.phase !== 'count') return;
      if (n > 0) { big.textContent = n; AUD.tickTock(false); n--; setTimeout(step, 650); }
      else {
        big.textContent = 'GO!'; AUD.whistle(); setTimeout(() => { if (big.textContent === 'GO!') big.textContent = ''; }, 600);
        S.phase = 'play'; S.start = performance.now(); S.remain = S.total; S.hotSince = S.start; if (S.hot) S.used.add(S.hot);
        ticker('Go! Type a command and press Enter.'); loop();
      }
    };
    step();
  }
  function loop() {
    cancelAnimationFrame(raf);
    const t = () => {
      if (S.phase !== 'play') return;
      const now = performance.now();
      S.remain = S.total - (now - S.start);
      const sec = Math.ceil(S.remain / 1000);
      if (sec !== S.lastSec) { S.lastSec = sec; if (sec <= 10 && sec > 0) { AUD.tickTock(sec <= 3); AUD.music('urgent'); } else if (sec > 10) AUD.music('play'); }
      if (S.mult > 1 && now - S.lastHit > COMBO_GAP) { S.mult = 1; renderSigns(); $('fb').textContent = ''; }
      if (S.hot && now - S.hotSince > HOT_EVERY && S.remain > 0) return missExpress(now);
      $('hotbar').style.width = S.hot ? Math.max(0, 1 - (now - S.hotSince) / HOT_EVERY) * 100 + '%' : '0%';
      renderClue(); // cheap: redraws only when the clue or its halfway hint changes
      updateClock();
      if (S.remain <= 0) return endGame();
      raf = requestAnimationFrame(t);
    };
    raf = requestAnimationFrame(t);
  }
  function pause() {
    if (S.phase !== 'play') return;
    S.phase = 'pause'; S.pausedAt = performance.now(); cancelAnimationFrame(raf); AUD.music('title'); show('ov-pause'); $('b-resume').focus();
  }
  function resume() {
    if (S.phase !== 'pause') return;
    const d = performance.now() - S.pausedAt; S.start += d; S.lastHit += d; S.hotSince += d; S.wind = null;
    S.phase = 'play'; show(null); AUD.music(S.remain <= 10000 ? 'urgent' : 'play'); $('cmd').focus(); loop();
    if (S.mode === 'learn' && !S.hot && !S.queue.length) trainComplete(); // paused right after the last answer
  }
  // quitting mid-shift still ends on the teaching end screen
  function quit() { if (S.phase === 'pause') { S.total = Math.max(0, S.pausedAt - S.start); S.quit = true; endGame(true); } else toTitle(); }
  function endGame(quitting) {
    $('ltrain').classList.add('hidden');
    // the current train's carriages are only added to S.all when moving on to the next train, so add them here too
    // (the last train ends from its station, and used to be left out of the results)
    if (S.mode === 'learn') { S.list = (S.all || []).concat(S.list); S.all = []; S.total = performance.now() - (S.firstStart || S.start); }
    S.phase = 'over'; S.remain = 0; S.wind = null; $('big').classList.remove('bonus'); updateClock(); cancelAnimationFrame(raf);
    $('cmd').blur(); AUD.music('over'); AUD.bell();
    show(null); $('big').textContent = quitting ? '' : 'EXIT 0'; ticker(`Shift over! ${S.list.length} carriages, ${S.score.toLocaleString()} points.`);
    const b = best(), newBest = S.score > b.score;
    if (newBest) store.set('exit0.best', S.score);
    if (S.list.length > b.cars) store.set('exit0.bestCars', S.list.length);
    const run = S; setTimeout(() => { if (S !== run || S.phase !== 'over') return; $('big').textContent = ''; results(newBest, b); }, quitting ? 300 : 1400);
  }
  // the end screen teaches, win or lose: what you can now do, every miss with the answer and where to read more, the next step
  const li = (code, line, text) => `<li><code><i class="${line}"></i>${esc(code)}</code><span>${text}</span></li>`;
  function results(newBest, prev) {
    $('r-score').textContent = S.score.toLocaleString();
    $('r-sets').classList.toggle('hidden', S.mode === 'learn');
    const nCleared = LINES.reduce((a, k) => a + S.cleared[k], 0), linesDone = LINES.filter((k) => S.cleared[k]), win = linesDone.length === 4;
    const NICE = { lin: 'Linux', con: 'Containers', ocp: 'OpenShift', ans: 'Ansible' };
    const left = LINES.filter((k) => !S.cleared[k]).map((k) => NICE[k]);
    $('r-kick').textContent = (win ? 'Full timetable! Every line cleared' : `${S.quit ? 'Shift ended early' : 'Shift over'} · ${linesDone.length} of 4 lines cleared`) + ` · ${Math.round(S.total / 1000)} seconds` + (S.bonus ? ` (60 + ${Math.round(S.bonus / 1000)} earned)` : '');
    if (S.mode === 'learn') $('r-kick').textContent = `${S.trainsDone === TRAINS.length ? 'Every train rebuilt!' : S.quit ? 'Ended early' : 'Learning run'} · ${S.trainsDone} of ${TRAINS.length} trains`;
    $('r-kick').classList.toggle('win', S.mode === 'learn' ? S.trainsDone === TRAINS.length : win);
    $('r-sub').innerHTML = (S.mode === 'learn' ? `${S.list.length} command${S.list.length === 1 ? '' : 's'} named · ${S.firstTry} on the first try` : `${S.list.length} carriage${S.list.length === 1 ? '' : 's'} · ${nCleared} line${nCleared === 1 ? '' : 's'} cleared · ${S.expressHits} express`) + `${newBest && S.score ? '<span class="newbest">New best!</span>' : prev.score ? ` · best ${prev.score.toLocaleString()}` : ''}` +
      (win || S.mode === 'learn' ? '' : `<br><small>For the full timetable, clear ${left.length > 1 ? left.slice(0, -1).join(', ') + ' and ' + left[left.length - 1] : left[0]} too.</small>`);
    $('r-sets').innerHTML = LINES.map((k) => `<div class="${k}">${LINE_NAME[k]}<b>${S.counts[k]}</b><small>${S.cleared[k] ? '★'.repeat(Math.min(3, S.cleared[k])) + ' cleared' + (S.cleared[k] > 1 ? ' ×' + S.cleared[k] : '') : 'target ' + START_TGT[k]}</small></div>`).join('');
    const share = `$ exit 0 · ${S.score.toLocaleString()} pts · ${S.list.length} cars · ${Math.round(S.total / 1000)}s · 🟥${S.counts.lin} 🟩${S.counts.con} 🟦${S.counts.ocp} 🟨${S.counts.ans}`;
    $('r-share').textContent = share; $('b-copy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(share); $('b-copy').textContent = 'Copied'; };
    $('b-copy').textContent = 'Copy';
    // You can now…
    const named = [...new Set(S.list.map((e) => e.name))], beyond = named.filter((n) => BANK[n][0] !== 'lin').length;
    const formEx = S.list.find((e) => e.form);
    $('r-can').innerHTML = [
      named.length ? `Name ${named.length} command${named.length === 1 ? '' : 's'} for ${named.length === 1 ? 'its job' : 'their jobs'}${beyond ? `, ${beyond} of them for containers, OpenShift or Ansible` : ''}.`
        : 'Name the four families of CLIs: Linux (systemctl), containers (podman), OpenShift (oc) and Ansible (ansible-playbook).',
      formEx ? `Type the common form of ${S.forms} of them, like <code>${esc(showForm(formEx.form))}</code>.`
        : 'Spot the common form of a command, like <code>podman run IMAGE</code> or <code>oc get pods</code> (each one is listed with your train).',
      'Find help for any command: <code>man CMD</code>, <code>CMD --help</code>, <code>help CMD</code> for shell builtins, <code>ansible-doc MODULE</code> for Ansible modules.'
    ].map((t) => `<li>${t}</li>`).join('');
    // What you missed: each in a line, with the right answer, why, and where to read more
    const miss = [];
    S.missed.forEach((m) => {
      const c = m.clue, a = c.a[0], answer = c.need ? `${a} ${showForm(c.need)}` : a;
      const tag = m.second === 'solved' ? '<em class="ok">✓ got it on the second try</em>' : m.second === 'missed' ? '<em>missed twice: learn this one</em>' : '<em>the shift ended before its second try</em>';
      miss.push(li(answer, BANK[a][0], `${tag} The job: ${esc(c.c)} <b>${esc(a)}:</b> ${esc(BANK[a][1])}. <small>Read: <code>${esc(helpFor(a))}</code></small>`));
    });
    S.shortMiss.forEach((w) => miss.push(li(primaryForm(w), BANK[w][0], `${esc(w)} on its own didn't count: names of one or two letters need their common form. <b>${esc(w)}:</b> ${esc(BANK[w][1])}. <small>Read: <code>${esc(helpFor(w))}</code></small>`)));
    S.typos.forEach((t) => miss.push(li(t.meant, BANK[t.meant][0], `You typed <code>${esc(t.typed)}</code>. <b>${esc(t.meant)}:</b> ${esc(BANK[t.meant][1])}. <small>Read: <code>${esc(helpFor(t.meant))}</code></small>`)));
    $('r-miss').innerHTML = miss.length ? miss.join('') : '<li><span class="none">Nothing missed this shift. The Express clues get harder (and pay more) the more you solve.</span></li>';
    $('r-list').innerHTML = S.list.length ? S.list.map((e) => {
      const f = e.form ? `<small>✓ you typed the form <code>${esc(showForm(e.form))}</code></small>` : `<small>common form: <code>${esc(primaryForm(e.name))}</code></small>`;
      return li(e.name, e.express ? 'exp' : e.line, `${esc(e.desc)}. ${f}`);
    }).join('') : '<li><span class="none">No carriages this time. Try pwd, podman, oc get pods or ansible-playbook to get rolling.</span></li>';
    const picks = [];
    for (const ln of ['con', 'ocp', 'ans', 'lin']) {
      const opts = [...new Set(EXPRESS.map((e) => e.a[0]))].filter((c) => BANK[c][0] === ln && !S.typed.has(c) && !S.missed.some((m) => m.clue.a[0] === c));
      if (opts.length) picks.push(opts[Math.floor(Math.random() * opts.length)]);
      if (picks.length === 3) break;
    }
    $('r-next').innerHTML = picks.map((c) => li(primaryForm(c), BANK[c][0], `<b>${esc(c)}:</b> ${esc(BANK[c][1])}. <small>Read: <code>${esc(helpFor(c))}</code></small>`)).join('');
    S.phase = 'results'; S.resultsAt = performance.now(); show('ov-results'); $('b-again').focus();
  }

  // ---------- controls ----------
  $('console').addEventListener('submit', (e) => { e.preventDefault(); submit($('cmd').value); $('cmd').value = ''; });
  $('b-start').addEventListener('click', () => startGame('learn'));
  $('b-expert').addEventListener('click', () => startGame('expert'));
  $('b-again').addEventListener('click', () => startGame(S.mode));
  $('b-ready').addEventListener('click', depart);
  $('b-next').addEventListener('click', nextTrain);
  $('b-stend').addEventListener('click', () => { if (S.phase === 'station') endGame(true); });
  $('b-home').addEventListener('click', toTitle);
  $('b-resume').addEventListener('click', resume);
  $('b-quit').addEventListener('click', quit);
  $('b-why').addEventListener('click', closeWhy);
  $('stage').addEventListener('pointerdown', () => { if (S.phase === 'play' || S.phase === 'count') setTimeout(() => $('cmd').focus(), 0); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (S.phase === 'play') pause(); else if (S.phase === 'pause') resume(); else if (S.phase === 'why') closeWhy(); e.preventDefault(); return; }
    if (e.key === 'Enter' && S.phase === 'why') { closeWhy(); e.preventDefault(); return; }
    if (e.key === 'Enter' && S.phase === 'study') { depart(); e.preventDefault(); return; }
    if (e.key === 'Enter' && S.phase === 'station' && document.activeElement !== $('b-stend')) { nextTrain(); e.preventDefault(); return; } // closeWhy keeps the WHY_GUARD; preventDefault stops a second click
    if (e.key === 'Enter') {
      if (S.phase === 'title' && document.activeElement && document.activeElement.tagName !== 'BUTTON') { startGame(); e.preventDefault(); }
      else if (S.phase === 'results' && performance.now() - S.resultsAt > 900 && document.activeElement && document.activeElement.tagName !== 'BUTTON') { startGame(S.mode); e.preventDefault(); }
    }
    if ((S.phase === 'play' || S.phase === 'count') && document.activeElement !== $('cmd') && e.key.length === 1) $('cmd').focus();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (DEMO.on) stopDemo(false); else pause(); });

  const ICON = {
    on: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8h3l4-3v10l-4-3H3z" fill="currentColor"/><path d="M13 7a4 4 0 0 1 0 6M15.5 4.5a7.5 7.5 0 0 1 0 11"/></svg>',
    off: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8h3l4-3v10l-4-3H3z" fill="currentColor"/><path d="M13 7l5 6M18 7l-5 6"/></svg>',
    mon: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 10c2-4 4-4 6 0s4 4 6 0 3-3 4-2"/></svg>',
    moff: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 10h16"/></svg>'
  };
  function syncButtons() {
    $('b-sound').innerHTML = AUD.muted ? ICON.off : ICON.on; $('b-sound').setAttribute('aria-pressed', String(!AUD.muted)); $('b-sound').title = AUD.muted ? 'Sound off' : 'Sound on';
    $('b-motion').innerHTML = motion() ? ICON.mon : ICON.moff; $('b-motion').title = motion() ? 'Motion on' : 'Motion off';
    $('b-theme').textContent = root.dataset.theme === 'dark' ? '☀' : '☾'; $('b-theme').title = root.dataset.theme === 'dark' ? 'Switch to day' : 'Switch to night';
  }
  const refocus = () => { if (S.phase === 'play') $('cmd').focus(); };
  $('b-sound').addEventListener('click', () => { AUD.unlock(); AUD.setMuted(!AUD.muted); syncButtons(); refocus(); });
  $('b-theme').addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('exit0.theme', root.dataset.theme); syncButtons(); layout(); refocus(); });
  $('b-motion').addEventListener('click', () => { root.dataset.motion = motion() ? 'off' : 'on'; store.set('exit0.motion', root.dataset.motion); syncButtons(); refocus(); });
  addEventListener('resize', () => layout());

  // ---------- attract demo ----------
  // Idle on the title for 20 s and the game plays an Expert rush by itself: a scripted player types real commands
  // at a human pace and answers each Express clue. Any key, click, tap or gamepad button ends it at once and
  // returns to the title (that input does nothing else). ?demo=1 starts it at once and loops it (2 s of title
  // between runs); &label=0 hides the DEMO label. The demo is silent and saves nothing.
  const Q = new URLSearchParams(location.search);
  const DEMO = { on: false, loop: Q.get('demo') === '1', label: Q.get('label') !== '0', run: 0, idle: null, end: null, swallow: 0, pads: '' };
  const IDLE_MS = 20000, LOOP_MS = 2000, DEMO_MS = 38000;
  // what the demo player types: each one a real command in its common form (made-up file and host names only)
  const DEMO_CMDS = ['ls -la', 'oc get pods', 'systemctl status sshd', 'podman ps', 'grep -r error /var/log', 'ansible-playbook -i inventory site.yml',
    'df -h', 'helm list', 'tar -xzf backup.tar.gz', 'ansible-galaxy collection list', 'journalctl -u sshd', 'buildah images', 'mkdir -p /srv/www',
    'firewall-cmd --list-all', 'ansible-doc -l', 'free -h', 'kubectl get pods', 'ip addr', 'toolbox enter', 'tail -f /var/log/messages',
    'ansible-vault encrypt vars.yml', 'git status', 'uname -r', 'dnf install httpd', 'skopeo inspect docker://example.com/app'];
  // an Express answer that fits the clue's job (a clue not listed is answered with the tool's name alone)
  const DEMO_NAME = { systemctl: 'systemctl status sshd', journalctl: 'journalctl -b', dnf: 'dnf install httpd', podman: 'podman ps',
    timedatectl: 'timedatectl set-ntp true', rsync: 'rsync -av site/ backup/', ssh: 'ssh admin@web01.example.com', tar: 'tar -czf site.tar.gz site',
    grep: 'grep error app.log', chmod: 'chmod +x deploy.sh', git: 'git status', find: 'find / -size +1G', chown: 'chown alice report.txt',
    df: 'df -h', ps: 'ps aux', kill: 'kill 4242', curl: 'curl -L example.com', tail: 'tail -f /var/log/messages', useradd: 'useradd -m alice',
    hostnamectl: 'hostnamectl hostname web01.example.com', ip: 'ip addr', oc: 'oc get pods', kubectl: 'kubectl get pods',
    'ansible-playbook': 'ansible-playbook -i inventory site.yml', 'ansible-vault': 'ansible-vault encrypt vars.yml',
    'firewall-cmd': 'firewall-cmd --add-service=http', 'subscription-manager': 'subscription-manager register', helm: 'helm install web ./web-chart',
    'ansible-galaxy': 'ansible-galaxy install -r reqs.yml', buildah: 'buildah build -t web .', toolbox: 'toolbox enter',
    'ansible-navigator': 'ansible-navigator run site.yml', 'ansible-lint': 'ansible-lint site.yml', 'ansible-doc': 'ansible-doc ansible.builtin.copy',
    restorecon: 'restorecon -Rv /var/www', sos: 'sos report', ss: 'ss -tlnp' };
  // tier 3 clues ask for the tool and its common form
  const DEMO_NEED = { 'oc get pods|pod|po': 'oc get pods', 'oc logs': 'oc logs web-1', 'oc new-project': 'oc new-project demo',
    'podman ps': 'podman ps', 'podman run': 'podman run ubi9/ubi', 'systemctl status': 'systemctl status sshd', 'journalctl -u': 'journalctl -u sshd',
    'journalctl -f': 'journalctl -f', 'dnf install': 'dnf install httpd', 'ansible-playbook --check|-C': 'ansible-playbook --check site.yml',
    'ansible-vault encrypt|create': 'ansible-vault encrypt vars.yml', 'ansible-galaxy collection install': 'ansible-galaxy collection install cisco.ios',
    'ansible-navigator run': 'ansible-navigator run site.yml', 'tar -xf': 'tar -xzf release-1.4.tgz', 'ss -tl': 'ss -tlnp',
    'skopeo inspect': 'skopeo inspect docker://example.com/app', 'firewall-cmd --add-service': 'firewall-cmd --add-service=https',
    'rpm -qf': 'rpm -qf /etc/ssh/sshd_config', 'chmod +x|u+x|a+x|755|700|775': 'chmod +x deploy.sh', 'ssh-keygen -t': 'ssh-keygen -t ed25519',
    'git clone': 'git clone git@example.com:team/app.git', 'helm install': 'helm install web ./web-chart', 'virtctl console': 'virtctl console vm1',
    'bootc upgrade': 'bootc upgrade', 'subscription-manager register': 'subscription-manager register', 'argocd app sync': 'argocd app sync web' };
  const demoAnswer = (c) => c.need ? DEMO_NEED[c.a[0] + ' ' + c.need] || c.a[0] : DEMO_NAME[c.a[0]] || c.a[0];
  // test hook: every scripted line is a real command in its common form; every Express answer is right for its clue
  function demoCheck() {
    const bad = [];
    for (const raw of DEMO_CMDS) { const p = parse(raw); if (!p || !BANK[p.name] || !matchForm(p)) bad.push('not a common form: ' + raw); }
    for (const c of EXPRESS) {
      const raw = demoAnswer(c), p = parse(raw);
      if (!p || !c.a.includes(p.name) || (c.need && !matchTpl(p, p.name + ' ' + c.need))) bad.push(`wrong answer for "${c.c}": ${raw}`);
    }
    return bad;
  }
  const autoOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && motion(); // reduced motion or Pause motion: no idle demo
  function armIdle() {
    clearTimeout(DEMO.idle); DEMO.idle = null;
    if (DEMO.on || S.phase !== 'title') return;
    if (DEMO.loop) DEMO.idle = setTimeout(startDemo, LOOP_MS);
    else if (autoOK()) DEMO.idle = setTimeout(startDemo, IDLE_MS);
  }
  function startDemo() {
    if (DEMO.on || S.phase !== 'title' || document.hidden) return armIdle();
    DEMO.on = true; const run = ++DEMO.run;
    AUD.hush(true);
    $('demotag').classList.toggle('hidden', !DEMO.label);
    startGame('expert', true);
    DEMO.end = setTimeout(() => { if (DEMO.run === run) stopDemo(false); }, DEMO_MS);
    demoBot(run);
  }
  function stopDemo(byPlayer) {
    if (!DEMO.on) return;
    DEMO.on = false; DEMO.run++; clearTimeout(DEMO.end);
    if (byPlayer) DEMO.loop = false; // a player took over: back to the normal 20 s idle
    $('demotag').classList.add('hidden'); $('cmd').value = '';
    AUD.hush(false);
    toTitle();
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a);
  async function demoBot(run) {
    const alive = () => DEMO.on && DEMO.run === run;
    while (alive() && S.phase === 'count') await wait(100);
    await wait(rnd(600, 900));
    let since = 1; // commands since the last Express answer
    while (alive()) {
      if (S.phase === 'why') { await wait(2400); if (alive()) closeWhy(); continue; } // not expected: the demo player answers in time
      if (S.phase !== 'play') { await wait(200); continue; }
      const c = S.hot, age = performance.now() - S.hotSince;
      let text = null;
      if (c && (since >= 2 || (since >= 1 && age > 2600) || age > 9000)) { text = demoAnswer(c); since = 0; }
      else {
        text = DEMO_CMDS.find((raw) => { const n = parse(raw).name; return !S.typed.has(n) && !S.reserved.has(n) && !(c && c.a.includes(n)); });
        since++;
        if (!text && c) { text = demoAnswer(c); since = 0; }
      }
      if (!text) { await wait(500); continue; }
      const inp = $('cmd'); inp.value = '';
      for (const ch of text) { // a quick, steady typist
        if (!alive()) return;
        inp.value += ch; inp.dispatchEvent(new Event('input', { bubbles: true }));
        await wait(rnd(55, 125) + (ch === ' ' ? 70 : 0));
      }
      await wait(rnd(180, 320));
      if (!alive() || S.phase !== 'play') continue;
      $('console').requestSubmit(); // the same path as a player's Enter
      await wait(rnd(500, 900));
    }
  }
  // any key, click, tap or gamepad button ends the demo; that input does nothing else
  function demoInput(e) {
    if (!DEMO.on) {
      if (performance.now() < DEMO.swallow && /^(click|keyup|pointerup|mouseup|touchend)$/.test(e.type)) { e.preventDefault(); e.stopImmediatePropagation(); }
      else armIdle(); // any input on the title restarts the idle timer
      return;
    }
    if (!/^(keydown|pointerdown|mousedown|touchstart)$/.test(e.type)) return;
    if (!(e.type === 'keydown' && (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)))) e.preventDefault();
    e.stopImmediatePropagation();
    DEMO.swallow = performance.now() + 700;
    stopDemo(true);
  }
  ['keydown', 'keyup', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'wheel', 'pointermove']
    .forEach((t) => addEventListener(t, demoInput, { capture: true, passive: false }));
  setInterval(() => { // gamepads: a new button press counts as input
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    const now = pads.map((p) => p.buttons.map((b) => b.pressed ? 1 : 0).join('')).join('|');
    const pressed = now.includes('1') && now !== DEMO.pads; DEMO.pads = now;
    if (!pressed) return;
    if (DEMO.on) stopDemo(true); else armIdle();
  }, 120);

  // title logo
  $('tlogo').innerHTML = flap('$ EXIT 0', 8);
  const tl = $('tlogo').querySelectorAll('.f'); tl[0].classList.add('red'); tl[7].classList.add('zero');
  syncButtons();
  // music needs a click or key first (browser rule); start it on the first interaction
  const firstTouch = () => { AUD.unlock(); if (S.phase === 'title') AUD.music('title'); removeEventListener('pointerdown', firstTouch); removeEventListener('keydown', firstTouch); };
  addEventListener('pointerdown', firstTouch); addEventListener('keydown', firstTouch);
  toTitle();
  // test hooks: skip(ms) moves the round clock on, as if that much time had passed
  window.__exit0 = { submit, state: () => S, start: (m) => startGame(m || 'expert'), depart, nextTrain, trains: SEQ, jobOf, end: endGame, closeWhy, tier: () => tierNow(S), next: () => nextClue(performance.now()), render: () => { $('hot').dataset.c = '-'; renderSigns(); },
    match: (raw) => { const p = parse(raw); return p && { name: p.name, form: matchForm(p) }; },
    skip: (ms) => { S.start -= ms; S.hotSince -= ms; S.lastHit -= ms; },
    demo: { on: () => DEMO.on, start: () => startDemo(), stop: () => stopDemo(true), check: demoCheck, cmds: DEMO_CMDS } };
})();
