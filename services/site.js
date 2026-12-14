/* One Team US — shared page behaviour: mobile menu, navbar dropdowns, scroll progress, footer newsletter, FAQ accordion.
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

/* Navbar dropdowns: one compact, text-only list per top-level item, built from the data below
   (labels and routes taken from the live site's navigation). Each parent keeps its own link;
   a separate chevron button opens the list (disclosure pattern, not an ARIA menu).
   Desktop: hover or click, one open at a time, Escape / click outside to close.
   Mobile drawer: tap the chevron to expand the list in place. Without JavaScript the
   top-level links still work. */
(function () {
  var nav = document.getElementById('site-nav');
  var logo = document.querySelector('.site-logo');
  if (!nav || !logo) return;

  var LIVE = 'https://www.oneteam.us';
  // Pages rebuilt in this repository open locally; everything else opens on the live site.
  var LOCAL = {
    '/services/': 'services/index.html',
    '/services/mobile-app-development/': 'services/mobile-app-development/index.html',
    '/technologies/': 'technologies/index.html',
    '/industry-focus/': 'industry-focus/index.html',
    '/our-work/': 'our-work/index.html',
    '/company/': 'company/index.html'
  };
  var root = (logo.getAttribute('href') || '').replace(/index\.html$/, '');
  function resolve(path) { return LOCAL[path] ? root + LOCAL[path] : LIVE + path; }

  // [label, live path]. Order follows the live navigation. IoT & Fleet Tracking is hidden on the
  // live site (its page returns 404), so it is left out here too.
  var MENUS = {
    'Services': [{ items: [
      ['Mobile App Development', '/services/mobile-app-development/'],
      ['Application Modernization & Cloud Transformation', '/services/application-modernization-cloud-transformation/'],
      ['Custom Software & Product Development', '/services/custom-software-product-development/'],
      ['Odoo ERP & Business Automation', '/services/odoo-erp-business-automation/'],
      ['Web & Portal Development', '/services/web-portal-development/'],
      ['AI & Machine Learning', '/services/ai-machine-learning/'],
      ['E-commerce & Ordering Platform', '/services/ecommerce-ordering-platform/'],
      ['Field Service & Sales Automation', '/services/field-service-sales-automation/']
    ] }],
    'Technologies': [{ items: [
      ['Frontend Frameworks', '/technologies/frontend-frameworks/'],
      ['Backend Frameworks', '/technologies/backend-frameworks/'],
      ['Mobile & Cross-Platform', '/technologies/mobile-cross-platform/'],
      ['Cloud & DevOps', '/technologies/cloud-devops/'],
      ['AI/ML & Data', '/technologies/ai-ml-data/'],
      ['Databases & Storage', '/technologies/databases-storage/'],
      ['API Integrations', '/technologies/api-integrations/'],
      ['Microsoft .NET Stack', '/technologies/microsoft-dotnet-stack/'],
      ['Odoo ERP', '/technologies/odoo-erp/']
    ] }],
    // 18 links: kept in the live site's two groups (featured first) and set in columns.
    'Industry Focus': [
      { label: 'Key industries', items: [
        ['Home Improvement', '/industry-focus/home-improvement/'],
        ['Healthcare', '/industry-focus/health-care/'],
        ['Manufacturing', '/industry-focus/manufacturing/'],
        ['All Industries', '/industry-focus/']
      ] },
      { label: 'More industries', cols: true, items: [
        ['Retail & E-commerce', '/industry-focus/retail-ecommerce/'],
        ['Education', '/industry-focus/education/'],
        ['Food & Restaurant', '/industry-focus/food-app-restaurant/'],
        ['Automotive', '/industry-focus/automotive/'],
        ['Legal', '/industry-focus/legal/'],
        ['Construction', '/industry-focus/construction/'],
        ['Finance', '/industry-focus/finance/'],
        ['Entertainment', '/industry-focus/entertainment/'],
        ['Public Sector', '/industry-focus/public-sector/'],
        ['Dispatch & Logistics', '/industry-focus/dispatch-logistics/'],
        ['Agriculture', '/industry-focus/agriculture/'],
        ['Tourism', '/industry-focus/tourism/'],
        ['Community', '/industry-focus/community/'],
        ['Entrepreneur Services', '/industry-focus/entrepreneur-services/']
      ] }
    ],
    'Our Work': [{ items: [
      ['Portfolio', '/our-work/portfolio/'],
      ['Case Studies', '/our-work/case-studies/']
    ] }],
    'Company': [{ items: [
      ['About Us', '/company/about-us/'],
      ['Certifications', '/company/certifications/'],
      ['Technology Partners', '/company/technology-partners/'],
      ['Clients', '/company/clients/'],
      ['Leadership', '/company/leadership/'],
      ['Careers', '/company/careers/'],
      ['Blog', '/company/blog/'],
      ['News', '/company/news/'],
      ['Reviews & Recognition', '/company/reviews-recognition/'],
      ['Contact Us', '/company/contact-us/'],
      ['Videos', '/company/videos/'],
      ['Products', '/company/products/']
    ] }]
  };

  var desktop = window.matchMedia('(min-width: 1140px)');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  function clean(u) { return u.split('#')[0].replace(/index\.html$/, ''); }
  var here = clean(window.location.href);
  var menus = [];

  function setOpen(m, open) {
    m.btn.setAttribute('aria-expanded', String(open));
    m.li.classList.toggle('is-open', open);
    if (!open) return;
    menus.forEach(function (o) { if (o !== m) setOpen(o, false); });
    m.panel.classList.remove('nav-menu--right');
    if (desktop.matches && m.panel.getBoundingClientRect().right > window.innerWidth - 16) {
      m.panel.classList.add('nav-menu--right');
    }
  }
  function closeAll() { menus.forEach(function (m) { setOpen(m, false); }); }

  Array.prototype.forEach.call(nav.querySelectorAll(':scope > ul > li'), function (li) {
    var a = li.querySelector(':scope > a');
    if (!a) return;
    var name = a.textContent.trim();
    var groups = MENUS[name];
    if (!groups) return; // direct link with no children: no chevron
    var id = 'menu-' + name.toLowerCase().replace(/[^a-z]+/g, '-');

    li.classList.add('has-menu');
    var parent = document.createElement('div');
    parent.className = 'nav-parent';
    li.insertBefore(parent, a);
    parent.appendChild(a);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-chevron';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', id);
    btn.innerHTML = '<span class="visually-hidden">' + name + ' pages</span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    parent.appendChild(btn);

    var panel = document.createElement('div');
    panel.className = 'nav-menu' + (groups.length > 1 ? ' nav-menu--groups' : '');
    panel.id = id;
    var inner = document.createElement('div');
    inner.className = 'nav-menu-inner';
    groups.forEach(function (g, gi) {
      var wrap = document.createElement('div');
      wrap.className = 'nav-group';
      var ul = document.createElement('ul');
      if (g.label) {
        var lab = document.createElement('p');
        lab.className = 'nav-group-label';
        lab.id = id + '-g' + gi;
        lab.textContent = g.label;
        wrap.appendChild(lab);
        ul.setAttribute('aria-labelledby', lab.id);
      }
      if (g.cols) ul.className = 'nav-cols';
      g.items.forEach(function (it) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = resolve(it[1]);
        link.textContent = it[0];
        if (clean(link.href) === here) link.setAttribute('aria-current', 'page');
        item.appendChild(link);
        ul.appendChild(item);
      });
      wrap.appendChild(ul);
      inner.appendChild(wrap);
    });
    panel.appendChild(inner);
    li.appendChild(panel);

    var m = { li: li, btn: btn, panel: panel, viaHover: false, timer: null };
    menus.push(m);
    function links() { return Array.prototype.slice.call(panel.querySelectorAll('a')); }

    btn.addEventListener('click', function () {
      if (m.viaHover) { m.viaHover = false; setOpen(m, true); return; } // already shown by hover: keep it open
      setOpen(m, btn.getAttribute('aria-expanded') !== 'true');
    });

    // Desktop pointer: open on hover, close shortly after leaving (the panel's hover bridge prevents flicker)
    li.addEventListener('mouseenter', function () {
      if (!desktop.matches || !canHover.matches) return;
      clearTimeout(m.timer);
      if (btn.getAttribute('aria-expanded') !== 'true') { m.viaHover = true; setOpen(m, true); }
    });
    li.addEventListener('mouseleave', function () {
      if (!desktop.matches || !canHover.matches) return;
      m.timer = setTimeout(function () { m.viaHover = false; setOpen(m, false); }, 160);
    });

    li.addEventListener('keydown', function (e) {
      var open = btn.getAttribute('aria-expanded') === 'true';
      var list = links();
      var i = list.indexOf(document.activeElement);
      if (e.key === 'Escape' && open) {
        e.stopPropagation(); // close this list, not the whole mobile drawer
        setOpen(m, false);
        btn.focus();
      } else if (e.key === 'ArrowDown' && (e.target === btn || i > -1)) {
        e.preventDefault();
        if (!open) setOpen(m, true);
        list[Math.min(i + 1, list.length - 1)].focus();
      } else if (e.key === 'ArrowUp' && i > -1) {
        e.preventDefault();
        if (i === 0) btn.focus(); else list[i - 1].focus();
      }
    });

    // Desktop: tabbing out of the item closes its list
    li.addEventListener('focusout', function () {
      if (!desktop.matches) return;
      setTimeout(function () { if (!li.contains(document.activeElement)) setOpen(m, false); }, 0);
    });
  });

  if (!menus.length) return;
  document.addEventListener('click', function (e) {
    if (!desktop.matches) return;
    menus.forEach(function (m) { if (!m.li.contains(e.target)) setOpen(m, false); });
  });
  var onChange = function () { closeAll(); };
  if (desktop.addEventListener) desktop.addEventListener('change', onChange); else desktop.addListener(onChange);
})();

/* Scroll progress: one slim bar under the sticky header on every page.
   Decorative for assistive tech (the scrollbar already conveys position); no announcements.
   Passive scroll listener + one requestAnimationFrame per frame; the page height is re-read
   only when the document resizes (images, fonts, FAQ answers opening). */
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<span class="scroll-progress-fill"></span>';
  header.insertBefore(bar, header.firstChild); // first child: the drawer and dropdowns paint above it

  var doc = document.documentElement;
  var range = 0, frame = null, asked = 0;
  function measure() { range = doc.scrollHeight - window.innerHeight; }
  function paint() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    if (range <= 1) { bar.setAttribute('data-empty', ''); bar.style.setProperty('--progress', 0); return; }
    bar.removeAttribute('data-empty');
    var p = Math.min(1, Math.max(0, window.scrollY / range));
    bar.style.setProperty('--progress', p.toFixed(4));
  }
  function schedule() {
    if (!frame) { asked = Date.now(); frame = requestAnimationFrame(paint); }
    else if (Date.now() - asked > 100) paint(); // a frame was requested but never ran (e.g. throttled tab): update now
  }
  function remeasure() { measure(); schedule(); }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', remeasure, { passive: true });
  window.addEventListener('load', remeasure);           // images and fonts settled
  window.addEventListener('pageshow', remeasure);       // back/forward cache restores the scroll position
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
  remeasure();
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

/* Hero background (homepage and the dark section heroes): a damped spotlight that follows the
   mouse and reveals the green grid, and nodes that brighten as it comes near (their path
   neighbours answer a beat later). Styles: home.css (homepage light and dark fields) and services.css (.hero-bg--dark).
   Desktop with a fine pointer only; nothing runs while the pointer is outside the hero, the hero
   is off screen, the tab is hidden, or reduced motion is requested. The background is complete
   without this script. */
(function () {
  // Every interactive background on the page runs independently (the homepage hero has two: the light
  // field behind the intro and the dark field behind the carousel)
  Array.prototype.forEach.call(document.querySelectorAll('.hero-bg'), setup);

  function setup(bg) {
  var hero = bg.closest('.hero');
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
  }
})();
