/* ══════════════════════════════════════════
   MAIN.JS — Scroll orchestration
   GSAP ScrollTrigger · counter animations
   Funnel particle system coordination
══════════════════════════════════════════ */

(function() {

  // ── Wait for DOM ──
  window.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    initScrollAnimations();
    initFunnelParticles();
    initCounterAnimation();
  });

  // ════════════════════════════════════════
  //  SCROLL ANIMATIONS
  // ════════════════════════════════════════
  function initScrollAnimations() {

    // ── Section headers fade in ──
    gsap.utils.toArray('.section-header').forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            toggleActions: 'play none none none',
          }
        }
      );
    });

    // ── Personas section ──
    ScrollTrigger.create({
      trigger: '#section-personas',
      start: 'top 60%',
      onEnter: () => {
        revealPersonas();
      },
      onLeaveBack: () => {
        resetPersonas();
      }
    });

    // ── Trucks section ──
    ScrollTrigger.create({
      trigger: '#section-trucks',
      start: 'top 65%',
      onEnter: () => {
        if (window.TrucksSection) window.TrucksSection.revealTrucks();
      }
    });

    // ── Health timeline ──
    ScrollTrigger.create({
      trigger: '#section-health',
      start: 'top 60%',
      onEnter: () => {
        if (window.HealthTimeline) window.HealthTimeline.animateTimeline();
      }
    });

    // ── Assumptions block ──
    gsap.fromTo('.assumptions-block',
      { opacity: 0, x: -20 },
      {
        opacity: 1, x: 0,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.assumptions-block',
          start: 'top 85%',
        }
      }
    );

    // ── City particle system — pause when out of view ──
    ScrollTrigger.create({
      trigger: '#section-city',
      start: 'top top',
      end: 'bottom top',
      onLeave: () => {
        if (window._cityParticleSystem) window._cityParticleSystem.stop();
      },
      onEnterBack: () => {
        if (window._cityParticleSystem) window._cityParticleSystem.start();
      }
    });

    // ── Reset everything when scrolled back to bottom ──
    ScrollTrigger.create({
      trigger: 'footer',
      start: 'top bottom',
      onEnter: () => {
        // Reset on reaching footer and scroll back to top
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setTimeout(() => {
            resetAll();
          }, 1200);
        }, 400);
      }
    });
  }

  // ════════════════════════════════════════
  //  PERSONA REVEAL
  // ════════════════════════════════════════
  let personasRevealed = false;
  let funnelActive     = false;

  function revealPersonas() {
    if (personasRevealed) return;
    personasRevealed = true;

    const cols = document.querySelectorAll('.persona-col');
    cols.forEach((col, i) => {
      setTimeout(() => {
        col.classList.add('visible');
      }, i * 200);
    });

    // Start funnel after personas visible
    setTimeout(() => {
      startFunnelAnimation();
    }, 800);

    // Counter animation
    setTimeout(() => {
      animateCounter('counter-people', 0, 100000, 2000);
    }, 600);
  }

  function resetPersonas() {
    personasRevealed = false;
    funnelActive     = false;

    document.querySelectorAll('.persona-col').forEach(col => {
      col.classList.remove('visible');
    });

    const counter = document.getElementById('counter-people');
    if (counter) counter.textContent = '0';

    if (window._funnelSystem) window._funnelSystem.stop();
    if (window._funnelSystem) window._funnelSystem.reset();
  }

  function resetAll() {
    personasRevealed = false;
    funnelActive     = false;

    document.querySelectorAll('.persona-col').forEach(col => {
      col.classList.remove('visible');
    });
    document.querySelectorAll('.truck-wrapper').forEach(w => {
      w.classList.remove('visible');
    });
    document.querySelectorAll('.timeline-stage').forEach(s => {
      s.classList.remove('active');
    });
    document.querySelectorAll('.dust-rect-0, .dust-rect-1, .dust-rect-2').forEach(r => {
      r.style.width = '0';
    });
    const tp = document.getElementById('timeline-progress');
    if (tp) tp.style.width = '0';

    const counter = document.getElementById('counter-people');
    if (counter) counter.textContent = '0';

    if (window._funnelSystem) {
      window._funnelSystem.stop();
      window._funnelSystem.reset();
    }
  }

  // ════════════════════════════════════════
  //  FUNNEL PARTICLE SYSTEM
  // ════════════════════════════════════════
  function initFunnelParticles() {
    const canvas = document.getElementById('funnel-canvas');
    if (!canvas || !window.FunnelParticleSystem) return;

    const fs = new FunnelParticleSystem(canvas);
    window._funnelSystem = fs;

    // Resize canvas to match parent
    function resizeFunnel() {
      const stage = document.getElementById('section-personas');
      if (!stage) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.style.width  = rect.width  + 'px';
      canvas.style.height = rect.height + 'px';
      canvas.width  = rect.width  * (window.devicePixelRatio || 1);
      canvas.height = rect.height * (window.devicePixelRatio || 1);
      if (canvas.getContext) {
        const ctx = canvas.getContext('2d');
        ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
      }
    }
    resizeFunnel();
    window.addEventListener('resize', resizeFunnel);
  }

  function startFunnelAnimation() {
    const fs = window._funnelSystem;
    if (!fs || funnelActive) return;
    funnelActive = true;

    // Get target positions (mouth of each persona, approx centre-top of canvas)
    const stage = document.querySelector('.personas-stage');
    if (!stage) return;

    const stageRect  = stage.getBoundingClientRect();
    const canvasRect = document.getElementById('funnel-canvas')?.getBoundingClientRect();
    if (!canvasRect) return;

    const cols  = document.querySelectorAll('.persona-col');
    if (cols.length < 3) return;

    const streams = [];
    const ratios = [200, 600, 1040]; // particles/sec

    cols.forEach((col, i) => {
      const colRect = col.getBoundingClientRect();
      const relX = colRect.left + colRect.width / 2 - canvasRect.left;
      const relY = colRect.top  + colRect.height * 0.22 - canvasRect.top; // near mouth
      streams.push({
        targetX:     relX,
        targetY:     relY,
        rate:        ratios[i],
        funnelWidth: 100 + i * 80,
      });
    });

    fs.setStreams(streams);
    fs.start();

    // The animation runs in 10s cycles then resets
    function runCycle() {
      if (!funnelActive) return;
      fs.reset();
      setTimeout(() => {
        if (funnelActive) runCycle();
      }, 10000);
    }
    runCycle();
  }

  // ════════════════════════════════════════
  //  COUNTER ANIMATION
  // ════════════════════════════════════════
  function initCounterAnimation() {
    // Handled per-section via revealPersonas
  }

  function animateCounter(id, from, to, duration) {
    const el = document.getElementById(id);
    if (!el) return;

    const start  = performance.now();
    const range  = to - from;

    function step(now) {
      const elapsed = now - start;
      const progress= Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased  = 1 - Math.pow(1 - progress, 3);
      const current= Math.floor(from + range * eased);
      el.textContent = current.toLocaleString('en-IN');
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = to.toLocaleString('en-IN');
    }
    requestAnimationFrame(step);
  }

  // ════════════════════════════════════════
  //  SCROLL PROGRESS INDICATOR
  // ════════════════════════════════════════
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    width: 0;
    background: linear-gradient(to right, #c8a96e, #d4612a);
    z-index: 1000;
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct  = docH > 0 ? (scrollTop / docH) * 100 : 0;
    progressBar.style.width = pct + '%';
  });

})();
