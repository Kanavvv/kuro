import {
  initIntroVortex,
  initHeroWebGL,
  initParticleCloud,
  initGalleryWebGL,
} from './webgl.js';

/**
 * kuro — Kinetic Motion, 4-Canvas WebGL Orchestration & Live Interactive Prototypes
 * Locked Palette: Nocturnal Obsidian (#09090C), Yves Klein Cobalt (#0033FF),
 * Electric Ice-Blue (#38BDF8), Pure White (#FFFFFF) / Warm Ivory (#F5F3EE).
 * Zero custom cursor. Zero crimson/red. Zero gold. Zero AI photos.
 */

const PROJECTS = [
  {
    id: 'kinetic-audio',
    index: '01',
    title: 'KINETIC AUDIO',
    tag: 'WEBGL SYNTHESIZER / AUDIO UI',
    year: '2026',
    meta: 'WEBGL SYNTHESIZER / AUDIO UI — 2026',
    desc: 'Browser-native spatial synthesizer interface pairing 60fps harmonic canvas rendering with tactile frequency modulation.',
    scope: '3D / WebGL',
  },
  {
    id: 'velo-run',
    index: '02',
    title: 'VELO RUN',
    tag: 'KINETIC ATHLETIC SYSTEM',
    year: '2026',
    meta: 'KINETIC ATHLETIC SYSTEM — 2026',
    desc: 'Velocity-driven typographic launch platform for an urban running collective, reacting in real time to split pace and cadence.',
    scope: 'Flagship',
  },
  {
    id: 'arc-09',
    index: '03',
    title: 'ARC // 09',
    tag: 'SWISS ARCHITECTURAL ARCHIVE',
    year: '2026',
    meta: 'SWISS ARCHITECTURAL ARCHIVE — 2026',
    desc: 'Orthographic monograph and interactive elevation plotter engineered for a minimalist concrete architecture practice.',
    scope: 'Flagship',
  },
  {
    id: 'mono-pay',
    index: '04',
    title: 'MONO PAY',
    tag: 'FINTECH CARD & TELEMETRY UI',
    year: '2026',
    meta: 'FINTECH CARD & TELEMETRY UI — 2026',
    desc: 'High-contrast nocturnal treasury cockpit featuring real-time liquidity curves, instant settlement states, and zero clutter.',
    scope: '3D / WebGL',
  },
  {
    id: 'cobalt-lab',
    index: '05',
    title: 'COBALT LAB',
    tag: 'GENERATIVE GRAPHIC SYSTEM',
    year: '2026',
    meta: 'GENERATIVE GRAPHIC SYSTEM — 2026',
    desc: 'Modular Swiss generative identity engine enabling brand teams to compose and export kinetic posters in-browser.',
    scope: 'Landing',
  },
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/* ==========================================================================
   1. Live IST Clock (Asia/Kolkata)
   ========================================================================== */
function initLiveClock() {
  const nodes = document.querySelectorAll('[data-ist-clock]');
  if (!nodes.length) return;

  let formatter = null;
  try {
    formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    formatter = null;
  }

  const tick = () => {
    const now = new Date();
    let timeStr = '--:--:--';
    if (formatter) {
      timeStr = formatter.format(now);
    } else {
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const ist = new Date(utc + 5.5 * 3600000);
      const pad = (n) => String(n).padStart(2, '0');
      timeStr = `${pad(ist.getHours())}:${pad(ist.getMinutes())}:${pad(ist.getSeconds())}`;
    }
    const label = `${timeStr} IST`;
    nodes.forEach((el) => {
      if (el.textContent !== label) el.textContent = label;
    });
  };

  tick();
  window.setInterval(tick, 1000);
}

/* ==========================================================================
   2. Lenis Smooth Scroll + GSAP ScrollTrigger Sync + Velocity Tracking
   ========================================================================== */
function initSmoothScroll() {
  const reduced = prefersReducedMotion();
  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;

  if (gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  let lenis = null;
  let scrollVelocity = 0;
  let lastNativeY = window.scrollY || 0;
  const scrollSubscribers = new Set();

  if (!reduced && typeof window.Lenis === 'function') {
    try {
      lenis = new window.Lenis({
        lerp: 0.13,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.15,
        touchMultiplier: 1.5,
      });

      lenis.on('scroll', (e) => {
        scrollVelocity = typeof e.velocity === 'number' ? e.velocity : 0;
        const y = typeof e.scroll === 'number' ? e.scroll : window.scrollY || 0;
        if (ScrollTrigger) ScrollTrigger.update();
        scrollSubscribers.forEach((fn) => fn(y));
      });

      if (gsap && gsap.ticker) {
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    } catch {
      lenis = null;
    }
  }

  if (!lenis) {
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY || 0;
        scrollVelocity = clamp((y - lastNativeY) * 0.45, -40, 40);
        lastNativeY = y;
        scrollSubscribers.forEach((fn) => fn(y));
      },
      { passive: true }
    );
  }

  const scrollToTarget = (target, offset = -64) => {
    if (lenis) {
      lenis.scrollTo(target, { offset, duration: 0.95 });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
    } else {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
      }
    }
  };

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(target, href === '#hero' ? 0 : -64);
    });
  });

  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', () => scrollToTarget(0, 0));
  }

  return {
    lenis,
    scrollToTarget,
    onScroll(fn) {
      scrollSubscribers.add(fn);
      return () => scrollSubscribers.delete(fn);
    },
    getVelocity() {
      if (!lenis) scrollVelocity *= 0.88;
      return scrollVelocity;
    },
    stop() {
      if (lenis) lenis.stop();
    },
    start() {
      if (lenis) lenis.start();
    },
  };
}

/* ==========================================================================
   3. Grand Warm-Ivory Particle Vortex Intro (#vortex-intro) + Hero Reveal
   ========================================================================== */
function initGrandVortexIntro(heroWebGL, scroller) {
  const overlay = document.getElementById('vortex-intro');
  const canvas = document.getElementById('intro-canvas');
  const pctEl = document.getElementById('intro-pct');
  const skipBtn = document.getElementById('skip-intro');
  const heroLines = Array.from(document.querySelectorAll('[data-hero-line]'));
  const gsap = window.gsap || null;
  const reduced = prefersReducedMotion();

  if (gsap && !reduced && heroLines.length) {
    gsap.set(heroLines, { yPercent: 105, opacity: 0 });
  }

  const revealHero = () => {
    if (heroWebGL && typeof heroWebGL.setIntro === 'function') {
      if (gsap && !reduced) {
        const state = { v: 0.2 };
        gsap.to(state, {
          v: 1,
          duration: 1.05,
          ease: 'expo.out',
          onUpdate: () => heroWebGL.setIntro(state.v),
        });
      } else {
        heroWebGL.setIntro(1);
      }
    }

    if (!gsap || reduced) {
      heroLines.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    gsap.to(heroLines, {
      yPercent: 0,
      opacity: 1,
      duration: 0.85,
      stagger: 0.09,
      ease: 'expo.out',
      clearProps: 'transform',
    });
  };

  if (!overlay) {
    revealHero();
    return;
  }

  if (reduced) {
    overlay.classList.add('is-done');
    revealHero();
    return;
  }

  document.body.classList.add('is-loading');
  scroller.stop();

  let vortex = null;
  let completed = false;

  const finishIntro = () => {
    if (completed) return;
    completed = true;
    if (pctEl) pctEl.textContent = '100%';
    overlay.classList.add('is-exploding', 'is-done');
    document.body.classList.remove('is-loading');
    scroller.start();
    revealHero();

    window.setTimeout(() => {
      if (vortex && typeof vortex.destroy === 'function') {
        vortex.destroy();
        vortex = null;
      }
    }, 650);
  };

  if (canvas) {
    vortex = initIntroVortex(canvas, {
      duration: 1550,
      onProgress(pct) {
        const clamped = clamp(Math.round(pct), 0, 100);
        if (pctEl) pctEl.textContent = `${String(clamped).padStart(2, '0')}%`;
        if (clamped >= 98) {
          overlay.classList.add('is-exploding');
        }
      },
      onComplete() {
        finishIntro();
      },
    });
  } else {
    window.setTimeout(finishIntro, 400);
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      if (completed) return;
      overlay.classList.add('is-exploding');
      if (vortex && typeof vortex.triggerExplode === 'function') {
        vortex.triggerExplode();
        window.setTimeout(finishIntro, 320);
      } else {
        finishIntro();
      }
    });
  }

  // Absolute failsafe so intro can never stall the site
  window.setTimeout(finishIntro, 3200);
}

/* ==========================================================================
   4. Adaptive Multi-Stage Navigation (Zero Forced Layout Reads on Scroll)
   ========================================================================== */
function initNavigation(scroller) {
  const nav = document.getElementById('site-nav');
  const themedSections = Array.from(document.querySelectorAll('[data-nav-theme]'));

  let cachedBands = [];
  let probeOffset = 35;
  let lastScrolled = null;
  let lastTheme = null;

  const measureBands = () => {
    if (!nav) return;
    const scrollY = window.scrollY || 0;
    probeOffset = (nav.offsetHeight || 64) * 0.55;
    cachedBands = themedSections.map((sec) => {
      const r = sec.getBoundingClientRect();
      return {
        top: r.top + scrollY,
        bottom: r.bottom + scrollY,
        theme: sec.getAttribute('data-nav-theme') || 'obsidian',
      };
    });
  };

  const updateNav = (scrollY = window.scrollY || 0) => {
    if (!nav) return;
    const isScrolled = scrollY > 36;
    if (isScrolled !== lastScrolled) {
      lastScrolled = isScrolled;
      nav.classList.toggle('is-scrolled', isScrolled);
    }

    const probeY = scrollY + probeOffset;
    let activeTheme = 'obsidian';
    for (let i = 0; i < cachedBands.length; i++) {
      const band = cachedBands[i];
      if (probeY >= band.top && probeY < band.bottom) {
        activeTheme = band.theme;
        break;
      }
    }

    if (activeTheme !== lastTheme) {
      lastTheme = activeTheme;
      nav.classList.toggle('is-cobalt', activeTheme === 'cobalt');
      nav.classList.toggle('is-ivory', activeTheme === 'ivory');
    }
  };

  measureBands();
  updateNav(window.scrollY || 0);

  let resizeTimer = null;
  window.addEventListener(
    'resize',
    () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measureBands();
        updateNav(window.scrollY || 0);
      }, 120);
    },
    { passive: true }
  );

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready
      .then(() => {
        measureBands();
        updateNav(window.scrollY || 0);
      })
      .catch(() => {});
  }

  if (scroller && typeof scroller.onScroll === 'function') {
    scroller.onScroll(updateNav);
  }

  const toggleBtn = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggleBtn || !drawer) return;

  let open = false;
  const setOpen = (next) => {
    open = next;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggleBtn.textContent = open ? 'CLOSE' : 'MENU';
    document.body.classList.toggle('menu-open', open);
    if (open) scroller.stop();
    else scroller.start();
  };

  toggleBtn.addEventListener('click', () => setOpen(!open));
  drawer.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (open) setOpen(false);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      setOpen(false);
      toggleBtn.focus();
    }
  });
}

/* ==========================================================================
   5. Continuous 3D Hero + Chapters Scroll Choreography & Parallax Watermarks
   ========================================================================== */
function initHeroAndChaptersChoreography(heroWebGL) {
  const stage = document.getElementById('hero-stage');
  const telemetryEl = document.getElementById('hero-telemetry');
  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;
  const reduced = prefersReducedMotion();

  let lastOrbitDeg = -1;
  const updateOrbitReadout = (p) => {
    if (!telemetryEl) return;
    const deg = Math.round(clamp(p, 0, 1) * 360);
    if (deg === lastOrbitDeg) return;
    lastOrbitDeg = deg;
    telemetryEl.textContent = `ORBIT ${String(deg).padStart(2, '0')}°`;
  };

  if (stage && heroWebGL && typeof heroWebGL.setScroll === 'function') {
    if (gsap && ScrollTrigger) {
      ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          heroWebGL.setScroll(self.progress);
          updateOrbitReadout(self.progress);
        },
      });
    } else {
      const onScroll = () => {
        const rect = stage.getBoundingClientRect();
        const total = Math.max(stage.offsetHeight - window.innerHeight, 1);
        const p = clamp(-rect.top / total, 0, 1);
        heroWebGL.setScroll(p);
        updateOrbitReadout(p);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  if (!gsap || !ScrollTrigger || reduced) return;

  // Parallax giant watermark numerals (01, 02, 03) + crisp chapter card reveals
  document.querySelectorAll('.chapter').forEach((chapter) => {
    const watermark = chapter.querySelector('.chapter-watermark');
    const card = chapter.querySelector('.chapter-card');

    if (watermark) {
      gsap.fromTo(
        watermark,
        { yPercent: -16 },
        {
          yPercent: 16,
          ease: 'none',
          scrollTrigger: {
            trigger: chapter,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    if (card) {
      gsap.fromTo(
        card,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: chapter,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }
  });
}

/* ==========================================================================
   6. Kinetic Scroll-Velocity Marquee (#kuro-marquee)
   ========================================================================== */
function initVelocityMarquee(scroller) {
  const section = document.getElementById('kuro-marquee');
  const track = document.querySelector('[data-marquee-track]');
  if (!section || !track || prefersReducedMotion()) return;

  const firstGroup = track.querySelector('.marquee-group');
  if (!firstGroup) return;

  let groupWidth = firstGroup.getBoundingClientRect().width || 1200;
  let offset = 0;
  let currentSkew = 0;
  let isVisible = false;
  let rafId = null;
  let lastTime = performance.now();

  const updateWidth = () => {
    const w = firstGroup.getBoundingClientRect().width;
    if (w > 0) groupWidth = w;
  };
  window.addEventListener('resize', updateWidth, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateWidth).catch(() => {});
  }

  const baseSpeed = 58;

  const tick = (now) => {
    if (!isVisible) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;

    const vel = scroller ? scroller.getVelocity() : 0;
    const boost = clamp(vel * 9.0, -380, 380);
    offset -= (baseSpeed + boost) * dt;

    if (groupWidth > 0) {
      while (offset <= -groupWidth) offset += groupWidth;
      while (offset > 0) offset -= groupWidth;
    }

    const targetSkew = clamp(vel * 0.2, -5.5, 5.5);
    currentSkew += (targetSkew - currentSkew) * Math.min(1, dt * 8);

    track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0) skewX(${currentSkew.toFixed(2)}deg)`;
  };

  const startLoop = () => {
    if (rafId !== null) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  };

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(section);
  } else {
    isVisible = true;
    startLoop();
  }
}

/* ==========================================================================
   7. Animated Stat Counters ([data-counter]) in Cobalt Telemetry Stage
   ========================================================================== */
function initStatCounters() {
  const counters = Array.from(document.querySelectorAll('[data-counter]'));
  if (!counters.length || prefersReducedMotion()) return;

  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;
  if (!gsap || !ScrollTrigger) return;

  counters.forEach((el) => {
    const target = Number(el.getAttribute('data-target'));
    if (!Number.isFinite(target)) return;

    const decimals = Number(el.getAttribute('data-decimals') || 0);
    const suffix = el.getAttribute('data-suffix') || '';

    const formatVal = (v) =>
      decimals > 0 ? `${v.toFixed(decimals)}${suffix}` : `${Math.round(v)}${suffix}`;

    const state = { val: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 86%',
      once: true,
      onEnter: () => {
        gsap.to(state, {
          val: target,
          duration: 1.25,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = formatVal(state.val);
          },
          onComplete: () => {
            el.textContent = formatVal(target);
          },
        });
      },
    });
  });
}

/* ==========================================================================
   8. 5 Live-Coded Interactive Mini-Demos inside #demo-modal
      (Strictly Obsidian / Cobalt #0033FF / Ice-Blue #38BDF8 / White / Ivory)
   ========================================================================== */
function mountLiveDemo(project, stageEl) {
  stageEl.innerHTML = '';
  let cleanup = () => {};

  if (project.id === 'kinetic-audio') {
    stageEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;height:100%;background:#09090C;color:#FFFFFF;padding:18px;border:1px solid rgba(255,255,255,0.16);font-family:'JetBrains Mono',monospace;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:0.12em;">
          <span>SYNTH ENGINE // 24-BAND HARMONIC</span>
          <span style="color:#38BDF8;">128 BPM · LIVE</span>
        </div>
        <canvas id="demo-synth-canvas" style="width:100%;height:190px;display:block;background:#0E1018;border:1px solid rgba(56,189,248,0.22);"></canvas>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;font-size:11px;">
          <label style="display:flex;flex-direction:column;gap:6px;">
            <span>FREQ <b id="val-freq">2.4</b></span>
            <input id="ctrl-freq" type="range" min="1" max="8" step="0.1" value="2.4" style="accent-color:#0033FF;" />
          </label>
          <label style="display:flex;flex-direction:column;gap:6px;">
            <span>DRIVE <b id="val-drive">0.72</b></span>
            <input id="ctrl-drive" type="range" min="0.2" max="1.6" step="0.02" value="0.72" style="accent-color:#38BDF8;" />
          </label>
          <label style="display:flex;flex-direction:column;gap:6px;">
            <span>PHASE <b id="val-phase">1.2</b></span>
            <input id="ctrl-phase" type="range" min="0.2" max="4" step="0.1" value="1.2" style="accent-color:#0033FF;" />
          </label>
        </div>
      </div>
    `;
    const canvas = stageEl.querySelector('#demo-synth-canvas');
    const ctx = canvas.getContext('2d');
    const freqEl = stageEl.querySelector('#ctrl-freq');
    const driveEl = stageEl.querySelector('#ctrl-drive');
    const phaseEl = stageEl.querySelector('#ctrl-phase');
    const valFreq = stageEl.querySelector('#val-freq');
    const valDrive = stageEl.querySelector('#val-drive');
    const valPhase = stageEl.querySelector('#val-phase');

    let rafId = 0;
    let t = 0;
    const draw = () => {
      rafId = requestAnimationFrame(draw);
      const w = canvas.clientWidth || 600;
      const h = canvas.clientHeight || 190;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const freq = Number(freqEl.value);
      const drive = Number(driveEl.value);
      const phase = Number(phaseEl.value);
      valFreq.textContent = freq.toFixed(1);
      valDrive.textContent = drive.toFixed(2);
      valPhase.textContent = phase.toFixed(1);
      t += 0.045 * phase;

      ctx.fillStyle = '#0E1018';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const bars = 24;
      const barW = (w - 36) / bars;
      for (let i = 0; i < bars; i++) {
        const amp = (0.35 + 0.65 * Math.abs(Math.sin(t + i * 0.35 * freq * 0.4))) * drive * (h * 0.42);
        ctx.fillStyle = i % 4 === 0 ? '#0033FF' : 'rgba(56,189,248,0.28)';
        ctx.fillRect(18 + i * barW + 2, h / 2 - amp / 2, barW - 4, amp);
      }

      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const nx = x / w;
        const y = h / 2 + Math.sin(nx * Math.PI * 2 * freq + t) * (h * 0.28) * drive * Math.sin(nx * Math.PI);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    rafId = requestAnimationFrame(draw);
    cleanup = () => cancelAnimationFrame(rafId);
  } else if (project.id === 'velo-run') {
    stageEl.innerHTML = `
      <div style="display:flex;flex-direction:column;justify-content:space-between;gap:16px;min-height:270px;background:#0033FF;color:#FFFFFF;padding:22px;font-family:'JetBrains Mono',monospace;">
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;letter-spacing:0.12em;">
          <span>VELO // KINETIC PACE TELEMETRY</span>
          <span id="velo-cadence" style="color:#38BDF8;">184 SPM</span>
        </div>
        <div id="velo-word" style="font-family:'Syne',sans-serif;font-weight:800;font-size:clamp(2.4rem,6vw,4.4rem);line-height:0.9;letter-spacing:-0.04em;transform-origin:left center;transition:transform 0.12s ease;">
          3:42 /KM
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <label style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;">
            <span>SCRUB SPLIT VELOCITY</span>
            <span id="velo-speed-lbl">16.2 KM/H</span>
          </label>
          <input id="velo-slider" type="range" min="10" max="24" step="0.2" value="16.2" style="width:100%;accent-color:#FFFFFF;" />
        </div>
      </div>
    `;
    const slider = stageEl.querySelector('#velo-slider');
    const word = stageEl.querySelector('#velo-word');
    const speedLbl = stageEl.querySelector('#velo-speed-lbl');
    const cadenceEl = stageEl.querySelector('#velo-cadence');
    const update = () => {
      const kmh = Number(slider.value);
      const minsPerKm = 60 / kmh;
      const m = Math.floor(minsPerKm);
      const s = String(Math.round((minsPerKm - m) * 60) % 60).padStart(2, '0');
      word.textContent = `${m}:${s} /KM`;
      const skew = -((kmh - 10) / 14) * 14;
      const scaleX = 1 + ((kmh - 10) / 14) * 0.16;
      word.style.transform = `skewX(${skew.toFixed(1)}deg) scaleX(${scaleX.toFixed(2)})`;
      speedLbl.textContent = `${kmh.toFixed(1)} KM/H`;
      cadenceEl.textContent = `${Math.round(156 + (kmh - 10) * 3.1)} SPM`;
    };
    slider.addEventListener('input', update);
    update();
  } else if (project.id === 'arc-09') {
    stageEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;min-height:270px;background:#F5F3EE;color:#09090C;padding:18px;font-family:'JetBrains Mono',monospace;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
          <span id="arc-coords">X 0000mm · Y 0000mm</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="arc-mode" data-view="PLAN" style="padding:4px 8px;border:1px solid #09090C;background:#09090C;color:#F5F3EE;font-size:10px;cursor:pointer;">PLAN</button>
            <button type="button" class="arc-mode" data-view="SECTION" style="padding:4px 8px;border:1px solid #09090C;background:transparent;color:#09090C;font-size:10px;cursor:pointer;">SECTION</button>
            <button type="button" class="arc-mode" data-view="ELEV" style="padding:4px 8px;border:1px solid #09090C;background:transparent;color:#09090C;font-size:10px;cursor:pointer;">ELEV</button>
          </div>
        </div>
        <div id="arc-grid" style="position:relative;flex:1;min-height:200px;border:1px solid #09090C;background-image:linear-gradient(to right,rgba(9,9,12,0.12) 1px,transparent 1px),linear-gradient(to bottom,rgba(9,9,12,0.12) 1px,transparent 1px);background-size:28px 28px;overflow:hidden;cursor:crosshair;">
          <svg id="arc-svg" viewBox="0 0 600 200" style="width:100%;height:100%;display:block;" fill="none">
            <rect x="90" y="34" width="420" height="132" stroke="#09090C" stroke-width="1.5" />
            <line x1="90" y1="100" x2="510" y2="100" stroke="#0033FF" stroke-dasharray="4 4" />
            <circle cx="300" cy="100" r="46" stroke="#38BDF8" stroke-width="2" />
          </svg>
        </div>
      </div>
    `;
    const grid = stageEl.querySelector('#arc-grid');
    const coords = stageEl.querySelector('#arc-coords');
    const svg = stageEl.querySelector('#arc-svg');
    const modeBtns = Array.from(stageEl.querySelectorAll('.arc-mode'));
    const views = {
      PLAN: '<rect x="90" y="34" width="420" height="132" stroke="#09090C" stroke-width="1.5"/><line x1="90" y1="100" x2="510" y2="100" stroke="#0033FF" stroke-dasharray="4 4"/><circle cx="300" cy="100" r="46" stroke="#38BDF8" stroke-width="2"/>',
      SECTION: '<path d="M60 165 H540 M120 165 V48 H260 V92 H380 V34 H480 V165" stroke="#09090C" stroke-width="1.8"/><line x1="60" y1="92" x2="540" y2="92" stroke="#0033FF" stroke-dasharray="5 5"/>',
      ELEV: '<rect x="110" y="30" width="80" height="140" stroke="#09090C" stroke-width="1.5"/><rect x="210" y="30" width="180" height="140" stroke="#0033FF" stroke-width="1.8"/><rect x="410" y="30" width="80" height="140" stroke="#09090C" stroke-width="1.5"/>',
    };
    modeBtns.forEach((b) => {
      b.addEventListener('click', () => {
        const v = b.getAttribute('data-view');
        svg.innerHTML = views[v] || views.PLAN;
        modeBtns.forEach((btn) => {
          const active = btn === b;
          btn.style.background = active ? '#09090C' : 'transparent';
          btn.style.color = active ? '#F5F3EE' : '#09090C';
        });
      });
    });
    grid.addEventListener('pointermove', (e) => {
      const r = grid.getBoundingClientRect();
      const x = Math.round(((e.clientX - r.left) / Math.max(r.width, 1)) * 4800);
      const y = Math.round(((e.clientY - r.top) / Math.max(r.height, 1)) * 2400);
      coords.textContent = `X ${String(x).padStart(4, '0')}mm · Y ${String(y).padStart(4, '0')}mm`;
    });
  } else if (project.id === 'mono-pay') {
    stageEl.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;min-height:270px;background:#09090C;color:#FFFFFF;padding:20px;border:1px solid rgba(255,255,255,0.16);font-family:'JetBrains Mono',monospace;">
        <div style="display:flex;flex-direction:column;justify-content:space-between;padding:18px;background:linear-gradient(135deg,#131624,#09090C);border:1px solid rgba(56,189,248,0.35);">
          <div style="display:flex;justify-content:space-between;font-size:11px;"><span>MONO // BLACK</span><span style="color:#38BDF8;">ACTIVE</span></div>
          <div style="font-size:18px;letter-spacing:0.16em;">4912 •••• 0084</div>
          <div style="display:flex;justify-content:space-between;font-size:10px;opacity:0.7;"><span>TREASURY 01</span><span>09/29</span></div>
        </div>
        <div style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
          <div>
            <div style="font-size:10px;opacity:0.65;">AVAILABLE LIQUIDITY</div>
            <div id="mono-bal" style="font-family:'Syne',sans-serif;font-size:28px;font-weight:800;margin-top:4px;">₹14,82,400</div>
          </div>
          <div id="mono-log" style="font-size:11px;color:#38BDF8;">READY FOR INSTANT SETTLEMENT</div>
          <button id="mono-send" type="button" style="padding:10px 14px;background:#0033FF;color:#FFFFFF;border:none;font-family:inherit;font-size:11px;font-weight:700;cursor:pointer;">SIMULATE +₹45,000 INFLOW →</button>
        </div>
      </div>
    `;
    let bal = 1482400;
    const balEl = stageEl.querySelector('#mono-bal');
    const logEl = stageEl.querySelector('#mono-log');
    const sendBtn = stageEl.querySelector('#mono-send');
    sendBtn.addEventListener('click', () => {
      bal += 45000;
      balEl.textContent = `₹${bal.toLocaleString('en-IN')}`;
      logEl.textContent = `SETTLED +₹45,000 IN 118ms · HASH #${Math.floor(1000 + Math.random() * 9000)}`;
      logEl.style.color = '#60A5FA';
    });
  } else {
    stageEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;min-height:270px;background:#0033FF;color:#FFFFFF;padding:18px;font-family:'JetBrains Mono',monospace;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
          <span>COBALT LAB // CLICK CELLS TO MUTATE POSTER</span>
          <button id="cobalt-rand" type="button" style="padding:5px 10px;background:#09090C;color:#FFFFFF;border:none;font-family:inherit;font-size:10px;cursor:pointer;">RANDOMIZE MATRIX</button>
        </div>
        <div id="cobalt-matrix" style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;flex:1;"></div>
      </div>
    `;
    const matrix = stageEl.querySelector('#cobalt-matrix');
    const randBtn = stageEl.querySelector('#cobalt-rand');
    const glyphs = ['K', 'U', 'R', '0', '/', '+', '■', '●'];
    const cells = [];
    for (let i = 0; i < 32; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText =
        'border:1px solid rgba(255,255,255,0.42);background:transparent;color:#FFFFFF;font-family:Syne,sans-serif;font-weight:800;font-size:18px;cursor:pointer;min-height:44px;transition:background 0.18s,color 0.18s;';
      const setCell = (inv) => {
        btn.dataset.inv = inv ? '1' : '0';
        btn.textContent = glyphs[(i + (inv ? 3 : 0)) % glyphs.length];
        btn.style.background = inv ? '#FFFFFF' : 'transparent';
        btn.style.color = inv ? '#09090C' : '#FFFFFF';
      };
      setCell(i % 5 === 0);
      btn.addEventListener('click', () => setCell(btn.dataset.inv !== '1'));
      matrix.appendChild(btn);
      cells.push({ setCell });
    }
    randBtn.addEventListener('click', () => {
      cells.forEach((c) => c.setCell(Math.random() > 0.62));
    });
  }

  return cleanup;
}

/* ==========================================================================
   9. Angled 3D Orbital Compass Gallery + Demo Modal Wiring
   ========================================================================== */
function initGalleryAndModal(scroller) {
  const galleryCanvas = document.getElementById('gallery-webgl');
  const gallerySection = document.getElementById('gallery');
  const titleEl = document.getElementById('gal-title');
  const metaEl = document.getElementById('gal-meta');
  const stepEl = document.getElementById('gal-step');
  const prevBtn = document.getElementById('gal-prev');
  const nextBtn = document.getElementById('gal-next');
  const openBtn = document.getElementById('gal-open');
  const dots = Array.from(document.querySelectorAll('.gal-dot[data-gal-index]'));

  const modal = document.getElementById('demo-modal');
  const modalClose = document.getElementById('demo-close');
  const modalBackdrop = modal ? modal.querySelector('[data-demo-close]') : null;
  const demoIndex = document.getElementById('demo-index');
  const demoTag = document.getElementById('demo-tag');
  const demoTitle = document.getElementById('demo-title');
  const demoStage = document.getElementById('demo-stage');
  const demoDesc = document.getElementById('demo-desc');
  const demoInquire = document.getElementById('demo-inquire');

  let activeIndex = 0;
  let modalOpen = false;
  let demoCleanup = null;

  const updateHUD = (idx) => {
    const safeIdx = ((idx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
    activeIndex = safeIdx;
    const p = PROJECTS[safeIdx];
    if (titleEl) titleEl.textContent = p.title;
    if (metaEl) metaEl.textContent = p.meta;
    if (stepEl) stepEl.textContent = `${p.index} — 0${PROJECTS.length}`;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === safeIdx));
  };

  const openDemo = (idx) => {
    if (!modal || !demoStage) return;
    const safeIdx = ((idx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
    const p = PROJECTS[safeIdx];

    if (demoCleanup) {
      demoCleanup();
      demoCleanup = null;
    }

    if (demoIndex) demoIndex.textContent = `${p.index} — 0${PROJECTS.length}`;
    if (demoTag) demoTag.textContent = p.tag;
    if (demoTitle) demoTitle.textContent = p.title;
    if (demoDesc) demoDesc.textContent = p.desc;

    demoCleanup = mountLiveDemo(p, demoStage);

    modalOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    scroller.stop();

    if (modalClose) window.setTimeout(() => modalClose.focus(), 60);
  };

  const closeDemo = () => {
    if (!modal || !modalOpen) return;
    modalOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (demoCleanup) {
      demoCleanup();
      demoCleanup = null;
    }
    scroller.start();
  };

  let galleryWebGL = null;
  if (galleryCanvas) {
    galleryWebGL = initGalleryWebGL(galleryCanvas, PROJECTS, {
      onChange(idx) {
        updateHUD(idx);
      },
      onOpen(idx) {
        openDemo(idx);
      },
    });
  }

  updateHUD(0);

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (galleryWebGL) galleryWebGL.prev();
      else updateHUD(activeIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (galleryWebGL) galleryWebGL.next();
      else updateHUD(activeIndex + 1);
    });
  }

  if (openBtn) {
    openBtn.addEventListener('click', () => openDemo(activeIndex));
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-gal-index') || 0);
      if (galleryWebGL) galleryWebGL.setActive(idx);
      else updateHUD(idx);
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeDemo);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeDemo);

  if (demoInquire) {
    demoInquire.addEventListener('click', () => {
      const p = PROJECTS[activeIndex];
      closeDemo();
      const targetPill = document.querySelector(`.scope-pill[data-scope="${p.scope}"]`);
      if (targetPill) targetPill.click();
      const contact = document.getElementById('contact');
      if (contact) {
        window.setTimeout(() => scroller.scrollToTarget(contact, -64), 100);
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOpen) closeDemo();
  });

  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;
  if (gallerySection && galleryWebGL && gsap && ScrollTrigger && !prefersReducedMotion()) {
    ScrollTrigger.create({
      trigger: gallerySection,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        if (typeof galleryWebGL.setScroll === 'function') {
          galleryWebGL.setScroll(self.progress);
        }
      },
    });
  }
}

/* ==========================================================================
   10. 3D Mechanical Unfolding Blocks (#blocks)
   ========================================================================== */
function initMechanicalBlocks() {
  const blocks = Array.from(document.querySelectorAll('.mech-block[data-block]'));
  if (!blocks.length) return;

  const setBlockState = (block, open) => {
    block.classList.toggle('is-open', open);
    block.setAttribute('aria-expanded', open ? 'true' : 'false');
    const cue = block.querySelector('.mech-cue');
    if (cue) cue.textContent = open ? '[FOLD ↖]' : '[UNFOLD ↘]';
  };

  blocks.forEach((block) => {
    const toggle = () => {
      const next = !block.classList.contains('is-open');
      setBlockState(block, next);
    };
    block.addEventListener('click', toggle);
    block.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;
  if (gsap && ScrollTrigger && !prefersReducedMotion()) {
    gsap.fromTo(
      blocks,
      { y: 34, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '#blocks',
          start: 'top 80%',
          once: true,
        },
      }
    );
  }
}

/* ==========================================================================
   11. Scope Price Estimator, Copy hello@kuro.studio & Web3Forms Handler
   ========================================================================== */
function initContactStage() {
  const pills = Array.from(document.querySelectorAll('.scope-pill[data-scope]'));
  const priceEl = document.getElementById('est-price');
  const timelineEl = document.getElementById('est-timeline');
  const hiddenScope = document.getElementById('field-scope');

  const formatINR = (num) => `₹${Number(num).toLocaleString('en-IN')}+`;

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.toggle('is-active', p === pill));
      const scope = pill.getAttribute('data-scope') || 'Landing';
      const price = Number(pill.getAttribute('data-price') || 18000);
      const timeline = pill.getAttribute('data-timeline') || '1–2 WEEKS';
      const formatted = formatINR(price);

      if (priceEl) priceEl.textContent = formatted;
      if (timelineEl) timelineEl.textContent = `TIMELINE: ${timeline}`;
      if (hiddenScope) hiddenScope.value = `${scope} (${formatted})`;
    });
  });

  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    let timer = null;
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'hello@kuro.studio';
      const tag = copyBtn.querySelector('.copy-tag');
      let ok = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          ok = true;
        } catch {
          ok = false;
        }
      }
      if (!ok) {
        try {
          const ta = document.createElement('textarea');
          ta.value = email;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          ok = true;
        } catch {
          ok = false;
        }
      }
      if (ok) {
        copyBtn.classList.add('is-copied');
        if (tag) tag.textContent = '[COPIED]';
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          if (tag) tag.textContent = '[COPY]';
        }, 2000);
      }
    });
  }

  const form = document.getElementById('inquiry-form');
  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('inquiry-submit');
  if (!form || !statusEl) return;

  const setStatus = (msg, type = '') => {
    statusEl.textContent = msg;
    statusEl.classList.remove('is-success', 'is-error');
    if (type) statusEl.classList.add(`is-${type}`);
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameField = form.querySelector('#field-name');
    const emailField = form.querySelector('#field-email');
    const briefField = form.querySelector('#field-brief');

    const nameVal = nameField ? nameField.value.trim() : '';
    const emailVal = emailField ? emailField.value.trim() : '';
    const briefVal = briefField ? briefField.value.trim() : '';
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

    if (!nameVal || !validEmail || !briefVal) {
      setStatus('COMPLETE ALL REQUIRED FIELDS.', 'error');
      if (!nameVal && nameField) nameField.focus();
      else if (!validEmail && emailField) emailField.focus();
      else if (!briefVal && briefField) briefField.focus();
      return;
    }

    const prevText = submitBtn ? submitBtn.textContent : 'SEND BRIEF →';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'TRANSMITTING...';
    }
    setStatus('TRANSMITTING BRIEF...');

    const fd = new FormData(form);
    const key = String(fd.get('access_key') || '').trim();
    const isPlaceholder = !key || key === 'YOUR_WEB3FORMS_ACCESS_KEY';

    try {
      if (isPlaceholder) {
        await new Promise((r) => window.setTimeout(r, 450));
        setStatus('BRIEF RECEIVED — WE WILL RESPOND WITHIN 24H.', 'success');
        form.reset();
      } else {
        const res = await fetch(form.action || 'https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(Object.fromEntries(fd.entries())),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setStatus('BRIEF RECEIVED — WE WILL RESPOND WITHIN 24H.', 'success');
          form.reset();
        } else {
          setStatus('TRANSMISSION FAILED — EMAIL HELLO@KURO.STUDIO DIRECTLY.', 'error');
        }
      }
    } catch {
      setStatus('NETWORK ERROR — EMAIL HELLO@KURO.STUDIO DIRECTLY.', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevText;
      }
    }
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
function bootstrap() {
  initLiveClock();

  const scroller = initSmoothScroll();
  initNavigation(scroller);

  // Act I + II: Asymmetric 3D Monolith + Gyroscopic Rings WebGL
  const heroCanvas = document.getElementById('hero-webgl');
  const heroSection = document.getElementById('hero');
  let heroWebGL = null;
  if (heroCanvas) {
    heroWebGL = initHeroWebGL(heroCanvas, {
      onDragStateChange(isDragging) {
        document.body.classList.toggle('is-dragging', isDragging);
        if (heroSection) heroSection.classList.toggle('is-dragging', isDragging);
      },
    });
  }

  // Grand Warm-Ivory Particle Vortex Preloader -> Shockwave Hero Reveal
  initGrandVortexIntro(heroWebGL, scroller);

  // Continuous Scroll Choreography across Hero + Chapters + Marquee
  initHeroAndChaptersChoreography(heroWebGL);
  initVelocityMarquee(scroller);

  // Act III: Yves Klein Cobalt Radial Particle-Cloud Telemetry Stage
  const cloudCanvas = document.getElementById('cloud-canvas');
  if (cloudCanvas) {
    initParticleCloud(cloudCanvas);
  }
  initStatCounters();

  // Act IV: Angled 3D Orbital Compass Work Carousel + 5 Live Interactive Demos
  initGalleryAndModal(scroller);

  // Act V: 3D Mechanical Unfolding Blocks + Electric Cobalt Finale Inquiry
  initMechanicalBlocks();
  initContactStage();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
