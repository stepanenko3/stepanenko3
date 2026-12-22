// Builds README.md and the SVG cards in assets/ from config.js and live data.
// Run: node index.js  (GITHUB_TOKEN or STATS_TOKEN enables the GitHub numbers)
import 'dotenv/config';
import Mustache from 'mustache';
import fs from 'fs';
import * as config from './config.js';
import { fetchGitHub, fetchNpm, fetchPackagist, fetchWeather } from './lib/sources.js';
import { brand, compact, renderActivity, renderHeader, renderPlatform, renderStats } from './lib/svg.js';
import { renderAbout, renderButton, renderLayers, renderPackage, renderStack, renderStatus, renderTalk, renderUkraine, renderWork } from './lib/cards.js';

const CACHE = './data/cache.json';
const { me } = config;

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

    // SVG cards, one per colour scheme.
    fs.mkdirSync('./assets', { recursive: true });

    const headerData = {
        name: `${me.firstName} ${me.lastName}`,
        role: me.role,
        prompt: `~/${me.username} $ whoami`,
        taglines: config.taglines,
        footer: `${me.location}  ·  ${years}+ years in production  ·  ${compact(totalDownloads)}+ package downloads`,
    };

    const metrics = [
        { value: `${years}+`, label: 'years in production' },
        { value: compact(totalDownloads), label: 'package downloads' },
        { value: String(packageCount), label: 'open-source packages' },
    ];

    if (github) {
        metrics.push(
            { value: number(github.stars), label: 'GitHub stars' },
            { value: number(github.contributionsTotal), label: 'contributions' },
        );
    }

    const updated = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: me.timeZone });

    // Days of the full-scale war, counted in Kyiv time from 24 Feb 2022.
    const kyivToday = new Date(new Date().toLocaleDateString('en-CA', { timeZone: me.timeZone }));
    const warDay = Math.floor((kyivToday - new Date('2022-02-24')) / 864e5) + 1;

    const topPackages = packageGroups.flatMap(group => group.items)
        .sort((a, b) => b.downloads - a.downloads)
        .slice(0, 6);
    const maxDownloads = topPackages[0]?.downloads || 0;

    const buttons = [
        ...config.contacts.map((contact, i) => ({ ...contact, slug: contact.label.toLowerCase(), primary: i < 2 })),
        ...(me.buymeacoffee ? [{ label: 'Buy me a coffee', logo: 'buymeacoffee', url: `https://www.buymeacoffee.com/${me.buymeacoffee}`, slug: 'coffee' }] : []),
    ];

    // When this build ran and when the next scheduled one is due (cron: minute 17
    // of every third UTC hour; Actions often starts a few minutes late).
    const builtAt = new Date();
    const nextRun = new Date(builtAt);
    nextRun.setUTCSeconds(0, 0);
    nextRun.setUTCMinutes(17);
    while (nextRun <= builtAt || nextRun.getUTCHours() % 3) nextRun.setUTCHours(nextRun.getUTCHours() + 1);
    const clock = date => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: me.timeZone });
    const status = {
        weather,
        city: 'Kyiv',
        now: clock(builtAt),
        refreshed: `${builtAt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: me.timeZone })} · ${clock(builtAt)}`,
        next: clock(nextRun),
        zone: builtAt.toLocaleTimeString('en-GB', { timeZoneName: 'short', timeZone: me.timeZone }).split(' ').pop(),
    };

    for (const theme of ['dark', 'light']) {
        // Every card has a wide version and a phone version (`-m-`), picked in the
        // README with a max-width media query.
        const card = (name, render) => {
            fs.writeFileSync(`./assets/${name}-${theme}.svg`, render({ narrow: false }));
            fs.writeFileSync(`./assets/${name}-m-${theme}.svg`, render({ narrow: true }));
        };

        card('header', o => renderHeader(headerData, theme, o));
        card('ukraine', o => renderUkraine({ day: warDay }, theme, o));
        card('layers', o => renderLayers({ layers: config.layers }, theme, o));
        card('work', o => renderWork({
            building: config.building,
            built: config.builtBefore,
            footnote: '…and plenty more in the same spirit: from internal tools to products with real money flowing through them.',
        }, theme, o));
        card('stack', o => renderStack({ groups: config.skills, also: config.alsoWorkedWith, focus: config.highlight.map(key => ({ key })) }, theme, o));
        card('about', o => renderAbout({ items: config.about }, theme, o));
        card('talk', o => renderTalk(config.talk, theme, o));
        card('status', o => renderStatus(status, theme, o));

        for (const button of buttons) {
            fs.writeFileSync(`./assets/btn-${button.slug}-${theme}.svg`, renderButton(button, theme));
        }
        for (const [i, pkg] of topPackages.entries()) {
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

    // README
    const view = {
        me,
        years,
        totalDownloads: compact(totalDownloads),
        totalDownloadsExact: number(totalDownloads),
        packageCount,
        skills: config.skills.map(group => ({
            group: group.group,
            badges: group.items.map(item => badge(item)).join(' '),
        })),
        practices: config.practices
            .map(text => badge({ key: text }, 'primary'))
            .join(' '),
        alsoWorkedWith: config.alsoWorkedWith.flatMap(group => group.items).map(item => badge(item)).join(' '),
        packageGroups,
        about: config.about.map(item => ({
            ...item,
            badge: item.badge ? badge(item.badge) : '',
        })),
        focus: config.focus.map(item => badge(item)).join(' '),
        buttons,
        topPackages: topPackages.map(pkg => ({ ...pkg, alt: `${pkg.title}: ${pkg.rawDescription}` })),
        warDay: warDay.toLocaleString('en-US'),
        building: config.building,
        // Rows of two cards.
        builtBefore: config.builtBefore.reduce((rows, item, i) => (i % 2 ? rows[rows.length - 1].push(item) : rows.push([item]), rows), []),
        contacts: config.contacts.map(contact => ({
            ...contact,
            badge: badge({ key: contact.label, logo: contact.logo }, 'primary'),
        })),
        brand,
        statusAlt: [
            weather && `Right now in Kyiv: ${weather.temp}°C, feels like ${weather.feelsLike}°C, ${weather.description}. Sunrise ${weather.sunrise}, sunset ${weather.sunset}.`,
            `This README rebuilds itself every 3 hours with GitHub Actions. Last refresh: ${status.refreshed} ${status.zone}.`,
        ].filter(Boolean).join(' '),
        hasActivity: Boolean(github?.calendar) || fs.existsSync('./assets/activity-light.svg'),
    };

    const template = fs.readFileSync('./main.mustache', 'utf8');
    const readme = Mustache.render(template, view);
    fs.writeFileSync('README.md', readme);

    // Every card the README shows was just rebuilt; anything else in assets/ is
    // left over (a package that dropped out of the top list, a removed card).
    // A card is kept while the README links it, so the activity card stays
    // if GitHub did not send a calendar this time.
    const linked = new Set([...readme.matchAll(/assets\/([\w.-]+\.svg)/g)].map(m => m[1]));
    for (const file of fs.readdirSync('./assets')) {
        if (!linked.has(file)) fs.unlinkSync(`./assets/${file}`);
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
