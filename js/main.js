(function () {
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- Listen your way settings ---------- */
  var prefersCalm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var settings = { contrast: store.get('contrast') === '1', large: store.get('large') === '1',
    calm: store.get('calm') === null ? prefersCalm : store.get('calm') === '1' };
  function apply() {
    root.classList.toggle('contrast', settings.contrast);
    root.classList.toggle('large', settings.large);
    root.classList.toggle('calm', settings.calm);
    document.querySelectorAll('[data-setting]').forEach(function (b) {
      b.setAttribute('aria-pressed', settings[b.dataset.setting] ? 'true' : 'false');
    });
  }
  document.querySelectorAll('[data-setting]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.setting; settings[k] = !settings[k];
      store.set(k, settings[k] ? '1' : '0'); apply();
    });
  });
  apply();

  var listenBtn = document.querySelector('[data-listen]');
  var listen = document.getElementById('listen');
  if (listenBtn && listen) listenBtn.addEventListener('click', function () {
    var open = listen.classList.toggle('open');
    listenBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var links = document.querySelector('.nav-links');
  if (menuBtn && links) menuBtn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* ---------- Header hides on scroll down, returns on scroll up ---------- */
  var head = document.querySelector('.site-head');
  var lastY = window.scrollY, holdUntil = 0, downRun = 0;
  window.__holdHeader = function (ms) { holdUntil = Date.now() + ms; };
  function onScrollHead() {
    var y = window.scrollY;
    if (!head) return;
    var menuOpen = links && links.classList.contains('open');
    var panelOpen = listen && listen.classList.contains('open');
    if (Date.now() < holdUntil) { lastY = y; return; }
    if (y > lastY) downRun += y - lastY; else downRun = 0;
    if (downRun > 120 && y > 300 && !menuOpen && !panelOpen) head.classList.add('hide');
    else if (y < lastY - 6) head.classList.remove('hide');
    lastY = y;
  }

  function progress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
  }

  /* ---------- Trombone scroll progress (homepage) ---------- */
  var tb = document.getElementById('trombone-svg');
  var tbUpdate = function () {};
  if (tb) {
    var ids = tb.dataset.sections.split(',');
    var names = tb.dataset.names.split(',');
    var NS = 'http://www.w3.org/2000/svg';
    var x0 = 52, x1 = 980, step = (x1 - 90) / (ids.length - 1);
    function el(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); tb.appendChild(e); return e; }
    el('path', { d: 'M4 4 Q30 14 48 15 L48 25 Q30 26 4 36', fill: 'none', stroke: '#A8872A', 'stroke-width': 2 });
    el('line', { x1: x0, y1: 15, x2: 990, y2: 15, stroke: '#D6DEEB', 'stroke-width': 2 });
    el('line', { x1: x0, y1: 25, x2: 990, y2: 25, stroke: '#D6DEEB', 'stroke-width': 2 });
    var top = el('line', { x1: x0, y1: 15, x2: 90, y2: 15, stroke: '#D3AF37', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var bot = el('line', { x1: x0, y1: 25, x2: 90, y2: 25, stroke: '#D3AF37', 'stroke-width': 5, 'stroke-linecap': 'round' });
    var bend = el('path', { d: '', fill: 'none', stroke: '#D3AF37', 'stroke-width': 5 });
    var labelBox = tb.parentNode.querySelector('.tb-labels');
    var marks = ids.map(function (id, i) {
      var x = 90 + i * step;
      el('line', { x1: x, y1: 31, x2: x, y2: 37, stroke: '#7D8FB3', 'stroke-width': 1.5 });
      var a = document.createElement('a'); a.href = '#' + id; a.textContent = names[i];
      a.style.left = (x / 10) + '%'; labelBox.appendChild(a);
      return { g: a, x: x, el: document.getElementById(id) };
    });
    var nowLabel = document.querySelector('.trombone-now');
    tbUpdate = function () {
      var cur = 0;
      marks.forEach(function (m, i) { if (m.el && m.el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
      var x = progress() >= 0.995 ? marks[marks.length - 1].x : marks[cur].x;
      top.setAttribute('x2', x); bot.setAttribute('x2', x);
      bend.setAttribute('d', 'M' + x + ' 15 Q' + (x + 12) + ' 15 ' + (x + 12) + ' 20 Q' + (x + 12) + ' 25 ' + x + ' 25');
      marks.forEach(function (m, i) { m.g.classList.toggle('on', i === cur); if (i === cur) m.g.setAttribute('aria-current', 'true'); else m.g.removeAttribute('aria-current'); });
      if (nowLabel) nowLabel.textContent = (cur + 1) + ' · ' + names[cur];
    };
  }

  /* ---------- Reading waveform (case studies) ---------- */
  var rw = document.querySelector('.readwave .bars');
  var rwUpdate = function () {};
  if (rw) {
    var hs = [6,10,5,14,18,8,16,20,10,6,14,18,12,6,9,16,20,13,8,5,12,16,20,14,7,12,18,10,6,14,19,15,8,5,11,17,12,7,15,6,10,16,8,13,19,9,6,12,17,10,14,8,18,11,6,15,20,9,12,7];
    var bars = hs.map(function (h) { var s = document.createElement('span'); s.style.height = h + 'px'; rw.appendChild(s); return s; });
    var left = document.querySelector('.readwave .left');
    var mins = parseFloat(rw.dataset.minutes || '5');
    rwUpdate = function () {
      var p = progress(), n = Math.round(p * bars.length);
      bars.forEach(function (b, i) { b.classList.toggle('on', i < n); });
      if (left) { var m = Math.ceil(mins * (1 - p)); left.textContent = m > 0 ? m + ' min left' : 'Finished'; }
    };
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { onScrollHead(); tbUpdate(); rwUpdate(); ticking = false; });
  }, { passive: true });
  tbUpdate(); rwUpdate();

  /* ---------- Hero staff: lines ripple near the cursor ---------- */
  var c = document.getElementById('staff');
  if (c && c.getContext) {
    var ctx = c.getContext('2d'), W = 0, H = 0, mx = -9999, act = 0, tgt = 0, t = 0;
    var notes = [[.06,3],[.12,2],[.18,1.5],[.24,2],[.32,0.5],[.38,1.5],[.46,3],[.52,4],[.6,2],[.68,1.5],[.76,0.5],[.84,2],[.92,1.5]];
    var goldNotes = { 0: 1, 7: 1, 12: 1 };
    function size() { var d = window.devicePixelRatio || 1; W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    size(); window.addEventListener('resize', size);
    c.parentElement.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); mx = e.clientX - r.left; tgt = 1; });
    c.parentElement.addEventListener('pointerleave', function () { tgt = 0; });
    function offset(x, line) {
      var g = Math.exp(-Math.pow(x - mx, 2) / (2 * 80 * 80));
      return Math.sin(x * 0.045 + t * 3 + line * 0.7) * 7 * g * act;
    }
    function draw() {
      var calm = root.classList.contains('calm');
      act += ((calm ? 0 : tgt) - act) * 0.08;
      ctx.clearRect(0, 0, W, H);
      var gap = H / 7, y0 = gap * 1.5;
      ctx.strokeStyle = '#3A4F7A'; ctx.lineWidth = 1.5;
      for (var l = 0; l < 5; l++) {
        ctx.beginPath();
        for (var x = 0; x <= W; x += 3) { var y = y0 + l * gap + offset(x, l); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
      ctx.fillStyle = '#D3AF37'; ctx.fillRect(0, y0, 2, gap * 4);
      notes.forEach(function (n, i) {
        var x = n[0] * W, y = y0 + n[1] * gap + offset(x, Math.round(n[1]));
        ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35);
        ctx.fillStyle = goldNotes[i] ? '#D3AF37' : '#F7F9FC';
        ctx.beginPath(); ctx.ellipse(0, 0, gap * 0.55, gap * 0.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });
      if (!calm) t += 0.03;
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- B-sides filters ---------- */
  var fbtns = document.querySelectorAll('.filters button');
  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      fbtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      var f = b.dataset.filter;
      document.querySelectorAll('.bside').forEach(function (card) { card.hidden = !(f === 'all' || card.dataset.type === f); });
    });
  });

  /* ---------- About trombone reveal ---------- */
  var slide = document.querySelector('.slide');
  if (slide && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { slide.classList.add('out'); io.disconnect(); } }); }, { threshold: 0.4 });
    io.observe(slide);
  } else if (slide) slide.classList.add('out');
})();
/* Missing images: show a labeled tile instead of an empty box */
document.querySelectorAll('[data-label]').forEach(function (el) {
  var m = /url\(["']?([^"')]+)["']?\)/.exec(el.style.backgroundImage || '');
  if (!m) return;
  var img = new Image();
  img.onerror = function () { el.classList.add('noimg'); };
  img.src = m[1];
});

/* Slower, eased scrolling for in-page links; the header stays put while it moves */
(function () {
  var head = document.querySelector('.site-head');
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a) return;
    var url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    var target = url.hash === '#top' ? document.body : document.querySelector(url.hash);
    if (!target) return;
    e.preventDefault();
    var links = document.querySelector('.nav-links'); if (links) links.classList.remove('open');
    var offset = head ? head.offsetHeight + 12 : 0;
    var start = window.scrollY, end = Math.max(0, target.getBoundingClientRect().top + start - offset);
    var calm = document.documentElement.classList.contains('calm');
    window.__holdHeader && window.__holdHeader(calm ? 400 : 1700);
    if (head) head.classList.remove('hide');
    if (calm) { window.scrollTo(0, end); }
    else {
      var dur = Math.min(1400, Math.max(700, Math.abs(end - start) * 0.6)), t0 = performance.now();
      document.documentElement.style.scrollBehavior = 'auto';
      (function step(now) {
        var p = Math.min((now - t0) / dur, 1);
        window.scrollTo(0, start + (end - start) * ease(p));
        if (p < 1) requestAnimationFrame(step); else document.documentElement.style.scrollBehavior = '';
      })(t0);
    }
    history.replaceState(null, '', url.hash);
    setTimeout(function () { if (target.focus) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); } }, calm ? 50 : 1400);
  });
})();
