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
    accentLight.position.set(0, 0, 0);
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
    const innerGeo = new THREE.IcosahedronGeometry(0.8, 1);
    const innerMat = new THREE.MeshStandardMaterial({ color: accent.clone(), emissive: accent.clone(), emissiveIntensity: 0.35, flatShading: true, transparent: true, opacity: 0.32, roughness: 0.4, metalness: 0.1, depthWrite: false });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    core.add(inner);
    const glowGeo = new THREE.SphereGeometry(0.95, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({ color: accent.clone(), transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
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
    const onPointerMove = (e: PointerEvent) => {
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

    const motion = reduceMotion ? 0.3 : 1;
    const tmp = new THREE.Vector3();
    const tmpQ = new THREE.Quaternion();
    const worldVerts = verts.map((v) => v.clone());
    let elapsed = 0;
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
      for (const c of [edgesMat.color, vertMat.color, innerMat.color, innerMat.emissive, glowMat.color, linkMat.color, pulseMat.color, dustMat.color, nodeMat.color, nodeMat.emissive, accentLight.color, ...ringMats.map((r) => r.color)]) {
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
      inner.rotation.y -= dt * 0.5 * speed * motion;
      inner.rotation.z += dt * 0.3 * motion;
      root.rotation.y = tilt.x * 0.5;
      root.rotation.x = tilt.y * 0.35;
      rings.forEach((r, i) => {
        r.rotation.z += dt * (0.08 + i * 0.05) * speed * motion * (i % 2 ? -1 : 1);
      });

      // Pulsação do núcleo
      const pulse = m === 'radar' ? 0.5 + 0.5 * Math.sin(t * 5) : 0.5 + 0.5 * Math.sin(t * 2);
      innerMat.emissiveIntensity = 0.25 + pulse * 0.35;
      glowMat.opacity = 0.06 + pulse * 0.06;
      inner.scale.setScalar(1 + pulse * 0.04);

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
      window.removeEventListener('pointermove', onPointerMove);
      [icoGeo, edgesGeo, vertGeo, innerGeo, glowGeo, nodeGeo, linkGeo, pulseGeo, shieldGeo, dustGeo, ...ringGeos].forEach((g) => g.dispose());
      [edgesMat, vertMat, innerMat, glowMat, nodeMat, nodeDimMat, alertMat, linkMat, pulseMat, shieldMat, dustMat, ...ringMats].forEach((mm) => mm.dispose());
      dotTexture.dispose();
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
