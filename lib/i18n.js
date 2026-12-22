// Text drawn by the renderers themselves (kickers, captions, units), in every
// language the README is built in. Texts that describe me live in config.js and
// config.uk.js; this file only holds the words the cards add around them.
//
// index.js calls setLang() before it renders one language's cards, and the
// renderers wrap their English text in tr(). A string with no translation is
// drawn as is, which is what tech names (Redis, Traefik ingress…) want anyway.

let current = 'en';

export function setLang(lang) {
    current = lang;
}

export function lang() {
    return current;
}

/** BCP 47 locale for numbers and dates in the current language. */
export function locale() {
    return current === 'uk' ? 'uk-UA' : 'en-GB';
}

/** Numbers with the current language's digit grouping (1,398 or 1 398). */
export function num(n) {
    return Number(n).toLocaleString(current === 'uk' ? 'uk-UA' : 'en-US');
}

export function tr(text) {
    return STRINGS[current]?.[text] ?? text;
}

const STRINGS = {
    uk: {
        // Ukraine
        'Stand with Ukraine': 'Підтримайте Україну',
        'Stand with': 'Підтримайте',
        Ukraine: 'Україну',
        'Help Ukraine now': 'Допомогти Україні',
        "Russia's war against Ukraine is still going on. Missiles and drones hit Ukrainian cities and kill civilians every week. Your support keeps people alive.":
            'Війна росії проти України триває. Ракети й дрони щотижня б’ють по українських містах і вбивають мирних людей. Ваша підтримка рятує життя.',

        // What I do
        '▾ BUSINESS PROBLEM': '▾ БІЗНЕС-ЗАДАЧА',
        'I own every layer of the path': 'кожен шар шляху — мій',
        '✓ RUNNING SYSTEM': '✓ ПРАЦЮЮЧА СИСТЕМА',
        'scales on its own · deploys without downtime': 'масштабується сама · деплой без простою',

        // Projects
        'NOW BUILDING': 'ЗАРАЗ БУДУЮ',
        'BUILT BEFORE': 'ВЖЕ БУДУВАВ',
        'building ': 'етап: ',
        designing: 'проєктування',
        coding: 'розробка',
        testing: 'тестування',
        deploying: 'деплой',

        // Tech stack
        'ALSO WORKED WITH': 'ТАКОЖ ПРАЦЮВАВ З',

        // Packages and stats
        downloads: 'завантажень',
        'Languages I ship in': 'Мови, якими пишу',
        updated: 'оновлено',

        // Activity
        'contributions in the last year': 'внесків за останній рік',
        less: 'менше',
        more: 'більше',
        Mon: 'Пн',
        Wed: 'Ср',
        Fri: 'Пт',
        'longest streak': 'найдовша серія',
        'current streak': 'поточна серія',
        days: 'дн.',
        'busiest day': 'рекорд',

        // Status
        'RIGHT NOW': 'ЗАРАЗ',
        'feels like': 'відчувається як',
        DAYLIGHT: 'СВІТЛОВИЙ ДЕНЬ',
        h: 'год',
        m: 'хв',
        night: 'ніч',
        now: 'зараз',
        'AUTO-REFRESH': 'АВТООНОВЛЕННЯ',
        'every 3 hours': 'кожні 3 години',
        'rebuilt by GitHub Actions': 'збирає GitHub Actions',
        last: 'оновлено',
        next: 'наступне',

        // Platform diagram
        Users: 'Користувачі',
        'web · mobile · API': 'веб · мобайл · API',
        'web · mobile': 'веб · мобайл',
        'every change': 'кожна зміна',
        'tests → image → registry': 'тести → образ → реєстр',
        'tests → image': 'тести → образ',
        'TLS by cert-manager': 'TLS від cert-manager',
        'server-rendered UI': 'рендер на сервері',
        'web app': 'веб-застосунок',
        'stateless · autoscaled': 'без стану · автоскейл',
        autoscaled: 'автоскейл',
        'realtime websockets': 'вебсокети наживо',
        websockets: 'вебсокети',
        'queue jobs · autoscaled': 'черги · автоскейл',
        'instant search': 'миттєвий пошук',
        'files · backups': 'файли · бекапи',
        'cache · queues': 'кеш · черги',
        deploy: 'деплой',
        provisions: 'створює',
        'kubernetes · HPA / KEDA autoscaling': 'kubernetes · автоскейлінг HPA / KEDA',
        data: 'дані',
        sources: 'джерела',
        observability: 'моніторинг',
        'Sentry errors · logs · metrics · alerts from every pod': 'помилки в Sentry · логи · метрики · алерти з кожного пода',
        'Sentry · logs · metrics · alerts': 'Sentry · логи · метрики · алерти',
    },
};
