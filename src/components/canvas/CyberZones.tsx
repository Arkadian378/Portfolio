'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import { agentReplays, isGif, projects, publications, type Project } from '@/data/research';
import CollabNetwork from './CollabNetwork';
import { PALETTE, ZONE_CONFIG, useCyberStore, wasDrag, type Zone } from '@/store/useCyberStore';

/** Colore "HDR": moltiplicato oltre 1 → supera la soglia del Bloom (con toneMapped={false}). */
const neon = (hex: string, intensity = 2.5) => new THREE.Color(hex).multiplyScalar(intensity);

// ─── Isola generica: piattaforma, hover, click, etichetta ───────────────────

function ZoneIsland({ zone, children }: { zone: Zone; children: ReactNode }) {
  const cfg = ZONE_CONFIG[zone];
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const activeZone = useCyberStore((s) => s.activeZone);
  const setActiveZone = useCyberStore((s) => s.setActiveZone);
  const setHoveredZone = useCyberStore((s) => s.setHoveredZone);
  const inGrid = useCyberStore((s) => s.phase === 'grid');
  const isActive = inGrid && activeZone === zone;
  // Sul telefono il nome della zona è già nell'header: niente etichetta 3D.
  const isMobile = useThree((s) => s.size.width < 768);

  const ringColor = useMemo(() => neon(cfg.color, 1.8), [cfg.color]);

  useFrame((state, delta) => {
    if (!group.current || !ring.current) return;
    const target = hovered ? 1.08 : 1;
    const k = 1 - Math.exp(-delta * 8);
    group.current.scale.setScalar(THREE.MathUtils.lerp(group.current.scale.x, target, k));
    ring.current.rotation.z += delta * (hovered || isActive ? 0.8 : 0.2);
    const mat = ring.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.55 + Math.sin(state.clock.elapsedTime * 3) * 0.15 + (hovered ? 0.3 : 0);
  });

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    setHoveredZone(zone);
    document.body.style.cursor = 'pointer';
  };
  const onOut = () => {
    setHovered(false);
    setHoveredZone(null);
    document.body.style.cursor = 'auto';
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (wasDrag()) return;
    setActiveZone(zone);
  };

  return (
    <group position={cfg.position}>
      <group ref={group} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        {/* Base esagonale scura */}
        <mesh position-y={-1.35}>
          <cylinderGeometry args={[3.2, 3.5, 0.3, 6]} />
          <meshStandardMaterial color="#0b0b18" metalness={0.8} roughness={0.35} />
        </mesh>
        {/* Bordo neon della base */}
        <mesh position-y={-1.19} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[3.05, 3.2, 6]} />
          <meshBasicMaterial color={ringColor} toneMapped={false} />
        </mesh>
        {/* Anello olografico rotante */}
        <mesh ref={ring} position-y={-1.15} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[2.4, 2.48, 64, 1, 0, Math.PI * 1.6]} />
          <meshBasicMaterial color={ringColor} toneMapped={false} transparent side={THREE.DoubleSide} />
        </mesh>
        {children}
      </group>

      {inGrid && !isMobile && (
      <Html position={[0, 3.6, 0]} center distanceFactor={9} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div
          className={`whitespace-nowrap border px-3 py-1 font-mono text-[13px] tracking-[0.25em] backdrop-blur-sm transition-all duration-300 ${
            hovered || isActive ? 'bg-black/60 opacity-100' : 'bg-black/30 opacity-70'
          }`}
          style={{ borderColor: cfg.color, color: cfg.color, textShadow: `0 0 8px ${cfg.color}` }}
        >
          <span className="opacity-60">{`${cfg.code}//`}</span> {cfg.label}
        </div>
      </Html>
      )}
    </group>
  );
}

// ─── Hub centrale: nucleo neurale ───────────────────────────────────────────

function HubCore() {
  const core = useRef<THREE.Mesh>(null);
  const rings = useRef<THREE.Group>(null);
  const cyan = useMemo(() => neon(PALETTE.cyan, 2.2), []);
  const violet = useMemo(() => neon(PALETTE.violet, 3), []);

  useFrame((state, delta) => {
    if (core.current) {
      core.current.rotation.y += delta * 0.4;
      core.current.rotation.x += delta * 0.15;
    }
    if (rings.current) {
      rings.current.children.forEach((r, i) => {
        r.rotation.x += delta * (0.3 + i * 0.2);
        r.rotation.y += delta * (0.2 - i * 0.1);
      });
    }
    const s = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.04;
    core.current?.scale.setScalar(s);
  });

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.6}>
      <group position-y={0.8}>
        <mesh ref={core}>
          <icosahedronGeometry args={[1.1, 1]} />
          <meshBasicMaterial color={cyan} wireframe toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.45, 32, 32]} />
          <meshBasicMaterial color={neon(PALETTE.cyan, 4)} toneMapped={false} />
        </mesh>
        <group ref={rings}>
          {[1.7, 2.0, 2.3].map((r, i) => (
            <mesh key={r} rotation={[i, i * 0.6, 0]}>
              <torusGeometry args={[r, 0.015, 8, 128]} />
              <meshBasicMaterial color={i === 1 ? violet : cyan} toneMapped={false} />
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  );
}

// ─── Terminale Pubblicazioni: pannelli fluttuanti cliccabili ────────────────

function PaperPanel({ index, total }: { index: number; total: number }) {
  const paper = publications[index];
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const selectPaper = useCyberStore((s) => s.selectPaper);
  const showLabel = useCyberStore((s) => s.phase === 'grid' && s.activeZone === 'publications');

  // Disposizione ad arco davanti al terminale.
  const angle = ((index - (total - 1) / 2) / total) * Math.PI * 0.9;
  const x = Math.sin(angle) * 2.6;
  const z = Math.cos(angle) * 1.2;
  const y = 0.6 + (index % 2) * 0.9;

  const edge = useMemo(() => neon(paper.featured ? PALETTE.magenta : PALETTE.cyan, 2.5), [paper.featured]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = y + Math.sin(state.clock.elapsedTime * 1.2 + index) * 0.08;
    const target = hovered ? 1.15 : 1;
    ref.current.scale.lerp(new THREE.Vector3(target, target, target), 0.15);
  });

  return (
    <group ref={ref} position={[x, y, z]} rotation-y={angle}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (wasDrag()) return;
          selectPaper(paper);
        }}
      >
        <planeGeometry args={[1.1, 0.7]} />
        <meshBasicMaterial color={hovered ? '#0d2a3a' : '#07121c'} transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      {/* Cornice neon */}
      <lineSegments>
        <edgesGeometry args={[new THREE.PlaneGeometry(1.1, 0.7)]} />
        <lineBasicMaterial color={edge} toneMapped={false} />
      </lineSegments>
      {/* Righe "di testo" stilizzate */}
      {[0.18, 0.06, -0.06, -0.18].map((ly, i) => (
        <mesh key={ly} position={[-0.05 - i * 0.04, ly, 0.005]}>
          <planeGeometry args={[0.8 - i * 0.08, 0.035]} />
          <meshBasicMaterial color={i === 0 ? edge : '#1f5d73'} toneMapped={false} />
        </mesh>
      ))}
      {showLabel && (
        <Html position={[0, -0.55, 0]} center distanceFactor={4} style={{ pointerEvents: 'none' }}>
          <div
            className="whitespace-nowrap font-mono text-[11px] tracking-widest"
            style={{ color: paper.featured ? PALETTE.magenta : PALETTE.cyan }}
          >
            {paper.venueShort}
          </div>
        </Html>
      )}
    </group>
  );
}

function PublicationsTerminal() {
  const magenta = useMemo(() => neon(PALETTE.magenta, 2), []);
  return (
    <group>
      {/* Console centrale */}
      <mesh position={[0, -0.6, -0.8]}>
        <boxGeometry args={[2.2, 1.2, 0.6]} />
        <meshStandardMaterial color="#0c0c1c" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.25, -0.49]}>
        <planeGeometry args={[1.9, 0.5]} />
        <meshBasicMaterial color={neon(PALETTE.cyan, 1.4)} toneMapped={false} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, -1.19, -0.8]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.3, 1.36, 4]} />
        <meshBasicMaterial color={magenta} toneMapped={false} />
      </mesh>
      {publications.map((p, i) => (
        <PaperPanel key={p.id} index={i} total={publications.length} />
      ))}
    </group>
  );
}

// ─── Zona Progetti: monoliti olografici ─────────────────────────────────────

function Monolith({ project, index, total }: { project: Project; index: number; total: number }) {
  const ref = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const selectProject = useCyberStore((s) => s.selectProject);
  const showLabel = useCyberStore((s) => s.phase === 'grid' && s.activeZone === 'projects');

  // Con più di 5 progetti si dispongono ad arco: nessun monolite copre un altro.
  const arc = total > 5;
  const spread = Math.min(Math.PI * 0.8, 0.32 * (total - 1));
  const angle = arc ? -spread / 2 + (index / (total - 1)) * spread : 0;
  const R = 2.5;
  const x = arc ? Math.sin(angle) * R : (index - (total - 1) / 2) * 1.9;
  const z = arc ? R * 0.75 - Math.cos(angle) * R : 0;
  const height = 1.8 + (project.metrics?.length ?? 1) * 0.3;
  const color = project.status === 'active' ? PALETTE.cyan : PALETTE.violetLight;
  const edge = useMemo(() => neon(color, 2.4), [color]);
  const box = useMemo(() => new THREE.BoxGeometry(arc ? 0.62 : 0.9, height, 0.25), [height, arc]);

  useFrame((state, delta) => {
    if (!ref.current || !core.current) return;
    const k = 1 - Math.exp(-delta * 8);
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, hovered ? 0.35 : 0, k);
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5 + index) * 0.25;
    // Il "nucleo" interno scorre come una barra di caricamento infinita.
    core.current.position.y = -height / 2 + ((state.clock.elapsedTime * 0.6 + index * 0.3) % 1) * height;
  });

  return (
    <group position={[x, -1.2 + height / 2, z]} rotation-y={-angle * 0.8}>
      <group
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (wasDrag()) return;
          selectProject(project);
        }}
      >
        <mesh geometry={box}>
          <meshStandardMaterial color="#0a0a18" metalness={0.9} roughness={0.25} transparent opacity={hovered ? 0.6 : 0.85} />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[box]} />
          <lineBasicMaterial color={edge} toneMapped={false} />
        </lineSegments>
        <mesh ref={core}>
          <boxGeometry args={[arc ? 0.64 : 0.92, 0.04, 0.27]} />
          <meshBasicMaterial color={edge} toneMapped={false} />
        </mesh>
        {showLabel && (
          <Html position={[0, height / 2 + 0.35, 0]} center distanceFactor={7} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap font-mono text-[11px] tracking-widest" style={{ color, textShadow: `0 0 8px ${color}` }}>
              {project.title.toUpperCase()}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

function ProjectsVault() {
  return (
    <group position-z={projects.length > 5 ? -0.4 : -0.3}>
      {projects.map((p, i) => (
        <Monolith key={p.id} project={p} index={i} total={projects.length} />
      ))}
    </group>
  );
}

// ─── Zona Skills: chip neurale olografico ───────────────────────────────────

const SKILL_GOLD = '#F5C542';

function SkillChip() {
  const chip = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const openSkillMatrix = useCyberStore((s) => s.openSkillMatrix);
  const gold = useMemo(() => neon(SKILL_GOLD, 2.4), []);
  const goldDim = useMemo(() => neon(SKILL_GOLD, 1.2), []);

  // Tracce del circuito sulla faccia superiore (generate una volta, deterministiche).
  const traces = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r1 = 0.35;
      const r2 = 0.62 + (i % 3) * 0.12;
      const x1 = Math.cos(a) * r1, z1 = Math.sin(a) * r1;
      const xm = Math.cos(a) * r2, zm = Math.sin(a) * r1;
      const x2 = Math.cos(a) * r2, z2 = Math.sin(a) * r2;
      pts.push(x1, 0, z1, xm, 0, zm, xm, 0, zm, x2, 0, z2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  useFrame((state, delta) => {
    if (chip.current) {
      chip.current.rotation.y += delta * (hovered ? 0.9 : 0.3);
      chip.current.position.y = 0.9 + Math.sin(state.clock.elapsedTime * 1.4) * 0.12;
    }
    if (rings.current) {
      rings.current.children.forEach((r, i) => {
        r.rotation.z += delta * (i % 2 ? -0.4 : 0.6);
        r.position.y = 0.9 + Math.sin(state.clock.elapsedTime * 1.4 + i) * 0.12 + (i - 1) * 0.35;
      });
    }
  });

  return (
    <group>
      <group
        ref={chip}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (wasDrag()) return;
          openSkillMatrix('guess');
        }}
      >
        {/* corpo del chip */}
        <mesh>
          <boxGeometry args={[1.8, 0.16, 1.8]} />
          <meshStandardMaterial color="#14110a" metalness={0.9} roughness={0.3} />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(1.8, 0.16, 1.8)]} />
          <lineBasicMaterial color={gold} toneMapped={false} />
        </lineSegments>
        {/* die centrale */}
        <mesh position-y={0.1}>
          <boxGeometry args={[0.6, 0.06, 0.6]} />
          <meshBasicMaterial color={neon(SKILL_GOLD, hovered ? 4 : 2.8)} toneMapped={false} />
        </mesh>
        <lineSegments geometry={traces} position-y={0.085}>
          <lineBasicMaterial color={goldDim} toneMapped={false} />
        </lineSegments>
        {/* piedini */}
        {Array.from({ length: 24 }, (_, i) => {
          const side = Math.floor(i / 6);
          const t = ((i % 6) - 2.5) * 0.26;
          const pos: [number, number, number] =
            side === 0 ? [t, 0, 0.98] : side === 1 ? [t, 0, -0.98] : side === 2 ? [0.98, 0, t] : [-0.98, 0, t];
          return (
            <mesh key={i} position={pos}>
              <boxGeometry args={side < 2 ? [0.08, 0.04, 0.18] : [0.18, 0.04, 0.08]} />
              <meshBasicMaterial color={goldDim} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
      {/* anelli esagonali */}
      <group ref={rings}>
        {[1.45, 1.75, 2.05].map((r, i) => (
          <mesh key={r} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[r, r + 0.025, 6]} />
            <meshBasicMaterial color={i === 1 ? neon(PALETTE.cyan, 1.6) : gold} toneMapped={false} transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ─── Replays: schermo olografico con la clip attiva ──────────────────────────

const SCREEN_W = 4.2;
const SCREEN_H = SCREEN_W * (9 / 16);

/**
 * Proietta la clip selezionata nel mini-player su uno schermo 3D.
 * Video → VideoTexture (sempre muto); GIF → solo il poster (three non anima le gif).
 */
function ReplayScreen() {
  const activeReplay = useCyberStore((s) => s.activeReplay);
  const clip = agentReplays.find((r) => r.id === activeReplay) ?? agentReplays[0];
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const beam = useRef<THREE.Mesh>(null);
  const glitch = useRef(0);
  const magenta = useMemo(() => neon(PALETTE.magenta, 2.4), []);
  const cyan = useMemo(() => neon(PALETTE.cyan, 1.6), []);

  useEffect(() => {
    const m = mat.current;
    if (!m || !clip) return;
    glitch.current = 1;
    let tex: THREE.Texture | null = null;
    let video: HTMLVideoElement | null = null;
    let cancelled = false;

    if (!isGif(clip.src)) {
      video = document.createElement('video');
      Object.assign(video, { src: clip.src, muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' });
      video.setAttribute('playsinline', '');
      void video.play().catch(() => {});
      tex = new THREE.VideoTexture(video);
    } else if (clip.poster) {
      tex = new THREE.TextureLoader().load(clip.poster, () => {
        if (!cancelled) m.needsUpdate = true;
      });
    }
    if (tex) tex.colorSpace = THREE.SRGBColorSpace;
    m.map = tex;
    m.needsUpdate = true;

    return () => {
      cancelled = true;
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      tex?.dispose();
    };
  }, [clip]);

  useFrame((state, delta) => {
    const m = mat.current;
    if (!m) return;
    // Breve sfarfallio quando cambia clip.
    glitch.current = Math.max(0, glitch.current - delta * 2.2);
    const flicker = glitch.current > 0 ? Math.random() * glitch.current : 0;
    m.color.setScalar(1.7 - flicker * 1.2);
    if (beam.current) {
      const bm = beam.current.material as THREE.MeshBasicMaterial;
      bm.opacity = 0.022 + Math.sin(state.clock.elapsedTime * 2) * 0.008 + flicker * 0.12;
    }
  });

  return (
    <group position-y={0.15}>
      {/* Proiettore alla base e fascio di luce */}
      <mesh position-y={-1.05}>
        <cylinderGeometry args={[0.45, 0.6, 0.18, 6]} />
        <meshStandardMaterial color="#14081f" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position-y={-0.95} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.32, 0.38, 6]} />
        <meshBasicMaterial color={magenta} toneMapped={false} />
      </mesh>
      <mesh ref={beam} position={[0, 0.05, 0]}>
        <cylinderGeometry args={[SCREEN_W * 0.38, 0.32, 2, 32, 1, true]} />
        <meshBasicMaterial color={PALETTE.magenta} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <Float speed={1.4} floatIntensity={0.25} rotationIntensity={0.04}>
        <group position-y={1.25 + SCREEN_H / 2 - 0.4} rotation-x={-0.06}>
          {/* Schermo */}
          <mesh>
            <planeGeometry args={[SCREEN_W, SCREEN_H]} />
            <meshBasicMaterial ref={mat} toneMapped={false} />
          </mesh>
          {/* Retro scuro */}
          <mesh position-z={-0.03}>
            <boxGeometry args={[SCREEN_W + 0.16, SCREEN_H + 0.16, 0.04]} />
            <meshStandardMaterial color="#0a0612" metalness={0.7} roughness={0.4} />
          </mesh>
          {/* Cornice neon */}
          <lineSegments position-z={0.01}>
            <edgesGeometry args={[new THREE.PlaneGeometry(SCREEN_W + 0.1, SCREEN_H + 0.1)]} />
            <lineBasicMaterial color={magenta} toneMapped={false} />
          </lineSegments>
          {/* Angoli e barra "REC" */}
          {[-1, 1].map((sx) =>
            [-1, 1].map((sy) => (
              <mesh key={`${sx}${sy}`} position={[sx * (SCREEN_W / 2 + 0.12), sy * (SCREEN_H / 2 + 0.12), 0.02]}>
                <planeGeometry args={[0.16, 0.16]} />
                <meshBasicMaterial color={cyan} toneMapped={false} />
              </mesh>
            )),
          )}
          <mesh position={[-SCREEN_W / 2 + 0.25, SCREEN_H / 2 + 0.22, 0.02]}>
            <circleGeometry args={[0.06, 16]} />
            <meshBasicMaterial color={magenta} toneMapped={false} />
          </mesh>
          <mesh position={[0.2, SCREEN_H / 2 + 0.22, 0.02]}>
            <planeGeometry args={[SCREEN_W - 1.2, 0.03]} />
            <meshBasicMaterial color={cyan} toneMapped={false} transparent opacity={0.5} />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

// ─── Nodo About / CV ────────────────────────────────────────────────────────

function AboutNode() {
  const scan = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const violet = useMemo(() => neon(PALETTE.violet, 3.5), []);
  const cyan = useMemo(() => neon(PALETTE.cyan, 2), []);

  useFrame((state, delta) => {
    if (shell.current) shell.current.rotation.y -= delta * 0.3;
    if (scan.current) scan.current.position.y = 0.9 + Math.sin(state.clock.elapsedTime * 1.5) * 1.1;
  });

  return (
    <Float speed={1.2} floatIntensity={0.4} rotationIntensity={0.1}>
      <group position-y={0.6}>
        <mesh ref={shell}>
          <dodecahedronGeometry args={[1.2, 0]} />
          <meshBasicMaterial color={violet} wireframe toneMapped={false} />
        </mesh>
        <mesh>
          <torusKnotGeometry args={[0.42, 0.07, 160, 16]} />
          <meshStandardMaterial color="#1a0040" emissive={PALETTE.violet} emissiveIntensity={0.7} metalness={0.6} roughness={0.2} />
        </mesh>
        {/* Anello di scansione */}
        <mesh ref={scan} rotation-x={-Math.PI / 2} position-y={0.9}>
          <ringGeometry args={[1.35, 1.4, 64]} />
          <meshBasicMaterial color={cyan} toneMapped={false} transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </Float>
  );
}

// ─── Collegamenti tra le zone ───────────────────────────────────────────────

function DataLinks() {
  const geom = useMemo(() => {
    const hub = new THREE.Vector3(...ZONE_CONFIG.hub.position).setY(-1.2);
    const pts: number[] = [];
    (['publications', 'projects', 'replays', 'collab', 'skills', 'about'] as const).forEach((z) => {
      const p = new THREE.Vector3(...ZONE_CONFIG[z].position).setY(-1.2);
      pts.push(hub.x, hub.y, hub.z, p.x, p.y, p.z);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const color = useMemo(() => neon(PALETTE.cyan, 1.6), []);

  return (
    <lineSegments geometry={geom}>
      <lineBasicMaterial color={color} toneMapped={false} transparent opacity={0.6} />
    </lineSegments>
  );
}

// ─── Export ─────────────────────────────────────────────────────────────────

export default function CyberZones() {
  return (
    <group>
      <DataLinks />
      <ZoneIsland zone="hub">
        <HubCore />
      </ZoneIsland>
      <ZoneIsland zone="publications">
        <PublicationsTerminal />
      </ZoneIsland>
      <ZoneIsland zone="projects">
        <ProjectsVault />
      </ZoneIsland>
      <ZoneIsland zone="replays">
        <ReplayScreen />
      </ZoneIsland>
      <ZoneIsland zone="collab">
        <CollabNetwork />
      </ZoneIsland>
      <ZoneIsland zone="skills">
        <SkillChip />
      </ZoneIsland>
      <ZoneIsland zone="about">
        <AboutNode />
      </ZoneIsland>
    </group>
  );
}
