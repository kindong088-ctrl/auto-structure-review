/**
 * STARK INDUSTRIES MARK-85 — Helmet Cockpit Controller (v9)
 * - Zero UI Explanatory/Meta Fluff
 * - 5 Iconic Iron Man Systems:
 *     1. 0.65s Mark-85 Golden Faceplate Slam-Down Boot Ceremony (+ Replay Button)
 *     2. First-Person Curved Helmet Visor Peripheral HUD Frame
 *     3. Dynamic 10-Coil Charging Arc Reactor Core (Unibeam Overdrive at 100% / Combo >= 5)
 *     4. Repulsor Plasma Beam Strike + Web Audio Repulsor Turbine Charge & Armor Clank Celebration
 *     5. J.A.R.V.I.S. Micro-Reticle Tactical Cursor Follower
 */
(function () {
  'use strict';

  const KB = window.KNOWLEDGE_BASE;
  const QB = window.QUESTION_BANK || [];
  const CHAPTER_ORDER = KB.modules.flatMap((m) => m.ppts);
  // Note: Windows "Show animations in Windows = Off" forces prefers-reduced-motion: reduce in Edge/Chrome,
  // which previously suppressed explicit Iron Man animations. Keep animations active as requested.
  const REDUCED_MOTION = false;

  const state = {
    view: 'knowledge',
    chainId: KB.masterChains[0].id,
    chapterCode: '1-1',
    visitedChapters: new Set(['1-1']),
    quizSet: 'ALL',
    quizType: 'ALL',
    quizMode: 'card',
    shuffledIds: null,
    currentIdx: 0,
    answers: {},
    multiDraft: {},
    combo: 0,
    bestCombo: 0
  };

  try {
    const saved = JSON.parse(localStorage.getItem('szpu_auto_v3_state') || '{}');
    if (saved.chapterCode && KB.chapters[saved.chapterCode]) {
      state.chapterCode = saved.chapterCode;
      state.visitedChapters.add(saved.chapterCode);
    }
    if (Array.isArray(saved.visited)) {
      saved.visited.forEach((c) => state.visitedChapters.add(c));
    }
    if (saved.answers && typeof saved.answers === 'object') state.answers = saved.answers;
    if (typeof saved.bestCombo === 'number') state.bestCombo = saved.bestCombo;
  } catch (_) {}

  function persist() {
    try {
      localStorage.setItem(
        'szpu_auto_v3_state',
        JSON.stringify({
          chapterCode: state.chapterCode,
          visited: Array.from(state.visitedChapters),
          answers: state.answers,
          bestCombo: state.bestCombo
        })
      );
    } catch (_) {}
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRedText(str) {
    return esc(str).replace(/【([^】]+)】/g, '<span class="hl-red">$1</span>');
  }

  // =========================================================================
  // 1. 5.05s CINEMATIC 3D IRON MAN MARK-85 HELMET SUIT-UP & REAL FOLEY SYNC
  // =========================================================================
  let faceplateTl = null;
  let pendingUnlockCleanup = null;

  function clearUnlockListeners() {
    if (pendingUnlockCleanup) {
      pendingUnlockCleanup();
      pendingUnlockCleanup = null;
    }
  }

  function buildFaceplateTimeline(seekParam) {
    const bootEl = document.getElementById('faceplate-boot');
    const backdrop = document.getElementById('fp-backdrop');
    const shakeStage = document.getElementById('fp-shake-stage');
    const hudRings = document.getElementById('fp-hud-rings');
    const cadLines = bootEl ? bootEl.querySelectorAll('.cad-line') : [];
    const waveEndo = bootEl ? bootEl.querySelectorAll('.fp-wave-endo') : [];
    const waveCrimson = bootEl ? bootEl.querySelectorAll('.fp-wave-crimson') : [];
    const goldenMask = document.getElementById('fp-golden-mask');
    const goldSubs = bootEl ? bootEl.querySelectorAll('.fp-gold-sub') : [];
    const goldSeams = bootEl ? bootEl.querySelectorAll('.fp-gold-seam') : [];
    const unifiedSheen = document.getElementById('fp-unified-sheen');
    const eyeBezels = document.getElementById('fp-eye-bezels');
    const eyes = document.getElementById('fp-eyes');
    const chestArc = document.getElementById('fp-chest-arc');
    const anamorphic = document.getElementById('fp-anamorphic');
    const shockRing = document.getElementById('fp-shock-ring');
    const sparks = document.getElementById('fp-sparks');
    const exitTop = document.getElementById('fp-exit-top');
    const exitBot = document.getElementById('fp-exit-bottom');
    const exitLeft = document.getElementById('fp-exit-left');
    const exitRight = document.getElementById('fp-exit-right');
    const unlockBtn = document.getElementById('fp-reactor-unlock');

    const g = window.gsap;
    const tl = g.timeline({
      paused: true,
      onComplete: () => {
        if (seekParam === null) {
          bootEl.hidden = true;
          bootEl.classList.remove('is-gated');
          if (unlockBtn) unlockBtn.hidden = true;
          document.documentElement.classList.remove('boot-lock');
          faceplateTl = null;
        }
      }
    });

    // Reset all stages, rails, CAD paths, and sub-assemblies
    tl.set(backdrop, { autoAlpha: 1 })
      .set(shakeStage, { x: 0, y: 0 })
      .set(hudRings, { autoAlpha: 0.35, rotation: -18, svgOrigin: '720 405' })
      .set([exitTop, exitBot, exitLeft, exitRight], { x: 0, y: 0, autoAlpha: 1 })
      .set(cadLines, { strokeDashoffset: 1, autoAlpha: 1 })
      .set(goldenMask, { y: -96, scale: 1.15, svgOrigin: '720 385', autoAlpha: 1 })
      .set(goldSeams, { strokeOpacity: 0.9, strokeWidth: 1.6 })
      .set(unifiedSheen, { autoAlpha: 0 })
      .set(eyeBezels, { autoAlpha: 0 })
      .set(eyes, { autoAlpha: 0.05 })
      .set(chestArc, { autoAlpha: 0.08 })
      .set(anamorphic, { autoAlpha: 0, scaleX: 0.06, scaleY: 1, svgOrigin: '720 366' })
      .set(shockRing, { autoAlpha: 0, attr: { r: 44, 'stroke-width': 14 } })
      .set(sparks, { autoAlpha: 0, scale: 0.72, svgOrigin: '720 395' });

    waveEndo.forEach((p) => {
      tl.set(p, {
        x: Number(p.dataset.fx || 0),
        y: Number(p.dataset.fy || 0),
        rotation: Number(p.dataset.fr || 0),
        svgOrigin: '720 430',
        autoAlpha: 0
      });
    });

    waveCrimson.forEach((p) => {
      tl.set(p, {
        x: Number(p.dataset.fx || 0),
        y: Number(p.dataset.fy || 0),
        rotation: Number(p.dataset.fr || 0),
        svgOrigin: '720 420',
        autoAlpha: 0
      });
    });

    goldSubs.forEach((p) => {
      tl.set(p, {
        x: Number(p.dataset.gx || 0),
        y: Number(p.dataset.gy || 0),
        rotation: Number(p.dataset.gr || 0),
        svgOrigin: '720 420',
        autoAlpha: 0
      });
    });

    // Ambient HUD ring counter-rotation across the 5.05s sequence
    tl.to(hudRings, { rotation: 24, duration: 5.0, ease: 'none' }, 0);

    // PHASE 1 (0.00s -> 1.42s): 94 Glowing J.A.R.V.I.S. Laser CAD Blueprint Curves Draw-On
    tl.to(
      cadLines,
      {
        strokeDashoffset: 0,
        duration: 0.88,
        stagger: { amount: 0.54, from: 'center' },
        ease: 'power2.inOut'
      },
      0
    );

    // PHASE 2A (1.32s -> 1.88s): Internal Gunmetal Endoskeleton, Servo Gears, Neck & Gantry Arms Lock
    tl.to(waveEndo, { autoAlpha: 1, duration: 0.12, ease: 'none' }, 1.32);
    tl.to(
      waveEndo,
      {
        x: 0,
        y: 0,
        rotation: 0,
        duration: 0.52,
        stagger: { amount: 0.12, from: 'center' },
        ease: 'back.out(1.15)'
      },
      1.32
    );

    // PHASE 2B (1.88s -> 2.58s): Crimson Cranium Dome, Ear Pods, Jaw Cowls, Chin Cup & Mark-85 Shoulders Clamp In
    tl.to(waveCrimson, { autoAlpha: 1, duration: 0.10, ease: 'none' }, 1.88);
    tl.to(
      waveCrimson,
      {
        x: 0,
        y: 0,
        rotation: 0,
        duration: 0.56,
        stagger: { amount: 0.16, from: 'edges' },
        ease: 'power3.out'
      },
      1.88
    );

    // PHASE 2C (2.26s -> 2.82s): 6 Golden Faceplate Sub-Plates Assemble Above Face & Weld Seamless
    tl.to(goldSubs, { autoAlpha: 1, duration: 0.10, ease: 'none' }, 2.26);
    tl.to(
      goldSubs,
      {
        x: 0,
        y: 0,
        rotation: 0,
        duration: 0.48,
        stagger: { amount: 0.10, from: 'edges' },
        ease: 'power3.out'
      },
      2.26
    );
    tl.to(eyeBezels, { autoAlpha: 1, duration: 0.16 }, 2.66)
      .to(goldSeams, { strokeOpacity: 0, strokeWidth: 0, duration: 0.18 }, 2.68)
      .to(unifiedSheen, { autoAlpha: 1, duration: 0.18 }, 2.68);

    // PHASE 3 (2.84s -> 3.05s): ICONIC GOLDEN FACEPLATE SLAM-DOWN ("砰——哐咔！！咔哒！")
    tl.to(
      goldenMask,
      {
        y: 0,
        scale: 1,
        duration: 0.21,
        ease: 'power4.in'
      },
      2.84
    );

    // Heavy Impact Camera Shake + Golden Shockwave Ring + 32 Radial Seam Sparks at t = 3.05s
    tl.to(shakeStage, { x: -18, y: 14, duration: 0.038, ease: 'power2.out' }, 3.05)
      .to(shakeStage, { x: 15, y: -11, duration: 0.042, ease: 'none' }, 3.088)
      .to(shakeStage, { x: -10, y: 8, duration: 0.042, ease: 'none' }, 3.13)
      .to(shakeStage, { x: 6, y: -5, duration: 0.045, ease: 'none' }, 3.172)
      .to(shakeStage, { x: 0, y: 0, duration: 0.065, ease: 'power2.out' }, 3.217)
      .to(shockRing, { autoAlpha: 0.96, duration: 0.03 }, 3.05)
      .to(
        shockRing,
        {
          autoAlpha: 0,
          attr: { r: 820, 'stroke-width': 1.2 },
          duration: 0.48,
          ease: 'power2.out'
        },
        3.08
      )
      .to(sparks, { autoAlpha: 1, duration: 0.025 }, 3.05)
      .to(sparks, { autoAlpha: 0, scale: 1.42, duration: 0.42, ease: 'power3.out' }, 3.075)
      .to(cadLines, { autoAlpha: 0.16, duration: 0.28 }, 3.06);

    // PHASE 4 (3.30s -> 4.35s): High-Voltage Arc Optic & Chest Reactor Ignition + 1.0s Hero Hold
    tl.to([eyes, chestArc], { autoAlpha: 1, duration: 0.22, ease: 'power3.out' }, 3.30)
      .to(anamorphic, { autoAlpha: 1, scaleX: 1, duration: 0.28, ease: 'expo.out' }, 3.38);

    // PHASE 5 (4.35s -> 5.05s): Hydraulic Armor Decompression & 4-Way Mechanical Hangar Parting
    tl.to(anamorphic, { autoAlpha: 0, scaleY: 0.15, duration: 0.18, ease: 'power2.in' }, 4.34)
      .to([cadLines, hudRings], { autoAlpha: 0, duration: 0.18 }, 4.34)
      .to(goldenMask, { y: -110, duration: 0.34, ease: 'power2.inOut' }, 4.35)
      .to(exitTop, { y: -820, duration: 0.62, ease: 'power3.inOut' }, 4.38)
      .to(exitBot, { y: 360, duration: 0.62, ease: 'power3.inOut' }, 4.38)
      .to(exitLeft, { x: -640, duration: 0.62, ease: 'power3.inOut' }, 4.40)
      .to(exitRight, { x: 640, duration: 0.62, ease: 'power3.inOut' }, 4.40)
      .to(backdrop, { autoAlpha: 0, duration: 0.46, ease: 'power2.inOut' }, 4.58);

    return tl;
  }

  function playFaceplateBoot(fromGesture) {
    const bootEl = document.getElementById('faceplate-boot');
    const unlockBtn = document.getElementById('fp-reactor-unlock');
    if (!bootEl || !window.gsap) {
      if (bootEl) bootEl.hidden = true;
      return;
    }

    clearUnlockListeners();
    if (faceplateTl) {
      faceplateTl.kill();
      faceplateTl = null;
    }
    if (window.StarkAudio) {
      window.StarkAudio.stopBootAudio();
    }

    const seekParam = new URLSearchParams(window.location.search).get('bootT');
    bootEl.hidden = false;
    bootEl.classList.remove('is-gated');
    if (unlockBtn) unlockBtn.hidden = true;
    document.documentElement.classList.add('boot-lock');

    faceplateTl = buildFaceplateTimeline(seekParam);

    // 1. Deterministic Frame-Freeze Mode (?bootT=N) for Keyframe Visual QA
    if (seekParam !== null && !Number.isNaN(parseFloat(seekParam))) {
      faceplateTl.pause(parseFloat(seekParam));
      return;
    }

    // 2. Direct User Gesture (Replay Button / Reactor Unlock Click): Guaranteed 100% Real Audio!
    if (fromGesture && window.StarkAudio) {
      window.StarkAudio.playMechaAssemblyFromGesture(() => {
        if (faceplateTl) faceplateTl.play(0);
      });
      return;
    }

    // 3. Initial Page Load / F5 Refresh: Try Unmuted Autoplay First!
    if (window.StarkAudio) {
      window.StarkAudio.tryPlayMechaBoot().then((playedWithSound) => {
        if (!faceplateTl) return;
        if (playedWithSound) {
          // Browser allowed unmuted autoplay (or user muted via icon): run full 5.05s in lockstep!
          faceplateTl.play(0);
        } else {
          // Browser blocked fresh-F5 unmuted audio: sketch glowing CAD blueprint to 0.92s & hold on
          // pulsing Arc Reactor Ignition Core so 1 click anywhere unleashes 100% full audio + 5s assembly!
          bootEl.classList.add('is-gated');
          if (unlockBtn) unlockBtn.hidden = false;
          faceplateTl.tweenFromTo(0, 0.92);

          const igniteWithSound = (ev) => {
            if (ev && ev.type === 'keydown' && ev.key === 'Tab') return;
            clearUnlockListeners();
            playFaceplateBoot(true);
          };
          window.addEventListener('pointerdown', igniteWithSound, { capture: true, once: true });
          window.addEventListener('keydown', igniteWithSound, { capture: true, once: true });
          pendingUnlockCleanup = () => {
            window.removeEventListener('pointerdown', igniteWithSound, { capture: true });
            window.removeEventListener('keydown', igniteWithSound, { capture: true });
          };
        }
      });
    } else {
      faceplateTl.play(0);
    }
  }

  // =========================================================================
  // 2. DYNAMIC 10-COIL ARC REACTOR CHARGING ENGINE
  // =========================================================================
  function updateArcReactorCharge() {
    const reactorEl = document.getElementById('stark-reactor-core');
    const pctEl = document.getElementById('reactor-pct');
    const coils = document.querySelectorAll('#reactor-coils .r-coil');
    if (!reactorEl || !pctEl || !coils.length) return;

    let litCoils;
    let overdrive = false;

    if (state.view === 'quiz') {
      if (state.combo >= 5) {
        litCoils = 10;
        overdrive = true;
      } else if (state.combo > 0) {
        litCoils = Math.min(10, 2 + state.combo * 2);
      } else {
        const answeredCnt = Object.keys(state.answers).length;
        litCoils = Math.max(2, Math.min(10, Math.ceil((answeredCnt / Math.max(1, QB.length)) * 10) + 2));
      }
    } else {
      const ratio = state.visitedChapters.size / CHAPTER_ORDER.length;
      litCoils = Math.max(3, Math.min(10, Math.round(ratio * 10) + 2));
      overdrive = litCoils >= 10;
    }

    coils.forEach((c, idx) => {
      c.classList.toggle('is-lit', idx < litCoils);
    });
    reactorEl.classList.toggle('is-overdrive', overdrive);
    pctEl.textContent = overdrive ? 'MAX' : `${litCoils * 10}%`;
  }

  // =========================================================================
  // 3. J.A.R.V.I.S. TACTICAL RETICLE CURSOR FOLLOWER & AUDIO TOGGLE
  // =========================================================================
  function initHudExtras() {
    const cur = document.getElementById('jarvis-cursor');
    const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (cur && finePointer && !REDUCED_MOTION) {
      document.addEventListener(
        'pointermove',
        (e) => {
          const inTacticalZone = Boolean(
            e.target && e.target.closest && e.target.closest('#stark-3d-stage, .sim-card, #view-quiz')
          );
          cur.classList.toggle('is-visible', inTacticalZone);
          if (!inTacticalZone) return;
          cur.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
          const onTarget = Boolean(
            e.target.closest('button, input, select, .diag-card, .jarvis-dock')
          );
          cur.classList.toggle('is-locked', onTarget);
        },
        { passive: true }
      );
    }

    // Faceplate replay triggers
    document.getElementById('btn-visor-slam')?.addEventListener('click', () => playFaceplateBoot(true));
    document.getElementById('stark-reactor-core')?.addEventListener('click', () => playFaceplateBoot(true));

    // Audio Mute / Unmute Toggle
    const audioBtn = document.getElementById('btn-audio-toggle');
    const audioSvg = document.getElementById('audio-icon-svg');
    function syncAudioIcon() {
      if (!audioBtn || !audioSvg || !window.StarkAudio) return;
      const m = window.StarkAudio.isMuted();
      audioBtn.classList.toggle('is-muted', m);
      audioSvg.innerHTML = m
        ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>'
        : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"/>';
    }
    syncAudioIcon();
    audioBtn?.addEventListener('click', () => {
      if (window.StarkAudio) {
        window.StarkAudio.toggleMute();
        syncAudioIcon();
      }
    });
  }

  // =========================================================================
  // J.A.R.V.I.S. KINETIC CHARACTER SCRAMBLE DECODER + GSAP MECHA CHOREOGRAPHY
  // =========================================================================
  const HUD_GLYPHS = '⬡◈01ΔΣΩX79⚡';
  const activeTimers = new WeakMap();

  function scrambleDecodeText(el, finalText, durationMs = 300) {
    if (!el || !finalText) return;
    el.setAttribute('aria-label', finalText);
    if (REDUCED_MOTION) {
      el.textContent = finalText;
      return;
    }
    const prev = activeTimers.get(el);
    if (prev) cancelAnimationFrame(prev);

    const chars = Array.from(finalText);
    const start = performance.now();

    function frame(now) {
      const p = Math.min(1, (now - start) / durationMs);
      const lockedCount = Math.floor(p * chars.length);
      let buf = '';
      for (let i = 0; i < chars.length; i++) {
        if (chars[i] === ' ' || i < lockedCount) {
          buf += chars[i];
        } else {
          buf += HUD_GLYPHS[(i + Math.floor(now / 28)) % HUD_GLYPHS.length];
        }
      }
      el.textContent = buf;
      if (p < 1) {
        activeTimers.set(el, requestAnimationFrame(frame));
      } else {
        el.textContent = finalText;
      }
    }
    activeTimers.set(el, requestAnimationFrame(frame));
  }

  function playMechaStageChoreography(rootEl) {
    if (!rootEl || REDUCED_MOTION || !window.gsap) return;
    const g = window.gsap;

    const scanbar = document.getElementById('mecha-scanbar');
    if (scanbar) {
      g.killTweensOf(scanbar);
      g.fromTo(
        scanbar,
        { y: 64, autoAlpha: 0.95 },
        { y: Math.min(window.innerHeight, 680), autoAlpha: 0, duration: 0.45, ease: 'power2.out' }
      );
    }

    const panels = rootEl.querySelectorAll(
      '.stage-header, .mentor-box, .red-card, .sim-card, .formula-card, .k-block, .q-card'
    );
    if (panels.length) {
      const subset = Array.from(panels).slice(0, 10);
      g.killTweensOf(subset);
      g.fromTo(
        subset,
        { y: 12, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.3,
          stagger: 0.025,
          ease: 'power3.out',
          clearProps: 'transform,visibility,opacity'
        }
      );
    }
  }

  let activeVT = null;
  function runTransition(updateFn, focusEl) {
    if (document.startViewTransition && !REDUCED_MOTION) {
      if (activeVT && typeof activeVT.skipTransition === 'function') {
        try {
          activeVT.skipTransition();
        } catch (_) {}
      }
      const vt = document.startViewTransition(() => {
        updateFn();
      });
      activeVT = vt;
      vt.finished.finally(() => {
        if (activeVT === vt) activeVT = null;
        if (focusEl && !focusEl.hidden) focusEl.focus({ preventScroll: true });
      });
    } else {
      updateFn();
      if (focusEl && !focusEl.hidden) focusEl.focus({ preventScroll: true });
    }
  }

  // =========================================================================
  // OFFLINE TEXTBOOK MATH RENDERER
  // =========================================================================
  const LATEX_SYMBOLS = {
    '\\varepsilon': 'ε',
    '\\varphi': 'φ',
    '\\alpha': 'α',
    '\\beta': 'β',
    '\\gamma': 'γ',
    '\\delta': 'δ',
    '\\theta': 'θ',
    '\\lambda': 'λ',
    '\\eta': 'η',
    '\\omega': 'ω',
    '\\rho': 'ρ',
    '\\mu': 'μ',
    '\\sum': '∑',
    '\\cdot': '·',
    '\\times': '×',
    '\\le': '≤',
    '\\ge': '≥',
    '\\circ': '°',
    '\\%': '%',
    '\\lg': 'lg'
  };

  function readBraced(s, idx) {
    if (s[idx] !== '{') return { content: s[idx] || '', next: idx + 1 };
    let depth = 0;
    let i = idx;
    for (; i < s.length; i++) {
      if (s[i] === '{') depth++;
      else if (s[i] === '}') {
        depth--;
        if (depth === 0) {
          return { content: s.slice(idx + 1, i), next: i + 1 };
        }
      }
    }
    return { content: s.slice(idx + 1), next: s.length };
  }

  function parseLatex(src) {
    let out = '';
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (ch === '\\') {
        if (src[i + 1] === ' ') {
          out += '&nbsp;';
          i += 2;
          continue;
        }
        if (src[i + 1] === '%') {
          out += '%';
          i += 2;
          continue;
        }
        const m = src.slice(i).match(/^\\[a-zA-Z]+/);
        if (!m) {
          out += esc(src[i + 1] || '');
          i += 2;
          continue;
        }
        const cmd = m[0];
        i += cmd.length;
        while (src[i] === ' ' && (cmd === '\\frac' || cmd === '\\text' || cmd === '\\sqrt' || cmd === '\\underbrace')) i++;

        if (cmd === '\\frac') {
          const num = readBraced(src, i);
          const den = readBraced(src, num.next);
          i = den.next;
          out += `<span class="m-frac"><span class="m-num">${parseLatex(num.content)}</span><span class="m-den">${parseLatex(den.content)}</span></span>`;
        } else if (cmd === '\\sqrt') {
          const rad = readBraced(src, i);
          i = rad.next;
          out += `<span class="m-sqrt"><span class="m-rad">√</span><span class="m-radicand">${parseLatex(rad.content)}</span></span>`;
        } else if (cmd === '\\text') {
          const txt = readBraced(src, i);
          i = txt.next;
          out += `<span class="m-txt">${esc(txt.content)}</span>`;
        } else if (cmd === '\\underbrace') {
          const top = readBraced(src, i);
          let nextIdx = top.next;
          while (src[nextIdx] === ' ') nextIdx++;
          let botHtml = '';
          if (src[nextIdx] === '_') {
            const bot = readBraced(src, nextIdx + 1);
            botHtml = parseLatex(bot.content);
            nextIdx = bot.next;
          }
          i = nextIdx;
          out += `<span class="m-ubrace"><span class="m-ub-top">${parseLatex(top.content)}</span><span class="m-ub-bot">${botHtml}</span></span>`;
        } else if (cmd === '\\quad') {
          out += '<span class="m-sep"></span>';
        } else if (cmd === '\\Big' || cmd === '\\left' || cmd === '\\right') {
          // Delimiter follows
        } else if (LATEX_SYMBOLS[cmd]) {
          out += LATEX_SYMBOLS[cmd];
        } else {
          out += esc(cmd.slice(1));
        }
      } else if (ch === '_') {
        const sub = readBraced(src, i + 1);
        i = sub.next;
        out += `<sub>${parseLatex(sub.content)}</sub>`;
      } else if (ch === '^') {
        if (src.slice(i + 1).startsWith('\\circ')) {
          out += '°';
          i += 6;
        } else {
          const sup = readBraced(src, i + 1);
          i = sup.next;
          out += `<sup>${parseLatex(sup.content)}</sup>`;
        }
      } else if (ch === '{' || ch === '}') {
        i++;
      } else {
        out += esc(ch);
        i++;
      }
    }
    return out;
  }

  function renderMathHTML(latex) {
    return `<div class="math-expr">${parseLatex(latex)}</div>`;
  }

  // =========================================================================
  // VIEW SWITCHING
  // =========================================================================
  const tabKnowledge = document.getElementById('tab-knowledge');
  const tabQuiz = document.getElementById('tab-quiz');
  const viewKnowledge = document.getElementById('view-knowledge');
  const viewQuiz = document.getElementById('view-quiz');
  const searchBox = document.getElementById('knowledge-search-box');
  const quizHudPill = document.getElementById('quiz-hud-pill');

  function switchView(targetView, opts = {}) {
    const apply = () => {
      state.view = targetView;
      const isK = targetView === 'knowledge';
      tabKnowledge.classList.toggle('active', isK);
      tabQuiz.classList.toggle('active', !isK);
      viewKnowledge.hidden = !isK;
      viewQuiz.hidden = isK;
      searchBox.hidden = !isK;
      quizHudPill.hidden = isK;

      if (isK) {
        if (opts.chapterCode) {
          state.chapterCode = opts.chapterCode;
          state.visitedChapters.add(opts.chapterCode);
          persist();
          renderSidebar();
          renderChapterStage();
        }
        updateArcReactorCharge();
        playMechaStageChoreography(document.getElementById('chapter-stage'));
      } else {
        if (opts.quizSet !== undefined) {
          state.quizSet = opts.quizSet;
          state.quizType = 'ALL';
          state.shuffledIds = null;
          state.currentIdx = 0;
          document.getElementById('quiz-set-select').value = state.quizSet;
          document
            .querySelectorAll('[data-qtype]')
            .forEach((x) => x.classList.toggle('active', x.dataset.qtype === 'ALL'));
        }
        updateArcReactorCharge();
        renderQuizAll();
        playMechaStageChoreography(document.getElementById('quiz-arena'));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    runTransition(apply, targetView === 'knowledge' ? viewKnowledge : viewQuiz);
  }

  tabKnowledge.addEventListener('click', () => switchView('knowledge'));
  tabQuiz.addEventListener('click', () => switchView('quiz'));

  // =========================================================================
  // PART 1: CHAINS, HEXAGONAL SUIT-POD ARMORY & COCKPIT LECTURE STAGE
  // =========================================================================
  function renderChains() {
    const tabsEl = document.getElementById('chain-tabs');
    const leadEl = document.getElementById('chain-lead');
    const nodesEl = document.getElementById('chain-nodes');
    const activeChain = KB.masterChains.find((c) => c.id === state.chainId) || KB.masterChains[0];

    tabsEl.innerHTML = KB.masterChains
      .map(
        (c) => `
      <button type="button" role="tab" aria-selected="${c.id === activeChain.id}"
              class="chain-tab ${c.id === activeChain.id ? 'active' : ''}" data-cid="${c.id}">
        ${esc(c.name)}
      </button>`
      )
      .join('');

    leadEl.textContent = activeChain.lead;

    nodesEl.innerHTML = activeChain.nodes
      .map(
        (n) => `
      <button type="button" class="chain-node" data-goto="${n.goto}">
        <div class="chain-node-head">
          <span class="chain-stage-pill">◈ ${esc(n.stage)}</span>
          <span class="chain-goto-tag">MK-${esc(n.goto)}</span>
        </div>
        <div class="chain-node-title">${esc(n.title)}</div>
        <div class="chain-compare-line"><strong>燃油：</strong>${esc(n.ice)}</div>
        <div class="chain-compare-line"><strong>新能源：</strong>${esc(n.nev)}</div>
      </button>`
      )
      .join('');

    tabsEl.querySelectorAll('[data-cid]').forEach((b) =>
      b.addEventListener('click', () => {
        state.chainId = b.dataset.cid;
        renderChains();
      })
    );
    nodesEl.querySelectorAll('[data-goto]').forEach((b) =>
      b.addEventListener('click', () => selectChapter(b.dataset.goto, true))
    );
  }

  function renderSidebar() {
    const listEl = document.getElementById('chapter-nav-list');
    const mobSel = document.getElementById('mobile-chapter-select');

    listEl.innerHTML = KB.modules
      .map(
        (m, mIdx) => `
      <div class="mod-group">
        <p class="mod-group-title">BAY 0${mIdx + 1} // ${esc(m.name)}</p>
        ${m.ppts
          .map((code) => {
            const ch = KB.chapters[code];
            return `
          <button type="button" class="chap-btn ${code === state.chapterCode ? 'active' : ''}" data-code="${code}">
            <svg class="hex-pod-svg" viewBox="0 0 42 36" aria-hidden="true">
              <polygon class="hex-pod-poly" points="10,2 32,2 40,18 32,34 10,34 2,18" />
              <text x="21" y="22" text-anchor="middle" class="hex-pod-txt">${esc(code)}</text>
            </svg>
            <span>${esc(ch.title)}</span>
          </button>`;
          })
          .join('')}
      </div>`
      )
      .join('');

    mobSel.innerHTML = CHAPTER_ORDER.map((code) => {
      const ch = KB.chapters[code];
      return `<option value="${code}" ${code === state.chapterCode ? 'selected' : ''}>MK-${esc(code)} · ${esc(ch.title)}</option>`;
    }).join('');

    listEl.querySelectorAll('[data-code]').forEach((b) =>
      b.addEventListener('click', () => selectChapter(b.dataset.code, false))
    );
    mobSel.onchange = () => selectChapter(mobSel.value, false);
  }

  function selectChapter(code, scrollToStage) {
    if (!KB.chapters[code]) return;
    const stageEl = document.getElementById('chapter-stage');
    state.chapterCode = code;
    state.visitedChapters.add(code);
    persist();
    updateArcReactorCharge();
    renderSidebar();
    renderChapterStage();
    playMechaStageChoreography(stageEl);
    stageEl.focus({ preventScroll: true });
    if (scrollToStage) {
      stageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderDiagramsHTML(diagrams) {
    if (!diagrams || !diagrams.length) return '';
    return `
      <div class="diags-grid">
        ${diagrams
          .map(
            (d) => `
          <figure class="diag-card" tabindex="0" role="button" data-zoom-src="${esc(d.src)}" data-zoom-cap="${esc(d.caption)}" aria-label="${esc(d.caption)}">
            <div class="diag-plate">
              <img src="${esc(d.src)}" alt="${esc(d.caption)}" loading="lazy" width="${d.width}" height="${d.height}" />
            </div>
            <figcaption class="diag-cap">
              <span>${esc(d.caption)}</span>
            </figcaption>
          </figure>`
          )
          .join('')}
      </div>
    `;
  }

  function renderFormulasHTML(formulas) {
    if (!formulas || !formulas.length) return '';
    return `
      <h3 class="sec-heading"><span class="sec-dot"></span>核心公式</h3>
      <div class="formulas-stack">
        ${formulas
          .map(
            (f) => `
          <div class="formula-card">
            <div class="formula-head">
              <h4 class="formula-name">${esc(f.name)}</h4>
            </div>
            <p class="formula-desc">${esc(f.desc)}</p>
            <div class="formula-eq-box">
              ${renderMathHTML(f.latex)}
            </div>
            <div class="vars-grid">
              ${f.vars
                .map(
                  (v) => `
                <div class="var-item">
                  <div class="var-left">
                    <span class="var-sym">${esc(v.sym)}</span>
                    <span class="var-mean">${formatRedText(v.mean)}</span>
                  </div>
                  <span class="var-unit">${esc(v.unit)}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  function renderChapterStage() {
    const stageEl = document.getElementById('chapter-stage');
    const ch = KB.chapters[state.chapterCode];
    const idx = CHAPTER_ORDER.indexOf(ch.code);
    const prevCode = idx > 0 ? CHAPTER_ORDER[idx - 1] : null;
    const nextCode = idx < CHAPTER_ORDER.length - 1 ? CHAPTER_ORDER[idx + 1] : null;

    stageEl.innerHTML = `
      <span class="hud-corner tl" aria-hidden="true"></span>
      <span class="hud-corner tr" aria-hidden="true"></span>
      <span class="hud-corner bl" aria-hidden="true"></span>
      <span class="hud-corner br" aria-hidden="true"></span>

      <header class="stage-header" data-watermark="MK // ${esc(ch.code)}">
        <div class="stage-title-row">
          <span class="stage-code-pill" id="stage-code-decode">MK-${esc(ch.code)}</span>
          <h1 class="stage-title" id="stage-title-decode">${esc(ch.title)}</h1>
        </div>
        <button type="button" class="stage-practice-btn" data-practice-set="${esc(ch.quizSet)}">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="10" cy="10" r="7.2" />
            <circle cx="10" cy="10" r="2.2" fill="currentColor" />
          </svg>
          <span>本讲真题</span>
        </button>
      </header>

      <div class="mentor-box">
        <span class="mentor-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 2.5a5.5 5.5 0 0 1 3.5 9.7c-.6.5-1 1.2-1 2v.8h-5v-.8c0-.8-.4-1.5-1-2A5.5 5.5 0 0 1 10 2.5Z" />
            <path d="M8 17.5h4" />
          </svg>
        </span>
        <div class="mentor-body">
          <span class="mentor-tag">导学</span>${esc(ch.mentorIntro)}
        </div>
      </div>

      <h3 class="sec-heading"><span class="sec-dot is-red"></span>标红重点</h3>
      <div class="reds-grid">
        ${ch.reds
          .map(
            (r) => `
          <div class="red-card">
            <div class="red-card-title">
              <svg width="13" height="13" viewBox="0 0 20 20" fill="#FFE38E" aria-hidden="true">
                <polygon points="10,2 18,10 10,18 2,10" />
              </svg>
              <span>${esc(r.label)}</span>
            </div>
            <p class="red-card-val">${formatRedText(r.val)}</p>
          </div>`
          )
          .join('')}
      </div>

      <div id="chapter-sim-container" class="chapter-sim-mount"></div>

      ${renderFormulasHTML(ch.formulas)}

      ${ch.blocks
        .map(
          (b) => `
        <section class="k-block">
          <h3 class="k-block-title">${esc(b.title)}</h3>
          ${
            b.mentorPitfall
              ? `
            <div class="mentor-box is-pitfall">
              <span class="mentor-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10 3.2L2.6 16.2h14.8L10 3.2Z" />
                  <path d="M10 8.2v3.8M10 14.3h.01" />
                </svg>
              </span>
              <div class="mentor-body">
                <span class="mentor-tag">避坑</span>${formatRedText(b.mentorPitfall)}
              </div>
            </div>`
              : ''
          }

          ${
            b.type === 'flow'
              ? `
            <div class="flow-grid">
              ${b.steps
                .map(
                  (s) => `
                <div class="flow-step ${s.red ? 'is-red' : ''}">
                  <span class="flow-k">${esc(s.k)}</span>
                  <div class="flow-t">${esc(s.t)}</div>
                  <p class="flow-d">${formatRedText(s.d)}</p>
                </div>`
                )
                .join('')}
            </div>`
              : `
            <div class="compare-grid">
              ${b.cols
                .map(
                  (col) => `
                <div class="compare-col">
                  <div class="compare-head">
                    <h4 class="compare-h">${esc(col.h)}</h4>
                    <span class="compare-badge">${esc(col.badge)}</span>
                  </div>
                  <ul class="compare-list">
                    ${col.items.map((it) => `<li>${formatRedText(it)}</li>`).join('')}
                  </ul>
                </div>`
                )
                .join('')}
            </div>`
          }

          ${renderDiagramsHTML(b.diagrams)}
        </section>`
        )
        .join('')}

      <div class="mentor-box is-next">
        <span class="mentor-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 10h12M11.5 5.5L16 10l-4.5 4.5" />
          </svg>
        </span>
        <div class="mentor-body">
          <span class="mentor-tag">衔接</span>${esc(ch.mentorNext)}
        </div>
      </div>

      <footer class="stage-footer-nav">
        <button type="button" class="nav-step-btn" ${prevCode ? `data-nav="${prevCode}"` : 'disabled'}>
          ◂ ${prevCode ? `${esc(prevCode)} ${esc(KB.chapters[prevCode].title)}` : '已是首讲'}
        </button>
        <button type="button" class="stage-practice-btn" data-practice-set="${esc(ch.quizSet)}">
          本讲真题 ▸
        </button>
        <button type="button" class="nav-step-btn" ${nextCode ? `data-nav="${nextCode}"` : 'disabled'}>
          ${nextCode ? `${esc(nextCode)} ${esc(KB.chapters[nextCode].title)}` : '已是末讲'} ▸
        </button>
      </footer>
    `;

    scrambleDecodeText(document.getElementById('stage-code-decode'), `MK-${ch.code}`, 240);
    scrambleDecodeText(document.getElementById('stage-title-decode'), ch.title, 340);

    if (window.AutoAnimations && ch.simId) {
      window.AutoAnimations.mountChapterSim(
        ch.simId,
        document.getElementById('chapter-sim-container')
      );
    }

    stageEl.querySelectorAll('[data-zoom-src]').forEach((card) => {
      const open = () => openLightbox(card.dataset.zoomSrc, card.dataset.zoomCap);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    stageEl.querySelectorAll('[data-nav]').forEach((btn) =>
      btn.addEventListener('click', () => selectChapter(btn.dataset.nav, true))
    );

    stageEl.querySelectorAll('[data-practice-set]').forEach((btn) =>
      btn.addEventListener('click', () =>
        switchView('quiz', { quizSet: btn.dataset.practiceSet })
      )
    );
  }

  // =========================================================================
  // GLOBAL KNOWLEDGE SEARCH
  // =========================================================================
  function initSearch() {
    const input = document.getElementById('global-search');
    const dd = document.getElementById('search-dropdown');

    document.addEventListener('keydown', (e) => {
      if (
        e.key === '/' &&
        state.view === 'knowledge' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        input.focus();
      }
    });

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        dd.hidden = true;
        return;
      }
      const hits = [];
      for (const code of CHAPTER_ORDER) {
        const ch = KB.chapters[code];
        const pool = [
          ch.title,
          ch.mentorIntro,
          ...ch.reds.map((r) => `${r.label}：${r.val}`),
          ...ch.formulas.map((f) => `${f.name} ${f.vars.map((v) => v.sym + v.mean).join(' ')}`),
          ...ch.blocks.flatMap((b) => [
            b.title,
            b.mentorPitfall || '',
            ...(b.steps ? b.steps.map((s) => `${s.t} ${s.d}`) : []),
            ...(b.cols ? b.cols.flatMap((c) => c.items) : [])
          ])
        ];
        const matched = pool.find((line) => line.toLowerCase().includes(q));
        if (matched) {
          hits.push({
            code,
            title: `MK-${code} ${ch.title}`,
            snip: matched.replace(/【|】/g, '').slice(0, 72)
          });
        }
      }

      if (!hits.length) {
        dd.innerHTML = `<div class="search-hit"><div class="search-hit-snip">无匹配结果</div></div>`;
      } else {
        dd.innerHTML = hits
          .slice(0, 8)
          .map(
            (h) => `
          <button type="button" class="search-hit" data-hit="${h.code}">
            <div class="search-hit-top"><span>${esc(h.title)}</span><span>▸</span></div>
            <div class="search-hit-snip">${esc(h.snip)}…</div>
          </button>`
          )
          .join('');
        dd.querySelectorAll('[data-hit]').forEach((b) =>
          b.addEventListener('click', () => {
            dd.hidden = true;
            input.value = '';
            selectChapter(b.dataset.hit, true);
          })
        );
      }
      dd.hidden = false;
    });

    document.addEventListener('click', (e) => {
      if (!searchBox.contains(e.target)) dd.hidden = true;
    });
  }

  // =========================================================================
  // NATIVE TOP-LAYER LIGHTBOX
  // =========================================================================
  const dialogEl = document.getElementById('lightbox-dialog');
  const dialogImg = document.getElementById('lightbox-img');
  const dialogCap = document.getElementById('lightbox-caption');

  function openLightbox(src, caption) {
    dialogImg.src = src;
    dialogImg.alt = caption;
    dialogCap.textContent = caption;
    if (typeof dialogEl.showModal === 'function') {
      dialogEl.showModal();
    }
  }

  document.getElementById('lightbox-close').addEventListener('click', () => dialogEl.close());

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialogEl.addEventListener('click', (event) => {
      if (event.target !== dialogEl) return;
      const rect = dialogEl.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialogEl.close();
    });
  }

  // =========================================================================
  // PART 2: UNIFORM 134-QUESTION PRACTICE + REPULSOR BEAM & AUDIO CELEBRATION
  // =========================================================================
  function initQuizControls() {
    const sel = document.getElementById('quiz-set-select');
    const sets = [];
    const seen = new Set();
    QB.forEach((q) => {
      if (!seen.has(q.set)) {
        seen.add(q.set);
        sets.push(q.set);
      }
    });

    sel.innerHTML =
      `<option value="ALL">全部作业</option>` +
      sets.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');

    sel.addEventListener('change', () => {
      state.quizSet = sel.value;
      state.shuffledIds = null;
      state.currentIdx = 0;
      renderQuizAll();
    });

    document.querySelectorAll('[data-qtype]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.quizType = btn.dataset.qtype;
        state.shuffledIds = null;
        state.currentIdx = 0;
        document.querySelectorAll('[data-qtype]').forEach((x) => x.classList.toggle('active', x === btn));
        renderQuizAll();
      })
    );

    document.querySelectorAll('[data-qmode]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.quizMode = btn.dataset.qmode;
        document.querySelectorAll('[data-qmode]').forEach((x) => x.classList.toggle('active', x === btn));
        renderQuizAll();
      })
    );

    document.getElementById('btn-shuffle').addEventListener('click', () => {
      const list = getFilteredQuestions(false);
      const ids = list.map((q) => q.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      state.shuffledIds = ids;
      state.currentIdx = 0;
      renderQuizAll();
    });

    document.getElementById('btn-reset-quiz').addEventListener('click', () => {
      const list = getFilteredQuestions(true);
      list.forEach((q) => {
        delete state.answers[q.id];
        delete state.multiDraft[q.id];
      });
      state.combo = 0;
      state.currentIdx = 0;
      persist();
      updateArcReactorCharge();
      updateComboBanner();
      renderQuizAll();
    });

    document.addEventListener('keydown', (e) => {
      if (state.view !== 'quiz' || state.quizMode !== 'card' || e.isComposing) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const list = getFilteredQuestions(true);
      if (!list.length) return;
      if (e.key === 'ArrowRight' && state.currentIdx < list.length - 1) {
        state.currentIdx++;
        renderQuizAll();
      } else if (e.key === 'ArrowLeft' && state.currentIdx > 0) {
        state.currentIdx--;
        renderQuizAll();
      }
    });
  }

  function getFilteredQuestions(applyShuffle) {
    let list = QB.filter((q) => {
      if (state.quizSet !== 'ALL' && q.set !== state.quizSet) return false;
      if (state.quizType !== 'ALL' && q.type !== state.quizType) return false;
      return true;
    });
    if (applyShuffle && state.shuffledIds) {
      const byId = new Map(list.map((q) => [q.id, q]));
      list = state.shuffledIds.map((id) => byId.get(id)).filter(Boolean);
    }
    return list;
  }

  function normalizeFill(s) {
    return String(s || '')
      .trim()
      .toLowerCase()
      .replace(/[\s，,。、；;（）()]/g, '');
  }

  function checkFillAnswer(userArr, ansDef) {
    if (!Array.isArray(ansDef) || userArr.length < ansDef.length) return false;
    for (let i = 0; i < ansDef.length; i++) {
      const u = normalizeFill(userArr[i]);
      if (!u) return false;
      const accepted = Array.isArray(ansDef[i]) ? ansDef[i] : [ansDef[i]];
      if (!accepted.some((cand) => normalizeFill(cand) === u)) return false;
    }
    return true;
  }

  function formatStandardAnswer(q) {
    if (q.type === '填空题' && Array.isArray(q.blanks)) {
      return q.blanks
        .map((slot, idx) => `空${idx + 1}：${Array.isArray(slot) ? slot.join(' / ') : slot}`)
        .join(' ； ');
    }
    if (Array.isArray(q.answer)) return q.answer.join('');
    return String(q.answer);
  }

  function recordResult(q, userVal, isCorrect, triggerEl) {
    state.answers[q.id] = { userVal, isCorrect };
    if (isCorrect) {
      state.combo += 1;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      if (window.StarkAudio) {
        window.StarkAudio.playRepulsorCelebration(state.combo);
      }
      if (window.ConfettiFX) {
        window.ConfettiFX.burstFromElement(triggerEl, state.combo);
      }
    } else {
      state.combo = 0;
    }
    persist();
    updateArcReactorCharge();
    updateComboBanner();
    renderQuizAll();
  }

  function updateComboBanner() {
    const banner = document.getElementById('combo-banner');
    const hudCombo = document.getElementById('hud-combo');
    hudCombo.textContent = `COMBO ×${state.combo}`;

    if (state.combo < 2 || !window.ConfettiFX) {
      banner.hidden = true;
      return;
    }
    const meta = window.ConfettiFX.getComboMeta(state.combo);
    banner.hidden = false;
    banner.className = `combo-banner armor-plate is-${meta.level} combo-pop`;
    banner.innerHTML = `
      <span class="combo-badge">⬡ ${esc(meta.label)}</span>
      <span class="combo-tag">${esc(meta.tag)}</span>
    `;
  }

  function renderQuestionCardHTML(q, idx, total) {
    const rec = state.answers[q.id];
    const answered = Boolean(rec);

    let bodyHTML = '';
    if (q.type === '单选题' || q.type === '判断题') {
      const opts =
        q.type === '判断题'
          ? [
              { key: '对', text: '对' },
              { key: '错', text: '错' }
            ]
          : q.options;

      bodyHTML = `
        <div class="q-options">
          ${opts
            .map((o) => {
              let cls = '';
              if (answered) {
                if (o.key === q.answer) cls = 'is-correct';
                else if (rec.userVal === o.key) cls = 'is-wrong';
              }
              return `
            <button type="button" class="opt-btn ${cls}" data-qid="${q.id}" data-pick="${esc(o.key)}" ${answered ? 'disabled' : ''}>
              <span class="opt-key">${esc(o.key)}</span>
              <span>${esc(o.text)}</span>
            </button>`;
            })
            .join('')}
        </div>`;
    } else if (q.type === '多选题') {
      const draft = state.multiDraft[q.id] || new Set();
      const ansArr = Array.isArray(q.answer) ? q.answer : Array.from(String(q.answer));
      const ansSet = new Set(ansArr);
      bodyHTML = `
        <div class="q-options">
          ${q.options
            .map((o) => {
              let cls = '';
              if (answered) {
                const picked = rec.userVal.includes(o.key);
                const right = ansSet.has(o.key);
                if (picked && right) cls = 'is-correct';
                else if (picked && !right) cls = 'is-wrong';
                else if (!picked && right) cls = 'is-missed';
              } else if (draft.has(o.key)) {
                cls = 'is-picked';
              }
              return `
            <button type="button" class="opt-btn ${cls}" data-qid="${q.id}" data-mpick="${esc(o.key)}" ${answered ? 'disabled' : ''}>
              <span class="opt-key">${esc(o.key)}</span>
              <span>${esc(o.text)}</span>
            </button>`;
            })
            .join('')}
        </div>
        ${
          !answered
            ? `<div class="q-submit-row">
                 <button type="button" class="primary-btn" data-msubmit="${q.id}">提交</button>
               </div>`
            : ''
        }`;
    } else if (q.type === '填空题') {
      const blanks = Array.isArray(q.blanks) ? q.blanks : [[q.answer]];
      const blankCount = blanks.length;
      bodyHTML = `
        <div class="fill-inputs">
          ${Array.from({ length: blankCount })
            .map(
              (_, bIdx) => `
            <div class="fill-row">
              <span class="fill-lbl">空 ${bIdx + 1}</span>
              <input type="text" class="fill-input" data-fill-qid="${q.id}" data-fill-idx="${bIdx}"
                     value="${answered ? esc(rec.userVal[bIdx] || '') : ''}"
                     placeholder="填写答案" ${answered ? 'disabled' : ''} />
            </div>`
            )
            .join('')}
        </div>
        ${
          !answered
            ? `<div class="q-submit-row">
                 <button type="button" class="primary-btn" data-fsubmit="${q.id}">提交</button>
               </div>`
            : ''
        }`;
    }

    const explainHTML = answered
      ? `
      <div class="q-explain ${rec.isCorrect ? '' : 'is-wrong'}">
        <div class="exp-head">
          <span class="exp-verdict">
            ${rec.isCorrect ? '⬡ 正确' : `⚠ 标准答案：${esc(formatStandardAnswer(q))}`}
          </span>
          <button type="button" class="exp-jump-btn" data-jump-lec="${esc(q.lectureCode)}">
            MK-${esc(q.lectureCode)} ▸
          </button>
        </div>
        <p class="exp-text">${esc(q.explanation)}</p>
      </div>`
      : '';

    const navHTML =
      state.quizMode === 'card'
        ? `
      <div class="q-nav-bar">
        <button type="button" class="nav-step-btn" data-qprev="1" ${idx === 0 ? 'disabled' : ''}>◂ 上一题</button>
        <button type="button" class="nav-step-btn" data-qnext="1" ${idx >= total - 1 ? 'disabled' : ''}>下一题 ▸</button>
      </div>`
        : '';

    return `
      <article class="q-card" id="qcard-${q.id}">
        <span class="hud-corner tl" aria-hidden="true"></span>
        <span class="hud-corner tr" aria-hidden="true"></span>
        <div class="q-meta">
          <div class="q-badges">
            <span class="q-type-tag">${esc(q.type)}</span>
            <span class="q-set-tag">${esc(q.set)}</span>
          </div>
          <span class="q-index-tag">${idx + 1} / ${total}</span>
        </div>
        <h2 class="q-stem">${esc(q.stem)}</h2>
        ${bodyHTML}
        ${explainHTML}
        ${navHTML}
      </article>
    `;
  }

  function renderQuizAll() {
    const list = getFilteredQuestions(true);
    const arena = document.getElementById('quiz-arena');
    const matrixGrid = document.getElementById('quiz-matrix-grid');

    const totalAnswered = Object.keys(state.answers).length;
    const totalCorrect = Object.values(state.answers).filter((a) => a.isCorrect).length;
    document.getElementById('hud-score').textContent = `${totalAnswered} / ${QB.length}`;
    document.getElementById('stat-answered').textContent = `${totalAnswered}/${QB.length}`;
    document.getElementById('stat-accuracy').textContent =
      totalAnswered > 0 ? `${Math.round((totalCorrect / totalAnswered) * 100)}%` : '—';
    document.getElementById('stat-best-combo').textContent = String(state.bestCombo);

    if (!list.length) {
      arena.innerHTML = `<div class="q-card"><p class="exp-text">无匹配题目</p></div>`;
      matrixGrid.innerHTML = '';
      return;
    }

    if (state.currentIdx >= list.length) state.currentIdx = 0;

    if (state.quizMode === 'card') {
      arena.innerHTML = renderQuestionCardHTML(list[state.currentIdx], state.currentIdx, list.length);
    } else {
      arena.innerHTML = list.map((q, i) => renderQuestionCardHTML(q, i, list.length)).join('');
    }

    matrixGrid.innerHTML = list
      .map((q, i) => {
        const rec = state.answers[q.id];
        const cls = [
          'm-dot',
          i === state.currentIdx && state.quizMode === 'card' ? 'is-current' : '',
          rec ? (rec.isCorrect ? 'is-ok' : 'is-err') : ''
        ]
          .filter(Boolean)
          .join(' ');
        return `<button type="button" class="${cls}" data-mjump="${i}">${i + 1}</button>`;
      })
      .join('');

    arena.querySelectorAll('[data-pick]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const q = QB.find((x) => x.id === Number(btn.dataset.qid));
        if (!q) return;
        const val = btn.dataset.pick;
        recordResult(q, val, val === q.answer, btn);
      })
    );

    arena.querySelectorAll('[data-mpick]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        if (!state.multiDraft[qid]) state.multiDraft[qid] = new Set();
        const s = state.multiDraft[qid];
        const k = btn.dataset.mpick;
        if (s.has(k)) s.delete(k);
        else s.add(k);
        btn.classList.toggle('is-picked', s.has(k));
      })
    );

    arena.querySelectorAll('[data-msubmit]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.msubmit);
        const q = QB.find((x) => x.id === qid);
        const picked = Array.from(state.multiDraft[qid] || []).sort();
        if (!q || !picked.length) return;
        const ansArr = Array.isArray(q.answer) ? q.answer : Array.from(String(q.answer));
        const target = [...ansArr].sort();
        const ok = picked.length === target.length && picked.every((v, idx) => v === target[idx]);
        recordResult(q, picked, ok, btn);
      })
    );

    const submitFill = (qid, triggerBtn) => {
      const q = QB.find((x) => x.id === qid);
      if (!q) return;
      const inputs = Array.from(arena.querySelectorAll(`[data-fill-qid="${qid}"]`));
      const vals = inputs.map((inp) => inp.value.trim());
      if (vals.every((v) => !v)) return;
      const blanksDef = Array.isArray(q.blanks) ? q.blanks : [[q.answer]];
      const ok = checkFillAnswer(vals, blanksDef);
      recordResult(q, vals, ok, triggerBtn);
    };

    arena.querySelectorAll('[data-fsubmit]').forEach((btn) =>
      btn.addEventListener('click', () => submitFill(Number(btn.dataset.fsubmit), btn))
    );
    arena.querySelectorAll('[data-fill-qid]').forEach((inp) =>
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          const qid = Number(inp.dataset.fillQid);
          const btn = arena.querySelector(`[data-fsubmit="${qid}"]`) || inp;
          submitFill(qid, btn);
        }
      })
    );

    arena.querySelectorAll('[data-qprev]').forEach((b) =>
      b.addEventListener('click', () => {
        if (state.currentIdx > 0) {
          state.currentIdx--;
          renderQuizAll();
        }
      })
    );
    arena.querySelectorAll('[data-qnext]').forEach((b) =>
      b.addEventListener('click', () => {
        if (state.currentIdx < list.length - 1) {
          state.currentIdx++;
          renderQuizAll();
        }
      })
    );
    arena.querySelectorAll('[data-jump-lec]').forEach((b) =>
      b.addEventListener('click', () =>
        switchView('knowledge', { chapterCode: b.dataset.jumpLec })
      )
    );

    matrixGrid.querySelectorAll('[data-mjump]').forEach((b) =>
      b.addEventListener('click', () => {
        const targetIdx = Number(b.dataset.mjump);
        state.currentIdx = targetIdx;
        if (state.quizMode === 'card') {
          renderQuizAll();
        } else {
          const targetCard = document.getElementById(`qcard-${list[targetIdx].id}`);
          targetCard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      })
    );
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  function mountHeroBay() {
    const heroEl = document.getElementById('vehicle-blueprint-mount');
    if (window.StarkHero3D) {
      window.StarkHero3D.mountStarkHeroBay(heroEl, (code) => selectChapter(code, true));
    } else if (window.AutoAnimations) {
      window.AutoAnimations.initVehicleBlueprint(heroEl, (code) => selectChapter(code, true));
    }
  }

  function boot() {
    if (window.StarkHero3D) {
      mountHeroBay();
    } else {
      window.addEventListener('stark-hero-ready', mountHeroBay, { once: true });
    }
    initHudExtras();
    renderChains();
    renderSidebar();
    renderChapterStage();
    initSearch();
    initQuizControls();
    updateArcReactorCharge();
    playFaceplateBoot(false);
    playMechaStageChoreography(document.getElementById('chapter-stage'));
  }

  boot();
})();
