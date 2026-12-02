import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createBrushedRoughnessTexture,
  detectSoftwareWebGL,
  isWebGLAvailable,
  scheduleAfterSoftwareDraw,
} from './webglUtils';

interface ContactOrbitalCanvasProps {
  reducedMotion: boolean;
}

export default function ContactOrbitalCanvas({ reducedMotion }: ContactOrbitalCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setFallbackMode(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0e16);
    scene.fog = new THREE.FogExp2(0x0b0e16, 0.055);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 0.2, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    container.appendChild(canvasEl);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost, false);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const roughTex = createBrushedRoughnessTexture(renderer);

    const hemi = new THREE.HemisphereLight(0x60a5fa, 0x090d16, 0.75);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1e0, 2.0);
    key.position.set(5, 6, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 1.5);
    rim.position.set(-5, -2, -4);
    scene.add(rim);

    const beaconGroup = new THREE.Group();
    scene.add(beaconGroup);

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.16,
      roughnessMap: roughTex,
      anisotropy: 0.75,
      clearcoat: 0.9,
    });

    const slateMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.65,
      roughness: 0.48,
    });

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.9,
      metalness: 0.55,
      roughness: 0.18,
      clearcoat: 1.0,
    });

    const cyanMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.1,
      metalness: 0.6,
      roughness: 0.25,
    });

    const geos: THREE.BufferGeometry[] = [];
    const track = <T extends THREE.BufferGeometry>(g: T): T => {
      geos.push(g);
      return g;
    };

    const coreMesh = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.92, 0)), coreMat);
    beaconGroup.add(coreMesh);

    const outerRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.62, 0.065, 24, 72)), chromeMat);
    outerRing.rotation.set(Math.PI / 3, 0.25, 0);
    beaconGroup.add(outerRing);

    const midRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.32, 0.05, 20, 64)), slateMat);
    midRing.rotation.set(-Math.PI / 4, 0.85, 0.4);
    beaconGroup.add(midRing);

    const spireGeo = track(new THREE.ConeGeometry(0.18, 0.65, 6));
    const topSpire = new THREE.Mesh(spireGeo, chromeMat);
    topSpire.position.y = 1.28;
    beaconGroup.add(topSpire);

    const botSpire = new THREE.Mesh(spireGeo, chromeMat);
    botSpire.position.y = -1.28;
    botSpire.rotation.z = Math.PI;
    beaconGroup.add(botSpire);

    const nodeOrbit = new THREE.Group();
    const nodeGeo = track(new THREE.OctahedronGeometry(0.11, 0));
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const node = new THREE.Mesh(nodeGeo, cyanMat);
      node.position.set(Math.cos(a) * 1.92, Math.sin(a * 2) * 0.35, Math.sin(a) * 1.92);
      nodeOrbit.add(node);
    }
    beaconGroup.add(nodeOrbit);

    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const handlePointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let isVisible = false;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const handleResize = () => {
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    renderer.render(scene, camera);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (isVisible && !reducedMotion) {
        coreMesh.rotation.y += dt * 0.42;
        coreMesh.rotation.x += dt * 0.22;
        outerRing.rotation.z += dt * 0.32;
        midRing.rotation.y -= dt * 0.45;
        nodeOrbit.rotation.y += dt * 0.55;

        beaconGroup.rotation.y = THREE.MathUtils.damp(beaconGroup.rotation.y, pointer.x * 0.55, 4, dt);
        beaconGroup.rotation.x = THREE.MathUtils.damp(beaconGroup.rotation.x, -pointer.y * 0.38, 4, dt);

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        scheduleAfterSoftwareDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!reducedMotion) {
      if (isSoftwareGl) {
        scheduleAfterSoftwareDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);

      geos.forEach((g) => g.dispose());
      chromeMat.dispose();
      slateMat.dispose();
      coreMat.dispose();
      cyanMat.dispose();
      roughTex.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [reducedMotion]);

  if (fallbackMode) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0B0E16]">
        <svg
          viewBox="0 0 200 200"
          className="w-40 h-40 text-blue-400/70"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="100" cy="100" r="68" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
          <ellipse cx="100" cy="100" rx="82" ry="30" transform="rotate(-24 100 100)" stroke="currentColor" strokeWidth="1.2" />
          <polygon points="100,52 140,76 140,124 100,148 60,124 60,76" stroke="#93C5FD" strokeWidth="1.4" fill="rgba(59,130,246,0.12)" />
        </svg>
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
}
