// Cars, trucks and the street furniture of Car City.

import { OUT } from './defs';
import { eliyaHeadSVG } from './characters';
import type { Look } from '../core/storage';

const S = `stroke="${OUT}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

const wheel = (cx: number, cy: number, r = 26) => `
  <g class="wheel" style="transform-origin:${cx}px ${cy}px">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#2b2b33" ${S}/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="#d9dde3" ${S}/>
    <path d="M${cx - r * 0.45} ${cy} h${r * 0.9} M${cx} ${cy - r * 0.45} v${r * 0.9}" stroke="#8a8f99" stroke-width="4"/>
  </g>`;

/** Family car seen from the side, facing right. Optional little Eliya in the window. */
export function carSVG(color = '#ff4d4d', look?: Look, kind: 'car' | 'sport' = 'car'): string {
  const driver = look
    ? `<foreignObject x="118" y="22" width="70" height="66"><div xmlns="http://www.w3.org/1999/xhtml" class="driver">${eliyaHeadSVG(look)}</div></foreignObject>`
    : '';
  if (kind === 'sport') {
    return `<svg class="vehicle car sport" viewBox="0 0 300 160" overflow="visible" style="--car:${color}">
      <ellipse cx="150" cy="150" rx="130" ry="9" fill="#000" opacity=".18"/>
      <path d="M14 112 q0 -26 30 -30 l50 -8 q30 -34 76 -32 q40 2 66 34 l36 8 q20 6 18 28 v14 h-276z" style="fill:var(--car)" ${S}/>
      <path d="M14 112 q0 -26 30 -30 l50 -8 q30 -34 76 -32 q40 2 66 34 l36 8 q20 6 18 28 v14 h-276z" fill="url(#gShade)"/>
      <path d="M108 74 q22 -24 54 -24 v26z M172 50 q28 2 46 26 h-46z" fill="url(#gGlass)" ${S}/>
      ${driver}
      <path d="M20 96 h40" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      <rect x="272" y="96" width="16" height="10" rx="4" fill="#fff6a8" ${S}/>
      <path d="M8 104 l-6 -22 h18z" style="fill:var(--car)" ${S}/>
      ${wheel(74, 124, 24)}${wheel(232, 124, 24)}
    </svg>`;
  }
  return `<svg class="vehicle car" viewBox="0 0 300 160" overflow="visible" style="--car:${color}">
    <ellipse cx="150" cy="150" rx="130" ry="9" fill="#000" opacity=".18"/>
    <path d="M18 116 v-30 q0 -14 14 -16 l46 -6 l32 -36 q8 -8 20 -8 h68 q12 0 20 10 l30 36 l26 4 q14 2 14 16 v30 q0 8 -8 8 h-254 q-8 0 -8 -8z" style="fill:var(--car)" ${S}/>
    <path d="M18 116 v-30 q0 -14 14 -16 l46 -6 l32 -36 q8 -8 20 -8 h68 q12 0 20 10 l30 36 l26 4 q14 2 14 16 v30 q0 8 -8 8 h-254 q-8 0 -8 -8z" fill="url(#gShade)"/>
    <path d="M96 64 l24 -28 q4 -4 10 -4 h22 v32z" fill="url(#gGlass)" ${S}/>
    <path d="M164 32 h30 q8 0 12 6 l22 26 h-64z" fill="url(#gGlass)" ${S}/>
    <path d="M158 70 v46" stroke="${OUT}" stroke-width="3" opacity=".5"/>
    ${driver}
    <rect x="128" y="78" width="18" height="6" rx="3" fill="#fff" opacity=".8"/><rect x="176" y="78" width="18" height="6" rx="3" fill="#fff" opacity=".8"/>
    <path d="M30 80 q40 -6 80 -8" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>
    <rect x="272" y="84" width="14" height="14" rx="5" fill="#fff6a8" ${S}/>
    <rect x="16" y="86" width="10" height="12" rx="3" fill="#ff8a8a" ${S}/>
    ${wheel(78, 122)}${wheel(222, 122)}
  </svg>`;
}

export function truckSVG(color = '#2f7de1', box = '#ffc93c'): string {
  return `<svg class="vehicle truck" viewBox="0 0 360 180" overflow="visible">
    <ellipse cx="180" cy="170" rx="160" ry="9" fill="#000" opacity=".18"/>
    <rect x="12" y="24" width="210" height="104" rx="10" fill="${box}" ${S}/>
    <rect x="12" y="24" width="210" height="104" rx="10" fill="url(#gShade)"/>
    <path d="M30 44 h174 M30 108 h174" stroke="#fff" stroke-width="5" opacity=".4" stroke-linecap="round"/>
    <path d="M228 52 h62 q14 0 22 14 l28 44 v22 q0 6 -6 6 h-106z" fill="${color}" ${S}/>
    <path d="M246 62 h40 q8 0 12 8 l16 28 h-68z" fill="url(#gGlass)" ${S}/>
    <rect x="12" y="122" width="328" height="16" rx="6" fill="#555" ${S}/>
    <rect x="330" y="106" width="12" height="12" rx="4" fill="#fff6a8" ${S}/>
    ${wheel(70, 142, 26)}${wheel(150, 142, 26)}${wheel(290, 142, 26)}
  </svg>`;
}

export function trafficLightSVG(): string {
  return `<svg class="traffic" viewBox="0 0 100 300" overflow="visible">
    <rect x="44" y="150" width="12" height="146" fill="#5b6270" ${S}/>
    <rect x="16" y="10" width="68" height="150" rx="20" fill="#2f3540" ${S}/>
    <circle class="tl-red" cx="50" cy="50" r="22" ${S}/>
    <circle class="tl-green" cx="50" cy="118" r="22" ${S}/>
  </svg>`;
}

export function gateSVG(): string {
  return `<svg class="gate" viewBox="0 0 360 220" overflow="visible">
    <rect x="18" y="90" width="40" height="126" rx="6" fill="#8a929e" ${S}/>
    <rect x="12" y="200" width="52" height="16" rx="4" fill="#5b6270" ${S}/>
    <g class="gate-arm" style="transform-origin:38px 110px">
      <rect x="30" y="98" width="320" height="24" rx="12" fill="#fff" ${S}/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${70 + i * 56}" y="99" width="26" height="22" fill="#ef3e36"/>`).join('')}
      <rect x="30" y="98" width="320" height="24" rx="12" fill="none" ${S}/>
    </g>
    <circle cx="38" cy="110" r="12" fill="#ffd23f" ${S}/>
  </svg>`;
}

export function pumpSVG(): string {
  return `<svg class="pump" viewBox="0 0 160 260" overflow="visible">
    <rect x="20" y="40" width="90" height="200" rx="14" fill="#3fbf5f" ${S}/>
    <rect x="20" y="40" width="90" height="200" rx="14" fill="url(#gShadeX)"/>
    <rect x="34" y="60" width="62" height="44" rx="8" fill="#e8fbff" ${S}/>
    <g class="pump-gauge"><rect x="40" y="94" width="50" height="6" rx="3" fill="#ccc"/><rect class="pump-fill" x="40" y="94" width="0" height="6" rx="3" fill="#ff8a1f"/></g>
    <path d="M65 66 q-12 14 -12 20 a12 12 0 0 0 24 0 q0 -6 -12 -20z" fill="#2b9b6f"/>
    <rect x="10" y="232" width="110" height="18" rx="6" fill="#5b6270" ${S}/>
    <path d="M110 120 q34 0 34 40 v40" fill="none" stroke="#2b2b33" stroke-width="8" stroke-linecap="round"/>
    <rect x="130" y="196" width="24" height="40" rx="6" fill="#2b2b33" ${S}/>
  </svg>`;
}

export function garageSVG(size: 'big' | 'small', color: string): string {
  const w = size === 'big' ? 420 : 300;
  const h = size === 'big' ? 300 : 230;
  const dw = size === 'big' ? 330 : 220;
  const dh = size === 'big' ? 190 : 140;
  return `<svg class="garage garage-${size}" viewBox="0 0 ${w} ${h}" overflow="visible">
    <path d="M10 ${h - 6} v${-(h - 80)} l${w / 2 - 10} -60 l${w / 2 - 10} 60 v${h - 80}z" fill="${color}" ${S}/>
    <path d="M10 ${h - 6} v${-(h - 80)} l${w / 2 - 10} -60 l${w / 2 - 10} 60 v${h - 80}z" fill="url(#gShadeX)"/>
    <path d="M0 80 l${w / 2} -70 l${w / 2} 70" fill="none" stroke="#b03030" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="${(w - dw) / 2}" y="${h - 6 - dh}" width="${dw}" height="${dh}" fill="#2f3540" ${S}/>
    <g class="garage-door"><rect x="${(w - dw) / 2}" y="${h - 6 - dh}" width="${dw}" height="${dh}" fill="#dfe6ee" ${S}/>
      ${Array.from({ length: 5 }, (_, i) => `<path d="M${(w - dw) / 2 + 6} ${h - 6 - dh + (i + 1) * dh / 6} h${dw - 12}" stroke="#a9b4c2" stroke-width="4"/>`).join('')}
    </g>
  </svg>`;
}

export function carWashSVG(): string {
  return `<svg class="carwash" viewBox="0 0 520 360" overflow="visible">
    <rect x="20" y="40" width="60" height="316" rx="10" fill="#2f7de1" ${S}/>
    <rect x="440" y="40" width="60" height="316" rx="10" fill="#2f7de1" ${S}/>
    <rect x="10" y="20" width="500" height="64" rx="18" fill="#5bb8f5" ${S}/>
    <circle cx="140" cy="52" r="18" fill="#fff" opacity=".8"/><circle cx="180" cy="44" r="12" fill="#fff" opacity=".8"/><circle cx="380" cy="52" r="16" fill="#fff" opacity=".8"/>
    <g class="wash-brush" style="transform-origin:110px 230px"><rect x="94" y="110" width="32" height="240" rx="16" fill="#ff4d7a" ${S}/></g>
    <g class="wash-brush" style="transform-origin:410px 230px"><rect x="394" y="110" width="32" height="240" rx="16" fill="#ffd23f" ${S}/></g>
  </svg>`;
}
