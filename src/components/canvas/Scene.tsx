'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Grid, Sparkles, Stars } from '@react-three/drei';
import { Bloom, ChromaticAberration, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import {
  ORBIT_LIMITS,
  PALETTE,
  ZONE_CONFIG,
  cameraInput,
  landingScroll,
  resetOrbit,
  useCyberStore,
} from '@/store/useCyberStore';
import CyberZones from './CyberZones';
import NeuralNetwork from './NeuralNetwork';

// ─── Camera rig ─────────────────────────────────────────────────────────────
// · landing: la camera segue una spline guidata dallo scroll (spazio → rete neurale → hub)
// · grid: orbita attorno alla zona attiva (drag con inerzia, rotella = zoom, doppio click = reset)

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

/** Ascolta drag (orbita con inerzia) e rotella (zoom) sul canvas, solo in modalità griglia. */
function useOrbitInput() {
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    const el = gl.domElement;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    const inGrid = () => useCyberStore.getState().phase === 'grid';

    const down = (e: PointerEvent) => {
      if (!inGrid() || e.button !== 0) return;
      cameraInput.dragging = true;
      cameraInput.dragDistance = 0;
      cameraInput.vTheta = cameraInput.vPhi = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
    };
    const move = (e: PointerEvent) => {
      if (!cameraInput.dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const now = performance.now();
      const dt = Math.max(now - lastT, 1);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
      cameraInput.dragDistance += Math.abs(dx) + Math.abs(dy);
      const dTheta = -dx * 0.006;
      const dPhi = dy * 0.004;
      cameraInput.theta = THREE.MathUtils.clamp(cameraInput.theta + dTheta, -ORBIT_LIMITS.theta, ORBIT_LIMITS.theta);
      cameraInput.phi = THREE.MathUtils.clamp(cameraInput.phi + dPhi, ORBIT_LIMITS.phiMin, ORBIT_LIMITS.phiMax);
      // Velocità in rad/ms → usata per il "lancio" inerziale.
      cameraInput.vTheta = dTheta / dt;
      cameraInput.vPhi = dPhi / dt;
    };
    const up = () => {
      cameraInput.dragging = false;
    };
    const wheel = (e: WheelEvent) => {
      if (!inGrid()) return;
      e.preventDefault();
      cameraInput.zoom = THREE.MathUtils.clamp(
        cameraInput.zoom * (1 + e.deltaY * 0.0012),
        ORBIT_LIMITS.zoomMin,
        ORBIT_LIMITS.zoomMax,
      );
    };
    const dbl = () => inGrid() && resetOrbit();

    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('dblclick', dbl);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('dblclick', dbl);
    };
  }, [gl]);
}

const _offset = new THREE.Vector3();
const _sph = new THREE.Spherical();
const _cur = { theta: 0, phi: 0, zoom: 1 };

function CameraRig() {
  const width = useThree((s) => s.size.width);
  const path = useMemo(() => buildLandingPath(lateralShift(width)), [width]);
  const smoothProgress = useRef(0);
  const lastZone = useRef<string>('');
  useOrbitInput();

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
      resetOrbit();
      lastZone.current = '';
    } else {
      smoothProgress.current = 1;
      // Nuova zona → l'orbita torna alla vista di default della zona.
      if (lastZone.current !== activeZone) {
        resetOrbit();
        lastZone.current = activeZone;
      }

      // Inerzia dopo il rilascio del drag (decadimento esponenziale).
      if (!cameraInput.dragging) {
        const ms = delta * 1000;
        cameraInput.theta = THREE.MathUtils.clamp(cameraInput.theta + cameraInput.vTheta * ms, -ORBIT_LIMITS.theta, ORBIT_LIMITS.theta);
        cameraInput.phi = THREE.MathUtils.clamp(cameraInput.phi + cameraInput.vPhi * ms, ORBIT_LIMITS.phiMin, ORBIT_LIMITS.phiMax);
        const decay = Math.exp(-delta * 4);
        cameraInput.vTheta *= decay;
        cameraInput.vPhi *= decay;
      }

      // Valori "morbidi" verso l'input.
      _cur.theta = THREE.MathUtils.damp(_cur.theta, cameraInput.theta, 6, delta);
      _cur.phi = THREE.MathUtils.damp(_cur.phi, cameraInput.phi, 6, delta);
      _cur.zoom = THREE.MathUtils.damp(_cur.zoom, cameraInput.zoom, 5, delta);

      const zone = ZONE_CONFIG[activeZone];
      const shift = lateralShift(state.size.width);
      _target.set(zone.cameraTarget[0] + shift, zone.cameraTarget[1], zone.cameraTarget[2]);

      // Orbita sferica attorno al target della zona.
      _offset.set(
        zone.cameraPosition[0] - zone.cameraTarget[0],
        zone.cameraPosition[1] - zone.cameraTarget[1],
        zone.cameraPosition[2] - zone.cameraTarget[2],
      );
      _sph.setFromVector3(_offset);
      _sph.theta += _cur.theta;
      _sph.phi = THREE.MathUtils.clamp(_sph.phi - _cur.phi, 0.15, 1.5);
      _sph.radius *= _cur.zoom;
      // Telefono in verticale: camera più lontana e inclinata così l'isola sta
      // nella metà alta dello schermo, sopra il pannello a scheda.
      const portrait = state.size.width < 768 && state.size.width < state.size.height;
      if (portrait) _sph.radius *= 1.4;
      _pos.setFromSpherical(_sph).add(_target);
      if (portrait) _target.y -= _sph.radius * 0.22;

      // Parallasse leggera col mouse (disattivata mentre si trascina).
      if (!cameraInput.dragging) {
        _pos.x += px * 0.9;
        _pos.y += py * 0.5;
        _target.x += px * 0.5;
        _target.y += py * 0.3;
      }
    }

    // Lerp esponenziale, indipendente dal frame-rate.
    const k = 1 - Math.exp(-delta * (phase === 'landing' ? 4 : cameraInput.dragging ? 8 : 2.6));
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
      className="!fixed inset-0 touch-none"
      dpr={[1, 1.5]}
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
