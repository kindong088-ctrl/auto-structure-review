/* Interactive Automotive Engineering Principle Animations (Zero-dependency 60fps SVG/Canvas) */
(function () {
  "use strict";

  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let activeCleanup = [];
  function clearAnimations() {
    activeCleanup.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
    activeCleanup = [];
  }

  // =========================================================================
  // 1. WHOLE-VEHICLE ENERGY FLOW BLUEPRINT (Top Interactive Map)
  // =========================================================================
  function initVehicleBlueprint(container, onJumpChapter) {
    if (!container) return;
    let mode = "bev"; // bev | regen | phev | ice

    const MODES = {
      bev: {
        label: "纯电驱动",
        desc: "动力电池输出高压直流 → 高压配电与预充 → MCU (IGBT) 逆变为三相交流 → 永磁同步电机减速差速驱动车轮",
        color: "#16794B"
      },
      regen: {
        label: "制动能量回馈",
        desc: "松油门滑行或制动 → 车轮反拖电机变为发电机 → MCU 整流升压 (AC→DC) → 电能逆向回充动力电池 (ABS工作时暂停)",
        color: "#0284C7"
      },
      phev: {
        label: "混联协同 (DM-i / THS)",
        desc: "主流混联架构 (占80%)：中低速串联增程发电驱动，高速发动机直驱避免二次转换损耗，急加速油电并联同驱",
        color: "#D62828"
      },
      ice: {
        label: "传统燃油驱动",
        desc: "燃油箱供油 → 四冲程发动机唯一做功冲程产功 → 离合器与变速器减速增扭 → 传动轴/主减速器/差速器 → 双等速万向节半轴",
        color: "#B45309"
      }
    };

    function render() {
      const m = MODES[mode];
      const isIceUsed = mode === "ice" || mode === "phev";
      const isBattUsed = mode === "bev" || mode === "regen" || mode === "phev";
      const isRegen = mode === "regen";

      container.innerHTML = `
        <div class="bp-shell">
          <div class="bp-toolbar">
            <div class="bp-modes" role="group" aria-label="动力能量流演示模式">
              ${Object.keys(MODES)
                .map(
                  (k) => `
                <button type="button" class="bp-mode-btn ${k === mode ? "active" : ""}" data-bp-mode="${k}">
                  <span class="bp-dot" style="background:${MODES[k].color}"></span>
                  <span>${MODES[k].label}</span>
                </button>`
                )
                .join("")}
            </div>
            <span class="bp-hint">点击车上任意总成可直接跳至对应章节</span>
          </div>

          <div class="bp-canvas-wrap">
            <svg class="bp-svg" viewBox="0 0 880 280" role="img" aria-label="汽车构造总体能量流与底盘透视图">
              <defs>
                <linearGradient id="chassisGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="currentColor" stop-opacity="0.04"/>
                  <stop offset="50%" stop-color="currentColor" stop-opacity="0.07"/>
                  <stop offset="100%" stop-color="currentColor" stop-opacity="0.04"/>
                </linearGradient>
              </defs>

              <!-- Car Silhouette Outline -->
              <path d="M95,62 C155,40 280,36 460,36 C630,36 745,46 795,72 C822,86 832,112 832,140 C832,168 822,194 795,208 C745,234 630,244 460,244 C280,244 155,240 95,218 C62,204 48,176 48,140 C48,104 62,76 95,62 Z"
                    fill="url(#chassisGrad)" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.8"/>

              <!-- 4 Wheels -->
              <g class="bp-node" data-jump="6-2" tabindex="0" role="button" aria-label="跳转至 6-2 行驶系与轮胎悬架">
                <rect x="155" y="18" width="82" height="30" rx="8" class="bp-wheel ${!isRegen ? "spin-fwd" : "spin-regen"}"/>
                <rect x="155" y="232" width="82" height="30" rx="8" class="bp-wheel ${!isRegen ? "spin-fwd" : "spin-regen"}"/>
                <rect x="635" y="18" width="82" height="30" rx="8" class="bp-wheel ${!isRegen ? "spin-fwd" : "spin-regen"}"/>
                <rect x="635" y="232" width="82" height="30" rx="8" class="bp-wheel ${!isRegen ? "spin-fwd" : "spin-regen"}"/>
              </g>

              <!-- Axles & Half-shafts -->
              <line x1="196" y1="48" x2="196" y2="232" stroke="currentColor" stroke-opacity="0.28" stroke-width="5"/>
              <line x1="676" y1="48" x2="676" y2="232" stroke="currentColor" stroke-opacity="0.28" stroke-width="5"/>
              <line x1="196" y1="140" x2="676" y2="140" stroke="currentColor" stroke-opacity="0.18" stroke-width="4" stroke-dasharray="6 5"/>

              <!-- Animated Energy Flow Conduits -->
              ${
                isBattUsed
                  ? `<path d="M 450,140 L 265,140 L 196,140 L 196,48 M 196,140 L 196,232"
                           fill="none" stroke="${m.color}" stroke-width="4" stroke-linecap="round"
                           class="flow-line ${isRegen ? "flow-rev" : "flow-fwd"}"/>`
                  : ""
              }
              ${
                isIceUsed
                  ? `<path d="M 735,112 L 590,112 L 250,112 L 196,112 L 196,48 M 196,112 L 196,232"
                           fill="none" stroke="${mode === "phev" ? "#B45309" : m.color}" stroke-width="3.5" stroke-linecap="round"
                           class="flow-line flow-fwd"/>`
                  : ""
              }

              <!-- Hotspot 1: Engine (Front-Left / Front) -->
              <g class="bp-hotspot ${isIceUsed ? "is-lit" : ""}" data-jump="2-1" tabindex="0" role="button">
                <rect x="122" y="72" width="96" height="54" rx="8"/>
                <text x="170" y="96" text-anchor="middle" class="bp-h-title">发动机 2-1</text>
                <text x="170" y="114" text-anchor="middle" class="bp-h-sub">四冲程 · VVT</text>
              </g>

              <!-- Hotspot 2: E-Drive / MCU + PMSM -->
              <g class="bp-hotspot ${isBattUsed ? "is-lit" : ""}" data-jump="3-2" tabindex="0" role="button">
                <rect x="122" y="152" width="96" height="54" rx="8"/>
                <text x="170" y="176" text-anchor="middle" class="bp-h-title">电机电控 3-2</text>
                <text x="170" y="194" text-anchor="middle" class="bp-h-sub">PMSM · IGBT</text>
              </g>

              <!-- Hotspot 3: Steering & Braking (Front) -->
              <g class="bp-hotspot" data-jump="7-1" tabindex="0" role="button">
                <rect x="56" y="114" width="56" height="52" rx="8"/>
                <text x="84" y="137" text-anchor="middle" class="bp-h-title">转向</text>
                <text x="84" y="153" text-anchor="middle" class="bp-h-sub">EPS/线控</text>
              </g>

              <!-- Hotspot 4: Transmission / Differential -->
              <g class="bp-hotspot" data-jump="5-1" tabindex="0" role="button">
                <rect x="236" y="102" width="96" height="76" rx="8"/>
                <text x="284" y="135" text-anchor="middle" class="bp-h-title">传动耦合 5-1</text>
                <text x="284" y="154" text-anchor="middle" class="bp-h-sub">变速·差速·混动</text>
              </g>

              <!-- Hotspot 5: HV Battery Pack (Center Floor) -->
              <g class="bp-hotspot ${isBattUsed ? "is-lit" : ""}" data-jump="3-1" tabindex="0" role="button">
                <rect x="352" y="84" width="196" height="112" rx="10"/>
                <text x="450" y="133" text-anchor="middle" class="bp-h-title">动力电池 PACK · 3-1</text>
                <text x="450" y="154" text-anchor="middle" class="bp-h-sub">磷酸铁锂/三元 · BMS · 水冷</text>
                <text x="450" y="174" text-anchor="middle" class="bp-h-tag" fill="${m.color}">
                  ${isRegen ? "⚡ 能量回馈充电中" : isBattUsed ? "⚡ 高压直流输出中" : "待机"}
                </text>
              </g>

              <!-- Hotspot 6: HV PDU & EEA Bus -->
              <g class="bp-hotspot" data-jump="4-3" tabindex="0" role="button">
                <rect x="566" y="72" width="106" height="60" rx="8"/>
                <text x="619" y="98" text-anchor="middle" class="bp-h-title">高压与互锁 4-3</text>
                <text x="619" y="116" text-anchor="middle" class="bp-h-sub">预充 · HVIL · OBC</text>
              </g>

              <!-- Hotspot 7: EEA & 12V -->
              <g class="bp-hotspot" data-jump="4-1" tabindex="0" role="button">
                <rect x="566" y="148" width="106" height="60" rx="8"/>
                <text x="619" y="174" text-anchor="middle" class="bp-h-title">电子架构 4-1</text>
                <text x="619" y="192" text-anchor="middle" class="bp-h-sub">CAN/LIN · 网关</text>
              </g>

              <!-- Hotspot 8: Braking & Body/Performance (Rear) -->
              <g class="bp-hotspot ${isRegen ? "is-lit" : ""}" data-jump="7-2" tabindex="0" role="button">
                <rect x="692" y="84" width="114" height="50" rx="8"/>
                <text x="749" y="106" text-anchor="middle" class="bp-h-title">制动系 7-2</text>
                <text x="749" y="123" text-anchor="middle" class="bp-h-sub">盘鼓·ABS·EHB</text>
              </g>

              <g class="bp-hotspot" data-jump="6-1" tabindex="0" role="button">
                <rect x="692" y="146" width="114" height="50" rx="8"/>
                <text x="749" y="168" text-anchor="middle" class="bp-h-title">车身性能 6-1</text>
                <text x="749" y="185" text-anchor="middle" class="bp-h-sub">承载溃缩·四性能</text>
              </g>
            </svg>
          </div>

          <div class="bp-caption">
            <span class="bp-cap-badge" style="color:${m.color};border-color:${m.color}">${m.label}</span>
            <span>${m.desc}</span>
          </div>
        </div>
      `;
    }

    container.addEventListener("click", (e) => {
      const mBtn = e.target.closest("[data-bp-mode]");
      if (mBtn) {
        mode = mBtn.getAttribute("data-bp-mode");
        render();
        return;
      }
      const jumpEl = e.target.closest("[data-jump]");
      if (jumpEl && onJumpChapter) {
        onJumpChapter(jumpEl.getAttribute("data-jump"));
      }
    });

    container.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const jumpEl = e.target.closest("[data-jump]");
        if (jumpEl && onJumpChapter) {
          e.preventDefault();
          onJumpChapter(jumpEl.getAttribute("data-jump"));
        }
      }
    });

    render();
  }

  // =========================================================================
  // 2. CHAPTER-SPECIFIC INTERACTIVE PRINCIPLE SIMULATORS
  // =========================================================================
  function mountChapterAnimation(code, host) {
    clearAnimations();
    if (!host) return;

    if (code === "2-1") {
      mountOttoCycle(host);
    } else if (code === "3-1") {
      mountLithiumRocking(host);
    } else if (code === "3-2") {
      mountPmsmMotor(host);
    } else if (code === "4-2") {
      mountAcCycle(host);
    } else if (code === "4-3") {
      mountHvPrecharge(host);
    } else if (code === "5-1") {
      mountDifferential(host);
    } else if (code === "7-2" || code === "8-2") {
      mountAbsSlip(host);
    } else {
      host.innerHTML = "";
      host.hidden = true;
      return;
    }
    host.hidden = false;
  }

  // --- 2-1: 4-STROKE OTTO ENGINE CUTAWAY ---
  function mountOttoCycle(host) {
    host.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <h3 class="sim-title">四冲程汽油机动态原理演示（曲轴 720° 循环）</h3>
            <p class="sim-sub">观察进排气门开闭、活塞上下止点往复与唯一做功冲程的能量转换</p>
          </div>
          <div class="sim-controls">
            <button type="button" class="sim-btn active" data-otto-play="1">${reducedMotion ? "启动演示" : "暂停"}</button>
            <button type="button" class="sim-btn" data-otto-deg="45">进气</button>
            <button type="button" class="sim-btn" data-otto-deg="240">压缩</button>
            <button type="button" class="sim-btn" data-otto-deg="390">做功 ★</button>
            <button type="button" class="sim-btn" data-otto-deg="620">排气</button>
          </div>
        </div>
        <div class="sim-stage-grid">
          <svg viewBox="0 0 360 250" class="sim-svg" aria-label="四冲程气缸活塞曲柄连杆动态剖面">
            <!-- Cylinder walls -->
            <rect x="125" y="42" width="110" height="118" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="4" rx="3"/>
            <!-- Gas chamber fill -->
            <rect id="otto-gas" x="127" y="46" width="106" height="40" fill="#38BDF8" fill-opacity="0.25"/>
            <!-- TDC / BDC markers -->
            <line x1="104" y1="54" x2="122" y2="54" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="3 2"/>
            <text x="98" y="58" text-anchor="end" font-size="10" fill="currentColor" opacity="0.6">上止点</text>
            <line x1="104" y1="114" x2="122" y2="114" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="3 2"/>
            <text x="98" y="118" text-anchor="end" font-size="10" fill="currentColor" opacity="0.6">下止点</text>

            <!-- Intake & Exhaust Valves -->
            <g id="otto-in-valve">
              <line x1="152" y1="16" x2="152" y2="44" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>
              <line x1="140" y1="44" x2="164" y2="44" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>
            </g>
            <g id="otto-ex-valve">
              <line x1="208" y1="16" x2="208" y2="44" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>
              <line x1="196" y1="44" x2="220" y2="44" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>
            </g>

            <!-- Spark Plug & Spark -->
            <rect x="175" y="20" width="10" height="22" rx="2" fill="currentColor" opacity="0.65"/>
            <circle id="otto-spark" cx="180" cy="48" r="10" fill="#EF4444" opacity="0"/>

            <!-- Crankcase circle -->
            <circle cx="180" cy="195" r="38" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="2" stroke-dasharray="4 3"/>

            <!-- Connecting Rod -->
            <line id="otto-rod" x1="180" y1="74" x2="180" y2="165" stroke="currentColor" stroke-opacity="0.55" stroke-width="7" stroke-linecap="round"/>

            <!-- Crank arm -->
            <line id="otto-crank" x1="180" y1="195" x2="180" y2="165" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
            <circle cx="180" cy="195" r="6" fill="currentColor"/>

            <!-- Piston -->
            <g id="otto-piston">
              <rect x="129" y="54" width="102" height="36" rx="4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/>
              <line x1="131" y1="62" x2="229" y2="62" stroke="#D62828" stroke-width="2"/>
              <line x1="131" y1="68" x2="229" y2="68" stroke="currentColor" stroke-opacity="0.5" stroke-width="2"/>
              <circle cx="180" cy="74" r="4" fill="currentColor"/>
            </g>
          </svg>

          <div class="sim-readout">
            <div class="sim-stat-big" id="otto-stroke-name">做功冲程（唯一产功）</div>
            <div class="sim-stat-row"><span>曲轴转角</span><strong id="otto-angle">390° / 720°</strong></div>
            <div class="sim-stat-row"><span>进 / 排气门</span><strong id="otto-valves">进气关 · 排气关</strong></div>
            <div class="sim-stat-row"><span>缸内压力 / 温度</span><strong id="otto-pt">3 ~ 5 MPa · 2200 ~ 2800 K</strong></div>
            <div class="sim-note" id="otto-note">火花塞点燃高压混合气推动活塞下行，经连杆驱动曲轴旋转对外输出有效功；其余三个冲程均为消耗能量的辅助冲程。</div>
          </div>
        </div>
      </div>
    `;

    let deg = 375;
    let playing = !reducedMotion;
    let rafId = null;

    const gasEl = host.querySelector("#otto-gas");
    const pistonEl = host.querySelector("#otto-piston");
    const rodEl = host.querySelector("#otto-rod");
    const crankEl = host.querySelector("#otto-crank");
    const inValveEl = host.querySelector("#otto-in-valve");
    const exValveEl = host.querySelector("#otto-ex-valve");
    const sparkEl = host.querySelector("#otto-spark");
    const nameEl = host.querySelector("#otto-stroke-name");
    const angleEl = host.querySelector("#otto-angle");
    const valvesEl = host.querySelector("#otto-valves");
    const ptEl = host.querySelector("#otto-pt");
    const noteEl = host.querySelector("#otto-note");
    const playBtn = host.querySelector("[data-otto-play]");

    const R = 30; // crank radius px -> stroke S = 2R = 60px (54 to 114)
    const L = 111; // rod length px
    const cx = 180, cy = 195;

    function updateFrame() {
      const rad = (deg * Math.PI) / 180;
      const jx = cx + R * Math.sin(rad);
      const jy = cy - R * Math.cos(rad);
      const dy = Math.sqrt(Math.max(100, L * L - (jx - cx) * (jx - cx)));
      const pinY = jy - dy; // at rad=0 (TDC): jy=165, pinY=165-111=54 + 20 offset
      const topY = pinY - 20;

      pistonEl.setAttribute("transform", `translate(0, ${topY - 54})`);
      crankEl.setAttribute("x2", jx.toFixed(1));
      crankEl.setAttribute("y2", jy.toFixed(1));
      rodEl.setAttribute("y1", (topY + 20).toFixed(1));
      rodEl.setAttribute("x2", jx.toFixed(1));
      rodEl.setAttribute("y2", jy.toFixed(1));
      gasEl.setAttribute("height", Math.max(8, topY - 44).toFixed(1));

      let inLift = 0, exLift = 0;
      if (deg < 180) {
        inLift = Math.sin((deg / 180) * Math.PI) * 9;
        gasEl.setAttribute("fill", "#0284C7");
        gasEl.setAttribute("fill-opacity", "0.22");
        nameEl.textContent = "1. 进气冲程（消耗能量）";
        nameEl.style.color = "#0284C7";
        valvesEl.textContent = "进气门开 · 排气门关";
        ptEl.textContent = "0.075~0.09 MPa · 370~440 K";
        noteEl.textContent = "活塞从上止点下行至下止点，气缸容积增大产生真空度吸入可燃混合气。";
      } else if (deg < 360) {
        const p = (deg - 180) / 180;
        gasEl.setAttribute("fill", "#D97706");
        gasEl.setAttribute("fill-opacity", (0.18 + p * 0.3).toFixed(2));
        nameEl.textContent = "2. 压缩冲程（消耗能量）";
        nameEl.style.color = "#B45309";
        valvesEl.textContent = "进、排气门均关闭";
        ptEl.textContent = "0.6~1.4 MPa · 600~800 K";
        noteEl.textContent = "活塞从下止点上行压缩混合气，温度与压力急剧升高（汽油机压缩比 9~14）。";
      } else if (deg < 540) {
        const p = (deg - 360) / 180;
        gasEl.setAttribute("fill", "#DC2626");
        gasEl.setAttribute("fill-opacity", (0.48 - p * 0.25).toFixed(2));
        nameEl.textContent = "3. 做功冲程（★ 唯一产功冲程）";
        nameEl.style.color = "#D62828";
        valvesEl.textContent = "进、排气门均关闭";
        ptEl.textContent = "瞬时 3~5 MPa · 2200~2800 K";
        noteEl.textContent = "火花塞在上止点附近跳火点燃混合气（上止点后10°达最大缸压），推动活塞→连杆→曲轴→飞轮输出转矩！";
      } else {
        exLift = Math.sin(((deg - 540) / 180) * Math.PI) * 9;
        gasEl.setAttribute("fill", "#64748B");
        gasEl.setAttribute("fill-opacity", "0.25");
        nameEl.textContent = "4. 排气冲程（消耗能量）";
        nameEl.style.color = "var(--ink-muted)";
        valvesEl.textContent = "排气门开 · 进气门关";
        ptEl.textContent = "0.105~0.115 MPa · 900~1200 K";
        noteEl.textContent = "飞轮储存的旋转惯性带动活塞上行将废气推出气缸，完成 720°（曲轴两周）四冲程循环。";
      }

      inValveEl.setAttribute("transform", `translate(0, ${inLift.toFixed(1)})`);
      exValveEl.setAttribute("transform", `translate(0, ${exLift.toFixed(1)})`);
      sparkEl.setAttribute("opacity", deg >= 354 && deg <= 382 ? "0.9" : "0");
      angleEl.textContent = `${Math.floor(deg)}° / 720°`;
    }

    function loop() {
      if (playing) {
        deg = (deg + 2.2) % 720;
        updateFrame();
      }
      rafId = requestAnimationFrame(loop);
    }

    host.addEventListener("click", (e) => {
      const pBtn = e.target.closest("[data-otto-play]");
      if (pBtn) {
        playing = !playing;
        playBtn.textContent = playing ? "暂停" : "播放动画";
        playBtn.classList.toggle("active", playing);
        return;
      }
      const dBtn = e.target.closest("[data-otto-deg]");
      if (dBtn) {
        deg = Number(dBtn.getAttribute("data-otto-deg"));
        updateFrame();
      }
    });

    updateFrame();
    rafId = requestAnimationFrame(loop);
    activeCleanup.push(() => cancelAnimationFrame(rafId));
  }

  // --- 3-2: PMSM ROTATING MAGNETIC FIELD & PHASE REVERSAL ---
  function mountPmsmMotor(host) {
    host.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <h3 class="sim-title">永磁同步电机（PMSM）旋转磁场与换相倒车演示</h3>
            <p class="sim-sub">PPT 标红核心：磁通沿磁阻最小路径闭合，磁引力拉动永磁转子跟随定子旋转磁场同步旋转</p>
          </div>
          <div class="sim-controls">
            <button type="button" class="sim-btn active" data-pmsm-dir="1">正转驱动 (DC→AC)</button>
            <button type="button" class="sim-btn" data-pmsm-dir="-1">换相倒车 (反转)</button>
            <button type="button" class="sim-btn" data-pmsm-dir="0">暂停定格</button>
          </div>
        </div>
        <div class="sim-stage-grid">
          <svg viewBox="0 0 320 240" class="sim-svg" aria-label="永磁同步电机定子旋转磁场与转子同步旋转">
            <!-- Stator ring -->
            <circle cx="160" cy="120" r="92" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="18"/>
            <!-- 3-phase coils U, V, W -->
            <circle id="coil-u1" cx="160" cy="28" r="13" fill="#EF4444"/>
            <text x="160" y="32" text-anchor="middle" font-size="10" fill="#FFF" font-weight="700">U</text>
            <circle id="coil-u2" cx="160" cy="212" r="13" fill="#EF4444" opacity="0.4"/>

            <circle id="coil-v1" cx="240" cy="166" r="13" fill="#16A34A"/>
            <text x="240" y="170" text-anchor="middle" font-size="10" fill="#FFF" font-weight="700">V</text>
            <circle id="coil-v2" cx="80" cy="74" r="13" fill="#16A34A" opacity="0.4"/>

            <circle id="coil-w1" cx="80" cy="166" r="13" fill="#2563EB"/>
            <text x="80" y="170" text-anchor="middle" font-size="10" fill="#FFF" font-weight="700">W</text>
            <circle id="coil-w2" cx="240" cy="74" r="13" fill="#2563EB" opacity="0.4"/>

            <!-- Stator magnetic field ring indicator -->
            <g id="pmsm-field">
              <ellipse cx="160" cy="120" rx="44" ry="74" fill="none" stroke="#D62828" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="5 4"/>
              <circle cx="160" cy="46" r="5" fill="#D62828"/>
            </g>

            <!-- Permanent Magnet Rotor (N / S) -->
            <g id="pmsm-rotor">
              <circle cx="160" cy="120" r="50" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.3" stroke-width="2"/>
              <path d="M142,120 L142,76 A18,18 0 0,1 178,76 L178,120 Z" fill="#D62828"/>
              <path d="M142,120 L142,164 A18,18 0 0,0 178,164 L178,120 Z" fill="#2563EB"/>
              <text x="160" y="98" text-anchor="middle" fill="#FFF" font-size="13" font-weight="700">N</text>
              <text x="160" y="150" text-anchor="middle" fill="#FFF" font-size="13" font-weight="700">S</text>
              <circle cx="160" cy="120" r="7" fill="#FFF" stroke="#141517" stroke-width="2"/>
            </g>
          </svg>

          <div class="sim-readout">
            <div class="sim-stat-big" id="pmsm-mode-label">正弦波三相逆变 · 同步正转</div>
            <div class="sim-stat-row"><span>U / V / W 瞬时激励</span><strong id="pmsm-uvw">+0.98 · -0.42 · -0.56</strong></div>
            <div class="sim-stat-row"><span>转差率（同步特征）</span><strong>0（转子转速 = 旋转磁场转速）</strong></div>
            <div class="sim-stat-row"><span>倒挡实现方式</span><strong>MCU 调换任意两相电流相序（无需倒挡齿轮）</strong></div>
            <div class="sim-note">IGBT 按控制主板 SPWM 信号调节频率（改变转速）与幅值（改变电压）；旋变传感器实时反馈转子位置与转速。</div>
          </div>
        </div>
      </div>
    `;

    let theta = 0;
    let dir = reducedMotion ? 0 : 1;
    let rafId = null;

    const rotorEl = host.querySelector("#pmsm-rotor");
    const fieldEl = host.querySelector("#pmsm-field");
    const uvwEl = host.querySelector("#pmsm-uvw");
    const labelEl = host.querySelector("#pmsm-mode-label");
    const btns = host.querySelectorAll("[data-pmsm-dir]");

    function render() {
      const deg = (theta * 180) / Math.PI;
      fieldEl.setAttribute("transform", `rotate(${deg.toFixed(1)} 160 120)`);
      rotorEl.setAttribute("transform", `rotate(${deg.toFixed(1)} 160 120)`);
      const iu = Math.cos(theta);
      const iv = Math.cos(theta - (2 * Math.PI) / 3);
      const iw = Math.cos(theta + (2 * Math.PI) / 3);
      uvwEl.textContent = `U:${iu >= 0 ? "+" : ""}${iu.toFixed(2)}  V:${iv >= 0 ? "+" : ""}${iv.toFixed(2)}  W:${iw >= 0 ? "+" : ""}${iw.toFixed(2)}`;
      host.querySelector("#coil-u1").setAttribute("opacity", (0.35 + 0.65 * Math.abs(iu)).toFixed(2));
      host.querySelector("#coil-v1").setAttribute("opacity", (0.35 + 0.65 * Math.abs(iv)).toFixed(2));
      host.querySelector("#coil-w1").setAttribute("opacity", (0.35 + 0.65 * Math.abs(iw)).toFixed(2));
    }

    function loop() {
      if (dir !== 0) {
        theta += dir * 0.035;
        render();
      }
      rafId = requestAnimationFrame(loop);
    }

    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pmsm-dir]");
      if (!b) return;
      dir = Number(b.getAttribute("data-pmsm-dir"));
      btns.forEach((el) => el.classList.toggle("active", el === b));
      labelEl.textContent =
        dir === 1
          ? "正弦波三相逆变 · 同步正转"
          : dir === -1
          ? "相序调换 (U-W-V) · 反向旋转倒车"
          : "磁场与永磁转子磁极锁定定格";
    });

    render();
    rafId = requestAnimationFrame(loop);
    activeCleanup.push(() => cancelAnimationFrame(rafId));
  }

  // --- 4-3: HV PRE-CHARGE CONTACTOR & HVIL INTERLOCK SIMULATOR ---
  function mountHvPrecharge(host) {
    host.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <h3 class="sim-title">高压上电四步预充时序与 HVIL 高压互锁仿真</h3>
            <p class="sim-sub">直观理解为何必须先闭合预充接触器给预充电容稳压，以及低压互锁断开时的瞬时断电保护</p>
          </div>
          <div class="sim-controls">
            <button type="button" class="sim-btn active" data-hv-act="poweron">模拟标准上电 (4步)</button>
            <button type="button" class="sim-btn" data-hv-act="poweroff">模拟标准下电</button>
            <button type="button" class="sim-btn" data-hv-act="hvil">拔断高压互锁 HVIL</button>
          </div>
        </div>
        <div class="sim-stage-grid">
          <svg viewBox="0 0 420 220" class="sim-svg" aria-label="高压接触器预充电路图">
            <!-- Battery Pack -->
            <rect x="18" y="50" width="76" height="120" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.35" stroke-width="2"/>
            <text x="56" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">动力电池</text>
            <text x="56" y="124" text-anchor="middle" font-size="12" fill="#D62828" font-weight="700">394 V</text>

            <!-- Positive Rail + Main Positive Contactor K+ -->
            <line x1="94" y1="74" x2="175" y2="74" stroke="#D62828" stroke-width="3"/>
            <line id="sw-pos" x1="175" y1="74" x2="218" y2="54" stroke="#D62828" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="220" y1="74" x2="328" y2="74" stroke="#D62828" stroke-width="3"/>
            <text x="197" y="45" text-anchor="middle" font-size="11" fill="currentColor" font-weight="600">主正接触器</text>

            <!-- Pre-charge Branch (Kp + Resistor Rp) -->
            <path d="M 135,74 L 135,115 L 170,115" fill="none" stroke="#D97706" stroke-width="2.5"/>
            <line id="sw-pre" x1="170" y1="115" x2="206" y2="99" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
            <rect x="215" y="107" width="38" height="16" rx="3" fill="none" stroke="#D97706" stroke-width="2"/>
            <text x="234" y="119" text-anchor="middle" font-size="9" fill="#D97706" font-weight="700">电阻</text>
            <path d="M 253,115 L 275,115 L 275,74" fill="none" stroke="#D97706" stroke-width="2.5"/>
            <text x="188" y="133" text-anchor="middle" font-size="10" fill="#D97706" font-weight="600">预充接触器</text>

            <!-- Negative Rail + Main Negative Contactor K- -->
            <line x1="94" y1="154" x2="175" y2="154" stroke="#2563EB" stroke-width="3"/>
            <line id="sw-neg" x1="175" y1="154" x2="218" y2="136" stroke="#2563EB" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="220" y1="154" x2="328" y2="154" stroke="#2563EB" stroke-width="3"/>
            <text x="197" y="174" text-anchor="middle" font-size="11" fill="currentColor" font-weight="600">主负接触器</text>

            <!-- Pre-charge Capacitor C -->
            <line x1="305" y1="74" x2="305" y2="106" stroke="currentColor" stroke-width="2.5"/>
            <line x1="291" y1="106" x2="319" y2="106" stroke="currentColor" stroke-width="3"/>
            <line x1="291" y1="118" x2="319" y2="118" stroke="currentColor" stroke-width="3"/>
            <line x1="305" y1="118" x2="305" y2="154" stroke="currentColor" stroke-width="2.5"/>
            <text x="305" y="136" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.75">预充电容</text>

            <!-- MCU Load -->
            <rect x="328" y="56" width="74" height="114" rx="8" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.35" stroke-width="2"/>
            <text x="365" y="106" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">MCU</text>
            <text id="hv-cap-txt" x="365" y="128" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">0 V</text>

            <!-- 12V Low-Voltage HVIL Loop -->
            <rect id="hvil-loop" x="18" y="190" width="384" height="20" rx="10" fill="none" stroke="#16794B" stroke-width="2" stroke-dasharray="5 3"/>
            <text id="hvil-txt" x="210" y="204" text-anchor="middle" font-size="10" fill="#16794B" font-weight="700">12V 低压高压互锁 (HVIL) 回路完整</text>
          </svg>

          <div class="sim-readout">
            <div class="sim-stat-big" id="hv-step-title">待机下电状态</div>
            <div class="sim-stat-row"><span>预充电容电压</span><strong id="hv-volt">0 V / 394 V</strong></div>
            <div class="sim-stat-row"><span>接触器状态</span><strong id="hv-sw-state">预充断 · 主负断 · 主正断</strong></div>
            <div class="sim-note" id="hv-note">点击上方「模拟标准上电」，观察“预充合 → 负极合 → 正极合 → 预充断”四步防冲击流程。</div>
          </div>
        </div>
      </div>
    `;

    let timers = [];
    function clearTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
    }
    activeCleanup.push(clearTimers);

    const swPos = host.querySelector("#sw-pos");
    const swNeg = host.querySelector("#sw-neg");
    const swPre = host.querySelector("#sw-pre");
    const capTxt = host.querySelector("#hv-cap-txt");
    const hvilLoop = host.querySelector("#hvil-loop");
    const hvilTxt = host.querySelector("#hvil-txt");
    const titleEl = host.querySelector("#hv-step-title");
    const voltEl = host.querySelector("#hv-volt");
    const stateEl = host.querySelector("#hv-sw-state");
    const noteEl = host.querySelector("#hv-note");

    function setSwitches(pre, neg, pos, volt, hvilOk) {
      swPre.setAttribute("y2", pre ? "115" : "99");
      swNeg.setAttribute("y2", neg ? "154" : "136");
      swPos.setAttribute("y2", pos ? "74" : "54");
      capTxt.textContent = `${volt} V`;
      voltEl.textContent = `${volt} V / 394 V`;
      stateEl.textContent = `预充${pre ? "合" : "断"} · 主负${neg ? "合" : "断"} · 主正${pos ? "合" : "断"}`;
      hvilLoop.setAttribute("stroke", hvilOk ? "#16794B" : "#D62828");
      hvilTxt.setAttribute("fill", hvilOk ? "#16794B" : "#D62828");
      hvilTxt.textContent = hvilOk
        ? "12V 低压高压互锁 (HVIL) 回路完整"
        : "⚠ 低压互锁 (HVIL) 回路断开！紧急切断全部高压接触器";
    }

    function runPowerOn() {
      clearTimers();
      setSwitches(true, false, false, 15, true);
      titleEl.textContent = "上电第 1 步：预充接触器闭合";
      titleEl.style.color = "#B45309";
      noteEl.textContent = "BMS 先吸合预充接触器，准备通过串联限流电阻对母线预充电容柔和充电。";

      timers.push(
        setTimeout(() => {
          setSwitches(true, true, false, 385, true);
          titleEl.textContent = "上电第 2 步：主负接触器闭合（限流预充）";
          noteEl.textContent = "主负闭合形成预充回路，母线预充电容电压平稳升至接近 394V，避免启动瞬间大电流冲击动力电池与触点！";
        }, 1050)
      );
      timers.push(
        setTimeout(() => {
          setSwitches(true, true, true, 394, true);
          titleEl.textContent = "上电第 3 步：主正接触器闭合";
          titleEl.style.color = "#16794B";
          noteEl.textContent = "两端压差趋零后主正接触器无电弧吸合，高压主回路正式导通。";
        }, 2200)
      );
      timers.push(
        setTimeout(() => {
          setSwitches(false, true, true, 394, true);
          titleEl.textContent = "上电第 4 步：预充接触器断开（上电完成）";
          noteEl.textContent = "预充支路退出，动力电池经高压配电盒稳定向 MCU、电动压缩机、PTC 与 DC/DC 供电。";
        }, 3250)
      );
    }

    host.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hv-act]");
      if (!btn) return;
      host.querySelectorAll("[data-hv-act]").forEach((b) => b.classList.toggle("active", b === btn));
      const act = btn.getAttribute("data-hv-act");
      clearTimers();

      if (act === "poweron") {
        runPowerOn();
      } else if (act === "poweroff") {
        setSwitches(false, true, false, 180, true);
        titleEl.textContent = "下电第 1 步：先断开主正接触器";
        titleEl.style.color = "#B45309";
        noteEl.textContent = "下电顺序：先断正极接触器 → 后断负极接触器，再由 MCU 内部放电电阻泄放电容残余高压。";
        timers.push(
          setTimeout(() => {
            setSwitches(false, false, false, 0, true);
            titleEl.textContent = "下电第 2 步：主负断开 · 放电电阻泄放至 0V";
            titleEl.style.color = "var(--ink)";
            noteEl.textContent = "若放电电路故障，控制器在报送放电超时故障的同时必须切断高压供电！";
          }, 1100)
        );
      } else if (act === "hvil") {
        setSwitches(false, false, false, 0, false);
        titleEl.textContent = "高压互锁（HVIL）触发紧急断电保护";
        titleEl.style.color = "#D62828";
        noteEl.textContent = "考点：高压互锁使用【低压信号】（绝非高压信号）监测所有高压连接器连续性，断开即切断高压防拉弧伤人。";
      }
    });

    if (!reducedMotion) runPowerOn();
  }

  // --- 5-1: DIFFERENTIAL CORNERING WHEEL SPEED DEMO ---
  function mountDifferential(host) {
    host.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <h3 class="sim-title">行星锥齿轮差速器：转弯内外轮差速演示</h3>
            <p class="sim-sub">拖动转向滑块，观察左右半轴如何以不同角速度转动（n左 + n右 = 2·n壳）以避免轮胎拖滑打滑</p>
          </div>
          <div class="sim-controls" style="align-items:center;gap:10px;">
            <span style="font-size:0.82rem;color:var(--ink-muted)">左转弯</span>
            <input type="range" id="diff-steer" min="-45" max="45" value="-28" aria-label="转向角度调节" style="width:150px;accent-color:var(--signal-red);">
            <span style="font-size:0.82rem;color:var(--ink-muted)">右转弯</span>
          </div>
        </div>
        <div class="sim-stage-grid">
          <svg viewBox="0 0 340 210" class="sim-svg" aria-label="主减速器差速器与左右驱动半轴转速演示">
            <!-- Driveshaft -->
            <rect x="163" y="18" width="14" height="62" rx="3" fill="currentColor" opacity="0.35"/>
            <!-- Differential Housing -->
            <rect x="130" y="76" width="80" height="58" rx="10" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.35" stroke-width="2"/>
            <text x="170" y="109" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">主减速+差速器</text>

            <!-- Left & Right Half-shafts (with 2 CV joints each) -->
            <line x1="58" y1="105" x2="130" y2="105" stroke="currentColor" stroke-width="5"/>
            <circle cx="124" cy="105" r="5" fill="#D62828"/>
            <circle cx="64" cy="105" r="5" fill="#D62828"/>

            <line x1="210" y1="105" x2="282" y2="105" stroke="currentColor" stroke-width="5"/>
            <circle cx="216" cy="105" r="5" fill="#D62828"/>
            <circle cx="276" cy="105" r="5" fill="#D62828"/>

            <!-- Left Wheel with rotating spokes -->
            <g id="diff-wl-box">
              <rect x="28" y="55" width="30" height="100" rx="8" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2"/>
              <line id="diff-wl-bar" x1="29" y1="80" x2="57" y2="80" stroke="#D62828" stroke-width="4"/>
            </g>
            <!-- Right Wheel -->
            <g id="diff-wr-box">
              <rect x="282" y="55" width="30" height="100" rx="8" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2"/>
              <line id="diff-wr-bar" x1="283" y1="80" x2="311" y2="80" stroke="#16794B" stroke-width="4"/>
            </g>

            <text id="diff-lbl-l" x="43" y="178" text-anchor="middle" font-size="11" font-weight="700" fill="#D62828">内侧轮 72 rpm</text>
            <text id="diff-lbl-r" x="297" y="178" text-anchor="middle" font-size="11" font-weight="700" fill="#16794B">外侧轮 128 rpm</text>
          </svg>

          <div class="sim-readout">
            <div class="sim-stat-big" id="diff-state">左转弯差速状态（外快内慢）</div>
            <div class="sim-stat-row"><span>差速器四大作用</span><strong>分配转矩 · 不同角速度 · 保动力传递 · 防打滑</strong></div>
            <div class="sim-stat-row"><span>驱动半轴配置</span><strong>内侧三销式（可伸缩）+ 外侧球笼式等速万向节</strong></div>
            <div class="sim-note">转弯时外侧车轮滚过路程长、内侧短；差速器行星齿轮自转，使两输出半轴以不同角速度旋转，避免轮胎与地面拖滑磨损。</div>
          </div>
        </div>
      </div>
    `;

    const slider = host.querySelector("#diff-steer");
    const wlBar = host.querySelector("#diff-wl-bar");
    const wrBar = host.querySelector("#diff-wr-bar");
    const lblL = host.querySelector("#diff-lbl-l");
    const lblR = host.querySelector("#diff-lbl-r");
    const stateEl = host.querySelector("#diff-state");
    const wlBox = host.querySelector("#diff-wl-box");
    const wrBox = host.querySelector("#diff-wr-box");

    let posL = 0, posR = 0, rafId = null;

    function update() {
      const steer = Number(slider.value);
      const base = 100;
      const rpmL = Math.round(base + steer);
      const rpmR = Math.round(base - steer);

      wlBox.setAttribute("transform", `rotate(${(steer * 0.35).toFixed(1)} 43 105)`);
      wrBox.setAttribute("transform", `rotate(${(steer * 0.35).toFixed(1)} 297 105)`);

      lblL.textContent = `左轮 ${rpmL} rpm`;
      lblR.textContent = `右轮 ${rpmR} rpm`;
      stateEl.textContent =
        Math.abs(steer) <= 3
          ? "直线等速行驶（左右轮转速相等 100 = 100）"
          : steer < 0
          ? `左转弯差速（左内轮慢 ${rpmL} < 右外轮快 ${rpmR}）`
          : `右转弯差速（左外轮快 ${rpmL} > 右内轮慢 ${rpmR}）`;

      if (!reducedMotion) {
        posL = (posL + rpmL * 0.018) % 86;
        posR = (posR + rpmR * 0.018) % 86;
        wlBar.setAttribute("y1", (62 + posL).toFixed(1));
        wlBar.setAttribute("y2", (62 + posL).toFixed(1));
        wrBar.setAttribute("y1", (62 + posR).toFixed(1));
        wrBar.setAttribute("y2", (62 + posR).toFixed(1));
      }
      rafId = requestAnimationFrame(update);
    }

    rafId = requestAnimationFrame(update);
    activeCleanup.push(() => cancelAnimationFrame(rafId));
  }

  // --- 7-2 & 8-2: SLIP RATIO S=20% & ABS BRAKING EXPERIMENT ---
  function mountAbsSlip(host) {
    host.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <h3 class="sim-title">制动滑移率 S ≈ 20% 附着峰值与 ABS 防抱死实验</h3>
            <p class="sim-sub">拖动滑移率滑块或切换 ABS / 抱死工况，验证为何 S=100% 抱死时横向附着系数趋于 0 而丧失转向并甩尾</p>
          </div>
          <div class="sim-controls" style="align-items:center;gap:8px;">
            <button type="button" class="sim-btn active" data-slip-set="20">ABS 黄金区 (S=20%)</button>
            <button type="button" class="sim-btn" data-slip-set="100">无 ABS 抱死 (S=100%)</button>
            <input type="range" id="slip-slider" min="0" max="100" value="20" aria-label="滑移率S百分比" style="width:120px;accent-color:var(--signal-red);">
          </div>
        </div>
        <div class="sim-stage-grid">
          <svg viewBox="0 0 360 215" class="sim-svg" aria-label="纵向与横向附着系数随滑移率变化曲线">
            <!-- Axes -->
            <line x1="44" y1="176" x2="336" y2="176" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
            <line x1="44" y1="22" x2="44" y2="176" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.5"/>
            <text x="190" y="204" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.75">滑移率 S (%)</text>
            <text x="44" y="191" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.6">0</text>
            <text x="102" y="191" text-anchor="middle" font-size="10" fill="#D62828" font-weight="700">20%</text>
            <text x="190" y="191" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.6">50%</text>
            <text x="334" y="191" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.6">100%</text>

            <!-- 20% optimal zone band -->
            <rect x="88" y="24" width="28" height="152" fill="#16794B" fill-opacity="0.1"/>

            <!-- Longitudinal Adhesion Curve phi_b (solid red, peaks at S=20%) -->
            <path d="M 44,176 C 64,85 84,36 102,36 C 135,36 220,58 334,74" fill="none" stroke="#D62828" stroke-width="3"/>
            <text x="246" y="55" font-size="12" fill="#D62828" font-weight="700">纵向附着 φB</text>

            <!-- Lateral Adhesion Curve phi_s (dashed blue, drops to near 0 at 100%) -->
            <path d="M 44,44 C 82,48 105,62 145,104 C 195,150 265,169 334,173" fill="none" stroke="#0284C7" stroke-width="2.5" stroke-dasharray="6 4"/>
            <text x="232" y="152" font-size="12" fill="#0284C7" font-weight="700">横向附着 φS</text>

            <!-- Interactive cursor line & dots -->
            <line id="slip-cursor" x1="102" y1="24" x2="102" y2="176" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>
            <circle id="slip-dot-b" cx="102" cy="36" r="5.5" fill="#D62828"/>
            <circle id="slip-dot-s" cx="102" cy="60" r="5.5" fill="#0284C7"/>
          </svg>

          <div class="sim-readout">
            <div class="sim-stat-big" id="slip-title">滑移率 S = 20%（边滚边滑 · 最佳制动）</div>
            <div class="sim-stat-row"><span>纵向附着系数 φB（制动力）</span><strong id="slip-pb">0.92（峰值最大，制动距离最短）</strong></div>
            <div class="sim-stat-row"><span>横向附着系数 φS（转向防侧滑）</span><strong id="slip-ps">0.78（仍具备充足转向与抗侧滑力）</strong></div>
            <div class="sim-note" id="slip-note">作业必考：各种路面上滑移率在 20% 左右时纵向附着系数最大；若 S=100% 完全抱死，横向附着系数趋于 0（绝非最大！），车辆失去转向并极易侧滑甩尾。</div>
          </div>
        </div>
      </div>
    `;

    const slider = host.querySelector("#slip-slider");
    const cursor = host.querySelector("#slip-cursor");
    const dotB = host.querySelector("#slip-dot-b");
    const dotS = host.querySelector("#slip-dot-s");
    const titleEl = host.querySelector("#slip-title");
    const pbEl = host.querySelector("#slip-pb");
    const psEl = host.querySelector("#slip-ps");
    const btns = host.querySelectorAll("[data-slip-set]");

    function evalPhiB(s) {
      if (s <= 20) return 0.92 * Math.sin(((s / 20) * Math.PI) / 2);
      return 0.92 - ((s - 20) / 80) * 0.24;
    }
    function evalPhiS(s) {
      return Math.max(0.02, 0.88 * Math.pow(1 - s / 102, 1.55));
    }

    function update(s) {
      const x = 44 + (s / 100) * 290;
      const pb = evalPhiB(s);
      const ps = evalPhiS(s);
      const yb = 176 - (pb / 0.95) * 142;
      const ys = 176 - (ps / 0.95) * 142;

      cursor.setAttribute("x1", x.toFixed(1));
      cursor.setAttribute("x2", x.toFixed(1));
      dotB.setAttribute("cx", x.toFixed(1));
      dotB.setAttribute("cy", yb.toFixed(1));
      dotS.setAttribute("cx", x.toFixed(1));
      dotS.setAttribute("cy", ys.toFixed(1));

      if (s >= 14 && s <= 26) {
        titleEl.textContent = `滑移率 S = ${s}%（★ ABS 黄金控制区）`;
        titleEl.style.color = "#16794B";
      } else if (s >= 85) {
        titleEl.textContent = `滑移率 S = ${s}%（⚠ 车轮抱死拖滑 · 失控危险）`;
        titleEl.style.color = "#D62828";
      } else if (s < 14) {
        titleEl.textContent = `滑移率 S = ${s}%（接近纯滚动阶段）`;
        titleEl.style.color = "var(--ink)";
      } else {
        titleEl.textContent = `滑移率 S = ${s}%（滑移偏大 · 侧向稳定下降）`;
        titleEl.style.color = "#B45309";
      }

      pbEl.textContent = `${pb.toFixed(2)}${s >= 16 && s <= 24 ? "（纵向峰值，制动最强）" : ""}`;
      psEl.textContent = `${ps.toFixed(2)}${s >= 90 ? "（趋近于 0！丧失转向且易甩尾）" : ""}`;
    }

    slider.addEventListener("input", () => {
      btns.forEach((b) => b.classList.remove("active"));
      update(Number(slider.value));
    });

    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-slip-set]");
      if (!b) return;
      const val = Number(b.getAttribute("data-slip-set"));
      slider.value = String(val);
      btns.forEach((el) => el.classList.toggle("active", el === b));
      update(val);
    });

    update(20);
  }

  // --- 3-1: LITHIUM-ION ROCKING-CHAIR BATTERY ANIMATION ---
  function mountLithiumRocking(host) {
    host.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <h3 class="sim-title">锂离子“摇椅电池”充放电嵌入/脱出动态演示</h3>
            <p class="sim-sub">PPT 标红材料：正极铝箔 + 磷酸铁锂/三元 · 负极铜箔 + 石墨(LiXC6) · 微孔聚丙烯隔膜（通 Li+ 阻电子）</p>
          </div>
          <div class="sim-controls">
            <button type="button" class="sim-btn active" data-li-mode="discharge">放电驱动（正→负？负→正！）</button>
            <button type="button" class="sim-btn" data-li-mode="charge">充电过程（正极脱嵌→负极嵌入）</button>
          </div>
        </div>
        <div class="sim-stage-grid">
          <svg viewBox="0 0 380 210" class="sim-svg" aria-label="锂离子电池正负极与隔膜充放电示意图">
            <!-- External wire & load/charger -->
            <path d="M 68,48 L 68,20 L 312,20 L 312,48" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="2.5"/>
            <rect x="150" y="8" width="80" height="24" rx="12" fill="var(--surface)" stroke="currentColor" stroke-width="1.5"/>
            <text id="li-ext-lbl" x="190" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">驱动电机负载</text>
            <path id="li-elec-flow" d="M 312,20 L 68,20" fill="none" stroke="#0284C7" stroke-width="3" class="flow-line flow-fwd"/>

            <!-- Cathode (Positive: Al foil + LFP/NCM) -->
            <rect x="36" y="48" width="16" height="136" fill="#94A3B8"/>
            <rect x="52" y="48" width="66" height="136" rx="4" fill="#D62828" fill-opacity="0.14" stroke="#D62828" stroke-width="1.5"/>
            <text x="85" y="70" text-anchor="middle" font-size="11" font-weight="700" fill="#D62828">正极 (+)</text>
            <text x="85" y="86" text-anchor="middle" font-size="9.5" fill="currentColor">铝箔 · 铁锂/三元</text>

            <!-- Separator (Third Electrode: allows Li+, blocks e-) -->
            <rect x="182" y="46" width="16" height="140" rx="3" fill="#D97706" fill-opacity="0.2" stroke="#D97706" stroke-width="1.5" stroke-dasharray="4 3"/>
            <text x="190" y="200" text-anchor="middle" font-size="10" fill="#B45309" font-weight="700">聚丙烯微孔隔膜 (0.03~0.12μm)</text>

            <!-- Anode (Negative: Cu foil + Graphite LiXC6) -->
            <rect x="262" y="48" width="66" height="136" rx="4" fill="#2563EB" fill-opacity="0.13" stroke="#2563EB" stroke-width="1.5"/>
            <rect x="328" y="48" width="16" height="136" fill="#B45309"/>
            <text x="295" y="70" text-anchor="middle" font-size="11" font-weight="700" fill="#2563EB">负极 (-)</text>
            <text x="295" y="86" text-anchor="middle" font-size="9.5" fill="currentColor">铜箔 · 石墨LiXC6</text>

            <!-- Moving Li+ ions inside LiPF6 electrolyte -->
            <g id="li-ions">
              <circle class="li-dot" cx="190" cy="112" r="9" fill="#16794B"/><text class="li-txt" x="190" y="116" text-anchor="middle" font-size="9" fill="#FFF" font-weight="700">Li+</text>
              <circle class="li-dot" cx="140" cy="142" r="9" fill="#16794B"/><text class="li-txt" x="140" y="146" text-anchor="middle" font-size="9" fill="#FFF" font-weight="700">Li+</text>
              <circle class="li-dot" cx="240" cy="166" r="9" fill="#16794B"/><text class="li-txt" x="240" y="170" text-anchor="middle" font-size="9" fill="#FFF" font-weight="700">Li+</text>
            </g>
          </svg>

          <div class="sim-readout">
            <div class="sim-stat-big" id="li-title">放电过程：Li+ 由负极穿过隔膜嵌入正极</div>
            <div class="sim-stat-row"><span>内部电解液 (LiPF6)</span><strong id="li-in-dir">Li+ 离子：负极 → 隔膜 → 正极</strong></div>
            <div class="sim-stat-row"><span>外部电路电子 e-</span><strong id="li-out-dir">电子受隔膜阻挡，经外电路驱动电机回正极</strong></div>
            <div class="sim-note">隔膜被称为“电池第三极”：只允许锂离子 Li+ 往返通过，严禁电子 e- 通过以防内部短路。</div>
          </div>
        </div>
      </div>
    `;

    let mode = "discharge";
    let t = 0, rafId = null;
    const dots = host.querySelectorAll(".li-dot");
    const txts = host.querySelectorAll(".li-txt");
    const extLbl = host.querySelector("#li-ext-lbl");
    const elecFlow = host.querySelector("#li-elec-flow");
    const titleEl = host.querySelector("#li-title");
    const inDir = host.querySelector("#li-in-dir");
    const outDir = host.querySelector("#li-out-dir");

    function step() {
      if (!reducedMotion) {
        t = (t + 0.008) % 1;
        dots.forEach((d, idx) => {
          const p = (t + idx * 0.33) % 1;
          const x = mode === "discharge" ? 285 - p * 200 : 85 + p * 200;
          d.setAttribute("cx", x.toFixed(1));
          txts[idx].setAttribute("x", x.toFixed(1));
        });
      }
      rafId = requestAnimationFrame(step);
    }

    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-li-mode]");
      if (!b) return;
      mode = b.getAttribute("data-li-mode");
      host.querySelectorAll("[data-li-mode]").forEach((el) => el.classList.toggle("active", el === b));
      const isDis = mode === "discharge";
      extLbl.textContent = isDis ? "驱动电机负载" : "外部充电器";
      elecFlow.setAttribute("d", isDis ? "M 312,20 L 68,20" : "M 68,20 L 312,20");
      titleEl.textContent = isDis ? "放电过程：Li+ 从负极脱出嵌入正极" : "充电过程：Li+ 从正极脱出嵌入负极石墨层";
      inDir.textContent = isDis ? "Li+ 离子：负极 → 隔膜 → 正极" : "Li+ 离子：正极 → 隔膜 → 负极";
      outDir.textContent = isDis ? "电子 e-：负极 → 外电路负载 → 正极" : "电子 e-：正极 → 充电器推动 → 负极";
    });

    rafId = requestAnimationFrame(step);
    activeCleanup.push(() => cancelAnimationFrame(rafId));
  }

  // --- 4-2: AUTOMOTIVE A/C REFRIGERATION CYCLE ANIMATION ---
  function mountAcCycle(host) {
    host.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <h3 class="sim-title">汽车空调 R134a 制冷循环动态演示（必考：谁散热、谁吸热）</h3>
            <p class="sim-sub">红色管路为高温高压放热段（冷凝器散热），蓝色管路为低温低压制冷段（蒸发器吸热）</p>
          </div>
        </div>
        <div class="sim-stage-grid">
          <svg viewBox="0 0 380 205" class="sim-svg" aria-label="汽车空调压缩机冷凝器膨胀阀蒸发器循环">
            <!-- High pressure hot side (red animated loop) -->
            <path d="M 190,40 L 315,40 L 315,162 L 190,162" fill="none" stroke="#D62828" stroke-width="4" class="flow-line flow-fwd"/>
            <!-- Low pressure cold side (blue animated loop) -->
            <path d="M 190,162 L 65,162 L 65,40 L 190,40" fill="none" stroke="#0284C7" stroke-width="4" class="flow-line flow-fwd"/>

            <!-- Top: Compressor -->
            <rect x="142" y="20" width="96" height="40" rx="8" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>
            <text x="190" y="44" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">1. 压缩机 (增压升温)</text>

            <!-- Right: Condenser (Heat Dissipation) -->
            <rect x="262" y="74" width="104" height="58" rx="8" fill="var(--signal-red-bg)" stroke="#D62828" stroke-width="2"/>
            <text x="314" y="99" text-anchor="middle" font-size="12" font-weight="700" fill="#D62828">2. 冷凝器</text>
            <text x="314" y="118" text-anchor="middle" font-size="10.5" font-weight="700" fill="#D62828">★ 散热部件 (液化)</text>

            <!-- Bottom: Expansion Valve -->
            <rect x="142" y="142" width="96" height="40" rx="8" fill="var(--surface)" stroke="currentColor" stroke-width="2"/>
            <text x="190" y="166" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">3. 膨胀阀 (节流降压)</text>

            <!-- Left: Evaporator (Heat Absorption) -->
            <rect x="14" y="74" width="104" height="58" rx="8" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
            <text x="66" y="99" text-anchor="middle" font-size="12" font-weight="700" fill="#0284C7">4. 蒸发器</text>
            <text x="66" y="118" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0284C7">★ 吸热部件 (汽化)</text>
          </svg>

          <div class="sim-readout">
            <div class="sim-stat-big">车头冷凝器放热 · 车内蒸发器吸热</div>
            <div class="sim-stat-row"><span>真题填空第 1 空（散热部件）</span><strong style="color:var(--signal-red)">冷凝器</strong></div>
            <div class="sim-stat-row"><span>真题填空第 2 空（吸热部件）</span><strong style="color:#0284C7">蒸发器</strong></div>
            <div class="sim-stat-row"><span>环保制冷剂 R134a</span><strong>四氟乙烷（不含氯，臭氧破坏潜能值 0）</strong></div>
            <div class="sim-note">高温高压气态冷媒在车头冷凝器向外界散热液化，经储液干燥器与膨胀阀节流后，在车厢仪表台内的蒸发器汽化吸收热量送出冷风。</div>
          </div>
        </div>
      </div>
    `;
  }

  window.AUTO_ANIMATIONS = {
    initVehicleBlueprint,
    mountChapterAnimation
  };
})();
