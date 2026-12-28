/**
 * Showroom Telemetry Confetti & Firework Engine (60fps Canvas, Zero Dependencies)
 * - Launches crisp 3D tumbling ribbons, sparks, and shockwave rings directly from the answered option
 * - Upgrades to dual side-cannons & aerial chrysanthemum fireworks on Combo ×3 / ×5 / ×10 streaks
 * - Self-terminates RAF loop when particles settle; honors prefers-reduced-motion
 */
(function () {
  const PALETTE = [
    '#38BDF8', // Electric Blueprint Cyan
    '#34D399', // Telemetry Emerald
    '#FBBF24', // Champagne Gold
    '#FF3B30', // Porsche Guards Red
    '#A78BFA', // Plasma Violet
    '#F8FAFC'  // Titanium White
  ];

  let canvas = null;
  let ctx = null;
  let dpr = 1;
  let rafId = null;
  const particles = [];
  const rings = [];
  const shells = [];

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function ensureCanvas() {
    if (canvas && document.body.contains(canvas)) return;
    canvas = document.createElement('canvas');
    canvas.id = 'confetti-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9200;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }

  function resizeCanvas() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnBurst(x, y, count, opts = {}) {
    const spread = opts.spread ?? Math.PI * 0.85;
    const baseAngle = opts.baseAngle ?? -Math.PI / 2;
    const speedMin = opts.speedMin ?? 5.5;
    const speedMax = opts.speedMax ?? 14.5;
    const gravity = opts.gravity ?? 0.24;

    rings.push({
      x,
      y,
      r: 8,
      maxR: opts.ringRadius ?? 88,
      alpha: 0.75,
      color: opts.ringColor || '#34D399'
    });

    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const kindRoll = Math.random();
      const kind = kindRoll < 0.58 ? 'ribbon' : kindRoll < 0.84 ? 'spark' : 'star';
      particles.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (opts.lift ?? 1.6),
        gravity,
        drag: kind === 'spark' ? 0.955 : 0.982,
        w: kind === 'ribbon' ? 7 + Math.random() * 6 : 4 + Math.random() * 3,
        h: kind === 'ribbon' ? 4 + Math.random() * 3.5 : 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.26,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 0.14 + Math.random() * 0.18,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        alpha: 1,
        decay: kind === 'spark' ? 0.018 + Math.random() * 0.012 : 0.009 + Math.random() * 0.007,
        kind
      });
    }
  }

  function spawnAerialShell(startX, targetY, color) {
    shells.push({
      x: startX,
      y: window.innerHeight - 16,
      vx: (Math.random() - 0.5) * 2.2,
      vy: -(11.5 + Math.random() * 3.5),
      targetY,
      color: color || PALETTE[Math.floor(Math.random() * PALETTE.length)],
      trail: []
    });
  }

  function detonateShell(sh) {
    rings.push({
      x: sh.x,
      y: sh.y,
      r: 6,
      maxR: 120,
      alpha: 0.85,
      color: sh.color
    });
    const rays = 46;
    for (let i = 0; i < rays; i++) {
      const a = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.08;
      const spd = 3.5 + Math.random() * 7.8;
      particles.push({
        x: sh.x,
        y: sh.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        gravity: 0.12,
        drag: 0.965,
        w: 4.5,
        h: 4.5,
        rot: a,
        vRot: 0.1,
        tilt: 0,
        vTilt: 0.2,
        color: i % 3 === 0 ? '#FBBF24' : sh.color,
        alpha: 1,
        decay: 0.014 + Math.random() * 0.008,
        kind: i % 4 === 0 ? 'star' : 'spark'
      });
    }
  }

  function drawStar(cx, cy, r, rot, color, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.45, Math.sin(a + Math.PI / 4) * r * 0.45);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Update & draw shockwave rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * 0.16;
      rg.alpha -= 0.042;
      if (rg.alpha <= 0.01) {
        rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = rg.alpha;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Update & draw rising firework shells
    for (let i = shells.length - 1; i >= 0; i--) {
      const sh = shells[i];
      sh.trail.push({ x: sh.x, y: sh.y });
      if (sh.trail.length > 7) sh.trail.shift();
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.vy += 0.22;

      ctx.save();
      for (let t = 0; t < sh.trail.length; t++) {
        const pt = sh.trail[t];
        ctx.globalAlpha = ((t + 1) / sh.trail.length) * 0.55;
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (sh.y <= sh.targetY || sh.vy >= -1.2) {
        detonateShell(sh);
        shells.splice(i, 1);
      }
    }

    // Update & draw confetti ribbons & sparks
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx + Math.sin(p.tilt) * 0.45;
      p.y += p.vy;
      p.rot += p.vRot;
      p.tilt += p.vTilt;
      p.alpha -= p.decay;

      if (p.alpha <= 0.01 || p.y > window.innerHeight + 40) {
        particles.splice(i, 1);
        continue;
      }

      if (p.kind === 'star') {
        drawStar(p.x, p.y, p.w * 0.8, p.rot, p.color, p.alpha);
      } else if (p.kind === 'spark') {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 1.6, p.y - p.vy * 1.6);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt));
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    if (particles.length > 0 || rings.length > 0 || shells.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function burstFromElement(el, streak = 1) {
    ensureCanvas();
    const rect = el
      ? el.getBoundingClientRect()
      : { left: window.innerWidth / 2 - 40, top: window.innerHeight / 2, width: 80, height: 32 };
    const cx = rect.left + Math.min(rect.width * 0.35, 160);
    const cy = rect.top + rect.height * 0.5;

    if (prefersReducedMotion()) {
      rings.push({ x: cx, y: cy, r: 10, maxR: 54, alpha: 0.7, color: '#34D399' });
      startLoop();
      return;
    }

    // Primary option-origin confetti cannon
    const baseCount = streak >= 5 ? 72 : streak >= 3 ? 58 : 44;
    spawnBurst(cx, cy, baseCount, {
      spread: Math.PI * 0.95,
      baseAngle: -Math.PI * 0.5,
      speedMin: 5.5,
      speedMax: 13.8,
      ringColor: streak >= 5 ? '#FBBF24' : '#34D399'
    });

    // Combo >= 3: Dual showroom side-cannons
    if (streak === 3 || streak === 5 || (streak >= 10 && streak % 5 === 0)) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      spawnBurst(36, h - 28, 38, {
        baseAngle: -Math.PI * 0.32,
        spread: Math.PI * 0.34,
        speedMin: 10,
        speedMax: 18.5,
        gravity: 0.22,
        ringColor: '#38BDF8'
      });
      spawnBurst(w - 36, h - 28, 38, {
        baseAngle: -Math.PI * 0.68,
        spread: Math.PI * 0.34,
        speedMin: 10,
        speedMax: 18.5,
        gravity: 0.22,
        ringColor: '#FBBF24'
      });
    }

    // Combo >= 5: Aerial chrysanthemum firework shells
    if (streak === 5 || (streak >= 10 && streak % 5 === 0)) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      spawnAerialShell(w * 0.28, h * 0.24, '#38BDF8');
      spawnAerialShell(w * 0.72, h * 0.22, '#FBBF24');
      if (streak >= 10) {
        spawnAerialShell(w * 0.5, h * 0.18, '#FF3B30');
      }
    }

    startLoop();
  }

  function getComboMeta(streak) {
    if (streak >= 10) return { level: 'legend', label: `连对 ×${streak}`, tag: '首席车辆总工 · 满贯礼花' };
    if (streak >= 5) return { level: 'epic', label: `连对 ×${streak}`, tag: '火力全开 · 空中礼花弹解锁' };
    if (streak >= 3) return { level: 'hot', label: `连对 ×${streak}`, tag: '渐入佳境 · 双侧彩炮齐鸣' };
    if (streak === 2) return { level: 'warm', label: `连对 ×2`, tag: '手感升温 · 再对1题触发连击彩炮' };
    return { level: 'hit', label: '回答正确', tag: '精准命中考点' };
  }

  window.ConfettiFX = {
    burstFromElement,
    getComboMeta
  };
})();
