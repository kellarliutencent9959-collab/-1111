import React from 'react';
import { OrbitControls, Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { TreeMode } from '../types';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { Polaroids } from './Polaroids';
import { Star } from './Star';
import { BlendFunction } from 'postprocessing';

interface ExperienceProps {
  mode: TreeMode;
  userImages: string[];
}

export const Experience: React.FC<ExperienceProps> = ({ mode, userImages }) => {
  return (
    <>
      <color attach="background" args={['#010804']} />
      
      {/* Lighting Setup for Maximum Luxury */}
      <ambientLight intensity={0.2} color="#001a0f" />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.15} 
        penumbra={1} 
        intensity={2} 
        color="#ffecd1" 
        castShadow 
      />
      <pointLight position={[-10, 5, -10]} intensity={1} color="#DAA520" />
      <pointLight position={[0, -5, 5]} intensity={0.5} color="#00ff00" />

      {/* High Quality Environment */}
      <Environment preset="lobby" blur={0.6} background={false} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* Centered Vertically between UI elements */}
      <group position={[0, -7, 0]}>
         {/* The Foliage System (Shader based) */}
        <Foliage mode={mode} />
        
        {/* The Ornament System (Instanced Mesh with Physics-like Lerp) */}
        <Ornaments mode={mode} />
        
        {/* The Polaroid System */}
        <Polaroids mode={mode} userImages={userImages} />

        {/* The Glowing Star Topper */}
        <Star mode={mode} />
      </group>

      <OrbitControls 
        enablePan={false} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 1.8}
        minDistance={10}
        maxDistance={40}
        autoRotate={mode === TreeMode.FORMED}
        autoRotateSpeed={0.5}
      />

      {/* Cinematic Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={0.8} 
          mipmapBlur 
          intensity={1.2} 
          radius={0.4}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
        <Noise opacity={0.02} blendFunction={BlendFunction.OVERLAY} />
      </EffectComposer>
    </>
  );
};