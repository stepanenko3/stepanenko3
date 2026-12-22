// Ukrainian texts for README.uk.md and its cards. Anything left out here is
// taken from config.js as is (tech names, links, colours, package names).

import { me as base, talk as baseTalk } from './config.js';

export const me = {
    firstName: 'Артем',
    lastName: 'Степаненко',
    role: 'Senior Software Engineer · архітектор систем',
    location: 'Київ, Україна',
};

export const taglines = [
    'Проєктую платформи, що масштабуються самі.',
    'Laravel · Vue · Nuxt · Kubernetes',
    'Будую власну ops-платформу для Kubernetes.',
    `У продакшені з ${base.startWorkingYear} року.`,
];

export const layers = [
    { title: 'Фронтенди продуктів', text: 'Nuxt · Vue · TypeScript · SSR · дизайн-системи · Vitest / Playwright' },
    { title: 'Архітектура', text: 'Domain-driven design · модульні моноліти · event-driven потоки · API-контракти' },
    { title: 'Highload-бекенди', text: 'Laravel Octane · черги Horizon · realtime на Reverb · Redis · тюнінг PostgreSQL' },
    { title: 'Multi-tenant SaaS', text: 'Тенантність · білінг на Stripe · ролі й права · панелі Filament / Nova' },
    { title: 'Платформи на K8s', text: 'Власні оператори й CRD · Helm · Traefik · HPA / KEDA · деплой без простою' },
    { title: 'Інфраструктура', text: 'Terraform · AWS · Cloudflare WAF і DNSSEC · бекапи й PITR · моніторинг' },
];

export const talk = {
    headline: 'Будуєте систему, що має рости?',
    text: 'Радо поговорю про архітектуру, платформи та складні задачі. Найкраще писати на пошту або в Telegram.',
    command: 'ping artem --topic "ваша платформа"',
    reply: ['✓ повідомлення доставлено', ...baseTalk.reply.slice(1)],
};

export const building = [
    {
        title: 'Ops-платформа для Kubernetes',
        text: 'Власна платформа, що перетворює Kubernetes-кластер на місце, де команди випускають застосунки й не мусять ставати експертами з інфраструктури: власні Kubernetes-оператори, бази даних із бекапами, TLS, маршрутизація та автоскейлінг з коробки.',
    },
    {
        title: 'Власний SaaS-продукт',
        text: 'Multi-tenant з першого дня, на Laravel, Nuxt і тій самій платформі під капотом.',
    },
];

export const builtBefore = [
    { title: 'CRM-системи', text: 'Воронки продажів, картки клієнтів, ролі та інтеграції.' },
    { title: 'Крипто-системи', text: 'Крипто-продукти та їхні інтеграції, де кожна транзакція має зійтися.' },
    { title: 'E-commerce', text: 'Інтернет-магазини й шаблони магазинів з каталогами та оплатами.' },
    { title: 'Адмінки та бек-офіс', text: 'Інструменти на Nova та Filament, якими щодня користуються цілі команди.' },
];

export const footnote = '…і ще багато подібного: від внутрішніх інструментів до продуктів, через які проходять реальні гроші.';

// Button labels by their English label.
export const contacts = {
    Email: 'Пошта',
    'Buy me a coffee': 'Купити мені каву',
};

// Group names by their English name (tech stack and "also worked with").
export const groups = {
    'Platform & Cloud': 'Платформа і хмара',
    Backend: 'Бекенд',
    'Data & Messaging': 'Дані й черги',
    Frontend: 'Фронтенд',
    'Delivery & Observability': 'Доставка і моніторинг',
    'AI-assisted engineering': 'Розробка з AI',
    'Daily tools': 'Щоденні інструменти',
    Languages: 'Мови',
    'Build & tooling': 'Збірка та інструменти',
    'APIs & Web3': 'API та Web3',
    Tools: 'Інструменти',
    'JavaScript & TypeScript': 'JavaScript і TypeScript',
};

export const about = [
    { emoji: '👦', text: 'Тато сина — мій найулюбленіший проєкт' },
    { emoji: '🐶', text: 'Господар мальтіпу' },
    { emoji: '🏂', text: 'Катаюсь на сноуборді, коли є сніг' },
    { emoji: '🍕', text: 'Заряджаюсь піцою та доброю кавою' },
    { emoji: '🎧', text: 'Пишу код під техно в' },
    { emoji: '🔊', text: 'Вдома слухаю на' },
    { emoji: '🪙', text: 'Інвестую в крипту:' },
    { emoji: '🚗', text: 'Їжджу на' },
];

// Package descriptions by repo; packages not listed keep their English one.
export const packages = {
    'nova-command-runner': 'Запуск Artisan- і shell-команд прямо з Nova.',
    'nova-json': 'Одна JSON-колонка як набір окремих полів Nova з валідацією.',
    'nova-cards': '15+ карток для дашборду: ресурси системи, SSL, версії, задачі за розкладом, світовий час…',
    'nova-health': 'Перевірки здоровʼя Laravel-застосунку всередині Nova.',
    'nova-menu-collapsed': 'Розділи меню Nova згорнуті за замовчуванням.',
    'nova-filemanager': 'Файловий менеджер для Nova.',
    'nova-markdown': 'Розширене Markdown-поле на основі стандартного.',
    'nova-settings': 'Налаштування застосунку через звичайні поля Nova.',
    'nova-media-field': 'Поле Nova для spatie/laravel-medialibrary.',
    'nova-image-tags': 'Поле вибору тегів-зображень для Nova.',
    'laravel-helpers': 'Набір щоденних хелперів для Laravel-застосунків.',
    'laravel-system-resources': 'CPU, RAM і диск сервера прямо з Laravel.',
    'laravel-moderation': 'Схвалення чи відхилення будь-якої Eloquent-моделі перед публікацією.',
    'laravel-favorite': 'Обране, підписки й закладки для Eloquent-моделей.',
    'nova-logs-tool': 'Інструмент Laravel Nova для перегляду й контролю всіх лог-файлів.',
    'nova-boolean-group-field': 'Розширене поле BooleanGroup на основі стандартного поля Nova.',
    'laravel-pagination': 'Зручний генератор пагінації для Laravel.',
    'laravel-log-viewer': 'Швидкий і простий переглядач логів для Laravel-застосунку.',
    'laravel-initializer': 'Зручний спосіб ініціалізувати застосунок.',
    'laravel-version': 'Керування версією Laravel-застосунку.',
    'laravel-runtime-config': 'Конфігурація під час виконання на основі колекцій для Laravel.',
    'composer-versions-check': 'Перевіряє після оновлення, чи пакети на останніх мажорних версіях.',
    'vue3-nestable': 'Простий ієрархічний список з drag & drop як Vue-компонент.',
    'js-utils': 'Утиліти для JavaScript і TypeScript.',
    'js-toast': 'Тости-сповіщення для JavaScript і TypeScript.',
};

// Weather in Kyiv, by Open-Meteo weather code.
export const weather = {
    0: 'ясно', 1: 'переважно ясно', 2: 'мінлива хмарність', 3: 'хмарно',
    45: 'туман', 48: 'туман з інеєм',
    51: 'легка мряка', 53: 'мряка', 55: 'сильна мряка', 56: 'крижана мряка', 57: 'крижана мряка',
    61: 'невеликий дощ', 63: 'дощ', 65: 'сильний дощ', 66: 'крижаний дощ', 67: 'крижаний дощ',
    71: 'невеликий сніг', 73: 'сніг', 75: 'сильний сніг', 77: 'снігова крупа',
    80: 'зливи', 81: 'зливи', 82: 'сильні зливи', 85: 'снігопад', 86: 'сильний снігопад',
    95: 'гроза', 96: 'гроза з градом', 99: 'гроза з градом',
};

// Labels of the stats card, by their English label.
export const metrics = {
    'years in production': 'років у продакшені',
    'package downloads': 'завантажень пакетів',
    'open-source packages': 'open-source пакетів',
    'GitHub stars': 'зірок на GitHub',
    contributions: 'внесків',
};
