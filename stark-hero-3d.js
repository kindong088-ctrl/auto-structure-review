/**
 * STARK INDUSTRIES MARK-85 — Cinema-Grade PBR 3D Cutaway Supercar & J.A.R.V.I.S. Leader-Line HUD Bay
 * - 100% Local Offline Three.js + RoomEnvironment PBR Clearcoat Candy-Crimson & Brushed Titanium-Gold
 * - Live 3D->2D Projected J.A.R.V.I.S. Rotating Reticles + Non-Overlapping Angled Golden HUD Leader Lines
 * - GSAP "装甲爆炸拆解" 3D Anatomy Mode + 4 Powertrain Energy Flow Modes
 */
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';

const MODES = {
  bev: {
    label: '纯电推进',
    code: 'ARC-BEV DRIVE',
    hex: 0x7ce8ff,
    css: '#7CE8FF',
    desc: '刀片/三元动力电池包输出高压直流 → 四步预充与高压配电 → MCU (IGBT) 逆变三相交流 → 前后永磁同步电机高效直驱车轮'
  },
  regen: {
    label: '动能回收',
    code: 'REGEN HARVEST',
    hex: 0x3ae89c,
    css: '#3AE89C',
    desc: '松加速踏板或制动滑行 → 车轮反拖永磁电机变为发电机 → MCU 整流升压逆向回充动力电池包（ABS 介入调节时自动退出回馈）'
  },
  phev: {
    label: '混联四模式',
    code: 'DM-i / THS 80%',
    hex: 0xff2a3c,
    css: '#FF2A3C',
    desc: '占80%主流混联架构：满电纯电、亏电串联增程发电、超车油电并联齐发、高速离合结合由发动机直驱车轮省去二次转换损耗'
  },
  ice: {
    label: '四冲程燃擎',
    code: '4-STROKE V-ICE',
    hex: 0xffd66b,
    css: '#FFD66B',
    desc: '缸内直喷万伏点火 → 四冲程气缸（仅做功冲程产功） → 双离合变速器减速增扭 → 伸缩传动轴 → 主减速器与差速器分驱半轴'
  }
};

// Each hotspot defines its 3D anchor on the car + a guaranteed-clean peripheral HUD dock (dx, dy in 0..1)
const HOTSPOTS = [
  { id: '2-1', code: '2-1', name: '四冲程燃擎', sub: '曲柄连杆 · VVT', pos: new THREE.Vector3(-1.85, 0.56, 0.15), dx: 0.13, dy: 0.21, align: 'left' },
  { id: '3-2', code: '3-2', name: '三合一电驱', sub: 'MCU · 永磁电机', pos: new THREE.Vector3(-1.42, 0.28, 0.48), dx: 0.11, dy: 0.49, align: 'left' },
  { id: '7-2', code: '7-2', name: '悬架与线控制动', sub: '20%滑移率 · ABS', pos: new THREE.Vector3(-1.86, 0.35, 0.96), dx: 0.14, dy: 0.79, align: 'left' },
  { id: '4-1', code: '4-1', name: 'EEA 中央网关', sub: 'CAN / LIN / C-V2X', pos: new THREE.Vector3(-0.35, 0.86, 0.04), dx: 0.5, dy: 0.13, align: 'center' },
  { id: '3-1', code: '3-1', name: '动力电池包', sub: '摇椅锂电 · 水冷', pos: new THREE.Vector3(-0.05, 0.22, 0.25), dx: 0.5, dy: 0.88, align: 'center' },
  { id: '4-3', code: '4-3', name: '高压配电 HVIL', sub: '四步预充 · MSD', pos: new THREE.Vector3(0.58, 0.4, -0.25), dx: 0.86, dy: 0.24, align: 'right' },
  { id: '5-1', code: '5-1', name: '变速与差速器', sub: '减速增扭 · 混联', pos: new THREE.Vector3(1.68, 0.35, 0.0), dx: 0.86, dy: 0.72, align: 'right' }
];

function mountStarkHeroBay(container, onJumpChapter) {
  if (!container) return;

  let currentMode = 'phev';
  let exploded = false;

  container.innerHTML = `
    <div class="stark-bay-frame">
      <span class="hud-corner tl" aria-hidden="true"></span>
      <span class="hud-corner tr" aria-hidden="true"></span>
      <span class="hud-corner bl" aria-hidden="true"></span>
      <span class="hud-corner br" aria-hidden="true"></span>

      <div class="bay-topbar">
        <div class="bay-title-cluster">
          <span class="bay-wing-tag">STARK CHASSIS HOLOGRAM</span>
          <h2 class="bay-heading">MK-85 红金机甲半剖透视总装舱</h2>
          <span id="bay-mode-code" class="bay-code-chip">DM-i / THS 80%</span>
        </div>

        <div class="bay-controls-row">
          <div class="bay-modes" role="group" aria-label="动力能量流演示模式">
            ${Object.keys(MODES)
              .map(
                (k) => `
              <button type="button" class="bay-mode-btn ${k === currentMode ? 'active' : ''}" data-bmode="${k}">
                <span class="bay-diamond" style="background:${MODES[k].css}"></span>
                <span>${MODES[k].label}</span>
              </button>`
              )
              .join('')}
          </div>
          <button type="button" id="btn-armor-explode" class="bay-explode-btn">
            <span>⬡ 装甲爆炸拆解</span>
          </button>
        </div>
      </div>

      <div id="stark-3d-stage" class="stark-3d-stage">
        <canvas id="stark-3d-canvas" aria-label="3D钢铁侠红金半剖跑车结构交互模型"></canvas>

        <!-- J.A.R.V.I.S. Peripheral HUD Overlay & Live 3D Leader Lines -->
        <svg id="jarvis-leaders-svg" class="bay-hud-svg" aria-hidden="true"></svg>

        <!-- 3D Anchor Reticles + Clean Peripheral HUD Callout Plates -->
        <div id="jarvis-hotspots-layer" class="jarvis-hotspots-layer">
          ${HOTSPOTS.map(
            (h) => `
            <div class="jarvis-anchor" data-anchor="${h.id}" aria-hidden="true">
              <svg viewBox="0 0 32 32">
                <circle cx="16" cy="16" r="13" fill="rgba(16,4,6,0.55)" stroke="#FFE38E" stroke-width="1.4" stroke-dasharray="6 3.5" class="pin-ring-spin"/>
                <circle cx="16" cy="16" r="6.5" fill="none" stroke="#FF2E40" stroke-width="1.4"/>
                <circle cx="16" cy="16" r="2.6" fill="#7CE8FF"/>
              </svg>
            </div>
            <button type="button" class="jarvis-dock is-${h.align}" data-pin="${h.id}" aria-label="跳转至 ${h.code} ${h.name}">
              <span class="pin-code">${h.code}</span>
              <span class="pin-name">${h.name}</span>
              <span class="pin-sub">${h.sub}</span>
            </button>`
          ).join('')}
        </div>
      </div>

      <div class="bay-footer">
        <p id="bay-mode-desc" class="bay-desc">${MODES[currentMode].desc}</p>
        <span class="bay-hint">移动鼠标微调全息视角 · 点击周边金色贾维斯模块卡直达对应讲次</span>
      </div>
    </div>
  `;

  const stageEl = container.querySelector('#stark-3d-stage');
  const canvas = container.querySelector('#stark-3d-canvas');
  const leadersSvg = container.querySelector('#jarvis-leaders-svg');

  const anchorEls = new Map();
  const dockEls = new Map();
  const hoveredId = { current: null };

  container.querySelectorAll('[data-anchor]').forEach((el) => anchorEls.set(el.dataset.anchor, el));
  container.querySelectorAll('[data-pin]').forEach((el) => {
    const id = el.dataset.pin;
    dockEls.set(id, el);
    el.addEventListener('click', () => onJumpChapter && onJumpChapter(id));
    el.addEventListener('pointerenter', () => {
      hoveredId.current = id;
      anchorEls.get(id)?.classList.add('is-hot');
    });
    el.addEventListener('pointerleave', () => {
      hoveredId.current = null;
      anchorEls.get(id)?.classList.remove('is-hot');
    });
  });

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    stageEl.classList.add('webgl-fallback');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(31, 16 / 5.4, 0.1, 100);
  camera.position.set(-1.15, 1.92, 5.85);
  camera.lookAt(0, 0.38, 0);

  const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.7);
  keyLight.position.set(-4, 6, 5);
  scene.add(keyLight);

  const crimsonRim = new THREE.DirectionalLight(0xff1e35, 3.3);
  crimsonRim.position.set(5, 3, -5);
  scene.add(crimsonRim);

  const goldUnderLight = new THREE.PointLight(0xf5b942, 3.6, 12);
  goldUnderLight.position.set(0, 0.15, 1.8);
  scene.add(goldUnderLight);

  const arcNoseLight = new THREE.PointLight(0x7ce8ff, 4.2, 5);
  arcNoseLight.position.set(-2.65, 0.42, 0);
  scene.add(arcNoseLight);

  const matCandyRed = new THREE.MeshPhysicalMaterial({
    color: 0xc20e20,
    metalness: 0.86,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide
  });

  const matCutawayRed = new THREE.MeshPhysicalMaterial({
    color: 0xe11d2e,
    metalness: 0.5,
    roughness: 0.15,
    transparent: true,
    opacity: 0.19,
    clearcoat: 1.0
  });

  const matTitaniumGold = new THREE.MeshStandardMaterial({
    color: 0xf5b942,
    metalness: 0.94,
    roughness: 0.19
  });

  const matDarkForged = new THREE.MeshStandardMaterial({
    color: 0x1a1315,
    metalness: 0.8,
    roughness: 0.35
  });

  const matSteelDisc = new THREE.MeshStandardMaterial({
    color: 0xd8e0ea,
    metalness: 0.92,
    roughness: 0.24
  });

  const matArcPlasma = new THREE.MeshStandardMaterial({
    color: 0x7ce8ff,
    emissive: 0x4fd8ff,
    emissiveIntensity: 2.5,
    roughness: 0.1
  });

  const matGoldEmissive = new THREE.MeshStandardMaterial({
    color: 0xffd66b,
    emissive: 0xf5a623,
    emissiveIntensity: 0.9,
    metalness: 0.85,
    roughness: 0.2
  });

  const carRoot = new THREE.Group();
  scene.add(carRoot);

  // Holographic Pedestal Rings
  const floorGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(2.85, 2.91, 96),
    new THREE.MeshBasicMaterial({ color: 0xf5b942, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
  );
  outerRing.rotation.x = -Math.PI / 2;
  floorGroup.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 2.2, 64),
    new THREE.MeshBasicMaterial({ color: 0xe11d2e, side: THREE.DoubleSide, transparent: true, opacity: 0.4 })
  );
  innerRing.rotation.x = -Math.PI / 2;
  floorGroup.add(innerRing);

  const gridHelper = new THREE.GridHelper(7.4, 22, 0xf5b942, 0x3b1016);
  gridHelper.position.y = 0.005;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.3;
  floorGroup.add(gridHelper);
  carRoot.add(floorGroup);

  // Supercar Armor Shell
  const armorShellGroup = new THREE.Group();
  carRoot.add(armorShellGroup);

  const profilePts = [
    new THREE.Vector2(-2.72, 0.24),
    new THREE.Vector2(-2.78, 0.38),
    new THREE.Vector2(-2.45, 0.56),
    new THREE.Vector2(-1.55, 0.72),
    new THREE.Vector2(-0.72, 1.12),
    new THREE.Vector2(0.35, 1.16),
    new THREE.Vector2(1.45, 0.92),
    new THREE.Vector2(2.48, 0.76),
    new THREE.Vector2(2.68, 0.52),
    new THREE.Vector2(2.62, 0.26),
    new THREE.Vector2(-2.72, 0.24)
  ];
  const carShape = new THREE.Shape(profilePts);

  const farExtrude = new THREE.ExtrudeGeometry(carShape, {
    depth: 0.88,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.09,
    bevelSegments: 4
  });
  farExtrude.translate(0, 0, -0.92);
  armorShellGroup.add(new THREE.Mesh(farExtrude, matCandyRed));

  const nearExtrude = new THREE.ExtrudeGeometry(carShape, {
    depth: 0.84,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3
  });
  nearExtrude.translate(0, 0, 0.04);
  armorShellGroup.add(new THREE.Mesh(nearExtrude, matCutawayRed));

  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.76, 0.42, 0),
    new THREE.Vector3(-1.52, 0.75, 0),
    new THREE.Vector3(-0.68, 1.16, 0),
    new THREE.Vector3(0.38, 1.2, 0),
    new THREE.Vector3(1.5, 0.95, 0),
    new THREE.Vector3(2.66, 0.62, 0)
  ]);
  armorShellGroup.add(new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 48, 0.032, 10, false), matTitaniumGold));

  const sillCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.32, 0.25, 0.94),
    new THREE.Vector3(0, 0.23, 0.96),
    new THREE.Vector3(1.32, 0.26, 0.94)
  ]);
  armorShellGroup.add(new THREE.Mesh(new THREE.TubeGeometry(sillCurve, 24, 0.028, 8, false), matTitaniumGold));

  const roofRailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.45, 0.57, 0.86),
    new THREE.Vector3(-1.48, 0.74, 0.84),
    new THREE.Vector3(-0.65, 1.12, 0.72),
    new THREE.Vector3(0.42, 1.14, 0.72),
    new THREE.Vector3(1.65, 0.88, 0.82),
    new THREE.Vector3(2.58, 0.68, 0.84)
  ]);
  armorShellGroup.add(new THREE.Mesh(new THREE.TubeGeometry(roofRailCurve, 40, 0.022, 8, false), matTitaniumGold));

  const noseReactor = new THREE.Group();
  noseReactor.position.set(-2.74, 0.4, 0.05);
  noseReactor.rotation.z = Math.PI / 2;
  const arcCoreMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 24), matArcPlasma);
  const arcGoldBezel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.028, 12, 24), matTitaniumGold);
  arcGoldBezel.rotation.x = Math.PI / 2;
  noseReactor.add(arcCoreMesh, arcGoldBezel);
  armorShellGroup.add(noseReactor);

  // Internal Powertrain
  const powertrainGroup = new THREE.Group();
  carRoot.add(powertrainGroup);

  const engineGroup = new THREE.Group();
  engineGroup.position.set(-1.86, 0.48, 0.05);
  engineGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.52), matDarkForged));

  const pistons = [];
  for (let i = 0; i < 3; i++) {
    for (const side of [-1, 1]) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 16), matTitaniumGold);
      cyl.position.set(-0.2 + i * 0.2, 0.18, side * 0.15);
      cyl.rotation.x = side * 0.36;
      engineGroup.add(cyl);
      pistons.push({ mesh: cyl, baseY: 0.18, phase: i * 2.1 + (side > 0 ? 0 : Math.PI) });
    }
  }
  powertrainGroup.add(engineGroup);

  const edriveGroup = new THREE.Group();
  edriveGroup.position.set(-1.42, 0.28, 0.42);
  const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.38, 24), matCandyRed);
  motorHousing.rotation.x = Math.PI / 2;
  edriveGroup.add(motorHousing, new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.02, 10, 24), matTitaniumGold));
  powertrainGroup.add(edriveGroup);

  const batteryGroup = new THREE.Group();
  batteryGroup.position.set(-0.05, 0.2, 0.04);
  batteryGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.1, 1.24), matDarkForged));
  for (let c = 0; c < 12; c++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.13, 1.12), matGoldEmissive);
    blade.position.set(-0.84 + c * 0.152, 0.04, 0);
    batteryGroup.add(blade);
  }
  const pduMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.42), matCandyRed);
  pduMesh.position.set(0.62, 0.18, -0.28);
  batteryGroup.add(pduMesh);

  const eeaMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), matArcPlasma);
  eeaMesh.position.set(-0.35, 0.66, 0.04);
  batteryGroup.add(eeaMesh);
  powertrainGroup.add(batteryGroup);

  const drivetrainGroup = new THREE.Group();
  const propShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 3.4, 16), matTitaniumGold);
  propShaft.rotation.z = Math.PI / 2;
  propShaft.position.set(-0.1, 0.32, 0);
  drivetrainGroup.add(propShaft);

  const rearDiff = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 20), matTitaniumGold);
  rearDiff.position.set(1.68, 0.34, 0);
  drivetrainGroup.add(rearDiff);

  for (const axX of [-1.86, 1.68]) {
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.92, 14), matSteelDisc);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(axX, 0.34, 0);
    drivetrainGroup.add(axle);
  }
  carRoot.add(drivetrainGroup);

  // Wheels & Brakes
  const wheelsGroup = new THREE.Group();
  const spinningWheels = [];
  const wheelCoords = [
    [-1.86, 0.36, 0.96],
    [-1.86, 0.36, -0.96],
    [1.68, 0.38, 0.96],
    [1.68, 0.38, -0.96]
  ];

  wheelCoords.forEach(([wx, wy, wz]) => {
    const wAssembly = new THREE.Group();
    wAssembly.position.set(wx, wy, wz);
    const spinHub = new THREE.Group();
    spinHub.add(
      new THREE.Mesh(
        new THREE.TorusGeometry(0.31, 0.095, 16, 36),
        new THREE.MeshStandardMaterial({ color: 0x121012, roughness: 0.72, metalness: 0.15 })
      )
    );
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.035, 28), matSteelDisc);
    disc.rotation.x = Math.PI / 2;
    spinHub.add(disc);

    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 10, 28), matTitaniumGold);
    rimRing.position.z = wz > 0 ? 0.04 : -0.04;
    spinHub.add(rimRing);

    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.46, 0.025), matTitaniumGold);
      spoke.rotation.z = (s * Math.PI) / 5;
      spoke.position.z = wz > 0 ? 0.04 : -0.04;
      spinHub.add(spoke);
    }
    wAssembly.add(spinHub);
    spinningWheels.push(spinHub);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.09), matCandyRed);
    caliper.position.set(0.14, 0.09, wz > 0 ? 0.02 : -0.02);
    wAssembly.add(caliper);

    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.36, 12), matTitaniumGold);
    strut.position.set(0, 0.28, wz > 0 ? -0.14 : 0.14);
    strut.rotation.z = 0.18;
    wAssembly.add(strut);

    wheelsGroup.add(wAssembly);
  });
  carRoot.add(wheelsGroup);

  // Flowing Energy Orbs
  const flowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.86, 0.44, 0.1),
    new THREE.Vector3(-0.9, 0.26, 0.15),
    new THREE.Vector3(0.0, 0.24, 0.12),
    new THREE.Vector3(1.68, 0.34, 0.05)
  ]);

  const pulseMat = new THREE.MeshBasicMaterial({ color: MODES[currentMode].hex });
  const pulses = Array.from({ length: 14 }, (_, idx) => {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), pulseMat);
    carRoot.add(orb);
    return { mesh: orb, t: idx / 14 };
  });

  function syncSize() {
    const rect = stageEl.getBoundingClientRect();
    const w = Math.max(280, rect.width);
    const h = Math.max(240, rect.height);
    camera.aspect = w / h;
    // Slightly zoom out on narrow mobile viewports so car + side docks breathe cleanly
    camera.position.z = w < 520 ? 7.6 : 5.85;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    leadersSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }
  syncSize();
  window.addEventListener('resize', syncSize, { passive: true });

  let targetYaw = 0.12;
  let targetPitch = 0;
  stageEl.addEventListener('pointermove', (e) => {
    const r = stageEl.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    targetYaw = 0.12 + nx * 0.24;
    targetPitch = -ny * 0.09;
  });
  stageEl.addEventListener('pointerleave', () => {
    targetYaw = 0.12;
    targetPitch = 0;
  });

  container.querySelectorAll('[data-bmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentMode = btn.dataset.bmode;
      const m = MODES[currentMode];
      container.querySelectorAll('[data-bmode]').forEach((x) => x.classList.toggle('active', x === btn));
      container.querySelector('#bay-mode-code').textContent = m.code;
      container.querySelector('#bay-mode-desc').textContent = m.desc;
      pulseMat.color.setHex(m.hex);
      arcNoseLight.color.setHex(m.hex);
    });
  });

  const explodeBtn = container.querySelector('#btn-armor-explode');
  explodeBtn.addEventListener('click', () => {
    exploded = !exploded;
    explodeBtn.classList.toggle('is-open', exploded);
    explodeBtn.querySelector('span').textContent = exploded ? '⬡ 装甲合体复位' : '⬡ 装甲爆炸拆解';
    const g = window.gsap;
    if (g) {
      g.to(armorShellGroup.position, { y: exploded ? 0.78 : 0, z: exploded ? -0.35 : 0, duration: 0.65, ease: 'power3.out' });
      g.to(engineGroup.position, { y: exploded ? 0.72 : 0.48, x: exploded ? -2.05 : -1.86, duration: 0.65, ease: 'power3.out' });
      g.to(batteryGroup.position, { y: exploded ? 0.06 : 0.2, duration: 0.65, ease: 'power3.out' });
    } else {
      armorShellGroup.position.y = exploded ? 0.78 : 0;
    }
  });

  let inView = true;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((en) => en.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(stageEl);
  }

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const projVec = new THREE.Vector3();
  let clockT = 0;

  function updateHotspotsAndLeaders() {
    const rect = stageEl.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (!w || !h) return;

    const compact = w < 640;
    let svgMarkup = `
      <text x="18" y="20" fill="#F5B942" fill-opacity="0.72" font-size="10" font-family="monospace">VISOR // X-RAY CUTAWAY: ACTIVE</text>
      ${compact ? '' : `<text x="${w - 18}" y="20" text-anchor="end" fill="#FF3345" fill-opacity="0.82" font-size="10" font-family="monospace">ALLOYS: Au-Ti-98 // ARC: ONLINE</text>`}
    `;

    for (const hs of HOTSPOTS) {
      const anchorEl = anchorEls.get(hs.id);
      const dockEl = dockEls.get(hs.id);
      if (!anchorEl || !dockEl) continue;

      projVec.copy(hs.pos);
      if (exploded && hs.id === '2-1') projVec.y += 0.24;
      carRoot.localToWorld(projVec);
      projVec.project(camera);

      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;
      anchorEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;

      // Peripheral non-overlapping dock coordinates anchored cleanly inside [12 .. w-12]
      let dx;
      let shiftPct;
      if (hs.align === 'left') {
        dx = compact ? 10 : Math.max(20, hs.dx * w - 76);
        shiftPct = '0%';
      } else if (hs.align === 'right') {
        dx = compact ? w - 10 : Math.min(w - 20, hs.dx * w + 76);
        shiftPct = '-100%';
      } else {
        dx = hs.dx * w;
        shiftPct = '-50%';
      }
      const dy = Math.min(h - 24, Math.max(30, hs.dy * h));
      dockEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) translateX(${shiftPct})`;

      // Leader terminal point meets the inner edge of left/right docks
      const lineEndX =
        hs.align === 'left'
          ? dx + (compact ? 74 : 130)
          : hs.align === 'right'
          ? dx - (compact ? 74 : 130)
          : dx;
      const elbowX = sx + (lineEndX - sx) * 0.55;
      const isHot = hoveredId.current === hs.id;
      const stroke = isHot ? '#7CE8FF' : '#F5B942';
      const op = isHot ? '0.95' : '0.52';
      svgMarkup += `
        <polyline points="${sx.toFixed(1)},${sy.toFixed(1)} ${elbowX.toFixed(1)},${dy.toFixed(1)} ${lineEndX.toFixed(1)},${dy.toFixed(1)}"
                  fill="none" stroke="${stroke}" stroke-opacity="${op}" stroke-width="${isHot ? '2' : '1.25'}" />
        <circle cx="${lineEndX.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.8" fill="${stroke}" fill-opacity="${op}" />
      `;
    }

    leadersSvg.innerHTML = svgMarkup;
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!inView || document.hidden) return;

    if (!reduced) {
      clockT += 0.016;
      carRoot.rotation.y += (targetYaw - carRoot.rotation.y) * 0.07;
      carRoot.rotation.x += (targetPitch - carRoot.rotation.x) * 0.07;

      const dir = currentMode === 'regen' ? -1 : 1;
      spinningWheels.forEach((w) => {
        w.rotation.z -= dir * 0.065;
      });

      if (currentMode === 'ice' || currentMode === 'phev') {
        pistons.forEach((p) => {
          p.mesh.position.y = p.baseY + Math.sin(clockT * 14 + p.phase) * 0.045;
        });
      }

      eeaMesh.rotation.y += 0.025;
      outerRing.rotation.z += 0.003;
      innerRing.rotation.z -= 0.005;

      pulses.forEach((p) => {
        p.t = (p.t + dir * 0.008 + 1) % 1;
        flowCurve.getPointAt(p.t, p.mesh.position);
      });
    } else {
      carRoot.rotation.y = 0.14;
    }

    renderer.render(scene, camera);
    updateHotspotsAndLeaders();
  }

  animate();
}

window.StarkHero3D = {
  mountStarkHeroBay
};
window.dispatchEvent(new CustomEvent('stark-hero-ready'));
