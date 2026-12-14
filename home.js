/* One Team US — homepage hero.
   1. View switching inside each sample dashboard (Operations Hub, AI insights, Cloud operations).
      Each dashboard keeps its own state; the carousel never changes it.
   2. The capability carousel: one active card, its neighbours on either side, looping.
   Everything is styled and animated in home.css. Without this script the three cards still show in
   place (centre card usable, view buttons hidden) and the carousel controls stay hidden. */

(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-hv]'), function (visual) {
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
  });
})();

(function () {
  var root = document.querySelector('[data-cap-carousel]');
  if (!root) return;
  var cards = Array.prototype.slice.call(root.querySelectorAll('.cap-card'));
  var n = cards.length;
  if (n < 2) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var controls = root.querySelector('.cap-controls');
  var dotsWrap = root.querySelector('.cap-dots');
  var nameEl = root.querySelector('.cap-name');
  var descEl = root.querySelector('.cap-desc');
  var linkEl = root.querySelector('.cap-link');
  var live = root.querySelector('[data-cap-live]');
  var active = Math.max(0, cards.findIndex(function (c) { return c.getAttribute('data-pos') === 'center'; }));
  var leaveTimer = null;

  function duration() { return reduce.matches ? 0 : 680; }
  function title(i) { return cards[i].getAttribute('data-title'); }

  // Relative position from the active index: 0 = centre, +1 = right, -1 = left, anything else is off stage
  function posOf(i) {
    var r = (i - active + n) % n;
    if (r === 0) return 'center';
    if (r === 1) return 'right';
    if (r === n - 1) return 'left';
    return 'hidden';
  }

  var dots = cards.map(function (card, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cap-dot';
    b.setAttribute('aria-label', 'Show ' + title(i) + ' (' + (i + 1) + ' of ' + n + ')');
    b.addEventListener('click', function () { go(i, false); });
    dotsWrap.appendChild(b);
    return b;
  });

  function render(announce) {
    cards.forEach(function (card, i) {
      var pos = posOf(i);
      var visual = card.querySelector('[data-hv]');
      var select = card.querySelector('.cap-select');
      card.setAttribute('data-pos', pos);
      // Only the centre card's controls are reachable; side cards are one selection button each
      if (visual) visual.inert = pos !== 'center';
      if (select) select.hidden = pos === 'center' || pos === 'hidden';
      if (pos === 'hidden') card.setAttribute('aria-hidden', 'true'); else card.removeAttribute('aria-hidden');
    });
    dots.forEach(function (d, i) { if (i === active) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    var c = cards[active];
    nameEl.textContent = title(active);
    descEl.textContent = c.getAttribute('data-desc') || '';
    var href = c.getAttribute('data-href');
    if (href) { linkEl.href = href; linkEl.textContent = c.getAttribute('data-link'); linkEl.hidden = false; }
    else { linkEl.hidden = true; linkEl.removeAttribute('href'); }
    if (announce && live) live.textContent = title(active) + ', ' + (active + 1) + ' of ' + n;
  }

  function go(to, focusCard) {
    to = (to + n) % n;
    if (to === active) return;
    var outgoing = cards[active];
    cards.forEach(function (c) { c.classList.remove('is-leaving'); });
    outgoing.classList.add('is-leaving');
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(function () { outgoing.classList.remove('is-leaving'); }, duration());
    active = to;
    render(true);
    // Hand focus to the new card once it has arrived, when the visitor chose it by selecting the card itself
    if (focusCard) setTimeout(function () { cards[active].focus({ preventScroll: true }); }, duration());
  }

  // Side cards: the whole card is one button; controls inside it stay inert until it is in the centre
  var swiped = false;
  cards.forEach(function (card, i) {
    var select = card.querySelector('.cap-select');
    if (select) select.addEventListener('click', function () {
      if (swiped) return;
      go(i, true);
    });
  });
  root.querySelector('[data-cap-prev]').addEventListener('click', function () { go(active - 1, false); });
  root.querySelector('[data-cap-next]').addEventListener('click', function () { go(active + 1, false); });

  // Arrow keys while focus is on the carousel controls or a card's selection button
  root.addEventListener('keydown', function (e) {
    if (!e.target.closest('.cap-controls, .cap-select')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1, false); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1, false); }
  });

  // Touch swipe on the stage. Never starts on a dashboard control, and vertical scrolling stays native.
  var stage = root.querySelector('.cap-stage');
  var start = null;
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' || e.target.closest('[data-hv] button, [data-hv] a')) { start = null; return; }
    start = { x: e.clientX, y: e.clientY };
  });
  stage.addEventListener('pointerup', function (e) {
    if (!start) return;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      swiped = true;
      setTimeout(function () { swiped = false; }, 0); // swallow the click that follows the swipe
      go(active + (dx < 0 ? 1 : -1), false);
    }
  });
  stage.addEventListener('pointercancel', function () { start = null; });

  controls.hidden = false;
  render(false);
})();
