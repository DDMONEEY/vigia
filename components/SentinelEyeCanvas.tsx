'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { HeroCubeMode } from '@/lib/evigia-data';

interface SentinelEyeCanvasProps {
  mode: HeroCubeMode;
}

/** Cor de destaque de cada modo do topo. */
const MODE_COLOR: Record<HeroCubeMode, number> = {
  usb: 0x3ecf8e,
  radar: 0xf59e0b,
  antiburla: 0x38bdf8,
};

/** Tamanho da pupila de cada modo (relativo ao raio da íris). */
const MODE_PUPIL: Record<HeroCubeMode, number> = {
  usb: 0.2,
  radar: 0.34,
  antiburla: 0.26,
};

const EYE_R = 1.35;
const IRIS_R = 0.76;
const IRIS_Z = Math.sqrt(EYE_R * EYE_R - IRIS_R * IRIS_R);

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function circlePoints(radius: number, segments: number, z = 0, start = 0, arc = Math.PI * 2): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = start + (i / segments) * arc;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, z));
  }
  return pts;
}

/** Junta polilinhas num único LineSegments (uma chamada de desenho). */
function polylinesToSegments(lines: THREE.Vector3[][]): THREE.BufferGeometry {
  const arr: number[] = [];
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i++) {
      arr.push(line[i].x, line[i].y, line[i].z, line[i + 1].x, line[i + 1].y, line[i + 1].z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  return geo;
}

function createDotTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.7)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

function createBandTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 128);
  }
  return new THREE.CanvasTexture(c);
}

/** Ladrilho de hexágonos para o fundo. */
function createHexTexture(): THREE.CanvasTexture {
  const r = 30;
  const dx = r * Math.sqrt(3);
  const w = Math.round(dx);
  const h = r * 3;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.strokeStyle = 'rgba(255,255,255,1)';
    ctx.lineWidth = 1.5;
    const hex = (cx: number, cy: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + (i * Math.PI) / 3;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    };
    for (const [cx, cy] of [
      [0, 0], [w, 0], [w / 2, h / 2], [0, h], [w, h],
    ]) {
      hex(cx, cy);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

function createRadialMaskTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.55, '#666');
    g.addColorStop(1, '#000');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(c);
}

/** Atlas 4x4 com códigos para os "dados" flutuantes. */
function createGlyphAtlas(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const words = ['0x3F', 'A7E2', '0101', 'BLOCK', 'USB:0', 'SCAN', '0xFF', 'AUTH', '7C1D', 'ROOT', 'TCP', 'E9', '1101', 'LOCK', '0x2A', 'PID'];
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    ctx.font = '600 34px ui-monospace, "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    words.forEach((w, i) => {
      ctx.fillText(w, (i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64);
    });
  }
  return new THREE.CanvasTexture(c);
}

function createSweepGeometry(radius: number, arc: number, steps = 48): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  for (let k = 0; k < steps; k++) {
    const a0 = -(k / steps) * arc;
    const a1 = -((k + 1) / steps) * arc;
    const al0 = Math.pow(1 - k / steps, 2) * 0.75;
    const al1 = Math.pow(1 - (k + 1) / steps, 2) * 0.75;
    positions.push(0, 0, 0, Math.cos(a0) * radius, Math.sin(a0) * radius, 0, Math.cos(a1) * radius, Math.sin(a1) * radius, 0);
    colors.push(1, 1, 1, al0 * 0.2, 1, 1, 1, al0, 1, 1, 1, al1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  return geo;
}

export function SentinelEyeCanvas({ mode }: SentinelEyeCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<HeroCubeMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();
    const fog = new THREE.Fog(0x000000, 8, 11);
    scene.fog = fog;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const fitCamera = (w: number, h: number) => {
      const aspect = w / h;
      const t = Math.tan(THREE.MathUtils.degToRad(17));
      const dist = Math.max(5.7 / (2 * t), 7.1 / (2 * t * aspect));
      camera.aspect = aspect;
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      // A névoa apaga a metade de trás do globo e dá profundidade ao holograma.
      fog.near = dist - 0.9;
      fog.far = dist + 1.9;
    };
    fitCamera(width, height);

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const accent = new THREE.Color(MODE_COLOR[modeRef.current]);
    const accentTarget = new THREE.Color();
    const white = new THREE.Color(0xffffff);
    const accentLight = new THREE.Color();

    const dotTexture = createDotTexture();
    const bandTexture = createBandTexture();
    const hexTexture = createHexTexture();
    const maskTexture = createRadialMaskTexture();
    const glyphAtlas = createGlyphAtlas();

    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const tinted: { color: THREE.Color }[] = [];
    const tintedLight: { color: THREE.Color }[] = [];
    const add = <G extends THREE.BufferGeometry>(g: G): G => {
      geos.push(g);
      return g;
    };
    const lineMat = (opacity: number, fogOn = true, light = false) => {
      const m = new THREE.LineBasicMaterial({ color: accent.clone(), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: fogOn, toneMapped: false });
      mats.push(m);
      (light ? tintedLight : tinted).push(m);
      return m;
    };
    const basicMat = (opacity: number, fogOn = true, extra: THREE.MeshBasicMaterialParameters = {}) => {
      const m = new THREE.MeshBasicMaterial({ color: accent.clone(), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: fogOn, toneMapped: false, side: THREE.DoubleSide, ...extra });
      mats.push(m);
      tinted.push(m);
      return m;
    };

    // ---------- Fundo: grade hexagonal ----------
    const hexGeo = add(new THREE.PlaneGeometry(16, 11));
    hexTexture.repeat.set(16 / 0.9, 11 / 1.56);
    const hexMat = new THREE.MeshBasicMaterial({ color: accent.clone(), map: hexTexture, alphaMap: maskTexture, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
    mats.push(hexMat);
    tinted.push(hexMat);
    const hexPlane = new THREE.Mesh(hexGeo, hexMat);
    hexPlane.position.z = -2.2;
    scene.add(hexPlane);

    // ---------- Globo holográfico (gira para olhar) ----------
    const eye = new THREE.Group();
    scene.add(eye);

    const capAngle = Math.asin(IRIS_R / EYE_R) + 0.05;
    const prnd = seeded(3);

    // Nuvem de pontos (distribuição de Fibonacci), sem a calota da íris
    const spherePts: number[] = [];
    const N = isSoftwareGl ? 1100 : 2200;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const z = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - z * z);
      const th = golden * i;
      if (Math.acos(z) < capAngle) continue;
      spherePts.push(Math.cos(th) * r * EYE_R, Math.sin(th) * r * EYE_R, z * EYE_R);
    }
    const sphereGeo = add(new THREE.BufferGeometry());
    sphereGeo.setAttribute('position', new THREE.Float32BufferAttribute(spherePts, 3));
    const sphereMat = new THREE.PointsMaterial({ color: accent.clone(), size: 0.028, map: dotTexture, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    mats.push(sphereMat);
    tinted.push(sphereMat);
    eye.add(new THREE.Points(sphereGeo, sphereMat));

    // Malha: paralelos e meridianos
    const wire: THREE.Vector3[][] = [];
    for (let k = 1; k <= 7; k++) {
      const th = capAngle + (k / 8) * (Math.PI - capAngle);
      wire.push(circlePoints(Math.sin(th) * EYE_R, 96, Math.cos(th) * EYE_R));
    }
    for (let k = 0; k < 16; k++) {
      const phi = (k / 16) * Math.PI * 2;
      const line: THREE.Vector3[] = [];
      for (let j = 0; j <= 40; j++) {
        const th = capAngle + (j / 40) * (Math.PI - capAngle);
        line.push(new THREE.Vector3(Math.sin(th) * Math.cos(phi) * EYE_R, Math.sin(th) * Math.sin(phi) * EYE_R, Math.cos(th) * EYE_R));
      }
      wire.push(line);
    }
    const wireGeo = add(polylinesToSegments(wire));
    eye.add(new THREE.LineSegments(wireGeo, lineMat(0.22)));

    // Borda da abertura da íris
    const rimGeo = add(new THREE.BufferGeometry().setFromPoints(circlePoints(Math.sin(capAngle) * EYE_R, 128, Math.cos(capAngle) * EYE_R)));
    eye.add(new THREE.Line(rimGeo, lineMat(0.95, true, true)));

    // ---------- Íris digital ----------
    const iris = new THREE.Group();
    iris.position.z = IRIS_Z - 0.04;
    eye.add(iris);

    // Raios (abertura de câmera)
    const spokes: THREE.Vector3[][] = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const r0 = 0.2;
      const r1 = IRIS_R * (i % 4 === 0 ? 0.98 : 0.86 + prnd() * 0.08);
      spokes.push([new THREE.Vector3(Math.cos(a) * r0, Math.sin(a) * r0, 0), new THREE.Vector3(Math.cos(a) * r1, Math.sin(a) * r1, 0)]);
    }
    const spokeGeo = add(polylinesToSegments(spokes));
    const spokeLines = new THREE.LineSegments(spokeGeo, lineMat(0.45, false));
    iris.add(spokeLines);

    // Anéis concêntricos segmentados (giram em sentidos opostos)
    const irisRings: THREE.Object3D[] = [];
    for (const def of [
      { r: 0.3, segs: 24, frac: 0.6, op: 0.9 },
      { r: 0.44, segs: 48, frac: 0.75, op: 0.6 },
      { r: 0.58, segs: 12, frac: 0.82, op: 0.85 },
      { r: 0.7, segs: 90, frac: 0.5, op: 0.55 },
    ]) {
      const arcs: THREE.Vector3[][] = [];
      const step = (Math.PI * 2) / def.segs;
      for (let i = 0; i < def.segs; i++) arcs.push(circlePoints(def.r, 6, 0.002, i * step, step * def.frac));
      const ring = new THREE.LineSegments(add(polylinesToSegments(arcs)), lineMat(def.op, false, def.op > 0.8));
      iris.add(ring);
      irisRings.push(ring);
    }

    // Arcos de dados preenchidos
    const dataArcs = new THREE.Group();
    iris.add(dataArcs);
    for (const [r0, r1, start, len, op] of [
      [0.47, 0.53, 0.2, 1.1, 0.35],
      [0.47, 0.53, 2.4, 0.6, 0.25],
      [0.61, 0.66, 3.6, 1.6, 0.3],
      [0.61, 0.66, 0.9, 0.4, 0.4],
    ] as const) {
      dataArcs.add(new THREE.Mesh(add(new THREE.RingGeometry(r0, r1, 48, 1, start, len)), basicMat(op, false)));
    }

    // Anel de hexágonos na borda da íris
    const hexes: THREE.Vector3[][] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const cx = Math.cos(a) * (IRIS_R + 0.07);
      const cy = Math.sin(a) * (IRIS_R + 0.07);
      const hexLine: THREE.Vector3[] = [];
      for (let k = 0; k <= 6; k++) {
        const b = a + (k * Math.PI) / 3;
        hexLine.push(new THREE.Vector3(cx + Math.cos(b) * 0.04, cy + Math.sin(b) * 0.04, 0.03));
      }
      hexes.push(hexLine);
    }
    const hexRing = new THREE.LineSegments(add(polylinesToSegments(hexes)), lineMat(0.6, false));
    iris.add(hexRing);

    // Grade polar de pontos que pulsa
    const polar: number[] = [];
    for (let ri = 0; ri < 6; ri++) {
      const r = 0.24 + ri * 0.085;
      const count = 24 + ri * 10;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ri * 0.13;
        polar.push(Math.cos(a) * r, Math.sin(a) * r, 0.004);
      }
    }
    const polarGeo = add(new THREE.BufferGeometry());
    polarGeo.setAttribute('position', new THREE.Float32BufferAttribute(polar, 3));
    const polarMat = new THREE.PointsMaterial({ color: accent.clone(), size: 0.035, map: dotTexture, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
    mats.push(polarMat);
    tintedLight.push(polarMat);
    iris.add(new THREE.Points(polarGeo, polarMat));

    // Pupila: disco escuro + anel brilhante + mira
    const pupil = new THREE.Group();
    pupil.position.z = 0.01;
    iris.add(pupil);
    const pupilDiscMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
    mats.push(pupilDiscMat);
    pupil.add(new THREE.Mesh(add(new THREE.CircleGeometry(1, 64)), pupilDiscMat));
    pupil.add(new THREE.Mesh(add(new THREE.RingGeometry(1, 1.1, 96)), basicMat(1, false)));
    pupil.add(new THREE.Mesh(add(new THREE.RingGeometry(1.1, 1.5, 96)), basicMat(0.12, false)));
    const reticle: THREE.Vector3[][] = [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      reticle.push([new THREE.Vector3(dx * 0.35, dy * 0.35, 0.01), new THREE.Vector3(dx * 0.8, dy * 0.8, 0.01)]);
    }
    reticle.push(circlePoints(0.12, 24, 0.01));
    pupil.add(new THREE.LineSegments(add(polylinesToSegments(reticle)), lineMat(0.95, false, true)));

    // ---------- Pálpebras em neon ----------
    const lids = new THREE.Group();
    scene.add(lids);
    const lidW = 2.85;
    const lidH = 3.05;
    const lidCurves = [
      new THREE.QuadraticBezierCurve3(new THREE.Vector3(-lidW, 0, 0.25), new THREE.Vector3(0, lidH, 0.25), new THREE.Vector3(lidW, 0, 0.25)),
      new THREE.QuadraticBezierCurve3(new THREE.Vector3(-lidW, 0, 0.25), new THREE.Vector3(0, -lidH, 0.25), new THREE.Vector3(lidW, 0, 0.25)),
    ];
    const lidLines: THREE.Vector3[][] = [];
    const lidInner: THREE.Vector3[][] = [];
    for (const curve of lidCurves) {
      lidLines.push(curve.getPoints(160));
      const inner = curve.getPoints(160).map((p) => new THREE.Vector3(p.x * 0.93, p.y * 0.86, p.z));
      for (let i = 0; i < inner.length - 2; i += 4) lidInner.push([inner[i], inner[i + 2]]);
    }
    lids.add(new THREE.LineSegments(add(polylinesToSegments(lidLines)), lineMat(1, false, true)));
    lids.add(new THREE.LineSegments(add(polylinesToSegments(lidInner)), lineMat(0.45, false)));
    const lidGlowMat = basicMat(0.12, false);
    for (const curve of lidCurves) {
      lids.add(new THREE.Mesh(add(new THREE.TubeGeometry(curve, 160, 0.045, 6, false)), lidGlowMat));
    }
    const lidTicks: THREE.Vector3[][] = [];
    for (const curve of lidCurves) {
      for (let i = 1; i <= 23; i++) {
        const u = i / 24;
        const p = curve.getPoint(u);
        const tan = curve.getTangent(u);
        const nrm = new THREE.Vector3(-tan.y, tan.x, 0).normalize().multiplyScalar(i % 4 === 0 ? 0.11 : 0.05);
        lidTicks.push([p.clone(), p.clone().add(nrm)]);
      }
    }
    lids.add(new THREE.LineSegments(add(polylinesToSegments(lidTicks)), lineMat(0.5, false)));
    const nodeGeo = add(new THREE.CircleGeometry(0.05, 6));
    for (const x of [-lidW, lidW]) {
      const node = new THREE.Mesh(nodeGeo, basicMat(1, false));
      node.position.set(x, 0, 0.25);
      lids.add(node);
    }

    // ---------- HUD ----------
    const hud = new THREE.Group();
    scene.add(hud);
    const hudRings: THREE.Object3D[] = [];
    for (const def of [
      { r: 1.62, segs: 64, frac: 0.55, op: 0.5 },
      { r: 1.88, segs: 6, frac: 0.8, op: 0.3 },
      { r: 2.44, segs: 120, frac: 0.35, op: 0.45 },
    ]) {
      const arcs: THREE.Vector3[][] = [];
      const step = (Math.PI * 2) / def.segs;
      for (let i = 0; i < def.segs; i++) arcs.push(circlePoints(def.r, 8, -0.4, i * step, step * def.frac));
      const ring = new THREE.LineSegments(add(polylinesToSegments(arcs)), lineMat(def.op, false));
      hud.add(ring);
      hudRings.push(ring);
    }
    const ticks: THREE.Vector3[][] = [];
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const len = i % 15 === 0 ? 0.22 : i % 5 === 0 ? 0.13 : 0.07;
      ticks.push([new THREE.Vector3(Math.cos(a) * 2.12, Math.sin(a) * 2.12, -0.4), new THREE.Vector3(Math.cos(a) * (2.12 + len), Math.sin(a) * (2.12 + len), -0.4)]);
    }
    const tickRing = new THREE.LineSegments(add(polylinesToSegments(ticks)), lineMat(0.5, false));
    hud.add(tickRing);
    const sweepMat = basicMat(0, false, { vertexColors: true });
    const sweep = new THREE.Mesh(add(createSweepGeometry(2.1, 1.1)), sweepMat);
    sweep.position.z = -0.45;
    hud.add(sweep);

    // Cantos de mira
    const frame = new THREE.Group();
    scene.add(frame);
    const brackets: THREE.Vector3[][] = [];
    const bx = 3.05;
    const by = 2.1;
    const bl = 0.32;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        brackets.push([new THREE.Vector3(sx * bx, sy * by, 0), new THREE.Vector3(sx * (bx - bl), sy * by, 0)]);
        brackets.push([new THREE.Vector3(sx * bx, sy * by, 0), new THREE.Vector3(sx * bx, sy * (by - bl), 0)]);
      }
    }
    frame.add(new THREE.LineSegments(add(polylinesToSegments(brackets)), lineMat(0.55, false)));

    // Linha de varredura
    const scanMat = basicMat(0, false, { map: bandTexture });
    const scanCoreMat = basicMat(0, false);
    const scanGroup = new THREE.Group();
    scanGroup.add(new THREE.Mesh(add(new THREE.PlaneGeometry(10, 0.55)), scanMat), new THREE.Mesh(add(new THREE.PlaneGeometry(10, 0.01)), scanCoreMat));
    scanGroup.position.z = 1.7;
    frame.add(scanGroup);

    // Códigos flutuando
    const glyphs: { sprite: THREE.Sprite; mat: THREE.SpriteMaterial; a: number; r: number; y: number; speed: number; phase: number }[] = [];
    const glyphTextures: THREE.Texture[] = [];
    const grnd = seeded(9);
    const glyphCount = isSoftwareGl ? 14 : 26;
    for (let i = 0; i < glyphCount; i++) {
      const tex = glyphAtlas.clone();
      const cell = i % 16;
      tex.repeat.set(0.25, 0.25);
      tex.offset.set((cell % 4) * 0.25, 0.75 - Math.floor(cell / 4) * 0.25);
      tex.needsUpdate = true;
      glyphTextures.push(tex);
      const mat = new THREE.SpriteMaterial({ map: tex, color: accent.clone(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
      mats.push(mat);
      tinted.push(mat);
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(0.42, 0.42, 1);
      scene.add(sprite);
      glyphs.push({ sprite, mat, a: grnd() * Math.PI * 2, r: 2.6 + grnd() * 0.7, y: (grnd() - 0.5) * 3.6, speed: 0.04 + grnd() * 0.06, phase: grnd() * Math.PI * 2 });
    }

    // Partículas
    const particleCount = isSoftwareGl ? 140 : 300;
    const pPos = new Float32Array(particleCount * 3);
    const qrnd = seeded(5);
    for (let i = 0; i < particleCount; i++) {
      const a = qrnd() * Math.PI * 2;
      const r = 2.5 + qrnd() * 1.4;
      pPos[i * 3] = Math.cos(a) * r;
      pPos[i * 3 + 1] = Math.sin(a) * r * 0.62;
      pPos[i * 3 + 2] = (qrnd() - 0.5) * 1.6;
    }
    const particleGeo = add(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particleMat = new THREE.PointsMaterial({ color: accent.clone(), size: 0.04, map: dotTexture, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
    mats.push(particleMat);
    tinted.push(particleMat);
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ---------- Olhar ----------
    const look = { x: 0, y: 0 };
    const lookTarget = { x: 0, y: 0 };
    let lastPointer = -10;
    let nextSaccade = 0;
    let saccading = false;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      lookTarget.x = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.5), -1, 1);
      lookTarget.y = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight * 0.5), -1, 1);
      lastPointer = performance.now() * 0.001;
      saccading = false;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let nextBlink = 2.5;
    let blinkStart = -1;
    let doubleBlink = false;
    let glitchUntil = 0;

    const onResize = () => {
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 300);
      fitCamera(w, h);
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let visible = true;
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const schedule = () => {
      if (disposed || !visible) return;
      if (isSoftwareGl) frameId = window.setTimeout(tick, 50);
      else frameId = requestAnimationFrame(tick);
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was) {
        lastTime = performance.now();
        schedule();
      }
    });
    visibilityObserver.observe(container);

    let pupilR = MODE_PUPIL[modeRef.current];
    let sweepOpacity = 0;
    let scanOpacity = 0;
    const motion = reduceMotion ? 0.35 : 1;

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const rawDt = Math.min((now - lastTime) / 1000, 1);
      const dt = Math.min(rawDt, 0.08);
      lastTime = now;
      const t = now * 0.001;
      const m = modeRef.current;

      // Cor
      accentTarget.setHex(MODE_COLOR[m]);
      accent.lerp(accentTarget, 1 - Math.exp(-7 * rawDt));
      accentLight.copy(accent).lerp(white, 0.45);
      for (const o of tinted) o.color.copy(accent);
      for (const o of tintedLight) o.color.copy(accentLight);

      // Olhar
      if (t - lastPointer > 2.2) {
        if (reduceMotion) {
          lookTarget.x = 0;
          lookTarget.y = 0;
        } else if (t > nextSaccade) {
          lookTarget.x = (Math.random() * 2 - 1) * 0.85;
          lookTarget.y = (Math.random() * 2 - 1) * 0.6;
          nextSaccade = t + 0.8 + Math.random() * 1.6;
          saccading = true;
        }
      }
      const lookSpeed = saccading ? 16 : 7;
      look.x = THREE.MathUtils.damp(look.x, lookTarget.x, lookSpeed, dt);
      look.y = THREE.MathUtils.damp(look.y, lookTarget.y, lookSpeed, dt);
      eye.rotation.y = look.x * 0.5;
      eye.rotation.x = look.y * 0.38;
      lids.rotation.y = look.x * 0.06;
      lids.rotation.x = look.y * 0.05;
      hud.rotation.y = look.x * 0.12;
      hud.rotation.x = look.y * 0.1;

      // Pupila
      let pupilTarget = MODE_PUPIL[m];
      if (m === 'antiburla') pupilTarget += Math.sin(t * 6) * 0.025;
      pupilR = THREE.MathUtils.damp(pupilR, pupilTarget, 6, rawDt);
      pupil.scale.setScalar(pupilR * IRIS_R);

      // Íris
      const spin = (m === 'radar' ? 2.4 : 1) * motion;
      irisRings[0].rotation.z += dt * 0.6 * spin;
      irisRings[1].rotation.z -= dt * 0.3 * spin;
      irisRings[2].rotation.z += dt * 0.18 * spin;
      irisRings[3].rotation.z -= dt * 0.1 * spin;
      dataArcs.rotation.z -= dt * 0.25 * spin;
      hexRing.rotation.z += dt * 0.05 * spin;
      spokeLines.rotation.z += dt * 0.03 * spin;
      polarMat.opacity = 0.55 + Math.sin(t * 3) * 0.25;

      // Falha digital no modo anti-burla
      if (m === 'antiburla' && !reduceMotion && t > glitchUntil + 0.6 && Math.random() < dt * 1.2) {
        glitchUntil = t + 0.12;
      }
      const glitching = t < glitchUntil;
      eye.position.x = glitching ? (Math.random() - 0.5) * 0.14 : 0;
      iris.position.x = glitching ? (Math.random() - 0.5) * 0.06 : 0;

      // Piscar
      let blink = 0;
      if (!reduceMotion) {
        if (blinkStart < 0 && t > nextBlink) blinkStart = t;
        if (blinkStart >= 0) {
          const p = (t - blinkStart) / 0.2;
          if (p >= 1) {
            if (doubleBlink) {
              doubleBlink = false;
              blinkStart = t + 0.08;
            } else {
              blinkStart = -1;
              doubleBlink = Math.random() < 0.25;
              nextBlink = t + 3.2 + Math.random() * 4;
            }
          } else if (p > 0) {
            blink = Math.sin(Math.PI * p);
          }
        }
      }
      eye.scale.y = 1 - blink * 0.92;
      lids.scale.y = 1 - blink * 0.96;

      // HUD
      hudRings[0].rotation.z += dt * 0.35 * motion;
      hudRings[1].rotation.z -= dt * (m === 'radar' ? 0.5 : 0.15) * motion;
      hudRings[2].rotation.z += dt * 0.08 * motion;
      tickRing.rotation.z -= dt * (m === 'radar' ? 0.25 : 0.05) * motion;
      sweep.rotation.z -= dt * 1.6 * motion;
      sweepOpacity = THREE.MathUtils.damp(sweepOpacity, m === 'radar' ? 0.8 : 0.08, 5, rawDt);
      sweepMat.opacity = sweepOpacity;
      scanOpacity = THREE.MathUtils.damp(scanOpacity, m === 'usb' ? 0.6 : 0.14, 5, rawDt);
      scanMat.opacity = scanOpacity * 0.5;
      scanCoreMat.opacity = scanOpacity;
      scanGroup.position.y = Math.sin(t * 0.9 * motion) * 1.7;

      // Códigos flutuando
      for (const g of glyphs) {
        g.a += dt * g.speed * motion;
        g.sprite.position.set(Math.cos(g.a) * g.r, g.y + Math.sin(t * 0.4 + g.phase) * 0.15, Math.sin(g.a) * 0.6 - 0.3);
        g.mat.opacity = Math.max(0, Math.sin(t * 0.5 + g.phase)) * 0.55;
      }

      particles.rotation.z += dt * 0.03 * motion;
      hexMat.opacity = 0.07 + Math.sin(t * 0.8) * 0.02;

      renderer.render(scene, camera);
      schedule();
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      geos.forEach((g) => g.dispose());
      mats.forEach((mm) => mm.dispose());
      glyphTextures.forEach((tx) => tx.dispose());
      [dotTexture, bandTexture, hexTexture, maskTexture, glyphAtlas].forEach((tx) => tx.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      aria-label="Olho holográfico do eVigia que acompanha o cursor"
      className="h-[340px] w-full sm:h-[430px] lg:h-[490px]"
    />
  );
}
