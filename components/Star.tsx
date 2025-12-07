import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMode } from '../types';

interface StarProps {
  mode: TreeMode;
}

export const Star: React.FC<StarProps> = ({ mode }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Target position (Top of tree relative to group)
  // Foliage height is roughly 14, so we sit just atop it.
  const formedPos = new THREE.Vector3(0, 13.0, 0);
  
  // Chaos position: Exploded high up
  const chaosPos = new THREE.Vector3(0, 40, 0); 

  // Create 5-pointed star shape
  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 1;
    const innerRadius = 0.4;
    
    // Start from top
    for (let i = 0; i < points * 2; i++) {
      // -Math.PI / 2 ensures the first point (i=0) is straight up
      const angle = (i * Math.PI) / points - Math.PI / 2;
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius; // In 2D shape, y is up
      
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const extrudeSettings = {
      depth: 0.2,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.1,
      bevelThickness: 0.1,
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }, []);

  // Center the geometry so rotation pivots correctly
  useMemo(() => {
    starGeometry.center();
  }, [starGeometry]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const target = mode === TreeMode.FORMED ? formedPos : chaosPos;
    
    // Smooth lerp to position
    groupRef.current.position.lerp(target, delta * 1.5);

    // Rotation: gentle spin
    groupRef.current.rotation.y += delta * 0.8;
    
    // Scale pulse
    const t = state.clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 3) * 0.05;
    groupRef.current.scale.setScalar(pulse);
  });

  return (
    <group ref={groupRef}>
      {/* Light Source */}
      <pointLight color="#fff" intensity={2} distance={15} decay={2} />

      {/* Main Star Mesh */}
      <mesh geometry={starGeometry} scale={[0.8, 0.8, 0.8]}>
        <meshStandardMaterial 
          color="#FFD700" 
          emissive="#DAA520"
          emissiveIntensity={4}
          metalness={1}
          roughness={0.1}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};