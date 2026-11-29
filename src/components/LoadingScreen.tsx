import React from 'react';

interface LoadingScreenProps {
  visible: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#650018] text-[#FFF8F3] transition-opacity duration-500"
      aria-live="polite"
      aria-label="Loading anniversary keepsake"
    >
      <div className="relative flex flex-col items-center">
        <div className="w-24 h-24 rounded-full border border-[#E8C99B]/40 flex items-center justify-center mb-5 animate-heartbeat">
          <div className="w-20 h-20 rounded-full border border-[#E8C99B]/70 flex items-center justify-center">
            <span className="font-serif text-2xl tracking-widest text-[#E8C99B]">
              A <span className="text-[#FFF8F3] text-lg">♥</span> S
            </span>
          </div>
        </div>
        <p className="font-serif italic text-xl text-[#FFF8F3]/95 tracking-wide">
          Preparing Your Keepsake
        </p>
        <p className="text-xs text-[#E8C99B]/80 mt-2 tracking-widest uppercase">
          01 December 2026
        </p>
      </div>
    </div>
  );
};
