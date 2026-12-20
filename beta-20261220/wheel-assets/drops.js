const dropsCopy = {
    en: {
        roadmap: 'Roadmap',
        cycle: 'Cycle', count: 'spins', step: 'Spin', next: n => `Next in ${n}`, left: n => `${n} left`,
        timeline: 'Roadmap stages', previous: 'Earlier stages', forward: 'Later stages', close: 'Close bonus details',
        remaining: n => `${n} ${n === 1 ? 'spin' : 'spins'}`,
        loading: 'Loading your drops…', unavailable: 'Couldn’t load your drops.',
        telegram: 'Open the Mini App from the bot in Telegram to see your drops.',
        expired: 'Reopen the Mini App from the bot to refresh your session.',
        demo: 'Demo rewards are recorded in this preview.',
        claim: 'Claim', claiming: 'Claiming…', claimed: 'Claimed', future: 'Locked', current: 'Current stage',
        inactive: 'Reached', passed: 'Passed', available: 'Ready to claim',
        success: 'Your selection is queued. If the bot cannot message you, send it /start.', claimError: 'Couldn’t confirm the claim. Refresh and try again.',
        retry: 'Refresh', wheel: 'Wheel', pending: 'Awaiting bot message', failed: 'Bot message unavailable',
        booked: 'Your choice is saved until the pool is restocked.', save: 'Save choice',
        waiting: 'Waiting for more materials', choose: 'Choose', use: 'Spin', active: 'Active',
        reset: 'Next content update in ', start: 'First spin starts your 30 days', end: 'Time left ',
        effects: {5:'One extra spin. Does not extend your streak.', 10:'Protects one missed day automatically.',
            15:'Content on your next standard spin.', 20:'Pick one file.', 25:'Pick two files.'},
        fallback: 'Reward'
    },
    ru: {
        roadmap: 'Карта наград',
        cycle: 'Цикл', count: 'спинов', step: 'Спин', next: n => `Через ${n}`, left: n => `Ещё ${n}`,
        timeline: 'Этапы карты наград', previous: 'Предыдущие этапы', forward: 'Следующие этапы', close: 'Закрыть сведения о бонусе',
        remaining: n => `${n} ${{one:'спин', few:'спина', many:'спинов'}[new Intl.PluralRules('ru').select(n)]}`,
        loading: 'Загружаем дропы…', unavailable: 'Не удалось загрузить дропы.',
        telegram: 'Открой Mini App через бота в Telegram, чтобы увидеть свои дропы.',
        expired: 'Открой Mini App через бота заново, чтобы обновить сессию.',
        demo: 'Тестовые награды сохраняются в этой локальной версии.',
        claim: 'Забрать', claiming: 'Получаем…', claimed: 'Получено', future: 'Закрыто', current: 'Текущий этап',
        inactive: 'Пройдено', passed: 'Пройдено', available: 'Доступно',
        success: 'Выбор принят. Если бот не может написать, отправь ему /start.', claimError: 'Не удалось подтвердить получение. Обнови данные и попробуй снова.',
        retry: 'Обновить', wheel: 'Колесо', pending: 'Ожидает сообщения от бота', failed: 'Сообщение бота недоступно',
        booked: 'Выбор сохранён до пополнения пула.', save: 'Сохранить выбор',
        waiting: 'Ждём пополнения материалов', choose: 'Выбрать', use: 'Крутить', active: 'Активно',
        reset: 'До обновления контента ', start: 'Первый спин откроет цикл на 30 дней', end: 'Осталось ',
        effects: {5:'Дополнительный спин без роста серии.', 10:'Автоматически защитит один пропуск.',
            15:'Контент в следующем стандартном спине.', 20:'Выбери один файл.', 25:'Выбери два файла.'},
        fallback: 'Награда'
    }
};

let dropsData = null;
let dropsBusy = false;
let dropsStatus = 'loading';
let roadmapStatus = '';
let selectedMilestone = null;
let renderedTimeline = '';
let dropsLoadedAt = 0;
let dropsTimer;
let renderedCycle = null;
let positionOnOpen = false;
const roadmapScroll = document.getElementById('roadmapScroll');

function dropsText(tag, className, value) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = value;
    return element;
}

function rewardVisual(reward, ui) {
    const name = reward.names[currentLang];
    const visual = {5:'icon_key7.png', 10:'icon_key30.png', 15:'icon_loops.png', 20:'icon_soundpacks.png'};
    const icon = new Image(42, 42);
    icon.alt = '';
    icon.decoding = 'async';
    icon.src = 'wheel-assets/' + (visual[reward.step] || 'icon_exclusive_content.png');
    return {name, icon};
}

function rewardRow(reward, ui) {
    const row = document.createElement('li');
    row.dataset.status = reward.status;
    const {name, icon} = rewardVisual(reward, ui);
    const content = document.createElement('div');
    const label = ui.step + ' ' + reward.step + '. ' + ui.effects[reward.step];
    content.append(dropsText('strong', 'reward-name', name), dropsText('p', 'reward-meta', label));
    row.append(icon, content);
    if (reward.status === 'available' && ![10,15].includes(reward.step)) {
        const button = dropsText('button', 'drops-button', reward.step === 5 ? ui.use : ui.choose);
        button.type = 'button';
        button.setAttribute('aria-label', button.textContent + ' • ' + name);
        button.disabled = dropsBusy;
        button.onclick = () => reward.step === 5 ? bonusSpin(reward.cycle) : showChoices(reward, ui);
        row.append(button);
    } else {
        row.append(dropsText('span', 'reward-meta', reward.status === 'available' ? ui.active : ui[reward.status]));
    }
    return row;
}

function showChoices(reward, ui) {
    const panel = byId('choicePanel');
    const choices = dropsData.choices[reward.step];
    const count = reward.step === 20 ? 1 : 2;
    const enough = choices.length >= count;
    const title = dropsText('strong','reward-name', enough ? ui.effects[reward.step] : ui.waiting);
    title.tabIndex = -1;
    panel.hidden = false;
    panel.replaceChildren(title);
    const selected = new Set();
    const submit = dropsText('button','drops-button',enough ? ui.claim : ui.save);
    submit.disabled = enough;
    if (enough) {
        for (const item of choices) {
            const label = document.createElement('label');
            const check = document.createElement('input');
            check.type = 'checkbox';
            check.onchange = () => {
                if (check.checked) selected.add(item.id);
                else selected.delete(item.id);
                submit.disabled = selected.size !== count;
                for (const box of panel.querySelectorAll('input')) box.disabled = !box.checked && selected.size === count;
            };
            label.append(check, dropsText('span','',item.title + ' — ' + item.category));
            panel.append(label);
        }
    }
    if (enough || !reward.saved) {
        submit.onclick = () => claimRoadmap(reward, submit, [...selected]);
        panel.append(submit);
    }
    title.focus();
    panel.scrollIntoView({block:'nearest'});
}

function timelineStep(step, spins, reward, ui) {
    const item = document.createElement('li');
    const state = step === spins ? 'current' : step < spins ? 'passed' : 'future';
    item.dataset.step = step;
    item.dataset.state = state;
    if (state === 'current') item.setAttribute('aria-current', 'step');
    const number = dropsText('span', 'roadmap-number', step);
    const mark = dropsText('span', 'roadmap-mark', '');
    if (reward) {
        const {name, icon} = rewardVisual(reward, ui);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'roadmap-milestone';
        button.dataset.status = reward.status;
        button.setAttribute('aria-label', `${ui.step} ${step} · ${name} · ${ui[reward.status]}`);
        button.setAttribute('aria-controls', 'roadmapDetail');
        mark.replaceChildren(icon);
        button.append(number, mark);
        button.onclick = () => {
            selectedMilestone = selectedMilestone === step ? null : step;
            renderMilestoneDetail(dropsData.milestones, dropsCopy[currentLang]);
        };
        item.append(button);
    } else {
        number.setAttribute('aria-hidden', 'true');
        mark.setAttribute('aria-hidden', 'true');
        item.append(number, mark, dropsText('span', 'drops-sr-only', `${ui.step} ${step} · ${ui[state]}`));
    }
    return item;
}

function renderMilestoneDetail(milestones, ui) {
    const reward = milestones.find(item => item.step === selectedMilestone);
    for (const button of byId('roadmapTrack').querySelectorAll('button')) {
        button.setAttribute('aria-expanded', String(Number(button.parentElement.dataset.step) === reward?.step));
    }
    byId('roadmapDetail').hidden = !reward;
    if (!reward) return;
    const name = reward.names?.[currentLang] || reward.name || ui.fallback;
    const status = reward.status === 'future'
        ? `${ui.future}. ${ui.left(ui.remaining(reward.step - dropsData.spins))}`
        : ui[reward.status];
    byId('roadmapDetailText').replaceChildren(
        dropsText('strong', 'reward-name', name),
        dropsText('span', 'reward-meta', `${ui.step} ${reward.step}. ${status}`)
    );
}

function positionRoadmap(spins, next) {
    const current = byId('roadmapTrack').children[Math.max(0, spins - 1)];
    if (!current || !roadmapScroll.clientWidth) return;
    const width = roadmapScroll.clientWidth;
    const nextItem = next && byId('roadmapTrack').children[next.step - 1];
    const end = nextItem || current;
    const rightEdge = end.offsetLeft + end.offsetWidth;
    const start = current.offsetLeft - Math.floor(width * .36 / current.offsetWidth) * current.offsetWidth;
    // On small screens keep the current marker in frame even if the bonus is further away.
    roadmapScroll.scrollLeft = spins ? Math.min(current.offsetLeft, Math.max(start, rightEdge - width)) : 0;
    updateRoadmapArrows();
}

function updateRoadmapArrows() {
    byId('roadmapPrevious').disabled = roadmapScroll.scrollLeft < 1;
    byId('roadmapForward').disabled = roadmapScroll.scrollLeft + roadmapScroll.clientWidth >= roadmapScroll.scrollWidth - 1;
}

function moveRoadmap(direction) {
    roadmapScroll.scrollBy({left: direction * roadmapScroll.clientWidth * .76, behavior: motion.matches ? 'auto' : 'smooth'});
}

function updateDates() {
    if (!dropsData || byId('dropsView').hidden) return;
    const ui = dropsCopy[currentLang];
    const seconds = Math.floor((performance.now() - dropsLoadedAt) / 1000);
    const duration = value => {
        const n = Math.max(0, value - seconds);
        const days = Math.floor(n / 86400);
        const time = [Math.floor(n/3600)%24, Math.floor(n/60)%60].map(i=>String(i).padStart(2,'0')).join(':');
        return days + (currentLang === 'ru' ? ' дн. ' : 'd ') + time;
    };
    byId('roadmapCycle').textContent = dropsData.cycle ? ui.end + duration(dropsData.remaining) : ui.start;
    byId('roadmapNote').textContent = ui.reset + duration(dropsData.untilSeason) + ' • 00:00 UTC';
    if (seconds >= dropsData.untilSeason || (dropsData.cycle && seconds >= dropsData.remaining)) {
        clearInterval(dropsTimer);
        if (!dropsBusy && !dropsStatus) refreshDrops();
    }
}

function acceptDrops(data) {
    dropsData = data;
    dropsLoadedAt = performance.now();
    clearInterval(dropsTimer);
    dropsTimer = setInterval(updateDates, 30000);
}

function renderDrops() {
    const ui = dropsCopy[currentLang];
    byId('roadmapTitle').textContent = ui.roadmap;
    roadmapScroll.setAttribute('aria-label', ui.timeline);
    byId('roadmapPrevious').setAttribute('aria-label', ui.previous);
    byId('roadmapForward').setAttribute('aria-label', ui.forward);
    byId('roadmapDetailClose').setAttribute('aria-label', ui.close);
    byId('dropsStatus').textContent = ui[dropsStatus] || '';
    byId('dropsStatus').hidden = !dropsStatus;
    byId('dropsRetry').textContent = ui.retry;
    const canRetry = dropsStatus === 'unavailable' || roadmapStatus === 'claimError';
    byId('dropsRetry').hidden = dropsBusy || !canRetry;
    byId('dropsRetry').onclick = refreshDrops;
    byId('roadmapFeedback').textContent = ui[roadmapStatus] || '';
    byId('roadmapFeedback').hidden = !roadmapStatus;
    byId('roadmapPanel').hidden = !dropsData;
    byId('roadmapSummary').hidden = !dropsData;
    byId('roadmapNote').hidden = !dropsData;
    document.querySelector('.drops-roadmap').hidden = !dropsData;
    byId('choicePanel').hidden = true;
    if (!dropsData) return;
    const {cycle, spins, goal: cycleLength, milestones, saved} = dropsData;
    updateDates();
    const meter = byId('roadmapCount');
    const countLabel = `${cycleLength} ${ui.count}`;
    meter.replaceChildren(dropsText('strong', '', spins), dropsText('span', '', ` / ${countLabel}`));
    meter.setAttribute('aria-valuemax', cycleLength);
    meter.setAttribute('aria-valuenow', spins);
    meter.setAttribute('aria-valuetext', `${spins} / ${countLabel}`);
    const next = milestones.find(reward => reward.step > spins);
    const preview = byId('roadmapNext');
    const artwork = byId('dropArtwork');
    preview.hidden = artwork.hidden = !next;
    if (next) {
        const {name, icon} = rewardVisual(next, ui);
        preview.replaceChildren(
            dropsText('span', 'next-distance', ui.next(ui.remaining(next.step - spins))),
            dropsText('strong', 'next-name', name)
        );
        if (artwork.firstElementChild?.src !== icon.src) artwork.replaceChildren(icon);
    }
    const track = byId('roadmapTrack');
    if (renderedCycle !== cycle || positionOnOpen) {
        selectedMilestone = null;
        renderedCycle = cycle;
        positionOnOpen = true;
    }
    const timelineKey = JSON.stringify([currentLang, cycle, spins, cycleLength, milestones]);
    if (timelineKey !== renderedTimeline) {
        const byStep = new Map(milestones.map(reward => [reward.step, reward]));
        track.style.setProperty('--progress', `${100 * Math.max(0, spins - 1) / Math.max(1, cycleLength - 1)}%`);
        track.replaceChildren(...Array.from({length: cycleLength}, (_, index) => timelineStep(index + 1, spins, byStep.get(index + 1), ui)));
        renderedTimeline = timelineKey;
    }
    renderMilestoneDetail(milestones, ui);
    if (positionOnOpen && !dropsBusy && !byId('dropsView').hidden) {
        positionRoadmap(spins, next);
        positionOnOpen = false;
    }
    byId('roadmapRewards').hidden = false;
    byId('roadmapRewards').replaceChildren(...[
        ...saved, ...milestones.filter(m => !saved.some(r => r.cycle === cycle && r.step === m.step))
    ].map(reward => rewardRow(reward, ui)));
}

async function refreshDrops({opening = false} = {}) {
    positionOnOpen ||= opening;
    if (['success','booked'].includes(roadmapStatus)) roadmapStatus = '';
    if (dropsBusy || spinInProgress) return;
    if (!webApp?.initData) {
        dropsStatus = 'telegram';
        renderDrops();
        return;
    }
    dropsBusy = true;
    if (!dropsData) dropsStatus = 'loading';
    renderDrops();
    try {
        const data = await sendWheelRequest(webApp, WHEEL_API_URL, {action:'drops'});
        dropsStatus = data ? '' : 'expired';
        if (!data) dropsData = null;
        if (data) {
            acceptDrops(data);
            if (roadmapStatus === 'claimError') roadmapStatus = '';
        }
    } catch {
        dropsStatus = 'unavailable';
        dropsData = null;
    } finally {
        dropsBusy = false;
        renderDrops();
    }
}

async function claimRoadmap(reward, button, items) {
    if (dropsBusy) return;
    dropsBusy = true;
    button.textContent = dropsCopy[currentLang].claiming;
    button.setAttribute('aria-disabled', 'true');
    try {
        const data = await sendWheelRequest(webApp, WHEEL_API_URL, {
            action:'claim', cycle:reward.cycle, step:reward.step, items, language:currentLang
        });
        if (data) {
            acceptDrops(data);
            roadmapStatus = items.length ? 'success' : 'booked';
            dropsStatus = '';
        } else {
            roadmapStatus = '';
            dropsStatus = 'expired';
        }
    } catch {
        roadmapStatus = 'claimError';
    } finally {
        const hadFocus = document.activeElement === button;
        dropsBusy = false;
        renderDrops();
        if (hadFocus && !byId('dropsView').hidden) {
            const target = byId('roadmapFeedback').hidden ? byId('dropsStatus') : byId('roadmapFeedback');
            target.tabIndex = -1;
            target.focus({preventScroll:true});
        }
    }
}

document.getElementById('roadmapPrevious').onclick = () => moveRoadmap(-1);
document.getElementById('roadmapForward').onclick = () => moveRoadmap(1);
document.getElementById('roadmapDetailClose').onclick = () => {
    const marker = byId('roadmapTrack').children[selectedMilestone - 1]?.querySelector('button');
    selectedMilestone = null;
    renderMilestoneDetail(dropsData.milestones, dropsCopy[currentLang]);
    marker?.focus({preventScroll:true});
};
roadmapScroll.addEventListener('scroll', updateRoadmapArrows, {passive:true});
new ResizeObserver(() => {
    if (!dropsData || !roadmapScroll.clientWidth) return;
    const {spins, milestones} = dropsData;
    positionRoadmap(spins, milestones.find(reward => reward.step > spins));
}).observe(roadmapScroll);
roadmapScroll.addEventListener('keydown', event => {
    if (event.target !== roadmapScroll || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') roadmapScroll.scrollLeft = 0;
    else if (event.key === 'End') roadmapScroll.scrollLeft = roadmapScroll.scrollWidth;
    else moveRoadmap(event.key === 'ArrowLeft' ? -1 : 1);
});
let wheelSnapTimer;
roadmapScroll.addEventListener('wheel', event => {
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const direction = Math.sign(event.deltaY);
    const available = direction > 0 ? !byId('roadmapForward').disabled : !byId('roadmapPrevious').disabled;
    if (!available) return;
    event.preventDefault();
    // Let small trackpad deltas accumulate before snapping to a complete stage.
    roadmapScroll.classList.add('is-wheeling');
    clearTimeout(wheelSnapTimer);
    wheelSnapTimer = setTimeout(() => roadmapScroll.classList.remove('is-wheeling'), 140);
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? roadmapScroll.clientWidth : 1;
    roadmapScroll.scrollLeft += event.deltaY * unit;
}, {passive:false});
