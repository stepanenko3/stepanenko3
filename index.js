// Builds README.md and the SVG cards in assets/ from config.js and live data.
// Run: node index.js  (GITHUB_TOKEN or STATS_TOKEN enables the GitHub numbers)
import 'dotenv/config';
import Mustache from 'mustache';
import fs from 'fs';
import * as config from './config.js';
import { fetchGitHub, fetchNpm, fetchPackagist, fetchWeather } from './lib/sources.js';
import { brand, compact, renderActivity, renderHeader, renderPlatform, renderStats } from './lib/svg.js';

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
        console.warn(`⚠ ${label}: ${error.message}${fallback ? ' (using cached data)' : ''}`);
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
            const info = await attempt(`${registry} ${name}`, () => fetcher(name), cache.packages[name]);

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
                description: tableCell(item.description || info?.description || github?.repos?.[item.repo]?.description || ''),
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

    for (const theme of ['dark', 'light']) {
        fs.writeFileSync(`./assets/header-${theme}.svg`, renderHeader(headerData, theme));
        fs.writeFileSync(`./assets/platform-${theme}.svg`, renderPlatform(theme));
        fs.writeFileSync(`./assets/stats-${theme}.svg`, renderStats({ metrics, languages: github?.languages || [], updated }, theme));

        if (github?.calendar) {
            fs.writeFileSync(`./assets/activity-${theme}.svg`, renderActivity(github.calendar, theme));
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
        alsoWorkedWith: config.alsoWorkedWith.map(item => badge(item)).join(' '),
        packageGroups,
        about: config.about.map(item => ({
            ...item,
            badge: item.badge ? badge(item.badge) : '',
        })),
        focus: config.focus.map(item => badge(item, 'primary')).join(' '),
        building: config.building,
        // Rows of two cards.
        builtBefore: config.builtBefore.reduce((rows, item, i) => (i % 2 ? rows[rows.length - 1].push(item) : rows.push([item]), rows), []),
        contacts: config.contacts.map(contact => ({
            ...contact,
            badge: badge({ key: contact.label, logo: contact.logo }, 'primary'),
        })),
        weather: weather && { ...weather, city: 'Kyiv' },
        followers: github?.followers ?? null,
        brand,
        hasActivity: Boolean(github?.calendar) || fs.existsSync('./assets/activity-light.svg'),
        date: new Date().toLocaleDateString('en-GB', {
            weekday: 'long', month: 'long', day: 'numeric',
            hour: 'numeric', minute: 'numeric', timeZoneName: 'short', timeZone: me.timeZone,
        }),
    };

    const template = fs.readFileSync('./main.mustache', 'utf8');
    fs.writeFileSync('README.md', Mustache.render(template, view));

    fs.mkdirSync('./data', { recursive: true });
    fs.writeFileSync(CACHE, `${JSON.stringify({ github: github ?? cache.github, weather: weather ?? null, packages: cache.packages }, null, 2)}\n`);

    console.log(`README.md built: ${packageCount} packages, ${number(totalDownloads)} downloads${github ? `, ${github.stars} stars` : ''}.`);
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
