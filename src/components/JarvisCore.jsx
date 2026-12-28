import { useEffect, useRef, useState } from 'react'

// Build 1) indexed displaced sphere mesh for volumetric glowing plasma folds,
// 2) dense layered topographic contour particles, and 3) sharp crest ribbons.
function buildSphereAssets() {
  // --- 1. Indexed UV sphere mesh (rich smooth translucent plasma body!) ---
  const stacks = 64
  const slices = 84
  const meshPos = []
  const meshIdx = []
  for (let i = 0; i <= stacks; i++) {
    const phi = (i / stacks) * Math.PI
    const sp = Math.sin(phi)
    const cp = Math.cos(phi)
    for (let j = 0; j <= slices; j++) {
      const th = (j / slices) * Math.PI * 2
      meshPos.push(sp * Math.cos(th), cp, sp * Math.sin(th))
    }
  }
  const stride = slices + 1
  for (let i = 0; i < stacks; i++) {
    for (let j = 0; j < slices; j++) {
      const a = i * stride + j
      const b = a + stride
      meshIdx.push(a, b, a + 1)
      meshIdx.push(b, b + 1, a + 1)
    }
  }

  // --- 2. Dense layered contour particle cloud (fingerprint-like dotted folds!) ---
  const positions = []
  const seeds = []
  const shells = []

  const latBands = 128
  for (let i = 2; i < latBands - 1; i++) {
    const phi = (i / latBands) * Math.PI
    const sp = Math.sin(phi)
    const cp = Math.cos(phi)
    const lonCount = Math.max(18, Math.round(sp * 224))
    for (let j = 0; j < lonCount; j++) {
      const th = (j / lonCount) * Math.PI * 2 + (i % 2) * 0.014
      positions.push(sp * Math.cos(th), cp, sp * Math.sin(th))
      seeds.push((i * 1.73 + j * 0.67) % 6.28318)
      shells.push(1.0)
    }
  }

  // Secondary inner contour layer for deep 3D layered valleys
  const innerBands = 56
  for (let i = 2; i < innerBands - 1; i++) {
    const phi = (i / innerBands) * Math.PI
    const sp = Math.sin(phi)
    const cp = Math.cos(phi)
    const lonCount = Math.max(12, Math.round(sp * 100))
    for (let j = 0; j < lonCount; j++) {
      const th = (j / lonCount) * Math.PI * 2
      positions.push(sp * Math.cos(th), cp, sp * Math.sin(th))
      seeds.push((i * 2.41 + j * 1.13) % 6.28318)
      shells.push(0.86)
    }
  }

  // Outer micro-sparks dancing along bright ridges
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < 600; i++) {
    const y = 1 - (i / 599) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const t = golden * i
    positions.push(Math.cos(t) * r, y, Math.sin(t) * r)
    seeds.push((i * 0.83) % 6.28318)
    shells.push(1.07)
  }

  // --- 3. Thin caustic contour ribbons ---
  const ribbonVerts = []
  const ribbonCounts = []
  const segs = 128

  for (let r = 1; r < 16; r++) {
    const phi = (r / 16) * Math.PI
    const sp = Math.sin(phi)
    const cp = Math.cos(phi)
    const start = ribbonVerts.length / 3
    for (let s = 0; s <= segs; s++) {
      const th = (s / segs) * Math.PI * 2
      ribbonVerts.push(sp * Math.cos(th), cp, sp * Math.sin(th))
    }
    ribbonCounts.push([start, segs + 1])
  }

  for (let m = 0; m < 12; m++) {
    const yaw = (m / 12) * Math.PI
    const cy = Math.cos(yaw)
    const sy = Math.sin(yaw)
    const start = ribbonVerts.length / 3
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2
      const lx = Math.sin(a)
      const ly = Math.cos(a)
      ribbonVerts.push(lx * cy, ly, lx * sy)
    }
    ribbonCounts.push([start, segs + 1])
  }

  return {
    meshPos: new Float32Array(meshPos),
    meshIdx: new Uint16Array(meshIdx),
    meshIdxCount: meshIdx.length,
    positions: new Float32Array(positions),
    seeds: new Float32Array(seeds),
    shells: new Float32Array(shells),
    pointCount: positions.length / 3,
    ribbonVerts: new Float32Array(ribbonVerts),
    ribbonCounts,
  }
}

const SHARED_GLSL = `
  float gyroid(vec3 p) {
    return dot(sin(p), cos(p.yzx));
  }

  vec3 deformPoint(
    vec3 n,
    float t,
    out float ridgeOut,
    out float veinOut,
    out float emberOut,
    out float contourOut
  ) {
    // Organic fluid domain warp
    vec3 q = n * 2.55;
    q += 0.54 * vec3(
      sin(n.y * 3.0 + n.z * 2.2 + t * 0.65),
      cos(n.z * 2.8 - n.x * 2.4 + t * 0.56),
      sin(n.x * 3.1 + n.y * 2.1 - t * 0.61)
    );
    q += 0.22 * vec3(
      cos(q.y * 1.85 - t * 0.8),
      sin(q.z * 1.9 + t * 0.72),
      cos(q.x * 1.95 + t * 0.68)
    );

    // Dual-scale gyroid cellular folds -> luminous winding ridges around deep cobalt craters
    float g1 = abs(gyroid(q * 1.35 + vec3(t * 0.24, -t * 0.19, t * 0.15)));
    float g2 = abs(gyroid(q * 2.45 - vec3(t * 0.34, t * 0.26, -t * 0.2)));

    float ridge = pow(clamp(1.0 - g1 * 0.82, 0.0, 1.0), 1.85);
    float vein = pow(clamp(1.0 - g2 * 1.02, 0.0, 1.0), 3.3);
    float contour = 0.5 + 0.5 * sin(g1 * 30.0 - t * 2.1);

    // Broad rounded undulating sphere lumps (keeps organic full silhouette like reference)
    float lump = 0.068 * sin(n.x * 3.3 + t * 0.82) * cos(n.y * 2.9 - t * 0.66)
               + 0.052 * sin(n.z * 3.7 - t * 0.74)
               + 0.032 * cos((n.x + n.y) * 4.4 + t * 0.94);

    // Distinct fiery orange/coral-amber plasma veins wrapping across 2-3 prominent ridge bands
    float eBand1 = 1.0 - abs(sin(q.x * 1.45 - q.y * 1.2 + t * 0.42));
    float eBand2 = 1.0 - abs(cos(q.y * 1.35 + q.z * 1.15 - t * 0.36));
    float ember = smoothstep(0.68, 0.96, max(eBand1, eBand2 * 0.95)) * smoothstep(0.30, 0.78, max(ridge, vein * 1.15));

    float disp = 0.80 + ridge * 0.16 + vein * 0.06 + lump;
    ridgeOut = ridge;
    veinOut = vein;
    emberOut = ember;
    contourOut = contour;
    return n * disp;
  }

  vec3 rotate3D(vec3 p, float ax, float ay, float az) {
    float cy = cos(ay), sy = sin(ay);
    p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
    float cx = cos(ax), sx = sin(ax);
    p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
    float cz = cos(az), sz = sin(az);
    return vec3(p.x * cz - p.y * sz, p.x * sz + p.y * cz, p.z);
  }
`

// Pass 1: Translucent volumetric plasma body mesh (gives rich deep blue + glowing ridge walls!)
const MESH_VERT_SRC = `
  precision highp float;
  attribute vec3 aPos;
  uniform float uTime;
  uniform float uPulse;
  varying float vRidge;
  varying float vVein;
  varying float vEmber;
  varying float vContour;
  varying float vDepth;
  varying float vRim;

  ${SHARED_GLSL}

  void main() {
    float ridge, vein, ember, contour;
    vec3 deformed = deformPoint(normalize(aPos), uTime, ridge, vein, ember, contour);
    vec3 rotated = rotate3D(
      deformed * (0.985 + uPulse * 0.06),
      0.24 + sin(uTime * 0.27) * 0.28,
      uTime * 0.26,
      cos(uTime * 0.19) * 0.16
    );
    vec3 rotN = normalize(rotate3D(
      normalize(aPos),
      0.24 + sin(uTime * 0.27) * 0.28,
      uTime * 0.26,
      cos(uTime * 0.19) * 0.16
    ));
    float persp = 2.65 / (3.3 - rotated.z);
    gl_Position = vec4(rotated.xy * persp * 0.96, -rotated.z * 0.15, 1.0);

    vRidge = ridge;
    vVein = vein;
    vEmber = ember;
    vContour = contour;
    vDepth = smoothstep(-0.9, 0.9, rotated.z);
    vRim = pow(clamp(1.0 - abs(rotN.z), 0.0, 1.0), 1.65);
  }
`

const MESH_FRAG_SRC = `
  precision highp float;
  uniform float uHover;
  uniform float uPulse;
  varying float vRidge;
  varying float vVein;
  varying float vEmber;
  varying float vContour;
  varying float vDepth;
  varying float vRim;

  void main() {
    vec3 cDeep = vec3(0.03, 0.09, 0.44);
    vec3 cRoyal = vec3(0.05, 0.28, 0.88);
    vec3 cCyan = vec3(0.12, 0.78, 1.0);
    vec3 cIce = vec3(0.84, 0.98, 1.0);
    vec3 cRed = vec3(1.0, 0.25, 0.20);
    vec3 cAmber = vec3(1.0, 0.68, 0.26);

    vec3 col = mix(cDeep, cRoyal, clamp(vRidge * 0.82 + vContour * 0.24, 0.0, 1.0));
    col = mix(col, cCyan, smoothstep(0.28, 0.82, max(vRidge * 0.95, vRim * 0.88)));
    col = mix(col, cIce, smoothstep(0.62, 1.0, vVein * 0.95 + vRidge * vRidge * 0.58 + vRim * vRidge * 0.48));

    vec3 fire = mix(vec3(1.0, 0.32, 0.16), vec3(1.0, 0.76, 0.26), clamp(vVein * 1.3 + vRidge * 0.35, 0.0, 1.0));
    col = mix(col, fire, clamp(vEmber * 1.55, 0.0, 0.96));

    float energy = (0.46 + vRidge * 0.64 + vVein * 0.9 + vRim * 0.58) * (1.0 + uHover * 0.2 + uPulse * 0.25);
    float alpha = (0.14 + vRidge * 0.28 + vVein * 0.38 + vRim * 0.3) * (0.34 + vDepth * 0.66);
    gl_FragColor = vec4(col * energy, clamp(alpha, 0.0, 0.74));
  }
`

// Pass 2: Crisp glowing dotted topographic contour particles
const POINT_VERT_SRC = `
  attribute vec3 aPos;
  attribute float aSeed;
  attribute float aShell;
  uniform float uTime;
  uniform float uDpr;
  uniform float uHover;
  uniform float uPulse;
  uniform float uSizePx;
  varying vec3 vColor;
  varying float vAlpha;

  ${SHARED_GLSL}

  void main() {
    float ridge, vein, ember, contour;
    float t = aShell > 1.04 ? uTime * 0.85 : uTime;
    vec3 deformed = deformPoint(normalize(aPos), t, ridge, vein, ember, contour);

    float shellScale = aShell * (1.0 + uPulse * 0.075 * sin(uTime * 9.0 + aSeed));
    if (aShell > 1.04) shellScale = 1.01 + 0.05 * sin(uTime * 1.3 + aSeed);

    vec3 rotated = rotate3D(
      deformed * shellScale,
      0.24 + sin(uTime * 0.27) * 0.28,
      uTime * 0.26,
      cos(uTime * 0.19) * 0.16
    );

    float persp = 2.65 / (3.3 - rotated.z);
    gl_Position = vec4(rotated.xy * persp * 0.96, -rotated.z * 0.15, 1.0);

    float front = smoothstep(-0.7, 0.9, rotated.z);
    float rim = pow(clamp(1.0 - abs(rotated.z * 0.94), 0.0, 1.0), 1.8);
    float twinkle = 0.84 + 0.16 * sin(uTime * 3.0 + aSeed * 2.5);

    vec3 cCobalt = vec3(0.08, 0.34, 0.98);
    vec3 cCyan = vec3(0.18, 0.86, 1.0);
    vec3 cIce = vec3(0.92, 0.99, 1.0);
    vec3 cRed = vec3(1.0, 0.28, 0.20);
    vec3 cAmber = vec3(1.0, 0.72, 0.28);

    vec3 col = mix(cCobalt, cCyan, smoothstep(0.24, 0.82, max(ridge, rim * 0.75)));
    col = mix(col, cIce, smoothstep(0.58, 1.0, vein * 0.95 + ridge * ridge * 0.6));

    vec3 fire = mix(cRed, cAmber, clamp(vein * 1.25 + ridge * 0.35, 0.0, 1.0));
    col = mix(col, fire, clamp(ember * 1.65, 0.0, 0.98));

    if (aShell < 0.9) {
      col = mix(vec3(0.06, 0.18, 0.74), vec3(0.18, 0.56, 1.0), ridge);
      col = mix(col, vec3(0.92, 0.34, 0.28), ember * 0.65);
    }

    float energy = (0.58 + ridge * 0.82 + vein * 1.05 + contour * 0.28 + rim * 0.42) * (0.42 + front * 0.82) * (1.0 + uHover * 0.24 + uPulse * 0.3);
    vColor = col * energy;

    if (aShell > 1.04) {
      vAlpha = (0.14 + vein * 0.45) * twinkle * (0.3 + front * 0.7);
    } else if (aShell < 0.9) {
      vAlpha = (0.18 + ridge * 0.34) * (0.28 + front * 0.72);
    } else {
      float vis = 0.24 + contour * 0.22 + ridge * 0.52 + vein * 0.65 + rim * 0.24;
      vAlpha = clamp(vis * (0.24 + front * 0.85) * twinkle, 0.08, 0.96);
    }

    float pt = (aShell > 1.04 ? 2.2 : aShell < 0.9 ? 2.4 : (1.85 + ridge * 1.25 + vein * 1.4 + rim * 0.55));
    gl_PointSize = clamp(pt * persp * uDpr * (uSizePx / 200.0), 1.4, 5.5 * uDpr);
  }
`

const POINT_FRAG_SRC = `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 1.55);
    gl_FragColor = vec4(vColor, vAlpha * glow);
  }
`

// Pass 3: Sharp glowing filament ribbons
const RIBBON_VERT_SRC = `
  attribute vec3 aPos;
  uniform float uTime;
  uniform float uHover;
  uniform float uPulse;
  varying vec3 vColor;
  varying float vAlpha;

  ${SHARED_GLSL}

  void main() {
    float ridge, vein, ember, contour;
    vec3 deformed = deformPoint(normalize(aPos), uTime, ridge, vein, ember, contour);
    vec3 rotated = rotate3D(
      deformed * (1.008 + uPulse * 0.055),
      0.24 + sin(uTime * 0.27) * 0.28,
      uTime * 0.26,
      cos(uTime * 0.19) * 0.16
    );
    float persp = 2.65 / (3.3 - rotated.z);
    gl_Position = vec4(rotated.xy * persp * 0.96, -rotated.z * 0.15, 1.0);

    float front = smoothstep(-0.65, 0.92, rotated.z);
    float rim = pow(clamp(1.0 - abs(rotated.z * 0.94), 0.0, 1.0), 1.9);

    vec3 cyan = mix(vec3(0.1, 0.55, 1.0), vec3(0.84, 0.99, 1.0), smoothstep(0.32, 0.88, max(ridge, vein)));
    vec3 fire = mix(vec3(1.0, 0.30, 0.14), vec3(1.0, 0.76, 0.24), vein);
    vColor = mix(cyan, fire, clamp(ember * 1.75, 0.0, 0.99));

    float crest = smoothstep(0.28, 0.86, max(ridge, vein));
    vAlpha = (0.08 + crest * 0.56 + rim * 0.24) * (0.24 + front * 0.84) * (1.0 + uHover * 0.28 + uPulse * 0.35);
  }
`

const RIBBON_FRAG_SRC = `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
  }
`

function compileShader(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('JarvisCore shader compile error:', gl.getShaderInfoLog(s))
    return null
  }
  return s
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('JarvisCore link error:', gl.getProgramInfoLog(prog))
    return null
  }
  return prog
}

function startCanvas2DFallback(canvas, hoverRef) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const size = 232
  canvas.width = size * dpr
  canvas.height = size * dpr
  ctx.scale(dpr, dpr)
  const cx = size / 2
  const cy = size / 2

  const pts = []
  for (let i = 1; i < 48; i++) {
    const phi = (i / 48) * Math.PI
    const sp = Math.sin(phi)
    const cp = Math.cos(phi)
    const lon = Math.max(10, Math.round(sp * 72))
    for (let j = 0; j < lon; j++) {
      const th = (j / lon) * Math.PI * 2
      pts.push({ x: sp * Math.cos(th), y: cp, z: sp * Math.sin(th) })
    }
  }

  let t = 0
  let raf
  const loop = () => {
    t += hoverRef.current ? 0.025 : 0.015
    ctx.clearRect(0, 0, size, size)
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      const g = Math.abs(Math.sin(p.x * 3.8 + t) * Math.cos(p.y * 3.5 - t) + Math.sin(p.z * 3.9 + t * 0.7))
      const ridge = Math.pow(Math.max(0, 1 - g * 0.55), 2)
      const r = 68 + ridge * 22
      const rx = p.x * Math.cos(t * 0.3) + p.z * Math.sin(t * 0.3)
      const rz = -p.x * Math.sin(t * 0.3) + p.z * Math.cos(t * 0.3)
      if (rz < -0.25) continue
      const sx = cx + rx * r
      const sy = cy + p.y * r
      const isEmber = Math.sin(p.y * 3.2 - p.x * 2.8 + t) > 0.55 && ridge > 0.55
      ctx.fillStyle = isEmber
        ? `rgba(255, 118, 56, ${0.4 + ridge * 0.6})`
        : `rgba(${30 + Math.round(ridge * 185)}, ${135 + Math.round(ridge * 115)}, 255, ${0.28 + ridge * 0.7})`
      ctx.beginPath()
      ctx.arc(sx, sy, 1 + ridge * 1.4, 0, Math.PI * 2)
      ctx.fill()
    }
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
  return () => cancelAnimationFrame(raf)
}

export function JarvisCore({ onClick, size = 232, voiceState = 'idle' }) {
  const canvasRef = useRef(null)
  const hoverRef = useRef(false)
  const voiceRef = useRef('idle')
  const pulseRef = useRef(0)
  const [hovered, setHovered] = useState(false)
  const [rippleKey, setRippleKey] = useState(0)

  useEffect(() => {
    voiceRef.current = voiceState
    if (voiceState === 'listening') {
      pulseRef.current = Math.max(pulseRef.current, 0.55)
    }
  }, [voiceState])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    })

    if (!gl) return startCanvas2DFallback(canvas, hoverRef)

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    gl.viewport(0, 0, canvas.width, canvas.height)

    const meshProg = createProgram(gl, MESH_VERT_SRC, MESH_FRAG_SRC)
    const pointProg = createProgram(gl, POINT_VERT_SRC, POINT_FRAG_SRC)
    const ribbonProg = createProgram(gl, RIBBON_VERT_SRC, RIBBON_FRAG_SRC)
    if (!meshProg || !pointProg || !ribbonProg) return startCanvas2DFallback(canvas, hoverRef)

    const geo = buildSphereAssets()

    const meshPosBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, meshPosBuf)
    gl.bufferData(gl.ARRAY_BUFFER, geo.meshPos, gl.STATIC_DRAW)

    const meshIdxBuf = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, meshIdxBuf)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.meshIdx, gl.STATIC_DRAW)

    const posBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
    gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW)

    const seedBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf)
    gl.bufferData(gl.ARRAY_BUFFER, geo.seeds, gl.STATIC_DRAW)

    const shellBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, shellBuf)
    gl.bufferData(gl.ARRAY_BUFFER, geo.shells, gl.STATIC_DRAW)

    const ribBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, ribBuf)
    gl.bufferData(gl.ARRAY_BUFFER, geo.ribbonVerts, gl.STATIC_DRAW)

    const mLoc = {
      aPos: gl.getAttribLocation(meshProg, 'aPos'),
      uTime: gl.getUniformLocation(meshProg, 'uTime'),
      uHover: gl.getUniformLocation(meshProg, 'uHover'),
      uPulse: gl.getUniformLocation(meshProg, 'uPulse'),
    }

    const pLoc = {
      aPos: gl.getAttribLocation(pointProg, 'aPos'),
      aSeed: gl.getAttribLocation(pointProg, 'aSeed'),
      aShell: gl.getAttribLocation(pointProg, 'aShell'),
      uTime: gl.getUniformLocation(pointProg, 'uTime'),
      uDpr: gl.getUniformLocation(pointProg, 'uDpr'),
      uHover: gl.getUniformLocation(pointProg, 'uHover'),
      uPulse: gl.getUniformLocation(pointProg, 'uPulse'),
      uSizePx: gl.getUniformLocation(pointProg, 'uSizePx'),
    }

    const rLoc = {
      aPos: gl.getAttribLocation(ribbonProg, 'aPos'),
      uTime: gl.getUniformLocation(ribbonProg, 'uTime'),
      uHover: gl.getUniformLocation(ribbonProg, 'uHover'),
      uPulse: gl.getUniformLocation(ribbonProg, 'uPulse'),
    }

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
    gl.disable(gl.DEPTH_TEST)

    let rafId
    let simTime = 2.6
    let lastTs = performance.now()
    let smoothHover = 0

    const render = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000)
      lastTs = now

      const isListening = voiceRef.current === 'listening'
      const isSpeaking = voiceRef.current === 'speaking'
      const activeBoost = isSpeaking ? 1.0 : isListening ? 0.72 : hoverRef.current ? 0.55 : 0
      smoothHover += (activeBoost - smoothHover) * 0.09
      pulseRef.current = Math.max(
        isSpeaking ? 0.25 + 0.2 * Math.sin(now * 0.015) : isListening ? 0.14 + 0.1 * Math.sin(now * 0.008) : 0,
        pulseRef.current - dt * 1.4
      )
      simTime += dt * (0.85 + smoothHover * 0.85)

      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      // Pass 1: Translucent volumetric plasma membrane (rich sapphire body + bright cyan/coral ridges!)
      gl.useProgram(meshProg)
      gl.disableVertexAttribArray(1)
      gl.disableVertexAttribArray(2)
      gl.bindBuffer(gl.ARRAY_BUFFER, meshPosBuf)
      gl.enableVertexAttribArray(mLoc.aPos)
      gl.vertexAttribPointer(mLoc.aPos, 3, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, meshIdxBuf)
      gl.uniform1f(mLoc.uTime, simTime)
      gl.uniform1f(mLoc.uHover, smoothHover)
      gl.uniform1f(mLoc.uPulse, pulseRef.current)
      gl.drawElements(gl.TRIANGLES, geo.meshIdxCount, gl.UNSIGNED_SHORT, 0)

      // Pass 2: Crisp caustic filament ribbons
      gl.useProgram(ribbonProg)
      gl.disableVertexAttribArray(1)
      gl.disableVertexAttribArray(2)
      gl.bindBuffer(gl.ARRAY_BUFFER, ribBuf)
      gl.enableVertexAttribArray(rLoc.aPos)
      gl.vertexAttribPointer(rLoc.aPos, 3, gl.FLOAT, false, 0, 0)
      gl.uniform1f(rLoc.uTime, simTime)
      gl.uniform1f(rLoc.uHover, smoothHover)
      gl.uniform1f(rLoc.uPulse, pulseRef.current)
      for (let i = 0; i < geo.ribbonCounts.length; i++) {
        const [start, count] = geo.ribbonCounts[i]
        gl.drawArrays(gl.LINE_STRIP, start, count)
      }

      // Pass 3: Luminous topographic dotted contour particles
      gl.useProgram(pointProg)
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf)
      gl.enableVertexAttribArray(pLoc.aPos)
      gl.vertexAttribPointer(pLoc.aPos, 3, gl.FLOAT, false, 0, 0)

      gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf)
      gl.enableVertexAttribArray(pLoc.aSeed)
      gl.vertexAttribPointer(pLoc.aSeed, 1, gl.FLOAT, false, 0, 0)

      gl.bindBuffer(gl.ARRAY_BUFFER, shellBuf)
      gl.enableVertexAttribArray(pLoc.aShell)
      gl.vertexAttribPointer(pLoc.aShell, 1, gl.FLOAT, false, 0, 0)

      gl.uniform1f(pLoc.uTime, simTime)
      gl.uniform1f(pLoc.uDpr, dpr)
      gl.uniform1f(pLoc.uHover, smoothHover)
      gl.uniform1f(pLoc.uPulse, pulseRef.current)
      gl.uniform1f(pLoc.uSizePx, size)

      gl.drawArrays(gl.POINTS, 0, geo.pointCount)

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      gl.deleteBuffer(meshPosBuf)
      gl.deleteBuffer(meshIdxBuf)
      gl.deleteBuffer(posBuf)
      gl.deleteBuffer(seedBuf)
      gl.deleteBuffer(shellBuf)
      gl.deleteBuffer(ribBuf)
      gl.deleteProgram(meshProg)
      gl.deleteProgram(pointProg)
      gl.deleteProgram(ribbonProg)
    }
  }, [size])

  const handleClick = () => {
    pulseRef.current = 1.0
    setRippleKey((k) => k + 1)
    onClick?.()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={() => {
        hoverRef.current = true
        setHovered(true)
      }}
      onMouseLeave={() => {
        hoverRef.current = false
        setHovered(false)
      }}
      aria-label="JARVIS — Neural AI Core"
      title="JARVIS — Click to inspect core"
      style={{ width: size, height: size }}
      className="pointer-events-auto relative flex items-center justify-center cursor-pointer z-10 focus:outline-none bg-transparent border-0"
    >
      {rippleKey > 0 && (
        <span
          key={rippleKey}
          className="jarvis-scan-ripple pointer-events-none absolute inset-[14%] rounded-full border border-[#6BE8FF]"
        />
      )}

      <canvas
        ref={canvasRef}
        style={{
          width: size,
          height: size,
          filter:
            voiceState === 'listening'
              ? 'brightness(1.2) saturate(1.18)'
              : voiceState === 'speaking'
                ? 'brightness(1.24) saturate(1.12)'
                : hovered
                  ? 'brightness(1.14)'
                  : 'none',
          transition: 'filter 240ms ease',
        }}
        className="pointer-events-none relative z-10 block"
      />
    </button>
  )
}
