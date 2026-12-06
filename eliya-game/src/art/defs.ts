// Shared SVG gradients and filters, inserted once into the document.
export const OUT = '#3b2416'; // cartoon outline colour used across all art

export function installDefs(): void {
  if (document.getElementById('art-defs')) return;
  const holder = document.createElement('div');
  holder.innerHTML = `
<svg id="art-defs" width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <radialGradient id="gHi" cx="35%" cy="28%" r="70%">
      <stop offset="0" stop-color="#fff" stop-opacity=".55"/>
      <stop offset=".45" stop-color="#fff" stop-opacity=".12"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".22"/>
    </linearGradient>
    <linearGradient id="gShadeX" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity=".18"/>
      <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".18"/>
    </linearGradient>
    <linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e8fbff"/>
      <stop offset="1" stop-color="#7cc8e8"/>
    </linearGradient>
    <linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bff3ff"/>
      <stop offset="1" stop-color="#3fb4e6"/>
    </linearGradient>
    <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff1a8"/>
      <stop offset=".5" stop-color="#ffcc33"/>
      <stop offset="1" stop-color="#e69a12"/>
    </linearGradient>
    <radialGradient id="gSun" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fffbd1"/>
      <stop offset=".6" stop-color="#ffe066"/>
      <stop offset="1" stop-color="#ffb627"/>
    </radialGradient>
    <radialGradient id="gGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff" stop-opacity=".9"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="pStripe" width="24" height="24" patternUnits="userSpaceOnUse">
      <rect width="24" height="24" fill="#fff"/><rect width="24" height="10" fill="#ff6b5b"/>
    </pattern>
    <filter id="fSoft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
  </defs>
</svg>`;
  document.body.appendChild(holder.firstElementChild!);
}
