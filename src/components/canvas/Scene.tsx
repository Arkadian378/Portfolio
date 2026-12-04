'use client';
// PLACEHOLDER temporaneo: verrà sostituito dalla Scene completa (luci, fog, griglia, postprocessing).
import { Canvas } from '@react-three/fiber';

export default function Scene() {
  return (
    <Canvas className="!fixed inset-0" camera={{ position: [0, 6, 16], fov: 50 }}>
      <color attach="background" args={['#05050A']} />
      <gridHelper args={[60, 60, '#00F0FF', '#7000FF']} />
    </Canvas>
  );
}
