// Generates the "Madhu" wordmark, the M&M wax seal (one pair per colour direction)
// and the colour-direction comparison page. Run: npm run brand
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ot from 'opentype.js';

const opentype = ot.default ?? ot;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const loadFont = (file) => {
  const b = fs.readFileSync(path.join(root, 'scripts/fonts', file));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const script = loadFont('GreatVibes-Regular.ttf');
const serif = loadFont('Marcellus-Regular.ttf');

const r2 = (n) => Math.round(n * 100) / 100;

export const directions = [
  {
    id: 'royal',
    name: 'Royal maroon & gold',
    mood: 'Traditional Sri Lankan wedding: rich, formal, ceremonial.',
    fonts: { display: 'Cinzel', body: 'EB Garamond', displayCss: "'Cinzel', serif", bodyCss: "'EB Garamond', serif", quoteCss: "'EB Garamond', serif", displayUpper: true },
    colors: {
      surface: '#FBF7F0', 'surface-alt': '#F3EADB', ink: '#3A1A20', 'ink-muted': '#6E5559',
      primary: '#6B1E2E', 'on-primary': '#FBF7F0', accent: '#C9A96E', 'accent-ink': '#8A6A2E',
      border: '#E4D5BC', wax: '#7A2232', 'wax-dark': '#4E1420', 'wax-light': '#A3404F', 'seal-letter': '#EBD5A2',
    },
  },
  {
    id: 'honey',
    name: 'Honey & blush',
    mood: 'Soft and romantic; the gold literally plays on "Madhu" meaning honey.',
    fonts: { display: 'Cormorant Garamond', body: 'Jost', displayCss: "'Cormorant Garamond', serif", bodyCss: "'Jost', sans-serif", quoteCss: "'Cormorant Garamond', serif", displayUpper: false },
    colors: {
      surface: '#FFF8EE', 'surface-alt': '#F8EAD8', ink: '#3D2B1F', 'ink-muted': '#6F5A4B',
      primary: '#7A4E1D', 'on-primary': '#FFF8EE', accent: '#D4A24C', 'accent-ink': '#8F6420',
      border: '#EEDCC4', blush: '#C98B8B', 'blush-soft': '#F4DEDA',
      wax: '#B5706F', 'wax-dark': '#7E4646', 'wax-light': '#D49896', 'seal-letter': '#FCEBD6',
    },
  },
  {
    id: 'sage',
    name: 'Sage garden',
    mood: 'Modern, fresh and calm; a garden wedding feel.',
    fonts: { display: 'Playfair Display', body: 'DM Sans', displayCss: "'Playfair Display', serif", bodyCss: "'DM Sans', sans-serif", quoteCss: "'Playfair Display', serif", displayUpper: false },
    colors: {
      surface: '#FAF8F3', 'surface-alt': '#EEF1E8', ink: '#2E3A2C', 'ink-muted': '#5C6858',
      primary: '#4F6444', 'on-primary': '#FAF8F3', accent: '#B8995A', 'accent-ink': '#806733',
      border: '#DCE2D3', sage: '#9CAF88',
      wax: '#6F8463', 'wax-dark': '#475740', 'wax-light': '#93A787', 'seal-letter': '#F3EBD3',
    },
  },
];

// ---------- colour maths ----------
const lum = (hex) => {
  const c = hex.replace('#', '').match(/../g).map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrast = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// ---------- glyph helpers ----------
const unionBox = (boxes) => boxes.reduce((u, b) => ({
  x1: Math.min(u.x1, b.x1), y1: Math.min(u.y1, b.y1), x2: Math.max(u.x2, b.x2), y2: Math.max(u.y2, b.y2),
}), { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity });

function tracked(font, text, x, y, size, trackingEm = 0) {
  const glyphs = font.stringToGlyphs(text);
  const k = size / font.unitsPerEm;
  let cx = x;
  const paths = [];
  glyphs.forEach((g, i) => {
    paths.push(g.getPath(cx, y, size));
    let adv = g.advanceWidth * k;
    if (i < glyphs.length - 1) adv += font.getKerningValue(g, glyphs[i + 1]) * k + trackingEm * size;
    cx += adv;
  });
  return { d: paths.map((p) => p.toPathData(2)).join(''), width: cx - x, box: unionBox(paths.map((p) => p.getBoundingBox())) };
}

const capHeight = (font, size) => -font.charToGlyph('H').getPath(0, 0, size).getBoundingBox().y1;

const dropPath = (cx, cy, s) => {
  // teardrop pointing up, (cx,cy) = centre of the round part
  const t = cy - s * 1.9;
  return `M${r2(cx)} ${r2(t)}C${r2(cx + s * 0.35)} ${r2(cy - s * 1.2)} ${r2(cx + s)} ${r2(cy - s * 0.6)} ${r2(cx + s)} ${r2(cy)}`
    + `A${r2(s)} ${r2(s)} 0 0 1 ${r2(cx - s)} ${r2(cy)}C${r2(cx - s)} ${r2(cy - s * 0.6)} ${r2(cx - s * 0.35)} ${r2(cy - s * 1.2)} ${r2(cx)} ${r2(t)}Z`;
};

// ---------- wordmark ----------
function buildLogo(c) {
  const S = 160;
  const madhu = script.getPath('Madhu', 0, 0, S);
  const mb = madhu.getBoundingBox();
  const xh = -script.charToGlyph('a').getPath(0, 0, S).getBoundingBox().y1;

  const E = 25;
  const cap = capHeight(serif, E);
  const forkX = mb.x2 + 18;
  const forkY = -xh * 0.6;
  const textX = forkX + 54;
  const topBase = forkY - 15;
  const botBase = forkY + 15 + cap;

  const sanka = tracked(serif, 'SANKA', textX, topBase, E, 0.24);
  const madhavi = tracked(serif, 'MADHAVI', textX, botBase, E, 0.24);

  const topMid = topBase - cap / 2;
  const botMid = botBase - cap / 2;
  const fork = `M${r2(forkX)} ${r2(forkY)}C${r2(forkX + 16)} ${r2(forkY)} ${r2(textX - 30)} ${r2(topMid)} ${r2(textX - 9)} ${r2(topMid)}`
    + `M${r2(forkX)} ${r2(forkY)}C${r2(forkX + 16)} ${r2(forkY)} ${r2(textX - 30)} ${r2(botMid)} ${r2(textX - 9)} ${r2(botMid)}`;
  const drop = dropPath(forkX - 1, forkY + 3, 5.4);

  const box = unionBox([mb, sanka.box, madhavi.box, { x1: forkX - 6, y1: forkY - 10, x2: forkX, y2: forkY + 8 }]);
  const pad = 14;
  const vb = [box.x1 - pad, box.y1 - pad, box.x2 - box.x1 + pad * 2, box.y2 - box.y1 + pad * 2].map(r2);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" role="img" aria-labelledby="t">
  <title id="t">Madhu — Madhusanka &amp; Madhumadhavi</title>
  <path class="logo-script" fill="${c.primary}" d="${madhu.toPathData(2)}"/>
  <path class="logo-fork" fill="none" stroke="${c.accent}" stroke-width="1.6" stroke-linecap="round" d="${fork}"/>
  <path class="logo-drop" fill="${c.accent}" d="${drop}"/>
  <path class="logo-ending logo-ending-groom" fill="${c['ink-muted']}" d="${sanka.d}"/>
  <path class="logo-ending logo-ending-bride" fill="${c['ink-muted']}" d="${madhavi.d}"/>
</svg>`;
  return svg;
}

// ---------- wax seal ----------
function sealEdge(cx, cy, r) {
  const N = 90;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = r + 3.2 * Math.sin(5 * a + 0.4) + 2.1 * Math.sin(11 * a + 1.3) + 1.4 * Math.sin(19 * a + 2.1) + 0.9 * Math.sin(31 * a);
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r2(c1[0])} ${r2(c1[1])} ${r2(c2[0])} ${r2(c2[1])} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d + 'Z';
}

function arcText(text, cx, cy, radius, size, trackingEm, top) {
  const glyphs = serif.stringToGlyphs(text);
  const k = size / serif.unitsPerEm;
  const advs = glyphs.map((g) => g.advanceWidth * k + trackingEm * size);
  const total = advs.reduce((a, b) => a + b, 0) - trackingEm * size;
  const span = total / radius;
  const cap = capHeight(serif, size);
  let cum = 0;
  return glyphs.map((g, i) => {
    const a = g.advanceWidth * k;
    let theta, rot, rad;
    if (top) {
      theta = -Math.PI / 2 - span / 2 + (cum + a / 2) / radius;
      rot = theta + Math.PI / 2;
      rad = radius;
    } else {
      theta = Math.PI / 2 + span / 2 - (cum + a / 2) / radius;
      rot = theta - Math.PI / 2;
      rad = radius + cap;
    }
    cum += advs[i];
    const x = cx + rad * Math.cos(theta), y = cy + rad * Math.sin(theta);
    const d = g.getPath(-a / 2, 0, size).toPathData(2);
    return d ? `<path transform="translate(${r2(x)} ${r2(y)}) rotate(${r2((rot * 180) / Math.PI)})" d="${d}"/>` : '';
  }).join('');
}

function buildSeal(c, id) {
  const cx = 120, cy = 120;
  const mono = script.getPath('M&M', 0, 0, 100);
  const b = mono.getBoundingBox();
  const s = Math.min(132 / (b.x2 - b.x1), 92 / (b.y2 - b.y1));
  const tx = cx - ((b.x1 + b.x2) / 2) * s, ty = cy + 2 - ((b.y1 + b.y2) / 2) * s;
  const monoT = `translate(${r2(tx)} ${r2(ty)}) scale(${r2(s * 1000) / 1000})`;
  const md = mono.toPathData(2);
  const ring = 80;
  const topTxt = arcText('MADHUSANKA', cx, cy, ring + 5, 10.5, 0.28, true);
  const botTxt = arcText('MADHUMADHAVI', cx, cy, ring + 5, 10.5, 0.28, false);
  const dotL = dropPath(cx - ring - 9, cy + 1.5, 2.2);
  const dotR = dropPath(cx + ring + 9, cy + 1.5, 2.2);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-labelledby="t">
  <title id="t">M &amp; M wax seal — Madhusanka &amp; Madhumadhavi</title>
  <defs>
    <radialGradient id="wax-${id}" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="${c['wax-light']}"/>
      <stop offset=".55" stop-color="${c.wax}"/>
      <stop offset="1" stop-color="${c['wax-dark']}"/>
    </radialGradient>
    <radialGradient id="well-${id}" cx="50%" cy="45%" r="60%">
      <stop offset="0" stop-color="${c.wax}"/>
      <stop offset="1" stop-color="${c['wax-dark']}" stop-opacity=".9"/>
    </radialGradient>
  </defs>
  <path class="seal-wax" fill="url(#wax-${id})" d="${sealEdge(cx, cy, 108)}"/>
  <circle cx="${cx}" cy="${cy}" r="${ring + 16}" fill="none" stroke="${c['wax-dark']}" stroke-opacity=".35" stroke-width="1"/>
  <circle class="seal-well" cx="${cx}" cy="${cy}" r="${ring - 2}" fill="url(#well-${id})"/>
  <circle cx="${cx}" cy="${cy}" r="${ring}" fill="none" stroke="${c['seal-letter']}" stroke-opacity=".75" stroke-width="1.2"/>
  <g class="seal-ring-text" fill="${c['seal-letter']}" fill-opacity=".9">${topTxt}${botTxt}</g>
  <path fill="${c['seal-letter']}" fill-opacity=".9" d="${dotL}${dotR}"/>
  <g class="seal-monogram">
    <path transform="translate(1.6 2) ${monoT}" fill="${c['wax-dark']}" fill-opacity=".7" d="${md}"/>
    <path transform="translate(-.7 -.7) ${monoT}" fill="#fff" fill-opacity=".25" d="${md}"/>
    <path transform="${monoT}" fill="${c['seal-letter']}" d="${md}"/>
  </g>
</svg>`;
}

// ---------- comparison page ----------
const badge = (fg, bg) => {
  const r = contrast(fg, bg);
  const level = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'decor only';
  return `<span class="badge ${r >= 4.5 ? 'ok' : r >= 3 ? 'mid' : 'low'}">${r.toFixed(1)}:1 · ${level}</span>`;
};

function card(d, logo, seal) {
  const c = d.colors;
  const roles = [
    ['surface', 'Page background'], ['surface-alt', 'Cards & bands'], ['ink', 'Body text'], ['primary', 'Logo, headings, buttons'],
    ['accent', 'Gold lines & ornaments'], ['accent-ink', 'Gold text'], ['wax', 'Wax seal'],
  ];
  if (c.blush) roles.splice(5, 0, ['blush', 'Blush highlights']);
  if (c.sage) roles.splice(5, 0, ['sage', 'Leaf ornaments']);
  const sw = roles.map(([k, label]) => `<li><button class="sw" data-hex="${c[k]}" style="--c:${c[k]}" title="Copy ${c[k]}"></button>
      <div><b>${label}</b><code>${c[k]}</code>${k === 'surface' || k === 'surface-alt' ? '' : badge(c[k], c.surface)}</div></li>`).join('');
  const hl = d.fonts.displayUpper ? 'text-transform:uppercase;letter-spacing:.14em;font-size:15px' : 'font-size:22px';
  const hero = d.id === 'honey' ? `<div class="reco">Mary's pick</div>` : '';
  return `<article class="dir" style="--surface:${c.surface};--alt:${c['surface-alt']};--ink:${c.ink};--muted:${c['ink-muted']};--primary:${c.primary};--on-primary:${c['on-primary']};--accent:${c.accent};--accent-ink:${c['accent-ink']};--border:${c.border};--soft:${c['blush-soft'] ?? c['surface-alt']};--display:${d.fonts.displayCss};--body:${d.fonts.bodyCss};--quote:${d.fonts.quoteCss}">
  <header class="dir-head">${hero}<h2>${d.name}</h2><p>${d.mood}</p>
    <p class="fonts">Script <b>Great Vibes</b> · Headings <b>${d.fonts.display}</b> · Body <b>${d.fonts.body}</b></p></header>
  <div class="phone">
    <section class="p-hero">
      <div class="logo">${logo}</div>
      <p class="kicker">are getting married</p>
      <p class="date" style="font-family:var(--display);${hl}">Date to be announced · 2027</p>
      <div class="count">${['48 Days', '12 Hours', '30 Mins', '05 Secs'].map((t) => { const [n, l] = t.split(' '); return `<div><b>${n}</b><span>${l}</span></div>`; }).join('')}</div>
    </section>
    <section class="p-story">
      <p class="script">Our Story</p>
      <h3 style="font-family:var(--display);${hl}">Two names, one beginning</h3>
      <p class="body">Madhusanka and Madhumadhavi share more than four letters. "Madhu" means honey, and our story has only grown sweeter with every chapter.</p>
      <div class="btns"><a class="btn">RSVP now</a><a class="btn ghost">Add to calendar</a></div>
    </section>
    <section class="p-wish">
      <div class="wish"><p>"Wishing you a lifetime of love, laughter and honey-sweet days together!"</p><span>— Nimal &amp; family</span></div>
      <div class="seal">${seal}</div>
    </section>
  </div>
  <ul class="swatches">${sw}</ul>
</article>`;
}

function page(cards) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Colour directions — Madhu wedding</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cinzel:wght@400;600&family=EB+Garamond:ital@0;1&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@300;400;500&family=Playfair+Display:ital@0;1&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{font-family:system-ui,sans-serif;background:#efebe6;color:#2b2622;padding:40px 20px 80px}
.intro{max-width:760px;margin:0 auto 36px;text-align:center}
.intro h1{font-family:'Great Vibes',cursive;font-size:56px;font-weight:400}
.intro p{line-height:1.6;color:#5d554e}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:28px;max-width:1240px;margin:0 auto}
.dir{background:var(--surface);color:var(--ink);border-radius:18px;padding:22px;box-shadow:0 20px 50px rgba(60,40,20,.12);position:relative}
.dir-head h2{font-family:var(--display);font-weight:500;font-size:26px;color:var(--primary)}
.dir-head p{font-family:var(--body);font-size:14px;line-height:1.5;color:var(--muted);margin-top:4px}
.dir-head .fonts{font-size:12.5px}
.reco{position:absolute;top:-12px;right:20px;background:var(--primary);color:var(--on-primary);font:500 12px/1 var(--body);padding:7px 12px;border-radius:99px;letter-spacing:.06em;text-transform:uppercase}
.phone{margin:18px 0;border:1px solid var(--border);border-radius:24px;overflow:hidden;background:var(--surface)}
.p-hero{padding:34px 22px 26px;text-align:center;background:radial-gradient(120% 80% at 50% 0%,var(--soft),var(--surface) 70%)}
.logo svg{width:100%;max-width:290px;height:auto}
.kicker{font-family:var(--body);font-size:12px;letter-spacing:.3em;text-transform:uppercase;color:var(--accent-ink);margin-top:14px}
.date{color:var(--primary);margin-top:8px}
.count{display:flex;justify-content:center;gap:8px;margin-top:18px}
.count div{width:62px;padding:10px 0;border:1px solid var(--border);border-radius:10px;background:var(--surface)}
.count b{display:block;font-family:var(--display);font-size:22px;color:var(--primary);font-weight:500}
.count span{font-family:var(--body);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.p-story{padding:28px 22px;text-align:center;border-top:1px solid var(--border)}
.script{font-family:'Great Vibes',cursive;font-size:40px;color:var(--accent-ink);line-height:1}
.p-story h3{font-weight:500;color:var(--primary);margin-top:6px}
.body{font-family:var(--body);font-size:15px;line-height:1.7;margin-top:10px}
.btns{display:flex;gap:10px;justify-content:center;margin-top:18px;flex-wrap:wrap}
.btn{font-family:var(--body);font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:13px 20px;border-radius:99px;background:var(--primary);color:var(--on-primary);min-height:44px;display:inline-flex;align-items:center}
.btn.ghost{background:transparent;color:var(--primary);border:1px solid var(--accent)}
.p-wish{padding:24px 22px 30px;background:var(--alt);display:flex;gap:16px;align-items:center}
.wish{flex:1;background:var(--surface);border-radius:14px;padding:16px;border-left:3px solid var(--accent)}
.wish p{font-family:var(--quote);font-style:italic;font-size:16px;line-height:1.5}
.wish span{display:block;margin-top:8px;font-family:var(--body);font-size:12px;color:var(--muted)}
.seal svg{width:92px;height:92px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.18))}
.swatches{list-style:none;padding:0;display:grid;gap:8px}
.swatches li{display:flex;gap:10px;align-items:center;font-family:var(--body);font-size:13px}
.sw{width:34px;height:34px;border-radius:50%;background:var(--c);border:1px solid rgba(0,0,0,.1);cursor:pointer;flex:none}
.swatches b{font-weight:500;margin-right:6px}
code{font-size:12px;color:var(--muted);margin-right:6px}
.badge{font-size:11px;padding:2px 7px;border-radius:99px;white-space:nowrap}
.badge.ok{background:#dff1e0;color:#1d5b26}.badge.mid{background:#fbefd5;color:#7a5410}.badge.low{background:#eee;color:#666}
.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#2b2622;color:#fff;padding:10px 16px;border-radius:99px;font-size:13px;opacity:0;transition:opacity .2s}
.toast.on{opacity:1}
</style></head><body>
<div class="intro"><h1>Pick a direction</h1>
<p>Same logo, seal and layout in three palettes and font pairings, shown at phone size because most guests will open the invitation from WhatsApp. Badges show text contrast against the page background; "decor only" colours are used for lines and ornaments, never for text. Click a swatch to copy its hex.</p></div>
<div class="grid">${cards}</div>
<div class="toast" id="toast"></div>
<script>document.querySelectorAll('.sw').forEach(b=>b.onclick=()=>{navigator.clipboard?.writeText(b.dataset.hex);const t=document.getElementById('toast');t.textContent='Copied '+b.dataset.hex;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),1200)})</script>
</body></html>`;
}

// ---------- seal options (hearts, capital M's) ----------
const smooth = (pts) => {
  const N = pts.length;
  let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
    d += `C${r2(p1[0] + (p2[0] - p0[0]) / 6)} ${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)} ${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d + 'Z';
};

// Classic parametric heart; (cx,cy) = visual centre, w = full width. wobble > 0 gives a wax edge.
function heartPath(cx, cy, w, wobble = 0) {
  const k = w / 32;
  const pts = [];
  const N = 120;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    let x = 16 * Math.sin(t) ** 3;
    let y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    if (wobble) {
      const n = 1 + (wobble / 100) * (Math.sin(7 * t + 0.5) * 0.9 + Math.sin(13 * t + 1.7) * 0.6 + Math.sin(23 * t) * 0.4);
      x *= n; y = (y - 2.5) * n + 2.5;
    }
    pts.push([cx + x * k, cy + (y - 2.5) * k]);
  }
  return smooth(pts);
}

function glyphsAt(font, text, cx, cy, size, trackingEm = 0) {
  const probe = tracked(font, text, 0, 0, size, trackingEm);
  const b = probe.box;
  return tracked(font, text, cx - (b.x1 + b.x2) / 2, cy - (b.y1 + b.y2) / 2, size, trackingEm).d;
}

const sealDefs = (c, id) => `<defs>
    <radialGradient id="wax-${id}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${c['wax-light']}"/><stop offset=".55" stop-color="${c.wax}"/><stop offset="1" stop-color="${c['wax-dark']}"/></radialGradient>
    <radialGradient id="well-${id}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${c.wax}"/><stop offset="1" stop-color="${c['wax-dark']}" stop-opacity=".9"/></radialGradient>
  </defs>`;

const emboss = (c, d) => `<g class="seal-monogram">
    <path transform="translate(1.6 2)" fill="${c['wax-dark']}" fill-opacity=".7" d="${d}"/>
    <path transform="translate(-.7 -.7)" fill="#fff" fill-opacity=".25" d="${d}"/>
    <path fill="${c['seal-letter']}" d="${d}"/>
  </g>`;

function roundSeal(c, id, title, monoD, { well = 'circle' } = {}) {
  const cx = 120, cy = 120, ring = 80;
  const wellShape = well === 'heart'
    ? `<path class="seal-well" fill="url(#well-${id})" d="${heartPath(cx, cy + 4, 132)}"/><path fill="none" stroke="${c['seal-letter']}" stroke-opacity=".75" stroke-width="1.2" d="${heartPath(cx, cy + 4, 140)}"/>`
    : `<circle class="seal-well" cx="${cx}" cy="${cy}" r="${ring - 2}" fill="url(#well-${id})"/><circle cx="${cx}" cy="${cy}" r="${ring}" fill="none" stroke="${c['seal-letter']}" stroke-opacity=".75" stroke-width="1.2"/>`;
  const ringText = well === 'heart' ? '' : `<g class="seal-ring-text" fill="${c['seal-letter']}" fill-opacity=".9">${arcText('MADHUSANKA', cx, cy, ring + 5, 10.5, 0.28, true)}${arcText('MADHUMADHAVI', cx, cy, ring + 5, 10.5, 0.28, false)}</g>
  <path fill="${c['seal-letter']}" fill-opacity=".9" d="${heartPath(cx - ring - 9, cy, 6)}${heartPath(cx + ring + 9, cy, 6)}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-labelledby="t-${id}">
  <title id="t-${id}">${title}</title>
  ${sealDefs(c, id)}
  <path class="seal-wax" fill="url(#wax-${id})" d="${sealEdge(cx, cy, 108)}"/>
  <circle cx="${cx}" cy="${cy}" r="96" fill="none" stroke="${c['wax-dark']}" stroke-opacity=".35" stroke-width="1"/>
  ${wellShape}
  ${ringText}
  ${emboss(c, monoD)}
</svg>`;
}

function heartSeal(c, id, title, monoD) {
  const cx = 120, cy = 120;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-labelledby="t-${id}">
  <title id="t-${id}">${title}</title>
  ${sealDefs(c, id)}
  <path class="seal-wax" fill="url(#wax-${id})" d="${heartPath(cx, cy, 228, 2.2)}"/>
  <path class="seal-well" fill="url(#well-${id})" d="${heartPath(cx, cy + 2, 176)}"/>
  <path fill="none" stroke="${c['seal-letter']}" stroke-opacity=".75" stroke-width="1.2" d="${heartPath(cx, cy + 2, 186)}"/>
  ${emboss(c, monoD)}
  <g fill="${c['seal-letter']}" fill-opacity=".9"><path d="${glyphsAt(serif, 'MADHU', cx, 166, 10.5, 0.32)}"/></g>
</svg>`;
}

function sealOptions(c, sfx) {
  const cx = 120, cy = 120;
  // A: heart-shaped wax, capital serif M ♥ M
  const aMono = glyphsAt(serif, 'M', cx - 34, cy - 12, 58) + heartPath(cx, cy - 10, 20) + glyphsAt(serif, 'M', cx + 34, cy - 12, 58);
  // B: round seal, two capital M's interlaced, small heart crowning the overlap
  const bM1 = glyphsAt(serif, 'M', cx - 23, cy + 9, 64);
  const bM2 = glyphsAt(serif, 'M', cx + 23, cy - 9, 64);
  const bMono = bM1 + bM2 + heartPath(cx - 26, cy - 34, 13);
  // C: one shared M (for "Madhu") with a heart nestled in its V
  const cProbe = serif.getPath('M', 0, 0, 104).getBoundingBox();
  const cMono = glyphsAt(serif, 'M', cx, cy + 6, 104) + heartPath(cx, cy + 6 + (cProbe.y1 - cProbe.y2) / 2 + 18, 22);
  // D: script M ♥ M (heart replaces the ampersand)
  const dM = (x) => glyphsAt(script, 'M', x, cy + 2, 64);
  const dMono = dM(cx - 32) + heartPath(cx + 1, cy + 6, 15) + dM(cx + 34);
  // E: round wax with a heart-shaped well, capital M & M inside
  const eMono = glyphsAt(serif, 'M&M', cx, cy - 2, 44, 0.04);
  return [
    { key: 'A', name: 'Heart seal', note: 'Heart-shaped wax with capital serif M ♥ M and "MADHU" underneath. The most romantic; reads instantly as a wedding.', svg: heartSeal(c, `a${sfx}`, 'M heart M heart-shaped wax seal', aMono) },
    { key: 'B', name: 'Interlaced capitals', note: 'Two capital M\'s woven together, one slightly raised, with a small heart where they meet. Classic monogram, very regal.', svg: roundSeal(c, `b${sfx}`, 'Interlaced M M wax seal', bMono) },
    { key: 'C', name: 'One M, one heart', note: 'A single capital M for the "Madhu" you share, with a heart sitting in its V. The most meaningful and the cleanest at favicon size.', svg: roundSeal(c, `c${sfx}`, 'Shared M with heart wax seal', cMono) },
    { key: 'D', name: 'Script M ♥ M', note: 'The current script letters, with a heart replacing the ampersand. Softest and most handwritten.', svg: roundSeal(c, `d${sfx}`, 'Script M heart M wax seal', dMono) },
    { key: 'E', name: 'Heart in a circle', note: 'Round wax with a pressed heart-shaped centre holding capital M & M. A mix of A and the original.', svg: roundSeal(c, `e${sfx}`, 'Heart well M and M wax seal', eMono, { well: 'heart' }) },
  ];
}

function sealPage() {
  const main = directions.find((d) => d.id === 'honey');
  const opts = sealOptions(main.colors, 'h');
  const alt = directions.filter((d) => d.id !== 'honey').map((d) => ({ d, opts: sealOptions(d.colors, d.id[0]) }));
  const cards = opts.map((o, i) => `<article><div class="big">${o.svg}</div>
    <h2><span>${o.key}</span> ${o.name}</h2><p>${o.note}</p>
    <div class="alts">${alt.map(({ d, opts: ao }) => `<figure title="${d.name}">${ao[i].svg}<figcaption>${d.name.split(' ')[0]}</figcaption></figure>`).join('')}
    <figure class="fav" title="Favicon size">${o.svg}<figcaption>32px</figcaption></figure></div></article>`).join('\n');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Seal options — Madhu wedding</title>
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Jost:wght@400;500&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}body{font-family:'Jost',system-ui,sans-serif;background:#FFF8EE;color:#3D2B1F;padding:40px 20px 80px}
h1{font-family:'Great Vibes',cursive;font-weight:400;font-size:56px;text-align:center;color:#7A4E1D}
.lead{max-width:640px;margin:6px auto 36px;text-align:center;color:#6F5A4B;line-height:1.6}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px;max-width:1200px;margin:0 auto}
article{background:#fff;border:1px solid #EEDCC4;border-radius:18px;padding:24px;text-align:center}
.big svg{width:220px;height:220px;filter:drop-shadow(0 10px 14px rgba(0,0,0,.18))}
h2{font-weight:500;font-size:20px;margin-top:10px;color:#7A4E1D}h2 span{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#7A4E1D;color:#FFF8EE;font-size:14px;margin-right:6px}
p{font-size:14px;line-height:1.6;color:#6F5A4B;margin-top:6px}
.alts{display:flex;justify-content:center;gap:18px;margin-top:16px;align-items:flex-end}
figure svg{width:64px;height:64px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.18))}.fav svg{width:32px;height:32px}
figcaption{font-size:11px;color:#6F5A4B;letter-spacing:.08em;text-transform:uppercase}
</style></head><body><h1>Seal options</h1>
<p class="lead">Five designs with hearts, capital and script M's. Each is shown large in Honey &amp; blush, small in the other two palettes, and at real favicon size (32px), which is where simpler designs win.</p>
<div class="grid">${cards}</div></body></html>`;
}

// ---------- write ----------
const brandDir = path.join(root, 'public/brand');
const docDir = path.join(root, 'docs/design');
fs.mkdirSync(brandDir, { recursive: true });
fs.mkdirSync(docDir, { recursive: true });

const CHOSEN = { direction: 'honey', seal: 'C' };

const cards = [];
for (const d of directions) {
  const logo = buildLogo(d.colors);
  const seal = buildSeal(d.colors, d.id);
  if (d.id === CHOSEN.direction) {
    fs.writeFileSync(path.join(brandDir, 'logo-madhu.svg'), logo);
    const chosenSeal = sealOptions(d.colors, 'main').find((o) => o.key === CHOSEN.seal).svg;
    fs.writeFileSync(path.join(brandDir, 'seal-mm.svg'), chosenSeal);
  }
  cards.push(card(d, logo, seal));
  const c = d.colors;
  console.log(`${d.id}: ink ${contrast(c.ink, c.surface).toFixed(2)} · primary ${contrast(c.primary, c.surface).toFixed(2)} · accent-ink ${contrast(c['accent-ink'], c.surface).toFixed(2)} · on-primary ${contrast(c['on-primary'], c.primary).toFixed(2)} · muted ${contrast(c['ink-muted'], c.surface).toFixed(2)}`);
}
fs.writeFileSync(path.join(docDir, 'colour-directions.html'), page(cards.join('\n')));
const optDir = path.join(brandDir, 'seal-options');
fs.mkdirSync(optDir, { recursive: true });
for (const d of directions) {
  for (const o of sealOptions(d.colors, d.id)) fs.writeFileSync(path.join(optDir, `seal-${o.key.toLowerCase()}-${d.id}.svg`), o.svg);
}
fs.writeFileSync(path.join(docDir, 'seal-options.html'), sealPage());

const mockTpl = path.join(root, 'scripts/templates/intro-mock.html');
if (fs.existsSync(mockTpl)) {
  const strip = (s) => s.replace(/<title[^>]*>.*?<\/title>/s, '');
  const logo = strip(fs.readFileSync(path.join(brandDir, 'logo-madhu.svg'), 'utf8'));
  const seal = strip(fs.readFileSync(path.join(brandDir, 'seal-mm.svg'), 'utf8'));
  const html = fs.readFileSync(mockTpl, 'utf8').replaceAll('<!--LOGO-->', logo).replaceAll('<!--SEAL-->', seal);
  fs.writeFileSync(path.join(docDir, 'intro-mock.html'), html);
}
console.log('Wrote public/brand/logo-madhu.svg, public/brand/seal-mm.svg, public/brand/seal-options/*.svg and docs/design/*.html');
