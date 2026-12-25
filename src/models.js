// Data-Driven 3D Models Builder (reads from Role/, plant/, building/, monster/ JSON configs)
(function () {
const { getTerrainY } = window.XX;

function buildWeapon3D(batch, weaponId) {
  batch.push();
  if (weaponId === 'sword') {
    batch.box(0.08, 0.28, 0.08, '#451a03', 0, -0.05, 0);
    batch.box(0.11, 0.07, 0.11, '#f59e0b', 0, -0.20, 0, 0.2);
    batch.box(0.32, 0.07, 0.10, '#fbbf24', 0, 0.11, 0, 0.25);
    batch.box(0.11, 0.92, 0.04, '#38bdf8', 0, 0.60, 0, 0.55);
    batch.box(0.06, 0.22, 0.03, '#e0f2fe', 0, 1.12, 0, 0.8);
  } else if (weaponId === 'blade') {
    batch.box(0.09, 0.34, 0.09, '#3f1d0b', 0, -0.06, 0);
    batch.box(0.24, 0.08, 0.12, '#d97706', 0, 0.12, 0);
    batch.box(0.22, 0.95, 0.06, '#475569', 0.04, 0.62, 0);
    batch.box(0.08, 0.92, 0.04, '#f97316', -0.08, 0.62, 0, 0.65);
    batch.box(0.26, 0.16, 0.05, '#fb923c', 0.03, 1.12, 0, 0.5);
  } else if (weaponId === 'spear') {
    batch.box(0.07, 1.65, 0.07, '#78350f', 0, 0.42, 0);
    batch.box(0.16, 0.14, 0.16, '#ef4444', 0, 1.24, 0, 0.25);
    batch.box(0.14, 0.34, 0.06, '#e2e8f0', 0, 1.48, 0, 0.5);
    batch.box(0.07, 0.18, 0.04, '#facc15', 0, 1.72, 0, 0.7);
  } else {
    batch.box(0.08, 0.18, 0.06, '#334155', 0, 0.05, 0);
    for (let i = -2; i <= 2; i++) {
      batch.push();
      batch.translate(0, 0.14, 0);
      batch.rotateZ(i * 0.28);
      batch.box(0.14, 0.54, 0.03, i % 2 === 0 ? '#9333ea' : '#c084fc', 0, 0.26, 0, 0.35);
      batch.box(0.15, 0.08, 0.04, '#fbbf24', 0, 0.52, 0, 0.45);
      batch.pop();
    }
  }
  batch.pop();
}

function buildHumanoid3D(batch, opts) {
  const {
    roleDef,
    isChild = false,
    robeColor,
    weaponId = 'sword',
    dantianColor = '#38bdf8',
    hasDantianOrbs = false,
    scorched = false,
    time = 0,
    pose = 'idle',
    posePhase = 0,
    airHeight = 0
  } = opts;

  const sc = roleDef ? roleDef.scale : (isChild ? 0.78 : 1.0);
  const headScale = roleDef ? roleDef.headScale : (isChild ? 1.18 : 1.0);
  const robe = scorched ? '#292524' : (robeColor || (roleDef ? roleDef.defaultRobeColor : '#2563eb'));
  const trim = roleDef ? roleDef.trimColor : (isChild ? '#fbcfe8' : '#e2e8f0');
  const belt = roleDef ? roleDef.beltColor : '#f59e0b';
  const skin = scorched ? '#78716c' : (roleDef ? roleDef.skinColor : '#fcd5b5');
  const hair = roleDef ? roleDef.hairColor : '#18181b';

  let bob = Math.sin(time * 4.0) * 0.03;
  let torsoLean = 0.04, torsoTwist = 0, legL = 0, legR = 0;
  let armL = -0.15, armR = -0.35, armRSpread = 0.12, weaponPitch = 0.75;
  let ribbonSwing = Math.sin(time * 3.5) * 0.12;

  if (pose === 'run') {
    const cyc = time * 11.5;
    bob = Math.abs(Math.sin(cyc)) * 0.12;
    torsoLean = 0.24; legL = Math.sin(cyc) * 0.78; legR = -Math.sin(cyc) * 0.78;
    armL = -Math.sin(cyc) * 0.65; armR = Math.sin(cyc) * 0.45 - 0.35;
    ribbonSwing = 0.55 + Math.sin(cyc * 2) * 0.15;
  } else if (pose === 'slash') {
    const sw = Math.sin(posePhase * Math.PI);
    bob = 0.06; torsoLean = 0.28; torsoTwist = -0.75 + posePhase * 1.65;
    armR = -1.6 + posePhase * 2.2; armRSpread = 0.35 + sw * 0.45; weaponPitch = 1.25;
    armL = -0.6; legL = 0.45; legR = -0.35; ribbonSwing = 0.75;
  } else if (pose === 'charge') {
    bob = -0.05 + Math.sin(time * 24) * 0.02; torsoLean = -0.12; torsoTwist = -0.45;
    armR = -2.35; armL = -1.75; weaponPitch = 0.45; legL = 0.35; legR = -0.35;
  } else if (pose === 'dodge') {
    bob = 0.38; torsoLean = 0.52; legL = -0.65; legR = 0.55; armL = 0.75; armR = 0.65; ribbonSwing = 1.1;
  } else if (pose === 'jump') {
    bob = 0.08; torsoLean = 0.16; legL = -0.98; legR = 0.48;
    armL = -0.82; armR = -0.58; armRSpread = 0.38; weaponPitch = 0.95; ribbonSwing = 1.25;
  } else if (pose === 'double_jump') {
    bob = 0.12; torsoLean = 0.28; torsoTwist = posePhase * Math.PI * 2;
    legL = -1.15; legR = -0.65; armL = -1.05; armR = -0.95; armRSpread = 0.52; weaponPitch = 1.1; ribbonSwing = 1.45;
  } else if (pose === 'plunge') {
    bob = 0; torsoLean = 0.40; legL = -0.45; legR = 0.55;
    armL = -2.0; armR = -2.55; armRSpread = 0.18; weaponPitch = 0.25; ribbonSwing = 1.5;
  }

  batch.push();
  batch.scale(sc, sc, sc);

  const shScale = Math.max(0.42, 1 - airHeight * 0.14);
  batch.box(0.88 * shScale, 0.02, 0.88 * shScale, '#090d16', 0, 0.015 - airHeight / sc, 0);

  batch.translate(0, 0.72 + bob, 0);
  batch.rotateY(torsoTwist);

  for (const [side, ang] of [[-1, legL], [1, legR]]) {
    batch.push();
    batch.translate(side * 0.17, -0.06, 0);
    batch.rotateX(ang);
    batch.box(0.20, 0.44, 0.22, '#1e293b', 0, -0.22, 0);
    batch.box(0.22, 0.22, 0.28, '#0f172a', 0, -0.52, 0.04);
    batch.pop();
  }

  batch.push();
  batch.rotateX(torsoLean);
  batch.box(0.56, 0.68, 0.32, robe, 0, 0.34, 0);
  batch.box(0.32, 0.24, 0.34, trim, 0, 0.54, 0.01);
  batch.box(0.14, 0.48, 0.345, trim, 0.06, 0.36, 0.015);
  batch.box(0.60, 0.11, 0.36, belt, 0, 0.14, 0, 0.18);
  batch.box(0.10, 0.18, 0.06, '#34d399', -0.16, 0.02, 0.20, 0.45);
  batch.push();
  batch.translate(0, 0.08, -0.16);
  batch.rotateX(0.18 + ribbonSwing * 0.4);
  batch.box(0.50, 0.44, 0.07, robe, 0, -0.22, 0);
  batch.box(0.52, 0.07, 0.08, trim, 0, -0.44, 0);
  batch.pop();

  // Head
  batch.push();
  batch.translate(0, 0.72, 0);
  batch.scale(headScale, headScale, headScale);
  batch.rotateX(-torsoLean * 0.6);
  batch.box(0.46, 0.46, 0.44, skin, 0, 0.23, 0);
  batch.box(0.08, 0.07, 0.03, '#0f172a', -0.11, 0.24, 0.225);
  batch.box(0.08, 0.07, 0.03, '#0f172a',  0.11, 0.24, 0.225);
  batch.box(0.03, 0.03, 0.035, '#ffffff', -0.10, 0.26, 0.23, 0.5);
  batch.box(0.03, 0.03, 0.035, '#ffffff',  0.12, 0.26, 0.23, 0.5);
  batch.box(0.50, 0.16, 0.48, hair, 0, 0.43, -0.02);
  batch.box(0.50, 0.36, 0.14, hair, 0, 0.26, -0.19);
  batch.box(0.08, 0.24, 0.12, hair, -0.23, 0.25, 0.04);
  batch.box(0.08, 0.24, 0.12, hair,  0.23, 0.25, 0.04);

  if (isChild || (roleDef && roleDef.hairStyle === 'twin_buns')) {
    batch.box(0.16, 0.16, 0.16, hair, -0.26, 0.50, -0.02);
    batch.box(0.16, 0.16, 0.16, hair,  0.26, 0.50, -0.02);
    batch.box(0.18, 0.05, 0.18, '#f43f5e', -0.26, 0.44, -0.02, 0.25);
    batch.box(0.18, 0.05, 0.18, '#f43f5e',  0.26, 0.44, -0.02, 0.25);
  } else {
    batch.box(0.18, 0.18, 0.18, hair, 0, 0.57, -0.03);
    batch.box(0.22, 0.08, 0.22, '#f59e0b', 0, 0.52, -0.03, 0.25);
    batch.box(0.38, 0.04, 0.04, '#fde047', 0, 0.57, -0.03, 0.4);
    batch.push();
    batch.translate(0, 0.45, -0.24);
    batch.rotateX(0.3 + ribbonSwing);
    batch.box(0.08, 0.52, 0.04, trim, -0.09, -0.26, 0, 0.15);
    batch.box(0.08, 0.46, 0.04, trim,  0.09, -0.23, 0, 0.15);
    batch.pop();
  }
  batch.pop();

  // Left Arm
  batch.push();
  batch.translate(-0.37, 0.58, 0);
  batch.rotateX(armL); batch.rotateZ(-0.14);
  batch.box(0.20, 0.38, 0.22, robe, 0, -0.18, 0);
  batch.box(0.22, 0.14, 0.25, trim, 0, -0.36, 0);
  batch.box(0.14, 0.14, 0.14, skin, 0, -0.46, 0.02);
  batch.pop();

  // Right Arm + 3D Weapon
  batch.push();
  batch.translate(0.37, 0.58, 0);
  batch.rotateX(armR); batch.rotateZ(armRSpread);
  batch.box(0.20, 0.38, 0.22, robe, 0, -0.18, 0);
  batch.box(0.22, 0.14, 0.25, trim, 0, -0.36, 0);
  batch.box(0.14, 0.14, 0.14, skin, 0, -0.46, 0.02);
  batch.translate(0, -0.48, 0.06);
  batch.rotateX(weaponPitch);
  buildWeapon3D(batch, weaponId);
  batch.pop();

  batch.pop(); // end torso

  if (hasDantianOrbs) {
    for (let i = 0; i < 3; i++) {
      const a = time * 2.4 + (i * Math.PI * 2) / 3;
      batch.box(0.13, 0.13, 0.13, dantianColor, Math.cos(a) * 0.78, 0.45 + Math.sin(time * 3.5 + i) * 0.12, Math.sin(a) * 0.78, 0.85);
    }
  }
  batch.pop();
}

function buildNpc3D(batch, role, npcDefs, time) {
  const def = npcDefs ? npcDefs[role] : null;
  const bob = Math.sin(time * 2.8) * 0.03;
  batch.push();
  batch.box(0.86, 0.02, 0.86, '#090d16', 0, 0.015, 0);
  batch.translate(0, 0.72 + bob, 0);
  batch.box(0.18, 0.56, 0.20, '#1e293b', -0.15, -0.36, 0);
  batch.box(0.18, 0.56, 0.20, '#1e293b',  0.15, -0.36, 0);
  if (role === 'chief') {
    batch.box(0.56, 0.70, 0.34, def?.robeColor || '#475569', 0, 0.34, 0);
    batch.box(0.58, 0.10, 0.36, def?.beltColor || '#f59e0b', 0, 0.16, 0);
    batch.box(0.44, 0.44, 0.42, '#fcd5b5', 0, 0.92, 0);
    batch.box(0.48, 0.16, 0.46, def?.hairColor || '#e2e8f0', 0, 1.12, -0.02);
    batch.box(0.22, 0.28, 0.10, '#f8fafc', 0, 0.74, 0.22);
    batch.box(0.10, 1.45, 0.10, '#78350f', 0.44, 0.25, 0.18);
    batch.box(0.18, 0.16, 0.18, '#fbbf24', 0.44, 0.98, 0.18, 0.4);
  } else if (role === 'herbalist') {
    batch.box(0.54, 0.68, 0.32, def?.robeColor || '#15803d', 0, 0.34, 0);
    batch.box(0.38, 0.44, 0.24, '#a16207', 0, 0.36, -0.26);
    batch.box(0.32, 0.16, 0.18, '#4ade80', 0, 0.62, -0.26, 0.35);
    batch.box(0.42, 0.42, 0.40, '#fcd5b5', 0, 0.90, 0);
    batch.box(0.86, 0.10, 0.86, def?.hatColor || '#d97706', 0, 1.14, 0);
    batch.box(0.52, 0.14, 0.52, '#b45309', 0, 1.24, 0);
  } else {
    batch.box(0.68, 0.72, 0.40, def?.robeColor || '#9a3412', 0, 0.34, 0);
    batch.box(0.56, 0.62, 0.42, def?.apronColor || '#451a03', 0, 0.26, 0.02);
    batch.box(0.46, 0.44, 0.44, '#d99b66', 0, 0.92, 0);
    batch.box(0.50, 0.14, 0.48, '#18181b', 0, 1.12, -0.02);
    batch.box(0.24, 0.48, 0.24, '#d99b66', -0.46, 0.38, 0);
    batch.push();
    batch.translate(0.46, 0.54, 0);
    batch.rotateX(-0.9 + Math.sin(time * 5.5) * 0.45);
    batch.box(0.24, 0.48, 0.24, '#d99b66', 0, -0.20, 0);
    batch.box(0.08, 0.64, 0.08, '#78350f', 0, -0.44, 0.22);
    batch.box(0.24, 0.18, 0.34, '#94a3b8', 0, -0.68, 0.32, 0.2);
    batch.pop();
  }
  batch.pop();
}

function buildMonster3D(batch, kind, time, hitFlash, windup, armorBroken) {
  batch.push();
  const flash = hitFlash > 0 ? 0.85 : 0;

  if (kind === 'bug') {
    const hop = Math.abs(Math.sin(time * 9)) * 0.18;
    batch.box(0.55, 0.02, 0.55, '#090d16', 0, 0.015, 0);
    batch.translate(0, 0.24 + hop, 0);
    batch.box(0.42, 0.24, 0.52, '#84cc16', 0, 0, 0, 0.25 + flash);
    batch.box(0.30, 0.18, 0.20, '#365314', 0, 0.04, 0.30, flash);
    batch.box(0.08, 0.08, 0.06, '#fef08a', -0.10, 0.10, 0.38, 0.9);
    batch.box(0.08, 0.08, 0.06, '#fef08a',  0.10, 0.10, 0.38, 0.9);
  } else if (kind === 'rabbit') {
    const hop = Math.abs(Math.sin(time * 8)) * 0.28;
    batch.box(0.55, 0.02, 0.55, '#090d16', 0, 0.015, 0);
    batch.translate(0, 0.26 + hop, 0);
    batch.box(0.36, 0.32, 0.46, '#f1f5f9', 0, 0, 0, flash);
    batch.box(0.28, 0.26, 0.26, '#ffffff', 0, 0.14, 0.26, flash);
    batch.box(0.08, 0.32, 0.08, '#e2e8f0', -0.09, 0.38, 0.24, flash);
    batch.box(0.08, 0.32, 0.08, '#e2e8f0',  0.09, 0.38, 0.24, flash);
    batch.box(0.14, 0.14, 0.14, '#ffffff', 0, 0.04, -0.26, flash);
    batch.box(0.06, 0.06, 0.04, '#ef4444', -0.08, 0.16, 0.40, 0.7);
    batch.box(0.06, 0.06, 0.04, '#ef4444',  0.08, 0.16, 0.40, 0.7);
  } else if (kind === 'golem_ore') {
    const cyc = time * 5.2;
    batch.box(1.05, 0.02, 1.05, '#090d16', 0, 0.015, 0);
    batch.translate(0, 0.78 + Math.abs(Math.sin(cyc)) * 0.06, 0);
    batch.box(0.28, 0.56, 0.28, '#475569', -0.24, -0.34, 0, flash);
    batch.box(0.28, 0.56, 0.28, '#475569',  0.24, -0.34, 0, flash);
    batch.box(0.84, 0.80, 0.58, '#64748b', 0, 0.32, 0, flash);
    batch.box(0.20, 0.34, 0.20, '#4EE2EC', -0.28, 0.76, 0.10, 0.9);
    batch.box(0.18, 0.28, 0.18, '#FFD166',  0.26, 0.74, -0.06, 0.9);
    batch.box(0.42, 0.36, 0.40, '#475569', 0, 0.90, 0.04, flash);
    batch.box(0.26, 0.08, 0.05, '#4EE2EC', 0, 0.92, 0.25, 0.95);
    for (const s of [-1, 1]) {
      batch.push();
      batch.translate(s * 0.56, 0.54, 0);
      batch.rotateX(windup > 0 ? -2.2 : Math.sin(cyc) * 0.45 * s);
      batch.box(0.28, 0.70, 0.30, '#475569', 0, -0.30, 0, flash);
      batch.pop();
    }
  } else if (kind === 'boar_boss') {
    const cyc = time * 8.5;
    batch.scale(1.35, 1.35, 1.35);
    batch.box(1.35, 0.02, 1.75, '#090d16', 0, 0.015, 0);
    batch.translate(0, 0.62 + Math.abs(Math.sin(cyc)) * 0.09, 0);
    if (windup > 0) batch.rotateX(0.18);
    batch.box(0.92, 0.74, 1.38, '#3f2a1d', 0, 0.10, 0, flash);
    batch.box(0.24, 0.22, 1.15, '#1c1917', 0, 0.54, 0.05, flash);
    batch.box(0.68, 0.56, 0.54, '#573b28', 0, 0.16, 0.82, flash);
    batch.box(0.36, 0.28, 0.24, '#a87c65', 0, 0.04, 1.16, flash);
    batch.box(0.10, 0.34, 0.12, '#fef3c7', -0.26, 0.18, 1.16, 0.35);
    batch.box(0.10, 0.34, 0.12, '#fef3c7',  0.26, 0.18, 1.16, 0.35);
    batch.box(0.10, 0.08, 0.05, '#ef4444', -0.22, 0.30, 1.10, 0.95);
    batch.box(0.10, 0.08, 0.05, '#ef4444',  0.22, 0.30, 1.10, 0.95);
    for (const [lx, lz, dir] of [[-0.32, 0.44, 1],[0.32, 0.44, -1],[-0.32, -0.44, -1],[0.32, -0.44, 1]]) {
      batch.push();
      batch.translate(lx, -0.22, lz);
      batch.rotateX(Math.sin(cyc) * 0.6 * dir);
      batch.box(0.22, 0.48, 0.22, '#291c14', 0, -0.20, 0, flash);
      batch.pop();
    }
  } else if (kind === 'wolf') {
    const cyc = time * 12;
    batch.box(0.95, 0.02, 0.65, '#090d16', 0, 0.015, 0);
    batch.translate(0, 0.46 + Math.abs(Math.sin(cyc)) * 0.08, 0);
    if (windup > 0) batch.rotateX(-0.22);
    batch.box(0.46, 0.38, 0.92, '#64748b', 0, 0, 0, flash);
    batch.box(0.40, 0.24, 0.48, '#cbd5e1', 0, -0.10, 0.05, flash);
    batch.push(); batch.translate(0, 0.16, 0.56);
    batch.box(0.38, 0.34, 0.38, '#475569', 0, 0, 0, flash);
    batch.box(0.22, 0.18, 0.26, '#94a3b8', 0, -0.06, 0.26, flash);
    batch.box(0.10, 0.18, 0.08, '#334155', -0.13, 0.24, -0.04, flash);
    batch.box(0.10, 0.18, 0.08, '#334155',  0.13, 0.24, -0.04, flash);
    batch.box(0.07, 0.06, 0.04, '#ef4444', -0.10, 0.05, 0.20, 0.9);
    batch.box(0.07, 0.06, 0.04, '#ef4444',  0.10, 0.05, 0.20, 0.9);
    batch.pop();
    batch.push(); batch.translate(0, 0.10, -0.48); batch.rotateX(-0.5 + Math.sin(cyc) * 0.2);
    batch.box(0.14, 0.14, 0.44, '#475569', 0, 0, -0.20, flash); batch.pop();
    for (const [lx, lz, dir] of [[-0.16, 0.30, 1], [0.16, 0.30, -1], [-0.16, -0.30, -1], [0.16, -0.30, 1]]) {
      batch.push(); batch.translate(lx, -0.14, lz); batch.rotateX(Math.sin(cyc) * 0.65 * dir);
      batch.box(0.13, 0.36, 0.14, '#334155', 0, -0.16, 0, flash); batch.pop();
    }
  } else if (kind === 'corpse') {
    const hop = Math.abs(Math.sin(time * 6.5)) * 0.22;
    batch.box(0.82, 0.02, 0.82, '#090d16', 0, 0.015, 0);
    batch.translate(0, 0.72 + hop, 0);
    batch.box(0.20, 0.56, 0.22, '#0f172a', -0.15, -0.35, 0, flash);
    batch.box(0.20, 0.56, 0.22, '#0f172a',  0.15, -0.35, 0, flash);
    batch.box(0.56, 0.68, 0.34, '#312e81', 0, 0.30, 0, flash);
    batch.box(0.22, 0.24, 0.36, '#facc15', 0, 0.34, 0.02, 0.2);
    batch.box(0.44, 0.44, 0.42, '#86efac', 0, 0.88, 0, flash);
    batch.box(0.58, 0.12, 0.58, '#1e1b4b', 0, 1.12, 0, flash);
    batch.box(0.32, 0.18, 0.32, '#1e1b4b', 0, 1.24, 0, flash);
    batch.box(0.12, 0.32, 0.04, '#fde047', 0, 0.92, 0.24, 0.45);
    batch.box(0.08, 0.06, 0.04, '#dc2626', -0.11, 0.88, 0.22, 0.9);
    batch.box(0.08, 0.06, 0.04, '#dc2626',  0.11, 0.88, 0.22, 0.9);
    const armPitch = windup > 0 ? -2.2 : -1.45;
    for (const s of [-1, 1]) {
      batch.push(); batch.translate(s * 0.36, 0.54, 0); batch.rotateX(armPitch);
      batch.box(0.18, 0.52, 0.18, '#312e81', 0, -0.22, 0, flash);
      batch.box(0.14, 0.16, 0.14, '#86efac', 0, -0.50, 0, flash); batch.pop();
    }
  } else if (kind === 'bronze') {
    const cyc = time * 6;
    const armorCol = armorBroken ? '#4ade80' : '#b45309';
    const trimCol = armorBroken ? '#86efac' : '#fbbf24';
    batch.box(1.05, 0.02, 1.05, '#090d16', 0, 0.015, 0);
    batch.translate(0, 0.80 + Math.abs(Math.sin(cyc)) * 0.06, 0);
    for (const s of [-1, 1]) {
      batch.push(); batch.translate(s * 0.22, -0.12, 0); batch.rotateX(Math.sin(cyc) * 0.45 * s);
      batch.box(0.26, 0.62, 0.28, '#78350f', 0, -0.30, 0, flash); batch.pop();
    }
    batch.box(0.74, 0.76, 0.46, armorCol, 0, 0.34, 0, flash);
    batch.box(0.30, 0.28, 0.50, trimCol, -0.46, 0.64, 0, flash);
    batch.box(0.30, 0.28, 0.50, trimCol,  0.46, 0.64, 0, flash);
    batch.box(0.44, 0.44, 0.44, armorCol, 0, 0.94, 0, flash);
    batch.box(0.32, 0.10, 0.05, '#fef08a', 0, 0.95, 0.23, 0.9);
    batch.push(); batch.translate(-0.52, 0.48, 0.16); batch.box(0.14, 0.66, 0.56, trimCol, 0, -0.15, 0.15, flash); batch.pop();
    batch.push(); batch.translate(0.52, 0.52, 0); batch.rotateX(windup > 0 ? -2.3 : -0.5 + Math.sin(cyc) * 0.3);
    batch.box(0.22, 0.52, 0.22, armorCol, 0, -0.24, 0, flash);
    batch.box(0.09, 0.95, 0.09, '#451a03', 0, -0.45, 0.28, flash);
    batch.box(0.12, 0.40, 0.36, '#cbd5e1', 0, -0.82, 0.36, 0.25 + flash); batch.pop();
  } else {
    const isTomb = kind === 'tomb_boss';
    const cyc = time * 6.5;
    batch.scale(1.42, 1.42, 1.42);
    batch.box(1.05, 0.02, 1.05, '#090d16', 0, 0.015, 0);
    batch.translate(0, 0.78 + Math.abs(Math.sin(cyc)) * 0.07, 0);
    const bodyCol = isTomb ? '#4c1d95' : '#7f1d1d';
    const skinCol = isTomb ? '#a7f3d0' : '#fca5a5';
    const goldCol = isTomb ? '#f59e0b' : '#ef4444';
    for (const s of [-1, 1]) {
      batch.push(); batch.translate(s * 0.22, -0.10, 0); batch.rotateX(Math.sin(cyc) * 0.5 * s);
      batch.box(0.26, 0.64, 0.28, '#1e1b4b', 0, -0.30, 0, flash); batch.pop();
    }
    batch.box(0.76, 0.78, 0.44, bodyCol, 0, 0.36, 0, flash);
    batch.box(0.78, 0.14, 0.48, goldCol, 0, 0.14, 0, 0.35);
    batch.push(); batch.translate(0, 0.70, -0.24); batch.rotateX(0.22 + Math.sin(time * 4) * 0.1);
    batch.box(0.72, 0.96, 0.06, isTomb ? '#581c87' : '#991b1b', 0, -0.48, 0, flash); batch.pop();
    batch.box(0.46, 0.46, 0.44, skinCol, 0, 0.98, 0, flash);
    batch.box(0.10, 0.08, 0.05, '#fef08a', -0.12, 1.00, 0.23, 0.95);
    batch.box(0.10, 0.08, 0.05, '#fef08a',  0.12, 1.00, 0.23, 0.95);
    batch.box(0.54, 0.14, 0.50, goldCol, 0, 1.24, 0, 0.45);
    batch.box(0.14, 0.26, 0.14, goldCol, -0.20, 1.38, 0, 0.5);
    batch.box(0.14, 0.32, 0.14, goldCol,  0.00, 1.41, 0, 0.6);
    batch.box(0.14, 0.26, 0.14, goldCol,  0.20, 1.38, 0, 0.5);
    batch.push(); batch.translate(-0.50, 0.58, 0); batch.rotateX(-0.6);
    batch.box(0.24, 0.56, 0.24, bodyCol, 0, -0.24, 0, flash); batch.pop();
    batch.push(); batch.translate(0.50, 0.60, 0); batch.rotateX(windup > 0 ? -2.5 : -0.75 + Math.sin(cyc) * 0.3);
    batch.box(0.24, 0.56, 0.24, bodyCol, 0, -0.24, 0, flash);
    batch.translate(0, -0.48, 0.10); batch.rotateX(1.1);
    batch.box(0.10, 1.85, 0.10, '#1e293b', 0, 0.55, 0);
    batch.box(0.26, 0.58, 0.08, goldCol, 0.12, 1.35, 0, 0.65); batch.pop();
  }
  batch.pop();
}

// Render any plant defined in plant/plants.json at placement (x, z, scale)
function drawPlant3D(batch, placement, plantDefs, arenaMode, timeSec) {
  const def = plantDefs[placement.type];
  if (!def) return;
  const x = placement.x, z = placement.z, s = placement.scale || 1.0;
  const y = getTerrainY(arenaMode, x, z);

  if (placement.type === 'ancient_tree') {
    batch.box(def.trunk.w * s, def.trunk.h * s, def.trunk.d * s, def.trunk.color, x, y + def.trunk.h * 0.5 * s, z);
    if (def.roots) batch.box(def.roots.w * s, def.roots.h * s, def.roots.d * s, def.roots.color, x, y + def.roots.h * 0.5 * s, z);
    for (const L of def.canopyLayers) {
      batch.box(L.w * s, L.h * s, L.d * s, L.color, x, y + L.y * s, z, L.emissive || 0);
    }
    if (def.petals) {
      for (let i = 0; i < def.petals.count; i++) {
        const ph = (timeSec * 0.75 + i * 0.37) % 1;
        const px = x + Math.cos(i * 2.1 + timeSec) * def.petals.radius;
        const pz = z + Math.sin(i * 1.7 + timeSec) * def.petals.radius;
        batch.box(0.18, 0.18, 0.18, def.petals.colors[i % def.petals.colors.length], px, y + 5.9 - ph * 5.3, pz, 0.95);
      }
    }
  } else if (placement.type === 'pine_tree') {
    batch.box(def.trunk.w * s, def.trunk.h * s, def.trunk.d * s, def.trunk.color, x, y + def.trunk.h * 0.5 * s, z);
    for (const L of def.canopyLayers) {
      batch.box(L.w * s, L.h * s, L.d * s, L.color, x, y + L.y * s, z, L.emissive || 0);
    }
  } else if (placement.type === 'rice_patch') {
    batch.box(def.w, 0.16, def.d, def.waterColor, x, -0.74, z, 0.12);
    batch.box(def.w + 0.4, 0.24, 0.45, def.ridgeColor, x, -0.68, z - def.d * 0.52);
    batch.box(def.w + 0.4, 0.24, 0.45, def.ridgeColor, x, -0.68, z + def.d * 0.52);
    const sway = Math.sin(timeSec * def.swaySpeed + x) * 0.14;
    for (let dx = -2.8; dx <= 2.8; dx += 1.9) {
      batch.box(0.55, 0.85, 0.55, def.stalkColors[0], x + dx + sway, -0.32, z - 1.2);
      batch.box(0.55, 0.90, 0.55, def.stalkColors[1], x + dx - sway, -0.30, z + 1.2);
    }
  }
}

// Render any building defined in building/buildings.json at placement (x, z, scale)
function drawBuilding3D(batch, placement, buildingDefs, arenaMode, timeSec) {
  const def = buildingDefs[placement.type];
  if (!def) return;
  const x = placement.x, z = placement.z, s = placement.scale || 1.0;
  const y = getTerrainY(arenaMode, x, z);

  if (placement.type === 'chinese_house' || placement.type === 'chief_hall') {
    batch.push(); batch.translate(x, y, z); batch.scale(s, s, s);
    batch.box(5.6, 0.35, 4.4, def.baseColor, 0, 0.17, 0);
    batch.box(5.0, 2.7, 3.8, def.wallColor, 0, 1.65, 0);
    for (const sx of [-2.45, 2.45]) for (const sz of [-1.85, 1.85]) batch.box(0.28, 2.75, 0.28, def.pillarColor, sx, 1.68, sz);
    batch.box(1.35, 2.0, 0.16, def.doorColor, 0, 1.30, 1.92);
    batch.box(6.4, 0.34, 5.2, def.roofColor, 0, 3.12, 0);
    batch.box(5.2, 0.55, 3.8, def.roofColor, 0, 3.55, 0);
    batch.box(3.8, 0.45, 2.2, '#1e293b', 0, 4.00, 0);
    batch.box(0.32, 0.46, 0.32, def.lanternColor, -1.2, 2.55, 2.15, 0.85);
    batch.box(0.32, 0.46, 0.32, def.lanternColor,  1.2, 2.55, 2.15, 0.85);
    if (def.goldPlaque) batch.box(1.7, 0.48, 0.14, '#f59e0b', 0, 2.65, 2.02, 0.45);
    batch.pop();
  } else if (placement.type === 'paifang') {
    batch.box(0.55, 5.2, 0.55, def.pillarColor, x - 3.6, y + 2.6, z);
    batch.box(0.55, 5.2, 0.55, def.pillarColor, x + 3.6, y + 2.6, z);
    batch.box(9.6, 0.55, 1.1, def.beamColor, x, y + 4.9, z);
    batch.box(10.8, 0.42, 1.8, def.roofColor, x, y + 5.4, z);
    batch.box(2.6, 0.72, 0.22, def.plaqueColor, x, y + 4.3, z, 0.45);
    batch.box(0.38, 0.55, 0.38, '#f97316', x - 3.6, y + 3.9, z - 0.7, 0.9);
    batch.box(0.38, 0.55, 0.38, '#f97316', x + 3.6, y + 3.9, z - 0.7, 0.9);
  } else if (placement.type === 'pavilion') {
    const roof = placement.roofColor || def.roofColor;
    batch.push(); batch.translate(x, y, z);
    batch.box(4.6, 0.24, 4.2, def.baseColor, 0, 0.12, 0);
    for (const sx of [-2.0, 2.0]) for (const sz of [-1.8, 1.8]) batch.box(0.24, 2.7, 0.24, def.pillarColor, sx, 1.48, sz);
    batch.box(5.2, 0.28, 4.8, roof, 0, 2.95, 0);
    batch.box(3.6, 0.38, 3.2, '#451a03', 0, 3.28, 0);
    batch.pop();
  } else if (placement.type === 'furnace') {
    batch.box(1.9, 1.8, 1.9, def.stoneColor, x, y + 0.9, z);
    batch.box(1.2, 0.9 + Math.sin(timeSec * 14) * 0.12, 1.2, def.fireColor, x, y + 1.9, z, 0.98);
    batch.box(0.65, 0.65, 0.65, def.coreColor, x, y + 2.3 + Math.cos(timeSec * 11) * 0.15, z, 1.0);
    batch.box(1.1, 0.65, 0.65, '#334155', x - 2.8, y + 0.35, z + 1.6);
    batch.box(2.0, 1.4, 0.25, '#78350f', x - 2.7, y + 0.7, z - 2.2);
  } else if (placement.type === 'wooden_bridge') {
    batch.box(8.6, 0.28, 4.4, def.deckColor, x, 0.36, z);
    batch.box(8.8, 0.55, 0.22, def.railColor, x, 0.80, z - 2.1);
    batch.box(8.8, 0.55, 0.22, def.railColor, x, 0.80, z + 2.1);
  } else if (placement.type === 'low_fence') {
    for (let fx = x - 7; fx <= x + 7; fx += 2.6) batch.box(0.22, 0.9, 0.22, def.postColor, fx, y + 0.45, z);
    batch.box(15, 0.16, 0.16, def.railColor, x, y + 0.65, z);
  } else if (placement.type === 'waterwheel') {
    batch.push(); batch.translate(x, -0.1, z); batch.rotateX(timeSec * 1.4);
    batch.box(0.5, 3.6, 0.35, def.woodColor, 0, 0, 0);
    batch.box(0.5, 0.35, 3.6, def.woodColor, 0, 0, 0);
    batch.pop();
  } else if (placement.type === 'scarecrow') {
    batch.box(0.24, 2.2, 0.24, def.woodColor, x, y + 1.05, z);
    batch.box(1.6, 0.20, 0.20, def.woodColor, x, y + 1.65, z);
    batch.box(0.55, 0.55, 0.55, def.hatColor, x, y + 2.25, z);
  } else if (placement.type === 'minecart') {
    batch.box(1.8, 0.9, 1.2, def.woodColor, x, y + 0.55, z);
    batch.box(1.4, 0.4, 0.9, def.oreColor, x, y + 1.05, z, 0.65);
  } else if (placement.type === 'north_temple') {
    batch.box(0.85, 4.8, 0.85, def.pillarColor, x - 6.5, y + 2.4, z - 5);
    batch.box(0.85, 4.8, 0.85, def.pillarColor, x + 6.5, y + 2.4, z - 5);
    batch.box(14.8, 0.7, 1.2, def.roofColor, x, y + 5.0, z - 5);
    batch.box(5.4, 0.35, 5.4, def.roofColor, x, y + 0.22, z);
    batch.push(); batch.translate(x, y + 0.45, z); batch.rotateY(timeSec * 1.4);
    batch.box(4.2, 0.14, 0.55, def.runeColors[0], 0, 0, 0, 0.95);
    batch.box(0.55, 0.14, 4.2, def.runeColors[1], 0, 0, 0, 0.95);
    batch.box(1.1, 8.5, 1.1, def.runeColors[2], 0, 4.2, 0, 0.75);
    batch.pop();
  } else if (placement.type === 'tomb_pillar') {
    batch.box(0.95, 3.8, 0.95, def.bodyColor, x, y + 1.9, z);
    batch.box(0.48, 0.48, 0.48, def.flameColor, x, y + 4.05 + Math.sin(timeSec * 5 + x) * 0.08, z, 0.9);
  }
}

window.XX = window.XX || {};
Object.assign(window.XX, { buildWeapon3D, buildHumanoid3D, buildNpc3D, buildMonster3D, drawPlant3D, drawBuilding3D });
})();
