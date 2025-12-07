import React, { useRef } from 'react';
import { TreeMode } from '../types';

interface OverlayProps {
  mode: TreeMode;
  setMode: (mode: TreeMode) => void;
  userImages: string[];
  setUserImages: (imgs: string[]) => void;
}

export const Overlay: React.FC<OverlayProps> = ({ mode, setMode, userImages, setUserImages }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // Limit to first 10 files
      const selectedFiles = Array.from(files).slice(0, 10) as File[];
      
      const readers = selectedFiles.map(file => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              resolve(event.target.result as string);
            } else {
              resolve('');
            }
          };
          reader.readAsDataURL(file);
        });
      });

      Promise.all(readers).then(images => {
        const validImages = images.filter(img => img !== '');
        setUserImages(validImages);
      });
    }
  };

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between px-8 pt-8 pb-4 z-10">
      
      {/* Header */}
      <header className="flex flex-col items-center mt-4 animate-fade-in-down">
        <h1 className="text-4xl md:text-6xl font-bold tracking-widest text-gold-gradient uppercase drop-shadow-lg text-center">
          The Grand Luxury Tree
        </h1>
        <div className="h-0.5 w-32 bg-yellow-600 mt-2 shadow-[0_0_10px_#ffd700]"></div>
      </header>

      {/* Footer / Controls - Aligned in a Single Row */}
      <footer className="flex flex-row items-center justify-center gap-6 mb-8 pointer-events-auto flex-wrap">
        
        {/* Photo Upload Button */}
        <div className="relative">
             <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                multiple
                className="hidden" 
             />
             <button
                onClick={() => fileInputRef.current?.click()}
                className="group h-[46px] px-6 border border-yellow-600/50 bg-[#0a1f14]/80 text-yellow-100 uppercase tracking-widest text-xs font-bold transition-all hover:bg-[#1a3f2d] hover:border-yellow-400 flex items-center gap-2 rounded-sm shadow-[0_4px_15px_rgba(218,165,32,0.2)]"
             >
                <span>{userImages.length > 0 ? 'Change Photos' : 'Upload Memories'}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
             </button>
             {userImages.length > 0 && (
               <div className="absolute -bottom-6 left-0 w-full text-center">
                 <p className="text-[9px] text-yellow-500/60 uppercase tracking-widest">
                   {userImages.length}/10 Loaded
                 </p>
               </div>
             )}
        </div>

        {/* Mode Controls */}
        <div className="flex gap-4">
            <button
              onClick={() => setMode(TreeMode.CHAOS)}
              className={`h-[46px] px-6 border border-yellow-500/50 bg-gradient-to-r from-yellow-700/80 to-yellow-600/80 text-white font-bold text-xs tracking-widest uppercase rounded-sm transition-all hover:brightness-110 flex items-center justify-center shadow-[0_4px_15px_rgba(218,165,32,0.3)] ${mode === TreeMode.CHAOS ? 'ring-2 ring-yellow-400 brightness-125' : 'opacity-80'}`}
            >
              Chaos
            </button>
            <button
              onClick={() => setMode(TreeMode.FORMED)}
              className={`h-[46px] px-6 border border-yellow-500/50 bg-gradient-to-r from-yellow-700/80 to-yellow-600/80 text-white font-bold text-xs tracking-widest uppercase rounded-sm transition-all hover:brightness-110 flex items-center justify-center shadow-[0_4px_15px_rgba(218,165,32,0.3)] ${mode === TreeMode.FORMED ? 'ring-2 ring-yellow-400 brightness-125' : 'opacity-80'}`}
            >
              Form Tree
            </button>
        </div>
      </footer>
    </div>
  );
};