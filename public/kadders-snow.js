/*!
 * Kadders Snow - Christmas layer for www.kadders.com
 *
 * Falling snow, snow that settles on cards, buttons and the bottom of the screen,
 * fairy lights under the top bar, and snowballs you make and throw with the mouse.
 *
 * INSTALL
 *   1. Put this file in the site's /public folder.
 *   2. Add one line before </body> in index.html:
 *      <script src="/kadders-snow.js" data-until="2027-01-02" defer></script>
 *
 * OPTIONS (all optional, set on the script tag)
 *   data-until="2027-01-02"   last day it runs. After that the script does nothing.
 *   data-density="1"          amount of snow. 0.5 = light, 1.5 = heavy.
 *   data-lights="header"      CSS selector of the bar the lights hang from. "off" = none.
 *   data-throw="on"           "off" = snow only, no snowballs.
 *   data-marked-only="on"     only elements marked data-snow collect snow.
 *
 * MARKUP (optional)
 *   data-snow      force snow to settle on an element
 *   data-no-snow   keep snow off an element and everything inside it
 *
 * FROM CODE: KaddersSnow.start(), KaddersSnow.stop(), KaddersSnow.destroy()
 */
(function () {
  'use strict';
  if (window.KaddersSnow) return;

  /* ---------- settings ---------- */

  const opt = (document.currentScript && document.currentScript.dataset) || {};
  const CONFIG = {
    until: opt.until || '2027-01-02',
    density: Math.min(2, Math.max(0.2, parseFloat(opt.density) || 1)),
    lights: opt.lights || 'header',
    markedOnly: opt.markedOnly === 'on',
    canThrow: opt.throw !== 'off',
    zIndex: 60, // above the site header (50), below pop-up messages (9999)
    maxBall: 42
  };

  const end = CONFIG.until.split('-').map(Number);
  if (new Date() > new Date(end[0], end[1] - 1, end[2], 23, 59, 59)) return;

  /* ---------- helpers ---------- */

  const PI2 = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const isTouchViewport = () => window.matchMedia('(pointer: coarse)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  const table = Array.from({ length: 256 }, Math.random);
  const noise = (x) => {
    const i = Math.floor(x);
    return lerp(table[i & 255], table[(i + 1) & 255], ease(x - i));
  };

  // White snow disappears on a white page, so every shape carries a blue shade.
  const SNOW = { light: '#ffffff', mid: '#eef6fe', shade: '#cfe2f6', deep: '#a3c6ea' };

  /* ---------- canvas ---------- */

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;opacity:0;transition:opacity .5s;z-index:' + CONFIG.zIndex;
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, quality = 1;

  function sizeCanvas() {
    W = document.documentElement.clientWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 5e6) dpr = Math.min(dpr, 1.5);
    if (quality < 1) dpr = 1;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
  }

  /* ---------- piles: a row of snow heights along an edge ---------- */

  class Pile {
    constructor(cell) {
      this.cell = cell;
      this.left = 0; this.top = 0; this.w = 0; this.n = 0;
      this.seed = Math.random() * 200;
    }
    // capAt(x) = how deep snow can get there. baseAt(x) = drop of a rounded corner.
    shape(w, capAt, baseAt, fill) {
      const n = Math.max(3, Math.ceil(w / this.cell) + 1);
      const h = new Float32Array(n), cap = new Float32Array(n), base = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * w;
        cap[i] = capAt(x);
        base[i] = baseAt ? baseAt(x) : 0;
        h[i] = this.n ? this.h[Math.round((i / (n - 1)) * (this.n - 1))] : cap[i] * fill;
      }
      this.step = w / (n - 1);
      this.w = w; this.n = n; this.h = h; this.cap = cap; this.base = base;
    }
    index(X) { return clamp(Math.round((X - this.left) / this.step), 0, this.n - 1); }
    has(X) { return X >= this.left && X <= this.left + this.w; }
    surface(X) { const i = this.index(X); return this.top + this.base[i] - this.h[i]; }
    add(X, amount, spread, over) {
      const c = (X - this.left) / this.step, s = Math.max(1, spread / this.step);
      const a = Math.max(0, Math.floor(c - s * 2)), b = Math.min(this.n - 1, Math.ceil(c + s * 2));
      for (let i = a; i <= b; i++) {
        const d = (i - c) / s, g = amount * Math.exp(-d * d);
        this.h[i] += over ? g * Math.min(1, this.cap[i] / 6) : this.cap[i] < 1.5 ? 0 : g * Math.max(0, 1 - this.h[i] / this.cap[i]);
      }
    }
    // Scoop snow out under a round ball. Returns how much came off.
    carve(X, Y, r) {
      let got = 0;
      const a = this.index(X - r), b = this.index(X + r);
      for (let i = a; i <= b; i++) {
        const dx = this.left + i * this.step - X;
        const bottom = Y + Math.sqrt(Math.max(0, r * r - dx * dx)) * 0.8;
        const keep = Math.max(0, this.top + this.base[i] - bottom);
        if (this.h[i] > keep) { const cut = (this.h[i] - keep) * 0.5; this.h[i] -= cut; got += cut * this.step; }
      }
      return got;
    }
    settle(dt, rate) {
      const h = this.h, cap = this.cap, max = this.step * 1.5;
      for (let i = 0; i < this.n; i++) {
        if (h[i] < cap[i]) h[i] += (cap[i] - h[i]) * rate * dt;
        else h[i] -= (h[i] - cap[i]) * Math.min(1, 0.35 * dt);
      }
      for (let i = 0; i < this.n - 1; i++) { // steep snow slides down
        const d = h[i] - h[i + 1];
        if (d > max) { const m = (d - max) * 0.25; h[i] -= m; h[i + 1] += m; }
        else if (d < -max) { const m = (-d - max) * 0.25; h[i] += m; h[i + 1] -= m; }
      }
    }
    trace(c, yOf, a, z) {
      const s = this.step;
      c.moveTo(a * s, yOf(a));
      for (let i = a + 1; i < z; i++) {
        c.quadraticCurveTo(i * s, yOf(i), (i + 0.5) * s, (yOf(i) + yOf(i + 1)) / 2);
      }
      c.lineTo(z * s, yOf(z));
    }
  }

  /* ---------- finding things snow can sit on ---------- */

  let ledges = [];            // { el, pile, rect, on, fixed, alpha, clear }
  const byEl = new Map();
  let fixedRoots = [], covers = [];
  const ground = new Pile(6);

  const alphaOf = (c) => {
    if (!c || c === 'transparent') return 0;
    const slash = c.match(/\/\s*([\d.]+)(%?)/);
    if (slash) return slash[2] ? slash[1] / 100 : +slash[1];
    const rgba = c.match(/^rgba\([^)]*,\s*([\d.]+)\)$/);
    return rgba ? +rgba[1] : 1;
  };
  const hasShadow = (s) => s !== 'none' && s.split(/,(?![^(]*\))/).some((p) => {
    const colour = p.match(/[a-z]+\([^)]*\)/i);
    return !/inset/.test(p) && alphaOf(colour && colour[0]) > 0.03 && /[1-9][\d.]*px/.test(p);
  });
  const behind = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const c = getComputedStyle(p).backgroundColor;
      if (alphaOf(c) > 0.5) return c;
    }
    return 'rgb(255, 255, 255)';
  };
  const radius = (v, w, h) => {
    const n = parseFloat(v) || 0;
    return Math.min(/%/.test(v) ? (n / 100) * w : n, w / 2, h / 2);
  };
  const SKIP = 'input,textarea,select,option,script,style,canvas,iframe,[data-no-snow],[data-no-snow] *,[aria-hidden="true"] input';

  function qualifies(el, r, cs, inFixed) {
    if (el.hasAttribute('data-snow')) return true;
    if (CONFIG.markedOnly) return false;
    if (r.width > W * (inFixed ? 0.99 : 0.96)) return false;
    // Boxes drawn around a form field stay clear, so labels above them can be read.
    if (r.height < 120 && el.querySelector('input:not([type="hidden"]),select,textarea')) return false;
    const rad = radius(cs.borderTopLeftRadius, r.width, r.height);
    if (Math.abs(r.width - r.height) < 12 && rad > r.height * 0.45) return false; // circles
    if (el.tagName === 'IMG' || el.tagName === 'VIDEO') {
      return r.width >= 120 && r.height >= 90 && (rad >= 8 || cs.objectFit === 'cover');
    }
    const solid = alphaOf(cs.backgroundColor) > 0.3 && cs.backgroundColor !== behind(el);
    const border = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && alphaOf(cs.borderTopColor) > 0.04;
    return solid || hasShadow(cs.boxShadow) || (border && rad >= 8);
  }

  function scan() {
    const found = [];
    const roots = [];
    const all = document.body.getElementsByTagName('*');
    for (let i = 0; i < all.length; i++) {
      const el = all[i];
      if (el instanceof SVGElement || el === canvas || el === ui.host) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 70 || r.height < 28) continue;
      const cs = getComputedStyle(el);
      const root = roots.find((x) => x.contains(el));
      if (cs.position === 'fixed' && !root) roots.push(el);
      if (el.matches(SKIP) || cs.visibility === 'hidden') continue;
      const inFixed = !!root || cs.position === 'fixed';
      if (qualifies(el, r, cs, inFixed)) found.push({ el, r, cs, fixed: inFixed });
    }
    fixedRoots = roots;

    // Two boxes sharing one top edge should carry one pile, not two.
    const keep = [];
    for (const f of found) {
      const near = keep.find((k) => k.el.contains(f.el) && Math.abs(k.r.top - f.r.top) < 9);
      if (!near) keep.push(f);
    }
    const alive = new Set(keep.map((k) => k.el));
    for (const l of ledges) if (!alive.has(l.el)) l.dead = true;
    for (const k of keep) {
      let l = byEl.get(k.el);
      if (!l) {
        l = { el: k.el, pile: new Pile(5), on: false, alpha: 0, clear: 1, from: 0, to: 1 };
        byEl.set(k.el, l);
        ledges.push(l);
        watcher.observe(k.el);
      }
      l.dead = false;
      l.fixed = k.fixed;
      const parent = keep.find((p) => p !== k && p.el.contains(k.el) && k.r.top - p.r.top < 30);
      l.room = parent ? Math.max(5, (k.r.top - p0(parent, k)) * 0.62) : 99;
      l.rl = radius(k.cs.borderTopLeftRadius, k.r.width, k.r.height);
      l.rr = radius(k.cs.borderTopRightRadius, k.r.width, k.r.height);
      if (!l.rl && k.el.tagName === 'IMG' && k.el.parentElement) {
        const p = k.el.parentElement, pr = p.getBoundingClientRect();
        if (Math.abs(pr.top - k.r.top) < 3) l.rl = l.rr = radius(getComputedStyle(p).borderTopLeftRadius, pr.width, pr.height);
      }
    }
    findCovers();
  }
  const p0 = (parent) => parent.r.top;

  // Solid parts of a fixed header hide the snow on cards that scroll under them.
  function findCovers() {
    covers = [];
    const look = (el, depth) => {
      const r = el.getBoundingClientRect();
      if (r.width < 150 || r.height < 28) return;
      const cs = getComputedStyle(el);
      if (alphaOf(cs.backgroundColor) > 0.6 && cs.visibility !== 'hidden' && +cs.opacity > 0.5) {
        covers.push({ el, r: radius(cs.borderTopLeftRadius, r.width, r.height) });
        return;
      }
      if (depth < 4) for (const k of el.children) look(k, depth + 1);
    };
    fixedRoots.forEach((el) => el.isConnected && look(el, 0));
  }

  const watcher = new IntersectionObserver((list) => {
    for (const e of list) { const l = byEl.get(e.target); if (l) l.on = e.isIntersecting; }
  }, { rootMargin: '40px 60px' });

  let scanTimer = 0;
  const rescan = (wait) => { // at most one scan every half second, however busy the page is
    if (scanTimer) return;
    scanTimer = setTimeout(() => { scanTimer = 0; if (running) scan(); }, wait || 500);
  };
  const mutations = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'childList' || fixedRoots.some((r) => r.contains(m.target))) { rescan(); return; }
    }
  });

  function shapeLedge(l, rect) {
    const w = rect.width, deep = Math.min(clamp(w * 0.062, 10, 25), rect.height * 0.36, l.room, l.fixed ? Math.max(5, rect.top * 0.85) : 99);
    const seed = l.pile.seed, rl = l.rl, rr = l.rr;
    const age = (performance.now() - startedAt) / 1000;
    const drop = (x) => {
      if (x < rl) return rl - Math.sqrt(Math.max(0, rl * rl - (rl - x) * (rl - x)));
      if (x > w - rr) { const d = x - (w - rr); return rr - Math.sqrt(Math.max(0, rr * rr - d * d)); }
      return 0;
    };
    l.deep = deep;
    l.pile.shape(w, (x) => {
      const corner = x < rl ? drop(x) / rl : x > w - rr ? drop(x) / (rr || 1) : 0;
      const e = 1 - clamp(Math.min(x, w - x) / (deep * 1.5), 0, 1), edge = Math.sqrt(1 - e * e); // pillow-shaped ends
      return deep * edge * Math.pow(1 - corner, 1.6) * (0.5 + 0.4 * noise(seed + x / 46) + 0.24 * noise(seed + 40 + x / 17));
    }, drop, clamp(1 - Math.exp(-age * 0.05), 0.3, 0.8));
  }

  function shapeGround() {
    const g = clamp(H * 0.062, 26, 50), seed = ground.seed;
    const blocks = fixedRoots.map((e) => e.getBoundingClientRect())
      .filter((r) => r.bottom > H - 90 && r.height > 20 && r.height < 160 && r.width < W * 0.6);
    ground.shape(W, (x) => {
      const bank = 1 + 0.55 * Math.pow(Math.abs(x / W - 0.5) * 2, 4);
      let cap = g * bank * (0.6 + 0.4 * noise(seed + x / 130) + 0.12 * noise(seed + x / 31));
      for (const b of blocks) if (x > b.left - 18 && x < b.right + 18) cap = Math.min(cap, Math.max(8, H - b.bottom + 4));
      return cap;
    }, null, 0.3);
    ground.left = 0;
  }

  /* ---------- falling snow ---------- */

  let flakes = [];
  const sprites = [];

  function makeSprites() {
    const dot = document.createElement('canvas');
    dot.width = dot.height = 32;
    let c = dot.getContext('2d');
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 15);
    g.addColorStop(0, 'rgba(168,206,242,1)');
    g.addColorStop(0.5, 'rgba(176,211,244,.9)');
    g.addColorStop(1, 'rgba(190,219,247,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
    sprites.push(dot);
    for (let k = 0; k < 2; k++) {
      const s = document.createElement('canvas');
      s.width = s.height = 64;
      c = s.getContext('2d');
      c.translate(32, 32);
      c.lineCap = 'round';
      for (const pass of [['rgba(255,255,255,.95)', 8], ['rgba(96,156,216,.95)', 4]]) {
        c.strokeStyle = pass[0];
        c.lineWidth = pass[1];
        for (let a = 0; a < 6; a++) {
          c.save();
          c.rotate((a * Math.PI) / 3);
          c.beginPath();
          c.moveTo(0, 0); c.lineTo(0, -26);
          c.moveTo(0, k ? -12 : -16); c.lineTo(k ? 8 : 7, k ? -19 : -23);
          c.moveTo(0, k ? -12 : -16); c.lineTo(k ? -8 : -7, k ? -19 : -23);
          c.stroke();
          c.restore();
        }
      }
      sprites.push(s);
    }
  }

  function resetFlake(f, anywhere) {
    f.z = Math.random();
    f.crystal = f.z > 0.55 && Math.random() < 0.3;
    f.r = f.crystal ? rnd(6, 10) : 1.7 + f.z * 3.1;
    f.x = rnd(-40, W + 40);
    f.y = anywhere ? rnd(-20, H) : rnd(-60, -10);
    f.v = (34 + f.z * 62) * rnd(0.85, 1.15);
    f.sway = rnd(8, 24); f.phase = rnd(0, PI2); f.speed = rnd(0.5, 1.3);
    f.rot = rnd(0, PI2); f.spin = rnd(-0.9, 0.9);
    f.s = f.crystal ? 1 + (Math.random() * 2 | 0) : 0;
    return f;
  }
  function fillFlakes() {
    const n = Math.round(clamp((W * H) / 6800, 38, 210) * CONFIG.density * quality);
    while (flakes.length < n) flakes.push(resetFlake({}, true));
    flakes.length = n;
  }

  /* ---------- fairy lights ---------- */

  let bulbs = [], bar = null;
  const COLOURS = ['#e5484d', '#f2b134', '#2f9e60', '#0392ea'];

  function hangLights() {
    bulbs = [];
    if (CONFIG.lights === 'off') return;
    try { bar = document.querySelector(CONFIG.lights); } catch (e) { bar = null; }
    if (!bar || bar.getBoundingClientRect().height < 12) { bar = null; return; }
    const span = 132, spans = Math.max(2, Math.round(W / span)), per = 4;
    for (let s = 0; s < spans; s++) {
      for (let k = 0; k < per; k++) {
        bulbs.push({ u: (s + (k + 0.5) / per) / spans, k: (k + 0.5) / per, c: COLOURS[(s * per + k) % 4], a: 0, va: 0, t: rnd(0, PI2) });
      }
    }
    bulbs.spans = spans;
  }
  const SAG = 5;
  const wireY = (k) => SAG * 4 * k * (1 - k);
  function nudgeLights(x, y, force) {
    if (!bar) return;
    const top = bar.getBoundingClientRect().bottom;
    for (const b of bulbs) {
      const d = Math.hypot(b.u * W - x, top + 10 - y);
      if (d < 70) b.va += force * (1 - d / 70);
    }
  }

  /* ---------- snowballs ---------- */

  let hold = null, tap = null, balls = [], bits = [], splats = [];
  const mouse = { x: -999, y: -999, vx: 0 };
  const lump = (a, seed) => 1 + 0.055 * Math.sin(a * 3 + seed) + 0.04 * Math.sin(a * 5 + seed * 2.1) + 0.025 * Math.sin(a * 9 + seed);

  function newBall(x, y, r) {
    return { x, y, r, rot: 0, seed: rnd(0, 9), vx: 0, vy: 0, scale: 1,
      pits: Array.from({ length: 22 }, (v, i) => [rnd(0, PI2), Math.sqrt(Math.random()) * 0.84, i < 6 ? rnd(0.13, 0.24) : rnd(0.018, 0.045), rnd(0.45, 0.8), rnd(0, 3)]) };
  }
  function puff(x, y, n, speed, size, dx, dy) {
    n = Math.round(n * quality);
    for (let i = 0; i < n && bits.length < 420; i++) {
      const a = rnd(0, PI2), s = speed * Math.pow(Math.random(), 0.6);
      bits.push({ x, y, vx: Math.cos(a) * s + (dx || 0), vy: Math.sin(a) * s + (dy || 0) - speed * 0.25, r: rnd(0.25, 1) * size, life: 1, fade: rnd(0.9, 1.7) });
    }
  }

  // Fly "into" the page: the ball gets smaller, then bursts on whatever it lands on.
  function launch(b, dx, dy, time, arc) {
    b.mode = 'fly'; b.x0 = b.x; b.y0 = b.y; b.dx = dx; b.dy = dy; b.u = 0; b.time = time; b.arc = arc;
    b.spin = clamp(dx / 40, -14, 14) || 4;
    balls.push(b);
  }
  function release(vx, vy) {
    const b = hold;
    hold = null;
    document.documentElement.classList.remove('ksnow-hold');
    const speed = Math.hypot(vx, vy);
    if (speed < 170) { b.mode = 'drop'; b.vx = vx * 0.4; b.vy = Math.max(0, vy * 0.4); balls.push(b); return; }
    const k = Math.min(1, 2600 / speed) * 0.36;
    let dx = vx * k, dy = vy * k;
    // Hard throws stop at the edge of the screen instead of getting lost.
    const fit = Math.min(1,
      dx > 0 ? (W - 24 - b.x) / dx : dx < 0 ? (24 - b.x) / dx : 1,
      dy > 0 ? (H - 12 - b.y) / dy : dy < 0 ? (24 - b.y) / dy : 1);
    dx *= Math.max(0.05, fit); dy *= Math.max(0.05, fit);
    const dist = Math.hypot(dx, dy);
    launch(b, dx, dy, clamp(0.3 + dist / 2600, 0.34, 0.66), Math.min(54, dist * 0.13));
    dismissHint();
  }
  function toss(x, y) {
    const fromX = clamp(x + rnd(-150, 150), 20, W - 20);
    const b = newBall(fromX, H + 14, 19);
    ground.carve(fromX, H - 14, 20);
    puff(fromX, ground.surface(fromX), 8, 120, 3, 0, -80);
    launch(b, x - fromX, y - b.y, clamp(0.36 + (H - y) / 3200, 0.4, 0.62), 46);
    dismissHint();
  }

  function land(b) {
    const { x, y } = b, r = b.r * b.scale;
    if (y > ground.surface(x) - 4) { plop(b, ground); return; }
    const dirX = b.dx * 0.35, dirY = b.dy * 0.2;
    puff(x, y, 16 + r * 1.3, 150 + r * 9, 1.6 + r * 0.2, dirX, dirY);
    nudgeLights(x, y, 16);

    const hit = document.elementFromPoint(x, y) || document.body;
    const rect = hit.getBoundingClientRect();
    splats.push({
      el: hit, dx: x - rect.left, dy: y - rect.top, size: r * 2.5, age: 0, slide: rnd(7, 16),
      fixed: fixedRoots.some((f) => f.contains(hit)), img: paintSplat(r * 2.5, Math.atan2(b.dy, b.dx))
    });
    if (splats.length > 14) splats.shift();

    // Snow resting near the hit gets knocked off.
    for (const l of ledges) {
      if (!l.on || !l.rect || l.alpha < 0.5) continue;
      const q = l.rect;
      if (x < q.left - 30 || x > q.right + 30 || y < q.top - 40 || y > q.bottom + 10) continue;
      const reach = 60 + r * 3, p = l.pile;
      for (let i = 0; i < p.n; i++) {
        const X = p.left + i * p.step, f = 1 - Math.abs(X - x) / reach;
        if (f <= 0 || p.h[i] < 1) continue;
        const off = p.h[i] * 0.8 * f;
        p.h[i] -= off;
        if (Math.random() < 0.55) bits.push({ x: X, y: p.top + p.base[i] - p.h[i], vx: rnd(-40, 40), vy: rnd(-90, 10), r: rnd(1.2, 1.5 + off * 0.28), life: 1, fade: rnd(0.7, 1.2) });
      }
    }
    shake(hit, b);
  }

  function shake(hit, b) {
    let el = hit;
    while (el && el !== document.body && !byEl.has(el)) el = el.parentElement;
    if (!el || el === document.body) el = /^(H[1-6]|P|IMG|SPAN|LI)$/.test(hit.tagName) ? hit : null;
    if (!el || !el.animate) return;
    const r = el.getBoundingClientRect();
    if (r.width * r.height > W * H * 0.4) return;
    const len = Math.hypot(b.dx, b.dy) || 1, p = 2.5 + b.r * 0.13;
    const mx = (b.dx / len) * p, my = (b.dy / len) * p, tilt = clamp((b.x - (r.left + r.width / 2)) / r.width, -0.5, 0.5) * Math.min(3, 900 / r.width);
    try {
      el.animate([1, -0.5, 0.25, -0.1, 0].map((k) => ({ transform: `translate(${mx * k}px,${my * k}px) rotate(${tilt * k}deg)` })),
        { duration: 460, easing: 'ease-out', composite: 'add' });
    } catch (e) { /* older browser: no shake */ }
  }

  function plop(b, pile) {
    const r = b.r * b.scale;
    pile.add(b.x, r * 0.95, r * 0.95, true);
    puff(b.x, pile.surface(b.x), 8 + r * 0.6, 110 + r * 3, 1.4 + r * 0.12, 0, -70);
  }

  function paintSplat(size, angle) {
    const c = document.createElement('canvas'), k = dpr;
    c.width = c.height = Math.ceil(size * 2 * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(size, size);
    const dots = [];
    for (let i = 0; i < 20; i++) { // packed middle
      const a = rnd(0, PI2), d = size * 0.36 * Math.sqrt(Math.random());
      dots.push([Math.cos(a) * d, Math.sin(a) * d, size * rnd(0.1, 0.21)]);
    }
    for (let i = 0; i < 26; i++) { // loose crumbs, more of them on the far side
      const a = i < 15 ? angle + rnd(-0.8, 0.8) : rnd(0, PI2), d = size * rnd(0.46, 0.9);
      dots.push([Math.cos(a) * d, Math.sin(a) * d, size * 0.13 * (1.1 - d / size) * rnd(0.5, 1.5)]);
    }
    for (const layer of [['#8fb8e2', 1.4, 2.4, 1], [SNOW.shade, 0, 0, 1], [SNOW.mid, -size * 0.02, -size * 0.028, 0.86], [SNOW.light, -size * 0.035, -size * 0.05, 0.62]]) {
      g.fillStyle = layer[0];
      g.beginPath();
      for (const d of dots) { g.moveTo(d[0] + layer[1] + d[2] * layer[3], d[1] + layer[2]); g.arc(d[0] + layer[1], d[1] + layer[2], d[2] * layer[3], 0, PI2); }
      g.fill();
    }
    return c;
  }

  /* ---------- mouse and touch ---------- */

  const CONTROLS = 'a,button,input,textarea,select,label,summary,video,audio,iframe,[role="button"],[role="link"],[role="tab"],[role="menuitem"],[role="slider"],[contenteditable=""],[contenteditable="true"],[data-no-snow]';
  const pileAt = (x, y) => {
    if (y > ground.surface(x) && y <= H) return ground;
    for (const l of ledges) {
      if (l.on && l.alpha > 0.5 && l.pile.n && l.pile.has(x)) {
        const s = l.pile.surface(x), i = l.pile.index(x);
        if (y > s - 5 && y < l.pile.top + l.pile.base[i] + 5 && l.pile.h[i] > 2) return l.pile;
      }
    }
    return null;
  };
  // Text must stay selectable, so a press that starts on real letters is left alone.
  function onText(x, y) {
    let node = null;
    if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); node = p && p.offsetNode; }
    else if (document.caretRangeFromPoint) { const p = document.caretRangeFromPoint(x, y); node = p && p.startContainer; }
    if (!node || node.nodeType !== 3) return false;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) if (x > r.left - 4 && x < r.right + 4 && y > r.top - 2 && y < r.bottom + 2) return true;
    return false;
  }
  function isFree(target, x, y) {
    if (!(target instanceof Element) || x >= W || target === ui.host) return false;
    if (target.closest(CONTROLS) || getComputedStyle(target).cursor === 'pointer') return false;
    return !!pileAt(x, y) || !onText(x, y);
  }

  let swallowClick = false;
  const events = {
    pointerdown(e) {
      if (!CONFIG.canThrow || e.button !== 0 || hold || !e.isPrimary || !isFree(e.target, e.clientX, e.clientY)) return;
      const now = performance.now();
      if (e.pointerType === 'touch') { tap = { x: e.clientX, y: e.clientY, t: now }; return; }
      hold = newBall(e.clientX, e.clientY, 5);
      hold.t = now; hold.sx = e.clientX; hold.sy = e.clientY; hold.moved = 0;
      hold.trail = [[now, e.clientX, e.clientY]];
      mouse.x = e.clientX; mouse.y = e.clientY;
      document.documentElement.classList.remove('ksnow-over');
      document.documentElement.classList.add('ksnow-hold');
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    },
    mousedown(e) { if (hold) e.preventDefault(); },
    dragstart(e) { if (hold) e.preventDefault(); },
    pointermove(e) {
      if (e.pointerType === 'touch') { if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) tap = null; return; }
      mouse.vx = e.clientX - mouse.x;
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (Math.abs(mouse.vx) > 2) nudgeLights(e.clientX, e.clientY, clamp(mouse.vx, -20, 20) * 0.12);
      if (hold) {
        hold.moved = Math.max(hold.moved, Math.hypot(e.clientX - hold.sx, e.clientY - hold.sy));
        hold.trail.push([performance.now(), e.clientX, e.clientY]);
        if (hold.trail.length > 24) hold.trail.shift();
      } else {
        const over = CONFIG.canThrow && !!pileAt(mouse.x, mouse.y) && isFree(e.target, mouse.x, mouse.y);
        document.documentElement.classList.toggle('ksnow-over', over);
      }
    },
    pointerup(e) {
      const now = performance.now();
      if (e.pointerType === 'touch') { if (tap && now - tap.t < 300) toss(tap.x, tap.y); tap = null; return; }
      if (!hold) return;
      if (now - hold.t < 220 && hold.moved < 8) {
        hold = null;
        document.documentElement.classList.remove('ksnow-hold');
        toss(e.clientX, e.clientY);
        return;
      }
      swallowClick = true;
      setTimeout(() => { swallowClick = false; }, 0);
      const recent = hold.trail.filter((p) => now - p[0] < 95);
      let vx = 0, vy = 0;
      if (recent.length > 1) {
        const a = recent[0], t = Math.max(0.012, (now - a[0]) / 1000);
        vx = (e.clientX - a[1]) / t; vy = (e.clientY - a[2]) / t;
      }
      release(vx, vy);
    },
    pointercancel() { tap = null; if (hold) release(0, 0); },
    click(e) { if (swallowClick) { e.preventDefault(); e.stopPropagation(); swallowClick = false; } }
  };
  const onBlur = () => { if (hold) release(0, 0); };

  /* ---------- one frame ---------- */

  let running = false, raf = 0, last = 0, startedAt = 0, tick = 0, slow = 0, wind = 0, rectTurn = 0;

  function update(dt, now) {
    tick++;
    const t = now / 1000;
    wind = Math.sin(t * 0.23) * 16 + Math.sin(t * 0.61 + 2) * 9;
    if (tick % 10 === 0) findCovers();

    // piles follow their elements
    for (let i = ledges.length - 1; i >= 0; i--) {
      const l = ledges[i];
      if (l.dead || !l.el.isConnected) {
        l.alpha -= dt * 5;
        if (l.alpha <= 0) { watcher.unobserve(l.el); byEl.delete(l.el); ledges.splice(i, 1); }
        continue;
      }
      if (!l.on) { l.alpha = 0; continue; }
      const r = l.rect = l.el.getBoundingClientRect();
      if (r.width < 40) continue;
      if (Math.abs(l.pile.w - r.width) > 2) shapeLedge(l, r);
      l.pile.left = r.left; l.pile.top = r.top;
      l.pile.settle(dt, 0.05 * CONFIG.density);
      l.alpha = clamp(l.alpha + (l.clear ? dt * 4 : -dt * 7), 0, 1);
    }
    checkCovered();
    ground.top = H;
    ground.settle(dt, 0.045 * CONFIG.density);

    // flakes
    for (const f of flakes) {
      const before = f.y;
      f.phase += f.speed * dt;
      f.x += (Math.sin(f.phase) * f.sway + wind * (0.4 + f.z)) * dt;
      f.y += f.v * dt;
      f.rot += f.spin * dt;
      if (hold) { // snow near the hand is drawn into the ball
        const dx = hold.x - f.x, dy = hold.y - f.y, d = Math.hypot(dx, dy);
        if (d < hold.r + 4) { resetFlake(f); continue; }
        if (d < 130) { f.x += (dx / d) * 150 * dt; f.y += (dy / d) * 150 * dt; }
      }
      if (f.z > 0.3 && f.x > 0 && f.x < W) {
        if (f.y >= ground.surface(f.x)) { ground.add(f.x, 1.4, 10); resetFlake(f); continue; }
        for (const l of ledges) {
          if (!l.on || l.alpha < 0.5 || !l.pile.n || !l.pile.has(f.x)) continue;
          const s = l.pile.surface(f.x);
          if (before <= s && f.y >= s && l.pile.cap[l.pile.index(f.x)] > 2) { l.pile.add(f.x, 1.7, 8); resetFlake(f); break; }
        }
      }
      if (f.y > H + 14) { resetFlake(f); continue; }
      if (f.x < -45) f.x = W + 40; else if (f.x > W + 45) f.x = -40;
    }

    // ball in the hand
    if (hold) {
      const px = hold.x, py = hold.y, follow = 1 - Math.exp(-dt * 26);
      hold.x += (mouse.x - hold.x) * follow;
      hold.y += (mouse.y - hold.y) * follow;
      hold.rot += (hold.x - px) / Math.max(12, hold.r);
      const room = 1 - hold.r / CONFIG.maxBall;
      hold.r += (hold.r < 13 ? 60 : 15) * Math.max(0, room) * dt;
      let got = ground.carve(hold.x, hold.y, hold.r);
      for (const l of ledges) if (l.on && l.alpha > 0.5 && l.pile.n && l.pile.has(hold.x) && Math.abs(l.pile.top - hold.y) < 70) got += l.pile.carve(hold.x, hold.y, hold.r);
      if (got > 1) {
        hold.r = Math.min(CONFIG.maxBall, hold.r + got * 0.02 * Math.max(0, room));
        if (Math.random() < 0.5) puff(hold.x, hold.y + hold.r * 0.8, 1, 80, 2.4, 0, -40);
      }
    }

    // balls in the air
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      if (b.mode === 'fly') {
        b.u = Math.min(1, b.u + dt / b.time);
        const k = 1 - Math.pow(1 - b.u, 1.5);
        b.x = b.x0 + b.dx * k;
        b.y = b.y0 + b.dy * k - Math.sin(Math.PI * k) * b.arc;
        b.scale = lerp(1.08, 0.66, b.u);
        b.rot += b.spin * dt;
        if (tick % 2 && b.u < 0.9) bits.push({ x: b.x, y: b.y, vx: rnd(-20, 20), vy: rnd(-10, 30), r: rnd(0.8, 2.2), life: 0.8, fade: 2 });
        nudgeLights(b.x, b.y, 1.5);
        if (b.u >= 1) { balls.splice(i, 1); land(b); }
      } else {
        const before = b.y + b.r * 0.6;
        b.vy += 1900 * dt;
        b.x = clamp(b.x + b.vx * dt, 4, W - 4); b.y += b.vy * dt; b.rot += (b.vx * dt) / b.r;
        const now2 = b.y + b.r * 0.6;
        let on = now2 >= ground.surface(b.x) ? ground : null;
        if (!on) for (const l of ledges) {
          if (!l.on || l.alpha < 0.5 || !l.pile.n || !l.pile.has(b.x)) continue;
          const s = l.pile.surface(b.x);
          if (before <= s + 2 && now2 >= s) { on = l.pile; break; }
        }
        if (on) { balls.splice(i, 1); plop(b, on); }
      }
    }

    // loose bits of snow
    for (let i = bits.length - 1; i >= 0; i--) {
      const p = bits[i];
      p.vy += 1000 * dt; p.vx *= 1 - 1.4 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.life -= p.fade * dt;
      if (p.y > ground.surface(p.x) && p.x > 0 && p.x < W) { ground.add(p.x, p.r * 0.5, 8, true); p.life = 0; }
      if (p.life <= 0) { bits[i] = bits[bits.length - 1]; bits.pop(); }
    }
    for (let i = splats.length - 1; i >= 0; i--) {
      splats[i].age += dt;
      if (splats[i].age > 5 || !splats[i].el.isConnected) splats.splice(i, 1);
    }
    for (const b of bulbs) {
      b.va += (-b.a * 60 - b.va * 2.2 + wind * 0.02) * dt;
      b.a = clamp(b.a + b.va * dt, -1.1, 1.1);
    }
  }

  // Hide piles whose edge is behind a menu, a slider mask and so on. A few per frame.
  function checkCovered() {
    const list = ledges.filter((l) => l.on && l.rect && l.pile.n);
    for (let k = 0; k < Math.min(5, list.length); k++) {
      const l = list[rectTurn++ % list.length], p = l.pile, q = l.rect;
      if (l.el.hasAttribute('data-snow')) {
        l.clear = 1;
        l.from = 0;
        l.to = 1;
        continue;
      }
      if (q.top < 0 || q.top > H - 4) continue;
      const n = clamp(Math.round(p.w / 60), 3, 9);
      let first = -1, final = -1, inFirst = -1, inFinal = -1; // in* = first and last points on screen
      for (let i = 0; i < n; i++) {
        const f = lerp(0.06, 0.94, i / (n - 1)), x = q.left + p.w * f;
        if (x < 0 || x >= W) continue;
        if (inFirst < 0) inFirst = f;
        inFinal = f;
        const hit = document.elementFromPoint(x, q.top + p.base[p.index(x)] + 3);
        if (hit && (hit === l.el || l.el.contains(hit) || hit.contains(l.el) || l.el.parentElement === hit.parentElement)) { if (first < 0) first = f; final = f; }
      }
      let shown = first >= 0;
      if (shown && l.el.checkVisibility) shown = l.el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      l.clear = shown ? 1 : 0;
      l.from = first === inFirst ? -0.1 : first;
      l.to = final === inFinal ? 1.1 : final;
    }
  }

  /* ---------- drawing ---------- */

  const clipCovers = () => {
    for (const c of covers) {
      const r = c.el.getBoundingClientRect();
      if (r.width < 10) continue;
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      if (ctx.roundRect) ctx.roundRect(r.left, r.top, r.width, r.height, c.r); else ctx.rect(r.left, r.top, r.width, r.height);
      ctx.clip('evenodd');
    }
  };

  function drawFlakes(near) {
    for (const f of flakes) {
      if (f.z > 0.6 !== near) continue;
      ctx.globalAlpha = 0.55 + f.z * 0.45;
      const s = f.r * (f.s ? 1 : 1.35);
      if (f.s) {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
        ctx.drawImage(sprites[f.s], -s, -s, s * 2, s * 2);
        ctx.restore();
      } else ctx.drawImage(sprites[0], f.x - s, f.y - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawLedge(l) {
    const p = l.pile;
    if (!p.n || l.alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = l.alpha;
    ctx.translate(p.left, p.top);
    if (l.from > 0 || l.to < 1) { ctx.beginPath(); ctx.rect(p.w * l.from, -80, p.w * (l.to - l.from), 160); ctx.clip(); }
    // Bare stretches (steep corners, snow that was knocked off) are skipped.
    let start = -1;
    for (let i = 0; i <= p.n; i++) {
      const snowy = i < p.n && p.h[i] > 0.8;
      if (snowy && start < 0) start = i;
      if (!snowy && start >= 0) { if (i - start > 2) drawRun(p, l.deep, start, i - 1); start = -1; }
    }
    ctx.restore();
  }
  function drawRun(p, deep, a, z) {
    const end = (i) => Math.min(1, (i - a) / 2, (z - i) / 2); // round off both ends
    const top = (i) => p.base[i] - p.h[i] * (0.25 + 0.75 * end(i));
    const hang = (i) => p.base[i] + Math.min(p.h[i] * 0.4, 6) * (0.15 + 1.2 * noise(p.seed + i * 0.37)) * end(i);
    const outline = (drop) => {
      ctx.beginPath();
      p.trace(ctx, top, a, z);
      for (let i = z; i > a; i--) ctx.quadraticCurveTo(i * p.step, hang(i) + drop, (i - 0.5) * p.step, (hang(i) + hang(i - 1)) / 2 + drop);
      ctx.closePath();
    };
    outline(2.2);
    ctx.fillStyle = 'rgba(40,92,150,.2)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(98,152,208,.34)'; // soft edge so it reads on white
    ctx.lineWidth = 3;
    ctx.stroke();
    const g = ctx.createLinearGradient(0, -deep * 0.95, 0, 5);
    g.addColorStop(0, SNOW.light); g.addColorStop(0.4, '#eaf3fd'); g.addColorStop(0.75, '#cde1f5'); g.addColorStop(1, '#bad5f0');
    outline(0);
    ctx.fillStyle = g;
    ctx.fill();
  }

  function drawGround() {
    const p = ground;
    ctx.save();
    ctx.translate(0, H);
    // soft bank behind, slightly out of step with the front one
    ctx.beginPath();
    ctx.moveTo(0, 4);
    for (let x = 0; x <= W + 24; x += 24) {
      const i = clamp(Math.round(x / p.step), 0, p.n - 1);
      ctx.lineTo(x, -p.h[i] * 0.72 - Math.min(p.h[i], 12) * (0.35 + 0.75 * noise(p.seed + 60 + x / 95)));
    }
    ctx.lineTo(W, 4);
    ctx.closePath();
    ctx.fillStyle = 'rgba(190,215,241,.72)';
    ctx.fill();
    const g = ctx.createLinearGradient(0, -50, 0, 0);
    g.addColorStop(0, SNOW.light); g.addColorStop(0.5, '#f3f8fe'); g.addColorStop(1, '#c9dff5');
    ctx.beginPath();
    p.trace(ctx, (i) => -p.h[i], 0, p.n - 1);
    ctx.lineTo(W, 4); ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(110,162,216,.28)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }

  function drawLights(now) {
    if (!bar || !bar.isConnected) return;
    const top = bar.getBoundingClientRect().bottom;
    if (top < -30 || top > H) return;
    const span = W / bulbs.spans;
    ctx.save();
    clipCovers();
    ctx.beginPath();
    for (let s = 0; s < bulbs.spans; s++) { ctx.moveTo(s * span, top); ctx.quadraticCurveTo((s + 0.5) * span, top + SAG * 2, (s + 1) * span, top); }
    ctx.strokeStyle = '#23394d';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    for (const b of bulbs) {
      const lit = 0.62 + 0.38 * Math.sin(now / 620 + b.t);
      ctx.save();
      ctx.translate(b.u * W, top + wireY(b.k));
      ctx.rotate(b.a);
      ctx.fillStyle = b.c;
      ctx.globalAlpha = 0.2 * lit;
      ctx.beginPath(); ctx.arc(0, 6.5, 10, 0, PI2); ctx.fill();
      ctx.globalAlpha = 0.55 + 0.45 * lit;
      ctx.beginPath(); ctx.ellipse(0, 6.4, 3.1, 4.4, 0, 0, PI2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#23394d'; ctx.fillRect(-1.6, 0, 3.2, 2.8);
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.ellipse(-1, 5, 0.8, 1.5, 0.3, 0, PI2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawBall(b, height) {
    const r = b.r * b.scale;
    const sx = b.x + r * 0.25 + height * 16, sy = b.y + r * 0.4 + height * 24;
    let g = ctx.createRadialGradient(sx, sy, r * 0.3, sx, sy, r * 1.35);
    g.addColorStop(0, 'rgba(32,78,130,.24)'); g.addColorStop(1, 'rgba(32,78,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sx, sy, r * 1.35, 0, PI2); ctx.fill();
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * PI2, q = r * lump(a - b.rot, b.seed);
      if (i) ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); else ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    ctx.closePath();
    g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
    g.addColorStop(0, SNOW.light); g.addColorStop(0.5, SNOW.mid); g.addColorStop(0.82, SNOW.shade); g.addColorStop(1, SNOW.deep);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,162,216,.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.clip();
    for (const p of b.pits) { // shallow dents: blue hollow with a lit lower lip
      const a = p[0] + b.rot, x = Math.cos(a) * p[1] * r, y = Math.sin(a) * p[1] * r, q = p[2] * r, big = p[2] > 0.1;
      if (big) {
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.ellipse(x + r * 0.03, y + r * 0.045, q, q * p[3], p[4] + b.rot, 0, PI2); ctx.fill();
      }
      ctx.fillStyle = big ? 'rgba(170,203,236,.24)' : 'rgba(110,162,216,.34)';
      ctx.beginPath(); ctx.ellipse(x, y, q, q * p[3], p[4] + b.rot, 0, PI2); ctx.fill();
    }
    ctx.restore();
  }

  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawFlakes(false);

    ctx.save();
    clipCovers();
    for (const l of ledges) if (l.on && !l.fixed) drawLedge(l);
    for (const s of splats) if (!s.fixed) drawSplat(s);
    ctx.restore();
    for (const l of ledges) if (l.on && l.fixed) drawLedge(l);
    for (const s of splats) if (s.fixed) drawSplat(s);

    drawLights(now);
    drawGround();

    // Each crumb is two overlapping blobs: blue underside first, then the lit top.
    for (const pass of [['#93bbe4', 0.5, 0.9, 1], ['#e6f0fb', 0, 0, 1], [SNOW.light, -0.22, -0.28, 0.68]]) {
      ctx.fillStyle = pass[0];
      ctx.beginPath();
      for (const p of bits) {
        const r = p.r * Math.min(1, p.life * 1.6) * pass[3], k = pass[1] < 0 ? p.r : 1;
        if (r < 0.25) continue;
        const x = p.x + pass[1] * k, y = p.y + pass[2] * k, q = r * 0.7, a = p.r * 7;
        const x2 = x + Math.cos(a) * r * 0.7, y2 = y + Math.sin(a) * r * 0.7;
        ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, PI2);
        ctx.moveTo(x2 + q, y2); ctx.arc(x2, y2, q, 0, PI2);
      }
      ctx.fill();
    }
    drawFlakes(true);
    for (const b of balls) drawBall(b, b.mode === 'fly' ? 1 - b.u : 0.2);
    if (hold && hold.r > 5.5) drawBall(hold, 0.75);
  }

  function drawSplat(s) {
    const r = s.el.getBoundingClientRect(), melt = clamp((s.age - 2.6) / 2.4, 0, 1);
    const y = r.top + s.dy + ease(clamp(s.age / 5, 0, 1)) * s.slide;
    const pop = s.age < 0.1 ? 0.7 + 3 * s.age : 1;
    ctx.globalAlpha = 1 - melt * melt;
    const w = s.size * pop * (1 - melt * 0.12);
    ctx.drawImage(s.img, r.left + s.dx - w, y - w, w * 2, w * 2 * (1 + melt * 0.14));
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const raw = now - last;
    last = now;
    if (raw > 400) return; // tab was asleep
    // Slow device: fewer flakes and a lighter canvas.
    slow = raw > 34 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 70 && quality === 1) { quality = 0.5; slow = 0; sizeCanvas(); fillFlakes(); }
    update(Math.min(raw / 1000, 0.05), now);
    draw(now);
  }

  /* ---------- on/off button and hint ---------- */

  const ui = { host: document.createElement('div') };
  function buildUi() {
    ui.host.id = 'kadders-snow-ui';
    ui.host.style.cssText = 'position:fixed;left:16px;bottom:16px;pointer-events:none;z-index:' // only the button itself takes clicks
      + (CONFIG.zIndex + 1);
    const root = ui.host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      :host{font:500 14px/1.3 "Mona Sans",system-ui,sans-serif}
      .row{display:flex;align-items:center;gap:10px}
      button{pointer-events:auto;width:44px;height:44px;border-radius:50%;border:1px solid #b9d4ef;background:#fff;color:#0375bf;display:grid;place-items:center;cursor:pointer;padding:0;box-shadow:0 4px 14px rgba(20,70,120,.18);transition:background .15s,transform .15s}
      button:hover{background:#eef6fe}button:active{transform:scale(.95)}
      button:focus-visible{outline:3px solid #0392ea;outline-offset:2px}
      button[aria-pressed=false]{color:#6b7c8d}
      button[aria-pressed=true] .slash{display:none}
      p{margin:0;background:#071a2b;color:#fff;padding:10px 14px;border-radius:12px;max-width:min(250px,calc(100vw - 110px));opacity:0;transform:translateX(-6px);transition:opacity .25s,transform .25s;pointer-events:none}
      p.show{opacity:1;transform:none}
      @media(max-width:700px){:host{position:static!important;left:auto!important;right:auto!important;bottom:auto!important;display:flex;width:100%;justify-content:flex-end;box-sizing:border-box;padding:8px 16px max(16px,env(safe-area-inset-bottom))}p{display:none!important}}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
    </style>
    <div class="row"><button type="button"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9.5 4.2 12 6.6l2.5-2.4M9.5 19.8l2.5-2.4 2.5 2.4M4 11l3.2-1.7L6.8 5.6M20 13l-3.2 1.7.4 3.7M20 11l-3.2-1.7.4-3.7M4 13l3.2 1.7-.4 3.7"/><path class="slash" d="M3.5 20.5l17-17" stroke-width="2.4"/></svg></button><p role="status"></p></div>`;
    ui.button = root.querySelector('button');
    ui.hint = root.querySelector('p');
    ui.button.addEventListener('click', () => {
      if (document.documentElement.dataset.theme !== 'light') return;
      if (running) { stop(); store.set('kadders-snow', 'off'); } else { store.set('kadders-snow', 'on'); start(); }
    });
    document.body.appendChild(ui.host);
    label();
  }
  function label() {
    ui.button.setAttribute('aria-pressed', running);
    ui.button.setAttribute('aria-label', running ? 'Turn the snow off' : 'Turn the snow on');
    ui.button.title = running ? 'Turn the snow off' : 'Turn the snow on';
  }
  let hintDone = !CONFIG.canThrow;
  function showHint() {
    if (hintDone || !running) return;
    const touch = matchMedia('(pointer: coarse)').matches;
    ui.hint.textContent = touch ? 'Tap an empty spot to throw a snowball' : 'Hold the mouse to make a snowball, flick to throw';
    // Never sit on top of a button or link. Try again once the visitor has scrolled.
    const r = ui.hint.getBoundingClientRect();
    for (let i = 0; i < 12; i++) {
      const el = document.elementFromPoint(r.left + (r.width * (i % 6)) / 5, i < 6 ? r.top + 2 : r.bottom - 12);
      if (el && el.closest(CONTROLS)) { setTimeout(showHint, 2500); return; }
    }
    ui.hint.classList.add('show');
    setTimeout(dismissHint, touch ? 5000 : 9000);
  }
  function dismissHint() { hintDone = true; ui.hint.classList.remove('show'); }

  /* ---------- start and stop ---------- */

  const css = document.createElement('style');
  css.textContent = 'html.ksnow-over,html.ksnow-over *{cursor:grab!important}html.ksnow-hold,html.ksnow-hold *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}';

  function onResize() {
    const nextWidth = document.documentElement.clientWidth;
    if (W && isTouchViewport() && nextWidth === W) return;
    sizeCanvas(); fillFlakes(); scan(); shapeGround(); hangLights();
  }

  function start() {
    if (running) return;
    running = true;
    if (!canvas.isConnected) { document.body.appendChild(canvas); document.head.appendChild(css); }
    if (!sprites.length) makeSprites();
    startedAt = last = performance.now();
    ground.n = 0;
    onResize();
    for (const k in events) window.addEventListener(k, events[k], true);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);
    mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    rescan(1200); // catches sections that render late
    canvas.style.opacity = 1;
    label();
    raf = requestAnimationFrame(frame);
    setTimeout(showHint, 2200);
  }

  function stop() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
    clearTimeout(scanTimer); scanTimer = 0;
    for (const k in events) window.removeEventListener(k, events[k], true);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('resize', onResize);
    mutations.disconnect();
    watcher.disconnect();
    ledges = []; byEl.clear();
    hold = tap = null; balls = []; bits = []; splats = [];
    document.documentElement.classList.remove('ksnow-over', 'ksnow-hold');
    canvas.style.opacity = 0;
    ui.hint.classList.remove('show');
    label();
  }

  function destroy() { stop(); canvas.remove(); css.remove(); ui.host.remove(); delete window.KaddersSnow; }

  window.KaddersSnow = { start, stop, destroy };

  // Wait until the page itself has finished loading, so the snow never slows it down.
  function boot() {
    buildUi();
    const syncTheme = () => {
      const light = document.documentElement.dataset.theme === 'light';
      ui.host.style.display = light ? '' : 'none';
      const choice = store.get('kadders-snow');
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!light || choice === 'off' || (calm && choice !== 'on')) {
        if (running) stop();
        return;
      }
      start();
    };
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    syncTheme();
  }
  const idle = window.requestIdleCallback ? () => requestIdleCallback(boot, { timeout: 1500 }) : () => setTimeout(boot, 300);
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true });
})();
