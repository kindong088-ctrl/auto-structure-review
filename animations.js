/**
 * Porsche / NIO Digital Engineering Showroom — 18 Interactive Automotive Simulators
 * Covers:
 *   0. Whole-Vehicle X-Ray Energy Blueprint (4 Modes + 7 Subsystem Jump Nodes)
 *   1-1 through 8-2: Complete 17-Lecture Interactive Parameter Sandboxes & 1->2->3 Step Breakdowns
 * Zero external dependencies · IntersectionObserver RAF sleep · WCAG 2.2.2 Pause controls · Reduced-motion safe
 */
(function () {
  'use strict';

  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeCleanups = [];

  function clearAnimations() {
    activeCleanups.forEach((fn) => {
      try {
        fn();
      } catch (_) {}
    });
    activeCleanups = [];
  }

  /** Helper: Managed requestAnimationFrame loop that auto-pauses when off-screen */
  function createSmartLoop(el, onFrame, startPlaying) {
    let playing = startPlaying !== undefined ? startPlaying : !reducedMotion;
    let visible = true;
    let raf = null;
    let lastTs = performance.now();

    function step(ts) {
      if (!playing || !visible) {
        raf = null;
        return;
      }
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      onFrame(dt, ts);
      raf = requestAnimationFrame(step);
    }

    function kick() {
      if (playing && visible && !raf) {
        lastTs = performance.now();
        raf = requestAnimationFrame(step);
      }
    }

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((e) => e.isIntersecting);
              if (visible) kick();
            },
            { threshold: 0.05 }
          )
        : null;
    if (io && el) io.observe(el);
    kick();

    const ctrl = {
      isPlaying: () => playing,
      toggle() {
        playing = !playing;
        if (playing) kick();
        return playing;
      },
      pause() {
        playing = false;
      },
      play() {
        playing = true;
        kick();
      },
      renderOnce() {
        onFrame(0.016, performance.now());
      },
      destroy() {
        playing = false;
        if (raf) cancelAnimationFrame(raf);
        if (io) io.disconnect();
      }
    };
    activeCleanups.push(() => ctrl.destroy());
    return ctrl;
  }

  // =========================================================================
  // 0. TOP SHOWROOM X-RAY VEHICLE ENERGY BLUEPRINT
  // =========================================================================
  function initVehicleBlueprint(container, onJumpChapter) {
    if (!container) return;
    let mode = 'bev';

    const MODES = {
      bev: {
        label: '纯电驱动',
        code: 'BEV DRIVE',
        color: '#F5B942',
        desc: '动力电池包输出高压直流 → 四步预充与高压配电 → MCU (IGBT) 逆变为三相交流 → 永磁同步电机经单级减速差速驱动车轮'
      },
      regen: {
        label: '制动能量回馈',
        code: 'REGEN BRAKE',
        color: '#3AE89C',
        desc: '松加速踏板或制动滑行 → 车轮反拖电机变为发电机 → MCU 整流升压逆向回充动力电池（铁律：一旦 ABS 介入调节立即停止回馈）'
      },
      phev: {
        label: '混联四模式协同',
        code: 'DM-i / THS 80%',
        color: '#FF2A3C',
        desc: '当前主流混联架构（占约80%）：低速纯电、亏电串联增程发电、急加速油电并联同驱、高速发动机直驱避免二次能量转换损耗'
      },
      ice: {
        label: '传统燃油驱动',
        code: '4-STROKE ICE',
        color: '#FBBF24',
        desc: '燃油直喷与万伏点火 → 四冲程发动机（仅做功冲程产功） → 离合器与变速器减速增扭 → 传动轴/主减速器/差速器 → 双等速万向节半轴'
      }
    };

    function render() {
      const m = MODES[mode];
      const useBatt = mode !== 'ice';
      const useIce = mode === 'ice' || mode === 'phev';
      const isRegen = mode === 'regen';

      container.innerHTML = `
        <div class="bp-shell">
          <div class="bp-head">
            <div class="bp-title-wrap">
              <span class="bp-live-dot" style="background:${m.color}"></span>
              <h2 class="bp-heading">整车透视能量流总装台</h2>
              <span class="bp-telemetry-tag">${m.code}</span>
            </div>
            <div class="bp-modes" role="group" aria-label="整车能量流模式切换">
              ${Object.keys(MODES)
                .map(
                  (k) => `
                <button type="button" class="bp-mode-btn ${k === mode ? 'active' : ''}" data-bp-mode="${k}">
                  <span class="bp-dot" style="background:${MODES[k].color}"></span>
                  <span>${MODES[k].label}</span>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="bp-stage">
            <svg class="bp-svg" viewBox="0 0 920 264" role="img" aria-label="整车底盘透视与能量流向交互图">
              <defs>
                <linearGradient id="bpBodyFill" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#F5B942" stop-opacity="0.05"/>
                  <stop offset="50%" stop-color="#F5B942" stop-opacity="0.11"/>
                  <stop offset="100%" stop-color="#F5B942" stop-opacity="0.04"/>
                </linearGradient>
                <pattern id="bpGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                  <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#F5B942" stroke-opacity="0.07" stroke-width="0.8"/>
                </pattern>
              </defs>

              <rect x="0" y="0" width="920" height="264" fill="url(#bpGrid)" rx="12"/>

              <!-- Aerodynamic Chassis Silhouette -->
              <path d="M98,58 C168,36 300,32 480,32 C655,32 775,44 826,70 C856,85 868,108 868,132 C868,156 856,179 826,194 C775,220 655,232 480,232 C300,232 168,228 98,206 C64,193 48,166 48,132 C48,98 64,71 98,58 Z"
                    fill="url(#bpBodyFill)" stroke="#F5B942" stroke-opacity="0.32" stroke-width="1.5"/>
              <path d="M245,54 C330,46 530,46 645,58 L615,206 C530,218 330,218 245,210 Z"
                    fill="none" stroke="#E4CBB0" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="4 4"/>

              <!-- Axles -->
              <line x1="204" y1="42" x2="204" y2="222" stroke="#B68A56" stroke-width="4.5"/>
              <line x1="700" y1="42" x2="700" y2="222" stroke="#B68A56" stroke-width="4.5"/>
              <line x1="204" y1="132" x2="700" y2="132" stroke="#8C583A" stroke-width="3" stroke-dasharray="6 5"/>

              <!-- 4 Tire Assemblies -->
              <g class="bp-hotspot" data-jump="6-2" tabindex="0" role="button" aria-label="跳转 6-2 行驶系统与子午线轮胎">
                <rect x="162" y="14" width="84" height="28" rx="7" class="bp-tire"/>
                <rect x="162" y="222" width="84" height="28" rx="7" class="bp-tire"/>
                <rect x="658" y="14" width="84" height="28" rx="7" class="bp-tire"/>
                <rect x="658" y="222" width="84" height="28" rx="7" class="bp-tire"/>
              </g>

              <!-- Dynamic Energy Conduits -->
              ${
                useBatt
                  ? `<path d="M 510,132 L 295,132 L 204,132 L 204,44 M 204,132 L 204,220"
                           pathLength="1" fill="none" stroke="${m.color}" stroke-width="3.8" stroke-linecap="round"
                           class="bp-flow ${isRegen ? 'is-rev' : 'is-fwd'}"/>`
                  : ''
              }
              ${
                useIce
                  ? `<path d="M 164,96 L 265,96 L 265,132 L 204,132 M 265,132 L 700,132 L 700,44 M 700,132 L 700,220"
                           pathLength="1" fill="none" stroke="#FBBF24" stroke-width="3.2" stroke-linecap="round"
                           class="bp-flow is-fwd"/>`
                  : ''
              }

              <!-- Subsystem Clickable Nodes -->
              <g class="bp-hotspot ${useIce ? 'is-active' : ''}" data-jump="2-1" tabindex="0" role="button">
                <rect x="92" y="68" width="102" height="52" rx="8" class="bp-box"/>
                <text x="143" y="90" text-anchor="middle" class="bp-node-t">发动机 · EMS</text>
                <text x="143" y="108" text-anchor="middle" class="bp-node-s">四冲程 · VVT</text>
              </g>

              <g class="bp-hotspot ${useBatt ? 'is-active' : ''}" data-jump="3-2" tabindex="0" role="button">
                <rect x="92" y="144" width="102" height="52" rx="8" class="bp-box"/>
                <text x="143" y="166" text-anchor="middle" class="bp-node-t">三合一电驱</text>
                <text x="143" y="184" text-anchor="middle" class="bp-node-s">MCU · 永磁电机</text>
              </g>

              <g class="bp-hotspot" data-jump="5-1" tabindex="0" role="button">
                <rect x="220" y="106" width="104" height="52" rx="8" class="bp-box"/>
                <text x="272" y="128" text-anchor="middle" class="bp-node-t">变速与差速器</text>
                <text x="272" y="146" text-anchor="middle" class="bp-node-s">减速增扭 · 混联</text>
              </g>

              <g class="bp-hotspot ${useBatt ? 'is-active' : ''}" data-jump="3-1" tabindex="0" role="button">
                <rect x="352" y="84" width="184" height="96" rx="10" class="bp-box bp-pack"/>
                <text x="444" y="124" text-anchor="middle" class="bp-node-t">动力电池 PACK · BMS</text>
                <text x="444" y="145" text-anchor="middle" class="bp-node-s">磷酸铁锂 / 三元锂 · 水冷热管理</text>
                <text x="444" y="164" text-anchor="middle" class="bp-node-k">串联升压 · 并联扩流</text>
              </g>

              <g class="bp-hotspot ${useBatt ? 'is-active' : ''}" data-jump="4-3" tabindex="0" role="button">
                <rect x="560" y="72" width="114" height="52" rx="8" class="bp-box"/>
                <text x="617" y="94" text-anchor="middle" class="bp-node-t">高压配电 · HVIL</text>
                <text x="617" y="112" text-anchor="middle" class="bp-node-s">四步预充 · MSD</text>
              </g>

              <g class="bp-hotspot" data-jump="4-1" tabindex="0" role="button">
                <rect x="560" y="140" width="114" height="52" rx="8" class="bp-box"/>
                <text x="617" y="162" text-anchor="middle" class="bp-node-t">EEA 网关总线</text>
                <text x="617" y="180" text-anchor="middle" class="bp-node-s">CAN / LIN / C-V2X</text>
              </g>

              <g class="bp-hotspot" data-jump="7-2" tabindex="0" role="button">
                <rect x="724" y="106" width="116" height="52" rx="8" class="bp-box"/>
                <text x="782" y="128" text-anchor="middle" class="bp-node-t">线控转向与制动</text>
                <text x="782" y="146" text-anchor="middle" class="bp-node-s">SBW · ABS 20%</text>
              </g>
            </svg>
          </div>

          <div class="bp-foot">
            <p class="bp-desc">${m.desc}</p>
            <span class="bp-tip">点击底盘总成模块直达对应讲次</span>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-bp-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.bpMode;
          render();
        });
      });

      container.querySelectorAll('[data-jump]').forEach((node) => {
        const trigger = () => onJumpChapter && onJumpChapter(node.dataset.jump);
        node.addEventListener('click', trigger);
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger();
          }
        });
      });
    }

    render();
  }

  // =========================================================================
  // 1-1: 四次汽车工业变革 + GB/T 40429 L0-L5 智驾分级实验台
  // =========================================================================
  function mountSim11(el) {
    let tab = 'adas'; // adas | shift
    let level = 2;
    let shiftIdx = 0;

    const LEVELS = [
      { l: 'L0', name: '0级 · 应急辅助', cat: '驾驶辅助（驾驶员全程掌控）', hands: true, radar: 1, note: '中国国标称为“应急辅助”（如AEB碰撞预警/车道偏离预警），比美国SAE“无自动化”更准确。' },
      { l: 'L1', name: '1级 · 部分驾驶辅助', cat: '驾驶辅助（单向辅助）', hands: true, radar: 2, note: '仅持续辅助纵向（ACC自适应巡航）或横向（车道保持）中的一项，驾驶员必须紧盯路况。' },
      { l: 'L2', name: '2级 · 组合驾驶辅助', cat: '驾驶辅助（ADAS 上限！）', hands: true, radar: 3, note: '同时辅助纵向加减速与横向转向，但责任主体仍是驾驶员！【必考陷阱：无人驾驶绝不属L1-L2驾驶辅助！】' },
      { l: 'L3', name: '3级 · 有条件自动驾驶', cat: '自动驾驶分水岭（2025我国首批获准）', hands: false, radar: 4, note: '3级起正式跨入【自动驾驶】！设计运行条件内系统接管动态驾驶任务，系统请求接管时驾驶员需响应。' },
      { l: 'L4', name: '4级 · 高度自动驾驶', cat: '自动驾驶（特定区域无需接管）', hands: false, radar: 5, note: '在限定道路/园区（如Robotaxi示范区）内系统独立完成所有驾驶与故障兜底。' },
      { l: 'L5', name: '5级 · 完全自动驾驶', cat: '终极无人驾驶（全场景无限制）', hands: false, radar: 6, note: '任何道路与天气条件下完全无需人类驾驶员介入，即真正的“无人驾驶”。' }
    ];

    const SHIFTS = [
      { step: '1 · 1913年', route: '欧洲 → 美国', tag: '福特 T 型车装配流水线', x1: 420, y1: 78, x2: 190, y2: 96, commentary: '1886年本茨与戴姆勒在德国造出汽车，但1913年福特建成第一条流水线实现大批量低成本生产，世界汽车中心首次从欧洲迁往美国。' },
      { step: '2 · 1950s–1973', route: '美国 → 欧洲', tag: '产品多样化浪潮', x1: 190, y1: 96, x2: 420, y2: 78, commentary: '战后欧洲车企推出多品种、中小排量特色车型满足个性化需求，1973年产量反超北美，中心从美国转回欧洲。' },
      { step: '3 · 1960s–1980', route: '欧洲 → 日本', tag: '丰田精益生产方式', x1: 420, y1: 78, x2: 680, y2: 102, commentary: '丰田推行全面质量管理与及时生产（精益生产），省油可靠，1980年日本跃居世界汽车第一大国！' },
      { step: '4 · 1980s至今', route: '发达国家 → 发展中国家', tag: '全球化与中国新能源领跑', x1: 680, y1: 102, x2: 595, y2: 115, commentary: '2001年中国加入WTO，2009年成为世界汽车产销第一大国并保持至今，比亚迪成为全球新能源销冠！' }
    ];

    function render() {
      const lv = LEVELS[level];
      const sh = SHIFTS[shiftIdx];
      const isAuto = level >= 3;

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">交互实验台 · 1-1</span>
              <h4>${tab === 'adas' ? 'GB/T 40429-2021 驾驶自动化 L0–L5 边界测试仪' : '世界汽车工业四次变革中心转移图谱'}</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${tab === 'adas' ? 'active' : ''}" data-t="adas">智驾 L0–L5 分级</button>
              <button type="button" class="sim-tab ${tab === 'shift' ? 'active' : ''}" data-t="shift">四次工业大变革</button>
            </div>
          </div>

          ${
            tab === 'adas'
              ? `
            <div class="sim-viewport">
              <svg viewBox="0 0 760 200" class="sim-svg">
                <rect x="0" y="34" width="760" height="132" fill="#110507"/>
                <line x1="0" y1="34" x2="760" y2="34" stroke="#5C2229" stroke-width="2"/>
                <line x1="0" y1="166" x2="760" y2="166" stroke="#5C2229" stroke-width="2"/>
                <line x1="0" y1="100" x2="760" y2="100" stroke="#F5B942" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="18 14"/>

                <!-- Perception Radar Waves -->
                ${Array.from({ length: lv.radar })
                  .map(
                    (_, i) => `
                  <path d="M ${310 + i * 32},${72 - i * 8} A ${42 + i * 24} ${32 + i * 16} 0 0 1 ${310 + i * 32},${128 + i * 8}"
                        fill="none" stroke="${isAuto ? '#3AE89C' : '#F5B942'}" stroke-opacity="${0.75 - i * 0.1}" stroke-width="2.5"/>
                `
                  )
                  .join('')}
                ${
                  level >= 3
                    ? `<circle cx="240" cy="100" r="${52 + level * 8}" fill="none" stroke="#3AE89C" stroke-opacity="0.28" stroke-dasharray="6 4" stroke-width="1.8"/>`
                    : ''
                }

                <!-- Subject Car -->
                <rect x="175" y="74" width="130" height="52" rx="14" fill="#2B0B12" stroke="${isAuto ? '#3AE89C' : '#F5B942'}" stroke-width="2.2"/>
                <rect x="252" y="81" width="32" height="38" rx="6" fill="#F5B942" fill-opacity="0.22"/>
                <text x="226" y="105" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">${lv.l}</text>

                <!-- Lead Target Car -->
                <rect x="560" y="76" width="116" height="48" rx="12" fill="#361017" stroke="#D6B48C" stroke-width="1.5"/>
                <text x="618" y="104" text-anchor="middle" fill="#F3E1C8" font-size="12">前向目标车</text>

                <!-- Steering Wheel HUD -->
                <g transform="translate(82, 100)">
                  <circle cx="0" cy="0" r="34" fill="#1E080C" stroke="${isAuto ? '#3AE89C' : '#FBBF24'}" stroke-width="3"/>
                  <circle cx="0" cy="0" r="8" fill="${isAuto ? '#3AE89C' : '#FBBF24'}"/>
                  <line x1="-30" y1="0" x2="30" y2="0" stroke="#D6B48C" stroke-width="3"/>
                  <line x1="0" y1="0" x2="0" y2="30" stroke="#D6B48C" stroke-width="3"/>
                  <text x="0" y="52" text-anchor="middle" fill="${isAuto ? '#3AE89C' : '#FBBF24'}" font-size="11" font-weight="700">
                    ${lv.hands ? '驾驶员主责手扶' : '系统自动驾驶域'}
                  </text>
                </g>
              </svg>
            </div>
            <div class="sim-controls">
              <div class="sim-step-row">
                ${LEVELS.map(
                  (item, idx) => `
                  <button type="button" class="sim-step-btn ${idx === level ? 'active' : ''} ${idx >= 3 ? 'is-accent' : ''}" data-lv="${idx}">
                    ${item.l}
                  </button>`
                ).join('')}
              </div>
              <div class="sim-readouts">
                <span class="sim-stat">当前等级：<strong>${lv.name}</strong></span>
                <span class="sim-stat ${isAuto ? 'ok' : 'warn'}">国标定性：<strong>${lv.cat}</strong></span>
              </div>
            </div>
            <div class="sim-mentor"><strong>老师同步解说：</strong>${lv.note}</div>
          `
              : `
            <div class="sim-viewport">
              <svg viewBox="0 0 760 190" class="sim-svg">
                <rect x="0" y="0" width="760" height="190" fill="#110507"/>
                <!-- Stylized Region Nodes -->
                <g>
                  <circle cx="190" cy="96" r="30" fill="#250A0F" stroke="${sh.x2 === 190 ? '#FF2A3C' : '#8C583A'}" stroke-width="2.2"/>
                  <text x="190" y="94" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">美国</text>
                  <text x="190" y="110" text-anchor="middle" fill="#E4CBB0" font-size="10">底特律流水线</text>

                  <circle cx="420" cy="78" r="30" fill="#250A0F" stroke="${sh.x2 === 420 ? '#FF2A3C' : '#8C583A'}" stroke-width="2.2"/>
                  <text x="420" y="76" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">欧洲</text>
                  <text x="420" y="92" text-anchor="middle" fill="#E4CBB0" font-size="10">发源与多样化</text>

                  <circle cx="680" cy="102" r="28" fill="#250A0F" stroke="${sh.x2 === 680 ? '#FF2A3C' : '#8C583A'}" stroke-width="2.2"/>
                  <text x="680" y="100" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">日本</text>
                  <text x="680" y="116" text-anchor="middle" fill="#E4CBB0" font-size="10">丰田精益生产</text>

                  <circle cx="575" cy="126" r="32" fill="#250A0F" stroke="${sh.x2 === 595 ? '#FF2A3C' : '#8C583A'}" stroke-width="2.4"/>
                  <text x="575" y="123" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">中国</text>
                  <text x="575" y="139" text-anchor="middle" fill="#3AE89C" font-size="10">2009起世界第一</text>
                </g>

                <path d="M ${sh.x1},${sh.y1} Q ${(sh.x1 + sh.x2) / 2},22 ${sh.x2 === 595 ? 575 : sh.x2},${sh.x2 === 595 ? 126 : sh.y2}"
                      pathLength="1" fill="none" stroke="#FF2A3C" stroke-width="3.5" stroke-linecap="round" class="bp-flow is-fwd"/>
              </svg>
            </div>
            <div class="sim-controls">
              <div class="sim-step-row">
                ${SHIFTS.map(
                  (s, idx) => `
                  <button type="button" class="sim-step-btn ${idx === shiftIdx ? 'active' : ''}" data-sh="${idx}">
                    ${s.step}
                  </button>`
                ).join('')}
              </div>
              <div class="sim-readouts">
                <span class="sim-stat warn">转移方向：<strong>${sh.route}</strong></span>
                <span class="sim-stat">核心驱动力：<strong>${sh.tag}</strong></span>
              </div>
            </div>
            <div class="sim-mentor"><strong>老师同步解说：</strong>${sh.commentary}</div>
          `
          }
        </div>
      `;

      el.querySelectorAll('[data-t]').forEach((b) =>
        b.addEventListener('click', () => {
          tab = b.dataset.t;
          render();
        })
      );
      el.querySelectorAll('[data-lv]').forEach((b) =>
        b.addEventListener('click', () => {
          level = Number(b.dataset.lv);
          render();
        })
      );
      el.querySelectorAll('[data-sh]').forEach((b) =>
        b.addEventListener('click', () => {
          shiftIdx = Number(b.dataset.sh);
          render();
        })
      );
    }

    render();
  }

  // =========================================================================
  // 1-2: 燃油四大系统 vs 纯电驱动三合一叠层透视拆解台
  // =========================================================================
  function mountSim12(el) {
    let arch = 'nev'; // ice | nev
    let layer = 'power'; // power | chassis | body | elec

    const INFO = {
      ice: {
        power: { t: '发动机总成', c: '#FBBF24', d: '乘用车多用汽油机、商用车多用柴油机，由两大机构+八大系统将化学能转为旋转机械能。' },
        chassis: { t: '底盘四大子系统', c: '#F5B942', d: '传动系（减速增扭/倒车/【中断传动】/差速）+ 行驶系 + 转向系 + 制动系。注意等红灯必须中断传动防熄火！' },
        body: { t: '车身（承载 vs 非承载）', c: '#3AE89C', d: '多数轿车用无独立大梁的承载式车身；但硬派越野乘用车与货车用带独立刚性车架的非承载式车身！' },
        elec: { t: '12V/24V 电气设备', c: '#A78BFA', d: '电源（蓄电池+发电机并联）、点火、起动、照明信号、仪表空调与辅助电子设备。' }
      },
      nev: {
        power: { t: '动力电池 + 驱动三合一', c: '#FF2A3C', d: '【标红重点】比亚迪等主流纯电将【驱动电机 + 电机控制器(电控) + 减速器】高度集成为驱动三合一总成！' },
        chassis: { t: '电驱化线控底盘', c: '#F5B942', d: '取消离合器与多挡变速箱，单级固定速比减速器+差速器直驱半轴；滑行时车轮反拖电机发电回收动能。' },
        body: { t: '电池底盘一体化车身', c: '#3AE89C', d: '动力电池包平铺于前后轴之间地板下方，大幅降低整车质心并提升抗扭刚度。' },
        elec: { t: '高低压双电网 + VCU大脑', c: '#A78BFA', d: '400V~800V 高压配电驱动三电与空调压缩机/PTC；DC/DC 降压 12V 供给车灯、音响与车载大屏。' }
      }
    };

    function render() {
      const cur = INFO[arch][layer];
      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">交互透视台 · 1-2</span>
              <h4>燃油四大组成 vs 纯电“驱动三合一”总成X光拆解</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${arch === 'nev' ? 'active' : ''}" data-arch="nev">纯电三合一架构</button>
              <button type="button" class="sim-tab ${arch === 'ice' ? 'active' : ''}" data-arch="ice">传统燃油四大块</button>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 195" class="sim-svg">
              <!-- Body Shell Layer -->
              <path d="M115,138 L155,82 L285,48 L515,48 L625,92 L665,138 Z"
                    fill="${layer === 'body' ? cur.c : '#361017'}" fill-opacity="${layer === 'body' ? '0.28' : '0.18'}"
                    stroke="${layer === 'body' ? cur.c : '#B68A56'}" stroke-width="${layer === 'body' ? '2.8' : '1.4'}"/>

              <!-- Chassis & Axles Layer -->
              <rect x="110" y="136" width="555" height="14" rx="5"
                    fill="${layer === 'chassis' ? cur.c : '#5C2229'}" fill-opacity="${layer === 'chassis' ? '0.85' : '0.45'}"/>
              <circle cx="210" cy="152" r="28" fill="#1E080C" stroke="${layer === 'chassis' ? cur.c : '#D6B48C'}" stroke-width="4"/>
              <circle cx="565" cy="152" r="28" fill="#1E080C" stroke="${layer === 'chassis' ? cur.c : '#D6B48C'}" stroke-width="4"/>

              <!-- Power Unit Layer -->
              ${
                arch === 'nev'
                  ? `
                <rect x="275" y="120" width="230" height="22" rx="4" fill="#2A0B11" stroke="${layer === 'power' ? '#FF2A3C' : '#F5B942'}" stroke-width="2.2"/>
                <text x="390" y="135" text-anchor="middle" fill="#FFF9F0" font-size="11" font-weight="700">动力电池包 PACK</text>
                <rect x="156" y="96" width="106" height="40" rx="7" fill="${layer === 'power' ? '#FF2A3C' : '#361017'}" fill-opacity="0.32" stroke="#FF2A3C" stroke-width="2.4"/>
                <text x="209" y="113" text-anchor="middle" fill="#FFF9F0" font-size="11" font-weight="700">驱动三合一</text>
                <text x="209" y="128" text-anchor="middle" fill="#FCA5A5" font-size="10">电机+电控+减速器</text>
              `
                  : `
                <rect x="148" y="88" width="96" height="48" rx="7" fill="${layer === 'power' ? '#FBBF24' : '#361017'}" fill-opacity="0.32" stroke="#FBBF24" stroke-width="2.2"/>
                <text x="196" y="110" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">内燃发动机</text>
                <text x="196" y="126" text-anchor="middle" fill="#FDE68A" font-size="10">两大机构八大系</text>
                <rect x="252" y="104" width="76" height="30" rx="5" fill="#361017" stroke="${layer === 'chassis' ? '#F5B942' : '#B68A56'}" stroke-width="1.8"/>
                <text x="290" y="123" text-anchor="middle" fill="#FFF3E0" font-size="10">离合+变速箱</text>
              `
              }

              <!-- Electrical Harness Layer -->
              <path d="M220,92 L370,74 L545,95" fill="none" stroke="${layer === 'elec' ? '#A78BFA' : '#8C583A'}"
                    stroke-width="${layer === 'elec' ? '3.2' : '1.5'}" stroke-dasharray="6 4"/>
              <rect x="345" y="60" width="90" height="24" rx="5" fill="#350D15" stroke="${layer === 'elec' ? '#A78BFA' : '#8C583A'}" stroke-width="1.8"/>
              <text x="390" y="76" text-anchor="middle" fill="#DDD6FE" font-size="10">${arch === 'nev' ? 'VCU + DC/DC' : '12V 电气总线'}</text>
            </svg>
          </div>

          <div class="sim-controls">
            <div class="sim-step-row">
              <button type="button" class="sim-step-btn ${layer === 'power' ? 'active' : ''}" data-ly="power">① 动力核心</button>
              <button type="button" class="sim-step-btn ${layer === 'chassis' ? 'active' : ''}" data-ly="chassis">② 底盘四大系</button>
              <button type="button" class="sim-step-btn ${layer === 'body' ? 'active' : ''}" data-ly="body">③ 车身与车架</button>
              <button type="button" class="sim-step-btn ${layer === 'elec' ? 'active' : ''}" data-ly="elec">④ 高低压电气</button>
            </div>
            <div class="sim-readouts">
              <span class="sim-stat">高亮总成：<strong>${cur.t}</strong></span>
            </div>
          </div>
          <div class="sim-mentor"><strong>老师同步解说：</strong>${cur.d}</div>
        </div>
      `;

      el.querySelectorAll('[data-arch]').forEach((b) =>
        b.addEventListener('click', () => {
          arch = b.dataset.arch;
          render();
        })
      );
      el.querySelectorAll('[data-ly]').forEach((b) =>
        b.addEventListener('click', () => {
          layer = b.dataset.ly;
          render();
        })
      );
    }

    render();
  }

  // =========================================================================
  // 2-1: 四冲程 720° 气缸动态剖面 + VVT 气门重叠角调参实验台
  // =========================================================================
  function mountSim21(el) {
    let crankDeg = 380; // start inside power stroke so static/initial frame is rich
    let rpm = 1800;
    let overlap = 24;

    el.innerHTML = `
      <div class="sim-card">
        <div class="sim-top">
          <div class="sim-title-row">
            <span class="sim-pill">动态剖面台 · 2-1</span>
            <h4>四冲程 720° 曲柄连杆运转 & VVT 气门重叠角调参器</h4>
          </div>
          <button type="button" class="sim-play-btn" data-action="toggle">${reducedMotion ? '播放动画' : '暂停动画'}</button>
        </div>

        <div class="sim-viewport">
          <svg viewBox="0 0 760 230" class="sim-svg">
            <!-- Cylinder Block -->
            <rect x="150" y="38" width="110" height="122" rx="4" fill="#1E080C" stroke="#8C583A" stroke-width="2.5"/>
            <!-- Gas Chamber Dynamic Fill -->
            <rect id="s21-gas" x="153" y="42" width="104" height="40" fill="#FF2A3C" fill-opacity="0.45"/>

            <!-- TDC / BDC S = 2R Reference Lines -->
            <line x1="126" y1="54" x2="148" y2="54" stroke="#F5B942" stroke-width="1.2" stroke-dasharray="3 2"/>
            <text x="122" y="58" text-anchor="end" fill="#F5B942" font-size="10">上止点 TDC</text>
            <line x1="126" y1="114" x2="148" y2="114" stroke="#F5B942" stroke-width="1.2" stroke-dasharray="3 2"/>
            <text x="122" y="118" text-anchor="end" fill="#F5B942" font-size="10">下止点 (S=2R)</text>

            <!-- Intake & Exhaust Valves + Spark Plug -->
            <g id="s21-in-valve">
              <line x1="176" y1="16" x2="176" y2="42" stroke="#F5B942" stroke-width="3.5"/>
              <line x1="165" y1="42" x2="187" y2="42" stroke="#F5B942" stroke-width="4"/>
            </g>
            <g id="s21-ex-valve">
              <line x1="234" y1="16" x2="234" y2="42" stroke="#F97316" stroke-width="3.5"/>
              <line x1="223" y1="42" x2="245" y2="42" stroke="#F97316" stroke-width="4"/>
            </g>
            <line x1="205" y1="14" x2="205" y2="39" stroke="#FFF3E0" stroke-width="4"/>
            <circle id="s21-spark" cx="205" cy="43" r="7" fill="#FBBF24" opacity="0"/>

            <!-- Piston + Connecting Rod + Crankshaft -->
            <line id="s21-rod" x1="205" y1="80" x2="205" y2="176" stroke="#D6B48C" stroke-width="6" stroke-linecap="round"/>
            <rect id="s21-piston" x="155" y="54" width="100" height="34" rx="4" fill="#5C2229" stroke="#F3E1C8" stroke-width="2"/>
            <circle cx="205" cy="176" r="34" fill="none" stroke="#5C2229" stroke-width="2" stroke-dasharray="4 4"/>
            <line id="s21-crank" x1="205" y1="176" x2="205" y2="146" stroke="#F5B942" stroke-width="6" stroke-linecap="round"/>
            <circle cx="205" cy="176" r="6" fill="#FFF9F0"/>
            <circle id="s21-pin" cx="205" cy="146" r="5" fill="#F5B942"/>

            <!-- Right Panel: 720 deg Phase Bar & VVT Overlap Alert -->
            <g transform="translate(318, 36)">
              <text x="0" y="14" fill="#FFF3E0" font-size="13" font-weight="700">720° 四冲程相位环（曲轴转 2 周 · 凸轮轴转 1 周）</text>
              <rect x="0" y="28" width="99" height="26" rx="5" fill="#E11D2E" fill-opacity="0.22" stroke="#F5B942"/>
              <text x="49" y="45" text-anchor="middle" fill="#FFE082" font-size="11">进气 0–180°</text>
              <rect x="103" y="28" width="99" height="26" rx="5" fill="#F59E0B" fill-opacity="0.22" stroke="#FBBF24"/>
              <text x="152" y="45" text-anchor="middle" fill="#FDE68A" font-size="11">压缩 180–360°</text>
              <rect x="206" y="28" width="99" height="26" rx="5" fill="#EF4444" fill-opacity="0.32" stroke="#FF2A3C" stroke-width="2"/>
              <text x="255" y="45" text-anchor="middle" fill="#FECACA" font-size="11" font-weight="700">做功(唯一产功)</text>
              <rect x="309" y="28" width="99" height="26" rx="5" fill="#B68A56" fill-opacity="0.25" stroke="#D6B48C"/>
              <text x="358" y="45" text-anchor="middle" fill="#F3E1C8" font-size="11">排气 540–720°</text>

              <circle id="s21-cursor" cx="215" cy="64" r="5" fill="#FF2A3C"/>

              <rect x="0" y="84" width="414" height="92" rx="10" fill="#19070A" stroke="#361017"/>
              <text id="s21-stroke-title" x="15" y="110" fill="#FFF9F0" font-size="14" font-weight="700">做功冲程 · 唯一产生动力</text>
              <text id="s21-stroke-sub" x="15" y="132" fill="#E4CBB0" font-size="11.4">双阀紧闭，火花塞点燃混合气爆发 3~5MPa 高压推活塞下行</text>
              <text id="s21-vvt-msg" x="15" y="156" fill="#3AE89C" font-size="11.4" font-weight="600">VVT 状态：配气重叠角适中，换气顺畅无倒流</text>
            </g>
          </svg>
        </div>

        <div class="sim-controls">
          <div class="sim-step-row">
            <button type="button" class="sim-step-btn" data-deg="70">1 进气(耗能)</button>
            <button type="button" class="sim-step-btn" data-deg="260">2 压缩(耗能)</button>
            <button type="button" class="sim-step-btn is-accent" data-deg="390">3 做功(唯一产功!)</button>
            <button type="button" class="sim-step-btn" data-deg="620">4 排气(耗能)</button>
          </div>
          <div class="sim-sliders">
            <label class="sim-slider">
              <span>曲轴转速 n：<strong id="s21-rpm-v">1800</strong> r/min</span>
              <input type="range" min="800" max="6000" step="100" value="1800" data-in="rpm"/>
            </label>
            <label class="sim-slider">
              <span>气门重叠角 φ叠：<strong id="s21-ov-v">24°</strong></span>
              <input type="range" min="10" max="65" step="1" value="24" data-in="ov"/>
            </label>
          </div>
        </div>
        <div class="sim-mentor" id="s21-mentor">
          <strong>老师同步解说：</strong>记住铁律：活塞行程 S = 2R（两倍曲柄半径），且四个冲程中只有【做功冲程】产生动力，其余三个全是消耗飞轮惯性的辅助冲程！
        </div>
      </div>
    `;

    const gasEl = el.querySelector('#s21-gas');
    const pistonEl = el.querySelector('#s21-piston');
    const rodEl = el.querySelector('#s21-rod');
    const crankEl = el.querySelector('#s21-crank');
    const pinEl = el.querySelector('#s21-pin');
    const inV = el.querySelector('#s21-in-valve');
    const exV = el.querySelector('#s21-ex-valve');
    const sparkEl = el.querySelector('#s21-spark');
    const cursorEl = el.querySelector('#s21-cursor');
    const stTitle = el.querySelector('#s21-stroke-title');
    const stSub = el.querySelector('#s21-stroke-sub');
    const vvtMsg = el.querySelector('#s21-vvt-msg');
    const playBtn = el.querySelector('[data-action="toggle"]');

    function drawFrame() {
      const rad = ((crankDeg % 360) * Math.PI) / 180;
      const R = 30;
      const cx = 205;
      const cy = 176;
      const px = cx + R * Math.sin(rad);
      const py = cy - R * Math.cos(rad);
      // Piston Y between 54 (TDC) and 114 (BDC) -> stroke S = 60 = 2 * R
      const pistonY = 84 - R * Math.cos(rad);

      pistonEl.setAttribute('y', pistonY.toFixed(1));
      gasEl.setAttribute('height', Math.max(12, pistonY - 40).toFixed(1));
      rodEl.setAttribute('y1', (pistonY + 16).toFixed(1));
      rodEl.setAttribute('x2', px.toFixed(1));
      rodEl.setAttribute('y2', py.toFixed(1));
      crankEl.setAttribute('x2', px.toFixed(1));
      crankEl.setAttribute('y2', py.toFixed(1));
      pinEl.setAttribute('cx', px.toFixed(1));
      pinEl.setAttribute('cy', py.toFixed(1));
      cursorEl.setAttribute('cx', ((crankDeg / 720) * 408).toFixed(1));

      let inLift = 0;
      let exLift = 0;
      if (crankDeg < 180 + overlap * 0.5 || crankDeg > 720 - overlap * 0.5) inLift = 8;
      if (crankDeg > 540 - overlap * 0.5 || crankDeg < overlap * 0.5) exLift = 8;
      inV.setAttribute('transform', `translate(0, ${inLift})`);
      exV.setAttribute('transform', `translate(0, ${exLift})`);

      const isSpark = crankDeg >= 352 && crankDeg <= 385;
      sparkEl.setAttribute('opacity', isSpark ? '1' : '0');

      if (crankDeg < 180) {
        gasEl.setAttribute('fill', '#F5B942');
        stTitle.textContent = `进气冲程 (${Math.round(crankDeg)}°) · 辅助耗能`;
        stSub.textContent = '进气门开、排气门关，活塞下行抽真空吸入可燃混合气';
      } else if (crankDeg < 360) {
        gasEl.setAttribute('fill', '#FBBF24');
        stTitle.textContent = `压缩冲程 (${Math.round(crankDeg)}°) · 辅助耗能`;
        stSub.textContent = '进排气门双双紧闭，活塞上行将混合气压缩升温升压';
      } else if (crankDeg < 540) {
        gasEl.setAttribute('fill', '#FF2A3C');
        stTitle.textContent = `做功冲程 (${Math.round(crankDeg)}°) · 【唯一产生动力！】`;
        stSub.textContent = '上止点点火爆发 3~5MPa 燃气高压（上止点后10°峰值），推动活塞下行做功';
      } else {
        gasEl.setAttribute('fill', '#D6B48C');
        stTitle.textContent = `排气冲程 (${Math.round(crankDeg)}°) · 辅助耗能`;
        stSub.textContent = '排气门开、进气门关，靠飞轮惯性推动活塞上行扫出废气';
      }

      const backflow = overlap > 42 && rpm < 2000;
      vvtMsg.textContent = backflow
        ? `【标红警告】低速(${rpm}rpm)重叠角过大(${overlap}°)，废气倒流怠速不稳！`
        : `VVT 机油调相正常：${rpm}rpm / 重叠角 ${overlap}°，气流惯性充气顺畅`;
      vvtMsg.setAttribute('fill', backflow ? '#FF2A3C' : '#3AE89C');
    }

    const loop = createSmartLoop(el, (dt) => {
      crankDeg = (crankDeg + dt * (rpm * 0.085)) % 720;
      drawFrame();
    });
    drawFrame();

    playBtn.addEventListener('click', () => {
      const p = loop.toggle();
      playBtn.textContent = p ? '暂停动画' : '播放动画';
    });

    el.querySelectorAll('[data-deg]').forEach((b) =>
      b.addEventListener('click', () => {
        loop.pause();
        playBtn.textContent = '播放动画';
        crankDeg = Number(b.dataset.deg);
        drawFrame();
      })
    );

    el.querySelector('[data-in="rpm"]').addEventListener('input', (e) => {
      rpm = Number(e.target.value);
      el.querySelector('#s21-rpm-v').textContent = rpm;
      drawFrame();
    });
    el.querySelector('[data-in="ov"]').addEventListener('input', (e) => {
      overlap = Number(e.target.value);
      el.querySelector('#s21-ov-v').textContent = overlap + '°';
      drawFrame();
    });
  }

  // =========================================================================
  // 2-2: 起动机吸拉/保持双线圈 1->2->3 分步电路 + 空燃比 λ 催化实验台
  // =========================================================================
  function mountSim22(el) {
    let tab = 'starter'; // starter | lambda
    let step = 2; // 0, 1, 2 (default step 2 shows the famous exam trap!)
    let lambda = 1.0;

    const STARTER_STEPS = [
      {
        t: '第 1 步 · 点火开关未起动',
        pull: false,
        hold: false,
        main: false,
        note: '12V 蓄电池待命（蓄电池与发电机并联、单线制负极搭铁），驱动齿轮与飞轮齿圈分离。'
      },
      {
        t: '第 2 步 · 拧至起动挡瞬间（双线圈同吸）',
        pull: true,
        hold: true,
        main: false,
        note: '50端子通电：【吸拉线圈】与【保持线圈】同时产生同向强磁力，合力拉动拨叉将驱动小齿轮推入飞轮齿圈！'
      },
      {
        t: '第 3 步 · 主触点 B-M 接通（必考避坑！）',
        pull: false,
        hold: true,
        main: true,
        note: '【高频真题陷阱】接触盘接通 B 与 M 瞬间，吸拉线圈两端等电位被短路断电，此时【只有保持线圈通电】维持啮合以省电防过热！（题干说“只有吸拉线圈通电”必判错！）'
      }
    ];

    function render() {
      const st = STARTER_STEPS[step];
      const afr = (lambda * 14.7).toFixed(1);
      const eff = Math.max(22, Math.round(98 - Math.abs(lambda - 1.0) * 240));
      const mixType =
        Math.abs(lambda - 1) < 0.03 ? '理论混合气 (λ=1.00)' : lambda < 1 ? '浓混合气 (λ<1 缺氧多油)' : '稀混合气 (λ>1 多气少油)';

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">分步电控台 · 2-2</span>
              <h4>${tab === 'starter' ? '起动机吸拉/保持双线圈 1→2→3 切换电路' : '过量空气系数 λ 与三元催化转化效率实验'}</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${tab === 'starter' ? 'active' : ''}" data-t="starter">起动机双线圈避坑</button>
              <button type="button" class="sim-tab ${tab === 'lambda' ? 'active' : ''}" data-t="lambda">空燃比 λ 与三元催化</button>
            </div>
          </div>

          ${
            tab === 'starter'
              ? `
            <div class="sim-viewport">
              <svg viewBox="0 0 760 195" class="sim-svg">
                <!-- 12V Battery -->
                <rect x="34" y="64" width="94" height="74" rx="8" fill="#250A0F" stroke="#F5B942" stroke-width="2"/>
                <text x="81" y="96" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">12V 蓄电池</text>
                <text x="81" y="116" text-anchor="middle" fill="#E4CBB0" font-size="10">AGM / EFB</text>

                <!-- Main Heavy Cable B -> Contact Plate -> M -->
                <path d="M128,82 L310,82" stroke="${st.main ? '#FF2A3C' : '#8C583A'}" stroke-width="4.5"/>
                <rect x="310" y="${st.main ? '74' : '54'}" width="58" height="14" rx="4" fill="${st.main ? '#FF2A3C' : '#D6B48C'}"/>
                <text x="339" y="46" text-anchor="middle" fill="#F3E1C8" font-size="10">接触盘 (B↔M)</text>
                <path d="M368,82 L540,82" stroke="${st.main ? '#FF2A3C' : '#8C583A'}" stroke-width="4.5"/>

                <!-- Pull-in Coil (吸拉线圈) -->
                <rect x="245" y="110" width="175" height="30" rx="6" fill="#250A0F" stroke="${st.pull ? '#FBBF24' : '#5C2229'}" stroke-width="2.2"/>
                <text x="332" y="129" text-anchor="middle" fill="${st.pull ? '#FBBF24' : '#B68A56'}" font-size="12" font-weight="700">
                  吸拉线圈：${st.pull ? '通电强力吸拉' : step === 2 ? '已被等电位短路断电！' : '未通电'}
                </text>

                <!-- Hold-in Coil (保持线圈) -->
                <rect x="245" y="150" width="175" height="30" rx="6" fill="#250A0F" stroke="${st.hold ? '#3AE89C' : '#5C2229'}" stroke-width="2.2"/>
                <text x="332" y="169" text-anchor="middle" fill="${st.hold ? '#3AE89C' : '#B68A56'}" font-size="12" font-weight="700">
                  保持线圈：${st.hold ? '通电搭铁保持啮合' : '未通电'}
                </text>

                <!-- Starter Motor & Flywheel Ring Gear -->
                <circle cx="585" cy="98" r="42" fill="#2D0C13" stroke="${st.main ? '#FF2A3C' : '#8C583A'}" stroke-width="3"/>
                <text x="585" y="96" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">直流起动机</text>
                <text x="585" y="113" text-anchor="middle" fill="${st.main ? '#FCA5A5' : '#B68A56'}" font-size="10">${st.main ? '全功率旋转起动' : '待机'}</text>

                <circle cx="690" cy="98" r="48" fill="none" stroke="${st.hold ? '#F5B942' : '#5C2229'}" stroke-width="5" stroke-dasharray="8 5"/>
                <text x="690" y="102" text-anchor="middle" fill="#FFE082" font-size="11">飞轮齿圈</text>
              </svg>
            </div>
            <div class="sim-controls">
              <div class="sim-step-row">
                ${STARTER_STEPS.map(
                  (s, i) => `
                  <button type="button" class="sim-step-btn ${i === step ? 'active' : ''} ${i === 2 ? 'is-accent' : ''}" data-st="${i}">
                    ${s.t}
                  </button>`
                ).join('')}
              </div>
            </div>
            <div class="sim-mentor"><strong>老师同步解说：</strong>${st.note}</div>
          `
              : `
            <div class="sim-viewport">
              <svg viewBox="0 0 760 190" class="sim-svg">
                <rect x="44" y="64" width="150" height="62" rx="10" fill="#250A0F" stroke="#F5B942" stroke-width="2"/>
                <text x="119" y="92" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">缸内直喷 + 涡轮进气</text>
                <text x="119" y="112" text-anchor="middle" fill="#F5B942" font-size="11">空燃比 ${afr} : 1</text>

                <path d="M194,95 L290,95" stroke="#FBBF24" stroke-width="4" class="bp-flow is-fwd" pathLength="1"/>

                <rect x="290" y="52" width="190" height="86" rx="12" fill="#2D0C13" stroke="${eff > 85 ? '#3AE89C' : '#FF2A3C'}" stroke-width="2.5"/>
                <text x="385" y="80" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">三元催化转换器 (TWC)</text>
                <text x="385" y="101" text-anchor="middle" fill="#E4CBB0" font-size="11">前氧修空燃比 · 后氧监催化器</text>
                <text x="385" y="122" text-anchor="middle" fill="${eff > 85 ? '#3AE89C' : '#FF2A3C'}" font-size="12" font-weight="700">三害同步净化率：${eff}%</text>

                <path d="M480,95 L568,95" stroke="${eff > 85 ? '#3AE89C' : '#FF2A3C'}" stroke-width="4" class="bp-flow is-fwd" pathLength="1"/>

                <rect x="568" y="58" width="152" height="74" rx="10" fill="#1E080C" stroke="#8C583A" stroke-width="1.8"/>
                <text x="644" y="86" text-anchor="middle" fill="#3AE89C" font-size="12" font-weight="700">无害产物：H₂O · CO₂ · N₂</text>
                <text x="644" y="108" text-anchor="middle" fill="#D6B48C" font-size="10">原有害气：HC · CO · NOx</text>
              </svg>
            </div>
            <div class="sim-controls">
              <label class="sim-slider">
                <span>拖动过量空气系数 λ：<strong class="${Math.abs(lambda - 1) < 0.04 ? 'ok-txt' : 'warn-txt'}">${lambda.toFixed(2)}</strong>（${mixType}）</span>
                <input type="range" min="0.80" max="1.20" step="0.01" value="${lambda}" data-in="lam"/>
              </label>
            </div>
            <div class="sim-mentor">
              <strong>老师同步解说：</strong>记住定义：λ &gt; 1 空气过量是【稀】混合气（NOx激增）；λ &lt; 1 燃油过多是【浓】混合气（CO/HC激增）；只有前氧传感器闭环把 λ 锁定在 1.00（空燃比 14.7:1）窗口内，三元催化器才能高效通杀 HC、CO、NOx！
            </div>
          `
          }
        </div>
      `;

      el.querySelectorAll('[data-t]').forEach((b) =>
        b.addEventListener('click', () => {
          tab = b.dataset.t;
          render();
        })
      );
      el.querySelectorAll('[data-st]').forEach((b) =>
        b.addEventListener('click', () => {
          step = Number(b.dataset.st);
          render();
        })
      );
      const lamIn = el.querySelector('[data-in="lam"]');
      if (lamIn) {
        lamIn.addEventListener('input', (e) => {
          lambda = Number(e.target.value);
          render();
        });
      }
    }

    render();
  }

  // =========================================================================
  // 3-1: 锂离子“摇椅电池”微观穿梭 + 水冷/PTC 温度红线沙盘
  // =========================================================================
  function mountSim31(el) {
    let dir = 'discharge'; // discharge | charge
    let temp = 26;

    function render() {
      const isDis = dir === 'discharge';
      let tState = { tag: '黄金工作温区 (15~35℃)', color: '#3AE89C', msg: '水冷系统低功耗巡航，电芯内阻低、可用容量 SOC 处于最佳平台。' };
      if (temp <= 5) {
        tState = { tag: '低温衰减区 · PTC水冷加热启动', color: '#F5B942', msg: '低温下电解液黏度增高、锂离子扩散变慢（磷酸铁锂低温衰减尤明显），BMS 启动【PTC 加热冷却液】为电池水冷回路暖机！' };
      } else if (temp >= 120) {
        tState = { tag: '【热失控红线 ≥120℃！】', color: '#FF2A3C', msg: '【PPT标红警报】温度突破 120℃ 微孔聚丙烯隔膜闭孔乃至融毁，正负极内短路引发剧烈热失控，BMS 一级故障紧急切断高压接触器！' };
      } else if (temp > 40) {
        tState = { tag: '高温加速衰老区 (>40℃) · 空调水冷强冷', color: '#FBBF24', msg: '超过 40℃ 副反应加剧加速寿命 SOH 衰减，BMS 开启空调制冷冷却液进行【水冷】（填空标准词必写“水冷”！）强力降温。' };
      }

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">微观电化学台 · 3-1</span>
              <h4>“摇椅电池” Li⁺ 穿隔膜机理 & BMS 水冷热管理沙盘</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${isDis ? 'active' : ''}" data-d="discharge">放电驱动 (负→正)</button>
              <button type="button" class="sim-tab ${!isDis ? 'active' : ''}" data-d="charge">充电补能 (正→负)</button>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 205" class="sim-svg">
              <!-- External Electron Wire (Top) -->
              <path d="M135,38 L135,18 L625,18 L625,38" fill="none" stroke="#FBBF24" stroke-width="3"
                    pathLength="1" class="bp-flow ${isDis ? 'is-fwd' : 'is-rev'}"/>
              <rect x="315" y="6" width="130" height="24" rx="6" fill="#361017" stroke="#FBBF24"/>
              <text x="380" y="22" text-anchor="middle" fill="#FDE68A" font-size="11" font-weight="700">
                外电路电子 e⁻ → ${isDis ? '驱动电机做功' : '充电机泵入'}
              </text>

              <!-- Anode (Negative: Copper + Graphite) -->
              <rect x="65" y="42" width="24" height="132" rx="3" fill="#B45309"/>
              <text x="77" y="188" text-anchor="middle" fill="#FBBF24" font-size="10">铜箔集流体</text>
              <rect x="92" y="42" width="115" height="132" rx="6" fill="#250A0F" stroke="#F5B942" stroke-width="1.8"/>
              <text x="149" y="65" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">负极 · 石墨层 LiₓC₆</text>

              <!-- Microporous Polypropylene Separator -->
              <rect x="366" y="38" width="28" height="140" rx="4" fill="${temp >= 120 ? '#FF2A3C' : '#5C2229'}" stroke="#D6B48C" stroke-dasharray="5 3"/>
              <text x="380" y="191" text-anchor="middle" fill="#F3E1C8" font-size="10">聚丙烯隔膜 (0.03~0.12μm 通Li⁺阻e⁻)</text>

              <!-- Cathode (Positive: LFP/NCM + Aluminum) -->
              <rect x="553" y="42" width="115" height="132" rx="6" fill="#250A0F" stroke="#3AE89C" stroke-width="1.8"/>
              <text x="610" y="65" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">正极 · 磷酸铁锂/三元</text>
              <rect x="671" y="42" width="24" height="132" rx="3" fill="#D6B48C"/>
              <text x="683" y="188" text-anchor="middle" fill="#F3E1C8" font-size="10">铝箔集流体</text>

              <!-- Electrolyte & Moving Li+ Ions -->
              <path d="M220,95 L540,95 M220,132 L540,132" fill="none" stroke="#F5B942" stroke-width="3.5"
                    pathLength="1" class="bp-flow ${isDis ? 'is-fwd' : 'is-rev'}"/>
              <circle cx="${isDis ? 450 : 295}" cy="95" r="12" fill="#C81628" stroke="#FFE082" stroke-width="1.5"/>
              <text x="${isDis ? 450 : 295}" y="99" text-anchor="middle" fill="#FFF" font-size="10" font-weight="700">Li⁺</text>
              <circle cx="${isDis ? 310 : 465}" cy="132" r="12" fill="#C81628" stroke="#FFE082" stroke-width="1.5"/>
              <text x="${isDis ? 310 : 465}" y="136" text-anchor="middle" fill="#FFF" font-size="10" font-weight="700">Li⁺</text>

              <!-- Water Cooling Plate Underneath -->
              <rect x="92" y="164" width="576" height="10" rx="4" fill="${tState.color}" fill-opacity="0.65"/>
            </svg>
          </div>

          <div class="sim-controls">
            <label class="sim-slider">
              <span>电芯温度 T：<strong style="color:${tState.color}">${temp} ℃</strong> — <strong>${tState.tag}</strong></span>
              <input type="range" min="-20" max="135" step="1" value="${temp}" data-in="temp"/>
            </label>
          </div>
          <div class="sim-mentor"><strong>老师同步解说：</strong>${tState.msg}</div>
        </div>
      `;

      el.querySelectorAll('[data-d]').forEach((b) =>
        b.addEventListener('click', () => {
          dir = b.dataset.d;
          render();
        })
      );
      el.querySelector('[data-in="temp"]').addEventListener('input', (e) => {
        temp = Number(e.target.value);
        render();
      });
    }

    render();
  }

  // =========================================================================
  // 3-2: 永磁同步电机旋转磁场 + 换相倒车 & 双超温停机红线实验台
  // =========================================================================
  function mountSim32(el) {
    let freq = 80; // Hz (p = 4 -> n0 = 60*80/4 = 1200 rpm)
    let reverse = false;
    let motorTemp = 75;
    let boardTemp = 58;
    let angle = 25;

    el.innerHTML = `
      <div class="sim-card">
        <div class="sim-top">
          <div class="sim-title-row">
            <span class="sim-pill">电驱测控台 · 3-2</span>
            <h4>永磁同步电机旋转磁场 (n₀=60f/p) & 超温停机红线实测</h4>
          </div>
          <div class="sim-tabs">
            <button type="button" class="sim-tab active" data-dir="fwd">D挡 正相序前进</button>
            <button type="button" class="sim-tab" data-dir="rev">R挡 换两相序倒车</button>
            <button type="button" class="sim-play-btn" data-action="toggle">${reducedMotion ? '播放' : '暂停'}</button>
          </div>
        </div>

        <div class="sim-viewport">
          <svg viewBox="0 0 760 205" class="sim-svg">
            <!-- MCU Inverter Box -->
            <rect x="34" y="42" width="185" height="122" rx="10" fill="#250A0F" stroke="#F5B942" stroke-width="2"/>
            <text x="126" y="68" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">电机控制器 MCU</text>
            <text x="126" y="88" text-anchor="middle" fill="#F5B942" font-size="11">IGBT · SPWM 逆变</text>
            <text id="s32-phase-txt" x="126" y="112" text-anchor="middle" fill="#3AE89C" font-size="11">当前相序：U → V → W</text>
            <text x="126" y="134" text-anchor="middle" fill="#E4CBB0" font-size="10">注意：整车能量管理归 VCU！</text>
            <text id="s32-board-badge" x="126" y="152" text-anchor="middle" fill="#3AE89C" font-size="10">基板 58℃ (&lt;85℃正常)</text>

            <!-- 3-Phase AC Feed Lines -->
            <line x1="219" y1="74" x2="338" y2="74" stroke="#FF2A3C" stroke-width="3"/>
            <line x1="219" y1="103" x2="338" y2="103" stroke="#3AE89C" stroke-width="3"/>
            <line x1="219" y1="132" x2="338" y2="132" stroke="#F5B942" stroke-width="3"/>

            <!-- PMSM Stator & Permanent Magnet Rotor -->
            <g transform="translate(415, 103)">
              <circle cx="0" cy="0" r="76" fill="#1E080C" stroke="#8C583A" stroke-width="6"/>
              <circle cx="0" cy="-60" r="10" fill="#FF2A3C"/>
              <circle cx="52" cy="30" r="10" fill="#3AE89C"/>
              <circle cx="-52" cy="30" r="10" fill="#F5B942"/>
              <g id="s32-rotor">
                <circle cx="0" cy="0" r="42" fill="#361017" stroke="#F3E1C8" stroke-width="2"/>
                <path d="M -38,0 A 38,38 0 0,1 38,0 Z" fill="#FF2A3C" fill-opacity="0.8"/>
                <path d="M -38,0 A 38,38 0 0,0 38,0 Z" fill="#F5B942" fill-opacity="0.8"/>
                <text x="0" y="-14" text-anchor="middle" fill="#FFF" font-size="12" font-weight="800">N</text>
                <text x="0" y="24" text-anchor="middle" fill="#FFF" font-size="12" font-weight="800">S</text>
                <circle cx="0" cy="0" r="7" fill="#FFF9F0"/>
              </g>
            </g>

            <!-- Telemetry Readout Panel -->
            <rect x="525" y="38" width="205" height="130" rx="10" fill="#19070A" stroke="#361017"/>
            <text x="540" y="64" fill="#E4CBB0" font-size="11">同步转速 (极对数 p=4)：</text>
            <text id="s32-rpm" x="540" y="90" fill="#F5B942" font-size="20" font-weight="800">1200 r/min</text>
            <text id="s32-prot" x="540" y="118" fill="#3AE89C" font-size="12" font-weight="700">运行正常 · 满功率输出</text>
            <text id="s32-sub" x="540" y="142" fill="#E4CBB0" font-size="11">旋变传感器实时反馈转子位置</text>
          </svg>
        </div>

        <div class="sim-controls">
          <div class="sim-sliders">
            <label class="sim-slider">
              <span>SPWM 逆变频率 f：<strong id="s32-f-v">80 Hz</strong></span>
              <input type="range" min="15" max="240" step="5" value="80" data-in="f"/>
            </label>
            <label class="sim-slider">
              <span>电机绕组温度：<strong id="s32-mt-v">75 ℃</strong>（≥140℃停机）</span>
              <input type="range" min="40" max="150" step="1" value="75" data-in="mt"/>
            </label>
            <label class="sim-slider">
              <span>控制器基板温度：<strong id="s32-bt-v">58 ℃</strong>（≥85℃停机）</span>
              <input type="range" min="40" max="95" step="1" value="58" data-in="bt"/>
            </label>
          </div>
        </div>
        <div class="sim-mentor" id="s32-mentor">
          <strong>老师同步解说：</strong>试着把电机温度拖到 80℃ 看看——80℃ 只是风扇高速散热，绝不会停机！真正降功率至0停机保护的红线是【驱动电机 ≥140℃】或【控制器散热基板 ≥85℃】（秒杀作业3-3原题）！
        </div>
      </div>
    `;

    const rotorEl = el.querySelector('#s32-rotor');
    const rpmEl = el.querySelector('#s32-rpm');
    const protEl = el.querySelector('#s32-prot');
    const subEl = el.querySelector('#s32-sub');
    const phaseTxt = el.querySelector('#s32-phase-txt');
    const boardBadge = el.querySelector('#s32-board-badge');
    const playBtn = el.querySelector('[data-action="toggle"]');

    function getPowerScale() {
      if (motorTemp >= 140 || boardTemp >= 85) return 0;
      if (motorTemp >= 120) return 1 - (motorTemp - 120) / 25;
      return 1;
    }

    function updateTelemetry() {
      const scale = getPowerScale();
      const n0 = Math.round(((60 * freq) / 4) * scale);
      rpmEl.textContent = `${reverse && n0 > 0 ? '-' : ''}${n0} r/min`;
      phaseTxt.textContent = reverse ? '当前相序：U → W → V (反转)' : '当前相序：U → V → W (正转)';
      boardBadge.textContent = `基板 ${boardTemp}℃ (${boardTemp >= 85 ? '≥85℃超温停机!' : '<85℃正常'})`;
      boardBadge.setAttribute('fill', boardTemp >= 85 ? '#FF2A3C' : '#3AE89C');

      if (motorTemp >= 140 || boardTemp >= 85) {
        protEl.textContent = '【超温停机保护 · 功率降至 0！】';
        protEl.setAttribute('fill', '#FF2A3C');
        subEl.textContent = motorTemp >= 140 ? '触发条件：电机温度 ≥ 140℃' : '触发条件：控制器基板 ≥ 85℃';
      } else if (motorTemp >= 120) {
        protEl.textContent = '高温限扭降功率运行 (120~140℃)';
        protEl.setAttribute('fill', '#FBBF24');
        subEl.textContent = 'PT1000 铂电阻监测绕组高温限流';
      } else if (motorTemp >= 80) {
        protEl.textContent = '80℃ 冷却风扇高速运转（未停机！）';
        protEl.setAttribute('fill', '#F5B942');
        subEl.textContent = '考题说 ≥80℃ 停机保护必判【错】！';
      } else {
        protEl.textContent = '运行正常 · 效率 95%~97%';
        protEl.setAttribute('fill', '#3AE89C');
        subEl.textContent = '磁通沿磁阻最小路径拉动永磁转子';
      }
    }

    const loop = createSmartLoop(el, (dt) => {
      const scale = getPowerScale();
      const dirSign = reverse ? -1 : 1;
      angle = (angle + dirSign * dt * freq * 2.6 * scale) % 360;
      rotorEl.setAttribute('transform', `rotate(${angle.toFixed(1)})`);
    });
    updateTelemetry();

    playBtn.addEventListener('click', () => {
      playBtn.textContent = loop.toggle() ? '暂停' : '播放';
    });
    el.querySelectorAll('[data-dir]').forEach((b) =>
      b.addEventListener('click', () => {
        reverse = b.dataset.dir === 'rev';
        el.querySelectorAll('[data-dir]').forEach((x) => x.classList.toggle('active', x === b));
        updateTelemetry();
      })
    );
    el.querySelector('[data-in="f"]').addEventListener('input', (e) => {
      freq = Number(e.target.value);
      el.querySelector('#s32-f-v').textContent = freq + ' Hz';
      updateTelemetry();
    });
    el.querySelector('[data-in="mt"]').addEventListener('input', (e) => {
      motorTemp = Number(e.target.value);
      el.querySelector('#s32-mt-v').textContent = motorTemp + ' ℃';
      updateTelemetry();
    });
    el.querySelector('[data-in="bt"]').addEventListener('input', (e) => {
      boardTemp = Number(e.target.value);
      el.querySelector('#s32-bt-v').textContent = boardTemp + ' ℃';
      updateTelemetry();
    });
  }

  // =========================================================================
  // 4-1: 网关跨协议路由发包器 + CAN 双线差分 vs LIN 单线示波器
  // =========================================================================
  function mountSim41(el) {
    let bus = 'can';
    const BUSES = {
      can: {
        name: '高速 CAN 总线 (500kbps)',
        wire: '双绞线差分电平 (CAN_H - CAN_L)',
        target: '发动机 EMS / 电驱 MCU 节点',
        color: '#F5B942',
        waveH: 'M460,72 L490,72 L490,50 L530,50 L530,72 L560,72 L560,50 L620,50 L620,72 L700,72',
        waveL: 'M460,96 L490,96 L490,118 L530,118 L530,96 L560,96 L560,118 L620,118 L620,96 L700,96',
        note: '博世开发，事件触发，靠双线电压差识别 0 和 1，外界电磁干扰同时抬高两根线但压差不变，抗干扰极强！'
      },
      lin: {
        name: '低速 LIN 总线 (最高 20kbps)',
        wire: '单线 12V 电平识别 (一主多从)',
        target: '车窗 / 电动座椅 / 雨刮从节点',
        color: '#3AE89C',
        waveH: 'M460,56 L505,56 L505,112 L545,112 L545,56 L595,56 L595,112 L645,112 L645,56 L700,56',
        waveL: '',
        note: '【标红考点】1999年推出，单线传输成本极低，最高速率仅 20kbps，作为 CAN 网络的末梢子网控制车身舒适件。'
      },
      most: {
        name: 'MOST 光纤环网 (150Mbps) + C-V2X',
        wire: '塑料光纤环形拓扑 + 5G PC5/Uu接口',
        target: '数字功放音响 / 车路云终端节点',
        color: '#A78BFA',
        waveH: 'M460,84 Q475,45 490,84 T520,84 T550,84 T580,84 T610,84 T640,84 T670,84 T700,84',
        waveL: '',
        note: '【必考词辨析】中间转换不同协议网速的叫【网关 Gateway】；挂在总线末端的各台控制器/电脑终端叫【节点 Node】，绝不可互换！'
      }
    };

    function render() {
      const b = BUSES[bus];
      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">总线示波台 · 4-1</span>
              <h4>中央网关（Gateway）跨协议路由 & CAN差分 / LIN单线波形对比</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${bus === 'can' ? 'active' : ''}" data-b="can">CAN 差分总线</button>
              <button type="button" class="sim-tab ${bus === 'lin' ? 'active' : ''}" data-b="lin">LIN 单线子网</button>
              <button type="button" class="sim-tab ${bus === 'most' ? 'active' : ''}" data-b="most">MOST光纤 / C-V2X</button>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 190" class="sim-svg">
              <!-- Central Gateway -->
              <rect x="165" y="58" width="132" height="74" rx="12" fill="#3D0E17" stroke="#F5B942" stroke-width="2.5"/>
              <text x="231" y="88" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="800">中央网关 Gateway</text>
              <text x="231" y="108" text-anchor="middle" fill="#FFD66B" font-size="10">跨协议 · 跨网速无差错转换</text>

              <!-- Source Node -->
              <rect x="24" y="68" width="96" height="54" rx="8" fill="#250A0F" stroke="#D6B48C" stroke-width="1.6"/>
              <text x="72" y="92" text-anchor="middle" fill="#FFF3E0" font-size="11" font-weight="700">仪表/诊断节点</text>
              <text x="72" y="108" text-anchor="middle" fill="#D6B48C" font-size="10">(Node 终端)</text>
              <path d="M120,95 L165,95" stroke="#F5B942" stroke-width="3" pathLength="1" class="bp-flow is-fwd"/>

              <!-- Target Bus Branch -->
              <path d="M297,95 L345,95" stroke="${b.color}" stroke-width="3.5" pathLength="1" class="bp-flow is-fwd"/>
              <rect x="345" y="68" width="92" height="54" rx="8" fill="#250A0F" stroke="${b.color}" stroke-width="2"/>
              <text x="391" y="92" text-anchor="middle" fill="#FFF9F0" font-size="11" font-weight="700">目标节点</text>
              <text x="391" y="108" text-anchor="middle" fill="${b.color}" font-size="10">Node ECU</text>

              <!-- Oscilloscope Screen -->
              <rect x="450" y="26" width="282" height="138" rx="10" fill="#090304" stroke="#5C2229" stroke-width="1.8"/>
              <text x="466" y="44" fill="${b.color}" font-size="11" font-weight="700">${b.wire}</text>
              <line x1="460" y1="84" x2="718" y2="84" stroke="#361017" stroke-dasharray="4 4"/>
              <path d="${b.waveH}" fill="none" stroke="${b.color}" stroke-width="2.6"/>
              ${b.waveL ? `<path d="${b.waveL}" fill="none" stroke="#FF2A3C" stroke-width="2.4"/>` : ''}
              <text x="466" y="148" fill="#E4CBB0" font-size="10">${b.name} → ${b.target}</text>
            </svg>
          </div>
          <div class="sim-mentor"><strong>老师同步解说：</strong>${b.note}</div>
        </div>
      `;

      el.querySelectorAll('[data-b]').forEach((btn) =>
        btn.addEventListener('click', () => {
          bus = btn.dataset.b;
          render();
        })
      );
    }

    render();
  }

  // =========================================================================
  // 4-2: 空调 R134a 吸散热 1->2->3->4 循环 + 远近光/刹车灯防坑实验台
  // =========================================================================
  function mountSim42(el) {
    let tab = 'ac'; // ac | light
    let acStep = 1;
    let beam = 'low'; // low | high | brake

    const AC_STEPS = [
      { t: '1 压缩机增压', c: '#FF2A3C', d: '压缩机吸入低温低压气态 R134a（四氟乙烷环保冷媒），压缩成高温高压气体送往车头。' },
      { t: '2 冷凝器【散热】', c: '#F97316', d: '【必考填空】高温冷媒流经车头迎风的【冷凝器】（散热部件！），向车外空气放热凝结成高压液体。' },
      { t: '3 干燥与膨胀阀节流', c: '#F5B942', d: '储液干燥器滤水滤杂后，经膨胀阀小孔急剧节流降压雾化成低温低压气液混合物。' },
      { t: '4 蒸发器【吸热】制冷', c: '#3AE89C', d: '【必考填空】冷媒在仪表台内的【蒸发器】（吸热部件！）沸腾汽化大量吸收车厢热量，鼓风机吹出凉爽冷风！' }
    ];

    function render() {
      const st = AC_STEPS[acStep];
      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">低压电器台 · 4-2</span>
              <h4>${tab === 'ac' ? 'R134a 空调制冷循环（冷凝散热 vs 蒸发吸热）' : '远近光防眩目百米照明 & 尾灯/制动灯增亮实测'}</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${tab === 'ac' ? 'active' : ''}" data-t="ac">空调吸散热循环</button>
              <button type="button" class="sim-tab ${tab === 'light' ? 'active' : ''}" data-t="light">车灯真题防坑台</button>
            </div>
          </div>

          ${
            tab === 'ac'
              ? `
            <div class="sim-viewport">
              <svg viewBox="0 0 760 190" class="sim-svg">
                <!-- Loop Pipe -->
                <rect x="130" y="42" width="500" height="108" rx="22" fill="none" stroke="#5C2229" stroke-width="6"/>
                <rect x="130" y="42" width="500" height="108" rx="22" fill="none" stroke="${st.c}" stroke-width="4" pathLength="1" class="bp-flow is-fwd"/>

                <!-- 1 Compressor -->
                <rect x="318" y="22" width="124" height="40" rx="8" fill="#250A0F" stroke="${acStep === 0 ? '#FF2A3C' : '#8C583A'}" stroke-width="2.2"/>
                <text x="380" y="46" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">① 压缩机</text>

                <!-- 2 Condenser (Front) -->
                <rect x="556" y="64" width="146" height="64" rx="10" fill="#250A0F" stroke="${acStep === 1 ? '#F97316' : '#8C583A'}" stroke-width="2.5"/>
                <text x="629" y="90" text-anchor="middle" fill="#FDBA74" font-size="12" font-weight="800">② 冷凝器【散热】</text>
                <text x="629" y="110" text-anchor="middle" fill="#E4CBB0" font-size="10">车头迎风向车外放热</text>

                <!-- 3 Expansion Valve -->
                <rect x="310" y="130" width="140" height="40" rx="8" fill="#250A0F" stroke="${acStep === 2 ? '#F5B942' : '#8C583A'}" stroke-width="2.2"/>
                <text x="380" y="154" text-anchor="middle" fill="#FFE082" font-size="12" font-weight="700">③ 干燥器+膨胀阀</text>

                <!-- 4 Evaporator (Cabin) -->
                <rect x="58" y="64" width="146" height="64" rx="10" fill="#250A0F" stroke="${acStep === 3 ? '#3AE89C' : '#8C583A'}" stroke-width="2.5"/>
                <text x="131" y="90" text-anchor="middle" fill="#7CE8FF" font-size="12" font-weight="800">④ 蒸发器【吸热】</text>
                <text x="131" y="110" text-anchor="middle" fill="#E4CBB0" font-size="10">座舱内吸热吹出冷风</text>
              </svg>
            </div>
            <div class="sim-controls">
              <div class="sim-step-row">
                ${AC_STEPS.map((s, i) => `<button type="button" class="sim-step-btn ${i === acStep ? 'active' : ''}" data-ac="${i}">${s.t}</button>`).join('')}
              </div>
            </div>
            <div class="sim-mentor"><strong>老师同步解说：</strong>${st.d}</div>
          `
              : `
            <div class="sim-viewport">
              <svg viewBox="0 0 760 185" class="sim-svg">
                <line x1="20" y1="148" x2="740" y2="148" stroke="#5C2229" stroke-width="2"/>
                <!-- Tail / Brake Lamp on Left -->
                <rect x="130" y="96" width="165" height="48" rx="12" fill="#2D0C13" stroke="#F5B942" stroke-width="2"/>
                <rect x="124" y="106" width="12" height="22" rx="3" fill="#FF2A3C" opacity="${beam === 'brake' ? '1' : '0.42'}"/>
                ${beam === 'brake' ? `<circle cx="122" cy="117" r="28" fill="#FF2A3C" fill-opacity="0.32"/>` : ''}
                <text x="120" y="84" text-anchor="middle" fill="${beam === 'brake' ? '#FF2A3C' : '#D6B48C'}" font-size="11" font-weight="700">
                  ${beam === 'brake' ? '踩刹车：制动灯高亮醒目！' : '常规尾灯（亮度较低）'}
                </text>

                <!-- Headlight Cone on Right -->
                ${
                  beam === 'high'
                    ? `<polygon points="295,112 720,48 720,146" fill="#F5B942" fill-opacity="0.24"/>
                       <text x="535" y="82" fill="#FFE082" font-size="13" font-weight="700">远光灯：平直射程 ≥ 100m（会车会眩目！）</text>`
                    : `<polygon points="295,114 520,108 520,146" fill="#FBBF24" fill-opacity="0.26"/>
                       <text x="485" y="100" fill="#FDE68A" font-size="13" font-weight="700">近光灯：光束下切【防眩目】（约40m）</text>`
                }
                <text x="580" y="168" fill="#B68A56" font-size="10">距离标尺：0m ———— 40m ———————————— 100m+</text>
              </svg>
            </div>
            <div class="sim-controls">
              <div class="sim-step-row">
                <button type="button" class="sim-step-btn ${beam === 'low' ? 'active' : ''}" data-bm="low">近光灯（防眩目！）</button>
                <button type="button" class="sim-step-btn ${beam === 'high' ? 'active' : ''}" data-bm="high">远光灯（照100米！）</button>
                <button type="button" class="sim-step-btn is-accent ${beam === 'brake' ? 'active' : ''}" data-bm="brake">踩制动踏板（刹车灯 vs 尾灯）</button>
              </div>
            </div>
            <div class="sim-mentor">
              <strong>老师同步解说：</strong>考场最爱把这两句颠倒出判断题：记住【近光防眩目，远光射百米】（说“远光防眩目、近光照百米”必错！）；且前照灯包含远光+近光，刹车时【制动灯必须比尾灯亮得多】！
            </div>
          `
          }
        </div>
      `;

      el.querySelectorAll('[data-t]').forEach((b) =>
        b.addEventListener('click', () => {
          tab = b.dataset.t;
          render();
        })
      );
      el.querySelectorAll('[data-ac]').forEach((b) =>
        b.addEventListener('click', () => {
          acStep = Number(b.dataset.ac);
          render();
        })
      );
      el.querySelectorAll('[data-bm]').forEach((b) =>
        b.addEventListener('click', () => {
          beam = b.dataset.bm;
          render();
        })
      );
    }

    render();
  }

  // =========================================================================
  // 4-3: 高压上电四步预充时序 + HVIL 低压互锁 / MSD 拔断故障仿真台
  // =========================================================================
  function mountSim43(el) {
    let step = 3; // 0..4, start at step 3/4 energized
    let hvilOpen = false;
    let msdPulled = false;

    const STEPS = [
      { k: '0 待机断电', pre: false, neg: false, pos: false, v: 0, msg: '全车高压接触器断开，预充电容电压 0V。' },
      { k: '1 预充合', pre: true, neg: false, pos: false, v: 40, msg: '第 1 步：BMS 先吸合【预充接触器】，串联预充电阻准备限流。' },
      { k: '2 主负合', pre: true, neg: true, pos: false, v: 365, msg: '第 2 步：【主负接触器】闭合形成预充回路，柔和给母线【预充电容】充电至接近400V，严防几千安大电流烧毁触点！' },
      { k: '3 主正合', pre: true, neg: true, pos: true, v: 400, msg: '第 3 步：压差趋近于0，【主正接触器】无电弧安全吸合！' },
      { k: '4 预充断(完成)', pre: false, neg: true, pos: true, v: 400, msg: '第 4 步：【预充接触器】断开功成身退，400V 高压配电盒正式向 MCU、电动压缩机、高压PTC、DC/DC 供电！' }
    ];

    function render() {
      const fault = hvilOpen || msdPulled;
      const st = fault
        ? {
            pre: false,
            neg: false,
            pos: false,
            v: 0,
            msg: msdPulled
              ? '【MSD 高压维修开关已拔出】物理切断电池包内部串联主回路，确保维修技师绝对安全！'
              : '【12V 高压互锁 HVIL 回路断开！】BMS 监测到低压互锁信号中断，立即跳开主正/主负接触器并由放电电阻泄放残余高压！（切记：HVIL 用的是【低压信号】而非高压信号！）'
          }
        : STEPS[step];

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">高压安全台 · 4-3</span>
              <h4>四步预充上电时序 & 12V 高压互锁（HVIL）/ MSD 故障注入实验</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${hvilOpen ? 'danger' : ''}" data-fault="hvil">${hvilOpen ? '恢复 HVIL 互锁插头' : '模拟拔松 HVIL 低压互锁'}</button>
              <button type="button" class="sim-tab ${msdPulled ? 'danger' : ''}" data-fault="msd">${msdPulled ? '插回 MSD 维修开关' : '拔出 MSD 维修开关'}</button>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 200" class="sim-svg">
              <!-- Battery Pack + MSD -->
              <rect x="28" y="42" width="136" height="118" rx="10" fill="#250A0F" stroke="${msdPulled ? '#FF2A3C' : '#F5B942'}" stroke-width="2.2"/>
              <text x="96" y="74" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">400V 动力电池</text>
              <rect x="52" y="96" width="88" height="36" rx="6" fill="${msdPulled ? '#450A0A' : '#1E080C'}" stroke="${msdPulled ? '#FF2A3C' : '#FBBF24'}" stroke-width="2"/>
              <text x="96" y="118" text-anchor="middle" fill="${msdPulled ? '#FCA5A5' : '#FDE68A'}" font-size="11" font-weight="700">
                MSD：${msdPulled ? '已物理断开' : '在位导通'}
              </text>

              <!-- Precharge Contactor + Resistor (Top branch) -->
              <path d="M164,62 L235,62 L235,34 L435,34 L435,62" fill="none" stroke="${st.pre ? '#FBBF24' : '#5C2229'}" stroke-width="2.8"/>
              <rect x="268" y="20" width="72" height="26" rx="5" fill="#361017" stroke="${st.pre ? '#FBBF24' : '#8C583A'}" stroke-width="2"/>
              <text x="304" y="37" text-anchor="middle" fill="${st.pre ? '#FDE68A' : '#B68A56'}" font-size="10" font-weight="700">预充:${st.pre ? '闭合' : '断开'}</text>
              <rect x="352" y="23" width="60" height="20" rx="3" fill="#1E080C" stroke="#FBBF24"/>
              <text x="382" y="37" text-anchor="middle" fill="#FBBF24" font-size="9">预充电阻</text>

              <!-- Main Positive Contactor -->
              <line x1="164" y1="62" x2="530" y2="62" stroke="${st.pos ? '#FF2A3C' : '#5C2229'}" stroke-width="4"/>
              <rect x="292" y="50" width="88" height="26" rx="5" fill="#361017" stroke="${st.pos ? '#FF2A3C' : '#8C583A'}" stroke-width="2"/>
              <text x="336" y="67" text-anchor="middle" fill="${st.pos ? '#FCA5A5' : '#B68A56'}" font-size="11" font-weight="700">主正:${st.pos ? '闭合' : '断开'}</text>

              <!-- Main Negative Contactor -->
              <line x1="164" y1="142" x2="530" y2="142" stroke="${st.neg ? '#F5B942' : '#5C2229'}" stroke-width="4"/>
              <rect x="292" y="130" width="88" height="26" rx="5" fill="#361017" stroke="${st.neg ? '#F5B942' : '#8C583A'}" stroke-width="2"/>
              <text x="336" y="147" text-anchor="middle" fill="${st.neg ? '#FFE082' : '#B68A56'}" font-size="11" font-weight="700">主负:${st.neg ? '闭合' : '断开'}</text>

              <!-- Precharge Capacitor & Discharge Resistor -->
              <line x1="485" y1="62" x2="485" y2="94" stroke="#F5B942" stroke-width="3"/>
              <line x1="468" y1="94" x2="502" y2="94" stroke="#F5B942" stroke-width="3.5"/>
              <line x1="468" y1="106" x2="502" y2="106" stroke="#F5B942" stroke-width="3.5"/>
              <line x1="485" y1="106" x2="485" y2="142" stroke="#F5B942" stroke-width="3"/>
              <text x="485" y="172" text-anchor="middle" fill="#FFE082" font-size="10" font-weight="700">预充电容 ${st.v}V</text>

              <!-- PDU & High Voltage Loads -->
              <rect x="530" y="44" width="198" height="116" rx="10" fill="#250A0F" stroke="${st.v >= 360 ? '#3AE89C' : '#8C583A'}" stroke-width="2.2"/>
              <text x="629" y="70" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">高压配电盒 PDU (${st.v}V)</text>
              <text x="629" y="92" text-anchor="middle" fill="#E4CBB0" font-size="10">MCU · 电动压缩机 · 高压PTC · DC/DC</text>
              <rect x="548" y="108" width="162" height="34" rx="6" fill="#1E080C" stroke="${hvilOpen ? '#FF2A3C' : '#3AE89C'}" stroke-dasharray="4 3"/>
              <text x="629" y="129" text-anchor="middle" fill="${hvilOpen ? '#FF2A3C' : '#3AE89C'}" font-size="10" font-weight="700">
                12V 低压互锁链：${hvilOpen ? '断路报警！' : '完整闭合'}
              </text>
            </svg>
          </div>

          <div class="sim-controls">
            <div class="sim-step-row">
              ${STEPS.map(
                (s, i) => `
                <button type="button" class="sim-step-btn ${!fault && i === step ? 'active' : ''}" data-s="${i}">
                  ${s.k}
                </button>`
              ).join('')}
            </div>
          </div>
          <div class="sim-mentor"><strong>老师同步解说：</strong>${st.msg}</div>
        </div>
      `;

      el.querySelectorAll('[data-s]').forEach((b) =>
        b.addEventListener('click', () => {
          hvilOpen = false;
          msdPulled = false;
          step = Number(b.dataset.s);
          render();
        })
      );
      el.querySelectorAll('[data-fault]').forEach((b) =>
        b.addEventListener('click', () => {
          if (b.dataset.fault === 'hvil') hvilOpen = !hvilOpen;
          if (b.dataset.fault === 'msd') msdPulled = !msdPulled;
          render();
        })
      );
    }

    render();
  }

  // =========================================================================
  // 5-1: 双离合 DCT 奇偶换挡 + 差速器转弯内外轮差速滑块台
  // =========================================================================
  function mountSim51(el) {
    let steer = 18; // deg (-30 to +30)
    let clutch = 1; // 1 (K1 odd) | 2 (K2 even)

    function render() {
      const nCase = 300;
      const delta = Math.round(steer * 2.8);
      const nLeft = nCase - delta;
      const nRight = nCase + delta;
      const turnTxt = steer === 0 ? '直线等速行驶 (n左 = n右)' : steer > 0 ? '向左转弯（左内轮慢 · 右外轮快）' : '向右转弯（右内轮慢 · 左外轮快）';

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">机械传动台 · 5-1</span>
              <h4>DCT 双离合无缝换挡 & 差速器转弯内外轮转速方程 (n左+n右=2n壳)</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${clutch === 1 ? 'active' : ''}" data-k="1">K1 结合（1/3/5奇数挡）</button>
              <button type="button" class="sim-tab ${clutch === 2 ? 'active' : ''}" data-k="2">K2 结合（2/4/6偶数挡）</button>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 195" class="sim-svg">
              <!-- DCT Dual Clutch Input -->
              <rect x="30" y="48" width="210" height="100" rx="10" fill="#250A0F" stroke="#F5B942" stroke-width="2"/>
              <text x="135" y="72" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">DCT 双离合变速器</text>
              <rect x="46" y="84" width="178" height="24" rx="5" fill="${clutch === 1 ? '#FF2A3C' : '#1E080C'}" fill-opacity="0.35" stroke="${clutch === 1 ? '#FF2A3C' : '#5C2229'}"/>
              <text x="135" y="100" text-anchor="middle" fill="#FFF9F0" font-size="10">K1 实心轴(1/3/5挡)：${clutch === 1 ? '传递动力 i=3.17' : '预挂待命'}</text>
              <rect x="46" y="114" width="178" height="24" rx="5" fill="${clutch === 2 ? '#3AE89C' : '#1E080C'}" fill-opacity="0.35" stroke="${clutch === 2 ? '#3AE89C' : '#5C2229'}"/>
              <text x="135" y="130" text-anchor="middle" fill="#FFF9F0" font-size="10">K2 空心轴(2/4/6挡)：${clutch === 2 ? '无缝接棒 i=2.05' : '预挂2挡待命'}</text>

              <!-- Telescoping Prop Shaft -->
              <line x1="240" y1="98" x2="435" y2="98" stroke="#FBBF24" stroke-width="5" pathLength="1" class="bp-flow is-fwd"/>
              <text x="338" y="84" text-anchor="middle" fill="#FDE68A" font-size="10">空心可伸缩传动轴（十字轴万向节）</text>

              <!-- Final Drive + Differential + Half Shafts -->
              <rect x="435" y="64" width="110" height="68" rx="10" fill="#2D0C13" stroke="#F5B942" stroke-width="2.2"/>
              <text x="490" y="92" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">主减速+差速器</text>
              <text x="490" y="112" text-anchor="middle" fill="#F5B942" font-size="11">壳体 ${nCase} r/min</text>

              <!-- Left & Right Telescoping Half-Shafts & Wheels -->
              <line x1="490" y1="28" x2="490" y2="64" stroke="#3AE89C" stroke-width="4"/>
              <rect x="454" y="10" width="72" height="20" rx="5" fill="#1E080C" stroke="#3AE89C" stroke-width="2" transform="rotate(${-steer * 0.45} 490 20)"/>
              <line x1="490" y1="132" x2="490" y2="168" stroke="#F5B942" stroke-width="4"/>
              <rect x="454" y="166" width="72" height="20" rx="5" fill="#1E080C" stroke="#F5B942" stroke-width="2" transform="rotate(${-steer * 0.45} 490 176)"/>

              <!-- Wheel Speed Telemetry -->
              <rect x="572" y="34" width="164" height="128" rx="10" fill="#19070A" stroke="#361017"/>
              <text x="586" y="62" fill="#7CE8FF" font-size="12" font-weight="700">左轮 n左：${nLeft} r/min</text>
              <text x="586" y="90" fill="#FFE082" font-size="12" font-weight="700">右轮 n右：${nRight} r/min</text>
              <text x="586" y="118" fill="#FDE68A" font-size="11">n左 + n右 = ${nLeft + nRight} = 2n壳</text>
              <text x="586" y="142" fill="#E4CBB0" font-size="10">双等速万向节可伸缩半轴</text>
            </svg>
          </div>

          <div class="sim-controls">
            <label class="sim-slider">
              <span>转弯方向角：<strong class="ok-txt">${turnTxt}</strong></span>
              <input type="range" min="-30" max="30" step="2" value="${steer}" data-in="st"/>
            </label>
          </div>
          <div class="sim-mentor">
            <strong>老师同步解说：</strong>注意两道高频考题：① 悬架跳动会改变距离，故传动轴与驱动半轴都【必须能够伸缩】！② 差速器允许左右驱动轮以不同角速度转动，从而【避免转弯时轮胎与地面打滑拖磨】（多选ABCD全选）！
          </div>
        </div>
      `;

      el.querySelectorAll('[data-k]').forEach((b) =>
        b.addEventListener('click', () => {
          clutch = Number(b.dataset.k);
          render();
        })
      );
      el.querySelector('[data-in="st"]').addEventListener('input', (e) => {
        steer = Number(e.target.value);
        render();
      });
    }

    render();
  }

  // =========================================================================
  // 5-2: 混联 DM-i 5.0 四大工作模式功率流切换台
  // =========================================================================
  function mountSim52(el) {
    let mode = 'series';
    const MODES = {
      ev: {
        t: '① 纯电模式（市区满电）',
        eng: false,
        gen: false,
        clutch: false,
        mot: true,
        batt: 'out',
        d: '电量充足时发动机停机，刀片电池直供驱动电机驱动车轮，静谧零油耗。'
      },
      series: {
        t: '② 串联增程模式（亏电中低速）',
        eng: true,
        gen: true,
        clutch: false,
        mot: true,
        batt: 'buf',
        d: '直驱离合器断开！发动机稳定在46.06%超高热效率区带动发电机发电，由驱动电机驱动车轮（解耦转速，但有机械→电→机械二次转换）。'
      },
      parallel: {
        t: '③ 并联模式（超车急加速）',
        eng: true,
        gen: false,
        clutch: true,
        mot: true,
        batt: 'out',
        d: '直驱离合器结合！发动机机械直驱力与驱动电机峰值电扭矩双剑合璧，爆发最强加速推力。'
      },
      direct: {
        t: '④ 发动机直驱模式（高速巡航）',
        eng: true,
        gen: false,
        clutch: true,
        mot: false,
        batt: 'idle',
        d: '【混联占80%主流的秘诀】高速巡航时离合器结合，发动机直接驱动车轮，彻底省去串联增程的二次能量转换损耗！'
      }
    };

    function render() {
      const m = MODES[mode];
      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">混联功率流台 · 5-2</span>
              <h4>混联电混（DM-i 5.0）四大工作模式离合器与油电耦合演示</h4>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 190" class="sim-svg">
              <!-- Engine -->
              <rect x="34" y="42" width="134" height="54" rx="8" fill="#250A0F" stroke="${m.eng ? '#FBBF24' : '#5C2229'}" stroke-width="2.2"/>
              <text x="101" y="66" text-anchor="middle" fill="${m.eng ? '#FDE68A' : '#B68A56'}" font-size="12" font-weight="700">骁云混动发动机</text>
              <text x="101" y="84" text-anchor="middle" fill="#D6B48C" font-size="10">${m.eng ? '高效区运转' : '停机静默'}</text>

              <!-- Generator -->
              <rect x="218" y="20" width="120" height="44" rx="8" fill="#250A0F" stroke="${m.gen ? '#F5B942' : '#5C2229'}" stroke-width="2"/>
              <text x="278" y="46" text-anchor="middle" fill="${m.gen ? '#FFE082' : '#B68A56'}" font-size="11" font-weight="700">发电机 ${m.gen ? '(发电)' : '(待机)'}</text>

              <!-- Direct Drive Clutch -->
              <rect x="228" y="76" width="100" height="34" rx="6" fill="${m.clutch ? '#450A0A' : '#1E080C'}" stroke="${m.clutch ? '#FF2A3C' : '#8C583A'}" stroke-width="2.2"/>
              <text x="278" y="97" text-anchor="middle" fill="${m.clutch ? '#FCA5A5' : '#B68A56'}" font-size="11" font-weight="700">
                直驱离合：${m.clutch ? '结合' : '断开'}
              </text>

              <!-- Blade Battery -->
              <rect x="208" y="130" width="140" height="46" rx="8" fill="#250A0F" stroke="${m.batt !== 'idle' ? '#3AE89C' : '#5C2229'}" stroke-width="2"/>
              <text x="278" y="157" text-anchor="middle" fill="#7CE8FF" font-size="12" font-weight="700">动力电池包</text>

              <!-- Traction Motor -->
              <rect x="410" y="92" width="136" height="58" rx="9" fill="#250A0F" stroke="${m.mot ? '#F5B942' : '#5C2229'}" stroke-width="2.2"/>
              <text x="478" y="118" text-anchor="middle" fill="${m.mot ? '#FFE082' : '#B68A56'}" font-size="12" font-weight="700">EHS 驱动电机</text>
              <text x="478" y="136" text-anchor="middle" fill="#D6B48C" font-size="10">${m.mot ? '输出电驱扭矩' : '随动滑行'}</text>

              <!-- Wheels -->
              <rect x="615" y="64" width="110" height="72" rx="12" fill="#2D0C13" stroke="#3AE89C" stroke-width="2.4"/>
              <text x="670" y="96" text-anchor="middle" fill="#FFF9F0" font-size="13" font-weight="700">驱动车轮</text>
              <text x="670" y="116" text-anchor="middle" fill="#3AE89C" font-size="10">单挡减速输出</text>

              <!-- Active Flow Lines -->
              ${m.gen ? `<path d="M168,56 L218,42 M338,42 L478,92" fill="none" stroke="#F5B942" stroke-width="3.5" pathLength="1" class="bp-flow is-fwd"/>` : ''}
              ${m.clutch ? `<path d="M168,84 L228,93 M328,93 L615,93" fill="none" stroke="#FF2A3C" stroke-width="3.8" pathLength="1" class="bp-flow is-fwd"/>` : ''}
              ${m.batt === 'out' ? `<path d="M348,153 L410,128" fill="none" stroke="#3AE89C" stroke-width="3.5" pathLength="1" class="bp-flow is-fwd"/>` : ''}
              ${m.mot ? `<path d="M546,118 L615,108" fill="none" stroke="#F5B942" stroke-width="4" pathLength="1" class="bp-flow is-fwd"/>` : ''}
            </svg>
          </div>

          <div class="sim-controls">
            <div class="sim-step-row">
              ${Object.keys(MODES)
                .map((k) => `<button type="button" class="sim-step-btn ${k === mode ? 'active' : ''}" data-m="${k}">${MODES[k].t}</button>`)
                .join('')}
            </div>
          </div>
          <div class="sim-mentor"><strong>老师同步解说：</strong>${m.d}</div>
        </div>
      `;

      el.querySelectorAll('[data-m]').forEach((b) =>
        b.addEventListener('click', () => {
          mode = b.dataset.m;
          render();
        })
      );
    }

    render();
  }

  // =========================================================================
  // 6-1: 三段式承载车身 NCAP 正面碰撞溃缩吸能慢动作实验台
  // =========================================================================
  function mountSim61(el) {
    let impact = 68; // 0..100%
    let rigid = false; // compare proper crumple zone vs rigid tank body

    function render() {
      const crushPx = rigid ? impact * 0.08 : impact * 0.85;
      const gForce = rigid ? Math.round(12 + impact * 0.62) : Math.round(8 + impact * 0.16);
      const cabinDeform = rigid ? Math.round(impact * 0.05) : 0;

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">碰撞安全台 · 6-1</span>
              <h4>三段式安全车身 A段溃缩吸能 vs B段高强钢乘员舱防护仿真</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${!rigid ? 'active' : ''}" data-rg="0">三段式溃缩吸能车身</button>
              <button type="button" class="sim-tab ${rigid ? 'active' : ''}" data-rg="1">反例：无溃缩死硬车头</button>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 190" class="sim-svg">
              <!-- NCAP Rigid Barrier Wall -->
              <rect x="74" y="34" width="26" height="126" fill="#5C2229" stroke="#FF2A3C" stroke-width="2"/>
              <text x="64" y="102" text-anchor="end" fill="#FCA5A5" font-size="11" font-weight="700">NCAP刚性壁障</text>

              <!-- Zone A: Front Crumple Zone -->
              <rect x="100" y="92" width="${Math.max(48, 140 - crushPx)}" height="44" rx="6"
                    fill="${rigid ? '#8C583A' : '#F59E0B'}" fill-opacity="0.35" stroke="${rigid ? '#D6B48C' : '#FBBF24'}" stroke-width="2.4"/>
              <text x="${100 + Math.max(48, 140 - crushPx) / 2}" y="118" text-anchor="middle" fill="#FDE68A" font-size="11" font-weight="700">
                A段溃缩吸能
              </text>

              <!-- Zone B: High-Strength Steel Passenger Survival Cell -->
              <g transform="translate(${100 + Math.max(48, 140 - crushPx)}, 54)">
                <path d="M0,82 L34,12 L196,12 L222,82 Z" fill="#2A0B11" stroke="#3AE89C" stroke-width="3"/>
                <text x="112" y="46" text-anchor="middle" fill="#7CE8FF" font-size="12" font-weight="800">B段 高强钢箱型乘员舱</text>
                <text x="112" y="66" text-anchor="middle" fill="#F3E1C8" font-size="10">1400MPa 防撞梁 · 零变形保生存空间</text>

                <!-- Zone C: Rear Crumple Zone -->
                <rect x="222" y="38" width="98" height="44" rx="6" fill="#E11D2E" fill-opacity="0.22" stroke="#F5B942" stroke-width="2"/>
                <text x="271" y="64" text-anchor="middle" fill="#FFE082" font-size="11">C段后溃缩区</text>
              </g>

              <!-- Telemetry G-Force Gauge -->
              <rect x="556" y="38" width="178" height="118" rx="10" fill="#19070A" stroke="#361017"/>
              <text x="572" y="64" fill="#E4CBB0" font-size="11">乘员承受峰值减速度：</text>
              <text x="572" y="96" fill="${gForce > 35 ? '#FF2A3C' : '#3AE89C'}" font-size="24" font-weight="800">${gForce} G</text>
              <text x="572" y="120" fill="${gForce > 35 ? '#FCA5A5' : '#7CE8FF'}" font-size="11" font-weight="700">
                ${gForce > 35 ? '减速度过高危及内脏！' : '溃缩延长缓冲时间 · 乘员安全'}
              </text>
              <text x="572" y="142" fill="#D6B48C" font-size="10">乘员舱侵入量：${cabinDeform} mm</text>
            </svg>
          </div>

          <div class="sim-controls">
            <label class="sim-slider">
              <span>正面碰撞溃缩进程：<strong>${impact}%</strong>（拖动慢动作观察吸能）</span>
              <input type="range" min="0" max="100" step="2" value="${impact}" data-in="imp"/>
            </label>
          </div>
          <div class="sim-mentor">
            <strong>老师同步解说：</strong>为什么车头撞瘪了人反而没事？因为前A段和后C段纵梁【主动溃缩变形吸收撞击动能】，大幅拉长减速时间从而降低乘员G值，死保中部B段高强钢乘员舱不变形！同时记住轻量化减重靠【铝合金/镁合金/碳纤维】，绝不是钢材料！
          </div>
        </div>
      `;

      el.querySelectorAll('[data-rg]').forEach((b) =>
        b.addEventListener('click', () => {
          rigid = b.dataset.rg === '1';
          render();
        })
      );
      el.querySelector('[data-in="imp"]').addEventListener('input', (e) => {
        impact = Number(e.target.value);
        render();
      });
    }

    render();
  }

  // =========================================================================
  // 6-2: 悬架横向稳定杆防侧倾 + 四轮定位四大几何角投影仪
  // =========================================================================
  function mountSim62(el) {
    let param = 'camber';
    let hasBar = true;

    const PARAMS = {
      camber: {
        name: '① 车轮外倾角（正视投影）',
        view: '车头正视图',
        role: '轮胎上端向外倾斜为正(+)、向内倾斜为负(-)。现代高性能轿车常设轻微负外倾提升高速过弯侧向抓地力。'
      },
      toe: {
        name: '② 车轮前束（俯视投影）',
        view: '整车俯视图',
        role: '俯视左右两轮前端朝内收敛（A < B），专门抵消车轮外倾带来的“滚锥效应”，防止轮胎偏磨侧滑！'
      },
      kingpin_in: {
        name: '③ 主销内倾角 SAI（正视投影）',
        view: '转向节正视图',
        role: '主销上端向内倾：打方向时会微微顶起车头，松手后借【车身重力自动回正】，且减小偏距使低速转向轻便。'
      },
      caster: {
        name: '④ 主销后倾角（侧视投影）',
        view: '前轮侧视图',
        role: '主销上端向后倾（像超市购物车万向轮）：主销延长线交地面于接地点前方，高速受侧风偏转时地面侧向反力产生稳定回正力矩！'
      }
    };

    function render() {
      const p = PARAMS[param];
      const rollDeg = hasBar ? 3.2 : 11.5;

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">底盘几何台 · 6-2</span>
              <h4>四轮定位四大几何参数投影 & 横向稳定杆过弯防侧倾对比</h4>
            </div>
            <button type="button" class="sim-tab ${hasBar ? 'active' : 'danger'}" data-bar="toggle">
              横向稳定杆：${hasBar ? '已安装（侧倾仅 3.2°）' : '已拆除（剧烈侧倾 11.5°！）'}
            </button>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 195" class="sim-svg">
              <!-- Left Half: Cornering Anti-Roll Bar Demo -->
              <g transform="translate(185, 118)">
                <line x1="-130" y1="46" x2="130" y2="46" stroke="#5C2229" stroke-width="2"/>
                <rect x="-105" y="6" width="24" height="40" rx="5" fill="#361017" stroke="#D6B48C" stroke-width="2"/>
                <rect x="81" y="6" width="24" height="40" rx="5" fill="#361017" stroke="#D6B48C" stroke-width="2"/>
                <!-- Sway Bar -->
                ${
                  hasBar
                    ? `<path d="M-93,26 L-65,38 L65,38 L93,26" fill="none" stroke="#FF2A3C" stroke-width="3.5"/>`
                    : ''
                }
                <!-- Tilting Body -->
                <g transform="rotate(${rollDeg})">
                  <rect x="-92" y="-44" width="184" height="46" rx="10" fill="#2D0C13" stroke="${hasBar ? '#3AE89C' : '#FF2A3C'}" stroke-width="2.4"/>
                  <text x="0" y="-17" text-anchor="middle" fill="#FFF9F0" font-size="12" font-weight="700">急弯车身侧倾 ${rollDeg}°</text>
                </g>
                <text x="0" y="66" text-anchor="middle" fill="#E4CBB0" font-size="10">悬架：弹簧缓冲 · 减振器减振 · 导向机构定类型</text>
              </g>

              <!-- Right Half: 4-Wheel Alignment Geometric Blueprint -->
              <g transform="translate(555, 98)">
                <rect x="-175" y="-76" width="350" height="156" rx="10" fill="#19070A" stroke="#361017"/>
                <text x="-155" y="-50" fill="#F5B942" font-size="12" font-weight="700">${p.name} · ${p.view}</text>
                <line x1="0" y1="-34" x2="0" y2="62" stroke="#8C583A" stroke-dasharray="4 4"/>
                ${
                  param === 'camber'
                    ? `<rect x="-12" y="-26" width="24" height="78" rx="5" fill="#361017" stroke="#F5B942" stroke-width="2.5" transform="rotate(9 0 15)"/>
                       <text x="48" y="14" fill="#FFE082" font-size="11">车轮中心线向外倾 (+γ)</text>`
                    : param === 'toe'
                    ? `<rect x="-56" y="-24" width="18" height="68" rx="4" fill="#361017" stroke="#3AE89C" stroke-width="2.5" transform="rotate(8 -47 10)"/>
                       <rect x="38" y="-24" width="18" height="68" rx="4" fill="#361017" stroke="#3AE89C" stroke-width="2.5" transform="rotate(-8 47 10)"/>
                       <text x="0" y="-30" text-anchor="middle" fill="#7CE8FF" font-size="11">车头前进方向 ↑ (前端距离 A &lt; 后端 B)</text>`
                    : param === 'kingpin_in'
                    ? `<rect x="18" y="-24" width="22" height="76" rx="5" fill="#361017" stroke="#D6B48C" stroke-width="2"/>
                       <line x1="-18" y1="-30" x2="14" y2="54" stroke="#FF2A3C" stroke-width="3"/>
                       <text x="-145" y="14" fill="#FCA5A5" font-size="11">主销轴线内倾 → 重力回正</text>`
                    : `<circle cx="0" cy="18" r="34" fill="none" stroke="#F5B942" stroke-width="3"/>
                       <line x1="-14" y1="-32" x2="16" y2="52" stroke="#FBBF24" stroke-width="3"/>
                       <text x="44" y="14" fill="#FDE68A" font-size="11">主销后倾 → 高速直线稳定</text>`
                }
              </g>
            </svg>
          </div>

          <div class="sim-controls">
            <div class="sim-step-row">
              ${Object.keys(PARAMS)
                .map((k) => `<button type="button" class="sim-step-btn ${k === param ? 'active' : ''}" data-p="${k}">${PARAMS[k].name.slice(0, 6)}</button>`)
                .join('')}
            </div>
          </div>
          <div class="sim-mentor">
            <strong>老师同步解说：</strong>${p.role}（切记：车轮定位参数只有这 4 个几何角度，【刚度与阻尼】属于悬架参数，多选题千万别混选！）
          </div>
        </div>
      `;

      el.querySelector('[data-bar="toggle"]').addEventListener('click', () => {
        hasBar = !hasBar;
        render();
      });
      el.querySelectorAll('[data-p]').forEach((b) =>
        b.addEventListener('click', () => {
          param = b.dataset.p;
          render();
        })
      );
    }

    render();
  }

  // =========================================================================
  // 7-1: EPS 随车速可变助力 + 线控四轮转向 (SBW + 4WS) 轨迹实验台
  // =========================================================================
  function mountSim71(el) {
    let speed = 15; // km/h
    let sbw4ws = true;

    function render() {
      const assistCurrent = Math.max(4, Math.round(42 - speed * 0.28));
      const rearMode = speed < 50 ? '低速后轮【反相转向】· 大幅缩小转弯半径' : '高速后轮【同相微转】· 变道平移极稳';
      const radiusM = sbw4ws && speed < 50 ? '4.6 m (一把掉头)' : '5.8 m (常规半径)';

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">转向操控台 · 7-1</span>
              <h4>EPS 随车速可变助力曲线 & 线控四轮转向（SBW + 4WS）轨迹对比</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${sbw4ws ? 'active' : ''}" data-ws="1">线控转向 SBW + 后轮转向</button>
              <button type="button" class="sim-tab ${!sbw4ws ? 'active' : ''}" data-ws="0">传统仅前轮转向</button>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 195" class="sim-svg">
              <!-- Turning Radius Arc -->
              <path d="${sbw4ws && speed < 50 ? 'M140,165 Q210,36 420,44' : 'M140,165 Q260,82 520,76'}"
                    fill="none" stroke="${sbw4ws ? '#3AE89C' : '#F5B942'}" stroke-width="3" stroke-dasharray="8 6"/>

              <!-- Top-down Car Chassis -->
              <g transform="translate(230, 112)">
                <rect x="-82" y="-34" width="164" height="68" rx="14" fill="#2D0C13" stroke="#F5B942" stroke-width="2"/>
                <!-- Front Wheels (turned -24 deg) -->
                <rect x="42" y="-44" width="32" height="11" rx="3" fill="#F5B942" transform="rotate(-24 58 -38)"/>
                <rect x="42" y="33" width="32" height="11" rx="3" fill="#F5B942" transform="rotate(-20 58 38)"/>
                <!-- Rear Wheels (counter-phase at low speed, in-phase at high speed if 4WS) -->
                <rect x="-74" y="-44" width="32" height="11" rx="3" fill="${sbw4ws ? '#3AE89C' : '#B68A56'}"
                      transform="rotate(${!sbw4ws ? 0 : speed < 50 ? 12 : -8} -58 -38)"/>
                <rect x="-74" y="33" width="32" height="11" rx="3" fill="${sbw4ws ? '#3AE89C' : '#B68A56'}"
                      transform="rotate(${!sbw4ws ? 0 : speed < 50 ? 12 : -8} -58 38)"/>
                <!-- SBW Wire-only Decoupled Link -->
                <line x1="-15" y1="0" x2="52" y2="0" stroke="${sbw4ws ? '#FF2A3C' : '#D6B48C'}" stroke-width="2.5" stroke-dasharray="${sbw4ws ? '4 3' : '0'}"/>
                <text x="0" y="4" text-anchor="middle" fill="#FFF9F0" font-size="10">${sbw4ws ? '全电控无机械轴(路感+执行双电机)' : '机械齿轮齿条连接'}</text>
              </g>

              <!-- Right Telemetry Card -->
              <rect x="460" y="30" width="270" height="136" rx="10" fill="#19070A" stroke="#361017"/>
              <text x="478" y="58" fill="#E4CBB0" font-size="11">EPS 助力电机电流（只在转向时耗电）：</text>
              <text x="478" y="88" fill="#F5B942" font-size="22" font-weight="800">${assistCurrent} A · ${speed < 35 ? '轻盈省力' : speed < 85 ? '均衡线性' : '高速沉稳防飘'}</text>
              <text x="478" y="116" fill="#3AE89C" font-size="12" font-weight="700">最小转弯半径：${radiusM}</text>
              <text x="478" y="140" fill="#F3E1C8" font-size="11">${sbw4ws ? rearMode : '后轮固定 0°，无主动转向'}</text>
            </svg>
          </div>

          <div class="sim-controls">
            <label class="sim-slider">
              <span>当前行驶车速：<strong>${speed} km/h</strong>（低速大助力 · 高速小助力稳路感）</span>
              <input type="range" min="5" max="130" step="5" value="${speed}" data-in="spd"/>
            </label>
          </div>
          <div class="sim-mentor">
            <strong>老师同步解说：</strong>记住三大标红考点：① EPS 按助力电机位置分【转向轴 C-EPS、齿轮 P-EPS、齿条 R-EPS】；② 电机断电故障时绝不锁止，仍可人力机械转向；③【线控转向 SBW】取消物理连接，同时兼容人工路感模拟与 L3+ 自动驾驶！
          </div>
        </div>
      `;

      el.querySelectorAll('[data-ws]').forEach((b) =>
        b.addEventListener('click', () => {
          sbw4ws = b.dataset.ws === '1';
          render();
        })
      );
      el.querySelector('[data-in="spd"]').addEventListener('input', (e) => {
        speed = Number(e.target.value);
        render();
      });
    }

    render();
  }

  // =========================================================================
  // 7-2: 黄金 20% 滑移率附着曲线 + 双车紧急制动避障 (ABS vs 100%抱死)
  // =========================================================================
  function mountSim72(el) {
    let slip = 20; // %
    let raceT = 0.72; // 0..1 progress along emergency braking track
    let racing = false;

    function calcPhiLong(s) {
      if (s <= 20) return 0.1 + (s / 20) * 0.82;
      return 0.92 - ((s - 20) / 80) * 0.24;
    }
    function calcPhiLat(s) {
      return Math.max(0.04, 0.88 * (1 - Math.pow(s / 100, 1.25)));
    }

    el.innerHTML = `
      <div class="sim-card">
        <div class="sim-top">
          <div class="sim-title-row">
            <span class="sim-pill">制动王牌台 · 7-2</span>
            <h4>车轮滑移率 S 附着系数曲线 & 双车紧急制动打方向避障实测</h4>
          </div>
          <button type="button" class="sim-play-btn" data-action="race">重播紧急制动避障实测</button>
        </div>

        <div class="sim-viewport">
          <svg viewBox="0 0 760 215" class="sim-svg">
            <!-- Left: Adhesion Curve Chart (S = 0..100%) -->
            <g transform="translate(46, 26)">
              <rect x="0" y="0" width="270" height="162" rx="8" fill="#0D0406" stroke="#361017"/>
              <line x1="34" y1="134" x2="252" y2="134" stroke="#8C583A"/>
              <line x1="34" y1="18" x2="34" y2="134" stroke="#8C583A"/>
              <!-- Optimal 15-25% ABS Window -->
              <rect x="66" y="18" width="28" height="116" fill="#3AE89C" fill-opacity="0.14"/>
              <text x="80" y="14" text-anchor="middle" fill="#3AE89C" font-size="9" font-weight="700">ABS 20%峰值区</text>
              <!-- Longitudinal Curve (Red/Cyan) -->
              <path d="M34,126 Q62,24 78,24 Q145,28 248,54" fill="none" stroke="#FF2A3C" stroke-width="2.6"/>
              <!-- Lateral Steering Curve (Cyan) -->
              <path d="M34,28 Q110,48 248,130" fill="none" stroke="#F5B942" stroke-width="2.4" stroke-dasharray="5 3"/>
              <!-- Live Slip Cursor -->
              <line id="s72-cur" x1="78" y1="18" x2="78" y2="134" stroke="#FBBF24" stroke-width="2"/>
              <circle id="s72-dot-b" cx="78" cy="24" r="4.5" fill="#FF2A3C"/>
              <circle id="s72-dot-s" cx="78" cy="40" r="4.5" fill="#F5B942"/>
              <text x="142" y="152" text-anchor="middle" fill="#E4CBB0" font-size="10">滑移率 S (0%纯滚 → 20%最佳 → 100%抱死)</text>
            </g>

            <!-- Right: Dual-Lane Emergency Braking & Obstacle Avoidance Track -->
            <g transform="translate(342, 24)">
              <rect x="0" y="0" width="390" height="166" rx="10" fill="#110507" stroke="#361017"/>
              <line x1="12" y1="83" x2="378" y2="83" stroke="#5C2229" stroke-dasharray="10 8"/>

              <!-- Lane 1: With ABS (S=20%, steers safely around cone!) -->
              <text x="14" y="20" fill="#3AE89C" font-size="11" font-weight="700">A车：开启 ABS (控滑移率≈20% · 保横向附着可转向避障)</text>
              <circle cx="290" cy="54" r="11" fill="#F97316" stroke="#FFF" stroke-width="1.5"/>
              <g id="s72-car-abs" transform="translate(260, 26)">
                <rect x="-28" y="-12" width="56" height="24" rx="6" fill="#064E3B" stroke="#3AE89C" stroke-width="2"/>
                <text x="0" y="4" text-anchor="middle" fill="#ECFDF5" font-size="9" font-weight="700">ABS 20%</text>
              </g>

              <!-- Lane 2: Locked Wheels (S=100%, skids straight into obstacle & fishtails!) -->
              <text x="14" y="104" fill="#FF2A3C" font-size="11" font-weight="700">B车：无 ABS 踩死 (S=100%抱死 · 横向附着≈0 丧失转向甩尾！)</text>
              <circle cx="290" cy="136" r="11" fill="#F97316" stroke="#FFF" stroke-width="1.5"/>
              <g id="s72-car-lock" transform="translate(285, 136) rotate(26)">
                <rect x="-28" y="-12" width="56" height="24" rx="6" fill="#450A0A" stroke="#FF2A3C" stroke-width="2"/>
                <text x="0" y="4" text-anchor="middle" fill="#FECACA" font-size="9" font-weight="700">100%抱死</text>
              </g>
            </g>
          </svg>
        </div>

        <div class="sim-controls">
          <label class="sim-slider">
            <span>拖动滑移率 S = <strong id="s72-s-v">20%</strong> · 纵向制动力系数 φb=<strong id="s72-pb">0.92</strong> · 横向转向系数 φs=<strong id="s72-ps">0.78</strong></span>
            <input type="range" min="0" max="100" step="1" value="20" data-in="slip"/>
          </label>
        </div>
        <div class="sim-mentor">
          <strong>老师同步解说：</strong>把滑移率拖到 100% 看蓝色虚线（横向附着系数 φs）——瞬间跌到接近 0！所以多选题写“滑移率 100% 时横向附着系数最大”必不选！只有 ABS 把滑移率控制在【20% 左右】，才能同时拥有最大制动力和转向避障能力！
        </div>
      </div>
    `;

    const curEl = el.querySelector('#s72-cur');
    const dotB = el.querySelector('#s72-dot-b');
    const dotS = el.querySelector('#s72-dot-s');
    const carAbs = el.querySelector('#s72-car-abs');
    const carLock = el.querySelector('#s72-car-lock');

    function updateSlipUI() {
      const x = 34 + (slip / 100) * 214;
      const pb = calcPhiLong(slip);
      const ps = calcPhiLat(slip);
      curEl.setAttribute('x1', x.toFixed(1));
      curEl.setAttribute('x2', x.toFixed(1));
      dotB.setAttribute('cx', x.toFixed(1));
      dotB.setAttribute('cy', (134 - pb * 118).toFixed(1));
      dotS.setAttribute('cx', x.toFixed(1));
      dotS.setAttribute('cy', (134 - ps * 118).toFixed(1));
      el.querySelector('#s72-s-v').textContent = slip + '%';
      el.querySelector('#s72-pb').textContent = pb.toFixed(2);
      el.querySelector('#s72-ps').textContent = ps.toFixed(2);
    }

    function updateRaceUI() {
      const xAbs = 42 + raceT * 295;
      const yAbs = raceT > 0.45 ? 54 - Math.sin(((raceT - 0.45) / 0.55) * Math.PI) * 28 : 54;
      carAbs.setAttribute('transform', `translate(${xAbs.toFixed(1)}, ${yAbs.toFixed(1)})`);

      const xLock = 42 + Math.min(raceT * 1.06, 0.84) * 295;
      const yaw = raceT > 0.55 ? (raceT - 0.55) * 72 : 0;
      carLock.setAttribute('transform', `translate(${xLock.toFixed(1)}, 136) rotate(${yaw.toFixed(1)})`);
    }

    const loop = createSmartLoop(
      el,
      (dt) => {
        if (!racing) return;
        raceT += dt * 0.45;
        if (raceT >= 1) {
          raceT = 1;
          racing = false;
        }
        updateRaceUI();
      },
      true
    );

    updateSlipUI();
    updateRaceUI();

    el.querySelector('[data-in="slip"]').addEventListener('input', (e) => {
      slip = Number(e.target.value);
      updateSlipUI();
    });
    el.querySelector('[data-action="race"]').addEventListener('click', () => {
      raceT = 0;
      racing = true;
      loop.play();
    });
  }

  // =========================================================================
  // 8-1: 汽车驱动力 Ft 与四大行驶阻力 + 地面附着极限测功台
  // =========================================================================
  function mountSim81(el) {
    let speed = 90; // km/h
    let grade = 6; // %
    let phi = 0.75; // dry 0.75, wet 0.5, ice 0.2

    function render() {
      const mass = 1650; // kg
      const W = mass * 9.8;
      const Ff = Math.round(W * 0.015);
      const Fw = Math.round((0.28 * 2.2 * speed * speed) / 21.15);
      const Fi = Math.round(W * (grade / 100));
      const sumR = Ff + Fw + Fi;
      const FzDrive = W * 0.56;
      const Fphi = Math.round(FzDrive * phi);
      const FtReq = Math.round(sumR + 650);
      const slipWarn = FtReq > Fphi;

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">整车测功台 · 8-1</span>
              <h4>驱动力 Ft 与四大阻力平衡 (Ff+Fw+Fi+Fj) & 路面附着力上限测试</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${phi === 0.75 ? 'active' : ''}" data-ph="0.75">干沥青 φ=0.75</button>
              <button type="button" class="sim-tab ${phi === 0.5 ? 'active' : ''}" data-ph="0.5">湿路面 φ=0.50</button>
              <button type="button" class="sim-tab ${phi === 0.2 ? 'active' : ''}" data-ph="0.2">冰雪路 φ=0.20</button>
            </div>
          </div>

          <div class="sim-viewport">
            <svg viewBox="0 0 760 195" class="sim-svg">
              <g transform="translate(230, 126) rotate(${-Math.min(grade * 0.5, 16)})">
                <line x1="-190" y1="28" x2="220" y2="28" stroke="${phi < 0.3 ? '#FFE082' : '#8C583A'}" stroke-width="3"/>
                <rect x="-72" y="-22" width="144" height="38" rx="10" fill="#2D0C13" stroke="#F5B942" stroke-width="2.2"/>
                <circle cx="-44" cy="18" r="13" fill="#1E080C" stroke="${slipWarn ? '#FF2A3C' : '#3AE89C'}" stroke-width="3"/>
                <circle cx="44" cy="18" r="13" fill="#1E080C" stroke="#D6B48C" stroke-width="3"/>
                <!-- Ft Forward Vector -->
                <line x1="74" y1="-2" x2="${74 + Math.min(130, FtReq / 45)}" y2="-2" stroke="#3AE89C" stroke-width="4"/>
                <text x="84" y="-10" fill="#7CE8FF" font-size="11" font-weight="700">驱动力 Ft=${FtReq}N</text>
                <!-- Sum Resistance Backward Vector -->
                <line x1="-74" y1="-2" x2="${-74 - Math.min(125, sumR / 45)}" y2="-2" stroke="#FF2A3C" stroke-width="4"/>
                <text x="-84" y="-10" text-anchor="end" fill="#FCA5A5" font-size="11" font-weight="700">总阻力 ΣF=${sumR}N</text>
              </g>

              <rect x="475" y="24" width="258" height="146" rx="10" fill="#19070A" stroke="#361017"/>
              <text x="492" y="48" fill="#FFE082" font-size="11">常存阻力：滚动 Ff=${Ff}N · 空气 Fw=${Fw}N(∝u²)</text>
              <text x="492" y="70" fill="#FDE68A" font-size="11">坡度阻力 Fi=${Fi}N（100%坡度 = 45°角）</text>
              <text x="492" y="96" fill="#F3E1C8" font-size="11">地面附着极限 Fφ = FZ·φ = ${Fphi} N</text>
              <text x="492" y="126" fill="${slipWarn ? '#FF2A3C' : '#3AE89C'}" font-size="13" font-weight="800">
                ${slipWarn ? '⚠ Ft > Fφ：突破附着极限，驱动轮原地打滑！' : '✓ Ft ≤ Fφ：地面抓地稳固，有效加速爬坡'}
              </text>
              <text x="492" y="150" fill="#D6B48C" font-size="10">纯电经济性看 Wh/km · 燃油看 L/100km</text>
            </svg>
          </div>

          <div class="sim-controls">
            <div class="sim-sliders">
              <label class="sim-slider">
                <span>行驶车速 ua：<strong>${speed} km/h</strong></span>
                <input type="range" min="10" max="180" step="5" value="${speed}" data-in="u"/>
              </label>
              <label class="sim-slider">
                <span>道路坡度 i：<strong>${grade}%</strong></span>
                <input type="range" min="0" max="35" step="1" value="${grade}" data-in="g"/>
              </label>
            </div>
          </div>
          <div class="sim-mentor">
            <strong>老师同步解说：</strong>切换“冰雪路 φ=0.20”或拉高车速看看：空气阻力 Fw 随车速平方暴增，且【滚动阻力 Ff 与空气阻力 Fw 在任何行驶工况永远存在】；无论发动机马力多大，前进推力永远超不过地面附着力 FZ·φ！
          </div>
        </div>
      `;

      el.querySelectorAll('[data-ph]').forEach((b) =>
        b.addEventListener('click', () => {
          phi = Number(b.dataset.ph);
          render();
        })
      );
      el.querySelector('[data-in="u"]').addEventListener('input', (e) => {
        speed = Number(e.target.value);
        render();
      });
      el.querySelector('[data-in="g"]').addEventListener('input', (e) => {
        grade = Number(e.target.value);
        render();
      });
    }

    render();
  }

  // =========================================================================
  // 8-2: 稳态转向 / ESP 单轮制动纠偏 & 人体平顺性共振频率谱实验台
  // =========================================================================
  function mountSim82(el) {
    let tab = 'steer'; // steer | comfort
    let steerType = 'under'; // under | over_no_esp | over_esp
    let hz = 6.0;

    function render() {
      let hzTag = '非共振平缓频段';
      let hzColor = '#3AE89C';
      if (hz >= 0.5 && hz <= 2.0) {
        hzTag = '【水平方向最敏感频段 0.5–2Hz · 极易晕车！(加权×1.4)】';
        hzColor = '#FBBF24';
      } else if (hz >= 4.0 && hz <= 8.0) {
        hzTag = '【垂直敏感区 4–8Hz · 人体内脏器官强烈共振！】';
        hzColor = '#FF2A3C';
      } else if (hz > 8.0 && hz <= 12.5) {
        hzTag = '【垂直敏感区 8–12.5Hz · 人体脊椎系统强烈共振！】';
        hzColor = '#FF2A3C';
      }

      el.innerHTML = `
        <div class="sim-card">
          <div class="sim-top">
            <div class="sim-title-row">
              <span class="sim-pill">操稳与平顺台 · 8-2</span>
              <h4>${tab === 'steer' ? '三种稳态转向特性 & ESP 单轮点刹防甩尾纠偏轨迹' : '人体全身振动敏感频率谱 (水平0.5–2Hz / 垂直4–12.5Hz)'}</h4>
            </div>
            <div class="sim-tabs">
              <button type="button" class="sim-tab ${tab === 'steer' ? 'active' : ''}" data-t="steer">操稳转向与 ESP</button>
              <button type="button" class="sim-tab ${tab === 'comfort' ? 'active' : ''}" data-t="comfort">平顺性人体共振实验</button>
            </div>
          </div>

          ${
            tab === 'steer'
              ? `
            <div class="sim-viewport">
              <svg viewBox="0 0 760 190" class="sim-svg">
                <!-- Ideal Neutral Reference Arc -->
                <path d="M90,158 Q280,145 520,56" fill="none" stroke="#B68A56" stroke-width="2" stroke-dasharray="6 5"/>
                <text x="530" y="54" fill="#D6B48C" font-size="10">中性转向基准线</text>

                <!-- Understeer Safe Wider Arc -->
                <path d="M90,158 Q330,152 630,96" fill="none" stroke="#3AE89C" stroke-width="${steerType === 'under' ? '4' : '1.5'}"/>
                <text x="605" y="116" fill="#7CE8FF" font-size="11" font-weight="700">不足转向（轿车安全标配）</text>

                <!-- Oversteer Spin vs ESP Corrected -->
                ${
                  steerType === 'over_no_esp'
                    ? `<path d="M90,158 Q230,130 330,36" fill="none" stroke="#FF2A3C" stroke-width="4"/>
                       <g transform="translate(332, 42) rotate(-65)">
                         <rect x="-26" y="-13" width="52" height="26" rx="6" fill="#450A0A" stroke="#FF2A3C" stroke-width="2"/>
                       </g>
                       <text x="355" y="34" fill="#FF2A3C" font-size="12" font-weight="800">过多转向 / 后轮先抱死：剧烈甩尾失控！</text>`
                    : steerType === 'over_esp'
                    ? `<path d="M90,158 Q270,138 505,52" fill="none" stroke="#F5B942" stroke-width="4"/>
                       <g transform="translate(360, 96) rotate(-20)">
                         <rect x="-30" y="-15" width="60" height="30" rx="6" fill="#2D0C13" stroke="#F5B942" stroke-width="2"/>
                         <circle cx="20" cy="15" r="7" fill="#FF2A3C"/>
                       </g>
                       <text x="395" y="138" fill="#FFE082" font-size="11" font-weight="700">ESP 独立点刹【外侧前轮】产生反向回正力矩救车！</text>`
                    : ''
                }
              </svg>
            </div>
            <div class="sim-controls">
              <div class="sim-step-row">
                <button type="button" class="sim-step-btn ${steerType === 'under' ? 'active' : ''}" data-st="under">稳态【不足转向】(乘用车标准)</button>
                <button type="button" class="sim-step-btn ${steerType === 'over_no_esp' ? 'active' : ''}" data-st="over_no_esp">过多转向甩尾 (关闭ESP)</button>
                <button type="button" class="sim-step-btn is-accent ${steerType === 'over_esp' ? 'active' : ''}" data-st="over_esp">开启 ESP 单轮制动纠偏</button>
              </div>
            </div>
            <div class="sim-mentor">
              <strong>老师同步解说：</strong>所有量产乘用车都调校成自稳定的【不足转向】；在 φ &gt; φ0（同步附着系数）路面急刹若后轮先抱死也会引发致命甩尾。注意任务8-1考题：ESP 在铺装路极限救车极强，但【一般越野泥沙脱困路况不适用】（需关ESP防限扭）！
            </div>
          `
              : `
            <div class="sim-viewport">
              <svg viewBox="0 0 760 190" class="sim-svg">
                <rect x="48" y="34" width="664" height="122" rx="10" fill="#0D0406" stroke="#361017"/>
                <!-- Frequency Bands -->
                <rect x="66" y="48" width="76" height="92" rx="6" fill="#FBBF24" fill-opacity="0.2" stroke="#FBBF24"/>
                <text x="104" y="88" text-anchor="middle" fill="#FDE68A" font-size="11" font-weight="700">0.5–2 Hz</text>
                <text x="104" y="106" text-anchor="middle" fill="#FDE68A" font-size="10">水平最敏感</text>

                <rect x="195" y="48" width="140" height="92" rx="6" fill="#FF2A3C" fill-opacity="0.22" stroke="#FF2A3C"/>
                <text x="265" y="88" text-anchor="middle" fill="#FECACA" font-size="11" font-weight="700">4–8 Hz</text>
                <text x="265" y="106" text-anchor="middle" fill="#FECACA" font-size="10">垂直·内脏共振</text>

                <rect x="340" y="48" width="155" height="92" rx="6" fill="#FF2A3C" fill-opacity="0.18" stroke="#F97316"/>
                <text x="417" y="88" text-anchor="middle" fill="#FED7AA" font-size="11" font-weight="700">8–12.5 Hz</text>
                <text x="417" y="106" text-anchor="middle" fill="#FED7AA" font-size="10">垂直·脊椎共振</text>

                <rect x="502" y="48" width="192" height="92" rx="6" fill="#3AE89C" fill-opacity="0.12" stroke="#3AE89C"/>
                <text x="598" y="88" text-anchor="middle" fill="#7CE8FF" font-size="11" font-weight="700">&gt;12.5 Hz 高频振动</text>
                <text x="598" y="106" text-anchor="middle" fill="#E4CBB0" font-size="10">座椅海绵与橡胶衬套易滤除</text>

                <!-- Current Hz Marker -->
                <line x1="${55 + (hz / 20) * 635}" y1="38" x2="${55 + (hz / 20) * 635}" y2="150" stroke="#F5B942" stroke-width="3"/>
              </svg>
            </div>
            <div class="sim-controls">
              <label class="sim-slider">
                <span>路面激励频率 f = <strong style="color:${hzColor}">${hz.toFixed(1)} Hz</strong> — <strong style="color:${hzColor}">${hzTag}</strong></span>
                <input type="range" min="0.5" max="20" step="0.5" value="${hz}" data-in="hz"/>
              </label>
            </div>
            <div class="sim-mentor">
              <strong>老师同步解说：</strong>【PPT标红必记】人体垂直方向最怕【4–12.5Hz】（悬架固有频率必须设计在 1~1.6Hz 避开它！），水平方向最怕【0.5–2Hz】，且低频下【人体对水平晃动比垂直颠簸更敏感】（所以公式里水平轴 awx、awy 要乘 1.4 加权系数）！
            </div>
          `
          }
        </div>
      `;

      el.querySelectorAll('[data-t]').forEach((b) =>
        b.addEventListener('click', () => {
          tab = b.dataset.t;
          render();
        })
      );
      el.querySelectorAll('[data-st]').forEach((b) =>
        b.addEventListener('click', () => {
          steerType = b.dataset.st;
          render();
        })
      );
      const hzIn = el.querySelector('[data-in="hz"]');
      if (hzIn) {
        hzIn.addEventListener('input', (e) => {
          hz = Number(e.target.value);
          render();
        });
      }
    }

    render();
  }

  const REGISTRY = {
    'sim-1-1': mountSim11,
    'sim-1-2': mountSim12,
    'sim-2-1': mountSim21,
    'sim-2-2': mountSim22,
    'sim-3-1': mountSim31,
    'sim-3-2': mountSim32,
    'sim-4-1': mountSim41,
    'sim-4-2': mountSim42,
    'sim-4-3': mountSim43,
    'sim-5-1': mountSim51,
    'sim-5-2': mountSim52,
    'sim-6-1': mountSim61,
    'sim-6-2': mountSim62,
    'sim-7-1': mountSim71,
    'sim-7-2': mountSim72,
    'sim-8-1': mountSim81,
    'sim-8-2': mountSim82
  };

  function mountChapterSim(simId, container) {
    clearAnimations();
    if (!container || !REGISTRY[simId]) return;
    REGISTRY[simId](container);
  }

  window.AutoAnimations = {
    initVehicleBlueprint,
    mountChapterSim,
    clearAnimations
  };
})();
