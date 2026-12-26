// 3D Collision, Exact 1:1 Terrain Heightfield, Stairs/Bridges/Terraces & Anti-Clipping Engine
(function () {
const STEP_HEIGHT = 0.65; // Auto step-up height (stairs, curbs, low platforms)

// Shared exact village stair & terrace constants (used identically by physics AND 3D renderer!)
const VILLAGE_GEOM = {
  riverMinX: -20.0,
  riverMaxX: -14.0,
  riverMinZ: -46.0,
  riverMaxZ:  46.0,
  riverBedY: -0.85,
  riverWaterY: -0.28,
  bridges: [
    { x: -17.0, z: 22.0, halfLen: 4.3, halfW: 2.2, deckY: 0.34 },
    { x: -17.0, z: -8.0, halfLen: 4.3, halfW: 2.2, deckY: 0.34 }
  ],
  // 1-floor Village Watchtower / Viewing Balcony right beside South Bridge & Plaza (easy to walk up & jump off!)
  balcony: {
    // Raised 1st-floor deck (+2.60m) overlooking the flowing river & South Bridge
    deckMinX: -12.2, deckMaxX: -7.2, deckMinZ: 15.6, deckMaxZ: 19.6, deckY: 2.60,
    // 8-step wooden staircase on east side climbing from central road x=-3.2 (0.0m) -> x=-7.2 (+2.60m)
    stairMinX: -7.2, stairMaxX: -3.2, stairMinZ: 16.4, stairMaxZ: 18.8, steps: 8
  },
  // Grand North Mountain Stone Staircase (16 steps, 0.55m each => +8.80m summit)
  northStairs: {
    minX: -5.4, maxX: 5.4,
    startZ: -10.0, stepDepth: 1.8, stepH: 0.55, steps: 16,
    summitMinX: -14.0, summitMaxX: 14.0, summitMinZ: -52.0, summitMaxZ: -38.8, summitY: 8.80
  }
};

// Exact 1:1 Starter Village Heightfield (matches rendered terrain meshes to 0.00m — ZERO sinking!)
function getVillageGroundY(wx, wz) {
  // 1. Bridges over West River (smooth ramps at ends + flat deck top at deckY = 0.34m)
  for (const br of VILLAGE_GEOM.bridges) {
    if (Math.abs(wz - br.z) <= br.halfW) {
      const dx = Math.abs(wx - br.x);
      if (dx <= br.halfLen - 1.1) return br.deckY;
      if (dx <= br.halfLen + 0.6) {
        const t = 1 - (dx - (br.halfLen - 1.1)) / 1.7;
        return Math.max(0, t * br.deckY);
      }
    }
  }

  // 2. Open Carved West River Channel (y = -0.85m riverbed, clearly below 0.0m banks)
  if (wx > VILLAGE_GEOM.riverMinX && wx < VILLAGE_GEOM.riverMaxX &&
      wz >= VILLAGE_GEOM.riverMinZ && wz <= VILLAGE_GEOM.riverMaxZ) {
    return VILLAGE_GEOM.riverBedY;
  }

  // 3. North Mountain Stone Stairs (EXACT discrete steps inside |wx| <= 5.4) & Summit Platform
  const ns = VILLAGE_GEOM.northStairs;
  if (wx >= ns.summitMinX && wx <= ns.summitMaxX && wz >= ns.summitMinZ && wz <= ns.summitMaxZ) {
    return ns.summitY;
  }
  if (wx >= ns.minX && wx <= ns.maxX && wz < ns.startZ && wz > ns.summitMaxZ) {
    const idx = Math.floor((ns.startZ - wz) / ns.stepDepth);
    const clamped = Math.max(0, Math.min(ns.steps - 1, idx));
    return (clamped + 1) * ns.stepH;
  }

  // 4. SW Rice Terraces (flat lowered paddy terrace y = -0.32m with smooth ramp at border)
  if (wx <= VILLAGE_GEOM.riverMinX && wz > 4) {
    const edgeT = Math.min(1, (wz - 4) / 1.8) * Math.min(1, (VILLAGE_GEOM.riverMinX - wx) / 1.4);
    return -0.32 * edgeT;
  }

  // 5. NW Misty Forest (two exact flat plateaus matching rendered ground slabs!)
  if (wx <= VILLAGE_GEOM.riverMinX && wz <= 4) {
    if (wz > 1.5) {
      const t = (4 - wz) / 2.5;
      return t * 0.80;
    }
    if (wz > -22.0) return 0.80;
    if (wz > -24.5) {
      const t = (-22.0 - wz) / 2.5;
      return 0.80 + t * 0.80;
    }
    return 1.60;
  }

  // 6. SE Blacksmith Yard (exact flat terrace y = 0.40m with clean west ramp x: 16..17.8)
  if (wx >= 16 && wz > 4) {
    if (wx < 17.8) return ((wx - 16) / 1.8) * 0.40;
    return 0.40;
  }

  // 7. NE Open-Pit Mine (3 exact flat stepped terraces: 1.0m, 2.0m, 3.0m)
  if (wx >= 16 && wz <= 4) {
    const xRamp = wx < 17.8 ? (wx - 16) / 1.8 : 1.0;
    let targetY = 1.00;
    if (wz > 2.0) {
      targetY = 0.40 + ((4 - wz) / 2.0) * 0.60;
    } else if (wz > -13.0) {
      targetY = 1.00;
    } else if (wz > -15.0) {
      targetY = 1.00 + ((-13.0 - wz) / 2.0) * 1.00;
    } else if (wz > -25.0) {
      targetY = 2.00;
    } else if (wz > -27.0) {
      targetY = 2.00 + ((-25.0 - wz) / 2.0) * 1.00;
    } else {
      targetY = 3.00;
    }
    return targetY * xRamp;
  }

  // 8. Central Village Plaza & South Road (flat 0.00m)
  return 0.0;
}

function getTerrainY(arenaMode, wx, wz) {
  return arenaMode === 'village' ? getVillageGroundY(wx, wz) : 0;
}

function getVillageZoneInfo(wx, wz) {
  if (wx >= -14 && wx <= 14 && wz < -10) return '⑥ 正北 · 北山石阶与仙门';
  if (wx > VILLAGE_GEOM.riverMinX && wx < VILLAGE_GEOM.riverMaxX && wz >= -46 && wz <= 46) return '🌊 村西 · 青云溪流';
  if (wx <= VILLAGE_GEOM.riverMinX && wz > 4) return '③ 西南 · 灵谷稻田';
  if (wx <= VILLAGE_GEOM.riverMinX && wz <= 4) return '④ 西北 · 迷雾森林';
  if (wx >= 16 && wz <= 4) return '⑤ 东北 · 小型露天矿山';
  if (wx >= 16 && wz > 4) return '② 东南 · 铁匠铺';
  if (wz > 36) return '① 村中心 · 村口牌坊';
  return '① 村中心 · 古树广场（安全区）';
}

// Convert JSON/JS building/plant placements into world-space 3D AABB colliders
function pushDefColliders(out, def, x, baseY, z, scale = 1.0, tag = '') {
  if (!def || !def.colliders) return;
  for (const c of def.colliders) {
    if (!c.solid) continue;
    const hw = (c.w * scale) * 0.5;
    const hd = (c.d * scale) * 0.5;
    const cx = x + (c.ox || 0) * scale;
    const cz = z + (c.oz || 0) * scale;
    const minY = baseY + (c.oy || 0) * scale;
    const maxY = minY + c.h * scale;
    out.push({ minX: cx - hw, maxX: cx + hw, minY, maxY, minZ: cz - hd, maxZ: cz + hd, tag });
  }
}

function buildSceneColliders(arenaMode, data, state) {
  const colliders = [];
  const place = data.places[arenaMode];
  if (!place) return colliders;

  // 1. Static Buildings
  if (place.buildings) {
    for (const b of place.buildings) {
      const def = data.buildings[b.type];
      const by = b.type === 'wooden_bridge' ? 0 : getTerrainY(arenaMode, b.x, b.z);
      pushDefColliders(colliders, def, b.x, by, b.z, b.scale || 1.0, b.label || b.type);
    }
  }

  // 2. Static Plants (Tree trunks)
  if (place.plants) {
    for (const pl of place.plants) {
      const def = data.plants[pl.type];
      const py = getTerrainY(arenaMode, pl.x, pl.z);
      pushDefColliders(colliders, def, pl.x, py, pl.z, pl.scale || 1.0, pl.type);
    }
  }

  // 3. Village Architecture Colliders: 1-Floor Viewing Balcony + Stairs + North Stair Railings + Ore Nodes
  if (arenaMode === 'village') {
    const bal = VILLAGE_GEOM.balcony;
    // Elevated 1-floor walkable deck (supported by 4 corner pillars so you can walk UNDERNEATH too!)
    colliders.push({
      minX: bal.deckMinX, maxX: bal.deckMaxX,
      minY: bal.deckY - 0.28, maxY: bal.deckY,
      minZ: bal.deckMinZ, maxZ: bal.deckMaxZ,
      tag: '观景阁二楼平台'
    });
    // 4 Support pillars under the 1-floor balcony
    for (const px of [bal.deckMinX + 0.35, bal.deckMaxX - 0.35]) {
      for (const pz of [bal.deckMinZ + 0.35, bal.deckMaxZ - 0.35]) {
        colliders.push({
          minX: px - 0.22, maxX: px + 0.22,
          minY: 0, maxY: bal.deckY - 0.25,
          minZ: pz - 0.22, maxZ: pz + 0.22,
          tag: '观景阁木柱'
        });
      }
    }
    // Safety railings on North & South sides of 1-floor deck (West & East open: East connects to stairs, West is jump-off view over the river!)
    colliders.push({
      minX: bal.deckMinX, maxX: bal.deckMaxX,
      minY: bal.deckY, maxY: bal.deckY + 0.92,
      minZ: bal.deckMinZ, maxZ: bal.deckMinZ + 0.22,
      tag: '二楼北护栏'
    });
    colliders.push({
      minX: bal.deckMinX, maxX: bal.deckMaxX,
      minY: bal.deckY, maxY: bal.deckY + 0.92,
      minZ: bal.deckMaxZ - 0.22, maxZ: bal.deckMaxZ,
      tag: '二楼南护栏'
    });
    // 8 Solid Walkable Wooden Stair Steps climbing from Ground (0m) -> 1st Floor (+2.60m)
    const stepW = (bal.stairMaxX - bal.stairMinX) / bal.steps;
    const stepH = bal.deckY / bal.steps;
    for (let i = 0; i < bal.steps; i++) {
      // Step 0 at east end (stairMaxX), rising westward to deckMaxX (stairMinX)
      const x1 = bal.stairMaxX - i * stepW;
      const x0 = x1 - stepW;
      const topY = (i + 1) * stepH;
      colliders.push({
        minX: x0, maxX: x1,
        minY: Math.max(0, topY - 0.35), maxY: topY,
        minZ: bal.stairMinZ, maxZ: bal.stairMaxZ,
        tag: `木楼梯第${i + 1}级`
      });
    }

    // North Mountain Staircase solid stone balustrades (prevent clipping into stair sides, while allowing jump-over!)
    const ns = VILLAGE_GEOM.northStairs;
    for (let i = 0; i < ns.steps; i++) {
      const zMax = ns.startZ - i * ns.stepDepth;
      const zMin = zMax - ns.stepDepth;
      const topY = (i + 1) * ns.stepH;
      // Left & right carved stone parapet walls (height = step top + 0.72m)
      colliders.push({ minX: ns.minX - 0.45, maxX: ns.minX, minY: 0, maxY: topY + 0.72, minZ: zMin, maxZ: zMax, tag: '北山石阶西护栏' });
      colliders.push({ minX: ns.maxX, maxX: ns.maxX + 0.45, minY: 0, maxY: topY + 0.72, minZ: zMin, maxZ: zMax, tag: '北山石阶东护栏' });
    }
    // North Mountain Summit cliff wall sides (left & right of staircase so you cannot clip inside mountain!)
    colliders.push({ minX: ns.summitMinX, maxX: ns.minX - 0.45, minY: 0, maxY: ns.summitY, minZ: ns.summitMinZ, maxZ: ns.summitMaxZ, tag: '北山山体西崖' });
    colliders.push({ minX: ns.maxX + 0.45, maxX: ns.summitMaxX, minY: 0, maxY: ns.summitY, minZ: ns.summitMinZ, maxZ: ns.summitMaxZ, tag: '北山山体东崖' });

    // Active Ore Nodes (solid until mined!) & High Mine Cliff Face
    for (const it of state.villageInteractables) {
      if (!it.gathered && it.kind === 'ore') {
        const iy = getTerrainY('village', it.mx, it.mz);
        pushDefColliders(colliders, data.buildings.ore_node, it.mx, iy, it.mz, 1.0, it.label);
      }
    }
    colliders.push({ minX: 42, maxX: 54, minY: 2.8, maxY: 9.2, minZ: -40, maxZ: -28, tag: '矿山峭壁' });
  }

  // 4. Tomb Stone Coffins
  if (arenaMode === 'tomb') {
    for (const ch of state.chests) {
      const [cx, cy, cz] = state.to3D(ch.x, ch.y, 0);
      pushDefColliders(colliders, data.buildings.stone_coffin, cx, cy, cz, 1.0, ch.label);
    }
  }

  // 5. Homestead Spirit Core & Built Towers/Herbs
  if (arenaMode === 'home') {
    const [cx, cy, cz] = state.to3D(place.core.x, place.core.y, 0);
    pushDefColliders(colliders, data.buildings.spirit_core, cx, cy, cz, 1.0, '家园阵心');
    for (const b of state.structures) {
      const [bx, by, bz] = state.to3D(b.x, b.y, 0);
      const bKey = b.type === 'herb' ? null : (b.type === 'tower' ? 'arrow_tower' : 'thunder_pillar');
      if (bKey) pushDefColliders(colliders, data.buildings[bKey], bx, by, bz, 1.0, bKey);
      else pushDefColliders(colliders, data.plants.home_herb, bx, by, bz, 1.0, '灵草圃');
    }
  }

  return colliders;
}

// Compute highest walkable surface (terrain OR top of solid object/stair/balcony) directly under (wx, wz)
function getSupportY(wx, wz, footY, radius, baseTerrainY, colliders) {
  let supportY = baseTerrainY;
  const r = radius * 0.72;
  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i];
    if (wx + r > b.minX && wx - r < b.maxX && wz + r > b.minZ && wz - r < b.maxZ) {
      if (footY >= b.maxY - STEP_HEIGHT) {
        if (b.maxY > supportY) supportY = b.maxY;
      }
    }
  }
  return supportY;
}

// Resolve Horizontal Circle-vs-AABB Collisions respecting 3D Height & Head Clearance (NO CLIPPING!)
function resolveStaticCollisions3D(wx, wz, footY, radius, actorHeight, colliders) {
  let x = wx, z = wz;
  let hitWall = false;
  const headY = footY + actorHeight;

  for (let iter = 0; iter < 2; iter++) {
    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      if (footY >= b.maxY - STEP_HEIGHT) continue;
      if (headY <= b.minY + 0.08) continue;

      const cx = Math.max(b.minX, Math.min(x, b.maxX));
      const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
      const dx = x - cx;
      const dz = z - cz;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        hitWall = true;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          const dl = Math.abs(x - b.minX);
          const dr = Math.abs(b.maxX - x);
          const dn = Math.abs(z - b.minZ);
          const ds = Math.abs(b.maxZ - z);
          const m = Math.min(dl, dr, dn, ds);
          if (m === dl) x = b.minX - radius;
          else if (m === dr) x = b.maxX + radius;
          else if (m === dn) z = b.minZ - radius;
          else z = b.maxZ + radius;
        }
      }
    }
  }
  return { wx: x, wz: z, hitWall };
}

// Head-clearance ceiling check when jumping under archways/pavilion roofs/balcony
function resolveCeilingCollision3D(wx, wz, footY, vh, radius, actorHeight, colliders) {
  if (vh <= 0) return { footY, vh };
  const r = radius * 0.7;
  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i];
    if (wx + r > b.minX && wx - r < b.maxX && wz + r > b.minZ && wz - r < b.maxZ) {
      if (footY < b.minY && footY + actorHeight > b.minY) {
        return { footY: b.minY - actorHeight, vh: 0 };
      }
    }
  }
  return { footY, vh };
}

// Dynamic 3D Cylinder Separation (allows leaping OVER shorter monsters!)
function resolveCylinderSeparation(ax, az, aFootY, aR, aH, bx, bz, bFootY, bR, bH, weightA = 0.5) {
  if (aFootY >= bFootY + bH - 0.15 || bFootY >= aFootY + aH - 0.15) return null;
  const dx = ax - bx, dz = az - bz;
  const minDist = aR + bR;
  const distSq = dx * dx + dz * dz;
  if (distSq >= minDist * minDist) return null;
  const dist = Math.sqrt(distSq) || 0.001;
  const overlap = minDist - dist;
  const nx = dx / dist, nz = dz / dist;
  return {
    ax: ax + nx * overlap * weightA,
    az: az + nz * overlap * weightA,
    bx: bx - nx * overlap * (1 - weightA),
    bz: bz - nz * overlap * (1 - weightA)
  };
}

// Optional Debug Visualization of 3D Colliders (toggled via 📦 碰撞体 button)
function drawCollidersDebug3D(batch, colliders) {
  for (const b of colliders) {
    const w = b.maxX - b.minX;
    const h = b.maxY - b.minY;
    const d = b.maxZ - b.minZ;
    const cx = (b.minX + b.maxX) * 0.5;
    const cz = (b.minZ + b.maxZ) * 0.5;
    const col = '#22d3ee';
    const th = 0.08;
    batch.box(w, th, th, col, cx, b.maxY, b.minZ, 0.95);
    batch.box(w, th, th, col, cx, b.maxY, b.maxZ, 0.95);
    batch.box(th, th, d, col, b.minX, b.maxY, cz, 0.95);
    batch.box(th, th, d, col, b.maxX, b.maxY, cz, 0.95);
    batch.box(th, h, th, '#fbbf24', b.minX, b.minY + h * 0.5, b.minZ, 0.85);
    batch.box(th, h, th, '#fbbf24', b.maxX, b.minY + h * 0.5, b.minZ, 0.85);
    batch.box(th, h, th, '#fbbf24', b.minX, b.minY + h * 0.5, b.maxZ, 0.85);
    batch.box(th, h, th, '#fbbf24', b.maxX, b.minY + h * 0.5, b.maxZ, 0.85);
  }
}

window.XX = window.XX || {};
Object.assign(window.XX, {
  STEP_HEIGHT,
  VILLAGE_GEOM,
  getVillageGroundY,
  getTerrainY,
  getVillageZoneInfo,
  buildSceneColliders,
  getSupportY,
  resolveStaticCollisions3D,
  resolveCeilingCollision3D,
  resolveCylinderSeparation,
  drawCollidersDebug3D
});
})();
