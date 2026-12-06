// Farm and jungle animals. Each is a 200x200 SVG with animatable parts:
// .a-all (whole body), .a-head, .a-tail, .a-eye, .a-mopen (open mouth), .a-leg

import { OUT } from './defs';

const S = `stroke="${OUT}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const eye = (x: number, y: number, r = 9) => `
  <g class="a-eye"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="#fff" ${S}/>
  <circle cx="${x + 1}" cy="${y + 2}" r="${r * 0.62}" fill="#24140a"/><circle cx="${x + 3}" cy="${y - 2}" r="${r * 0.28}" fill="#fff"/></g>`;

const shadow = (rx = 60) => `<ellipse cx="100" cy="190" rx="${rx}" ry="8" fill="#000" opacity=".15"/>`;

const wrap = (id: string, body: string) =>
  `<svg class="animal an-${id}" viewBox="0 0 200 200" overflow="visible">${shadow()}<g class="a-all">${body}</g></svg>`;

const DOG = wrap('dog', `
  <path class="a-tail" d="M140 150 q34 -10 30 -44 q-2 -8 -8 -2 q0 26 -26 34z" fill="#c98a4b" ${S}/>
  <ellipse cx="100" cy="146" rx="46" ry="40" fill="#c98a4b" ${S}/>
  <ellipse cx="100" cy="152" rx="26" ry="28" fill="#f6e0bf"/>
  <rect class="a-leg" x="70" y="160" width="22" height="30" rx="10" fill="#c98a4b" ${S}/>
  <rect class="a-leg" x="108" y="160" width="22" height="30" rx="10" fill="#c98a4b" ${S}/>
  <ellipse cx="81" cy="188" rx="13" ry="6" fill="#f6e0bf" ${S}/><ellipse cx="119" cy="188" rx="13" ry="6" fill="#f6e0bf" ${S}/>
  <path d="M74 112 h52 l-6 12 h-40z" fill="#e8483f" ${S}/><circle cx="100" cy="126" r="7" fill="url(#gGold)" ${S}/>
  <g class="a-head">
    <path d="M58 52 q-24 6 -18 50 q4 14 16 4 q10 -22 12 -48z" fill="#7a4a25" ${S}/>
    <path d="M142 52 q24 6 18 50 q-4 14 -16 4 q-10 -22 -12 -48z" fill="#7a4a25" ${S}/>
    <ellipse cx="100" cy="74" rx="44" ry="40" fill="#c98a4b" ${S}/>
    <ellipse cx="100" cy="74" rx="44" ry="40" fill="url(#gHi)"/>
    <ellipse cx="120" cy="64" rx="16" ry="14" fill="#7a4a25" opacity=".75"/>
    ${eye(84, 66)}${eye(118, 66)}
    <ellipse cx="100" cy="94" rx="24" ry="17" fill="#f6e0bf" ${S}/>
    <ellipse cx="100" cy="85" rx="9" ry="6.5" fill="#2a1a10"/><ellipse cx="97" cy="83" rx="3" ry="2" fill="#fff" opacity=".7"/>
    <path d="M100 91 v6 M90 98 q10 8 20 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
    <g class="a-mopen"><path d="M88 100 q12 16 24 0z" fill="#8b2323" ${S}/><path d="M94 104 q6 14 12 0" fill="#ff6f7d" ${S}/></g>
  </g>`);

const CAT = wrap('cat', `
  <path class="a-tail" d="M136 168 q46 0 34 -60 q-4 -10 -10 -2 q8 44 -26 50z" fill="#f4a340" ${S}/>
  <ellipse cx="100" cy="150" rx="40" ry="38" fill="#f4a340" ${S}/>
  <path d="M74 132 q8 4 6 12 M126 132 q-8 4 -6 12 M80 160 q8 2 8 10" stroke="#c46f12" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="158" rx="20" ry="24" fill="#fff3dd"/>
  <ellipse class="a-leg" cx="82" cy="184" rx="14" ry="8" fill="#fff3dd" ${S}/><ellipse class="a-leg" cx="118" cy="184" rx="14" ry="8" fill="#fff3dd" ${S}/>
  <g class="a-head">
    <path d="M62 66 l-6 -44 l36 22z" fill="#f4a340" ${S}/><path d="M66 54 l-4 -22 l18 12z" fill="#ffb3c1"/>
    <path d="M138 66 l6 -44 l-36 22z" fill="#f4a340" ${S}/><path d="M134 54 l4 -22 l-18 12z" fill="#ffb3c1"/>
    <ellipse cx="100" cy="80" rx="46" ry="38" fill="#f4a340" ${S}/>
    <ellipse cx="100" cy="80" rx="46" ry="38" fill="url(#gHi)"/>
    <path d="M100 44 v14 M88 46 l4 12 M112 46 l-4 12" stroke="#c46f12" stroke-width="5" stroke-linecap="round"/>
    ${eye(82, 76, 10)}${eye(118, 76, 10)}
    <path d="M94 94 h12 l-6 7z" fill="#ff7d9a" ${S}/>
    <path d="M100 101 q-6 8 -12 2 M100 101 q6 8 12 2" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
    <path d="M58 92 l-24 -4 M58 99 l-24 4 M142 92 l24 -4 M142 99 l24 4" stroke="${OUT}" stroke-width="2.5" stroke-linecap="round"/>
    <g class="a-mopen"><ellipse cx="100" cy="108" rx="8" ry="7" fill="#8b2323" ${S}/></g>
  </g>`);

const COW = wrap('cow', `
  <path class="a-tail" d="M150 130 q24 10 18 46" fill="none" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
  <ellipse class="a-tail" cx="168" cy="180" rx="7" ry="9" fill="#2a2a2a"/>
  <rect class="a-leg" x="64" y="150" width="20" height="38" rx="8" fill="#fff" ${S}/><rect class="a-leg" x="118" y="150" width="20" height="38" rx="8" fill="#fff" ${S}/>
  <rect x="64" y="178" width="20" height="10" rx="3" fill="#4a3426"/><rect x="118" y="178" width="20" height="10" rx="3" fill="#4a3426"/>
  <ellipse cx="102" cy="134" rx="56" ry="38" fill="#fff" ${S}/>
  <path d="M70 116 q14 -8 20 6 q-4 16 -20 10 q-8 -8 0 -16z M122 140 q16 -6 18 8 q-6 12 -20 6 q-6 -8 2 -14z" fill="#2a2a2a"/>
  <ellipse cx="102" cy="162" rx="14" ry="8" fill="#ffb6c1" ${S}/>
  <g class="a-head">
    <path d="M60 52 q-10 -20 6 -26 q-2 14 8 22z" fill="#f1e2b6" ${S}/><path d="M140 52 q10 -20 -6 -26 q2 14 -8 22z" fill="#f1e2b6" ${S}/>
    <ellipse cx="48" cy="70" rx="18" ry="9" fill="#fff" ${S} transform="rotate(-18 48 70)"/>
    <ellipse cx="152" cy="70" rx="18" ry="9" fill="#fff" ${S} transform="rotate(18 152 70)"/>
    <ellipse cx="100" cy="72" rx="40" ry="38" fill="#fff" ${S}/>
    <ellipse cx="100" cy="72" rx="40" ry="38" fill="url(#gHi)"/>
    <path d="M118 42 q20 4 20 26 q-14 2 -22 -12z" fill="#2a2a2a"/>
    ${eye(84, 68)}${eye(116, 68)}
    <ellipse cx="100" cy="100" rx="32" ry="20" fill="#ffb6c1" ${S}/>
    <ellipse cx="88" cy="98" rx="5" ry="6" fill="#c2667a"/><ellipse cx="112" cy="98" rx="5" ry="6" fill="#c2667a"/>
    <g class="a-mopen"><ellipse cx="100" cy="112" rx="12" ry="6" fill="#8b2323" ${S}/></g>
  </g>`);

const DUCK = wrap('duck', `
  <path class="a-leg" d="M78 176 l-10 12 h24z M118 176 l-10 12 h24z" fill="#ff9a1f" ${S}/>
  <ellipse cx="104" cy="140" rx="54" ry="40" fill="#ffd93b" ${S}/>
  <ellipse cx="104" cy="140" rx="54" ry="40" fill="url(#gHi)"/>
  <path class="a-tail" d="M150 124 l22 -16 l-6 26z" fill="#ffd93b" ${S}/>
  <path d="M96 128 q26 -10 40 10 q-16 18 -40 4z" fill="#f2c021" ${S}/>
  <g class="a-head">
    <circle cx="82" cy="76" r="38" fill="#ffd93b" ${S}/>
    <circle cx="82" cy="76" r="38" fill="url(#gHi)"/>
    ${eye(70, 68)}${eye(98, 68)}
    <path d="M60 92 q24 -10 48 0 q-4 10 -24 10 q-20 0 -24 -10z" fill="#ff9a1f" ${S}/>
    <g class="a-mopen"><path d="M62 96 q22 18 44 0 q-22 6 -44 0z" fill="#e0670b" ${S}/></g>
    <path d="M74 40 q8 -16 18 -4" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
  </g>`);

const HORSE = wrap('horse', `
  <path class="a-tail" d="M150 120 q34 6 26 60 q-14 -10 -18 -30 q-4 14 -14 18 q4 -26 -4 -40z" fill="#5a3520" ${S}/>
  <rect class="a-leg" x="62" y="146" width="18" height="40" rx="7" fill="#a0643a" ${S}/><rect class="a-leg" x="124" y="146" width="18" height="40" rx="7" fill="#a0643a" ${S}/>
  <rect x="60" y="178" width="22" height="10" rx="3" fill="#3d2614"/><rect x="122" y="178" width="22" height="10" rx="3" fill="#3d2614"/>
  <ellipse cx="104" cy="128" rx="54" ry="34" fill="#a0643a" ${S}/>
  <ellipse cx="104" cy="128" rx="54" ry="34" fill="url(#gHi)"/>
  <g class="a-head">
    <path d="M70 116 q-10 -40 8 -70 l26 4 q-6 30 6 56z" fill="#a0643a" ${S}/>
    <path d="M78 46 q-14 -2 -16 -18 q14 0 22 10z" fill="#a0643a" ${S}/>
    <path d="M98 50 q8 -14 0 -26 q-8 10 -14 20z" fill="#a0643a" ${S}/>
    <ellipse cx="82" cy="64" rx="28" ry="26" fill="#a0643a" ${S}/>
    <path d="M100 46 q16 14 14 40 q12 -10 10 -26 q10 12 6 30 q14 -20 -4 -50 q-14 -10 -26 6z" fill="#5a3520" ${S}/>
    <ellipse cx="66" cy="92" rx="24" ry="20" fill="#d9a77b" ${S}/>
    ${eye(76, 60)}${eye(98, 62, 7)}
    <ellipse cx="58" cy="92" rx="4" ry="5" fill="#5a3520"/><ellipse cx="74" cy="92" rx="4" ry="5" fill="#5a3520"/>
    <path d="M56 104 q10 6 20 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
    <g class="a-mopen"><ellipse cx="66" cy="106" rx="10" ry="6" fill="#8b2323" ${S}/><rect x="60" y="100" width="12" height="4" fill="#fff"/></g>
  </g>`);

const MONKEY = wrap('monkey', `
  <path class="a-tail" d="M136 166 q44 6 40 -32 q-2 -20 -18 -14 q-10 6 0 14 q8 -2 8 6 q-2 18 -32 14z" fill="#8b5a2b" ${S}/>
  <ellipse cx="100" cy="148" rx="38" ry="38" fill="#8b5a2b" ${S}/>
  <ellipse cx="100" cy="154" rx="24" ry="26" fill="#f2c9a0"/>
  <ellipse class="a-leg" cx="80" cy="184" rx="15" ry="8" fill="#8b5a2b" ${S}/><ellipse class="a-leg" cx="120" cy="184" rx="15" ry="8" fill="#8b5a2b" ${S}/>
  <g class="a-head">
    <circle cx="52" cy="80" r="17" fill="#8b5a2b" ${S}/><circle cx="52" cy="80" r="9" fill="#f2c9a0"/>
    <circle cx="148" cy="80" r="17" fill="#8b5a2b" ${S}/><circle cx="148" cy="80" r="9" fill="#f2c9a0"/>
    <circle cx="100" cy="76" r="42" fill="#8b5a2b" ${S}/>
    <circle cx="100" cy="76" r="42" fill="url(#gHi)"/>
    <path d="M100 58 q-34 -12 -34 22 q0 30 34 30 q34 0 34 -30 q0 -34 -34 -22z" fill="#f2c9a0" ${S}/>
    <path d="M86 44 q14 -14 28 0" fill="none" stroke="#5e3a19" stroke-width="5" stroke-linecap="round"/>
    ${eye(86, 74)}${eye(114, 74)}
    <ellipse cx="95" cy="90" rx="2.5" ry="2" fill="#5e3a19"/><ellipse cx="105" cy="90" rx="2.5" ry="2" fill="#5e3a19"/>
    <path d="M84 98 q16 12 32 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
    <g class="a-mopen"><ellipse cx="100" cy="102" rx="12" ry="8" fill="#8b2323" ${S}/></g>
  </g>`);

const SHEEP = wrap('sheep', `
  <rect class="a-leg" x="70" y="150" width="14" height="36" rx="6" fill="#4a4a52" ${S}/><rect class="a-leg" x="118" y="150" width="14" height="36" rx="6" fill="#4a4a52" ${S}/>
  ${[[60, 120], [80, 102], [104, 98], [128, 104], [146, 122], [140, 146], [116, 158], [90, 158], [66, 146], [100, 128]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="#fbfbf7" ${S}/>`).join('')}
  ${[[60, 120], [80, 102], [104, 98], [128, 104], [146, 122], [140, 146], [116, 158], [90, 158], [66, 146]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="#fbfbf7"/>`).join('')}
  <ellipse cx="104" cy="128" rx="44" ry="30" fill="#fbfbf7"/>
  <ellipse cx="104" cy="120" rx="50" ry="36" fill="url(#gHi)"/>
  <g class="a-head">
    <ellipse cx="54" cy="78" rx="16" ry="8" fill="#4a4a52" ${S} transform="rotate(-25 54 78)"/>
    <ellipse cx="114" cy="78" rx="16" ry="8" fill="#4a4a52" ${S} transform="rotate(25 114 78)"/>
    <ellipse cx="84" cy="88" rx="30" ry="34" fill="#4a4a52" ${S}/>
    <circle cx="72" cy="56" r="13" fill="#fbfbf7" ${S}/><circle cx="86" cy="50" r="14" fill="#fbfbf7" ${S}/><circle cx="100" cy="58" r="12" fill="#fbfbf7" ${S}/>
    ${eye(74, 84, 8)}${eye(96, 84, 8)}
    <path d="M78 106 q6 6 12 0" fill="none" stroke="#ddd" stroke-width="3" stroke-linecap="round"/>
    <g class="a-mopen"><ellipse cx="84" cy="110" rx="8" ry="6" fill="#8b2323" stroke="#ddd" stroke-width="2"/></g>
  </g>`);

const LION = wrap('lion', `
  <path class="a-tail" d="M138 160 q36 4 34 -36" fill="none" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/>
  <path class="a-tail" d="M168 112 q14 4 8 18 q-14 4 -12 -14z" fill="#b5531b" ${S}/>
  <ellipse cx="100" cy="150" rx="42" ry="38" fill="#f2b33d" ${S}/>
  <ellipse cx="100" cy="156" rx="24" ry="26" fill="#fde3a7"/>
  <ellipse class="a-leg" cx="80" cy="184" rx="15" ry="8" fill="#f2b33d" ${S}/><ellipse class="a-leg" cx="120" cy="184" rx="15" ry="8" fill="#f2b33d" ${S}/>
  <g class="a-head">
    <path d="${(() => { let d = ''; const n = 14; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; const r = i % 2 ? 50 : 62; d += `${i ? 'L' : 'M'}${(100 + Math.cos(a) * r).toFixed(1)} ${(78 + Math.sin(a) * r).toFixed(1)} `; } return d + 'Z'; })()}" fill="#c9661f" ${S}/>
    <circle cx="66" cy="46" r="11" fill="#f2b33d" ${S}/><circle cx="134" cy="46" r="11" fill="#f2b33d" ${S}/>
    <circle cx="100" cy="80" r="38" fill="#f2b33d" ${S}/>
    <circle cx="100" cy="80" r="38" fill="url(#gHi)"/>
    ${eye(86, 74)}${eye(114, 74)}
    <ellipse cx="100" cy="98" rx="20" ry="13" fill="#fde3a7" ${S}/>
    <path d="M92 90 h16 l-8 8z" fill="#7a3e12" ${S}/>
    <path d="M100 98 v4 M92 106 q8 5 16 0" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
    <g class="a-mopen"><path d="M86 104 q14 22 28 0z" fill="#8b2323" ${S}/><path d="M90 104 l3 6 l3 -6 M104 104 l3 6 l3 -6" fill="#fff"/></g>
  </g>`);

const PARROT = wrap('parrot', `
  <path class="a-tail" d="M96 150 l-10 44 l14 -6 l6 10 l4 -46z" fill="#2f7de1" ${S}/>
  <ellipse cx="100" cy="122" rx="34" ry="44" fill="#ef3e36" ${S}/>
  <ellipse cx="100" cy="122" rx="34" ry="44" fill="url(#gHi)"/>
  <path class="a-wing" d="M124 104 q30 20 10 64 q-24 -12 -24 -44z" fill="#ffcf2e" ${S}/>
  <path d="M130 140 q10 8 4 28 q-12 -8 -10 -24z" fill="#2f7de1"/>
  <path class="a-leg" d="M88 164 v14 M112 164 v14" stroke="#7a5a3a" stroke-width="5" stroke-linecap="round"/>
  <g class="a-head">
    <circle cx="96" cy="70" r="32" fill="#ef3e36" ${S}/>
    <ellipse cx="86" cy="70" rx="14" ry="16" fill="#fff" ${S}/>
    <circle cx="86" cy="70" r="6" fill="#1a1a1a"/><circle cx="88" cy="67" r="2.2" fill="#fff"/>
    <path d="M66 72 q-20 6 -18 26 q10 -4 22 -10z" fill="#3a3a3a" ${S}/>
    <g class="a-mopen"><path d="M66 82 q-2 10 6 12 l4 -8z" fill="#8b2323"/></g>
    <path d="M96 40 q4 -16 18 -12 q-8 4 -6 14z" fill="#ef3e36" ${S}/>
  </g>`);

export const ANIMALS = { dog: DOG, cat: CAT, cow: COW, duck: DUCK, horse: HORSE, monkey: MONKEY, sheep: SHEEP, lion: LION, parrot: PARROT };
export type AnimalId = keyof typeof ANIMALS;

export interface AnimalInfo {
  id: AnimalId;
  name: string;      // Hebrew noun
  def: string;       // with ה- prefix
  sound: string;     // spoken onomatopoeia
  food: string;      // food art id
  foodName: string;
  verb: string;      // action verb for level-2 phrases (masc/fem matches animal)
  verbFast: string;  // level-3 sentence
  fem?: boolean;     // grammatical gender
}

export const ANIMAL_INFO: Record<Exclude<AnimalId, 'parrot'>, AnimalInfo> = {
  dog:    { id: 'dog',    name: 'כלב',   def: 'הכלב',   sound: 'הַב הַב!',      food: 'bone',   foodName: 'עצם',   verb: 'כלב רץ',      verbFast: 'הכלב רץ מהר' },
  cat:    { id: 'cat',    name: 'חתול',  def: 'החתול',  sound: 'מְיָאוּ!',       food: 'fish',   foodName: 'דג',    verb: 'חתול ישן',    verbFast: 'החתול ישן במיטה' },
  cow:    { id: 'cow',    name: 'פרה',   def: 'הפרה',   sound: 'מוּוּוּ!',       food: 'hay',    foodName: 'עשב',   verb: 'פרה אוכלת',   verbFast: 'הפרה אוכלת עשב', fem: true },
  duck:   { id: 'duck',   name: 'ברווז', def: 'הברווז', sound: 'גַּע גַּע!',     food: 'bread',  foodName: 'לחם',   verb: 'ברווז שוחה',  verbFast: 'הברווז שוחה במים' },
  horse:  { id: 'horse',  name: 'סוס',   def: 'הסוס',   sound: 'אִיהַהַה!',     food: 'carrot', foodName: 'גזר',   verb: 'סוס קופץ',    verbFast: 'הסוס קופץ גבוה' },
  monkey: { id: 'monkey', name: 'קוף',   def: 'הקוף',   sound: 'אוּ אוּ אָה אָה!', food: 'banana', foodName: 'בננה',  verb: 'קוף קופץ',    verbFast: 'הקוף קופץ על העץ' },
  sheep:  { id: 'sheep',  name: 'כבשה',  def: 'הכבשה',  sound: 'מֶהֶה!',        food: 'hay',    foodName: 'עשב',   verb: 'כבשה הולכת',  verbFast: 'הכבשה הולכת לאט', fem: true },
  lion:   { id: 'lion',   name: 'אריה',  def: 'האריה',  sound: 'רוֹאָאָר!',      food: 'bone',   foodName: 'עצם',   verb: 'אריה שואג',   verbFast: 'האריה שואג חזק' },
};

export function animalSVG(id: AnimalId): string { return ANIMALS[id]; }
