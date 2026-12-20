// Loaded after wheel.js to reuse the Mini App session, endpoint and navigation.
(() => {
    const view = byId('communityView');
    const refresh = byId('membershipRefresh');
    const strings = {
        en: {
            member: 'MEMBER — Active', visitor: 'Guest',
            checking: 'Checking membership...', error: 'Unable to verify membership',
            unavailable: 'Membership verification is unavailable. Your access status is unknown.',
            session: 'Open the Mini App again from the bot menu to refresh your Telegram session.',
            refresh: 'Refresh membership', last: 'Last checked',
            hello:'Welcome', activity:'Your activity', leaders:'Leaderboard', rank:'Rank', days:'Active days',
            messages:'Messages', loops:'Loops', materialsCount:'Materials', open:'Open private group',
            winner:'The owner reimburses one month of membership to the monthly winner.',
            consent:'Only members who opt in are listed. Your rank includes everyone.',
            show:'Show my first name and XP', hide:'Hide my name and XP', empty:'No public results yet.',
            prev:'Previous', next:'Next', resources:'Official channel',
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
            hello:'Привет', activity:'Твоя активность', leaders:'Рейтинг', rank:'Место', days:'Активных дней',
            messages:'Сообщений', loops:'Лупов', materialsCount:'Материалов', open:'Открыть приватку',
            winner:'Владелец компенсирует победителю месяца стоимость одного месяца подписки.',
            consent:'Участники видны только с их согласия. Место учитывает всех.',
            show:'Показать моё имя и XP', hide:'Скрыть моё имя и XP', empty:'Открытых результатов пока нет.',
            prev:'Назад', next:'Далее', resources:'Официальный канал',
            intro: 'Закрытое сообщество музыкальных продюсеров.',
            inside: 'Внутри 301', materials: 'Разборы треков, наборы звуков, лупы и MIDI из студии.',
            results: 'Результаты участников', feedback: 'Отзывы', join: 'Вступить в 301secrets'
        }
    };
    let state = 'checking';
    let errorMessage = 'unavailable';
    let lastCheck;
    let data = null;
    let request = 0;

    function render() {
        const ui = strings[currentLang];
        byId('privacyLink').textContent = currentLang === 'ru' ? 'Конфиденциальность' : 'Privacy';
        byId('privacyLink').href = new URL(WHEEL_API_URL, location.href).origin + '/privacy/' + currentLang;
        view.dataset.membership = state;
        byId('membershipStatus').textContent = ui[state];
        byId('membershipTime').textContent = lastCheck
            ? ui.last + ' ' + lastCheck.toLocaleTimeString(currentLang, {hour12: false})
            : '';
        refresh.title = ui.refresh;
        refresh.setAttribute('aria-label', ui.refresh);
        refresh.setAttribute('aria-disabled', String(state === 'checking'));
        byId('communityTitle').textContent = state === 'visitor' ? '301secrets' : copy[currentLang].navCommunity;
        const guest = data?.guest?.[currentLang];
        const stats = data?.activity;
        byId('communityIntro').textContent = {
            member: ui.hello + (data?.firstName ? ', ' + data.firstName : '') + '!',
            visitor: guest?.intro || ui.intro, checking: '', error: ui[errorMessage]
        }[state];
        view.querySelector('.member-space').hidden = state !== 'member';
        view.querySelector('.visitor-space').hidden = state !== 'visitor';
        for (const element of view.querySelectorAll('[data-community]')) {
            element.textContent = ui[element.dataset.community];
        }
        const list = byId('leaderboard');
        list.replaceChildren();
        byId('xpTotal').textContent = stats ? stats.month + ' • ' + stats.points + ' XP • ' + ui.rank + ' ' + (stats.rank ?? '—') : '';
        byId('xpStats').textContent = stats ? ['days','messages','loops','materials']
            .map(key => (key === 'materials' ? ui.materialsCount : ui[key]) + ' ' + stats[key]).join(' · ')
            + (currentLang === 'ru' ? ' · Через 30 минут бот проверит сообщение перед начислением XP'
                : ' · The bot checks each message after 30 minutes before awarding XP') : '';
        const group = byId('memberLink');
        group.hidden = !data?.group;
        group.removeAttribute('href');
        if (data?.group) group.href = data.group;
        if (stats) {
            byId('rankPrev').hidden = !stats.page;
            byId('rankNext').hidden = !stats.more;
            byId('rankConsent').textContent = stats.visible ? ui.hide : ui.show;
            byId('rankEmpty').hidden = stats.leaders.length > 0;
            for (const row of stats.leaders) {
                const item = document.createElement('li');
                item.append(dropsText('span','',row.place + '. ' + row.name), dropsText('small','',row.points + ' XP'));
                list.append(item);
            }
        }
        if (guest) {
            byId('guestBenefits').textContent = guest.benefits || ui.materials;
            byId('communityJoin').href = guest.join;
            byId('communityResources').href = guest.resources;
            const stories = byId('guestStories');
            stories.replaceChildren();
            for (const [field, title] of [['cases',ui.results],['reviews',ui.feedback]]) {
                if (guest[field]) stories.append(dropsText('h3','',title), dropsText('p','',guest[field]));
            }
        }
    }

    async function check(visible, page = 0) {
        const id = ++request;
        state = 'checking';
        errorMessage = 'unavailable';
        data = null;
        render();
        try {
            const payload = typeof visible === 'boolean' ? {action:'visibility',visible} : {action:'community',page};
            const response = webApp?.initData && await sendWheelRequest(webApp, WHEEL_API_URL, payload);
            if (id !== request) return;
            data = response;
            if (!webApp?.initData || data === null) {
                state = 'error';
                errorMessage = 'session';
            } else if (!['member', 'visitor'].includes(data?.membership) || !Number.isSafeInteger(data.checkedAt)
                || data.checkedAt <= 0 || data.checkedAt > 8640000000000) {
                state = 'error';
            } else {
                state = data.membership;
                lastCheck = new Date(data.checkedAt * 1000);

            }
        } catch {
            if (id !== request) return;
            state = 'error';
        }
        render();
    }

    byId('rankConsent').onclick = () => {if (data?.activity) check(!data.activity.visible);};
    byId('rankPrev').onclick = () => check(null, data.activity.page - 1);
    byId('rankNext').onclick = () => check(null, data.activity.page + 1);
    refresh.onclick = () => { if (state !== 'checking') check(); };
    byId('communityJoin').onclick = event => {
        if (webApp?.initData) sendWheelRequest(webApp, WHEEL_API_URL, {action:'private_info'}).catch(() => {});
        if (event.currentTarget.hostname === 't.me' && webApp?.isVersionAtLeast?.('6.1') && webApp.openTelegramLink) {
            event.preventDefault();
            webApp.openTelegramLink(event.currentTarget.href);
        }
    };
    new MutationObserver(render).observe(document.documentElement, {attributeFilter:['lang']});
    new MutationObserver(() => {
        if (!view.hidden) check();
        else {request++; state = 'checking'; data = null; render();}
    }).observe(view, {attributeFilter:['hidden']});
    let resumeTimer;
    function resume() {
        clearTimeout(resumeTimer);
        if (document.hidden) {request++; data = null; state = 'checking'; render();}
        else if (!view.hidden) resumeTimer = setTimeout(check, 100);
    }
    document.addEventListener('visibilitychange', resume);
    webApp?.onEvent?.('activated', resume);
    window.addEventListener('pageshow', event => { if (event.persisted) resume(); });
    render();
})();
