import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMode, DualPosition } from '../types';

interface OrnamentsProps {
  mode: TreeMode;
}

// Reusable geometry
const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
const boxGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);

// Luxury Materials
const goldMaterial = new THREE.MeshStandardMaterial({
  color: "#FFD700",
  metalness: 1,
  roughness: 0.1,
  emissive: "#B8860B",
  emissiveIntensity: 0.2
});

const redMaterial = new THREE.MeshStandardMaterial({
  color: "#8B0000",
  metalness: 0.8,
  roughness: 0.2,
  emissive: "#200000",
  emissiveIntensity: 0.1
});

// Diamond-like material with glow for gifts
const diamondMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  metalness: 0.1,
  roughness: 0,
  transmission: 0.6, // Glass-like
  thickness: 1,
  ior: 1.5,
  reflectivity: 1,
  emissive: 0x222222, // Subtle self-glow base
  emissiveIntensity: 1.0, // Increased glow
  toneMapped: false // Helps bloom pick it up
});

export const Ornaments: React.FC<OrnamentsProps> = ({ mode }) => {
  const baubleRef = useRef<THREE.InstancedMesh>(null);
  const giftRef = useRef<THREE.InstancedMesh>(null);
  
  const baubleCount = 350;
  const giftCount = 60;

  // Helper to generate positions
  const generateData = (count: number, type: 'bauble' | 'gift'): DualPosition[] => {
    const data: DualPosition[] = [];
    const treeHeight = 12; // Slightly smaller than foliage to sit inside/on
    const maxRadius = 4.5;

    for (let i = 0; i < count; i++) {
      // Chaos: Random sphere
      const r = 20 * Math.cbrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      const chaos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta) + 10,
        r * Math.cos(phi)
      );

      // Formed: Spiral on Cone
      const hNorm = Math.random();
      const y = hNorm * treeHeight;
      const coneR = (1 - hNorm) * maxRadius;
      
      // Spiral distribution
      const spiralAngle = hNorm * Math.PI * 15 + (Math.random() * Math.PI * 2); 
      
      const x = coneR * Math.cos(spiralAngle);
      const z = coneR * Math.sin(spiralAngle);
      
      // Slight outward offset for ornaments to hang
      const formed = new THREE.Vector3(x, y + 0.5, z);
      
      // Scale vectors based on type
      if (type === 'gift') {
          // Gifts near bottom mostly
          if (Math.random() > 0.3) {
             formed.setY(Math.random() * 2); // Base of tree
             const baseR = 3 + Math.random() * 3;
             const baseTheta = Math.random() * Math.PI * 2;
             formed.setX(baseR * Math.cos(baseTheta));
             formed.setZ(baseR * Math.sin(baseTheta));
          }
      }

      data.push({
        chaos,
        formed,
        speed: type === 'gift' ? 1.5 : 3 + Math.random() * 2, // Gifts are heavier (slower), Baubles lighter
        rotation: new THREE.Vector3(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI)
      });
    }
    return data;
  };

  const baubles = useMemo(() => generateData(baubleCount, 'bauble'), []);
  const gifts = useMemo(() => generateData(giftCount, 'gift'), []);

  // Initialize gift colors
  useLayoutEffect(() => {
    if (giftRef.current) {
      const tempColor = new THREE.Color();
      for (let i = 0; i < giftCount; i++) {
        // Random bright saturated colors
        tempColor.setHSL(Math.random(), 1.0, 0.6);
        giftRef.current.setColorAt(i, tempColor);
      }
      giftRef.current.instanceColor!.needsUpdate = true;
    }
  }, [giftCount]);

  // Temp matrix for updates
  const tempObj = new THREE.Object3D();

  useFrame((state, delta) => {
    const targetMode = mode === TreeMode.FORMED ? 1 : 0;

    // UPDATE BAUBLES
    if (baubleRef.current) {
      baubles.forEach((data, i) => {
        const targetPos = mode === TreeMode.FORMED ? data.formed : data.chaos;
        
        baubleRef.current!.getMatrixAt(i, tempObj.matrix);
        tempObj.matrix.decompose(tempObj.position, tempObj.quaternion, tempObj.scale);
        
        // Move
        tempObj.position.lerp(targetPos, delta * data.speed * 0.5);
        
        // Rotate
        if (mode === TreeMode.CHAOS) {
            tempObj.rotation.x += delta * 0.5;
            tempObj.rotation.y += delta * 0.5;
        } else {
            // Settle rotation
            tempObj.rotation.x = THREE.MathUtils.lerp(tempObj.rotation.x, 0, delta * 2);
            tempObj.rotation.z = THREE.MathUtils.lerp(tempObj.rotation.z, 0, delta * 2);
        }

        const scale = 0.2 + Math.sin(i * 123) * 0.05; 
        tempObj.scale.set(scale, scale, scale);

        tempObj.updateMatrix();
        baubleRef.current!.setMatrixAt(i, tempObj.matrix);
      });
      baubleRef.current.instanceMatrix.needsUpdate = true;
    }

    // UPDATE GIFTS
    if (giftRef.current) {
      gifts.forEach((data, i) => {
        const targetPos = mode === TreeMode.FORMED ? data.formed : data.chaos;
        
        giftRef.current!.getMatrixAt(i, tempObj.matrix);
        tempObj.matrix.decompose(tempObj.position, tempObj.quaternion, tempObj.scale);
        
        tempObj.position.lerp(targetPos, delta * data.speed * 0.3); // Slower gifts
        
        // Gifts always face up when formed
        if (mode === TreeMode.FORMED) {
             tempObj.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, data.rotation.y, 0)), delta * 2);
        } else {
             tempObj.rotation.x += delta;
             tempObj.rotation.y += delta;
        }

        const scale = 0.4;
        tempObj.scale.set(scale, scale, scale);
        
        tempObj.updateMatrix();
        giftRef.current!.setMatrixAt(i, tempObj.matrix);
      });
      giftRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <instancedMesh ref={baubleRef} args={[sphereGeo, undefined, baubleCount]} castShadow receiveShadow>
         <primitive object={goldMaterial} attach="material" />
      </instancedMesh>
      
      <RedOrnaments mode={mode} />

      {/* Gift Boxes with Colorful Diamond Material */}
      <instancedMesh ref={giftRef} args={[boxGeo, undefined, giftCount]} castShadow receiveShadow>
         <primitive object={diamondMaterial} attach="material" />
      </instancedMesh>
    </>
  );
};

const RedOrnaments: React.FC<OrnamentsProps> = ({ mode }) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const count = 200;
    const data = useMemo(() => {
        const d: DualPosition[] = [];
        for(let i=0; i<count; i++) {
             const hNorm = Math.random();
             const y = hNorm * 12;
             const coneR = (1 - hNorm) * 4.0;
             const angle = hNorm * Math.PI * 20 + Math.PI; 
             const x = coneR * Math.cos(angle);
             const z = coneR * Math.sin(angle);
             
             // Chaos
             const r = 25 * Math.cbrt(Math.random());
             const theta = Math.random() * 2 * Math.PI;
             const phi = Math.acos(2 * Math.random() - 1);

             d.push({
                 chaos: new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta) + 12, r * Math.cos(phi)),
                 formed: new THREE.Vector3(x, y + 0.3, z),
                 speed: 4 + Math.random(),
                 rotation: new THREE.Vector3()
             });
        }
        return d;
    }, []);

    const tempObj = new THREE.Object3D();

    useFrame((state, delta) => {
        if(meshRef.current) {
            data.forEach((item, i) => {
                const target = mode === TreeMode.FORMED ? item.formed : item.chaos;
                meshRef.current!.getMatrixAt(i, tempObj.matrix);
                tempObj.matrix.decompose(tempObj.position, tempObj.quaternion, tempObj.scale);
                tempObj.position.lerp(target, delta * item.speed * 0.6);
                const s = 0.25;
                tempObj.scale.set(s,s,s);
                tempObj.updateMatrix();
                meshRef.current!.setMatrixAt(i, tempObj.matrix);
            });
            meshRef.current.instanceMatrix.needsUpdate = true;
        }
    });

    return (
        <instancedMesh ref={meshRef} args={[sphereGeo, redMaterial, count]} castShadow receiveShadow />
    )
}