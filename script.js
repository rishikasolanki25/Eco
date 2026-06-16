/**
 * EcoTrace — script.js
 * Production-grade vanilla JavaScript
 * Covers: loader, particles, 3D Earth, navbar, reveal,
 *         calculator, charts, AI chat, carousel, FAQ,
 *         contact form, dark/light mode, counters
 */

'use strict';

/* ════════════════════════════════════════════
   0. DOM-READY BOOTSTRAP
   ════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initTheme();
  initParticles();
  initNavbar();
  initMobileMenu();
  initRevealObserver();
  initCounters();
  initCarousel();
  initFAQ();
  initContactForm();
  // Earth + Charts wait for loader to hide (smoother)
  window.addEventListener('loaderHidden', () => {
    initEarth();
    initCharts();
    initSustainabilityMeter();
  });
});

/* ════════════════════════════════════════════
   1. LOADING SCREEN
   ════════════════════════════════════════════ */
function initLoader() {
  const loader = document.getElementById('loader');
  const MIN_MS = 1800; // minimum splash duration
  const start  = Date.now();

  window.addEventListener('load', () => {
    const elapsed = Date.now() - start;
    const remaining = Math.max(0, MIN_MS - elapsed);
    setTimeout(() => {
      loader.classList.add('hidden');
      loader.addEventListener('transitionend', () => {
        loader.remove();
        window.dispatchEvent(new Event('loaderHidden'));
      }, { once: true });
    }, remaining);
  });
}

/* ════════════════════════════════════════════
   2. DARK / LIGHT THEME
   ════════════════════════════════════════════ */
function initTheme() {
  const btn  = document.getElementById('theme-toggle');
  const html = document.documentElement;
  const saved = localStorage.getItem('ecotrace-theme') || 'dark';
  html.setAttribute('data-theme', saved);

  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('ecotrace-theme', next);
  });
}

/* ════════════════════════════════════════════
   3. PARTICLE BACKGROUND
   ════════════════════════════════════════════ */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [];
  const COUNT = 80;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r  = Math.random() * 2 + 0.6;
      this.a  = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34,197,94,${this.a})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  function connectParticles() {
    const MAX_DIST = 140;
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < MAX_DIST) {
          const alpha = (1 - d / MAX_DIST) * 0.12;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(34,197,94,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    connectParticles();
    requestAnimationFrame(loop);
  }
  loop();
}

/* ════════════════════════════════════════════
   4. NAVBAR — SCROLL GLASS EFFECT
   ════════════════════════════════════════════ */
function initNavbar() {
  const nav = document.getElementById('navbar');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
    // Highlight active section
    const sections = document.querySelectorAll('section[id]');
    let currentId = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) currentId = s.id;
    });
    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
    });
  }, { passive: true });
}

/* ════════════════════════════════════════════
   5. MOBILE MENU
   ════════════════════════════════════════════ */
function initMobileMenu() {
  const burger = document.getElementById('hamburger');
  const menu   = document.getElementById('mobile-menu');
  const mLinks = document.querySelectorAll('.mobile-link, .mobile-cta');

  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });

  mLinks.forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', false);
    });
  });
}

/* ════════════════════════════════════════════
   6. SCROLL REVEAL
   ════════════════════════════════════════════ */
function initRevealObserver() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        // Stagger siblings
        const siblings = [...e.target.parentElement.querySelectorAll('.reveal')];
        const idx = siblings.indexOf(e.target);
        setTimeout(() => e.target.classList.add('visible'), idx * 80);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

/* ════════════════════════════════════════════
   7. ANIMATED COUNTERS (hero stats)
   ════════════════════════════════════════════ */
function initCounters() {
  // Hero pills
  animateCount('counter-trees', 0, 248000, 2200, v => formatK(v) + 'K');
  animateCount('counter-co2',   0, 480,    2000, v => Math.round(v) + 'K');
  animateCount('counter-users', 0, 120000, 2200, v => formatK(v) + 'K');

  // Stat cards in stats section
  const statEls = document.querySelectorAll('.stat-value[data-target]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const isDecimal = String(target).includes('.');
      animateRaw(el, 0, target, 1600, isDecimal ? 1 : 0, suffix);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });
  statEls.forEach(el => io.observe(el));
}

function animateCount(id, from, to, duration, formatter) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = easeOut(progress);
    const value    = Math.round(from + (to - from) * eased);
    el.textContent = formatter(value);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function animateRaw(el, from, to, duration, decimals, suffix) {
  const start = performance.now();
  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = easeOut(progress);
    const value    = from + (to - from) * eased;
    el.textContent = value.toFixed(decimals) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function formatK(n) { return n >= 1000 ? (n / 1000).toFixed(0) : n; }

/* ════════════════════════════════════════════
   8. 3D EARTH (Three.js)
   ════════════════════════════════════════════ */
function initEarth() {
  const container = document.getElementById('earth-container');
  const canvas    = document.getElementById('earth-canvas');
  if (!container || !canvas || typeof THREE === 'undefined') return;

  const W = container.clientWidth;
  const H = container.clientHeight;

  // Renderer
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.setClearColor(0x000000, 0);

  // Scene & Camera
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
  camera.position.z = 2.8;

  // Globe geometry
  const geo    = new THREE.SphereGeometry(1, 64, 64);

  // Procedural Earth texture using canvas
  const texCanvas  = document.createElement('canvas');
  texCanvas.width  = 1024;
  texCanvas.height = 512;
  const tc = texCanvas.getContext('2d');

  // Ocean
  const oceanGrad = tc.createLinearGradient(0, 0, 0, 512);
  oceanGrad.addColorStop(0,   '#0c4a6e');
  oceanGrad.addColorStop(0.5, '#0e7490');
  oceanGrad.addColorStop(1,   '#083344');
  tc.fillStyle = oceanGrad;
  tc.fillRect(0, 0, 1024, 512);

  // Landmasses (simplified blobs for visual effect)
  tc.fillStyle = '#16a34a';
  const continents = [
    // North America
    { x: 200, y: 140, rx: 90, ry: 70 },
    // South America
    { x: 280, y: 290, rx: 55, ry: 90 },
    // Europe
    { x: 510, y: 130, rx: 50, ry: 45 },
    // Africa
    { x: 520, y: 240, rx: 65, ry: 100 },
    // Asia
    { x: 680, y: 140, rx: 130, ry: 80 },
    // Australia
    { x: 790, y: 320, rx: 60, ry: 45 },
    // Antarctica
    { x: 512, y: 470, rx: 200, ry: 30 },
  ];
  continents.forEach(c => {
    tc.beginPath();
    tc.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
    tc.fill();
  });

  // Ice caps
  tc.fillStyle = '#e0f2fe';
  tc.beginPath(); tc.ellipse(512, 30, 180, 30, 0, 0, Math.PI * 2); tc.fill();
  tc.beginPath(); tc.ellipse(512, 490, 210, 28, 0, 0, Math.PI * 2); tc.fill();

  const texture = new THREE.CanvasTexture(texCanvas);

  // Earth mesh
  const mat   = new THREE.MeshPhongMaterial({
    map: texture,
    specular: new THREE.Color(0x224433),
    shininess: 18,
  });
  const earth = new THREE.Mesh(geo, mat);
  scene.add(earth);

  // Atmosphere glow
  const atmGeo = new THREE.SphereGeometry(1.08, 64, 64);
  const atmMat = new THREE.MeshPhongMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.07,
    side: THREE.FrontSide,
  });
  const atm = new THREE.Mesh(atmGeo, atmMat);
  scene.add(atm);

  // Outer glow ring
  const ringGeo = new THREE.SphereGeometry(1.16, 64, 64);
  const ringMat = new THREE.MeshPhongMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.03,
    side: THREE.BackSide,
  });
  scene.add(new THREE.Mesh(ringGeo, ringMat));

  // Dot grid overlay (lat/lon lines) — wireframe style
  const wireGeo = new THREE.SphereGeometry(1.01, 24, 16);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    wireframe: true,
    transparent: true,
    opacity: 0.06,
  });
  scene.add(new THREE.Mesh(wireGeo, wireMat));

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(3, 2, 2);
  scene.add(sun);

  const greenLight = new THREE.PointLight(0x22c55e, 0.6, 5);
  greenLight.position.set(-2, -1, 1.5);
  scene.add(greenLight);

  // Stars
  const starGeo = new THREE.BufferGeometry();
  const starCount = 1200;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) starPos[i] = (Math.random() - 0.5) * 80;
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.6 });
  scene.add(new THREE.Points(starGeo, starMat));

  // Mouse interaction
  let mouseX = 0, mouseY = 0;
  const earthEl = document.getElementById('earth-canvas');
  earthEl.addEventListener('mousemove', e => {
    const rect = earthEl.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
    mouseY = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
  });

  // Handle resize
  window.addEventListener('resize', () => {
    const nW = container.clientWidth;
    const nH = container.clientHeight;
    camera.aspect = nW / nH;
    camera.updateProjectionMatrix();
    renderer.setSize(nW, nH);
  });

  // Animate
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.005;
    earth.rotation.y += 0.0018;
    earth.rotation.x += (mouseY * 0.1 - earth.rotation.x) * 0.04;
    earth.rotation.z += (mouseX * 0.05 - earth.rotation.z) * 0.04;
    atm.rotation.y = earth.rotation.y * 1.02;
    // Pulse glow
    atmMat.opacity = 0.07 + Math.sin(t * 1.5) * 0.025;
    renderer.render(scene, camera);
  }
  animate();
}

/* ════════════════════════════════════════════
   9. CHART.JS CHARTS
   ════════════════════════════════════════════ */
function initCharts() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const tickColor  = isDark ? '#5a7f6b' : '#7ab08f';
  const labelColor = isDark ? '#a7c4b0' : '#286741';

  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.color = tickColor;

  /* ── Trend Chart (line) ── */
  const trendCtx = document.getElementById('trend-chart');
  if (trendCtx) {
    new Chart(trendCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
          label: 'Your CO₂ (t)',
          data: [1.3, 1.25, 1.18, 1.1, 1.05, 0.99, 0.95, 0.9, 0.88, 0.84, 0.8, 0.76],
          borderColor: '#22c55e',
          backgroundColor: 'rgba(34,197,94,0.1)',
          borderWidth: 2.5,
          pointRadius: 4,
          pointBackgroundColor: '#22c55e',
          tension: 0.4,
          fill: true,
        }, {
          label: 'Country average (t)',
          data: [1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5],
          borderColor: 'rgba(234,179,8,0.6)',
          borderDash: [6, 4],
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: labelColor, usePointStyle: true, pointStyleWidth: 10 } },
          tooltip: { mode: 'index', intersect: false },
        },
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: tickColor } },
          y: { grid: { color: gridColor }, ticks: { color: tickColor }, beginAtZero: false },
        },
        interaction: { mode: 'nearest', axis: 'x', intersect: false },
      },
    });
  }

  /* ── Donut Chart ── */
  const donutCtx = document.getElementById('donut-chart');
  if (donutCtx) {
    new Chart(donutCtx, {
      type: 'doughnut',
      data: {
        labels: ['Transport', 'Home Energy', 'Diet', 'Shopping', 'Digital'],
        datasets: [{
          data: [38, 26, 19, 12, 5],
          backgroundColor: ['#22c55e', '#0ea5e9', '#a855f7', '#f59e0b', '#64748b'],
          borderColor: isDark ? '#091810' : '#f0fdf4',
          borderWidth: 3,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: labelColor, usePointStyle: true, pointStyleWidth: 10, padding: 12, font: { size: 11 } },
          },
          tooltip: {
            callbacks: {
              label: ctx => ` ${ctx.label}: ${ctx.parsed}%`,
            },
          },
        },
      },
    });
  }

  /* ── Comparison Bar Chart ── */
  const compareCtx = document.getElementById('compare-chart');
  if (compareCtx) {
    new Chart(compareCtx, {
      type: 'bar',
      data: {
        labels: ['Australia', 'USA', 'Canada', 'UK', 'Germany', 'You', 'France', 'Japan', 'World avg'],
        datasets: [{
          label: 'Annual CO₂ per person (t)',
          data: [15.4, 14.9, 14.2, 5.5, 8.1, 7.8, 4.9, 8.7, 4.7],
          backgroundColor: (ctx) => {
            if (ctx.dataIndex === 5) return '#22c55e';
            return isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
          },
          borderColor: (ctx) => ctx.dataIndex === 5 ? '#22c55e' : 'transparent',
          borderWidth: 1.5,
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y}t CO₂/yr` } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: tickColor, font: { size: 11 } } },
          y: { grid: { color: gridColor }, ticks: { color: tickColor }, beginAtZero: true },
        },
      },
    });
  }
}

/* ════════════════════════════════════════════
   10. SUSTAINABILITY SCORE METER
   ════════════════════════════════════════════ */
function initSustainabilityMeter() {
  const meter = document.getElementById('sustainability-meter');
  if (!meter) return;
  // Animate on scroll into view
  const io = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      meter.style.width = '72%';
      io.disconnect();
    }
  }, { threshold: 0.3 });
  io.observe(meter);
}

/* ════════════════════════════════════════════
   11. CARBON CALCULATOR LOGIC
   ════════════════════════════════════════════ */

// Emission factors (kg CO₂e per unit)
const EF = {
  vehicle: { petrol: 0.21, diesel: 0.17, hybrid: 0.11, electric: 0.05, none: 0 }, // per km
  flight:  { short: 250, long: 900 }, // per flight (kg)
  elec:    0.42,  // per USD (average US grid)
  heating: { gas: 0.55, oil: 0.70, electric: 0.38, 'heat-pump': 0.20, solar: 0.04 },
  homeSize:{ small: 0.8, medium: 1.0, large: 1.35 }, // multiplier
  diet:    { 'meat-heavy': 3200, average: 2100, flexitarian: 1500, vegetarian: 1200, vegan: 900 }, // kg/yr
  clothes: 0.03,  // per USD
  tech:    0.04,  // per USD
  streaming: { none: 0, light: 30, heavy: 70 }, // kg/yr
  wfh:     { never: 0, hybrid: -80, full: -200 }, // offset kg/yr
};

window.nextStep = function(num) {
  document.querySelectorAll('.calc-step').forEach(s => s.classList.remove('active'));
  document.getElementById(`step-${num}`).classList.add('active');
  // Update progress
  const progress = (num / 4) * 100;
  document.getElementById('calc-progress-bar').style.width = Math.min(progress, 100) + '%';
  const stepNames = ['', 'Transportation', 'Home Energy', 'Diet', 'Shopping & Lifestyle'];
  const label = num <= 4
    ? `Step ${num} of 4 — ${stepNames[num]}`
    : 'Your Results';
  document.getElementById('calc-step-label').textContent = label;
};

window.calculateFootprint = function() {
  // Gather inputs
  const kmWeek     = parseFloat(document.getElementById('driving-km').value)    || 0;
  const vType      = document.getElementById('vehicle-type').value;
  const flShort    = parseFloat(document.getElementById('flights-short').value)  || 0;
  const flLong     = parseFloat(document.getElementById('flights-long').value)   || 0;
  const elecBill   = parseFloat(document.getElementById('electricity-bill').value)|| 0;
  const heatType   = document.getElementById('heating-type').value;
  const heatBill   = parseFloat(document.getElementById('heating-bill').value)   || 0;
  const homeSize   = document.getElementById('home-size').value;
  const dietSel    = document.querySelector('input[name="diet"]:checked');
  const diet       = dietSel ? dietSel.value : 'average';
  const clothes    = parseFloat(document.getElementById('shopping-clothes').value)|| 0;
  const tech       = parseFloat(document.getElementById('shopping-tech').value)  || 0;
  const streaming  = document.getElementById('streaming').value;
  const wfh        = document.getElementById('wfh').value;

  // Calculate categories (kg CO₂e / year)
  const transport = (
    kmWeek * 52 * EF.vehicle[vType] +
    flShort * EF.flight.short +
    flLong  * EF.flight.long
  );

  const heatingFactor = (EF.heating[heatType] || 0.5);
  const home = (
    elecBill * 12 * EF.elec +
    heatBill * 12 * heatingFactor
  ) * (EF.homeSize[homeSize] || 1);

  const foodKg   = EF.diet[diet] || 2100;
  const shopping = (clothes + tech) * 12 * 0.035;
  const digital  = EF.streaming[streaming] + EF.wfh[wfh];

  const categories = {
    Transport: Math.round(transport),
    'Home Energy': Math.round(home),
    Diet: Math.round(foodKg),
    Shopping: Math.round(shopping),
    Digital: Math.max(0, Math.round(digital)),
  };

  const totalKg = Object.values(categories).reduce((a, b) => a + b, 0);
  const totalT  = (totalKg / 1000).toFixed(1);

  // Switch to results step
  document.querySelectorAll('.calc-step').forEach(s => s.classList.remove('active'));
  document.getElementById('step-results').classList.add('active');
  document.getElementById('calc-progress-bar').style.width = '100%';
  document.getElementById('calc-step-label').textContent = 'Results — Your Carbon Footprint';

  // Animate ring
  const ringFill  = document.getElementById('ring-fill');
  const ringValue = document.getElementById('ring-value');
  const scoreLabel= document.getElementById('score-label');

  const maxT = 20; // scale max
  const pct  = Math.min(parseFloat(totalT) / maxT, 1);
  const circumference = 2 * Math.PI * 80; // r=80
  const offset = circumference * (1 - pct);

  // Colour coding
  let ringColor, labelText;
  if (pct < 0.25)      { ringColor = '#22c55e'; labelText = '🌱 Below average — keep going!'; }
  else if (pct < 0.5)  { ringColor = '#84cc16'; labelText = '👍 Near average — room to improve'; }
  else if (pct < 0.75) { ringColor = '#f59e0b'; labelText = '⚠️ Above average — let\'s fix this'; }
  else                  { ringColor = '#ef4444'; labelText = '🔴 High footprint — urgent action needed'; }

  ringFill.style.stroke = ringColor;
  setTimeout(() => {
    ringFill.style.strokeDashoffset = offset;
    // Count up the number
    let v = 0;
    const step = parseFloat(totalT) / 60;
    const counter = setInterval(() => {
      v = Math.min(v + step, parseFloat(totalT));
      ringValue.textContent = v.toFixed(1);
      if (v >= parseFloat(totalT)) clearInterval(counter);
    }, 16);
  }, 100);
  scoreLabel.textContent = labelText;

  // Breakdown bars
  const container = document.getElementById('breakdown-bars');
  container.innerHTML = '';
  const max = Math.max(...Object.values(categories));
  Object.entries(categories).forEach(([name, val]) => {
    const pctBar = ((val / max) * 100).toFixed(1);
    container.innerHTML += `
      <div class="breakdown-item">
        <div class="breakdown-label">
          <span class="breakdown-name">${name}</span>
          <span class="breakdown-val">${(val/1000).toFixed(2)}t</span>
        </div>
        <div class="breakdown-track">
          <div class="breakdown-fill" style="width: 0%" data-width="${pctBar}"></div>
        </div>
      </div>`;
  });
  // Animate bars
  setTimeout(() => {
    document.querySelectorAll('.breakdown-fill').forEach(el => {
      el.style.width = el.dataset.width + '%';
    });
  }, 200);

  // Top actions
  const actionsDiv = document.getElementById('results-actions');
  const actions    = generateActions(categories, diet, vType, flLong);
  actionsDiv.innerHTML = `<h4>Top 3 actions that would reduce your footprint most:</h4>`;
  actions.slice(0, 3).forEach(a => {
    actionsDiv.innerHTML += `
      <div class="action-tip">
        <span>${a.icon}</span>
        <span>${a.text}</span>
        <span class="action-tip-save">${a.save}</span>
      </div>`;
  });
};

function generateActions(cats, diet, vType, flLong) {
  const actions = [];

  if (cats['Transport'] > 1500 && vType !== 'electric' && vType !== 'none') {
    actions.push({ icon: '🚗', text: 'Switch to an electric vehicle or use public transit 3× per week', save: '−1.4t/yr' });
  }
  if (flLong > 0) {
    actions.push({ icon: '✈️', text: `Offset your ${Math.round(flLong)} long-haul flight${flLong > 1 ? 's' : ''} with certified carbon credits`, save: `−${(flLong * 0.9).toFixed(1)}t/yr` });
  }
  if (diet === 'meat-heavy' || diet === 'average') {
    actions.push({ icon: '🥩', text: 'Shift to a flexitarian diet — swap red meat for plant protein 4 days a week', save: '−0.8t/yr' });
  }
  if (cats['Home Energy'] > 1200) {
    actions.push({ icon: '🏠', text: 'Switch to a green energy tariff and install a smart thermostat', save: '−0.5t/yr' });
  }
  if (cats['Shopping'] > 500) {
    actions.push({ icon: '🛍️', text: 'Buy secondhand or repair items instead of buying new — halve your shopping emissions', save: '−0.35t/yr' });
  }
  if (actions.length < 3) {
    actions.push({ icon: '🌱', text: 'Plant trees or donate to Verra-certified reforestation projects', save: '−0.2t/yr' });
  }
  return actions;
}

window.resetCalculator = function() {
  document.querySelectorAll('.calc-step').forEach(s => s.classList.remove('active'));
  document.getElementById('step-1').classList.add('active');
  document.getElementById('calc-progress-bar').style.width = '25%';
  document.getElementById('calc-step-label').textContent = 'Step 1 of 4 — Transportation';
  document.getElementById('ring-fill').style.strokeDashoffset = 502;
};

/* ════════════════════════════════════════════
   12. PRICING TOGGLE
   ════════════════════════════════════════════ */
window.toggleBilling = function() {
  const annual = document.getElementById('billing-toggle').checked;
  document.querySelectorAll('.price-amount').forEach(el => {
    const val = annual ? el.dataset.annual : el.dataset.monthly;
    el.textContent = val;
  });
};

/* ════════════════════════════════════════════
   13. TESTIMONIALS CAROUSEL
   ════════════════════════════════════════════ */
let carouselIdx   = 0;
let carouselTotal = 0;
let carouselTimer;

function initCarousel() {
  const track = document.getElementById('testimonials-track');
  const dotsWrap = document.getElementById('carousel-dots');
  if (!track) return;

  const cards = track.querySelectorAll('.testi-card');
  carouselTotal = cards.length;

  // Build dots
  for (let i = 0; i < carouselTotal; i++) {
    const d = document.createElement('button');
    d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', `Testimonial ${i + 1}`);
    d.addEventListener('click', () => goToSlide(i));
    dotsWrap.appendChild(d);
  }

  carouselTimer = setInterval(carouselNext, 5000);
  track.addEventListener('mouseenter', () => clearInterval(carouselTimer));
  track.addEventListener('mouseleave', () => {
    carouselTimer = setInterval(carouselNext, 5000);
  });
}

function getCardWidth() {
  const card = document.querySelector('.testi-card');
  if (!card) return 380;
  return card.offsetWidth + 20; // 20 = gap
}

function goToSlide(idx) {
  carouselIdx = (idx + carouselTotal) % carouselTotal;
  const track = document.getElementById('testimonials-track');
  if (track) track.style.transform = `translateX(-${carouselIdx * getCardWidth()}px)`;
  document.querySelectorAll('.carousel-dot').forEach((d, i) => {
    d.classList.toggle('active', i === carouselIdx);
  });
}

window.carouselPrev = function() { goToSlide(carouselIdx - 1); };
window.carouselNext = function() { goToSlide(carouselIdx + 1); };

// Touch swipe support
(function() {
  let startX = 0;
  const track = document.getElementById('testimonials-track');
  if (!track) return;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? carouselNext() : window.carouselPrev();
  }, { passive: true });
})();

/* ════════════════════════════════════════════
   14. FAQ ACCORDION
   ════════════════════════════════════════════ */
function initFAQ() {
  // Event delegation, no binding needed — toggleFaq is called inline
}

window.toggleFaq = function(btn) {
  const expanded = btn.getAttribute('aria-expanded') === 'true';
  const answer   = btn.nextElementSibling;

  // Close all others
  document.querySelectorAll('.faq-q[aria-expanded="true"]').forEach(b => {
    if (b !== btn) {
      b.setAttribute('aria-expanded', 'false');
      b.nextElementSibling.classList.remove('open');
    }
  });

  btn.setAttribute('aria-expanded', !expanded);
  answer.classList.toggle('open', !expanded);
};

/* ════════════════════════════════════════════
   15. AI CHAT
   ════════════════════════════════════════════ */
const AI_RESPONSES = {
  flight: "Flights are one of the highest-impact activities per hour. The best approach: (1) offset any unavoidable flights through Gold Standard projects — roughly $15–25/tonne; (2) choose direct routes, which emit ~20% less than stopovers; (3) consider train alternatives for routes under 600km, which cuts emissions by up to 90%.",
  electric: "Based on your driving pattern, switching to an electric vehicle could save around 1.4t CO₂ per year given your country's grid mix. The breakeven vs manufacturing emissions is typically 2–3 years. Good options under $40K: Chevy Equinox EV ($35K), Hyundai Ioniq 6 ($39K), VW ID.4 ($37K). Want a full comparison?",
  heating: "Your heating is a strong opportunity. Three steps: (1) lower your thermostat 2°C — saves ~10% energy; (2) add loft/wall insulation — saves 20–35%; (3) explore heat pump grants — most countries offer subsidies covering 30–50% of installation costs. Heat pumps are 3× more efficient than gas boilers.",
  diet: "Cutting red meat is the single highest-impact dietary change. A 300g beef steak emits ~6kg CO₂ — the same as driving 35km in a petrol car. Swapping it for legumes or tofu for 4 meals a week could reduce your food footprint by 0.6–0.8t per year. No need to go fully vegan to see significant results.",
  default: "That's a great question about reducing your carbon footprint! Based on your profile, your biggest leverage points are transport and diet. Shall I model what your footprint would look like if you made one or two specific changes? Just tell me what feels most feasible for your lifestyle.",
};

function getAIResponse(msg) {
  const m = msg.toLowerCase();
  if (m.includes('flight') || m.includes('fly'))       return AI_RESPONSES.flight;
  if (m.includes('electric') || m.includes('ev') || m.includes('car')) return AI_RESPONSES.electric;
  if (m.includes('heat') || m.includes('boiler') || m.includes('gas'))  return AI_RESPONSES.heating;
  if (m.includes('diet') || m.includes('meat') || m.includes('vegan'))  return AI_RESPONSES.diet;
  return AI_RESPONSES.default;
}

function appendMessage(text, isUser) {
  const messages = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `chat-msg ${isUser ? 'user-msg' : 'ai-msg'}`;
  div.innerHTML = `
    <span class="msg-avatar">${isUser ? '👤' : '🤖'}</span>
    <div class="msg-bubble">${text}</div>`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function showTyping() {
  const messages = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'chat-msg ai-msg typing-indicator';
  div.innerHTML = `<span class="msg-avatar">🤖</span><div class="msg-bubble"><span class="typing-dots"><span></span><span></span><span></span></span></div>`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
  return div;
}

window.sendChatMessage = function() {
  const input = document.getElementById('chat-input');
  const text  = input.value.trim();
  if (!text) return;
  input.value = '';
  appendMessage(text, true);
  const typing = showTyping();
  setTimeout(() => {
    typing.remove();
    appendMessage(getAIResponse(text), false);
  }, 1200 + Math.random() * 600);
};

window.sendSuggestion = function(btn) {
  document.getElementById('chat-input').value = btn.textContent;
  sendChatMessage();
  btn.remove();
};

// Enter key in chat
document.addEventListener('DOMContentLoaded', () => {
  const chatInput = document.getElementById('chat-input');
  if (chatInput) {
    chatInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') sendChatMessage();
    });
  }
});

/* ════════════════════════════════════════════
   16. CONTACT FORM
   ════════════════════════════════════════════ */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', handleContactForm);
}

window.handleContactForm = function(e) {
  e.preventDefault();
  const btn     = e.target.querySelector('.form-submit');
  const success = document.getElementById('form-success');

  btn.textContent = 'Sending…';
  btn.disabled    = true;

  // Simulate async submission
  setTimeout(() => {
    success.hidden   = false;
    btn.textContent  = 'Sent!';
    btn.style.background = '#22c55e';
    e.target.reset();
    setTimeout(() => {
      success.hidden  = true;
      btn.textContent = 'Send Message →';
      btn.disabled    = false;
      btn.style.background = '';
    }, 5000);
  }, 1400);
};

/* ════════════════════════════════════════════
   17. SMOOTH SECTION SCROLL WITH OFFSET
   ════════════════════════════════════════════ */
document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const target = document.querySelector(link.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  const NAV_H = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
  const top = target.getBoundingClientRect().top + window.scrollY - NAV_H - 12;
  window.scrollTo({ top, behavior: 'smooth' });
});

/* ════════════════════════════════════════════
   18. KEYBOARD NAVIGATION
   ════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const menu   = document.getElementById('mobile-menu');
    const burger = document.getElementById('hamburger');
    if (menu && menu.classList.contains('open')) {
      menu.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', false);
    }
  }
});

/* ════════════════════════════════════════════
   19. PERFORMANCE — Passive scroll listeners
       (already set above with { passive: true })
   ════════════════════════════════════════════ */

/* ════════════════════════════════════════════
   20. CLEANUP ON VISIBILITY CHANGE
   ════════════════════════════════════════════ */
document.addEventListener('visibilitychange', () => {
  // Pause carousel timer when tab is hidden
  if (document.hidden) {
    clearInterval(carouselTimer);
  } else {
    carouselTimer = setInterval(carouselNext, 5000);
  }
});

console.info('%c🌍 EcoTrace loaded successfully', 'color: #22c55e; font-weight: bold; font-size: 14px;');
console.info('%cHelping users reduce their carbon footprint, one data point at a time.', 'color: #5a7f6b;');