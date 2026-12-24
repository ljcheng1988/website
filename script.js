/* WAXSAM website interactions */
(function () {
  'use strict';

  /* Footer year */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* Mobile navigation */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + 'ms';
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Discourage image save/download in protected galleries */
  document.querySelectorAll('.gallery--office').forEach(function (g) {
    g.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    g.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  /* Products dropdown (touch / keyboard) */
  document.querySelectorAll('.nav-caret').forEach(function (caret) {
    caret.addEventListener('click', function () {
      var item = caret.closest('.nav-item');
      var open = item.classList.toggle('is-open');
      caret.setAttribute('aria-expanded', String(open));
    });
  });

  /* Product catalogue: views, family filters, pagination */
  var catalogueCards = Array.prototype.slice.call(document.querySelectorAll('.catalogue-card'));
  if (catalogueCards.length) {
    var CATALOGUE_PAGE_SIZE = 36;
    var catalogueButtons = document.querySelectorAll('.catalogue-filters .filter-btn');
    var catalogueViews = document.querySelectorAll('.catalogue-view');
    var cataloguePager = document.getElementById('catalogue-pagination');
    var catalogueEmpty = document.getElementById('catalogue-empty');
    var catalogueRange = document.getElementById('catalogue-range');
    var catalogueTotal = document.getElementById('catalogue-total');
    var catalogueToolbar = document.querySelector('.catalogue-toolbar');
    var heroKicker = document.getElementById('catalogue-kicker');
    var heroTitle = document.getElementById('catalogue-title');
    var heroIntro = document.getElementById('catalogue-intro');
    var heroMeta = document.getElementById('catalogue-meta');
    var heroDefaults = heroKicker ? {
      kicker: heroKicker.textContent,
      title: heroTitle.textContent,
      intro: heroIntro.textContent,
      meta: heroMeta.textContent
    } : null;
    var heroCopy = {
      new: {
        kicker: 'New products',
        title: 'The newest designs in our range.',
        intro: 'The 36 most recent additions to the WAXSAM range, across portable fans, desktop fans, mini lamps and desktop lamps. Open any design for sizes, packing and colour options.',
        meta: '36 newest designs · all four families'
      },
      best: {
        kicker: 'Best sellers',
        title: 'Our most-loved fans and lamps.',
        intro: 'A curated selection of 36 proven classics, nine from each family. Every design can be customised for your brand, packaging and market.',
        meta: '36 best sellers · curated across all four families'
      }
    };
    var catalogueState = { view: 'all', filter: 'all', page: 1 };

    function catalogueInView(card) {
      if (catalogueState.view === 'new') return card.dataset.new === '1';
      if (catalogueState.view === 'best') return card.dataset.best === '1';
      return true;
    }

    function catalogueInFamily(card, filter) {
      return filter === 'all' || (card.dataset.families || '').split(' ').indexOf(filter) !== -1;
    }

    function pagerButton(label, target, disabled, current) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'pager-btn' + (current ? ' is-active' : '');
      button.textContent = label;
      button.disabled = disabled;
      if (current) button.setAttribute('aria-current', 'page');
      button.addEventListener('click', function () {
        catalogueState.page = target;
        renderCatalogue();
        if (catalogueToolbar) catalogueToolbar.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return button;
    }

    function renderPager(pages, page) {
      if (!cataloguePager) return;
      cataloguePager.innerHTML = '';
      cataloguePager.hidden = pages <= 1;
      if (pages <= 1) return;
      cataloguePager.appendChild(pagerButton('Previous', page - 1, page === 1, false));
      for (var p = 1; p <= pages; p++) cataloguePager.appendChild(pagerButton(String(p), p, false, p === page));
      cataloguePager.appendChild(pagerButton('Next', page + 1, page === pages, false));
    }

    function renderCatalogue() {
      var filter = catalogueState.filter;
      var inView = catalogueCards.filter(catalogueInView);

      catalogueButtons.forEach(function (button) {
        var count = inView.filter(function (card) { return catalogueInFamily(card, button.dataset.filter); }).length;
        button.querySelector('.filter-count').textContent = String(count);
      });

      var list = inView.filter(function (card) { return catalogueInFamily(card, filter); });
      list.sort(function (a, b) {
        if (filter !== 'all') {
          /* Products listed in several old-site categories stay in each filter,
             but their main family is shown first. */
          var pa = a.dataset.primary === filter ? 0 : 1;
          var pb = b.dataset.primary === filter ? 0 : 1;
          if (pa !== pb) return pa - pb;
        }
        if (catalogueState.view === 'new') {
          var byDate = (b.dataset.date || '').localeCompare(a.dataset.date || '');
          if (byDate !== 0) return byDate;
        }
        return catalogueCards.indexOf(a) - catalogueCards.indexOf(b);
      });

      var pages = Math.max(1, Math.ceil(list.length / CATALOGUE_PAGE_SIZE));
      if (catalogueState.page > pages) catalogueState.page = pages;
      var page = catalogueState.page;
      var start = (page - 1) * CATALOGUE_PAGE_SIZE;
      var end = start + CATALOGUE_PAGE_SIZE;

      catalogueCards.forEach(function (card) { card.hidden = true; card.style.order = ''; });
      list.forEach(function (card, i) {
        card.style.order = String(i);
        card.hidden = i < start || i >= end;
      });

      if (catalogueRange) catalogueRange.textContent = list.length ? (start + 1) + '–' + Math.min(end, list.length) : '0';
      if (catalogueTotal) catalogueTotal.textContent = String(list.length);
      if (catalogueEmpty) catalogueEmpty.hidden = list.length > 0;
      renderPager(pages, page);
    }

    function applyView(view) {
      catalogueState.view = view;
      catalogueState.page = 1;
      catalogueViews.forEach(function (link) {
        var active = link.dataset.view === view;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      if (heroDefaults) {
        var copy = heroCopy[view] || heroDefaults;
        heroKicker.textContent = copy.kicker;
        heroTitle.textContent = copy.title;
        heroIntro.textContent = copy.intro;
        heroMeta.textContent = copy.meta;
      }
      renderCatalogue();
    }

    function viewFromUrl() {
      var view = new URLSearchParams(window.location.search).get('view');
      return view === 'new' || view === 'best' ? view : 'all';
    }

    catalogueViews.forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        var view = link.dataset.view;
        window.history.pushState({ view: view }, '', window.location.pathname + (view === 'all' ? '' : '?view=' + view));
        applyView(view);
      });
    });

    window.addEventListener('popstate', function () { applyView(viewFromUrl()); });

    catalogueButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        /* Tap an active family again to go back to all products. */
        var next = catalogueState.filter === button.dataset.filter ? 'all' : button.dataset.filter;
        catalogueState.filter = next;
        catalogueState.page = 1;
        catalogueButtons.forEach(function (b) {
          var active = b.dataset.filter === next;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        renderCatalogue();
      });
    });

    applyView(viewFromUrl());
  }

  /* Test report carousel */
  document.querySelectorAll('[data-cert-carousel]').forEach(function (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-cert-slide]'));
    if (!slides.length) return;
    var scope = carousel.closest('section') || document;
    var label = scope.querySelector('[data-cert-label]');
    var meta = scope.querySelector('[data-cert-meta]');
    var count = scope.querySelector('[data-cert-count]');
    var index = 0;
    function render() {
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === index);
        slide.classList.toggle('is-prev', i === (index - 1 + slides.length) % slides.length);
        slide.classList.toggle('is-next', i === (index + 1) % slides.length);
      });
      if (label) label.textContent = slides[index].dataset.label;
      if (meta) meta.textContent = slides[index].dataset.meta;
      if (count) count.textContent = (index + 1) + ' / ' + slides.length;
    }
    function go(delta) {
      index = (index + delta + slides.length) % slides.length;
      render();
    }
    var prev = carousel.querySelector('[data-cert-prev]');
    var next = carousel.querySelector('[data-cert-next]');
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    carousel.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
    });
    render();
  });

  /* Product detail dialog */
  var dialog = document.getElementById('product-dialog');
  if (dialog && typeof dialog.showModal === 'function' && catalogueCards.length) {
    var dialogImage = document.getElementById('dialog-image');
    var dialogTitle = document.getElementById('dialog-title');
    var dialogTag = document.getElementById('dialog-tag');
    var dialogSku = document.getElementById('dialog-sku');
    var dialogEmpty = document.getElementById('dialog-empty');
    var dialogInquire = document.getElementById('dialog-inquire');
    var fieldMap = { size: 'dialog-size', package: 'dialog-package', qty: 'dialog-qty', carton: 'dialog-carton', age: 'dialog-age', colours: 'dialog-colours', delivery: 'dialog-delivery' };

    function productSlug(card) {
      var m = (card.dataset.image || '').match(/([^/]+)\.webp$/);
      return m ? m[1] : '';
    }

    function productUrl(slug) {
      var params = new URLSearchParams(window.location.search);
      if (slug) params.set('product', slug); else params.delete('product');
      var query = params.toString();
      return window.location.pathname + (query ? '?' + query : '');
    }

    function openCard(card) {
      var d = card.dataset;
      dialogImage.src = d.image;
      dialogImage.alt = d.title + ' — WAXSAM';
      dialogTitle.textContent = d.title;
      dialogTag.textContent = d.sub;
      dialogSku.textContent = d.item ? 'Item No. ' + d.item : 'Specifications available on request';

      var anySpec = false;
      Object.keys(fieldMap).forEach(function (key) {
        var value = d[key] || '';
        var row = document.getElementById(fieldMap[key]).closest('.spec-row');
        var target = document.getElementById(fieldMap[key]);
        target.textContent = value;
        row.hidden = !value;
        if (value) anySpec = true;
      });
      dialogEmpty.hidden = anySpec;

      var subject = 'Product inquiry — ' + d.title + (d.item ? ' (' + d.item + ')' : '');
      var body = [
        'Hello WAXSAM,',
        '',
        'I am interested in this product:',
        'Product: ' + d.title,
        d.item ? 'Item No.: ' + d.item : '',
        d.size ? 'Product size: ' + d.size : '',
        d.colours ? 'Colours: ' + d.colours : '',
        '',
        'Target quantity:',
        'Target market:',
        'Customization needed:',
        '',
        'Please send pricing and sample details.',
      ].filter(function (line) { return line !== ''; }).join('\n');
      dialogInquire.href = 'mailto:waxsam@outlook.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      var slug = productSlug(card);
      var pageLink = document.getElementById('dialog-page');
      if (pageLink) pageLink.href = slug ? slug + '/' : '../products/';
      if (slug) window.history.replaceState(null, '', productUrl(slug));
      dialog.showModal();
    }

    catalogueCards.forEach(function (card) {
      card.addEventListener('click', function () { openCard(card); });
    });

    dialog.addEventListener('close', function () {
      window.history.replaceState(null, '', productUrl(''));
    });

    var copyButton = document.getElementById('dialog-copy');
    if (copyButton) {
      copyButton.addEventListener('click', function () {
        var link = window.location.href;
        function done() {
          copyButton.textContent = 'Link copied';
          window.setTimeout(function () { copyButton.textContent = 'Copy link'; }, 1600);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(done, function () { window.prompt('Copy this link:', link); });
        } else {
          window.prompt('Copy this link:', link);
        }
      });
    }

    var deepLink = new URLSearchParams(window.location.search).get('product');
    if (deepLink) {
      var deepCard = catalogueCards.filter(function (card) { return productSlug(card) === deepLink; })[0];
      if (deepCard) openCard(deepCard);
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  /* Contact form -> POST /api/inquiry */
  var form = document.getElementById('inquiry-form');
  if (form) {
    var status = document.getElementById('form-status');
    var submitBtn = form.querySelector('button[type="submit"]');
    var defaultLabel = submitBtn ? submitBtn.innerHTML : '';
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending\u2026'; }
      if (status) { status.className = 'form-status'; status.textContent = ''; }
      var payload = {};
      var entries = new FormData(form).entries();
      var step = entries.next();
      while (!step.done) { payload[step.value[0]] = step.value[1]; step = entries.next(); }
      fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (out) { return { ok: res.ok && out.ok, error: out.error }; });
      }).then(function (result) {
        if (result.ok) {
          form.reset();
          if (status) { status.className = 'form-status is-success'; status.textContent = 'Thanks \u2014 your inquiry has been sent. We will reply soon.'; }
        } else {
          if (status) { status.className = 'form-status is-error'; status.textContent = result.error || 'Could not send your inquiry. Please use the WhatsApp link below.'; }
        }
      }).catch(function () {
        if (status) { status.className = 'form-status is-error'; status.textContent = 'Could not send your inquiry. Please use the WhatsApp link below.'; }
      }).then(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = defaultLabel; }
      });
    });
  }
})();
