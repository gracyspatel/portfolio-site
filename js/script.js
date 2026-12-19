/*
 * The Anatomy of Intelligence — builds the whole page from data.json.
 * To change content, edit data.json only. This file turns data into HTML and draws the figures.
 */

// ---------- Small helpers ----------

// Escape text so nothing in data.json can be interpreted as HTML.
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Only allow web, mailto, in-page and relative links (blocks "javascript:" etc).
const safeUrl = (u) => (/^(https?:|mailto:)/i.test(u) || !/^[a-z]+:/i.test(u) ? esc(u) : '#');

// "DNA Sequence Alignment" -> "dna-sequence-alignment"
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// <a> tag; external links open in a new tab.
const link = (url, label, cls = '') => {
  const ext = /^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : '';
  return `<a href="${safeUrl(url)}"${ext}${cls ? ` class="${cls}"` : ''}>${esc(label)}</a>`;
};

const meta = (...parts) => parts.filter(Boolean).map(esc).join(' · ');
const bullets = (list = []) => (list.length ? `<ul class="bullets">${list.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : '');
const stack = (list = []) => (list.length ? `<ul class="stack">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '');
const fold = (label, inner) => (inner.trim() ? `<details><summary>${esc(label)}</summary>${inner}</details>` : '');

// ---------- Hand-drawn annotation arrows (decorative) ----------
// Each shape is a slightly wobbly curve plus a loose two-stroke arrowhead. CSS flips/rotates them per placement.
const ARROWS = {
  swoop: ['0 0 80 50', 'M4 10 C16 4 34 3 48 11 C59 17 66 27 69 39', 'M69 39 C65 36.5 61 35.5 57.5 36 M69 39 C69.5 35 69 31 67.5 27.5'],
  curl: ['0 0 80 50', 'M4 44 C8 26 24 12 36 20 C45 26 37 37 30 30 C22 21 40 8 74 12', 'M74 12 C70 9 66 8 62.5 8.5 M74 12 C70.5 14 68 16.5 66.5 19'],
  hook: ['0 0 80 50', 'M12 4 C6 18 10 34 30 46', 'M30 46 C26 46.5 22.5 45.5 20 44 M30 46 C28.5 42.5 28 39 28.5 35.5'],
  // long, flowing shapes
  long: ['0 0 220 90', 'M6 16 C48 2 84 30 106 48 C130 66 166 78 200 62', 'M200 62 C195 60 190 60 185 62 M200 62 C197 66 195 70 194 75'],
  loop: ['0 0 240 110', 'M8 92 C42 100 72 72 66 50 C60 30 36 36 44 54 C54 78 112 80 152 58 C178 44 202 28 230 22', 'M230 22 C225 20 220 20 216 21 M230 22 C227 26 224 30 223 34'],
  drop: ['0 0 120 160', 'M14 8 C70 12 98 48 82 82 C68 112 78 140 104 152', 'M104 152 C99 152 95 151 92 149 M104 152 C103 147 103 143 104 139'],
};
const arrow = (shape) => {
  const [vb, body, head] = ARROWS[shape] || ARROWS.swoop;
  return `<svg class="ha ha-${shape}" viewBox="${vb}" aria-hidden="true" focusable="false"><path d="${body}"/><path d="${head}"/></svg>`;
};
// Handwritten note + arrow. color: pink | sage | blue. Purely decorative, so hidden from screen readers.
const note = (text, shape, color, cls = '') =>
  text ? `<span class="hn ${color} ${cls}" aria-hidden="true"><span class="hn-t">${esc(text)}</span>${arrow(shape)}</span>` : '';

// ---------- Hand-drawn motto diagram: an outlier, and a loss curve that converges ----------
function mottoSVG() {
  // left: a cluster of points and one circled outlier
  const pts = [[70,170],[84,158],[96,176],[104,150],[118,166],[90,140],[128,154],[110,184],[76,148],[136,174],[100,162],[122,138],[88,186],[144,160]];
  const dots = pts.map(([x, y]) => `<circle class="pt" cx="${x}" cy="${y}" r="3.2"/>`).join('');
  // right: accuracy rises toward "greatness" with three setbacks; validation follows (generalizes); loss falls below
  const acc = 'M372 176 C392 168 400 156 414 150 C424 146 430 160 440 156 C456 148 466 116 484 106 C496 100 502 114 512 110 C528 102 546 80 566 74 C578 70 584 82 594 78 C612 70 636 58 676 54';
  const val = 'M372 186 C394 178 404 166 418 160 C430 156 436 168 446 166 C462 158 470 126 488 116 C500 110 508 122 518 120 C534 112 550 90 570 84 C584 80 590 90 600 88 C618 80 640 66 676 62';
  const loss = 'M372 188 C410 196 440 200 480 203 C540 206 600 207 676 208';
  return `<svg class="motto-svg" viewBox="0 0 700 250" role="img" aria-label="Hand-drawn sketch: a scatter plot with one circled outlier labelled me, and an accuracy curve that rises with small setbacks toward a line labelled greatness, with a validation curve following it and a loss curve falling below">
    <g class="axes"><path d="M40 34 C39 90 41 150 40 208 C110 209 200 207 290 208"/><path d="M350 30 C349 90 351 150 350 214 C450 215 560 213 690 214"/></g>
    <g class="dots">${dots}<circle class="pt out" cx="246" cy="62" r="4"/></g>
    <path class="ring" d="M232 58 C232 44 262 42 262 60 C262 76 234 80 231 64 C230 56 238 50 248 50"/>
    <path class="pen" d="M214 92 C206 104 194 108 180 106 M214 92 l-2 9 M214 92 l-9 -1"/>
    <text class="lbl" x="160" y="126">me</text>
    <text class="cap" x="40" y="240">outlier by design</text>
    <path class="goal" d="M352 46 H690"/><text class="lbl goal-t" x="586" y="36">greatness</text>
    <path class="loss" d="${loss}"/><path class="val" d="${val}"/><path class="train" d="${acc}"/>
    <text class="lbl small" x="384" y="130">setback</text><text class="lbl small" x="452" y="84">setback</text><text class="lbl small" x="528" y="58">setback</text>
    <text class="cap" x="350" y="242">every setback = an epoch</text>
    <text class="axis-t" x="358" y="26">accuracy</text><text class="axis-t" x="640" y="230">epochs</text>
    <text class="lbl small val-t" x="586" y="112">val · generalizes</text>
    <text class="lbl small loss-t" x="612" y="196">loss</text>
  </svg>`;
}

// ---------- Logo: "GP" monogram in an atlas seal (same design as assets/logo.svg, the favicon) ----------
const logoSVG = (cls = '') => `<svg class="logo ${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <circle cx="32" cy="32" r="30" class="lg-ring"/><circle cx="32" cy="32" r="25.5" class="lg-inner"/>
  <path d="M32 2v5 M32 57v5 M2 32h5 M57 32h5" class="lg-ticks"/>
  <text x="32" y="40" text-anchor="middle" class="lg-text">GP</text><circle cx="32" cy="49" r="1.8" class="lg-dot"/></svg>`;

// ---------- Page backdrop (layers 3 + 4): construction geometry and faint engravings ----------
// Drawn at the window's real size so phones get the same composition as desktops, just smaller.

const HEART = `
  <path d="M60 40 C30 40 15 70 22 105 C30 145 70 175 95 192 C110 172 150 142 155 102 C160 66 135 46 110 50 C100 40 80 36 60 40 Z"/>
  <path d="M78 42 C76 20 90 5 110 8 C128 11 134 26 130 42"/>
  <path d="M95 9 L93 -10 M108 7 L108 -12 M120 11 L127 -7"/>
  <path d="M98 48 C104 30 120 26 140 30 C150 32 156 40 152 50"/>
  <path d="M70 70 C90 95 100 120 98 172"/><path d="M122 60 C126 90 120 122 106 162"/>
  <path class="hatch" d="M34 80 L46 92 M30 96 L44 110 M32 112 L48 126 M40 128 L56 142 M50 142 L64 154 M140 74 L150 84 M138 92 L148 102 M132 110 L142 120"/>`;
const FEMUR = `
  <path d="M0 0 C8 -7 20 -3 17 8 L84 72 C96 67 106 78 97 88 C104 98 92 108 84 97 L15 31 C4 37 -7 27 2 19 C-8 11 -6 2 0 0 Z"/>
  <path class="hatch" d="M24 22 L30 18 M34 32 L40 28 M44 42 L50 38 M54 52 L60 48 M64 62 L70 58"/>`;

// A partial spine with ribs curving to the right, like an atlas plate cut by the page edge.
function ribcage() {
  let d = '', hatch = '';
  for (let i = 0; i < 11; i++) {
    const y = 20 + i * 30;
    d += `M30 ${y} h20 v18 h-20 Z `;                                       // vertebra
    d += `M50 ${y + 8} C100 ${y - 14} 165 ${y - 2} ${178 - i * 2} ${y + 34 + i * 2} `;   // rib
    d += `M50 ${y + 14} C96 ${y - 4} 156 ${y + 6} ${168 - i * 2} ${y + 40 + i * 2} `;   // its inner edge
    hatch += `M${110 - i} ${y + 4} l6 -5 M${130 - i} ${y + 9} l6 -5 `;
  }
  return `<path d="${d}"/><path class="hatch" d="${hatch}"/>`;
}

function backdropSVG() {
  const w = innerWidth, h = innerHeight, s = Math.min(1, Math.max(0.5, w / 1300));
  const geo = [], f = (n) => n.toFixed(0);
  const circles = (cx, cy, rs) => rs.map((r) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * s)}"/>`).join('');
  const cross = (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="5"/><path d="M${f(x - 16)} ${f(y)} H${f(x + 16)} M${f(x)} ${f(y - 16)} V${f(y + 16)}"/>`;

  const A = [w * 0.8, h * 0.32];
  geo.push(circles(...A, [180, 280]), cross(...A));
  // ruler ticks along the top and left edges (major tick every 5 grid cells)
  let t = '';
  for (let x = 0; x <= w; x += 26) t += `M${x} 0 V${x % 130 === 0 ? 12 : 6} `;
  for (let y = 0; y <= h; y += 26) t += `M0 ${y} H${y % 130 === 0 ? 12 : 6} `;
  geo.push(`<path d="${t}"/>`);

  // faint sepia engravings hugging the edges (never centred behind content)
  const ink = [
    `<g transform="translate(${f(w - 150 * s)} ${f(h - 230 * s)}) scale(${(0.9 * s).toFixed(3)})">${HEART}</g>`,
    `<g transform="translate(${f(-34 * s)} ${f(h * 0.16)}) scale(${(0.95 * s).toFixed(3)})">${ribcage()}</g>`,
    `<g transform="translate(${f(26 * s)} ${f(h - 120 * s)}) scale(${(0.8 * s).toFixed(3)}) rotate(-24)">${FEMUR}</g>`,
  ];
  return `<svg class="backdrop" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">
    <g class="geo">${geo.join('')}</g><g class="ink">${ink.join('')}</g></svg>`;
}

function setupBackdrop() {
  const draw = () => {
    const old = document.querySelector('.backdrop');
    const html = backdropSVG();
    if (old) old.outerHTML = html; else document.body.insertAdjacentHTML('afterbegin', html);
  };
  draw();
  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 150); });
}

// ---------- Shared pieces ----------
const resumeBtn = (d, cls) => (d.profile.resume ? link(d.profile.resume, d.labels.resume, `btn ${cls} resume-link`) : '');
const primaryLinks = (d, cls) => (d.profile.links || []).filter((l) => l.primary).map((l) => link(l.url, l.label, cls)).join('');

function projectLinks(d, p) {
  const gh = (d.profile.links || []).find((l) => l.label.toLowerCase() === 'github');
  return [
    p.code ? link(p.code, `${d.labels.code} ↗`) : p.repo && gh ? link(`${gh.url.replace(/\/$/, '')}/${p.repo}`, `${d.labels.code} ↗`) : '',
    p.link ? link(p.link, `${p.linkLabel || d.labels.link} ↗`) : '',
  ].filter(Boolean).join('');
}

// Technical figure for a project: a labelled flow or a bar comparison (drawn to scale).
function figure(f, num) {
  let body = '';
  if (f.type === 'flow') {
    body = `<ol class="flow">${(f.steps || []).map((s, i) => `
      <li><span class="k">${String.fromCharCode(65 + i)}</span><span class="lbl">${esc(s.label)}</span>${s.note ? `<span class="fn">${esc(s.note)}</span>` : ''}</li>`).join('')}</ol>`;
  } else if (f.type === 'bars') {
    const max = f.max || Math.max(...f.bars.map((b) => b.value)); // optional fixed scale, e.g. out of 300
    body = `<ul class="bars">${f.bars.map((b) => `
      <li><span class="lbl">${esc(b.label)}</span>
        <span class="track"><i style="width:${Math.max(0.6, (b.value / max) * 100).toFixed(2)}%"></i></span>
        <span class="val">${esc(b.value)} ${esc(f.unit || '')}</span></li>`).join('')}</ul>`;
  }
  return `<figure class="plate fig"><div class="fig-body">${body}</div>
    <figcaption><span class="fig-no">Fig. ${num}</span> ${esc(f.caption)}</figcaption></figure>`;
}

// ---------- Hero (Plate I) ----------
function renderHero(d) {
  const p = d.profile, L = d.labels, N = d.notes || {};
  return `
  <div class="hero-grid">
    <div class="hero-text">
      <p class="kicker">${esc(L.plate)} I · ${esc(L.concept)}</p>
      <h1>${esc(p.name)}</h1>
      <ul class="roles">${(p.roles || []).map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      ${p.intro ? `<p class="intro">${esc(p.intro)}</p>` : ''}
      ${p.status ? `<p class="status">${esc(p.status)}</p>` : ''}
      ${note(N.heroLeft, 'hook', 'sage', 'hn-m')}
      <div class="cta">
        ${link('#work', L.explore, 'btn primary')}
        ${resumeBtn(d, '')}
        ${primaryLinks(d, 'btn ghost')}
      </div>
      <div class="cta-notes">${note(N.hero, 'swoop', 'pink', 'hn-hero')}</div>
      ${p.photo ? `<div class="hero-print-m">${note(N.offscreen, 'hook', 'blue', 'hn-me2')}<div class="hp-row">
        <figure class="print"><img src="${safeUrl(p.photo)}" alt="${esc(L.photoAlt || p.name)}" width="150" height="185" loading="lazy">${L.photoCaption ? `<figcaption>${esc(L.photoCaption)}</figcaption>` : ''}</figure></div></div>` : ''}
    </div>
    ${note(N.atlas, 'long', 'pink', 'hn-side hn-atlas')}
    ${note(N.heroLeft, 'long', 'sage', 'hn-side hn-left')}
    ${note(N.offscreen, 'hook', 'blue', 'hn-side hn-off')}
    ${p.photo ? `<figure class="print hero-photo"><img src="${safeUrl(p.photo)}" alt="${esc(L.photoAlt || p.name)}" width="130" height="160">${L.photoCaption ? `<figcaption>${esc(L.photoCaption)}</figcaption>` : ''}</figure>` : ''}
  </div>`;
}

// Plate number of a section as a figure prefix: Plate I is the hero, so the first section is 2.
const plateNo = (d, id) => (d.sections || []).findIndex((s) => s.id === id) + 2;

// A dated record (job or degree): first two bullets shown, the rest and any coursework under "More".
function record(d, list = []) {
  const L = d.labels;
  const items = list.map((t) => {
    const b = t.bullets || [];
    const extra = bullets(b.slice(2)) + (t.coursework?.length ? `<p class="course"><span>${esc(L.coursework)}</span> ${t.coursework.map(esc).join(' · ')}</p>` : '');
    return `
      <li class="tl-item t-${slug(t.type)}">
        <p class="tl-date">${esc(t.dates)}</p>
        <div class="tl-body">
          ${note(t.note, 'long', 'blue', 'hn-item hn-extra')}
          <p class="kicker">${esc(t.type)}</p>
          <h3>${esc(t.title)}</h3>
          <p class="meta">${meta(t.org, t.location)}</p>
          ${bullets(b.slice(0, 2))}
          ${fold(L.more, extra)}
          ${stack(t.tags)}
        </div>
      </li>`;
  }).join('');
  return items ? `<ol class="tl">${items}</ol>` : '';
}

// ---------- Research doodles (decorative): ink sketches that overlap the notes ----------
const doodle = (name, vb, inner) => `<svg class="doodle d-${name}" viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
const DOODLES = {
  // a small neuron, drawn like the old anatomy plates
  neuron: doodle('neuron', '0 0 140 110', `
    <path d="M33 50 C24 42 18 34 8 30 M20 38 C16 30 18 22 14 14 M34 62 C26 72 16 76 6 80 M18 74 C14 82 16 90 10 98 M44 47 C46 36 42 26 46 14 M45 30 C52 24 56 18 62 16 M38 64 C40 76 36 86 40 100"/>
    <path d="M49 57 C70 60 92 56 118 60"/>
    <ellipse cx="66" cy="59" rx="7" ry="3"/><ellipse cx="84" cy="58" rx="7" ry="3"/><ellipse cx="102" cy="59" rx="7" ry="3"/>
    <path d="M118 60 C124 54 128 50 134 48 M118 60 C125 62 130 66 136 70 M118 60 C126 60 130 58 138 58"/>
    <circle class="fill" cx="40" cy="55" r="9"/>`),
  // a paperclip over the top edge
  clip: doodle('clip', '0 0 40 100', '<path d="M14 30 V78 a10 10 0 0 0 20 0 V18 a14 14 0 0 0 -28 0 V70"/>'),
  // a lightbulb with rays
  bulb: doodle('bulb', '0 0 70 92', `
    <path d="M35 10 C18 10 10 24 12 36 C14 48 24 52 25 64 H45 C46 52 56 48 58 36 C60 24 52 10 35 10Z"/>
    <path d="M26 70 H44 M27 76 H43 M31 82 H39 M30 64 C30 54 33 46 35 40 C37 46 40 54 40 64"/>
    <path class="ray" d="M35 0 V4 M10 13 l4 4 M60 13 l-4 4 M1 38 h5 M64 38 h5"/>`),
  // a pencil resting across a corner, outline only
  pencil: doodle('pencil', '0 0 180 30', `
    <path d="M30 8 L1 15 L30 22 M10 13 L10 17 M30 8 H152 V22 H30 Z M30 12.5 H152 M30 17.5 H152 M152 7 H161 V23 H152 M161 7 H173 C177 7 177 23 173 23 H161"/>`),
  // a faint coffee ring
  coffee: doodle('coffee', '0 0 120 120', `
    <circle class="ring" cx="60" cy="60" r="44"/><circle class="ring thin" cx="62" cy="58" r="39"/>
    <path class="ring thin" d="M98 82 C104 88 108 92 106 98"/>`),
  // a hand-drawn asterisk
  star: doodle('star', '0 0 60 60', '<path d="M30 6 C31 20 30 36 29 54 M8 18 C22 25 38 34 52 42 M52 16 C38 25 22 34 9 43"/>'),
};
// a graduation cap
DOODLES.cap = doodle('cap', '0 0 90 62', '<path d="M45 6 L86 22 L45 38 L4 22 Z M20 28 V44 C30 53 60 53 70 44 V28 M86 22 V42 M86 42 l-3 9 M86 42 l3 9"/>');
// a paper plane with a dotted trail
DOODLES.plane = doodle('plane', '0 0 120 70', '<path d="M34 34 L116 6 L90 58 L74 40 Z M116 6 L74 40 M74 40 L70 56 L82 46"/><path class="trail" d="M30 38 C18 44 10 54 2 66"/>');
// One small ink sketch per section, in the section header.
const SECTION_DOODLE = { anatomy: 'neuron', work: 'pencil', experience: 'clip', education: 'cap', research: 'bulb', about: 'coffee', contact: 'plane' };

// Email addresses from the profile: the "emails" list if present, else the single "email".
const emails = (p) => (p.emails && p.emails.length ? p.emails : p.email ? [p.email] : []);

// ---------- Section renderers ----------
const render = {
  // Every project as the same blueprint drawing sheet: name, description, key result, stack,
  // optional details, and a CAD-style title block. No project is highlighted over another.
  work: (d) => {
    const L = d.labels, all = d.projects || [], P = plateNo(d, 'work');
    const spec = (label, v) => (v && v.length ? `<dt>${esc(label)}</dt><dd>${Array.isArray(v) ? bullets(v) : esc(v)}</dd>` : '');
    const sheets = all.map((p, i) => {
      const no = `${P}.${String(i + 1).padStart(2, '0')}`;
      const res = p.results || [];
      const more = spec(L.problem, p.problem) + spec(L.contribution, p.contribution);
      // full write-up for the popup: description, every result, problem/contribution, figure, stack and links
      const full = `${p.summary || p.description ? `<p class="dlg-desc">${esc(p.summary || p.description)}</p>` : ''}
        ${res.length ? `<div class="dwg-key"><span>${esc(res.length > 1 ? `${L.keyResult}s` : L.keyResult)}</span>${bullets(res)}</div>` : ''}
        ${more ? `<dl class="specs">${more}</dl>` : ''}${p.figure ? figure(p.figure, no) : ''}
        ${stack(p.tags)}${projectLinks(d, p) ? `<p class="links">${projectLinks(d, p)}</p>` : ''}`;
      const proj = meta(p.context, p.team);
      return `
      <article class="dwg is-clickable" id="p-${slug(p.name)}" style="--tilt:${[-0.6, 0.5, -0.3, 0.6, -0.5, 0.3][i % 6]}deg">
        <span class="tape-strip" aria-hidden="true"></span>
        <p class="dwg-dim"><span>DWG ${esc(no)}${p.dates ? ` · ${esc(p.dates)}` : ''}</span>${p.status ? `<span class="dwg-status">${esc(p.status)}</span>` : ''}</p>
        ${note(p.note, 'hook', ['pink', 'sage', 'blue'][i % 3], 'hn-dwg')}
        <h3>${esc(p.name)}</h3>
        ${proj ? `<p class="dwg-proj">${proj}</p>` : ''}
        ${p.summary || p.description ? `<p class="dwg-desc">${esc(p.summary || p.description)}</p>` : ''}
        ${res.length ? `<p class="dwg-key"><span>${esc(L.keyResult)}</span>${esc(res[0])}</p>` : ''}
        ${stack(p.tags)}
        <button type="button" class="dwg-more" aria-haspopup="dialog">+ ${esc(more || p.figure ? L.details : (L.viewDetails || 'View details'))}</button>
        <template>${full}</template>
        <p class="links">${projectLinks(d, p)}</p>
      </article>`;
    }).join('');
    return sheets ? `<div class="sheets">${sheets}</div>` : '';
  },

  // Skills as a toolkit: one bold row per system (C1–C7) with its tools as pastel tags.
  anatomy: (d) => `<div class="kit-wrap">${note((d.notes || {}).focus, 'long', 'pink', 'hn-focus hn-extra')}<ol class="kit">${(d.skills || []).map((s, i) => `
    <li class="kit-row">
      <span class="kit-n">C${i + 1}</span>
      <div class="kit-head"><h3>${esc(s.group)}</h3><p class="meta">${(s.items || []).length} ${(s.items || []).length === 1 ? 'tool' : 'tools'}</p></div>
      <ul class="kit-tags tint-${i % 4}">${(s.items || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    </li>`).join('')}</ol></div>`,

  // Work history and education share one record layout; certificates follow education.
  experience: (d) => record(d, d.experience),
  education: (d) => {
    const certs = (d.certificates || []).map((c) =>
      `<li>${c.link ? link(c.link, c.name) : esc(c.name)} <span class="meta">${esc(c.issuer)}</span></li>`).join('');
    return record(d, d.education) + (certs ? `<h3 class="appendix-title">${esc(d.labels.certificates)}</h3><ul class="certs">${certs}</ul>` : '');
  },

  // Research as taped notebook pages (same paper and tape as the About print),
  // each with a small gauge showing how far along the idea is.
  research: (d) => {
    const stage = (st) => (/idea/i.test(st) ? 0 : /current|progress/i.test(st) ? 1 : 2);
    const TILT = [-1.2, 0.9, -0.6, 1.1, -0.9, 0.7];
    return `
    <div class="field">
      <ol class="pages">${(d.research || []).map((r, i) => {
        const k = stage(r.status);
        return `
        <li class="page" style="--tilt:${TILT[i % TILT.length]}deg">
          ${note(r.note, 'long', 'sage', 'hn-item hn-extra')}
          <p class="page-no">${plateNo(d, 'research')}.${i + 1}</p>
          <p class="kicker">${esc(r.status)}</p>
          <h3>${esc(r.title)}</h3>
          <p class="page-text">${esc(r.text)}</p>
          <p class="gauge" aria-label="Stage: ${['idea', 'building', 'done'][k]}">${['Idea', 'Building', 'Done'].map((t, j) => `<span class="${j === k ? 'on' : j < k ? 'past' : ''}">${t}</span>`).join('')}</p>
          ${r.link ? `<p class="links">${link(r.link, 'Read ↗')}</p>` : ''}
        </li>`;
      }).join('')}</ol>
    </div>`;
  },

  // About: photo print + a short intro with labelled notes; the motto and sketch as a taped notebook page below.
  about: (d) => {
    const a = d.about || {}, ph = d.aboutPhoto, m = d.motto;
    return `
    <div class="about${ph ? ' with-photos' : ''}">
      ${ph ? `<figure class="print"><img src="${safeUrl(ph.src)}" alt="${esc(ph.alt || '')}" width="190" height="240" loading="lazy">
        ${ph.caption ? `<figcaption>${esc(ph.caption)}</figcaption>` : ''}</figure>` : ''}
      <div class="about-body">
        ${a.lead ? `<p class="about-lead">${esc(a.lead)}</p>` : ''}
        ${(a.items || []).length ? `<dl class="about-facts">${a.items.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.text)}</dd></div>`).join('')}</dl>` : ''}
      </div>
    </div>
    ${m ? `<figure class="motto">
      <blockquote>${(m.lines || []).map((l) => `<p>${esc(l)}</p>`).join('')}</blockquote>
      ${mottoSVG()}
      ${m.caption ? `<figcaption><span class="fig-no">Fig. ${plateNo(d, 'about')}.1</span> ${esc(m.caption)}</figcaption>` : ''}
    </figure>` : ''}`;
  },

  contact: (d) => {
    const p = d.profile, L = d.labels;
    return `
      <div class="contact">
        <p class="contact-title">${esc(L.contactTitle)}</p>
        ${L.contactMessage ? `<p class="contact-msg">${esc(L.contactMessage)}</p>` : ''}
        ${emails(p).length ? `<p class="email-row">${emails(p).map((e) => link('mailto:' + e, e, 'email')).join('<span class="email-sep" aria-hidden="true">or</span>')}
          ${note((d.notes || {}).contact, 'long', 'pink', 'hn-contact')}</p>` : ''}
        <div class="cta">${primaryLinks(d, 'btn ghost')}${resumeBtn(d, '')}</div>
      </div>`;
  },
};

// Which handwritten note sits beside which section heading.
const SECTION_NOTES = { work: ['work', 'hook', 'pink'], anatomy: ['anatomy', 'swoop', 'blue'], research: ['research', 'swoop', 'sage'], about: ['about', 'hook', 'blue'] };

// ---------- Interactions ----------

// Nav: a soft shadow appears once the page has scrolled.
function setupNavShadow() {
  const bar = document.querySelector('.topbar');
  const update = () => bar.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', update, { passive: true });
  update();
}

// Project details open in a popup over the page, so the cards never change size.
function setupSheetDialog() {
  const dlg = document.createElement('dialog');
  dlg.className = 'dlg';
  document.body.appendChild(dlg);
  let opener = null;
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.dwg');
    if (!card || dlg.contains(card)) return;
    // links and other controls inside the sheet keep their own behaviour
    if (e.target.closest('a, summary') || (e.target.closest('button') && !e.target.closest('.dwg-more'))) return;
    if (getSelection().toString()) return; // selecting text is not a click
    const btn = card.querySelector('.dwg-more');
    opener = btn;
    dlg.innerHTML = `<div class="dlg-head"><p class="dwg-dim"><span>${esc(card.querySelector('.dwg-dim span').textContent)}</span></p>
      <h3>${esc(card.querySelector('h3').textContent)}</h3>
      <button type="button" class="dlg-x" aria-label="Close">×</button></div><div class="dlg-body"></div>`;
    dlg.querySelector('.dlg-body').append(card.querySelector('template').content.cloneNode(true));
    dlg.setAttribute('aria-label', card.querySelector('h3').textContent);
    // stop the page behind from scrolling (keep the scrollbar's width so nothing shifts)
    const gap = innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--scrollbar-gap', `${gap}px`);
    document.documentElement.classList.add('dlg-open');
    dlg.showModal();
  });
  // unlock page scrolling and return focus to the sheet's button
  const unlock = () => {
    if (!document.documentElement.classList.contains('dlg-open')) return;
    document.documentElement.classList.remove('dlg-open');
    if (opener) opener.focus({ preventScroll: true });
  };
  // close on × or a click on the dimmed backdrop; Esc closes natively and fires "close"
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.dlg-x')) { dlg.close(); unlock(); } });
  dlg.addEventListener('cancel', unlock);
  dlg.addEventListener('close', unlock);
}

// Mobile menu: the "Index" button opens and closes the list of sections.
function setupMenu() {
  const btn = document.getElementById('menu-btn'), list = document.getElementById('nav-links');
  const set = (open) => { btn.setAttribute('aria-expanded', String(open)); list.classList.toggle('open', open); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  list.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

// Highlight the nav link of the section in the middle of the screen (updates as you scroll).
function setupActiveNav() {
  const links = [...document.querySelectorAll('#nav-links a')];
  const secs = links.map((a) => document.querySelector(a.hash)).filter(Boolean);
  if (!secs.length) return;
  const update = () => {
    const mid = innerHeight * 0.45;
    let cur = null;
    secs.forEach((s) => { if (s.getBoundingClientRect().top <= mid) cur = s; });
    links.forEach((a) => (cur && a.hash === '#' + cur.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

// Section content rises gently into view as you scroll (never fully hidden; the hero is left alone).
// Anything already on screen shows at once. Skipped when reduced motion is on.
function setupReveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sel = '.sec .sec-head, .sec .kit-row, .sec .dwg, .sec .tl-item, .sec .page, .sec .motto, .sec .certs li, .sec .contact';
  let pending = [...document.querySelectorAll(sel)];
  // stagger siblings a little
  pending.forEach((el) => { const i = [...el.parentElement.children].indexOf(el); el.style.setProperty('--stagger', `${Math.min(i, 6) * 70}ms`); });
  const check = () => {
    const limit = innerHeight * 0.94;
    pending = pending.filter((el) => {
      if (el.getBoundingClientRect().top < limit) { el.classList.add('in'); return false; }
      return true;
    });
    if (!pending.length) { removeEventListener('scroll', check); removeEventListener('resize', check); }
  };
  document.documentElement.classList.add('js-reveal');
  check();
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
}

// Light / dark toggle in the nav. Remembers the choice; until then it follows the system setting.
function setupTheme() {
  const btn = document.getElementById('theme-btn'), root = document.documentElement;
  if (!btn) return;
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>';
  const show = () => {
    const dark = root.dataset.theme === 'dark';
    btn.innerHTML = dark ? SUN : MOON;
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.title = dark ? 'Light mode' : 'Dark mode';
  };
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* private mode */ }
    show();
  });
  // follow system changes until the visitor picks one
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    try { if (localStorage.getItem('theme')) return; } catch (err) { /* ignore */ }
    root.dataset.theme = e.matches ? 'dark' : 'light';
    show();
  });
  show();
}

// ---------- Build the page ----------
function build(d) {
  d.labels = d.labels || {};
  const p = d.profile || (d.profile = {}), L = d.labels, N = d.notes || {};

  document.title = [p.name, L.concept].filter(Boolean).join(' · ');
  document.querySelector('meta[name="description"]').content = [p.tagline, p.status].filter(Boolean).join(' ');
  document.getElementById('brand').innerHTML = logoSVG('logo-nav') + esc(p.name || '');
  document.getElementById('skip').textContent = L.skip || 'Skip to content';
  document.getElementById('menu-btn').textContent = L.menu || 'Index';
  document.getElementById('top').innerHTML = renderHero(d);
  document.getElementById('nav-cta').innerHTML = resumeBtn(d, 'small');

  let nav = '', html = '';
  (d.sections || []).forEach((s, i) => {
    const body = render[s.id] ? render[s.id](d) : '';
    if (!body.trim()) return; // empty sections (and their nav links) are skipped
    const sn = SECTION_NOTES[s.id];
    html += `
    <section id="${esc(s.id)}" class="sec" aria-labelledby="h-${esc(s.id)}">
      <div class="wrap">
        <header class="sec-head">
          <p class="sec-num">${esc(s.num || '')}</p>
          <div><h2 id="h-${esc(s.id)}">${esc(s.title)}</h2>${s.caption ? `<p class="sec-cap">${esc(s.caption)}</p>` : ''}</div>
          ${sn ? note(N[sn[0]], sn[1], sn[2], 'hn-head') : ''}
          ${SECTION_DOODLE[s.id] ? `<span class="sec-doodle sd-${esc(s.id)}">${DOODLES[SECTION_DOODLE[s.id]]}</span>` : ''}
        </header>
        ${body}
      </div>
    </section>`;
    nav += `<li><a href="#${esc(s.id)}">${s.num ? `<span class="nn">${esc(s.num)}</span>` : ''}${esc(s.nav || s.title)}</a></li>`;
  });
  document.getElementById('sections').innerHTML = html;
  document.getElementById('nav-links').innerHTML = nav;

  // Footer: name, tagline, every profile link + email, back to top, copyright
  const all = [...(p.links || []).map((l) => link(l.url, l.label)), ...emails(p).map((e) => link('mailto:' + e, e))].filter(Boolean);
  document.getElementById('footer').innerHTML = `
    ${logoSVG('logo-foot')}
    <p class="f-name">${esc(p.name)}</p>
    ${p.tagline ? `<p class="f-tag">${esc(p.tagline)}</p>` : ''}
    ${all.length ? `<p class="f-links">${all.join('')}</p>` : ''}
    <p class="f-meta"><a href="#top">${esc(L.top || 'Back to top')}</a><span>© ${new Date().getFullYear()} ${esc(p.name)}</span></p>`;

  setupBackdrop();
  document.querySelectorAll('.avatar, .print img').forEach((img) => { img.onerror = () => (img.closest('figure') || img).remove(); });
  setupMenu();
  setupSheetDialog();
  setupNavShadow();
  setupTheme();
  setupActiveNav();
  setupReveal();

  // Hide résumé buttons if the file is missing
  if (p.resume) {
    fetch(p.resume, { method: 'HEAD' })
      .then((r) => { if (!r.ok) throw 0; })
      .catch(() => document.querySelectorAll('.resume-link').forEach((el) => el.remove()));
  }
}

fetch('data.json')
  .then((r) => r.json())
  .then(build)
  .catch((err) => {
    console.error(err);
    document.getElementById('top').innerHTML =
      '<p>Could not load data.json. If you opened this file directly, run a local server, e.g. <code>python3 -m http.server</code>.</p>';
  });
