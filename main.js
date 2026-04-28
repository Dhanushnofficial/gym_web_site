/* ============================================
   TWINS FITNESS — Main JavaScript
   Three.js + GSAP + ScrollTrigger
   ============================================ */

"use strict";

// ─────────────────────────────────────────────
// GSAP Plugin Registration
// ─────────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger);

// ─────────────────────────────────────────────
// GLOBAL STATE
// ─────────────────────────────────────────────
const state = {
  currentSlide: 0,
  totalSlides: 5,
  sliderInterval: null,
  unit: 'metric',
  musicPlaying: false,
  mouseX: 0,
  mouseY: 0,
  heroScene: null,
  heroCamera: null,
  heroRenderer: null,
  heroObjects: [],
  heroAnimId: null,
  particleCanvas: null,
  particleCtx: null,
  particles: [],
};

// ─────────────────────────────────────────────
// LOADING SCREEN
// ─────────────────────────────────────────────
function initLoader() {
  const bar = document.getElementById('loading-bar');
  const pct = document.getElementById('loading-pct');
  const screen = document.getElementById('loading-screen');
  let progress = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 14 + 4;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      bar.style.width = '100%';
      pct.textContent = '100%';

      setTimeout(() => {
        gsap.to(screen, {
          opacity: 0,
          duration: 0.8,
          ease: 'power2.inOut',
          onComplete: () => {
            screen.style.display = 'none';
            initHeroAnimations();
          }
        });
      }, 400);
    }
    bar.style.width = Math.min(progress, 100) + '%';
    pct.textContent = Math.floor(Math.min(progress, 100)) + '%';
  }, 80);
}

// ─────────────────────────────────────────────
// CUSTOM CURSOR
// ─────────────────────────────────────────────
function initCursor() {
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  if (!cursor || !follower) return;

  let fx = 0, fy = 0;

  document.addEventListener('mousemove', (e) => {
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });

  function animateFollower() {
    fx += (state.mouseX - fx) * 0.12;
    fy += (state.mouseY - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top = fy + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effects
  document.querySelectorAll('a, button, .plan-card, .program-card, .trainer-card, .gallery-item').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '20px';
      cursor.style.height = '20px';
      follower.style.width = '54px';
      follower.style.height = '54px';
      follower.style.borderColor = 'rgba(204,0,0,0.8)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '12px';
      cursor.style.height = '12px';
      follower.style.width = '36px';
      follower.style.height = '36px';
      follower.style.borderColor = 'rgba(204,0,0,0.5)';
    });
  });
}

// ─────────────────────────────────────────────
// SCROLL PROGRESS
// ─────────────────────────────────────────────
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.body.scrollHeight - window.innerHeight;
    bar.style.width = (scrolled / total * 100) + '%';
  }, { passive: true });
}

// ─────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    const floatingCta = document.getElementById('floating-cta');
    if (floatingCta) {
      floatingCta.classList.toggle('visible', window.scrollY > 400);
    }
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
  });

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('open');
    });
  });
}

// ─────────────────────────────────────────────
// THREE.JS HERO SCENE
// ─────────────────────────────────────────────
function initHeroThreeJS() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const W = canvas.clientWidth || window.innerWidth;
  const H = canvas.clientHeight || window.innerHeight;

  // Scene
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.035);

  // Camera
  const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 200);
  camera.position.set(0, 0, 14);
  state.heroCamera = camera;

  // Renderer
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  state.heroRenderer = renderer;
  state.heroScene = scene;

  // ── Lighting ──────────────────────────────
  const ambientLight = new THREE.AmbientLight(0x111111, 1.2);
  scene.add(ambientLight);

  const redLight1 = new THREE.PointLight(0xcc0000, 6, 30);
  redLight1.position.set(-6, 4, 4);
  scene.add(redLight1);

  const redLight2 = new THREE.PointLight(0xff2200, 4, 25);
  redLight2.position.set(6, -3, 3);
  scene.add(redLight2);

  const fillLight = new THREE.DirectionalLight(0x330000, 1.5);
  fillLight.position.set(0, 10, 5);
  scene.add(fillLight);

  const rimLight = new THREE.SpotLight(0xff0000, 8, 40, Math.PI / 6, 0.5);
  rimLight.position.set(0, 8, -5);
  rimLight.castShadow = true;
  scene.add(rimLight);

  // ── Dumbbell Builder ──────────────────────
  function createDumbbell(color = 0xcc0000, scale = 1) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color,
      metalness: 0.9,
      roughness: 0.15,
      emissive: new THREE.Color(color).multiplyScalar(0.08),
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      metalness: 0.95,
      roughness: 0.1,
    });

    // Handle
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 16), darkMat);
    handle.rotation.z = Math.PI / 2;
    group.add(handle);

    // Collars
    [-0.68, 0.68].forEach(x => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16), darkMat);
      collar.rotation.z = Math.PI / 2;
      collar.position.x = x;
      group.add(collar);
    });

    // Plates
    [[-0.82, 0.32, 0.28], [-0.98, 0.25, 0.22], [0.82, 0.32, 0.28], [0.98, 0.25, 0.22]].forEach(([x, r1, r2]) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1, r2, 32), mat);
      plate.rotation.z = Math.PI / 2;
      plate.position.x = x;
      group.add(plate);
    });

    group.scale.setScalar(scale);
    return group;
  }

  // ── Barbell ────────────────────────────────
  function createBarbell() {
    const group = new THREE.Group();
    const silverMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.95, roughness: 0.1 });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xcc0000, metalness: 0.7, roughness: 0.3, emissive: 0x330000 });

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5, 12), silverMat);
    bar.rotation.z = Math.PI / 2;
    group.add(bar);

    [[-1.9, 0.4, 0.3], [-2.2, 0.32, 0.22], [1.9, 0.4, 0.3], [2.2, 0.32, 0.22]].forEach(([x, r1, r2]) => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1, r2, 32), plateMat);
      plate.rotation.z = Math.PI / 2;
      plate.position.x = x;
      group.add(plate);
    });
    return group;
  }

  // ── Kettlebell ─────────────────────────────
  function createKettlebell(color = 0xcc0000) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.2, emissive: new THREE.Color(color).multiplyScalar(0.05) });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.15 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), mat);
    body.scale.y = 0.9;
    group.add(body);

    const tube = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 12, 24, Math.PI), darkMat);
    tube.position.y = 0.55;
    group.add(tube);

    const flat = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.12, 32), mat);
    flat.position.y = -0.42;
    group.add(flat);

    return group;
  }

  // ── Hexagon Weight Plate ────────────────────
  function createWeightPlate() {
    const shape = new THREE.Shape();
    const sides = 6;
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * Math.PI * 2 - Math.PI / 6;
      const r = 0.7;
      if (i === 0) shape.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    shape.closePath();

    const holePath = new THREE.Path();
    for (let i = 0; i <= 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      if (i === 0) holePath.moveTo(Math.cos(angle) * 0.12, Math.sin(angle) * 0.12);
      else holePath.lineTo(Math.cos(angle) * 0.12, Math.sin(angle) * 0.12);
    }
    shape.holes.push(holePath);

    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 });
    const mat = new THREE.MeshStandardMaterial({ color: 0xcc0000, metalness: 0.7, roughness: 0.3, emissive: 0x220000 });
    return new THREE.Mesh(geo, mat);
  }

  // ── Floating Particle Cluster ──────────────
  function createParticleSystem(count = 600) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const rColors = [
      new THREE.Color(0xcc0000), new THREE.Color(0xff1a1a),
      new THREE.Color(0x880000), new THREE.Color(0xff4444),
      new THREE.Color(0x440000),
    ];

    for (let i = 0; i < count; i++) {
      const radius = Math.random() * 18 + 2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i * 3]     = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const c = rColors[Math.floor(Math.random() * rColors.length)];
      colors[i * 3]     = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = Math.random() * 1.5 + 0.3;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
    });

    return new THREE.Points(geo, mat);
  }

  // ── Ground Grid ─────────────────────────────
  function createGrid() {
    const gridHelper = new THREE.GridHelper(50, 30, 0x440000, 0x1a0000);
    gridHelper.position.y = -5;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.3;
    return gridHelper;
  }

  // ── Add Objects to Scene ────────────────────
  const objects = [];

  // Dumbbells
  const db1 = createDumbbell(0xcc0000, 1.2);
  db1.position.set(-5, 1.5, 0);
  db1.rotation.set(0.3, 0.5, 0.2);
  scene.add(db1);
  objects.push({ mesh: db1, floatSpeed: 0.8, floatAmp: 0.4, rotSpeed: { x: 0.004, y: 0.006, z: 0.002 }, baseY: 1.5 });

  const db2 = createDumbbell(0xff2200, 0.9);
  db2.position.set(5, -1, 2);
  db2.rotation.set(-0.2, 1.2, 0.4);
  scene.add(db2);
  objects.push({ mesh: db2, floatSpeed: 1.1, floatAmp: 0.5, rotSpeed: { x: -0.005, y: 0.004, z: 0.003 }, baseY: -1 });

  const db3 = createDumbbell(0x880000, 0.7);
  db3.position.set(-3, -2.5, -2);
  db3.rotation.set(1.0, 0.3, 0.8);
  scene.add(db3);
  objects.push({ mesh: db3, floatSpeed: 0.6, floatAmp: 0.3, rotSpeed: { x: 0.003, y: -0.007, z: 0.002 }, baseY: -2.5 });

  const db4 = createDumbbell(0xdd1111, 1.0);
  db4.position.set(3.5, 2.5, -1);
  db4.rotation.set(0.5, 2.0, 0.6);
  scene.add(db4);
  objects.push({ mesh: db4, floatSpeed: 0.9, floatAmp: 0.45, rotSpeed: { x: 0.006, y: 0.003, z: -0.004 }, baseY: 2.5 });

  // Barbell
  const bb = createBarbell();
  bb.position.set(0, 3.5, -3);
  bb.rotation.set(0.4, 0.2, 0.1);
  scene.add(bb);
  objects.push({ mesh: bb, floatSpeed: 0.5, floatAmp: 0.6, rotSpeed: { x: 0.002, y: 0.003, z: 0.001 }, baseY: 3.5 });

  // Kettlebells
  const kb1 = createKettlebell(0xcc0000);
  kb1.position.set(-7, -0.5, -1);
  scene.add(kb1);
  objects.push({ mesh: kb1, floatSpeed: 1.3, floatAmp: 0.35, rotSpeed: { x: 0.003, y: 0.008, z: -0.002 }, baseY: -0.5 });

  const kb2 = createKettlebell(0x880000);
  kb2.position.set(7, 0.8, -2);
  scene.add(kb2);
  objects.push({ mesh: kb2, floatSpeed: 0.7, floatAmp: 0.4, rotSpeed: { x: -0.002, y: 0.006, z: 0.003 }, baseY: 0.8 });

  // Weight Plates
  for (let i = 0; i < 3; i++) {
    const plate = createWeightPlate();
    plate.position.set(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 6,
      Math.random() * -4 - 1
    );
    plate.rotation.set(Math.random() * 0.5, Math.random() * Math.PI * 2, Math.random() * 0.5);
    scene.add(plate);
    objects.push({
      mesh: plate,
      floatSpeed: 0.4 + Math.random() * 0.8,
      floatAmp: 0.2 + Math.random() * 0.3,
      rotSpeed: { x: 0.001, y: 0.004 + Math.random() * 0.004, z: 0.001 },
      baseY: plate.position.y
    });
  }

  // Particles
  const particles = createParticleSystem(800);
  scene.add(particles);

  // Grid
  const grid = createGrid();
  scene.add(grid);

  state.heroObjects = objects;

  // ── Ring Torus around center ────────────────
  const ringGeo = new THREE.TorusGeometry(7, 0.02, 8, 80);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x440000, transparent: true, opacity: 0.25 });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.rotation.x = Math.PI / 2;
  scene.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(10, 0.015, 8, 80);
  const ring2 = new THREE.Mesh(ring2Geo, new THREE.MeshBasicMaterial({ color: 0x330000, transparent: true, opacity: 0.15 }));
  ring2.rotation.x = Math.PI / 3;
  ring2.rotation.y = Math.PI / 4;
  scene.add(ring2);

  // ── Animation Loop ──────────────────────────
  let time = 0;
  let targetCamX = 0, targetCamY = 0;

  function animate() {
    state.heroAnimId = requestAnimationFrame(animate);
    time += 0.012;

    // Floating objects
    objects.forEach((obj, i) => {
      obj.mesh.position.y = obj.baseY + Math.sin(time * obj.floatSpeed + i * 1.3) * obj.floatAmp;
      obj.mesh.rotation.x += obj.rotSpeed.x;
      obj.mesh.rotation.y += obj.rotSpeed.y;
      obj.mesh.rotation.z += obj.rotSpeed.z;
    });

    // Particles slow rotation
    particles.rotation.y += 0.0008;
    particles.rotation.x += 0.0003;

    // Grid drift
    grid.rotation.y += 0.001;

    // Rings
    ring1.rotation.z += 0.003;
    ring2.rotation.x += 0.002;
    ring2.rotation.z += 0.0015;

    // Mouse-based camera movement
    const nx = (state.mouseX / window.innerWidth - 0.5) * 2;
    const ny = -(state.mouseY / window.innerHeight - 0.5) * 2;
    targetCamX += (nx * 1.5 - targetCamX) * 0.04;
    targetCamY += (ny * 0.8 - targetCamY) * 0.04;
    camera.position.x = targetCamX;
    camera.position.y = targetCamY;
    camera.lookAt(0, 0, 0);

    // Pulsing lights
    redLight1.intensity = 5 + Math.sin(time * 2) * 1.5;
    redLight2.intensity = 4 + Math.cos(time * 1.7) * 1.2;

    renderer.render(scene, camera);
  }
  animate();

  // ── Resize ─────────────────────────────────
  window.addEventListener('resize', () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

// ─────────────────────────────────────────────
// HERO GSAP ANIMATIONS
// ─────────────────────────────────────────────
function initHeroAnimations() {
  const tl = gsap.timeline({ delay: 0.2 });

  tl.to('#hero-eyebrow', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' })
    .to('#hero-twins', {
      opacity: 1,
      duration: 1.0,
      ease: 'power4.out',
      '--clip': '100%',
    }, '-=0.3')
    .from('#hero-twins', { y: 80, duration: 1.0, ease: 'power4.out' }, '-=1.0')
    .to('#hero-fitness', { opacity: 1, duration: 0.9, ease: 'power4.out' }, '-=0.6')
    .from('#hero-fitness', { y: 80, duration: 0.9, ease: 'power4.out' }, '-=0.9')
    .to('#hero-subtitle', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    .to('#hero-buttons', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    .to('#hero-scroll', { opacity: 1, duration: 0.6, ease: 'power2.out' }, '-=0.2');

  gsap.set(['#hero-subtitle', '#hero-buttons', '#hero-scroll'], { y: 30 });

  // Start Three.js after hero loads
  initHeroThreeJS();
}

// ─────────────────────────────────────────────
// PARTICLES BACKGROUND CANVAS
// ─────────────────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  state.particleCanvas = canvas;
  state.particleCtx = ctx;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const count = window.innerWidth < 768 ? 40 : 80;
  state.particles = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 1.5 + 0.4,
    opacity: Math.random() * 0.5 + 0.1,
    color: Math.random() > 0.6 ? '#cc0000' : '#ffffff',
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connections
    state.particles.forEach((p, i) => {
      state.particles.slice(i + 1).forEach(q => {
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.save();
          ctx.globalAlpha = (1 - dist / 120) * 0.12;
          ctx.strokeStyle = '#cc0000';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
          ctx.restore();
        }
      });
    });

    // Draw particles
    state.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(draw);
  }
  draw();
}

// ─────────────────────────────────────────────
// GSAP SCROLL ANIMATIONS
// ─────────────────────────────────────────────
function initScrollAnimations() {
  // Generic reveal elements
  document.querySelectorAll('.reveal').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        delay: (i % 4) * 0.08,
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

  // About section parallax
  gsap.to('.hero-overlay', {
    yPercent: 30,
    ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // Section titles stagger
  gsap.utils.toArray('.section-title-wrapper').forEach(wrapper => {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: wrapper, start: 'top 85%', toggleActions: 'play none none none' }
    });
    tl.from(wrapper.querySelector('.section-eyebrow'), { opacity: 0, y: 20, duration: 0.5 })
      .from(wrapper.querySelector('.section-title'), { opacity: 0, y: 40, duration: 0.7, ease: 'power3.out' }, '-=0.2')
      .from(wrapper.querySelector('.section-desc'), { opacity: 0, y: 20, duration: 0.5 }, '-=0.3');
  });

  // Plans cards staggered entrance
  gsap.utils.toArray('.plan-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 60, rotateX: 15 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.8,
        ease: 'power3.out',
        delay: i * 0.07,
        scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none none' }
      }
    );
  });

  // Programs cards staggered
  gsap.utils.toArray('.program-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, scale: 0.92, y: 40 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.7,
        ease: 'back.out(1.4)',
        delay: i * 0.1,
        scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none none' }
      }
    );
  });

  // Trainer cards
  gsap.utils.toArray('.trainer-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, x: i % 2 === 0 ? -40 : 40 },
      {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: 'power3.out',
        delay: i * 0.1,
        scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' }
      }
    );
  });

  // Gallery items
  gsap.utils.toArray('.gallery-item').forEach((item, i) => {
    gsap.fromTo(item,
      { opacity: 0, scale: 0.88 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: 'power2.out',
        delay: i * 0.06,
        scrollTrigger: { trigger: item, start: 'top 92%', toggleActions: 'play none none none' }
      }
    );
  });

  // About stats horizontal scroll
  gsap.utils.toArray('.stat-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, scale: 0.85 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: 'back.out(1.5)',
        delay: i * 0.12,
        scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none none' }
      }
    );
  });

  // Testimonials section
  gsap.fromTo('.testimonials-slider-wrapper',
    { opacity: 0, y: 50 },
    {
      opacity: 1,
      y: 0,
      duration: 1.0,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#testimonials', start: 'top 80%', toggleActions: 'play none none none' }
    }
  );

  // Contact form
  gsap.fromTo('.contact-form',
    { opacity: 0, x: 40 },
    {
      opacity: 1,
      x: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.contact-form', start: 'top 85%', toggleActions: 'play none none none' }
    }
  );

  // Footer
  gsap.fromTo('#footer',
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: '#footer', start: 'top 92%', toggleActions: 'play none none none' }
    }
  );

  // Scroll-based hero Three.js camera zoom out
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1.5,
    onUpdate: (self) => {
      if (state.heroCamera) {
        state.heroCamera.position.z = 14 + self.progress * 6;
        state.heroCamera.fov = 60 + self.progress * 10;
        state.heroCamera.updateProjectionMatrix();
      }
    }
  });
}

// ─────────────────────────────────────────────
// ANIMATED COUNTERS
// ─────────────────────────────────────────────
function initCounters() {
  document.querySelectorAll('.counter').forEach(counter => {
    const target = parseInt(counter.dataset.target, 10);

    ScrollTrigger.create({
      trigger: counter,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(counter, {
          innerHTML: target,
          duration: 2,
          ease: 'power2.out',
          snap: { innerHTML: 1 },
          onUpdate: function () {
            counter.textContent = Math.round(parseFloat(counter.innerHTML)).toLocaleString();
          }
        });
      }
    });
  });
}

// ─────────────────────────────────────────────
// MEMBERSHIP PLAN TABS
// ─────────────────────────────────────────────
function initPlanTabs() {
  const tabs = document.querySelectorAll('.plan-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const tabId = tab.dataset.tab;

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      document.querySelectorAll('.plan-category').forEach(cat => {
        cat.classList.remove('active');
      });

      const target = document.getElementById('tab-' + tabId);
      if (target) {
        target.classList.add('active');
        // Animate in
        gsap.fromTo(target,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }
        );
      }
    });
  });
}

// ─────────────────────────────────────────────
// PLAN CARD TILT (3D effect)
// ─────────────────────────────────────────────
function initCardTilt() {
  document.querySelectorAll('.plan-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rotX = dy * -12;
      const rotY = dx * 12;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
}

// ─────────────────────────────────────────────
// TESTIMONIAL SLIDER
// ─────────────────────────────────────────────
function initSlider() {
  updateSlider();
  startAutoSlide();
}

function updateSlider() {
  const track = document.getElementById('testimonials-track');
  if (!track) return;
  gsap.to(track, {
    x: -state.currentSlide * 100 + '%',
    duration: 0.6,
    ease: 'power2.inOut'
  });

  document.querySelectorAll('.slider-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === state.currentSlide);
  });
}

function changeSlide(dir) {
  state.currentSlide = (state.currentSlide + dir + state.totalSlides) % state.totalSlides;
  updateSlider();
  restartAutoSlide();
}

function goToSlide(idx) {
  state.currentSlide = idx;
  updateSlider();
  restartAutoSlide();
}

function startAutoSlide() {
  state.sliderInterval = setInterval(() => changeSlide(1), 5000);
}

function restartAutoSlide() {
  clearInterval(state.sliderInterval);
  startAutoSlide();
}

// ─────────────────────────────────────────────
// BMI CALCULATOR
// ─────────────────────────────────────────────
function setUnit(unit) {
  state.unit = unit;
  const metricBtn = document.getElementById('unit-metric');
  const imperialBtn = document.getElementById('unit-imperial');
  const imperialFields = document.getElementById('imperial-fields');
  const heightLabel = document.getElementById('height-label');
  const weightLabel = document.getElementById('weight-label');
  const heightInput = document.getElementById('bmi-height');
  const weightInput = document.getElementById('bmi-weight');

  if (unit === 'metric') {
    metricBtn.classList.add('active');
    imperialBtn.classList.remove('active');
    imperialFields.style.display = 'none';
    heightInput.style.display = '';
    heightLabel.textContent = 'Height (cm)';
    weightLabel.textContent = 'Weight (kg)';
    heightInput.placeholder = 'e.g. 170';
    weightInput.placeholder = 'e.g. 70';
  } else {
    imperialBtn.classList.add('active');
    metricBtn.classList.remove('active');
    imperialFields.style.display = 'block';
    heightInput.style.display = 'none';
    heightLabel.textContent = 'Height';
    weightLabel.textContent = 'Weight (lbs)';
    weightInput.placeholder = 'e.g. 154';
  }
  document.getElementById('bmi-result').classList.remove('show');
}

function calculateBMI() {
  let heightM, weightKg;

  if (state.unit === 'metric') {
    const h = parseFloat(document.getElementById('bmi-height').value);
    const w = parseFloat(document.getElementById('bmi-weight').value);
    if (!h || !w || h <= 0 || w <= 0) { showToast('Please enter valid height and weight.'); return; }
    heightM = h / 100;
    weightKg = w;
  } else {
    const feet = parseFloat(document.getElementById('bmi-feet').value) || 0;
    const inches = parseFloat(document.getElementById('bmi-inches').value) || 0;
    const lbs = parseFloat(document.getElementById('bmi-weight').value);
    if ((!feet && !inches) || !lbs || lbs <= 0) { showToast('Please enter valid measurements.'); return; }
    heightM = (feet * 30.48 + inches * 2.54) / 100;
    weightKg = lbs * 0.453592;
  }

  const bmi = weightKg / (heightM * heightM);
  const bmiRounded = Math.round(bmi * 10) / 10;

  let status, color, gaugeColor, gaugeWidth, desc;

  if (bmi < 18.5) {
    status = 'UNDERWEIGHT';
    color = '#4fc3f7';
    gaugeColor = '#4fc3f7';
    gaugeWidth = Math.max(5, ((bmi / 18.5) * 25));
    desc = 'Your BMI is below the healthy range. Consider consulting a nutritionist to safely increase your weight through a balanced diet and strength training program at Twins Fitness.';
  } else if (bmi < 25) {
    status = 'HEALTHY WEIGHT';
    color = '#66bb6a';
    gaugeColor = '#66bb6a';
    gaugeWidth = 25 + ((bmi - 18.5) / 6.5) * 25;
    desc = 'Excellent! Your BMI is in the healthy range. Maintain your fitness with our General Training or Combo plans. Keep up the great work!';
  } else if (bmi < 30) {
    status = 'OVERWEIGHT';
    color = '#ffa726';
    gaugeColor = '#ffa726';
    gaugeWidth = 50 + ((bmi - 25) / 5) * 25;
    desc = 'Your BMI is slightly above the healthy range. Our Weight Loss and Cardio programs can help you achieve your ideal body composition. Join now!';
  } else {
    status = 'OBESE';
    color = '#ef5350';
    gaugeColor = '#cc0000';
    gaugeWidth = 75 + Math.min(25, ((bmi - 30) / 10) * 25);
    desc = 'Your BMI indicates obesity. Our certified trainers at Twins Fitness can create a safe, structured program to help you reach a healthy weight. Start your journey today!';
  }

  const resultDiv = document.getElementById('bmi-result');
  const valueEl = document.getElementById('bmi-value');
  const statusEl = document.getElementById('bmi-status');
  const gaugeEl = document.getElementById('bmi-gauge-fill');
  const descEl = document.getElementById('bmi-desc');

  valueEl.textContent = bmiRounded;
  statusEl.textContent = status;
  statusEl.style.color = color;
  gaugeEl.style.background = `linear-gradient(90deg, ${gaugeColor}88, ${gaugeColor})`;
  gaugeEl.style.boxShadow = `0 0 10px ${gaugeColor}`;
  descEl.textContent = desc;

  resultDiv.classList.remove('show');
  setTimeout(() => {
    resultDiv.classList.add('show');
    // Animate gauge
    setTimeout(() => {
      gaugeEl.style.width = '0%';
      setTimeout(() => { gaugeEl.style.width = gaugeWidth + '%'; }, 50);
    }, 100);
  }, 50);
}

// ─────────────────────────────────────────────
// GALLERY LIGHTBOX
// ─────────────────────────────────────────────
function openLightbox(el) {
  const lb = document.getElementById('lightbox');
  const content = document.getElementById('lightbox-content');
  const placeholder = el.querySelector('.gallery-placeholder');

  if (placeholder) {
    const icon = placeholder.querySelector('span:first-child').textContent;
    const label = placeholder.querySelector('span:last-child').textContent;
    content.innerHTML = `
      <div style="text-align:center;padding:60px 40px;">
        <div style="font-size:5rem;margin-bottom:16px;">${icon}</div>
        <div style="font-family:'Bebas Neue',sans-serif;font-size:2rem;color:#fff;letter-spacing:0.15em;">${label}</div>
        <div style="font-family:'Rajdhani',sans-serif;font-size:0.85rem;color:#666;margin-top:8px;letter-spacing:0.2em;text-transform:uppercase;">Twins Fitness Unisex Gym</div>
      </div>
    `;
  }
  lb.classList.add('open');
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
}

// ─────────────────────────────────────────────
// CONTACT FORM
// ─────────────────────────────────────────────
function handleFormSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('.form-submit-btn');
  const originalText = btn.textContent;
  btn.textContent = '✓ Message Sent!';
  btn.style.background = 'linear-gradient(135deg, #1a6600, #2a9900)';
  btn.disabled = true;
  showToast('Thank you! We\'ll contact you shortly. 💪');
  setTimeout(() => {
    btn.textContent = originalText;
    btn.style.background = '';
    btn.disabled = false;
    e.target.reset();
  }, 4000);
}

// ─────────────────────────────────────────────
// TOAST NOTIFICATIONS
// ─────────────────────────────────────────────
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ─────────────────────────────────────────────
// MUSIC TOGGLE (simulated)
// ─────────────────────────────────────────────
function toggleMusic() {
  const btn = document.getElementById('music-toggle');
  state.musicPlaying = !state.musicPlaying;
  if (state.musicPlaying) {
    btn.textContent = '🔊';
    btn.classList.add('playing');
    showToast('Background music is on 🎵');
  } else {
    btn.textContent = '🎵';
    btn.classList.remove('playing');
    showToast('Background music is off 🔇');
  }
}

// ─────────────────────────────────────────────
// SMOOTH SCROLL
// ─────────────────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 70;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

// ─────────────────────────────────────────────
// GLOW HOVER — neon pulse on card hover
// ─────────────────────────────────────────────
function initGlowEffects() {
  // Program card particle glow on hover
  document.querySelectorAll('.program-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { boxShadow: '0 0 40px rgba(204,0,0,0.3), 0 20px 60px rgba(0,0,0,0.5)', duration: 0.3 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { boxShadow: 'none', duration: 0.4 });
    });
  });

  // Trainer card tilt
  document.querySelectorAll('.trainer-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rotX = dy * -6;
      const rotY = dx * 6;
      card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
}

// ─────────────────────────────────────────────
// SECTION ENTRANCE GLOW FLICKER
// ─────────────────────────────────────────────
function initSectionGlows() {
  gsap.utils.toArray('section').forEach(section => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        gsap.fromTo(section,
          { '--red-glow': '0' },
          { duration: 0.5, ease: 'power2.out' }
        );
      }
    });
  });
}

// ─────────────────────────────────────────────
// MAGNETIC BUTTONS
// ─────────────────────────────────────────────
function initMagneticButtons() {
  document.querySelectorAll('.btn-primary, .btn-outline, .nav-cta').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.22;
      const dy = (e.clientY - cy) * 0.22;
      gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    });
  });
}

// ─────────────────────────────────────────────
// KEYBOARD NAVIGATION
// ─────────────────────────────────────────────
function initKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      document.getElementById('hamburger').classList.remove('active');
      document.getElementById('mobile-menu').classList.remove('open');
    }
    if (e.key === 'ArrowRight') changeSlide(1);
    if (e.key === 'ArrowLeft') changeSlide(-1);
  });
}

// ─────────────────────────────────────────────
// TOUCH SWIPE FOR SLIDER
// ─────────────────────────────────────────────
function initSwipe() {
  const slider = document.querySelector('.testimonials-slider');
  if (!slider) return;
  let startX = 0;
  slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) changeSlide(dx < 0 ? 1 : -1);
  }, { passive: true });
}

// ─────────────────────────────────────────────
// INIT ALL
// ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Core
  initLoader();
  initCursor();
  initScrollProgress();
  initNavbar();
  initParticles();
  initSmoothScroll();
  initKeyboard();
  initSwipe();

  // Sections
  initPlanTabs();
  initSlider();
  initCounters();

  // Animations (after slight delay for DOM paint)
  setTimeout(() => {
    initScrollAnimations();
    initGlowEffects();
    initCardTilt();
    initMagneticButtons();
    initSectionGlows();
  }, 100);

  // Expose functions to global scope for inline handlers
  window.showToast = showToast;
  window.calculateBMI = calculateBMI;
  window.setUnit = setUnit;
  window.openLightbox = openLightbox;
  window.closeLightbox = closeLightbox;
  window.changeSlide = changeSlide;
  window.goToSlide = goToSlide;
  window.toggleMusic = toggleMusic;
  window.handleFormSubmit = handleFormSubmit;
});

// ─────────────────────────────────────────────
// PERFORMANCE — Pause Three.js when tab hidden
// ─────────────────────────────────────────────
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (state.heroAnimId) cancelAnimationFrame(state.heroAnimId);
    clearInterval(state.sliderInterval);
  } else {
    startAutoSlide();
    // Restart Three.js if needed (it self-restarts via animate loop)
  }
});