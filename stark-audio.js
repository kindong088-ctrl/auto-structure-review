/**
 * STARK MARK-85 AUDIO SYNTHESIZER (100% Local Web Audio API · Zero External MP3s · Zero Latency)
 * 1. playMechaAssemblySequence() — 2.35s 4-Stage Heavy Mecha Boot Foley:
 *      Stage I   (0.00s–0.88s): High-speed CNC servo motors + 14 stereo titanium ratchet clicks
 *      Stage II  (0.96s–1.20s): Pneumatic brake hiss + massive steel faceplate SLAM ("BOOM-CLANG!!")
 *      Stage III (1.25s–1.78s): High-voltage Arc-Reactor turbine charge + crystalline optic eye flare ping
 *      Stage IV  (1.85s–2.32s): Hydraulic decompression valve hiss + 4-way rail slide latches
 * 2. playRepulsorCelebration(streak) — Quiz Right-Answer Palm Repulsor Charge + Blast + Unibeam Fanfare
 */
(function () {
  'use strict';

  let ctx = null;
  let noiseBuf = null;
  let muted = false;

  try {
    muted = localStorage.getItem('stark_audio_muted') === '1';
  } catch (_) {}

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuf && ctx) {
      const len = Math.floor(ctx.sampleRate * 1.0);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  function connectPanned(ac, node, panVal) {
    if (typeof ac.createStereoPanner === 'function') {
      const p = ac.createStereoPanner();
      p.pan.setValueAtTime(Math.max(-1, Math.min(1, panVal)), ac.currentTime);
      node.connect(p).connect(ac.destination);
    } else {
      node.connect(ac.destination);
    }
  }

  /** Micro Titanium Ratchet / CNC Servo Click */
  function scheduleRatchetClick(ac, when, freqBase, panVal, gainScale = 1) {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqBase, when);
    osc.frequency.exponentialRampToValueAtTime(freqBase * 0.45, when + 0.028);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.11 * gainScale, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.032);

    osc.connect(g);
    connectPanned(ac, g, panVal);
    osc.start(when);
    osc.stop(when + 0.036);

    if (noiseBuf) {
      const ns = ac.createBufferSource();
      ns.buffer = noiseBuf;
      const hp = ac.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3600 + (freqBase % 1400), when);
      hp.Q.setValueAtTime(4.5, when);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.1 * gainScale, when);
      ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.022);
      ns.connect(hp).connect(ng);
      connectPanned(ac, ng, panVal);
      ns.start(when);
      ns.stop(when + 0.025);
    }
  }

  /** Crisp Titanium Armor Bolt Latch Clank */
  function triggerArmorClank(ac, when, gainScale = 1) {
    const partials = [860, 1420, 2190, 3120];
    partials.forEach((freq, idx) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, when);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.74, when + 0.075);

      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime((0.15 / (idx + 1)) * gainScale, when + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.085);

      osc.connect(g).connect(ac.destination);
      osc.start(when);
      osc.stop(when + 0.095);
    });

    if (noiseBuf) {
      const src = ac.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2500, when);
      bp.Q.setValueAtTime(3.0, when);

      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.2 * gainScale, when);
      ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.055);

      src.connect(bp).connect(ng).connect(ac.destination);
      src.start(when);
      src.stop(when + 0.06);
    }
  }

  /**
   * 2.35s 4-STAGE HEAVY IRON MAN MECHA ASSEMBLY BOOT FOLEY
   * Exact timeline sync with playFaceplateBoot() in app.js:
   *   0.00s..0.86s : Laser CAD lines & servo ratchets
   *   0.62s..0.98s : Armor sub-plates inbound rush
   *   0.98s        : MASSIVE FULL-SCREEN SLAM ("砰——铿！！")
   *   1.24s..1.76s : High-voltage optic charge + Anamorphic Eye Ignition Ping
   *   1.84s..2.32s : Hydraulic decompression hiss + 4-way mechanical visor parting
   */
  function playMechaAssemblySequence() {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    if (ac.state !== 'running') return; // Browser hasn't had user gesture yet; silent graceful no-op

    const t0 = ac.currentTime + 0.01;

    // -----------------------------------------------------------------------
    // STAGE I (0.00s - 0.86s): High-Speed Precision Servo Whir + 15 Ratchet Clicks
    // -----------------------------------------------------------------------
    const servoSteps = [
      { dt: 0.02, f1: 520, f2: 880, dur: 0.16, pan: -0.6 },
      { dt: 0.20, f1: 680, f2: 1180, dur: 0.18, pan: 0.6 },
      { dt: 0.40, f1: 840, f2: 1520, dur: 0.20, pan: -0.4 },
      { dt: 0.62, f1: 1100, f2: 420, dur: 0.32, pan: 0.0 } // Inbound heavy armor rush down-sweep
    ];
    servoSteps.forEach((st) => {
      const osc = ac.createOscillator();
      const flt = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(st.f1, t0 + st.dt);
      osc.frequency.exponentialRampToValueAtTime(st.f2, t0 + st.dt + st.dur);

      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1450, t0 + st.dt);
      flt.Q.setValueAtTime(3.2, t0 + st.dt);

      g.gain.setValueAtTime(0.0001, t0 + st.dt);
      g.gain.linearRampToValueAtTime(0.075, t0 + st.dt + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + st.dt + st.dur);

      osc.connect(flt).connect(g);
      connectPanned(ac, g, st.pan);
      osc.start(t0 + st.dt);
      osc.stop(t0 + st.dt + st.dur + 0.02);
    });

    // 15 Accelerating Titanium Ratchet Clicks ("咔-咔-咔-咔哒!")
    const clickOffsets = [0.03, 0.09, 0.15, 0.21, 0.27, 0.33, 0.39, 0.45, 0.50, 0.56, 0.62, 0.68, 0.74, 0.81, 0.88];
    clickOffsets.forEach((off, idx) => {
      const pan = idx % 2 === 0 ? -0.7 + idx * 0.05 : 0.7 - idx * 0.05;
      scheduleRatchetClick(ac, t0 + off, 1200 + idx * 115, pan, 0.85 + idx * 0.03);
    });

    // -----------------------------------------------------------------------
    // STAGE II (0.98s): MASSIVE FULL-SCREEN STEEL ARMOR SLAM ("砰——铿！！")
    // -----------------------------------------------------------------------
    const tSlam = t0 + 0.98;

    // A) Sub-bass kinetic shockwave thud ("砰!!")
    const slamSub = ac.createOscillator();
    const slamSubG = ac.createGain();
    slamSub.type = 'sine';
    slamSub.frequency.setValueAtTime(175, tSlam);
    slamSub.frequency.exponentialRampToValueAtTime(28, tSlam + 0.42);
    slamSubG.gain.setValueAtTime(0.001, tSlam);
    slamSubG.gain.linearRampToValueAtTime(0.55, tSlam + 0.008);
    slamSubG.gain.exponentialRampToValueAtTime(0.0001, tSlam + 0.45);
    slamSub.connect(slamSubG).connect(ac.destination);
    slamSub.start(tSlam);
    slamSub.stop(tSlam + 0.48);

    // B) Heavy forged titanium anvil metallic resonance ("铿!!")
    const anvilFreqs = [392, 622.25, 1188, 1865, 2790];
    anvilFreqs.forEach((hz, i) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = i < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(hz, tSlam);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.94, tSlam + 0.32);
      g.gain.setValueAtTime(0.0001, tSlam);
      g.gain.linearRampToValueAtTime(0.18 / (i + 1), tSlam + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, tSlam + 0.28 + i * 0.03);
      osc.connect(g).connect(ac.destination);
      osc.start(tSlam);
      osc.stop(tSlam + 0.42);
    });

    // C) Explosive metallic impact transient crunch
    if (noiseBuf) {
      const crunch = ac.createBufferSource();
      crunch.buffer = noiseBuf;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(4200, tSlam);
      lp.frequency.exponentialRampToValueAtTime(220, tSlam + 0.28);
      lp.Q.setValueAtTime(2.8, tSlam);
      const cg = ac.createGain();
      cg.gain.setValueAtTime(0.36, tSlam);
      cg.gain.exponentialRampToValueAtTime(0.0001, tSlam + 0.3);
      crunch.connect(lp).connect(cg).connect(ac.destination);
      crunch.start(tSlam);
      crunch.stop(tSlam + 0.32);
    }

    // Secondary micro-bolt lock clack 80ms after primary slam
    triggerArmorClank(ac, tSlam + 0.085, 0.95);

    // -----------------------------------------------------------------------
    // STAGE III (1.24s - 1.76s): Arc-Reactor Charge + Optic Eye Flare Ignition
    // -----------------------------------------------------------------------
    const tEye = t0 + 1.24;
    const chargeOsc = ac.createOscillator();
    const chargeG = ac.createGain();
    chargeOsc.type = 'sine';
    chargeOsc.frequency.setValueAtTime(340, tEye);
    chargeOsc.frequency.exponentialRampToValueAtTime(2150, tEye + 0.26);
    chargeG.gain.setValueAtTime(0.001, tEye);
    chargeG.gain.linearRampToValueAtTime(0.14, tEye + 0.18);
    chargeG.gain.exponentialRampToValueAtTime(0.0001, tEye + 0.32);
    chargeOsc.connect(chargeG).connect(ac.destination);
    chargeOsc.start(tEye);
    chargeOsc.stop(tEye + 0.34);

    // Crystalline Anamorphic Eye Ignition Harmonic Ping
    [1318.51, 1975.53, 2637.02].forEach((hz, idx) => {
      const pOsc = ac.createOscillator();
      const pg = ac.createGain();
      pOsc.type = 'sine';
      pOsc.frequency.setValueAtTime(hz, tEye + 0.12 + idx * 0.02);
      pg.gain.setValueAtTime(0.0001, tEye + 0.12 + idx * 0.02);
      pg.gain.linearRampToValueAtTime(0.08 / (idx + 1), tEye + 0.135 + idx * 0.02);
      pg.gain.exponentialRampToValueAtTime(0.0001, tEye + 0.56);
      pOsc.connect(pg).connect(ac.destination);
      pOsc.start(tEye + 0.12 + idx * 0.02);
      pOsc.stop(tEye + 0.58);
    });

    // -----------------------------------------------------------------------
    // STAGE IV (1.84s - 2.32s): Hydraulic Decompression Hiss + 4-Way Rail Retract
    // -----------------------------------------------------------------------
    const tOpen = t0 + 1.84;
    triggerArmorClank(ac, tOpen, 0.85);
    if (noiseBuf) {
      const hiss = ac.createBufferSource();
      hiss.buffer = noiseBuf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3400, tOpen);
      bp.frequency.exponentialRampToValueAtTime(480, tOpen + 0.42);
      bp.Q.setValueAtTime(1.8, tOpen);
      const hg = ac.createGain();
      hg.gain.setValueAtTime(0.001, tOpen);
      hg.gain.linearRampToValueAtTime(0.18, tOpen + 0.04);
      hg.gain.exponentialRampToValueAtTime(0.0001, tOpen + 0.44);
      hiss.connect(bp).connect(hg).connect(ac.destination);
      hiss.start(tOpen);
      hiss.stop(tOpen + 0.46);
    }
    scheduleRatchetClick(ac, tOpen + 0.34, 1650, -0.5, 0.8);
    scheduleRatchetClick(ac, tOpen + 0.36, 1820, 0.5, 0.8);
  }

  /** Main Quiz Right-Answer Celebration: Repulsor Charge + Blast + Armor Clank (+ Unibeam Fanfare on Combo) */
  function playRepulsorCelebration(streak = 1) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime;
    const isOverdrive = streak >= 3;
    const chargeDur = isOverdrive ? 0.21 : 0.17;
    const fireAt = now + chargeDur;

    const whine = ac.createOscillator();
    const fm = ac.createOscillator();
    const fmGain = ac.createGain();
    const whineGain = ac.createGain();

    whine.type = 'sawtooth';
    whine.frequency.setValueAtTime(290, now);
    whine.frequency.exponentialRampToValueAtTime(isOverdrive ? 2850 : 2250, fireAt);

    fm.type = 'sine';
    fm.frequency.setValueAtTime(52, now);
    fm.frequency.linearRampToValueAtTime(140, fireAt);
    fmGain.gain.setValueAtTime(35, now);
    fm.connect(fmGain).connect(whine.frequency);

    const whineFilter = ac.createBiquadFilter();
    whineFilter.type = 'bandpass';
    whineFilter.frequency.setValueAtTime(700, now);
    whineFilter.frequency.exponentialRampToValueAtTime(2600, fireAt);
    whineFilter.Q.setValueAtTime(2.2, now);

    whineGain.gain.setValueAtTime(0.001, now);
    whineGain.gain.exponentialRampToValueAtTime(0.18, fireAt - 0.015);
    whineGain.gain.exponentialRampToValueAtTime(0.0001, fireAt + 0.03);

    whine.connect(whineFilter).connect(whineGain).connect(ac.destination);
    whine.start(now);
    fm.start(now);
    whine.stop(fireAt + 0.04);
    fm.stop(fireAt + 0.04);

    triggerArmorClank(ac, fireAt - 0.012, 1.05);

    const sub = ac.createOscillator();
    const subGain = ac.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isOverdrive ? 175 : 148, fireAt);
    sub.frequency.exponentialRampToValueAtTime(34, fireAt + 0.34);

    subGain.gain.setValueAtTime(0.001, fireAt);
    subGain.gain.linearRampToValueAtTime(isOverdrive ? 0.42 : 0.34, fireAt + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.0001, fireAt + 0.36);

    sub.connect(subGain).connect(ac.destination);
    sub.start(fireAt);
    sub.stop(fireAt + 0.38);

    if (noiseBuf) {
      const plasma = ac.createBufferSource();
      plasma.buffer = noiseBuf;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3400, fireAt);
      lp.frequency.exponentialRampToValueAtTime(260, fireAt + 0.32);
      lp.Q.setValueAtTime(3.5, fireAt);

      const pg = ac.createGain();
      pg.gain.setValueAtTime(isOverdrive ? 0.28 : 0.22, fireAt);
      pg.gain.exponentialRampToValueAtTime(0.0001, fireAt + 0.33);

      plasma.connect(lp).connect(pg).connect(ac.destination);
      plasma.start(fireAt);
      plasma.stop(fireAt + 0.35);
    }

    const notes =
      streak >= 5
        ? [587.33, 739.99, 880.0, 1174.66, 1479.98]
        : streak >= 3
        ? [587.33, 739.99, 880.0, 1174.66]
        : [880.0, 1318.51];

    notes.forEach((hz, i) => {
      const nStart = fireAt + 0.04 + (isOverdrive ? i * 0.035 : i * 0.065);
      const dur = isOverdrive ? 0.52 : 0.26;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = isOverdrive ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(hz, nStart);

      g.gain.setValueAtTime(0.0001, nStart);
      g.gain.linearRampToValueAtTime(isOverdrive ? 0.09 : 0.11, nStart + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, nStart + dur);

      osc.connect(g).connect(ac.destination);
      osc.start(nStart);
      osc.stop(nStart + dur + 0.02);
    });
  }

  function unlockAndPlayBootIfRunning() {
    ensureContext();
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    try {
      localStorage.setItem('stark_audio_muted', muted ? '1' : '0');
    } catch (_) {}
    if (!muted) {
      const ac = ensureContext();
      if (ac) triggerArmorClank(ac, ac.currentTime, 0.75);
    }
    return muted;
  }

  window.StarkAudio = {
    playMechaAssemblySequence,
    playRepulsorCelebration,
    unlockAndPlayBootIfRunning,
    isMuted,
    toggleMute
  };
})();
