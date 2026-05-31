'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useRef, useEffect, useMemo } from 'react';
import { NBodyEngine, Particle } from '../lib/simulation';

interface SimulationCanvasProps {
  engine: NBodyEngine;
}

function Particles({ engine }: { engine: NBodyEngine }) {
  const pointsRef = useRef<THREE.Points>(null);
  const { scene } = useThree();

  // Dynamic positions array based on current particle count
  const positionsArray = useMemo(() => {
    return new Float32Array(engine.particles.length * 3);
  }, [engine.particles.length]);

  useEffect(() => {
    if (pointsRef.current) {
      const geometry = pointsRef.current.geometry as THREE.BufferGeometry;
      geometry.setAttribute('position', new THREE.BufferAttribute(positionsArray, 3));
      geometry.attributes.position.needsUpdate = true;
    }
  }, [positionsArray]);

  useFrame(() => {
    if (!engine.isRunning || !pointsRef.current) return;

    engine.update();

    // Update positions
    const positions = positionsArray;
    engine.particles.forEach((particle, i) => {
      const idx = i * 3;
      positions[idx] = particle.position.x;
      positions[idx + 1] = particle.position.y;
      positions[idx + 2] = particle.position.z;
    });

    const geometry = pointsRef.current.geometry as THREE.BufferGeometry;
    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={engine.particles.length}
          array={positionsArray}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={1.2}
        color="#67e8f9"
        transparent
        opacity={0.85}
        sizeAttenuation
      />
    </points>
  );
}

export default function SimulationCanvas({ engine }: SimulationCanvasProps) {
  return (
    <div className="w-full h-screen bg-black">
      <Canvas
        camera={{ position: [0, 0, 180], fov: 60 }}
        gl={{ antialias: true, alpha: false }}
      >
        <ambientLight intensity={0.2} />
        <pointLight position={[50, 50, 50]} intensity={0.8} />
        <Particles engine={engine} />
        <Stars 
          radius={400} 
          depth={80} 
          count={12000} 
          factor={6} 
          saturation={0} 
          fade 
          speed={0.3} 
        />
        <OrbitControls 
          enablePan={true} 
          enableZoom={true} 
          enableRotate={true}
          minDistance={20}
          maxDistance={600}
        />
      </Canvas>
    </div>
  );
}
