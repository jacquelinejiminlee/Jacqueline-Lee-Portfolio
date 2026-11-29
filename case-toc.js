(function () {
  // Side rail built from [data-toc] sections. Pages that also mark subsections
  // with [data-toc-sub] get a detailed rail: every section label stays visible
  // on wide screens, the current section expands into its subsections, and
  // phones get a "Contents" button that opens the full list.
  function init() {
    var sections = Array.prototype.slice.call(document.querySelectorAll('[data-toc]'));
    if (!sections.length) return;
    var detailed = !!document.querySelector('[data-toc-sub]');

    var rail = document.createElement('nav');
    rail.className = 'cs-rail' + (detailed ? ' cs-rail--detailed' : '');
    rail.setAttribute('aria-label', 'Page contents');

    var subLinks = [];
    var groups = sections.map(function (sec, i) {
      sec.id = sec.id || 'toc-section-' + i;
      var group = document.createElement('div');
      group.className = 'cs-rail-group';
      var btn = document.createElement('button');
      btn.className = 'cs-rail-item';
      btn.type = 'button';
      btn.innerHTML =
        '<span class="cs-rail-bar"></span>' +
        '<span class="cs-rail-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="cs-rail-label">' + sec.getAttribute('data-toc') + '</span>';
      btn.addEventListener('click', function () { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      group.appendChild(btn);

      var subs = Array.prototype.slice.call(sec.querySelectorAll('[data-toc-sub]'));
      if (detailed && subs.length) {
        var list = document.createElement('div');
        list.className = 'cs-rail-subs';
        subs.forEach(function (h, j) {
          h.id = h.id || sec.id + '-sub-' + j;
          var a = document.createElement('button');
          a.type = 'button';
          a.className = 'cs-rail-sub';
          a.textContent = h.getAttribute('data-toc-sub');
          a.addEventListener('click', function () { h.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
          list.appendChild(a);
          subLinks.push({ el: a, target: h });
        });
        group.appendChild(list);
      }
      rail.appendChild(group);
      return group;
    });

    document.body.appendChild(rail);
    document.body.classList.add('has-cs-rail');
    if (detailed) document.body.classList.add('has-cs-rail-detailed');

    // current section and subsection: the last heading above 40% of the viewport
    function update() {
      var line = window.innerHeight * 0.4, cur = 0;
      sections.forEach(function (sec, i) { if (sec.getBoundingClientRect().top < line) cur = i; });
      groups.forEach(function (g, i) {
        g.classList.toggle('is-open', i === cur);
        g.querySelector('.cs-rail-item').classList.toggle('is-active', i === cur);
      });
      var curSub = null;
      subLinks.forEach(function (s) { if (sections[cur].contains(s.target) && s.target.getBoundingClientRect().top < line) curSub = s; });
      subLinks.forEach(function (s) { s.el.classList.toggle('is-active', s === curSub); });
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();

    if (!detailed) return;

    // phones: a contents button with the full list
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'cs-toc-toggle';
    toggle.textContent = 'Contents';
    var sheet = document.createElement('div');
    sheet.className = 'cs-toc-sheet';
    sections.forEach(function (sec, i) {
      var head = document.createElement('button');
      head.type = 'button';
      head.className = 'cs-toc-sheet-sec';
      head.textContent = String(i + 1).padStart(2, '0') + '  ' + sec.getAttribute('data-toc');
      head.dataset.target = sec.id;
      sheet.appendChild(head);
      Array.prototype.forEach.call(sec.querySelectorAll('[data-toc-sub]'), function (h) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'cs-toc-sheet-sub';
        b.textContent = h.getAttribute('data-toc-sub');
        b.dataset.target = h.id;
        sheet.appendChild(b);
      });
    });
    sheet.addEventListener('click', function (e) {
      var b = e.target.closest('[data-target]');
      if (!b) return;
      sheet.classList.remove('open');
      document.getElementById(b.dataset.target).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    toggle.addEventListener('click', function () { sheet.classList.toggle('open'); });
    document.body.appendChild(sheet);
    document.body.appendChild(toggle);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
