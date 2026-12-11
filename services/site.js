/* One Team US — shared page behaviour: mobile menu, footer newsletter, FAQ accordion.
   Each block is skipped when its markup is not on the page. */

(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!btn || !nav) return;
  var label = btn.querySelector('.visually-hidden');
  function setOpen(open) {
    btn.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close menu' : 'Open menu';
    nav.classList.toggle('is-open', open);
  }
  btn.addEventListener('click', function () {
    setOpen(btn.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      btn.focus();
    }
  });
})();

(function () {
  var form = document.querySelector('.newsletter');
  if (!form) return;
  var input = form.querySelector('input[type="email"]');
  var status = form.querySelector('.nl-status');
  var btn = form.querySelector('button');
  function setState(state, msg) {
    form.dataset.state = state;
    status.textContent = msg;
    input.setAttribute('aria-invalid', state === 'invalid' ? 'true' : 'false');
  }
  input.addEventListener('input', function () {
    if (form.dataset.state === 'invalid' && input.validity.valid) setState('', '');
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!input.value.trim()) { setState('invalid', 'Please enter your email address.'); input.focus(); return; }
    if (!input.validity.valid) { setState('invalid', 'Please enter a valid email address, like name@company.com.'); input.focus(); return; }
    var endpoint = form.dataset.endpoint;
    if (!endpoint) {
      // No endpoint wired yet: never claim success.
      setState('error', 'Sorry, we couldn’t subscribe you right now. Please try again later.');
      return;
    }
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    setState('pending', 'Subscribing…');
    fetch(endpoint, { method: 'POST', body: new FormData(form) })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        setState('success', 'Thanks — you’re subscribed.');
        form.reset();
      })
      .catch(function () {
        setState('error', 'Sorry, we couldn’t subscribe you right now. Please try again later.');
      })
      .then(function () { btn.disabled = false; btn.removeAttribute('aria-busy'); });
  });
})();

/* FAQ accordion (disclosure pattern). Answers are in the HTML and stay readable
   without JavaScript; the script collapses them and wires up the buttons. */
(function () {
  var buttons = document.querySelectorAll('.faq-q[aria-controls]');
  Array.prototype.forEach.call(buttons, function (q) {
    var panel = document.getElementById(q.getAttribute('aria-controls'));
    if (!panel) return;
    function setOpen(open) {
      q.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    }
    setOpen(false);
    q.addEventListener('click', function () {
      setOpen(q.getAttribute('aria-expanded') !== 'true');
    });
  });
})();
