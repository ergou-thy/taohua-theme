(function () {
  function isLoginHash(h) {
    return h === '' || h === '#/' || h.indexOf('#/login') === 0 || h.indexOf('#/register') === 0 || /^#\/forgetpassword(?:[/?]|$)/.test(h);
  }
  function mark() {
    var h = location.hash || '';
    var isLogin = isLoginHash(h);
    var m = h.match(/^#\/([a-z-]+)/);
    var page = m ? m[1] : 'dashboard';
    var keep = Array.prototype.filter.call(document.body.classList, function (c) {
      return c.indexOf('page-') !== 0 && c !== 'tp-login';
    });
    if (isLogin) keep.push('tp-login');
    keep.push('page-' + page);
    document.body.className = keep.join(' ');
    if (isLogin) fixLogo();
  }
  function fixLogo() {
    var imgs = document.querySelectorAll('img.tp-portal-logo');
    imgs.forEach(function (img) {
      if (img.dataset.tpFixed) return;
      img.dataset.tpFixed = '1';
      function hide() {
        if (img.dataset.tpHidden) return;
        img.dataset.tpHidden = '1';
        var title = (window.settings && window.settings.title) || '桃花源';
        var span = document.createElement('div');
        span.className = 'tp-brand';
        span.textContent = title;
        img.parentNode.insertBefore(span, img);
        img.style.display = 'none';
      }
      if (img.complete && img.naturalWidth === 0) hide();
      img.addEventListener('error', hide);
    });
  }
  function sakura() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('.tp-sakura')) return;
    var box = document.createElement('div');
    box.className = 'tp-sakura';
    var count = window.matchMedia('(max-width: 768px)').matches ? 18 : 28;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('i');
      p.className = 'tp-petal';
      p.style.left = (Math.random() * 100).toFixed(2) + 'vw';
      p.style.animationDelay = (-Math.random() * 14).toFixed(2) + 's';
      p.style.animationDuration = (7 + Math.random() * 12).toFixed(2) + 's';
      var s = 4 + Math.random() * 11;
      p.style.width = s.toFixed(1) + 'px';
      p.style.height = s.toFixed(1) + 'px';
      p.style.opacity = (0.15 + Math.random() * 0.46).toFixed(2);
      box.appendChild(p);
    }
    document.body.appendChild(box);
  }
  window.addEventListener('hashchange', mark);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { mark(); sakura(); });
  } else { mark(); sakura(); }
  setTimeout(function () { mark(); sakura(); }, 600);
  setTimeout(mark, 1500);
})();

/* ===== 节点页：分组行标记 ===== */
(function () {
  function markGroups() {
    var h = location.hash || '';
    if (h.indexOf('/node') < 0) return;
    var rows = document.querySelectorAll('#main-container .ant-table-tbody tr');
    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i];
      if (tr.classList.contains('tp-group-row')) continue;
      var t = tr.innerText || '';
      if (t.indexOf('-----') >= 0) tr.classList.add('tp-group-row');
    }
  }
  setInterval(markGroups, 1200);
  window.addEventListener('hashchange', function () { setTimeout(markGroups, 500); });
})();

/* ===== 桃花源：套餐描述主题适配 ===== */
(function () {
  if (window.__tpPlanUiInstalled) return;
  window.__tpPlanUiInstalled = true;
  var queued = false;
  var oldNotice = '再次购买不会叠加，会重置原套餐；';
  var newNotice = '同套餐重复购买可以叠加；';

  function decorateDescription(root) {
    if (!root) return;
    root.classList.add('tp-plan-desc');
    var children = Array.prototype.slice.call(root.children);
    children.forEach(function (el) {
      if (el.style.gridTemplateColumns) {
        el.classList.add('tp-plan-metrics');
      }
      if (el.tagName === 'H4' && el.textContent.trim() === '套餐优势') {
        el.classList.add('tp-plan-benefits-title');
        if (el.nextElementSibling) el.nextElementSibling.classList.add('tp-plan-benefits');
      }
      var text = el.textContent.replace(/\s+/g, '').trim();
      if (el.classList.contains('tp-plan-notice') || /^购买须知[：:]/.test(text)) {
        el.classList.add('tp-plan-notice');
        if (text.indexOf(oldNotice) < 0) return;
        text = text.replace(oldNotice, newNotice).replace(/^购买须知[：:]/, '');
        var split = text.indexOf('；');
        var heading = document.createElement('strong');
        heading.textContent = '购买须知';
        var core = document.createElement('b');
        core.textContent = text.slice(0, split) + '。';
        var detail = document.createElement('span');
        detail.textContent = text.slice(split + 1);
        el.replaceChildren(heading, core, detail);
      }
    });
  }

  function enhance() {
    queued = false;
    var main = document.querySelector('#main-container');
    if (!main) return;
    if (!/^#\/plan(?:\/|$)/.test(location.hash)) {
      main.classList.remove('tp-plan-list', 'tp-plan-detail');
      return;
    }
    var cashier = main.querySelector('#cashier');
    main.classList.toggle('tp-plan-list', !cashier);
    main.classList.toggle('tp-plan-detail', !!cashier);
    if (cashier) {
      main.querySelectorAll('.tp-portal-plan-content > div').forEach(decorateDescription);
      cashier.querySelectorAll('.tp-portal-select').forEach(function (el) {
        el.parentElement.classList.add('tp-plan-periods');
      });
      return;
    }
    main.querySelectorAll('a.block.block-link-pop').forEach(function (card) {
      card.classList.add('tp-plan-card');
      var column = card.parentElement;
      column.classList.add('tp-plan-column');
      column.parentElement.classList.add('tp-plan-grid');
      var price = card.querySelector('.block-content.bg-gray-light');
      if (price) price.classList.add('tp-plan-price');
      var body = card.querySelector('.block-content.py-3');
      if (body) {
        body.classList.add('tp-plan-body');
        decorateDescription(body.querySelector('.mb-3 > div'));
      }
    });
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(enhance);
  }
  function start() {
    var root = document.getElementById('root') || document.body;
    new MutationObserver(function () {
      if (/^#\/plan(?:\/|$)/.test(location.hash)) schedule();
    }).observe(root, { childList: true, subtree: true });
    window.addEventListener('hashchange', schedule);
    schedule();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();

/* ===== 桃花源：表格滚动提示与键盘浏览 ===== */
(function () {
  if (window.__tpGlobalUiInstalled) return;
  window.__tpGlobalUiInstalled = true;
  var queued = false;
  function updateTables() {
    queued = false;
    var mobile = window.matchMedia('(max-width: 768px)').matches;
    if (document.body.classList.contains('page-profile')) {
      document.querySelectorAll('#main-container .block').forEach(function (block) {
        var title = block.querySelector('.block-title');
        if (!title || title.textContent.trim() !== '修改密码') return;
        var groups = block.querySelectorAll('.form-group');
        if (groups.length !== 3) return;
        var label = groups[2].querySelector('label');
        var input = groups[2].querySelector('input[type="password"]');
        if (label && input && label.textContent.trim() === '新密码') {
          label.textContent = '确认新密码';
          input.setAttribute('placeholder', '请再次输入新密码');
        }
      });
    }
    document.querySelectorAll('#main-container .ant-table-wrapper').forEach(function (wrapper) {
      var scroll = wrapper.querySelector('.ant-table-scroll .ant-table-body');
      var needsScroll = !!scroll && mobile && scroll.scrollWidth > scroll.clientWidth + 1;
      wrapper.classList.toggle('tp-table-scroll', needsScroll);
      if (!scroll) return;
      if (needsScroll) {
        var previousFocus = scroll.getAttribute('tabindex');
        if (previousFocus === null || previousFocus === '-1') {
          if (!scroll.dataset.tpScrollFocus) scroll.dataset.tpScrollFocus = previousFocus === null ? 'missing' : previousFocus;
          scroll.setAttribute('tabindex', '0');
        }
        if (!scroll.hasAttribute('aria-label')) {
          scroll.setAttribute('aria-label', '表格，可左右滑动查看完整信息');
          scroll.dataset.tpScrollLabel = '1';
        }
      } else {
        if (scroll.dataset.tpScrollFocus) {
          if (scroll.dataset.tpScrollFocus === 'missing') scroll.removeAttribute('tabindex');
          else scroll.setAttribute('tabindex', scroll.dataset.tpScrollFocus);
          delete scroll.dataset.tpScrollFocus;
        }
        if (scroll.dataset.tpScrollLabel) {
          scroll.removeAttribute('aria-label');
          delete scroll.dataset.tpScrollLabel;
        }
      }
    });
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updateTables);
  }
  function start() {
    new MutationObserver(schedule).observe(document.getElementById('root') || document.body, {childList: true, subtree: true});
    window.addEventListener('hashchange', schedule);
    window.addEventListener('resize', schedule, {passive: true});
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})();
