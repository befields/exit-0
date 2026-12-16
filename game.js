// $ exit 0: a 60-second command rush. Type real commands; each new one adds a carriage to your train.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const AUD = window.ExitAudio, BANK = window.BANK, POOL = window.EXPRESS_POOL;
  const ROUND = 60000, CAP = 120000, BONUS = 10000, COMBO_GAP = 5000, HOT_EVERY = 15000, NROWS = 7;
  const START_TGT = { lin: 5, con: 2, ocp: 2, ans: 2 }, STEP = { lin: 5, con: 2, ocp: 2, ans: 2 };
  const LINES = ['lin', 'con', 'ocp', 'ans'];
  const LINE_NAME = { lin: 'LINUX', con: 'CONTAINERS', ocp: 'OPENSHIFT', ans: 'ANSIBLE' };
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

  // ---------- settings ----------
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.dataset.theme = localStorage.getItem('exit0.theme') || 'dark';
  root.dataset.motion = localStorage.getItem('exit0.motion') || (prefersReduced ? 'off' : 'on');
  const motion = () => root.dataset.motion === 'on';

  // ---------- state ----------
  let S = fresh();
  function fresh() {
    return { phase: 'title', start: 0, remain: ROUND, score: 0, mult: 1, lastHit: 0, typed: new Set(), list: [],
      counts: { lin: 0, con: 0, ocp: 0, ans: 0 }, hot: pickHot(new Set(), null), hotSince: 0, lastSec: 60, expressHits: 0,
      total: ROUND, tgt: { ...START_TGT }, cleared: { lin: 0, con: 0, ocp: 0, ans: 0 }, bonus: 0, wind: null };
  }
  function pickHot(typed, cur) {
    const opts = POOL.filter((c) => !typed.has(c) && c !== cur);
    return opts.length ? opts[Math.floor(Math.random() * opts.length)] : null;
  }
  const best = () => ({ score: +localStorage.getItem('exit0.best') || 0, cars: +localStorage.getItem('exit0.bestCars') || 0 });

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
    const set = e.express ? 'exp' : e.line, label = e.express ? 'EXPRESS ×2' : LINE_NAME[e.line];
    return `<div class="row ${cls}" style="grid-template-columns:${L.P.cols}"><span class="flaps at">${flap(e.at, 4)}</span><span class="flaps cmd">${flap(i === 0 && e.fresh ? '' : e.name, L.P.cmdN, L.port ? 'sm' : '')}</span>` +
      `<span class="set ${set}">${label}</span><span class="pts">+${e.pts}</span>${L.port ? '' : `<span class="status ${e.express ? 'gold' : ''}">${e.express ? '★ EXPRESS' : '✔ EXIT 0'}</span>`}</div>`;
  }
  function renderRows(animateTop) {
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
  // the express shows what a command does, never its name
  function clueText(c) {
    if (!c) return 'Every express is on your train!';
    const esc = c.replace(/[-]/g, '\\-');
    return BANK[c][1].replace(new RegExp('(^|[^a-z-])' + esc + '(?![a-z-])', 'gi'), '$1____');
  }
  function renderClue() {
    if ($('hot').dataset.c === (S.hot || '')) return;
    $('hot').dataset.c = S.hot || '';
    $('hot').textContent = clueText(S.hot);
    $('hotlen').textContent = S.hot ? S.hot.replace(/[^-]/g, '_') : '';
    $('hotlen').setAttribute('aria-label', S.hot ? S.hot.length + ' characters' : '');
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
    let left = Math.max(0, S.remain);
    if (S.wind) { const k = (performance.now() - S.wind.t) / 700; if (k >= 1) S.wind = null; else left = Math.max(0, left - S.wind.amt * (1 - k) * (1 - k)); }
    const used = Math.max(0, Math.min(1, (ROUND - left) / ROUND)), a = used * Math.PI * 2;
    $('ch').setAttribute('transform', `rotate(${(used * 360).toFixed(2)})`);
    if (used <= 0) $('cw').setAttribute('d', '');
    else {
      const x = Math.sin(a) * 86, y = -Math.cos(a) * 86, large = used > 0.5 ? 1 : 0;
      $('cw').setAttribute('d', used >= 0.999 ? 'M0 -86 A86 86 0 1 1 -0.1 -86 Z' : `M0 0 L0 -86 A86 86 0 ${large} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z`);
    }
    const sec = Math.ceil(left / 1000);
    $('cd').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    $('cd').setAttribute('fill', sec <= 10 && S.phase === 'play' ? '#ee0000' : '#151515');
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
  function submit(raw) {
    let w = raw.trim().toLowerCase().replace(/^\$\s*/, '').split(/\s+/)[0] || '';
    if (!w) return;
    if (S.phase !== 'play') return;
    const now = performance.now();
    if (S.typed.has(w)) { AUD.dup(); flash('no'); ticker(`${w} is already on your train. Try another!`, true); $('fb').textContent = ''; return; }
    const hit = BANK[w];
    if (!hit) {
      const sg = suggest(w); AUD.miss(); flash('no');
      S.mult = 1; renderSigns();
      ticker(sg ? `${w}: not a command we know. Did you mean ${sg}?` : `${w}: not a command we know (yet)`, true);
      $('fb').textContent = ''; return;
    }
    S.mult = S.lastHit && now - S.lastHit < COMBO_GAP ? Math.min(4, S.mult + 1) : 1;
    S.lastHit = now;
    const express = w === S.hot, pts = 100 * S.mult * (express ? 2 : 1);
    S.score += pts; S.typed.add(w); S.counts[hit[0]]++;
    const elapsed = Math.floor((now - S.start) / 1000);
    S.list.push({ name: w, line: hit[0], desc: hit[1], pts, express, at: `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`, fresh: true });
    if (express) { S.expressHits++; S.hot = pickHot(S.typed, S.hot); S.hotSince = now; AUD.express(); } else AUD.hit(S.mult);
    flash('ok'); renderRows(true); renderSigns(); drawTrain(true);
    popText(`+${pts}`, express || S.mult > 1);
    $('fb').textContent = S.mult > 1 ? `×${S.mult}` : '';
    ticker(`${w} · ${hit[1]}`);
    if (S.counts[hit[0]] >= S.tgt[hit[0]]) clearLine(hit[0], now);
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
  function show(id) { ['ov-title', 'ov-pause', 'ov-results'].forEach((o) => $(o).classList.toggle('hidden', o !== id)); }
  function toTitle() {
    S = fresh(); S.phase = 'title'; cancelAnimationFrame(raf);
    $('cmd').value = ''; $('cmd').blur(); show('ov-title'); layout();
    ticker('Type any real command. Every new one adds a carriage to your train.');
    const b = best(); $('t-best').textContent = b.score ? `Your best: ${b.score.toLocaleString()} points · ${b.cars} carriages` : 'Tip: just the command name is enough, like podman or oc.';
    AUD.music('title'); setTimeout(() => $('b-start').focus(), 50);
  }
  function startGame() {
    AUD.unlock();
    S = fresh(); S.phase = 'count'; show(null); layout();
    const inp = $('cmd'); inp.value = ''; inp.focus();
    ticker('Get ready…'); AUD.music('play');
    const big = $('big'); let n = 3;
    const step = () => {
      if (S.phase !== 'count') return;
      if (n > 0) { big.textContent = n; AUD.tickTock(false); n--; setTimeout(step, 650); }
      else {
        big.textContent = 'GO!'; AUD.whistle(); setTimeout(() => { if (big.textContent === 'GO!') big.textContent = ''; }, 600);
        S.phase = 'play'; S.start = performance.now(); S.remain = S.total; S.hotSince = S.start;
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
      if (S.hot && now - S.hotSince > HOT_EVERY) {
        const was = S.hot; S.hot = pickHot(S.typed, S.hot); S.hotSince = now; renderSigns();
        ticker(`Express answer was ${was} · ${BANK[was][1]}`);
        const h = $('console').querySelector('.hot'); h.classList.remove('flip'); h.getBoundingClientRect(); h.classList.add('flip');
      }
      $('hotbar').style.width = S.hot ? Math.max(0, 1 - (now - S.hotSince) / HOT_EVERY) * 100 + '%' : '0%';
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
  }
  function endGame() {
    S.phase = 'over'; S.remain = 0; S.wind = null; $('big').classList.remove('bonus'); updateClock(); cancelAnimationFrame(raf);
    $('cmd').blur(); AUD.music('over'); AUD.bell();
    $('big').textContent = 'EXIT 0'; ticker(`Shift over! ${S.list.length} carriages, ${S.score.toLocaleString()} points.`);
    const b = best(), newBest = S.score > b.score;
    if (newBest) localStorage.setItem('exit0.best', S.score);
    if (S.list.length > b.cars) localStorage.setItem('exit0.bestCars', S.list.length);
    setTimeout(() => { $('big').textContent = ''; results(newBest, b); }, 1400);
  }
  function results(newBest, prev) {
    $('r-score').textContent = S.score.toLocaleString();
    const nCleared = LINES.reduce((a, k) => a + S.cleared[k], 0);
    $('r-kick').textContent = `Shift over · ${Math.round(S.total / 1000)} seconds` + (S.bonus ? ` (60 + ${Math.round(S.bonus / 1000)} earned)` : '');
    $('r-sub').innerHTML = `${S.list.length} carriage${S.list.length === 1 ? '' : 's'} · ${nCleared} line${nCleared === 1 ? '' : 's'} cleared · ${S.expressHits} express${newBest && S.score ? '<span class="newbest">New best!</span>' : prev.score ? ` · best ${prev.score.toLocaleString()}` : ''}`;
    $('r-sets').innerHTML = LINES.map((k) => `<div class="${k}">${LINE_NAME[k]}<b>${S.counts[k]}</b><small>${S.cleared[k] ? '★'.repeat(Math.min(3, S.cleared[k])) + ' cleared' + (S.cleared[k] > 1 ? ' ×' + S.cleared[k] : '') : 'target ' + START_TGT[k]}</small></div>`).join('');
    const share = `$ exit 0 · ${S.score.toLocaleString()} pts · ${S.list.length} cars · ${Math.round(S.total / 1000)}s · 🟥${S.counts.lin} 🟩${S.counts.con} 🟦${S.counts.ocp} 🟨${S.counts.ans}`;
    $('r-share').textContent = share; $('b-copy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(share); $('b-copy').textContent = 'Copied'; };
    $('b-copy').textContent = 'Copy';
    $('r-list').innerHTML = S.list.length ? S.list.map((e) => `<li><code><i class="${e.express ? 'exp' : e.line}"></i>${e.name}</code><span>${e.desc}</span></li>`).join('') : '<li><span class="none">No carriages this time. Try ls, cd, podman or oc to get rolling.</span></li>';
    const lines = ['con', 'ocp', 'ans', 'lin'], picks = [];
    for (const ln of lines) { const opts = POOL.filter((c) => BANK[c][0] === ln && !S.typed.has(c)); if (opts.length) picks.push(opts[Math.floor(Math.random() * opts.length)]); if (picks.length === 3) break; }
    $('r-next').innerHTML = picks.map((c) => `<li><code><i class="${BANK[c][0]}"></i>${c}</code><span>${BANK[c][1]}</span></li>`).join('');
    S.phase = 'results'; S.resultsAt = performance.now(); show('ov-results'); $('b-again').focus();
  }

  // ---------- controls ----------
  $('console').addEventListener('submit', (e) => { e.preventDefault(); submit($('cmd').value); $('cmd').value = ''; });
  $('b-start').addEventListener('click', startGame);
  $('b-again').addEventListener('click', startGame);
  $('b-home').addEventListener('click', toTitle);
  $('b-resume').addEventListener('click', resume);
  $('b-quit').addEventListener('click', toTitle);
  $('stage').addEventListener('pointerdown', () => { if (S.phase === 'play' || S.phase === 'count') setTimeout(() => $('cmd').focus(), 0); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (S.phase === 'play') pause(); else if (S.phase === 'pause') resume(); e.preventDefault(); return; }
    if (e.key === 'Enter') {
      if (S.phase === 'title' && document.activeElement && document.activeElement.tagName !== 'BUTTON') { startGame(); e.preventDefault(); }
      else if (S.phase === 'results' && performance.now() - S.resultsAt > 900 && document.activeElement && document.activeElement.tagName !== 'BUTTON') { startGame(); e.preventDefault(); }
    }
    if ((S.phase === 'play' || S.phase === 'count') && document.activeElement !== $('cmd') && e.key.length === 1) $('cmd').focus();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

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
  $('b-theme').addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('exit0.theme', root.dataset.theme); syncButtons(); layout(); refocus(); });
  $('b-motion').addEventListener('click', () => { root.dataset.motion = motion() ? 'off' : 'on'; localStorage.setItem('exit0.motion', root.dataset.motion); syncButtons(); refocus(); });
  addEventListener('resize', () => layout());

  // title logo
  $('tlogo').innerHTML = flap('$ EXIT 0', 8);
  const tl = $('tlogo').querySelectorAll('.f'); tl[0].classList.add('red'); tl[7].classList.add('zero');
  syncButtons();
  // music needs a click or key first (browser rule); start it on the first interaction
  const firstTouch = () => { AUD.unlock(); if (S.phase === 'title') AUD.music('title'); removeEventListener('pointerdown', firstTouch); removeEventListener('keydown', firstTouch); };
  addEventListener('pointerdown', firstTouch); addEventListener('keydown', firstTouch);
  toTitle();
  window.__exit0 = { submit, state: () => S, start: startGame, end: endGame };
})();
