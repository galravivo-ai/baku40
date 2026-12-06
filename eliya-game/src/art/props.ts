// Objects: food, toys, gifts and HUD icons (all original SVG, no emoji).

import { OUT } from './defs';

const S = `stroke="${OUT}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (body: string, vb = '0 0 120 120', cls = '') => `<svg class="prop ${cls}" viewBox="${vb}" overflow="visible">${body}</svg>`;

export const ITEMS: Record<string, string> = {
  ball: svg(`
    <circle cx="60" cy="62" r="46" fill="#fff" ${S}/>
    <path d="M60 16 q-30 20 -40 64 q20 18 40 28 q-10 -50 0 -92z" fill="#ff4d4d"/>
    <path d="M60 16 q34 16 44 50 q-16 30 -44 42 q16 -40 0 -92z" fill="#2f8fff"/>
    <path d="M20 80 q40 -12 84 -14 q-6 30 -44 42 q-24 -8 -40 -28z" fill="#ffd23f"/>
    <circle cx="60" cy="62" r="46" fill="url(#gHi)"/>
    <circle cx="60" cy="62" r="46" fill="none" ${S}/>`),
  banana: svg(`
    <path d="M22 34 q-6 54 44 70 q36 10 52 -10 q-40 6 -62 -20 q-16 -20 -18 -44z" fill="#ffe14d" ${S}/>
    <path d="M30 40 q4 40 40 56" fill="none" stroke="#e0b20f" stroke-width="4" stroke-linecap="round"/>
    <path d="M20 36 l-4 -14 l10 -2 l2 12z" fill="#7a5a2a" ${S}/>
    <path d="M116 94 l4 4" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/>`),
  apple: svg(`
    <path d="M60 32 q-20 -14 -38 4 q-18 22 -2 54 q14 26 30 18 q10 -4 20 0 q16 8 30 -18 q16 -32 -2 -54 q-18 -18 -38 -4z" fill="#ef3e36" ${S}/>
    <path d="M60 32 q-20 -14 -38 4 q-18 22 -2 54 q14 26 30 18 q10 -4 20 0 q16 8 30 -18 q16 -32 -2 -54 q-18 -18 -38 -4z" fill="url(#gHi)"/>
    <path d="M60 34 q-2 -16 6 -24" fill="none" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
    <path d="M66 22 q16 -14 30 -6 q-12 14 -30 6z" fill="#3fbf5f" ${S}/>`),
  bread: svg(`
    <path d="M14 66 q0 -36 46 -36 q46 0 46 36 q0 30 -46 30 q-46 0 -46 -30z" fill="#e3a256" ${S}/>
    <path d="M14 66 q0 -36 46 -36 q46 0 46 36 q0 30 -46 30 q-46 0 -46 -30z" fill="url(#gHi)"/>
    <path d="M36 50 l8 18 M56 44 l8 20 M76 46 l8 18" stroke="#b56d22" stroke-width="5" stroke-linecap="round"/>`),
  water: svg(`
    <path d="M30 24 h60 l-8 84 q-1 6 -8 6 h-28 q-7 0 -8 -6z" fill="url(#gGlass)" opacity=".55" ${S}/>
    <path d="M34 50 h52 l-5.5 58 q-1 6 -8 6 h-25 q-7 0 -8 -6z" fill="url(#gWater)"/>
    <path d="M30 24 h60 l-8 84 q-1 6 -8 6 h-28 q-7 0 -8 -6z" fill="none" ${S}/>
    <path d="M40 34 l4 60" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`),
  bone: svg(`
    <path d="M30 44 q-18 -14 -22 4 q-4 14 12 14 q-16 2 -10 16 q8 14 22 -2 l52 -14 q12 18 24 6 q8 -14 -8 -18 q14 -6 6 -18 q-10 -12 -22 4z" fill="#fbf4e2" ${S}/>`, '0 0 120 120'),
  fish: svg(`
    <path d="M14 60 q30 -34 70 -8 l22 -18 v52 l-22 -18 q-40 26 -70 -8z" fill="#5bb8f5" ${S}/>
    <circle cx="36" cy="56" r="5" fill="#1a1a1a"/><path d="M56 48 q8 12 0 24" fill="none" stroke="${OUT}" stroke-width="3"/>`),
  hay: svg(`
    <path d="M24 100 q-8 -40 12 -72 l12 -6 l8 10 l8 -12 l10 10 l10 -8 l8 14 q16 30 6 64z" fill="#9ccf45" ${S}/>
    <path d="M40 96 q-4 -30 6 -60 M60 98 q0 -36 4 -66 M80 96 q4 -30 -2 -58" fill="none" stroke="#5e9a1f" stroke-width="4" stroke-linecap="round"/>`),
  carrot: svg(`
    <path d="M40 40 q30 -10 44 6 l-56 66 q-16 -10 12 -72z" fill="#ff8a1f" ${S}/>
    <path d="M44 60 l10 6 M38 80 l10 6 M58 52 l8 8" stroke="#c45f00" stroke-width="3" stroke-linecap="round"/>
    <path d="M76 36 q4 -26 18 -28 q0 18 -12 30 q18 -14 30 -6 q-12 14 -30 10z" fill="#3fbf5f" ${S}/>`),
  drum: svg(`
    <ellipse cx="60" cy="90" rx="44" ry="14" fill="#c73a3a" ${S}/>
    <path d="M16 46 v44 q44 24 88 0 v-44z" fill="#e8483f" ${S}/>
    <path d="M16 46 v44 q44 24 88 0 v-44z" fill="url(#gShadeX)"/>
    <path d="M20 54 l20 36 l20 -36 l20 36 l20 -36" fill="none" stroke="#ffd23f" stroke-width="4"/>
    <ellipse cx="60" cy="46" rx="44" ry="14" fill="#fff4dc" ${S}/>
    <path d="M86 30 l26 -22 M34 30 l-26 -22" stroke="#a0643a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="112" cy="8" r="6" fill="#fff" ${S}/><circle cx="8" cy="8" r="6" fill="#fff" ${S}/>`),
  balloon: svg(`
    <path d="M60 104 q-6 8 2 16" fill="none" stroke="${OUT}" stroke-width="2"/>
    <ellipse cx="60" cy="52" rx="36" ry="44" fill="#ff4d7a" ${S}/>
    <ellipse cx="60" cy="52" rx="36" ry="44" fill="url(#gHi)"/>
    <path d="M54 96 h12 l-6 8z" fill="#ff4d7a" ${S}/>`),
  car: '', truck: '', // filled in by vehicles.ts (see itemSVG)
  sponge: svg(`
    <rect x="14" y="36" width="92" height="56" rx="16" fill="#ffd93b" ${S}/>
    <rect x="14" y="36" width="92" height="22" rx="10" fill="#3fbf5f" ${S}/>
    <circle cx="40" cy="74" r="4" fill="#e0b20f"/><circle cx="62" cy="80" r="3" fill="#e0b20f"/><circle cx="84" cy="70" r="5" fill="#e0b20f"/>`),
  key: svg(`
    <circle cx="36" cy="60" r="22" fill="url(#gGold)" ${S}/><circle cx="36" cy="60" r="8" fill="#fff" ${S}/>
    <path d="M56 54 h52 v12 h-8 v12 h-10 v-12 h-8 v10 h-10 v-10 h-16z" fill="url(#gGold)" ${S}/>`),
  star: svg(`
    <path d="M60 8 l15 32 l35 4 l-26 24 l7 35 l-31 -17 l-31 17 l7 -35 l-26 -24 l35 -4z" fill="url(#gGold)" ${S}/>
    <circle cx="48" cy="56" r="4" fill="${OUT}"/><circle cx="72" cy="56" r="4" fill="${OUT}"/>
    <path d="M50 70 q10 8 20 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`),
  heart: svg(`<path d="M60 104 q-50 -30 -50 -62 q0 -26 26 -26 q16 0 24 16 q8 -16 24 -16 q26 0 26 26 q0 32 -50 62z" fill="#ff4d6d" ${S}/>
    <path d="M60 104 q-50 -30 -50 -62 q0 -26 26 -26 q16 0 24 16 q8 -16 24 -16 q26 0 26 26 q0 32 -50 62z" fill="url(#gHi)"/>`),
  guitar: svg(`
    <path d="M70 46 l36 -36 l8 8 l-36 36z" fill="#8a5a2b" ${S}/>
    <path d="M40 46 q14 -6 22 4 q12 -2 14 12 q2 14 -12 18 q4 22 -20 30 q-30 6 -36 -20 q-4 -24 18 -30 q-4 -12 14 -14z" fill="#ff8a1f" ${S}/>
    <circle cx="46" cy="74" r="8" fill="#3b2416"/>
    <path d="M30 92 l76 -78" stroke="#fff" stroke-width="1.5"/>`),
  hat: svg(`
    <ellipse cx="60" cy="84" rx="54" ry="14" fill="#2f7de1" ${S}/>
    <path d="M28 82 q0 -54 32 -54 q32 0 32 54z" fill="#2f7de1" ${S}/>
    <path d="M28 70 q32 10 64 0 v10 q-32 10 -64 0z" fill="#ffd23f" ${S}/>`),
  crown: svg(`<path d="M16 92 l-4 -58 l26 24 l22 -36 l22 36 l26 -24 l-4 58z" fill="url(#gGold)" ${S}/>
    <circle cx="38" cy="78" r="6" fill="#ef3e36"/><circle cx="60" cy="74" r="7" fill="#2f7de1"/><circle cx="82" cy="78" r="6" fill="#3fbf5f"/>`),
  trumpet: svg(`<path d="M14 52 h50 l40 -26 v68 l-40 -26 h-50z" fill="url(#gGold)" ${S}/><rect x="30" y="40" width="10" height="16" fill="url(#gGold)" ${S}/>`),
  rocket: svg(`<path d="M60 8 q30 26 24 76 h-48 q-6 -50 24 -76z" fill="#eef2f7" ${S}/><circle cx="60" cy="48" r="11" fill="url(#gGlass)" ${S}/>
    <path d="M36 70 l-18 24 l20 -4z M84 70 l18 24 l-20 -4z" fill="#ef3e36" ${S}/><path d="M48 86 q12 30 24 0z" fill="#ff8a1f" ${S}/>`),
  sun: svg(`<circle cx="60" cy="60" r="30" fill="url(#gSun)" ${S}/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${60 + Math.cos(a) * 38} ${60 + Math.sin(a) * 38} L${60 + Math.cos(a) * 52} ${60 + Math.sin(a) * 52}" stroke="#ffb627" stroke-width="7" stroke-linecap="round"/>`; }).join('')}
    <circle cx="50" cy="56" r="4" fill="${OUT}"/><circle cx="70" cy="56" r="4" fill="${OUT}"/><path d="M50 68 q10 8 20 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`),
};

export function giftSVG(color = '#ff4d7a', ribbon = '#ffd23f'): string {
  return `<svg class="prop gift" viewBox="0 0 160 160" overflow="visible">
    <ellipse cx="80" cy="150" rx="64" ry="8" fill="#000" opacity=".15"/>
    <rect x="22" y="70" width="116" height="78" rx="8" fill="${color}" ${S}/>
    <rect x="22" y="70" width="116" height="78" rx="8" fill="url(#gShadeX)"/>
    <rect x="70" y="70" width="20" height="78" fill="${ribbon}" ${S}/>
    <g class="gift-lid">
      <rect x="14" y="50" width="132" height="26" rx="6" fill="${color}" ${S}/>
      <rect x="70" y="50" width="20" height="26" fill="${ribbon}" ${S}/>
      <path d="M80 50 q-36 -36 -44 -12 q-4 14 44 12z M80 50 q36 -36 44 -12 q4 14 -44 12z" fill="${ribbon}" ${S}/>
    </g>
  </svg>`;
}

// ---------------- HUD icons ----------------

export const ICONS: Record<string, string> = {
  home: `<svg viewBox="0 0 100 100"><path d="M14 50 L50 18 L86 50" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 46 v36 h18 v-20 h12 v20 h18 v-36" fill="#fff"/></svg>`,
  replay: `<svg viewBox="0 0 100 100"><path d="M20 40 h16 l22 -18 v56 l-22 -18 h-16z" fill="#fff"/><path d="M68 36 q10 14 0 28 M78 26 q20 24 0 48" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`,
  music: `<svg viewBox="0 0 100 100"><path d="M40 70 V24 l36 -8 v46" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><ellipse cx="32" cy="72" rx="12" ry="9" fill="#fff"/><ellipse cx="68" cy="64" rx="12" ry="9" fill="#fff"/></svg>`,
  musicOff: `<svg viewBox="0 0 100 100"><path d="M40 70 V24 l36 -8 v46" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round" opacity=".5"/><ellipse cx="32" cy="72" rx="12" ry="9" fill="#fff" opacity=".5"/><ellipse cx="68" cy="64" rx="12" ry="9" fill="#fff" opacity=".5"/><path d="M18 18 L82 82" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>`,
  fullscreen: `<svg viewBox="0 0 100 100"><path d="M18 38 V18 h20 M62 18 h20 v20 M82 62 v20 h-20 M38 82 h-20 v-20" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  lock: `<svg viewBox="0 0 100 100"><rect x="24" y="44" width="52" height="40" rx="8" fill="#fff"/><path d="M34 46 v-12 q0 -18 16 -18 q16 0 16 18 v12" fill="none" stroke="#fff" stroke-width="8"/><circle cx="50" cy="62" r="6" fill="#6a5acd"/></svg>`,
  next: `<svg viewBox="0 0 100 100"><path d="M64 20 L30 50 L64 80" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  book: `<svg viewBox="0 0 100 100"><path d="M50 26 q-18 -10 -38 -6 v58 q20 -4 38 6 q18 -10 38 -6 v-58 q-20 -4 -38 6z" fill="#fff"/><path d="M50 26 v58" stroke="#ff8a1f" stroke-width="4"/><path d="M26 40 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1z" fill="#ffc93c"/></svg>`,
  pause: `<svg viewBox="0 0 100 100"><rect x="28" y="22" width="16" height="56" rx="5" fill="#fff"/><rect x="56" y="22" width="16" height="56" rx="5" fill="#fff"/></svg>`,
  play: `<svg viewBox="0 0 100 100"><path d="M34 20 L78 50 L34 80z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>`,
  again: `<svg viewBox="0 0 100 100"><path d="M76 50 a26 26 0 1 1 -8 -19" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M58 18 l14 14 l-18 8z" fill="#fff"/></svg>`,
};

export function itemSVG(id: string): string {
  return ITEMS[id] || ITEMS.star;
}
