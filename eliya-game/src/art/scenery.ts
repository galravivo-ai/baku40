// Full-screen illustrated backgrounds (1600x900) for the map and each world.

import { OUT } from './defs';

const S = `stroke="${OUT}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

export function cloud(x: number, y: number, s = 1, cls = 'cloud'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">
    <path d="M0 40 q0 -28 30 -28 q10 -22 38 -18 q24 -16 46 4 q30 -2 32 26 q22 4 18 24 h-158 q-8 0 -6 -8z" fill="#fff" opacity=".95"/>
    <path d="M10 52 h150" stroke="#d7ecff" stroke-width="6" stroke-linecap="round"/>
  </g></g>`;
}

export function palm(x: number, y: number, s = 1, flip = false): string {
  return `<g class="palm" transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M-10 0 q-6 -120 20 -230 l14 2 q-20 110 -12 228z" fill="#a0643a" ${S}/>
    ${[-200, -160, -120, -80, -40].map((yy) => `<path d="M${-6 + (yy + 200) / 30} ${yy} q8 -4 16 0" stroke="#6b4220" stroke-width="3" fill="none"/>`).join('')}
    <g transform="translate(16 -232)"><g class="palm-top">
      <path d="M0 0 q-70 -40 -130 10 q60 -20 130 -10z" fill="#2fae4f" ${S}/>
      <path d="M0 0 q70 -40 130 10 q-60 -20 -130 -10z" fill="#3fbf5f" ${S}/>
      <path d="M0 0 q-40 -70 -110 -60 q60 10 110 60z" fill="#3fbf5f" ${S}/>
      <path d="M0 0 q40 -70 110 -60 q-60 10 -110 60z" fill="#2fae4f" ${S}/>
      <path d="M0 0 q-60 10 -90 70 q40 -50 90 -70z" fill="#27984a" ${S}/>
      <path d="M0 0 q60 10 90 70 q-40 -50 -90 -70z" fill="#27984a" ${S}/>
      <circle cx="-8" cy="8" r="10" fill="#8a5a2b" ${S}/><circle cx="10" cy="10" r="10" fill="#8a5a2b" ${S}/>
    </g></g>
  </g>`;
}

function bush(x: number, y: number, s = 1, c1 = '#3fbf5f', c2 = '#2fae4f'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-90 0 q-10 -50 30 -56 q10 -40 56 -30 q30 -30 62 0 q44 -4 38 46 q30 10 18 40z" fill="${c1}" ${S}/>
    <path d="M-60 -20 q20 -30 50 -10 M10 -40 q20 -16 40 4" stroke="${c2}" stroke-width="8" fill="none" stroke-linecap="round"/>
  </g>`;
}

function flower(x: number, y: number, c = '#ff4d7a'): string {
  return `<g transform="translate(${x} ${y})"><g class="flower">
    <path d="M0 0 v30" stroke="#27984a" stroke-width="5"/>
    ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-12" rx="8" ry="12" fill="${c}" ${S.replace('4', '2.5')} transform="rotate(${a})"/>`).join('')}
    <circle r="7" fill="#ffd23f" stroke="${OUT}" stroke-width="2.5"/>
  </g></g>`;
}

const sky = (id: string, top: string, bottom: string) =>
  `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
   <rect width="1600" height="900" fill="url(#${id})"/>`;

const sunBlock = (x: number, y: number) => `<g class="sun-spin" style="transform-origin:${x}px ${y}px">
    ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${x + Math.cos(a) * 80} ${y + Math.sin(a) * 80} L${x + Math.cos(a) * 112} ${y + Math.sin(a) * 112}" stroke="#ffd85a" stroke-width="12" stroke-linecap="round" opacity=".8"/>`; }).join('')}
  </g>
  <circle cx="${x}" cy="${y}" r="64" fill="url(#gSun)"/>`;

export function jungleBG(): string {
  return `<svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  ${sky('skyJ', '#5fd3c4', '#e9f9c8')}
  ${sunBlock(1380, 130)}
  ${cloud(180, 90, 1.1)}${cloud(820, 60, 0.8)}${cloud(1100, 170, 0.6)}
  <path d="M0 520 q200 -200 420 -90 q160 -160 380 -30 q220 -190 460 -20 q180 -90 340 10 v610 h-1600z" fill="#4cb878" opacity=".7"/>
  <path d="M0 580 q240 -140 520 -40 q260 -120 560 0 q260 -100 520 10 v350 h-1600z" fill="#38a565"/>
  <g class="waterfall">
    <path d="M1170 260 q60 -30 120 0 l0 360 h-120z" fill="#6c7d8c" ${S}/>
    <rect x="1188" y="262" width="84" height="360" fill="url(#gWater)"/>
    <g class="falls">${Array.from({ length: 8 }, (_, i) => `<path d="M${1196 + (i % 4) * 20} ${270 + Math.floor(i / 4) * 180} v80" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>`).join('')}</g>
    <ellipse cx="1230" cy="640" rx="150" ry="34" fill="#7fd6f2" ${S}/>
    <ellipse cx="1230" cy="636" rx="110" ry="18" fill="#bff3ff" opacity=".8"/>
    <g class="splash"><circle cx="1180" cy="622" r="14" fill="#fff"/><circle cx="1270" cy="618" r="18" fill="#fff"/><circle cx="1230" cy="612" r="12" fill="#fff"/></g>
  </g>
  <path d="M0 700 q400 -60 800 -20 q400 40 800 -10 v230 h-1600z" fill="#7ccf5a" ${S}/>
  <path d="M0 760 q400 -40 800 0 q400 40 800 0 v140 h-1600z" fill="#69c04c"/>
  ${palm(110, 720, 1.25)}${palm(1520, 730, 1.15, true)}${palm(360, 690, 0.8)}
  ${bush(170, 760, 1)}${bush(1440, 770, 1.1, '#2fae4f', '#27984a')}${bush(980, 720, 0.7)}
  ${flower(300, 800)}${flower(520, 830, '#ffb627')}${flower(1100, 820, '#b46cff')}${flower(1300, 840)}
  <g class="vine"><path d="M60 0 q20 90 -10 170 q-10 40 20 70" fill="none" stroke="#27984a" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="54" cy="96" rx="16" ry="9" fill="#3fbf5f" transform="rotate(-30 54 96)"/><ellipse cx="30" cy="190" rx="16" ry="9" fill="#3fbf5f" transform="rotate(30 30 190)"/></g>
  <g class="vine v2"><path d="M1540 0 q-30 120 10 200" fill="none" stroke="#27984a" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="1530" cy="110" rx="16" ry="9" fill="#3fbf5f" transform="rotate(30 1530 110)"/></g>
</svg>`;
}

export function farmBG(): string {
  return `<svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  ${sky('skyF', '#7cc8ff', '#e8f7ff')}
  ${sunBlock(200, 140)}
  ${cloud(500, 80, 1)}${cloud(1050, 120, 0.8)}${cloud(1350, 60, 0.6)}
  <path d="M0 480 q300 -140 640 -30 q340 -130 960 10 v440 h-1600z" fill="#8fd35a"/>
  <g transform="translate(1270 300)">
    <path d="M0 220 v-140 l120 -80 l120 80 v140z" fill="#e2463c" ${S}/>
    <path d="M-16 92 l136 -96 l136 96" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="70" y="120" width="100" height="100" fill="#8a2a22" ${S}/>
    <path d="M70 120 l100 100 M170 120 l-100 100" stroke="#fff" stroke-width="8"/>
    <rect x="70" y="120" width="100" height="100" fill="none" stroke="#fff" stroke-width="8"/>
    <circle cx="120" cy="70" r="20" fill="#ffe9a8" ${S}/>
  </g>
  <g transform="translate(140 360)">
    <rect x="-14" y="40" width="28" height="140" fill="#8a5a2b" ${S}/>
    <circle cx="0" cy="20" r="80" fill="#3fbf5f" ${S}/><circle cx="-50" cy="60" r="50" fill="#2fae4f" ${S}/><circle cx="54" cy="56" r="54" fill="#36b356" ${S}/>
    <circle cx="-20" cy="10" r="10" fill="#ef3e36" ${S}/><circle cx="30" cy="40" r="10" fill="#ef3e36" ${S}/><circle cx="-40" cy="70" r="10" fill="#ef3e36" ${S}/>
  </g>
  <path d="M0 600 q400 -50 800 -10 q400 40 800 -20 v330 h-1600z" fill="#7cc84a" ${S}/>
  <g class="fence">${Array.from({ length: 17 }, (_, i) => `<rect x="${i * 100 + 10}" y="${560 + (i % 2) * 4}" width="22" height="80" rx="6" fill="#f6e0bf" ${S}/>`).join('')}
    <rect x="0" y="580" width="1600" height="16" fill="#f6e0bf" ${S}/><rect x="0" y="612" width="1600" height="16" fill="#f6e0bf" ${S}/></g>
  <path d="M0 700 q400 -30 800 0 q400 30 800 0 v200 h-1600z" fill="#6cbb3d"/>
  <path d="M640 900 q60 -120 160 -200 q100 80 160 200z" fill="#e8c98a" opacity=".8"/>
  ${flower(90, 820, '#ffd23f')}${flower(380, 860)}${flower(1180, 850, '#b46cff')}${flower(1500, 820, '#ff8a1f')}
</svg>`;
}

export function cityBG(): string {
  const bld = (x: number, w: number, h: number, c: string) => `
    <g><rect x="${x}" y="${560 - h}" width="${w}" height="${h}" rx="10" fill="${c}" ${S}/>
    ${Array.from({ length: Math.floor((h - 40) / 60) }, (_, r) => Array.from({ length: Math.floor((w - 20) / 50) }, (_, k) =>
      `<rect x="${x + 18 + k * 50}" y="${560 - h + 26 + r * 60}" width="28" height="34" rx="5" fill="#fff6c8" stroke="${OUT}" stroke-width="3"/>`).join('')).join('')}</g>`;
  return `<svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  ${sky('skyC', '#8fd0ff', '#fff4d6')}
  ${sunBlock(1450, 120)}
  ${cloud(120, 70, 0.9)}${cloud(700, 110, 0.7)}
  ${bld(30, 180, 300, '#ff9f68')}${bld(230, 140, 380, '#7b8cff')}${bld(390, 200, 260, '#ffd23f')}
  ${bld(620, 160, 340, '#4fd1a5')}${bld(800, 220, 280, '#ff7aa8')}${bld(1040, 150, 400, '#69b7ff')}${bld(1210, 190, 300, '#b48cff')}${bld(1420, 170, 350, '#ff9f68')}
  <rect x="0" y="560" width="1600" height="70" fill="#c9d3dd" ${S}/>
  <rect x="0" y="630" width="1600" height="200" fill="#5b6270"/>
  <g class="road-dash">${Array.from({ length: 18 }, (_, i) => `<rect x="${i * 110}" y="722" width="60" height="14" rx="7" fill="#fff"/>`).join('')}</g>
  <rect x="0" y="830" width="1600" height="70" fill="#c9d3dd" ${S}/>
  <path d="M0 632 h1600" stroke="${OUT}" stroke-width="4"/>
</svg>`;
}

export function mapBG(): string {
  const waves = Array.from({ length: 22 }, (_, i) => {
    const x = (i * 263) % 1600; const y = 60 + ((i * 397) % 820);
    return `<path class="wave" d="M${x} ${y} q16 -12 32 0 q16 12 32 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55" style="animation-delay:${(i % 5) * 0.6}s"/>`;
  }).join('');
  return `<svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs><radialGradient id="seaG" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#5fd6f0"/><stop offset="1" stop-color="#1e88c9"/></radialGradient></defs>
  <rect width="1600" height="900" fill="url(#seaG)"/>
  ${waves}
  <path d="M170 470 q-40 -230 210 -330 q210 -100 430 -40 q200 -70 420 30 q230 110 190 330 q-10 210 -240 290 q-210 70 -420 30 q-200 50 -400 -20 q-230 -70 -190 -290z" fill="#f6dc9b" ${S}/>
  <path d="M210 470 q-30 -200 200 -290 q200 -90 410 -30 q190 -60 400 30 q210 100 170 300 q-10 180 -220 250 q-200 60 -390 30 q-190 40 -380 -20 q-210 -60 -190 -270z" fill="#8fd35a"/>
  <path d="M260 470 q-20 -170 180 -250 q190 -80 390 -26 q180 -54 380 26 q190 90 150 270 q-10 150 -200 210 q-190 54 -370 26 q-180 34 -360 -16 q-190 -50 -170 -240z" fill="#7cc84a" opacity=".7"/>
  <path class="trail" d="M800 460 C 640 420, 480 330, 420 280 M800 460 C 700 560, 520 620, 420 650 M800 460 C 940 380, 1060 300, 1180 270 M800 460 C 960 520, 1080 600, 1210 660 M800 460 C 800 600, 800 680, 800 760 M800 460 C 800 360, 790 260, 790 190"
    fill="none" stroke="#fff6d6" stroke-width="14" stroke-dasharray="2 26" stroke-linecap="round"/>
  ${cloud(40, 40, 0.8)}${cloud(1360, 30, 0.9)}${cloud(1380, 780, 0.6)}
  <g transform="translate(1440 520)"><g class="boat">
    <path d="M-50 0 h100 l-16 26 h-68z" fill="#ef3e36" ${S}/><path d="M0 0 v-70 l40 60z" fill="#fff" ${S}/><path d="M0 -70 l-30 60 h30z" fill="#ffd23f" ${S}/>
  </g></g>
</svg>`;
}

/** Little illustrated landmarks for each world on the map. */
export const LANDMARKS: Record<string, string> = {
  jungle: `<svg viewBox="0 0 260 220" overflow="visible">
    ${palm(70, 200, 0.6)}${palm(190, 205, 0.55, true)}
    <path d="M110 70 q30 -14 50 0 v120 h-50z" fill="#6c7d8c" ${S}/><rect x="118" y="72" width="34" height="118" fill="url(#gWater)"/>
    <ellipse cx="135" cy="196" rx="70" ry="16" fill="#7fd6f2" ${S}/>
    ${bush(130, 214, 0.55)}
  </svg>`,
  farm: `<svg viewBox="0 0 260 220" overflow="visible">
    <path d="M40 200 v-90 l90 -60 l90 60 v90z" fill="#e2463c" ${S}/>
    <path d="M28 116 l102 -72 l102 72" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="96" y="130" width="68" height="70" fill="#8a2a22" ${S}/><path d="M96 130 l68 70 M164 130 l-68 70" stroke="#fff" stroke-width="6"/>
    <circle cx="130" cy="96" r="14" fill="#ffe9a8" ${S}/>
  </svg>`,
  cars: `<svg viewBox="0 0 260 220" overflow="visible">
    <rect x="20" y="60" width="70" height="140" rx="8" fill="#7b8cff" ${S}/><rect x="100" y="20" width="70" height="180" rx="8" fill="#ff9f68" ${S}/><rect x="180" y="80" width="60" height="120" rx="8" fill="#4fd1a5" ${S}/>
    ${[[36, 80], [60, 80], [36, 120], [60, 120], [116, 40], [140, 40], [116, 80], [140, 80], [116, 120], [140, 120], [196, 100], [220, 100]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="22" rx="3" fill="#fff6c8" stroke="${OUT}" stroke-width="2.5"/>`).join('')}
    <rect x="0" y="196" width="260" height="22" rx="6" fill="#5b6270" ${S}/>
  </svg>`,
  kitchen: `<svg viewBox="0 0 260 220" overflow="visible">
    <path d="M40 200 v-100 l90 -60 l90 60 v100z" fill="#fff1d6" ${S}/>
    <path d="M30 104 l100 -70 l100 70" fill="none" stroke="#ff8a1f" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M90 170 q0 -40 40 -40 q40 0 40 40z" fill="#c0c7d0" ${S}/><rect x="84" y="168" width="92" height="14" rx="6" fill="#8a929e" ${S}/>
    <path d="M110 116 q-14 -30 20 -36 q34 6 20 36z" fill="#fff" ${S}/>
  </svg>`,
  feelings: `<svg viewBox="0 0 260 220" overflow="visible">
    <rect x="50" y="90" width="160" height="110" fill="#c9b6ff" ${S}/>
    <rect x="30" y="60" width="50" height="140" fill="#b39dff" ${S}/><rect x="180" y="60" width="50" height="140" fill="#b39dff" ${S}/>
    <path d="M30 60 l25 -40 l25 40z M180 60 l25 -40 l25 40z" fill="#ff6b9a" ${S}/>
    <path d="M130 150 q-26 -16 -26 -32 q0 -14 13 -14 q9 0 13 9 q4 -9 13 -9 q13 0 13 14 q0 16 -26 32z" fill="#ff4d6d" ${S}/>
    <rect x="110" y="160" width="40" height="40" rx="20" fill="#7a5ab8" ${S}/>
  </svg>`,
  music: `<svg viewBox="0 0 260 220" overflow="visible">
    <ellipse cx="130" cy="196" rx="110" ry="22" fill="#f6dc9b" ${S}/>
    <ellipse cx="100" cy="164" rx="40" ry="12" fill="#c73a3a" ${S}/><path d="M60 120 v44 q40 18 80 0 v-44z" fill="#e8483f" ${S}/><ellipse cx="100" cy="120" rx="40" ry="12" fill="#fff4dc" ${S}/>
    <path d="M170 150 V70 l50 -12 v70" fill="none" stroke="${OUT}" stroke-width="8"/><ellipse cx="160" cy="152" rx="16" ry="12" fill="#2f7de1" ${S}/><ellipse cx="210" cy="130" rx="16" ry="12" fill="#2f7de1" ${S}/>
  </svg>`,
  home: `<svg viewBox="0 0 260 220" overflow="visible">
    <path d="M50 200 v-100 l80 -64 l80 64 v100z" fill="#ffd23f" ${S}/>
    <path d="M36 108 l94 -76 l94 76" fill="none" stroke="#2f7de1" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="108" y="140" width="44" height="60" rx="6" fill="#a0643a" ${S}/><rect x="66" y="120" width="34" height="34" rx="4" fill="url(#gGlass)" ${S}/><rect x="162" y="120" width="34" height="34" rx="4" fill="url(#gGlass)" ${S}/>
    <path d="M130 100 q-12 -8 -12 -16 q0 -7 6 -7 q4 0 6 4 q2 -4 6 -4 q6 0 6 7 q0 8 -12 16z" fill="#ff4d6d" ${S}/>
  </svg>`,
};
