import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { PetalRain } from './PetalRain';

interface IntroScreenProps {
  headline: string;
  buttonLabel: string;
  husbandName: string;
  wifeName: string;
  anniversaryDate: string;
  onOpenGift: () => void;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({
  headline,
  buttonLabel,
  husbandName,
  wifeName,
  anniversaryDate,
  onOpenGift,
}) => {
  const [isLeaving, setIsLeaving] = useState(false);

  const handleEnter = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    window.setTimeout(() => {
      onOpenGift();
    }, 520);
  };

  return (
    <section
      className={`fixed inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#4B0012] via-[#650018] to-[#3B000E] text-[#FFF8F3] px-6 text-center transition-all duration-500 ${
        isLeaving ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="Anniversary Introduction"
    >
      <PetalRain count={22} tone="ivory" />

      {/* Subtle warm radial glow behind centerpiece */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,201,155,0.16)_0%,rgba(101,0,24,0)_62%)]"
        aria-hidden="true"
      />

      <div className="relative z-20 max-w-xl mx-auto flex flex-col items-center">
        {/* Monogram & animated heart */}
        <div className="mb-8 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full border border-[#E8C99B]/45 bg-[#650018]/60 backdrop-blur-sm flex items-center justify-center shadow-[0_0_40px_rgba(232,201,155,0.22)] animate-heartbeat">
            <Heart
              className="w-9 h-9 text-[#E8C99B] fill-[#A20D32]"
              strokeWidth={1.6}
            />
          </div>
          <p className="mt-5 text-xs tracking-[0.26em] uppercase text-[#E8C99B]">
            {husbandName} &amp; {wifeName} · {anniversaryDate}
          </p>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold leading-[1.12] tracking-tight text-[#FFF8F3] mb-6">
          {headline}
        </h1>

        <p className="font-serif italic text-lg sm:text-xl text-[#E8C99B]/90 max-w-md mb-10 leading-relaxed">
          One unforgettable year of love, devotion, and cherished memories crafted into a keepsake just for you.
        </p>

        <button
          type="button"
          onClick={handleEnter}
          className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 min-h-[52px] rounded-full bg-[#E8C99B] text-[#650018] font-semibold text-base tracking-wide shadow-[0_12px_32px_rgba(0,0,0,0.35)] hover:bg-[#FFF8F3] active:scale-[0.98] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8C99B] cursor-pointer whitespace-nowrap"
        >
          <span>{buttonLabel}</span>
        </button>
      </div>
    </section>
  );
};
