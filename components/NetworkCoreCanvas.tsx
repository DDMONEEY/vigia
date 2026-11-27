'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { HeroCubeMode } from '@/lib/evigia-data';

interface NetworkCoreCanvasProps {
  mode: HeroCubeMode;
}

/** Cor de destaque de cada modo do topo. */
const MODE_COLOR: Record<HeroCubeMode, number> = {
  usb: 0x3ecf8e,
  radar: 0xf59e0b,
  antiburla: 0x38bdf8,
};

const ALERT_COLOR = 0xf59e0b;
const BLOCK_COLOR = 0xef4444;
const CORE_R = 1.15;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function createDotTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.6)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

/** Textura da íris: fibras radiais, criptas e marcações de mira. */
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
    g.addColorStop(0.55, 'rgba(255,255,255,0.32)');
    g.addColorStop(0.84, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.93, 'rgba(255,255,255,0.65)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cx, size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineCap = 'round';
    for (let i = 0; i < 1400; i++) {
      const a = rnd() * Math.PI * 2;
      const r0 = size * (0.1 + rnd() * 0.08);
      const r1 = size * (0.3 + rnd() * 0.17);
      const bend = (rnd() - 0.5) * 0.25;
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.35})`;
      ctx.lineWidth = 0.5 + rnd() * 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cx + Math.sin(a) * r0);
      ctx.quadraticCurveTo(cx + Math.cos(a + bend) * ((r0 + r1) / 2), cx + Math.sin(a + bend) * ((r0 + r1) / 2), cx + Math.cos(a + bend * 1.6) * r1, cx + Math.sin(a + bend * 1.6) * r1);
      ctx.stroke();
    }
    for (let i = 0; i < 60; i++) {
      const a = rnd() * Math.PI * 2;
      const r = size * (0.2 + rnd() * 0.2);
      ctx.fillStyle = `rgba(0,0,0,${0.25 + rnd() * 0.4})`;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r, cx + Math.sin(a) * r, 2 + rnd() * 7, 1 + rnd() * 3, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.5;
    for (const f of [0.205, 0.33, 0.43]) {
      ctx.beginPath();
      ctx.arc(cx, cx, size * f, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const major = i % 10 === 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = major ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * size * 0.445, cx + Math.sin(a) * size * 0.445);
      ctx.lineTo(cx + Math.cos(a) * size * (major ? 0.485 : 0.468), cx + Math.sin(a) * size * (major ? 0.485 : 0.468));
      ctx.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const EYE_R = 0.66;
const IRIS_R = 0.36;
const MODE_PUPIL: Record<HeroCubeMode, number> = { usb: 0.24, radar: 0.36, antiburla: 0.29 };

interface OrbitNode {
  mesh: THREE.Mesh;
  axis: THREE.Vector3;
  base: THREE.Vector3;
  speed: number;
  phase: number;
  linked: boolean;
  alert: boolean;
  spin: THREE.Vector3;
}

export function NetworkCoreCanvas({ mode }: NetworkCoreCanvasProps) {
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
      const dist = Math.max(6.1 / (2 * t), 6.0 / (2 * t * aspect));
      camera.aspect = aspect;
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    fitCamera(width, height);

    // Em telas Retina a densidade 1.5 já fica nítida e custa bem menos para a placa de vídeo.
    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl && dpr < 1.5, alpha: true, powerPreference: 'low-power' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const accent = new THREE.Color(MODE_COLOR[modeRef.current]);
    const accentTarget = new THREE.Color();
    const accentDark = new THREE.Color();
    const alertColor = new THREE.Color(ALERT_COLOR);
    const blockColor = new THREE.Color(BLOCK_COLOR);
    const dotTexture = createDotTexture();

    // Luzes (para as facetas dos nós e do núcleo)
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const accentLight = new THREE.PointLight(accent, 6, 10, 1.6);
    accentLight.position.set(0.3, 0.5, 2.4);
    scene.add(accentLight);

    const root = new THREE.Group();
    root.position.y = -0.2;
    scene.add(root);
    const core = new THREE.Group();
    root.add(core);

    // Esfera geodésica em wireframe
    const icoGeo = new THREE.IcosahedronGeometry(CORE_R, 1);
    const edgesGeo = new THREE.EdgesGeometry(icoGeo);
    const edgesMat = new THREE.LineBasicMaterial({ color: accent.clone(), transparent: true, opacity: 0.85, toneMapped: false });
    core.add(new THREE.LineSegments(edgesGeo, edgesMat));

    // Vértices da geodésica (únicos), usados nos pontos e nas ligações
    const posAttr = icoGeo.getAttribute('position');
    const verts: THREE.Vector3[] = [];
    for (let i = 0; i < posAttr.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
      if (!verts.some((u) => u.distanceToSquared(v) < 1e-6)) verts.push(v);
    }
    const vertGeo = new THREE.BufferGeometry().setFromPoints(verts);
    const vertMat = new THREE.PointsMaterial({ color: accent.clone(), size: 0.09, map: dotTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    core.add(new THREE.Points(vertGeo, vertMat));

    // Núcleo facetado translúcido
    // ---------- Olho 3D no centro (fica no grupo raiz para não girar com a esfera) ----------
    const eye = new THREE.Group();
    root.add(eye);
    const irisTexture = createIrisTexture();
    irisTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const capAngle = Math.asin(IRIS_R / EYE_R);
    const scleraGeo = new THREE.SphereGeometry(EYE_R, 64, 48, 0, Math.PI * 2, capAngle, Math.PI - capAngle);
    scleraGeo.rotateX(Math.PI / 2);
    const scleraMat = new THREE.MeshStandardMaterial({ color: 0x1c2533, metalness: 0.25, roughness: 0.3, side: THREE.DoubleSide });
    eye.add(new THREE.Mesh(scleraGeo, scleraMat));
    // Contorno de luz (halo) para destacar o volume do globo
    const haloGeo = new THREE.SphereGeometry(EYE_R * 1.06, 48, 32);
    const haloMat = new THREE.MeshBasicMaterial({ color: accent.clone(), transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide, toneMapped: false });
    eye.add(new THREE.Mesh(haloGeo, haloMat));
    // Faixas de latitude em neon no globo
    const bandGeos: THREE.BufferGeometry[] = [];
    const bandMat = new THREE.MeshBasicMaterial({ color: accent.clone(), transparent: true, opacity: 0.8, toneMapped: false });
    for (const z of [0.22, -0.18]) {
      const r = Math.sqrt(EYE_R * EYE_R - z * z) + 0.003;
      const g = new THREE.TorusGeometry(r, 0.006, 6, 96);
      bandGeos.push(g);
      const band = new THREE.Mesh(g, bandMat);
      band.position.z = z;
      eye.add(band);
    }
    const irisZ = Math.cos(capAngle) * EYE_R - 0.012;
    const limbusGeo = new THREE.TorusGeometry(IRIS_R + 0.006, 0.014, 12, 96);
    const limbusMat = new THREE.MeshBasicMaterial({ color: accent.clone(), toneMapped: false });
    const limbus = new THREE.Mesh(limbusGeo, limbusMat);
    limbus.position.z = irisZ + 0.008;
    eye.add(limbus);
    const irisGeo = new THREE.CircleGeometry(IRIS_R, 96);
    const irisMat = new THREE.MeshStandardMaterial({ color: 0x020304, emissive: accent.clone(), emissiveMap: irisTexture, emissiveIntensity: 1.25, roughness: 0.5, metalness: 0 });
    const irisMesh = new THREE.Mesh(irisGeo, irisMat);
    irisMesh.position.z = irisZ;
    eye.add(irisMesh);
    const pupilGeo = new THREE.CircleGeometry(1, 64);
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.z = irisZ + 0.003;
    eye.add(pupil);
    const pupilRingGeo = new THREE.RingGeometry(1, 1.16, 64);
    const pupilRingMat = new THREE.MeshBasicMaterial({ color: accent.clone(), transparent: true, opacity: 0.95, toneMapped: false });
    const pupilRing = new THREE.Mesh(pupilRingGeo, pupilRingMat);
    pupilRing.position.z = irisZ + 0.004;
    eye.add(pupilRing);
    const corneaR = 0.44;
    const corneaAngle = Math.asin((IRIS_R + 0.02) / corneaR);
    const corneaGeo = new THREE.SphereGeometry(corneaR, 48, 16, 0, Math.PI * 2, 0, corneaAngle);
    corneaGeo.rotateX(Math.PI / 2);
    const corneaMat = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0xffffff, shininess: 140, transparent: true, opacity: 0.16, depthWrite: false });
    const cornea = new THREE.Mesh(corneaGeo, corneaMat);
    cornea.position.z = irisZ + 0.008 - corneaR * Math.cos(corneaAngle);
    eye.add(cornea);
    const glintGeo = new THREE.CircleGeometry(1, 24);
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff, map: dotTexture, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.scale.set(0.07, 0.05, 1);
    glint.rotation.z = 0.6;
    glint.position.set(-0.12, 0.13, irisZ + 0.17);
    eye.add(glint);
    const glowGeo = new THREE.SphereGeometry(0.95, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({ color: accent.clone(), transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.BackSide });
    core.add(new THREE.Mesh(glowGeo, glowMat));

    // Anéis de órbita
    const ringMats: THREE.LineBasicMaterial[] = [];
    const ringGeos: THREE.BufferGeometry[] = [];
    const rings: THREE.Line[] = [];
    for (const def of [
      { r: 1.75, rx: 1.15, ry: 0.35, op: 0.35 },
      { r: 2.2, rx: -0.95, ry: -0.55, op: 0.22 },
      { r: 1.95, rx: 0.2, ry: 1.2, op: 0.18 },
    ]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 160; i++) {
        const a = (i / 160) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * def.r, Math.sin(a) * def.r, 0));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.LineBasicMaterial({ color: accent.clone(), transparent: true, opacity: def.op, toneMapped: false });
      const ring = new THREE.Line(g, m);
      ring.rotation.set(def.rx, def.ry, 0);
      root.add(ring);
      ringGeos.push(g);
      ringMats.push(m);
      rings.push(ring);
    }

    // Nós orbitando (máquinas protegidas) + alertas
    const rnd = seeded(21);
    const nodeGeo = new THREE.OctahedronGeometry(1, 0);
    const nodeMat = new THREE.MeshStandardMaterial({ color: accent.clone(), emissive: accent.clone(), emissiveIntensity: 0.25, flatShading: true, roughness: 0.35, metalness: 0.2 });
    const nodeDimMat = new THREE.MeshStandardMaterial({ color: accent.clone(), emissive: accent.clone(), emissiveIntensity: 0.1, flatShading: true, roughness: 0.5, metalness: 0.1, transparent: true, opacity: 0.55 });
    const alertMat = new THREE.MeshStandardMaterial({ color: alertColor.clone(), emissive: alertColor.clone(), emissiveIntensity: 0.4, flatShading: true, roughness: 0.35, metalness: 0.2 });
    const nodes: OrbitNode[] = [];
    const NODE_COUNT = isSoftwareGl ? 16 : 22;
    for (let i = 0; i < NODE_COUNT; i++) {
      const alert = i < 3;
      const axis = new THREE.Vector3(rnd() - 0.5, rnd() * 0.6 + 0.7, rnd() - 0.5).normalize();
      const seed = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5);
      const base = seed.sub(axis.clone().multiplyScalar(seed.dot(axis))).normalize().multiplyScalar(alert ? 2.05 : 1.55 + rnd() * 0.85);
      if (alert) {
        // Alertas ficam no alto, chegando de fora
        base.set((i - 1) * 0.55, 1.72, 0.4);
      }
      const size = alert ? 0.1 : 0.055 + rnd() * 0.05;
      const mat = alert ? alertMat : rnd() < 0.3 ? nodeDimMat : nodeMat;
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.scale.setScalar(size);
      root.add(mesh);
      nodes.push({
        mesh,
        axis,
        base,
        speed: alert ? 0 : (0.12 + rnd() * 0.18) * (rnd() < 0.5 ? 1 : -1),
        phase: rnd() * Math.PI * 2,
        linked: !alert && rnd() < 0.75,
        alert,
        spin: new THREE.Vector3(rnd(), rnd(), rnd()).multiplyScalar(1.5),
      });
    }

    // Ligações nó -> vértice mais próximo da geodésica
    const linkCount = nodes.filter((n) => n.linked).length;
    const linkPos = new Float32Array(linkCount * 6);
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3));
    const linkMat = new THREE.LineBasicMaterial({ color: accent.clone(), transparent: true, opacity: 0.35, toneMapped: false });
    root.add(new THREE.LineSegments(linkGeo, linkMat));

    // Pulsos viajando pelas ligações
    const pulsePos = new Float32Array(linkCount * 3);
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
    const pulseMat = new THREE.PointsMaterial({ color: accent.clone(), size: 0.12, map: dotTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    root.add(new THREE.Points(pulseGeo, pulseMat));

    // Escudo: anel que acende quando um alerta é barrado
    const shieldGeo = new THREE.RingGeometry(1.32, 1.36, 96);
    const shieldMat = new THREE.MeshBasicMaterial({ color: blockColor.clone(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const shield = new THREE.Mesh(shieldGeo, shieldMat);
    root.add(shield);

    // Poeira de fundo
    const dustCount = isSoftwareGl ? 90 : 180;
    const dustPos = new Float32Array(dustCount * 3);
    const drnd = seeded(4);
    for (let i = 0; i < dustCount; i++) {
      const a = drnd() * Math.PI * 2;
      const r = 2.4 + drnd() * 1.6;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = (drnd() - 0.5) * 3.6;
      dustPos[i * 3 + 2] = Math.sin(a) * r * 0.5 - 0.8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: accent.clone(), size: 0.035, map: dotTexture, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Inclinação seguindo o cursor
    const tilt = { x: 0, y: 0 };
    const tiltTarget = { x: 0, y: 0 };
    let lastPointer = -10;
    const onPointerMove = (e: PointerEvent) => {
      lastPointer = performance.now() * 0.001;
      const rect = container.getBoundingClientRect();
      tiltTarget.x = THREE.MathUtils.clamp((e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth * 0.5), -1, 1);
      tiltTarget.y = THREE.MathUtils.clamp((e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight * 0.5), -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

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
      if (disposed || !visible || document.hidden) return;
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
    const onTabVisibility = () => {
      if (!document.hidden && visible) {
        lastTime = performance.now();
        schedule();
      }
    };
    document.addEventListener('visibilitychange', onTabVisibility);

    const motion = reduceMotion ? 0.3 : 1;
    const tmp = new THREE.Vector3();
    const tmpQ = new THREE.Quaternion();
    const worldVerts = verts.map((v) => v.clone());
    let elapsed = 0;
    const look = { x: 0, y: 0 };
    const lookTarget = { x: 0, y: 0 };
    let nextSaccade = 0;
    let pupilR = MODE_PUPIL[modeRef.current];
    let nextBlock = 1.5;
    let blockAt = -10;
    let blockIdx = 0;

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const rawDt = Math.min((now - lastTime) / 1000, 1);
      const dt = Math.min(rawDt, 0.08);
      lastTime = now;
      elapsed += dt * motion;
      const t = now * 0.001;
      const m = modeRef.current;

      // Cor do modo
      accentTarget.setHex(MODE_COLOR[m]);
      accent.lerp(accentTarget, 1 - Math.exp(-7 * rawDt));
      accentDark.copy(accent).multiplyScalar(0.55);
      for (const c of [edgesMat.color, vertMat.color, irisMat.emissive, limbusMat.color, pupilRingMat.color, bandMat.color, haloMat.color, glowMat.color, linkMat.color, pulseMat.color, dustMat.color, nodeMat.color, nodeMat.emissive, accentLight.color, ...ringMats.map((r) => r.color)]) {
        c.copy(accent);
      }
      nodeDimMat.color.copy(accentDark);
      nodeDimMat.emissive.copy(accentDark);

      // Rotação e inclinação
      tilt.x = THREE.MathUtils.damp(tilt.x, tiltTarget.x, 4, dt);
      tilt.y = THREE.MathUtils.damp(tilt.y, tiltTarget.y, 4, dt);
      const speed = m === 'radar' ? 2.2 : 1;
      core.rotation.y += dt * 0.25 * speed * motion;
      core.rotation.x = 0.25 + Math.sin(t * 0.4) * 0.08;
      root.rotation.y = tilt.x * 0.5;
      root.rotation.x = tilt.y * 0.35;
      rings.forEach((r, i) => {
        r.rotation.z += dt * (0.08 + i * 0.05) * speed * motion * (i % 2 ? -1 : 1);
      });

      // Pulsação do núcleo
      const pulse = m === 'radar' ? 0.5 + 0.5 * Math.sin(t * 5) : 0.5 + 0.5 * Math.sin(t * 2);
      irisMat.emissiveIntensity = 1.1 + pulse * 0.3;
      glowMat.opacity = 0.06 + pulse * 0.06;

      // Vértices da geodésica em coordenadas do grupo raiz (para as ligações)
      core.updateMatrix();
      for (let i = 0; i < verts.length; i++) worldVerts[i].copy(verts[i]).applyMatrix4(core.matrix);

      // Bloqueio periódico de um alerta (escudo acende em vermelho)
      if (elapsed > nextBlock) {
        blockAt = elapsed;
        blockIdx = (blockIdx + 1) % 3;
        nextBlock = elapsed + (m === 'usb' ? 1.6 : 2.8);
      }
      const sinceBlock = elapsed - blockAt;

      // Olho: segue o cursor; parado, olha em volta
      if (t - lastPointer > 2.2) {
        if (!reduceMotion && t > nextSaccade) {
          lookTarget.x = (Math.random() * 2 - 1) * 0.9;
          lookTarget.y = (Math.random() * 2 - 1) * 0.6;
          nextSaccade = t + 0.8 + Math.random() * 1.8;
        }
      } else {
        lookTarget.x = tiltTarget.x;
        lookTarget.y = tiltTarget.y;
      }
      look.x = THREE.MathUtils.damp(look.x, lookTarget.x, 12, dt);
      look.y = THREE.MathUtils.damp(look.y, lookTarget.y, 12, dt);
      eye.rotation.y = look.x * 0.75 - root.rotation.y;
      eye.rotation.x = look.y * 0.55 - root.rotation.x;
      let pupilTarget = MODE_PUPIL[m];
      if (m === 'antiburla') pupilTarget += Math.sin(t * 6) * 0.03;
      if (sinceBlock < 0.5) pupilTarget *= 0.6; // contrai quando barra um alerta
      pupilR = THREE.MathUtils.damp(pupilR, pupilTarget, 9, rawDt);
      const pr = pupilR * IRIS_R;
      pupil.scale.set(pr, pr, 1);
      pupilRing.scale.set(pr, pr, 1);
      irisMesh.rotation.z += dt * (m === 'radar' ? 0.35 : 0.06) * motion;
      shieldMat.opacity = Math.max(0, 0.75 - sinceBlock * 1.4);
      shield.lookAt(camera.position);

      // Nós
      let li = 0;
      for (let k = 0; k < nodes.length; k++) {
        const n = nodes[k];
        if (n.alert) {
          const blocked = k === blockIdx && sinceBlock < 0.6;
          const approach = blocked ? 0 : Math.min(1, (elapsed + k * 0.7) % 3 / 3);
          tmp.copy(n.base).multiplyScalar(1.15 - approach * 0.35);
          tmp.y += Math.sin(t * 1.5 + k) * 0.06;
          n.mesh.position.copy(tmp);
          const mat = n.mesh.material as THREE.MeshStandardMaterial;
          // No modo Radar (âmbar) os alertas ficam vermelhos para não sumirem
          const aCol = m === 'radar' ? blockColor : alertColor;
          mat.color.copy(aCol);
          mat.emissive.copy(blocked ? (m === 'radar' ? alertColor : blockColor) : aCol);
          mat.emissiveIntensity = blocked ? 1.2 : 0.4;
          n.mesh.scale.setScalar(blocked ? 0.14 : 0.1);
        } else {
          let s = n.speed * speed;
          if (m === 'antiburla' && Math.sin(t * 3 + k) > 0.92) s *= 6;
          tmpQ.setFromAxisAngle(n.axis, n.phase + elapsed * s);
          n.mesh.position.copy(n.base).applyQuaternion(tmpQ);
          if (m === 'antiburla' && !reduceMotion && Math.sin(t * 17 + k * 3) > 0.97) {
            n.mesh.position.x += (Math.random() - 0.5) * 0.12;
          }
        }
        n.mesh.rotation.x += dt * n.spin.x * motion;
        n.mesh.rotation.y += dt * n.spin.y * motion;

        if (n.linked) {
          let best = 0;
          let bestD = Infinity;
          for (let i = 0; i < worldVerts.length; i++) {
            const d = worldVerts[i].distanceToSquared(n.mesh.position);
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          }
          const v = worldVerts[best];
          const p = n.mesh.position;
          linkPos.set([p.x, p.y, p.z, v.x, v.y, v.z], li * 6);
          const u = (elapsed * 0.6 + k * 0.37) % 1;
          pulsePos.set([p.x + (v.x - p.x) * u, p.y + (v.y - p.y) * u, p.z + (v.z - p.z) * u], li * 3);
          li++;
        }
      }
      linkGeo.getAttribute('position').needsUpdate = true;
      pulseGeo.getAttribute('position').needsUpdate = true;
      linkMat.opacity = m === 'radar' ? 0.5 : 0.32;

      dust.rotation.y += dt * 0.02 * motion;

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
      document.removeEventListener('visibilitychange', onTabVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      [icoGeo, edgesGeo, vertGeo, scleraGeo, haloGeo, limbusGeo, irisGeo, pupilGeo, pupilRingGeo, corneaGeo, glintGeo, ...bandGeos, glowGeo, nodeGeo, linkGeo, pulseGeo, shieldGeo, dustGeo, ...ringGeos].forEach((g) => g.dispose());
      [edgesMat, vertMat, scleraMat, haloMat, bandMat, limbusMat, irisMat, pupilMat, pupilRingMat, corneaMat, glintMat, glowMat, nodeMat, nodeDimMat, alertMat, linkMat, pulseMat, shieldMat, dustMat, ...ringMats].forEach((mm) => mm.dispose());
      dotTexture.dispose();
      irisTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      aria-label="Núcleo de proteção do eVigia com as máquinas da empresa conectadas"
      className="h-[340px] w-full sm:h-[430px] lg:h-[490px]"
    />
  );
}
