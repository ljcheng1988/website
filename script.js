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

  /* Product filters */
  var filterButtons = document.querySelectorAll('.filter-btn');
  var products = document.querySelectorAll('.product-card');
  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.dataset.filter;
      filterButtons.forEach(function (b) { b.classList.toggle('is-active', b === button); });
      products.forEach(function (card) {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });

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

  /* Product catalogue filters */
  var catalogueButtons = document.querySelectorAll('.catalogue-filters .filter-btn');
  var catalogueCards = document.querySelectorAll('.catalogue-card');
  var catalogueVisible = document.getElementById('catalogue-visible');
  if (catalogueButtons.length && catalogueCards.length) {
    catalogueButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var filter = button.dataset.filter;
        catalogueButtons.forEach(function (b) {
          var active = b === button;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        var primaryOrder = ['portable', 'desktop', 'mini', 'desk', 'lifestyle'];
        var shown = 0;
        catalogueCards.forEach(function (card) {
          var families = (card.dataset.families || '').split(' ');
          var match = filter === 'all' || families.indexOf(filter) !== -1;
          card.hidden = !match;
          if (match) {
            shown++;
            card.classList.add('is-visible');
            var primary = primaryOrder.filter(function (family) { return families.indexOf(family) !== -1; })[0];
            /* Products listed in several old-site categories stay in each filter,
               but their main family is shown first. */
            card.style.order = filter === 'all' || primary === filter ? '' : '1';
          }
        });
        if (catalogueVisible) catalogueVisible.textContent = String(shown);
      });
    });
  }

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

    catalogueCards.forEach(function (card) {
      card.addEventListener('click', function () {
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

        dialog.showModal();
      });
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  /* Contact form -> prefilled email */
  var form = document.getElementById('inquiry-form');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      var subject = 'Website inquiry — ' + (data.get('interest') || 'General');
      var body = [
        'Name: ' + (data.get('name') || ''),
        'Email: ' + (data.get('email') || ''),
        'Company: ' + (data.get('company') || ''),
        'Interested in: ' + (data.get('interest') || ''),
        '',
        'Message:',
        data.get('message') || ''
      ].join('\n');
      window.location.href = 'mailto:waxsam@outlook.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();
