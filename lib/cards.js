// Content cards for the README: Ukraine, what I do, projects, stack, about,
// contact buttons and package cards. Same palette and frame as lib/svg.js.

import * as simpleIcons from 'simple-icons';
import { tr, num, lang } from './i18n.js';
import { themes, escape, compact, fmt, ahead, sheen, SHEEN, SANS, MONO, NARROW, typewriter } from './svg.js';

const ICONS = Object.fromEntries(
    Object.values(simpleIcons).filter(icon => icon && icon.slug).map(icon => [icon.slug, icon]),
);

const UA_BLUE = '#0057B7';
const UA_YELLOW = '#FFD500';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Rough text width for the system sans font; good enough for layout. */
function textWidth(text, size, bold = false) {
    let units = 0;
    for (const ch of String(text)) {
        if (/[iljI.,:;'|!]/.test(ch)) units += 0.28;
        else if (/[fjrt ]/.test(ch)) units += 0.34;
        else if (/[mwMW@]/.test(ch)) units += 0.86;
        else if (/[шщжюмЖШЩЮМЫы]/.test(ch)) units += 0.76;
        else if (/[A-Z0-9#&%А-ЯІЇЄҐ]/.test(ch)) units += 0.66;
        else units += 0.54;
    }
    return units * size * (bold ? 1.06 : 1);
}

/** Word-wrap text so every line fits `width` at `size`. */
function wrap(text, width, size, bold = false) {
    const lines = [];
    let line = '';
    for (const word of String(text).split(/\s+/)) {
        const next = line ? `${line} ${word}` : word;
        if (line && textWidth(next, size, bold) > width) {
            lines.push(line);
            line = word;
        } else {
            line = next;
        }
    }
    if (line) lines.push(line);
    return lines;
}

function luminance(hex) {
    const [r, g, b] = [1, 3, 5]
        .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
}

function mix(hex, target, amount) {
    const ch = (h, i) => parseInt(h.slice(i, i + 2), 16);
    return `#${[1, 3, 5].map(i => Math.round(ch(hex, i) + (ch(target, i) - ch(hex, i)) * amount)
        .toString(16).padStart(2, '0')).join('')}`;
}

/** A brand colour nudged until it reads on the card background. */
function readable(hex, theme, min = 2.6) {
    const t = themes[theme];
    let color = `#${String(hex).replace('#', '')}`;
    const target = theme === 'dark' ? '#ffffff' : '#000000';
    for (let step = 1; contrast(color, t.panel) < min && step <= 10; step++) {
        color = mix(color, target, 0.1 * step);
    }
    return color;
}

function icon(slug) {
    return slug && ICONS[slug] ? ICONS[slug] : null;
}

/** Simple-icons glyph at (x, y), `size` px square. */
function glyph(slug, x, y, size, color) {
    const found = icon(slug);
    if (!found) return '';
    return `<path transform="translate(${fmt(x)},${fmt(y)}) scale(${fmt(size / 24)})" d="${found.path}" fill="${color}"/>`;
}

// `margin` adds transparent space around the card, so side-by-side images
// get a gap between them without any HTML layout.
// `margin` is a number or { top, right, bottom, left }.
function frame({ W, H, t, label, defs = '', style = '', body, margin = 0 }) {
    const m = typeof margin === 'number'
        ? { top: margin, right: margin, bottom: margin, left: margin }
        : { top: 0, right: 0, bottom: 0, left: 0, ...margin };
    const outerW = W + m.left + m.right;
    const outerH = H + m.top + m.bottom;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${outerW}" height="${outerH}" viewBox="${-m.left} ${-m.top} ${outerW} ${outerH}" role="img" aria-label="${escape(label)}">
  <title>${escape(label)}</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.accent1}"/><stop offset="1" stop-color="${t.accent2}"/>
    </linearGradient>${defs}
    <style>
      text { font-family: ${SANS}; }
      .mono { font-family: ${MONO}; }
      .kicker { font-family: ${MONO}; font-size: 12px; letter-spacing: 1.5px; fill: ${t.accent1}; }
      .title { font-size: 17px; font-weight: 700; fill: ${t.text}; }
      .body { font-size: 14px; fill: ${t.muted}; }
      .dim { fill: ${t.dim}; }
      .pulse { animation: pulse 2s ease-in-out infinite; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }${style}
    </style>
  </defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="url(#bg)" stroke="${t.border}"/>
${body}
</svg>
`;
}

// ---------------------------------------------------------------------------
// Stand with Ukraine: a waving flag and a live day counter.
// ---------------------------------------------------------------------------

function flagPath(x0, w, yTop, yBottom, phase, amp) {
    const n = 24;
    const pts = i => x0 + (w * i) / n;
    const wave = i => amp * Math.sin(phase + (i / n) * Math.PI * 2) * (i / n);
    const top = Array.from({ length: n + 1 }, (_, i) => `${fmt(pts(i))},${fmt(yTop + wave(i))}`);
    const bottom = Array.from({ length: n + 1 }, (_, i) => `${fmt(pts(n - i))},${fmt(yBottom + wave(n - i))}`);
    return `M${top.join('L')}L${bottom.join('L')}Z`;
}

export function renderUkraine({ day }, theme, { narrow = false } = {}) {
    if (narrow) return ukraineNarrow(day, theme);
    const t = themes[theme];
    const W = 900;
    const H = 190;
    const fx = 44;
    const fw = 150;
    const frames = 9;
    const phases = Array.from({ length: frames }, (_, i) => (i / (frames - 1)) * Math.PI * 2);
    const morph = (top, bottom) => phases.map(p => flagPath(fx, fw, top, bottom, -p, 7)).join(';');
    const kickerColor = theme === 'dark' ? UA_YELLOW : UA_BLUE;
    const textX = 236;
    const lines = wrap(tr(UA_TEXT), W - textX - 40, 15);

    const body = `
  <line x1="${fx - 6}" y1="34" x2="${fx - 6}" y2="160" stroke="${t.dim}" stroke-width="4" stroke-linecap="round"/>
  <path d="${flagPath(fx, fw, 38, 86, 0, 7)}" fill="${UA_BLUE}">
    <animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="${morph(38, 86)}"/>
  </path>
  <path d="${flagPath(fx, fw, 86, 134, 0, 7)}" fill="${UA_YELLOW}">
    <animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="${morph(86, 134)}"/>
  </path>

  <g>
    <circle cx="${textX + 5}" cy="44" r="5" fill="#ef4444" class="pulse"/>
    <text x="${textX + 18}" y="49" class="kicker" style="fill:${kickerColor}">${uaKicker(day)}</text>
  </g>
  <text x="${textX}" y="82" style="font-size:24px;font-weight:800;fill:${t.text}">${tr('Stand with Ukraine')}</text>
  <g>${lines.map((line, i) => `<text x="${textX}" y="${108 + i * 20}" class="body" style="font-size:15px">${escape(line)}</text>`).join('')}</g>
  <g>
    <rect x="${textX}" y="${H - 50}" width="196" height="32" rx="8" fill="${UA_BLUE}"/>
    <text x="${textX + 16}" y="${H - 29}" style="font-size:14px;font-weight:700;fill:${UA_YELLOW}">${tr('Help Ukraine now')}</text>
    <text x="${textX + 166}" y="${H - 29}" style="font-size:15px;font-weight:700;fill:${UA_YELLOW}" class="nudge">→</text>
  </g>`;

    return frame({
        W, H, t, label: uaLabel(day),
        style: `
      .nudge { animation: nudge 1.4s ease-in-out infinite; }
      @keyframes nudge { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(4px); } }`,
        body,
    });
}

// The day counter, worded per language.
function uaKicker(day) {
    return lang() === 'uk' ? `${num(day)}-Й ДЕНЬ ПОВНОМАСШТАБНОЇ ВІЙНИ РОСІЇ` : `DAY ${num(day)} OF RUSSIA'S FULL-SCALE WAR`;
}

function uaLabel(day) {
    return lang() === 'uk'
        ? `Підтримайте Україну. ${num(day)}-й день повномасштабної війни росії. Допоможіть Україні зараз.`
        : `Stand with Ukraine. Day ${num(day)} of Russia's full-scale war. Help Ukraine now.`;
}

const UA_TEXT = "Russia's war against Ukraine is still going on. Missiles and drones hit Ukrainian cities and kill civilians every week. Your support keeps people alive.";

function ukraineNarrow(day, theme) {
    const t = themes[theme];
    const W = NARROW;
    const pad = 24;
    const fx = 32;
    const fw = 100;
    const phases = Array.from({ length: 9 }, (_, i) => (i / 8) * Math.PI * 2);
    const morph = (top, bottom) => phases.map(p => flagPath(fx, fw, top, bottom, -p, 5)).join(';');
    const kickerColor = theme === 'dark' ? UA_YELLOW : UA_BLUE;
    const lines = wrap(tr(UA_TEXT), W - pad * 2, 15);
    const textY = 164;
    const btnY = textY + (lines.length - 1) * 21 + 22;
    const H = btnY + 32 + pad;

    const body = `
  <circle cx="${pad + 5}" cy="34" r="5" fill="#ef4444" class="pulse"/>
  <text x="${pad + 16}" y="39" class="kicker" style="fill:${kickerColor};font-size:10.5px;letter-spacing:1px">${uaKicker(day)}</text>
  <line x1="${fx - 6}" y1="58" x2="${fx - 6}" y2="140" stroke="${t.dim}" stroke-width="4" stroke-linecap="round"/>
  <path d="${flagPath(fx, fw, 62, 94, 0, 5)}" fill="${UA_BLUE}">
    <animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="${morph(62, 94)}"/>
  </path>
  <path d="${flagPath(fx, fw, 94, 126, 0, 5)}" fill="${UA_YELLOW}">
    <animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="${morph(94, 126)}"/>
  </path>
  <text x="${fx + fw + 20}" y="90" style="font-size:22px;font-weight:800;fill:${t.text}">${tr('Stand with')}</text>
  <text x="${fx + fw + 20}" y="117" style="font-size:22px;font-weight:800;fill:${t.text}">${tr('Ukraine')}</text>
  ${lines.map((line, i) => `<text x="${pad}" y="${textY + i * 21}" class="body" style="font-size:15px">${escape(line)}</text>`).join('\n  ')}
  <rect x="${pad}" y="${btnY}" width="196" height="32" rx="8" fill="${UA_BLUE}"/>
  <text x="${pad + 16}" y="${btnY + 21}" style="font-size:14px;font-weight:700;fill:${UA_YELLOW}">${tr('Help Ukraine now')}</text>
  <text x="${pad + 166}" y="${btnY + 21}" style="font-size:15px;font-weight:700;fill:${UA_YELLOW}" class="nudge">→</text>`;

    return frame({
        W, H, t, label: uaLabel(day),
        style: `
      .nudge { animation: nudge 1.4s ease-in-out infinite; }
      @keyframes nudge { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(4px); } }`,
        body,
    });
}

// ---------------------------------------------------------------------------
// What I do: the layers a request passes through, from the product down to
// the infrastructure. A pulse runs down the trace and lights each layer.
// ---------------------------------------------------------------------------

export function renderLayers({ layers }, theme, { narrow = false } = {}) {
    const t = themes[theme];
    const W = narrow ? NARROW : 900;
    const pad = 24;
    const traceX = narrow ? 30 : 44;
    const rowX = narrow ? 52 : 72;
    const rowW = W - pad - rowX;
    const titleW = 196;
    // On a phone the keywords go under the layer name instead of beside it.
    const textX = narrow ? rowX + 16 : rowX + 20 + titleW;
    const textW = narrow ? rowW - 32 : W - pad - 20 - textX;
    const gap = 10;
    // Each row: a soft glide to the row, then a short rest on it. After the last
    // row the pulse runs on to the ✓ of "running system" and rests there.
    const hold = 0.55;
    const step = hold + 0.75;
    const restAtEnd = 1.2;
    const cycle = layers.length * step + 0.4 + restAtEnd + 0.9;

    let y = narrow ? 56 : 62;
    const rows = layers.map(layer => {
        const lines = wrap(layer.text, textW, narrow ? 13.5 : 14.5);
        const h = narrow ? 44 + lines.length * 19 : Math.max(50, 26 + lines.length * 20);
        const row = { ...layer, lines, y, h, mid: y + h / 2 };
        y += h + gap;
        return row;
    });
    const bottom = y - gap;
    const H = bottom + 56;
    const first = rows[0].mid;

    const body = rows.map((row, i) => {
        const at = (0.4 + i * step) / cycle;
        const flash = `values="0;0;1;1;0;0" keyTimes="0;${fmt(at - 0.3 / cycle)};${fmt(at)};${fmt(at + hold / cycle)};${fmt(at + (hold + 0.5) / cycle)};1"`;
        return `
  <g>
    <rect x="${rowX}" y="${row.y}" width="${rowW}" height="${row.h}" rx="10" fill="${t.panel}" stroke="${t.panelStroke}"/>
    <rect x="${rowX}" y="${row.y}" width="${rowW}" height="${row.h}" rx="10" fill="${t.accent1}" fill-opacity=".08" stroke="url(#accent)" stroke-width="1.5" opacity="0">
      <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" ${flash}/>
    </rect>
    <circle cx="${traceX}" cy="${fmt(row.mid)}" r="6" fill="${t.bg1}" stroke="${t.line}" stroke-width="2"/>
    <circle cx="${traceX}" cy="${fmt(row.mid)}" r="6" fill="${t.accent1}" opacity="0">
      <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" ${flash}/>
    </circle>
    <line x1="${traceX + 8}" y1="${fmt(row.mid)}" x2="${rowX}" y2="${fmt(row.mid)}" stroke="${t.line}" stroke-width="2" stroke-dasharray="3 4"/>
    ${narrow
        ? `<text x="${rowX + 16}" y="${row.y + 26}" class="title" style="font-size:15.5px">${escape(row.title)}</text>
    ${row.lines.map((line, k) => `<text x="${textX}" y="${row.y + 47 + k * 19}" class="body" style="font-size:13.5px">${escape(line)}</text>`).join('\n    ')}`
        : `<text x="${rowX + 20}" y="${fmt(row.mid + 5.5)}" class="title" style="font-size:15.5px">${escape(row.title)}</text>
    ${row.lines.map((line, k) => `<text x="${textX}" y="${fmt(row.mid + 5 - ((row.lines.length - 1) * 10) + k * 20)}" class="body" style="font-size:14.5px">${escape(line)}</text>`).join('\n    ')}`}
  </g>`;
    }).join('');

    // The trace runs from the ▾ of "business problem" to the ✓ of "running
    // system"; both glyphs sit centred on it.
    const endY = bottom + 14;
    const arrive = 0.4 + layers.length * step;
    const pulseStart = 0.4 / cycle;
    // The pulse fades in at the top and out at the bottom, the trace fades with it,
    // so nothing jumps when the loop restarts.
    const fadeStart = (arrive + restAtEnd) / cycle;
    const fadeEnd = fadeStart + 0.5 / cycle;
    const stops = [...rows.map(row => row.mid), endY];
    const frames = [[0, first], [0.4, first]];
    stops.slice(1).forEach((value, k) => frames.push([0.4 + k * step + hold, stops[k]], [0.4 + (k + 1) * step, value]));
    frames.push([cycle, endY]);
    const splines = frames.slice(1).map(([, v], k) => (v !== frames[k][1] && k ? '.42 0 .58 1' : '0 0 1 1')).join(';');
    const stepped = value => `values="${frames.map(([, v], k) => value(v, k)).join(';')}" keyTimes="${frames.map(([sec]) => fmt(sec / cycle)).join(';')}" calcMode="spline" keySplines="${splines}"`;
    const move = stepped(v => fmt(v));
    const show = peak => `<animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="0;${peak};${peak};0;0" keyTimes="0;${fmt(pulseStart)};${fmt(fadeStart)};${fmt(fadeEnd)};1"/>`;
    // On arrival the pulse turns green and "running system" lights up.
    const done = `keyTimes="0;${fmt((arrive - 0.15) / cycle)};${fmt(arrive / cycle)};${fmt(fadeStart)};${fmt(fadeEnd)};1"`;
    const ripple = `<animate attributeName="r" dur="${cycle}s" repeatCount="indefinite" values="4;4;18;18" keyTimes="0;${fmt(arrive / cycle)};${fmt((arrive + 0.9) / cycle)};1"/>
    <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="0;0;.7;0;0" keyTimes="0;${fmt((arrive - 0.01) / cycle)};${fmt(arrive / cycle)};${fmt((arrive + 0.9) / cycle)};1"/>`;
    const glyphX = traceX - 3.6;

    return frame({
        W, H, t,
        label: `What I do, from the business problem to a running system: ${layers.map(l => `${l.title}: ${l.text.replace(/ · /g, ', ')}.`).join(' ')}`,
        body: `
  <text x="${fmt(glyphX)}" y="38" class="kicker">${tr('▾ BUSINESS PROBLEM')}</text>
  ${narrow ? '' : `<text x="${W - pad}" y="38" text-anchor="end" class="kicker" style="fill:${t.dim}">${tr('I own every layer of the path')}</text>`}
  <line x1="${traceX}" y1="46" x2="${traceX}" y2="${endY}" stroke="${t.line}" stroke-width="2"/>
  <line x1="${traceX}" y1="46" x2="${traceX}" y2="${endY}" stroke="url(#accentV)" stroke-width="3" stroke-dasharray="0 2000">
    <animate attributeName="stroke-dasharray" dur="${cycle}s" repeatCount="indefinite"
      ${stepped((v, k) => `${k ? fmt(v - 46) : 0} 2000`)}/>
    <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;${fmt(fadeStart)};${fmt(fadeEnd)};1"/>
  </line>${body}
  <circle cx="${traceX}" cy="${fmt(first)}" r="9" fill="${t.accent1}" opacity="0" filter="url(#blur)">
    <animate attributeName="cy" dur="${cycle}s" repeatCount="indefinite" ${move}/>
    ${show(0.35)}
  </circle>
  <circle cx="${traceX}" cy="${fmt(first)}" r="4" fill="#fff" opacity="0">
    <animate attributeName="cy" dur="${cycle}s" repeatCount="indefinite" ${move}/>
    ${show(1)}
  </circle>
  <circle cx="${traceX}" cy="${endY}" r="4" fill="none" stroke="#22c55e" stroke-width="2" opacity="0">
    ${ripple}
  </circle>
  <circle cx="${traceX}" cy="${endY}" r="9" fill="#22c55e" opacity="0" filter="url(#blur)">
    <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="0;0;.45;.45;0;0" ${done}/>
  </circle>
  <circle cx="${traceX}" cy="${endY}" r="4.5" fill="#22c55e" opacity="0">
    <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="0;0;1;1;0;0" ${done}/>
  </circle>
  <text x="${fmt(glyphX)}" y="${bottom + 38}" class="kicker" style="fill:#22c55e" opacity=".6">${tr('✓ RUNNING SYSTEM')}<animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values=".6;.6;1;1;.6;.6" ${done}/></text>
  <text x="${fmt(glyphX)}" y="${bottom + 38}" class="kicker" style="fill:#22c55e" opacity="0" filter="url(#blur)">${tr('✓ RUNNING SYSTEM')}<animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="0;0;.6;.6;0;0" ${done}/></text>
  ${narrow ? '' : `<text x="${W - pad}" y="${bottom + 38}" text-anchor="end" class="kicker" style="fill:${t.dim}">${tr('scales on its own · deploys without downtime')}</text>`}`,
        defs: `
    <linearGradient id="accentV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${t.accent1}"/><stop offset="1" stop-color="${t.accent2}"/>
    </linearGradient>
    <filter id="blur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4"/></filter>`,
    });
}

// ---------------------------------------------------------------------------
// Now building / Built before.
// ---------------------------------------------------------------------------

/**
 * "Under construction": a spinner with the current stage on the left and an
 * endless brick wall on the right that keeps growing and sliding along.
 */
function construction(x, y, w, seed, t) {
    const compactStatus = w < 320;
    const stages = ['designing', 'coding', 'testing', 'deploying'];
    const slot = 1.6;
    const stageCycle = stages.length * slot;
    const offset = seed * 0.8;

    const status = stages.map((stage, k) => {
        const on = ((k * slot + offset) % stageCycle) / stageCycle;
        const off = on + slot / stageCycle;
        // Discrete keyframes that hand over exactly where the next stage starts, so
        // there is never a frame with no stage shown.
        let values;
        if (off > 1) values = `values="1;0;1" keyTimes="0;${fmt(off - 1)};${fmt(on)}"`;
        else if (on === 0) values = `values="1;0" keyTimes="0;${fmt(off)}"`;
        else if (off === 1) values = `values="0;1" keyTimes="0;${fmt(on)}"`;
        else values = `values="0;1;0" keyTimes="0;${fmt(on)};${fmt(off)}"`;
        return `<text x="${fmt(x + 24)}" y="${fmt(y + 27)}" class="mono" opacity="0" style="font-size:12.5px;fill:${t.muted}">${compactStatus ? '' : tr('building ')}<tspan style="fill:${t.accent1}">${tr(stage)}</tspan>…<animate attributeName="opacity" dur="${stageCycle}s" repeatCount="indefinite" calcMode="discrete" ${values}/></text>`;
    }).join('\n    ');

    // An endless wall in running bond that keeps sliding left like a conveyor
    // while one brick per course is laid on its right end. Each loop moves it by
    // exactly one brick, so the last frame matches the first one.
    const bw = 20;
    const bh = 9;
    const bg = 3;
    const pitch = bw + bg;
    const courses = 3;
    const windowW = Math.min(170, w - (compactStatus ? 120 : 190));
    const wx = x + w - windowW;
    const cols = Math.floor((windowW - bw - bw / 2) / pitch);
    const period = 1.4;
    const begin = ahead((seed * 0.9) % period);
    const at = (col, row) => [wx + col * pitch + (row % 2 ? bw / 2 : 0), y + 36 - (row + 1) * (bh + bg) + bg];
    const rect = (bx, by, extra = '') => `<rect x="${fmt(bx)}" y="${fmt(by)}" width="${bw}" height="${bh}" rx="2" fill="url(#accent)"${extra}`;

    const laid = [];
    for (let col = -1; col < cols; col++) {
        for (let row = 0; row < courses; row++) laid.push(`${rect(...at(col, row))}/>`);
    }
    const laying = Array.from({ length: courses }, (_, row) => {
        const [bx, by] = at(cols, row);
        const a = (0.05 + row * 0.33) / period;
        const keys = `keyTimes="0;${fmt(a)};${fmt(a + 0.2 / period)};1"`;
        return `${rect(bx, by - 10, ' opacity="0"')}>
        <animate attributeName="opacity" dur="${period}s" begin="${begin}" repeatCount="indefinite" values="0;0;1;1" ${keys}/>
        <animate attributeName="y" dur="${period}s" begin="${begin}" repeatCount="indefinite" values="${fmt(by - 10)};${fmt(by - 10)};${fmt(by)};${fmt(by)}" ${keys}/>
      </rect>`;
    });

    return `<line x1="${fmt(x)}" y1="${fmt(y + 1)}" x2="${fmt(x + w)}" y2="${fmt(y + 1)}" stroke="${t.panelStroke}" stroke-dasharray="4 4"/>
    <circle cx="${fmt(x + 8)}" cy="${fmt(y + 23)}" r="6" fill="none" stroke="${t.track}" stroke-width="2.5"/>
    <circle cx="${fmt(x + 8)}" cy="${fmt(y + 23)}" r="6" fill="none" stroke="${t.accent1}" stroke-width="2.5" stroke-dasharray="10 28" stroke-linecap="round" class="spin"/>
    ${status}
    <linearGradient id="wallfade${seed}" gradientUnits="userSpaceOnUse" x1="${fmt(wx)}" y1="0" x2="${fmt(wx + 56)}" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <mask id="wall${seed}" maskUnits="userSpaceOnUse" x="${fmt(wx)}" y="${fmt(y)}" width="${windowW}" height="44">
      <rect x="${fmt(wx)}" y="${fmt(y)}" width="${windowW}" height="44" fill="url(#wallfade${seed})"/>
    </mask>
    <g mask="url(#wall${seed})">
      <line x1="${fmt(wx)}" y1="${fmt(y + 37)}" x2="${fmt(x + w)}" y2="${fmt(y + 37)}" stroke="${t.line}" stroke-width="2" stroke-linecap="round"/>
      <g>
        <animateTransform attributeName="transform" type="translate" dur="${period}s" begin="${begin}" repeatCount="indefinite" values="0 0;${-pitch} 0"/>
        ${laid.join('\n        ')}
        ${laying.join('\n        ')}
      </g>
    </g>`;
}

export function renderWork({ building, built, footnote }, theme, { narrow = false } = {}) {
    const t = themes[theme];
    const W = narrow ? NARROW : 900;
    const pad = 24;
    // On a phone "Built before" goes under "Now building" in one column.
    const colW = narrow ? W - pad * 2 : (W - pad * 3) / 2;
    const leftX = pad;
    const rightX = narrow ? pad : pad * 2 + colW;
    let parts = '';

    // Left: live projects with a "work in progress" shimmer.
    parts += `
  <g>
    <circle cx="${leftX + 5}" cy="${pad + 10}" r="5" fill="#22c55e" class="pulse"/>
    <text x="${leftX + 18}" y="${pad + 15}" class="kicker">${tr('NOW BUILDING')}</text>
  </g>`;

    let y = pad + 32;
    building.forEach((item, i) => {
        const lines = wrap(item.text, colW - 36, 14);
        const h = 104 + lines.length * 20;
        parts += `
  <g>
    <rect x="${leftX}" y="${y}" width="${fmt(colW)}" height="${h}" rx="10" fill="${t.panel}" stroke="${t.panelStroke}"/>
    <text x="${leftX + 18}" y="${y + 30}" class="title">${escape(item.title)}</text>
    ${lines.map((line, k) => `<text x="${leftX + 18}" y="${y + 56 + k * 20}" class="body">${escape(line)}</text>`).join('\n    ')}
    ${construction(leftX + 18, y + h - 46, colW - 36, i, t)}
  </g>`;
        y += h + 12;
    });
    const leftBottom = y - 12;

    // Right: kinds of systems built before.
    const rightTop = narrow ? leftBottom + 28 : pad;
    parts += `
  <text x="${rightX}" y="${rightTop + 15}" class="kicker">${tr('BUILT BEFORE')}</text>`;

    let ry = rightTop + 32;
    const rowH = [];
    const rightRows = built.map(item => {
        const lines = wrap(item.text, colW - 64, 14);
        rowH.push(46 + lines.length * 20);
        return lines;
    });
    built.forEach((item, i) => {
        const h = rowH[i];
        parts += `
  <g>
    <rect x="${rightX}" y="${ry}" width="${fmt(colW)}" height="${h}" rx="10" fill="${t.panel}" stroke="${t.panelStroke}"/>
    <circle cx="${rightX + 26}" cy="${ry + 25}" r="10" fill="url(#accent)"/>
    <path d="M${rightX + 21} ${ry + 25.5}l3.4 3.4 6.4-7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="${rightX + 46}" y="${ry + 30}" class="title" style="font-size:16px">${escape(item.title)}</text>
    ${rightRows[i].map((line, k) => `<text x="${rightX + 46}" y="${ry + 54 + k * 20}" class="body">${escape(line)}</text>`).join('\n    ')}
  </g>`;
        ry += h + 10;
    });
    const rightBottom = ry - 10;

    let H = Math.max(leftBottom, rightBottom) + pad;
    if (footnote) {
        const notes = narrow ? wrap(footnote, W - pad * 2, 13) : [footnote];
        parts += notes.map((note, i) => `
  <text x="${W / 2}" y="${H + 2 + i * 18}" text-anchor="middle" class="body dim" style="font-size:13px">${escape(note)}</text>`).join('');
        H += 26 + (notes.length - 1) * 18;
    }

    return frame({
        W, H, t,
        label: `Now building: ${building.map(b => `${b.title}. ${b.text}`).join(' ')} Built before: ${built.map(b => `${b.title}. ${b.text}`).join(' ')}`,
        style: `
      .spin { transform-box: fill-box; transform-origin: center; animation: spin 1s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }`,
        body: parts,
    });
}

// ---------------------------------------------------------------------------
// Tech stack: logo chips per group, focus chips glowing.
// ---------------------------------------------------------------------------

export function renderStack({ groups, also, focus = [] }, theme, { narrow = false } = {}) {
    const t = themes[theme];
    const W = narrow ? NARROW : 900;
    const pad = 24;
    const labelW = 168;
    const chipH = 30;
    // On a phone the group name sits above its chips.
    const left = narrow ? pad : pad + labelW;
    const right = W - pad;
    const focusKeys = new Set(focus.map(f => f.key));
    // Highlighted chips breathe together, slow and calm.
    const beat = 2.4;
    let y = pad;
    let out = '';

    const chip = (item, x, cy, i, dim = false) => {
        const has = icon(item.logo);
        const w = textWidth(item.key, 13) + (has ? 44 : 24);
        const color = readable(item.color || (has ? icon(item.logo).hex : '7c3aed'), theme);
        const hot = focusKeys.has(item.key);
        return {
            w,
            svg: `
    <g${dim ? ' opacity=".8"' : ''}>
      ${hot ? `<rect x="${fmt(x - 3)}" y="${cy - 3}" width="${fmt(w + 6)}" height="${chipH + 6}" rx="11" fill="${color}" filter="url(#glow)" class="glow"/>
      <rect x="${fmt(x - 2)}" y="${cy - 2}" width="${fmt(w + 4)}" height="${chipH + 4}" rx="10" fill="none" stroke="${color}" stroke-width="2" class="ring"/>` : ''}
      <rect x="${fmt(x)}" y="${cy}" width="${fmt(w)}" height="${chipH}" rx="8" fill="${t.panel}" stroke="${color}" stroke-opacity="${hot ? 0.9 : 0.35}"/>
      ${hot ? `<rect x="${fmt(x)}" y="${cy}" width="${fmt(w)}" height="${chipH}" rx="8" fill="${color}" fill-opacity=".1" class="ring"/>` : ''}
      ${has ? glyph(item.logo, x + 11, cy + 7, 16, color) : ''}
      <text x="${fmt(x + (has ? 34 : 12))}" y="${cy + 20}" style="font-size:13px;fill:${t.text}">${escape(item.key)}</text>
    </g>`,
        };
    };

    let index = 0;
    const row = (label, items, dim = false) => {
        let x = left;
        let cy = narrow ? y + 28 : y;
        // Mono kicker is ~8.1px a character; wrap long group names onto two lines.
        const labelLines = [];
        if (narrow) labelLines.push(label.toUpperCase());
        else for (const word of label.toUpperCase().split(' ')) {
            const last = labelLines[labelLines.length - 1];
            if (last && (last + ' ' + word).length * 8.1 <= labelW - 14) labelLines[labelLines.length - 1] = `${last} ${word}`;
            else labelLines.push(word);
        }
        let svg = labelLines.map((line, k) => `
  <text x="${pad}" y="${y + 20 + k * 16}" class="kicker" style="fill:${dim ? t.dim : t.muted}">${escape(line)}</text>`).join('');
        for (const item of items) {
            const { w } = chip(item, 0, 0, 0);
            if (x + w > right) {
                x = left;
                cy += chipH + 8;
            }
            svg += chip(item, x, cy, index++, dim).svg;
            x += w + 8;
        }
        y = Math.max(cy + chipH, y + 8 + labelLines.length * 16) + (narrow ? 20 : 16);
        return svg;
    };

    for (const group of groups) out += row(group.group, group.items);
    if (also?.length) {
        out += `
  <line x1="${pad}" y1="${y - 4}" x2="${W - pad}" y2="${y - 4}" stroke="${t.panelStroke}"/>`;
        out += `
  <text x="${pad}" y="${y + 18}" class="kicker">${tr('ALSO WORKED WITH')}</text>`;
        y += 34;
        for (const group of also) out += row(group.group, group.items, true);
    }

    const H = y - 16 + pad;

    return frame({
        W, H, t,
        label: `Tech stack. ${groups.map(g => `${g.group}: ${g.items.map(i => i.key).join(', ')}.`).join(' ')}${also?.length ? ` Also worked with: ${also.flatMap(g => g.items).map(i => i.key).join(', ')}.` : ''}`,
        defs: `
    <filter id="glow" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="4"/></filter>`,
        style: `
      .kicker { font-size: 11.5px; letter-spacing: 1.2px; }
      .ring { animation: ring ${beat}s ease-in-out infinite; }
      .glow { opacity: 0; animation: glow ${beat}s ease-in-out infinite; }
      @keyframes ring { 0%, 100% { opacity: .35; } 50% { opacity: .9; } }
      @keyframes glow { 0%, 100% { opacity: 0; } 50% { opacity: .22; } }`,
        body: out,
    });
}

// ---------------------------------------------------------------------------
// Off the clock: two columns of small facts.
// ---------------------------------------------------------------------------

export function renderAbout({ items }, theme, { narrow = false } = {}) {
    const t = themes[theme];
    const W = narrow ? NARROW : 900;
    const pad = 24;
    const cols = narrow ? 1 : 2;
    const colGap = narrow ? 0 : 40;
    const colW = (W - pad * 2 - colGap) / cols;
    const rowH = 48;
    const rows = Math.ceil(items.length / cols);

    const tiles = items.map((item, i) => {
        // Column-major, so the list reads top to bottom on the left first.
        const col = Math.floor(i / rows);
        const r = i % rows;
        const x = pad + col * (colW + colGap);
        const y = pad + r * rowH;
        const lastInColumn = r === rows - 1 || i === items.length - 1;
        const logo = item.badge && icon(item.badge.logo);
        const color = item.badge ? readable(item.badge.color || logo?.hex || '7c3aed', theme) : t.accent1;
        const size = narrow ? 13.5 : 14.5;
        const textW = textWidth(item.text, size);
        return `
  <g>
    <circle cx="${fmt(x + 18)}" cy="${y + 24}" r="17" fill="${t.track}"/>
    <text x="${fmt(x + 18)}" y="${y + 24}" text-anchor="middle" dominant-baseline="central" style="font-size:18px">${item.emoji}</text>
    <text x="${fmt(x + 48)}" y="${y + 29}" style="font-size:${size}px;fill:${t.text}">${escape(item.text)}</text>
    ${item.badge ? `${logo ? glyph(item.badge.logo, x + 58 + textW, y + 16, 16, color) : ''}
    <text x="${fmt(x + 58 + textW + (logo ? 22 : 0))}" y="${y + 29}" style="font-size:${size}px;font-weight:700;fill:${color}">${escape(item.badge.key)}</text>` : ''}
    ${lastInColumn ? '' : `<line x1="${fmt(x + 48)}" y1="${y + rowH}" x2="${fmt(x + colW)}" y2="${y + rowH}" stroke="${t.panelStroke}"/>`}
  </g>`;
    }).join('');

    const H = pad * 2 + rows * rowH;

    return frame({
        W, H, t,
        label: `Off the clock: ${items.map(i => `${i.text}${i.badge ? ` ${i.badge.key}` : ''}`).join('; ')}.`,
        body: tiles,
    });
}

// ---------------------------------------------------------------------------
// Let's talk: a small terminal session.
// ---------------------------------------------------------------------------

export function renderTalk({ headline, text, command, reply }, theme, { narrow = false } = {}) {
    const t = themes[theme];
    const W = narrow ? NARROW : 900;
    const pad = 24;
    // Desktop: text on the left, terminal on the right. Phone: terminal below.
    const heads = wrap(headline, narrow ? W - pad * 2 - 8 : 470, narrow ? 20 : 22, true);
    const headSize = narrow ? 20 : 22;
    const textSize = narrow ? 14.5 : 15;
    const lines = wrap(text, narrow ? W - pad * 2 - 8 : 470, textSize);
    const textY = pad + 62 + (heads.length - 1) * 26;
    const tx = narrow ? pad : 520;
    const ty = narrow ? textY + (lines.length - 1) * 22 + 26 : pad;
    const th = 148;
    const H = narrow ? ty + th + pad : 196;
    // Type the command key by key, print the reply, then fade the session out
    // so every loop starts on an empty prompt.
    const cmdSize = narrow ? 11.5 : 13;
    const charW = cmdSize * 0.6;
    const cycle = 8;
    const typeFrom = 0.08;
    const typeTo = 0.3;
    const replyAt = 0.42;
    const widths = Array.from({ length: command.length + 1 }, (_, k) => fmt(k * charW + (k ? 2 : 0)));
    const keyTimes = `keyTimes="0;${widths.slice(1).map((_, k) => fmt(typeFrom + ((k + 1) / command.length) * (typeTo - typeFrom))).join(';')}" calcMode="discrete"`;
    const caretX = `values="${widths.map(w => fmt(tx + 33 + w)).join(';')}" ${keyTimes}`;

    const body = `
  ${heads.map((line, i) => `<text x="${pad + 4}" y="${pad + 30 + i * 26}" style="font-size:${headSize}px;font-weight:800;fill:${t.text}">${escape(line)}</text>`).join('')}
  <g>${lines.map((line, i) => `<text x="${pad + 4}" y="${textY + i * 22}" class="body" style="font-size:${textSize}px">${escape(line)}</text>`).join('')}</g>

  <g>
    <rect x="${tx}" y="${ty}" width="${W - tx - pad}" height="${th}" rx="10" fill="${t.panel}" stroke="${t.panelStroke}"/>
    <circle cx="${tx + 18}" cy="${ty + 16}" r="4.5" fill="#f87171"/><circle cx="${tx + 32}" cy="${ty + 16}" r="4.5" fill="#fbbf24"/><circle cx="${tx + 46}" cy="${ty + 16}" r="4.5" fill="#34d399"/>
    <text x="${tx + 18}" y="${ty + 60}" class="mono" style="font-size:${cmdSize}px;fill:${t.accent1}">$</text>
    <g>
      <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;0.9;0.96;1"/>
      <g class="mono" style="font-size:${cmdSize}px;fill:${t.text}">${typewriter(command, {
          x: tx + 32, y: ty + 60, charW, cycle, attrs: ' class="mono"',
          counts: [[0, 0], ...Array.from({ length: command.length }, (_, k) => [(typeFrom + ((k + 1) / command.length) * (typeTo - typeFrom)) * cycle, k + 1])],
      })}</g>
      ${reply.map((line, i) => `<text x="${tx + 18}" y="${ty + 88 + i * 20}" class="mono" opacity="0" style="font-size:${narrow ? 11.5 : 12.5}px;fill:${i === 0 ? '#22c55e' : t.muted}">${escape(line)}<animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="0;0;1;1" keyTimes="0;${fmt(replyAt + i * 0.06)};${fmt(replyAt + 0.02 + i * 0.06)};1"/></text>`).join('\n      ')}
    </g>
    <g>
      <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" values="1;0" keyTimes="0;${replyAt}" calcMode="discrete"/>
      <rect y="${ty + 48}" width="7.5" height="16" rx="1.5" fill="${t.accent1}">
        <animate attributeName="x" dur="${cycle}s" repeatCount="indefinite" ${caretX}/>
        <animate attributeName="opacity" dur="1s" repeatCount="indefinite" values="1;0" keyTimes="0;0.5" calcMode="discrete"/>
      </rect>
    </g>
  </g>`;

    return frame({ W, H, t, label: `${headline} ${text}`, body });
}

/** One contact button; each is its own image so each can carry a link. */
export function renderButton({ label, logo, primary }, theme) {
    const t = themes[theme];
    const has = icon(logo);
    const W = Math.round(textWidth(label, 15, true) + (has ? 66 : 40));
    const H = 44;
    const m = 6;
    const fill = primary ? 'url(#accent)' : t.panel;
    const ink = primary ? '#ffffff' : t.text;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W + m * 2}" height="${H + m * 2}" viewBox="${-m} ${-m} ${W + m * 2} ${H + m * 2}" role="img" aria-label="${escape(label)}">
  <title>${escape(label)}</title>
  <defs>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#6d28d9"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="${fill}" stroke="${primary ? 'none' : t.panelStroke}"/>
  ${has ? glyph(logo, 18, 13, 18, ink) : ''}
  <text x="${has ? 46 : 20}" y="28" style="font-family:${SANS};font-size:15px;font-weight:700;fill:${ink}">${escape(label)}</text>
</svg>
`;
}

/**
 * The language switch: one small pill with the language you can switch to,
 * a tiny Ukrainian flag or a globe in front of it.
 */
export function renderLangSwitch({ label, flag }, theme) {
    const t = themes[theme];
    const W = Math.round(textWidth(label, 12.5, true) + 46);
    const H = 26;
    const mark = flag === 'uk'
        ? `<clipPath id="flag"><rect x="11" y="8" width="15" height="10" rx="2"/></clipPath>
  <g clip-path="url(#flag)"><rect x="11" y="8" width="15" height="5" fill="${UA_BLUE}"/><rect x="11" y="13" width="15" height="5" fill="${UA_YELLOW}"/></g>`
        : `<g fill="none" stroke="${t.accent1}" stroke-width="1.4"><circle cx="18.5" cy="13" r="6"/><ellipse cx="18.5" cy="13" rx="2.6" ry="6"/><path d="M12.5 13h12"/></g>`;
    // 6px of empty space on top keeps the pill off the header card above it.
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + 6}" viewBox="0 -6 ${W} ${H + 6}" role="img" aria-label="${escape(label)}">
  <title>${escape(label)}</title>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="13" fill="${t.panel}" stroke="${t.border}"/>
  ${mark}
  <text x="33" y="17.5" style="font-family:${SANS};font-size:12.5px;font-weight:600;fill:${t.text}">${escape(label)}</text>
</svg>
`;
}

// ---------------------------------------------------------------------------
// Package card: name, version, description and an animated downloads bar.
// ---------------------------------------------------------------------------

export function renderPackage(data, theme, { narrow = false } = {}) {
    if (narrow) return packageNarrow(data, theme);
    const { title, description, version, registry, downloads, stars, max, side = 'left' } = data;
    const t = themes[theme];
    const W = 440;
    const H = 168;
    const pad = 20;
    const lines = wrap(description, W - pad * 2, 13.5).slice(0, 2);
    // Square root keeps smaller packages visible next to a million-download one.
    const share = max ? Math.max(Math.sqrt(downloads / max), 0.04) : 0;
    const barW = W - pad * 2;
    const registryLogo = registry === 'npm' ? 'npm' : 'packagist';
    const versionW = textWidth(version, 11.5) * 1.15 + 16;

    const body = `
  ${glyph(registryLogo, pad, pad + 2, 16, t.accent1)}
  <text x="${pad + 24}" y="${pad + 15}" class="title" style="font-size:16px">${escape(title)}</text>
  ${version ? `<rect x="${fmt(W - pad - versionW)}" y="${pad}" width="${fmt(versionW)}" height="20" rx="6" fill="${t.track}"/>
  <text x="${fmt(W - pad - versionW / 2)}" y="${pad + 14}" text-anchor="middle" class="mono" style="font-size:11.5px;fill:${t.accent1}">${escape(version)}</text>` : ''}
  ${lines.map((line, i) => `<text x="${pad}" y="${pad + 46 + i * 19}" class="body" style="font-size:13.5px">${escape(line)}</text>`).join('\n  ')}
  <text x="${pad}" y="${H - 40}" style="font-size:20px;font-weight:800;fill:url(#accent)">${escape(compact(downloads))}</text>
  <text x="${pad + textWidth(compact(downloads), 20, true) + 8}" y="${H - 40}" class="body" style="font-size:12.5px">${tr('downloads')}</text>
  <text x="${W - pad}" y="${H - 40}" text-anchor="end" style="font-size:13px;fill:${t.muted}">★ ${escape(String(stars))}</text>
  <rect x="${pad}" y="${H - 28}" width="${barW}" height="6" rx="3" fill="${t.track}"/>
  <clipPath id="fill"><rect x="${pad}" y="${H - 28}" width="${fmt(barW * share)}" height="6" rx="3"/></clipPath>
  <g clip-path="url(#fill)">
    <rect x="${pad}" y="${H - 28}" width="${barW}" height="6" fill="url(#accent)"/>
    ${sheen(pad, H - 28, barW, 6, title)}
  </g>`;

    return frame({
        W, H, t,
        label: `${title} ${version}: ${description} ${downloads.toLocaleString('en-US')} downloads, ${stars} stars.`,
        // Gap only between the two columns and between rows, none at the outer edges.
        margin: side === 'left' ? { top: 10, bottom: 10, right: 12 } : { top: 10, bottom: 10, left: 12 },
        defs: SHEEN,
        body,
    });
}

/**
 * Phone version of a package card: two cards still share a row, so each one
 * is a portrait card with bigger type instead of a wide one.
 */
function packageNarrow({ title, description, version, registry, downloads, stars, max, side = 'left' }, theme) {
    const t = themes[theme];
    const W = 176;
    const H = 214;
    const pad = 13;
    const titles = wrap(title, W - pad * 2 - 22, 14.5, true).slice(0, 2);
    const versionY = pad + 14 + titles.length * 18 + 4;
    const all = wrap(description, W - pad * 2, 12.5);
    const lines = all.slice(0, 3);
    if (all.length > 3) lines[2] = `${lines[2].replace(/[\s.,…]+$/, '')}…`;
    const share = max ? Math.max(Math.sqrt(downloads / max), 0.04) : 0;
    const barW = W - pad * 2;
    const registryLogo = registry === 'npm' ? 'npm' : 'packagist';

    const body = `
  ${glyph(registryLogo, pad, pad + 1, 15, t.accent1)}
  ${titles.map((line, i) => `<text x="${pad + 22}" y="${pad + 13 + i * 18}" class="title" style="font-size:14.5px">${escape(line)}</text>`).join('\n  ')}
  ${version ? `<text x="${pad}" y="${versionY}" class="mono" style="font-size:11.5px;fill:${t.accent1}">${escape(version)}</text>` : ''}
  ${lines.map((line, i) => `<text x="${pad}" y="${versionY + 22 + i * 17}" class="body" style="font-size:12.5px">${escape(line)}</text>`).join('\n  ')}
  <text x="${pad}" y="${H - 34}" style="font-size:19px;font-weight:800;fill:url(#accent)">${escape(compact(downloads))}</text>
  <text x="${W - pad}" y="${H - 34}" text-anchor="end" style="font-size:12.5px;fill:${t.muted}">★ ${escape(String(stars))}</text>
  <rect x="${pad}" y="${H - 22}" width="${barW}" height="6" rx="3" fill="${t.track}"/>
  <clipPath id="fill"><rect x="${pad}" y="${H - 22}" width="${fmt(barW * share)}" height="6" rx="3"/></clipPath>
  <g clip-path="url(#fill)">
    <rect x="${pad}" y="${H - 22}" width="${barW}" height="6" fill="url(#accent)"/>
    ${sheen(pad, H - 22, barW, 6, title)}
  </g>`;

    return frame({
        W, H, t,
        label: `${title} ${version}: ${description} ${downloads.toLocaleString('en-US')} downloads, ${stars} stars.`,
        margin: side === 'left' ? { top: 6, bottom: 6, right: 5 } : { top: 6, bottom: 6, left: 5 },
        defs: SHEEN,
        body,
    });
}

// ---------------------------------------------------------------------------
// Status: weather in Kyiv, daylight and when the README was last rebuilt.
// ---------------------------------------------------------------------------

const SUN = '#fbbf24';

function sky(code) {
    if (code === 0 || code === 1) return 'clear';
    if (code === 2) return 'partly';
    if (code === 45 || code === 48) return 'fog';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if (code >= 95) return 'storm';
    return 'overcast';
}

/** A cloud about 40 x 24 at scale 1, top-left at (x, y). */
function cloud(x, y, s, color) {
    const p = a => `${fmt(x + a * s)}`;
    return `<g fill="${color}">
      <circle cx="${p(10)}" cy="${fmt(y + 16 * s)}" r="${fmt(8 * s)}"/><circle cx="${p(20)}" cy="${fmt(y + 10 * s)}" r="${fmt(10 * s)}"/><circle cx="${p(30)}" cy="${fmt(y + 16 * s)}" r="${fmt(8 * s)}"/>
      <rect x="${p(2)}" y="${fmt(y + 14 * s)}" width="${fmt(36 * s)}" height="${fmt(10 * s)}" rx="${fmt(5 * s)}"/>
    </g>`;
}

function drift(dx, dur) {
    return `<animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" values="0 0;${dx} 0;0 0" calcMode="spline" keyTimes="0;0.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"/>`;
}

function sunGlyph(cx, cy, r) {
    const rays = Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return `<line x1="${fmt(cx + Math.cos(a) * (r + 4))}" y1="${fmt(cy + Math.sin(a) * (r + 4))}" x2="${fmt(cx + Math.cos(a) * (r + 8))}" y2="${fmt(cy + Math.sin(a) * (r + 8))}"/>`;
    }).join('');
    return `<g stroke="${SUN}" stroke-width="2.5" stroke-linecap="round">${rays}<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="24s" repeatCount="indefinite"/></g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${SUN}"/>`;
}

function moonGlyph(cx, cy, r, id) {
    return `<mask id="${id}"><rect x="${cx - r - 2}" y="${cy - r - 2}" width="${r * 2 + 4}" height="${r * 2 + 4}" fill="#fff"/><circle cx="${fmt(cx + r * 0.55)}" cy="${fmt(cy - r * 0.35)}" r="${fmt(r * 0.85)}" fill="#000"/></mask>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fcd34d" mask="url(#${id})"/>`;
}

/** An animated weather icon in a 56 x 56 box at (x, y). */
function weatherIcon(code, night, x, y, theme) {
    const front = theme === 'dark' ? '#d4cff5' : '#b9c0e8';
    const back = theme === 'dark' ? '#8f89c4' : '#dde1f7';
    const kind = sky(code);
    const light = night ? moonGlyph(22, 22, 10, `moon-${theme}`) : sunGlyph(22, 22, 9);
    const fall = (items, dist, dur) => items.map(([cx, cy, el], i) => `<g>${el(cx, cy)}
      <animateTransform attributeName="transform" type="translate" dur="${dur}s" begin="${ahead((i * dur) / items.length)}" repeatCount="indefinite" values="0 0;0 ${dist}"/>
      <animate attributeName="opacity" dur="${dur}s" begin="${ahead((i * dur) / items.length)}" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.15;0.7;1"/></g>`).join('');
    const drop = (cx, cy) => `<line x1="${cx}" y1="${cy}" x2="${cx - 2}" y2="${cy + 6}" stroke="#60a5fa" stroke-width="2.5" stroke-linecap="round"/>`;
    const flake = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="2.2" fill="${theme === 'dark' ? '#e0e7ff' : '#93c5fd'}"/>`;

    let art;
    switch (kind) {
        case 'clear':
            art = light;
            break;
        case 'partly':
            art = `${light}<g>${cloud(12, 24, 0.95, front)}${drift(3, 6)}</g>`;
            break;
        case 'rain':
            art = `${fall([[17, 36], [27, 34], [37, 36]].map(([a, b]) => [a, b, drop]), 9, 1.1)}${cloud(6, 6, 1.1, front)}`;
            break;
        case 'snow':
            art = `${fall([[16, 36], [27, 35], [38, 37]].map(([a, b]) => [a, b, flake]), 12, 2.4)}${cloud(6, 6, 1.1, front)}`;
            break;
        case 'storm':
            art = `${cloud(6, 6, 1.1, front)}<polygon points="30,30 22,42 28,42 24,52 36,38 30,38 33,30" fill="#facc15" opacity="0">
      <animate attributeName="opacity" dur="3.2s" repeatCount="indefinite" values="0;1;0;1;0;0" keyTimes="0;0.05;0.1;0.16;0.3;1" calcMode="discrete"/></polygon>`;
            break;
        case 'fog':
            art = `${cloud(8, 2, 1, front)}${[34, 41, 48].map((ly, i) => `<line x1="${8 + i * 3}" y1="${ly}" x2="${46 - i * 3}" y2="${ly}" stroke="${back}" stroke-width="3" stroke-linecap="round">${drift(i % 2 ? -3 : 3, 5)}</line>`).join('')}`;
            break;
        default:
            art = `<g>${cloud(16, 8, 0.85, back)}${drift(-3, 7)}</g><g>${cloud(4, 18, 1.05, front)}${drift(3, 6)}</g>`;
    }
    return `<g transform="translate(${x},${y})">${art}</g>`;
}

const minutes = hhmm => {
    const [h, m] = String(hhmm).split(':').map(Number);
    return h * 60 + m;
};

/**
 * `weather` may be null (source down and no recent cache): the card then shows
 * only the refresh block. `now` is "HH:MM" in Kyiv at build time.
 */
export function renderStatus({ weather, city, now, refreshed, next, zone }, theme, { narrow = false } = {}) {
    const t = themes[theme];
    const W = narrow ? NARROW : 900;
    const pad = 24;
    const out = [];

    const kicker = (x, y, text, right) => `<text x="${x}" y="${y}" class="kicker">${escape(text)}</text>${right ? `<text x="${right.x}" y="${y}" text-anchor="end" class="mono" style="font-size:11.5px;fill:${t.dim}">${escape(right.text)}</text>` : ''}`;

    // Blocks are laid out left to right on desktop and top to bottom on a phone.
    const blocks = [];
    if (weather) {
        blocks.push(['weather', narrow ? 132 : 0]);
        blocks.push(['daylight', narrow ? 136 : 0]);
    }
    blocks.push(['refresh', narrow ? 120 : 0]);

    const H = narrow ? pad + blocks.reduce((sum, [, h]) => sum + h, 0) + (blocks.length - 1) * 20 + 8 : 160;
    const colW = (W - pad * 2 - (blocks.length - 1) * 48) / blocks.length;

    const sunrise = weather ? minutes(weather.sunrise) : 0;
    const sunset = weather ? minutes(weather.sunset) : 0;
    const at = minutes(now);
    const night = weather && (at < sunrise || at > sunset);

    let y = pad;
    blocks.forEach(([name, h], i) => {
        const x = narrow ? pad : pad + i * (colW + 48);
        const w = narrow ? W - pad * 2 : colW;
        const top = narrow ? y : pad;
        if (i) {
            out.push(narrow
                ? `<line x1="${pad}" y1="${top - 10}" x2="${W - pad}" y2="${top - 10}" stroke="${t.panelStroke}"/>`
                : `<line x1="${fmt(x - 24)}" y1="${pad + 4}" x2="${fmt(x - 24)}" y2="${H - pad - 4}" stroke="${t.panelStroke}"/>`);
        }

        if (name === 'weather') {
            out.push(kicker(x, top + 14, `${city.toUpperCase()} · ${tr('RIGHT NOW')}`));
            out.push(weatherIcon(weather.code, night, x, top + 36, theme));
            out.push(`<text x="${x + 72}" y="${top + 72}" style="font-size:34px;font-weight:800;fill:url(#accent);letter-spacing:-1px">${weather.temp}°C</text>
  <text x="${x + 72}" y="${top + 96}" style="font-size:14px;fill:${t.text}">${escape(weather.description[0].toUpperCase() + weather.description.slice(1))}</text>
  <text x="${x + 72}" y="${top + 114}" style="font-size:12.5px;fill:${t.muted}">${tr('feels like')} ${weather.feelsLike}°C</text>`);
        }

        if (name === 'daylight') {
            const length = sunset - sunrise;
            const hm = [Math.floor(length / 60), String(length % 60).padStart(2, '0')];
            out.push(kicker(x, top + 14, tr('DAYLIGHT'), { x: x + w, text: lang() === 'uk' ? `${hm[0]} ${tr('h')} ${hm[1]} ${tr('m')}` : `${hm[0]}h ${hm[1]}m` }));
            const xL = x + 14;
            const xR = x + w - 14;
            const rx = (xR - xL) / 2;
            const ry = narrow ? 50 : 54;
            const base = top + (narrow ? 96 : 100);
            const cx = xL + rx;
            const point = f => [fmt(cx - rx * Math.cos(Math.PI * f)), fmt(base - ry * Math.sin(Math.PI * f))];
            out.push(`<line x1="${x}" y1="${base}" x2="${x + w}" y2="${base}" stroke="${t.line}" stroke-width="1.5"/>
  <path d="M${xL},${base} A${fmt(rx)},${ry} 0 0 1 ${xR},${base}" fill="none" stroke="${t.line}" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>
  <text x="${xL}" y="${base + 20}" class="mono" style="font-size:11.5px;fill:${t.muted}">↑ ${weather.sunrise}</text>
  <text x="${xR}" y="${base + 20}" text-anchor="end" class="mono" style="font-size:11.5px;fill:${t.muted}">${weather.sunset} ↓</text>`);
            if (night) {
                out.push(`<g opacity=".9">${moonGlyph(fmt(cx), fmt(base - ry - 2), 9, `moonarc-${theme}`)}</g>
  <text x="${fmt(cx)}" y="${base + 20}" text-anchor="middle" class="mono" style="font-size:11.5px;fill:${t.dim}">${tr('night')} · ${now}</text>`);
            } else {
                const f = Math.min(1, Math.max(0, (at - sunrise) / length));
                const [sx, sy] = point(f);
                out.push(`<path d="M${xL},${base} A${fmt(rx)},${ry} 0 0 1 ${sx},${sy}" fill="none" stroke="${SUN}" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="${sx}" cy="${sy}" r="14" fill="${SUN}" opacity=".25" filter="url(#soft)"><animate attributeName="r" dur="3s" repeatCount="indefinite" values="11;16;11" calcMode="spline" keyTimes="0;0.5;1" keySplines=".42 0 .58 1;.42 0 .58 1"/></circle>
  <circle cx="${sx}" cy="${sy}" r="7" fill="${SUN}"/>
  <text x="${fmt(cx)}" y="${base + 20}" text-anchor="middle" class="mono" style="font-size:11.5px;fill:${t.dim}">${tr('now')} ${now}</text>`);
            }
        }

        if (name === 'refresh') {
            out.push(kicker(x, top + 14, tr('AUTO-REFRESH')));
            const dy = top + (narrow ? 44 : 50);
            out.push(`<circle cx="${x + 6}" cy="${dy - 5}" r="5" fill="#22c55e"/>
  <circle cx="${x + 6}" cy="${dy - 5}" r="5" fill="none" stroke="#22c55e" stroke-width="2">
    <animate attributeName="r" dur="2s" repeatCount="indefinite" values="5;12"/>
    <animate attributeName="opacity" dur="2s" repeatCount="indefinite" values=".8;0"/>
  </circle>
  <text x="${x + 22}" y="${dy}" style="font-size:16px;font-weight:700;fill:${t.text}">${tr('every 3 hours')}</text>
  <text x="${x}" y="${dy + 22}" style="font-size:12.5px;fill:${t.muted}">${tr('rebuilt by GitHub Actions')}</text>
  <text x="${x}" y="${dy + 50}" class="mono" style="font-size:12px;fill:${t.dim}">${tr('last')} <tspan style="fill:${t.text}">${escape(refreshed)} ${escape(zone)}</tspan></text>
  <text x="${x}" y="${dy + 70}" class="mono" style="font-size:12px;fill:${t.dim}">${tr('next')} <tspan style="fill:${t.text}">~${escape(next)}</tspan></text>`);
        }

        y += h + 20;
    });

    const label = [
        weather && `Right now in ${city}: ${weather.temp}°C, feels like ${weather.feelsLike}°C, ${weather.description}. Sunrise ${weather.sunrise}, sunset ${weather.sunset}.`,
        `This README rebuilds itself every 3 hours with GitHub Actions. Last refresh: ${refreshed} ${zone}.`,
    ].filter(Boolean).join(' ');

    return frame({
        W, H, t, label,
        defs: `
    <filter id="soft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>`,
        body: out.map(s => `\n  ${s}`).join(''),
    });
}
