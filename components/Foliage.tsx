import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMode } from '../types';

interface FoliageProps {
  mode: TreeMode;
}

const vertexShader = `
  uniform float uProgress;
  uniform float uTime;
  
  attribute vec3 aChaosPos;
  attribute vec3 aTargetPos;
  attribute float aRandom;
  
  varying vec3 vColor;
  varying float vAlpha;

  // Cubic Bezier ease-in-out
  float ease(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    float easedProgress = ease(uProgress);
    
    // Add some noise based on time and random attribute for twinkling movement
    vec3 noise = vec3(
      sin(uTime * 2.0 + aRandom * 10.0) * 0.1,
      cos(uTime * 1.5 + aRandom * 10.0) * 0.1,
      sin(uTime * 1.0 + aRandom * 10.0) * 0.1
    );

    // Mix positions
    vec3 pos = mix(aChaosPos, aTargetPos, easedProgress);
    
    // Add noise only when fully formed to simulate wind/life
    pos += noise * easedProgress * 0.5;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = (40.0 * aRandom + 10.0) * (1.0 / -mvPosition.z);
    
    // Color mixing: Deep Emerald to Lighter Green tips
    vec3 emerald = vec3(0.0, 0.26, 0.15);
    vec3 gold = vec3(0.85, 0.65, 0.13); // Subtle gold hint
    
    // Mix color based on height in formed state
    float heightFactor = clamp(aTargetPos.y / 15.0, 0.0, 1.0);
    vColor = mix(emerald, emerald * 1.5, heightFactor);
    
    // Add a golden shimmer based on randomness
    if (aRandom > 0.9) {
      vColor = mix(vColor, gold, 0.5);
    }
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  
  void main() {
    // Circular particle
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;
    
    // Soft edge
    float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
    
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export const Foliage: React.FC<FoliageProps> = ({ mode }) => {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const count = 15000; // High density for luxury look

  const { positions, chaosPositions, randoms } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const chaos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);

    const treeHeight = 14;
    const maxRadius = 5;

    for (let i = 0; i < count; i++) {
      // 1. FORMED STATE (CONE)
      // Normalize height (0 at bottom, 1 at top)
      const hNorm = Math.pow(Math.random(), 0.8); // Bias towards bottom
      const y = hNorm * treeHeight;
      const r = (1 - hNorm) * maxRadius;
      
      const theta = Math.random() * Math.PI * 2;
      // Add volume to the branches
      const radiusJitter = Math.random() * 0.5; 
      const finalR = r + (Math.random() < 0.2 ? radiusJitter : 0);

      const x = finalR * Math.cos(theta);
      const z = finalR * Math.sin(theta);

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // 2. CHAOS STATE (SPHERE EXPLOSION)
      const phi = Math.acos(-1 + (2 * i) / count);
      const sqrtPhi = Math.sqrt(count * Math.PI) * phi;
      const chaosRadius = 15 + Math.random() * 20; // Wide scattering
      
      chaos[i * 3] = chaosRadius * Math.cos(sqrtPhi) * Math.sin(phi);
      chaos[i * 3 + 1] = chaosRadius * Math.sin(sqrtPhi) * Math.sin(phi) + 10;
      chaos[i * 3 + 2] = chaosRadius * Math.cos(phi);

      // 3. RANDOM
      rnd[i] = Math.random();
    }
    return { positions: pos, chaosPositions: chaos, randoms: rnd };
  }, []);

  useFrame((state) => {
    if (materialRef.current) {
      // Lerp progress based on mode
      const target = mode === TreeMode.FORMED ? 1 : 0;
      materialRef.current.uniforms.uProgress.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uProgress.value,
        target,
        0.02 // Slower, majestic transition for needles
      );
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position" // This acts as aTargetPos actually, used to initialize
          count={count}
          array={positions} // We'll map this to aTargetPos in shader
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTargetPos"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aChaosPos"
          count={count}
          array={chaosPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={count}
          array={randoms}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uProgress: { value: 0 },
          uTime: { value: 0 },
        }}
      />
    </points>
  );
};