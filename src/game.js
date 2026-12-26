// Modular 3D Xianxia Game Controller (data loaded from Role/, plant/, building/, monster/, place/)
(function () {
const {
  M4, MeshBatch, Renderer3D, ensureAudio, playSfx, toggleAudioState,
  buildHumanoid3D, buildNpc3D, buildMonster3D, drawPlant3D, drawBuilding3D,
  STEP_HEIGHT, VILLAGE_GEOM, getVillageGroundY, getTerrainY, getVillageZoneInfo,
  buildSceneColliders, getSupportY, resolveStaticCollisions3D,
  resolveCeilingCollision3D, resolveCylinderSeparation, drawCollidersDebug3D,
  AcupointViewer3D
} = window.XX;

let DATA = null;
const W = 640, H = 400;
const U2M = 0.04;
const ARENA_SCALE_Z = 0.052;
const GRAVITY = 31.0;

const CAM_MODES = [
  { id: 'iso',  label: '2.5D俯斜', dist: 14.5, pitch: 0.56, fov: 0.72 },
  { id: 'over', label: '低角追身', dist: 9.8,  pitch: 0.34, fov: 0.85 },
  { id: 'wide', label: '广角俯瞰', dist: 21.0, pitch: 0.84, fov: 0.68 }
];

const STATE = {
  tab: 'combat',
  arena: 'village',
  activeChar: 'hero',
  camModeIdx: 0,
  camYaw: 0,
  showColliders: false,
  solarIdx: 0,
  baguaIdx: 0,
  qi: 45,
  stone: 40,
  intel: 20,
  breakItems: 0,
  explored: 1,
  realm: 0,
  dantianElem: 'thunder',
  acupoints: 0,
  openedAcupoints: new Set(),
  completedMeridians: new Set(),
  selectedMeridian: 'ALL',
  selectedAcupointIdx: 0,
  purity: 78,
  purityCap: 90,
  heroRobe: '#2563eb',
  weaponId: 'sword',
  dishaId: 'fire',
  mastery: { sword: 18, blade: 12, spear: 10, fan: 15, fist: 15 },
  walkMode: false,
  mentorJoined: false,
  partnerAffinity: 30,
  child: null,
  achievements: new Set(),
  quest: { wildClears: 0, tombLoot: 0, homeDefended: 0, dantianOpened: false },
  village: {
    talkedChief: false,
    forgedWeapon: false,
    rice: 0,
    herb: 0,
    ore: 0,
    potions: 1,
    boarDefeated: false,
    meditated: false
  },
  selectedRegionId: 'qing',
  logs: []
};

const STUDIO = {
  model: 'hero',
  anim: 'idle',
  yaw: 0.55,
  pitch: 0.28,
  zoom: 4.6,
  autoSpin: true,
  dragging: false,
  lastX: 0,
  lastY: 0,
  time: 0
};

let combatRenderer, studioRenderer, acupointViewer;
let combatBatch, studioBatch;
let fxCanvas, fxCtx, mapCanvas, mapCtx;
let lastVP = M4.identity();
let lastCamPos = [0, 12, 16];
let camSmoothY = 1.05, camExtraDist = 0;
let activeColliders = [];
let villageInteractables = [];

let arenaTime = 0, slowMoTimer = 0, screenShake = 0, flashRed = 0, scorchTimer = 0;
let buildMode = null, homeWave = 0, homeCoreHp = 100, tombPressure = 0, tombLootBag = [];
let enemies = [], particles = [], slashes = [], hazards = [], chests = [], structures = [], floatingTexts = [];
let afterimages = [], projectiles = [];
let afterimageTick = 0;
const keys = {};

let player = {
  x: 320, y: 1340, vx: 0, vy: 0,
  wy: 0, supportY: 0, h: 0, vh: 0,
  fallStartY: 0, landSquash: 0, wasInAir: false,
  jumpCount: 0, jumpSpin: 0, plunging: false,
  facing: Math.PI / 2,
  hp: 120, maxHp: 120, mp: 60, maxMp: 60,
  atkCd: 0, comboStep: 0, comboTimer: 0, hitCombo: 0, hitComboTimer: 0,
  dodgeCd: 0, dodgeTimer: 0, invuln: 0,
  charging: false, chargeTime: 0,
  attackAnim: 0, attackDur: 0.24, lastAttackPose: 'slash_1',
  combatTimer: 0,
  actionPose: null, actionTimer: 0, actionDur: 0.5, workTool: null,
  blocking: false, parryWindow: 0,
  sprinting: false, gliding: false,
  moveTarget: null
};

// Coordinate conversion between logical (x, y) and 3D world meters (wx, wy, wz)
function to3D(x, y, h = 0) {
  if (STATE.arena === 'village') {
    const wx = (x - 320) * U2M;
    const wz = (y - 240) * U2M;
    return [wx, getVillageGroundY(wx, wz) + h, wz];
  }
  return [(x - 320) * U2M, h, (y - 240) * ARENA_SCALE_Z];
}

function from3D(wx, wz) {
  if (STATE.arena === 'village') {
    return [wx / U2M + 320, wz / U2M + 240];
  }
  return [wx / U2M + 320, wz / ARENA_SCALE_Z + 240];
}

function projectTo2D(wx, wy, wz) {
  const p = M4.transformPoint(lastVP, wx, wy, wz);
  if (p[3] <= 0.1) return null;
  return {
    sx: (p[0] * 0.5 + 0.5) * fxCanvas.width,
    sy: (0.5 - p[1] * 0.5) * fxCanvas.height,
    depth: p[3]
  };
}

function refreshColliders() {
  activeColliders = buildSceneColliders(STATE.arena, DATA, {
    villageInteractables,
    chests,
    structures,
    to3D
  });
}

function getWeapon(id = STATE.weaponId) {
  return DATA.weapons.find(w => w.id === id) || DATA.weapons[0];
}

function getSolar() {
  return DATA.cultivation.solarTerms[STATE.solarIdx];
}

function getBagua() {
  return DATA.cultivation.baguaList[STATE.baguaIdx];
}

function getDantianElem() {
  return DATA.cultivation.dantianElems.find(e => e.id === STATE.dantianElem) || DATA.cultivation.dantianElems[0];
}

function getActiveRoleDef() {
  return STATE.activeChar === 'child' ? DATA.roles.child : DATA.roles.hero;
}

function logEvent(msg) {
  STATE.logs.unshift(`[${new Date().toTimeString().slice(3, 8)}] ${msg}`);
  if (STATE.logs.length > 26) STATE.logs.pop();
  const el = document.getElementById('battleLog');
  if (el) el.innerHTML = STATE.logs.map(l => `<div>${l}</div>`).join('');
}

function showToast(title, body, accent = 'amber') {
  const area = document.getElementById('toastArea');
  if (!area) return;
  const styles = {
    amber:   { border: '#f59e0b', title: '#fcd34d' },
    emerald: { border: '#10b981', title: '#6ee7b7' },
    rose:    { border: '#f43f5e', title: '#fda4af' },
    sky:     { border: '#38bdf8', title: '#7dd3fc' }
  }[accent] || { border: '#f59e0b', title: '#fcd34d' };
  const div = document.createElement('div');
  div.className = 'toast-enter rounded-xl px-3 py-2 shadow-2xl text-xs pointer-events-auto';
  div.style.cssText = `background:#0f172a;border:2px solid ${styles.border};color:#f8fafc;box-shadow:0 12px 28px rgba(0,0,0,0.65);`;
  div.innerHTML = `<div style="font-weight:700;color:${styles.title};">${title}</div><div style="color:#cbd5e1;margin-top:2px;line-height:1.4;">${body}</div>`;
  area.appendChild(div);
  setTimeout(() => { div.style.opacity = '0'; div.style.transition = 'opacity 0.35s'; setTimeout(() => div.remove(), 350); }, 3600);
}

function unlockAch(id) {
  if (STATE.achievements.has(id)) return;
  STATE.achievements.add(id);
  const ach = DATA.cultivation.achievements.find(a => a.id === id);
  if (ach) {
    playSfx('chime');
    showToast(`🏆 成就解锁：【${ach.name}】`, `「${ach.quote}」`, 'amber');
    logEvent(`🏆 解锁成就【${ach.name}】`);
  }
  updateAllUI();
}

function spawnText(x, y, text, color = '#ffffff', big = false, h = 1.8) {
  floatingTexts.push({ x, y, h, text, color, big, life: 0.95, maxLife: 0.95 });
}

function spawnParticles(x, y, color, count = 10, spd = 110, h = 0.8) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = spd * (0.35 + Math.random() * 0.85);
    particles.push({
      x, y, h,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      vh: 1.5 + Math.random() * 2.5,
      color, size: 0.14 + Math.random() * 0.16,
      life: 0.35 + Math.random() * 0.35, maxLife: 0.7
    });
  }
}

// ==================== VILLAGE INITIALIZATION ====================
function initVillageWorld() {
  const v = DATA.places.village;
  villageInteractables = v.interactables.map(it => ({
    ...it,
    mx: it.x,
    mz: it.z,
    gathered: false,
    respawn: 0
  }));
}

function spawnVillageMonsters() {
  enemies = [];
  for (const m of DATA.places.village.monsters) {
    const [lx, ly] = from3D(m.x, m.z);
    spawnEnemy(m.kind, lx, ly);
  }
}

function spawnEnemy(kind, x, y) {
  const def = DATA.monsters[kind];
  if (!def) return;
  const [wx, gy, wz] = to3D(x, y, 0);
  enemies.push({
    id: Math.random(),
    kind,
    name: def.name,
    x, y, vx: 0, vy: 0,
    wy: gy,
    facing: Math.PI / 2,
    hp: def.hp, maxHp: def.hp,
    atk: def.atk, spd: def.spd,
    r: def.r,
    colRadius: def.colRadius || 0.55,
    colHeight: def.colHeight || 1.6,
    metalArmor: def.metalArmor,
    armorBroken: false,
    qi: def.qi, stone: def.stone,
    isBoss: !!def.isBoss,
    atkCd: 0.8 + Math.random(),
    windup: 0,
    hitFlash: 0,
    seed: Math.random() * 10
  });
}

// ==================== ARENA SWITCHING ====================
function enterArena(mode) {
  STATE.arena = mode;
  STATE.explored = Math.min(360, STATE.explored + (mode === 'village' ? 0 : 1));
  enemies = []; particles = []; slashes = []; hazards = []; chests = []; structures = []; floatingTexts = [];
  afterimages = []; projectiles = [];
  tombPressure = 0; tombLootBag = []; buildMode = null; homeWave = 0; homeCoreHp = 100;

  player.maxHp = STATE.activeChar === 'child' ? 115 : (120 + STATE.realm * 45);
  player.hp = player.maxHp;
  player.mp = player.maxMp;
  player.vx = 0; player.vy = 0;
  player.vh = 0; player.jumpCount = 0; player.jumpSpin = 0; player.plunging = false;
  player.actionPose = null; player.actionTimer = 0; player.workTool = null;
  player.blocking = false; player.parryWindow = 0; player.charging = false; player.chargeTime = 0;
  player.sprinting = false; player.gliding = false;
  player.combatTimer = mode === 'village' ? 0 : 4.0;
  player.moveTarget = null;
  document.getElementById('arenaOverlay').classList.add('hidden');
  document.getElementById('tombExtractBtn').classList.add('hidden');
  document.getElementById('homeBuildBar').classList.add('hidden');
  document.getElementById('hudExtraBox').classList.add('hidden');
  document.getElementById('interactPromptBtn').classList.add('hidden');
  document.getElementById('villageZoneBox').classList.toggle('hidden', mode !== 'village');

  const place = DATA.places[mode];

  if (mode === 'village') {
    const sp = place.spawn;
    const [lx, ly] = from3D(sp.x, sp.z);
    player.x = lx; player.y = ly;
    player.facing = sp.yaw;
    STATE.camYaw = 0;
    if (!villageInteractables.length) initVillageWorld();
    spawnVillageMonsters();
    document.getElementById('arenaMetaBadge').textContent = '120m×120m 青云新手村';
    logEvent('🏡 踏入青云盆地新手村（已启用3D实体防穿模与高低地形机制）！');
  } else if (mode === 'wild') {
    player.x = 120; player.y = 240; player.facing = 0;
    STATE.camYaw = 0;
    document.getElementById('arenaMetaBadge').textContent = '3D 青州山野 · 实时骨骼战斗';
    spawnEnemy('wolf', 430, 145);
    spawnEnemy('wolf', 475, 250);
    spawnEnemy('wolf', 440, 315);
    spawnEnemy('wild_boss', 540, 225);
    for (const hz of place.hazards || []) hazards.push({ ...hz });
    logEvent('🌲 踏入3D青州山野：按 Space 可轻功跃过矮狼或树桩！');
  } else if (mode === 'tomb') {
    player.x = 95; player.y = 235; player.facing = 0;
    STATE.camYaw = 0;
    document.getElementById('arenaMetaBadge').textContent = `3D 古修残墓（情报 ${STATE.intel}%）`;
    document.getElementById('hudExtraBox').classList.remove('hidden');
    document.getElementById('hudExtraLabel').textContent = '墓穴灵压';
    for (const hz of place.hazards || []) hazards.push({ ...hz });
    for (const ch of place.chests || []) {
      if (!ch.secret || STATE.intel >= 100) chests.push({ ...ch, opened: false });
    }
    for (const m of place.monsters || []) spawnEnemy(m.kind, m.x, m.y);
    logEvent('🪦 进入3D青州古修残墓！石棺为3D实体，可跳上石棺高位制敌！');
  } else if (mode === 'home') {
    player.x = 160; player.y = 235; player.facing = 0;
    STATE.camYaw = 0;
    document.getElementById('arenaMetaBadge').textContent = '3D 凡乡小家园 · 塔防布阵';
    document.getElementById('homeBuildBar').classList.remove('hidden');
    document.getElementById('hudExtraBox').classList.remove('hidden');
    document.getElementById('hudExtraLabel').textContent = '家园灵脉核心';
    for (const s of place.initialStructures || []) {
      structures.push({ ...s, cd: 0 });
    }
    selectBuild('tower');
    logEvent('🏯 返回3D凡乡小家园！塔楼与阵心均有实体碰撞，可借轻功跃顶！');
  }

  // Initialize exact 3D elevation & colliders
  refreshColliders();
  const [pwx, , pwz] = to3D(player.x, player.y, 0);
  const roleDef = getActiveRoleDef();
  player.supportY = getSupportY(pwx, pwz, getTerrainY(mode, pwx, pwz), roleDef.radius, getTerrainY(mode, pwx, pwz), activeColliders);
  player.wy = player.supportY;
  player.h = 0;
  player.fallStartY = player.wy;
  player.landSquash = 0;
  player.wasInAir = false;
  camSmoothY = player.wy + 1.05;
  camExtraDist = 0;

  document.querySelectorAll('.arena-btn').forEach(btn => {
    const active = btn.id === `mode-${mode}`;
    btn.className = active
      ? 'arena-btn px-2 py-1 rounded-md font-semibold bg-[var(--primary)] text-[var(--primary-foreground)]'
      : 'arena-btn px-2 py-1 rounded-md font-semibold bg-[var(--content)] border border-[var(--border)] text-[var(--foreground)]';
  });
  updateAllUI();
}

// ==================== VILLAGE INTERACTIONS & QUEST LOOP ====================
function getNearestVillageInteractable() {
  if (STATE.arena !== 'village') return null;
  const [px, , pz] = to3D(player.x, player.y, 0);
  let best = null, bestD = 3.9;
  for (const it of villageInteractables) {
    if (it.gathered) continue;
    const d = Math.hypot(it.mx - px, it.mz - pz);
    if (d < bestD) { bestD = d; best = it; }
  }
  return best;
}

function playPlayerAction(pose, dur = 0.55, tool = null) {
  player.actionPose = pose;
  player.actionTimer = dur;
  player.actionDur = dur;
  player.workTool = tool;
}

function toggleWalkMode() {
  STATE.walkMode = !STATE.walkMode;
  const btn = document.getElementById('walkToggleBtn');
  if (btn) btn.textContent = STATE.walkMode ? '🚶 步态：慢步 [Alt]' : '🏃 步态：奔跑 [Alt]';
  spawnText(player.x, player.y, STATE.walkMode ? '🚶 切换日常慢步' : '🏃 切换疾风奔跑', '#bae6fd', false, player.wy + 1.8);
}

function triggerBlockStart() {
  ensureAudio();
  if (player.hp <= 0) return;
  if (!player.blocking) {
    player.blocking = true;
    player.parryWindow = 0.28; // Timely press triggers 完美弹反!
    player.combatTimer = 5.5;
    player.charging = false;
    player.chargeTime = 0;
    playSfx('slash');
    spawnParticles(player.x, player.y, '#38bdf8', 5, 60, player.wy + 1.0);
  }
}

function triggerBlockEnd() {
  player.blocking = false;
}

function triggerChargedAttack() {
  ensureAudio();
  if (player.hp <= 0 || player.atkCd > 0) return;
  triggerAttack(true);
}

function triggerInteract() {
  ensureAudio();
  if (STATE.arena !== 'village') {
    showToast('提示', '交互与采集 [F] 适用于「🏡 新手村」的NPC、灵谷、草药、铁矿与传送阵。', 'sky');
    return;
  }
  const it = getNearestVillageInteractable();
  if (!it) {
    showToast('附近无可交互目标', '靠近古树村长、药师、老铁匠、打坐蒲团或发光采集点后再按 [F]，也可点右侧「🧭 引导寻路」。', 'sky');
    return;
  }

  // Face the interactable target naturally
  const [itLx, itLy] = from3D(it.mx, it.mz);
  if (Math.hypot(itLx - player.x, itLy - player.y) > 4) {
    player.facing = Math.atan2(itLy - player.y, itLx - player.x);
  }

  if (it.kind === 'npc' && it.role === 'chief') {
    playPlayerAction('salute_talk', 0.72);
    playSfx('chime');
    if (!STATE.village.talkedChief) {
      STATE.village.talkedChief = true;
      STATE.stone += 15;
      STATE.qi += 20;
      unlockAch('a1');
      showToast('👴 村长 · 主线接取', '「少年，村西稻田与西北迷雾林妖气躁动，东北矿山有灵铁。先去采点灵谷/草药、找铁匠锻一把趁手兵器，再除掉森林深处的狂暴野猪王！」（获赠15灵石+20灵气）', 'amber');
      logEvent('👴 与古树下村长对话：解锁新手村主线与【1.开路】！');
    } else if (!STATE.village.boarDefeated) {
      showToast('👴 村长指引', '「西南稻田采灵谷，药师处炼丹，东北矿山挖铁矿给铁匠升级武器，再去西北迷雾林深处讨伐狂暴野猪王！」', 'sky');
    } else {
      showToast('👴 村长赞许', '「干得好！北山石阶已畅通无阻，前往最北端破旧道观的仙门传送阵，开启青州历练吧！」', 'emerald');
    }
  } else if (it.kind === 'cushion') {
    playPlayerAction('meditate', 1.65);
    playSfx('chime');
    STATE.village.meditated = true;
    player.hp = player.maxHp;
    player.mp = player.maxMp;
    STATE.qi += 18;
    spawnParticles(player.x, player.y, '#38bdf8', 14, 75, player.wy + 0.6);
    spawnText(player.x, player.y, '打坐吐纳 +18灵气', '#38bdf8', true);
    showToast('🧘 小屋打坐吐纳', '气血与丹田灵力已完全恢复，并汲取了 +18 点天地灵气！', 'sky');
  } else if (it.kind === 'npc' && it.role === 'herbalist') {
    playPlayerAction('salute_talk', 0.68);
    if (STATE.village.rice >= 1 || STATE.village.herb >= 1) {
      playSfx('chime');
      if (STATE.village.herb >= 1) STATE.village.herb -= 1;
      else STATE.village.rice -= 1;
      STATE.village.potions += 2;
      STATE.qi += 15;
      showToast('🌿 药师炼丹成功', '消耗 1 份草药/灵谷，炼成【回血丹 ×2】（战斗中按 H 键回血），并领悟 +15 灵气！', 'emerald');
      logEvent('🌿 药师摊位炼成回血丹 ×2！');
    } else {
      showToast('🌿 药师摊位', '「给我带 1 份西南稻田的【发光灵谷】或森林里的【灵雾草药】，我帮你炼制回血丹！」', 'sky');
    }
  } else if (it.kind === 'npc' && it.role === 'smith') {
    if (!STATE.village.forgedWeapon) {
      if (STATE.village.ore >= 2) {
        playPlayerAction('work_swing', 0.65, 'hammer');
        playSfx('crit');
        STATE.village.ore -= 2;
        STATE.village.forgedWeapon = true;
        STATE.mastery[STATE.weaponId] = Math.min(90, STATE.mastery[STATE.weaponId] + 15);
        spawnParticles(player.x, player.y, '#fbbf24', 16, 120, player.wy + 1.0);
        showToast('🔨 铁匠铺 · 武器淬火升级！', `消耗 2 份铁矿，老铁匠将【${getWeapon().name}】淬炼至精良，熟练度 +15、伤害永久 +25%！`, 'amber');
        logEvent('🔨 老铁匠锻造武器成功：全兵器伤害 +25%！');
      } else {
        playPlayerAction('salute_talk', 0.65);
        showToast('🔨 老铁匠', `「去东北露天矿山挖 2 块【露天铁矿】给我（当前 ${STATE.village.ore}/2），我免费帮你锻造第一把修仙精兵！」`, 'amber');
      }
    } else {
      playPlayerAction('work_swing', 0.62, 'hammer');
      playSfx('slash');
      STATE.mastery[STATE.weaponId] = Math.min(90, STATE.mastery[STATE.weaponId] + 4);
      spawnParticles(player.x, player.y, '#f59e0b', 10, 95, player.wy + 1.0);
      showToast('🔨 铁匠磨锋', '老铁匠与你挥锤淬火，当前兵器熟练度 +4！', 'sky');
    }
  } else if (it.kind === 'portal') {
    playPlayerAction('push_interact', 0.50);
    playSfx('chime');
    if (STATE.village.boarDefeated) {
      showToast('🌀 北山仙门传送阵启动！', '你踏过新手村试炼，正传送前往「🌲 青州山野」开启更广阔的修仙世界！', 'emerald');
      logEvent('🌀 通过北山破旧道观传送阵，离开新手村进入青州山野！');
      setTimeout(() => enterArena('wild'), 500);
    } else {
      showToast('🌀 北山仙门传送阵（未完全激活）', '建议先讨伐西北迷雾森林的「狂暴野猪王」后再离村；也可直接点上方「🌲 青州山野」随时出发。', 'amber');
    }
  } else if (it.kind === 'rice' || it.kind === 'herb' || it.kind === 'ore') {
    playSfx('chime');
    it.gathered = true;
    it.respawn = 24;
    if (it.kind === 'rice') {
      playPlayerAction('gather', 0.56);
      STATE.village.rice++; STATE.qi += 8;
      spawnText(player.x, player.y, '🌾 采集灵谷 +1', '#fde047', true);
      logEvent(`🌾 采集了西南梯田的【发光灵谷】（背包 ${STATE.village.rice}）`);
    } else if (it.kind === 'herb') {
      playPlayerAction('gather', 0.56);
      STATE.village.herb++; STATE.qi += 12;
      spawnText(player.x, player.y, '🌿 采集灵草 +1', '#4ade80', true);
      logEvent(`🌿 采集了迷雾森林的【灵雾草药】（背包 ${STATE.village.herb}）`);
    } else {
      playPlayerAction('work_swing', 0.58, 'pickaxe');
      STATE.village.ore++; STATE.stone += 8;
      spawnParticles(player.x, player.y, '#38bdf8', 12, 100, player.wy + 0.8);
      spawnText(player.x, player.y, '⛏️ 挥镐采矿 +1', '#4EE2EC', true);
      logEvent(`⛏️ 在东北露天矿山开采【铁矿石】（背包 ${STATE.village.ore}）`);
      refreshColliders(); // Ore block vanishes when mined!
    }
  }
  updateAllUI();
}

function useHealPotion() {
  if (STATE.village.potions <= 0) {
    showToast('无回血丹', '去新手村药师摊位用灵谷或草药炼制回血丹！', 'rose');
    return;
  }
  STATE.village.potions--;
  player.hp = Math.min(player.maxHp, player.hp + 60);
  playPlayerAction('consume_pill', 0.65);
  playSfx('chime');
  spawnParticles(player.x, player.y, '#4ade80', 14, 100, player.wy + 0.8);
  spawnText(player.x, player.y, '💊 服丹 +60 气血', '#4ade80', true, player.wy + 2.0);
  updateAllUI();
}

function guideToVillageObjective() {
  if (STATE.arena !== 'village') enterArena('village');
  let target = null, label = '';
  if (!STATE.village.talkedChief) {
    target = { mx: 0, mz: 5.5 }; label = '古树广场 · 村长';
  } else if (!STATE.village.forgedWeapon && STATE.village.ore < 2) {
    const o = villageInteractables.find(i => i.kind === 'ore' && !i.gathered);
    target = o ? { mx: o.mx, mz: o.mz + 1.8 } : { mx: 29, mz: -8 }; label = '东北露天矿山 · 挖铁矿';
  } else if (!STATE.village.forgedWeapon) {
    target = { mx: 22.5, mz: 19.5 }; label = '东南铁匠铺 · 锻造升级兵器';
  } else if (!STATE.village.boarDefeated) {
    target = { mx: -38, mz: -36 }; label = '西北迷雾森林 · 狂暴野猪王';
  } else {
    target = { mx: 0, mz: -42.5 }; label = '北山破旧道观 · 仙门传送阵';
  }
  const [lx, ly] = from3D(target.mx, target.mz);
  player.moveTarget = { x: lx, y: ly };
  showToast('🧭 自动寻路已开启', `正前往：【${label}】（途中遇到墙体/树木会自动阻挡，按 WASD 或 Space 可轻功越障）`, 'sky');
}

// ==================== COMBAT & JUMPING ACTIONS ====================
function triggerJump() {
  ensureAudio();
  if (player.hp <= 0) return;
  if (player.actionPose === 'meditate') { player.actionTimer = 0; player.actionPose = null; }
  if (player.jumpCount < 2) {
    const isDouble = player.jumpCount === 1;
    player.vh = isDouble ? 11.4 : 11.8;
    player.jumpCount++;
    player.plunging = false;
    if (isDouble) {
      player.jumpSpin = 0.36;
      const [px, , pz] = to3D(player.x, player.y, 0);
      spawnParticles(player.x, player.y, '#38bdf8', 14, 125, player.wy);
      spawnText(player.x, player.y, '踏云二段跳!', '#7dd3fc', true, player.wy + 1.8);
      if (player.vx || player.vy) {
        player.vx += Math.cos(player.facing) * 75;
        player.vy += Math.sin(player.facing) * 75;
      }
      void px; void pz;
    } else {
      spawnParticles(player.x, player.y, '#e2e8f0', 8, 85, player.wy + 0.1);
    }
    playSfx('jump');
  }
}

function spawnQiWave(dmgBase) {
  const elem = getDantianElem();
  const spd = 340;
  projectiles.push({
    x: player.x + Math.cos(player.facing) * 24,
    y: player.y + Math.sin(player.facing) * 24,
    h: player.wy + 1.05,
    vx: Math.cos(player.facing) * spd,
    vy: Math.sin(player.facing) * spd,
    dmg: Math.round(dmgBase * 1.1),
    r: 28,
    color: elem.color || '#38bdf8',
    life: 0.95,
    maxLife: 0.95,
    hitIds: new Set()
  });
  spawnParticles(player.x, player.y, elem.color || '#38bdf8', 16, 150, player.wy + 1.05);
  spawnText(player.x, player.y, '🌊 推掌·太极气功波!', elem.color || '#38bdf8', true, player.wy + 2.1);
}

function triggerAttack(isCharged = false) {
  ensureAudio();
  if (player.hp <= 0 || player.atkCd > 0) return;
  player.combatTimer = 5.5;
  player.blocking = false;
  if (player.actionTimer > 0) { player.actionTimer = 0; player.actionPose = null; player.workTool = null; }

  if (player.h > 0.45 && !player.plunging) {
    player.plunging = true;
    player.vh = -21.5;
    player.attackAnim = 0.25;
    player.attackDur = 0.25;
    player.lastAttackPose = 'plunge';
    playSfx('slash');
    spawnText(player.x, player.y, '凌空下劈!', '#facc15', true, player.wy + 1.8);
    return;
  }

  const w = getWeapon();
  const mastery = STATE.mastery[w.id] || 10;
  const stageMult = mastery >= 90 ? 1.55 : mastery >= 60 ? 1.32 : mastery >= 30 ? 1.15 : 1.0;
  const forgeMult = STATE.village.forgedWeapon ? 1.25 : 1.0;
  const childMult = STATE.activeChar === 'child' ? 1.12 : 1.0;
  const baguaAtk = getBagua().atk / 80;

  player.atkCd = isCharged ? w.cd * 1.35 : w.cd;
  player.comboStep = (player.comboStep % 3) + 1;
  player.comboTimer = 1.15;

  const isFist = w.id === 'fist';
  const dmgBase = w.dmg * stageMult * forgeMult * childMult * baguaAtk * (isCharged ? 2.05 : (player.comboStep === 3 ? 1.45 : 1.0));

  // Choose distinct 3-hit martial poses & charged skills
  if (isFist && isCharged) {
    // Unarmed charged palm push -> Qi Wave projectile (推掌发气功波!)
    player.attackDur = 0.44;
    player.attackAnim = 0.44;
    player.lastAttackPose = 'cast_seal_push';
    playSfx('thunder');
    screenShake = Math.max(screenShake, 6);
    spawnQiWave(dmgBase);
    gainMastery(w.id, 1.4);
    return;
  } else if (isFist) {
    player.attackDur = player.comboStep === 3 ? 0.30 : 0.22;
    player.attackAnim = player.attackDur;
    player.lastAttackPose = `fist_${player.comboStep}`;
    if (player.comboStep === 3) {
      spawnText(player.x, player.y, '🦵 旋风鞭腿!', '#38bdf8', false, player.wy + 1.9);
    }
  } else if (isCharged) {
    // Heavy charged lunge cleave (蓄力前冲重斩!)
    player.attackDur = 0.36;
    player.attackAnim = 0.36;
    player.lastAttackPose = 'heavy_slash';
    player.vx = Math.cos(player.facing) * 260;
    player.vy = Math.sin(player.facing) * 260;
    spawnText(player.x, player.y, '⚡ 蓄力前冲斩!', '#facc15', true, player.wy + 2.0);
  } else {
    // 3-hit melee sequence: 横斩 -> 斜挑 -> 下劈
    player.attackDur = player.comboStep === 3 ? 0.28 : 0.23;
    player.attackAnim = player.attackDur;
    player.lastAttackPose = `slash_${player.comboStep}`;
  }

  const range = isCharged ? w.range * 1.38 : w.range;
  const arc = isCharged ? Math.PI * 1.65 : w.arc;

  slashes.push({
    x: player.x, y: player.y, h: player.wy + 0.85,
    angle: player.facing,
    range, arc,
    color: isCharged ? '#facc15' : w.color,
    life: isCharged ? 0.26 : 0.20, maxLife: isCharged ? 0.26 : 0.20
  });
  playSfx(isCharged ? 'crit' : 'slash');

  let hitAny = false;
  for (const e of enemies) {
    const dx = e.x - player.x, dy = e.y - player.y;
    const dist = Math.hypot(dx, dy);
    const heightDiff = Math.abs((e.wy || 0) - player.wy);
    if (dist <= range + e.r && heightDiff <= 2.4) {
      const ang = Math.atan2(dy, dx);
      let diff = Math.abs(ang - player.facing);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff <= arc * 0.55 || dist < 34) {
        hitAny = true;
        const crit = Math.random() < (STATE.activeChar === 'child' ? 0.28 : 0.16);
        let finalDmg = Math.round(dmgBase * (crit ? 1.65 : 1.0));
        if (e.metalArmor && !e.armorBroken) finalDmg = Math.round(finalDmg * 0.55);
        damageEnemy(e, finalDmg, crit, Math.cos(ang) * w.kb, Math.sin(ang) * w.kb);
      }
    }
  }
  if (hitAny) {
    gainMastery(w.id, isCharged ? 1.8 : 0.9);
    player.mp = Math.min(player.maxMp, player.mp + 4);
    screenShake = Math.max(screenShake, isCharged ? 8 : 3.5);
  }
}

function gainMastery(wid, amt) {
  const mult = STATE.mentorJoined ? 1.35 : 1.0;
  const cur = STATE.mastery[wid];
  if (cur >= 90) return;
  const next = Math.min(90, +(cur + amt * mult).toFixed(1));
  STATE.mastery[wid] = next;
  if (cur < 90 && next >= 90) {
    showToast('⚡ 触及天道90上限！', `【${getWeapon(wid).name}】熟练度已达 90/90！天道忌满，前往丹田面板尝试破限。`, 'amber');
  }
}

function triggerDodge() {
  ensureAudio();
  if (player.hp <= 0 || player.dodgeCd > 0) return;
  player.dodgeCd = 0.72;
  player.dodgeTimer = 0.24;
  player.invuln = 0.36;
  player.blocking = false;
  if (player.actionPose === 'meditate') { player.actionTimer = 0; player.actionPose = null; }
  const spd = STATE.activeChar === 'child' ? 460 : 395;
  player.vx = Math.cos(player.facing) * spd;
  player.vy = Math.sin(player.facing) * spd;
  afterimages.push({ x: player.x, y: player.y, wy: player.wy, facing: player.facing, pose: 'dodge', life: 0.30, maxLife: 0.30 });
  spawnParticles(player.x, player.y, '#38bdf8', 12, 105, player.wy + 0.6);

  const perfect = enemies.some(e => e.windup > 0 && Math.hypot(e.x - player.x, e.y - player.y) < 115);
  if (perfect) {
    slowMoTimer = 1.1;
    player.mp = Math.min(player.maxMp, player.mp + 18);
    playSfx('dodge');
    spawnText(player.x, player.y, '灵瞬·残影凝滞!', '#38bdf8', true, player.wy + 2.2);
    logEvent('⚡ 触发【灵瞬】完美闪避！时间缓流 +18 灵力');
  } else {
    playSfx('slash');
  }
}

function triggerTiangang() {
  ensureAudio();
  if (player.hp <= 0) return;
  if (player.mp < 24) { showToast('灵力不足', '天罡绝学需消耗 24 点丹田灵力。', 'rose'); return; }
  player.mp -= 24;
  player.combatTimer = 5.5;
  playPlayerAction('cast_sword_art', 0.48);
  const elem = getDantianElem();
  const solar = getSolar();
  const bonus = solar.bonusElem === elem.id ? solar.mult : 1.0;
  const dmg = Math.round((56 + STATE.realm * 22 + STATE.acupoints * 0.14) * bonus);
  playSfx('thunder');
  screenShake = 11;
  slashes.push({ x: player.x, y: player.y, h: player.wy + 0.9, angle: 0, range: 135, arc: Math.PI * 2, color: elem.color, life: 0.34, maxLife: 0.34 });
  spawnParticles(player.x, player.y, elem.color, 26, 210, player.wy + 1.0);
  spawnText(player.x, player.y, `${elem.skill}${bonus > 1 ? ' [节气增幅!]' : ''}`, elem.color, true, player.wy + 2.3);

  for (const e of [...enemies]) {
    if (Math.hypot(e.x - player.x, e.y - player.y) <= 145) {
      damageEnemy(e, dmg, bonus > 1, (e.x - player.x) * 2.1, (e.y - player.y) * 2.1);
    }
  }
  if (elem.id === 'fire') checkGasExplosion(player.x, player.y, 140);
  if (elem.id === 'thunder') checkWaterChain(player.x, player.y, 145, dmg);
  if (elem.id === 'wood') {
    player.hp = Math.min(player.maxHp, player.hp + 34);
    spawnText(player.x, player.y, '+34 回春', '#4ade80', false, player.wy + 2.6);
  }
}

function triggerDisha() {
  ensureAudio();
  if (player.hp <= 0) return;
  const sp = DATA.cultivation.dishaSpells.find(s => s.id === STATE.dishaId);
  if (!sp) return;
  if (player.mp < sp.mp) { showToast('灵力不足', `${sp.name} 需 ${sp.mp} 点灵力。`, 'rose'); return; }
  player.mp -= sp.mp;
  player.combatTimer = 5.5;
  playPlayerAction('cast_seal_push', 0.48);
  const tx = player.x + Math.cos(player.facing) * 92;
  const ty = player.y + Math.sin(player.facing) * 92;

  if (sp.id === 'fire') {
    playSfx('explode');
    spawnParticles(tx, ty, '#fb923c', 18, 130, player.wy + 0.7);
    const boom = checkGasExplosion(tx, ty, 82);
    for (const e of [...enemies]) {
      if (Math.hypot(e.x - tx, e.y - ty) < 76) damageEnemy(e, 28, false, 0, 0);
    }
    if (!boom) spawnText(tx, ty, '🔥 离火焚地', '#fb923c', false, player.wy + 1.8);
  } else if (sp.id === 'water') {
    playSfx('chime');
    hazards.push({ type: 'water', x: tx, y: ty, r: 48, ttl: 16 });
    spawnParticles(tx, ty, '#22d3ee', 14, 80, player.wy + 0.4);
    spawnText(tx, ty, '💧 润地导电区', '#22d3ee', false, player.wy + 1.6);
  } else if (sp.id === 'acid') {
    playSfx('hit');
    spawnParticles(tx, ty, '#4ade80', 18, 120, player.wy + 0.7);
    let broke = 0;
    for (const e of [...enemies]) {
      if (Math.hypot(e.x - tx, e.y - ty) < 88) {
        if (e.metalArmor && !e.armorBroken) { e.armorBroken = true; broke++; }
        damageEnemy(e, 22, false, 0, 0);
      }
    }
    spawnText(tx, ty, broke > 0 ? '🧪 氧化破甲成功!' : '🧪 毒酸腐蚀', '#4ade80', broke > 0, player.wy + 1.8);
    if (broke > 0) logEvent('🧪 理化生反应：毒酸氧化青铜甲，破甲 -45% 防御！');
  } else if (sp.id === 'thunder') {
    playSfx('thunder');
    const bonus = getSolar().bonusElem === 'thunder' ? getSolar().mult : 1.0;
    const base = Math.round(34 * bonus);
    spawnParticles(tx, ty, '#60a5fa', 16, 150, player.wy + 1.0);
    const chained = checkWaterChain(tx, ty, 92, base);
    if (!chained) {
      for (const e of [...enemies]) {
        if (Math.hypot(e.x - tx, e.y - ty) < 78) damageEnemy(e, base, false, 0, 0);
      }
      spawnText(tx, ty, '⚡ 掌心雷', '#60a5fa', false, player.wy + 1.8);
    }
  }
}

function checkGasExplosion(x, y, rad) {
  let triggered = false;
  for (let i = hazards.length - 1; i >= 0; i--) {
    const hz = hazards[i];
    if (hz.type === 'gas' && Math.hypot(hz.x - x, hz.y - y) <= rad + hz.r) {
      triggered = true;
      hazards.splice(i, 1);
      playSfx('explode');
      screenShake = 14;
      spawnParticles(hz.x, hz.y, '#f97316', 32, 240, 1.0);
      spawnText(hz.x, hz.y, '💥 沼气化学爆燃!', '#fb923c', true, 2.2);
      logEvent('🔥 理化生反应：火诀引爆古墓沼气(CH₄)，造成大范围爆燃清场！');
      for (const e of [...enemies]) {
        if (Math.hypot(e.x - hz.x, e.y - hz.y) <= hz.r + 72) damageEnemy(e, 98, true, (e.x - hz.x) * 3, (e.y - hz.y) * 3);
      }
    }
  }
  return triggered;
}

function checkWaterChain(x, y, rad, baseDmg) {
  const pool = hazards.find(h => h.type === 'water' && Math.hypot(h.x - x, h.y - y) <= rad + h.r);
  if (!pool) return false;
  const dmg = Math.round(baseDmg * 2.2);
  screenShake = 10;
  spawnParticles(pool.x, pool.y, '#38bdf8', 26, 200, 0.8);
  spawnText(pool.x, pool.y, `⚡ 2.2×导电连锁 ${dmg}!`, '#38bdf8', true, 2.1);
  logEvent(`⚡ 物理导电连锁：雷诀命中水洼，触发 2.2× 群体连锁伤害(${dmg})！`);
  for (const e of [...enemies]) {
    if (Math.hypot(e.x - pool.x, e.y - pool.y) <= pool.r + 90) damageEnemy(e, dmg, true, 0, 0);
  }
  return true;
}

function damageEnemy(e, dmg, isCrit, kbx, kby) {
  e.hp -= dmg;
  e.hitFlash = 0.16;
  e.vx += kbx;
  e.vy += kby;
  player.hitCombo++;
  player.hitComboTimer = 2.6;
  playSfx(isCrit ? 'crit' : 'hit');
  spawnParticles(e.x, e.y, isCrit ? '#facc15' : '#f87171', isCrit ? 12 : 6, 130, (e.wy || 0) + 0.9);
  spawnText(e.x, e.y, isCrit ? `暴击 ${dmg}!` : `${dmg}`, isCrit ? '#facc15' : '#ffffff', isCrit, (e.wy || 0) + 1.8);

  if (e.hp <= 0) {
    const idx = enemies.indexOf(e);
    if (idx >= 0) enemies.splice(idx, 1);
    STATE.qi += e.qi;
    STATE.stone += e.stone;
    if (STATE.activeChar === 'child' && STATE.child) {
      STATE.child.exp += e.isBoss ? 40 : 18;
      STATE.child.loot += e.isBoss ? 2 : 1;
    }
    spawnParticles(e.x, e.y, '#fbbf24', 20, 170, (e.wy || 0) + 0.8);
    logEvent(`⚔️ 斩杀【${e.name}】，得 ${e.qi} 灵气、${e.stone} 灵石`);

    if (e.kind === 'boar_boss') {
      STATE.village.boarDefeated = true;
      STATE.breakItems++;
      playSfx('chime');
      showToast('🐗 讨伐狂暴野猪王成功！', '西北迷雾森林危机解除！获赠【破限残痕 ×1】，北山仙门传送阵已完全激活！', 'amber');
      logEvent('🐗 斩杀新手村首领【狂暴野猪王】，北山仙门已开启！');
    } else if (e.isBoss && STATE.arena === 'wild') {
      STATE.quest.wildClears++;
      STATE.intel = Math.min(100, STATE.intel + 20);
      unlockAch('a1');
      showToast('🎉 青州山野大捷！', '斩杀山魈妖将，截获【古墓残图情报 +20%】！', 'emerald');
    } else if (e.isBoss && STATE.arena === 'tomb') {
      tombLootBag.push({ name: '古修破限残痕', type: 'break' });
      document.getElementById('tombExtractBtn').classList.remove('hidden');
      showToast('👑 斩杀千年古修尸王！', '掉落【破限残痕】，快点击右上角「摸金撤离」带走战利品！', 'amber');
    }
    updateAllUI();
  }
}

function handlePlayerDeath() {
  const ov = document.getElementById('arenaOverlay');
  ov.classList.remove('hidden');
  const actions = document.getElementById('overlayActions');
  if (STATE.activeChar === 'hero' && !STATE.child) {
    unlockAch('h_return');
    document.getElementById('overlayTitle').textContent = '身陨道消 · 【反哺天地】';
    document.getElementById('overlayDesc').textContent = '此身无道侣无子嗣，一身修为化作灵雨反哺青州天地……（已解锁隐藏成就【反哺天地】）';
    actions.innerHTML = `<button onclick="enterArena(STATE.arena)" class="px-3 py-1.5 rounded-lg bg-amber-500 text-black font-bold text-xs">重聚魂魄再战</button>`;
  } else {
    document.getElementById('overlayTitle').textContent = '重伤退阵';
    document.getElementById('overlayDesc').textContent = STATE.arena === 'tomb' ? '墓穴灵压反噬，未撤离宝物遗落墓中。' : '暂退休整，调整兵器与理化生法则后再战！';
    actions.innerHTML = `<button onclick="enterArena(STATE.arena)" class="px-3 py-1.5 rounded-lg bg-sky-500 text-white font-bold text-xs">重整旗鼓</button>`;
  }
}

// ==================== HOMESTEAD & TOMB HELPERS ====================
function selectBuild(type) {
  buildMode = type;
  document.querySelectorAll('.bld-btn').forEach(b => b.classList.remove('ring-2', 'ring-amber-300'));
  const el = document.getElementById(type ? `bld-${type}` : 'bld-none');
  if (el) el.classList.add('ring-2', 'ring-amber-300');
}

function startHomeWave() {
  if (STATE.arena !== 'home') return;
  homeWave++;
  playSfx('thunder');
  logEvent(`🔥 家园保卫战 · 第 ${homeWave} 波山野妖潮来袭！`);
  const count = 2 + homeWave * 2;
  for (let i = 0; i < count; i++) {
    spawnEnemy(i % 3 === 0 ? 'bronze' : 'wolf', 590 + Math.random() * 35, 85 + Math.random() * 265);
  }
}

function extractTomb() {
  if (STATE.arena !== 'tomb') return;
  let breaks = 0, stones = 0, qis = 0;
  for (const item of tombLootBag) {
    if (item.type === 'break') breaks++;
    else if (item.type === 'stone') stones += item.val;
    else qis += item.val;
  }
  STATE.breakItems += breaks;
  STATE.stone += stones;
  STATE.qi += qis;
  STATE.quest.tombLoot += tombLootBag.length;
  playSfx('chime');
  showToast('💰 摸金撤离成功！', `安全带回：破限残痕 ×${breaks}、灵石 +${stones}、灵气 +${qis}！`, 'amber');
  logEvent(`💰 古墓撤离成功：破限残痕 +${breaks}，灵石 +${stones}`);
  enterArena('village');
}

// ==================== MAIN SIMULATION TICK (WITH 3D COLLISION & ELEVATION) ====================
function updateArena(rawDt) {
  if (STATE.tab !== 'combat') return;
  arenaTime += rawDt;
  if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - rawDt);
  if (screenShake > 0) screenShake = Math.max(0, screenShake - rawDt * 24);
  if (flashRed > 0) flashRed = Math.max(0, flashRed - rawDt * 2.5);
  if (scorchTimer > 0) scorchTimer = Math.max(0, scorchTimer - rawDt);
  const dt = slowMoTimer > 0 ? rawDt * 0.34 : rawDt;

  if (keys['q']) STATE.camYaw -= rawDt * 1.45;
  if (keys['e']) STATE.camYaw += rawDt * 1.45;

  if (STATE.arena === 'village') {
    let anyRespawn = false;
    for (const it of villageInteractables) {
      if (it.gathered && it.respawn > 0) {
        it.respawn -= rawDt;
        if (it.respawn <= 0) { it.gathered = false; if (it.kind === 'ore') anyRespawn = true; }
      }
    }
    if (anyRespawn) refreshColliders();
  }

  if (player.hp > 0) {
    player.atkCd = Math.max(0, player.atkCd - rawDt);
    player.dodgeCd = Math.max(0, player.dodgeCd - rawDt);
    player.dodgeTimer = Math.max(0, player.dodgeTimer - rawDt);
    player.invuln = Math.max(0, player.invuln - rawDt);
    player.attackAnim = Math.max(0, player.attackAnim - rawDt);
    player.jumpSpin = Math.max(0, player.jumpSpin - rawDt);
    player.combatTimer = Math.max(0, player.combatTimer - rawDt);
    player.parryWindow = Math.max(0, player.parryWindow - rawDt);
    if (player.actionTimer > 0) {
      player.actionTimer = Math.max(0, player.actionTimer - rawDt);
      if (player.actionTimer <= 0) { player.actionPose = null; player.workTool = null; }
    }
    player.mp = Math.min(player.maxMp, player.mp + rawDt * (getBagua().spi / 14));
    if (player.comboTimer > 0) { player.comboTimer -= rawDt; if (player.comboTimer <= 0) player.comboStep = 0; }
    if (player.hitComboTimer > 0) { player.hitComboTimer -= rawDt; if (player.hitComboTimer <= 0) player.hitCombo = 0; }

    // Input direction aligned with current camera yaw
    let ix = 0, iy = 0;
    if (keys['w'] || keys['arrowup']) iy -= 1;
    if (keys['s'] || keys['arrowdown']) iy += 1;
    if (keys['a'] || keys['arrowleft']) ix -= 1;
    if (keys['d'] || keys['arrowright']) ix += 1;

    if (ix || iy) {
      const cy = Math.cos(STATE.camYaw), sy = Math.sin(STATE.camYaw);
      const rx = ix * cy - iy * sy;
      const ry = ix * sy + iy * cy;
      ix = rx; iy = ry;
      player.moveTarget = null;
      if (player.actionPose === 'meditate') { player.actionTimer = 0; player.actionPose = null; }
    } else if (player.moveTarget) {
      const dx = player.moveTarget.x - player.x, dy = player.moveTarget.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d > 10) { ix = dx / d; iy = dy / d; }
      else player.moveTarget = null;
    }

    // Sprint (hold Shift while moving, drains MP), Walk (STATE.walkMode), or Guard slow-step
    const movingInput = !!(ix || iy);
    player.sprinting = !!(keys['shift'] && movingInput && player.dodgeTimer <= 0 && !player.blocking && player.mp > 2.5);
    if (player.sprinting) {
      player.mp = Math.max(0, player.mp - rawDt * 7.5);
      if (Math.random() < 0.35) spawnParticles(player.x, player.y, '#7dd3fc', 1, 55, player.wy + 0.3);
    }

    let spdMult = 1.0;
    if (player.blocking) spdMult = 0.38;
    else if (player.charging) spdMult = 0.42;
    else if (player.sprinting) spdMult = 1.46;
    else if (STATE.walkMode) spdMult = 0.52;

    const baseSpd = (STATE.arena === 'village' ? 195 : 172) * (STATE.activeChar === 'child' ? 1.18 : 1.0) * (getBagua().spd / 80) * spdMult;
    if (player.dodgeTimer <= 0) {
      if (movingInput) {
        const len = Math.hypot(ix, iy) || 1;
        player.vx = (ix / len) * baseSpd;
        player.vy = (iy / len) * baseSpd;
        player.facing = Math.atan2(iy, ix);
      } else {
        player.vx *= 0.72;
        player.vy *= 0.72;
      }
    }

    // Spawn translucent 3D afterimage ghosts during flash-step dodge or wind-sprint
    afterimageTick -= rawDt;
    if ((player.dodgeTimer > 0 && afterimageTick <= 0) || (player.sprinting && afterimageTick <= -0.09)) {
      afterimageTick = 0.055;
      afterimages.push({
        x: player.x, y: player.y, wy: player.wy, facing: player.facing,
        pose: player.dodgeTimer > 0 ? 'dodge' : 'sprint',
        life: player.dodgeTimer > 0 ? 0.28 : 0.18,
        maxLife: player.dodgeTimer > 0 ? 0.28 : 0.18
      });
    }

    // 1) Candidate horizontal displacement -> world meters
    const roleDef = getActiveRoleDef();
    const pRadius = roleDef.radius;
    const pHeight = roleDef.height;

    let candX = player.x + player.vx * rawDt;
    let candY = player.y + player.vy * rawDt;

    if (STATE.arena === 'village') {
      const b = DATA.places.village.bounds;
      const [minLX, minLY] = from3D(b.minX, b.minZ);
      const [maxLX, maxLY] = from3D(b.maxX, b.maxZ);
      candX = Math.max(minLX, Math.min(maxLX, candX));
      candY = Math.max(minLY, Math.min(maxLY, candY));
    } else {
      candX = Math.max(26, Math.min(W - 26, candX));
      candY = Math.max(60, Math.min(H - 22, candY));
    }

    let [pwx, , pwz] = to3D(candX, candY, 0);

    // 2) Static 3D AABB collision resolution (houses, trunks, pillars, fences, coffins, furnaces...)
    const colRes = resolveStaticCollisions3D(pwx, pwz, player.wy, pRadius, pHeight, activeColliders);
    pwx = colRes.wx;
    pwz = colRes.wz;
    if (colRes.hitWall && player.moveTarget && !ix && !iy) {
      // Gently let slide happen; only cancel if blocked head-on with negligible movement
    }

    // 3) Dynamic 3D Cylinder Separation vs Village NPCs (NPCs are solid, never clip!)
    if (STATE.arena === 'village') {
      for (const it of villageInteractables) {
        if (it.kind !== 'npc') continue;
        const npcDef = DATA.roles.npcs[it.role];
        const ny = getTerrainY('village', it.mx, it.mz);
        const sep = resolveCylinderSeparation(
          pwx, pwz, player.wy, pRadius, pHeight,
          it.mx, it.mz, ny, npcDef.radius, npcDef.height,
          1.0
        );
        if (sep) { pwx = sep.ax; pwz = sep.az; }
      }
    }

    // 4) Compute 3D walkable support surface (terrain OR top of solid roof/fence/coffin/ore)
    const baseTerrainY = getTerrainY(STATE.arena, pwx, pwz);
    const supportY = getSupportY(pwx, pwz, player.wy, pRadius, baseTerrainY, activeColliders);
    player.supportY = supportY;
    player.landSquash = Math.max(0, player.landSquash - rawDt * 4.2);

    // 5) Vertical height, ledge drop-off, Qinggong gliding & tiered landing impact (高度与下落距离表达!)
    player.gliding = false;
    if (player.wy > supportY + 0.02 || player.vh !== 0) {
      if (!player.wasInAir) {
        player.wasInAir = true;
        player.fallStartY = player.wy;
      }
      if (player.wy > player.fallStartY) player.fallStartY = player.wy;

      // Qinggong Air Glide (轻功滑翔): hold Space while descending in mid-air
      if (keys[' '] && (player.wy - supportY) > 0.45 && player.vh < 0 && !player.plunging) {
        player.gliding = true;
        player.vh = Math.max(player.vh - GRAVITY * 0.25 * rawDt, -3.1);
        player.fallStartY = Math.min(player.fallStartY, player.wy + 1.2); // Gentle cushioned descent
        if (Math.random() < 0.45) spawnParticles(player.x, player.y, '#bae6fd', 1, 50, player.wy + 0.05);
      } else {
        player.vh -= GRAVITY * rawDt;
      }
      player.wy += player.vh * rawDt;

      // Ceiling collision (Paifang lintel / Pavilion roof / Balcony underside)
      const ceil = resolveCeilingCollision3D(pwx, pwz, player.wy, player.vh, pRadius, pHeight, activeColliders);
      player.wy = ceil.footY;
      player.vh = ceil.vh;

      if (player.wy <= supportY) {
        const wasPlunging = player.plunging;
        const dropDist = Math.max(0, player.fallStartY - supportY);
        const landingImpact = Math.abs(player.vh);
        player.wy = supportY;
        player.vh = 0;
        player.jumpCount = 0;
        player.jumpSpin = 0;
        player.plunging = false;
        player.gliding = false;
        player.wasInAir = false;
        player.fallStartY = supportY;

        const landedInRiver = STATE.arena === 'village' &&
          pwx > VILLAGE_GEOM.riverMinX && pwx < VILLAGE_GEOM.riverMaxX &&
          supportY <= VILLAGE_GEOM.riverBedY + 0.1;

        if (wasPlunging) {
          const w = getWeapon();
          const dmg = Math.round(w.dmg * 2.15 * (STATE.village.forgedWeapon ? 1.25 : 1.0));
          screenShake = 11;
          player.landSquash = 0.95;
          playSfx('explode');
          slashes.push({ x: player.x, y: player.y, h: player.wy + 0.4, angle: 0, range: 112, arc: Math.PI * 2, color: '#facc15', life: 0.30, maxLife: 0.30 });
          spawnParticles(player.x, player.y, '#facc15', 22, 185, player.wy + 0.5);
          for (const e of [...enemies]) {
            if (Math.hypot(e.x - player.x, e.y - player.y) <= 118) {
              const a = Math.atan2(e.y - player.y, e.x - player.x);
              damageEnemy(e, dmg, true, Math.cos(a) * 230, Math.sin(a) * 230);
            }
          }
          gainMastery(w.id, 1.5);
        } else if (landedInRiver && (dropDist >= 0.6 || landingImpact > 5)) {
          player.landSquash = Math.min(1.0, 0.3 + dropDist * 0.15);
          playSfx('hit');
          spawnParticles(player.x, player.y, '#7dd3fc', 18, 130, VILLAGE_GEOM.riverWaterY + 0.15);
          spawnText(player.x, player.y, dropDist >= 1.4 ? `💦 跃入溪流 (-${dropDist.toFixed(1)}m)` : '💦 踏水溅花', '#38bdf8', dropDist >= 2.0, player.wy + 1.8);
        } else if (dropDist >= 4.5) {
          // High cliff / mountain / tall roof drop!
          player.landSquash = 1.0;
          screenShake = Math.max(screenShake, 9);
          playSfx('explode');
          slashes.push({ x: player.x, y: player.y, h: player.wy + 0.18, angle: 0, range: 74, arc: Math.PI * 2, color: '#e2e8f0', life: 0.28, maxLife: 0.28 });
          spawnParticles(player.x, player.y, '#e2e8f0', 20, 165, player.wy + 0.2);
          spawnText(player.x, player.y, `🌪️ 高空轻功落地 (-${dropDist.toFixed(1)}m)`, '#fde047', true, player.wy + 2.0);
        } else if (dropDist >= 1.8) {
          // 1-floor balcony / roof / mid-stairs drop!
          player.landSquash = Math.min(0.9, 0.45 + dropDist * 0.10);
          screenShake = Math.max(screenShake, 4.5);
          playSfx('hit');
          slashes.push({ x: player.x, y: player.y, h: player.wy + 0.14, angle: 0, range: 46, arc: Math.PI * 2, color: '#cbd5e1', life: 0.22, maxLife: 0.22 });
          spawnParticles(player.x, player.y, '#cbd5e1', 12, 115, player.wy + 0.15);
          spawnText(player.x, player.y, `⬇️ 跃落 -${dropDist.toFixed(1)}m`, '#f8fafc', true, player.wy + 1.8);
        } else if (landingImpact > 7 || dropDist >= 0.8) {
          player.landSquash = 0.35;
          spawnParticles(player.x, player.y, '#cbd5e1', 7, 75, player.wy + 0.1);
        }
      }
    } else {
      // Grounded: step up stairs/curbs (<= STEP_HEIGHT) or step gently down small stairs (<= 0.62m)
      player.wasInAir = false;
      player.fallStartY = player.wy;
      if (supportY >= player.wy) {
        if (supportY - player.wy <= STEP_HEIGHT) player.wy = supportY;
      } else {
        if (player.wy - supportY <= 0.62) {
          player.wy = supportY;
        } else {
          // Stepped off a 1-floor balcony / roof / cliff edge: enter smooth free-fall!
          player.wasInAir = true;
          player.fallStartY = player.wy;
          player.vh = -1.2;
        }
      }
      // Subtle wading ripples when walking inside the river
      if (STATE.arena === 'village' && pwx > VILLAGE_GEOM.riverMinX && pwx < VILLAGE_GEOM.riverMaxX &&
          player.wy <= VILLAGE_GEOM.riverBedY + 0.15 && Math.hypot(player.vx, player.vy) > 30 && Math.random() < 0.28) {
        spawnParticles(player.x, player.y, '#bae6fd', 2, 42, VILLAGE_GEOM.riverWaterY + 0.08);
      }
    }

    player.h = Math.max(0, player.wy - player.supportY);
    const [nlx, nly] = from3D(pwx, pwz);
    player.x = nlx;
    player.y = nly;

    if (player.charging) {
      player.chargeTime += rawDt;
      if (Math.random() < 0.32) spawnParticles(player.x, player.y, '#facc15', 1, 45, player.wy + 1.0);
      if (player.chargeTime > 1.05) { player.charging = false; player.chargeTime = 0; triggerAttack(true); }
    }
  }

  // Update 3D Dodge/Sprint Afterimages
  for (let i = afterimages.length - 1; i >= 0; i--) {
    afterimages[i].life -= rawDt;
    if (afterimages[i].life <= 0) afterimages.splice(i, 1);
  }

  // Update Qi Wave Projectiles (太极气功波)
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= dt;
    if (Math.random() < 0.55) spawnParticles(pr.x, pr.y, pr.color, 1, 40, pr.h);
    for (const e of [...enemies]) {
      if (pr.hitIds.has(e.id)) continue;
      if (Math.hypot(e.x - pr.x, e.y - pr.y) <= pr.r + e.r) {
        pr.hitIds.add(e.id);
        const ang = Math.atan2(pr.vy, pr.vx);
        damageEnemy(e, pr.dmg, true, Math.cos(ang) * 210, Math.sin(ang) * 210);
        spawnParticles(e.x, e.y, pr.color, 10, 120, (e.wy || 0) + 1.0);
      }
    }
    if (pr.life <= 0) projectiles.splice(i, 1);
  }

  // Hazards
  for (let i = hazards.length - 1; i >= 0; i--) {
    hazards[i].ttl -= dt;
    if (hazards[i].ttl <= 0) hazards.splice(i, 1);
  }

  // Tomb Pressure & Coffins (solid AABB, interact when near OR standing on top!)
  if (STATE.arena === 'tomb') {
    tombPressure = Math.min(100, tombPressure + rawDt * (STATE.intel >= 60 ? 1.5 : 2.5));
    if (tombPressure >= 100 && player.hp > 0) player.hp -= rawDt * 9;
    for (const ch of chests) {
      if (!ch.opened && Math.hypot(ch.x - player.x, ch.y - player.y) < 50) {
        ch.opened = true;
        playPlayerAction('push_interact', 0.50);
        playSfx('chime');
        if (ch.secret) {
          tombLootBag.push({ name: '逆天改命·破限残痕', type: 'break' });
          spawnText(ch.x, ch.y, '🌟 真图密室·破限残痕!', '#facc15', true, 2.0);
        } else {
          tombLootBag.push({ name: '古修灵石匣', type: 'stone', val: 25 });
          tombLootBag.push({ name: '古丹灵气', type: 'qi', val: 30 });
          spawnText(ch.x, ch.y, '📦 获得古墓重宝!', '#fbbf24', true, 2.0);
        }
        document.getElementById('tombExtractBtn').classList.remove('hidden');
        logEvent(`📦 开启【${ch.label}】，当前战利品 ${tombLootBag.length} 件！`);
      }
    }
  }

  // Homestead Tower Defense
  if (STATE.arena === 'home') {
    for (const b of structures) {
      b.cd -= dt;
      if (b.type === 'herb' && b.cd <= 0) {
        b.cd = 4.5; STATE.qi += 4;
        spawnText(b.x, b.y, '+4 灵气', '#4ade80', false, 1.5);
      } else if ((b.type === 'tower' || b.type === 'thunder') && b.cd <= 0) {
        const tgt = enemies.find(e => Math.hypot(e.x - b.x, e.y - b.y) < (b.type === 'thunder' ? 195 : 165));
        if (tgt) {
          b.cd = b.type === 'thunder' ? 1.35 : 0.88;
          damageEnemy(tgt, b.type === 'thunder' ? 28 : 16, false, 0, 0);
          slashes.push({ x: tgt.x, y: tgt.y, h: (tgt.wy || 0) + 1.0, angle: 0, range: 26, arc: Math.PI * 2, color: b.type === 'thunder' ? '#38bdf8' : '#fbbf24', life: 0.14, maxLife: 0.14 });
        }
      }
    }
    if (homeWave > 0 && enemies.length === 0 && homeCoreHp > 0) {
      STATE.quest.homeDefended++;
      STATE.stone += 20; STATE.qi += 25;
      homeWave = 0;
      playSfx('chime');
      showToast('🏯 家园守卫成功！', '击退山野妖潮，灵脉丰收 +20灵石、+25灵气！', 'emerald');
      updateAllUI();
    }
  }

  // Update Enemies with 3D Static Collision + Elevation + Cylinder Separation
  const roleDef = getActiveRoleDef();
  let [pwx, , pwz] = to3D(player.x, player.y, 0);

  for (const e of [...enemies]) {
    e.hitFlash = Math.max(0, e.hitFlash - rawDt);
    e.atkCd = Math.max(0, e.atkCd - dt);

    const core = DATA.places.home.core;
    const tx = STATE.arena === 'home' ? core.x : player.x;
    const ty = STATE.arena === 'home' ? core.y : player.y;
    const dx = tx - e.x, dy = ty - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    const aggroRange = STATE.arena === 'village' ? (e.isBoss ? 340 : 250) : 9999;

    if (dist < aggroRange) {
      e.facing = Math.atan2(dy, dx);
    }

    if (e.windup > 0) {
      e.windup -= dt;
      if (e.windup <= 0) {
        if (STATE.arena === 'home' && dist < 56) {
          homeCoreHp = Math.max(0, homeCoreHp - e.atk);
          screenShake = 6;
          if (homeCoreHp <= 0) handlePlayerDeath();
        } else if (dist < e.r + 36 && player.invuln <= 0 && player.hp > 0 && (player.wy - (e.wy || 0)) < e.colHeight + 0.35) {
          const rawDmg = Math.max(3, Math.round(e.atk * (82 / getBagua().def)));
          if (player.parryWindow > 0) {
            // Perfect Parry (完美弹反)!
            player.parryWindow = 0;
            slowMoTimer = 0.75;
            screenShake = 7;
            player.mp = Math.min(player.maxMp, player.mp + 16);
            playSfx('crit');
            slashes.push({ x: player.x, y: player.y, h: player.wy + 1.0, angle: 0, range: 64, arc: Math.PI * 2, color: '#facc15', life: 0.24, maxLife: 0.24 });
            spawnParticles(player.x, player.y, '#facc15', 18, 165, player.wy + 1.05);
            spawnText(player.x, player.y, '🛡️ 完美弹反!', '#facc15', true, player.wy + 2.2);
            const kbAng = Math.atan2(e.y - player.y, e.x - player.x);
            damageEnemy(e, Math.round(24 + STATE.realm * 10), true, Math.cos(kbAng) * 240, Math.sin(kbAng) * 240);
            logEvent('🛡️ 触发【完美弹反】！无伤震退妖兽并回复 +16 灵力！');
          } else if (player.blocking) {
            // Guard Block (横刀护胸格挡 -70% 伤害)!
            const blkDmg = Math.max(1, Math.round(rawDmg * 0.30));
            player.hp = Math.max(0, player.hp - blkDmg);
            screenShake = 3.5;
            playSfx('slash');
            spawnParticles(player.x, player.y, '#bae6fd', 12, 110, player.wy + 1.0);
            spawnText(player.x, player.y, `🛡️ 格挡 -${blkDmg}`, '#7dd3fc', false, player.wy + 1.9);
            if (player.hp <= 0) handlePlayerDeath();
          } else {
            player.hp = Math.max(0, player.hp - rawDmg);
            flashRed = 0.7;
            screenShake = 6;
            playSfx('hit');
            spawnText(player.x, player.y, `-${rawDmg}`, '#f87171', true, player.wy + 1.8);
            if (player.hp <= 0) handlePlayerDeath();
          }
        }
        e.atkCd = e.isBoss ? 1.35 : 1.55;
      }
    } else if (dist < aggroRange && dist > e.r + 22) {
      e.vx += ((dx / dist) * e.spd - e.vx) * Math.min(1, dt * 6);
      e.vy += ((dy / dist) * e.spd - e.vy) * Math.min(1, dt * 6);
    } else if (dist < aggroRange && e.atkCd <= 0) {
      e.windup = e.isBoss ? 0.56 : 0.42;
      e.vx *= 0.2; e.vy *= 0.2;
    } else {
      e.vx *= 0.85; e.vy *= 0.85;
    }

    let ex = e.x + e.vx * dt;
    let ey = e.y + e.vy * dt;
    e.vx *= 0.86; e.vy *= 0.86;

    if (STATE.arena === 'village') {
      const b = DATA.places.village.bounds;
      const [minLX, minLY] = from3D(b.minX, b.minZ);
      const [maxLX, maxLY] = from3D(b.maxX, b.maxZ);
      ex = Math.max(minLX, Math.min(maxLX, ex));
      ey = Math.max(minLY, Math.min(maxLY, ey));
    } else {
      if (ex < 24 || ex > W - 24) {
        if (Math.hypot(e.vx, e.vy) > 95) damageEnemy(e, 14, false, 0, 0);
        ex = Math.max(24, Math.min(W - 24, ex));
      }
      ey = Math.max(60, Math.min(H - 22, ey));
    }

    // Resolve monster vs static 3D buildings/trees/coffins
    let [ewx, , ewz] = to3D(ex, ey, 0);
    const eBaseY = getTerrainY(STATE.arena, ewx, ewz);
    const eCol = resolveStaticCollisions3D(ewx, ewz, e.wy ?? eBaseY, e.colRadius, e.colHeight, activeColliders);
    ewx = eCol.wx;
    ewz = eCol.wz;
    e.wy = getSupportY(ewx, ewz, e.wy ?? eBaseY, e.colRadius, getTerrainY(STATE.arena, ewx, ewz), activeColliders);

    // Resolve Player <-> Monster 3D Cylinder Separation (allows jumping cleanly OVER shorter monsters!)
    if (player.hp > 0 && player.dodgeTimer <= 0) {
      const sep = resolveCylinderSeparation(
        pwx, pwz, player.wy, roleDef.radius, roleDef.height,
        ewx, ewz, e.wy, e.colRadius, e.colHeight,
        0.42
      );
      if (sep) {
        pwx = sep.ax; pwz = sep.az;
        ewx = sep.bx; ewz = sep.bz;
        // Re-clamp player & monster against static colliders so separation never pushes into a wall
        const pFix = resolveStaticCollisions3D(pwx, pwz, player.wy, roleDef.radius, roleDef.height, activeColliders);
        pwx = pFix.wx; pwz = pFix.wz;
        const eFix = resolveStaticCollisions3D(ewx, ewz, e.wy, e.colRadius, e.colHeight, activeColliders);
        ewx = eFix.wx; ewz = eFix.wz;
        const [plx, ply] = from3D(pwx, pwz);
        player.x = plx; player.y = ply;
      }
    }

    const [elx, ely] = from3D(ewx, ewz);
    e.x = elx; e.y = ely;
  }

  // Monster <-> Monster separation so mobs never stack inside each other
  for (let i = 0; i < enemies.length; i++) {
    for (let j = i + 1; j < enemies.length; j++) {
      const a = enemies[i], b = enemies[j];
      const [ax, , az] = to3D(a.x, a.y, 0);
      const [bx, , bz] = to3D(b.x, b.y, 0);
      const sep = resolveCylinderSeparation(ax, az, a.wy || 0, a.colRadius, a.colHeight, bx, bz, b.wy || 0, b.colRadius, b.colHeight, 0.5);
      if (sep) {
        const [alx, aly] = from3D(sep.ax, sep.az);
        const [blx, bly] = from3D(sep.bx, sep.bz);
        a.x = alx; a.y = aly;
        b.x = blx; b.y = bly;
      }
    }
  }

  // Particles & FX
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * rawDt; p.y += p.vy * rawDt;
    p.h = Math.max(0.05, p.h + p.vh * rawDt);
    p.vh -= 8.5 * rawDt;
    p.life -= rawDt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = slashes.length - 1; i >= 0; i--) {
    slashes[i].life -= rawDt;
    if (slashes[i].life <= 0) slashes.splice(i, 1);
  }
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    floatingTexts[i].life -= rawDt;
    floatingTexts[i].h += rawDt * 1.15;
    if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
  }

  // HUD Updates
  document.getElementById('hudHpText').textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
  document.getElementById('hudHpBar').style.width = `${Math.max(0, player.hp / player.maxHp * 100)}%`;
  document.getElementById('hudMpText').textContent = `${Math.floor(player.mp)}/${player.maxMp}`;
  document.getElementById('hudMpBar').style.width = `${Math.max(0, player.mp / player.maxMp * 100)}%`;

  if (STATE.arena === 'village') {
    const zName = getVillageZoneInfo(pwx, pwz);
    const groundY = getTerrainY('village', pwx, pwz);
    let heightTag = '';
    if (player.h > 0.35) heightTag = ` · 离地${player.h.toFixed(1)}m`;
    else if (player.supportY > groundY + 0.35) heightTag = ' · 二楼/登高';
    document.getElementById('villageZoneName').textContent = `${zName} (海拔:${player.wy >= 0 ? '+' : ''}${player.wy.toFixed(1)}m${heightTag})`;
    document.getElementById('villageBagText').textContent = `灵谷:${STATE.village.rice} 草药:${STATE.village.herb} 铁矿:${STATE.village.ore} 丹药:${STATE.village.potions}`;
    const near = getNearestVillageInteractable();
    const pBtn = document.getElementById('interactPromptBtn');
    if (near) {
      pBtn.classList.remove('hidden');
      const verb = near.kind === 'npc' ? '对话' : near.kind === 'cushion' ? '打坐回血' : near.kind === 'portal' ? '传送离村' : '采集';
      pBtn.textContent = `[F] ${verb} · ${near.label}`;
    } else {
      pBtn.classList.add('hidden');
    }
  } else if (STATE.arena === 'tomb') {
    document.getElementById('hudExtraVal').textContent = `${Math.floor(tombPressure)}%`;
    document.getElementById('hudExtraBar').style.width = `${tombPressure}%`;
  } else if (STATE.arena === 'home') {
    document.getElementById('hudExtraVal').textContent = `${Math.ceil(homeCoreHp)}/100`;
    document.getElementById('hudExtraBar').style.width = `${homeCoreHp}%`;
  }

  const cBox = document.getElementById('comboBox');
  if (player.hitCombo >= 2) {
    cBox.classList.remove('hidden');
    document.getElementById('comboNum').textContent = `${player.hitCombo} HIT`;
    document.getElementById('comboSub').textContent = slowMoTimer > 0 ? '灵瞬缓流！' : (player.h > 0.2 ? '凌空连斩' : `${getWeapon().name}连斩`);
  } else {
    cBox.classList.add('hidden');
  }
}

// ==================== 3D SCENE RENDERER (READS FROM place/*.json + building/ + plant/) ====================
function renderVillageEnvironment3D(batch) {
  const v = DATA.places.village;

  // 1. Split East & West Base Ground around the CARVED OPEN West River (x: -20 .. -14) — ZERO burying!
  // East Village Base Ground (x: -14 .. +62, top EXACTLY at y = 0.00m)
  batch.box(76, 1.4, 124, '#7ea46d', 24, -0.70, 0);
  // North & South River End Caps (z < -46 and z > 46, top at y = 0.00m)
  batch.box(6.2, 1.4, 16, '#7ea46d', -17, -0.70, -54);
  batch.box(6.2, 1.4, 16, '#7ea46d', -17, -0.70,  54);
  // Central Plaza Turf & Paved Village Stone Roads (thin top at y = 0.015m — zero sinking!)
  batch.box(29, 0.03, 52, '#8cb37a', 1, 0.00, 19);
  batch.box(6.0, 0.03, 56, '#cbb997', 0, 0.012, 21);
  batch.box(29, 0.03, 4.2, '#cbb997', 1.5, 0.012, 18);
  batch.box(12, 0.03, 4.0, '#cbb997', -7.5, 0.012, -8);

  // 2. CLEARLY VISIBLE Carved West River (X: -20 .. -14, Z: -46 .. +46)
  // Dark pebble riverbed (top at exact y = -0.85m matching VILLAGE_GEOM.riverBedY!)
  batch.box(6.2, 0.40, 92, '#3b4e43', -17, -1.05, 0);
  // Carved stone river embankments lining BOTH banks (clearly defines river channel!)
  batch.box(0.55, 1.05, 92, '#64748b', -13.95, -0.48, 0);
  batch.box(0.55, 1.05, 92, '#64748b', -20.05, -0.48, 0);
  // Bank stone coping lip along East & West river edges
  batch.box(0.75, 0.10, 92, '#94a3b8', -13.90, 0.03, 0);
  batch.box(0.75, 0.10, 92, '#94a3b8', -20.10, 0.03, 0);
  // Vibrant Turquoise-Blue Flowing River Surface (y = -0.28m, clearly 0.28m below the banks!)
  const waterWave = Math.sin(arenaTime * 2.6) * 0.025;
  batch.box(5.7, 0.14, 91.6, '#0284c7', -17, VILLAGE_GEOM.riverWaterY - 0.05 + waterWave, 0, 0.28);
  // Animated whitewater flow streaks drifting southward along the river
  for (let i = 0; i < 18; i++) {
    const flowZ = -42 + ((i * 5.2 + arenaTime * 3.8) % 86);
    const laneX = -18.8 + (i % 3) * 1.8 + Math.sin(arenaTime * 2 + i) * 0.15;
    batch.box(0.32, 0.03, 2.6, '#e0f2fe', laneX, VILLAGE_GEOM.riverWaterY + 0.035 + waterWave, flowZ, 0.85);
  }
  // Smooth wet riverbed boulders & riverbank reeds
  for (const [rx, rz] of [[-18.6, 32], [-15.3, 12], [-18.5, 4], [-15.6, -18], [-18.2, -30]]) {
    batch.sphere(0.45, 0.28, 0.42, '#475569', rx, -0.70, rz, 0, 7, 4);
  }

  // 3. Zone 3: SW Rice Terraces (x: -62 .. -20, z: +4 .. +62, EXACT flat top y = -0.32m!)
  batch.box(42, 1.1, 58, '#668f52', -41, -0.87, 33);
  // Connecting bank strip at West side near South Bridge (z: 2..4)
  batch.box(42, 1.1, 4, '#7ea46d', -41, -0.55, 2.5);

  // 4. Zone 4: NW Misty Forest — TWO EXACT 1:1 Flat Plateaus (0.80m & 1.60m) + Smooth Ramps
  batch.box(42, 1.6, 24.5, '#3f5f46', -41, 0.00, -10.2); // top = 0.00 + 0.80 = +0.80m!
  batch.box(42, 2.4, 38.0, '#314c38', -41, 0.40, -43.5); // top = 0.40 + 1.20 = +1.60m!
  batch.box(14, 0.04, 14, '#594233', -40, 1.61, -38);    // Boss clearing dirt circle at exact 1.60m!

  // 5. Zone 2: SE Blacksmith Yard — EXACT 1:1 Flat Terrace (+0.40m) with West Ramp
  batch.box(44, 0.80, 56, '#9c8669', 39.8, 0.00, 32); // top = +0.40m!
  batch.push(); batch.translate(16.9, 0.16, 20); batch.rotateZ(0.22);
  batch.box(1.9, 0.14, 16, '#b09878', 0, 0, 0); batch.pop();

  // 6. Zone 5: NE Open-Pit Mine — 3 EXACT 1:1 Stepped Terraces (+1.0m, +2.0m, +3.0m) + High Cliff
  batch.box(44, 1.4, 15.0, '#7d7568', 39.8, 0.30, -5.5);  // top = +1.00m!
  batch.box(44, 2.4, 12.0, '#686157', 39.8, 0.80, -19.0); // top = +2.00m!
  batch.box(44, 3.4, 32.0, '#544f48', 39.8, 1.30, -41.0); // top = +3.00m!
  batch.box(12, 6.4, 12.0, '#44403c', 48.0, 6.00, -34.0); // High cliff backdrop

  // 7. NEW 1-Floor Village Wooden Staircase & Viewing Balcony (观景阁二楼平台, +2.60m)
  const bal = VILLAGE_GEOM.balcony;
  const bCx = (bal.deckMinX + bal.deckMaxX) * 0.5;
  const bCz = (bal.deckMinZ + bal.deckMaxZ) * 0.5;
  const bW = bal.deckMaxX - bal.deckMinX;
  const bD = bal.deckMaxZ - bal.deckMinZ;
  // 4 Round Timber Support Columns + Stone Bases (open walkthrough underneath!)
  for (const px of [bal.deckMinX + 0.35, bal.deckMaxX - 0.35]) {
    for (const pz of [bal.deckMinZ + 0.35, bal.deckMaxZ - 0.35]) {
      batch.cylinder(0.24, 0.28, 0.24, '#64748b', px, 0.12, pz, 0, 8);
      batch.cylinder(0.17, 0.19, bal.deckY - 0.24, '#5c3114', px, (bal.deckY - 0.24) * 0.5 + 0.12, pz, 0, 8);
    }
  }
  // Elevated 1st-Floor Wooden Balcony Deck (top EXACTLY at y = +2.60m!)
  batch.box(bW, 0.26, bD, '#92400e', bCx, bal.deckY - 0.13, bCz);
  for (let px = bal.deckMinX + 0.4; px < bal.deckMaxX; px += 0.65) {
    batch.box(0.08, 0.02, bD - 0.1, '#5c3114', px, bal.deckY + 0.005, bCz);
  }
  // North & South Wooden Guardrails (West edge open for jumping down toward river!)
  for (const rz of [bal.deckMinZ + 0.12, bal.deckMaxZ - 0.12]) {
    batch.box(bW, 0.11, 0.14, '#78350f', bCx, bal.deckY + 0.88, rz);
    batch.box(bW, 0.07, 0.10, '#6b3410', bCx, bal.deckY + 0.46, rz);
    for (let px = bal.deckMinX + 0.35; px <= bal.deckMaxX - 0.2; px += 1.55) {
      batch.cylinder(0.075, 0.085, 0.90, '#78350f', px, bal.deckY + 0.45, rz, 0, 7);
    }
  }
  // Hanging Lanterns marking the 1-floor Balcony
  batch.sphere(0.20, 0.24, 0.20, '#f97316', bal.deckMinX + 0.35, bal.deckY + 1.15, bal.deckMinZ + 0.12, 0.9, 8, 5);
  batch.sphere(0.20, 0.24, 0.20, '#f97316', bal.deckMinX + 0.35, bal.deckY + 1.15, bal.deckMaxZ - 0.12, 0.9, 8, 5);
  // 8 Crisp Wooden Stair Steps climbing from Ground (0.0m) -> 1st Floor (+2.60m)
  const bStepW = (bal.stairMaxX - bal.stairMinX) / bal.steps;
  const bStepH = bal.deckY / bal.steps;
  const stCz = (bal.stairMinZ + bal.stairMaxZ) * 0.5;
  const stD = bal.stairMaxZ - bal.stairMinZ;
  for (let i = 0; i < bal.steps; i++) {
    const sx = bal.stairMaxX - (i + 0.5) * bStepW;
    const topY = (i + 1) * bStepH;
    // Dark riser + warm light oak tread + crisp front edge highlight so EVERY step pops clearly!
    batch.box(bStepW, topY - 0.06, stD, '#5c3114', sx, (topY - 0.06) * 0.5, stCz);
    batch.box(bStepW + 0.04, 0.08, stD + 0.06, i % 2 === 0 ? '#b45309' : '#9a3412', sx, topY - 0.04, stCz);
    batch.box(0.06, 0.04, stD + 0.08, '#fde68a', sx + bStepW * 0.48, topY - 0.01, stCz, 0.15);
  }
  // Angled Wooden Staircase Handrails on both sides of the 1-floor stairs
  for (const sSide of [bal.stairMinZ - 0.08, bal.stairMaxZ + 0.08]) {
    batch.cylinder(0.07, 0.08, 0.95, '#78350f', bal.stairMaxX, 0.48, sSide, 0, 6);
    batch.cylinder(0.07, 0.08, 0.95, '#78350f', bal.stairMinX, bal.deckY + 0.46, sSide, 0, 6);
    batch.push();
    batch.translate((bal.stairMinX + bal.stairMaxX) * 0.5, bal.deckY * 0.5 + 0.88, sSide);
    batch.rotateZ(-Math.atan2(bal.deckY, bal.stairMaxX - bal.stairMinX));
    batch.box(Math.hypot(bal.deckY, bal.stairMaxX - bal.stairMinX) + 0.2, 0.10, 0.12, '#78350f', 0, 0, 0);
    batch.pop();
  }

  // 8. Zone 6: Crisp North Mountain Stone Stairs (EXACT 16 steps × 0.55m = +8.80m) + Stone Balustrades & Lanterns
  const ns = VILLAGE_GEOM.northStairs;
  const stWidth = ns.maxX - ns.minX;
  for (let i = 0; i < ns.steps; i++) {
    const zCenter = ns.startZ - (i + 0.5) * ns.stepDepth;
    const topY = (i + 1) * ns.stepH;
    // Solid dark carved stone riser body
    batch.box(stWidth, topY - 0.09, ns.stepDepth, '#475569', 0, (topY - 0.09) * 0.5, zCenter);
    // Contrasting lighter carved stone tread slab on top
    batch.box(stWidth + 0.06, 0.10, ns.stepDepth + 0.06, i % 2 === 0 ? '#cbd5e1' : '#94a3b8', 0, topY - 0.05, zCenter);
    // Crisp bright front nosing strip so every single stair step is unmistakably clear!
    batch.box(stWidth + 0.08, 0.05, 0.14, '#f1f5f9', 0, topY - 0.02, zCenter + ns.stepDepth * 0.48, 0.12);
    // Left & right carved stone parapet side walls (护栏)
    for (const sideX of [ns.minX - 0.24, ns.maxX + 0.24]) {
      const wallH = topY + 0.72;
      batch.box(0.48, wallH, ns.stepDepth + 0.04, '#64748b', sideX, wallH * 0.5, zCenter);
      batch.box(0.56, 0.12, ns.stepDepth + 0.08, '#cbd5e1', sideX, wallH + 0.04, zCenter);
      // Glowing carved stone lantern posts every 4 steps
      if (i % 4 === 0 || i === ns.steps - 1) {
        batch.cylinder(0.18, 0.22, 0.48, '#94a3b8', sideX, wallH + 0.34, zCenter, 0, 6);
        batch.sphere(0.18, 0.20, 0.18, '#fbbf24', sideX, wallH + 0.68, zCenter, 0.92, 7, 5);
        batch.cylinder(0.04, 0.32, 0.18, '#334155', sideX, wallH + 0.92, zCenter, 0, 6);
      }
    }
  }
  // North Mountain Summit Platform (EXACT flat top = +8.80m matching step 16!)
  const sumW = ns.summitMaxX - ns.summitMinX;
  const sumD = ns.summitMaxZ - ns.summitMinZ;
  const sumCz = (ns.summitMinZ + ns.summitMaxZ) * 0.5;
  batch.box(sumW, ns.summitY, sumD, '#5d6b62', 0, ns.summitY * 0.5, sumCz);
  batch.box(sumW - 0.6, 0.12, sumD - 0.6, '#94a3b8', 0, ns.summitY - 0.04, sumCz); // summit flagstone top

  // Distant Floating Immortal Peak Silhouette (conical rocky peaks + floating isle)
  batch.cylinder(1.5, 13.0, 32, '#5a7882', -14, 16, -84, 0, 8);
  batch.cylinder(1.2, 11.0, 42, '#6c8d98',   6, 21, -90, 0, 8);
  batch.cylinder(1.4, 10.5, 26, '#5a7882',  22, 13, -82, 0, 8);
  batch.cylinder(4.2, 1.4, 5.2, '#7da7b8', 6, 46 + Math.sin(arenaTime * 1.5) * 0.8, -90, 0.25, 8);

  // Surrounding Basin Mountain Ridges (sculpted tapered conical hills)
  for (const r of v.mountainRidges || []) {
    const rad = Math.max(r.w, r.d) * 0.62;
    batch.cylinder(rad * 0.16, rad, r.h * 1.15, '#466855', r.x, r.h * 0.52, r.z, 0, 7);
  }

  // 9. All Buildings from place/village.js + building/buildings.js
  for (const b of v.buildings || []) {
    drawBuilding3D(batch, b, DATA.buildings, 'village', arenaTime);
  }

  // 10. All Plants from place/village.js + plant/plants.js
  for (const pl of v.plants || []) {
    drawPlant3D(batch, pl, DATA.plants, 'village', arenaTime);
  }

  // 10. Interactive NPCs, Woven Round Cushion & Natural Gatherable Nodes
  for (const it of villageInteractables) {
    if (it.gathered) continue;
    const gy = getVillageGroundY(it.mx, it.mz);
    if (it.kind === 'npc') {
      batch.push();
      batch.translate(it.mx, gy, it.mz);
      buildNpc3D(batch, it.role, DATA.roles.npcs, arenaTime);
      batch.pop();
      if (it.role === 'chief' && !STATE.village.talkedChief) {
        batch.cylinder(0.11, 0.08, 0.58, '#facc15', it.mx, gy + 2.68 + Math.sin(arenaTime * 5) * 0.12, it.mz, 0.95, 7);
        batch.sphere(0.11, 0.11, 0.11, '#facc15', it.mx, gy + 2.22, it.mz, 0.95, 7, 5);
      }
    } else if (it.kind === 'cushion') {
      const def = DATA.buildings.cushion;
      batch.cylinder(0.76, 0.82, 0.18, def.outerColor, it.mx, gy + 0.09, it.mz, 0, 12);
      batch.cylinder(0.54, 0.58, 0.22, def.innerColor, it.mx, gy + 0.14, it.mz, 0.25, 12);
    } else if (it.kind === 'rice') {
      const def = DATA.plants.rice_node;
      const bob = Math.sin(arenaTime * 4 + it.mx) * 0.06;
      batch.cylinder(0.32, 0.14, 0.95, def.color, it.mx, gy + 0.48 + bob, it.mz, 0.72, 7);
    } else if (it.kind === 'herb') {
      const def = DATA.plants.herb_node;
      const bob = Math.sin(arenaTime * 4 + it.mz) * 0.06;
      batch.sphere(0.30, 0.22, 0.30, def.color, it.mx, gy + 0.30 + bob, it.mz, 0.65, 7, 5);
      batch.sphere(0.16, 0.16, 0.16, '#fef08a', it.mx, gy + 0.52 + bob, it.mz, 0.9, 6, 4);
    } else if (it.kind === 'ore') {
      const def = DATA.buildings.ore_node;
      batch.sphere(0.74, 0.58, 0.68, def.rockColor, it.mx, gy + 0.44, it.mz, 0, 7, 5);
      batch.push(); batch.translate(it.mx - 0.18, gy + 0.88, it.mz + 0.10); batch.rotateZ(0.24);
      batch.cylinder(0.02, 0.20, 0.76, def.crystalColors[0], 0, 0, 0, 0.92, 6); batch.pop();
      batch.push(); batch.translate(it.mx + 0.28, gy + 0.78, it.mz - 0.14); batch.rotateZ(-0.30);
      batch.cylinder(0.02, 0.16, 0.60, def.crystalColors[1], 0, 0, 0, 0.92, 6); batch.pop();
    }
  }
}

function renderArena3D() {
  if (STATE.tab !== 'combat') return;
  const batch = combatBatch;
  batch.reset(false);
  const place = DATA.places[STATE.arena];
  const isVillage = STATE.arena === 'village';

  if (isVillage) {
    renderVillageEnvironment3D(batch);
  } else {
    // Fixed Arenas (wild / tomb / home) from place/<arena>.json
    const floorCol = place.floorColor || '#274c33';
    const tileAlt = STATE.arena === 'tomb' ? '#1c1829' : STATE.arena === 'home' ? '#3f6212' : '#1f3f2a';
    batch.box(26, 0.4, 21, floorCol, 0, -0.2, 0);
    for (let gx = -12; gx <= 12; gx += 4) {
      for (let gz = -9; gz <= 9; gz += 4) {
        if ((Math.abs(gx + gz) / 4) % 2 === 0) batch.box(3.8, 0.04, 3.8, tileAlt, gx, 0.01, gz);
      }
    }
    const wallCol = STATE.arena === 'tomb' ? '#3b3354' : '#334155';
    batch.box(26.4, 1.2, 0.6, wallCol, 0, 0.6, -10.5);
    batch.box(0.6, 0.7, 21.4, wallCol, -13.0, 0.35, 0);
    batch.box(0.6, 0.7, 21.4, wallCol,  13.0, 0.35, 0);

    for (const b of place.buildings || []) drawBuilding3D(batch, b, DATA.buildings, STATE.arena, arenaTime);
    for (const pl of place.plants || []) drawPlant3D(batch, pl, DATA.plants, STATE.arena, arenaTime);

    // Tomb Stone Coffins
    if (STATE.arena === 'tomb') {
      const cdef = DATA.buildings.stone_coffin;
      for (const ch of chests) {
        const [cx, , cz] = to3D(ch.x, ch.y, 0);
        batch.box(1.5, 0.75, 0.95, ch.opened ? '#475569' : cdef.bodyColor, cx, 0.38, cz);
        batch.box(1.55, 0.14, 1.0, ch.secret ? cdef.secretColor : cdef.lidColor, cx, 0.80, cz, ch.opened ? 0 : 0.45);
      }
    }

    // Homestead Core & Built Towers
    if (STATE.arena === 'home') {
      const [cx, , cz] = to3D(place.core.x, place.core.y, 0);
      const sdef = DATA.buildings.spirit_core;
      batch.cylinder(0.95, 1.12, 0.45, sdef.baseColor, cx, 0.22, cz, 0, 12);
      batch.push(); batch.translate(cx, 1.42 + Math.sin(arenaTime * 3) * 0.14, cz); batch.rotateY(arenaTime * 1.4);
      batch.cylinder(0.02, 0.46, 0.85, sdef.crystalColor, 0, 0.42, 0, 0.88, 6);
      batch.cylinder(0.46, 0.02, 0.70, sdef.crystalColor, 0, -0.35, 0, 0.88, 6);
      batch.pop();
      for (const b of structures) {
        const [bx, , bz] = to3D(b.x, b.y, 0);
        if (b.type === 'herb') {
          batch.cylinder(0.68, 0.74, 0.18, '#4d7c0f', bx, 0.09, bz, 0, 10);
          batch.sphere(0.28, 0.34, 0.28, '#4ade80', bx, 0.38, bz, 0.45, 7, 5);
        } else if (b.type === 'tower') {
          batch.cylinder(0.48, 0.56, 1.8, '#78350f', bx, 0.9, bz, 0, 8);
          batch.cylinder(0.05, 0.88, 0.55, '#f59e0b', bx, 2.05, bz, 0.2, 6);
        } else {
          batch.cylinder(0.36, 0.42, 2.15, '#334155', bx, 1.08, bz, 0, 8);
          batch.sphere(0.30, 0.30, 0.30, '#38bdf8', bx, 2.45 + Math.sin(arenaTime * 6) * 0.1, bz, 0.95, 8, 6);
        }
      }
    }
  }

  // Hazards
  for (const hz of hazards) {
    const [hx, hy, hz3] = to3D(hz.x, hz.y, 0);
    const rad = hz.r * U2M * 0.92;
    if (hz.type === 'gas') {
      batch.cylinder(rad, rad, 0.06, '#4ade80', hx, hy + 0.04, hz3, 0.35, 14);
      for (let i = 0; i < 3; i++) {
        const a = arenaTime * 1.5 + i * 2.1;
        batch.sphere(0.28, 0.24, 0.28, '#86efac', hx + Math.cos(a) * rad * 0.45, hy + 0.45 + Math.sin(arenaTime * 3 + i) * 0.2, hz3 + Math.sin(a) * rad * 0.45, 0.55, 7, 4);
      }
    } else {
      batch.cylinder(rad, rad, 0.05, '#0284c7', hx, hy + 0.03, hz3, 0.35, 14);
    }
  }

  // Optional 3D Colliders Debug Wireframe (📦 碰撞体 toggle!)
  if (STATE.showColliders) {
    drawCollidersDebug3D(batch, activeColliders);
  }

  // 3D Enemies (anchored at their true 3D elevation e.wy!)
  for (const e of enemies) {
    const [ex, , ez] = to3D(e.x, e.y, 0);
    const ey = e.wy ?? getTerrainY(STATE.arena, ex, ez);
    batch.push();
    batch.translate(ex, ey, ez);
    batch.rotateY(Math.PI / 2 - e.facing);
    buildMonster3D(batch, e.kind, arenaTime + e.seed, e.hitFlash, e.windup, e.armorBroken);
    batch.pop();
    if (e.windup > 0) {
      const s = 0.85 + Math.sin(arenaTime * 22) * 0.08;
      batch.cylinder(s, s, 0.04, '#ef4444', ex, ey + 0.03, ez, 0.9, 14);
    }
  }

  // 3D Dodge/Sprint Translucent Afterimages (灵瞬残影)
  for (const g of afterimages) {
    const [gx, , gz] = to3D(g.x, g.y, 0);
    batch.push();
    batch.translate(gx, g.wy, gz);
    batch.rotateY(Math.PI / 2 - g.facing);
    buildHumanoid3D(batch, {
      roleDef: getActiveRoleDef(),
      isChild: STATE.activeChar === 'child',
      robeColor: STATE.activeChar === 'child' ? DATA.roles.child.defaultRobeColor : STATE.heroRobe,
      weaponId: STATE.weaponId,
      ghostTint: '#38bdf8',
      hasDantianOrbs: false,
      time: arenaTime,
      pose: g.pose,
      posePhase: 0.5,
      airHeight: 0
    });
    batch.pop();
  }

  // 3D Qi Wave Projectiles (太极气功波)
  for (const pr of projectiles) {
    const [prx, , prz] = to3D(pr.x, pr.y, 0);
    const pulse = 1 + Math.sin(arenaTime * 28) * 0.14;
    batch.sphere(0.42 * pulse, 0.34 * pulse, 0.42 * pulse, pr.color, prx, pr.h, prz, 0.96, 10, 7);
    batch.cylinder(0.68 * pulse, 0.68 * pulse, 0.08, '#ffffff', prx, pr.h, prz, 0.85, 14);
  }

  // 3D Articulated Player (rendered at true 3D height player.wy!)
  const [px, , pz] = to3D(player.x, player.y, 0);
  const speed = Math.hypot(player.vx, player.vy);
  const outOfCombat = player.combatTimer <= 0 && STATE.arena === 'village';
  let pose = outOfCombat ? 'idle' : 'idle_combat', posePhase = 0;
  if (player.plunging) {
    pose = 'plunge';
  } else if (player.jumpSpin > 0) {
    pose = 'double_jump'; posePhase = 1 - player.jumpSpin / 0.36;
  } else if (player.gliding) {
    pose = 'glide';
  } else if (player.h > 0.35 && player.vh < -1.5) {
    pose = 'fall';
  } else if (player.h > 0.12) {
    pose = 'jump';
  } else if (player.dodgeTimer > 0) {
    pose = 'dodge';
  } else if (player.blocking) {
    pose = 'block';
  } else if (player.attackAnim > 0) {
    pose = player.lastAttackPose || 'slash_1';
    posePhase = Math.max(0, Math.min(1, 1 - player.attackAnim / (player.attackDur || 0.24)));
  } else if (player.actionTimer > 0 && player.actionPose) {
    pose = player.actionPose;
    posePhase = Math.max(0, Math.min(1, 1 - player.actionTimer / (player.actionDur || 0.5)));
  } else if (player.charging) {
    pose = 'charge';
    posePhase = Math.min(1, player.chargeTime / 1.0);
  } else if (player.landSquash > 0.08 && speed < 35) {
    pose = 'land'; posePhase = player.landSquash;
  } else if (speed > 20) {
    if (player.sprinting) pose = 'sprint';
    else if (STATE.walkMode) pose = 'walk';
    else pose = 'run';
  }

  batch.push();
  batch.translate(px, player.wy, pz);
  batch.rotateY(Math.PI / 2 - player.facing);
  buildHumanoid3D(batch, {
    roleDef: getActiveRoleDef(),
    isChild: STATE.activeChar === 'child',
    robeColor: STATE.activeChar === 'child' ? DATA.roles.child.defaultRobeColor : STATE.heroRobe,
    weaponId: STATE.weaponId,
    workTool: player.actionTimer > 0 ? player.workTool : null,
    weaponSheathed: outOfCombat,
    dantianColor: getDantianElem().color,
    hasDantianOrbs: STATE.realm >= 1,
    scorched: scorchTimer > 0,
    time: arenaTime,
    pose,
    posePhase,
    airHeight: player.h
  });
  batch.pop();

  // 3D Slash Voxels & Particles
  for (const s of slashes) {
    const [sx, , sz] = to3D(s.x, s.y, 0);
    const ratio = s.life / s.maxLife;
    const rad = s.range * U2M;
    const segs = s.arc > 5 ? 12 : 7;
    for (let i = 0; i <= segs; i++) {
      const a = s.angle - s.arc * 0.5 + (s.arc * i) / segs;
      batch.box(0.32 * ratio + 0.1, 0.14, 0.32 * ratio + 0.1, s.color, sx + Math.cos(a) * rad * 0.85, s.h, sz + Math.sin(a) * rad * 0.85, 0.95);
    }
  }
  for (const p of particles) {
    const [ptx, , ptz] = to3D(p.x, p.y, 0);
    const sz = p.size * (p.life / p.maxLife + 0.3);
    batch.box(sz, sz, sz, p.color, ptx, p.h, ptz, 0.85);
  }

  // Camera follow with smooth damped vertical tracking & altitude pull-back so drops FEEL genuinely deep!
  const cm = CAM_MODES[STATE.camModeIdx];
  const desiredY = player.wy + 1.05;
  camSmoothY += (desiredY - camSmoothY) * 0.14;
  const desiredExtra = Math.min(5.2, player.h * 0.72 + (player.wy > 2.2 ? (player.wy - 2.2) * 0.22 : 0));
  camExtraDist += (desiredExtra - camExtraDist) * 0.10;
  const camDist = (isVillage ? cm.dist * 1.12 : cm.dist) + camExtraDist;
  const targetX = isVillage ? px : px * 0.45;
  const targetY = camSmoothY;
  const targetZ = isVillage ? pz : pz * 0.45;
  const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake * 0.04 : 0;
  const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake * 0.04 : 0;

  const camPos = [
    targetX + Math.sin(STATE.camYaw) * Math.cos(cm.pitch) * camDist + shakeX,
    targetY + Math.sin(cm.pitch) * camDist + shakeY,
    targetZ + Math.cos(STATE.camYaw) * Math.cos(cm.pitch) * camDist
  ];
  lastCamPos = camPos;
  const proj = M4.perspective(cm.fov, combatRenderer.canvas.width / combatRenderer.canvas.height, 0.2, 240);
  const view = M4.lookAt(camPos, [targetX, targetY, targetZ], [0, 1, 0]);
  lastVP = M4.multiply(proj, view);

  const lt = place.lighting;
  combatRenderer.render(batch, lastVP, camPos, lt.clearColor, lt.lightDir, lt.fogRange);
  renderArena2DOverlay();
}

function renderArena2DOverlay() {
  const c = fxCtx, cw = fxCanvas.width, ch = fxCanvas.height;
  c.clearRect(0, 0, cw, ch);
  if (flashRed > 0) { c.fillStyle = `rgba(239,68,68,${flashRed * 0.26})`; c.fillRect(0, 0, cw, ch); }
  if (slowMoTimer > 0) { c.fillStyle = 'rgba(14,165,233,0.12)'; c.fillRect(0, 0, cw, ch); }

  // Live Vertical Drop-Height Plumb Line & Wind Speed Streaks when jumping/falling from high places!
  if (player.h > 0.65) {
    const [px, , pz] = to3D(player.x, player.y, 0);
    const pFeet = projectTo2D(px, player.wy, pz);
    const pGround = projectTo2D(px, player.supportY, pz);
    if (pFeet && pGround) {
      c.save();
      c.strokeStyle = player.vh < -2 ? 'rgba(250,204,21,0.82)' : 'rgba(56,189,248,0.72)';
      c.lineWidth = 1.6;
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(pFeet.sx, pFeet.sy);
      c.lineTo(pGround.sx, pGround.sy);
      c.stroke();
      c.setLineDash([]);
      // Drop distance readout right along the vertical drop line
      const midX = (pFeet.sx + pGround.sx) * 0.5 + 24;
      const midY = (pFeet.sy + pGround.sy) * 0.5;
      const label = `${player.vh < -2 ? '↓' : '↕'} ${player.h.toFixed(1)}m`;
      c.font = 'bold 11px monospace';
      c.textAlign = 'center';
      const tw = c.measureText(label).width + 10;
      c.fillStyle = 'rgba(15,23,42,0.82)';
      c.fillRect(midX - tw / 2, midY - 9, tw, 16);
      c.fillStyle = player.vh < -2 ? '#fde047' : '#7dd3fc';
      c.fillText(label, midX, midY + 3);
      c.restore();
    }
    // Upward rushing wind lines during fast free-fall (vh < -7)
    if (player.vh < -7.0) {
      c.save();
      const alpha = Math.min(0.45, (Math.abs(player.vh) - 7) * 0.035);
      c.strokeStyle = `rgba(224,242,254,${alpha})`;
      c.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) {
        const sx = ((i * 107 + Math.floor(arenaTime * 35)) % cw);
        const sy = ((i * 83 - arenaTime * 680) % ch + ch) % ch;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, sy + 36); c.stroke();
      }
      c.restore();
    }
  }

  // Projected Enemy HP bars
  for (const e of enemies) {
    const [ex, , ez] = to3D(e.x, e.y, 0);
    const p = projectTo2D(ex, (e.wy || 0) + e.colHeight + 0.45, ez);
    if (!p) continue;
    const bw = e.isBoss ? 76 : 44;
    c.fillStyle = 'rgba(0,0,0,0.72)';
    c.fillRect(p.sx - bw / 2, p.sy - 8, bw, 6);
    c.fillStyle = e.isBoss ? '#f59e0b' : '#ef4444';
    c.fillRect(p.sx - bw / 2, p.sy - 8, bw * Math.max(0, e.hp / e.maxHp), 6);
    if (e.isBoss || e.armorBroken) {
      c.font = 'bold 11px sans-serif';
      c.textAlign = 'center';
      c.fillStyle = e.armorBroken ? '#4ade80' : '#fde047';
      c.fillText(e.armorBroken ? `${e.name} [破甲]` : e.name, p.sx, p.sy - 13);
    }
  }

  // Village NPC & Portal Labels + Top-Right Minimap Radar
  if (STATE.arena === 'village') {
    const [px, , pz] = to3D(player.x, player.y, 0);
    for (const it of villageInteractables) {
      if (it.gathered) continue;
      const dist = Math.hypot(it.mx - px, it.mz - pz);
      if (it.kind === 'npc' || it.kind === 'portal' || dist < 16) {
        const gy = getVillageGroundY(it.mx, it.mz);
        const p = projectTo2D(it.mx, gy + (it.kind === 'npc' ? 2.4 : 1.7), it.mz);
        if (p) {
          c.font = 'bold 11px sans-serif';
          c.textAlign = 'center';
          c.fillStyle = 'rgba(15,23,42,0.78)';
          const tw = c.measureText(it.label).width + 10;
          c.fillRect(p.sx - tw / 2, p.sy - 13, tw, 16);
          c.fillStyle = it.kind === 'npc' ? '#fde047' : it.kind === 'portal' ? '#4EE2EC' : '#86efac';
          c.fillText(it.label, p.sx, p.sy - 1);
        }
      }
    }

    // Minimap Radar
    const ms = 110, mx0 = cw - ms - 10, my0 = 10;
    c.fillStyle = 'rgba(15,23,42,0.82)';
    c.fillRect(mx0, my0, ms, ms);
    c.strokeStyle = 'rgba(148,163,184,0.5)';
    c.strokeRect(mx0, my0, ms, ms);
    const mapX = wx => mx0 + ((wx + 60) / 120) * ms;
    const mapY = wz => my0 + ((wz + 60) / 120) * ms;
    c.fillStyle = 'rgba(46,164,200,0.65)';
    c.fillRect(mapX(-20), mapY(-44), (6 / 120) * ms, (90 / 120) * ms);
    c.fillStyle = 'rgba(95,139,77,0.45)';
    c.fillRect(mapX(-52), mapY(6), (31 / 120) * ms, (36 / 120) * ms);
    c.fillStyle = 'rgba(34,72,48,0.55)';
    c.fillRect(mapX(-52), mapY(-46), (31 / 120) * ms, (48 / 120) * ms);
    c.fillStyle = 'rgba(123,116,103,0.55)';
    c.fillRect(mapX(18), mapY(-34), (34 / 120) * ms, (38 / 120) * ms);
    for (const it of villageInteractables) {
      if (it.gathered) continue;
      c.fillStyle = it.kind === 'npc' ? '#facc15' : it.kind === 'portal' ? '#4EE2EC' : '#4ade80';
      c.fillRect(mapX(it.mx) - 2, mapY(it.mz) - 2, 4, 4);
    }
    for (const e of enemies) {
      const [ex, , ez] = to3D(e.x, e.y, 0);
      c.fillStyle = e.isBoss ? '#f43f5e' : '#fb923c';
      c.beginPath(); c.arc(mapX(ex), mapY(ez), e.isBoss ? 3.5 : 2, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(mapX(px), mapY(pz), 3.4, 0, Math.PI * 2); c.fill();
    c.font = 'bold 9px sans-serif'; c.fillStyle = '#cbd5e1'; c.textAlign = 'center';
    c.fillText('北山仙门', mx0 + ms / 2, my0 + 10);
  }

  // Floating Damage & Interaction Text
  for (const t of floatingTexts) {
    const [tx, , tz] = to3D(t.x, t.y, 0);
    const p = projectTo2D(tx, t.h, tz);
    if (!p) continue;
    c.save();
    c.globalAlpha = Math.max(0, t.life / t.maxLife);
    c.font = t.big ? 'bold 15px sans-serif' : 'bold 12px monospace';
    c.textAlign = 'center';
    c.fillStyle = '#000000';
    c.fillText(t.text, p.sx + 1, p.sy + 1);
    c.fillStyle = t.color;
    c.fillText(t.text, p.sx, p.sy);
    c.restore();
  }
}

// ==================== 3D CHARACTER MODEL STUDIO & .OBJ EXPORTER ====================
const STUDIO_MODELS = [
  { id: 'hero',      name: '主号·凡乡少年' },
  { id: 'child',     name: '子号·3D灵童' },
  { id: 'chief',     name: '新手村·村长' },
  { id: 'boar_boss', name: '新手村·野猪王' },
  { id: 'golem_ore', name: '东北矿山·石精' },
  { id: 'tomb_boss', name: '古修尸王Boss' }
];
const STUDIO_ANIMS = [
  // 一、基础移动与身法
  { id: 'idle',           name: '立正待机(收鞘)' },
  { id: 'idle_combat',    name: '持械战斗待机' },
  { id: 'walk',           name: '日常慢步' },
  { id: 'run',            name: '疾风奔跑' },
  { id: 'sprint',         name: '御风冲刺' },
  { id: 'glide',          name: '轻功滑翔' },
  { id: 'dodge',          name: '瞬步残影' },
  { id: 'draw',           name: '拔刀出鞘' },
  // 二、生活与场景交互
  { id: 'gather',         name: '蹲地采集' },
  { id: 'work_pickaxe',   name: '挥镐采矿' },
  { id: 'work_hammer',    name: '挥锤锻造' },
  { id: 'work_axe',       name: '挥斧伐木' },
  { id: 'push_interact',  name: '推门/启阵' },
  { id: 'consume_pill',   name: '仰头服丹' },
  { id: 'salute_talk',    name: '抱拳对话' },
  { id: 'meditate',       name: '盘膝打坐' },
  // 三、战斗与武器动作
  { id: 'fist_1',         name: '徒手·左直拳' },
  { id: 'fist_2',         name: '徒手·右勾拳' },
  { id: 'fist_3',         name: '徒手·旋风腿' },
  { id: 'slash_1',        name: '兵器·横斩' },
  { id: 'slash_2',        name: '兵器·斜挑' },
  { id: 'slash_3',        name: '兵器·重下劈' },
  { id: 'charge',         name: '拉弓蓄力' },
  { id: 'heavy_slash',    name: '蓄力前冲斩' },
  { id: 'block',          name: '横刀格挡' },
  { id: 'cast_sword_art', name: '单手御剑指' },
  { id: 'cast_seal_push', name: '双手结印推掌' }
];

function buildStudioGeometry(batch, t) {
  batch.cylinder(1.65, 1.85, 0.22, '#1e293b', 0, -0.11, 0, 0, 20);
  batch.cylinder(1.42, 1.46, 0.04, '#b45309', 0, 0.015, 0, 0.15, 20);
  batch.cylinder(1.34, 1.36, 0.05, '#1e3a5f', 0, 0.025, 0, 0.12, 20);
  if (STUDIO.model === 'hero' || STUDIO.model === 'child') {
    const isChild = STUDIO.model === 'child';
    let pose = STUDIO.anim;
    let workTool = null;
    if (pose === 'work_pickaxe') { pose = 'work_swing'; workTool = 'pickaxe'; }
    else if (pose === 'work_hammer') { pose = 'work_swing'; workTool = 'hammer'; }
    else if (pose === 'work_axe') { pose = 'work_swing'; workTool = 'axe'; }

    const airH = pose === 'jump'
      ? Math.abs(Math.sin(t * 3.8)) * 0.95 + 0.15
      : (pose === 'glide' ? 0.65 + Math.sin(t * 3.2) * 0.16 : 0);
    const sheathed = pose === 'idle' || pose === 'walk' || pose === 'salute_talk' || pose === 'gather' || pose === 'meditate';

    batch.push();
    batch.translate(0, airH, 0);
    buildHumanoid3D(batch, {
      roleDef: isChild ? DATA.roles.child : DATA.roles.hero,
      isChild,
      robeColor: isChild ? DATA.roles.child.defaultRobeColor : STATE.heroRobe,
      weaponId: pose.startsWith('fist_') ? 'fist' : STATE.weaponId,
      workTool,
      weaponSheathed: sheathed,
      dantianColor: getDantianElem().color,
      hasDantianOrbs: true,
      time: t,
      pose,
      posePhase: (t * 1.25) % 1,
      airHeight: airH
    });
    batch.pop();
  } else if (STUDIO.model === 'chief') {
    buildNpc3D(batch, 'chief', DATA.roles.npcs, t);
  } else {
    buildMonster3D(batch, STUDIO.model, t, 0, STUDIO.anim.startsWith('slash') ? 1 : 0, false);
  }
}

function renderStudio3D(dt) {
  if (STATE.tab !== 'studio') return;
  STUDIO.time += dt;
  if (STUDIO.autoSpin && !STUDIO.dragging) STUDIO.yaw += dt * 0.65;
  studioBatch.reset(false);
  buildStudioGeometry(studioBatch, STUDIO.time);

  const isTall = STUDIO.model === 'tomb_boss' || STUDIO.model === 'boar_boss';
  const zoomEff = isTall ? STUDIO.zoom * 1.32 : STUDIO.zoom;
  const focusY = isTall ? 1.55 : (STUDIO.anim === 'jump' ? 1.35 : 1.05);
  const camPos = [
    Math.sin(STUDIO.yaw) * Math.cos(STUDIO.pitch) * zoomEff,
    focusY + Math.sin(STUDIO.pitch) * zoomEff,
    Math.cos(STUDIO.yaw) * Math.cos(STUDIO.pitch) * zoomEff
  ];
  const proj = M4.perspective(0.75, studioRenderer.canvas.width / studioRenderer.canvas.height, 0.1, 60);
  const view = M4.lookAt(camPos, [0, focusY, 0], [0, 1, 0]);
  studioRenderer.render(studioBatch, M4.multiply(proj, view), camPos, [0.05, 0.08, 0.14], [0.55, 0.9, 0.55]);

  const statsEl = document.getElementById('studioMeshStats');
  if (statsEl) statsEl.textContent = `写实曲面部件: ${studioBatch.boxCount} · 顶点: ${studioBatch.count} · 物理高光光照`;
}

function exportCurrentModelOBJ() {
  const b = new MeshBatch(40000);
  b.reset(true);
  buildStudioGeometry(b, STUDIO.time);
  const content = `# Exported from Xiuxian 3D Game\no ${STUDIO.model}\n${b.objVerts.join('\n')}\n${b.objFaces.join('\n')}\n`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `xiuxian_${STUDIO.model}_3d.obj`;
  a.click();
  URL.revokeObjectURL(a.href);
  playSfx('chime');
  showToast('📦 3D 模型 .OBJ 导出成功', `已导出 xiuxian_${STUDIO.model}_3d.obj，可直接导入 Blender / Unity / Godot！`, 'amber');
}

// ==================== NINE PROVINCES WORLD MAP ====================
function renderWorldMap() {
  if (!mapCtx) return;
  const c = mapCtx;
  c.fillStyle = '#071321';
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(56,189,248,0.14)';
  for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }

  const islands = DATA.worldMap.immortalIslands;
  for (let i = 0; i < islands.length; i++) {
    const a = (i / islands.length) * Math.PI * 2;
    const ix = 320 + Math.cos(a) * 265, iy = 198 + Math.sin(a) * 168;
    c.fillStyle = 'rgba(250,204,21,0.28)';
    c.beginPath(); c.arc(ix, iy, 6, 0, Math.PI * 2); c.fill();
    c.font = '10px sans-serif'; c.fillStyle = '#94a3b8'; c.textAlign = 'center';
    c.fillText(islands[i], ix, iy + 16);
  }

  for (const r of DATA.worldMap.regions) {
    const sel = r.id === STATE.selectedRegionId;
    c.fillStyle = r.open ? r.color + '44' : 'rgba(51,65,85,0.45)';
    c.beginPath(); c.arc(r.x, r.y, r.r, 0, Math.PI * 2); c.fill();
    c.lineWidth = sel ? 3 : 1.5;
    c.strokeStyle = sel ? '#facc15' : (r.open ? r.color : '#64748b');
    c.stroke();
    c.font = 'bold 12px sans-serif'; c.fillStyle = '#f8fafc'; c.textAlign = 'center';
    c.fillText(r.name, r.x, r.y + 4);
  }
}

function updateMapDetail() {
  const r = DATA.worldMap.regions.find(x => x.id === STATE.selectedRegionId) || DATA.worldMap.regions[0];
  document.getElementById('mapRegionTitle').textContent = r.name;
  document.getElementById('mapRegionTag').textContent = r.open ? '第1章已开放' : '后续章节';
  document.getElementById('mapRegionDesc').textContent = r.desc;
  document.getElementById('mapRegionStats').innerHTML = `
    <div class="p-2 rounded bg-[var(--content)] border border-[var(--border)]"><div class="text-[var(--muted-foreground)]">主灵脉</div><div class="font-bold">${r.elem}</div></div>
    <div class="p-2 rounded bg-[var(--content)] border border-[var(--border)]"><div class="text-[var(--muted-foreground)]">章节定位</div><div class="font-bold">${r.tier}</div></div>
  `;
  document.getElementById('mapRegionActions').innerHTML = r.open ? `
    <button onclick="switchTab('combat'); enterArena('village');" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold text-xs">🏡 传送新手村</button>
    <button onclick="switchTab('combat'); enterArena('wild');" class="px-2.5 py-1.5 rounded-lg bg-[var(--primary)] text-white font-semibold text-xs">🌲 青州山野</button>
  ` : `<span class="text-xs text-[var(--muted-foreground)]">需突破对应境界后踏足此州。</span>`;

  document.getElementById('intelPctLabel').textContent = `${STATE.intel}%`;
  document.getElementById('intelBar').style.width = `${STATE.intel}%`;
  document.getElementById('intelMilestones').innerHTML = [
    { p: 30, t: '30%：标记古墓沼气(CH₄)区与导电水洼' },
    { p: 60, t: '60%：减缓古墓灵压增长速度 -40%' },
    { p: 100, t: '100%：显露隐藏「真图密室·逆天遗蜕」石棺' }
  ].map(m => `<li class="${STATE.intel >= m.p ? 'text-emerald-400 font-semibold' : 'text-[var(--muted-foreground)]'}">${STATE.intel >= m.p ? '✅' : '⬜'} ${m.t}</li>`).join('');
}

// ==================== CULTIVATION, LINEAGE & UI FUNCTIONS ====================
function selectDantianElem(id) {
  STATE.dantianElem = id;
  playSfx('chime');
  updateAllUI();
}

function getMeridianById(id) {
  return DATA.acupoints?.meridians.find(m => m.id === id) || null;
}

function checkMeridianAndRealmProgress() {
  if (!DATA.acupoints) return;
  STATE.acupoints = STATE.openedAcupoints.size;
  for (const m of DATA.acupoints.meridians) {
    if (!STATE.completedMeridians.has(m.id)) {
      const done = m.pointIds.every(pid => STATE.openedAcupoints.has(pid));
      if (done) {
        STATE.completedMeridians.add(m.id);
        player.maxMp += 8;
        player.maxHp += 12;
        playSfx('chime');
        showToast(`🌟 经脉贯通：【${m.name}】！`, `该经脉 ${m.count} 穴全部点亮！获得永久加成：${m.bonus}`, 'emerald');
        logEvent(`🌟 贯通【${m.name}】(${m.count}穴)：${m.bonus}`);
      }
    }
  }
  if (STATE.realm === 0 && STATE.acupoints >= 120) {
    STATE.realm = 1;
    STATE.quest.dantianOpened = true;
    unlockAch('a1');
    showToast('🌟 突破成功 · 踏入【1. 感气境】！', '已点亮 120 处人体穴窍，丹田大开，3D 人物周身环绕属性灵珠！', 'amber');
    logEvent('🌟 点亮120处穴窍，突破至【感气境】！');
  }
}

function lightSingleAcupoint(idx, silent = false) {
  if (!DATA.acupoints) return false;
  const pt = DATA.acupoints.points[idx];
  if (!pt) return false;
  if (STATE.openedAcupoints.has(idx)) {
    if (!silent) showToast('穴窍已点亮', `${pt.code}【${pt.name}】已流转灵气，无需重复点亮。`, 'sky');
    return false;
  }
  if (STATE.qi < 2) {
    if (!silent) showToast('灵气不足', '点亮单个穴窍需 2 点灵气（去新手村打坐或打怪可快速获取灵气）。', 'rose');
    return false;
  }
  STATE.qi -= 2;
  STATE.openedAcupoints.add(idx);
  playSfx('chime');
  checkMeridianAndRealmProgress();
  if (!silent) {
    showToast(`✨ 点亮穴窍：${pt.code} 【${pt.name}】`, `所属：${pt.meridian} · 位置：${pt.loc}`, 'amber');
    logEvent(`✨ 点亮【${pt.meridian} · ${pt.name}(${pt.code})】`);
  }
  updateAllUI();
  return true;
}

function lightSelectedAcupoint() {
  lightSingleAcupoint(STATE.selectedAcupointIdx, false);
}

function openAcupoints(n = 12) {
  if (!DATA.acupoints) return;
  const cost = n === 12 ? 20 : 90;
  if (STATE.qi < cost) { showToast('灵气不足', `需要 ${cost} 点灵气。`, 'rose'); return; }

  // Build ordered candidate list: current selected meridian first, then remaining meridians
  const candidates = [];
  if (STATE.selectedMeridian !== 'ALL') {
    const m = getMeridianById(STATE.selectedMeridian);
    if (m) candidates.push(...m.pointIds);
  }
  for (const pt of DATA.acupoints.points) {
    if (!candidates.includes(pt.idx)) candidates.push(pt.idx);
  }

  let openedNow = 0;
  let lastOpened = -1;
  for (const idx of candidates) {
    if (!STATE.openedAcupoints.has(idx)) {
      STATE.openedAcupoints.add(idx);
      openedNow++;
      lastOpened = idx;
      if (openedNow >= n) break;
    }
  }
  if (openedNow === 0) {
    showToast('周身圆满！', '全部 361 处经脉穴窍已悉数点亮！', 'emerald');
    return;
  }

  STATE.qi -= cost;
  if (lastOpened >= 0) {
    STATE.selectedAcupointIdx = lastOpened;
    if (acupointViewer) acupointViewer.focusPoint(DATA.acupoints.points[lastOpened]);
  }
  playSfx('chime');
  const lastPt = DATA.acupoints.points[lastOpened];
  showToast(`⚡ 顺脉连开 ${openedNow} 处穴窍！`, `最新点亮：${lastPt.code}【${lastPt.name}】(${lastPt.meridian})，已在3D人体模型上发光！`, 'amber');
  checkMeridianAndRealmProgress();
  updateAllUI();
}

function lightCurrentMeridian() {
  if (!DATA.acupoints) return;
  const mId = STATE.selectedMeridian === 'ALL' ? DATA.acupoints.points[STATE.selectedAcupointIdx]?.meridianId : STATE.selectedMeridian;
  const m = getMeridianById(mId);
  if (!m) return;
  const unlit = m.pointIds.filter(id => !STATE.openedAcupoints.has(id));
  if (unlit.length === 0) {
    showToast('经脉已贯通', `【${m.name}】全部 ${m.count} 穴已全部点亮！`, 'emerald');
    return;
  }
  const cost = Math.max(2, Math.round(unlit.length * 1.6));
  if (STATE.qi < cost) {
    showToast('灵气不足', `贯通【${m.name}】剩余 ${unlit.length} 穴需 ${cost} 灵气（当前 ${Math.floor(STATE.qi)}），可先逐个点亮或去打坐积攒灵气！`, 'rose');
    return;
  }
  STATE.qi -= cost;
  for (const id of unlit) STATE.openedAcupoints.add(id);
  STATE.selectedAcupointIdx = unlit[unlit.length - 1];
  if (acupointViewer) {
    acupointViewer.selectedMeridian = m.id;
    acupointViewer.focusPoint(DATA.acupoints.points[STATE.selectedAcupointIdx]);
  }
  STATE.selectedMeridian = m.id;
  checkMeridianAndRealmProgress();
  updateAllUI();
}

function selectMeridianFilter(mId) {
  STATE.selectedMeridian = mId;
  if (acupointViewer) {
    acupointViewer.selectedMeridian = mId;
    if (mId === 'ALL') {
      acupointViewer.setViewPreset('front');
    } else {
      const m = getMeridianById(mId);
      if (m && m.pointIds.length) {
        STATE.selectedAcupointIdx = m.pointIds[0];
        if (mId === 'BL' || mId === 'GV' || mId === 'SI') acupointViewer.setViewPreset('back');
        else if (mId === 'GB') acupointViewer.setViewPreset('right');
        else acupointViewer.setViewPreset('front');
        acupointViewer.selectedIdx = STATE.selectedAcupointIdx;
      }
    }
  }
  updateAllUI();
}

function selectAcupointByIdx(idx, shouldLight = false) {
  if (!DATA.acupoints || !DATA.acupoints.points[idx]) return;
  STATE.selectedAcupointIdx = idx;
  if (acupointViewer) acupointViewer.focusPoint(DATA.acupoints.points[idx]);
  if (shouldLight) lightSingleAcupoint(idx, false);
  else updateAllUI();
}

function setAcupointView(preset) {
  if (!acupointViewer) return;
  acupointViewer.setViewPreset(preset);
  const btn = document.getElementById('acupointSpinBtn');
  if (btn) btn.textContent = '🔄 旋转: 关';
}

function toggleAcupointSpin() {
  if (!acupointViewer) return;
  acupointViewer.autoSpin = !acupointViewer.autoSpin;
  const btn = document.getElementById('acupointSpinBtn');
  if (btn) btn.textContent = `🔄 旋转: ${acupointViewer.autoSpin ? '开' : '关'}`;
}

function zoomAcupointView(delta) {
  if (!acupointViewer) return;
  acupointViewer.zoom = Math.max(1.25, Math.min(4.2, acupointViewer.zoom + delta));
}

function renderAcupointList() {
  if (!DATA || !DATA.acupoints) return;
  const chipEl = document.getElementById('acupointChipList');
  if (!chipEl) return;
  const q = (document.getElementById('acupointSearchInput')?.value || '').trim().toLowerCase();
  const pts = DATA.acupoints.points.filter(pt => {
    if (!q && STATE.selectedMeridian !== 'ALL' && pt.meridianId !== STATE.selectedMeridian) return false;
    if (!q) return true;
    return pt.name.toLowerCase().includes(q) || pt.code.toLowerCase().includes(q) || pt.loc.toLowerCase().includes(q) || pt.meridian.toLowerCase().includes(q);
  });
  const limit = q ? 120 : (STATE.selectedMeridian === 'ALL' ? 80 : 100);
  const shown = pts.slice(0, limit);
  chipEl.innerHTML = shown.map(pt => {
    const lit = STATE.openedAcupoints.has(pt.idx);
    const sel = pt.idx === STATE.selectedAcupointIdx;
    return `
      <button onclick="selectAcupointByIdx(${pt.idx}, false)" ondblclick="selectAcupointByIdx(${pt.idx}, true)" title="${pt.code} ${pt.name}：${pt.loc}" class="px-1.5 py-1 rounded border text-left truncate transition ${
        sel ? 'border-amber-400 bg-amber-500/25 text-amber-200 font-bold'
            : (lit ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300 font-semibold'
                   : 'border-[var(--border)] bg-[var(--content)] text-slate-300 hover:border-sky-400')
      }">
        <span class="font-mono text-[10px] opacity-75">${pt.code}</span> ${pt.name}${lit ? ' ✨' : ''}
      </button>
    `;
  }).join('') + (pts.length > limit ? `<div class="col-span-full text-center text-[10px] text-slate-400 py-1">已显示前 ${limit}/${pts.length} 穴，选择具体经脉或输入搜索词查看全部 361 穴</div>` : '');
}

function renderMeridianUI() {
  if (!DATA || !DATA.acupoints) return;
  const ap = DATA.acupoints;

  // 1. Meridian Filter Buttons
  const fGrid = document.getElementById('meridianFilterGrid');
  if (fGrid) {
    fGrid.innerHTML = `
      <button onclick="selectMeridianFilter('ALL')" class="px-2 py-1 rounded-md border transition ${STATE.selectedMeridian === 'ALL' ? 'bg-[var(--primary)] text-white border-transparent font-bold' : 'bg-[var(--content)] border-[var(--border)] text-slate-300'}">
        全部 (${STATE.openedAcupoints.size}/361)
      </button>
    ` + ap.meridians.map(m => {
      const litCnt = m.pointIds.filter(id => STATE.openedAcupoints.has(id)).length;
      const active = STATE.selectedMeridian === m.id;
      const done = litCnt === m.count;
      return `
        <button onclick="selectMeridianFilter('${m.id}')" class="px-2 py-1 rounded-md border flex items-center gap-1 transition ${
          active ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                 : (done ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300' : 'bg-[var(--content)] border-[var(--border)] text-slate-300 hover:border-slate-500')
        }">
          <span class="w-2 h-2 rounded-full inline-block" style="background:${m.color}"></span>
          <span>${m.name.replace(/^[手足][太少厥阳][阴阳明]+/, '')}</span>
          <span class="font-mono text-[10px] opacity-80">${litCnt}/${m.count}</span>
        </button>
      `;
    }).join('');
  }

  const badge = document.getElementById('meridianCompleteBadge');
  if (badge) badge.textContent = `已贯通 ${STATE.completedMeridians.size}/14 经脉`;

  // 2. Top-Left 3D Viewer HUD
  const hudTitle = document.getElementById('meridianHudTitle');
  const hudFlow = document.getElementById('meridianHudFlow');
  if (hudTitle && hudFlow) {
    if (STATE.selectedMeridian === 'ALL') {
      hudTitle.textContent = `全部 14 经脉 · 已点亮 ${STATE.openedAcupoints.size}/361 穴`;
      hudFlow.textContent = '左侧为阴经，右侧为阳经，正中为任督二脉 · 点击穴位发光点亮';
    } else {
      const m = getMeridianById(STATE.selectedMeridian);
      if (m) {
        const litCnt = m.pointIds.filter(id => STATE.openedAcupoints.has(id)).length;
        hudTitle.textContent = `${m.name} (${litCnt}/${m.count}) · ${m.shichen}`;
        hudFlow.textContent = `走向：${m.flow}`;
      }
    }
  }

  // 3. Selected Acupoint Info Card
  const pt = ap.points[STATE.selectedAcupointIdx] || ap.points[0];
  if (pt) {
    const m = getMeridianById(pt.meridianId);
    const isLit = STATE.openedAcupoints.has(pt.idx);
    document.getElementById('selAcuCode').textContent = pt.code;
    document.getElementById('selAcuName').textContent = pt.name;
    document.getElementById('selAcuMeridian').textContent = `${pt.meridian} · ${m?.group || ''}`;
    const st = document.getElementById('selAcuStatus');
    st.textContent = isLit ? '✨ 已点亮发光' : '未点亮';
    st.className = isLit
      ? 'px-2 py-0.5 rounded text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
      : 'px-2 py-0.5 rounded text-[11px] bg-slate-700 text-slate-300';
    document.getElementById('selAcuLoc').textContent = `精确位置：${pt.loc}`;
    document.getElementById('selAcuMeta').textContent = m ? `走向：${m.flow} ｜ 时辰：${m.shichen} ｜ 调理：${m.focus}` : '';
    const btn = document.getElementById('lightOneAcuBtn');
    if (btn) {
      btn.textContent = isLit ? '✅ 此穴已点亮发光' : `✨ 点亮【${pt.name}】 (2灵气)`;
      btn.disabled = isLit;
      btn.style.opacity = isLit ? '0.6' : '1';
    }
  }

  // 4. Complete 经脉走向图 Table
  const tb = document.getElementById('meridianFlowTableBody');
  if (tb) {
    tb.innerHTML = ap.meridians.map(m => {
      const litCnt = m.pointIds.filter(id => STATE.openedAcupoints.has(id)).length;
      const sel = STATE.selectedMeridian === m.id;
      return `
        <tr onclick="selectMeridianFilter('${m.id}')" class="cursor-pointer transition ${sel ? 'bg-amber-500/15' : 'hover:bg-slate-800/70'}">
          <td class="px-2 py-1.5 whitespace-nowrap">
            <div class="flex items-center gap-1 font-bold" style="color:${m.color}">
              <span class="w-2 h-2 rounded-full inline-block shrink-0" style="background:${m.color}"></span>
              <span>${m.name}</span>
              <span class="font-mono text-[10px] text-slate-400">(${litCnt}/${m.count})</span>
            </div>
            <div class="text-[10px] text-slate-400">${m.group}</div>
          </td>
          <td class="px-2 py-1.5 text-slate-200 leading-snug">${m.flow}</td>
          <td class="px-2 py-1.5 whitespace-nowrap text-sky-300 font-mono text-[10px]">${m.shichen}</td>
          <td class="px-2 py-1.5 leading-snug">
            <div class="text-slate-300">${m.focus}</div>
            <div class="text-emerald-400 text-[10px]">贯通：${m.bonus}</div>
          </td>
        </tr>
      `;
    }).join('');
  }

  renderAcupointList();
}

function refinePurity() {
  if (STATE.qi < 15) { showToast('灵气不足', '淬炼纯度需 15 点灵气。', 'rose'); return; }
  if (STATE.purity >= STATE.purityCap) {
    showToast('已达当前天限', `当前丹田纯度已满 ${STATE.purityCap}，天道忌满！`, 'amber');
    return;
  }
  STATE.qi -= 15;
  STATE.purity = Math.min(STATE.purityCap, STATE.purity + 6);
  playSfx('chime');
  updateAllUI();
}

function attemptForceBreak() {
  playSfx('thunder');
  scorchTimer = 6.0;
  flashRed = 0.9;
  screenShake = 14;
  unlockAch('h_sky');
  showToast('⚡ 九霄天劫劈落！【翻天】', '天道忌满，人道忌全！强冲 90 天限引动紫雷劈身，3D 人物已焦黑 6 秒！请通过古墓/野猪王获取「破限残痕」安全破百。', 'rose');
  logEvent('⚡ 强冲90天限遭天雷劈身，解锁隐藏成就【翻天】！');
}

function attemptDestinyBreak() {
  if (STATE.breakItems <= 0) {
    showToast('缺少【破限残痕】', '击败新手村「狂暴野猪王」或探索「古修残墓」可获得破限残痕！', 'rose');
    return;
  }
  STATE.breakItems--;
  STATE.purityCap = 100;
  STATE.purity = 100;
  playSfx('chime');
  showToast('🌟 逆天破百成功！', '消耗 1 枚破限残痕，丹田纯度突破天道 90 桎梏直达 100！', 'amber');
  updateAllUI();
}

function rerollBagua() {
  if (STATE.stone < 15) { showToast('灵石不足', '重定八卦需 15 灵石。', 'rose'); return; }
  STATE.stone -= 15;
  STATE.baguaIdx = (STATE.baguaIdx + 1 + Math.floor(Math.random() * 7)) % DATA.cultivation.baguaList.length;
  playSfx('chime');
  showToast('☯️ 先天八卦重定', `天道 AI 推演新命格：【${getBagua().name}】`, 'sky');
  updateAllUI();
}

function advanceSolarTerm() {
  STATE.solarIdx = (STATE.solarIdx + 1) % DATA.cultivation.solarTerms.length;
  playSfx('chime');
  showToast('🌌 二十四星辰轮转', `当前节气切至【${getSolar().name}】（${getSolar().label}）`, 'sky');
  updateAllUI();
}

function gatherIntel(mode) {
  if (mode === 'tavern') {
    if (STATE.stone < 12) { showToast('灵石不足', '坊市打听需 12 灵石。', 'rose'); return; }
    STATE.stone -= 12;
  } else {
    if (STATE.qi < 25) { showToast('灵气不足', '地煞望气需 25 灵气。', 'rose'); return; }
    STATE.qi -= 25;
  }
  STATE.intel = Math.min(100, STATE.intel + 25);
  playSfx('chime');
  showToast('🔍 秘境情报完善', `青州古修残墓残图进度达到 ${STATE.intel}%！`, 'amber');
  updateAllUI();
}

function apprenticeMentor() {
  if (STATE.mentorJoined) return;
  if (STATE.stone < 20) { showToast('灵石不足', '拜师礼需 20 灵石。', 'rose'); return; }
  STATE.stone -= 20;
  STATE.mentorJoined = true;
  unlockAch('h_mentor');
  updateAllUI();
}

function bondPartner() {
  if (STATE.stone < 15) { showToast('灵石不足', '赠灵果护道需 15 灵石。', 'rose'); return; }
  STATE.stone -= 15;
  STATE.partnerAffinity = Math.min(100, STATE.partnerAffinity + 35);
  playSfx('chime');
  showToast('💞 羁绊加深', `与林清雪羁绊提升至 ${STATE.partnerAffinity}/100！`, 'rose');
  updateAllUI();
}

function createChildHeir() {
  if (STATE.child) { showToast('已有子嗣', '可在右侧切换 3D 子号出战！', 'sky'); return; }
  if (STATE.partnerAffinity < 100) { showToast('羁绊未满', '请先赠灵果将羁绊提升至 100！', 'rose'); return; }
  STATE.child = { name: DATA.roles.child.name, bagua: '震卦·惊雷', exp: 0, loot: 0 };
  unlockAch('h_love');
  showToast('👶 喜得灵童【林小尘】！', '已解锁双丸子头 3D 灵童子号，随时可切换上阵！', 'amber');
  updateAllUI();
}

function toggleActiveCharacter() {
  if (!STATE.child) return;
  STATE.activeChar = STATE.activeChar === 'hero' ? 'child' : 'hero';
  playSfx('chime');
  showToast('🎭 切换角色', `当前操控：【${STATE.activeChar === 'child' ? STATE.child.name + '（3D子号）' : '凡乡少年（主号）'}】`, 'sky');
  updateAllUI();
}

function switchToChildAndPlay() {
  if (!STATE.child) return;
  STATE.activeChar = 'child';
  switchTab('combat');
  updateAllUI();
}

function childReturnHome() {
  if (!STATE.child || STATE.child.exp < 100) {
    showToast('历练未满', '操控 3D 子号打怪积攒历练值至 100 后即可【归家】反哺！', 'rose');
    return;
  }
  STATE.qi += 80;
  STATE.stone += 50;
  STATE.breakItems += 1;
  STATE.child.exp = 0;
  STATE.child.loot = 0;
  STATE.activeChar = 'hero';
  unlockAch('h_home');
  showToast('🏠 子号【归家】反哺！', '林小尘带回 80 灵气、50 灵石与 1 枚【破限残痕】！', 'emerald');
  updateAllUI();
}

function switchTab(tab) {
  STATE.tab = tab;
  ['combat', 'studio', 'map', 'cultivate', 'lineage', 'achievements'].forEach(t => {
    document.getElementById(`view-${t}`).classList.toggle('hidden', t !== tab);
  });
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const active = btn.dataset.tab === tab;
    btn.className = active
      ? 'nav-tab px-3 py-1.5 rounded-lg text-xs font-semibold border transition whitespace-nowrap bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent'
      : 'nav-tab px-3 py-1.5 rounded-lg text-xs font-semibold border transition whitespace-nowrap bg-[var(--card)] text-[var(--foreground)] border-[var(--border)]';
  });
  if (tab === 'map') { renderWorldMap(); updateMapDetail(); }
  updateAllUI();
}

function cycleCameraMode() {
  STATE.camModeIdx = (STATE.camModeIdx + 1) % CAM_MODES.length;
  document.getElementById('camModeBtn').textContent = `🎥 视角：${CAM_MODES[STATE.camModeIdx].label}`;
}

function toggleColliders() {
  STATE.showColliders = !STATE.showColliders;
  const btn = document.getElementById('colliderToggleBtn');
  if (btn) {
    btn.textContent = `📦 碰撞体：${STATE.showColliders ? '显' : '隐'}`;
    btn.className = STATE.showColliders
      ? 'px-2 py-1 rounded-md border border-cyan-400 bg-cyan-500/20 text-cyan-300 font-semibold hover:opacity-85'
      : 'px-2 py-1 rounded-md border border-[var(--border)] bg-[var(--content)] text-[var(--foreground)] font-medium hover:opacity-85';
  }
  showToast(
    STATE.showColliders ? '📦 3D 碰撞体线框已开启' : '📦 3D 碰撞体线框已隐藏',
    STATE.showColliders ? '青色/金色边框代表所有建筑物、树干、石棺与栏杆的实体3D碰撞范围。' : '已恢复纯净画面。',
    'sky'
  );
}

function toggleStudioSpin() {
  STUDIO.autoSpin = !STUDIO.autoSpin;
  document.getElementById('autoSpinBtn').textContent = `🔄 自动旋转: ${STUDIO.autoSpin ? '开' : '关'}`;
}

function toggleSound() {
  const on = toggleAudioState();
  document.getElementById('soundToggleBtn').textContent = `音效: ${on ? '开' : '关'}`;
}

function drawAvatarIcon() {
  const cv = document.getElementById('avatarCanvas');
  if (!cv) return;
  const c = cv.getContext('2d');
  c.fillStyle = '#0f172a'; c.fillRect(0, 0, 40, 40);
  c.fillStyle = STATE.activeChar === 'child' ? '#ec4899' : STATE.heroRobe;
  c.fillRect(10, 22, 20, 16);
  c.fillStyle = '#fcd5b5'; c.fillRect(13, 10, 14, 13);
  c.fillStyle = '#18181b'; c.fillRect(12, 7, 16, 5);
  c.fillStyle = '#f59e0b'; c.fillRect(17, 4, 6, 4);
  c.fillStyle = '#0f172a'; c.fillRect(16, 15, 2, 2); c.fillRect(22, 15, 2, 2);
}

function updateAllUI() {
  if (!DATA) return;
  const isChild = STATE.activeChar === 'child';
  document.getElementById('heroTitle').textContent = isChild
    ? `${STATE.child.name} · 3D灵童子号`
    : `凡乡少年 · ${STATE.realm === 0 ? '凡人境' : '感气境'}`;
  document.getElementById('hudName').textContent = isChild ? STATE.child.name : '凡乡少年';
  document.getElementById('roleBadge').textContent = isChild ? '子号 · 3D灵童' : '主号 · 3D模型';
  document.getElementById('solarTermBadge').textContent = `节气：${getSolar().name}（${getSolar().label}）`;
  document.getElementById('baguaLabel').textContent = `先天八卦：${getBagua().name}`;
  document.getElementById('realmFormulaLabel').textContent = `组合数：${STATE.realm >= 1 ? '1（已开丹田）' : '0（待开丹田）'}`;
  document.getElementById('worldProgressLabel').textContent = `探索微域：${STATE.explored}/360`;
  document.getElementById('qiVal').textContent = Math.floor(STATE.qi);
  document.getElementById('stoneVal').textContent = Math.floor(STATE.stone);
  document.getElementById('intelVal').textContent = `${STATE.intel}%`;
  document.getElementById('breakItemVal').textContent = STATE.breakItems;
  document.getElementById('achCount').textContent = STATE.achievements.size;
  document.getElementById('switchCharBtn').classList.toggle('hidden', !STATE.child);
  document.getElementById('potionBtn').classList.toggle('hidden', STATE.village.potions <= 0);
  document.getElementById('potionBtn').textContent = `💊 回血丹×${STATE.village.potions} [H]`;

  // Weapons Grid
  const wGrid = document.getElementById('weaponGrid');
  wGrid.innerHTML = DATA.weapons.map(w => `
    <button onclick="selectWeapon('${w.id}')" class="p-1.5 rounded-lg text-left text-xs border transition ${w.id === STATE.weaponId ? 'bg-[var(--primary)]/20 border-[var(--primary)] font-bold' : 'bg-[var(--content)] border-[var(--border)]'}">
      <div class="flex justify-between"><span>${w.name}</span><span class="opacity-75">${w.cat}</span></div>
      <div class="text-[11px] font-mono opacity-80">熟 ${Math.floor(STATE.mastery[w.id])}/90</div>
    </button>
  `).join('');
  const cw = getWeapon();
  const cm = STATE.mastery[cw.id];
  document.getElementById('curWeaponName').textContent = `${cw.name} · 熟练度`;
  document.getElementById('curWeaponMastery').textContent = `${Math.floor(cm)} / 90`;
  document.getElementById('masteryBar').style.width = `${(cm / 90) * 100}%`;
  document.getElementById('weaponStageLabel').textContent = cm >= 90 ? '炉火纯青（天限）' : cm >= 60 ? '登堂入室' : cm >= 30 ? '小有所成' : '初窥门径';
  document.getElementById('weaponTip').textContent = cw.desc + (STATE.village.forgedWeapon ? '（已淬火 +25%伤）' : '');

  // Disha Grid
  document.getElementById('dishaGrid').innerHTML = DATA.cultivation.dishaSpells.map(s => `
    <button onclick="selectDisha('${s.id}')" class="px-2 py-1.5 rounded-lg border text-left transition ${s.id === STATE.dishaId ? 'bg-sky-500/20 border-sky-400 font-bold' : 'bg-[var(--content)] border-[var(--border)]'}">
      <div>${s.name}</div>
      <div class="text-[10px] opacity-75">灵力 ${s.mp}</div>
    </button>
  `).join('');

  // Quest Panel
  const vq = [
    { ok: STATE.village.talkedChief, t: '① 古树广场找村长接主线 [F]' },
    { ok: STATE.village.rice + STATE.village.herb >= 2 || STATE.village.potions >= 2, t: '② 西南稻田/森林采灵谷草药炼丹' },
    { ok: STATE.village.forgedWeapon, t: `③ 东北矿山挖2铁矿找铁匠锻造 (${STATE.village.ore}/2)` },
    { ok: STATE.village.boarDefeated, t: '④ 西北迷雾林讨伐狂暴野猪王 → 北山离村' }
  ];
  const doneCnt = vq.filter(x => x.ok).length;
  document.getElementById('ch1Pct').textContent = `${doneCnt}/4`;
  document.getElementById('questList').innerHTML = vq.map(x => `
    <li class="${x.ok ? 'text-emerald-400 line-through opacity-80' : 'text-[var(--foreground)]'}">${x.ok ? '✅' : '🔸'} ${x.t}</li>
  `).join('');

  // Studio UI
  document.getElementById('studioModelTitle').textContent = STUDIO_MODELS.find(m => m.id === STUDIO.model)?.name || '3D 模型';
  document.getElementById('studioModelGrid').innerHTML = STUDIO_MODELS.map(m => `
    <button onclick="STUDIO.model='${m.id}'; updateAllUI();" class="px-2 py-1.5 rounded-lg border text-left ${STUDIO.model === m.id ? 'bg-[var(--primary)] text-white border-transparent font-bold' : 'bg-[var(--content)] border-[var(--border)]'}">${m.name}</button>
  `).join('');
  document.getElementById('studioAnimGrid').innerHTML = STUDIO_ANIMS.map(a => `
    <button onclick="STUDIO.anim='${a.id}'; updateAllUI();" class="px-2 py-1.5 rounded-lg border text-center ${STUDIO.anim === a.id ? 'bg-amber-500 text-black border-transparent font-bold' : 'bg-[var(--content)] border-[var(--border)]'}">${a.name}</button>
  `).join('');
  document.getElementById('robeColorGrid').innerHTML = DATA.roles.robePresets.map(p => `
    <button onclick="STATE.heroRobe='${p.color}'; updateAllUI();" class="px-2 py-1 rounded-md border flex items-center gap-1.5 ${STATE.heroRobe === p.color ? 'border-amber-400 ring-1 ring-amber-400' : 'border-[var(--border)] bg-[var(--content)]'}">
      <span class="w-3 h-3 rounded-full inline-block" style="background:${p.color}"></span><span>${p.name}</span>
    </button>
  `).join('');
  document.getElementById('studioWeaponGrid').innerHTML = DATA.weapons.map(w => `
    <button onclick="selectWeapon('${w.id}')" class="px-2 py-1.5 rounded-lg border ${w.id === STATE.weaponId ? 'bg-[var(--primary)] text-white border-transparent font-bold' : 'bg-[var(--content)] border-[var(--border)]'}">${w.name}</button>
  `).join('');

  // Cultivation UI
  document.getElementById('dantianElemGrid').innerHTML = DATA.cultivation.dantianElems.map(e => `
    <button onclick="selectDantianElem('${e.id}')" class="p-1.5 rounded-lg border text-center ${e.id === STATE.dantianElem ? 'border-amber-400 bg-amber-500/15 font-bold' : 'border-[var(--border)] bg-[var(--content)]'}">
      <div class="w-3 h-3 rounded-full mx-auto mb-1" style="background:${e.color}"></div>
      <div>${e.name}</div>
    </button>
  `).join('');
  const totalAcu = DATA.acupoints ? DATA.acupoints.total : 361;
  document.getElementById('acupointText').textContent = `${STATE.acupoints} / ${totalAcu}`;
  document.getElementById('acupointBar').style.width = `${(STATE.acupoints / totalAcu) * 100}%`;
  renderMeridianUI();
  document.getElementById('purityText').textContent = `${STATE.purity} / ${STATE.purityCap}`;
  document.getElementById('purityBar').style.width = `${STATE.purity}%`;
  document.getElementById('breakCountInline').textContent = STATE.breakItems;
  const bg = getBagua();
  document.getElementById('baguaDetail').textContent = `${bg.name} · ${bg.desc}`;
  document.getElementById('statBars').innerHTML = [
    ['攻击', bg.atk], ['体魄', bg.def], ['身法', bg.spd], ['灵识', bg.spi]
  ].map(([k, v]) => `
    <div class="p-2 rounded bg-[var(--card)] border border-[var(--border)]">
      <div class="flex justify-between"><span>${k}</span><span class="font-mono font-bold">${v}/90</span></div>
      <div class="w-full h-1.5 bg-[var(--content)] rounded-full mt-1 overflow-hidden"><div class="h-full bg-sky-400" style="width:${(v / 90) * 100}%"></div></div>
    </div>
  `).join('');
  document.getElementById('realmTree').innerHTML = DATA.cultivation.realmTree.map(rt => `
    <div class="p-2 rounded-lg border ${rt.r === STATE.realm ? 'bg-[var(--primary)]/15 border-[var(--primary)]' : 'bg-[var(--content)] border-[var(--border)] opacity-85'}">
      <div class="flex justify-between font-bold"><span>${rt.name}</span><span class="text-amber-400 font-mono">${rt.combo}</span></div>
      <div class="text-[var(--muted-foreground)] mt-0.5">${rt.desc}</div>
    </div>
  `).join('');

  // Lineage UI
  document.getElementById('mentorStatus').textContent = STATE.mentorJoined ? '已拜师 (+35%熟练)' : '未拜师';
  document.getElementById('mentorBtn').disabled = STATE.mentorJoined;
  document.getElementById('partnerAffinity').textContent = `羁绊 ${STATE.partnerAffinity} / 100`;
  document.getElementById('childActiveTag').textContent = STATE.child ? '已诞育' : '尚未诞育';
  document.getElementById('childEmptyBox').classList.toggle('hidden', !!STATE.child);
  document.getElementById('childInfoBox').classList.toggle('hidden', !STATE.child);
  if (STATE.child) {
    document.getElementById('childNameLabel').textContent = `${STATE.child.name} · 3D灵童`;
    document.getElementById('childBaguaLabel').textContent = STATE.child.bagua;
    document.getElementById('childExpVal').textContent = STATE.child.exp;
    document.getElementById('childLootVal').textContent = STATE.child.loot;
  }

  // Achievements UI
  document.getElementById('achSummaryBadge').textContent = `已解锁 ${STATE.achievements.size} / 17`;
  document.getElementById('achievementGrid').innerHTML = DATA.cultivation.achievements.map(a => {
    const unlocked = STATE.achievements.has(a.id);
    return `
      <div class="p-2.5 rounded-xl border ${unlocked ? 'bg-amber-500/15 border-amber-400' : 'bg-[var(--content)] border-[var(--border)] opacity-75'}">
        <div class="flex justify-between text-xs font-bold"><span>${unlocked ? '🏆' : '🔒'} ${a.name}</span><span class="text-[10px] opacity-75">${a.type === 'main' ? '主线' : '人生'}</span></div>
        <div class="text-xs text-[var(--muted-foreground)] mt-1">「${a.quote}」</div>
      </div>
    `;
  }).join('');

  if (STATE.tab === 'map') updateMapDetail();
  drawAvatarIcon();
}

function selectWeapon(id) {
  STATE.weaponId = id;
  player.combatTimer = 5.5;
  playPlayerAction('draw', 0.36);
  playSfx('slash');
  updateAllUI();
}
function selectDisha(id) { STATE.dishaId = id; playSfx('chime'); updateAllUI(); }

// ==================== INPUT BINDINGS ====================
function setupInputs() {
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (STATE.tab !== 'combat') return;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'alt'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    if (k === 'j') {
      if (player.h > 0.45) {
        triggerAttack(false); // Instant mid-air plunge attack
      } else {
        player.charging = true;
        player.chargeTime = 0;
        player.combatTimer = 5.5;
      }
    } else if (k === ' ') triggerJump();
    else if (k === 'f') triggerInteract();
    else if (k === 'shift') triggerDodge();
    else if (k === 'r') triggerBlockStart();
    else if (k === 'alt') toggleWalkMode();
    else if (k === 'k') triggerTiangang();
    else if (k === 'l') triggerDisha();
    else if (k === 'h') useHealPotion();
    else if (k === 'c') toggleColliders();
  });
  window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    keys[k] = false;
    if (k === 'r') triggerBlockEnd();
    if (k === 'j' && player.charging) {
      const charged = player.chargeTime >= 0.32;
      player.charging = false;
      player.chargeTime = 0;
      triggerAttack(charged);
    }
  });

  fxCanvas.addEventListener('contextmenu', e => { e.preventDefault(); triggerDodge(); });
  fxCanvas.addEventListener('pointerdown', e => {
    ensureAudio();
    if (e.button === 2) { triggerDodge(); return; }
    const rect = fxCanvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    if (STATE.arena === 'home' && buildMode) {
      const lx = nx * W, ly = ny * H;
      const costs = { herb: 10, tower: 18, thunder: 25 };
      if (STATE.stone < costs[buildMode]) { showToast('灵石不足', `建造需 ${costs[buildMode]} 灵石。`, 'rose'); return; }
      STATE.stone -= costs[buildMode];
      structures.push({ type: buildMode, x: lx, y: ly, cd: 0 });
      refreshColliders();
      playSfx('chime');
      updateAllUI();
      return;
    }

    // Raycast-free quick directional click-to-move relative to screen center
    const dx = nx - 0.5, dy = ny - 0.5;
    if (Math.hypot(dx, dy) > 0.05) {
      const cy = Math.cos(STATE.camYaw), sy = Math.sin(STATE.camYaw);
      const wxDir = dx * cy - dy * sy;
      const wzDir = dx * sy + dy * cy;
      const distUnits = STATE.arena === 'village' ? 280 : 190;
      player.moveTarget = { x: player.x + wxDir * distUnits, y: player.y + wzDir * distUnits };
    } else {
      triggerAttack();
    }
  });

  // 3D Studio mouse orbit
  const sc = document.getElementById('studioCanvas');
  sc.addEventListener('pointerdown', e => { STUDIO.dragging = true; STUDIO.lastX = e.clientX; STUDIO.lastY = e.clientY; });
  window.addEventListener('pointermove', e => {
    if (!STUDIO.dragging) return;
    STUDIO.yaw -= (e.clientX - STUDIO.lastX) * 0.012;
    STUDIO.pitch = Math.max(-0.2, Math.min(1.1, STUDIO.pitch + (e.clientY - STUDIO.lastY) * 0.01));
    STUDIO.lastX = e.clientX; STUDIO.lastY = e.clientY;
  });
  window.addEventListener('pointerup', () => { STUDIO.dragging = false; });
  sc.addEventListener('wheel', e => {
    e.preventDefault();
    STUDIO.zoom = Math.max(2.4, Math.min(8.8, STUDIO.zoom + e.deltaY * 0.004));
  }, { passive: false });

  // World Map click
  mapCanvas.addEventListener('click', e => {
    const rect = mapCanvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;
    for (const r of DATA.worldMap.regions) {
      if (Math.hypot(mx - r.x, my - r.y) <= r.r) {
        STATE.selectedRegionId = r.id;
        renderWorldMap();
        updateMapDetail();
        break;
      }
    }
  });
}

// ==================== BOOTSTRAP ====================
let lastTs = 0;
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  updateArena(dt);
  renderArena3D();
  renderStudio3D(dt);
  if (STATE.tab === 'cultivate' && acupointViewer && DATA?.acupoints) {
    acupointViewer.render(dt, DATA.acupoints, STATE.openedAcupoints, getDantianElem().color);
  }
  requestAnimationFrame(loop);
}

// Expose UI handlers globally for inline HTML onclick attributes
Object.assign(window, {
  STATE, STUDIO,
  enterArena, switchTab, cycleCameraMode, toggleColliders,
  triggerAttack, triggerChargedAttack, triggerBlockStart, triggerBlockEnd, toggleWalkMode, playPlayerAction,
  triggerJump, triggerInteract, triggerDodge, triggerTiangang, triggerDisha,
  useHealPotion, guideToVillageObjective,
  selectBuild, startHomeWave, extractTomb,
  selectWeapon, selectDisha,
  toggleStudioSpin, exportCurrentModelOBJ,
  advanceSolarTerm, gatherIntel,
  selectDantianElem, openAcupoints, lightSelectedAcupoint, lightCurrentMeridian,
  selectMeridianFilter, selectAcupointByIdx, renderAcupointList,
  setAcupointView, toggleAcupointSpin, zoomAcupointView,
  refinePurity, attemptForceBreak, attemptDestinyBreak, rerollBagua,
  apprenticeMentor, bondPartner, createChildHeir, toggleActiveCharacter, switchToChildAndPlay, childReturnHome,
  toggleSound, updateAllUI,
  getPhysicsState: () => {
    const [wx, , wz] = to3D(player.x, player.y, 0);
    return {
      arena: STATE.arena,
      wx: +wx.toFixed(2),
      wy: +player.wy.toFixed(2),
      wz: +wz.toFixed(2),
      supportY: +player.supportY.toFixed(2),
      groundY: +getTerrainY(STATE.arena, wx, wz).toFixed(2),
      h: +player.h.toFixed(2),
      colliders: activeColliders.length,
      showColliders: STATE.showColliders
    };
  }
});

function bootstrap() {
  const overlay = document.getElementById('loadingOverlay');
  const statusEl = document.getElementById('loadingStatus');
  try {
    DATA = window.GAME_DATA;
    if (!DATA || !DATA.roles || !DATA.places || !DATA.places.village) throw new Error("Missing GAME_DATA files");
    combatRenderer = new Renderer3D(document.getElementById('glCanvas'));
    studioRenderer = new Renderer3D(document.getElementById('studioCanvas'));
    combatBatch = new MeshBatch(150000);
    studioBatch = new MeshBatch(35000);
    fxCanvas = document.getElementById('fxCanvas');
    fxCtx = fxCanvas.getContext('2d');
    mapCanvas = document.getElementById('mapCanvas');
    mapCtx = mapCanvas.getContext('2d');

    // Initialize 3D Interactive 361-Acupoint Human Meridian Viewer
    const agl = document.getElementById('acupointGlCanvas');
    const ahud = document.getElementById('acupointHudCanvas');
    if (agl && ahud && AcupointViewer3D && DATA.acupoints) {
      acupointViewer = new AcupointViewer3D(agl, ahud, (idx, dblClick) => {
        selectAcupointByIdx(idx, dblClick);
      });
      const qihai = DATA.acupoints.points.find(p => p.code === 'CV6');
      STATE.selectedAcupointIdx = qihai ? qihai.idx : 0;
      acupointViewer.selectedIdx = STATE.selectedAcupointIdx;
    }

    document.getElementById('engineBadge').textContent = combatRenderer.isWebGL ? 'WebGL 3D · 写实模型' : '3D软光栅';

    setupInputs();
    initVillageWorld();
    enterArena('village');
    updateAllUI();
    if (overlay) overlay.classList.add('hidden');
    requestAnimationFrame(loop);
  } catch (err) {
    console.error(err);
    if (statusEl) {
      statusEl.innerHTML = `<div class="text-rose-400 font-bold mb-1">游戏模块初始化失败</div>
        <div class="text-xs text-slate-300 leading-relaxed">${err.message}</div>`;
    }
  }
}

bootstrap();

})();
