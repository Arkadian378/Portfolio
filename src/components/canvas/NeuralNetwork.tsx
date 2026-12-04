'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PALETTE } from '@/store/useCyberStore';

/**
 * Gigantesca rete neurale olografica sospesa sopra la griglia.
 * È il "cielo" che la camera attraversa durante la landing.
 * Nodi = InstancedMesh, sinapsi = LineSegments, impulsi = Points che viaggiano lungo gli archi.
 */

const LAYERS = [8, 14, 20, 14, 8];
const LAYER_GAP = 6;
const PULSES = 140;
export const NETWORK_CENTER = new THREE.Vector3(0, 26, -4);

// PRNG deterministico: la rete è identica a ogni caricamento (e niente Math.random in render).
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Graph {
  nodes: THREE.Vector3[];
  nodeLayer: number[];
  edges: [number, number][];
  /** Archi in uscita da ogni nodo, per far proseguire gli impulsi. */
  outgoing: number[][];
}

function buildGraph(): Graph {
  const rand = mulberry32(7);
  const nodes: THREE.Vector3[] = [];
  const nodeLayer: number[] = [];
  const layerStart: number[] = [];

  LAYERS.forEach((count, l) => {
    layerStart.push(nodes.length);
    const x = (l - (LAYERS.length - 1) / 2) * LAYER_GAP;
    const radius = 2 + count * 0.32;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      nodes.push(new THREE.Vector3(x + (rand() - 0.5) * 1.2, Math.cos(a) * radius, Math.sin(a) * radius));
      nodeLayer.push(l);
    }
  });

  const edges: [number, number][] = [];
  const outgoing: number[][] = nodes.map(() => []);
  for (let l = 0; l < LAYERS.length - 1; l++) {
    for (let i = 0; i < LAYERS[l]; i++) {
      const from = layerStart[l] + i;
      const links = 3 + Math.floor(rand() * 2);
      for (let k = 0; k < links; k++) {
        const to = layerStart[l + 1] + Math.floor(rand() * LAYERS[l + 1]);
        outgoing[from].push(edges.length);
        edges.push([from, to]);
      }
    }
  }
  return { nodes, nodeLayer, edges, outgoing };
}

const LAYER_COLORS = [PALETTE.cyan, PALETTE.violet, PALETTE.magenta, PALETTE.violet, PALETTE.cyan];

// Dati di simulazione a livello di modulo: la rete è unica e deterministica,
// e lo stato degli impulsi viene mutato a ogni frame fuori dal ciclo di render React.
const GRAPH = buildGraph();
const pulseRand = mulberry32(42);
const PULSE_STATE = Array.from({ length: PULSES }, () => ({
  edge: Math.floor(pulseRand() * GRAPH.edges.length),
  t: pulseRand(),
  speed: 0.4 + pulseRand() * 0.8,
}));
const PULSE_POSITIONS = new Float32Array(PULSES * 3);
const _tmp = new THREE.Vector3();

export default function NeuralNetwork() {
  const group = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const pulsesRef = useRef<THREE.Points>(null);
  const graph = GRAPH;

  const edgeGeometry = useMemo(() => {
    const pos = new Float32Array(graph.edges.length * 6);
    graph.edges.forEach(([a, b], i) => {
      graph.nodes[a].toArray(pos, i * 6);
      graph.nodes[b].toArray(pos, i * 6 + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [graph]);

  // Posiziona e colora le istanze dei nodi una sola volta.
  const setupNodes = (mesh: THREE.InstancedMesh | null) => {
    nodesRef.current = mesh;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    graph.nodes.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      mesh.setMatrixAt(i, m);
      c.set(LAYER_COLORS[graph.nodeLayer[i]]).multiplyScalar(1.8);
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };


  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    if (group.current) {
      group.current.rotation.x += dt * 0.05;
      group.current.position.y = NETWORK_CENTER.y + Math.sin(state.clock.elapsedTime * 0.3) * 0.6;
    }

    const rand = pulseRand;
    for (let i = 0; i < PULSES; i++) {
      const p = PULSE_STATE[i];
      p.t += dt * p.speed;
      if (p.t >= 1) {
        // L'impulso "attraversa" il neurone e prosegue sul layer successivo.
        const end = graph.edges[p.edge][1];
        const out = graph.outgoing[end];
        p.edge = out.length ? out[Math.floor(rand() * out.length)] : Math.floor(rand() * graph.edges.length * 0.25);
        p.t = 0;
      }
      const [a, b] = graph.edges[p.edge];
      _tmp.lerpVectors(graph.nodes[a], graph.nodes[b], p.t).toArray(PULSE_POSITIONS, i * 3);
    }
    if (pulsesRef.current) pulsesRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <group ref={group} position={NETWORK_CENTER}>
      <instancedMesh ref={setupNodes} args={[undefined, undefined, graph.nodes.length]}>
        <icosahedronGeometry args={[0.22, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial color={PALETTE.violet} transparent opacity={0.28} />
      </lineSegments>

      <points ref={pulsesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[PULSE_POSITIONS, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={new THREE.Color(PALETTE.cyan).multiplyScalar(3)}
          size={0.35}
          sizeAttenuation
          toneMapped={false}
          transparent
          depthWrite={false}
        />
      </points>
    </group>
  );
}
