'use client';

import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Grid, Sparkles, Stars } from '@react-three/drei';
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { PALETTE, ZONE_CONFIG, landingScroll, useCyberStore } from '@/store/useCyberStore';
import CyberZones from './CyberZones';
import NeuralNetwork from './NeuralNetwork';

// ─── Camera rig ─────────────────────────────────────────────────────────────
// · landing: la camera segue una spline guidata dallo scroll (spazio → rete neurale → hub)
// · grid: lerp verso la zona attiva + parallasse col mouse

const _pos = new THREE.Vector3();
const _target = new THREE.Vector3();
const _look = new THREE.Vector3(0, 28, 0);

/** Su desktop il pannello HUD sta a sinistra: spostiamo la camera così l'isola sta a destra. */
const lateralShift = (width: number) => (width >= 900 ? -3.2 : 0);

function buildLandingPath(shift: number) {
  const hub = ZONE_CONFIG.hub;
  const position = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 38, 50),
      new THREE.Vector3(-8, 34, 32),
      new THREE.Vector3(20, 30, 20),
      new THREE.Vector3(-10, 16, 24),
      new THREE.Vector3(hub.cameraPosition[0] + shift, hub.cameraPosition[1], hub.cameraPosition[2]),
    ],
    false,
    'centripetal',
  );
  const target = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 28, -4),
    new THREE.Vector3(0, 26, -4),
    new THREE.Vector3(0, 23, -6),
    new THREE.Vector3(0, 4, -4),
    new THREE.Vector3(hub.cameraTarget[0] + shift, hub.cameraTarget[1], hub.cameraTarget[2]),
  ]);
  return { position, target };
}

function CameraRig() {
  const width = useThree((s) => s.size.width);
  const path = useMemo(() => buildLandingPath(lateralShift(width)), [width]);
  const smoothProgress = useRef(0);

  useFrame((state, delta) => {
    const { phase, activeZone } = useCyberStore.getState();
    const px = state.pointer.x;
    const py = state.pointer.y;

    if (phase === 'landing') {
      // Lo scroll "trascina" la camera lungo la spline, con un po' di inerzia.
      smoothProgress.current = THREE.MathUtils.damp(smoothProgress.current, landingScroll.progress, 3, delta);
      const t = THREE.MathUtils.clamp(smoothProgress.current, 0, 1);
      path.position.getPoint(t, _pos);
      path.target.getPoint(t, _target);
      _pos.x += px * 1.5;
      _pos.y += py * 0.8;
    } else {
      smoothProgress.current = 1;
      const zone = ZONE_CONFIG[activeZone];
      const shift = lateralShift(state.size.width);
      _pos.set(zone.cameraPosition[0] + shift + px * 2.2, zone.cameraPosition[1] + py * 1.2, zone.cameraPosition[2]);
      _target.set(zone.cameraTarget[0] + shift + px * 1.5, zone.cameraTarget[1] + py * 0.8, zone.cameraTarget[2]);
    }

    // Lerp esponenziale, indipendente dal frame-rate.
    const k = 1 - Math.exp(-delta * (phase === 'landing' ? 4 : 2.2));
    state.camera.position.lerp(_pos, k);
    _look.lerp(_target, k);
    state.camera.lookAt(_look);

    // La nebbia si "apre" quando siamo in alto nello spazio, si chiude sulla griglia.
    const fog = state.scene.fog as THREE.Fog | null;
    if (fog) {
      const altitude = THREE.MathUtils.clamp((state.camera.position.y - 5) / 40, 0, 1);
      fog.near = THREE.MathUtils.lerp(20, 45, altitude);
      fog.far = THREE.MathUtils.lerp(62, 150, altitude);
    }
  });
  return null;
}

// ─── Pavimento: griglia infinita al neon ────────────────────────────────────

function CyberFloor() {
  return (
    <group position={[0, -1.5, 0]}>
      <Grid
        infiniteGrid
        cellSize={1}
        cellThickness={0.6}
        cellColor="#2a1f6b"
        sectionSize={5}
        sectionThickness={1.2}
        sectionColor={PALETTE.violet}
        fadeDistance={75}
        fadeStrength={2}
        followCamera={false}
      />
    </group>
  );
}

// ─── Colonne di dati sullo sfondo (skyline astratta) ────────────────────────

function DataPillars() {
  const group = useRef<THREE.Group>(null);
  const pillars = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const angle = (i / 48) * Math.PI * 2;
        const r = 34 + ((i * 37) % 16);
        return {
          x: Math.cos(angle) * r,
          z: Math.sin(angle) * r - 6,
          h: 4 + ((i * 53) % 22),
          color: i % 3 === 0 ? PALETTE.magenta : i % 3 === 1 ? PALETTE.cyan : PALETTE.violet,
        };
      }),
    [],
  );

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.006;
  });

  return (
    <group ref={group}>
      {pillars.map((p, i) => (
        <mesh key={i} position={[p.x, p.h / 2 - 1.5, p.z]}>
          <boxGeometry args={[0.12, p.h, 0.12]} />
          <meshBasicMaterial color={p.color} transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Scena ──────────────────────────────────────────────────────────────────

const CA_OFFSET = new THREE.Vector2(0.0007, 0.0007);

export default function Scene() {
  // In Classic mode la scena resta montata ma smette di renderizzare (zero GPU).
  const isClassicMode = useCyberStore((s) => s.isClassicMode);
  return (
    <Canvas
      frameloop={isClassicMode ? 'never' : 'always'}
      className="!fixed inset-0"
      dpr={[1, 1.75]}
      camera={{ position: [0, 60, 90], fov: 50, near: 0.1, far: 260 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={[PALETTE.bg]} />
      <fog attach="fog" args={[PALETTE.bg, 20, 62]} />

      <ambientLight intensity={0.3} />
      <pointLight position={[0, 8, 0]} intensity={60} color={PALETTE.cyan} distance={30} />
      <pointLight position={[10, 6, -6]} intensity={50} color={PALETTE.magenta} distance={22} />
      <pointLight position={[-10, 6, -6]} intensity={50} color={PALETTE.violet} distance={22} />

      <Suspense fallback={null}>
        <CameraRig />
        <CyberFloor />
        <DataPillars />
        <CyberZones />
        <NeuralNetwork />
        <Stars radius={120} depth={60} count={4000} factor={3} saturation={0} fade speed={0.6} />
        <Sparkles count={140} scale={[50, 12, 50]} size={2.5} speed={0.3} color={PALETTE.cyan} opacity={0.6} />
      </Suspense>

      {/*
        Bloom "selettivo" a soglia: luminanceThreshold=1 → si illuminano solo i materiali
        con toneMapped={false} e colori > 1 (i neon, vedi `neon()` in CyberZones).
      */}
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={1.1} radius={0.7} />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={CA_OFFSET}
          radialModulation={false}
          modulationOffset={0}
        />
        <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.12} />
        <Vignette eskil={false} offset={0.22} darkness={0.85} />
      </EffectComposer>

    </Canvas>
  );
}
