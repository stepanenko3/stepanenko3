// Data sources. Every function throws on failure; index.js falls back to the
// last good values stored in data/cache.json, so the README never shows an error.

const UA = { 'User-Agent': 'profile-readme-generator' };

async function getJson(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: { ...UA, ...(options.headers || {}) },
        signal: AbortSignal.timeout(20_000),
    });

    if (!response.ok) {
        throw new Error(`${url} -> HTTP ${response.status}`);
    }

    return response.json();
}

/**
 * Profile numbers and languages from the GitHub GraphQL API.
 * With the workflow's GITHUB_TOKEN only public data is counted; a personal
 * token in STATS_TOKEN also counts private repositories and contributions.
 */
export async function fetchGitHub(login, token) {
    if (!token) {
        throw new Error('No GitHub token (set GITHUB_TOKEN or STATS_TOKEN)');
    }

    const graphql = async (query, variables) => {
        const body = await getJson('https://api.github.com/graphql', {
            method: 'POST',
            headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, variables }),
        });

        if (body.errors?.length) {
            throw new Error(body.errors.map(e => e.message).join('; '));
        }

        return body.data;
    };

    const repos = [];
    let cursor = null;
    let user;

    do {
        const data = await graphql(
            `query($login: String!, $cursor: String) {
                user(login: $login) {
                    createdAt
                    followers { totalCount }
                    organizations(first: 50) { nodes { login } }
                    repositories(ownerAffiliations: OWNER, first: 100, after: $cursor) {
                        pageInfo { hasNextPage endCursor }
                        nodes {
                            name description stargazerCount forkCount isFork isPrivate isArchived pushedAt
                            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
                                edges { size node { name color } }
                            }
                        }
                    }
                }
            }`,
            { login, cursor },
        );

        user = data.user;
        repos.push(...user.repositories.nodes);
        cursor = user.repositories.pageInfo.hasNextPage ? user.repositories.pageInfo.endCursor : null;
    } while (cursor);

    // Repositories of my organizations that I commit to (e.g. company products).
    // They count towards languages only: stars and descriptions stay my own.
    const orgs = new Set(user.organizations.nodes.map(org => org.login.toLowerCase()));
    const contributed = await graphql(
        `query($login: String!) {
            user(login: $login) {
                repositoriesContributedTo(first: 100, includeUserRepositories: false, contributionTypes: [COMMIT, PULL_REQUEST, REPOSITORY]) {
                    nodes {
                        owner { login } isFork isArchived pushedAt
                        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
                            edges { size node { name color } }
                        }
                    }
                }
            }
        }`,
        { login },
    );
    const orgRepos = contributed.user.repositoriesContributedTo.nodes
        .filter(repo => orgs.has(repo.owner.login.toLowerCase()));

    // Contributions, one year at a time (the API caps a window at one year).
    const firstYear = new Date(user.createdAt).getUTCFullYear();
    const thisYear = new Date().getUTCFullYear();
    const years = [];

    for (let year = firstYear; year <= thisYear; year++) {
        years.push(
            `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") {
                contributionCalendar { totalContributions }
            }`,
        );
    }

    const contributions = await graphql(
        `query($login: String!) {
            user(login: $login) {
                ${years.join('\n')}
                lastYear: contributionsCollection {
                    contributionCalendar {
                        totalContributions
                        weeks { contributionDays { date weekday contributionCount contributionLevel } }
                    }
                }
            }
        }`,
        { login },
    );

    const { lastYear, ...yearly } = contributions.user;
    const calendar = {
        total: lastYear.contributionCalendar.totalContributions,
        weeks: lastYear.contributionCalendar.weeks.map(week =>
            week.contributionDays.map(day => ({
                date: day.date,
                weekday: day.weekday,
                count: day.contributionCount,
                level: LEVELS[day.contributionLevel] ?? 0,
            })),
        ),
    };

    const perYear = Object.fromEntries(
        Object.entries(yearly).map(([key, value]) => [
            key.slice(1),
            value.contributionCalendar.totalContributions,
        ]),
    );

    const publicRepos = repos.filter(repo => !repo.isPrivate);
    const ownWork = publicRepos.filter(repo => !repo.isFork);

    return {
        followers: user.followers.totalCount,
        stars: ownWork.reduce((sum, repo) => sum + repo.stargazerCount, 0),
        forks: ownWork.reduce((sum, repo) => sum + repo.forkCount, 0),
        publicRepos: ownWork.length,
        contributionsTotal: Object.values(perYear).reduce((a, b) => a + b, 0),
        contributionsThisYear: perYear[thisYear] ?? 0,
        languages: topLanguages([...repos, ...orgRepos].filter(repo => !repo.isFork)),
        calendar,
        repos: Object.fromEntries(
            publicRepos.map(repo => [repo.name, { stars: repo.stargazerCount, description: repo.description }]),
        ),
    };
}

const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

// Share of code per language, counting only repositories touched in the last
// four years, so 2018 landing pages do not drown out what I write today.
function topLanguages(repos, limit = 6) {
    const since = Date.now() - 4 * 365 * 24 * 3600 * 1000;
    const skip = new Set(['HTML', 'CSS', 'SCSS', 'Less', 'Blade', 'Dockerfile', 'Makefile', 'Shell', 'Procfile', 'Smarty', 'Twig']);
    const sizes = {};

    for (const repo of repos) {
        if (repo.isArchived || new Date(repo.pushedAt).getTime() < since) continue;

        for (const { size, node } of repo.languages.edges) {
            if (skip.has(node.name)) continue;
            sizes[node.name] ??= { name: node.name, color: node.color || '#8b949e', size: 0 };
            sizes[node.name].size += size;
        }
    }

    const sorted = Object.values(sizes).sort((a, b) => b.size - a.size);
    const total = sorted.reduce((sum, lang) => sum + lang.size, 0) || 1;
    const top = sorted.slice(0, limit).map(lang => ({ ...lang, share: lang.size / total }));
    const rest = 1 - top.reduce((sum, lang) => sum + lang.share, 0);

    if (rest > 0.005) {
        top.push({ name: 'Other', color: '#8b949e', share: rest });
    }

    return top.map(({ name, color, share }) => ({ name, color, share }));
}

export async function fetchPackagist(name) {
    const { package: pkg } = await getJson(`https://packagist.org/packages/${name}.json`);
    const stable = Object.keys(pkg.versions)
        .filter(v => /^v?\d+(\.\d+)*$/.test(v))
        .sort((a, b) => compareVersions(b, a));

    return {
        downloads: pkg.downloads.total,
        monthly: pkg.downloads.monthly,
        description: pkg.description,
        version: stable[0] || null,
    };
}

export async function fetchNpm(name, previous) {
    const meta = await getJson(`https://registry.npmjs.org/${name.replace('/', '%2F')}`);
    const created = new Date(meta.time.created);
    let monthly = 0;

    // The downloads API serves at most 18 months per request: walk year by year.
    // Closed years never change, so their sum is kept (`settled`) and a run only
    // asks for the current year. Fewer requests, so npm stops answering 429.
    const settledBefore = previous?.settled?.until ? new Date(previous.settled.until) : null;
    let from = settledBefore && settledBefore > created ? settledBefore : created;
    let downloads = from === created ? 0 : previous.settled.downloads;
    let settled = { until: day(from), downloads };

    while (from < new Date()) {
        const to = new Date(Math.min(Date.now(), from.getTime() + 364 * 24 * 3600 * 1000));
        const range = `${day(from)}:${day(to)}`;
        const result = await getJson(`https://api.npmjs.org/downloads/point/${range}/${name}`);
        const next = new Date(to.getTime() + 24 * 3600 * 1000);

        downloads += result.downloads || 0;
        // A window that ended over a week ago is final.
        if (to < Date.now() - 7 * 24 * 3600 * 1000) settled = { until: day(next), downloads };
        from = next;
    }

    try {
        monthly = (await getJson(`https://api.npmjs.org/downloads/point/last-month/${name}`)).downloads || 0;
    } catch {
        // monthly is a nice-to-have
    }

    return {
        downloads,
        monthly,
        settled,
        description: meta.description,
        version: meta['dist-tags']?.latest || null,
    };
}

const WEATHER = {
    0: ['☀️', 'clear sky'], 1: ['🌤', 'mainly clear'], 2: ['⛅️', 'partly cloudy'], 3: ['☁️', 'overcast'],
    45: ['🌫', 'fog'], 48: ['🌫', 'icy fog'],
    51: ['🌦', 'light drizzle'], 53: ['🌦', 'drizzle'], 55: ['🌧', 'heavy drizzle'],
    56: ['🌧', 'freezing drizzle'], 57: ['🌧', 'freezing drizzle'],
    61: ['🌦', 'light rain'], 63: ['🌧', 'rain'], 65: ['🌧', 'heavy rain'],
    66: ['🌧', 'freezing rain'], 67: ['🌧', 'freezing rain'],
    71: ['🌨', 'light snow'], 73: ['🌨', 'snow'], 75: ['❄️', 'heavy snow'], 77: ['🌨', 'snow grains'],
    80: ['🌦', 'rain showers'], 81: ['🌧', 'rain showers'], 82: ['⛈', 'violent rain showers'],
    85: ['🌨', 'snow showers'], 86: ['❄️', 'heavy snow showers'],
    95: ['⛈', 'thunderstorm'], 96: ['⛈', 'thunderstorm with hail'], 99: ['⛈', 'thunderstorm with hail'],
};

export async function fetchWeather({ latitude, longitude, timeZone }) {
    const params = new URLSearchParams({
        latitude, longitude, timezone: timeZone, forecast_days: '1',
        current: 'temperature_2m,apparent_temperature,weather_code',
        daily: 'sunrise,sunset',
    });
    const data = await getJson(`https://api.open-meteo.com/v1/forecast?${params}`);
    const [emoji, description] = WEATHER[data.current.weather_code] || ['🌡', 'mixed weather'];

    return {
        emoji,
        description,
        code: data.current.weather_code,
        temp: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        // Already local time, e.g. "2026-12-21T08:03"
        sunrise: data.daily.sunrise[0].slice(11, 16),
        sunset: data.daily.sunset[0].slice(11, 16),
    };
}

function day(date) {
    return date.toISOString().slice(0, 10);
}

function compareVersions(a, b) {
    const pa = a.replace(/^v/, '').split('.').map(Number);
    const pb = b.replace(/^v/, '').split('.').map(Number);

    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const diff = (pa[i] || 0) - (pb[i] || 0);
        if (diff) return diff;
    }

    return 0;
}
