import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMode, DualPosition } from '../types';

interface PolaroidsProps {
  mode: TreeMode;
  userImages: string[];
}

// Custom hook to generate a Polaroid texture
const usePolaroidTexture = (imageUrl: string | null) => {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = (imgElement?: HTMLImageElement) => {
      // Clear/Base Paper
      ctx.fillStyle = '#fdfbf7';
      ctx.fillRect(0, 0, 256, 300);

      // Photo Black bg
      ctx.fillStyle = '#111';
      ctx.fillRect(20, 20, 216, 216);

      if (imgElement) {
         ctx.drawImage(imgElement, 20, 20, 216, 216);
      }

      // Frame bottom text area
      ctx.font = '24px "Playfair Display", serif';
      ctx.fillStyle = '#DAA520'; // Gold text
      ctx.textAlign = 'center';
      ctx.fillText('Memories', 128, 275);
      
      // Subtle shadow for depth on the photo hole
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.strokeRect(20, 20, 216, 216);
    };

    if (imageUrl) {
       const img = new Image();
       img.crossOrigin = "anonymous";
       img.onload = () => {
          draw(img);
          const t = new THREE.CanvasTexture(canvas);
          t.anisotropy = 16;
          setTexture(t);
       };
       img.src = imageUrl;
    } else {
       draw();
       const t = new THREE.CanvasTexture(canvas);
       t.anisotropy = 16;
       setTexture(t);
    }
  }, [imageUrl]);

  return texture;
};

// Individual Polaroid Component
const PolaroidFrame: React.FC<{
  data: DualPosition;
  mode: TreeMode;
  imageUrl: string | null;
  index: number;
}> = ({ data, mode, imageUrl, index }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = usePolaroidTexture(imageUrl);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const target = mode === TreeMode.FORMED ? data.formed : data.chaos;

    // Position Lerp
    meshRef.current.position.lerp(target, delta * data.speed * 0.4);

    // Rotation Lerp
    if (mode === TreeMode.FORMED) {
      // Look at center-ish but face out
      // Create a target rotation that faces roughly outwards from center
      const dummy = new THREE.Object3D();
      dummy.position.copy(meshRef.current.position);
      dummy.lookAt(0, meshRef.current.position.y, 0); // look at spine
      dummy.rotateY(Math.PI); // face out

      // Add some gentle sway
      dummy.rotateZ(Math.sin(state.clock.elapsedTime + index) * 0.05);
      
      meshRef.current.quaternion.slerp(dummy.quaternion, delta * 2);
    } else {
      // Chaos spin
      meshRef.current.rotation.x += delta * 0.5;
      meshRef.current.rotation.z += delta * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} castShadow scale={[1.5, 1.5, 1.5]}>
      <planeGeometry args={[1, 1.2]} />
      {texture && (
        <meshStandardMaterial 
            map={texture} 
            side={THREE.DoubleSide} 
            roughness={0.8} 
            metalness={0.1} 
        />
      )}
    </mesh>
  );
};

export const Polaroids: React.FC<PolaroidsProps> = ({ mode, userImages }) => {
  const count = 10; // Exactly 10 photos

  const data = useMemo(() => {
    const d: DualPosition[] = [];
    const treeHeight = 13; // Max height to consider
    
    // Distribute uniformly
    for (let i = 0; i < count; i++) {
        // FORMED STATE
        // Spiral distribution to ensure no overlap and uniform coverage
        // t goes from 0.1 (bottom) to 0.9 (top)
        const t = 0.1 + (i / count) * 0.8; 
        
        const y = t * treeHeight;
        
        // Radius gets smaller as we go up
        // Base radius 5, Top radius 0.
        // We push them out slightly (radius + 1.5) so they float clearly
        const r = ((1 - t) * 4.5) + 1.5; 
        
        // Angle: 2.5 revolutions total over the height
        const theta = t * Math.PI * 2 * 2.5;

        const formed = new THREE.Vector3(r * Math.cos(theta), y, r * Math.sin(theta));
        
        // CHAOS STATE
        const cr = 18 * Math.cbrt(Math.random());
        const cTheta = Math.random() * 2 * Math.PI;
        const cPhi = Math.acos(2 * Math.random() - 1);
        const chaos = new THREE.Vector3(
             cr * Math.sin(cPhi) * Math.cos(cTheta), 
             cr * Math.sin(cPhi) * Math.sin(cTheta) + 15, 
             cr * Math.cos(cPhi)
        );

        d.push({
            chaos,
            formed,
            speed: 1.5 + Math.random(), 
            rotation: new THREE.Vector3(0, 0, 0)
        });
    }
    return d;
  }, []);

  return (
    <group>
      {data.map((item, i) => (
        <PolaroidFrame 
          key={i} 
          index={i}
          data={item} 
          mode={mode} 
          // Distribute user images across the polaroids
          imageUrl={userImages.length > 0 ? userImages[i % userImages.length] : null}
        />
      ))}
    </group>
  );
};