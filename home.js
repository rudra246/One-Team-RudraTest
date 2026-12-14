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
