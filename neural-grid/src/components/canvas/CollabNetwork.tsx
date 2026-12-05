'use client';

import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { bio, collaborators } from '@/data/research';
import { PALETTE, useCyberStore, wasDrag } from '@/store/useCyberStore';

/**
 * Grafo 3D delle collaborazioni: tu al centro, i coautori in orbita.
 * Spessore/luminosità degli archi ∝ numero di paper in comune; archi tra coautori
 * quando hanno firmato insieme lo stesso paper. Click su un nodo = evidenzia.
 */

const neon = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k);

interface Node {
  name: string;
  pos: THREE.Vector3;
  weight: number;
  paperIds: Set<string>;
}

function useGraph() {
  return useMemo(() => {
    const collabs = collaborators();
    const max = Math.max(...collabs.map((c) => c.papers.length));
    const nodes: Node[] = collabs.map((c, i) => {
      const a = (i / collabs.length) * Math.PI * 2;
      const r = 3.1 - (c.papers.length / max) * 0.9; // chi collabora di più sta più vicino
      return {
        name: c.name,
        pos: new THREE.Vector3(Math.cos(a) * r, Math.sin(i * 2.1) * 0.7 + 0.6, Math.sin(a) * r),
        weight: c.papers.length,
        paperIds: new Set(c.papers.map((p) => p.id)),
      };
    });
    // Archi coautore↔coautore (paper condivisi).
    const peerEdges: [number, number][] = [];
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++)
        if ([...nodes[i].paperIds].some((id) => nodes[j].paperIds.has(id))) peerEdges.push([i, j]);
    return { nodes, peerEdges, max };
  }, []);
}

function CollabNode({ node, max }: { node: Node; max: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const selected = useCyberStore((s) => s.selectedAuthor === node.name);
  const selectAuthor = useCyberStore((s) => s.selectAuthor);
  const showLabel = useCyberStore((s) => s.phase === 'grid' && s.activeZone === 'collab');
  const size = 0.16 + (node.weight / max) * 0.16;
  const color = selected ? PALETTE.magenta : PALETTE.cyan;

  useFrame((state) => {
    if (!ref.current) return;
    const target = hovered || selected ? 1.5 : 1;
    ref.current.scale.lerp(new THREE.Vector3(target, target, target), 0.15);
    ref.current.rotation.y = state.clock.elapsedTime;
  });

  return (
    <group position={node.pos}>
      <mesh
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (wasDrag()) return;
          selectAuthor(selected ? null : node.name);
        }}
      >
        <octahedronGeometry args={[size, 0]} />
        <meshBasicMaterial color={neon(color, selected ? 3 : 2)} toneMapped={false} />
      </mesh>
      {showLabel && (
        <Html position={[0, size + 0.3, 0]} center distanceFactor={7} style={{ pointerEvents: 'none' }}>
          <div
            className="font-mono text-[10px] tracking-widest whitespace-nowrap transition-opacity"
            style={{ color, textShadow: `0 0 6px ${color}`, opacity: hovered || selected ? 1 : 0.6 }}
          >
            {node.name.toUpperCase()} · {node.weight}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function CollabNetwork() {
  const group = useRef<THREE.Group>(null);
  const { nodes, peerEdges, max } = useGraph();
  const selectedAuthor = useCyberStore((s) => s.selectedAuthor);
  const center = useMemo(() => new THREE.Vector3(0, 0.6, 0), []);

  const geometries = useMemo(() => {
    const spoke = (n: Node) => [center.x, center.y, center.z, n.pos.x, n.pos.y, n.pos.z];
    const mk = (arr: number[]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      return g;
    };
    const hi = nodes.filter((n) => n.name === selectedAuthor);
    const lo = nodes.filter((n) => n.name !== selectedAuthor);
    return {
      strong: mk(lo.filter((n) => n.weight > 1).flatMap(spoke)),
      weak: mk(lo.filter((n) => n.weight <= 1).flatMap(spoke)),
      selected: mk(hi.flatMap(spoke)),
      peers: mk(peerEdges.flatMap(([a, b]) => [...nodes[a].pos.toArray(), ...nodes[b].pos.toArray()])),
    };
  }, [nodes, peerEdges, selectedAuthor, center]);

  useFrame((_, delta) => {
    if (group.current && !selectedAuthor) group.current.rotation.y += delta * 0.12;
  });

  return (
    <group ref={group}>
      {/* Tu, al centro */}
      <mesh position={center}>
        <icosahedronGeometry args={[0.45, 1]} />
        <meshBasicMaterial color={neon(PALETTE.violet, 3)} wireframe toneMapped={false} />
      </mesh>
      <mesh position={center}>
        <sphereGeometry args={[0.22, 24, 24]} />
        <meshBasicMaterial color={neon(PALETTE.violetLight, 3)} toneMapped={false} />
      </mesh>
      <Html position={[0, 1.4, 0]} center distanceFactor={7} style={{ pointerEvents: 'none' }}>
        <div className="font-mono text-[11px] font-bold tracking-[0.2em] whitespace-nowrap text-[#c9a6ff]" style={{ textShadow: '0 0 8px #7000FF' }}>
          {bio.name.toUpperCase()}
        </div>
      </Html>

      <lineSegments geometry={geometries.strong}>
        <lineBasicMaterial color={neon(PALETTE.cyan, 1.6)} toneMapped={false} />
      </lineSegments>
      <lineSegments geometry={geometries.weak}>
        <lineBasicMaterial color={PALETTE.cyan} transparent opacity={0.35} />
      </lineSegments>
      <lineSegments geometry={geometries.selected}>
        <lineBasicMaterial color={neon(PALETTE.magenta, 3)} toneMapped={false} />
      </lineSegments>
      <lineSegments geometry={geometries.peers}>
        <lineBasicMaterial color={PALETTE.violet} transparent opacity={0.45} />
      </lineSegments>

      {nodes.map((n) => (
        <CollabNode key={n.name} node={n} max={max} />
      ))}
    </group>
  );
}
