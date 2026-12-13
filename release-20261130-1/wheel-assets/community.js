// Loaded after wheel.js to reuse the Mini App session, endpoint and navigation.
(() => {
    const view = byId('communityView');
    const refresh = byId('membershipRefresh');
    const strings = {
        en: {
            member: 'MEMBER — Active', visitor: 'VISITOR — No access',
            checking: 'Checking membership...', error: 'Unable to verify membership',
            unavailable: 'Membership verification is unavailable. Your access status is unknown.',
            session: 'Open the Mini App again from the bot menu to refresh your Telegram session.',
            refresh: 'Refresh membership', last: 'Last checked',
            hello: 'Welcome', activity: 'Your Activity', activityHint: 'Your activity will appear here.',
            leaders: 'Leaderboard', placements: 'Placements', opportunities: 'Opportunities',
            challenges: 'Challenges', soon: 'Coming soon',
            intro: 'A private community for music producers.',
            inside: 'Inside 301', materials: 'Track breakdowns, sound kits, loops and MIDI from the studio.',
            results: 'Member Results', feedback: 'Feedback', join: 'Join 301secrets'
        },
        ru: {
            member: 'Участник — Доступ активен', visitor: 'Гость — Нет доступа',
            checking: 'Проверка статуса...', error: 'Не удалось проверить статус',
            unavailable: 'Проверка членства недоступна. Статус доступа пока неизвестен.',
            session: 'Открой приложение заново через меню бота, чтобы обновить сессию Telegram.',
            refresh: 'Обновить статус', last: 'Последняя проверка',
            hello: 'Привет', activity: 'Твоя активность', activityHint: 'Здесь появится твоя активность.',
            leaders: 'Рейтинг участников', placements: 'Плейсменты', opportunities: 'Возможности',
            challenges: 'Челленджи', soon: 'Скоро',
            intro: 'Закрытое сообщество музыкальных продюсеров.',
            inside: 'Внутри 301', materials: 'Разборы треков, наборы звуков, лупы и MIDI из студии.',
            results: 'Результаты участников', feedback: 'Отзывы', join: 'Вступить в 301secrets'
        }
    };
    let state = 'checking';
    let errorMessage = 'unavailable';
    let lastCheck;
    let name = '';
    let request = 0;

    function render() {
        const ui = strings[currentLang];
        view.dataset.membership = state;
        byId('membershipStatus').textContent = ui[state];
        byId('membershipTime').textContent = lastCheck
            ? ui.last + ' ' + lastCheck.toLocaleTimeString(currentLang, {hour12: false})
            : '';
        refresh.title = ui.refresh;
        refresh.setAttribute('aria-label', ui.refresh);
        refresh.setAttribute('aria-disabled', String(state === 'checking'));
        byId('communityTitle').textContent = state === 'visitor' ? '301secrets' : copy[currentLang].navCommunity;
        byId('communityIntro').textContent = {
            member: name ? ui.hello + ', ' + name + '!' : ui.hello + '!',
            visitor: ui.intro, checking: '', error: ui[errorMessage]
        }[state];
        view.querySelector('.member-space').hidden = state !== 'member';
        view.querySelector('.visitor-space').hidden = state !== 'visitor';
        for (const element of view.querySelectorAll('[data-community]')) {
            element.textContent = ui[element.dataset.community];
            if (element.tagName === 'LI') {
                const note = document.createElement('small');
                note.textContent = ui.soon;
                element.append(note);
            }
        }
    }

    async function check() {
        const id = ++request;
        state = 'checking';
        errorMessage = 'unavailable';
        name = '';
        render();
        try {
            const data = webApp?.initData && await sendWheelRequest(webApp, WHEEL_API_URL, {action:'community'});
            if (id !== request) return;
            if (!webApp?.initData || data === null) {
                state = 'error';
                errorMessage = 'session';
            } else if (!['member', 'visitor'].includes(data?.membership) || !Number.isSafeInteger(data.checkedAt)
                || data.checkedAt <= 0 || data.checkedAt > 8640000000000) {
                state = 'error';
            } else {
                state = data.membership;
                lastCheck = new Date(data.checkedAt * 1000);
                if (state === 'member' && typeof data.firstName === 'string') name = data.firstName.trim();
            }
        } catch {
            if (id !== request) return;
            state = 'error';
        }
        render();
    }

    refresh.onclick = () => { if (state !== 'checking') check(); };
    byId('communityJoin').onclick = event => {
        if (webApp?.isVersionAtLeast?.('6.1') && webApp.openTelegramLink) {
            event.preventDefault();
            webApp.openTelegramLink(event.currentTarget.href);
        }
    };
    new MutationObserver(render).observe(document.documentElement, {attributeFilter:['lang']});
    new MutationObserver(() => {
        if (!view.hidden) check();
    }).observe(view, {attributeFilter:['hidden']});
    let resumeTimer;
    function resume() {
        clearTimeout(resumeTimer);
        if (!document.hidden) resumeTimer = setTimeout(check, 100);
    }
    document.addEventListener('visibilitychange', resume);
    webApp?.onEvent?.('activated', resume);
    window.addEventListener('pageshow', event => { if (event.persisted) resume(); });
    check();
})();
