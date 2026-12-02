import { Sparkles } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL, isWebGLAvailable } from './webglUtils';

export type AtmospherePreset = 'cobalt' | 'violet' | 'cyan';

interface UniverseBackgroundProps {
  preset: AtmospherePreset;
  isPaused: boolean;
  reducedMotion: boolean;
}

interface PresetPalette {
  primary: string;
  secondary: string;
  highlight: string;
  fog: string;
}

const PRESET_PALETTES: Record<AtmospherePreset, PresetPalette> = {
  cobalt: {
    primary: '#2563eb',
    secondary: '#7c3aed',
    highlight: '#38bdf8',
    fog: '#04060c',
  },
  violet: {
    primary: '#7c3aed',
    secondary: '#3b82f6',
    highlight: '#c084fc',
    fog: '#06050e',
  },
  cyan: {
    primary: '#0891b2',
    secondary: '#3b82f6',
    highlight: '#67e8f9',
    fog: '#04080e',
  },
};

const globalInput = {
  pointerX: 0,
  pointerY: 0,
  smoothX: 0,
  smoothY: 0,
  scrollProgress: 0,
  smoothScroll: 0,
};

const _scratchColorA = new THREE.Color();
const _scratchColorB = new THREE.Color();
const _scratchColorC = new THREE.Color();

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene]);

  return null;
}

function EnergyWaveField({
  preset,
  isPaused,
  isMobile,
}: {
  preset: AtmospherePreset;
  isPaused: boolean;
  isMobile: boolean;
}) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const simTimeRef = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uColorPrimary: { value: new THREE.Color(PRESET_PALETTES[preset].primary) },
      uColorSecondary: { value: new THREE.Color(PRESET_PALETTES[preset].secondary) },
      uColorHighlight: { value: new THREE.Color(PRESET_PALETTES[preset].highlight) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const vertexShader = /* glsl */ `
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uScroll;

    varying vec2 vUv;
    varying float vElevation;
    varying float vCursorInfluence;

    void main() {
      vUv = uv;
      vec3 pos = position;

      float t = uTime * 0.45;
      float scrollShift = uScroll * 2.8;

      float wave1 = sin(pos.x * 0.28 + t + scrollShift) * cos(pos.y * 0.22 + t * 0.7) * 0.85;
      float wave2 = sin(pos.x * 0.52 - t * 0.8 + pos.y * 0.35) * 0.42;
      float wave3 = cos(length(pos.xy * 0.22) - t * 1.1) * 0.34;

      vec2 mouseWorld = vec2(uMouse.x * 9.5, uMouse.y * 5.2);
      float distToMouse = distance(pos.xy, mouseWorld);
      float cursorWave = exp(-distToMouse * 0.28) * (0.9 + 0.25 * sin(distToMouse * 2.2 - uTime * 2.4));

      float elevation = wave1 + wave2 + wave3 + cursorWave;
      pos.z += elevation;

      vElevation = elevation;
      vCursorInfluence = exp(-distToMouse * 0.24);

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const fragmentShader = /* glsl */ `
    uniform float uTime;
    uniform float uScroll;
    uniform vec3 uColorPrimary;
    uniform vec3 uColorSecondary;
    uniform vec3 uColorHighlight;

    varying vec2 vUv;
    varying float vElevation;
    varying float vCursorInfluence;

    void main() {
      float crest = smoothstep(-0.6, 1.35, vElevation);
      float fineLines = abs(fract(vElevation * 3.8 - uTime * 0.18) - 0.5);
      float contourGlow = 1.0 - smoothstep(0.0, 0.055, fineLines);

      vec2 gridUv = vUv * vec2(36.0, 22.0);
      vec2 gridDist = abs(fract(gridUv - 0.5) - 0.5) / fwidth(gridUv);
      float gridLine = 1.0 - min(min(gridDist.x, gridDist.y), 1.0);
      gridLine *= 0.18;

      float scrollBlend = 0.5 + 0.5 * sin(uScroll * 3.14159 + vUv.x * 2.4 + uTime * 0.12);
      vec3 baseTone = mix(uColorPrimary, uColorSecondary, scrollBlend);

      vec3 color = baseTone * (0.18 + crest * 0.65);
      color += uColorHighlight * contourGlow * (0.42 + vCursorInfluence * 0.55);
      color += baseTone * gridLine;
      color += uColorHighlight * vCursorInfluence * 0.42;

      float radialFade = 1.0 - smoothstep(0.18, 0.58, distance(vUv, vec2(0.5)));
      float alpha = radialFade * (0.28 + crest * 0.34 + contourGlow * 0.35 + vCursorInfluence * 0.25);

      gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.82));
    }
  `;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!isPaused) simTimeRef.current += dt;
    const mat = materialRef.current;
    if (!mat) return;

    const palette = PRESET_PALETTES[preset];
    _scratchColorA.set(palette.primary);
    _scratchColorB.set(palette.secondary);
    _scratchColorC.set(palette.highlight);

    mat.uniforms.uTime.value = simTimeRef.current;
    mat.uniforms.uMouse.value.set(globalInput.smoothX, globalInput.smoothY);
    mat.uniforms.uScroll.value = globalInput.smoothScroll;
    mat.uniforms.uColorPrimary.value.lerp(_scratchColorA, 1 - Math.exp(-3.5 * dt));
    mat.uniforms.uColorSecondary.value.lerp(_scratchColorB, 1 - Math.exp(-3.5 * dt));
    mat.uniforms.uColorHighlight.value.lerp(_scratchColorC, 1 - Math.exp(-3.5 * dt));
  });

  const segmentsX = isMobile ? 44 : 112;
  const segmentsY = isMobile ? 28 : 72;

  return (
    <mesh position={[0, -2.9, -5.8]} rotation={[-1.18, 0, 0.08]}>
      <planeGeometry args={[32, 20, segmentsX, segmentsY]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function VolumetricLightRays({
  preset,
  isPaused,
}: {
  preset: AtmospherePreset;
  isPaused: boolean;
}) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const simTimeRef = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uColorA: { value: new THREE.Color(PRESET_PALETTES[preset].primary) },
      uColorB: { value: new THREE.Color(PRESET_PALETTES[preset].secondary) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const vertexShader = /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = /* glsl */ `
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uScroll;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;
      float tilt = uv.x * 1.15 - uv.y * 0.42 + uMouse.x * 0.08;

      float ray1 = pow(0.5 + 0.5 * sin(tilt * 7.5 + uTime * 0.25 + uScroll * 2.0), 4.0);
      float ray2 = pow(0.5 + 0.5 * sin(tilt * 13.0 - uTime * 0.18 + 1.4), 5.0);
      float ray3 = pow(0.5 + 0.5 * cos((uv.x + uv.y * 0.3) * 5.2 + uTime * 0.14), 3.0);

      float beams = ray1 * 0.55 + ray2 * 0.35 + ray3 * 0.25;

      float verticalMask = smoothstep(0.05, 0.88, uv.y) * (1.0 - smoothstep(0.88, 1.0, uv.y));
      float horizontalMask = smoothstep(0.0, 0.22, uv.x) * (1.0 - smoothstep(0.78, 1.0, uv.x));

      vec2 glowCenter = vec2(0.58 + uMouse.x * 0.12, 0.56 + uMouse.y * 0.08);
      float aura = exp(-distance(uv, glowCenter) * 3.1);

      vec3 tint = mix(uColorA, uColorB, smoothstep(0.15, 0.85, uv.x + sin(uTime * 0.12) * 0.2));
      vec3 finalColor = tint * (beams * verticalMask * horizontalMask * 0.34 + aura * 0.22);

      float alpha = clamp(beams * verticalMask * horizontalMask * 0.28 + aura * 0.18, 0.0, 0.42);
      gl_FragColor = vec4(finalColor, alpha);
    }
  `;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!isPaused) simTimeRef.current += dt;
    const mat = materialRef.current;
    if (!mat) return;

    const palette = PRESET_PALETTES[preset];
    _scratchColorA.set(palette.primary);
    _scratchColorB.set(palette.secondary);

    mat.uniforms.uTime.value = simTimeRef.current;
    mat.uniforms.uMouse.value.set(globalInput.smoothX, globalInput.smoothY);
    mat.uniforms.uScroll.value = globalInput.smoothScroll;
    mat.uniforms.uColorA.value.lerp(_scratchColorA, 1 - Math.exp(-3.5 * dt));
    mat.uniforms.uColorB.value.lerp(_scratchColorB, 1 - Math.exp(-3.5 * dt));
  });

  return (
    <mesh position={[0, 1.4, -10.5]}>
      <planeGeometry args={[34, 18, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function ReactiveParticleField({
  preset,
  isPaused,
  isMobile,
}: {
  preset: AtmospherePreset;
  isPaused: boolean;
  isMobile: boolean;
}) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const simTimeRef = useRef(0);
  const count = isMobile ? 110 : 380;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colorMix = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r1 = Math.sin(i * 12.9898) * 43758.5453;
      const r2 = Math.sin(i * 78.233 + 1.7) * 43758.5453;
      const r3 = Math.sin(i * 39.425 + 4.3) * 43758.5453;
      const fx = r1 - Math.floor(r1);
      const fy = r2 - Math.floor(r2);
      const fz = r3 - Math.floor(r3);

      positions[i * 3] = (fx - 0.5) * 24;
      positions[i * 3 + 1] = (fy - 0.5) * 15;
      positions[i * 3 + 2] = -fz * 14 + 1.5;

      scales[i] = 0.65 + (i % 7) * 0.24;
      phases[i] = i * 0.6180339 * Math.PI * 2;
      colorMix[i] = (i % 10) / 9;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aMix', new THREE.BufferAttribute(colorMix, 1));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uColorPrimary: { value: new THREE.Color(PRESET_PALETTES[preset].primary) },
      uColorSecondary: { value: new THREE.Color(PRESET_PALETTES[preset].secondary) },
      uColorHighlight: { value: new THREE.Color(PRESET_PALETTES[preset].highlight) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const vertexShader = /* glsl */ `
    attribute float aScale;
    attribute float aPhase;
    attribute float aMix;

    uniform float uTime;
    uniform float uPixelRatio;
    uniform vec2 uMouse;
    uniform float uScroll;

    varying float vMix;
    varying float vGlow;
    varying float vDepthAlpha;

    void main() {
      vec3 pos = position;

      float t = uTime * 0.35 + aPhase;
      pos.x += sin(t * 0.8 + pos.y * 0.25) * 0.55;
      pos.y += cos(t * 0.65 + pos.x * 0.22) * 0.45;
      pos.z += sin(t * 0.5) * 0.35;

      pos.y += (uScroll - 0.5) * (2.6 + pos.z * 0.14);

      vec2 mouseSpace = vec2(uMouse.x * 8.5, uMouse.y * 4.8);
      vec2 diff = pos.xy - mouseSpace;
      float dist = length(diff);
      float influence = exp(-dist * 0.48);
      vec2 pushDir = normalize(diff + vec2(0.0001));
      pos.xy += pushDir * influence * 1.15;
      pos.z += influence * 0.85;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      float size = aScale * (26.0 + influence * 22.0) * uPixelRatio;
      gl_PointSize = clamp(size * (1.0 / max(1.2, -mvPosition.z)), 2.0, 26.0);

      vMix = aMix;
      vGlow = influence;
      vDepthAlpha = smoothstep(-16.0, -2.5, mvPosition.z);
    }
  `;

  const fragmentShader = /* glsl */ `
    uniform vec3 uColorPrimary;
    uniform vec3 uColorSecondary;
    uniform vec3 uColorHighlight;

    varying float vMix;
    varying float vGlow;
    varying float vDepthAlpha;

    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;

      float core = smoothstep(0.5, 0.06, d);
      float halo = pow(1.0 - d * 2.0, 2.2);

      vec3 col = mix(uColorPrimary, uColorSecondary, vMix);
      col = mix(col, uColorHighlight, clamp(core * 0.65 + vGlow * 0.75, 0.0, 1.0));

      float alpha = halo * (0.48 + vGlow * 0.45) * vDepthAlpha;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!isPaused) simTimeRef.current += dt;
    const mat = materialRef.current;
    if (!mat) return;

    const palette = PRESET_PALETTES[preset];
    _scratchColorA.set(palette.primary);
    _scratchColorB.set(palette.secondary);
    _scratchColorC.set(palette.highlight);

    mat.uniforms.uTime.value = simTimeRef.current;
    mat.uniforms.uMouse.value.set(globalInput.smoothX, globalInput.smoothY);
    mat.uniforms.uScroll.value = globalInput.smoothScroll;
    mat.uniforms.uColorPrimary.value.lerp(_scratchColorA, 1 - Math.exp(-3.5 * dt));
    mat.uniforms.uColorSecondary.value.lerp(_scratchColorB, 1 - Math.exp(-3.5 * dt));
    mat.uniforms.uColorHighlight.value.lerp(_scratchColorC, 1 - Math.exp(-3.5 * dt));
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function OrbitalMonolith({
  basePosition,
  scale,
  speed,
  repelSign,
  preset,
  isPaused,
}: {
  basePosition: [number, number, number];
  scale: number;
  speed: number;
  repelSign: number;
  preset: AtmospherePreset;
  isPaused: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const innerRingRef = useRef<THREE.Mesh | null>(null);
  const coreRef = useRef<THREE.Mesh | null>(null);
  const elapsedRef = useRef(0);

  const ringLatheGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.86, -0.05),
      new THREE.Vector2(1.02, -0.05),
      new THREE.Vector2(1.06, -0.018),
      new THREE.Vector2(1.06, 0.018),
      new THREE.Vector2(1.02, 0.05),
      new THREE.Vector2(0.86, 0.05),
      new THREE.Vector2(0.82, 0.018),
      new THREE.Vector2(0.82, -0.018),
      new THREE.Vector2(0.86, -0.05),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  useEffect(() => {
    return () => {
      ringLatheGeo.dispose();
    };
  }, [ringLatheGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!isPaused) elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (groupRef.current) {
      const targetX =
        basePosition[0] +
        Math.sin(t * speed * 0.7) * 0.45 +
        globalInput.smoothX * 0.85 * repelSign;
      const targetY =
        basePosition[1] +
        Math.cos(t * speed * 0.55) * 0.42 +
        globalInput.smoothY * 0.65 * repelSign +
        (globalInput.smoothScroll - 0.5) * 2.2;

      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, targetX, 3.0, dt);
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, 3.0, dt);
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        t * speed * 0.4 + globalInput.smoothX * 0.55,
        3.5,
        dt
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        Math.sin(t * 0.35) * 0.25 - globalInput.smoothY * 0.35,
        3.5,
        dt
      );
    }

    if (outerRingRef.current && !isPaused) {
      outerRingRef.current.rotation.z += dt * speed * 0.5;
    }
    if (innerRingRef.current && !isPaused) {
      innerRingRef.current.rotation.x -= dt * speed * 0.65;
    }
    if (coreRef.current && !isPaused) {
      coreRef.current.rotation.y += dt * speed * 0.8;
      coreRef.current.rotation.x += dt * speed * 0.35;
    }
  });

  const palette = PRESET_PALETTES[preset];

  return (
    <group ref={groupRef} position={basePosition} scale={scale}>
      <mesh ref={outerRingRef} geometry={ringLatheGeo} rotation={[0.55, 0.2, 0]}>
        <meshPhysicalMaterial
          color="#cbd5e1"
          metalness={0.95}
          roughness={0.14}
          clearcoat={0.9}
          envMapIntensity={1.35}
        />
      </mesh>

      <mesh ref={innerRingRef} rotation={[-0.7, 0.5, 0.4]}>
        <torusGeometry args={[0.68, 0.036, 16, 48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.46} />
      </mesh>

      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshPhysicalMaterial
          color={palette.primary}
          emissive={palette.secondary}
          emissiveIntensity={0.65}
          metalness={0.4}
          roughness={0.16}
          clearcoat={1.0}
        />
      </mesh>

      <mesh position={[0, 1.16, 0]}>
        <octahedronGeometry args={[0.08, 0]} />
        <meshStandardMaterial
          color={palette.highlight}
          emissive={palette.highlight}
          emissiveIntensity={1.2}
          metalness={0.5}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[0, -1.16, 0]}>
        <octahedronGeometry args={[0.08, 0]} />
        <meshStandardMaterial
          color={palette.highlight}
          emissive={palette.highlight}
          emissiveIntensity={1.2}
          metalness={0.5}
          roughness={0.22}
        />
      </mesh>
    </group>
  );
}

function UniverseCameraRig({ isPaused }: { isPaused: boolean }) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    globalInput.smoothX = THREE.MathUtils.damp(globalInput.smoothX, globalInput.pointerX, 3.8, dt);
    globalInput.smoothY = THREE.MathUtils.damp(globalInput.smoothY, globalInput.pointerY, 3.8, dt);
    globalInput.smoothScroll = THREE.MathUtils.damp(
      globalInput.smoothScroll,
      globalInput.scrollProgress,
      4.2,
      dt
    );

    if (isPaused) return;

    const targetCamX = globalInput.smoothX * 0.95;
    const targetCamY = 0.25 + globalInput.smoothY * 0.55 - globalInput.smoothScroll * 0.85;
    const targetCamZ = 7.8 - Math.sin(globalInput.smoothScroll * Math.PI) * 0.9;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.0, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.0, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.0, dt);
    camera.lookAt(globalInput.smoothX * 0.3, -globalInput.smoothScroll * 0.45, -3.0);
  });

  return null;
}

export default function UniverseBackground({
  preset,
  isPaused,
  reducedMotion,
}: UniverseBackgroundProps) {
  const [webglOk, setWebglOk] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return;
    }

    const updateDeviceProfile = () => {
      const lowCores =
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4;
      setIsMobile(window.innerWidth < 768 || lowCores);
    };
    updateDeviceProfile();
    window.addEventListener('resize', updateDeviceProfile, { passive: true });

    const onPointerMove = (e: PointerEvent) => {
      globalInput.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      globalInput.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      globalInput.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('resize', updateDeviceProfile);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const palette = PRESET_PALETTES[preset];

  if (!webglOk) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#05070D]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 72% 28%, rgba(59,130,246,0.18), transparent 45%), radial-gradient(circle at 22% 76%, rgba(124,58,237,0.14), transparent 50%)',
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none bg-[#04060C]"
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : isMobile ? [1, 1.25] : [1, 1.75]}
        frameloop={reducedMotion ? 'demand' : 'always'}
        camera={{ position: [0, 0.25, 7.8], fov: 46, near: 0.1, far: 80 }}
        gl={{
          antialias: !isSoftwareGl && !isMobile,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.12;
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            setWebglOk(false);
          });
        }}
      >
        <color attach="background" args={[palette.fog]} />
        <fogExp2 attach="fog" args={[palette.fog, 0.048]} />

        <StudioEnvironment />
        <UniverseCameraRig isPaused={isPaused || reducedMotion} />

        <hemisphereLight args={['#60a5fa', '#070b14', 0.7]} />
        <directionalLight position={[6, 8, 5]} intensity={1.9} color="#fff1e0" />
        <directionalLight position={[-7, -2, -5]} intensity={1.4} color={palette.secondary} />
        <pointLight position={[3, 2, 3]} intensity={4.0} distance={18} decay={2} color={palette.highlight} />

        <VolumetricLightRays preset={preset} isPaused={isPaused || reducedMotion} />
        <EnergyWaveField preset={preset} isPaused={isPaused || reducedMotion} isMobile={isMobile} />
        <ReactiveParticleField preset={preset} isPaused={isPaused || reducedMotion} isMobile={isMobile} />

        <Sparkles
          count={isMobile ? 28 : 90}
          scale={[22, 13, 12]}
          size={1.6}
          speed={isPaused || reducedMotion ? 0 : 0.25}
          opacity={0.42}
          color={palette.highlight}
        />

        <OrbitalMonolith
          basePosition={[-5.4, 2.2, -3.8]}
          scale={isMobile ? 0.58 : 0.92}
          speed={0.34}
          repelSign={-1}
          preset={preset}
          isPaused={isPaused || reducedMotion}
        />
        {!isMobile && (
          <>
            <OrbitalMonolith
              basePosition={[5.6, -1.6, -4.4]}
              scale={0.88}
              speed={0.28}
              repelSign={1}
              preset={preset}
              isPaused={isPaused || reducedMotion}
            />
            <OrbitalMonolith
              basePosition={[0.4, 3.6, -7.2]}
              scale={0.72}
              speed={0.22}
              repelSign={-0.7}
              preset={preset}
              isPaused={isPaused || reducedMotion}
            />
          </>
        )}
      </Canvas>
    </div>
  );
}
