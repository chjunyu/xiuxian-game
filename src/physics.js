(function () {
// 3D Collision, Elevation (高矮机制), Step-Up, Walkable Roofs & Anti-Clipping Engine

const STEP_HEIGHT = 0.65; // Auto step-up height (stairs, curbs, low platforms)

// 120m x 120m Starter Village 6-Zone Elevation Heightfield
function getVillageGroundY(wx, wz) {
  const onSouthBridge = wx >= -21 && wx <= -13 && Math.abs(wz - 22) <= 3.4;
  const onNorthBridge = wx >= -21 && wx <= -13 && Math.abs(wz + 8) <= 3.4;
  if (onSouthBridge || onNorthBridge) {
    const t = Math.max(0, 1 - Math.abs(wx + 17) / 4.2);
    return 0.05 + t * 0.42;
  }
  if (wx >= -20 && wx <= -14 && wz >= -44 && wz <= 46) return -0.95;

  let y = 0;
  if (wx < -20 && wz > 2) {
    const blend = Math.min(1, (-20 - wx) / 4) * Math.min(1, (wz - 2) / 5);
    y = -0.8 * blend;
  }
  if (wx < -20 && wz <= 2) {
    const t = Math.min(1, (2 - wz) / 36);
    y = t * 2.6;
    const bossDist = Math.hypot(wx + 40, wz + 38);
    if (bossDist < 12) y -= (1 - bossDist / 12) * 1.1;
  }
  if (wx > 16 && wz > 4) {
    y = Math.min(0.45, ((wx - 16) / 10) * 0.45);
  }
  if (wx > 16 && wz <= 4) {
    const tz = Math.min(1, (4 - wz) / 34);
    const tx = Math.min(1, (wx - 16) / 22);
    y = 0.45 + tz * 3.8 + tx * 1.2;
  }
  if (wx >= -18 && wx <= 18 && wz < -10) {
    const t = Math.min(1, (-10 - wz) / 30);
    y = Math.max(y, t * 10.5);
  }
  return y;
}

function getTerrainY(arenaMode, wx, wz) {
  return arenaMode === 'village' ? getVillageGroundY(wx, wz) : 0;
}

function getVillageZoneInfo(wx, wz) {
  if (wx >= -18 && wx <= 18 && wz < -12) return '⑥ 正北 · 北山与仙门出口';
  if (wx < -18 && wz > 2) return '③ 西南 · 灵谷稻田';
  if (wx < -18 && wz <= 2) return '④ 西北 · 迷雾森林';
  if (wx > 16 && wz <= 4) return '⑤ 东北 · 小型露天矿山';
  if (wx > 16 && wz > 4) return '② 东南 · 铁匠铺';
  if (wz > 36) return '① 村中心 · 村口牌坊';
  return '① 村中心 · 古树广场（安全区）';
}

// Convert JSON building/plant/prop placements into world-space 3D AABB colliders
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

  // 1. Static Buildings from place/<arena>.json + building/buildings.json
  if (place.buildings) {
    for (const b of place.buildings) {
      const def = data.buildings[b.type];
      const by = getTerrainY(arenaMode, b.x, b.z);
      pushDefColliders(colliders, def, b.x, by, b.z, b.scale || 1.0, b.label || b.type);
    }
  }

  // 2. Static Plants (Tree trunks) from place/<arena>.json + plant/plants.json
  if (place.plants) {
    for (const pl of place.plants) {
      const def = data.plants[pl.type];
      const py = getTerrainY(arenaMode, pl.x, pl.z);
      pushDefColliders(colliders, def, pl.x, py, pl.z, pl.scale || 1.0, pl.type);
    }
  }

  // 3. Village Active Ore Nodes (solid until mined!) & Stepped Mine Cliff Wall
  if (arenaMode === 'village') {
    for (const it of state.villageInteractables) {
      if (!it.gathered && it.kind === 'ore') {
        const iy = getTerrainY('village', it.mx, it.mz);
        pushDefColliders(colliders, data.buildings.ore_node, it.mx, iy, it.mz, 1.0, it.label);
      }
    }
    // High cliff face at far NE corner of open-pit mine
    colliders.push({ minX: 40, maxX: 54, minY: 2.0, maxY: 8.6, minZ: -38, maxZ: -26, tag: '矿山峭壁' });
  }

  // 4. Tomb Stone Coffins (solid, and player can jump ON TOP of them!)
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

// Compute highest walkable surface (terrain OR top of solid object) directly under (wx, wz)
function getSupportY(wx, wz, footY, radius, baseTerrainY, colliders) {
  let supportY = baseTerrainY;
  const r = radius * 0.72;
  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i];
    if (wx + r > b.minX && wx - r < b.maxX && wz + r > b.minZ && wz - r < b.maxZ) {
      // If actor's feet are at or above top surface (within STEP_HEIGHT), they can stand on it!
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
      // Height check (高矮机制):
      // 1) Actor feet are above obstacle top (or within step-up height) -> walk over / stand on top!
      if (footY >= b.maxY - STEP_HEIGHT) continue;
      // 2) Actor head is underneath an elevated beam/archway/pavilion roof -> walk cleanly underneath!
      if (headY <= b.minY + 0.08) continue;

      // Closest point on AABB XZ to circle center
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
          // Center fell inside box: push out along nearest face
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

// Head-clearance ceiling check when jumping under archways/pavilion roofs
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

// Dynamic 3D Cylinder Separation (Player <-> NPC, Player <-> Monsters, Monster <-> Monster)
// Allows leaping OVER shorter monsters when airborne!
function resolveCylinderSeparation(ax, az, aFootY, aR, aH, bx, bz, bFootY, bR, bH, weightA = 0.5) {
  // Vertical clearance check: jump cleanly over shorter entities!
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
    // Top & bottom glowing perimeter edges
    batch.box(w, th, th, col, cx, b.maxY, b.minZ, 0.95);
    batch.box(w, th, th, col, cx, b.maxY, b.maxZ, 0.95);
    batch.box(th, th, d, col, b.minX, b.maxY, cz, 0.95);
    batch.box(th, th, d, col, b.maxX, b.maxY, cz, 0.95);
    // 4 vertical corner posts
    batch.box(th, h, th, '#fbbf24', b.minX, b.minY + h * 0.5, b.minZ, 0.85);
    batch.box(th, h, th, '#fbbf24', b.maxX, b.minY + h * 0.5, b.minZ, 0.85);
    batch.box(th, h, th, '#fbbf24', b.minX, b.minY + h * 0.5, b.maxZ, 0.85);
    batch.box(th, h, th, '#fbbf24', b.maxX, b.minY + h * 0.5, b.maxZ, 0.85);
  }
}

window.XX = window.XX || {};
Object.assign(window.XX, { STEP_HEIGHT, getVillageGroundY, getTerrainY, getVillageZoneInfo, buildSceneColliders, getSupportY, resolveStaticCollisions3D, resolveCeilingCollision3D, resolveCylinderSeparation, drawCollidersDebug3D });
})();
