(function () {
  'use strict';
  var C = window.COURSE;
  var MODULES = C.modules || [];
  var MATERIALS = C.materials || [];

  // Разделы материалов (те же, что в боковом меню сайта)
  var GROUPS = [
    { slug: 'countries', title: 'Оформление по странам', ids: ['estonia', 'latvia', 'spain', 'poland'] },
    { slug: 'candidates', title: 'Коммуникация с кандидатами', ids: ['scripts'] },
    { slug: 'contacts', title: 'Контакты Portus Libera', ids: ['project-contacts', 'contacts-poland-office', 'contacts-estonia-office', 'contacts-latvia-office', 'contacts-spain-office'] },
    { slug: 'employees', title: 'Коммуникация с сотрудниками', ids: ['employee-ltr-script'] },
    { slug: 'shiprepair', title: 'Судоремонт — справочник специальностей', ids: ['shiprepair-hull-fitter', 'shiprepair-migmag-welder', 'shiprepair-blaster-painter', 'shiprepair-marine-electrician'] }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var content = $('content'), nav = $('nav'), sidebar = $('sidebar'), overlay = $('overlay');
  var viewed = [];
  try { viewed = JSON.parse(localStorage.getItem('pl_viewed_modules') || '[]'); } catch (e) {}
  if (!Array.isArray(viewed)) viewed = [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------- Мини-разметка (как в React-версии) ---------- */
  function parseMarkdown(text) {
    if (!text) return '';
    var h = esc(text);
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/^[•\-\*]\s+(.+)$/gm, '<li data-t="u">$1</li>');
    h = h.replace(/^\d+\.\s+(.+)$/gm, '<li data-t="o">$1</li>');
    h = h.replace(/(?:<li data-t="u">.*<\/li>\n?)+/g, function (m) { return '</p><ul>' + m.replace(/ data-t="u"/g, '').replace(/\n/g, '') + '</ul><p>'; });
    h = h.replace(/(?:<li data-t="o">.*<\/li>\n?)+/g, function (m) { return '</p><ol>' + m.replace(/ data-t="o"/g, '').replace(/\n/g, '') + '</ol><p>'; });
    h = h.replace(/\n\n/g, '</p><p>');
    h = '<p>' + h + '</p>';
    h = h.replace(/([^>])\n([^<])/g, '$1<br>$2');
    h = h.replace(/<p>\s*<\/p>/g, '').replace(/<p><br>/g, '<p>');
    return h;
  }

  function extractTemplates(text) {
    if (!text) return { before: '', templates: [], after: '' };
    var m = text.match(/\*\*Шаблон\s*\d*[:\.]?\*\*[\s\S]*?(?=\*\*Шаблон|$)/gi);
    if (!m || !m.length) return { before: text, templates: [], after: '' };
    var first = text.indexOf(m[0]);
    var last = m[m.length - 1];
    var end = text.indexOf(last) + last.length;
    return {
      before: text.slice(0, first).trim(),
      templates: m.map(function (t) { return t.trim(); }),
      after: text.slice(end).trim()
    };
  }

  /* ---------- Прогресс ---------- */
  function renderProgress() {
    var total = MODULES.length || 12;
    var pct = Math.round(viewed.length / total * 100);
    $('progressText').textContent = viewed.length + '/' + total;
    $('progressLabel').textContent = viewed.length + ' из ' + total + ' модулей';
    $('progressBarSide').style.width = pct + '%';
    $('progressBarTop').style.width = pct + '%';
  }
  function markViewed(id) {
    if (viewed.indexOf(id) === -1) {
      viewed.push(id);
      try { localStorage.setItem('pl_viewed_modules', JSON.stringify(viewed)); } catch (e) {}
    }
  }

  /* ---------- Боковое меню ---------- */
  function renderNav(route) {
    var html = '<p class="nav-title">Модули</p>';
    MODULES.forEach(function (m) {
      var active = route.type === 'module' && route.id === m.id;
      var seen = viewed.indexOf(m.id) !== -1;
      html += '<a class="nav-item' + (active ? ' is-active' : '') + (seen ? ' is-viewed' : '') + '" href="#/module/' + m.id + '"' + (active ? ' aria-current="page"' : '') + '>' +
        '<span class="nav-num">' + (seen && !active ? '✓' : m.id) + '</span><span class="nav-text">' + esc(m.title) + '</span></a>';
    });
    html += '<div class="nav-group"><p class="nav-title">Материалы</p>';
    GROUPS.forEach(function (g) {
      var active = route.type === 'materials' && route.slug === g.slug;
      html += '<a class="nav-item' + (active ? ' is-active' : '') + '" href="#/materials/' + g.slug + '"' + (active ? ' aria-current="page"' : '') + '>' +
        '<span class="nav-icon">📄</span><span class="nav-text">' + esc(g.title) + '</span></a>';
    });
    html += '</div>';
    nav.innerHTML = html;
  }

  /* ---------- Страницы ---------- */
  function pageHome() {
    var f = [
      ['📘', MODULES.length + ' модулей', 'Полный путь от знакомства с компанией до сопровождения кандидата'],
      ['👥', 'Полный цикл', 'Поиск, скрининг, документы, логистика и поддержка'],
      ['🌍', '4 страны ЕС', 'Эстония, Латвия, Испания, Польша'],
      ['✉️', 'Шаблоны и скрипты', 'Готовые шаблоны писем и инструкции']
    ];
    return '<div class="container"><section class="hero stagger">' +
      '<div><img class="logo" src="img/PL logo site 02.png" alt="Флаг Portus Libera"></div>' +
      '<h1>Добро пожаловать в курс рекрутера</h1>' +
      '<p class="brand">Portus Libera</p>' +
      '<p class="lead">Пошаговое руководство для рекрутера полного цикла: от получения вакансии до сопровождения работника на проекте. Всё, что нужно для уверенной работы в международной компании судоремонта и судостроения.</p>' +
      '<a class="btn btn--accent" href="#/module/0" style="padding:14px 32px;font-size:16px;border-radius:16px">Начать обучение <span class="arr arr--r">→</span></a>' +
      '</section><div class="features stagger">' +
      f.map(function (x) {
        return '<div class="card lift feature"><div class="feature__icon">' + x[0] + '</div><div><h3>' + esc(x[1]) + '</h3><p>' + esc(x[2]) + '</p></div></div>';
      }).join('') + '</div></div>';
  }

  function pageModule(id) {
    var idx = -1;
    MODULES.forEach(function (m, i) { if (m.id === id) idx = i; });
    if (idx < 0) return pageNotFound();
    var m = MODULES[idx];
    var prev = MODULES[idx - 1], next = MODULES[idx + 1];
    var html = '<div class="container"><span class="badge">Модуль ' + m.id + '</span><h1 class="page-title">' + esc(m.title) + '</h1><div class="stagger">';
    (m.sections || []).forEach(function (s) {
      var p = extractTemplates(s.content || '');
      html += '<section class="card section"><h2>' + esc(s.heading) + '</h2>';
      if (p.before) html += '<div class="prose">' + parseMarkdown(p.before) + '</div>';
      p.templates.forEach(function (t) {
        html += '<div class="template"><div class="template__head"><span>✉ Шаблон</span></div>' +
          '<div class="template__body">' + parseMarkdown(t) + '</div></div>';
      });
      if (p.after) html += '<div class="prose">' + parseMarkdown(p.after) + '</div>';
      html += '</section>';
    });
    html += '</div><div class="pager">' +
      (prev ? '<a class="btn btn--soft" href="#/module/' + prev.id + '"><span class="arr arr--l">←</span> Предыдущий модуль</a>' : '<span></span>') +
      (next ? '<a class="btn btn--accent" href="#/module/' + next.id + '">Следующий модуль <span class="arr arr--r">→</span></a>'
            : '<a class="btn btn--accent" href="#/materials/' + GROUPS[0].slug + '">К материалам <span class="arr arr--r">→</span></a>') +
      '</div></div>';
    return html;
  }

  function pageMaterials(slug) {
    var g = GROUPS.filter(function (x) { return x.slug === slug; })[0];
    if (!g) return pageNotFound();
    var items = MATERIALS.filter(function (m) { return g.ids.indexOf(m.id) !== -1; });
    var html = '<div class="container"><p class="eyebrow">Portus Libera · Материалы</p><h1 class="page-title" style="margin-bottom:12px">' + esc(g.title) + '</h1>' +
      '<p class="muted">Нажмите на материал, чтобы открыть информацию в отдельном окне.</p><div class="grid stagger">';
    items.forEach(function (m) {
      html += '<button class="card lift mat" data-material="' + esc(m.id) + '" data-group="' + esc(g.title) + '">' +
        '<span class="mat__top"><span class="mat__icon">📖</span><span class="mat__arrow">↗</span></span>' +
        '<span class="mat__title">' + esc(m.title) + '</span>' +
        (m.description ? '<span class="mat__desc">' + esc(m.description) + '</span>' : '') +
        '<span class="mat__open">Открыть информацию</span></button>';
    });
    return html + '</div></div>';
  }

  function pageNotFound() {
    return '<div class="container"><h1 class="page-title">Страница не найдена</h1><a class="btn btn--accent" href="#/">На главную</a></div>';
  }

  /* ---------- Роутинг ---------- */
  function parseRoute() {
    var h = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    if (h[0] === 'module' && h[1] !== undefined && !isNaN(+h[1])) return { type: 'module', id: +h[1] };
    if (h[0] === 'materials') return { type: 'materials', slug: h[1] || GROUPS[0].slug };
    return { type: 'home' };
  }

  function render() {
    var r = parseRoute();
    if (r.type === 'module') markViewed(r.id);
    var html = r.type === 'module' ? pageModule(r.id) : r.type === 'materials' ? pageMaterials(r.slug) : pageHome();
    content.innerHTML = '<div class="page">' + html + '</div>';
    content.scrollTop = 0;
    renderNav(r);
    renderProgress();
    closeMenu();
  }

  /* ---------- Мобильное меню ---------- */
  function openMenu() { sidebar.classList.add('is-open'); overlay.classList.add('is-open'); $('openMenu').setAttribute('aria-expanded', 'true'); }
  function closeMenu() { sidebar.classList.remove('is-open'); overlay.classList.remove('is-open'); $('openMenu').setAttribute('aria-expanded', 'false'); }
  $('openMenu').addEventListener('click', openMenu);
  $('closeMenu').addEventListener('click', closeMenu);
  overlay.addEventListener('click', closeMenu);

  /* ---------- Справочник специальностей: заголовки и списки, без кнопки копирования ---------- */
  function renderReference(text) {
    var HEADS = ['Обязанности', 'Требования', 'Условия и особенности работы'];
    var out = '', list = false;
    text.split('\n').forEach(function (line) {
      line = line.trim();
      if (!line) return;
      if (HEADS.indexOf(line) !== -1) {
        if (list) { out += '</ul>'; list = false; }
        out += '<h3 class="ref__h">' + esc(line) + '</h3>';
        out += line === 'Условия и особенности работы' ? '' : '';
        if (line !== 'Условия и особенности работы') { out += '<ul class="ref__list">'; list = true; }
        return;
      }
      var formatted = esc(line).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      if (list) { out += '<li>' + formatted + '</li>'; return; }
      var g = formatted.match(/^(Цель должности:)\s*(.*)$/);
      if (g) out += '<p class="ref__goal"><strong>' + g[1] + '</strong> ' + g[2] + '</p>';
      else out += '<p class="ref__p">' + formatted + '</p>';
    });
    if (list) out += '</ul>';
    return '<div class="ref">' + out + '</div>';
  }

  /* ---------- Модальное окно материала ---------- */
  var modal = $('modal');
  function openModal(id, groupTitle) {
    var m = MATERIALS.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    $('modalGroup').textContent = groupTitle;
    $('modalTitle').textContent = m.title;
    var body = $('modalBody');
    if (m.content && /^shiprepair/.test(m.id)) {
      body.innerHTML = renderReference(m.content);
    } else if (m.content) {
      body.innerHTML = esc(m.content);
    } else {
      body.innerHTML = '<p class="empty">Полный текст этого материала пока не добавлен.</p>';
    }
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    body.scrollTop = 0;
  }
  function closeModal() { modal.hidden = true; document.body.classList.remove('no-scroll'); }
  modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); closeMenu(); } });

  /* ---------- Делегирование кликов ---------- */
  content.addEventListener('click', function (e) {
    var mat = e.target.closest('[data-material]');
    if (mat) openModal(mat.getAttribute('data-material'), mat.getAttribute('data-group'));
  });

  window.addEventListener('hashchange', render);
  render();
})();
