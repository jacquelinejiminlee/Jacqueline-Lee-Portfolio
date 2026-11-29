(function () {
  // Click any image to view it full screen. Images inside links (project
  // thumbnails), the nav, or marked data-no-zoom are left alone. A click that
  // ends a drag (galleries, the 3D rings) doesn't open it.

  var style = document.createElement('style');
  style.textContent =
    '.lb-zoomable { cursor: zoom-in; }' +
    '#bg-ring .bg-card, #bg-ring .bg-face img { pointer-events: auto; }' +
    '.lb { position: fixed; inset: 0; z-index: 200000; display: flex; align-items: center; justify-content: center;' +
      ' background: rgba(10,10,10,0.94); opacity: 0; transition: opacity 0.25s ease; padding: 56px 16px; }' +
    '.lb.open { opacity: 1; }' +
    '.lb img { max-width: min(94vw, 1800px); max-height: calc(100vh - 112px); max-height: calc(100dvh - 112px);' +
      ' width: auto; height: auto; object-fit: contain; border-radius: 6px; box-shadow: 0 20px 60px rgba(0,0,0,0.5);' +
      ' transform: scale(0.97); transition: transform 0.25s ease; user-select: none; -webkit-user-drag: none; }' +
    '.lb.open img { transform: none; }' +
    '.lb button { position: absolute; border: 0; cursor: pointer; color: #F5F3F0; background: rgba(255,255,255,0.08);' +
      ' width: 44px; height: 44px; border-radius: 999px; font: 400 20px/1 sans-serif; display: flex; align-items: center; justify-content: center; }' +
    '.lb button:hover { background: rgba(255,255,255,0.16); }' +
    '.lb-close { top: 16px; right: 16px; }' +
    '.lb-prev { left: 16px; top: 50%; transform: translateY(-50%); }' +
    '.lb-next { right: 16px; top: 50%; transform: translateY(-50%); }' +
    '.lb-count { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); font: 400 13px/1 sans-serif; color: #9A9A9A; }' +
    '.lb.single .lb-prev, .lb.single .lb-next, .lb.single .lb-count { display: none; }' +
    '@media (max-width: 640px) { .lb-prev, .lb-next { top: auto; bottom: 8px; transform: none; } .lb-count { bottom: 22px; } }';
  document.head.appendChild(style);

  function eligible(img) {
    return img && img.tagName === 'IMG' &&
      !img.closest('a, nav, .lb, [data-no-zoom]') &&
      img.style.display !== 'none';
  }
  function group() {
    // skip images in hidden tabs so arrows only step through what's on screen
    return Array.prototype.filter.call(document.images, function (img) {
      return eligible(img) && img.getClientRects().length > 0;
    });
  }
  function mark() {
    group().forEach(function (img) { img.classList.add('lb-zoomable'); });
  }

  var box, view, count, list = [], index = 0;

  function build() {
    box = document.createElement('div');
    box.className = 'lb';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Image viewer');
    box.innerHTML =
      '<img alt="" />' +
      '<button class="lb-close" type="button" aria-label="Close">✕</button>' +
      '<button class="lb-prev" type="button" aria-label="Previous image">←</button>' +
      '<button class="lb-next" type="button" aria-label="Next image">→</button>' +
      '<div class="lb-count"></div>';
    view = box.querySelector('img');
    count = box.querySelector('.lb-count');
    box.addEventListener('click', function (e) {
      if (e.target.closest('.lb-prev')) return step(-1);
      if (e.target.closest('.lb-next')) return step(1);
      if (e.target === view) return;
      close();
    });
    var sx = 0;
    box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    });
    document.body.appendChild(box);
  }

  function show() {
    var src = list[index];
    view.src = src.currentSrc || src.src;
    view.alt = src.alt || '';
    count.textContent = (index + 1) + ' / ' + list.length;
  }
  function step(d) {
    if (list.length < 2) return;
    index = (index + d + list.length) % list.length;
    show();
  }
  function open(img) {
    if (!box) build();
    list = group();
    index = Math.max(0, list.indexOf(img));
    box.classList.toggle('single', list.length < 2);
    show();
    box.style.display = 'flex';
    void box.offsetWidth; // apply display before the fade-in class
    box.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    box.querySelector('.lb-close').focus({ preventScroll: true });
  }
  function close() {
    box.classList.remove('open');
    document.documentElement.style.overflow = '';
    setTimeout(function () { if (!box.classList.contains('open')) box.style.display = 'none'; }, 250);
  }

  // ignore the click that ends a drag
  var px = 0, py = 0;
  document.addEventListener('pointerdown', function (e) { px = e.clientX; py = e.clientY; }, true);
  document.addEventListener('click', function (e) {
    var img = e.target.closest ? e.target.closest('img') : null;
    if (!eligible(img)) return;
    if (Math.abs(e.clientX - px) > 6 || Math.abs(e.clientY - py) > 6) return;
    e.preventDefault();
    open(img);
  });
  document.addEventListener('keydown', function (e) {
    if (!box || !box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });

  window.addEventListener('load', mark);
  new MutationObserver(mark).observe(document.documentElement, { childList: true, subtree: true });
})();
