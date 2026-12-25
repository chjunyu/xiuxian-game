// Upgraded Realistic WebGL 3D Renderer:
// - Auto-growing vertex buffer (handles rich sculpted meshes across large worlds)
// - Smooth geometric primitives: box, sphere/ellipsoid, tapered cylinder/cone, pitched gable roof
// - Physically-inspired Blinn-Phong + Hemisphere Sky/Ground Bounce + Rim + Specular shader
(function () {
const { M4, hexToRgb } = window.XX;

const CUBE_FACES = [
  { n: [ 0, 0, 1], v: [[-0.5,-0.5, 0.5],[ 0.5,-0.5, 0.5],[ 0.5, 0.5, 0.5],[-0.5, 0.5, 0.5]] },
  { n: [ 0, 0,-1], v: [[ 0.5,-0.5,-0.5],[-0.5,-0.5,-0.5],[-0.5, 0.5,-0.5],[ 0.5, 0.5,-0.5]] },
  { n: [ 0, 1, 0], v: [[-0.5, 0.5, 0.5],[ 0.5, 0.5, 0.5],[ 0.5, 0.5,-0.5],[-0.5, 0.5,-0.5]] },
  { n: [ 0,-1, 0], v: [[-0.5,-0.5,-0.5],[ 0.5,-0.5,-0.5],[ 0.5,-0.5, 0.5],[-0.5,-0.5, 0.5]] },
  { n: [ 1, 0, 0], v: [[ 0.5,-0.5, 0.5],[ 0.5,-0.5,-0.5],[ 0.5, 0.5,-0.5],[ 0.5, 0.5, 0.5]] },
  { n: [-1, 0, 0], v: [[-0.5,-0.5,-0.5],[-0.5,-0.5, 0.5],[-0.5, 0.5, 0.5],[-0.5, 0.5,-0.5]] }
];

class MeshBatch {
  constructor(initialVerts = 120000) {
    this.data = new Float32Array(initialVerts * 10);
    this.count = 0;
    this.boxCount = 0;
    this.stack = [M4.identity()];
    this.cur = this.stack[0];
    this.objMode = false;
    this.objVerts = [];
    this.objFaces = [];
  }

  _ensure(extraVerts) {
    const needed = (this.count + extraVerts) * 10;
    if (needed <= this.data.length) return;
    let newLen = this.data.length;
    while (newLen < needed) newLen = Math.floor(newLen * 1.6);
    const next = new Float32Array(newLen);
    next.set(this.data.subarray(0, this.count * 10));
    this.data = next;
  }

  reset(objMode = false) {
    this.count = 0;
    this.boxCount = 0;
    this.stack = [M4.identity()];
    this.cur = this.stack[0];
    this.objMode = objMode;
    this.objVerts = [];
    this.objFaces = [];
  }

  push() {
    this.stack.push(M4.clone(this.cur));
    this.cur = this.stack[this.stack.length - 1];
  }
  pop() {
    if (this.stack.length > 1) this.stack.pop();
    this.cur = this.stack[this.stack.length - 1];
  }
  translate(x, y, z) { this.cur = M4.translate(this.cur, x, y, z); this.stack[this.stack.length - 1] = this.cur; }
  rotateX(a) { this.cur = M4.rotateX(this.cur, a); this.stack[this.stack.length - 1] = this.cur; }
  rotateY(a) { this.cur = M4.rotateY(this.cur, a); this.stack[this.stack.length - 1] = this.cur; }
  rotateZ(a) { this.cur = M4.rotateZ(this.cur, a); this.stack[this.stack.length - 1] = this.cur; }
  scale(x, y, z) { this.cur = M4.scale(this.cur, x, y, z); this.stack[this.stack.length - 1] = this.cur; }

  _emitTri(m, p0, n0, p1, n1, p2, n2, r, g, b, emissive) {
    if (this.objMode) {
      const base = this.objVerts.length + 1;
      let x = m[0]*p0[0] + m[4]*p0[1] + m[8]*p0[2] + m[12];
      let y = m[1]*p0[0] + m[5]*p0[1] + m[9]*p0[2] + m[13];
      let z = m[2]*p0[0] + m[6]*p0[1] + m[10]*p0[2] + m[14];
      this.objVerts.push(`v ${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`);
      x = m[0]*p1[0] + m[4]*p1[1] + m[8]*p1[2] + m[12];
      y = m[1]*p1[0] + m[5]*p1[1] + m[9]*p1[2] + m[13];
      z = m[2]*p1[0] + m[6]*p1[1] + m[10]*p1[2] + m[14];
      this.objVerts.push(`v ${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`);
      x = m[0]*p2[0] + m[4]*p2[1] + m[8]*p2[2] + m[12];
      y = m[1]*p2[0] + m[5]*p2[1] + m[9]*p2[2] + m[13];
      z = m[2]*p2[0] + m[6]*p2[1] + m[10]*p2[2] + m[14];
      this.objVerts.push(`v ${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`);
      this.objFaces.push(`f ${base} ${base + 1} ${base + 2}`);
      return;
    }

    this._ensure(3);
    let idx = this.count * 10;
    const arr = this.data;
    const m0 = m[0], m1 = m[1], m2 = m[2], m4 = m[4], m5 = m[5], m6 = m[6], m8 = m[8], m9 = m[9], m10 = m[10], m12 = m[12], m13 = m[13], m14 = m[14];

    // Vertex 0
    let nx = m0*n0[0] + m4*n0[1] + m8*n0[2], ny = m1*n0[0] + m5*n0[1] + m9*n0[2], nz = m2*n0[0] + m6*n0[1] + m10*n0[2];
    let invL = 1 / (Math.sqrt(nx*nx + ny*ny + nz*nz) || 1);
    arr[idx++] = m0*p0[0] + m4*p0[1] + m8*p0[2] + m12;
    arr[idx++] = m1*p0[0] + m5*p0[1] + m9*p0[2] + m13;
    arr[idx++] = m2*p0[0] + m6*p0[1] + m10*p0[2] + m14;
    arr[idx++] = nx * invL; arr[idx++] = ny * invL; arr[idx++] = nz * invL;
    arr[idx++] = r; arr[idx++] = g; arr[idx++] = b; arr[idx++] = emissive;

    // Vertex 1
    nx = m0*n1[0] + m4*n1[1] + m8*n1[2]; ny = m1*n1[0] + m5*n1[1] + m9*n1[2]; nz = m2*n1[0] + m6*n1[1] + m10*n1[2];
    invL = 1 / (Math.sqrt(nx*nx + ny*ny + nz*nz) || 1);
    arr[idx++] = m0*p1[0] + m4*p1[1] + m8*p1[2] + m12;
    arr[idx++] = m1*p1[0] + m5*p1[1] + m9*p1[2] + m13;
    arr[idx++] = m2*p1[0] + m6*p1[1] + m10*p1[2] + m14;
    arr[idx++] = nx * invL; arr[idx++] = ny * invL; arr[idx++] = nz * invL;
    arr[idx++] = r; arr[idx++] = g; arr[idx++] = b; arr[idx++] = emissive;

    // Vertex 2
    nx = m0*n2[0] + m4*n2[1] + m8*n2[2]; ny = m1*n2[0] + m5*n2[1] + m9*n2[2]; nz = m2*n2[0] + m6*n2[1] + m10*n2[2];
    invL = 1 / (Math.sqrt(nx*nx + ny*ny + nz*nz) || 1);
    arr[idx++] = m0*p2[0] + m4*p2[1] + m8*p2[2] + m12;
    arr[idx++] = m1*p2[0] + m5*p2[1] + m9*p2[2] + m13;
    arr[idx++] = m2*p2[0] + m6*p2[1] + m10*p2[2] + m14;
    arr[idx++] = nx * invL; arr[idx++] = ny * invL; arr[idx++] = nz * invL;
    arr[idx++] = r; arr[idx++] = g; arr[idx++] = b; arr[idx++] = emissive;

    this.count += 3;
  }

  // 1. Crisp Box Primitive
  box(w, h, d, hexColor, ox = 0, oy = 0, oz = 0, emissive = 0) {
    let m = this.cur;
    if (ox || oy || oz) m = M4.translate(m, ox, oy, oz);
    m = M4.scale(m, w, h, d);
    const [r, g, b] = hexToRgb(hexColor);
    this.boxCount++;

    if (this.objMode) {
      const baseIdx = this.objVerts.length + 1;
      const corners = [
        [-0.5,-0.5, 0.5],[ 0.5,-0.5, 0.5],[ 0.5, 0.5, 0.5],[-0.5, 0.5, 0.5],
        [-0.5,-0.5,-0.5],[ 0.5,-0.5,-0.5],[ 0.5, 0.5,-0.5],[-0.5, 0.5,-0.5]
      ];
      for (const c of corners) {
        const x = m[0]*c[0] + m[4]*c[1] + m[8]*c[2] + m[12];
        const y = m[1]*c[0] + m[5]*c[1] + m[9]*c[2] + m[13];
        const z = m[2]*c[0] + m[6]*c[1] + m[10]*c[2] + m[14];
        this.objVerts.push(`v ${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`);
      }
      const quads = [[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,5,1,0],[1,5,6,2],[4,0,3,7]];
      for (const q of quads) this.objFaces.push(`f ${baseIdx+q[0]} ${baseIdx+q[1]} ${baseIdx+q[2]} ${baseIdx+q[3]}`);
      return;
    }

    this._ensure(36);
    let idx = this.count * 10;
    const arr = this.data;

    for (let f = 0; f < 6; f++) {
      const face = CUBE_FACES[f];
      let nx = m[0]*face.n[0] + m[4]*face.n[1] + m[8]*face.n[2];
      let ny = m[1]*face.n[0] + m[5]*face.n[1] + m[9]*face.n[2];
      let nz = m[2]*face.n[0] + m[6]*face.n[1] + m[10]*face.n[2];
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;

      const pts = face.v;
      const triOrder = [0, 1, 2, 0, 2, 3];
      for (let t = 0; t < 6; t++) {
        const p = pts[triOrder[t]];
        arr[idx++] = m[0]*p[0] + m[4]*p[1] + m[8]*p[2] + m[12];
        arr[idx++] = m[1]*p[0] + m[5]*p[1] + m[9]*p[2] + m[13];
        arr[idx++] = m[2]*p[0] + m[6]*p[1] + m[10]*p[2] + m[14];
        arr[idx++] = nx; arr[idx++] = ny; arr[idx++] = nz;
        arr[idx++] = r; arr[idx++] = g; arr[idx++] = b;
        arr[idx++] = emissive;
      }
    }
    this.count += 36;
  }

  // 2. Smooth Sculpted Sphere / Ellipsoid (Heads, Joints, Foliage, Lanterns, Snouts, Orbs)
  sphere(rx, ry, rz, hexColor, ox = 0, oy = 0, oz = 0, emissive = 0, segs = 10, rings = 6) {
    let m = this.cur;
    if (ox || oy || oz) m = M4.translate(m, ox, oy, oz);
    const [r, g, b] = hexToRgb(hexColor);
    this.boxCount++;

    for (let j = 0; j < rings; j++) {
      const th0 = (j / rings) * Math.PI;
      const th1 = ((j + 1) / rings) * Math.PI;
      const sin0 = Math.sin(th0), cos0 = Math.cos(th0);
      const sin1 = Math.sin(th1), cos1 = Math.cos(th1);

      for (let i = 0; i < segs; i++) {
        const ph0 = (i / segs) * Math.PI * 2;
        const ph1 = ((i + 1) / segs) * Math.PI * 2;
        const cp0 = Math.cos(ph0), sp0 = Math.sin(ph0);
        const cp1 = Math.cos(ph1), sp1 = Math.sin(ph1);

        const n00 = [sin0 * cp0, cos0, sin0 * sp0];
        const n10 = [sin0 * cp1, cos0, sin0 * sp1];
        const n01 = [sin1 * cp0, cos1, sin1 * sp0];
        const n11 = [sin1 * cp1, cos1, sin1 * sp1];

        const p00 = [n00[0] * rx, n00[1] * ry, n00[2] * rz];
        const p10 = [n10[0] * rx, n10[1] * ry, n10[2] * rz];
        const p01 = [n01[0] * rx, n01[1] * ry, n01[2] * rz];
        const p11 = [n11[0] * rx, n11[1] * ry, n11[2] * rz];

        if (j > 0) this._emitTri(m, p00, n00, p10, n10, p11, n11, r, g, b, emissive);
        if (j < rings - 1) this._emitTri(m, p00, n00, p11, n11, p01, n01, r, g, b, emissive);
      }
    }
  }

  // 3. Smooth Tapered Cylinder / Cone (Anatomical Limbs, Round Pillars, Tree Trunks, Pine Canopies, Weapons)
  cylinder(rTop, rBot, h, hexColor, ox = 0, oy = 0, oz = 0, emissive = 0, segs = 10) {
    let m = this.cur;
    if (ox || oy || oz) m = M4.translate(m, ox, oy, oz);
    const [r, g, b] = hexToRgb(hexColor);
    this.boxCount++;

    const hh = h * 0.5;
    const slopeY = (rBot - rTop) / (h || 1);
    const topCenter = [0, hh, 0], botCenter = [0, -hh, 0];
    const nUp = [0, 1, 0], nDown = [0, -1, 0];

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);

      const t0 = [c0 * rTop, hh, s0 * rTop];
      const t1 = [c1 * rTop, hh, s1 * rTop];
      const b0 = [c0 * rBot, -hh, s0 * rBot];
      const b1 = [c1 * rBot, -hh, s1 * rBot];

      const nl0 = Math.hypot(c0, slopeY, s0) || 1;
      const nl1 = Math.hypot(c1, slopeY, s1) || 1;
      const ns0 = [c0 / nl0, slopeY / nl0, s0 / nl0];
      const ns1 = [c1 / nl1, slopeY / nl1, s1 / nl1];

      // Side quads (CCW outward)
      if (rTop > 0.001) {
        this._emitTri(m, b0, ns0, t0, ns0, t1, ns1, r, g, b, emissive);
        this._emitTri(m, b0, ns0, t1, ns1, b1, ns1, r, g, b, emissive);
      } else {
        this._emitTri(m, b0, ns0, topCenter, ns0, b1, ns1, r, g, b, emissive);
      }
      if (rTop > 0.001) this._emitTri(m, topCenter, nUp, t1, nUp, t0, nUp, r, g, b, emissive);
      if (rBot > 0.001) this._emitTri(m, botCenter, nDown, b0, nDown, b1, nDown, r, g, b, emissive);
    }
  }

  // 4. Pitched Chinese Gable Roof Prism (人字坡/歇山屋顶, ridge along X axis)
  prismRoof(w, h, d, hexColor, ox = 0, oy = 0, oz = 0, emissive = 0, ridgeRatio = 0.86) {
    let m = this.cur;
    if (ox || oy || oz) m = M4.translate(m, ox, oy, oz);
    const [r, g, b] = hexToRgb(hexColor);
    this.boxCount++;

    const hw = w * 0.5, rw = hw * ridgeRatio, hd = d * 0.5;
    const y0 = 0, y1 = h;
    const fl = [-hw, y0,  hd], fr = [ hw, y0,  hd];
    const bl = [-hw, y0, -hd], br = [ hw, y0, -hd];
    const rl = [-rw, y1,  0],  rr = [ rw, y1,  0];

    const slLen = Math.hypot(hd, h) || 1;
    const nFront = [0, hd / slLen, h / slLen];
    const nBack  = [0, hd / slLen, -h / slLen];
    const nLeft  = [-1, 0.25, 0];
    const nRight = [ 1, 0.25, 0];
    const nDown  = [0, -1, 0];

    // Front slope
    this._emitTri(m, fl, nFront, fr, nFront, rr, nFront, r, g, b, emissive);
    this._emitTri(m, fl, nFront, rr, nFront, rl, nFront, r, g, b, emissive);
    // Back slope
    this._emitTri(m, br, nBack, bl, nBack, rl, nBack, r, g, b, emissive);
    this._emitTri(m, br, nBack, rl, nBack, rr, nBack, r, g, b, emissive);
    // Left & right gable triangles
    this._emitTri(m, bl, nLeft, fl, nLeft, rl, nLeft, r, g, b, emissive);
    this._emitTri(m, fr, nRight, br, nRight, rr, nRight, r, g, b, emissive);
    // Bottom eave underside
    this._emitTri(m, fl, nDown, bl, nDown, br, nDown, r, g, b, emissive);
    this._emitTri(m, fl, nDown, br, nDown, fr, nDown, r, g, b, emissive);
  }
}

class Renderer3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true })
           || canvas.getContext('experimental-webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
    this.isWebGL = !!this.gl;
    if (this.isWebGL) this._initGL();
    else this.ctx2d = canvas.getContext('2d');
  }

  _initGL() {
    const gl = this.gl;
    const vsSrc = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec3 aCol;
      attribute float aEmissive;
      uniform mat4 uVP;
      varying vec3 vCol;
      varying vec3 vNorm;
      varying float vEmissive;
      varying vec3 vWorldPos;
      void main() {
        vCol = aCol;
        vNorm = aNorm;
        vEmissive = aEmissive;
        vWorldPos = aPos;
        gl_Position = uVP * vec4(aPos, 1.0);
      }
    `;
    // Smooth Physically-Inspired Lighting: Warm Sunlight + Sky/Ground Hemisphere Bounce + Specular + Rim + Fog
    const fsSrc = `
      precision mediump float;
      varying vec3 vCol;
      varying vec3 vNorm;
      varying float vEmissive;
      varying vec3 vWorldPos;
      uniform vec3 uLightDir;
      uniform vec3 uFogCol;
      uniform vec2 uFogRange;
      uniform vec3 uCamPos;
      void main() {
        vec3 n = normalize(vNorm);
        vec3 l = normalize(uLightDir);
        vec3 v = normalize(uCamPos - vWorldPos);

        // Smooth wrap Lambertian diffuse for natural skin, cloth, wood, and foliage
        float ndl = dot(n, l);
        float diffuse = clamp((ndl + 0.25) / 1.25, 0.0, 1.0);
        diffuse = smoothstep(0.0, 1.0, diffuse);

        // Hemisphere ambient: cool azure sky from above + warm earth bounce from below
        float skyFactor = n.y * 0.5 + 0.5;
        vec3 skyAmbient = vec3(0.42, 0.48, 0.56);
        vec3 groundBounce = vec3(0.24, 0.21, 0.17);
        vec3 hemi = mix(groundBounce, skyAmbient, skyFactor);

        // Warm directional sunlight + crisp Blinn-Phong specular highlight
        vec3 sunColor = vec3(1.06, 0.99, 0.89);
        vec3 halfVec = normalize(l + v);
        float spec = pow(max(dot(n, halfVec), 0.0), 32.0) * 0.24 * max(ndl, 0.0);

        // Subtle atmospheric Fresnel rim light for crisp 3D depth separation
        float rim = pow(1.0 - max(dot(n, v), 0.0), 3.2) * 0.16 * (0.4 + 0.6 * skyFactor);

        vec3 lit = vCol * (hemi + sunColor * diffuse * 0.88) + vec3(spec) + vec3(rim * 0.8, rim * 0.9, rim);
        vec3 finalCol = mix(lit, vCol * 1.32, clamp(vEmissive, 0.0, 1.0));

        // Subtle ACES-like highlight roll-off to avoid blown-out colors
        finalCol = finalCol / (finalCol + vec3(0.18)) * 1.16;

        if (uFogRange.y > uFogRange.x) {
          float dist = length(uCamPos - vWorldPos);
          float fogFactor = clamp((dist - uFogRange.x) / (uFogRange.y - uFogRange.x), 0.0, 0.86);
          finalCol = mix(finalCol, uFogCol, fogFactor);
        }
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    this.prog = prog;
    this.buf = gl.createBuffer();
    this.locPos = gl.getAttribLocation(prog, 'aPos');
    this.locNorm = gl.getAttribLocation(prog, 'aNorm');
    this.locCol = gl.getAttribLocation(prog, 'aCol');
    this.locEmi = gl.getAttribLocation(prog, 'aEmissive');
    this.uVP = gl.getUniformLocation(prog, 'uVP');
    this.uLightDir = gl.getUniformLocation(prog, 'uLightDir');
    this.uFogCol = gl.getUniformLocation(prog, 'uFogCol');
    this.uFogRange = gl.getUniformLocation(prog, 'uFogRange');
    this.uCamPos = gl.getUniformLocation(prog, 'uCamPos');
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
  }

  render(batch, vpMatrix, camPos, clearRgb, lightDir = [0.55, 0.95, 0.45], fogRange = [0, 0]) {
    if (this.isWebGL) {
      const gl = this.gl;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(clearRgb[0], clearRgb[1], clearRgb[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (batch.count === 0) return;

      gl.useProgram(this.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
      gl.bufferData(gl.ARRAY_BUFFER, batch.data.subarray(0, batch.count * 10), gl.DYNAMIC_DRAW);

      const stride = 10 * 4;
      gl.enableVertexAttribArray(this.locPos);
      gl.vertexAttribPointer(this.locPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(this.locNorm);
      gl.vertexAttribPointer(this.locNorm, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(this.locCol);
      gl.vertexAttribPointer(this.locCol, 3, gl.FLOAT, false, stride, 6 * 4);
      gl.enableVertexAttribArray(this.locEmi);
      gl.vertexAttribPointer(this.locEmi, 1, gl.FLOAT, false, stride, 9 * 4);

      gl.uniformMatrix4fv(this.uVP, false, vpMatrix);
      gl.uniform3fv(this.uLightDir, lightDir);
      gl.uniform3fv(this.uFogCol, clearRgb);
      gl.uniform2fv(this.uFogRange, fogRange);
      gl.uniform3fv(this.uCamPos, camPos);
      gl.drawArrays(gl.TRIANGLES, 0, batch.count);
    } else {
      const c = this.ctx2d, cw = this.canvas.width, ch = this.canvas.height;
      c.fillStyle = `rgb(${Math.round(clearRgb[0]*255)},${Math.round(clearRgb[1]*255)},${Math.round(clearRgb[2]*255)})`;
      c.fillRect(0, 0, cw, ch);
      const tris = [];
      const arr = batch.data;
      const ld = Math.hypot(lightDir[0], lightDir[1], lightDir[2]) || 1;
      const lx = lightDir[0]/ld, ly = lightDir[1]/ld, lz = lightDir[2]/ld;
      for (let i = 0; i < batch.count; i += 3) {
        const o0 = i * 10, o1 = (i + 1) * 10, o2 = (i + 2) * 10;
        const p0 = M4.transformPoint(vpMatrix, arr[o0], arr[o0+1], arr[o0+2]);
        const p1 = M4.transformPoint(vpMatrix, arr[o1], arr[o1+1], arr[o1+2]);
        const p2 = M4.transformPoint(vpMatrix, arr[o2], arr[o2+1], arr[o2+2]);
        if (p0[3] <= 0.1 || p1[3] <= 0.1 || p2[3] <= 0.1) continue;
        const x0 = (p0[0]*0.5+0.5)*cw, y0 = (0.5-p0[1]*0.5)*ch;
        const x1 = (p1[0]*0.5+0.5)*cw, y1 = (0.5-p1[1]*0.5)*ch;
        const x2 = (p2[0]*0.5+0.5)*cw, y2 = (0.5-p2[1]*0.5)*ch;
        if ((x1 - x0)*(y2 - y0) - (y1 - y0)*(x2 - x0) >= 0) continue;
        const ndl = Math.max(0, arr[o0+3]*lx + arr[o0+4]*ly + arr[o0+5]*lz);
        const shade = arr[o0+9] > 0.5 ? 1.2 : (0.45 + ndl * 0.65);
        const cr = Math.min(255, Math.round(arr[o0+6]*255*shade));
        const cg = Math.min(255, Math.round(arr[o0+7]*255*shade));
        const cb = Math.min(255, Math.round(arr[o0+8]*255*shade));
        tris.push({ z: (p0[2]+p1[2]+p2[2])/3, x0, y0, x1, y1, x2, y2, col: `rgb(${cr},${cg},${cb})` });
      }
      tris.sort((a, b) => b.z - a.z);
      for (const t of tris) {
        c.fillStyle = t.col;
        c.beginPath(); c.moveTo(t.x0, t.y0); c.lineTo(t.x1, t.y1); c.lineTo(t.x2, t.y2); c.closePath(); c.fill();
      }
    }
  }
}

window.XX = window.XX || {};
window.XX.MeshBatch = MeshBatch;
window.XX.Renderer3D = Renderer3D;
})();
