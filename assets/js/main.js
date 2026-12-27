/* =========================================================
   جولد — سكربت الموقع
   بيقرأ «ملف الكلام» من أول الصفحة ويحطه مكانه.
   لو البلوك ده اتشال أو فيه سطر غلط، الموقع بيفضل شغال
   بالكلام الأصلي المكتوب في الصفحة.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1) ملف الكلام ---------- */
  function parseContent(raw) {
    var map = {};
    raw.split(/\r?\n/).forEach(function (line) {
      var t = line.trim();
      if (!t || t.charAt(0) === '#') return;        // سطر شرح
      var i = t.indexOf(':');
      if (i < 1) return;                             // سطر مش فيه نقطتين
      var key = t.slice(0, i).trim();
      var val = t.slice(i + 1).trim();
      if (key && val) map[key] = val;
    });
    return map;
  }

  function applyContent() {
    var box = document.getElementById('siteContent');
    if (!box) return;
    var map = parseContent(box.textContent || '');
    var keys = Object.keys(map);
    if (!keys.length) return;

    keys.forEach(function (key) {
      /* نص ظاهر */
      var nodes = document.querySelectorAll('[data-t="' + key + '"]');
      for (var i = 0; i < nodes.length; i++) nodes[i].textContent = map[key];

      /* وصف الصفحة في الميتا */
      var metas = document.querySelectorAll('[data-t-meta="' + key + '"]');
      for (var j = 0; j < metas.length; j++) metas[j].setAttribute('content', map[key]);

      /* وصف الصور */
      var alts = document.querySelectorAll('[data-t-alt="' + key + '"]');
      for (var k = 0; k < alts.length; k++) alts[k].setAttribute('alt', map[key]);
    });

    /* قائمة الماركات */
    var grid = document.getElementById('brandGrid');
    if (grid && map['brands.list']) {
      var names = map['brands.list'].split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (names.length) {
        grid.innerHTML = '';
        names.forEach(function (n) {
          var li = document.createElement('li');
          li.textContent = n;
          grid.appendChild(li);
        });
      }
    }

    /* أرقام التليفون — بتغيّر النص واللينكات كلها مع بعض */
    function intl(local) {
      var d = String(local || '').replace(/[^\d]/g, '');
      if (d.indexOf('00') === 0) d = d.slice(2);
      if (d.indexOf('20') === 0 && d.length >= 11) return d;
      if (d.charAt(0) === '0') return '20' + d.slice(1);
      return d;
    }
    var msg = map['whatsapp.message'] || '';

    [1, 2].forEach(function (n) {
      var local = map['phone' + n];
      if (!local) return;
      var num = intl(local);
      if (!num) return;
      var tel = 'tel:+' + num;
      var wa = 'https://wa.me/' + num + (msg ? '?text=' + encodeURIComponent(msg) : '');

      document.querySelectorAll('[data-phone="' + n + '"]').forEach(function (el) {
        el.textContent = local;
        el.setAttribute('href', tel);
      });
      document.querySelectorAll('[data-phone-tel="' + n + '"]').forEach(function (el) {
        el.setAttribute('href', tel);
      });
      document.querySelectorAll('[data-phone-wa="' + n + '"]').forEach(function (el) {
        el.setAttribute('href', wa);
      });
    });

    /* لو رقم اتغيّر بس الرسالة موجودة، بنظبط لينك الواتساب بتاع الرقم الأساسي كمان */
    if (!map['phone1'] && msg) {
      document.querySelectorAll('[data-phone-wa="1"]').forEach(function (el) {
        var m = el.getAttribute('href').match(/wa\.me\/(\d+)/);
        if (m) el.setAttribute('href', 'https://wa.me/' + m[1] + '?text=' + encodeURIComponent(msg));
      });
    }
  }

  applyContent();

  /* ---------- 2) القائمة على الموبايل ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900) setOpen(false);
    });
  }

  /* ---------- 3) ظل الهيدر عند النزول ---------- */
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 4) ظهور العناصر مع السكرول ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 5) السنة في الحقوق ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
