import * as THREE from 'three';

/**
 * kuro — 4-Engine Graphics & WebGL Suite
 * 1. initIntroVortex(canvas, options):
 *    1,900-particle crimson/cobalt/obsidian vortex on Warm Ivory (#F5F3EE)
 *    spiraling inward to 100% then detonating in a shockwave burst.
 * 2. initHeroWebGL(canvas, options):
 *    Asymmetric right-anchored 3D Sculpted Kinetic Monolith + 3 concentric
 *    Yves Klein Cobalt & Crimson Velvet gyroscopic rings + depth particles
 *    with continuous scroll-chapter flight/morph choreography.
 * 3. initParticleCloud(canvas, options):
 *    Yves Klein Cobalt (#0033FF) radial breathing 3D-projected particle cloud
 *    inside a calibrated white orbital telemetry ring with pointer gravity.
 * 4. initGalleryWebGL(canvas, projects, callbacks):
 *    Angled 3D dashed blueprint compass dial + 5 curved 3D procedural Swiss
 *    project screens orbiting cleanly above the bottom HUD.
 */

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/* ==========================================================================
   1. GRAND OPENING — initIntroVortex (1,900+ Particle Spiral + Shockwave)
   ========================================================================== */
export function initIntroVortex(canvas, options = {}) {
  const targetCanvas =
    canvas instanceof HTMLCanvasElement
      ? canvas
      : document.getElementById('intro-canvas');

  const onProgress = typeof options.onProgress === 'function' ? options.onProgress : null;
  const onComplete = typeof options.onComplete === 'function' ? options.onComplete : null;
  const durationMs = Number(options.duration) || 2100;

  if (!targetCanvas) {
    if (onProgress) onProgress(100);
    if (onComplete) onComplete();
    return { triggerExplode() {}, destroy() {} };
  }

  const ctx = targetCanvas.getContext('2d');
  if (!ctx) {
    if (onProgress) onProgress(100);
    if (onComplete) onComplete();
    return { triggerExplode() {}, destroy() {} };
  }

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = Math.max(targetCanvas.clientWidth || window.innerWidth, 1);
    height = Math.max(targetCanvas.clientHeight || window.innerHeight, 1);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    targetCanvas.width = Math.round(width * dpr);
    targetCanvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const PARTICLE_COUNT = width < 768 ? 1100 : 1900;
  const maxR = Math.hypot(width, height) * 0.62;
  const eyeR = Math.min(width, height) * 0.14;

  const COLORS = ['#0033FF', '#09090C', '#38BDF8', '#60A5FA', '#0033FF', '#09090C'];
  const particles = new Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const arm = i % 5;
    const baseAngle = (arm / 5) * Math.PI * 2 + (Math.random() - 0.5) * 0.9;
    const dist = eyeR + Math.pow(Math.random(), 0.72) * (maxR - eyeR);
    particles[i] = {
      angle: baseAngle + (dist / maxR) * 3.8,
      radius: dist,
      baseRadius: dist,
      speed: (0.65 + Math.random() * 1.15) * (1 + (1 - dist / maxR) * 1.4),
      size: 1.1 + Math.random() * 2.2,
      color: COLORS[i % COLORS.length],
      explodeSpeed: 900 + Math.random() * 1650,
      vx: 0,
      vy: 0,
      x: 0,
      y: 0,
    };
  }

  let rafId = null;
  let destroyed = false;
  let completed = false;
  let exploding = false;
  let explodeTime = 0;
  let startTime = performance.now();
  let lastTime = startTime;
  let shockRadius = eyeR;

  function triggerExplode() {
    if (exploding || destroyed) return;
    exploding = true;
    explodeTime = 0;
    if (onProgress) onProgress(100);

    const cx = width * 0.5;
    const cy = height * 0.5;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const ang = Math.atan2(p.y - cy, p.x - cx);
      p.vx = Math.cos(ang) * p.explodeSpeed;
      p.vy = Math.sin(ang) * p.explodeSpeed;
    }
  }

  function finish() {
    if (completed) return;
    completed = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('resize', resize);
    ctx.clearRect(0, 0, width, height);
    if (onComplete) onComplete();
  }

  if (reducedMotion) {
    if (onProgress) onProgress(100);
    window.setTimeout(finish, 180);
    return {
      triggerExplode: finish,
      destroy() {
        destroyed = true;
      },
    };
  }

  function frame(now) {
    if (destroyed || completed) return;
    rafId = requestAnimationFrame(frame);

    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;

    const cx = width * 0.5;
    const cy = height * 0.5;

    // Warm Ivory background (#F5F3EE) with crisp motion trail
    ctx.fillStyle = exploding ? 'rgba(245, 243, 238, 0.32)' : 'rgba(245, 243, 238, 0.28)';
    ctx.fillRect(0, 0, width, height);

    if (!exploding) {
      const progress = clamp((now - startTime) / durationMs, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 2.4);
      if (onProgress) onProgress(Math.round(eased * 100));

      const pull = 1.0 + eased * 2.8;
      const spinBoost = 0.9 + eased * 3.4;

      // Subtle architectural target ring around the central wordmark
      ctx.strokeStyle = 'rgba(9, 9, 12, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, eyeR * (1.28 - eased * 0.18), 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.angle += p.speed * spinBoost * dt;
        p.radius -= (48 + (1 - p.radius / maxR) * 140) * pull * dt;
        if (p.radius < eyeR * 0.88) {
          p.radius = maxR * (0.75 + Math.random() * 0.25);
        }

        const prevX = cx + Math.cos(p.angle - 0.05 * spinBoost) * (p.radius + 3);
        const prevY = cy + Math.sin(p.angle - 0.05 * spinBoost) * (p.radius + 3);
        p.x = cx + Math.cos(p.angle) * p.radius;
        p.y = cy + Math.sin(p.angle) * p.radius;

        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }

      if (progress >= 1) {
        triggerExplode();
      }
    } else {
      explodeTime += dt;
      const t = clamp(explodeTime / 0.58, 0, 1);
      shockRadius += dt * Math.max(width, height) * 2.6;

      // Expanding cobalt & electric ice-blue shockwave rings
      ctx.strokeStyle = `rgba(0, 51, 255, ${(1 - t) * 0.85})`;
      ctx.lineWidth = 3.5 * (1 - t) + 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, shockRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - t) * 0.78})`;
      ctx.lineWidth = 2.0 * (1 - t) + 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, shockRadius * 0.78, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 1 - t;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const prevX = p.x;
        const prevY = p.y;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 1.15;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (t >= 1) {
        finish();
      }
    }
  }

  window.addEventListener('resize', resize);
  rafId = requestAnimationFrame(frame);

  return {
    triggerExplode,
    destroy() {
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}

/* ==========================================================================
   2. HERO + SCROLL CHAPTERS WEBGL — 14-Slab Kinetic Architectural Monolith Stack
   ========================================================================== */
const SLAB_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SLAB_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uDragIntensity;
  uniform vec2 uPointer;
  uniform float uOpacity;
  uniform float uLayerIndex;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  vec3 sampleArchitecturalEnv(vec3 R) {
    vec3 d = normalize(R);
    vec3 col = vec3(0.016, 0.018, 0.028);

    // Overhead pure white architectural strip softbox
    float topDot = max(dot(d, normalize(vec3(-0.24, 0.90, 0.36))), 0.0001);
    col += vec3(0.98, 0.99, 1.0) * (smoothstep(0.64, 0.97, topDot) * 0.58 + pow(topDot, 40.0) * 1.15);

    // Yves Klein Electric Cobalt (#0033FF) studio tube (left)
    float cobaltDot = max(dot(d, normalize(vec3(-0.88, 0.25, 0.40))), 0.0001);
    col += vec3(0.0, 0.24, 1.0) * (smoothstep(0.52, 0.95, cobaltDot) * 0.72 + pow(cobaltDot, 14.0) * 1.05);

    // Electric Ice-Blue (#38BDF8) studio tube (right/bottom)
    float iceDot = max(dot(d, normalize(vec3(0.86, -0.34, 0.38))), 0.0001);
    col += vec3(0.22, 0.74, 0.97) * (smoothstep(0.54, 0.95, iceDot) * 0.65 + pow(iceDot, 16.0) * 0.92);

    // Architectural horizon specular band
    float hy = (d.y + 0.02) * 6.0;
    col += vec3(0.84, 0.90, 1.0) * exp(-(hy * hy)) * 0.24;

    return col;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float oneMinus = max(1.0 - NdotV, 0.0001);

    float fresnel = pow(oneMinus, 2.6);
    float fresnelEdge = pow(oneMinus, 4.8);

    vec3 R = reflect(-V, N);
    vec3 env = sampleArchitecturalEnv(R);

    // Dark obsidian smoked glass body
    vec3 obsidianGlass = vec3(0.022, 0.024, 0.036);
    vec3 col = mix(obsidianGlass, env, clamp(0.28 + fresnel * 0.78, 0.0, 1.0));

    // Specular key highlight tracking pointer
    vec3 keyDir = normalize(vec3(-0.32 + uPointer.x * 0.42, 0.80 + uPointer.y * 0.30, 0.65));
    vec3 H = normalize(keyDir + V);
    float NdotH = max(dot(N, H), 0.0001);
    col += vec3(1.0) * (pow(NdotH, 32.0) * 0.24 + pow(NdotH, 140.0) * 1.1);

    // Travelling cobalt/ice-blue light pulse cascading through the 14 slabs
    float wave = 0.5 + 0.5 * sin(uLayerIndex * 0.65 - uTime * 1.8 + uScroll * 6.28318);
    float sheen = pow(max(wave, 0.0001), 4.0);
    vec3 cobalt = vec3(0.0, 0.24, 1.0);
    vec3 ice = vec3(0.22, 0.74, 0.97);
    col += mix(cobalt, ice, 0.5 + 0.5 * sin(uLayerIndex * 0.4)) * (fresnelEdge * 0.85 + sheen * 0.22 + uDragIntensity * 0.16);

    float alpha = clamp((0.86 + fresnel * 0.12) * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

const HERO_PARTICLE_VERT = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aColorMix;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScroll;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vColorMix;

  void main() {
    vColorMix = aColorMix;
    vec3 p = position;
    float ang = uTime * 0.14 + aPhase * 0.25 + uScroll * 1.2;
    float cs = cos(ang);
    float sn = sin(ang);
    p.xz = mat2(cs, -sn, sn, cs) * p.xz;
    p.y += sin(uTime * 0.5 + aPhase) * 0.16;

    // Particles spread cleanly between architectural slab layers during chapters
    p *= (1.0 + sin(uScroll * 3.14159) * 0.48);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aScale * uPixelRatio * (20.0 / max(-mv.z, 1.0));
    vAlpha = (0.34 + 0.34 * sin(uTime * 1.05 + aPhase)) * uOpacity;
  }
`;

const HERO_PARTICLE_FRAG = /* glsl */ `
  varying float vAlpha;
  varying float vColorMix;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    vec3 cobalt = vec3(0.05, 0.32, 1.0);
    vec3 ice = vec3(0.22, 0.74, 0.97);
    vec3 white = vec3(0.96, 0.98, 1.0);
    vec3 col = vColorMix < 0.44 ? cobalt : (vColorMix < 0.82 ? ice : white);
    gl_FragColor = vec4(col, soft * soft * vAlpha);
  }
`;

function normalizeDegrees(rad) {
  let deg = ((rad * 180) / Math.PI) % 360;
  if (deg > 180) deg -= 360;
  if (deg < -180) deg += 360;
  return Math.round(deg * 10) / 10;
}

export function initHeroWebGL(canvasOrOptions, maybeOptions = {}) {
  let canvas = canvasOrOptions;
  let options = maybeOptions || {};
  if (canvasOrOptions && !(canvasOrOptions instanceof HTMLCanvasElement)) {
    options = canvasOrOptions;
    canvas = document.getElementById('hero-webgl') || document.querySelector('canvas');
  }

  if (!canvas) {
    return { setScroll() {}, setScrollProgress() {}, setIntro() {}, destroy() {} };
  }

  const onDragStateChange =
    typeof options.onDragStateChange === 'function' ? options.onDragStateChange : null;
  const onTelemetry =
    typeof options.onTelemetry === 'function' ? options.onTelemetry : null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: (window.devicePixelRatio || 1) < 1.5,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    });
  } catch {
    return { setScroll() {}, setScrollProgress() {}, setIntro() {}, destroy() {} };
  }

  if (!renderer || !renderer.getContext()) {
    return { setScroll() {}, setScrollProgress() {}, setIntro() {}, destroy() {} };
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const initW = Math.max(canvas.clientWidth || window.innerWidth, 1);
  const initH = Math.max(canvas.clientHeight || window.innerHeight, 1);
  const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 65);
  camera.position.set(0, 0.1, 6.8);
  renderer.setSize(initW, initH, false);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const stackGroup = new THREE.Group();
  stageGroup.add(stackGroup);

  // 1. 14 Razor-Sharp Obsidian-Glass Architectural Slabs + Laser Cobalt/Ice-Blue Outlines
  const SLAB_COUNT = 14;
  const slabs = [];
  const geosToDispose = [];
  const matsToDispose = [];

  for (let i = 0; i < SLAB_COUNT; i++) {
    const u = i / (SLAB_COUNT - 1) - 0.5; // -0.5 .. +0.5
    // Sculptural architectural taper (wider in center, crisp monolith profile)
    const taper = 1.0 - Math.abs(u) * 0.34;
    const w = 2.24 * taper;
    const h = 0.088;
    const d = 1.48 * taper;

    const boxGeo = new THREE.BoxGeometry(w, h, d);
    const edgesGeo = new THREE.EdgesGeometry(boxGeo);
    geosToDispose.push(boxGeo, edgesGeo);

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uDragIntensity: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uOpacity: { value: 1 },
      uLayerIndex: { value: i },
    };

    const slabMat = new THREE.ShaderMaterial({
      vertexShader: SLAB_VERTEX_SHADER,
      fragmentShader: SLAB_FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: true,
    });

    // Alternating Yves Klein Cobalt (#0033FF), Electric Ice-Blue (#38BDF8), and Pure White laser outlines
    const edgeColor = i % 3 === 0 ? 0x0033ff : i % 3 === 1 ? 0x38bdf8 : 0xffffff;
    const baseEdgeOpacity = i % 3 === 2 ? 0.52 : 0.88;
    const edgeMat = new THREE.LineBasicMaterial({
      color: edgeColor,
      transparent: true,
      opacity: baseEdgeOpacity,
      depthWrite: false,
    });
    matsToDispose.push(slabMat, edgeMat);

    const mesh = new THREE.Mesh(boxGeo, slabMat);
    const wire = new THREE.LineSegments(edgesGeo, edgeMat);
    mesh.add(wire);
    stackGroup.add(mesh);

    slabs.push({
      mesh,
      wire,
      uniforms,
      edgeMat,
      baseEdgeOpacity,
      index: i,
      u,
    });
  }

  // 2. Drifting Ice-Blue & Cobalt Depth Particles between the Glass Layers
  const pCount = initW < 768 ? 110 : 180;
  const pPos = new Float32Array(pCount * 3);
  const pScale = new Float32Array(pCount);
  const pPhase = new Float32Array(pCount);
  const pMix = new Float32Array(pCount);

  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 4.6;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
    pScale[i] = 0.55 + Math.random() * 1.35;
    pPhase[i] = Math.random() * Math.PI * 2;
    pMix[i] = Math.random();
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aScale', new THREE.BufferAttribute(pScale, 1));
  pGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhase, 1));
  pGeo.setAttribute('aColorMix', new THREE.BufferAttribute(pMix, 1));
  geosToDispose.push(pGeo);

  const pUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: dpr },
    uScroll: { value: 0 },
    uOpacity: { value: 1 },
  };
  const pMat = new THREE.ShaderMaterial({
    vertexShader: HERO_PARTICLE_VERT,
    fragmentShader: HERO_PARTICLE_FRAG,
    uniforms: pUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  matsToDispose.push(pMat);

  const pPoints = new THREE.Points(pGeo, pMat);
  stageGroup.add(pPoints);

  // State
  let isDestroyed = false;
  let isVisible = true;
  let isDragging = false;
  let activePointerId = null;
  let isDesktop = initW >= 960;

  let scrollProgress = 0;
  let targetScroll = 0;
  let introProgress = 1;
  let dragIntensity = 0;

  let rotX = 0.28;
  let rotY = -0.46;
  let velX = 0;
  let velY = 0;
  let lastClientX = 0;
  let lastClientY = 0;
  let lastTelX = null;
  let lastTelY = null;
  let telAccum = 0;

  const pointerTarget = new THREE.Vector2(0, 0);
  const pointerCurrent = new THREE.Vector2(0, 0);

  function emitTelemetry(force = false) {
    if (!onTelemetry) return;
    const dx = normalizeDegrees(stackGroup.rotation.x);
    const dy = normalizeDegrees(stackGroup.rotation.y);
    if (force || dx !== lastTelX || dy !== lastTelY) {
      lastTelX = dx;
      lastTelY = dy;
      onTelemetry({ x: dx, y: dy });
    }
  }

  function updateFraming(w, h) {
    const aspect = w / Math.max(h, 1);
    isDesktop = w >= 960;
    camera.aspect = aspect;
    camera.position.z = aspect < 0.75 ? 9.2 : aspect < 1.1 ? 7.6 : 6.75;
    camera.updateProjectionMatrix();
    const curDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(curDpr);
    renderer.setSize(w, h, false);
    pUniforms.uPixelRatio.value = curDpr;
  }

  function handleResize() {
    if (isDestroyed) return;
    const rect = canvas.getBoundingClientRect();
    updateFraming(Math.max(rect.width || window.innerWidth, 1), Math.max(rect.height || window.innerHeight, 1));
  }

  function handlePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDragging = true;
    activePointerId = e.pointerType === 'touch' ? e.pointerId : null;
    lastClientX = e.clientX;
    lastClientY = e.clientY;
    if (onDragStateChange) onDragStateChange(true);
    emitTelemetry(true);
  }

  function handlePointerMove(e) {
    if (!isVisible && !isDragging) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerTarget.set(clamp(nx, -1, 1), clamp(ny, -1, 1));
    }
    if (!isDragging) return;
    if (e.pointerType === 'touch' && activePointerId !== null && e.pointerId !== activePointerId) return;

    const dx = e.clientX - lastClientX;
    const dy = e.clientY - lastClientY;
    lastClientX = e.clientX;
    lastClientY = e.clientY;

    rotY += dx * 0.0052;
    rotX += dy * 0.0046;
    velY = clamp(velY + dx * 0.0022, -0.16, 0.16);
    velX = clamp(velX + dy * 0.0022, -0.16, 0.16);

    stackGroup.rotation.x = rotX;
    stackGroup.rotation.y = rotY;
    emitTelemetry(false);
  }

  function handlePointerUp(e) {
    if (!isDragging) return;
    if (e.pointerType === 'touch' && activePointerId !== null && e.pointerId !== activePointerId) return;
    isDragging = false;
    activePointerId = null;
    if (onDragStateChange) onDragStateChange(false);
    emitTelemetry(false);
  }

  function startLoop() {
    if (isDestroyed || rafId !== null || !isVisible || document.hidden) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(animate);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) stopLoop();
    else startLoop();
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('resize', handleResize);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  let resizeObserver = null;
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas);
  }

  let intersectionObserver = null;
  const heroObserveTarget = document.getElementById('hero-stage') || canvas;
  if ('IntersectionObserver' in window) {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(heroObserveTarget);
  }

  let rafId = null;
  let elapsed = 0;
  let lastTime = performance.now();

  // Asymmetric horizontal flight path keeping left hero text 100% unobstructed
  function getStageX(p) {
    if (!isDesktop) return 0;
    if (p < 0.35) {
      return lerp(1.72, -1.45, smoothstep(0.05, 0.35, p));
    } else if (p < 0.70) {
      return lerp(-1.45, 1.55, smoothstep(0.35, 0.70, p));
    }
    return lerp(1.55, 0.0, smoothstep(0.70, 0.94, p));
  }

  function animate(now) {
    rafId = null;
    if (isDestroyed || !isVisible || document.hidden) return;
    rafId = requestAnimationFrame(animate);

    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;
    elapsed += dt;

    scrollProgress += (targetScroll - scrollProgress) * Math.min(1, dt * 7.5);
    pointerCurrent.lerp(pointerTarget, Math.min(1, dt * 4.5));
    dragIntensity += ((isDragging ? 1 : 0) - dragIntensity) * Math.min(1, dt * 7.0);

    const damping = Math.pow(isDragging ? 0.86 : 0.935, dt * 60);
    velX *= damping;
    velY *= damping;

    rotX += velX + (isDragging ? 0 : Math.sin(elapsed * 0.4) * 0.018 * dt);
    rotY += velY + (isDragging ? 0 : 0.16 * dt);

    // 4-Stage Scroll Choreography Weights:
    // Stage 0 (0.00): Monolithic levitating tower on right
    // Stage 1 (0.05 -> 0.35): 3D Spiral Helix
    // Stage 2 (0.35 -> 0.70): Exploded Architectural Glass Blueprint Fan
    // Stage 3 (0.70 -> 1.00): Perspective Glowing Cobalt Glass Portal Corridor
    const wHelix = smoothstep(0.04, 0.35, scrollProgress) * (1.0 - smoothstep(0.38, 0.62, scrollProgress));
    const wFan = smoothstep(0.35, 0.68, scrollProgress) * (1.0 - smoothstep(0.70, 0.88, scrollProgress));
    const wPortal = smoothstep(0.68, 0.94, scrollProgress);

    const pX = isDragging ? 0 : pointerCurrent.y * 0.22;
    const pY = isDragging ? 0 : pointerCurrent.x * 0.26;

    stageGroup.position.x = getStageX(scrollProgress);
    stageGroup.position.y = isDesktop ? Math.sin(elapsed * 0.8) * 0.06 : -0.32;
    // Camera / stage pushes forward into the portal corridor during Stage 3
    stageGroup.position.z = wPortal * 2.25;

    const mobileScale = isDesktop ? 1.0 : 0.74;
    stageGroup.scale.setScalar(mobileScale);

    // Stack group rotation eases into aligned perspective during portal corridor
    stackGroup.rotation.x = lerp(rotX + pX, pX * 0.35, wPortal);
    stackGroup.rotation.y = lerp(rotY + pY, pY * 0.35, wPortal);

    const fade = smoothstep(0.0, 0.25, introProgress) * (1.0 - smoothstep(0.90, 1.0, scrollProgress));

    for (let i = 0; i < SLAB_COUNT; i++) {
      const s = slabs[i];
      const u = s.u;
      const breath = Math.sin(elapsed * 1.15 + i * 0.42) * 0.04;

      // Stage 0: Tight levitating monolithic tower
      const x0 = Math.sin(elapsed * 0.6 + i * 0.35) * 0.04;
      const y0 = u * 2.48 + breath;
      const z0 = 0;
      const rx0 = 0;
      const ry0 = u * 0.28 + dragIntensity * u * 0.65;
      const rz0 = 0;
      const sc0 = 1.0;

      // Stage 1: Sculptural 3D Spiral Helix
      const helixAng = u * Math.PI * 2.4 + elapsed * 0.35;
      const x1 = Math.sin(helixAng) * 0.42;
      const y1 = u * 3.75;
      const z1 = Math.cos(helixAng) * 0.42;
      const rx1 = 0.08 * Math.sin(helixAng);
      const ry1 = helixAng;
      const rz1 = 0.12 * u;
      const sc1 = 1.04;

      // Stage 2: Exploded Architectural Glass Blueprint Fan / Axonometric Deck
      const x2 = u * 2.35;
      const y2 = u * 2.65 + breath * 1.4;
      const z2 = -Math.abs(u) * 1.35 + (i % 2 === 0 ? 0.18 : -0.18);
      const rx2 = 0.48;
      const ry2 = 0.72 + u * 0.45;
      const rz2 = -0.34;
      const sc2 = 1.08;

      // Stage 3: Perspective Glowing Cobalt Glass Portal Corridor
      const x3 = 0;
      const y3 = 0;
      const z3 = -i * 0.56 + 1.85;
      const rx3 = Math.PI * 0.5;
      const ry3 = 0;
      const rz3 = u * 0.25 + elapsed * 0.12;
      const sc3 = 1.28 + (SLAB_COUNT - 1 - i) * 0.035;

      // Blend cleanly across the 4 stages
      const wBase = clamp(1.0 - wHelix - wFan - wPortal, 0, 1);
      const wSum = Math.max(wBase + wHelix + wFan + wPortal, 0.001);

      const px = (x0 * wBase + x1 * wHelix + x2 * wFan + x3 * wPortal) / wSum;
      const py = (y0 * wBase + y1 * wHelix + y2 * wFan + y3 * wPortal) / wSum;
      const pz = (z0 * wBase + z1 * wHelix + z2 * wFan + z3 * wPortal) / wSum;
      const rx = (rx0 * wBase + rx1 * wHelix + rx2 * wFan + rx3 * wPortal) / wSum;
      const ry = (ry0 * wBase + ry1 * wHelix + ry2 * wFan + ry3 * wPortal) / wSum;
      const rz = (rz0 * wBase + rz1 * wHelix + rz2 * wFan + rz3 * wPortal) / wSum;
      const sc = (sc0 * wBase + sc1 * wHelix + sc2 * wFan + sc3 * wPortal) / wSum;

      s.mesh.position.set(px, py, pz);
      s.mesh.rotation.set(rx, ry, rz);
      s.mesh.scale.setScalar(sc);

      s.uniforms.uTime.value = elapsed;
      s.uniforms.uScroll.value = scrollProgress;
      s.uniforms.uDragIntensity.value = dragIntensity;
      s.uniforms.uPointer.value.copy(pointerCurrent);
      s.uniforms.uOpacity.value = (isDesktop ? 1.0 : 0.78) * fade;

      s.edgeMat.opacity = clamp((s.baseEdgeOpacity + wPortal * 0.25 + dragIntensity * 0.2) * fade, 0, 1);
    }

    pUniforms.uTime.value = elapsed;
    pUniforms.uScroll.value = scrollProgress;
    pUniforms.uOpacity.value = fade;

    telAccum += dt;
    if (telAccum >= 0.033) {
      telAccum = 0;
      emitTelemetry(false);
    }

    renderer.render(scene, camera);
  }

  stackGroup.rotation.set(rotX, rotY, 0);
  emitTelemetry(true);
  handleResize();
  rafId = requestAnimationFrame(animate);

  return {
    setScroll(p) {
      targetScroll = clamp(Number(p) || 0, 0, 1);
    },
    setScrollProgress(p) {
      targetScroll = clamp(Number(p) || 0, 0, 1);
    },
    setIntro(p) {
      introProgress = clamp(Number(p) || 0, 0, 1);
    },
    destroy() {
      isDestroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (resizeObserver) resizeObserver.disconnect();
      if (intersectionObserver) intersectionObserver.disconnect();
      geosToDispose.forEach((g) => g.dispose());
      matsToDispose.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}

/* ==========================================================================
   3. ACT III — initParticleCloud (Yves Klein Cobalt Radial Particle Cloud)
   ========================================================================== */
export function initParticleCloud(canvas) {
  const targetCanvas =
    canvas instanceof HTMLCanvasElement
      ? canvas
      : document.getElementById('cloud-canvas');

  if (!targetCanvas) {
    return { destroy() {} };
  }

  const ctx = targetCanvas.getContext('2d');
  if (!ctx) {
    return { destroy() {} };
  }

  let width = 1;
  let height = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let isVisible = false;
  let isDestroyed = false;

  function resize() {
    const rect = targetCanvas.getBoundingClientRect();
    width = Math.max(rect.width || window.innerWidth, 1);
    height = Math.max(rect.height || 640, 1);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    targetCanvas.width = Math.round(width * dpr);
    targetCanvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const COUNT = width < 768 ? 200 : 360;
  const pts = new Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = 0.22 + Math.pow(Math.random(), 0.6) * 0.78;
    pts[i] = {
      bx: r * Math.sin(phi) * Math.cos(theta),
      by: r * Math.cos(phi),
      bz: r * Math.sin(phi) * Math.sin(theta),
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      size: 1.15 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      iceSpark: i % 9 === 0,
    };
  }

  const pointer = { x: -9999, y: -9999, active: false, nx: 0, ny: 0 };

  function onPointerMove(e) {
    if (!isVisible) return;
    const rect = targetCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      pointer.nx = (x / rect.width) * 2 - 1;
      pointer.ny = (y / rect.height) * 2 - 1;
    } else {
      pointer.active = false;
    }
  }

  let rafId = null;
  let elapsed = 0;
  let lastTime = performance.now();

  function startCloud() {
    if (isDestroyed || rafId !== null || !isVisible || document.hidden) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(render);
  }

  function stopCloud() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function onVisChange() {
    if (document.hidden) stopCloud();
    else startCloud();
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisChange);

  let ro = null;
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(resize);
    ro.observe(targetCanvas);
  }

  let io = null;
  const cloudObserveTarget = document.getElementById('telemetry') || targetCanvas;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : false;
        if (isVisible) startCloud();
        else stopCloud();
      },
      { threshold: 0.01 }
    );
    io.observe(cloudObserveTarget);
  } else {
    isVisible = true;
    startCloud();
  }

  // Pre-allocated batch arrays for 4-draw-call Canvas2D rendering
  const buckets = [[], [], [], []];
  const bucketColors = [
    'rgba(255, 255, 255, 0.32)',
    'rgba(255, 255, 255, 0.62)',
    'rgba(255, 255, 255, 0.92)',
    'rgba(56, 189, 248, 0.88)',
  ];

  function render(now) {
    rafId = null;
    if (isDestroyed || !isVisible || document.hidden) return;
    rafId = requestAnimationFrame(render);

    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;
    elapsed += dt;

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const baseR = Math.min(width, height) * 0.36;
    const breath = 1.0 + Math.sin(elapsed * 0.85) * 0.045;
    const ringR = baseR * 1.12;

    // 1. Calibrated White Orbital Telemetry Ring + Degree Ticks
    ctx.save();
    ctx.translate(cx, cy);

    // Outer solid hairline
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner dashed rotating compass ring
    ctx.save();
    ctx.rotate(elapsed * 0.08);
    ctx.setLineDash([4, 8]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, ringR * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 36 calibrated radial degree ticks around outer ring
    ctx.save();
    ctx.rotate(-elapsed * 0.04);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const major = i % 9 === 0;
      const len = major ? 14 : 6;
      ctx.strokeStyle = major ? 'rgba(255, 255, 255, 0.75)' : 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * ringR, Math.sin(a) * ringR);
      ctx.lineTo(Math.cos(a) * (ringR + len), Math.sin(a) * (ringR + len));
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // 2. Breathing 3D-Projected Particle Cloud with Pointer Gravity
    const rotY = elapsed * 0.22 + (pointer.active ? pointer.nx * 0.45 : 0);
    const rotX = Math.sin(elapsed * 0.18) * 0.28 + (pointer.active ? pointer.ny * 0.35 : 0);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const gravityRadius = 150;

    buckets[0].length = 0;
    buckets[1].length = 0;
    buckets[2].length = 0;
    buckets[3].length = 0;

    const damp = Math.pow(0.86, dt * 60);

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const wobble = 1.0 + Math.sin(elapsed * 1.4 + p.phase) * 0.05;

      const x1 = p.bx * cosY - p.bz * sinY;
      const z1 = p.bx * sinY + p.bz * cosY;
      const y2 = p.by * cosX - z1 * sinX;
      const z2 = p.by * sinX + z1 * cosX;

      const persp = 2.4 / (2.4 - z2 * 0.85);
      const tx = cx + x1 * baseR * breath * wobble * persp;
      const ty = cy + y2 * baseR * breath * wobble * persp;

      if (pointer.active) {
        const dx = tx + p.ox - pointer.x;
        const dy = ty + p.oy - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < gravityRadius && dist > 1) {
          const force = (1 - dist / gravityRadius) * 34;
          p.vx += (dx / dist) * force * dt * 12;
          p.vy += (dy / dist) * force * dt * 12;
        }
      }

      p.vx = (p.vx - p.ox * 18 * dt) * damp;
      p.vy = (p.vy - p.oy * 18 * dt) * damp;
      p.ox += p.vx * dt;
      p.oy += p.vy * dt;

      const sx = tx + p.ox;
      const sy = ty + p.oy;
      const rPx = p.size * persp * 0.82;
      const bIdx = p.iceSpark ? 3 : z2 < -0.25 ? 0 : z2 < 0.3 ? 1 : 2;
      buckets[bIdx].push(sx, sy, rPx);
    }

    for (let b = 0; b < 4; b++) {
      const arr = buckets[b];
      if (!arr.length) continue;
      ctx.fillStyle = bucketColors[b];
      ctx.beginPath();
      for (let j = 0; j < arr.length; j += 3) {
        const sx = arr[j];
        const sy = arr[j + 1];
        const rPx = arr[j + 2];
        ctx.moveTo(sx + rPx, sy);
        ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  return {
    destroy() {
      isDestroyed = true;
      stopCloud();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisChange);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
    },
  };
}

/* ==========================================================================
   4. ACT IV — PROCEDURAL SWISS POSTERS + ANGLED 3D ORBITAL COMPASS CAROUSEL
   ========================================================================== */
function createProjectPosterTexture(index) {
  const W = 1024;
  const H = 660;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const drawFrame = (bg, fg, accent, num, title, tag) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = fg === '#09090C' ? 'rgba(9,9,12,0.11)' : 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1.5;
    for (let x = 64; x < W; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 64; y < H; y += 110) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    ctx.fillStyle = fg;
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(`// ${num} — ${title}`, 48, 62);
    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.fillText(tag, W - 48, 62);
    ctx.textAlign = 'left';

    ctx.strokeStyle = fg === '#09090C' ? 'rgba(9,9,12,0.22)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(48, 84);
    ctx.lineTo(W - 48, 84);
    ctx.stroke();
  };

  if (index === 0) {
    // 0: KINETIC AUDIO — Nocturnal Obsidian + Electric Cobalt + Ice-Blue Synth UI
    drawFrame('#09090C', '#FFFFFF', '#0033FF', '01', 'KINETIC AUDIO', 'WEB AUDIO // DSP');

    ctx.fillStyle = '#111118';
    ctx.fillRect(48, 114, W - 96, 290);
    ctx.strokeStyle = 'rgba(56,189,248,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 114, W - 96, 290);

    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      ctx.strokeStyle = layer === 0 ? '#0033FF' : layer === 1 ? '#38BDF8' : '#FFFFFF';
      ctx.lineWidth = layer === 0 ? 5 : 2.2;
      for (let x = 68; x <= W - 68; x += 6) {
        const t = (x - 68) / (W - 136);
        const env = Math.sin(t * Math.PI);
        const amp = (84 - layer * 22) * env;
        const y =
          259 +
          Math.sin(t * (18 + layer * 7) + layer * 1.4) * amp +
          Math.cos(t * 42 - layer) * (16 * env);
        if (x === 68) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const labels = ['FREQ 440Hz', 'RES 0.78', 'DRIVE +6dB', 'WIDTH 100%'];
    for (let i = 0; i < 4; i++) {
      const cx = 148 + i * 240;
      const cy = 515;
      ctx.strokeStyle = 'rgba(255,255,255,0.20)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = i === 0 ? '#0033FF' : i === 2 ? '#38BDF8' : '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, -Math.PI * 0.75, -Math.PI * 0.75 + (1.2 + i * 0.7));
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], cx, cy + 88);
    }
    ctx.textAlign = 'left';
  } else if (index === 1) {
    // 1: VELO RUN — Electric Cobalt + Pure White Kinetic Athletic Poster
    drawFrame('#0033FF', '#FFFFFF', '#38BDF8', '02', 'VELO RUN', 'ATHLETIC // KINETIC');

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 176px "Syne", sans-serif';
    ctx.fillText('VELO', 44, 272);
    ctx.fillStyle = '#38BDF8';
    ctx.font = '800 176px "Syne", sans-serif';
    ctx.fillText('04:12', 44, 434);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 10;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(640 + i * 54, 114);
      ctx.lineTo(540 + i * 54, 444);
      ctx.stroke();
    }

    ctx.fillStyle = '#09090C';
    ctx.fillRect(48, 488, W - 96, 116);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText('PACE 3:48 /KM   //   CADENCE 184 SPM   //   SPLIT +0.04S', 80, 556);
  } else if (index === 2) {
    // 2: ARC // 09 — Warm Ivory Swiss Architectural Blueprint + Yves Klein Cobalt
    drawFrame('#F5F3EE', '#09090C', '#0033FF', '03', 'ARC // 09', 'ARCHITECTURAL // 3D');

    ctx.save();
    ctx.translate(W * 0.58, H * 0.56);
    const rings = [220, 165, 110, 55];
    rings.forEach((r, idx) => {
      ctx.strokeStyle = idx === 1 ? '#0033FF' : '#09090C';
      ctx.lineWidth = 3;
      ctx.strokeRect(-r, -r * 0.62, r * 2, r * 1.24);
    });
    ctx.strokeStyle = '#0033FF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-280, 0);
    ctx.lineTo(280, 0);
    ctx.moveTo(0, -190);
    ctx.lineTo(0, 190);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#09090C';
    ctx.font = '800 94px "Syne", sans-serif';
    ctx.fillText('ARC', 48, 224);
    ctx.fillStyle = '#0033FF';
    ctx.fillText('//09', 48, 318);
    ctx.fillStyle = '#09090C';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText('ELEVATION: 28.61° N', 48, 420);
    ctx.fillText('GRID: 12-COL SWISS', 48, 456);
    ctx.fillText('TOLERANCE: 0.001MM', 48, 492);
    ctx.fillStyle = '#0033FF';
    ctx.fillRect(48, 534, 240, 56);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('SPECIMEN 2026 →', 72, 569);
  } else if (index === 3) {
    // 3: MONO PAY — Nocturnal Fintech Card & Real-Time Cobalt/Ice Chart
    drawFrame('#09090C', '#FFFFFF', '#38BDF8', '04', 'MONO PAY', 'FINTECH // REAL-TIME');

    ctx.fillStyle = '#14141D';
    ctx.fillRect(48, 132, 420, 265);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 132, 420, 265);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(82, 174, 58, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "Syne", sans-serif';
    ctx.fillText('MONO', 320, 198);
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillText('4920  ••••  ••••  8810', 82, 312);
    ctx.fillStyle = '#8B8B9A';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('KURO TREASURY', 82, 360);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('TOTAL LIQUIDITY', 518, 158);
    ctx.font = '800 56px "Syne", sans-serif';
    ctx.fillText('₹24,80,000', 518, 224);
    ctx.fillStyle = '#38BDF8';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('+18.4% YOY  //  INSTANT SETTLEMENT', 518, 264);

    const vals = [42, 68, 54, 92, 118, 104, 156, 172, 210, 245];
    ctx.beginPath();
    vals.forEach((v, idx) => {
      const bx = 518 + idx * 48;
      const by = 560 - v;
      ctx.fillStyle = idx === vals.length - 1 ? '#38BDF8' : 'rgba(0,51,255,0.52)';
      ctx.fillRect(bx, by, 30, v);
      if (idx === 0) ctx.moveTo(bx + 15, by);
      else ctx.lineTo(bx + 15, by);
    });
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#0033FF';
    ctx.fillRect(48, 434, 420, 126);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText('0.12s LATENCY', 82, 488);
    ctx.fillText('99.998% UPTIME', 82, 528);
  } else {
    // 4: COBALT LAB — Yves Klein Cobalt Brutalist System
    drawFrame('#0033FF', '#FFFFFF', '#FFFFFF', '05', 'COBALT LAB', 'BRUTALIST // SYSTEM');

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 132px "Syne", sans-serif';
    ctx.fillText('COBALT', 44, 246);
    ctx.fillText('SYSTEM', 44, 372);

    ctx.fillStyle = '#09090C';
    ctx.fillRect(48, 420, 290, 174);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(362, 420, 290, 174);
    ctx.fillStyle = '#F5F3EE';
    ctx.fillRect(676, 420, 300, 174);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('01 / TYPE', 74, 474);
    ctx.fillStyle = '#09090C';
    ctx.fillText('02 / MOTION', 388, 474);
    ctx.fillText('03 / WEBGL', 702, 474);
    ctx.font = '800 54px "Syne", sans-serif';
    ctx.fillText('Aa', 702, 558);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function initGalleryWebGL(canvas, projects = [], callbacks = {}) {
  const targetCanvas =
    canvas instanceof HTMLCanvasElement
      ? canvas
      : document.getElementById('gallery-webgl');

  if (!targetCanvas) {
    return { next() {}, prev() {}, setActive() {}, setScroll() {}, destroy() {} };
  }

  const count = Math.max(projects.length || 5, 1);
  const onChange = typeof callbacks.onChange === 'function' ? callbacks.onChange : null;
  const onOpen = typeof callbacks.onOpen === 'function' ? callbacks.onOpen : null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: targetCanvas,
      alpha: true,
      antialias: (window.devicePixelRatio || 1) < 1.5,
      powerPreference: 'high-performance',
    });
  } catch {
    return initGalleryFallback(projects, callbacks);
  }

  if (!renderer || !renderer.getContext()) {
    return initGalleryFallback(projects, callbacks);
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const initW = Math.max(targetCanvas.clientWidth || window.innerWidth, 1);
  const initH = Math.max(targetCanvas.clientHeight || 620, 1);
  const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 55);
  camera.position.set(0, 0.3, 9.15);
  renderer.setSize(initW, initH, false);

  const ringGroup = new THREE.Group();
  ringGroup.position.y = 0.42;
  ringGroup.rotation.x = 0.14;
  scene.add(ringGroup);

  const RING_RADIUS = 3.55;
  const CARD_WIDTH = 2.6;
  const CARD_HEIGHT = 1.66;
  const stepAngle = (Math.PI * 2) / count;

  function createCurvedScreenGeo(width, height, radius, segX = 36, segY = 6) {
    const geo = new THREE.PlaneGeometry(width, height, segX, segY);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const theta = x / radius;
      pos.setXYZ(i, Math.sin(theta) * radius, y, Math.cos(theta) * radius - radius);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  const sharedGeo = createCurvedScreenGeo(CARD_WIDTH, CARD_HEIGHT, RING_RADIUS);
  const cards = [];
  const textures = [];

  for (let i = 0; i < count; i++) {
    const tex = createProjectPosterTexture(i);
    textures.push(tex);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
    });
    const mesh = new THREE.Mesh(sharedGeo, mat);
    const angle = i * stepAngle;
    mesh.position.set(Math.sin(angle) * RING_RADIUS, 0, Math.cos(angle) * RING_RADIUS);
    mesh.rotation.y = angle;
    mesh.userData = { index: i };
    ringGroup.add(mesh);
    cards.push({ mesh, mat, baseAngle: angle, index: i });
  }

  // Angled 3D Dashed Blueprint Compass Dial underneath the curved screens
  const compassY = -1.16;
  const outerPts = [];
  for (let i = 0; i <= 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    outerPts.push(new THREE.Vector3(Math.sin(a) * (RING_RADIUS + 0.32), compassY, Math.cos(a) * (RING_RADIUS + 0.32)));
  }
  const outerCompassGeo = new THREE.BufferGeometry().setFromPoints(outerPts);
  const outerCompassMat = new THREE.LineDashedMaterial({
    color: 0xffffff,
    dashSize: 0.22,
    gapSize: 0.14,
    transparent: true,
    opacity: 0.34,
  });
  const outerCompass = new THREE.Line(outerCompassGeo, outerCompassMat);
  outerCompass.computeLineDistances();
  ringGroup.add(outerCompass);

  // Inner Cobalt dashed ring
  const innerPts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    innerPts.push(new THREE.Vector3(Math.sin(a) * (RING_RADIUS - 0.52), compassY, Math.cos(a) * (RING_RADIUS - 0.52)));
  }
  const innerCompassGeo = new THREE.BufferGeometry().setFromPoints(innerPts);
  const innerCompassMat = new THREE.LineDashedMaterial({
    color: 0x0033ff,
    dashSize: 0.16,
    gapSize: 0.16,
    transparent: true,
    opacity: 0.55,
  });
  const innerCompass = new THREE.Line(innerCompassGeo, innerCompassMat);
  innerCompass.computeLineDistances();
  ringGroup.add(innerCompass);

  // 36 Radial Compass Degree Ticks in Electric Ice-Blue
  const tickPts = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r0 = RING_RADIUS + 0.32;
    const r1 = r0 + (i % 9 === 0 ? 0.32 : 0.14);
    tickPts.push(
      new THREE.Vector3(Math.sin(a) * r0, compassY, Math.cos(a) * r0),
      new THREE.Vector3(Math.sin(a) * r1, compassY, Math.cos(a) * r1)
    );
  }
  const tickGeo = new THREE.BufferGeometry().setFromPoints(tickPts);
  const tickMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
  });
  const compassTicks = new THREE.LineSegments(tickGeo, tickMat);
  ringGroup.add(compassTicks);

  // Interactive Ring State
  let isDestroyed = false;
  let isVisible = false;
  let isDragging = false;
  let activePointerId = null;
  let lastX = 0;
  let downX = 0;
  let downY = 0;

  let currentAngle = 0;
  let targetAngle = 0;
  let angularVelocity = 0;
  let activeIndex = 0;
  let scrollTilt = 0;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function normIdx(idx) {
    return ((idx % count) + count) % count;
  }

  function updateActive(angle, force = false) {
    const nextIdx = normIdx(Math.round(-angle / stepAngle));
    if (force || nextIdx !== activeIndex) {
      activeIndex = nextIdx;
      if (onChange) onChange(activeIndex, projects[activeIndex] || null);
    }
  }

  function snapToNearest() {
    const slot = Math.round(-targetAngle / stepAngle);
    targetAngle = -slot * stepAngle;
    updateActive(targetAngle);
  }

  function setActive(idx) {
    const targetIdx = normIdx(idx);
    const curSlot = Math.round(-targetAngle / stepAngle);
    const curMod = normIdx(curSlot);
    let diff = targetIdx - curMod;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    targetAngle = -(curSlot + diff) * stepAngle;
    angularVelocity = 0;
    updateActive(targetAngle, true);
  }

  function updateFraming(w, h) {
    const aspect = w / Math.max(h, 1);
    camera.aspect = aspect;
    camera.position.z = aspect < 0.75 ? 12.4 : aspect < 1.15 ? 10.5 : 9.15;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
  }

  function handleResize() {
    if (isDestroyed) return;
    const rect = targetCanvas.getBoundingClientRect();
    updateFraming(Math.max(rect.width || window.innerWidth, 1), Math.max(rect.height || 580, 1));
  }

  function handlePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDragging = true;
    activePointerId = e.pointerType === 'touch' ? e.pointerId : null;
    lastX = e.clientX;
    downX = e.clientX;
    downY = e.clientY;
    angularVelocity = 0;
  }

  function handlePointerMove(e) {
    if (!isDragging) return;
    if (e.pointerType === 'touch' && activePointerId !== null && e.pointerId !== activePointerId) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    const delta = dx * 0.0052;
    targetAngle += delta;
    angularVelocity = delta * 0.85;
    updateActive(targetAngle);
  }

  function handlePointerUp(e) {
    if (!isDragging) return;
    if (e.pointerType === 'touch' && activePointerId !== null && e.pointerId !== activePointerId) return;
    isDragging = false;
    activePointerId = null;

    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 8) {
      const rect = targetCanvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(
          cards.map((c) => c.mesh),
          false
        );
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.index;
          if (hitIdx === activeIndex) {
            if (onOpen) onOpen(hitIdx, projects[hitIdx] || null);
          } else {
            setActive(hitIdx);
          }
          return;
        }
      }
    }

    targetAngle += angularVelocity * 7.2;
    snapToNearest();
  }

  function handleWheel(e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
      e.preventDefault();
      targetAngle -= e.deltaX * 0.0022;
      updateActive(targetAngle);
    }
  }

  let rafId = null;
  let elapsed = 0;
  let lastTime = performance.now();

  function startGalLoop() {
    if (isDestroyed || rafId !== null || !isVisible || document.hidden) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(animate);
  }

  function stopGalLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) stopGalLoop();
    else startGalLoop();
  }

  targetCanvas.addEventListener('pointerdown', handlePointerDown);
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
  targetCanvas.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('resize', handleResize);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  let ro = null;
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(handleResize);
    ro.observe(targetCanvas);
  }

  let io = null;
  const galObserveTarget = document.getElementById('gallery') || targetCanvas;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : false;
        if (isVisible) startGalLoop();
        else stopGalLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(galObserveTarget);
  } else {
    isVisible = true;
    startGalLoop();
  }

  function animate(now) {
    rafId = null;
    if (isDestroyed || !isVisible || document.hidden) return;
    rafId = requestAnimationFrame(animate);

    const dt = clamp((now - lastTime) / 1000, 0, 0.05);
    lastTime = now;
    elapsed += dt;

    currentAngle += (targetAngle - currentAngle) * Math.min(1, dt * 8.0);
    ringGroup.rotation.y = currentAngle;
    ringGroup.rotation.x = 0.14 + scrollTilt * 0.12;

    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const worldAngle = c.baseAngle + currentAngle;
      const front = 0.5 + 0.5 * Math.cos(worldAngle);
      c.mesh.scale.setScalar(0.89 + front * 0.15);
      c.mesh.position.y = Math.sin(elapsed * 1.05 + i * 1.2) * 0.045 + (front - 0.5) * 0.12;
      c.mat.opacity = 0.42 + front * 0.58;
    }

    renderer.render(scene, camera);
  }

  handleResize();
  updateActive(0, true);
  renderer.render(scene, camera);

  return {
    next() {
      targetAngle -= stepAngle;
      snapToNearest();
    },
    prev() {
      targetAngle += stepAngle;
      snapToNearest();
    },
    setActive,
    setScroll(p) {
      scrollTilt = clamp(Number(p) || 0, -1, 1);
    },
    destroy() {
      isDestroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      targetCanvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      targetCanvas.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      sharedGeo.dispose();
      outerCompassGeo.dispose();
      outerCompassMat.dispose();
      innerCompassGeo.dispose();
      innerCompassMat.dispose();
      tickGeo.dispose();
      tickMat.dispose();
      cards.forEach((c) => c.mat.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}

function initGalleryFallback(projects = [], callbacks = {}) {
  const count = Math.max(projects.length || 5, 1);
  let active = 0;
  const notify = () => {
    if (typeof callbacks.onChange === 'function') {
      callbacks.onChange(active, projects[active] || null);
    }
  };
  notify();
  return {
    next() { active = (active + 1) % count; notify(); },
    prev() { active = (active - 1 + count) % count; notify(); },
    setActive(i) { active = ((i % count) + count) % count; notify(); },
    setScroll() {},
    destroy() {},
  };
}
