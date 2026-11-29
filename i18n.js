(function () {
  // English / Korean switch. Pages are written in English; i18n-ko.js holds a
  // Korean version of each text block, keyed by the block's English HTML.
  // The choice is remembered per visitor and the button sits in the nav.
  var KO = window.I18N_KO || {};
  var BLOCK = /^(DIV|P|H[1-6]|LI|UL|OL|SECTION|ARTICLE|FIGURE|FIGCAPTION|TABLE|THEAD|TBODY|TR|TD|TH|NAV|HEADER|FOOTER|MAIN|BUTTON|LABEL|BLOCKQUOTE|FORM)$/;
  var SKIP = 'script, style, svg, iframe, .lb, .i18n-toggle, .twitter-tweet, .site-nav-logo, .ln-embed';

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function hasBlock(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (BLOCK.test(c.tagName) || hasBlock(c)) return true;
    }
    return false;
  }
  // translatable units: the largest elements with no block children, plus
  // loose text sitting directly inside elements that also hold blocks
  // the list is built once, from the English page. Rebuilding it later would
  // miss blocks already switched to Korean (they no longer contain Latin
  // letters), which left them stuck in Korean when switching back.
  var cached = null;
  function units() {
    if (cached) return cached;
    var out = [];
    (function walk(el) {
      if (el.matches && el.matches(SKIP)) return;
      if (!hasBlock(el)) {
        // several inline pieces with no text of their own (nav links, rail
        // items, button rows): translate each piece on its own
        var ownText = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
        if (el.children.length > 1 && !ownText) {
          Array.prototype.forEach.call(el.children, walk);
          return;
        }
        if (/[A-Za-z]/.test(el.textContent)) out.push({ el: el });
        return;
      }
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && /[A-Za-z]/.test(n.nodeValue)) out.push({ text: n });
        else if (n.nodeType === 1) walk(n);
      }
    })(document.body);
    cached = out;
    return out;
  }

  var originals = new WeakMap();
  function apply(lang) {
    document.documentElement.lang = lang;
    units().forEach(function (u) {
      if (u.el) {
        if (!originals.has(u.el)) originals.set(u.el, u.el.innerHTML);
        var en = originals.get(u.el), ko = KO[norm(en)];
        var next = lang === 'ko' && ko ? ko : en;
        if (u.el.innerHTML !== next) u.el.innerHTML = next;
      } else {
        if (!originals.has(u.text)) originals.set(u.text, u.text.nodeValue);
        var t = originals.get(u.text), k = KO[norm(t)];
        u.text.nodeValue = lang === 'ko' && k ? t.replace(norm(t), k) : t;
      }
    });
    var title = originals.get(document) || document.title;
    originals.set(document, title);
    document.title = lang === 'ko' && KO[title] ? KO[title] : title;
    var btn = document.querySelector('.i18n-toggle');
    if (btn) {
      btn.querySelector('[data-l="en"]').classList.toggle('on', lang === 'en');
      btn.querySelector('[data-l="ko"]').classList.toggle('on', lang === 'ko');
      btn.setAttribute('aria-label', lang === 'ko' ? 'Switch to English' : '한국어로 보기');
    }
  }

  function getLang() { try { return localStorage.getItem('lang') || 'en'; } catch (e) { return 'en'; } }
  function setLang(l) { try { localStorage.setItem('lang', l); } catch (e) {} apply(l); }

  function init() {
    var nav = document.querySelector('.site-nav');
    if (nav && !nav.querySelector('.i18n-toggle')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'i18n-toggle';
      b.innerHTML = '<span data-l="en">EN</span><span data-l="ko">KO</span>';
      b.addEventListener('click', function () { setLang(document.documentElement.lang === 'ko' ? 'en' : 'ko'); });
      nav.appendChild(b);
    }
    apply(getLang());
  }

  // list blocks that still need a Korean version (used while editing)
  window.I18N_MISSING = function () {
    var seen = {};
    units().forEach(function (u) {
      var en = u.el ? (originals.get(u.el) || u.el.innerHTML) : (originals.get(u.text) || u.text.nodeValue);
      var k = norm(en);
      if (k && !KO[k]) seen[k] = 1;
    });
    if (!KO[originals.get(document) || document.title]) seen[originals.get(document) || document.title] = 1;
    return Object.keys(seen);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
