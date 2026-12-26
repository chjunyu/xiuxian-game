// 3D Interactive Human Meridian & 361-Acupoint Cultivation Model (Stage 1: 感气境)
(function () {
const { M4, MeshBatch, Renderer3D } = window.XX;

class AcupointViewer3D {
  constructor(glCanvas, hudCanvas, onSelectPoint) {
    this.glCanvas = glCanvas;
    this.hudCanvas = hudCanvas;
    this.hudCtx = hudCanvas.getContext('2d');
    this.renderer = new Renderer3D(glCanvas);
    this.batch = new MeshBatch(85000);
    this.onSelectPoint = onSelectPoint;

    this.yaw = 0.0;        // 0 = Front (+Z), Math.PI = Back (-Z)
    this.pitch = 0.06;
    this.zoom = 3.25;
    this.focusY = 0.96;
    this.autoSpin = false;
    this.time = 0;

    this.selectedMeridian = 'ALL'; // 'ALL' or meridianId ('LU', 'CV', etc.)
    this.selectedIdx = 337;        // Default focus: CV6 气海 (DanTian!)
    this.hoverIdx = -1;
    this.lastVP = M4.identity();
    this.projectedCache = [];

    this.dragging = false;
    this.dragMoved = false;
    this.lastX = 0;
    this.lastY = 0;

    this._bindEvents();
  }

  _bindEvents() {
    const el = this.hudCanvas;
    el.addEventListener('pointerdown', e => {
      this.dragging = true;
      this.dragMoved = false;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });
    window.addEventListener('pointermove', e => {
      if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        if (Math.hypot(dx, dy) > 3) this.dragMoved = true;
        this.yaw -= dx * 0.011;
        this.pitch = Math.max(-0.55, Math.min(0.75, this.pitch + dy * 0.008));
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      } else {
        this._updateHover(e);
      }
    });
    window.addEventListener('pointerup', e => {
      if (this.dragging && !this.dragMoved) {
        const hit = this._hitTest(e);
        if (hit >= 0) {
          this.selectedIdx = hit;
          if (this.onSelectPoint) this.onSelectPoint(hit, false);
        }
      }
      this.dragging = false;
    });
    el.addEventListener('dblclick', e => {
      const hit = this._hitTest(e);
      if (hit >= 0) {
        this.selectedIdx = hit;
        if (this.onSelectPoint) this.onSelectPoint(hit, true);
      }
    });
    el.addEventListener('wheel', e => {
      e.preventDefault();
      this.zoom = Math.max(1.25, Math.min(4.6, this.zoom + e.deltaY * 0.0025));
    }, { passive: false });
  }

  _hitTest(e) {
    const rect = this.hudCanvas.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return -1;
    const mx = ((e.clientX - rect.left) / rect.width) * this.hudCanvas.width;
    const my = ((e.clientY - rect.top) / rect.height) * this.hudCanvas.height;
    let bestIdx = -1, bestDist = 18;
    for (let i = 0; i < this.projectedCache.length; i++) {
      const p = this.projectedCache[i];
      if (!p.visible) continue;
      const d = Math.hypot(p.sx - mx, p.sy - my);
      if (d < bestDist) { bestDist = d; bestIdx = p.idx; }
    }
    return bestIdx;
  }

  _updateHover(e) {
    this.hoverIdx = this._hitTest(e);
    this.hudCanvas.style.cursor = this.hoverIdx >= 0 ? 'pointer' : (this.dragging ? 'grabbing' : 'grab');
  }

  setViewPreset(preset) {
    this.autoSpin = false;
    this.pitch = 0.06;
    this.focusY = 0.96;
    this.zoom = 3.25;
    if (preset === 'front') this.yaw = 0.0;
    else if (preset === 'back') this.yaw = Math.PI;
    else if (preset === 'left') this.yaw = Math.PI * 0.5;
    else if (preset === 'right') this.yaw = -Math.PI * 0.5;
  }

  focusPoint(pt) {
    if (!pt) return;
    this.selectedIdx = pt.idx;
    this.focusY = Math.max(0.45, Math.min(1.45, pt.pos[1]));
    // Face the side of the body where this acupoint lies
    if (pt.pos[2] < -0.05) this.yaw = Math.PI * (pt.pos[0] >= 0 ? 0.88 : -0.88);
    else if (Math.abs(pt.pos[0]) > 0.35) this.yaw = pt.pos[0] > 0 ? 0.32 : -0.32;
    else this.yaw = pt.pos[0] > 0.05 ? 0.18 : (pt.pos[0] < -0.05 ? -0.18 : 0.0);
  }

  // Sculpted Anatomical Human Body Silhouette (matches Role/acupoints.js 3D coordinates 1:1!)
  _buildHumanBody(batch, openedCount, dantianColor) {
    const bodyCol = '#3b4e68';
    const bodyLight = '#4c6484';
    const jointCol = '#32445c';

    // Cultivation Taiji Pedestal
    batch.cylinder(0.68, 0.78, 0.07, '#1e293b', 0, -0.04, 0, 0, 24);
    batch.cylinder(0.56, 0.58, 0.02, '#0ea5e9', 0, -0.002, 0, 0.35, 24);

    // Legs & Feet (Left +0.13, Right -0.13)
    for (const s of [-1, 1]) {
      const lx = s * 0.13;
      // Foot & forefoot
      batch.sphere(0.052, 0.032, 0.115, bodyCol, lx, 0.032, 0.038, 0, 9, 5);
      // Ankle
      batch.cylinder(0.044, 0.048, 0.08, jointCol, lx, 0.09, -0.01, 0, 8);
      // Calf / Shin (Y: 0.12 .. 0.48)
      batch.cylinder(0.064, 0.046, 0.38, bodyCol, lx, 0.30, 0, 0, 10);
      // Knee (Y: 0.50)
      batch.sphere(0.064, 0.064, 0.066, bodyLight, lx, 0.50, 0.008, 0, 9, 5);
      // Thigh (Y: 0.52 .. 0.88)
      batch.cylinder(0.092, 0.068, 0.38, bodyCol, lx, 0.70, 0, 0, 10);
    }

    // Pelvis / Hips (Y: 0.86 .. 1.00)
    batch.push(); batch.scale(1.0, 1.0, 0.64);
    batch.sphere(0.195, 0.11, 0.18, bodyCol, 0, 0.91, 0, 0, 12, 6);
    // Waist / Abdomen (Y: 0.96 .. 1.24)
    batch.cylinder(0.175, 0.165, 0.28, bodyCol, 0, 1.08, 0, 0, 12);
    // Ribcage / Chest (Y: 1.22 .. 1.48)
    batch.cylinder(0.225, 0.175, 0.28, bodyLight, 0, 1.34, 0, 0, 12);
    batch.sphere(0.225, 0.09, 0.18, bodyLight, 0, 1.44, 0, 0, 12, 6);
    batch.pop();

    // Glowing DanTian Golden Core inside lower abdomen (pulses stronger as acupoints open!)
    const coreScale = 0.045 + Math.min(0.045, (openedCount / 361) * 0.045) + Math.sin(this.time * 3.5) * 0.006;
    batch.sphere(coreScale, coreScale, coreScale, dantianColor || '#38bdf8', 0, 1.03, 0.03, 0.95, 10, 6);

    // Subtle Spine Column (helps orient Back meridians: 督脉 / 膀胱经)
    batch.cylinder(0.028, 0.034, 0.56, '#64748b', 0, 1.19, -0.105, 0.18, 7);

    // Abducted Arms matching exact 24° anatomical pose (Left +X, Right -X)
    for (const s of [-1, 1]) {
      batch.push();
      batch.translate(s * 0.235, 1.44, 0);
      batch.rotateZ(s * 0.44); // abduct outward cleanly like xq.jpg!
      batch.sphere(0.068, 0.068, 0.068, bodyLight, 0, 0, 0, 0, 9, 5);
      // Upper arm
      batch.cylinder(0.058, 0.050, 0.34, bodyCol, 0, -0.17, 0.005, 0, 9);
      // Elbow
      batch.sphere(0.050, 0.050, 0.050, bodyLight, 0, -0.35, 0.01, 0, 8, 5);
      // Forearm
      batch.cylinder(0.048, 0.038, 0.32, bodyCol, 0, -0.51, 0.02, 0, 9);
      // Wrist & Open Hand (palms forward)
      batch.sphere(0.036, 0.030, 0.032, jointCol, 0, -0.68, 0.03, 0, 7, 4);
      batch.sphere(0.050, 0.075, 0.024, bodyLight, 0, -0.77, 0.038, 0, 8, 5);
      batch.pop();
    }

    // Neck & Realistic Sculpted Head (Y: 1.48 .. 1.80)
    batch.cylinder(0.056, 0.064, 0.12, bodyCol, 0, 1.53, 0, 0, 10);
    batch.sphere(0.112, 0.132, 0.118, bodyLight, 0, 1.675, 0.002, 0, 14, 9);
    batch.sphere(0.082, 0.075, 0.092, bodyLight, 0, 1.615, 0.018, 0, 10, 6); // jaw/chin
    batch.sphere(0.016, 0.022, 0.022, bodyLight, 0, 1.66, 0.122, 0, 6, 4);   // nose
    batch.sphere(0.020, 0.034, 0.018, bodyCol, -0.112, 1.665, -0.005, 0, 6, 4);
    batch.sphere(0.020, 0.034, 0.018, bodyCol,  0.112, 1.665, -0.005, 0, 6, 4);
  }

  render(dt, data, openedSet, dantianColor) {
    if (!data || !data.points) return;
    this.time += dt;
    if (this.autoSpin && !this.dragging) this.yaw += dt * 0.45;

    const batch = this.batch;
    batch.reset(false);
    this._buildHumanBody(batch, openedSet.size, dantianColor);

    const mMap = {};
    for (const m of data.meridians) mMap[m.id] = m;

    const showAll = this.selectedMeridian === 'ALL';
    const pulse = 0.85 + Math.sin(this.time * 5.2) * 0.15;

    // 3D Acupoint Orbs on the Human Body
    for (let i = 0; i < data.points.length; i++) {
      const pt = data.points[i];
      const inFilter = showAll || pt.meridianId === this.selectedMeridian;
      const isLit = openedSet.has(pt.idx);
      const isSel = pt.idx === this.selectedIdx || pt.idx === this.hoverIdx;
      if (!inFilter && !isLit && !isSel) continue;

      const m = mMap[pt.meridianId];
      const col = isSel ? '#ffffff' : (isLit ? (m ? m.color : '#fde047') : '#64748b');
      const r = isSel ? 0.026 : (isLit ? 0.0185 * pulse : (inFilter ? 0.011 : 0.008));
      const emi = isSel ? 1.0 : (isLit ? 0.98 : 0.20);
      batch.sphere(r, r, r, col, pt.pos[0], pt.pos[1], pt.pos[2], emi, isSel || isLit ? 7 : 5, 4);
    }

    // Animated Flowing Qi Beads traveling along the active meridian in true TCM direction!
    if (!showAll && mMap[this.selectedMeridian]) {
      const m = mMap[this.selectedMeridian];
      const ids = m.pointIds;
      if (ids.length >= 2) {
        for (let b = 0; b < 3; b++) {
          const frac = ((this.time * 0.24 + b / 3) % 1) * (ids.length - 1);
          const idx0 = Math.floor(frac);
          const idx1 = Math.min(ids.length - 1, idx0 + 1);
          const u = frac - idx0;
          const p0 = data.points[ids[idx0]].pos;
          const p1 = data.points[ids[idx1]].pos;
          const qx = p0[0] + (p1[0] - p0[0]) * u;
          const qy = p0[1] + (p1[1] - p0[1]) * u;
          const qz = p0[2] + (p1[2] - p0[2]) * u;
          batch.sphere(0.024, 0.024, 0.024, '#fef08a', qx, qy, qz, 1.0, 7, 4);
        }
      }
    }

    // Camera Matrix
    const camPos = [
      Math.sin(this.yaw) * Math.cos(this.pitch) * this.zoom,
      this.focusY + Math.sin(this.pitch) * this.zoom,
      Math.cos(this.yaw) * Math.cos(this.pitch) * this.zoom
    ];
    const proj = M4.perspective(0.68, this.glCanvas.width / this.glCanvas.height, 0.08, 40);
    const view = M4.lookAt(camPos, [0, this.focusY, 0], [0, 1, 0]);
    this.lastVP = M4.multiply(proj, view);

    this.renderer.render(batch, this.lastVP, camPos, [0.035, 0.06, 0.11], [0.45, 0.85, 0.75]);
    this._render2DMeridianOverlay(data, mMap, openedSet, camPos);
  }

  _project(x, y, z) {
    const p = M4.transformPoint(this.lastVP, x, y, z);
    if (p[3] <= 0.05) return null;
    return {
      sx: (p[0] * 0.5 + 0.5) * this.hudCanvas.width,
      sy: (0.5 - p[1] * 0.5) * this.hudCanvas.height,
      w: p[3]
    };
  }

  _render2DMeridianOverlay(data, mMap, openedSet, camPos) {
    const c = this.hudCtx, cw = this.hudCanvas.width, ch = this.hudCanvas.height;
    c.clearRect(0, 0, cw, ch);

    const showAll = this.selectedMeridian === 'ALL';
    const camDistCenter = Math.hypot(camPos[0], camPos[1] - this.focusY, camPos[2]);
    this.projectedCache = [];

    // 1. Crisp Meridian Flow Polylines (just like xq.jpg!)
    for (const m of data.meridians) {
      const isFocus = m.id === this.selectedMeridian;
      if (!showAll && !isFocus) continue;
      c.save();
      c.strokeStyle = isFocus ? m.color : (m.color + '55');
      c.lineWidth = isFocus ? 2.4 : 1.1;
      c.beginPath();
      let started = false;
      for (const pid of m.pointIds) {
        const pt = data.points[pid];
        const pr = this._project(pt.pos[0], pt.pos[1], pt.pos[2]);
        if (!pr) { started = false; continue; }
        if (!started) { c.moveTo(pr.sx, pr.sy); started = true; }
        else c.lineTo(pr.sx, pr.sy);
      }
      c.stroke();
      c.restore();
    }

    // 2. Radiant Star Glow Halos for Lit Acupoints + Build Clickable Cache
    for (let i = 0; i < data.points.length; i++) {
      const pt = data.points[i];
      const inFilter = showAll || pt.meridianId === this.selectedMeridian;
      const isLit = openedSet.has(pt.idx);
      const isSel = pt.idx === this.selectedIdx;
      const isHov = pt.idx === this.hoverIdx;
      if (!inFilter && !isLit && !isSel) continue;

      const pr = this._project(pt.pos[0], pt.pos[1], pt.pos[2]);
      if (!pr) continue;

      // Rough front-facing visibility check (slightly tolerant so edge acupoints remain clickable!)
      const distToCam = Math.hypot(camPos[0] - pt.pos[0], camPos[1] - pt.pos[1], camPos[2] - pt.pos[2]);
      const frontish = distToCam <= camDistCenter + 0.14;
      this.projectedCache.push({ idx: pt.idx, sx: pr.sx, sy: pr.sy, visible: frontish || isSel || !showAll });

      if (isLit && (frontish || !showAll)) {
        const m = mMap[pt.meridianId];
        const grad = c.createRadialGradient(pr.sx, pr.sy, 1, pr.sx, pr.sy, isSel ? 16 : 9);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, m ? m.color : '#fde047');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = grad;
        c.beginPath();
        c.arc(pr.sx, pr.sy, isSel ? 16 : 9, 0, Math.PI * 2);
        c.fill();
      }

      if (isSel || isHov) {
        c.save();
        c.strokeStyle = isSel ? '#fde047' : '#38bdf8';
        c.lineWidth = isSel ? 2.2 : 1.5;
        c.beginPath();
        c.arc(pr.sx, pr.sy, isSel ? 10 : 7, 0, Math.PI * 2);
        c.stroke();
        // Floating name tag right beside selected/hovered acupoint
        const tag = `${pt.code} ${pt.name}${isLit ? ' ✨' : ''}`;
        c.font = 'bold 11px sans-serif';
        const tw = c.measureText(tag).width + 12;
        const bx = Math.min(cw - tw - 6, Math.max(6, pr.sx + 12));
        const by = Math.max(18, Math.min(ch - 8, pr.sy - 8));
        c.fillStyle = 'rgba(15,23,42,0.92)';
        c.fillRect(bx, by - 13, tw, 18);
        c.strokeStyle = isSel ? '#facc15' : '#38bdf8';
        c.lineWidth = 1;
        c.strokeRect(bx, by - 13, tw, 18);
        c.fillStyle = isLit ? '#fde047' : '#f8fafc';
        c.textAlign = 'left';
        c.fillText(tag, bx + 6, by);
        c.restore();
      }
    }

    // 3. When a single meridian is selected, show clean landmark labels for key acupoints (start, mid, end)
    if (!showAll && mMap[this.selectedMeridian]) {
      const m = mMap[this.selectedMeridian];
      const ids = m.pointIds;
      const step = Math.max(1, Math.floor(ids.length / 5));
      for (let k = 0; k < ids.length; k += step) {
        const pt = data.points[ids[k]];
        if (pt.idx === this.selectedIdx || pt.idx === this.hoverIdx) continue;
        const pr = this._project(pt.pos[0], pt.pos[1], pt.pos[2]);
        if (!pr) continue;
        c.font = '10px sans-serif';
        c.textAlign = 'left';
        c.fillStyle = 'rgba(15,23,42,0.72)';
        const lbl = pt.name;
        const tw = c.measureText(lbl).width + 6;
        c.fillRect(pr.sx + 5, pr.sy - 8, tw, 13);
        c.fillStyle = openedSet.has(pt.idx) ? '#fde047' : '#cbd5e1';
        c.fillText(lbl, pr.sx + 8, pr.sy + 2);
      }
    }
  }
}

window.XX = window.XX || {};
window.XX.AcupointViewer3D = AcupointViewer3D;
})();
