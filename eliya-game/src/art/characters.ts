// Eliya and the guide (Boomi), drawn as layered SVG so every limb can animate.
// Shared part classes (arm-l, arm-r, leg-l, leg-r, head, eye, upper, m-open...)
// are driven by pose classes in styles.css.

import { OUT } from './defs';
import type { Look } from '../core/storage';

const S = `stroke="${OUT}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

function hair(style: Look['hairStyle']): string {
  if (style === 'curly') {
    const pts = [[46, 84], [50, 62], [62, 46], [80, 36], [100, 32], [120, 36], [138, 46], [150, 62], [154, 84]];
    return `<g class="hair">${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 || i === 8 ? 13 : 17}" style="fill:var(--hair)" ${S}/>`).join('')}
      <path d="M52 78 q48 -44 96 0 q-48 -18 -96 0z" style="fill:var(--hair)"/></g>`;
  }
  if (style === 'spiky') {
    return `<path class="hair" d="M40 96 L42 64 L30 58 L54 50 L50 32 L72 40 L80 20 L94 36 L108 16 L116 36 L134 22 L134 42 L156 40 L148 58 L170 64 L158 72 L160 96 q-10 -26 -30 -30 q-30 10 -60 0 q-20 6 -30 30z" style="fill:var(--hair)" ${S}/>`;
  }
  return `<path class="hair" d="M40 98 q-8 -66 60 -66 q68 0 60 66 q-6 -24 -24 -32 q-8 12 -26 12 q8 -6 8 -14 q-16 14 -44 12 q8 -4 9 -11 q-26 10 -43 33z" style="fill:var(--hair)" ${S}/>
    <path d="M70 44 q20 -8 40 -6" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}

function eliyaHead(look: Look): string {
  return `
  <g class="head">
    <circle cx="40" cy="104" r="13" style="fill:var(--skin)" ${S}/>
    <circle cx="160" cy="104" r="13" style="fill:var(--skin)" ${S}/>
    <path d="M36 104 q4 -6 8 0" fill="none" stroke="${OUT}" stroke-width="2" opacity=".5"/>
    <path d="M156 104 q4 -6 8 0" fill="none" stroke="${OUT}" stroke-width="2" opacity=".5"/>
    <ellipse cx="100" cy="98" rx="62" ry="60" style="fill:var(--skin)" ${S}/>
    <ellipse cx="100" cy="98" rx="62" ry="60" fill="url(#gHi)"/>
    ${hair(look.hairStyle)}
    <path class="brow" d="M66 84 q12 -8 24 -2" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>
    <path class="brow" d="M110 82 q12 -6 24 2" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>
    <g class="eye"><ellipse cx="78" cy="104" rx="11" ry="13" fill="#fff" ${S}/><circle cx="80" cy="106" r="7.5" style="fill:var(--eyes)"/><circle cx="80" cy="106" r="3.5" fill="#1a0f08"/><circle cx="83" cy="102" r="3" fill="#fff"/></g>
    <g class="eye"><ellipse cx="122" cy="104" rx="11" ry="13" fill="#fff" ${S}/><circle cx="120" cy="106" r="7.5" style="fill:var(--eyes)"/><circle cx="120" cy="106" r="3.5" fill="#1a0f08"/><circle cx="123" cy="102" r="3" fill="#fff"/></g>
    <ellipse cx="62" cy="124" rx="10" ry="6" fill="#ff7d7d" opacity=".45"/>
    <ellipse cx="138" cy="124" rx="10" ry="6" fill="#ff7d7d" opacity=".45"/>
    <path d="M95 117 q5 5 10 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
    <g class="m-smile"><path d="M84 128 q16 18 32 0 q-16 5 -32 0z" fill="#9c2f2f" ${S}/><path d="M92 134 q8 5 16 0" stroke="#ff8f8f" stroke-width="3" fill="none"/></g>
    <g class="m-open"><ellipse cx="100" cy="134" rx="13" ry="12" fill="#8b2323" ${S}/><ellipse cx="100" cy="140" rx="8" ry="4" fill="#ff7b7b"/></g>
  </g>`;
}

export function lookVars(look: Look): string {
  return `--skin:${look.skin};--hair:${look.hair};--eyes:${look.eyes};--shirt:${look.shirt};--shorts:${look.shorts}`;
}

export function eliyaSVG(look: Look): string {
  const leg = (x: number, cls: string) => `
    <g class="leg ${cls}">
      <rect x="${x}" y="222" width="20" height="62" rx="9" style="fill:var(--skin)" ${S}/>
      <path d="M${x - 8} 290 q0 -16 16 -16 h10 q8 0 8 8 v8 z" fill="#e8483f" ${S}/>
      <rect x="${x - 10}" y="286" width="${38}" height="8" rx="4" fill="#fff" ${S}/>
      <path d="M${x + 2} 280 l8 0" stroke="#fff" stroke-width="2.5"/>
    </g>`;
  const arm = (x: number, cls: string, sleeveD: string, hx: number) => `
    <g class="arm ${cls}">
      <rect x="${x}" y="160" width="22" height="58" rx="11" style="fill:var(--skin)" ${S}/>
      <path d="${sleeveD}" style="fill:var(--shirt)" ${S}/>
      <circle cx="${hx}" cy="222" r="12.5" style="fill:var(--skin)" ${S}/>
    </g>`;
  return `
<svg class="ch ch-eliya" viewBox="0 0 200 320" style="${lookVars(look)}" overflow="visible">
  <ellipse class="shadow" cx="100" cy="300" rx="52" ry="9" fill="#000" opacity=".16"/>
  ${leg(78, 'leg-l')}
  ${leg(102, 'leg-r')}
  <g class="upper">
    <path d="M64 202 h72 l5 38 q0 7 -7 7 h-26 l-8 -18 l-8 18 h-26 q-7 0 -7 -7z" style="fill:var(--shorts)" ${S}/>
    <path d="M64 202 h72 l5 38 q0 7 -7 7 h-26 l-8 -18 l-8 18 h-26 q-7 0 -7 -7z" fill="url(#gShade)"/>
    <g class="torso">
      <path d="M58 162 q42 -16 84 0 l4 48 q-46 10 -92 0z" style="fill:var(--shirt)" ${S}/>
      <path d="M58 162 q42 -16 84 0 l4 48 q-46 10 -92 0z" fill="url(#gShadeX)"/>
      <path d="M84 156 q16 10 32 0" fill="none" stroke="${OUT}" stroke-width="3"/>
      <path d="M100 172 l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-10 6 l3 -11 l-8 -7 l11 -1z" fill="#fff" stroke="#e8483f" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
    ${arm(50, 'arm-l', 'M46 170 q2 -16 20 -14 l8 4 l-2 22 q-14 4 -26 -4z', 61)}
    ${arm(128, 'arm-r', 'M154 170 q-2 -16 -20 -14 l-8 4 l2 22 q14 4 26 -4z', 139)}
    ${eliyaHead(look)}
  </g>
</svg>`;
}

/** Just Eliya's head (for the car window, stickers and the map marker). */
export function eliyaHeadSVG(look: Look): string {
  return `<svg class="ch ch-eliya-head" viewBox="22 26 156 140" style="${lookVars(look)}" overflow="visible">${eliyaHead(look)}</svg>`;
}

export function guideSVG(): string {
  const leg = (x: number, cls: string) => `
    <g class="leg ${cls}">
      <rect x="${x}" y="300" width="24" height="76" rx="11" fill="#d9a06f" ${S}/>
      <path d="M${x - 4} 360 h32 v26 h-32z" fill="#8a5a2b" ${S}/>
      <path d="M${x - 12} 398 q0 -16 18 -16 h22 q8 0 8 10 v6z" fill="#6b4220" ${S}/>
      <rect x="${x - 14}" y="394" width="50" height="9" rx="4" fill="#3d2614"/>
    </g>`;
  const arm = (x: number, cls: string, sleeve: string, hx: number) => `
    <g class="arm ${cls}">
      <rect x="${x}" y="168" width="26" height="92" rx="13" fill="#e2a87d" ${S}/>
      <path d="${sleeve}" fill="url(#pStripe)" ${S}/>
      <circle cx="${hx}" cy="266" r="16" fill="#e2a87d" ${S}/>
      <path d="M${hx - 8} 262 q8 -6 16 0" fill="none" stroke="${OUT}" stroke-width="2" opacity=".5"/>
    </g>`;
  return `
<svg class="ch ch-guide" viewBox="0 0 220 420" overflow="visible">
  <ellipse class="shadow" cx="110" cy="404" rx="70" ry="10" fill="#000" opacity=".16"/>
  ${leg(82, 'leg-l')}
  ${leg(116, 'leg-r')}
  <g class="upper">
    <path d="M60 262 h100 l8 52 q0 6 -6 6 h-38 l-14 -26 l-14 26 h-38 q-6 0 -6 -6z" fill="#c9a46a" ${S}/>
    <path d="M60 262 h100 l8 52 q0 6 -6 6 h-38 l-14 -26 l-14 26 h-38 q-6 0 -6 -6z" fill="url(#gShade)"/>
    <g class="torso">
      <path d="M54 172 q56 -22 112 0 l6 98 q-62 12 -124 0z" fill="url(#pStripe)" ${S}/>
      <path d="M54 172 q20 -8 34 -10 l6 112 q-22 0 -46 -4z" fill="#1fa39a" ${S}/>
      <path d="M166 172 q-20 -8 -34 -10 l-6 112 q22 0 46 -4z" fill="#1fa39a" ${S}/>
      <rect x="60" y="214" width="22" height="20" rx="4" fill="#178a82" ${S}/>
      <rect x="138" y="214" width="22" height="20" rx="4" fill="#178a82" ${S}/>
      <path d="M54 172 q56 -22 112 0 l6 98 q-62 12 -124 0z" fill="url(#gShadeX)"/>
      <path d="M84 160 l26 26 l26 -26 q-26 -8 -52 0z" fill="#ff4d4d" ${S}/>
      <circle cx="110" cy="186" r="6" fill="#ffd23f" ${S}/>
    </g>
    ${arm(42, 'arm-l', 'M38 186 q0 -22 26 -22 l10 6 l-4 30 q-18 4 -32 -4z', 55)}
    ${arm(152, 'arm-r', 'M182 186 q0 -22 -26 -22 l-10 6 l4 30 q18 4 32 -4z', 165)}
    <g class="head">
      <circle cx="56" cy="108" r="13" fill="#e2a87d" ${S}/>
      <circle cx="164" cy="108" r="13" fill="#e2a87d" ${S}/>
      <path d="M58 84 q-10 30 4 52 l-10 -4 q-14 -30 6 -48z" fill="#4a2a16"/>
      <path d="M162 84 q10 30 -4 52 l10 -4 q14 -30 -6 -48z" fill="#4a2a16"/>
      <ellipse cx="110" cy="106" rx="54" ry="58" fill="#e2a87d" ${S}/>
      <ellipse cx="110" cy="106" rx="54" ry="58" fill="url(#gHi)"/>
      <circle cx="80" cy="122" r="2" fill="#b86a42"/><circle cx="86" cy="127" r="2" fill="#b86a42"/><circle cx="76" cy="128" r="2" fill="#b86a42"/>
      <circle cx="140" cy="122" r="2" fill="#b86a42"/><circle cx="134" cy="127" r="2" fill="#b86a42"/><circle cx="144" cy="128" r="2" fill="#b86a42"/>
      <path class="brow" d="M72 88 q14 -12 28 -4" fill="none" stroke="#4a2a16" stroke-width="6" stroke-linecap="round"/>
      <path class="brow" d="M120 84 q14 -8 28 4" fill="none" stroke="#4a2a16" stroke-width="6" stroke-linecap="round"/>
      <g class="eye"><ellipse cx="88" cy="106" rx="12" ry="14" fill="#fff" ${S}/><circle cx="90" cy="108" r="7" fill="#2f6b3a"/><circle cx="90" cy="108" r="3.4" fill="#111"/><circle cx="93" cy="104" r="3" fill="#fff"/></g>
      <g class="eye"><ellipse cx="132" cy="106" rx="12" ry="14" fill="#fff" ${S}/><circle cx="130" cy="108" r="7" fill="#2f6b3a"/><circle cx="130" cy="108" r="3.4" fill="#111"/><circle cx="133" cy="104" r="3" fill="#fff"/></g>
      <path d="M104 112 q6 14 12 0" fill="#d18e64" stroke="${OUT}" stroke-width="3"/>
      <ellipse cx="72" cy="132" rx="9" ry="5" fill="#ff7d7d" opacity=".45"/>
      <ellipse cx="148" cy="132" rx="9" ry="5" fill="#ff7d7d" opacity=".45"/>
      <g class="m-smile"><path d="M86 140 q24 28 48 0 q-24 8 -48 0z" fill="#8b2323" ${S}/><path d="M92 141 q18 5 36 0 v4 q-18 4 -36 0z" fill="#fff"/></g>
      <g class="m-open"><ellipse cx="110" cy="148" rx="17" ry="15" fill="#8b2323" ${S}/><path d="M96 140 h28 v4 h-28z" fill="#fff"/><ellipse cx="110" cy="155" rx="10" ry="5" fill="#ff7b7b"/></g>
      <g class="hat">
        <path d="M66 66 q4 -46 44 -46 q40 0 44 46z" fill="#e8a33d" ${S}/>
        <path d="M66 66 q4 -46 44 -46 q40 0 44 46z" fill="url(#gShadeX)"/>
        <path d="M68 58 q42 -12 84 0 l2 10 q-44 -10 -88 0z" fill="#7a3e12" ${S}/>
        <ellipse cx="110" cy="66" rx="88" ry="15" fill="#f0b552" ${S}/>
        <ellipse cx="110" cy="62" rx="70" ry="7" fill="#fff" opacity=".25"/>
        <path d="M146 56 q18 -26 32 -24 q-8 18 -32 24z" fill="#3fbf5f" ${S}/>
        <path d="M150 54 q12 -12 24 -18" stroke="#1f7a37" stroke-width="2" fill="none"/>
      </g>
    </g>
  </g>
</svg>`;
}
