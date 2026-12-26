// Realistic Sculpted 3D Models Builder (reads from Role/, plant/, building/, monster/ JS configs)
// Uses smooth spheres, tapered cylinders/cones, and pitched Chinese roofs for lifelike proportions
(function () {
const { getTerrainY } = window.XX;

function buildWeapon3D(batch, weaponId) {
  batch.push();
  if (weaponId === 'sword') {
    batch.cylinder(0.036, 0.040, 0.28, '#3b1c0a', 0, -0.05, 0, 0, 8);
    batch.sphere(0.058, 0.058, 0.058, '#eab308', 0, -0.21, 0, 0.15, 8, 5);
    batch.box(0.32, 0.055, 0.08, '#d97706', 0, 0.10, 0, 0.18);
    batch.sphere(0.045, 0.045, 0.045, '#fbbf24', -0.17, 0.11, 0, 0.2, 6, 4);
    batch.sphere(0.045, 0.045, 0.045, '#fbbf24',  0.17, 0.11, 0, 0.2, 6, 4);
    batch.push();
    batch.scale(1.0, 1.0, 0.28);
    batch.cylinder(0.042, 0.070, 0.94, '#cbd5e1', 0, 0.60, 0, 0.20, 6);
    batch.cylinder(0.002, 0.042, 0.26, '#e0f2fe', 0, 1.20, 0, 0.45, 6);
    batch.pop();
    batch.box(0.025, 0.88, 0.028, '#38bdf8', 0, 0.58, 0, 0.65);
  } else if (weaponId === 'blade') {
    batch.cylinder(0.042, 0.046, 0.34, '#3f1d0b', 0, -0.06, 0, 0, 8);
    batch.sphere(0.065, 0.065, 0.04, '#b45309', 0, -0.25, 0, 0.1, 8, 5);
    batch.cylinder(0.11, 0.12, 0.05, '#d97706', 0, 0.12, 0, 0.15, 8);
    batch.box(0.19, 0.94, 0.045, '#475569', 0.04, 0.61, 0, 0.10);
    batch.box(0.07, 0.92, 0.024, '#f97316', -0.07, 0.61, 0, 0.55);
    batch.push();
    batch.translate(0.01, 1.12, 0);
    batch.rotateZ(0.28);
    batch.box(0.22, 0.20, 0.032, '#fb923c', 0, 0, 0, 0.45);
    batch.pop();
  } else if (weaponId === 'spear') {
    batch.cylinder(0.032, 0.038, 1.66, '#6b3410', 0, 0.42, 0, 0, 8);
    batch.cylinder(0.052, 0.046, 0.10, '#d97706', 0, 1.25, 0, 0.2, 8);
    batch.cylinder(0.045, 0.135, 0.24, '#dc2626', 0, 1.13, 0, 0.18, 8);
    batch.push();
    batch.scale(1.0, 1.0, 0.32);
    batch.cylinder(0.078, 0.042, 0.18, '#e2e8f0', 0, 1.38, 0, 0.35, 6);
    batch.cylinder(0.002, 0.078, 0.34, '#f8fafc', 0, 1.64, 0, 0.55, 6);
    batch.pop();
  } else if (weaponId === 'fan') {
    batch.cylinder(0.032, 0.038, 0.18, '#1e293b', 0, 0.05, 0, 0, 8);
    for (let i = -3; i <= 3; i++) {
      batch.push();
      batch.translate(0, 0.13, 0);
      batch.rotateZ(i * 0.22);
      batch.cylinder(0.012, 0.014, 0.56, '#334155', 0, 0.28, 0, 0.1, 6);
      batch.box(0.11, 0.36, 0.018, i % 2 === 0 ? '#7e22ce' : '#a855f7', 0, 0.36, 0, 0.28);
      batch.box(0.12, 0.05, 0.024, '#fbbf24', 0, 0.54, 0, 0.38);
      batch.pop();
    }
  } else if (weaponId === 'fist') {
    // Subtle glowing Taiji knuckle Qi aura (unarmed martial artist)
    batch.sphere(0.070, 0.070, 0.070, '#34d399', 0, 0.02, 0, 0.65, 8, 5);
  } else if (weaponId === 'pickaxe') {
    // Reusable Mining Pickaxe (矿镐)
    batch.cylinder(0.032, 0.036, 0.96, '#78350f', 0, 0.34, 0, 0, 7);
    batch.box(0.14, 0.12, 0.12, '#475569', 0, 0.78, 0);
    batch.push(); batch.translate(0, 0.78, 0.16); batch.rotateX(1.32);
    batch.cylinder(0.010, 0.055, 0.36, '#94a3b8', 0, 0, 0, 0.25, 6); batch.pop();
    batch.push(); batch.translate(0, 0.78, -0.16); batch.rotateX(-1.32);
    batch.cylinder(0.010, 0.055, 0.32, '#64748b', 0, 0, 0, 0.15, 6); batch.pop();
  } else if (weaponId === 'axe') {
    // Reusable Woodcutting Spirit Axe (灵斧)
    batch.cylinder(0.032, 0.036, 0.94, '#78350f', 0, 0.34, 0, 0, 7);
    batch.box(0.08, 0.28, 0.26, '#94a3b8', 0, 0.76, 0.10, 0.25);
    batch.box(0.04, 0.32, 0.08, '#e2e8f0', 0, 0.76, 0.24, 0.45);
  } else if (weaponId === 'hammer') {
    // Reusable Blacksmith Forging Hammer (铁锤)
    batch.cylinder(0.032, 0.036, 0.74, '#6b3410', 0, 0.26, 0, 0, 7);
    batch.box(0.20, 0.18, 0.36, '#475569', 0, 0.62, 0.04, 0.2);
  } else if (weaponId === 'pill') {
    // Glowing Medicinal Elixir Pill (回血丹/灵丹)
    batch.sphere(0.072, 0.072, 0.072, '#fbbf24', 0, 0.04, 0, 0.95, 8, 5);
  }
  batch.pop();
}

function buildHumanoid3D(batch, opts) {
  const {
    roleDef,
    isChild = false,
    robeColor,
    weaponId = 'sword',
    workTool = null,
    weaponSheathed = false,
    ghostTint = null,
    dantianColor = '#38bdf8',
    hasDantianOrbs = false,
    scorched = false,
    time = 0,
    pose = 'idle',
    posePhase = 0,
    airHeight = 0
  } = opts;

  const sc = roleDef ? roleDef.scale : (isChild ? 0.78 : 1.0);
  const headScale = roleDef ? roleDef.headScale : (isChild ? 1.14 : 1.0);
  const robe = ghostTint || (scorched ? '#292524' : (robeColor || (roleDef ? roleDef.defaultRobeColor : '#2563eb')));
  const robeDark = ghostTint || (scorched ? '#1c1917' : '#1e293b');
  const trim = ghostTint || (roleDef ? roleDef.trimColor : (isChild ? '#fbcfe8' : '#e2e8f0'));
  const belt = ghostTint || (roleDef ? roleDef.beltColor : '#d97706');
  const skin = ghostTint || (scorched ? '#78716c' : (roleDef ? roleDef.skinColor : '#f5cba7'));
  const hair = ghostTint || (roleDef ? roleDef.hairColor : '#171717');
  const emiBoost = ghostTint ? 0.68 : 0;

  // Joint Euler defaults (radians)
  let bob = Math.sin(time * 3.2) * 0.018;
  let torsoLean = 0.02, torsoTwist = 0, headPitch = 0;
  let legL = 0, legR = 0, kneeL = 0.05, kneeR = 0.05, legRSpread = 0;
  let armL = -0.06, elbowL = -0.16, armLSpread = -0.12;
  let armR = -0.08, elbowR = -0.18, armRSpread = 0.12;
  let weaponPitch = 0.82, weaponRoll = 0;
  let ribbonSwing = Math.sin(time * 3.0) * 0.08;
  let sheathed = weaponSheathed;
  let activeHandItem = workTool || weaponId;

  // ==================== 1. LOCOMOTION POSES ====================
  if (pose === 'idle') {
    // Calm everyday Xianxia idle (weapon sheathed on back when out of combat)
    bob = Math.sin(time * 2.8) * 0.020;
    torsoLean = 0.02;
    armL = -0.05 + Math.sin(time * 2.8) * 0.03; elbowL = -0.16; armLSpread = -0.12;
    armR = -0.06 - Math.sin(time * 2.8) * 0.03; elbowR = -0.18; armRSpread = 0.12;
  } else if (pose === 'idle_combat') {
    // Combat-ready martial stance: weapon drawn, knees poised, left hand in sword-seal
    sheathed = false;
    bob = -0.04 + Math.sin(time * 5.0) * 0.022;
    torsoLean = 0.10; torsoTwist = -0.22;
    legL = -0.22; kneeL = 0.34; legR = 0.20; kneeR = 0.24;
    armL = -0.78; elbowL = -0.82; armLSpread = -0.22;
    armR = -0.45; elbowR = -0.48; armRSpread = 0.24; weaponPitch = 0.92;
  } else if (pose === 'walk') {
    // Relaxed everyday walk (日常慢步)
    const cyc = time * 6.2;
    bob = Math.abs(Math.sin(cyc)) * 0.042;
    torsoLean = 0.08;
    legL = Math.sin(cyc) * 0.40; legR = -Math.sin(cyc) * 0.40;
    kneeL = Math.max(0.05, -Math.cos(cyc) * 0.32);
    kneeR = Math.max(0.05,  Math.cos(cyc) * 0.32);
    armL = -Math.sin(cyc) * 0.34; elbowL = -0.24;
    armR =  Math.sin(cyc) * 0.30; elbowR = -0.24;
    ribbonSwing = 0.24 + Math.sin(cyc * 2) * 0.08;
  } else if (pose === 'run') {
    const cyc = time * 11.0;
    bob = Math.abs(Math.sin(cyc)) * 0.09;
    torsoLean = 0.22;
    legL = Math.sin(cyc) * 0.72; legR = -Math.sin(cyc) * 0.72;
    kneeL = Math.max(0.05, -Math.cos(cyc) * 0.65);
    kneeR = Math.max(0.05,  Math.cos(cyc) * 0.65);
    armL = -Math.sin(cyc) * 0.60; elbowL = -0.45;
    armR = Math.sin(cyc) * 0.42 - 0.30; elbowR = -0.50;
    ribbonSwing = 0.58 + Math.sin(cyc * 2) * 0.14;
  } else if (pose === 'sprint') {
    // High-speed immortal wind-dash sprint (御风冲刺)
    const cyc = time * 15.5;
    bob = Math.abs(Math.sin(cyc)) * 0.11;
    torsoLean = 0.42;
    legL = Math.sin(cyc) * 0.98; legR = -Math.sin(cyc) * 0.98;
    kneeL = Math.max(0.08, -Math.cos(cyc) * 0.92);
    kneeR = Math.max(0.08,  Math.cos(cyc) * 0.92);
    armL = 0.68 - Math.sin(cyc) * 0.35; elbowL = -0.35; armLSpread = -0.26;
    armR = 0.72 + Math.sin(cyc) * 0.25; elbowR = -0.28; armRSpread = 0.28; weaponPitch = 1.65;
    ribbonSwing = 1.35 + Math.sin(cyc * 2) * 0.18;
  } else if (pose === 'jump') {
    bob = 0.06; torsoLean = 0.14; legL = -0.88; kneeL = 0.95; legR = 0.38; kneeR = 0.35;
    armL = -0.75; elbowL = -0.45; armR = -0.55; elbowR = -0.35; armRSpread = 0.35; weaponPitch = 0.95; ribbonSwing = 1.25;
  } else if (pose === 'double_jump') {
    bob = 0.10; torsoLean = 0.24; torsoTwist = posePhase * Math.PI * 2;
    legL = -1.05; kneeL = 1.1; legR = -0.55; kneeR = 0.75; armL = -0.95; armR = -0.88; armRSpread = 0.48; weaponPitch = 1.1; ribbonSwing = 1.45;
  } else if (pose === 'glide') {
    // Xianxia Qinggong Air Glide (轻功滑翔: arms gracefully spread, feet poised on glowing Qi)
    bob = 0.08 + Math.sin(time * 5.0) * 0.04;
    torsoLean = 0.16;
    legL = -0.38; kneeL = 0.62; legR = 0.28; kneeR = 0.22;
    armL = -0.35; elbowL = -0.15; armLSpread = -1.28;
    armR = -0.35; elbowR = -0.15; armRSpread =  1.28; weaponPitch = 0.45;
    ribbonSwing = 1.65 + Math.sin(time * 9) * 0.15;
  } else if (pose === 'fall') {
    bob = 0.02; torsoLean = 0.12; legL = -0.35; kneeL = 0.55; legR = 0.25; kneeR = 0.45;
    armL = -2.15; elbowL = -0.35; armLSpread = -0.55; armR = -1.95; elbowR = -0.35; armRSpread = 0.65; weaponPitch = 0.55; ribbonSwing = 1.75;
  } else if (pose === 'land') {
    const sq = Math.min(1, posePhase);
    bob = -0.24 * sq; torsoLean = 0.38 * sq;
    legL = -0.75 * sq; kneeL = 1.35 * sq; legR = 0.35 * sq; kneeR = 1.05 * sq;
    armL = 0.45 * sq; armR = -0.35; armRSpread = 0.42 * sq; ribbonSwing = 0.35;
  } else if (pose === 'dodge') {
    bob = 0.26; torsoLean = 0.52; legL = -0.60; legR = 0.50; kneeL = 0.65; kneeR = 0.35; armL = 0.65; armR = 0.55; ribbonSwing = 1.25;
  } else if (pose === 'draw') {
    // Draw / Sheath Weapon (拔刀/收刀)
    sheathed = posePhase < 0.45;
    const reach = Math.sin(posePhase * Math.PI);
    torsoTwist = -0.45 * reach;
    armR = -2.35 * reach - 0.25; elbowR = -1.05 * reach; armRSpread = -0.35 * reach;
    armL = -0.55 * reach; elbowL = -0.65 * reach;

  // ==================== 2. LIFE & SCENE INTERACTION POSES ====================
  } else if (pose === 'gather') {
    // Squat down & pluck herbs/rice/pickups (采集/弯腰拾取)
    sheathed = true;
    const dip = Math.sin(posePhase * Math.PI);
    bob = -0.36 * dip; torsoLean = 0.68 * dip; headPitch = 0.28 * dip;
    legL = -1.05 * dip; kneeL = 1.65 * dip; legR = -0.42 * dip; kneeR = 1.15 * dip;
    armR = -1.25 * dip; elbowR = -0.25 * dip; armRSpread = -0.18 * dip;
    armL = -0.55 * dip; elbowL = -0.65 * dip;
  } else if (pose === 'work_swing') {
    // Reusable Mining / Woodcutting / Forging Swing (砍伐/挖掘/敲打 — swaps pickaxe/axe/hammer!)
    sheathed = true;
    activeHandItem = workTool || 'pickaxe';
    const p = posePhase;
    // 0..0.45 windup overhead -> 0.45..0.75 forceful smash -> 0.75..1.0 recover
    const lift = p < 0.45 ? (p / 0.45) : (p < 0.72 ? 1 - ((p - 0.45) / 0.27) * 1.95 : -0.95 + ((p - 0.72) / 0.28) * 0.95);
    torsoLean = 0.12 - lift * 0.28;
    bob = -0.04 + lift * 0.05;
    legL = -0.25; kneeL = 0.35; legR = 0.22; kneeR = 0.25;
    armR = -1.25 - lift * 1.35; elbowR = -0.35; armRSpread = 0.12; weaponPitch = 1.25;
    armL = -1.05 - lift * 1.05; elbowL = -0.45; armLSpread = 0.22;
  } else if (pose === 'push_interact') {
    // Push door / pull lever / activate teleport array (推门/交互机关)
    sheathed = true;
    const p = Math.sin(posePhase * Math.PI);
    torsoLean = 0.22 * p; torsoTwist = -0.25 * p;
    legL = -0.22 * p; kneeL = 0.30 * p; legR = 0.24 * p;
    armR = -1.48 * p - 0.15; elbowR = -0.12; armRSpread = -0.10 * p;
    armL = -0.25 * p; elbowL = -0.45 * p;
  } else if (pose === 'consume_pill') {
    // Raise glowing pill to mouth & swallow (饮用/服丹)
    sheathed = true;
    activeHandItem = 'pill';
    const p = Math.sin(posePhase * Math.PI);
    headPitch = -0.28 * p;
    armR = -1.35 * p - 0.1; elbowR = -1.65 * p; armRSpread = -0.38 * p;
    armL = -0.20; elbowL = -0.45;
  } else if (pose === 'salute_talk') {
    // Xianxia cupped-fist martial salute & gentle nod (交易/对话抱拳行礼)
    sheathed = true;
    const p = Math.sin(posePhase * Math.PI);
    torsoLean = 0.18 * p; headPitch = 0.22 * p;
    armL = -1.08 * p - 0.12; elbowL = -1.15 * p; armLSpread =  0.42 * p;
    armR = -1.08 * p - 0.12; elbowR = -1.15 * p; armRSpread = -0.42 * p;
  } else if (pose === 'meditate') {
    // Cross-legged hovering lotus meditation (打坐吐纳)
    sheathed = true;
    bob = -0.22 + Math.sin(time * 2.8) * 0.05;
    legL = -1.35; kneeL = 1.95; legR = -1.35; kneeR = 1.95;
    armL = -0.48; elbowL = -0.82; armLSpread = -0.22;
    armR = -0.48; elbowR = -0.82; armRSpread =  0.22;

  // ==================== 3. COMBAT, 3-HIT COMBOS, BLOCK & SPELL POSES ====================
  } else if (pose === 'fist_1') {
    // Unarmed Hit 1: Left Straight Jab (左直拳)
    sheathed = true; activeHandItem = 'fist';
    const p = Math.sin(posePhase * Math.PI);
    torsoLean = 0.18; torsoTwist = 0.65 * p;
    legL = -0.32; kneeL = 0.40; legR = 0.28; kneeR = 0.25;
    armL = -1.58 * p - 0.2; elbowL = -0.08; armLSpread = 0.15 * p;
    armR = -0.65; elbowR = -1.25; armRSpread = 0.15;
  } else if (pose === 'fist_2') {
    // Unarmed Hit 2: Right Rising Hook (右勾拳)
    sheathed = true; activeHandItem = 'fist';
    const p = Math.sin(posePhase * Math.PI);
    torsoLean = 0.14; torsoTwist = -0.78 * p;
    legL = 0.26; kneeL = 0.28; legR = -0.30; kneeR = 0.36;
    armR = -1.55 * p - 0.3; elbowR = -1.18 * p; armRSpread = -0.35 * p + 0.35;
    armL = -0.60; elbowL = -1.15;
  } else if (pose === 'fist_3') {
    // Unarmed Hit 3: Spinning Whip Kick (旋风鞭腿)
    sheathed = true; activeHandItem = 'fist';
    const p = Math.sin(posePhase * Math.PI);
    bob = 0.14 * p; torsoLean = -0.22 * p; torsoTwist = posePhase * Math.PI * 2;
    legR = -1.52 * p; kneeR = 0.18; legRSpread = 0.62 * p;
    legL = 0.18; kneeL = 0.22;
    armL = -0.85; armLSpread = -0.65; armR = -0.75; armRSpread = 0.65; ribbonSwing = 1.4;
  } else if (pose === 'slash' || pose === 'slash_1') {
    // Melee Hit 1: Horizontal Sweep (横斩)
    sheathed = false;
    const sw = Math.sin(posePhase * Math.PI);
    bob = 0.03; torsoLean = 0.22; torsoTwist = -0.85 + posePhase * 1.75;
    armR = -1.45; elbowR = -0.22; armRSpread = 0.68 - posePhase * 1.25; weaponPitch = 1.48; weaponRoll = 1.35;
    armL = -0.55; elbowL = -0.65; legL = 0.38; legR = -0.35; kneeL = 0.32; ribbonSwing = 0.85 + sw * 0.2;
  } else if (pose === 'slash_2') {
    // Melee Hit 2: Diagonal Upward Slash (斜挑)
    sheathed = false;
    bob = 0.08 * Math.sin(posePhase * Math.PI);
    torsoLean = 0.12 - posePhase * 0.24; torsoTwist = 0.72 - posePhase * 1.45;
    armR = -0.25 - posePhase * 1.95; elbowR = -0.20; armRSpread = -0.35 + posePhase * 0.95; weaponPitch = 1.05; weaponRoll = -0.55;
    armL = -0.75; elbowL = -0.55; legL = -0.32; legR = 0.36; kneeL = 0.35; ribbonSwing = 0.95;
  } else if (pose === 'slash_3' || pose === 'heavy_slash') {
    // Melee Hit 3 / Heavy Charged Cleave: High Overhead Downward Slam (下劈 / 蓄力重斩)
    sheathed = false;
    const isHeavy = pose === 'heavy_slash';
    const p = posePhase;
    const down = p < 0.3 ? -p / 0.3 : (p - 0.3) / 0.7;
    bob = p < 0.3 ? 0.12 : -0.06;
    torsoLean = p < 0.3 ? -0.18 : 0.42 * down;
    torsoTwist = (isHeavy ? -0.5 : -0.25) + p * 0.65;
    armR = -2.65 + Math.max(0, down) * 2.55; elbowR = -0.18; armRSpread = 0.18; weaponPitch = 1.28;
    armL = -1.65 + Math.max(0, down) * 1.75; elbowL = -0.45;
    legL = -0.42; kneeL = 0.55; legR = 0.45; kneeR = 0.32; ribbonSwing = 1.25;
  } else if (pose === 'charge') {
    // Bow-stance Coiled Charge (拉弓蓄力)
    sheathed = false;
    bob = -0.08 + Math.sin(time * 24) * 0.016; torsoLean = -0.08; torsoTwist = -0.55;
    armR = -2.28; elbowR = -0.52; armL = -1.55; elbowL = -0.62; weaponPitch = 0.52;
    legL = -0.42; kneeL = 0.58; legR = 0.42; kneeR = 0.32;
  } else if (pose === 'block') {
    // Guard / Parry Stance: Horizontal Weapon Across Chest (横刀护胸格挡/弹反)
    sheathed = false;
    bob = -0.09; torsoLean = 0.12; torsoTwist = -0.25;
    legL = -0.36; kneeL = 0.50; legR = 0.32; kneeR = 0.36;
    armR = -1.22; elbowR = -1.18; armRSpread = -0.42; weaponPitch = 0.35; weaponRoll = 1.38;
    armL = -1.12; elbowL = -1.15; armLSpread =  0.42;
  } else if (pose === 'cast_sword_art') {
    // Single-Hand Forward Sword-Finger Art (单手剑指 · 御剑术起手)
    sheathed = true;
    const p = Math.sin(Math.min(1, posePhase) * Math.PI);
    bob = 0.04 * p; torsoLean = 0.06; torsoTwist = -0.32;
    legL = -0.20; kneeL = 0.22; legR = 0.22; kneeR = 0.18;
    armR = -1.55; elbowR = -0.08; armRSpread = 0.05; // straight forward sword-finger point!
    armL =  0.42; elbowL = -1.15; armLSpread = 0.22; // left hand poised behind back!
    ribbonSwing = 1.15;
  } else if (pose === 'cast_seal_push') {
    // Dual-Hand Daoist Seal -> Forward Qi Wave / Fireball Thrust (双手结印前推)
    sheathed = true;
    const thrust = posePhase < 0.38 ? (posePhase / 0.38) * 0.3 : Math.min(1, 0.3 + ((posePhase - 0.38) / 0.62) * 0.9);
    bob = -0.04; torsoLean = 0.22 * thrust;
    legL = -0.32; kneeL = 0.42; legR = 0.30; kneeR = 0.25;
    armL = -1.52 * thrust - 0.3; elbowL = -1.15 * (1 - thrust); armLSpread = 0.26 * (1 - thrust) - 0.06;
    armR = -1.52 * thrust - 0.3; elbowR = -1.15 * (1 - thrust); armRSpread = -0.26 * (1 - thrust) + 0.06;
    ribbonSwing = 1.2;
  } else if (pose === 'plunge') {
    sheathed = false;
    bob = 0; torsoLean = 0.36; legL = -0.42; kneeL = 0.55; legR = 0.48; kneeR = 0.30;
    armL = -1.95; armR = -2.45; armRSpread = 0.16; weaponPitch = 0.28; ribbonSwing = 1.5;
  }

  batch.push();
  batch.scale(sc, sc, sc);

  // Dynamic ground contact shadow directly on the surface below
  if (!ghostTint) {
    const shScale = Math.max(0.28, 1 / (1 + airHeight * 0.24));
    const shadowY = 0.018 - airHeight / sc;
    batch.cylinder(0.46 * shScale, 0.46 * shScale, 0.018, '#0b1120', 0, shadowY, 0, 0, 12);
    if (airHeight > 0.65) {
      const ringR = 0.55 + Math.min(0.85, airHeight * 0.10);
      batch.cylinder(ringR, ringR, 0.012, '#38bdf8', 0, shadowY + 0.008, 0, 0.45, 14);
    }
  }

  // Pelvis pivot at natural human hip height (0.86m)
  batch.translate(0, 0.86 + bob, 0);
  batch.rotateY(torsoTwist);

  // Pelvis / hip core
  batch.sphere(0.18, 0.12, 0.14, robeDark, 0, 0.0, 0, emiBoost, 8, 5);

  // Articulated 2-segment Legs (Thigh -> Knee -> Calf -> Sculpted Boot)
  for (const [side, hipAng, kneeAng, spread] of [[-1, legL, kneeL, 0], [1, legR, kneeR, legRSpread]]) {
    batch.push();
    batch.translate(side * 0.115, -0.03, 0);
    batch.rotateX(hipAng);
    if (spread) batch.rotateZ(spread);
    batch.cylinder(0.088, 0.072, 0.40, ghostTint || '#1e293b', 0, -0.20, 0, emiBoost, 8);
    batch.translate(0, -0.40, 0);
    batch.sphere(0.070, 0.068, 0.072, ghostTint || '#1e293b', 0, 0, 0, emiBoost, 7, 4);
    batch.rotateX(kneeAng);
    batch.cylinder(0.068, 0.052, 0.36, ghostTint || '#0f172a', 0, -0.18, 0, emiBoost, 8);
    batch.cylinder(0.056, 0.058, 0.08, ghostTint || '#171717', 0, -0.37, 0.01, emiBoost, 8);
    batch.sphere(0.058, 0.044, 0.105, ghostTint || '#171717', 0, -0.41, 0.048, emiBoost, 8, 4);
    batch.box(0.11, 0.025, 0.21, ghostTint || '#e2e8f0', 0, -0.445, 0.042, emiBoost);
    // Glowing Qi cloud rings beneath boots during Qinggong Glide or Sprint!
    if ((pose === 'glide' || pose === 'sprint') && !ghostTint) {
      batch.cylinder(0.24, 0.16, 0.04, dantianColor, 0, -0.49, 0.02, 0.92, 10);
    }
    batch.pop();
  }

  // Torso + Layered Xianxia Hanfu Robe
  batch.push();
  batch.rotateX(torsoLean);

  batch.push();
  batch.scale(1.0, 1.0, 0.68);
  batch.cylinder(0.20, 0.155, 0.24, robe, 0, 0.14, 0, emiBoost, 10);
  batch.cylinder(0.245, 0.198, 0.34, robe, 0, 0.42, 0, emiBoost, 10);
  batch.sphere(0.235, 0.10, 0.21, robe, 0, 0.56, 0, emiBoost, 10, 5);
  batch.pop();

  // White inner cross-collar (交领)
  batch.push();
  batch.translate(0, 0.48, 0.156);
  batch.rotateZ(0.46);
  batch.box(0.048, 0.28, 0.028, trim, -0.055, 0.02, 0, emiBoost);
  batch.pop();
  batch.push();
  batch.translate(0, 0.48, 0.160);
  batch.rotateZ(-0.46);
  batch.box(0.048, 0.30, 0.028, trim, 0.055, 0.01, 0, emiBoost);
  batch.pop();

  // Back-Mounted Sheathed Weapon (背剑/佩刀 when in idle/walk/life actions!)
  if (sheathed && weaponId !== 'fist' && !ghostTint) {
    batch.push();
    batch.translate(-0.04, 0.22, -0.17);
    batch.rotateZ(-0.56);
    batch.rotateX(0.06);
    buildWeapon3D(batch, weaponId);
    batch.pop();
  }

  // Embroidered gold sash belt + jade pendant
  batch.push();
  batch.scale(1.0, 1.0, 0.72);
  batch.cylinder(0.185, 0.185, 0.105, belt, 0, 0.13, 0, 0.12 + emiBoost, 10);
  batch.pop();
  batch.sphere(0.048, 0.068, 0.024, ghostTint || '#10b981', -0.11, -0.02, 0.15, 0.32 + emiBoost, 8, 5);
  batch.cylinder(0.012, 0.028, 0.14, ghostTint || '#ef4444', -0.11, -0.13, 0.15, 0.1 + emiBoost, 6);

  // Flowing front & back robe hem panels
  batch.push();
  batch.translate(0, 0.09, 0.12);
  batch.rotateX(-0.10 - Math.max(0, legL, legR) * 0.45);
  batch.box(0.24, 0.44, 0.035, robe, 0, -0.22, 0, emiBoost);
  batch.box(0.25, 0.045, 0.040, trim, 0, -0.43, 0, emiBoost);
  batch.pop();

  batch.push();
  batch.translate(0, 0.09, -0.13);
  batch.rotateX(0.14 + ribbonSwing * 0.42);
  batch.box(0.32, 0.48, 0.040, robe, 0, -0.24, 0, emiBoost);
  batch.box(0.33, 0.05, 0.045, trim, 0, -0.47, 0, emiBoost);
  batch.pop();

  // Slender Neck + Sculpted Realistic Head
  batch.push();
  batch.translate(0, 0.62, 0);
  batch.rotateX(-torsoLean * 0.55 + headPitch);
  batch.cylinder(0.064, 0.072, 0.12, skin, 0, 0.05, 0, emiBoost, 8);

  batch.translate(0, 0.11, 0);
  batch.scale(headScale, headScale, headScale);

  batch.sphere(0.145, 0.165, 0.150, skin, 0, 0.155, 0.005, emiBoost, 12, 8);
  batch.sphere(0.112, 0.100, 0.125, skin, 0, 0.088, 0.022, emiBoost, 10, 6);
  batch.sphere(0.020, 0.028, 0.026, skin, 0, 0.138, 0.152, emiBoost, 6, 4);
  batch.sphere(0.026, 0.042, 0.022, skin, -0.142, 0.145, 0.0, emiBoost, 6, 4);
  batch.sphere(0.026, 0.042, 0.022, skin,  0.142, 0.145, 0.0, emiBoost, 6, 4);

  if (!ghostTint) {
    for (const s of [-1, 1]) {
      batch.sphere(0.028, 0.019, 0.015, '#ffffff', s * 0.054, 0.160, 0.136, 0.15, 7, 4);
      batch.sphere(0.017, 0.017, 0.014, '#0f172a', s * 0.054, 0.160, 0.144, 0, 7, 4);
      batch.sphere(0.006, 0.006, 0.008, '#ffffff', s * 0.058, 0.165, 0.152, 0.85, 5, 3);
      batch.box(0.048, 0.012, 0.014, hair, s * 0.056, 0.192, 0.142);
    }
    batch.box(0.042, 0.009, 0.012, '#c97b63', 0, 0.088, 0.142);
  }

  batch.sphere(0.156, 0.155, 0.162, hair, 0, 0.185, -0.018, emiBoost, 12, 7);
  batch.cylinder(0.032, 0.018, 0.18, hair, -0.130, 0.11, 0.055, emiBoost, 6);
  batch.cylinder(0.032, 0.018, 0.18, hair,  0.130, 0.11, 0.055, emiBoost, 6);

  batch.push();
  batch.translate(0, 0.15, -0.13);
  batch.rotateX(0.18 + ribbonSwing * 0.45);
  batch.cylinder(0.105, 0.075, 0.34, hair, 0, -0.17, 0, emiBoost, 8);
  batch.pop();

  if (isChild || (roleDef && roleDef.hairStyle === 'twin_buns')) {
    for (const s of [-1, 1]) {
      batch.sphere(0.068, 0.068, 0.068, hair, s * 0.145, 0.30, -0.01, emiBoost, 8, 6);
      batch.cylinder(0.058, 0.058, 0.025, ghostTint || '#f43f5e', s * 0.135, 0.26, -0.01, 0.2 + emiBoost, 8);
    }
  } else {
    batch.sphere(0.064, 0.072, 0.064, hair, 0, 0.355, -0.018, emiBoost, 8, 6);
    batch.cylinder(0.072, 0.064, 0.052, ghostTint || '#d97706', 0, 0.325, -0.018, 0.22 + emiBoost, 8);
    batch.push();
    batch.translate(0, 0.34, -0.018);
    batch.rotateZ(Math.PI / 2);
    batch.cylinder(0.012, 0.012, 0.26, ghostTint || '#fde047', 0, 0, 0, 0.38 + emiBoost, 6);
    batch.pop();
    batch.push();
    batch.translate(0, 0.28, -0.15);
    batch.rotateX(0.32 + ribbonSwing);
    batch.box(0.042, 0.46, 0.014, trim, -0.048, -0.23, 0, 0.12 + emiBoost);
    batch.box(0.042, 0.40, 0.014, trim,  0.048, -0.20, 0, 0.12 + emiBoost);
    batch.pop();
  }
  batch.pop(); // end head

  // Left Articulated Arm
  batch.push();
  batch.translate(-0.24, 0.52, 0);
  batch.rotateX(armL); batch.rotateZ(armLSpread);
  batch.sphere(0.078, 0.078, 0.078, robe, 0, 0, 0, emiBoost, 8, 5);
  batch.cylinder(0.070, 0.080, 0.25, robe, 0, -0.13, 0, emiBoost, 8);
  batch.translate(0, -0.25, 0);
  batch.rotateX(elbowL);
  batch.cylinder(0.078, 0.105, 0.24, robe, 0, -0.12, 0, emiBoost, 8);
  batch.cylinder(0.065, 0.078, 0.045, trim, 0, -0.24, 0, emiBoost, 8);
  batch.sphere(0.048, 0.055, 0.048, skin, 0, -0.28, 0.01, emiBoost, 7, 5);
  if ((pose === 'fist_1' || pose === 'cast_seal_push') && !ghostTint) {
    batch.sphere(0.082, 0.082, 0.082, pose === 'fist_1' ? '#34d399' : dantianColor, 0, -0.31, 0.04, 0.92, 7, 5);
  }
  batch.pop();

  // Right Articulated Arm + Drawn Weapon / Life Tool / Spell Glow
  batch.push();
  batch.translate(0.24, 0.52, 0);
  batch.rotateX(armR); batch.rotateZ(armRSpread);
  batch.sphere(0.078, 0.078, 0.078, robe, 0, 0, 0, emiBoost, 8, 5);
  batch.cylinder(0.070, 0.080, 0.25, robe, 0, -0.13, 0, emiBoost, 8);
  batch.translate(0, -0.25, 0);
  batch.rotateX(elbowR);
  batch.cylinder(0.078, 0.102, 0.24, robe, 0, -0.12, 0, emiBoost, 8);
  batch.cylinder(0.065, 0.076, 0.045, trim, 0, -0.24, 0, emiBoost, 8);
  batch.sphere(0.048, 0.055, 0.048, skin, 0, -0.28, 0.015, emiBoost, 7, 5);

  if (pose === 'cast_sword_art' || pose === 'cast_seal_push') {
    batch.sphere(0.095, 0.095, 0.095, dantianColor, 0, -0.32, 0.05, 0.98, 8, 5);
  } else if (pose === 'consume_pill') {
    batch.translate(0, -0.29, 0.04);
    buildWeapon3D(batch, 'pill');
  } else if (pose === 'work_swing') {
    batch.translate(0, -0.29, 0.035);
    batch.rotateX(weaponPitch);
    buildWeapon3D(batch, activeHandItem);
  } else if (!sheathed) {
    batch.translate(0, -0.29, 0.035);
    batch.rotateX(weaponPitch);
    if (weaponRoll) batch.rotateZ(weaponRoll);
    buildWeapon3D(batch, weaponId);
  }
  batch.pop();

  batch.pop(); // end torso

  // Smooth Glowing Dantian Spirit Orbs + Meditate Aura Ring
  if (!ghostTint) {
    if (pose === 'meditate') {
      batch.cylinder(0.75, 0.75, 0.025, dantianColor, 0, -0.58, 0, 0.85, 16);
    }
    if (hasDantianOrbs) {
      for (let i = 0; i < 3; i++) {
        const a = time * 2.2 + (i * Math.PI * 2) / 3;
        const ox = Math.cos(a) * 0.72, oy = 0.42 + Math.sin(time * 3.2 + i) * 0.11, oz = Math.sin(a) * 0.72;
        batch.sphere(0.072, 0.072, 0.072, dantianColor, ox, oy, oz, 0.85, 8, 5);
      }
    }
  }
  batch.pop();
}

function buildNpc3D(batch, role, npcDefs, time) {
  const def = npcDefs ? npcDefs[role] : null;
  const bob = Math.sin(time * 2.6) * 0.02;
  const skin = role === 'smith' ? '#d99b66' : '#f5cba7';

  batch.push();
  batch.cylinder(0.42, 0.42, 0.018, '#0b1120', 0, 0.012, 0, 0, 10);
  batch.translate(0, 0.84 + bob, 0);

  // Legs
  for (const s of [-1, 1]) {
    batch.cylinder(0.082, 0.062, 0.74, '#1e293b', s * 0.11, -0.40, 0, 0, 8);
    batch.sphere(0.062, 0.045, 0.10, '#171717', s * 0.11, -0.78, 0.04, 0, 7, 4);
  }

  if (role === 'chief') {
    // Elder Chief with wide robes, long white beard, and gnarled walking cane
    batch.push(); batch.scale(1.0, 1.0, 0.75);
    batch.cylinder(0.24, 0.28, 0.68, def?.robeColor || '#475569', 0, 0.26, 0, 0, 10);
    batch.cylinder(0.22, 0.22, 0.09, def?.beltColor || '#d97706', 0, 0.12, 0, 0.12, 10);
    batch.pop();
    // Arms
    batch.cylinder(0.075, 0.10, 0.46, def?.robeColor || '#475569', -0.26, 0.28, 0.03, 0, 8);
    batch.cylinder(0.075, 0.10, 0.46, def?.robeColor || '#475569',  0.26, 0.28, 0.10, 0, 8);
    batch.sphere(0.048, 0.048, 0.048, skin, 0.26, 0.04, 0.14, 0, 6, 4);
    // Head + White Hair + Long Flowing White Beard
    batch.cylinder(0.062, 0.068, 0.10, skin, 0, 0.64, 0, 0, 8);
    batch.sphere(0.145, 0.165, 0.148, skin, 0, 0.80, 0, 0, 10, 7);
    batch.sphere(0.154, 0.145, 0.158, def?.hairColor || '#e2e8f0', 0, 0.84, -0.02, 0, 10, 6);
    batch.sphere(0.060, 0.060, 0.060, '#e2e8f0', 0, 0.99, -0.02, 0, 8, 5);
    batch.cylinder(0.055, 0.012, 0.28, '#f8fafc', 0, 0.58, 0.135, 0, 7); // white beard
    // Gnarled wooden cane with jade gourd finial
    batch.cylinder(0.030, 0.026, 1.48, '#6b3410', 0.36, -0.08, 0.18, 0, 8);
    batch.sphere(0.065, 0.085, 0.065, '#eab308', 0.36, 0.70, 0.18, 0.3, 8, 5);
  } else if (role === 'herbalist') {
    // Herbalist with bamboo conical hat (斗笠) & overflowing woven herb basket
    batch.push(); batch.scale(1.0, 1.0, 0.74);
    batch.cylinder(0.22, 0.25, 0.66, def?.robeColor || '#15803d', 0, 0.26, 0, 0, 10);
    batch.pop();
    batch.cylinder(0.068, 0.082, 0.44, def?.robeColor || '#15803d', -0.25, 0.28, 0, 0, 8);
    batch.cylinder(0.068, 0.082, 0.44, def?.robeColor || '#15803d',  0.25, 0.28, 0, 0, 8);
    // Cylindrical woven bamboo basket on back + lush green herbs
    batch.cylinder(0.17, 0.14, 0.42, '#a16207', 0, 0.34, -0.24, 0, 9);
    batch.sphere(0.12, 0.10, 0.12, '#4ade80', -0.05, 0.57, -0.24, 0.25, 7, 5);
    batch.sphere(0.11, 0.09, 0.11, '#22c55e',  0.07, 0.56, -0.22, 0.2, 7, 5);
    batch.sphere(0.05, 0.05, 0.05, '#fde047',  0.0,  0.65, -0.24, 0.55, 6, 4);
    // Head + Conical Woven Bamboo Hat (斗笠)
    batch.cylinder(0.058, 0.065, 0.10, skin, 0, 0.63, 0, 0, 8);
    batch.sphere(0.140, 0.158, 0.142, skin, 0, 0.78, 0, 0, 10, 7);
    batch.cylinder(0.02, 0.48, 0.24, def?.hatColor || '#ca8a04', 0, 1.02, 0, 0, 12);
  } else {
    // Muscular Blacksmith with leather apron & animated forging hammer
    batch.push(); batch.scale(1.0, 1.0, 0.78);
    batch.cylinder(0.28, 0.23, 0.66, def?.robeColor || '#9a3412', 0, 0.28, 0, 0, 10);
    batch.pop();
    batch.box(0.36, 0.58, 0.05, def?.apronColor || '#451a03', 0, 0.18, 0.20);
    // Muscular exposed left arm
    batch.sphere(0.10, 0.10, 0.10, skin, -0.32, 0.50, 0, 0, 8, 5);
    batch.cylinder(0.085, 0.072, 0.44, skin, -0.34, 0.26, 0, 0, 8);
    // Head + dark headband
    batch.cylinder(0.075, 0.082, 0.10, skin, 0, 0.65, 0, 0, 8);
    batch.sphere(0.152, 0.165, 0.155, skin, 0, 0.81, 0, 0, 10, 7);
    batch.sphere(0.158, 0.120, 0.160, '#18181b', 0, 0.87, -0.015, 0, 10, 6);
    batch.cylinder(0.156, 0.156, 0.048, '#dc2626', 0, 0.86, 0, 0, 10);
    // Animated forging arm + blacksmith hammer
    batch.push();
    batch.translate(0.32, 0.50, 0);
    batch.rotateX(-0.85 + Math.sin(time * 5.2) * 0.48);
    batch.sphere(0.10, 0.10, 0.10, skin, 0, 0, 0, 0, 8, 5);
    batch.cylinder(0.085, 0.072, 0.44, skin, 0, -0.22, 0, 0, 8);
    batch.cylinder(0.028, 0.032, 0.62, '#6b3410', 0, -0.44, 0.20, 0, 7);
    batch.box(0.18, 0.16, 0.34, '#64748b', 0, -0.68, 0.30, 0.15);
    batch.pop();
  }
  batch.pop();
}

function buildMonster3D(batch, kind, time, hitFlash, windup, armorBroken) {
  batch.push();
  const flash = hitFlash > 0 ? 0.82 : 0;

  if (kind === 'bug') {
    // Glossy segmented spirit beetle
    const hop = Math.abs(Math.sin(time * 9)) * 0.14;
    batch.cylinder(0.28, 0.28, 0.016, '#0b1120', 0, 0.012, 0, 0, 8);
    batch.translate(0, 0.20 + hop, 0);
    batch.sphere(0.21, 0.13, 0.26, '#65a30d', 0, 0.02, -0.04, 0.2 + flash, 9, 6);
    batch.sphere(0.15, 0.11, 0.14, '#365314', 0, 0.01, 0.22, flash, 8, 5);
    batch.sphere(0.042, 0.042, 0.042, '#fef08a', -0.09, 0.06, 0.30, 0.85, 6, 4);
    batch.sphere(0.042, 0.042, 0.042, '#fef08a',  0.09, 0.06, 0.30, 0.85, 6, 4);
    for (const s of [-1, 1]) {
      for (const lz of [-0.12, 0.0, 0.12]) {
        batch.cylinder(0.018, 0.012, 0.18, '#1a2e05', s * 0.21, -0.07, lz, 0, 5);
      }
    }
  } else if (kind === 'rabbit') {
    // Realistic rounded forest hare
    const hop = Math.abs(Math.sin(time * 7.8)) * 0.26;
    batch.cylinder(0.28, 0.28, 0.016, '#0b1120', 0, 0.012, 0, 0, 8);
    batch.translate(0, 0.22 + hop, 0);
    batch.sphere(0.18, 0.16, 0.24, '#e2e8f0', 0, 0, -0.02, flash, 9, 6);
    batch.sphere(0.135, 0.13, 0.14, '#f8fafc', 0, 0.14, 0.20, flash, 9, 6);
    batch.sphere(0.075, 0.075, 0.075, '#ffffff', 0, 0.04, -0.26, flash, 7, 5); // fluffy tail
    for (const s of [-1, 1]) {
      batch.push();
      batch.translate(s * 0.065, 0.32, 0.17);
      batch.rotateZ(s * -0.14);
      batch.cylinder(0.024, 0.036, 0.26, '#e2e8f0', 0, 0, 0, flash, 6);
      batch.pop();
      batch.sphere(0.026, 0.026, 0.026, '#dc2626', s * 0.068, 0.16, 0.31, 0.65, 6, 4);
    }
  } else if (kind === 'golem_ore') {
    // Faceted stone ore golem with glowing hexagonal quartz crystals
    const cyc = time * 5.0;
    batch.cylinder(0.54, 0.54, 0.018, '#0b1120', 0, 0.012, 0, 0, 10);
    batch.translate(0, 0.78 + Math.abs(Math.sin(cyc)) * 0.05, 0);
    for (const s of [-1, 1]) {
      batch.cylinder(0.15, 0.17, 0.58, '#475569', s * 0.23, -0.34, 0, flash, 6);
    }
    batch.sphere(0.45, 0.44, 0.34, '#64748b', 0, 0.34, 0, flash, 7, 5);
    batch.sphere(0.24, 0.21, 0.22, '#475569', 0, 0.88, 0.04, flash, 7, 5);
    batch.box(0.24, 0.06, 0.05, '#4EE2EC', 0, 0.90, 0.24, 0.95);
    // Hexagonal glowing crystal clusters
    batch.push(); batch.translate(-0.28, 0.78, 0.08); batch.rotateZ(0.32);
    batch.cylinder(0.01, 0.11, 0.42, '#4EE2EC', 0, 0.12, 0, 0.9, 6); batch.pop();
    batch.push(); batch.translate( 0.26, 0.76, -0.05); batch.rotateZ(-0.28);
    batch.cylinder(0.01, 0.10, 0.36, '#FFD166', 0, 0.10, 0, 0.9, 6); batch.pop();
    for (const s of [-1, 1]) {
      batch.push();
      batch.translate(s * 0.52, 0.52, 0);
      batch.rotateX(windup > 0 ? -2.1 : Math.sin(cyc) * 0.45 * s);
      batch.sphere(0.18, 0.18, 0.18, '#475569', 0, 0, 0, flash, 6, 4);
      batch.cylinder(0.14, 0.18, 0.66, '#475569', 0, -0.32, 0, flash, 6);
      batch.pop();
    }
  } else if (kind === 'boar_boss') {
    // Realistic Sculpted Wild Boar King Boss
    const cyc = time * 8.2;
    batch.scale(1.32, 1.32, 1.32);
    batch.cylinder(0.76, 0.76, 0.02, '#0b1120', 0, 0.012, 0, 0, 12);
    batch.translate(0, 0.60 + Math.abs(Math.sin(cyc)) * 0.08, 0);
    if (windup > 0) batch.rotateX(0.16);
    // Barrel torso + muscular shoulder hump + shaggy mane
    batch.sphere(0.46, 0.39, 0.68, '#4a3022', 0, 0.12, 0, flash, 12, 7);
    batch.sphere(0.42, 0.40, 0.36, '#3a2318', 0, 0.22, 0.34, flash, 10, 6);
    batch.box(0.14, 0.18, 0.98, '#1c1917', 0, 0.54, 0.08, flash);
    // Head + tapered snout + wet pink nose disc + curved ivory tusks
    batch.sphere(0.32, 0.28, 0.32, '#573b28', 0, 0.16, 0.74, flash, 10, 6);
    batch.push(); batch.translate(0, 0.08, 1.06); batch.rotateX(Math.PI / 2);
    batch.cylinder(0.14, 0.21, 0.32, '#6b4733', 0, 0, 0, flash, 9);
    batch.cylinder(0.14, 0.14, 0.05, '#c08470', 0, 0.17, 0, flash, 9);
    batch.pop();
    for (const s of [-1, 1]) {
      // Curved ivory tusk
      batch.push();
      batch.translate(s * 0.21, 0.08, 1.04);
      batch.rotateZ(s * -0.35); batch.rotateX(0.35);
      batch.cylinder(0.012, 0.055, 0.36, '#fef3c7', 0, 0.14, 0, 0.28, 7);
      batch.pop();
      // Ears & glowing red eyes
      batch.cylinder(0.015, 0.08, 0.20, '#3f2a1d', s * 0.24, 0.42, 0.68, flash, 6);
      batch.sphere(0.045, 0.040, 0.040, '#ef4444', s * 0.19, 0.26, 0.96, 0.95, 6, 4);
    }
    // 4 anatomical legs with dark hooves
    for (const [lx, lz, dir] of [[-0.28, 0.40, 1], [0.28, 0.40, -1], [-0.28, -0.40, -1], [0.28, -0.40, 1]]) {
      batch.push();
      batch.translate(lx, -0.18, lz);
      batch.rotateX(Math.sin(cyc) * 0.58 * dir);
      batch.cylinder(0.105, 0.075, 0.42, '#2e1e15', 0, -0.20, 0, flash, 7);
      batch.cylinder(0.075, 0.085, 0.08, '#111111', 0, -0.42, 0.01, flash, 7);
      batch.pop();
    }
  } else if (kind === 'wolf') {
    // Sleek realistic timber wolf
    const cyc = time * 11.5;
    batch.cylinder(0.46, 0.46, 0.018, '#0b1120', 0, 0.012, 0, 0, 10);
    batch.translate(0, 0.46 + Math.abs(Math.sin(cyc)) * 0.07, 0);
    if (windup > 0) batch.rotateX(-0.20);
    batch.sphere(0.24, 0.21, 0.46, '#64748b', 0, 0.02, 0, flash, 10, 6);
    batch.sphere(0.20, 0.16, 0.26, '#cbd5e1', 0, -0.08, 0.08, flash, 8, 5);
    // Head + tapered muzzle + upright ears
    batch.push(); batch.translate(0, 0.16, 0.50);
    batch.sphere(0.18, 0.16, 0.20, '#475569', 0, 0, 0, flash, 9, 6);
    batch.push(); batch.translate(0, -0.05, 0.22); batch.rotateX(Math.PI / 2);
    batch.cylinder(0.06, 0.11, 0.24, '#94a3b8', 0, 0, 0, flash, 7);
    batch.sphere(0.045, 0.04, 0.04, '#0f172a', 0, 0.12, 0, 0, 6, 4);
    batch.pop();
    for (const s of [-1, 1]) {
      batch.cylinder(0.01, 0.055, 0.16, '#334155', s * 0.11, 0.19, -0.04, flash, 5);
      batch.sphere(0.032, 0.028, 0.028, '#ef4444', s * 0.095, 0.05, 0.16, 0.9, 6, 4);
    }
    batch.pop();
    // Bushy wolf tail
    batch.push(); batch.translate(0, 0.08, -0.44); batch.rotateX(-0.55 + Math.sin(cyc) * 0.2);
    batch.cylinder(0.045, 0.085, 0.42, '#475569', 0, 0, -0.20, flash, 7); batch.pop();
    for (const [lx, lz, dir] of [[-0.14, 0.28, 1], [0.14, 0.28, -1], [-0.14, -0.28, -1], [0.14, -0.28, 1]]) {
      batch.push(); batch.translate(lx, -0.12, lz); batch.rotateX(Math.sin(cyc) * 0.62 * dir);
      batch.cylinder(0.062, 0.042, 0.36, '#334155', 0, -0.17, 0, flash, 6); batch.pop();
    }
  } else if (kind === 'corpse') {
    // Ancient tomb Jiangshi with conical official hat & yellow talisman
    const hop = Math.abs(Math.sin(time * 6.5)) * 0.20;
    batch.cylinder(0.42, 0.42, 0.018, '#0b1120', 0, 0.012, 0, 0, 10);
    batch.translate(0, 0.80 + hop, 0);
    for (const s of [-1, 1]) batch.cylinder(0.085, 0.065, 0.68, '#0f172a', s * 0.13, -0.38, 0, flash, 7);
    batch.push(); batch.scale(1.0, 1.0, 0.72);
    batch.cylinder(0.24, 0.27, 0.70, '#312e81', 0, 0.28, 0, flash, 9);
    batch.pop();
    batch.box(0.20, 0.22, 0.04, '#eab308', 0, 0.34, 0.20, 0.2);
    batch.sphere(0.15, 0.17, 0.15, '#86efac', 0, 0.84, 0, flash, 9, 6);
    batch.cylinder(0.06, 0.34, 0.18, '#1e1b4b', 0, 1.05, 0, flash, 10); // official hat
    batch.sphere(0.055, 0.055, 0.055, '#dc2626', 0, 1.15, 0, 0.3, 7, 4);
    batch.box(0.10, 0.30, 0.02, '#fde047', 0, 0.86, 0.19, 0.45); // yellow talisman
    const armPitch = windup > 0 ? -2.2 : -1.45;
    for (const s of [-1, 1]) {
      batch.push(); batch.translate(s * 0.28, 0.52, 0); batch.rotateX(armPitch);
      batch.cylinder(0.075, 0.09, 0.48, '#312e81', 0, -0.22, 0, flash, 7);
      batch.sphere(0.055, 0.065, 0.055, '#86efac', 0, -0.48, 0, flash, 6, 4); batch.pop();
    }
  } else if (kind === 'bronze') {
    // Sculpted Bronze Armored Automaton with round pauldrons, buckler & halberd
    const cyc = time * 5.8;
    const armorCol = armorBroken ? '#4ade80' : '#b45309';
    const trimCol = armorBroken ? '#86efac' : '#f59e0b';
    batch.cylinder(0.52, 0.52, 0.018, '#0b1120', 0, 0.012, 0, 0, 10);
    batch.translate(0, 0.82 + Math.abs(Math.sin(cyc)) * 0.05, 0);
    for (const s of [-1, 1]) {
      batch.push(); batch.translate(s * 0.18, -0.10, 0); batch.rotateX(Math.sin(cyc) * 0.45 * s);
      batch.cylinder(0.11, 0.095, 0.64, '#78350f', 0, -0.30, 0, flash, 8); batch.pop();
    }
    batch.push(); batch.scale(1.0, 1.0, 0.72);
    batch.cylinder(0.32, 0.25, 0.74, armorCol, 0, 0.34, 0, flash, 10);
    batch.pop();
    batch.sphere(0.16, 0.14, 0.18, trimCol, -0.38, 0.62, 0, flash, 8, 5);
    batch.sphere(0.16, 0.14, 0.18, trimCol,  0.38, 0.62, 0, flash, 8, 5);
    batch.cylinder(0.17, 0.19, 0.36, armorCol, 0, 0.92, 0, flash, 9);
    batch.box(0.28, 0.07, 0.05, '#fef08a', 0, 0.94, 0.19, 0.9);
    // Round bronze shield
    batch.push(); batch.translate(-0.44, 0.36, 0.18); batch.rotateZ(Math.PI / 2);
    batch.cylinder(0.34, 0.34, 0.07, trimCol, 0, 0, 0, flash, 10); batch.pop();
    batch.push(); batch.translate(0.42, 0.52, 0); batch.rotateX(windup > 0 ? -2.3 : -0.5 + Math.sin(cyc) * 0.3);
    batch.cylinder(0.09, 0.08, 0.50, armorCol, 0, -0.24, 0, flash, 7);
    batch.cylinder(0.035, 0.035, 0.96, '#451a03', 0, -0.45, 0.26, flash, 6);
    batch.box(0.10, 0.38, 0.32, '#cbd5e1', 0, -0.82, 0.34, 0.25 + flash); batch.pop();
  } else {
    // Towering Demon / Ancient Tomb Lich Boss
    const isTomb = kind === 'tomb_boss';
    const cyc = time * 6.2;
    batch.scale(1.38, 1.38, 1.38);
    batch.cylinder(0.56, 0.56, 0.02, '#0b1120', 0, 0.012, 0, 0, 12);
    batch.translate(0, 0.80 + Math.abs(Math.sin(cyc)) * 0.06, 0);
    const bodyCol = isTomb ? '#4c1d95' : '#7f1d1d';
    const skinCol = isTomb ? '#a7f3d0' : '#fca5a5';
    const goldCol = isTomb ? '#f59e0b' : '#ef4444';
    for (const s of [-1, 1]) {
      batch.push(); batch.translate(s * 0.18, -0.08, 0); batch.rotateX(Math.sin(cyc) * 0.48 * s);
      batch.cylinder(0.12, 0.095, 0.66, '#1e1b4b', 0, -0.32, 0, flash, 8); batch.pop();
    }
    batch.push(); batch.scale(1.0, 1.0, 0.72);
    batch.cylinder(0.34, 0.26, 0.76, bodyCol, 0, 0.36, 0, flash, 10);
    batch.cylinder(0.28, 0.28, 0.12, goldCol, 0, 0.12, 0, 0.3, 10);
    batch.pop();
    // Flowing cape
    batch.push(); batch.translate(0, 0.68, -0.22); batch.rotateX(0.22 + Math.sin(time * 4) * 0.1);
    batch.box(0.68, 0.96, 0.04, isTomb ? '#581c87' : '#991b1b', 0, -0.48, 0, flash); batch.pop();
    // Sculpted Boss Head + Horned Crown
    batch.sphere(0.18, 0.21, 0.19, skinCol, 0, 0.96, 0, flash, 10, 7);
    for (const s of [-1, 1]) {
      batch.sphere(0.036, 0.032, 0.032, '#fef08a', s * 0.08, 0.98, 0.17, 0.95, 6, 4);
      batch.cylinder(0.015, 0.055, 0.32, goldCol, s * 0.16, 1.24, 0, 0.45, 6);
    }
    batch.cylinder(0.20, 0.22, 0.12, goldCol, 0, 1.15, 0, 0.4, 9);
    batch.cylinder(0.018, 0.065, 0.38, goldCol, 0, 1.32, 0, 0.55, 6);
    batch.push(); batch.translate(-0.42, 0.56, 0); batch.rotateX(-0.55);
    batch.sphere(0.15, 0.14, 0.15, goldCol, 0, 0, 0, 0.25, 8, 5);
    batch.cylinder(0.10, 0.09, 0.54, bodyCol, 0, -0.26, 0, flash, 7); batch.pop();
    batch.push(); batch.translate(0.42, 0.58, 0); batch.rotateX(windup > 0 ? -2.4 : -0.72 + Math.sin(cyc) * 0.3);
    batch.sphere(0.15, 0.14, 0.15, goldCol, 0, 0, 0, 0.25, 8, 5);
    batch.cylinder(0.10, 0.09, 0.54, bodyCol, 0, -0.26, 0, flash, 7);
    batch.translate(0, -0.48, 0.10); batch.rotateX(1.1);
    batch.cylinder(0.04, 0.045, 1.85, '#1e293b', 0, 0.55, 0, 0, 7);
    batch.box(0.24, 0.58, 0.06, goldCol, 0.12, 1.35, 0, 0.65); batch.pop();
  }
  batch.pop();
}

// Render realistic organic plants defined in plant/plants.js
function drawPlant3D(batch, placement, plantDefs, arenaMode, timeSec) {
  const def = plantDefs[placement.type];
  if (!def) return;
  const x = placement.x, z = placement.z, s = placement.scale || 1.0;
  const y = getTerrainY(arenaMode, x, z);

  if (placement.type === 'ancient_tree') {
    batch.push(); batch.translate(x, y, z); batch.scale(s, s, s);
    // Gnarled tapered trunk + 5 flaring surface roots
    batch.cylinder(0.58, 0.96, 4.4, def.trunk.color, 0, 2.2, 0, 0, 10);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      batch.push();
      batch.rotateY(a);
      batch.translate(0.85, 0.32, 0);
      batch.rotateZ(-0.95);
      batch.cylinder(0.14, 0.34, 1.45, def.roots?.color || '#4a2e16', 0, 0, 0, 0, 6);
      batch.pop();
    }
    // 3 Reaching primary limbs
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      batch.push();
      batch.rotateY(a);
      batch.translate(0.75, 4.0, 0);
      batch.rotateZ(-0.62);
      batch.cylinder(0.20, 0.32, 2.0, def.trunk.color, 0, 0, 0, 0, 6);
      batch.pop();
    }
    // Lush layered organic foliage cloud (overlapping spheres/ellipsoids)
    batch.sphere(2.9, 1.55, 2.7, '#265c36',  0.0, 5.1,  0.0, 0, 11, 6);
    batch.sphere(2.1, 1.35, 2.0, '#2e6f40', -1.8, 4.9,  1.1, 0, 9, 5);
    batch.sphere(2.0, 1.30, 1.9, '#357d47',  1.9, 5.0,  0.9, 0, 9, 5);
    batch.sphere(2.1, 1.35, 2.0, '#275e38',  0.4, 5.1, -1.8, 0, 9, 5);
    batch.sphere(1.8, 1.25, 1.8, '#3f8f4e', -1.2, 5.8, -0.7, 0, 9, 5);
    batch.sphere(2.0, 1.35, 1.9, '#4ba359',  0.6, 6.2,  0.4, 0.05, 10, 6);
    batch.sphere(1.3, 0.85, 1.2, '#86efac',  0.2, 6.8,  0.2, 0.14, 8, 5); // sunlit crown highlight
    batch.pop();

    // Floating blossom petals
    if (def.petals) {
      for (let i = 0; i < def.petals.count; i++) {
        const ph = (timeSec * 0.72 + i * 0.37) % 1;
        const px = x + Math.cos(i * 2.1 + timeSec) * def.petals.radius;
        const pz = z + Math.sin(i * 1.7 + timeSec) * def.petals.radius;
        batch.sphere(0.11, 0.06, 0.11, def.petals.colors[i % def.petals.colors.length], px, y + 6.0 - ph * 5.4, pz, 0.9, 5, 3);
      }
    }
  } else if (placement.type === 'pine_tree') {
    batch.push(); batch.translate(x, y, z); batch.scale(s, s, s);
    // Natural tapered bark trunk + 4 conical pine bough tiers
    batch.cylinder(0.18, 0.30, 2.5, def.trunk.color, 0, 1.25, 0, 0, 7);
    batch.cylinder(0.08, 1.65, 1.75, '#1b3d2c', 0, 2.65, 0, 0, 8);
    batch.cylinder(0.06, 1.32, 1.65, '#214d36', 0, 3.70, 0, 0, 8);
    batch.cylinder(0.04, 0.96, 1.45, '#2b6142', 0, 4.65, 0, 0, 8);
    batch.cylinder(0.01, 0.56, 1.15, '#357850', 0, 5.48, 0, 0, 7);
    batch.pop();
  } else if (placement.type === 'rice_patch') {
    batch.box(def.w, 0.08, def.d, def.waterColor, x, y + 0.02, z, 0.14);
    batch.box(def.w + 0.4, 0.16, 0.42, def.ridgeColor, x, y + 0.06, z - def.d * 0.52);
    batch.box(def.w + 0.4, 0.16, 0.42, def.ridgeColor, x, y + 0.06, z + def.d * 0.52);
    const sway = Math.sin(timeSec * def.swaySpeed + x) * 0.14;
    for (let dx = -2.8; dx <= 2.8; dx += 1.9) {
      batch.cylinder(0.16, 0.08, 0.88, def.stalkColors[0], x + dx + sway, y + 0.44, z - 1.2, 0, 5);
      batch.cylinder(0.16, 0.08, 0.92, def.stalkColors[1], x + dx - sway, y + 0.46, z + 1.2, 0, 5);
    }
  }
}

// Render authentic Chinese classical architecture defined in building/buildings.js
function drawBuilding3D(batch, placement, buildingDefs, arenaMode, timeSec) {
  const def = buildingDefs[placement.type];
  if (!def) return;
  const x = placement.x, z = placement.z, s = placement.scale || 1.0;
  const y = getTerrainY(arenaMode, x, z);

  if (placement.type === 'chinese_house' || placement.type === 'chief_hall') {
    batch.push(); batch.translate(x, y, z); batch.scale(s, s, s);
    // Stone terrace foundation + entrance steps
    batch.box(5.7, 0.36, 4.5, def.baseColor, 0, 0.18, 0);
    batch.box(1.9, 0.20, 0.55, '#7b8794', 0, 0.10, 2.48);
    // Whitewashed plaster walls
    batch.box(4.95, 2.65, 3.75, def.wallColor, 0, 1.66, 0);
    // Round timber corner & porch columns on stone plinths
    for (const sx of [-2.42, 2.42]) {
      for (const sz of [-1.82, 1.82]) {
        batch.cylinder(0.20, 0.22, 0.22, '#64748b', sx, 0.42, sz, 0, 8);
        batch.cylinder(0.14, 0.15, 2.68, def.pillarColor, sx, 1.72, sz, 0, 8);
      }
    }
    // Framed wooden double doors + brass knockers + warm glowing windows
    batch.box(1.42, 2.02, 0.14, def.doorColor, 0, 1.32, 1.90);
    batch.sphere(0.055, 0.055, 0.055, '#eab308', -0.22, 1.28, 1.98, 0.3, 6, 4);
    batch.sphere(0.055, 0.055, 0.055, '#eab308',  0.22, 1.28, 1.98, 0.3, 6, 4);
    for (const wx of [-1.52, 1.52]) {
      batch.box(0.86, 0.86, 0.10, '#5c3a21', wx, 1.65, 1.90);
      batch.box(0.70, 0.70, 0.12, '#fef08a', wx, 1.65, 1.91, 0.48); // warm lit paper window
    }
    // Authentic pitched Chinese gable tile roof (人字坡屋顶) + ridge beam
    batch.box(6.4, 0.18, 5.2, '#273449', 0, 3.02, 0); // wide eaves soffit
    batch.prismRoof(6.5, 1.48, 5.3, def.roofColor, 0, 3.10, 0, 0, 0.84);
    batch.box(5.7, 0.20, 0.24, '#1e293b', 0, 4.62, 0); // ridge beam (屋脊)
    // Hanging round red silk lanterns
    for (const lx of [-1.18, 1.18]) {
      batch.cylinder(0.02, 0.02, 0.35, '#1e293b', lx, 2.86, 2.15, 0, 5);
      batch.sphere(0.20, 0.24, 0.20, def.lanternColor, lx, 2.52, 2.15, 0.85, 8, 6);
      batch.cylinder(0.11, 0.11, 0.05, '#eab308', lx, 2.75, 2.15, 0.2, 7);
      batch.cylinder(0.09, 0.04, 0.18, '#dc2626', lx, 2.22, 2.15, 0.2, 6);
    }
    if (def.goldPlaque) batch.box(1.75, 0.48, 0.14, '#d97706', 0, 2.66, 2.00, 0.38);
    batch.pop();
  } else if (placement.type === 'paifang') {
    // Round vermilion columns on carved stone drum plinths + pitched multi-tier roof
    for (const sx of [-3.6, 3.6]) {
      batch.cylinder(0.52, 0.62, 0.55, '#64748b', x + sx, y + 0.28, z, 0, 10);
      batch.cylinder(0.29, 0.33, 5.0, def.pillarColor, x + sx, y + 2.8, z, 0, 10);
      batch.sphere(0.22, 0.26, 0.22, '#f97316', x + sx, y + 3.9, z - 0.72, 0.88, 8, 6);
    }
    batch.box(9.6, 0.48, 0.92, def.beamColor, x, y + 4.88, z);
    batch.prismRoof(11.0, 1.15, 2.1, def.roofColor, x, y + 5.12, z, 0, 0.88);
    batch.box(9.8, 0.18, 0.22, '#0f172a', x, y + 6.32, z);
    batch.box(2.7, 0.72, 0.22, def.plaqueColor, x, y + 4.28, z, 0.42);
  } else if (placement.type === 'pavilion') {
    // Open-air Pavilion with round pillars + pyramidal Chinese roof + bronze finial
    const roof = placement.roofColor || def.roofColor;
    batch.push(); batch.translate(x, y, z);
    batch.box(4.6, 0.26, 4.2, def.baseColor, 0, 0.13, 0);
    for (const sx of [-2.0, 2.0]) {
      for (const sz of [-1.8, 1.8]) {
        batch.cylinder(0.18, 0.20, 0.20, '#64748b', sx, 0.32, sz, 0, 8);
        batch.cylinder(0.12, 0.13, 2.66, def.pillarColor, sx, 1.55, sz, 0, 8);
      }
    }
    batch.box(5.2, 0.18, 4.8, '#3f1d0b', 0, 2.90, 0);
    batch.push();
    batch.translate(0, 3.65, 0);
    batch.rotateY(Math.PI / 4);
    batch.cylinder(0.08, 3.65, 1.40, roof, 0, 0, 0, 0, 4); // pitched 4-slope pavilion roof
    batch.pop();
    batch.sphere(0.18, 0.26, 0.18, '#eab308', 0, 4.46, 0, 0.35, 8, 5); // bronze finial
    batch.pop();
  } else if (placement.type === 'furnace') {
    // Rounded stone kiln dome + brick chimney + glowing fire + shaped anvil + weapon rack
    batch.cylinder(0.95, 1.12, 1.65, def.stoneColor, x, y + 0.82, z, 0, 10);
    batch.sphere(0.94, 0.60, 0.94, '#57534e', x, y + 1.62, z, 0, 10, 6);
    batch.cylinder(0.42, 0.56, 1.05, '#44403c', x, y + 2.35, z, 0, 8);
    batch.sphere(0.56, 0.45 + Math.sin(timeSec * 14) * 0.08, 0.56, def.fireColor, x, y + 1.15, z + 0.65, 0.95, 8, 5);
    batch.sphere(0.32, 0.38, 0.32, def.coreColor, x, y + 2.92 + Math.cos(timeSec * 11) * 0.12, z, 1.0, 7, 5);
    // Hourglass iron anvil
    batch.box(1.15, 0.28, 0.65, '#334155', x - 2.8, y + 0.52, z + 1.6);
    batch.box(0.62, 0.34, 0.46, '#1e293b', x - 2.8, y + 0.22, z + 1.6);
    // Weapon rack
    batch.cylinder(0.08, 0.09, 1.45, '#6b3410', x - 3.6, y + 0.72, z - 2.2, 0, 6);
    batch.cylinder(0.08, 0.09, 1.45, '#6b3410', x - 1.8, y + 0.72, z - 2.2, 0, 6);
    batch.box(2.0, 0.14, 0.16, '#78350f', x - 2.7, y + 1.15, z - 2.2);
  } else if (placement.type === 'wooden_bridge') {
    // Exact deck top at y = 0.34m matching VILLAGE_GEOM.bridges.deckY
    batch.box(6.6, 0.24, 4.4, def.deckColor, x, 0.22, z);
    // Visible wooden cross-planks so bridge reads crisply over the flowing blue river
    for (let px = -3.0; px <= 3.0; px += 0.75) {
      batch.box(0.10, 0.02, 4.3, '#5c3114', x + px, 0.345, z);
    }
    // Sloped East & West approach ramps connecting bank (0.00m) smoothly up to deck (0.34m)
    for (const dir of [-1, 1]) {
      batch.push();
      batch.translate(x + dir * 4.05, 0.14, z);
      batch.rotateZ(dir * -0.195);
      batch.box(1.85, 0.18, 4.35, '#854d0e', 0, 0, 0);
      batch.pop();
    }
    // Sturdy round timber piers planted into the riverbed (-0.85m .. +0.20m)
    for (const px of [-2.4, 2.4]) {
      for (const pz of [-1.75, 1.75]) {
        batch.cylinder(0.18, 0.22, 1.15, '#451a03', x + px, -0.32, z + pz, 0, 8);
      }
    }
    // Side handrails & balusters standing cleanly on top of deck (0.34m -> 1.18m)
    for (const rz of [-2.12, 2.12]) {
      batch.box(7.2, 0.12, 0.16, def.railColor, x, 1.12, z + rz);
      batch.box(7.2, 0.08, 0.12, '#6b3410', x, 0.72, z + rz);
      for (let bx = -3.4; bx <= 3.4; bx += 1.7) {
        batch.cylinder(0.085, 0.095, 0.86, def.railColor, x + bx, 0.74, z + rz, 0, 7);
        batch.sphere(0.11, 0.11, 0.11, '#b45309', x + bx, 1.20, z + rz, 0, 6, 4);
      }
    }
  } else if (placement.type === 'low_fence') {
    for (let fx = x - 7; fx <= x + 7; fx += 2.4) {
      batch.cylinder(0.09, 0.11, 0.92, def.postColor, fx, y + 0.46, z, 0, 6);
    }
    batch.box(15, 0.12, 0.12, def.railColor, x, y + 0.68, z);
    batch.box(15, 0.10, 0.10, def.railColor, x, y + 0.36, z);
  } else if (placement.type === 'waterwheel') {
    batch.push(); batch.translate(x, -0.1, z); batch.rotateX(timeSec * 1.4);
    for (let i = 0; i < 4; i++) {
      batch.push(); batch.rotateX((i * Math.PI) / 4);
      batch.box(0.45, 3.6, 0.24, def.woodColor, 0, 0, 0);
      batch.pop();
    }
    batch.push(); batch.rotateZ(Math.PI / 2);
    batch.cylinder(0.32, 0.32, 0.72, '#451a03', 0, 0, 0, 0, 8);
    batch.pop();
    batch.pop();
  } else if (placement.type === 'scarecrow') {
    batch.cylinder(0.08, 0.10, 2.2, def.woodColor, x, y + 1.05, z, 0, 6);
    batch.box(1.55, 0.14, 0.14, def.woodColor, x, y + 1.62, z);
    batch.cylinder(0.22, 0.28, 0.72, '#d97706', x, y + 1.45, z, 0, 7);
    batch.sphere(0.20, 0.22, 0.20, '#fef08a', x, y + 2.02, z, 0, 8, 5);
    batch.cylinder(0.04, 0.56, 0.28, def.hatColor, x, y + 2.28, z, 0, 10);
  } else if (placement.type === 'minecart') {
    batch.box(1.8, 0.82, 1.2, def.woodColor, x, y + 0.58, z);
    for (const sx of [-0.62, 0.62]) for (const sz of [-0.62, 0.62]) {
      batch.push(); batch.translate(x + sx, y + 0.22, z + sz); batch.rotateX(Math.PI / 2);
      batch.cylinder(0.22, 0.22, 0.12, '#1e293b', 0, 0, 0, 0, 8); batch.pop();
    }
    batch.sphere(0.55, 0.34, 0.44, def.oreColor, x, y + 1.02, z, 0.6, 7, 5);
  } else if (placement.type === 'north_temple') {
    // Round temple gate columns + pitched temple roof + circular Bagua Teleport Altar
    for (const sx of [-6.5, 6.5]) {
      batch.cylinder(0.56, 0.66, 0.55, '#64748b', x + sx, y + 0.28, z - 5, 0, 10);
      batch.cylinder(0.42, 0.46, 4.7, def.pillarColor, x + sx, y + 2.6, z - 5, 0, 10);
    }
    batch.prismRoof(15.2, 1.65, 2.8, def.roofColor, x, y + 4.95, z - 5, 0, 0.88);
    // Circular stepped Teleport Platform
    batch.cylinder(3.2, 3.6, 0.36, '#475569', x, y + 0.18, z, 0, 16);
    batch.cylinder(2.5, 2.7, 0.18, '#334155', x, y + 0.42, z, 0, 16);
    batch.push(); batch.translate(x, y + 0.54, z); batch.rotateY(timeSec * 1.4);
    batch.box(4.4, 0.10, 0.44, def.runeColors[0], 0, 0, 0, 0.95);
    batch.box(0.44, 0.10, 4.4, def.runeColors[1], 0, 0, 0, 0.95);
    batch.cylinder(0.42, 0.72, 8.6, def.runeColors[2], 0, 4.3, 0, 0.72, 10);
    batch.pop();
  } else if (placement.type === 'tomb_pillar') {
    batch.cylinder(0.56, 0.64, 0.42, '#475569', x, y + 0.21, z, 0, 10);
    batch.cylinder(0.44, 0.48, 3.6, def.bodyColor, x, y + 2.0, z, 0, 10);
    batch.cylinder(0.58, 0.52, 0.32, '#475569', x, y + 3.85, z, 0, 10);
    batch.sphere(0.28, 0.36, 0.28, def.flameColor, x, y + 4.32 + Math.sin(timeSec * 5 + x) * 0.08, z, 0.92, 8, 6);
  }
}

window.XX = window.XX || {};
Object.assign(window.XX, { buildWeapon3D, buildHumanoid3D, buildNpc3D, buildMonster3D, drawPlant3D, drawBuilding3D });
})();
