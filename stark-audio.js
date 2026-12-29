/**
 * STARK MARK-85 AUDIO SYNTHESIZER (100% Local Web Audio API · Zero External MP3s · Zero Latency)
 * Synthesizes:
 *   1. Iconic Iron Man Palm Repulsor High-Voltage Turbine Charge Whine (280Hz -> 2450Hz FM sweep)
 *   2. Brushed Titanium-Gold Armor Bolt Mechanical Lock Clank ("Ka-Ching / Clack")
 *   3. Repulsor Plasma Cannon Sub-Bass & Ionized Discharge Blast
 *   4. Unibeam Overdrive Heroic Chord Fanfare on Combo x3 / x5 / x10 streaks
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
      const len = Math.floor(ctx.sampleRate * 0.6);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  /** Crisp Titanium Faceplate / Armor Latch Clank */
  function triggerArmorClank(ac, when, gainScale = 1) {
    const partials = [920, 1480, 2240];
    partials.forEach((freq, idx) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, when);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, when + 0.055);

      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime((0.13 / (idx + 1)) * gainScale, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.065);

      osc.connect(g).connect(ac.destination);
      osc.start(when);
      osc.stop(when + 0.07);
    });

    if (noiseBuf) {
      const src = ac.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2600, when);
      bp.Q.setValueAtTime(3.2, when);

      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.16 * gainScale, when);
      ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);

      src.connect(bp).connect(ng).connect(ac.destination);
      src.start(when);
      src.stop(when + 0.05);
    }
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

    // 1. Iconic Repulsor Capacitor Turbine Charge-Up Whine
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

    // 2. Titanium Armor Latch Lock Clank right before discharge
    triggerArmorClank(ac, fireAt - 0.012, 1.05);

    // 3. Repulsor Plasma Cannon Blast (Sub-Bass Punch + Ionized Plasma Burst)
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

    // 4. Stark Arc-Reactor Confirmation Chime / Unibeam Heroic Chord Fanfare
    const notes =
      streak >= 5
        ? [587.33, 739.99, 880.0, 1174.66, 1479.98] // D5 Major Heroic Overdrive Fanfare
        : streak >= 3
        ? [587.33, 739.99, 880.0, 1174.66] // Unibeam Triad
        : [880.0, 1318.51]; // Clean A5 -> E6 HUD Target Lock Ping

    notes.forEach((hz, i) => {
      const t0 = fireAt + 0.04 + (isOverdrive ? i * 0.035 : i * 0.065);
      const dur = isOverdrive ? 0.52 : 0.26;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = isOverdrive ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(hz, t0);

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(isOverdrive ? 0.09 : 0.11, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(g).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    });
  }

  /** Faceplate Slam-Down Sound (Plays when user clicks faceplate replay after interaction) */
  function playFaceplateSlam() {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    triggerArmorClank(ac, now + 0.18, 1.2);

    const thud = ac.createOscillator();
    const g = ac.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(120, now + 0.19);
    thud.frequency.exponentialRampToValueAtTime(32, now + 0.42);
    g.gain.setValueAtTime(0.3, now + 0.19);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
    thud.connect(g).connect(ac.destination);
    thud.start(now + 0.19);
    thud.stop(now + 0.45);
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
    playRepulsorCelebration,
    playFaceplateSlam,
    isMuted,
    toggleMute
  };
})();
