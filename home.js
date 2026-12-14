/* One Team US — homepage hero dashboard: view switching. The dashboard itself does not move with the
   pointer; only the background reacts (services/site.js).
   The dashboard is fully styled and animated by home.css; without this script it shows the
   Overview view and the (inert) view buttons stay hidden. */
(function () {
  var visual = document.querySelector('[data-hv]');
  if (!visual) return;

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
})();
