/* ══════════════════════════════════════════
   TRUCKS.JS — SVG truck visualisation
   Square-root scaling · dust fill levels
   Office 640kg | Traffic 1920kg | Construction 3360kg
══════════════════════════════════════════ */

(function() {

  const TRUCK_DATA = [
    {
      label:    'Office Worker',
      kg:       640,
      scale:    1.0,          // √1
      w:        200,
      h:        100,
      fill:     0.60,
      color:    '#c8a96e',
      dark:     '#8a7040',
      dustCol:  '#c8a96e',
    },
    {
      label:    'Traffic Police',
      kg:       1920,
      scale:    1.732,        // √3
      w:        346,
      h:        173,
      fill:     0.80,
      color:    '#b07d3a',
      dark:     '#7a5520',
      dustCol:  '#b07d3a',
    },
    {
      label:    'Construction Worker',
      kg:       3360,
      scale:    2.291,        // √5.25
      w:        458,
      h:        229,
      fill:     1.00,
      color:    '#8b5a1a',
      dark:     '#5a3a0a',
      dustCol:  '#8b5a1a',
    },
  ];

  function buildTruckSVG(data, index) {
    const { label, kg, w, h, fill, color, dark, dustCol } = data;
    const svgW = w + 60;   // extra space for cab
    const svgH = h + 70;   // room for wheels and shadow

    const dustH = Math.floor(h * fill);
    const dustY = h - dustH;

    // Wheel radius scaled
    const wr  = Math.max(14, Math.floor(h * 0.18));
    const wr2 = Math.floor(wr * 0.45);

    const wrapper = document.createElement('div');
    wrapper.className = 'truck-wrapper';
    wrapper.style.transitionDelay = (index * 0.2) + 's';

    wrapper.innerHTML = `
      <div class="truck-kg">${kg.toLocaleString()} kg</div>
      <div class="truck-persona">${label}</div>
      <svg viewBox="0 0 ${svgW} ${svgH + 10}"
           width="${svgW}" height="${svgH + 10}"
           xmlns="http://www.w3.org/2000/svg"
           style="overflow:visible">

        <!-- Shadow -->
        <ellipse cx="${svgW * 0.45}" cy="${svgH}" rx="${svgW * 0.44}" ry="8"
                 fill="rgba(0,0,0,0.18)" />

        <!-- Truck body outline -->
        <rect x="0" y="10" width="${w}" height="${h}"
              rx="6" ry="6"
              fill="#3a2e20" stroke="${color}" stroke-width="1.5"/>

        <!-- Dust fill with animated entrance -->
        <clipPath id="clip-${index}">
          <rect x="2" y="${10 + dustY + 2}" width="${w - 4}" height="${dustH - 2}" rx="4"/>
        </clipPath>
        <g clip-path="url(#clip-${index})">
          <rect x="2" y="${10 + dustY + 2}"
                width="0" height="${dustH - 2}"
                rx="4"
                fill="${color}"
                class="dust-rect-${index}"
                style="transition: width 1.6s cubic-bezier(0.23,1,0.32,1)"/>
          <!-- Dust texture lines -->
          ${buildDustTexture(w, dustH, dustY, color, dark)}
        </g>

        <!-- Fill level label -->
        <text x="${w / 2}" y="${10 + dustY + Math.max(16, dustH / 2)}"
              text-anchor="middle"
              font-family="Roboto Mono, monospace"
              font-size="${Math.max(10, Math.min(16, h * 0.12))}px"
              fill="${dark}"
              opacity="0.8">${Math.round(fill * 100)}% capacity</text>

        <!-- Truck cab -->
        <rect x="${w}" y="${h * 0.2 + 10}" width="${50}" height="${h * 0.7}"
              rx="5" ry="5"
              fill="#2a2218" stroke="${color}" stroke-width="1.2"/>
        <!-- Cab window -->
        <rect x="${w + 6}" y="${h * 0.28 + 10}" width="34" height="${h * 0.3}"
              rx="3"
              fill="#4a6070" opacity="0.8"/>
        <!-- Windscreen glare -->
        <line x1="${w + 10}" y1="${h * 0.3 + 10}" x2="${w + 20}" y2="${h * 0.42 + 10}"
              stroke="rgba(255,255,255,0.3)" stroke-width="1.5" stroke-linecap="round"/>

        <!-- Exhaust pipe -->
        <rect x="${w + 38}" y="${h * 0.12 + 10}" width="6" height="${h * 0.2}"
              rx="2" fill="#3a2e20"/>
        <!-- Exhaust smoke (circles) -->
        ${buildSmoke(w + 41, h * 0.12 + 10)}

        <!-- Wheels -->
        <!-- Rear wheels (2) -->
        <circle cx="${w * 0.22}" cy="${h + 10 + wr * 0.5}" r="${wr}"
                fill="#1a1410" stroke="${color}" stroke-width="1.2"/>
        <circle cx="${w * 0.22}" cy="${h + 10 + wr * 0.5}" r="${wr2}"
                fill="#2a2010"/>
        <circle cx="${w * 0.38}" cy="${h + 10 + wr * 0.5}" r="${wr}"
                fill="#1a1410" stroke="${color}" stroke-width="1.2"/>
        <circle cx="${w * 0.38}" cy="${h + 10 + wr * 0.5}" r="${wr2}"
                fill="#2a2010"/>
        <!-- Front wheel -->
        <circle cx="${w + 32}" cy="${h + 10 + wr * 0.5}" r="${Math.floor(wr * 0.85)}"
                fill="#1a1410" stroke="${color}" stroke-width="1.2"/>
        <circle cx="${w + 32}" cy="${h + 10 + wr * 0.5}" r="${Math.floor(wr2 * 0.85)}"
                fill="#2a2010"/>

        <!-- Ground line -->
        <line x1="0" y1="${h + 10 + wr}" x2="${svgW}" y2="${h + 10 + wr}"
              stroke="${color}" stroke-width="0.5" opacity="0.3"/>
      </svg>
    `;

    return wrapper;
  }

  function buildDustTexture(w, dustH, dustY, color, dark) {
    if (dustH < 20) return '';
    let lines = '';
    const numLines = Math.floor(dustH / 12);
    for (let i = 0; i < numLines; i++) {
      const y = dustY + 8 + i * 12;
      const opacity = 0.06 + (i / numLines) * 0.08;
      lines += `<line x1="4" y1="${y}" x2="${w - 4}" y2="${y}"
                      stroke="${dark}" stroke-width="1" opacity="${opacity.toFixed(2)}"/>`;
    }
    // Particle dots
    let dots = '';
    const numDots = Math.floor((w * dustH) / 180);
    for (let i = 0; i < Math.min(numDots, 120); i++) {
      const dx = 4 + Math.random() * (w - 8);
      const dy = dustY + 4 + Math.random() * (dustH - 8);
      const dr = 0.8 + Math.random() * 1.4;
      const op = (0.1 + Math.random() * 0.2).toFixed(2);
      dots += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${dr.toFixed(1)}"
                        fill="${color}" opacity="${op}"/>`;
    }
    return lines + dots;
  }

  function buildSmoke(x, y) {
    let circles = '';
    for (let i = 0; i < 4; i++) {
      const r = 3 + i * 2.5;
      const cx = x + Math.sin(i * 0.8) * 4;
      const cy = y - i * 8;
      const op = (0.18 - i * 0.04).toFixed(2);
      circles += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"
                           fill="#9a8060" opacity="${op}"
                           class="smoke-circle"/>`;
    }
    return circles;
  }

  function animateDustFill(index) {
    // Trigger dust fill width transition
    const rects = document.querySelectorAll(`.dust-rect-${index}`);
    const data = TRUCK_DATA[index];
    rects.forEach(rect => {
      rect.style.width = (data.w - 4) + 'px';
    });
  }

  function init() {
    const stage = document.getElementById('trucks-stage');
    if (!stage) return;

    TRUCK_DATA.forEach((data, i) => {
      const el = buildTruckSVG(data, i);
      stage.appendChild(el);
    });
  }

  function revealTrucks() {
    const wrappers = document.querySelectorAll('.truck-wrapper');
    wrappers.forEach((w, i) => {
      setTimeout(() => {
        w.classList.add('visible');
        setTimeout(() => animateDustFill(i), 300);
      }, i * 200);
    });
  }

  window.addEventListener('DOMContentLoaded', init);
  window.TrucksSection = { revealTrucks };
})();
