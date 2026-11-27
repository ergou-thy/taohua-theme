/* 桃花源界面第二版：只补充视觉层，不读取令牌、不请求接口、不更改业务数据。 */
(function () {
    'use strict';
    if (window.__taohuaVisualV2) return;
    window.__taohuaVisualV2 = true;
    document.documentElement.setAttribute('data-tp-ui', '20261127');

    var pages = {
        dashboard: ['欢迎回到桃花源', '订阅用量、常用入口与最新消息，都在这里。', 'Welcome to Taohuayuan', 'Your subscription, useful shortcuts and latest updates in one place.'],
        node: ['每一次连接，都从这里出发', '清楚查看节点状态与倍率，找到适合自己的线路。', 'Find your next connection', 'Browse node availability and traffic rates at a glance.'],
        plan: ['选一份适合自己的连接', '按需选择套餐与周期，让日常使用更从容。', 'A plan that fits your day', 'Compare plans and billing periods before making your choice.'],
        'plan-detail': ['确认套餐，准备出发', '查看套餐内容与付款周期，确认无误后再继续。', 'Review your plan', 'Check the plan details and billing period before continuing.'],
        order: ['每一笔订单，都清清楚楚', '查看购买记录、付款状态与订单详情。', 'Your orders, clearly organised', 'Review your purchase history, payment status and order details.'],
        'order-detail': ['订单详情', '核对本次订单的信息，并通过原有入口完成操作。', 'Order details', 'Review this order and use the available payment actions.'],
        knowledge: ['遇到问题，先来这里看看', '从安装到订阅使用，把常见问题一步步说明白。', 'A little help along the way', 'Find setup guides and answers to common questions.'],
        profile: ['把账户打理得井井有条', '账户资料、余额与安全设置，在这里轻松管理。', 'A place for your account', 'Manage your profile, balance and account preferences.'],
        ticket: ['需要帮助，我们在这里', '把遇到的问题说清楚，方便更快跟进与处理。', 'We are here to help', 'Tell us what happened so your support request is easy to follow.'],
        'ticket-detail': ['继续这段对话', '查看工单进展，补充需要说明的信息。', 'Continue the conversation', 'Follow your support request and add any useful details.'],
        invite: ['好用的连接，值得分享', '邀请链接、奖励记录与账户明细，都整理在这里。', 'Good connections are worth sharing', 'Find your invitation links and reward history.'],
        traffic: ['让每一份用量都有迹可循', '按时间查看流量记录，了解自己的使用情况。', 'Understand your usage', 'Browse your traffic history and see how you use your subscription.']
    };
    var authPages = { login: true, register: true, forgetpassword: true, resetpassword: true };
    var queued = false;
    var heroArt = '<svg viewBox="0 0 180 112" width="180" height="112" fill="none" aria-hidden="true"><circle cx="130" cy="57" r="37" stroke="currentColor" stroke-opacity=".18"/><path d="M32 88c15-7 28-22 43-47m-21 34c-21 1-30-8-26-16 5-8 20-2 26 16Zm10-16c-6-19 2-31 11-29 9 3 6 19-11 29Zm13-19c0-17 11-27 18-22 7 5-1 18-18 22Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M125 41c-11-4-13-14-6-16 5-1 9 7 6 16Zm5 4c4-11 14-13 16-6 1 5-7 9-16 6Zm-4 5c11 4 13 14 6 16-5 1-9-7-6-16Zm-5-4c-4 11-14 13-16 6-1-5 7-9 16-6Z" stroke="currentColor" stroke-width="1.5"/><circle cx="126" cy="45" r="3" fill="currentColor" fill-opacity=".18"/><path d="M151 79v10m-5-5h10M101 19v7m-3.5-3.5h7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="88" cy="84" r="2.5" fill="currentColor" fill-opacity=".35"/></svg>';

    function chinese() {
        var locale = '';
        try { locale = localStorage.getItem('umi_locale') || ''; } catch (_) { /* 禁用存储时仍可显示。 */ }
        return /^zh/i.test(locale || navigator.language || 'zh-CN');
    }
    function route() {
        var parts = (location.hash || '#/login').replace(/^#\/?/, '').split(/[/?]/);
        var name = parts[0] || 'login';
        if ((name === 'plan' || name === 'order' || name === 'ticket') && parts[1]) return name + '-detail';
        return name;
    }
    function buildHero() {
        var hero = document.createElement('section');
        hero.className = 'tp-ui-hero';
        var copy = document.createElement('div');
        copy.className = 'tp-ui-hero-copy';
        var eyebrow = document.createElement('p');
        eyebrow.className = 'tp-ui-eyebrow';
        var title = document.createElement('h1');
        title.className = 'tp-ui-title';
        var description = document.createElement('p');
        description.className = 'tp-ui-description';
        copy.appendChild(eyebrow);
        copy.appendChild(title);
        copy.appendChild(description);
        var art = document.createElement('div');
        art.className = 'tp-ui-hero-art';
        art.setAttribute('aria-hidden', 'true');
        art.innerHTML = heroArt;
        hero.appendChild(copy);
        hero.appendChild(art);
        return hero;
    }
    function setText(element, value) {
        if (element && element.textContent !== value) element.textContent = value;
    }
    function decorate() {
        queued = false;
        var name = route();
        var zh = chinese();
        document.body.setAttribute('data-tp-view', name);
        var main = document.getElementById('main-container');
        if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
        var skip = document.querySelector('.tp-ui-skip');
        var canSkip = main && !authPages[name];
        if (canSkip && !skip) {
            skip = document.createElement('a');
            skip.className = 'tp-ui-skip';
            skip.href = '#main-container';
            skip.addEventListener('click', function (event) {
                var target = document.getElementById('main-container');
                if (!target) return;
                event.preventDefault();
                target.focus({ preventScroll: true });
                target.scrollIntoView({ block: 'start', behavior: 'auto' });
            });
            document.body.insertBefore(skip, document.body.firstChild);
        }
        if (canSkip) setText(skip, zh ? '跳到主要内容' : 'Skip to main content');
        else if (skip) skip.remove();

        if (authPages[name]) {
            var hero = document.querySelector('.tp-ui-hero');
            if (hero) hero.remove();
            var auth = document.querySelector('.tp-portal-auth-box');
            if (auth && !auth.querySelector('.tp-ui-auth-note')) {
                var note = document.createElement('p');
                note.className = 'tp-ui-auth-note';
                auth.appendChild(note);
            }
            setText(auth && auth.querySelector('.tp-ui-auth-note'), zh ? '把日常的连接，交给桃花源。' : 'Your everyday connection, thoughtfully arranged.');
            return;
        }
        var spec = pages[name];
        var content = main && main.querySelector('.content');
        if (!spec || !content) return;
        var hero = content.querySelector(':scope > .tp-ui-hero');
        if (!hero) {
            hero = buildHero();
            content.insertBefore(hero, content.firstChild);
        }
        hero.setAttribute('data-tp-page', name);
        setText(hero.querySelector('.tp-ui-eyebrow'), zh ? '桃花源 · 用户中心' : 'TAOHUAYUAN / YOUR SPACE');
        setText(hero.querySelector('.tp-ui-title'), spec[zh ? 0 : 2]);
        setText(hero.querySelector('.tp-ui-description'), spec[zh ? 1 : 3]);
        main.querySelectorAll('.tp-plan-card').forEach(function (card, index) {
            card.setAttribute('data-tp-plan-index', String(index + 1).padStart(2, '0'));
        });
        main.querySelectorAll('.ant-table-wrapper').forEach(function (wrapper) {
            wrapper.classList.toggle('tp-ui-node-table', name === 'node');
        });
    }
    function schedule() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(decorate);
    }
    function start() {
        var root = document.getElementById('root');
        if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
        window.addEventListener('hashchange', schedule);
        window.addEventListener('languagechange', schedule);
        schedule();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();
