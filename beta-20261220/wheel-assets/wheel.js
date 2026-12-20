const prizesConfig = [
    { type: "empty", value: null, icon: "icon_empty.png", name: "Nothing this time", name_ru: "Пока не сегодня", barColor: "empty", description_ru: "Не расстраивайся, в следующий раз обязательно повезет!", description_en: "Don't worry, next time will be better!" },
    { type: "content", value: "mini_breakdown", icon: "icon_tutorial.png", name: "Mini breakdown", name_ru: "Мини-разбор", barColor: "content", description_ru: "Твой эксклюзивный мини-разбор уже ждет тебя!", description_en: "Your exclusive mini-breakdown is waiting for you!" },
    { type: "content", value: "loops_midi", icon: "icon_loops.png", name: "Loops / MIDI / FLP", name_ru: "Лупы / MIDI / FLP", barColor: "content", description_ru: "Эксклюзивные лупы и MIDI файлы для твоего творчества!", description_en: "Exclusive loops and MIDI files for your creativity!" },
    { type: "content", value: "sound_pack", icon: "icon_soundpacks.png", name: "Sound pack", name_ru: "Звуковой пак", barColor: "content", description_ru: "Набор уникальных звуков и сэмплов для твоих треков!", description_en: "A collection of unique sounds and samples for your tracks!" },
    { type: "content", value: "old_drop", icon: "icon_exclusive_content.png", name: "Old private drop", name_ru: "Старый приватный дроп", barColor: "content", description_ru: "Редкий контент из архивов 301secrets!", description_en: "Rare content from 301secrets archives!" },
    { type: "discount", value: "10", icon: "icon_10.png", name: "10% discount", name_ru: "Скидка 10%", barColor: "discount", description_ru: "Скидка 10% на полный доступ к 301secrets!", description_en: "10% discount on full access to 301secrets!" },
    { type: "discount", value: "15", icon: "icon_15.png", name: "15% discount", name_ru: "Скидка 15%", barColor: "discount", description_ru: "Скидка 15% на полный доступ к 301secrets!", description_en: "15% discount on full access to 301secrets!" },
    { type: "discount", value: "20", icon: "icon_20.png", name: "20% discount", name_ru: "Скидка 20%", barColor: "discount", description_ru: "Скидка 20% на полный доступ к 301secrets!", description_en: "20% discount on full access to 301secrets!" },
    { type: "access", value: "7", icon: "icon_key7.png", name: "7 days full access", name_ru: "7 дней доступа", barColor: "access", description_ru: "Поздравляем! Ты выиграл 7 дней полного доступа к 301secrets!", description_en: "Congratulations! You won 7 days of full access to 301secrets!" },
    { type: "access", value: "30", icon: "icon_key30.png", name: "30 days full access", name_ru: "30 дней доступа", barColor: "access", description_ru: "Поздравляем! Ты выиграл 30 дней полного доступа к 301secrets!", description_en: "Congratulations! You won 30 days of full access to 301secrets!" }
];
const translations = {
    ru: {
        title: ["Дело", "случая"],
        subtitle: "Звуки, скидки и доступ\nв приват каждый день.",
        dropPaceLow: "Низкий", dropPaceStable: "Стабильный", dropPaceHigh: "Высокий", dropPacePeak: "Пиковый",
        dropPaceInfo: "День засчитывается за стандартный спин.\n\nСерия повышает удачу. Пропуски и выигрыши снижают её.",
        prizesTitle: "Список призов",
        prizesList: [
            "Мои эксклюзивные лупы, MIDI, FLP",
            "Ограниченный контент из 301secrets",
            "Скидки на полный доступ",
            "7 или 30 дней полного доступа"
        ],
        prizesNote: "Некоторые награды редкие · Есть пустые слоты · Обновление в 00:00 UTC",
        rulesTitle: "Правила",
        rules: [
            "Стандартный спин каждый день в 00:00 UTC",
            "Срок промокода указывается при выдаче",
            "Приз с доступом — раз в 90 дней",
            "Файлы приходят в личку от бота"
        ]
    },
    en: {
        title: ["Wheel", "of Drops"],
        subtitle: "A daily spin for sounds,\ndiscounts and private access.",
        dropPaceLow: "Low", dropPaceStable: "Stable", dropPaceHigh: "High", dropPacePeak: "Peak",
        dropPaceInfo: "Only the daily spin counts towards your streak.\n\nStreaks raise Drop Pace. Missed days and wins lower it.",
        prizesTitle: "The drop pool",
        prizesList: [
            "Exclusive loops, MIDI and FLPs",
            "Limited content from 301secrets",
            "Discounts on full access",
            "7 or 30 days of full access"
        ],
        prizesNote: "Some rewards are rare · There are also empty slots · Resets at 00:00 UTC",
        rulesTitle: "Rules",
        rules: [
            "Daily spin resets at 00:00 UTC",
            "The promo code expiry is shown when issued",
            "Private access prize once per 90 days",
            "Files arrive via bot DM"
        ]
    }
};
const byId = id => document.getElementById(id);
const track = byId('rouletteTrack');
const stage = document.querySelector('.wheel-stage');
const navigation = document.querySelector('.bottom-nav');
let activeNavButton = navigation.querySelector('[aria-current]');
let wheelScroll = 0;
let spinInProgress = false;
navigation.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button === activeNavButton) return;

    const previousView = byId(activeNavButton.getAttribute('aria-controls'));
    const nextView = byId(button.getAttribute('aria-controls'));
    if (previousView.id === 'wheelView') {
        wheelScroll = window.scrollY;
        previousView.classList.add('wheel-offstage');
        previousView.inert = true;
    } else {
        previousView.hidden = true;
    }
    activeNavButton.removeAttribute('aria-current');
    if (nextView.id === 'wheelView') {
        nextView.classList.remove('wheel-offstage');
        nextView.inert = false;
    } else {
        nextView.hidden = false;
    }
    button.setAttribute('aria-current', 'page');
    activeNavButton = button;
    document.body.dataset.view = nextView.id;
    nextView.querySelector('h1').focus({preventScroll: true});
    window.scrollTo(0, nextView.id === 'wheelView' ? wheelScroll : 0);
    if (nextView.id === 'dropsView') refreshDrops({opening:true});
});
const spinBtn = byId('spinBtn');
const result = byId('result');
const preview = location.protocol === 'file:'
    || (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
        && new URLSearchParams(location.search).get('preview') === '1');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const prizeCount = prizesConfig.length;
const reelBuffer = 3 * prizeCount;
const startIndex = reelBuffer + 2;
const minTargetIndex = reelBuffer + 3 * prizeCount;
const categoryNames = {
    en: {empty: 'No drop', content: 'Content', discount: 'Discount', access: 'Access'},
    ru: {empty: 'Без приза', content: 'Контент', discount: 'Скидка', access: 'Доступ'}
};
const copy = {
    en: {
        navigation: 'Main navigation', navWheel: 'Wheel', navContent: 'Content',
        navDrops: 'Drops', navCommunity: 'Community',
        dailyDrop: 'Daily Drop', dropPace: 'Drop Pace',
        period: '00:00 UTC', spin: 'Spin', loading: 'Connecting…', spinning: 'Spinning…',
        cooldown: 'Spin at 00:00 UTC', info: 'About Drop Pace', language: 'Language',
        missing: 'Open the wheel from the bot in Telegram to spin.',
        expired: 'Reopen the wheel from the bot to refresh your Telegram session.',
        error: 'The spin service is unavailable. Try again in a moment.',
        open: 'Open content', join: 'Join channel', close: 'Close',
        tryAgain: 'Your next attempt opens at 00:00 UTC.',
        chat: 'Check your chat with the bot for the result.',
        preview: 'Local preview', scenario: 'Test scenario',
        hint: 'Fixed demo outcomes. No spin is registered and no rewards are issued.',
        refused: 'Cooldown', unavailable: 'Service unavailable', unauthorized: 'Expired session',
        realistic: 'Cards show possible drops. Their order and size do not indicate odds.',
        demoAction: 'This action is shown for preview. Rewards are issued in Telegram.'
    },
    ru: {
        navigation: 'Основная навигация', navWheel: 'Колесо', navContent: 'Контент',
        navDrops: 'Дропы', navCommunity: 'Сообщество',
        dailyDrop: 'Серия дропов', dropPace: 'Удача',
        period: '00:00 UTC', spin: 'Крутить', loading: 'Подключение…', spinning: 'Колесо крутится…',
        cooldown: 'Спин в 00:00 UTC', info: 'Об удаче', language: 'Язык',
        missing: 'Открой колесо через бота в Telegram, чтобы запустить спин.',
        expired: 'Открой колесо через бота заново, чтобы обновить сессию Telegram.',
        error: 'Сервис спинов недоступен. Попробуй чуть позже.',
        open: 'Открыть контент', join: 'Вступить', close: 'Закрыть',
        tryAgain: 'Новая попытка в 00:00 UTC.',
        chat: 'Проверь результат в чате с ботом.',
        preview: 'Локальный просмотр', scenario: 'Сценарий',
        hint: 'В демо результат задан заранее. Спины не регистрируются, призы не выдаются.',
        refused: 'Таймер', unavailable: 'Сервис недоступен', unauthorized: 'Сессия истекла',
        realistic: 'Карточки показывают возможные призы. Их порядок и размер не отражают шансы.',
        demoAction: 'Здесь можно посмотреть действие. Призы выдаются в Telegram.'
    }
};
let currentLang = 'en';
let dropPace = 5;

let tickSound, spinStartSound, winSound;
let state = 'idle';
let feedback = '';
let currentPrize = null;
let centeredIndex = startIndex;
let cooldownEnd = 0;
let cooldownTimer = null;

let pendingSpinId = null;

function localText(prize) {
    return currentLang === 'ru' ? prize.name_ru : prize.name;
}
function renderCells() {
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < minTargetIndex + prizeCount + reelBuffer; index++) {
        const prize = prizesConfig[index % prizeCount];
        const cell = document.createElement('div');
        cell.className = 'roulette-cell';
        cell.style.setProperty('--cell-index', index);
        cell.dataset.kind = prize.type;
        cell.dataset.value = prize.value || prize.type;
        const image = new Image(105, 105);
        image.alt = '';
        image.decoding = 'async';
        image.src = 'wheel-assets/' + prize.icon;
        const category = document.createElement('span');
        category.className = 'roulette-cell-kind';
        const name = document.createElement('span');
        name.className = 'roulette-cell-name';
        cell.append(image, category, name);
        fragment.append(cell);
    }
    track.append(fragment);
}
function reelTransform(index) {
    return `translate3d(calc(50% + var(--reel-gap) / 2 - ${index + .5} * var(--reel-step)),0,0)`;
}
function lockReelSize() {
    const viewport = track.parentElement;
    const style = getComputedStyle(track);
    // Keep card spacing fixed while the visible window changes width.
    const dimensions = [
        ['--spin-step', getComputedStyle(track.children[1]).left],
        ['--spin-height', style.height],
        ['--spin-gap', style.columnGap]
    ];
    for (const [name, value] of dimensions) viewport.style.setProperty(name, value);
    return () => {
        for (const [name] of dimensions) viewport.style.removeProperty(name);
    };
}
function center(index, landed = false) {
    track.children[centeredIndex]?.classList.remove('is-centered', 'is-landed');
    centeredIndex = index;
    track.children[index].classList.add('is-centered');
    track.children[index].classList.toggle('is-landed', landed);
    track.style.transform = reelTransform(index);
}
function renderPace() {
    const pace = dropPace;
    const level = pace <= levels[0] ? 'low' : pace <= levels[1] ? 'stable' : 'peak';
    const status = byId('dropPaceStatus');
    status.className = 'drop-pace-status ' + level;
    byId('dropPaceText').textContent = translations[currentLang]['dropPace' + level[0].toUpperCase() + level.slice(1)];

}
function setPace(pace) {
    if (!Number.isInteger(pace)) return;
    dropPace = pace;
    renderPace();
}
const languageTrigger = document.querySelector('.lang-trigger');
const languageSwitcher = languageTrigger.closest('.language-switcher');
const options = byId('languageOptions');
function toggleLanguages(open) {
    options.hidden = !open;
    languageTrigger.setAttribute('aria-expanded', String(open));
    if (open) options.querySelector('.lang-btn:not(.active)').focus();
}
languageTrigger.onclick = () => toggleLanguages(options.hidden);
document.addEventListener('click', event => {
    if (!options.hidden && !languageSwitcher.contains(event.target)) toggleLanguages(false);
});
document.addEventListener('focusin', event => {
    if (!options.hidden && !languageSwitcher.contains(event.target)) toggleLanguages(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !options.hidden) {
        languageTrigger.focus();
        toggleLanguages(false);
    }
});
function initSounds() {
    tickSound = new Audio('wheel-assets/tick.mp3');
    tickSound.volume = .3;
    spinStartSound = new Audio('wheel-assets/spin_start.mp3');
    spinStartSound.volume = .5;
    winSound = new Audio('wheel-assets/win.mp3');
    winSound.volume = .6;
}
function playSound(audio) {
    audio.currentTime = 0;
    audio.play().catch(() => {});
}

const WHEEL_API_URL = location.hostname === 'qntn302.github.io' ? "https://produce-much-auction.ngrok-free.dev/api/wheel/spin" : "/api/wheel/spin";
async function sendWheelRequest(webApp, apiUrl, payload) {
    const headers = {"Content-Type": "application/json"};
    if (/\.ngrok-free\.(dev|app)$/.test(new URL(apiUrl, window.location.href).hostname)) {
        headers["ngrok-skip-browser-warning"] = "1";
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            headers,
            body: JSON.stringify({initData: webApp.initData, ...payload}),
            signal: controller.signal,
        });
        if (response.status === 401) return null;
        if (!response.ok) throw new Error("Spin service unavailable");
        return response.status === 204 ? {} : await response.json();
    } finally {
        clearTimeout(timeout);
    }
}

async function reserveWheelSpin(bonus = null) {
    if (!webApp?.initData) {
        feedback = 'missing';
        return null;
    }
    if (pendingBonus !== bonus) pendingSpinId = null;
    pendingBonus = bonus;
    const apiUrl = WHEEL_API_URL;
    pendingSpinId ??= Array.from(crypto.getRandomValues(new Uint8Array(16)),
        byte => byte.toString(16).padStart(2, '0')).join('');
    const requestId = pendingSpinId;
    const response = await sendWheelRequest(webApp, apiUrl, {requestId, language: currentLang, action: bonus ? 'bonus' : 'spin', cycle: bonus});
    if (response === null) {
        feedback = 'expired';
        return null;
    }
    const remaining = response.remainingSeconds;
    if (!Number.isInteger(remaining) || remaining < 0 || (!remaining && !response.prize)) {
        throw new Error('Invalid spin response');
    }
    setDaily(response.dailyDrop);
    pendingSpinId = null;
    if (remaining > 0) {
        showCooldown(remaining);
        return null;
    }
    showCooldown(response.cooldownSeconds);
    levels = response.levels || levels;
    needsWrite = response.needsWrite || (response.pendingFiles && !window.localWheelSession && !webApp.initDataUnsafe?.user?.allows_write_to_pm);
    setPace(response.dropPace);
    return {
        prize: response.prize,
        reveal: () => sendWheelRequest(webApp, apiUrl, {action: 'reveal', requestId})
            .catch(error => console.warn('Spin reveal:', error))
    };
}
const rollDuration = 5500;
document.body.style.setProperty("--roll-duration", rollDuration + "ms");
async function rollTo(target) {
    if (motion.matches) {
        center(target, true);
        return;
    }
    playSound(spinStartSound);
    const from = centeredIndex;
    const reelMotion = track.animate([
        {transform: reelTransform(from)},
        {transform: reelTransform(target)}
    ], {duration: rollDuration, easing: 'cubic-bezier(.15,.15,.2,1)', fill: 'forwards'});
    let lastCell = from;
    let frame;
    function tick() {
        const progress = reelMotion.effect.getComputedTiming().progress ?? 0;
        const index = Math.round(from + (target - from) * progress);
        if (index !== lastCell) {
            track.children[lastCell].classList.remove('is-centered');
            track.children[index].classList.add('is-centered');
            playSound(tickSound);
            lastCell = index;
        }
        frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    try {
        await reelMotion.finished;
    } finally {
        cancelAnimationFrame(frame);
        track.children[lastCell]?.classList.remove('is-centered');
        center(target, true);
        reelMotion.cancel();
    }
}
const webApp = window.localWheelSession || window.Telegram?.WebApp;
const previewScenario = new URLSearchParams(location.search).get('scenario') || 'loops_midi';
let levels = [2,8];
let needsWrite = false;
let pendingBonus = null;
let statusFailed = false;
function setDaily(value) {
    byId('daily').textContent = String(value).padStart(2, '0');
}
function setLanguage(language) {
    currentLang = language === 'ru' ? 'ru' : 'en';
    const ui = copy[currentLang];
    const text = translations[currentLang];
    document.documentElement.lang = currentLang;
    document.title = text.title.join(' ') + ' — 301secrets';
    document.querySelector('.intro h1').replaceChildren(text.title[0], document.createElement('br'), text.title[1]);
    for (const element of document.querySelectorAll('[data-i18n]')) {
        element.textContent = ui[element.dataset.i18n];
    }
    navigation.setAttribute('aria-label', ui.navigation);
    languageTrigger.textContent = currentLang.toUpperCase();
    languageTrigger.setAttribute('aria-label', ui.language);
    for (const button of options.children) button.classList.toggle('active', button.dataset.lang === currentLang);
    byId('subtitle').textContent = text.subtitle;
    byId('pool').textContent = text.prizesTitle;
    byId('rules').textContent = text.rulesTitle;
    renderDrops();

    byId('paceInfoBtn').setAttribute('aria-label', ui.info);
    byId('paceInfo').textContent = text.dropPaceInfo;
    Array.from(track.children).forEach((cell,index) => {
        const prize = prizesConfig[index % prizesConfig.length];
        cell.querySelector('.roulette-cell-kind').textContent = categoryNames[currentLang][prize.type];
        cell.querySelector('.roulette-cell-name').textContent = localText(prize);
    });
    if (currentPrize) renderPrize();
    renderPace();
    renderAction();
    localStorage.setItem(preview ? 'wheel_preview_lang' : 'wheel_lang',currentLang);
}
function showCooldown(seconds) {
    clearInterval(cooldownTimer);
    cooldownEnd = performance.now() + seconds * 1000;
    if (seconds > 0) cooldownTimer = setInterval(() => {
        renderAction();
        if (cooldownEnd <= performance.now()) clearInterval(cooldownTimer);
    }, 500);
}
function setState(next) {
    state = next;
    stage.dataset.state = next;
    document.body.dataset.wheel = next;
    renderAction();
}
function renderAction() {
    const ui = copy[currentLang];
    const seconds = Math.max(0,Math.ceil((cooldownEnd - performance.now()) / 1000));
    const timer = [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(x=>String(x).padStart(2,'0')).join(':');
    byId('wheelPeriod').textContent = seconds ? timer : ui.period;
    const retry = currentLang === 'ru' ? 'Повторить' : 'Retry';
    byId('spinLabel').textContent = state === 'landed' ? ui.close : state === 'loading' ? ui.loading :
        state === 'spinning' ? ui.spinning : feedback === 'error' ? retry : seconds ? ui.cooldown : ui.spin;
    spinBtn.querySelector('i').hidden = state !== 'idle' || seconds > 0;
    spinBtn.disabled = state === 'loading' || state === 'spinning' || (seconds > 0 && state !== 'landed');
    byId('actionNote').textContent = ui[feedback] || '';
    byId('actionNote').hidden = !feedback;
    const access = byId('writeAccess');
    access.hidden = !needsWrite || state === 'spinning';
    access.textContent = currentLang === 'ru' ? 'Разреши сообщения или отправь /start боту' : 'Allow messages or send /start to the bot';
}
async function refreshStatus() {
    if (preview || state !== 'idle') return;
    if (!webApp?.initData) {feedback = 'missing'; renderAction(); return;}
    setState('loading');
    try {
        const data = await sendWheelRequest(webApp,WHEEL_API_URL,{action:'status'});
        if (!data) {feedback = 'expired'; return;}
        setDaily(data.dailyDrop);
        levels = data.levels || levels;
        needsWrite = data.needsWrite || (data.pendingFiles && !window.localWheelSession && !webApp.initDataUnsafe?.user?.allows_write_to_pm);
        setPace(data.dropPace);
        showCooldown(data.cooldownSeconds);
        statusFailed = false;
        feedback = '';
    } catch {statusFailed = true; feedback = 'error';}
    finally {setState('idle');}
}
function renderPrize() {
    const ui = copy[currentLang];
    const prize = currentPrize;
    byId('prizeImage').src = 'wheel-assets/' + prize.icon;
    byId('prizeRarityBadge').textContent = categoryNames[currentLang][prize.type];
    byId('prizeName').textContent = prize.title || (prize.awaiting ? categoryNames[currentLang].content : localText(prize));
    byId('prizeDesc').textContent = prize.title || prize.awaiting ? prize.description || '' : prize['description_' + currentLang];
    const localDemo = Boolean(window.localWheelSession);
    const waiting = currentLang === 'ru' ? 'Награда сохранена. Бот отправит файл после пополнения.' :
        'Your drop is saved. The bot will send it when restocked.';
    byId('rewardHint').textContent = localDemo ? dropsCopy[currentLang].demo :
        prize.awaiting ? waiting : prize.type === 'empty' ? ui.tryAgain : ui.chat;
}
byId('writeAccess').onclick = () => {
    if (webApp?.isVersionAtLeast?.('6.9') && webApp.requestWriteAccess) {
        webApp.requestWriteAccess(ok => { if (ok) setTimeout(refreshStatus, 1500); });
    } else {
        popup('Telegram', byId('writeAccess').textContent);
    }
};
async function bonusSpin(cycle) {
    if (state === 'spinning' || state === 'loading') return;
    if (state === 'landed') await spin();
    navigation.querySelector('[aria-controls="wheelView"]').click();
    await spin(cycle);
}
async function spin(bonus = null) {
    if (state === 'landed') {
        currentPrize = null;
        result.hidden = true;
        center(startIndex);
        setState('idle');
        return;
    }
    if (state !== 'idle' || (!bonus && cooldownEnd > performance.now())) return;
    if (statusFailed) {await refreshStatus(); if (statusFailed || !bonus) return;}
    feedback = '';
    spinInProgress = true;
    setState('loading');
    let unlockReelSize;
    try {
        const reservation = preview ? {prize:prizesConfig.find(p=>p.value === previewScenario || p.type === previewScenario) || prizesConfig[2]} : await reserveWheelSpin(bonus);
        if (!reservation) {setState('idle'); return;}
        const index = prizesConfig.findIndex(p=>p.type === reservation.prize.type && p.value === reservation.prize.value);
        if (index < 0) throw new Error('Unknown prize');
        currentPrize = {...prizesConfig[index], ...reservation.prize};
        unlockReelSize = lockReelSize();
        setState('spinning');
        await rollTo(minTargetIndex + index);
        if (!motion.matches) playSound(winSound);
        renderPrize();
        result.hidden = false;
        setState('landed');
        if (!byId('wheelView').inert) result.focus({preventScroll:true});
        reservation.reveal?.();
    } catch {feedback = 'error'; setState('idle');}
    finally {
        unlockReelSize?.();
        spinInProgress = false;
        if (!byId('dropsView').hidden) refreshDrops();
    }
}
function popup(title,message) {
    if (webApp?.initData && webApp.isVersionAtLeast?.('6.2')) {
        try {
            webApp.showPopup({title, message, buttons: [{type: 'default', text: copy[currentLang].close}]});
            return;
        } catch {}
    }
    alert(title + '\n\n' + message);
}
byId('rules').onclick = () => popup(byId('rules').textContent,translations[currentLang].rules.join('\n'));
byId('pool').onclick = () => {
    const t = translations[currentLang];
    popup(byId('pool').textContent,t.prizesList.join('\n') + '\n\n' + t.prizesNote);
};
byId('paceInfoBtn').onclick = () => {
    byId('paceInfo').hidden = !byId('paceInfo').hidden;
    byId('paceInfoBtn').setAttribute('aria-expanded',String(!byId('paceInfo').hidden));
};
function hideInfo() {
    byId('paceInfo').hidden = true;
    byId('paceInfoBtn').setAttribute('aria-expanded','false');
}
document.addEventListener('click',e=>{if (!e.target.closest('#pace')) hideInfo();});
document.addEventListener('keydown',e=>{if (e.key === 'Escape') hideInfo();});
for (const button of options.children) button.onclick = () => {
    languageTrigger.focus();
    toggleLanguages(false);
    setLanguage(button.dataset.lang);
};
spinBtn.onclick = () => spin();
renderCells();
initSounds();
webApp?.ready?.();
webApp?.expand?.();
setLanguage(localStorage.getItem(preview ? 'wheel_preview_lang' : 'wheel_lang') || webApp?.initDataUnsafe?.user?.language_code?.split('-')[0] || 'en');
center(startIndex);
if (preview) setDaily(1);
else refreshStatus();
document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    refreshStatus();
    if (!byId('dropsView').hidden) refreshDrops();
});


