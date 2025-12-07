import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { Experience } from './components/Experience';
import { Overlay } from './components/Overlay';
import { TreeMode } from './types';

export default function App() {
  const [mode, setMode] = useState<TreeMode>(TreeMode.CHAOS);
  const [userImages, setUserImages] = useState<string[]>([]);

  return (
    <div className="relative w-full h-screen bg-[#020a05]">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: false, stencil: false, depth: true }}
        camera={{ position: [0, 4, 26], fov: 35 }}
      >
        <Suspense fallback={null}>
          <Experience mode={mode} userImages={userImages} />
        </Suspense>
      </Canvas>
      
      <Loader 
        containerStyles={{ background: '#020a05' }}
        innerStyles={{ width: '400px', background: '#333' }}
        barStyles={{ background: '#DAA520', height: '5px' }}
        dataStyles={{ color: '#DAA520', fontFamily: 'Playfair Display' }}
      />
      
      <Overlay 
        mode={mode} 
        setMode={setMode} 
        userImages={userImages}
        setUserImages={setUserImages}
      />
    </div>
  );
}