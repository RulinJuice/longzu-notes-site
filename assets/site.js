/* 阅读页脚本：主题、字号、进度条、目录高亮。无外部依赖。 */
(function () {
  var root = document.documentElement;
  var store = {
    get: function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // 主题：auto / light / dark
  var pref = store.get('lz-theme', 'auto');
  function applyTheme(p) {
    if (p === 'auto') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', p);
    }
  }
  applyTheme(pref);

  // 字号：三档
  var sizes = [16, 18, 21];
  var si = parseInt(store.get('lz-size', '1'), 10);
  if (isNaN(si) || si < 0 || si > 2) si = 1;
  root.style.setProperty('--fs', sizes[si] + 'px');

  document.addEventListener('DOMContentLoaded', function () {
    var btnTheme = document.getElementById('theme');
    var btnSize = document.getElementById('size');

    if (btnTheme) {
      var names = { auto: '主题：自动', light: '主题：浅', dark: '主题：深' };
      btnTheme.textContent = names[pref] || names.auto;
      btnTheme.addEventListener('click', function () {
        pref = pref === 'auto' ? 'light' : pref === 'light' ? 'dark' : 'auto';
        store.set('lz-theme', pref);
        applyTheme(pref);
        btnTheme.textContent = names[pref];
      });
    }

    if (btnSize) {
      btnSize.addEventListener('click', function () {
        si = (si + 1) % sizes.length;
        store.set('lz-size', String(si));
        root.style.setProperty('--fs', sizes[si] + 'px');
      });
    }

    // 进度条
    var bar = document.querySelector('.progress');
    function onScroll() {
      if (!bar) return;
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? h.scrollTop / max : 0;
      bar.style.width = (p * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 目录高亮
    var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = map[en.target.id];
        if (!a) return;
        if (en.isIntersecting) {
          links.forEach(function (x) { x.classList.remove('on'); });
          a.classList.add('on');
        }
      });
    }, { rootMargin: '-12% 0px -72% 0px', threshold: 0 });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  });
})();
