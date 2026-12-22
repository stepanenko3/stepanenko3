// Everything that describes me lives here. index.js turns it into README.md.

export const me = {
    firstName: 'Artem',
    lastName: 'Stepanenko',
    username: 'stepanenko3',
    role: 'Senior Software Engineer · Systems Architect',
    email: 'work.stpnnk@gmail.com',
    telegram: 'stepanenko3',
    location: 'Kyiv, Ukraine',
    startWorkingYear: 2016,
    buymeacoffee: 'stepanenko',
    timeZone: 'Europe/Kyiv',
    // Kyiv, for the weather line (Open-Meteo, no API key needed)
    latitude: 50.45,
    longitude: 30.52,
};

// Lines the header "types" one after another.
export const taglines = [
    'Designing platforms that scale themselves.',
    'Laravel · Vue · Nuxt · Kubernetes',
    'Building my own ops platform for Kubernetes.',
    `Shipping to production since ${me.startWorkingYear}.`,
];

// What I focus on right now.
export const focus = [
    { key: 'Vue.js', color: '4FC08D', logo: 'vuedotjs' },
    { key: 'Nuxt', color: '00DC82', logo: 'nuxt' },
    { key: 'Laravel', color: 'FF2D20', logo: 'laravel' },
];

// What I do, top to bottom: the layers a request goes through, all of them mine.
export const layers = [
    { title: 'Product front-ends', text: 'Nuxt · Vue · TypeScript · SSR · design systems · Vitest / Playwright' },
    { title: 'Architecture', text: 'Domain-driven design · modular monoliths · event-driven flows · API contracts' },
    { title: 'High-load backends', text: 'Laravel Octane · Horizon queues · Reverb realtime · Redis · tuned PostgreSQL' },
    { title: 'Multi-tenant SaaS', text: 'Tenancy · Stripe billing · roles & permissions · Filament / Nova panels' },
    { title: 'Kubernetes platforms', text: 'Custom operators & CRDs · Helm · Traefik · HPA / KEDA · zero-downtime deploys' },
    { title: 'Infrastructure', text: 'Terraform · AWS · Cloudflare WAF & DNSSEC · backups & PITR · observability' },
];

// Chips that glow in the tech stack card.
export const highlight = ['Kubernetes', 'Laravel', 'PostgreSQL', 'Redis', 'Vue.js', 'Nuxt', 'Tailwind CSS', 'Claude', 'macOS', 'GitHub'];


// The "Let's talk" card.
export const talk = {
    headline: 'Building something that has to scale?',
    text: "I'm happy to talk architecture, platforms and hard problems. Email or Telegram work best.",
    command: 'ping artem --topic "your platform"',
    // The addresses are shown here as text; the buttons under the card carry the links.
    reply: ['✓ message delivered', `→ ${me.email}`, `→ t.me/${me.telegram}`],
};

// My own products in progress.
export const building = [
    {
        emoji: '☸️',
        title: 'An ops platform for Kubernetes',
        text: 'My own platform that turns a Kubernetes cluster into a place where teams ship apps without becoming infra experts: custom Kubernetes operators, databases with backups, TLS, routing and autoscaling out of the box.',
    },
    {
        emoji: '🚀',
        title: 'A SaaS product of my own',
        text: 'Multi-tenant from day one, built on Laravel, Nuxt and the same platform underneath.',
    },
];

// Kinds of systems I have built for clients and teams.
export const builtBefore = [
    { emoji: '📇', title: 'CRM systems', text: 'Sales pipelines, client records, roles and integrations.' },
    { emoji: '🪙', title: 'Crypto systems', text: 'Crypto products and their integrations, where every transaction has to add up.' },
    { emoji: '🛒', title: 'E-commerce', text: 'Online stores and shop templates with catalogs and payments.' },
    { emoji: '🧭', title: 'Admin panels & back-office', text: 'Nova and Filament tooling used by whole teams every day.' },
];

export const contacts = [
    { label: 'Email', url: `mailto:${me.email}`, logo: 'gmail' },
    { label: 'Telegram', url: `https://t.me/${me.telegram}`, logo: 'telegram' },
    { label: 'GitHub', url: `https://github.com/${me.username}`, logo: 'github' },
    { label: 'Instagram', url: 'https://instagram.com/stepanenko3', logo: 'instagram' },
];

// Badges. `logo` is a simple-icons slug; leave it out for a text-only badge.
// Tools keep their brand colours; highlights (focus, practices, contacts)
// use the primary colour from lib/svg.js.
export const skills = [
    {
        group: 'Platform & Cloud',
        items: [
            { key: 'Kubernetes', color: '326CE5', logo: 'kubernetes' },
            { key: 'Helm', color: '0F1689', logo: 'helm' },
            { key: 'Docker', color: '2496ED', logo: 'docker' },
            { key: 'Traefik', color: '24A1C1', logo: 'traefikproxy' },
            { key: 'Terraform', color: '844FBA', logo: 'terraform' },
            { key: 'AWS', color: 'FF9900' },
            { key: 'Cloudflare', color: 'F38020', logo: 'cloudflare' },
            { key: 'Nginx', color: '009639', logo: 'nginx' },
            { key: "Let's Encrypt", color: '003A70', logo: 'letsencrypt' },
            { key: 'Linux', color: 'FCC624', logo: 'linux' },
        ],
    },
    {
        group: 'Backend',
        items: [
            { key: 'PHP', color: '777BB4', logo: 'php' },
            { key: 'Laravel', color: 'FF2D20', logo: 'laravel' },
            { key: 'Octane', color: 'FF2D20', logo: 'laravel' },
            { key: 'Horizon', color: 'FF2D20', logo: 'laravel' },
            { key: 'Reverb', color: 'FF2D20', logo: 'laravel' },
            { key: 'Node.js', color: '5FA04E', logo: 'nodedotjs' },
            { key: 'Filament', color: 'FDAE4B', logo: 'filament' },
            { key: 'Nova', color: '252D37', logo: 'laravelnova' },
            { key: 'Livewire', color: 'FB70A9', logo: 'livewire' },
            { key: 'GraphQL', color: 'E10098', logo: 'graphql' },
            { key: 'Stripe', color: '635BFF', logo: 'stripe' },
        ],
    },
    {
        group: 'Data & Messaging',
        items: [
            { key: 'PostgreSQL', color: '4169E1', logo: 'postgresql' },
            { key: 'MySQL', color: '4479A1', logo: 'mysql' },
            { key: 'Redis', color: 'DC382D', logo: 'redis' },
            { key: 'Typesense', color: 'D90368' },
            { key: 'Elasticsearch', color: '005571', logo: 'elasticsearch' },
            { key: 'RabbitMQ', color: 'FF6600', logo: 'rabbitmq' },
            { key: 'S3 / R2', color: '569A31' },
        ],
    },
    {
        group: 'Frontend',
        items: [
            { key: 'TypeScript', color: '3178C6', logo: 'typescript' },
            { key: 'Vue.js', color: '4FC08D', logo: 'vuedotjs' },
            { key: 'Nuxt', color: '00DC82', logo: 'nuxt' },
            { key: 'React', color: '20232A', logo: 'react' },
            { key: 'Pinia', color: 'FFD859', logo: 'pinia' },
            { key: 'Inertia', color: '9553E9', logo: 'inertia' },
            { key: 'Tailwind CSS', color: '06B6D4', logo: 'tailwindcss' },
            { key: 'Vite', color: '646CFF', logo: 'vite' },
        ],
    },
    {
        group: 'Delivery & Observability',
        items: [
            { key: 'GitHub Actions', color: '2088FF', logo: 'githubactions' },
            { key: 'GitLab CI', color: 'FC6D26', logo: 'gitlab' },
            { key: 'Jenkins', color: 'D24939', logo: 'jenkins' },
            { key: 'Sentry', color: '362D59', logo: 'sentry' },
            { key: 'Vitest', color: '6E9F18', logo: 'vitest' },
            { key: 'Playwright', color: '2EAD33' },
            { key: 'OpenAPI', color: '6BA539', logo: 'openapiinitiative' },
        ],
    },
    {
        group: 'AI-assisted engineering',
        items: [
            { key: 'Claude', color: 'D97757', logo: 'claude' },
            { key: 'MCP', color: '000000', logo: 'modelcontextprotocol' },
            { key: 'GitHub Copilot', color: '000000', logo: 'githubcopilot' },
        ],
    },
    {
        group: 'Daily tools',
        items: [
            { key: 'macOS', color: '000000', logo: 'apple' },
            { key: 'Zed', color: '084CCF', logo: 'zedindustries' },
            { key: 'Git', color: 'F05032', logo: 'git' },
            { key: 'GitHub', color: '181717', logo: 'github' },
            { key: 'Bitbucket', color: '0052CC', logo: 'bitbucket' },
            { key: 'Jira', color: '0052CC', logo: 'jira' },
            { key: 'Notion', color: '000000', logo: 'notion' },
            { key: 'Figma', color: 'F24E1E', logo: 'figma' },
            { key: 'Postman', color: 'FF6C37', logo: 'postman' },
        ],
    },
];

// What I bring, as text-only badges.
export const practices = [
    'Multi-tenant SaaS',
    'Autoscaling (HPA / KEDA)',
    'Custom K8s operators',
    'Infrastructure as Code',
    'Zero-downtime deploys',
    'Event-driven architecture',
    'Domain-driven design',
    'Observability',
    'Backups & PITR',
    'High-load APIs',
];

// Things I used a lot before and still can, grouped under "Also worked with".
export const alsoWorkedWith = [
    {
        group: 'Languages',
        items: [
            { key: 'JavaScript', color: 'F7DF1E', logo: 'javascript' },
            { key: 'Swift', color: 'F05138', logo: 'swift' },
            { key: 'Bash', color: '4EAA25', logo: 'gnubash' },
        ],
    },
    {
        group: 'Frontend',
        items: [
            { key: 'Angular', color: 'DD0031', logo: 'angular' },
            { key: 'Vuetify', color: '1867C0', logo: 'vuetify' },
            { key: 'Sass', color: 'CC6699', logo: 'sass' },
            { key: 'jQuery', color: '0769AD', logo: 'jquery' },
            { key: 'Pug', color: 'A86454', logo: 'pug' },
        ],
    },
    {
        group: 'Build & tooling',
        items: [
            { key: 'Webpack', color: '8DD6F9', logo: 'webpack' },
            { key: 'Gulp', color: 'CF4647', logo: 'gulp' },
            { key: 'npm', color: 'CB3837', logo: 'npm' },
            { key: 'Yarn', color: '2C8EBB', logo: 'yarn' },
            { key: 'ESLint', color: '4B32C3', logo: 'eslint' },
        ],
    },
    {
        group: 'APIs & Web3',
        items: [
            { key: 'Swagger', color: '85EA2D', logo: 'swagger' },
            { key: 'JWT', color: '000000', logo: 'jsonwebtokens' },
            { key: 'web3.js', color: 'F16822', logo: 'web3dotjs' },
        ],
    },
    {
        group: 'Tools',
        items: [
            { key: 'VS Code', color: '007ACC' },
            { key: 'Trello', color: '0052CC', logo: 'trello' },
        ],
    },
];

// Open-source packages. `repo` is the GitHub repo name, `name` the package name
// on its registry. Description falls back to the registry's one.
export const packages = [
    {
        group: 'Laravel Nova',
        items: [
            { repo: 'nova-command-runner', title: 'Nova Command Runner', description: 'Run Artisan and shell commands straight from Nova.' },
            { repo: 'nova-json', title: 'Nova JSON', description: 'Spread one JSON column across many validated Nova fields.' },
            { repo: 'nova-cards', title: 'Nova Cards', description: '15+ dashboard cards: system resources, SSL, versions, scheduled jobs, world clock…' },
            { repo: 'nova-logs-tool', title: 'Nova Logs Tool' },
            { repo: 'nova-health', title: 'Nova Health', description: 'Health checks of your Laravel app inside Nova.' },
            { repo: 'nova-menu-collapsed', title: 'Nova Menu Collapsed', description: 'Collapse Nova menu sections by default.' },
            { repo: 'nova-filemanager', title: 'Nova Filemanager', description: 'A file manager tool for Nova.' },
            { repo: 'nova-markdown', title: 'Nova Markdown', description: 'An extended Markdown field based on the native one.' },
            { repo: 'nova-boolean-group-field', title: 'Nova Boolean Group Field' },
            { repo: 'nova-settings', title: 'Nova Settings', description: 'App settings managed with native Nova fields.' },
            { repo: 'nova-media-field', title: 'Nova Media Field', description: 'A Nova field for spatie/laravel-medialibrary.' },
            { repo: 'nova-image-tags', title: 'Nova Image Tags', description: 'An image tags picker field for Nova.' },
        ],
    },
    {
        group: 'Laravel',
        items: [
            { repo: 'laravel-helpers', title: 'Laravel Helpers', description: 'A toolbox of everyday helpers for Laravel apps.' },
            { repo: 'laravel-system-resources', title: 'Laravel System Resources', description: 'Read CPU, RAM and disk usage of the host from Laravel.' },
            { repo: 'laravel-pagination', title: 'Laravel Pagination' },
            { repo: 'laravel-log-viewer', title: 'Laravel Log Viewer' },
            { repo: 'laravel-initializer', title: 'Laravel Initializer' },
            { repo: 'laravel-moderation', title: 'Laravel Moderation', description: 'Approve or reject any Eloquent model before it goes live.' },
            { repo: 'laravel-version', title: 'Laravel Version' },
            { repo: 'laravel-runtime-config', title: 'Laravel Runtime Config' },
            { repo: 'laravel-favorite', title: 'Laravel Favorite', description: 'Favorite / follow / remember for Eloquent models.' },
            { repo: 'composer-versions-check', title: 'Composer Versions Check' },
        ],
    },
    {
        group: 'JavaScript & TypeScript',
        items: [
            { repo: 'vue3-nestable', title: 'Vue3 Nestable', registry: 'npm', name: 'vue3-nestable' },
            { repo: 'js-utils', title: 'JS Utils', registry: 'npm', name: '@stepanenko3/js-utils' },
            { repo: 'js-toast', title: 'JS Toast', registry: 'npm', name: '@stepanenko3/js-toast' },
        ],
    },
];

// Life outside the terminal.
export const about = [
    { emoji: '👦', text: 'Dad of a son, my favourite project of all' },
    { emoji: '🐶', text: 'Dog dad to a Maltipoo' },
    { emoji: '🏂', text: 'Snowboarding whenever there is snow' },
    { emoji: '🍕', text: 'Fuelled by pizza and good coffee' },
    { emoji: '🎧', text: 'Coding to techno on', badge: { key: 'Spotify', color: '1ED760', logo: 'spotify' } },
    { emoji: '🔊', text: 'Listening at home on', badge: { key: 'Harman Kardon', color: '000000' } },
    { emoji: '🪙', text: 'Investing in crypto', badge: { key: 'Bitcoin', color: 'F7931A', logo: 'bitcoin' } },
    { emoji: '🚗', text: 'Drive an', badge: { key: 'Audi', color: 'BB0A30', logo: 'audi' } },
];
