/**
 * STARK MARK-85 REPULSOR & MOLTEN GOLD FIREWORK ENGINE (60fps Canvas, Zero Dependencies)
 * - Fires molten titanium-gold sparks, candy-crimson armor shards & Arc-Reactor plasma cores
 *   with a J.A.R.V.I.S. concentric HUD reticle shockwave right from the answered option
 * - Upgrades to dual shoulder-pod cannons (Combo x3) & aerial chrysanthemum bursts (Combo x5/x10)
 */
(function () {
  const PALETTE = [
    '#FFE082', // Bright Champagne Gold
    '#F5B942', // Brushed Titanium Gold
    '#FF2A3C', // Mark-85 Hot-Rod Crimson
    '#E11D2E', // Stark Armor Red
    '#7CE8FF', // Arc-Reactor Ice Blue Plasma
    '#FFFDF7'  // Incandescent Core White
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
    const spread = opts.spread ?? Math.PI * 0.88;
    const baseAngle = opts.baseAngle ?? -Math.PI / 2;
    const speedMin = opts.speedMin ?? 6;
    const speedMax = opts.speedMax ?? 15;
    const gravity = opts.gravity ?? 0.24;

    // Concentric J.A.R.V.I.S. HUD reticle shockwave
    rings.push({
      x,
      y,
      r: 8,
      maxR: opts.ringRadius ?? 96,
      alpha: 0.88,
      rot: Math.random() * Math.PI,
      color: opts.ringColor || '#FFE082'
    });

    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const roll = Math.random();
      const kind = roll < 0.5 ? 'shard' : roll < 0.82 ? 'spark' : 'star';
      particles.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (opts.lift ?? 1.8),
        gravity,
        drag: kind === 'spark' ? 0.955 : 0.982,
        w: kind === 'shard' ? 8 + Math.random() * 6 : 4.5 + Math.random() * 3,
        h: kind === 'shard' ? 4 + Math.random() * 3.5 : 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 0.15 + Math.random() * 0.18,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        alpha: 1,
        decay: kind === 'spark' ? 0.017 + Math.random() * 0.011 : 0.009 + Math.random() * 0.007,
        kind
      });
    }
  }

  function spawnAerialShell(startX, targetY, color) {
    shells.push({
      x: startX,
      y: window.innerHeight - 16,
      vx: (Math.random() - 0.5) * 2.2,
      vy: -(12 + Math.random() * 3.5),
      targetY,
      color: color || '#FFE082',
      trail: []
    });
  }

  function detonateShell(sh) {
    rings.push({
      x: sh.x,
      y: sh.y,
      r: 8,
      maxR: 132,
      alpha: 0.92,
      rot: 0,
      color: sh.color
    });
    const rays = 52;
    for (let i = 0; i < rays; i++) {
      const a = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.07;
      const spd = 3.8 + Math.random() * 8.2;
      particles.push({
        x: sh.x,
        y: sh.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        gravity: 0.12,
        drag: 0.965,
        w: 4.8,
        h: 4.8,
        rot: a,
        vRot: 0.12,
        tilt: 0,
        vTilt: 0.2,
        color: i % 3 === 0 ? '#FFE082' : i % 5 === 0 ? '#7CE8FF' : sh.color,
        alpha: 1,
        decay: 0.013 + Math.random() * 0.008,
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
      ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.42, Math.sin(a + Math.PI / 4) * r * 0.42);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // J.A.R.V.I.S.Segmented HUD Reticle Shockwaves
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * 0.16;
      rg.rot += 0.04;
      rg.alpha -= 0.038;
      if (rg.alpha <= 0.01) {
        rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(rg.x, rg.y);
      ctx.rotate(rg.rot);
      ctx.globalAlpha = rg.alpha;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([14, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
      ctx.globalAlpha = rg.alpha * 0.6;
      ctx.beginPath();
      ctx.arc(0, 0, rg.r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Rising Repulsor Shells
    for (let i = shells.length - 1; i >= 0; i--) {
      const sh = shells[i];
      sh.trail.push({ x: sh.x, y: sh.y });
      if (sh.trail.length > 8) sh.trail.shift();
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.vy += 0.22;

      ctx.save();
      for (let t = 0; t < sh.trail.length; t++) {
        const pt = sh.trail[t];
        ctx.globalAlpha = ((t + 1) / sh.trail.length) * 0.65;
        ctx.fillStyle = '#F5B942';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#7CE8FF';
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (sh.y <= sh.targetY || sh.vy >= -1.2) {
        detonateShell(sh);
        shells.splice(i, 1);
      }
    }

    // Armor Shards & Molten Sparks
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
        drawStar(p.x, p.y, p.w * 0.85, p.rot, p.color, p.alpha);
      } else if (p.kind === 'spark') {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 1.8, p.y - p.vy * 1.8);
        ctx.stroke();
        ctx.restore();
      } else {
        // Angled parallelogram armor shard
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt));
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(-p.w / 2 + 2, -p.h / 2);
        ctx.lineTo(p.w / 2, -p.h / 2);
        ctx.lineTo(p.w / 2 - 2, p.h / 2);
        ctx.lineTo(-p.w / 2, p.h / 2);
        ctx.closePath();
        ctx.fill();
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
    const cx = rect.left + Math.min(rect.width * 0.35, 170);
    const cy = rect.top + rect.height * 0.5;

    if (prefersReducedMotion()) {
      rings.push({ x: cx, y: cy, r: 10, maxR: 58, alpha: 0.75, rot: 0, color: '#FFE082' });
      startLoop();
      return;
    }

    const baseCount = streak >= 5 ? 78 : streak >= 3 ? 62 : 48;
    spawnBurst(cx, cy, baseCount, {
      spread: Math.PI * 0.96,
      baseAngle: -Math.PI * 0.5,
      speedMin: 6,
      speedMax: 14.5,
      ringColor: streak >= 3 ? '#7CE8FF' : '#FFE082'
    });

    if (streak === 3 || streak === 5 || (streak >= 10 && streak % 5 === 0)) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      spawnBurst(36, h - 28, 42, {
        baseAngle: -Math.PI * 0.32,
        spread: Math.PI * 0.34,
        speedMin: 10.5,
        speedMax: 19,
        gravity: 0.22,
        ringColor: '#FF2A3C'
      });
      spawnBurst(w - 36, h - 28, 42, {
        baseAngle: -Math.PI * 0.68,
        spread: Math.PI * 0.34,
        speedMin: 10.5,
        speedMax: 19,
        gravity: 0.22,
        ringColor: '#FFE082'
      });
    }

    if (streak === 5 || (streak >= 10 && streak % 5 === 0)) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      spawnAerialShell(w * 0.28, h * 0.23, '#FFE082');
      spawnAerialShell(w * 0.72, h * 0.21, '#FF2A3C');
      if (streak >= 10) {
        spawnAerialShell(w * 0.5, h * 0.17, '#7CE8FF');
      }
    }

    startLoop();
  }

  function getComboMeta(streak) {
    if (streak >= 10) return { level: 'legend', label: `MK-85 COMBO ×${streak}`, tag: '斯塔克首席总工 · 方舟反应堆全功率礼花齐射' };
    if (streak >= 5) return { level: 'epic', label: `MK-85 COMBO ×${streak}`, tag: '掌心集束炮全开 · 空中红金礼花弹已解锁' };
    if (streak >= 3) return { level: 'hot', label: `MK-85 COMBO ×${streak}`, tag: '火力锁定 · 双肩微型彩炮齐鸣' };
    if (streak === 2) return { level: 'warm', label: `COMBO ×2`, tag: '反应堆充能中 · 再对 1 题触发双肩彩炮' };
    return { level: 'hit', label: 'TARGET HIT', tag: '精准命中核心考点' };
  }

  window.ConfettiFX = {
    burstFromElement,
    getComboMeta
  };
})();
