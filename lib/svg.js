// Self-made SVG cards, committed to assets/ by the workflow. No third-party
// card service is involved, so nothing here can be rate-limited or shut down.

// One palette for every card. Primary is violet #7C3AED, with lighter violet
// and indigo as its partners; the dark surfaces are tinted the same way.
import { tr, num, locale, lang } from './i18n.js';

export const brand = { primary: '7C3AED', surface: '312E81' };

export const themes = {
    dark: {
        bg1: '#0f0c24', bg2: '#1a1442', border: '#2e2560', grid: '#ffffff', gridOpacity: 0.045,
        text: '#f5f3ff', muted: '#a9a6c9', dim: '#8f8cb5',
        accent1: '#a78bfa', accent2: '#818cf8',
        panel: '#151033', panelStroke: '#352b70', line: '#3f3585', track: '#251e50',
    },
    light: {
        bg1: '#ffffff', bg2: '#f5f3ff', border: '#ddd6fe', grid: '#1e1b4b', gridOpacity: 0.05,
        text: '#1e1b4b', muted: '#4b5563', dim: '#5b6170',
        accent1: '#7c3aed', accent2: '#4f46e5',
        panel: '#ffffff', panelStroke: '#e4defc', line: '#c4b5fd', track: '#ede9fe',
    },
};

// Shades of the primary for data series (languages), light and dark in turn
// so neighbouring segments stay distinct.
const SERIES = ['#7c3aed', '#c4b5fd', '#4f46e5', '#a78bfa', '#312e81', '#818cf8', '#ede9fe'];

// Width of the phone versions of the cards. GitHub shows them ~290-340px wide
// on a phone, so 360 keeps 14px text at about 12px on screen.
export const NARROW = 360;

export const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

export function escape(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function compact(number) {
    if (number >= 1e6) return `${(number / 1e6).toFixed(number >= 1e7 ? 0 : 1).replace(/\.0$/, '')}M`;
    if (number >= 1e4) return `${Math.round(number / 1e3)}K`;
    if (number >= 1e3) return `${(number / 1e3).toFixed(1).replace(/\.0$/, '')}K`;
    return String(number);
}

export const fmt = n => +n.toFixed(4);

/** SMIL begin that puts a loop `seconds` into its cycle from the very first frame. */
export const ahead = seconds => (seconds ? `-${fmt(seconds)}s` : '0s');

/** Gradient for sheen(). */
export const SHEEN = `
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".55"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>`;

/**
 * A soft light that sweeps across a bar, then waits off-bar until the next pass.
 * `key` picks a stable phase so neighbouring bars do not pulse in lockstep.
 */
export function sheen(x, y, w, h, key = '', cycle = 6) {
    const band = 70;
    const phase = [...String(key)].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 997, 0) / 997;
    return `<rect x="${fmt(x - band)}" y="${y}" width="${band}" height="${h}" fill="url(#sheen)">
      <animate attributeName="x" dur="${cycle}s" begin="${ahead(phase * cycle)}" repeatCount="indefinite" values="${fmt(x - band)};${fmt(x + w)};${fmt(x + w)}" keyTimes="0;0.35;1"/>
    </rect>`;
}

/** Header footer split into two lines for the phone layout. */
function footerLines(footer) {
    const parts = footer.split(/\s+·\s+/);
    const half = Math.ceil(parts.length / 2);
    return [parts.slice(0, half).join('  ·  '), parts.slice(half).join('  ·  ')].filter(Boolean);
}

/**
 * Keyframes for an <animate> with calcMode="discrete": `steps` is a list of
 * [second, value] pairs, the value holds until the next step.
 */
function discrete(steps, cycle) {
    const times = [];
    const values = [];

    for (const [second, value] of steps) {
        const time = fmt(second / cycle);
        if (times.length && times[times.length - 1] === time) {
            values[values.length - 1] = value;
            continue;
        }
        times.push(time);
        values.push(value);
    }

    if (times[0] !== 0) {
        times.unshift(0);
        values.unshift(values[values.length - 1]);
    }

    return `values="${values.join(';')}" keyTimes="${times.join(';')}" calcMode="discrete"`;
}

/**
 * Typed text, one <text> per character, each switched on and off by its own
 * opacity animation. Safari does not repaint an animated clip-path, so a
 * clipped line jumped or showed whole there; plain opacity animates everywhere.
 * `counts` is [[second, charactersShown], ...] over one cycle. Characters sit
 * on a fixed monospace grid, so the caret always lines up with them.
 */
export function typewriter(text, { x, y, charW, cycle, counts, attrs = '' }) {
    return [...text].map((char, j) => {
        if (char === ' ') return '';
        const steps = counts.map(([second, n]) => [second, n > j ? 1 : 0]);
        return `<text x="${fmt(x + j * charW)}" y="${y}" opacity="0"${attrs}>${escape(char)}<animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" ${discrete(steps, cycle).replace(/values="([^"]*)" keyTimes="([^"]*)"/, (m, v, k) => squeeze(v, k))}/></text>`;
    }).join('');
}

// Drop keyframes that repeat the previous value: discrete animations hold anyway.
function squeeze(values, keyTimes) {
    const v = values.split(';');
    const k = keyTimes.split(';');
    const keep = v.map((value, i) => i === 0 || value !== v[i - 1]);
    return `values="${v.filter((_, i) => keep[i]).join(';')}" keyTimes="${k.filter((_, i) => keep[i]).join(';')}"`;
}

/** Same as discrete() but interpolated, for fades and growing bars. */
function linear(steps, cycle) {
    return `values="${steps.map(s => s[1]).join(';')}" keyTimes="${steps.map(s => fmt(s[0] / cycle)).join(';')}"`;
}

// ---------------------------------------------------------------------------
// Header: name, role, typed taglines and a tiny cluster that scales with load.
// ---------------------------------------------------------------------------

export function renderHeader({ name, role, prompt, taglines, footer }, theme, { narrow = false } = {}) {
    const t = themes[theme];
    // Phone: text on top, the cluster panel moved under it.
    const W = narrow ? NARROW : 900;
    const H = narrow ? 462 : 260;
    // Every tagline gets 4 seconds; the cluster animation is timed within the first 12.
    const cycle = Math.max(12, taglines.length * 4);
    const slot = cycle / taglines.length;
    const charW = narrow ? 6.92 : 9.62;
    const textX = narrow ? 40 : 70;
    const textY = narrow ? 178 : 200;

    const typed = taglines.map((line, i) => {
        const start = i * slot;
        const typeEnd = start + Math.min(1.8, line.length * 0.045);
        const holdEnd = start + slot - 0.9;
        const eraseEnd = start + slot - 0.35;
        const counts = [[0, 0], [start, 0]];

        for (let k = 1; k <= line.length; k++) {
            counts.push([start + (k / line.length) * (typeEnd - start), k]);
        }
        for (let k = line.length - 1; k >= 0; k -= 3) {
            counts.push([holdEnd + ((line.length - k) / line.length) * (eraseEnd - holdEnd), k]);
        }
        counts.push([eraseEnd, 0]);

        const caretX = counts.map(([s, n]) => [s, fmt(textX + n * charW + 1)]);
        const visible = [[0, 0], [start, 1], [start + slot - 0.05, 0]];

        return `
    <g class="mono typed">${typewriter(line, { x: textX, y: textY, charW, cycle, counts })}</g>
    <g opacity="0">
      <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" ${discrete(visible, cycle)}/>
      <rect y="${textY - (narrow ? 11 : 14)}" width="${narrow ? 7 : 9}" height="${narrow ? 14 : 18}" rx="1.5" fill="${t.accent1}">
        <animate attributeName="x" dur="${cycle}s" repeatCount="indefinite" ${discrete(caretX, cycle)}/>
        <animate attributeName="opacity" dur="1s" repeatCount="indefinite" values="1;0" keyTimes="0;0.5" calcMode="discrete"/>
      </rect>
    </g>`;
    }).join('');

    // Cluster: two pods always on, two more when load climbs, two more at the peak.
    const ingress = { x: 604, y: 128 };
    const pods = [
        { x: 700, y: 98, tier: 0 }, { x: 700, y: 158, tier: 0 },
        { x: 762, y: 98, tier: 1 }, { x: 762, y: 158, tier: 1 },
        { x: 824, y: 98, tier: 2 }, { x: 824, y: 158, tier: 2 },
    ];
    const tierWindows = { 1: [3.2, 10.2], 2: [5.2, 9.2] };

    const fade = tier => {
        if (!tierWindows[tier]) return '';
        const [on, off] = tierWindows[tier];
        return `<animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" ${linear(
            [[0, 0], [on, 0], [on + 0.4, 1], [off, 1], [off + 0.4, 0], [cycle, 0]],
            cycle,
        )}/>`;
    };

    // Routes and traffic go in a layer below all pods, so no line crosses a pod.
    const routeMarkup = pods.map((pod, i) => {
        const startX = ingress.x + 18;
        const endX = pod.x - 22;
        const midX = (startX + endX) / 2;
        const path = `M${startX},${ingress.y} C${midX},${ingress.y} ${midX},${pod.y} ${endX},${pod.y}`;

        return `
    <g opacity="${pod.tier ? 0 : 1}">${fade(pod.tier)}
      <path id="route${i}" d="${path}" fill="none" stroke="${t.line}" stroke-width="1.5"/>
      <circle r="2.6" fill="${t.accent1}">
        <animateMotion dur="${fmt(1.1 + (i % 3) * 0.15)}s" begin="${ahead(i * 0.37)}" repeatCount="indefinite"><mpath href="#route${i}"/></animateMotion>
        <animate attributeName="opacity" dur="${fmt(1.1 + (i % 3) * 0.15)}s" begin="${ahead(i * 0.37)}" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.15;0.85;1"/>
      </circle>
    </g>`;
    }).join('');

    const podMarkup = routeMarkup + pods.map((pod, i) => `
    <g opacity="${pod.tier ? 0 : 1}">${fade(pod.tier)}
      <rect x="${pod.x - 22}" y="${pod.y - 22}" width="44" height="44" rx="10" fill="url(#pod)"/>
      <rect x="${pod.x - 22}" y="${pod.y - 22}" width="44" height="44" rx="10" fill="none" stroke="${t.accent1}" stroke-width="2" opacity="0">
        <animate attributeName="opacity" values="0;0.55;0" dur="2.4s" begin="${ahead(i * 0.4)}" repeatCount="indefinite"/>
      </rect>
      <rect x="${pod.x - 11}" y="${pod.y - 9}" width="22" height="5" rx="2" fill="#ffffff" opacity="0.9"/>
      <rect x="${pod.x - 11}" y="${pod.y - 1}" width="22" height="5" rx="2" fill="#ffffff" opacity="0.7"/>
      <rect x="${pod.x - 11}" y="${pod.y + 7}" width="13" height="5" rx="2" fill="#ffffff" opacity="0.5"/>
    </g>`).join('');

    const replicas = [
        ['2', [[0, 1], [3.2, 0], [10.2, 1]]],
        ['4', [[0, 0], [3.2, 1], [5.2, 0], [9.2, 1], [10.2, 0]]],
        ['6', [[0, 0], [5.2, 1], [9.2, 0]]],
    ].map(([count, steps]) => `
    <text x="862" y="214" text-anchor="end" class="mono metric" opacity="0">${count}
      <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" ${discrete(steps, cycle)}/>
    </text>`).join('');

    const load = linear([[0, 18], [2.6, 70], [5, 118], [8.6, 124], [10, 52], [cycle, 18]], cycle);

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escape(name)} — ${escape(role)}">
  <title>${escape(name)} — ${escape(role)}</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent1}"/><stop offset="1" stop-color="${t.accent2}"/>
    </linearGradient>
    <linearGradient id="pod" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.accent1}"/><stop offset="1" stop-color="${t.accent2}"/>
    </linearGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M24 0H0V24" fill="none" stroke="${t.grid}" stroke-opacity="${t.gridOpacity}"/>
    </pattern>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>
    <style>
      .sans { font-family: ${SANS}; }
      .mono { font-family: ${MONO}; }
      .prompt { font-size: 14px; fill: ${t.accent1}; }
      .name { font-size: 42px; font-weight: 800; fill: ${t.text}; letter-spacing: -0.5px; }
      .role { font-size: 17px; fill: ${t.muted}; }
      .typed { font-size: ${narrow ? 11.5 : 16}px; fill: ${t.text}; }
      .chevron { font-size: 16px; fill: ${t.accent2}; }
      .footer { font-size: 13px; fill: ${t.dim}; }
      .label { font-size: 10.5px; fill: ${t.dim}; letter-spacing: 0.4px; }
      .metric { font-size: 12px; font-weight: 700; fill: ${t.text}; }
    </style>
  </defs>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#grid)"/>
    <rect x="0" y="0" width="${W}" height="4" fill="url(#accent)"/>
  </g>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.border}"/>

  ${narrow ? `<text x="24" y="46" class="mono prompt" style="font-size:13px">${escape(prompt)}</text>
  <text x="22" y="88" class="sans name" style="font-size:30px">${escape(name)}</text>
  ${role.split(/\s+·\s+/).map((line, i) => `<text x="24" y="${116 + i * 20}" class="sans role" style="font-size:15px">${escape(line)}</text>`).join('\n  ')}
  <text x="24" y="${textY}" class="mono chevron" style="font-size:13px">›</text>${typed}
  ${footerLines(footer).map((line, i) => `<text x="24" y="${212 + i * 18}" class="sans footer">${escape(line)}</text>`).join('\n  ')}` : `<text x="48" y="64" class="mono prompt">${escape(prompt)}</text>
  <text x="46" y="116" class="sans name">${escape(name)}</text>
  <text x="48" y="148" class="sans role">${escape(role)}</text>
  <text x="48" y="${textY}" class="mono chevron">›</text>${typed}
  <text x="48" y="236" class="sans footer">${escape(footer)}</text>`}

  <g${narrow ? ' transform="translate(-536,208)"' : ''}>
  <rect x="560" y="40" width="312" height="190" rx="12" fill="${t.panel}" stroke="${t.panelStroke}"/>
  <text x="576" y="61" class="mono label">cluster · prod</text>
  <text x="858" y="61" text-anchor="end" class="mono label">autoscaling ⟳</text>
  <circle cx="${ingress.x}" cy="${ingress.y}" r="18" fill="url(#accent)"/>
  <circle cx="${ingress.x}" cy="${ingress.y}" r="18" fill="none" stroke="${t.accent2}" stroke-width="2">
    <animate attributeName="r" values="18;27" dur="2s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;0.6;0" keyTimes="0;0.15;1" dur="2s" repeatCount="indefinite"/>
  </circle>
  <path d="M${ingress.x - 7},${ingress.y} h14 M${ingress.x + 2},${ingress.y - 5} l5,5 l-5,5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="${ingress.x}" y="${ingress.y + 34}" text-anchor="middle" class="mono label">ingress</text>${podMarkup}

  <text x="576" y="214" class="mono label">load</text>
  <rect x="610" y="206" width="124" height="7" rx="3.5" fill="${t.track}"/>
  <rect x="610" y="206" width="18" height="7" rx="3.5" fill="url(#accent)">
    <animate attributeName="width" dur="${cycle}s" repeatCount="indefinite" ${load}/>
  </rect>
  <text x="752" y="214" class="mono label">replicas</text>${replicas}
  </g>
</svg>
`;
}

// ---------------------------------------------------------------------------
// "By the numbers" card: headline metrics and the language mix.
// ---------------------------------------------------------------------------

export function renderStats({ metrics, languages, updated }, theme, { narrow = false } = {}) {
    const t = themes[theme];
    const W = narrow ? NARROW : 900;
    const pad = narrow ? 24 : 28;
    const gap = 12;
    // Phone: two tiles a row, an odd last tile takes the whole row.
    const perRow = narrow ? 2 : metrics.length;
    const tileW = (W - pad * 2 - gap * (perRow - 1)) / perRow;
    const tileRows = Math.ceil(metrics.length / perRow);
    const base = 24 + tileRows * 78 + (tileRows - 1) * gap;
    const legendPerRow = Math.min(languages.length, narrow ? 2 : 7);
    const legendRows = Math.ceil(languages.length / Math.max(legendPerRow, 1));
    const H = languages.length ? base + 88 + legendRows * 22 : base + 24;

    const tiles = metrics.map((metric, i) => {
        const lastAlone = narrow && i === metrics.length - 1 && metrics.length % perRow;
        const x = pad + (i % perRow) * (tileW + gap);
        const ty = 24 + Math.floor(i / perRow) * (78 + gap);
        const w = lastAlone ? W - pad * 2 : tileW;
        return `
  <g>
    <rect x="${fmt(x)}" y="${ty}" width="${fmt(w)}" height="78" rx="10" fill="${t.panel}" stroke="${t.panelStroke}"/>
    <text x="${fmt(x + 16)}" y="${ty + 38}" class="value">${escape(metric.value)}</text>
    <text x="${fmt(x + 16)}" y="${ty + 62}" class="label"${narrow ? ' style="font-size:11px"' : ''}>${escape(metric.label)}</text>
  </g>`;
    }).join('');

    let bar = '';

    if (languages.length) {
        const barW = W - pad * 2;
        let offset = 0;

        languages = languages.map((lang, i) => ({ ...lang, color: SERIES[i % SERIES.length] }));

        const segments = languages.map(lang => {
            const width = Math.max(lang.share * barW, 2);
            const segment = `<rect x="${fmt(pad + offset)}" y="${base + 46}" width="${fmt(width)}" height="10" fill="${lang.color}"/>`;
            offset += lang.share * barW;
            return segment;
        }).join('');

        const legendW = barW / legendPerRow;
        const legend = languages.map((lang, i) => {
            const x = pad + (i % legendPerRow) * legendW;
            const y = base + 84 + Math.floor(i / legendPerRow) * 22;
            return `
    <circle cx="${fmt(x + 5)}" cy="${y - 4}" r="5" fill="${lang.color}"/>
    <text x="${fmt(x + 16)}" y="${y}" class="lang">${escape(lang.name)} <tspan class="share">${(lang.share * 100).toFixed(1)}%</tspan></text>`;
        }).join('');

        bar = `
  <text x="${pad}" y="${base + 32}" class="heading">${tr('Languages I ship in')}</text>
  <text x="${W - pad}" y="${base + 32}" text-anchor="end" class="updated">${tr('updated')} ${escape(updated)}</text>
  <clipPath id="barclip"><rect x="${pad}" y="${base + 46}" width="${barW}" height="10" rx="5"/></clipPath>
  <g clip-path="url(#barclip)">${segments}
    ${sheen(pad, base + 46, barW, 10, 'languages', 7)}
  </g>
  <g>${legend}
  </g>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub and open-source numbers">
  <title>By the numbers</title>
  <defs>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent1}"/><stop offset="1" stop-color="${t.accent2}"/>
    </linearGradient>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/>
    </linearGradient>${SHEEN}
    <style>
      text { font-family: ${SANS}; }
      .title { font-size: 16px; font-weight: 700; fill: ${t.text}; }
      .updated { font-size: 11px; fill: ${t.dim}; font-family: ${MONO}; }
      .value { font-size: 27px; font-weight: 800; fill: url(#accent); letter-spacing: -0.5px; }
      .label { font-size: 12px; fill: ${t.muted}; }
      .heading { font-size: 13px; font-weight: 600; fill: ${t.text}; }
      .lang { font-size: 12px; fill: ${t.text}; }
      .share { fill: ${t.dim}; }
    </style>
  </defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#bg)" stroke="${t.border}"/>
${tiles}${bar}
</svg>
`;
}

// ---------------------------------------------------------------------------
// Contribution heatmap for the last 12 months, with a sweeping scan line.
// ---------------------------------------------------------------------------

const HEAT = {
    dark: ['#1c1640', '#3b2a7a', '#5b3fc4', '#8b5cf6', '#c4b5fd'],
    light: ['#f1effa', '#ddd6fe', '#a78bfa', '#7c3aed', '#4c1d95'],
};

const MONTHS_UK = ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function streaks(weeks) {
    const days = weeks.flat();
    let longest = 0;
    let run = 0;

    for (const day of days) {
        run = day.count > 0 ? run + 1 : 0;
        longest = Math.max(longest, run);
    }

    // Today may still be empty: the current streak then counts from yesterday.
    let current = 0;
    let i = days.length - 1;
    if (i >= 0 && days[i].count === 0) i--;
    while (i >= 0 && days[i].count > 0) {
        current++;
        i--;
    }

    const busiest = days.reduce((max, day) => (day.count > (max?.count ?? -1) ? day : max), null);

    return { longest, current, busiest };
}

export function renderActivity(calendar, theme, { narrow = false } = {}) {
    const t = themes[theme];
    const colors = HEAT[theme];
    const W = narrow ? NARROW : 900;
    const pad = narrow ? 24 : 28;
    const gridX = narrow ? 52 : 62;
    const gridY = 66;
    // A phone shows the last five months so the cells stay big enough to read.
    const weeks = narrow ? calendar.weeks.slice(-22) : calendar.weeks;
    const pitch = Math.min(15.5, (W - gridX - pad) / weeks.length);
    const cell = pitch - 3;
    const gridW = weeks.length * pitch - 3;
    const gridH = 7 * pitch - 3;
    const { longest, current, busiest } = streaks(calendar.weeks);

    const cells = weeks.map((week, w) => {
        const rects = week.map(day =>
            `<rect x="${fmt(gridX + w * pitch)}" y="${fmt(gridY + day.weekday * pitch)}" width="${fmt(cell)}" height="${fmt(cell)}" rx="2.5" fill="${colors[day.level]}"/>`,
        ).join('');
        return `\n    <g>${rects}</g>`;
    }).join('');

    // Month labels over the first week that starts in a new month.
    // A label needs about three weeks of room, so a partial month at either edge gets none.
    const starts = [];
    weeks.forEach((week, w) => {
        const month = new Date(`${week[0].date}T00:00:00Z`).getUTCMonth();
        if (!starts.length || starts[starts.length - 1].month !== month) starts.push({ w, month });
    });
    const months = starts
        .filter((start, i) => (starts[i + 1]?.w ?? weeks.length) - start.w >= 3)
        .map(({ w, month }) => `<text x="${fmt(gridX + w * pitch)}" y="${gridY - 8}" class="axis">${(lang() === 'uk' ? MONTHS_UK : MONTHS)[month]}</text>`)
        .join('');

    const weekdays = [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']]
        .map(([d, label]) => `<text x="${pad}" y="${fmt(gridY + d * pitch + cell - 2)}" class="axis">${tr(label)}</text>`)
        .join('');

    const busiestLabel = busiest?.count
        ? `${tr('busiest day')} ${new Date(`${busiest.date}T00:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' })}: ${busiest.count}`
        : '';

    const factList = [`${tr('longest streak')} ${longest} ${tr('days')}`, `${tr('current streak')} ${current} ${tr('days')}`, busiestLabel].filter(Boolean);
    const factLines = narrow ? factList : [factList.join('   ·   ')];
    const H = gridY + gridH + 44 + (factLines.length - 1) * 17;

    const legend = colors.map((color, i) =>
        `<rect x="${fmt(W - pad - 34 - (colors.length - i) * 15)}" y="${H - 26}" width="11" height="11" rx="2.5" fill="${color}"/>`,
    ).join('');


    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${calendar.total} contributions in the last year">
  <title>${calendar.total} contributions in the last year</title>
  <defs>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent1}"/><stop offset="1" stop-color="${t.accent2}"/>
    </linearGradient>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/>
    </linearGradient>
    <linearGradient id="scan" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent1}" stop-opacity="0"/>
      <stop offset="0.85" stop-color="${t.accent1}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${t.accent2}" stop-opacity="0.65"/>
    </linearGradient>
    <clipPath id="gridclip"><rect x="${gridX - 2}" y="${gridY - 2}" width="${fmt(gridW + 4)}" height="${fmt(gridH + 4)}"/></clipPath>
    <style>
      text { font-family: ${SANS}; }
      .total { font-size: 22px; font-weight: 800; fill: url(#accent); letter-spacing: -0.4px; }
      .caption { font-size: 13px; fill: ${t.muted}; }
      .facts { font-size: 11.5px; fill: ${t.dim}; font-family: ${MONO}; }
      .axis { font-size: 10.5px; fill: ${t.dim}; }
    </style>
  </defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#bg)" stroke="${t.border}"/>
  <text x="${pad}" y="34"><tspan class="total">${num(calendar.total)}</tspan><tspan class="caption" dx="10">${tr('contributions in the last year')}</tspan></text>
  ${months}
  ${weekdays}
  <g>${cells}
  </g>
  <g clip-path="url(#gridclip)">
    <rect y="${gridY - 2}" width="90" height="${fmt(gridH + 4)}" fill="url(#scan)" x="${gridX - 94}">
      <animate attributeName="x" values="${gridX - 94};${fmt(gridX + gridW + 4)};${fmt(gridX + gridW + 4)}" keyTimes="0;0.7;1" dur="7s" repeatCount="indefinite"/>
    </rect>
  </g>
  ${factLines.map((line, i) => `<text x="${pad}" y="${H - 16 - (factLines.length - 1 - i) * 17}" class="facts">${escape(line)}</text>`).join('\n  ')}
  <text x="${fmt(W - pad - 40 - colors.length * 15)}" y="${H - 16}" text-anchor="end" class="axis">${tr('less')}</text>
  ${legend}
  <text x="${W - pad}" y="${H - 16}" text-anchor="end" class="axis">${tr('more')}</text>
</svg>
`;
}

// ---------------------------------------------------------------------------
// Platform diagram: how a request and a deploy travel through the stack.
// Hand-drawn instead of Mermaid so it renders the same on github.com, in the
// mobile app and anywhere else the README is shown.
// ---------------------------------------------------------------------------

export function renderPlatform(theme, { narrow = false } = {}) {
    if (narrow) return platformNarrow(theme);
    const t = themes[theme];
    const W = 900;
    const H = 400;
    const rows = [96, 164, 232, 300];
    const boxH = 46;

    const box = (id, x, cy, w, title, sub, extra = '') => ({ id, x, cy, w, title, sub, extra });
    const nodes = {
        tf: box('tf', 24, rows[0], 104, 'Terraform', 'AWS · Cloudflare', 'pill'),
        users: box('users', 24, rows[1], 104, 'Users', 'web · mobile · API', 'pill'),
        push: box('push', 24, rows[3], 104, 'git push', 'every change', 'pill'),
        edge: box('edge', 150, rows[1], 150, 'Cloudflare', 'CDN · WAF · DNSSEC'),
        ci: box('ci', 150, rows[3], 150, 'CI/CD', 'tests → image → registry'),
        ingress: box('ingress', 340, rows[1], 140, 'Traefik ingress', 'TLS by cert-manager'),
        web: box('web', 516, rows[0], 150, 'Nuxt SSR', 'server-rendered UI'),
        api: box('api', 516, rows[1], 150, 'Laravel Octane API', 'stateless · autoscaled', 'scales'),
        ws: box('ws', 516, rows[2], 150, 'Reverb', 'realtime websockets'),
        workers: box('workers', 516, rows[3], 150, 'Horizon workers', 'queue jobs · autoscaled', 'scales'),
        db: box('db', 740, rows[0], 136, 'PostgreSQL', 'CloudNativePG · PITR'),
        search: box('search', 740, rows[1], 136, 'Typesense', 'instant search'),
        files: box('files', 740, rows[2], 136, 'S3 / R2', 'files · backups'),
        redis: box('redis', 740, rows[3], 136, 'Redis', 'cache · queues'),
    };

    const right = n => [n.x + n.w, n.cy];
    const left = n => [n.x, n.cy];
    const curve = ([x1, y1], [x2, y2]) => {
        const mid = (x1 + x2) / 2;
        return `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
    };

    const links = [
        { d: curve(right(nodes.users), left(nodes.edge)), flow: true },
        { d: curve(right(nodes.edge), left(nodes.ingress)), flow: true },
        { d: curve(right(nodes.ingress), left(nodes.web)), flow: true },
        { d: curve(right(nodes.ingress), left(nodes.api)), flow: true },
        { d: curve(right(nodes.ingress), left(nodes.ws)), flow: true },
        { d: curve(right(nodes.api), left(nodes.db)), flow: true },
        { d: curve(right(nodes.api), left(nodes.search)), flow: true },
        { d: curve(right(nodes.api), left(nodes.files)), flow: true },
        { d: curve(right(nodes.api), [nodes.redis.x, nodes.redis.cy - 8]), flow: true },
        { d: curve([nodes.redis.x, nodes.redis.cy + 8], [nodes.workers.x + nodes.workers.w, nodes.workers.cy + 8]), flow: true },
        { d: curve(right(nodes.push), left(nodes.ci)), flow: true, deploy: true },
        { d: `M${nodes.ci.x + nodes.ci.w},${rows[3]} L${nodes.workers.x},${rows[3]}`, flow: true, deploy: true, label: ['deploy', 392, rows[3] - 8] },
        { d: `M${nodes.tf.x + nodes.tf.w},${rows[0]} C200,${rows[0]} 225,${rows[0] + 10} 225,${rows[1] - boxH / 2}`, dashed: true, label: ['provisions', 168, rows[0] - 8] },
    ];

    return drawPlatform(t, W, H, nodes, links, boxH, `
  <rect x="322" y="44" width="372" height="290" rx="14" fill="none" stroke="${t.accent1}" stroke-opacity="0.45" stroke-dasharray="6 5"/>
  <text x="338" y="64" class="zone">${tr('kubernetes · HPA / KEDA autoscaling')}</text>
  <text x="740" y="64" class="zone">${tr('data')}</text>
  <text x="24" y="64" class="zone">${tr('sources')}</text>
  \${LINKS}

  <rect x="322" y="348" width="554" height="34" rx="10" fill="url(#accentSoft)" stroke="${t.panelStroke}"/>
  <text x="338" y="369" class="zone">${tr('observability')}</text>
  <text x="599" y="369" text-anchor="middle" class="sub">${tr('Sentry errors · logs · metrics · alerts from every pod')}</text>`);
}

/** Links, nodes and frame shared by both platform layouts. `zones` is extra markup. */
function drawPlatform(t, W, H, nodes, links, boxH, zones) {
    const linkMarkup = links.map((link, i) => {
        const color = link.deploy ? t.accent2 : t.accent1;
        const dot = link.flow ? `
    <circle r="3" fill="${color}">
      <animateMotion dur="${fmt(1.6 + (i % 4) * 0.2)}s" begin="${ahead(i * 0.23)}" repeatCount="indefinite"${link.reverse ? ' keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}><mpath href="#link${i}"/></animateMotion>
      <animate attributeName="opacity" dur="${fmt(1.6 + (i % 4) * 0.2)}s" begin="${ahead(i * 0.23)}" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.12;0.88;1"/>
    </circle>` : '';
        const label = link.label ? `\n    <text x="${link.label[1]}" y="${link.label[2]}" class="tiny">${escape(tr(link.label[0]))}</text>` : '';

        return `
    <path id="link${i}" d="${link.d}" fill="none" stroke="${t.line}" stroke-width="1.6"${link.dashed ? ' stroke-dasharray="5 5"' : ''} marker-end="url(#arrow)"/>${dot}${label}`;
    }).join('');

    const nodeMarkup = Object.values(nodes).map(n => {
        const y = n.cy - boxH / 2;
        const rx = n.extra === 'pill' ? boxH / 2 : 10;
        const ghosts = n.extra === 'scales'
            ? [10, 5].map((offset, i) => `
    <rect x="${n.x + offset}" y="${y + offset}" width="${n.w}" height="${boxH}" rx="${rx}" fill="${t.panel}" stroke="${t.accent1}" stroke-opacity="0.55" opacity="0">
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${0.15 + i * 0.1};${0.25 + i * 0.1};${0.7 - i * 0.1};${0.8 - i * 0.1};1" dur="8s" repeatCount="indefinite"/>
    </rect>`).join('')
            : '';
        const fill = n.extra === 'pill' ? 'url(#accentSoft)' : t.panel;

        return `${ghosts}
    <rect x="${n.x}" y="${y}" width="${n.w}" height="${boxH}" rx="${rx}" fill="${fill}" stroke="${n.extra === 'scales' ? t.accent1 : t.panelStroke}"/>
    <text x="${n.x + n.w / 2}" y="${n.cy - 3}" text-anchor="middle" class="node">${escape(tr(n.title))}</text>
    <text x="${n.x + n.w / 2}" y="${n.cy + 13}" text-anchor="middle" class="sub">${escape(tr(n.sub))}</text>`;
    }).join('');

    const [before, after] = zones.split('${LINKS}');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Platform architecture: Cloudflare, Kubernetes with autoscaled Laravel Octane and Horizon, PostgreSQL, Redis, Typesense, S3, CI/CD and Terraform">
  <title>How I build a platform</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent1}"/><stop offset="1" stop-color="${t.accent2}"/>
    </linearGradient>
    <linearGradient id="accentSoft" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.accent1}" stop-opacity="0.18"/><stop offset="1" stop-color="${t.accent2}" stop-opacity="0.18"/>
    </linearGradient>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,1 L9,5 L0,9 z" fill="${t.line}"/>
    </marker>
    <style>
      text { font-family: ${SANS}; }
      .node { font-size: 12.5px; font-weight: 700; fill: ${t.text}; }
      .sub { font-size: 10.5px; fill: ${t.muted}; }
      .tiny { font-size: 10.5px; fill: ${t.dim}; font-family: ${MONO}; }
      .zone { font-size: 11px; fill: ${t.dim}; font-family: ${MONO}; letter-spacing: 0.3px; }
    </style>
  </defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#bg)" stroke="${t.border}"/>
${before}${linkMarkup}
  ${nodeMarkup}
${after}
</svg>
`;
}

/** Phone layout: the same platform drawn top to bottom. */
function platformNarrow(theme) {
    const t = themes[theme];
    const W = NARROW;
    const H = 640;
    const pad = 24;
    const boxH = 46;
    const gap = 10;
    const col = (W - pad * 2 - gap * 2) / 3;
    const cx = [pad, pad + col + gap, pad + (col + gap) * 2];
    const half = (W - pad * 2 - gap) / 2;
    const wide = 180;
    const mid = (W - wide) / 2;
    const box = (x, cy, w, title, sub, extra = '') => ({ x, cy, w, title, sub, extra });
    const [A, B, C, D, E, F, G] = [76, 152, 252, 328, 404, 496, 556];
    const nodes = {
        tf: box(cx[0], A, col, 'Terraform', 'AWS · Cloudflare', 'pill'),
        users: box(cx[1], A, col, 'Users', 'web · mobile', 'pill'),
        push: box(cx[2], A, col, 'git push', 'every change', 'pill'),
        edge: box(cx[1], B, col, 'Cloudflare', 'CDN · WAF'),
        ci: box(cx[2], B, col, 'CI/CD', 'tests → image'),
        ingress: box(mid, C, wide, 'Traefik ingress', 'TLS by cert-manager'),
        web: box(cx[0], D, col, 'Nuxt SSR', 'web app'),
        api: box(cx[1], D, col, 'Octane API', 'autoscaled', 'scales'),
        ws: box(cx[2], D, col, 'Reverb', 'websockets'),
        workers: box(mid, E, wide, 'Horizon workers', 'queue jobs · autoscaled', 'scales'),
        db: box(pad, F, half, 'PostgreSQL', 'CloudNativePG · PITR'),
        redis: box(pad + half + gap, F, half, 'Redis', 'cache · queues'),
        search: box(pad, G, half, 'Typesense', 'instant search'),
        files: box(pad + half + gap, G, half, 'S3 / R2', 'files · backups'),
    };
    const top = n => [fmt(n.x + n.w / 2), n.cy - boxH / 2];
    const bottom = n => [fmt(n.x + n.w / 2), n.cy + boxH / 2];
    const down = ([x1, y1], [x2, y2]) => {
        const m = (y1 + y2) / 2;
        return `M${x1},${y1} C${x1},${m} ${x2},${m} ${x2},${y2}`;
    };
    const ciX = fmt(cx[2] + col / 2);
    const tfX = fmt(cx[0] + col / 2);
    const links = [
        { d: down(bottom(nodes.users), top(nodes.edge)), flow: true },
        { d: down(bottom(nodes.edge), top(nodes.ingress)), flow: true },
        { d: down(bottom(nodes.ingress), top(nodes.web)), flow: true },
        { d: down(bottom(nodes.ingress), top(nodes.api)), flow: true },
        { d: down(bottom(nodes.ingress), top(nodes.ws)), flow: true },
        { d: down(bottom(nodes.api), top(nodes.workers)), flow: true },
        { d: down(bottom(nodes.workers), top(nodes.db)), flow: true },
        { d: down(bottom(nodes.workers), top(nodes.redis)), flow: true },
        { d: down(bottom(nodes.push), top(nodes.ci)), flow: true, deploy: true },
        { d: `M${ciX},${B + boxH / 2} L${ciX},196`, flow: true, deploy: true, label: ['deploy', fmt(ciX + 8), 190] },
        { d: `M${tfX},${A + boxH / 2} C${tfX},${B} ${fmt(cx[1] - 24)},${B} ${fmt(cx[1])},${B}`, dashed: true, label: ['provisions', fmt(tfX + 8), 120] },
    ];

    return drawPlatform(t, W, H, nodes, links, boxH, `
  <text x="${pad}" y="44" class="zone">${tr('sources')}</text>
  <rect x="12" y="196" width="${W - 24}" height="${E + boxH / 2 + 12 - 196}" rx="14" fill="none" stroke="${t.accent1}" stroke-opacity="0.45" stroke-dasharray="6 5"/>
  <text x="${pad}" y="214" class="zone">kubernetes</text>
  <text x="${W - pad}" y="214" text-anchor="end" class="zone">HPA · KEDA</text>
  <text x="${pad}" y="${F - boxH / 2 - 10}" class="zone">${tr('data')}</text>
  \${LINKS}
  <rect x="${pad}" y="590" width="${W - pad * 2}" height="34" rx="10" fill="url(#accentSoft)" stroke="${t.panelStroke}"/>
  <text x="${pad + 14}" y="611" class="zone">${tr('observability')}</text>
  <text x="${W - pad - 14}" y="611" text-anchor="end" class="sub">${tr('Sentry · logs · metrics · alerts')}</text>`);
}
