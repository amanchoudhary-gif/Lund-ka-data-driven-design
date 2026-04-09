/* ══════════════════════════════════════════
   PARTICLES.JS — Canvas-based particle system
   Used for city dust + funnel inhale animation
══════════════════════════════════════════ */

class ParticleSystem {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.options = Object.assign({
      count: 20000,
      colors: ['#c8a96e','#b8956a','#d4ae7a','#a07845','#e0c080','#9a7040'],
      minSize: 1,
      maxSize: 3,
      minOpacity: 0.05,
      maxOpacity: 0.22,
      speedX: 0.12,
      speedY: 0.08,
      wiggle: 0.04,
      mode: 'city', // 'city' | 'funnel'
    }, options);
    this.running = false;
    this.animId = null;
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width  = this.canvas.offsetWidth  * dpr;
    this.canvas.height = this.canvas.offsetHeight * dpr;
    this.ctx.scale(dpr, dpr);
    this.w = this.canvas.offsetWidth;
    this.h = this.canvas.offsetHeight;
  }

  _makeParticle() {
    const color = this.options.colors[Math.floor(Math.random() * this.options.colors.length)];
    return {
      x:   Math.random() * this.w,
      y:   Math.random() * this.h,
      r:   this.options.minSize + Math.random() * (this.options.maxSize - this.options.minSize),
      op:  this.options.minOpacity + Math.random() * (this.options.maxOpacity - this.options.minOpacity),
      vx:  (Math.random() - 0.5) * this.options.speedX * 2,
      vy:  (Math.random() - 0.3) * this.options.speedY,
      wx:  (Math.random() - 0.5) * this.options.wiggle,
      color,
      life: 1,
      phase: Math.random() * Math.PI * 2,
    };
  }

  init() {
    this.particles = [];
    const n = this.options.count;
    for (let i = 0; i < n; i++) {
      this.particles.push(this._makeParticle());
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.animId);
  }

  _loop() {
    if (!this.running) return;
    this._update();
    this._draw();
    this.animId = requestAnimationFrame(() => this._loop());
  }

  _update() {
    const now = Date.now() * 0.001;
    for (const p of this.particles) {
      p.phase += 0.015;
      p.x += p.vx + Math.sin(p.phase) * p.wx;
      p.y += p.vy;

      // Wrap around
      if (p.x < -5)      p.x = this.w + 5;
      if (p.x > this.w + 5) p.x = -5;
      if (p.y < -5)      p.y = this.h + 5;
      if (p.y > this.h + 5) p.y = -5;
    }
  }

  _draw() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    for (const p of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = p.op * p.life;
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }
  }
}

/* ══════════════════════════════════════
   FUNNEL PARTICLE SYSTEM
   Streams particles from city toward each
   persona's mouth in funnel-shaped flows
══════════════════════════════════════ */
class FunnelParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
    this.streams = []; // one per persona
    this.particles = [];
    this.running = false;
    this.animId  = null;
    this.cityParticles = []; // reservoir from city
    this.cityBounds = { x: 0, y: 0, w: 0, h: 0 };
    this._initCityParticles();
  }

  _resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width  = this.canvas.offsetWidth  * dpr;
    this.canvas.height = this.canvas.offsetHeight * dpr;
    this.ctx.scale(dpr, dpr);
    this.w = this.canvas.offsetWidth;
    this.h = this.canvas.offsetHeight;
  }

  _initCityParticles() {
    this.cityParticles = [];
    for (let i = 0; i < 2000; i++) {
      this.cityParticles.push(this._makeCityParticle());
    }
  }

  _makeCityParticle() {
    return {
      x: Math.random() * (this.canvas.offsetWidth || window.innerWidth),
      y: Math.random() * 80,
      r: 1 + Math.random() * 2,
      op: 0.05 + Math.random() * 0.15,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 0.1 + Math.random() * 0.1,
      color: ['#c8a96e','#b07d3a','#d4ae7a'][Math.floor(Math.random() * 3)],
      phase: Math.random() * Math.PI * 2,
    };
  }

  // streams: array of { targetX, targetY, rate, ratio }
  setStreams(streams) {
    this.streams = streams;
  }

  // Emit particles toward each stream target
  _emit() {
    const now = Date.now();
    for (const s of this.streams) {
      const rate = s.rate || 100; // per second, scaled
      const emit = Math.floor(rate / 60); // per frame at 60fps
      for (let i = 0; i < emit; i++) {
        // Random start in upper portion of canvas
        const sw = s.funnelWidth || 200;
        const sx = s.targetX + (Math.random() - 0.5) * sw;
        const sy = 0;
        this.particles.push({
          x:  sx,
          y:  sy,
          tx: s.targetX,
          ty: s.targetY,
          r:  0.8 + Math.random() * 1.8,
          op: 0.12 + Math.random() * 0.18,
          progress: 0,
          speed: 0.004 + Math.random() * 0.006,
          color: ['#c8a96e','#b07d3a','#a07845','#d4ae7a'][Math.floor(Math.random() * 4)],
          startX: sx,
          startY: sy,
          wx: (Math.random() - 0.5) * 8,
          phase: Math.random() * Math.PI * 2,
          stream: s,
        });
      }
    }

    // Cap total
    if (this.particles.length > 8000) {
      this.particles.splice(0, this.particles.length - 8000);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._resize();
    this._loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.animId);
  }

  reset() {
    this.particles = [];
  }

  _loop() {
    if (!this.running) return;
    this._emit();
    this._update();
    this._draw();
    this.animId = requestAnimationFrame(() => this._loop());
  }

  _update() {
    const toRemove = [];
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.progress += p.speed;
      p.phase += 0.04;

      // Lerp toward target with narrowing funnel
      const t = p.progress;
      const wobble = Math.sin(p.phase) * p.wx * (1 - t);

      p.x = p.startX + (p.tx - p.startX) * t + wobble;
      p.y = p.startY + (p.ty - p.startY) * t;

      // Fade in then out near target
      if (t < 0.2) p.op = (t / 0.2) * 0.28;
      else if (t > 0.8) p.op = ((1 - t) / 0.2) * 0.28;

      if (p.progress >= 1) toRemove.push(i);
    }
    // Remove finished in reverse
    for (let i = toRemove.length - 1; i >= 0; i--) {
      this.particles.splice(toRemove[i], 1);
    }

    // Update ambient city particles at top
    for (const p of this.cityParticles) {
      p.phase += 0.012;
      p.x += p.vx + Math.sin(p.phase) * 0.3;
      p.y += p.vy;
      const cw = this.canvas.offsetWidth;
      if (p.x < 0) p.x = cw;
      if (p.x > cw) p.x = 0;
      if (p.y > 80) { p.y = 0; p.x = Math.random() * cw; }
    }
  }

  _draw() {
    const w = this.canvas.offsetWidth;
    const h = this.canvas.offsetHeight;
    this.ctx.clearRect(0, 0, w, h);

    // Draw ambient city dust at top
    for (const p of this.cityParticles) {
      this.ctx.save();
      this.ctx.globalAlpha = p.op;
      this.ctx.fillStyle   = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // Draw streaming particles
    for (const p of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.op);
      this.ctx.fillStyle   = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }
  }
}

window.ParticleSystem    = ParticleSystem;
window.FunnelParticleSystem = FunnelParticleSystem;
