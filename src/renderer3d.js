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
  constructor(maxBoxes = 4600) {
    this.data = new Float32Array(maxBoxes * 36 * 10);
    this.count = 0;
    this.boxCount = 0;
    this.stack = [M4.identity()];
    this.cur = this.stack[0];
    this.objMode = false;
    this.objVerts = [];
    this.objFaces = [];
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

    if ((this.count + 36) * 10 > this.data.length) return;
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
        vNorm = normalize(aNorm);
        vEmissive = aEmissive;
        vWorldPos = aPos;
        gl_Position = uVP * vec4(aPos, 1.0);
      }
    `;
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
        float ndl = max(dot(n, normalize(uLightDir)), 0.0);
        float stepped = ndl > 0.65 ? 1.0 : (ndl > 0.2 ? 0.76 : 0.52);
        float hemi = 0.28 + 0.18 * (n.y * 0.5 + 0.5);
        vec3 viewDir = normalize(uCamPos - vWorldPos);
        float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0) * 0.20;
        vec3 lit = vCol * (hemi + stepped * 0.78) + vec3(rim * 0.7, rim * 0.85, rim);
        vec3 finalCol = mix(lit, vCol * 1.35, clamp(vEmissive, 0.0, 1.0));
        if (uFogRange.y > uFogRange.x) {
          float dist = length(uCamPos - vWorldPos);
          float fogFactor = clamp((dist - uFogRange.x) / (uFogRange.y - uFogRange.x), 0.0, 0.88);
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
