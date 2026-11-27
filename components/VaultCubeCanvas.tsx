'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { HeroCubeMode } from '@/lib/evigia-data';

interface VaultCubeCanvasProps {
  mode: HeroCubeMode;
}

const _dummy = new THREE.Object3D();
const _targetCoreColor = new THREE.Color();

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 112 + Math.floor(Math.sin(y * 0.65) * 14 + ((y * 37) % 24));
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, 248, 248);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    grad.addColorStop(0, 'rgba(62, 207, 142, 0.28)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.45)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createBeveledModuleGeometry(): THREE.ExtrudeGeometry {
  const s = 0.27;
  const r = 0.045;
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

export function VaultCubeCanvas({ mode }: VaultCubeCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<HeroCubeMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.065);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 7.45);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Mandatory studio PBR environment map (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xcfe8ff, 0x090b10, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.35);
    keyLight.position.set(4.5, 5.5, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x3ecf8e, 6.2, 15, 1.6);
    rimLight.position.set(-3.2, -1.5, 2.8);
    scene.add(rimLight);

    const topAccentLight = new THREE.PointLight(0x3ecf8e, 3.8, 12, 1.8);
    topAccentLight.position.set(2.4, 3.2, -2.0);
    scene.add(topAccentLight);

    // Procedural textures
    const brushedTexture = createBrushedMetalTexture();
    brushedTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const shadowTexture = createContactShadowTexture();

    // Composite hero 3D sculpture root
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // Part 1: 27 beveled dark anodized obsidian modules (3x3x3 Resend-style matrix)
    const moduleGeo = createBeveledModuleGeometry();
    const moduleMat = new THREE.MeshPhysicalMaterial({
      color: 0x16181d,
      metalness: 0.88,
      roughness: 0.24,
      roughnessMap: brushedTexture,
      bumpMap: brushedTexture,
      bumpScale: 0.015,
      clearcoat: 0.78,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.5,
    });

    const coords: [number, number, number][] = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          coords.push([x, y, z]);
        }
      }
    }

    const moduleInstanced = new THREE.InstancedMesh(
      moduleGeo,
      moduleMat,
      coords.length
    );
    moduleInstanced.frustumCulled = false;
    const tintColor = new THREE.Color();
    coords.forEach(([x, y, z], idx) => {
      const isCorner = Math.abs(x) + Math.abs(y) + Math.abs(z) === 3;
      const isCenter = x === 0 && y === 0 && z === 0;
      if (isCenter) {
        tintColor.setHex(0x3ecf8e);
      } else if (isCorner) {
        tintColor.setHex(0x232730);
      } else {
        tintColor.setHex(0x14161b);
      }
      moduleInstanced.setColorAt(idx, tintColor);
    });
    if (moduleInstanced.instanceColor) {
      moduleInstanced.instanceColor.needsUpdate = true;
    }
    sculpture.add(moduleInstanced);

    // Part 2: Glowing inner optical core visible between modules
    const coreGeo = new THREE.OctahedronGeometry(0.66, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x3ecf8e,
      emissive: 0x3ecf8e,
      emissiveIntensity: 2.05,
      roughness: 0.15,
      metalness: 0.2,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    const coreLight = new THREE.PointLight(0x3ecf8e, 4.2, 5.5, 1.8);
    sculpture.add(coreLight);

    // Part 3: Precision titanium outer structural rails (12 edges)
    const cageGroup = new THREE.Group();
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x333a45,
      metalness: 0.92,
      roughness: 0.2,
      envMapIntensity: 1.35,
    });
    const railLen = 2.44;
    const railThick = 0.012;
    const half = railLen / 2;

    const railXGeo = new THREE.BoxGeometry(railLen, railThick, railThick);
    const railYGeo = new THREE.BoxGeometry(railThick, railLen, railThick);
    const railZGeo = new THREE.BoxGeometry(railThick, railThick, railLen);

    for (const a of [-half, half]) {
      for (const b of [-half, half]) {
        const rx = new THREE.Mesh(railXGeo, railMat);
        rx.position.set(0, a, b);
        cageGroup.add(rx);

        const ry = new THREE.Mesh(railYGeo, railMat);
        ry.position.set(a, 0, b);
        cageGroup.add(ry);

        const rz = new THREE.Mesh(railZGeo, railMat);
        rz.position.set(a, b, 0);
        cageGroup.add(rz);
      }
    }

    // Part 4: 8 precision matte dark-chrome corner pins (roughness contrast >= 0.40 vs rails)
    const capGeo = new THREE.BoxGeometry(0.055, 0.055, 0.055);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x166534,
      emissiveIntensity: 0.35,
      metalness: 0.45,
      roughness: 0.62,
    });
    for (const x of [-half, half]) {
      for (const y of [-half, half]) {
        for (const z of [-half, half]) {
          const cap = new THREE.Mesh(capGeo, capMat);
          cap.position.set(x, y, z);
          cageGroup.add(cap);
        }
      }
    }
    sculpture.add(cageGroup);

    // Part 5 & 6: Dual sleek tilted orbital security telemetry rings
    const outerRingGeo = new THREE.TorusGeometry(2.02, 0.008, 12, 84);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x3ecf8e,
      emissive: 0x3ecf8e,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.22,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.set(Math.PI * 0.38, Math.PI * 0.12, 0);
    sculpture.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.74, 0.006, 10, 72);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x6b7280,
      metalness: 0.9,
      roughness: 0.22,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.set(-Math.PI * 0.32, Math.PI * 0.25, 0);
    sculpture.add(innerRing);

    // Part 7: Grounding contact shadow disc
    const shadowGeo = new THREE.PlaneGeometry(4.4, 4.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.2;
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer interactivity with smooth damping
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const onPointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // Resize observer
    const onResize = () => {
      const nextW = Math.max(container.clientWidth, 280);
      const nextH = Math.max(container.clientHeight, 320);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    // Animation loop with software-WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let currentSpread = 0.68;
    let currentCageScale = 0.98;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 95);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 110);
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      const t = now * 0.001;
      const activeMode = modeRef.current;

      pointerCurrent.x = THREE.MathUtils.damp(
        pointerCurrent.x,
        pointerTarget.x,
        4.5,
        dt
      );
      pointerCurrent.y = THREE.MathUtils.damp(
        pointerCurrent.y,
        pointerTarget.y,
        4.5,
        dt
      );

      // Mode-driven physical choreography
      const targetSpread =
        activeMode === 'usb' ? 0.68 : activeMode === 'radar' ? 0.96 : 0.80;
      const targetCageScale =
        activeMode === 'usb' ? 0.98 : activeMode === 'radar' ? 1.15 : 1.05;
      currentSpread = THREE.MathUtils.damp(currentSpread, targetSpread, 5.2, dt);
      currentCageScale = THREE.MathUtils.damp(
        currentCageScale,
        targetCageScale,
        5.0,
        dt
      );

      _targetCoreColor.setHex(
        activeMode === 'radar'
          ? 0xf59e0b
          : activeMode === 'antiburla'
            ? 0x38bdf8
            : 0x3ecf8e
      );
      const lerpAlpha = 1 - Math.exp(-5 * dt);
      coreMat.color.lerp(_targetCoreColor, lerpAlpha);
      coreMat.emissive.lerp(_targetCoreColor, lerpAlpha);
      coreLight.color.lerp(_targetCoreColor, lerpAlpha);
      outerRingMat.color.lerp(_targetCoreColor, lerpAlpha);
      outerRingMat.emissive.lerp(_targetCoreColor, lerpAlpha);
      rimLight.color.lerp(_targetCoreColor, lerpAlpha);
      topAccentLight.color.lerp(_targetCoreColor, lerpAlpha);
      capMat.emissive.lerp(_targetCoreColor, lerpAlpha);

      // Update 27 sub-cubes with zero per-frame allocations
      coords.forEach(([x, y, z], idx) => {
        const wave =
          activeMode === 'antiburla'
            ? Math.sin(t * 2.4 + y * 1.4) * 0.14
            : Math.sin(t * 1.3 + idx * 0.25) * 0.025;
        const twistY =
          activeMode === 'antiburla' ? Math.sin(t * 1.7 + y * 1.1) * 0.35 : 0;

        _dummy.position.set(
          x * currentSpread + (activeMode === 'radar' ? x * wave : 0),
          y * currentSpread + wave * 0.5,
          z * currentSpread
        );
        _dummy.rotation.set(0, twistY, 0);
        const s = x === 0 && y === 0 && z === 0 ? 0.01 : 1.0;
        _dummy.scale.set(s, s, s);
        _dummy.updateMatrix();
        moduleInstanced.setMatrixAt(idx, _dummy.matrix);
      });
      moduleInstanced.instanceMatrix.needsUpdate = true;

      // Smooth sculpture rotation + subtle vertical float
      sculpture.rotation.y = t * 0.28 + pointerCurrent.x * 0.55;
      sculpture.rotation.x = 0.28 + Math.sin(t * 0.6) * 0.06 + pointerCurrent.y * 0.35;
      sculpture.position.y = Math.sin(t * 1.1) * 0.08;

      cageGroup.scale.setScalar(currentCageScale);
      coreMesh.rotation.y = -t * 0.85;
      coreMesh.rotation.x = t * 0.55;

      const ringSpeed = activeMode === 'radar' ? 1.05 : 0.42;
      outerRing.rotation.z = t * ringSpeed;
      innerRing.rotation.z = -t * (ringSpeed * 0.85);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);

      moduleGeo.dispose();
      moduleMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      railXGeo.dispose();
      railYGeo.dispose();
      railZGeo.dispose();
      railMat.dispose();
      capGeo.dispose();
      capMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      brushedTexture.dispose();
      shadowTexture.dispose();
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
      aria-label="Escultura 3D interativa do núcleo de proteção eVigia"
      className="h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[430px] lg:h-[490px]"
    />
  );
}
