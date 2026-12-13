/* One Team US — homepage hero dashboard: view switching and a subtle pointer parallax.
   The dashboard is fully styled and animated by home.css; without this script it shows the
   Overview view and the (inert) view buttons stay hidden. */
(function () {
  var visual = document.querySelector('[data-hv]');
  if (!visual) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // View selector (toggle buttons with aria-pressed)
  var tabs = visual.querySelector('.hv-tabs');
  var buttons = Array.prototype.slice.call(visual.querySelectorAll('.hv-tab'));
  var views = Array.prototype.slice.call(visual.querySelectorAll('.hv-view'));
  if (tabs) tabs.classList.remove('is-pending');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.getAttribute('data-view');
      visual.classList.remove('hv-intro'); // entrance is over once the visitor interacts
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      views.forEach(function (v) { v.classList.toggle('is-active', v.getAttribute('data-view') === name); });
    });
  });
  // The entrance animations run once; afterwards switching uses the lighter transitions
  setTimeout(function () { visual.classList.remove('hv-intro'); }, 1600);

  // Desktop pointer parallax: a few pixels, damped, only for fine pointers
  var hero = visual.closest('.hero');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
  if (!hero) return;
  var target = { x: 0, y: 0 }, current = { x: 0, y: 0 }, raf = null;
  function step() {
    current.x += (target.x - current.x) * 0.08;
    current.y += (target.y - current.y) * 0.08;
    visual.style.setProperty('--px', current.x.toFixed(3));
    visual.style.setProperty('--py', current.y.toFixed(3));
    if (Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001) raf = requestAnimationFrame(step);
    else raf = null;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(step); }
  hero.addEventListener('pointermove', function (e) {
    if (!fine.matches || reduce.matches || e.pointerType !== 'mouse') return;
    var r = hero.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    kick();
  });
  hero.addEventListener('pointerleave', function () { target.x = 0; target.y = 0; kick(); });
})();

/* Hero background: a damped spotlight that follows the mouse and reveals the green grid, and
   nodes that brighten as it comes near (their path neighbours answer a beat later).
   Desktop with a fine pointer only; nothing runs while the pointer is outside the hero, the hero
   is off screen, the tab is hidden, or reduced motion is requested. The background is complete
   without this script. */
(function () {
  var bg = document.querySelector('.hero-bg');
  var hero = bg && bg.closest('.hero');
  if (!hero) return;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var nodes = Array.prototype.map.call(bg.querySelectorAll('.hb-node'), function (el) {
    return { el: el, path: el.getAttribute('data-path'), cur: 0, x: 0, y: 0 };
  });
  var paths = {};
  Array.prototype.forEach.call(bg.querySelectorAll('.hb-path'), function (el) { paths[el.getAttribute('data-path')] = el; });

  var box = null, inside = false, visible = true, raf = null;
  var target = { x: 0, y: 0 }, spot = { x: 0, y: 0 }, glow = 0;

  function measure() {
    box = bg.getBoundingClientRect();
    nodes.forEach(function (n) {
      var r = n.el.getBoundingClientRect();
      n.x = r.left + r.width / 2 - box.left;
      n.y = r.top + r.height / 2 - box.top;
    });
  }
  function active() { return fine.matches && !reduce.matches && visible && !document.hidden; }

  function frame() {
    raf = null;
    var moving = false;
    // Damped spotlight position and strength
    spot.x += (target.x - spot.x) * 0.12;
    spot.y += (target.y - spot.y) * 0.12;
    glow += ((inside ? 1 : 0) - glow) * 0.08;
    if (Math.abs(target.x - spot.x) > 0.5 || Math.abs(target.y - spot.y) > 0.5 || Math.abs((inside ? 1 : 0) - glow) > 0.01) moving = true;
    bg.style.setProperty('--sx', spot.x.toFixed(1) + 'px');
    bg.style.setProperty('--sy', spot.y.toFixed(1) + 'px');
    bg.style.setProperty('--so', glow.toFixed(3));

    // Node proximity (within ~200px), then a delayed echo along the same path
    var pathMax = {};
    nodes.forEach(function (n) {
      var d = Math.hypot(n.x - spot.x, n.y - spot.y);
      n.goal = inside ? Math.max(0, 1 - d / 200) : 0;
    });
    nodes.forEach(function (n) {
      var echo = 0;
      nodes.forEach(function (m) { if (m !== n && m.path === n.path) echo = Math.max(echo, m.cur * 0.45); });
      var goal = Math.max(n.goal, echo);
      var rate = goal > n.cur ? (n.goal >= echo ? 0.14 : 0.05) : 0.06; // neighbours respond more slowly
      n.cur += (goal - n.cur) * rate;
      if (Math.abs(goal - n.cur) > 0.005) moving = true;
      n.el.style.setProperty('--n', n.cur.toFixed(3));
      pathMax[n.path] = Math.max(pathMax[n.path] || 0, n.cur);
    });
    Object.keys(paths).forEach(function (k) { paths[k].style.setProperty('--p', ((pathMax[k] || 0) * 0.8).toFixed(3)); });

    if (moving && active()) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && active()) raf = requestAnimationFrame(frame); }

  hero.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !active()) return;
    if (!box) measure();
    target.x = e.clientX - box.left;
    target.y = e.clientY - box.top;
    if (!inside) { inside = true; if (glow < 0.01) { spot.x = target.x; spot.y = target.y; } }
    kick();
  }, { passive: true });
  hero.addEventListener('pointerleave', function () { inside = false; kick(); });

  window.addEventListener('resize', function () { box = null; }, { passive: true });
  window.addEventListener('scroll', function () { box = null; }, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (!visible) { inside = false; }
    }).observe(hero);
  }
})();
