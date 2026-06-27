/* ============================================================
   CYBERPUNK CV — SCRIPT.JS v3
============================================================ */

/* ============================================================
   PRELOADER
============================================================ */
function initPreloader() {
  const pre    = document.getElementById('preloader');
  const fill   = document.getElementById('preBarFill');
  const pct    = document.getElementById('prePct');
  const lines  = [
    document.getElementById('preLine1'),
    document.getElementById('preLine2'),
    document.getElementById('preLine3'),
    document.getElementById('preLine4'),
  ];
  if (!pre) return;

  const lineDelays = [200, 700, 1200, 1900];
  lines.forEach((l, i) => setTimeout(() => l && l.classList.add('show'), lineDelays[i]));

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 6 + 2;
    if (progress >= 100) { progress = 100; clearInterval(interval); }
    if (fill) fill.style.width = progress + '%';
    if (pct)  pct.textContent  = Math.floor(progress) + '%';
    if (progress === 100) {
      setTimeout(() => {
        pre.classList.add('is-done');
        document.body.style.overflow = '';
      }, 500);
    }
  }, 40);

  document.body.style.overflow = 'hidden';
}

/* ============================================================
   SCROLL PROGRESS BAR
============================================================ */
function initScrollProgressBar() {
  const bar = document.getElementById('scrollPgBar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const pct   = (window.scrollY / total) * 100;
    bar.style.width = pct + '%';
  }, { passive: true });
}

/* ============================================================
   CURSOR TRAIL
============================================================ */
function initCursorTrail() {
  const el = document.getElementById('cursorTrail');
  if (!el) return;
  let cx = -500, cy = -500, tx = -500, ty = -500;
  document.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
  function tick() {
    cx += (tx - cx) * 0.1;
    cy += (ty - cy) * 0.1;
    el.style.left = cx + 'px';
    el.style.top  = cy + 'px';
    requestAnimationFrame(tick);
  }
  tick();
}

/* ============================================================
   WARP SPEED + GRID BACKGROUND CANVAS
============================================================ */
function initBgCanvas() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const STAR_COUNT = 160;
  const stars = Array.from({ length: STAR_COUNT }, () => makestar());

  function makestar() {
    return {
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: Math.random(),
      speed: Math.random() * 0.004 + 0.001,
      hue: Math.random() > 0.7 ? 'purple' : 'cyan',
    };
  }

  const particles = Array.from({ length: 40 }, () => ({
    x: Math.random() * 1500,
    y: Math.random() * 900,
    r: Math.random() * 1 + 0.2,
    vx: (Math.random() - 0.5) * 0.2,
    vy: (Math.random() - 0.5) * 0.2,
    alpha: Math.random() * 0.3 + 0.05
  }));

  function draw() {
    ctx.clearRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(0,255,255,0.025)';
    ctx.lineWidth = 1;
    const gs = 70;
    for (let x = 0; x < W; x += gs) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += gs) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const cx2 = W / 2, cy2 = H / 2;
    stars.forEach((s, i) => {
      s.z -= s.speed;
      if (s.z <= 0) { stars[i] = makestar(); stars[i].z = 1; return; }

      const sx = (s.x / s.z) * W * 0.5 + cx2;
      const sy = (s.y / s.z) * H * 0.5 + cy2;
      const prevZ = s.z + s.speed;
      const psx = (s.x / prevZ) * W * 0.5 + cx2;
      const psy = (s.y / prevZ) * H * 0.5 + cy2;

      const brightness = (1 - s.z);
      const size = Math.max(0.4, brightness * 2.2);

      ctx.beginPath();
      ctx.moveTo(psx, psy);
      ctx.lineTo(sx, sy);
      const color = s.hue === 'cyan'
        ? `rgba(0,255,255,${brightness * 0.6})`
        : `rgba(180,79,255,${brightness * 0.5})`;
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.stroke();
    });

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,255,255,${p.alpha})`;
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,255,255,${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }
  draw();
}

/* ============================================================
   HEADER
============================================================ */
function initHeader() {
  const header = document.getElementById('header');
  const burger = document.getElementById('burger');
  const nav    = document.getElementById('nav');

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  if (burger) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('is-active');
      nav.classList.toggle('is-open');
    });
    nav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        burger.classList.remove('is-active');
        nav.classList.remove('is-open');
      });
    });
  }
}

/* ============================================================
   HERO CLOCK
============================================================ */
function initHeroClock() {
  const el = document.getElementById('heroTime');
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map(n => String(n).padStart(2, '0')).join(':');
  }
  tick();
  setInterval(tick, 1000);
}

/* ============================================================
   TYPEWRITER — hero eyebrow (без звука)
============================================================ */
function initTypewriter() {
  const el = document.getElementById('heroEyebrow');
  if (!el) return;
  const phrases = [
    'Traffic Arbitrage Specialist',
    'Media Buyer',
    'Lead Generation Expert',
    'Creative Strategist',
    'Team Manager',
  ];
  let pi = 0, ci = 0, del = false;

  function tick() {
    const cur = phrases[pi];
    if (!del) {
      el.textContent = cur.slice(0, ci + 1);
      ci++;
      if (ci === cur.length) { del = true; return setTimeout(tick, 1800); }
      return setTimeout(tick, 52);
    }
    el.textContent = cur.slice(0, ci - 1);
    ci--;
    if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; return setTimeout(tick, 380); }
    setTimeout(tick, 26);
  }
  setTimeout(tick, 800);
}

/* ============================================================
   SCROLL REVEAL
============================================================ */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('is-visible'), i * 70);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => obs.observe(el));
}

/* ============================================================
   COUNTERS
============================================================ */
function initCounters() {
  const els = document.querySelectorAll('.counter');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      obs.unobserve(entry.target);
      const target = +entry.target.dataset.target;
      let cur = 0;
      const step = target / (1600 / 16);
      const t = setInterval(() => {
        cur += step;
        if (cur >= target) { cur = target; clearInterval(t); }
        entry.target.textContent = Math.floor(cur);
      }, 16);
    });
  }, { threshold: 0.5 });
  els.forEach(el => obs.observe(el));
}

/* ============================================================
   SKILL BARS
============================================================ */
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-fill');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      obs.unobserve(entry.target);
      const w = entry.target.dataset.w || 70;
      setTimeout(() => { entry.target.style.width = w + '%'; }, 200);
    });
  }, { threshold: 0.3 });
  bars.forEach(b => obs.observe(b));
}

/* ============================================================
   STAGGER delays for card groups
============================================================ */
function initStagger() {
  [
    '.stats-grid .stat-card',
    '.skills-grid .skill-block',
    '.verticals-grid .vertical-card',
    '.projects-grid .project-card',
    '.edu-grid .edu-card',
    '.timeline .tl-item',
    '.tools-grid .tool-category',
  ].forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.style.transitionDelay = `${i * 0.08}s`;
    });
  });
}

/* ============================================================
   ACTIVE NAV on scroll
============================================================ */
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link[href^="#"]');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.toggle(
          'nav-active', l.getAttribute('href') === '#' + e.target.id
        ));
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => obs.observe(s));
}

/* ============================================================
   GLITCH RANDOM TRIGGER (без звука)
============================================================ */
function initGlitch() {
  const el = document.querySelector('.glitch');
  if (!el) return;
  function trigger() {
    el.style.animation = 'none';
    setTimeout(() => { el.style.animation = ''; }, 10);
    setTimeout(trigger, 4000 + Math.random() * 5000);
  }
  setTimeout(trigger, 3000);
}

/* ============================================================
   TOOL ITEMS — neon glow on hover
============================================================ */
function initToolHover() {
  document.querySelectorAll('.tool-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const icon = item.querySelector('.tool-icon');
      if (icon) icon.style.boxShadow = '0 0 14px currentColor';
    });
    item.addEventListener('mouseleave', () => {
      const icon = item.querySelector('.tool-icon');
      if (icon) icon.style.boxShadow = '';
    });
  });
}

/* ============================================================
   SOUND ENGINE — только hover звук
============================================================ */
const SFX = (() => {
  let ctx = null;
  let masterVol = 0.55;
  let enabled = true;

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function hover() {
    if (!enabled) return;
    const ac = getCtx();
    const o  = ac.createOscillator();
    const g  = ac.createGain();
    o.type   = 'sine';
    o.frequency.setValueAtTime(1200, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(800, ac.currentTime + 0.06);
    g.gain.setValueAtTime(masterVol * 0.12, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.07);
    o.connect(g); g.connect(ac.destination);
    o.start(); o.stop(ac.currentTime + 0.08);
  }

  function setVolume(v) { masterVol = v; }
  function toggle()     { enabled = !enabled; return enabled; }
  function isEnabled()  { return enabled; }

  return { hover, setVolume, toggle, isEnabled };
})();

/* ============================================================
   ATTACH HOVER SOUNDS
============================================================ */
function attachSounds() {
  document.querySelectorAll('.btn, .nav-link, .tool-item, .stat-card, .vertical-card').forEach(el => {
    el.addEventListener('mouseenter', () => SFX.hover());
  });
}

/* ============================================================
   CV DOWNLOAD — генерация через print
============================================================ */
function initCvDownload() {
  const btn = document.querySelector('.btn-download');
  if (!btn) return;
  btn.addEventListener('click', e => {
    e.preventDefault();
    window.print();
  });
}


/* ============================================================
   MUSIC — авто-плеер, случайный порядок, только громкость
============================================================ */
(function () {

  let ac = null;
  let gainNode = null;
  let volume = 0.18;
  let stopCurrent = null;
  let order = [];
  let pos = 0;

  /* --- инициализация аудио контекста --- */
  function getAC() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      gainNode = ac.createGain();
      gainNode.gain.value = volume;
      gainNode.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  /* =============================================
     5 СИНТЕЗИРОВАННЫХ ТРЕКОВ
  ============================================= */

  /* --- пути к mp3 файлам --- */
  const TRACKS = [
    'music/track1.mp3',
    'music/track2.mp3',
    'music/track3.mp3',
    'music/track4.mp3',
    'music/track5.mp3',
  ];

  /* --- перемешать порядок треков --- */
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  function buildOrder() {
    order = TRACKS.map((_, i) => i);
    shuffle(order);
    pos = 0;
  }

  /* --- воспроизвести текущий трек --- */
  let currentAudio = null;

  function playNext() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.onended = null;
      currentAudio = null;
    }
    const idx = order[pos];
    currentAudio = new Audio(TRACKS[idx]);
    currentAudio.volume = volume;
    currentAudio.play().catch(() => {});
    currentAudio.onended = () => {
      pos = (pos + 1) % order.length;
      playNext();
    };
  }

  /* ============================================================
     ПЛЕЕР UI — только регулировка громкости
  ============================================================ */
  function buildUI() {
    /* стили */
    const style = document.createElement('style');
    style.textContent = `
      #mp {
        position: fixed;
        bottom: 28px; left: 28px;
        z-index: 900;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 14px;
        background: rgba(4,4,18,0.92);
        border: 1px solid rgba(0,255,255,0.28);
        border-radius: 40px;
        backdrop-filter: blur(16px);
        box-shadow: 0 0 28px rgba(0,255,255,0.09), 0 4px 20px rgba(0,0,0,0.6);
        font-family: 'Courier New', monospace;
        transition: box-shadow .3s;
      }
      #mp:hover {
        box-shadow: 0 0 40px rgba(0,255,255,0.18), 0 4px 24px rgba(0,0,0,0.7);
      }
      #mp .mp-note {
        font-size: 16px;
        color: #00ffff;
        animation: mpPulse 2s ease-in-out infinite;
      }
      @keyframes mpPulse {
        0%,100% { opacity: .6; transform: scale(1); }
        50%      { opacity: 1;  transform: scale(1.15); }
      }
      #mp .mp-ico { font-size: 11px; color: rgba(0,255,255,0.5); }
      #mp .mp-vol {
        -webkit-appearance: none;
        width: 90px; height: 3px;
        background: rgba(0,255,255,0.2);
        border-radius: 2px; outline: none; cursor: pointer;
      }
      #mp .mp-vol::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 13px; height: 13px; border-radius: 50%;
        background: #00ffff;
        box-shadow: 0 0 8px rgba(0,255,255,.6);
        cursor: pointer;
      }
      @media print { #mp { display:none !important; } }
    `;
    document.head.appendChild(style);

    /* разметка */
    const mp = document.createElement('div');
    mp.id = 'mp';
    mp.innerHTML = `
      <span class="mp-note">♪</span>
      <span class="mp-ico">🔈</span>
      <input type="range" class="mp-vol" id="mpVol" min="0" max="100" value="18">
      <span class="mp-ico">🔊</span>
    `;
    document.body.appendChild(mp);

    document.getElementById('mpVol').addEventListener('input', e => {
      volume = e.target.value / 100;
      if (currentAudio) currentAudio.volume = volume;
    });
  }

  /* --- старт --- */
  function start() {
    buildOrder();
    buildUI();
    // Запускаем сразу при первом взаимодействии пользователя (браузер требует жест)
    let started = false;
    function onInteract() {
      if (started) return;
      started = true;
      document.removeEventListener('click', onInteract);
      document.removeEventListener('keydown', onInteract);
      document.removeEventListener('scroll', onInteract);
      playNext();
    }
    document.addEventListener('click',   onInteract);
    document.addEventListener('keydown', onInteract);
    document.addEventListener('scroll',  onInteract);
  }

  document.addEventListener('DOMContentLoaded', start);

})();

/* ============================================================
   MONEY RAIN
============================================================ */
function initMoneyRain() {
  const container = document.getElementById('moneyRain');
  if (!container) return;
  const emojis = ['💵', '💴', '💶', '💷', '💸', '🤑', '💰'];
  const COUNT  = 18;
  for (let i = 0; i < COUNT; i++) {
    const el = document.createElement('div');
    el.className = 'money-bill';
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left          = Math.random() * 100 + '%';
    el.style.animationDuration = (6 + Math.random() * 8) + 's';
    el.style.animationDelay    = (Math.random() * 10) + 's';
    el.style.fontSize      = (1 + Math.random() * 1.2) + 'rem';
    container.appendChild(el);
  }
}

/* ============================================================
   HERO FLOATING ICONS (TikTok / IG / YT symbols)
============================================================ */
function initHeroFloats() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const wrap = document.createElement('div');
  wrap.className = 'hero-floats';
  hero.appendChild(wrap);
  const icons = ['♪', '▶', '◉', '◈', '⬟', '◇', '✦', '⬡'];
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('div');
    el.className = 'hero-float';
    el.textContent = icons[i % icons.length];
    el.style.left          = Math.random() * 100 + '%';
    el.style.animationDuration = (10 + Math.random() * 14) + 's';
    el.style.animationDelay    = (Math.random() * 12) + 's';
    el.style.fontSize      = (0.8 + Math.random() * 1.5) + 'rem';
    el.style.color = Math.random() > 0.5 ? '#00ffff' : '#b44fff';
    wrap.appendChild(el);
  }
}

/* ============================================================
   PLATFORM VIEW COUNTERS
============================================================ */
function initPlatformCounters() {
  const els = document.querySelectorAll('.counter-views');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      obs.unobserve(entry.target);
      const target = +entry.target.dataset.target;
      let cur = 0;
      const step = target / 60;
      const t = setInterval(() => {
        cur += step;
        if (cur >= target) { cur = target; clearInterval(t); }
        entry.target.textContent = Math.floor(cur);
      }, 24);
    });
  }, { threshold: 0.5 });
  els.forEach(el => obs.observe(el));
}

/* ============================================================
   SOUND TOGGLE BUTTON
============================================================ */
function initSoundToggle() {
  const btn = document.createElement('button');
  btn.id        = 'soundToggle';
  btn.innerHTML = '🔊';
  btn.setAttribute('aria-label', 'Звук вкл/выкл');
  document.body.appendChild(btn);
  btn.addEventListener('click', () => {
    const on = SFX.toggle();
    btn.innerHTML         = on ? '🔊' : '🔇';
    btn.style.opacity     = on ? '1' : '0.4';
    btn.style.borderColor = on ? 'rgba(0,255,255,0.4)' : 'rgba(255,255,255,0.1)';
  });
}

/* ============================================================
   BOOT
============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initScrollProgressBar();
  initBgCanvas();
  initCursorTrail();
  initHeader();
  initHeroClock();
  initTypewriter();
  initScrollReveal();
  initCounters();
  initSkillBars();
  initStagger();
  initActiveNav();
  initGlitch();
  initToolHover();
  initSoundToggle();
  attachSounds();
  initCvDownload();
  initMoneyRain();
  initHeroFloats();
  initPlatformCounters();
});
