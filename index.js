// Builds README.md and the SVG cards in assets/ from config.js and live data.
// Run: node index.js  (GITHUB_TOKEN or STATS_TOKEN enables the GitHub numbers)
import 'dotenv/config';
import Mustache from 'mustache';
import fs from 'fs';
import * as config from './config.js';
import { fetchGitHub, fetchNpm, fetchPackagist, fetchWeather } from './lib/sources.js';
import { brand, compact, renderActivity, renderHeader, renderPlatform, renderStats } from './lib/svg.js';
import { renderAbout, renderButton, renderLangSwitch, renderLayers, renderPackage, renderStack, renderStatus, renderTalk, renderUkraine, renderWork } from './lib/cards.js';
import { setLang, locale, num } from './lib/i18n.js';
import * as uk from './config.uk.js';

const CACHE = './data/cache.json';
const { me } = config;

const LANGS = [
    { code: 'en', label: 'English', switchLabel: 'English', readme: 'README.md', template: './main.mustache', url: `https://github.com/${me.username}` },
    { code: 'uk', label: 'Українська', switchLabel: 'Українською', readme: 'README.uk.md', template: './main.uk.mustache', url: `https://github.com/${me.username}/${me.username}/blob/main/README.uk.md` },
];

// config.js with one language's texts laid over it. Lists are matched by
// position (layers, about…) or by their English name (groups, labels).
function localize(code) {
    const base = {
        me, taglines: config.taglines, layers: config.layers, talk: config.talk,
        building: config.building, builtBefore: config.builtBefore,
        footnote: '…and plenty more in the same spirit: from internal tools to products with real money flowing through them.',
        skills: config.skills, alsoWorkedWith: config.alsoWorkedWith, about: config.about,
        contacts: {}, groups: {}, packages: {}, weather: {}, metrics: {},
    };
    if (code !== 'uk') return base;
    const byIndex = (list, over) => list.map((item, i) => ({ ...item, ...over[i] }));
    const regroup = list => list.map(group => ({ ...group, group: uk.groups[group.group] ?? group.group }));
    return {
        ...base,
        me: { ...me, ...uk.me },
        taglines: uk.taglines,
        layers: uk.layers,
        talk: { ...config.talk, ...uk.talk },
        building: byIndex(config.building, uk.building),
        builtBefore: byIndex(config.builtBefore, uk.builtBefore),
        footnote: uk.footnote,
        skills: regroup(config.skills),
        alsoWorkedWith: regroup(config.alsoWorkedWith),
        about: byIndex(config.about, uk.about),
        contacts: uk.contacts,
        groups: uk.groups,
        packages: uk.packages,
        weather: uk.weather,
        metrics: uk.metrics,
    };
}

function readCache() {
    try {
        return JSON.parse(fs.readFileSync(CACHE, 'utf8'));
    } catch {
        return { github: null, packages: {} };
    }
}

// Run a fetch; on failure log it and use the last good value instead.
async function attempt(label, task, fallback) {
    try {
        return await task();
    } catch (error) {
        const message = `${label}: ${error.message}${fallback ? ' (using cached data)' : ''}`;
        // In Actions this shows as a yellow warning on the run, so a source that
        // keeps failing (and leaves old numbers on the page) does not go unnoticed.
        console.warn(process.env.GITHUB_ACTIONS ? `::warning title=Data source failed::${message}` : `⚠ ${message}`);
        return fallback ?? null;
    }
}

// shields.io static badge text: "-" and "_" have to be doubled, spaces become "_".
function shieldText(text) {
    return encodeURIComponent(text.replace(/-/g, '--').replace(/_/g, '__').replace(/ /g, '_'));
}

// Every badge on the page has one shape (flat-square). Tools wear their brand
// colour; highlights use the primary violet; anything without a colour gets
// the dark indigo surface.
function badge({ key, logo, color }, variant = 'tool') {
    const fill = variant === 'primary' ? brand.primary : (color || brand.surface);
    const params = new URLSearchParams({ style: 'flat-square' });
    if (logo) {
        params.set('logo', logo);
        params.set('logoColor', isLight(fill) ? 'black' : 'white');
    }
    const url = `https://img.shields.io/badge/-${shieldText(key)}-${fill}?${params}`;
    return `<img src="${url.replace(/&/g, '&amp;')}" alt="${key}" />`;
}

// Relative luminance check, so logos on yellow or mint badges turn black.
function isLight(hex) {
    const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4;
}

// Text for a Markdown table cell: escape HTML and pipes, keep slashes readable.
function tableCell(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\|/g, '\\|').trim();
}

function number(n) {
    return n.toLocaleString('en-US');
}

async function main() {
    const cache = readCache();
    const token = process.env.STATS_TOKEN || process.env.GITHUB_TOKEN;
    const years = new Date().getFullYear() - me.startWorkingYear;

    const [github, weather] = await Promise.all([
        attempt('GitHub stats', () => fetchGitHub(me.username, token), cache.github),
        attempt(
            'Weather',
            async () => ({ ...(await fetchWeather(me)), fetchedAt: Date.now() }),
            // A failed fetch may reuse weather up to 6 hours old, never older.
            Date.now() - (cache.weather?.fetchedAt ?? 0) < 6 * 3600 * 1000 ? cache.weather : null,
        ),
    ]);

    // Packages, with registry numbers merged over the cached ones.
    const packageGroups = [];
    let totalDownloads = 0;
    let packageCount = 0;

    for (const group of config.packages) {
        const items = await Promise.all(group.items.map(async item => {
            const registry = item.registry || 'packagist';
            const name = item.name || `${me.username}/${item.repo}`;
            const fetcher = registry === 'npm' ? fetchNpm : fetchPackagist;
            const info = await attempt(`${registry} ${name}`, () => fetcher(name, cache.packages[name]), cache.packages[name]);

            if (info) cache.packages[name] = info;

            const downloads = info?.downloads ?? 0;
            const registryUrl = registry === 'npm'
                ? `https://www.npmjs.com/package/${name}`
                : `https://packagist.org/packages/${name}`;

            totalDownloads += downloads;
            packageCount++;

            return {
                ...item,
                url: `https://github.com/${me.username}/${item.repo}`,
                registryUrl,
                registryLabel: registry === 'npm' ? 'npm' : 'Packagist',
                rawDescription: item.description || info?.description || github?.repos?.[item.repo]?.description || '',
                description: tableCell(item.description || info?.description || github?.repos?.[item.repo]?.description || ''),
                registry,
                version: info?.version || '',
                downloads,
                downloadsLabel: downloads ? number(downloads) : '—',
                stars: github?.repos?.[item.repo]?.stars ?? '—',
            };
        }));

        items.sort((a, b) => b.downloads - a.downloads);
        packageGroups.push({ group: group.group, items });
    }

    // When this build ran and when the next scheduled one is due (cron: minute 17
    // of every third UTC hour; Actions often starts a few minutes late).
    const builtAt = new Date();
    const nextRun = new Date(builtAt);
    nextRun.setUTCSeconds(0, 0);
    nextRun.setUTCMinutes(17);
    while (nextRun <= builtAt || nextRun.getUTCHours() % 3) nextRun.setUTCHours(nextRun.getUTCHours() + 1);
    const clock = date => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: me.timeZone });
    const zone = builtAt.toLocaleTimeString('en-GB', { timeZoneName: 'short', timeZone: me.timeZone }).split(' ').pop();

    // Days of the full-scale war, counted in Kyiv time from 24 Feb 2022.
    const kyivToday = new Date(new Date().toLocaleDateString('en-CA', { timeZone: me.timeZone }));
    const warDay = Math.floor((kyivToday - new Date('2022-02-24')) / 864e5) + 1;

    const topPackages = packageGroups.flatMap(group => group.items)
        .sort((a, b) => b.downloads - a.downloads)
        .slice(0, 6);
    const maxDownloads = topPackages[0]?.downloads || 0;

    fs.mkdirSync('./assets', { recursive: true });
    const linked = new Set();

    // One README and one set of cards per language. English is README.md (the
    // profile page); every other language is README.<lang>.md with its cards in
    // assets/<lang>/, and both link to each other from the language switch.
    for (const lang of LANGS) {
        setLang(lang.code);
        const L = localize(lang.code);
        const dir = lang.code === 'en' ? './assets' : `./assets/${lang.code}`;
        fs.mkdirSync(dir, { recursive: true });

        const headerData = {
            name: `${L.me.firstName} ${L.me.lastName}`,
            role: L.me.role,
            prompt: `~/${me.username} $ whoami`,
            taglines: L.taglines,
            footer: lang.code === 'uk'
                ? `${L.me.location}  ·  ${years}+ років у продакшені  ·  ${compact(totalDownloads)}+ завантажень пакетів`
                : `${me.location}  ·  ${years}+ years in production  ·  ${compact(totalDownloads)}+ package downloads`,
        };

        const metrics = [
            { value: `${years}+`, label: 'years in production' },
            { value: compact(totalDownloads), label: 'package downloads' },
            { value: String(packageCount), label: 'open-source packages' },
        ];
        if (github) {
            metrics.push(
                { value: num(github.stars), label: 'GitHub stars' },
                { value: num(github.contributionsTotal), label: 'contributions' },
            );
        }
        for (const metric of metrics) metric.label = L.metrics[metric.label] ?? metric.label;

        const updated = new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: me.timeZone });
        const localWeather = weather && { ...weather, description: L.weather[weather.code] ?? weather.description };
        const status = {
            weather: localWeather,
            city: lang.code === 'uk' ? 'Київ' : 'Kyiv',
            now: clock(builtAt),
            refreshed: `${builtAt.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: me.timeZone })} · ${clock(builtAt)}`,
            next: clock(nextRun),
            zone,
        };

        const buttons = [
            ...config.contacts.map((contact, i) => ({ ...contact, slug: contact.label.toLowerCase(), primary: i < 2 })),
            ...(me.buymeacoffee ? [{ label: 'Buy me a coffee', logo: 'buymeacoffee', url: `https://www.buymeacoffee.com/${me.buymeacoffee}`, slug: 'coffee' }] : []),
        ].map(button => ({ ...button, label: L.contacts[button.label] ?? button.label }));

        // The language switch shows only where you can go: the other language.
        const switcher = LANGS.filter(other => other.code !== lang.code).map(other => ({ ...other, slug: `lang-${other.code}` }));

        const packagesHere = topPackages.map(pkg => ({ ...pkg, rawDescription: L.packages[pkg.repo] ?? pkg.rawDescription }));

        for (const theme of ['dark', 'light']) {
            // Every card has a wide version and a phone version (`-m-`), picked in the
            // README with a max-width media query.
            const card = (name, render) => {
                fs.writeFileSync(`${dir}/${name}-${theme}.svg`, render({ narrow: false }));
                fs.writeFileSync(`${dir}/${name}-m-${theme}.svg`, render({ narrow: true }));
            };

            card('header', o => renderHeader(headerData, theme, o));
            card('ukraine', o => renderUkraine({ day: warDay }, theme, o));
            card('layers', o => renderLayers({ layers: L.layers }, theme, o));
            card('work', o => renderWork({ building: L.building, built: L.builtBefore, footnote: L.footnote }, theme, o));
            card('stack', o => renderStack({ groups: L.skills, also: L.alsoWorkedWith, focus: config.highlight.map(key => ({ key })) }, theme, o));
            card('about', o => renderAbout({ items: L.about }, theme, o));
            card('talk', o => renderTalk(L.talk, theme, o));
            card('status', o => renderStatus(status, theme, o));

            for (const button of buttons) {
                fs.writeFileSync(`${dir}/btn-${button.slug}-${theme}.svg`, renderButton(button, theme));
            }
            for (const button of switcher) {
                fs.writeFileSync(`${dir}/${button.slug}-${theme}.svg`, renderLangSwitch({ label: button.switchLabel, flag: button.code }, theme));
            }
            for (const [i, pkg] of packagesHere.entries()) {
                card(`pkg-${pkg.repo}`, o => renderPackage({
                    side: i % 2 ? 'right' : 'left',
                    title: pkg.title,
                    description: pkg.rawDescription,
                    version: pkg.version,
                    registry: pkg.registry,
                    downloads: pkg.downloads,
                    stars: pkg.stars,
                    max: maxDownloads,
                }, theme, o));
            }

            card('platform', o => renderPlatform(theme, o));
            card('stats', o => renderStats({ metrics, languages: github?.languages || [], updated }, theme, o));

            if (github?.calendar) {
                card('activity', o => renderActivity(github.calendar, theme, o));
            }
        }

        const view = {
            me: { ...me, ...L.me },
            years,
            totalDownloads: compact(totalDownloads),
            totalDownloadsExact: num(totalDownloads),
            packageCount,
            packageGroups: packageGroups.map(group => ({
                group: L.groups[group.group] ?? group.group,
                items: group.items.map(item => ({
                    ...item,
                    description: tableCell(L.packages[item.repo] ?? item.rawDescription),
                    downloadsLabel: item.downloads ? num(item.downloads) : '—',
                })),
            })),
            buttons,
            switcher,
            topPackages: packagesHere.map(pkg => ({ ...pkg, alt: `${pkg.title}: ${pkg.rawDescription}` })),
            warDay: num(warDay),
            brand,
            hasActivity: Boolean(github?.calendar) || fs.existsSync(`${dir}/activity-light.svg`),
            statusAlt: lang.code === 'uk'
                ? [
                    localWeather && `Зараз у Києві: ${localWeather.temp}°C, відчувається як ${localWeather.feelsLike}°C, ${localWeather.description}. Схід сонця ${localWeather.sunrise}, захід ${localWeather.sunset}.`,
                    `Цей README оновлюється сам кожні 3 години через GitHub Actions. Останнє оновлення: ${status.refreshed} ${zone}.`,
                ].filter(Boolean).join(' ')
                : [
                    localWeather && `Right now in Kyiv: ${localWeather.temp}°C, feels like ${localWeather.feelsLike}°C, ${localWeather.description}. Sunrise ${localWeather.sunrise}, sunset ${localWeather.sunset}.`,
                    `This README rebuilds itself every 3 hours with GitHub Actions. Last refresh: ${status.refreshed} ${zone}.`,
                ].filter(Boolean).join(' '),
        };

        const template = fs.readFileSync(lang.template, 'utf8');
        const readme = Mustache.render(template, view);
        fs.writeFileSync(lang.readme, readme);
        for (const m of readme.matchAll(/assets\/([\w./-]+\.svg)/g)) linked.add(m[1]);
    }
    setLang('en');

    // Every card a README shows was just rebuilt; anything else in assets/ is
    // left over (a package that dropped out of the top list, a removed card).
    // A card is kept while a README links it, so the activity card stays
    // if GitHub did not send a calendar this time.
    for (const file of fs.readdirSync('./assets', { recursive: true })) {
        if (file.endsWith('.svg') && !linked.has(file)) fs.unlinkSync(`./assets/${file}`);
    }
    const missing = [...linked].filter(file => !fs.existsSync(`./assets/${file}`));
    if (missing.length) throw new Error(`README links cards that were not built: ${missing.join(', ')}`);

    fs.mkdirSync('./data', { recursive: true });
    fs.writeFileSync(CACHE, `${JSON.stringify({ github: github ?? cache.github, weather: weather ?? null, packages: cache.packages }, null, 2)}\n`);

    console.log(`README.md built: ${packageCount} packages, ${number(totalDownloads)} downloads${github ? `, ${github.stars} stars` : ''}.`);
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
