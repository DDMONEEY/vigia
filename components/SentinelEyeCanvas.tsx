'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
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

/** Tamanho da pupila de cada modo (raio relativo à íris). */
const MODE_PUPIL: Record<HeroCubeMode, number> = {
  usb: 0.17,
  radar: 0.3,
  antiburla: 0.23,
};

const IRIS_R = 0.74;
const EYE_R = 1.35;
const IRIS_Z = 1.115;

/** Gerador pseudoaleatório determinístico, para a íris sair sempre igual. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Textura da íris: fibras radiais, criptas escuras e marcações de mira. */
function createIrisTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const rnd = seeded(11);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, size, size);

    const g = ctx.createRadialGradient(cx, cx, size * 0.08, cx, cx, size * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.2, 'rgba(255,255,255,0.8)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.3)');
    g.addColorStop(0.84, 'rgba(255,255,255,0.12)');
    g.addColorStop(0.93, 'rgba(255,255,255,0.6)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cx, size / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineCap = 'round';
    for (let i = 0; i < 1500; i++) {
      const a = rnd() * Math.PI * 2;
      const r0 = size * (0.1 + rnd() * 0.08);
      const r1 = size * (0.3 + rnd() * 0.17);
      const bend = (rnd() - 0.5) * 0.25;
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.35})`;
      ctx.lineWidth = 0.4 + rnd() * 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0);
      ctx.quadraticCurveTo(
        cx + Math.cos(a + bend) * ((r0 + r1) / 2),
        cx + Math.sin(a + bend) * ((r0 + r1) / 2),
        cx + Math.cos(a + bend * 1.6) * r1,
        cx + Math.sin(a + bend * 1.6) * r1
      );
      ctx.stroke();
    }

    for (let i = 0; i < 70; i++) {
      const a = rnd() * Math.PI * 2;
      const r = size * (0.2 + rnd() * 0.2);
      ctx.fillStyle = `rgba(0,0,0,${0.25 + rnd() * 0.4})`;
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(a) * r,
        cx + Math.sin(a) * r,
        2 + rnd() * 7,
        1 + rnd() * 3,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = 1;
    for (const f of [0.205, 0.33, 0.43]) {
      ctx.beginPath();
      ctx.arc(cx, cx, size * f, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const major = i % 10 === 0;
      const r0 = size * 0.445;
      const r1 = size * (major ? 0.48 : 0.465);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cx + Math.sin(a) * r1);
      ctx.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Faixa vertical suave, usada na linha de varredura. */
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

/** Ponto redondo e suave para as partículas. */
function createDotTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.6)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

/** Círculo como linha (para anéis tracejados do HUD). */
function createCircleLine(radius: number, segments = 160): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** Leque do radar com transparência decrescente (alpha por vértice). */
function createSweepGeometry(radius: number, arc: number, steps = 48): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  for (let k = 0; k < steps; k++) {
    const a0 = -(k / steps) * arc;
    const a1 = -((k + 1) / steps) * arc;
    const al0 = Math.pow(1 - k / steps, 2) * 0.75;
    const al1 = Math.pow(1 - (k + 1) / steps, 2) * 0.75;
    positions.push(0, 0, 0, Math.cos(a0) * radius, Math.sin(a0) * radius, 0, Math.cos(a1) * radius, Math.sin(a1) * radius, 0);
    colors.push(1, 1, 1, al0 * 0.25, 1, 1, 1, al0, 1, 1, 1, al1);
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
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const fitCamera = (w: number, h: number) => {
      const aspect = w / h;
      const t = Math.tan(THREE.MathUtils.degToRad(17));
      const dist = Math.max(5.7 / (2 * t), 7.1 / (2 * t * aspect));
      camera.aspect = aspect;
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    fitCamera(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmrem.dispose();

    const accent = new THREE.Color(MODE_COLOR[modeRef.current]);
    const accentTarget = new THREE.Color();

    // Luzes
    scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x07090d, 0.55));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(-3.5, 4.5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(accent, 5, 14, 1.6);
    rimLight.position.set(-3, -1.6, 2.4);
    scene.add(rimLight);
    const frontLight = new THREE.PointLight(accent, 2.4, 6, 1.6);
    frontLight.position.set(0, 0, 3.2);
    scene.add(frontLight);
    const backLight = new THREE.PointLight(0x6b8cff, 2.2, 12, 1.6);
    backLight.position.set(2.8, 2.6, -2.2);
    scene.add(backLight);

    // Texturas
    const irisTexture = createIrisTexture();
    irisTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const bandTexture = createBandTexture();
    const dotTexture = createDotTexture();

    // ---------- Globo ocular (gira para olhar) ----------
    const eye = new THREE.Group();
    scene.add(eye);

    const capAngle = Math.asin(IRIS_R / EYE_R);
    const scleraGeo = new THREE.SphereGeometry(EYE_R, 96, 64, 0, Math.PI * 2, capAngle, Math.PI - capAngle);
    scleraGeo.rotateX(Math.PI / 2);
    const scleraMat = new THREE.MeshPhysicalMaterial({
      color: 0x07090d,
      metalness: 0.55,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.7,
      side: THREE.DoubleSide,
    });
    eye.add(new THREE.Mesh(scleraGeo, scleraMat));

    // Costuras de painel no globo (anéis de latitude atrás da íris)
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x2a313d, metalness: 0.9, roughness: 0.3 });
    const seamGeos: THREE.BufferGeometry[] = [];
    for (const z of [0.82, 0.38]) {
      const r = Math.sqrt(EYE_R * EYE_R - z * z) + 0.004;
      const geo = new THREE.TorusGeometry(r, 0.006, 8, 160);
      seamGeos.push(geo);
      const seam = new THREE.Mesh(geo, seamMat);
      seam.position.z = z;
      eye.add(seam);
    }

    // Anel metálico do limbo + filete luminoso
    const limbusGeo = new THREE.TorusGeometry(IRIS_R + 0.012, 0.03, 20, 128);
    const limbusMat = new THREE.MeshStandardMaterial({ color: 0x3a414d, metalness: 0.95, roughness: 0.18 });
    const limbus = new THREE.Mesh(limbusGeo, limbusMat);
    limbus.position.z = IRIS_Z + 0.012;
    eye.add(limbus);
    const limbusGlowGeo = new THREE.RingGeometry(IRIS_R + 0.045, IRIS_R + 0.06, 128);
    const limbusGlowMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const limbusGlow = new THREE.Mesh(limbusGlowGeo, limbusGlowMat);
    limbusGlow.position.z = IRIS_Z + 0.02;
    eye.add(limbusGlow);

    // Íris
    const iris = new THREE.Group();
    iris.position.z = IRIS_Z;
    eye.add(iris);
    const irisGeo = new THREE.CircleGeometry(IRIS_R, 128);
    const irisMat = new THREE.MeshStandardMaterial({
      color: 0x020304,
      emissive: accent,
      emissiveMap: irisTexture,
      emissiveIntensity: 1.15,
      roughness: 0.45,
      metalness: 0.1,
    });
    const irisMesh = new THREE.Mesh(irisGeo, irisMat);
    iris.add(irisMesh);

    // Pupila, anel de foco e lente interna
    const pupilGeo = new THREE.CircleGeometry(1, 96);
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.z = 0.004;
    iris.add(pupil);
    const pupilRingGeo = new THREE.RingGeometry(1, 1.14, 96);
    const pupilRingMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const pupilRing = new THREE.Mesh(pupilRingGeo, pupilRingMat);
    pupilRing.position.z = 0.005;
    iris.add(pupilRing);
    const lensGeo = new THREE.RingGeometry(0.42, 0.47, 64);
    const lensMat = new THREE.MeshBasicMaterial({ color: 0x1c2533, transparent: true, opacity: 0.9 });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.z = 0.006;
    iris.add(lens);
    const lensDotGeo = new THREE.CircleGeometry(0.09, 32);
    const lensDotMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    const lensDot = new THREE.Mesh(lensDotGeo, lensDotMat);
    lensDot.position.z = 0.007;
    iris.add(lensDot);

    // Córnea de vidro + reflexo
    const corneaR = 0.9;
    const corneaAngle = Math.asin((IRIS_R + 0.03) / corneaR);
    const corneaGeo = new THREE.SphereGeometry(corneaR, 64, 24, 0, Math.PI * 2, 0, corneaAngle);
    corneaGeo.rotateX(Math.PI / 2);
    const corneaMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.03,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.6,
      depthWrite: false,
    });
    const cornea = new THREE.Mesh(corneaGeo, corneaMat);
    cornea.position.z = IRIS_Z + 0.012 - corneaR * Math.cos(corneaAngle);
    eye.add(cornea);
    const glintGeo = new THREE.CircleGeometry(1, 32);
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff, map: dotTexture, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.scale.set(0.15, 0.1, 1);
    glint.rotation.z = 0.6;
    glint.position.set(-0.28, 0.3, IRIS_Z + 0.37);
    eye.add(glint);
    const glintSmall = new THREE.Mesh(glintGeo, glintMat);
    glintSmall.scale.set(0.05, 0.05, 1);
    glintSmall.position.set(0.22, -0.2, IRIS_Z + 0.36);
    eye.add(glintSmall);

    // ---------- Pálpebras em neon (contorno amendoado) ----------
    const lids = new THREE.Group();
    scene.add(lids);
    const lidW = 2.85;
    const lidH = 3.05;
    const lidCurves = [
      new THREE.QuadraticBezierCurve3(new THREE.Vector3(-lidW, 0, 0.25), new THREE.Vector3(0, lidH, 0.25), new THREE.Vector3(lidW, 0, 0.25)),
      new THREE.QuadraticBezierCurve3(new THREE.Vector3(-lidW, 0, 0.25), new THREE.Vector3(0, -lidH, 0.25), new THREE.Vector3(lidW, 0, 0.25)),
    ];
    const lidMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.95 });
    const lidGlowMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false });
    const lidGeos: THREE.BufferGeometry[] = [];
    for (const curve of lidCurves) {
      const core = new THREE.TubeGeometry(curve, 180, 0.012, 8, false);
      const glow = new THREE.TubeGeometry(curve, 180, 0.05, 8, false);
      lidGeos.push(core, glow);
      lids.add(new THREE.Mesh(core, lidMat));
      lids.add(new THREE.Mesh(glow, lidGlowMat));
    }
    const nodeGeo = new THREE.SphereGeometry(0.045, 16, 16);
    for (const x of [-lidW, lidW]) {
      const node = new THREE.Mesh(nodeGeo, lidMat);
      node.position.set(x, 0, 0.25);
      lids.add(node);
    }
    // Marcas de escala ao longo das pálpebras
    const lidTickGeo = new THREE.BoxGeometry(0.008, 0.09, 0.008);
    const lidTickMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.45 });
    const lidTicks = new THREE.InstancedMesh(lidTickGeo, lidTickMat, 34);
    const tmpObj = new THREE.Object3D();
    let tickIdx = 0;
    for (const curve of lidCurves) {
      for (let i = 1; i <= 17; i++) {
        const u = i / 18;
        const p = curve.getPoint(u);
        const tan = curve.getTangent(u);
        tmpObj.position.copy(p);
        tmpObj.rotation.set(0, 0, Math.atan2(tan.y, tan.x));
        tmpObj.scale.set(1, i % 4 === 0 ? 1.8 : 1, 1);
        tmpObj.updateMatrix();
        lidTicks.setMatrixAt(tickIdx++, tmpObj.matrix);
      }
    }
    lids.add(lidTicks);

    // ---------- HUD: anéis, escala, radar ----------
    const hud = new THREE.Group();
    scene.add(hud);
    const hudLineMats: THREE.LineDashedMaterial[] = [];
    const ringDefs = [
      { r: 1.6, dash: 0.05, gap: 0.04, opacity: 0.55 },
      { r: 1.86, dash: 0.6, gap: 0.18, opacity: 0.32 },
      { r: 2.42, dash: 0.02, gap: 0.06, opacity: 0.4 },
    ];
    const ringLines: THREE.Line[] = [];
    const ringGeos: THREE.BufferGeometry[] = [];
    for (const def of ringDefs) {
      const geo = createCircleLine(def.r);
      const mat = new THREE.LineDashedMaterial({ color: accent, dashSize: def.dash, gapSize: def.gap, transparent: true, opacity: def.opacity });
      const line = new THREE.Line(geo, mat);
      line.computeLineDistances();
      line.position.z = -0.4;
      hud.add(line);
      ringLines.push(line);
      ringGeos.push(geo);
      hudLineMats.push(mat);
    }
    const tickGeo = new THREE.BoxGeometry(0.012, 1, 0.01);
    const tickMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.5 });
    const ticks = new THREE.InstancedMesh(tickGeo, tickMat, 90);
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const len = i % 15 === 0 ? 0.22 : i % 5 === 0 ? 0.13 : 0.07;
      tmpObj.position.set(Math.cos(a) * (2.12 + len / 2), Math.sin(a) * (2.12 + len / 2), -0.4);
      tmpObj.rotation.set(0, 0, a - Math.PI / 2);
      tmpObj.scale.set(1, len, 1);
      tmpObj.updateMatrix();
      ticks.setMatrixAt(i, tmpObj.matrix);
    }
    const tickRing = new THREE.Group();
    tickRing.add(ticks);
    hud.add(tickRing);

    const sweepGeo = createSweepGeometry(2.1, 1.1);
    const sweepMat = new THREE.MeshBasicMaterial({ color: accent, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const sweep = new THREE.Mesh(sweepGeo, sweepMat);
    sweep.position.z = -0.45;
    hud.add(sweep);

    // Cantos de mira (fixos)
    const frame = new THREE.Group();
    scene.add(frame);
    const bracketPts: THREE.Vector3[] = [];
    const bx = 3.05;
    const by = 2.1;
    const bl = 0.32;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        bracketPts.push(new THREE.Vector3(sx * bx, sy * by, 0), new THREE.Vector3(sx * (bx - bl), sy * by, 0));
        bracketPts.push(new THREE.Vector3(sx * bx, sy * by, 0), new THREE.Vector3(sx * bx, sy * (by - bl), 0));
      }
    }
    const bracketGeo = new THREE.BufferGeometry().setFromPoints(bracketPts);
    const bracketMat = new THREE.LineBasicMaterial({ color: 0x9aa4b2, transparent: true, opacity: 0.45 });
    frame.add(new THREE.LineSegments(bracketGeo, bracketMat));

    // Linha de varredura
    const scanGeo = new THREE.PlaneGeometry(10, 0.55);
    const scanMat = new THREE.MeshBasicMaterial({ color: accent, map: bandTexture, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const scan = new THREE.Mesh(scanGeo, scanMat);
    const scanCoreGeo = new THREE.PlaneGeometry(10, 0.01);
    const scanCoreMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const scanCore = new THREE.Mesh(scanCoreGeo, scanCoreMat);
    const scanGroup = new THREE.Group();
    scanGroup.add(scan, scanCore);
    scanGroup.position.z = 1.7;
    frame.add(scanGroup);

    // Partículas
    const particleCount = isSoftwareGl ? 160 : 340;
    const pPositions = new Float32Array(particleCount * 3);
    const prnd = seeded(5);
    for (let i = 0; i < particleCount; i++) {
      const a = prnd() * Math.PI * 2;
      const r = 2.5 + prnd() * 1.3;
      pPositions[i * 3] = Math.cos(a) * r;
      pPositions[i * 3 + 1] = Math.sin(a) * r * 0.62;
      pPositions[i * 3 + 2] = (prnd() - 0.5) * 1.6;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({ color: accent, size: 0.05, map: dotTexture, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Linhas e brilhos sem tone mapping, para a cor bater com a da página
    for (const mat of [pupilRingMat, lensDotMat, limbusGlowMat, lidMat, lidGlowMat, lidTickMat, tickMat, sweepMat, scanMat, scanCoreMat, particleMat, ...hudLineMats] as THREE.Material[]) {
      mat.toneMapped = false;
    }

    if (!isSoftwareGl) renderer.compile(scene, camera);

    // ---------- Olhar: segue o cursor; sozinho, olha em volta ----------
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

    // Piscar
    let nextBlink = 2.5;
    let blinkStart = -1;
    let doubleBlink = false;

    // ---------- Tamanho e visibilidade ----------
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
    const schedule = () => {
      if (disposed || !visible) return;
      if (isSoftwareGl) frameId = window.setTimeout(tick, 50);
      else frameId = requestAnimationFrame(tick);
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (visible && !wasVisible) {
        lastTime = performance.now();
        schedule();
      }
    });
    visibilityObserver.observe(container);

    let pupilR = MODE_PUPIL[modeRef.current];
    let sweepOpacity = 0;
    let scanOpacity = 0;
    let lastTime = performance.now();
    const motion = reduceMotion ? 0.35 : 1;

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const rawDt = Math.min((now - lastTime) / 1000, 1);
      const dt = Math.min(rawDt, 0.08);
      lastTime = now;
      const t = now * 0.001;
      const m = modeRef.current;

      // Cor do modo
      accentTarget.setHex(MODE_COLOR[m]);
      accent.lerp(accentTarget, 1 - Math.exp(-7 * rawDt));
      for (const mat of [irisMat.emissive, pupilRingMat.color, lensDotMat.color, limbusGlowMat.color, lidMat.color, lidGlowMat.color, lidTickMat.color, tickMat.color, sweepMat.color, scanMat.color, scanCoreMat.color, particleMat.color, rimLight.color, frontLight.color]) {
        mat.copy(accent);
      }
      for (const mat of hudLineMats) mat.color.copy(accent);

      // Para onde olhar
      if (!reduceMotion && t - lastPointer > 2.2) {
        if (t > nextSaccade) {
          lookTarget.x = (Math.random() * 2 - 1) * 0.85;
          lookTarget.y = (Math.random() * 2 - 1) * 0.6;
          nextSaccade = t + 0.8 + Math.random() * 1.6;
          saccading = true;
        }
      } else if (reduceMotion && t - lastPointer > 2.2) {
        lookTarget.x = 0;
        lookTarget.y = 0;
      }
      const lookSpeed = saccading ? 16 : 7;
      look.x = THREE.MathUtils.damp(look.x, lookTarget.x, lookSpeed, dt);
      look.y = THREE.MathUtils.damp(look.y, lookTarget.y, lookSpeed, dt);
      eye.rotation.y = look.x * 0.48;
      eye.rotation.x = look.y * 0.36;
      lids.rotation.y = look.x * 0.06;
      lids.rotation.x = look.y * 0.05;
      hud.rotation.y = look.x * 0.12;
      hud.rotation.x = look.y * 0.1;
      glint.position.x = -0.28 - look.x * 0.06;
      glint.position.y = 0.3 - look.y * 0.06;

      // Pupila por modo
      let pupilTarget = MODE_PUPIL[m];
      if (m === 'antiburla') pupilTarget += Math.sin(t * 6) * 0.025;
      pupilR = THREE.MathUtils.damp(pupilR, pupilTarget, 6, rawDt);
      const pr = pupilR * IRIS_R;
      pupil.scale.set(pr, pr, 1);
      pupilRing.scale.set(pr, pr, 1);
      lens.scale.setScalar(pr * 1.7);
      lensDot.scale.setScalar(pr * 1.7);

      // Íris
      const irisSpeed = m === 'radar' ? 0.3 : 0.05;
      irisMesh.rotation.z += dt * irisSpeed * motion;
      irisMat.emissiveIntensity =
        m === 'antiburla'
          ? 1.05 + Math.sin(t * 23) * 0.12 + Math.sin(t * 7.3) * 0.08
          : 1.15 + Math.sin(t * 1.6) * 0.08;
      if (m === 'antiburla' && !reduceMotion) {
        iris.position.x = Math.sin(t * 31) * 0.004;
        iris.position.y = Math.cos(t * 27) * 0.004;
      } else {
        iris.position.x = 0;
        iris.position.y = 0;
      }

      // Piscar
      let blink = 0;
      if (!reduceMotion) {
        if (blinkStart < 0 && t > nextBlink) {
          blinkStart = t;
        }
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
      ringLines[0].rotation.z += dt * 0.35 * motion;
      ringLines[1].rotation.z -= dt * (m === 'radar' ? 0.5 : 0.15) * motion;
      ringLines[2].rotation.z += dt * 0.08 * motion;
      tickRing.rotation.z -= dt * (m === 'radar' ? 0.25 : 0.05) * motion;
      sweep.rotation.z -= dt * 1.6 * motion;
      sweepOpacity = THREE.MathUtils.damp(sweepOpacity, m === 'radar' ? 0.75 : 0.08, 5, rawDt);
      sweepMat.opacity = sweepOpacity;

      scanOpacity = THREE.MathUtils.damp(scanOpacity, m === 'usb' ? 0.55 : 0.12, 5, rawDt);
      scanMat.opacity = scanOpacity * 0.55;
      scanCoreMat.opacity = scanOpacity;
      scanGroup.position.y = Math.sin(t * 0.9 * motion) * 1.7;

      particles.rotation.z += dt * 0.03 * motion;
      particles.rotation.y = Math.sin(t * 0.2) * 0.08;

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

      const geos: THREE.BufferGeometry[] = [scleraGeo, ...seamGeos, limbusGeo, limbusGlowGeo, irisGeo, pupilGeo, pupilRingGeo, lensGeo, lensDotGeo, corneaGeo, glintGeo, nodeGeo, lidTickGeo, tickGeo, sweepGeo, bracketGeo, scanGeo, scanCoreGeo, particleGeo, ...lidGeos, ...ringGeos];
      geos.forEach((g) => g.dispose());
      const mats: THREE.Material[] = [scleraMat, seamMat, limbusMat, limbusGlowMat, irisMat, pupilMat, pupilRingMat, lensMat, lensDotMat, corneaMat, glintMat, lidMat, lidGlowMat, lidTickMat, tickMat, sweepMat, bracketMat, scanMat, scanCoreMat, particleMat, ...hudLineMats];
      mats.forEach((mm) => mm.dispose());
      lidTicks.dispose();
      ticks.dispose();
      irisTexture.dispose();
      bandTexture.dispose();
      dotTexture.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      aria-label="Olho 3D do eVigia que acompanha o cursor"
      className="h-[340px] w-full sm:h-[430px] lg:h-[490px]"
    />
  );
}
