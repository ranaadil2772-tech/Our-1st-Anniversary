import React, { useState } from 'react';
import { Flame, PartyPopper } from 'lucide-react';

interface AnniversaryCakeSectionProps {
  husbandName: string;
  wifeName: string;
  onTriggerCelebration: () => void;
}

export const AnniversaryCakeSection: React.FC<AnniversaryCakeSectionProps> = ({
  husbandName,
  wifeName,
  onTriggerCelebration,
}) => {
  const [candlesLit, setCandlesLit] = useState<boolean[]>([true, true, true]);
  const [celebrated, setCelebrated] = useState(false);

  const toggleCandle = (idx: number) => {
    setCandlesLit((prev) => prev.map((lit, i) => (i === idx ? !lit : lit)));
  };

  const handleCelebrate = () => {
    setCandlesLit([true, true, true]);
    setCelebrated(true);
    onTriggerCelebration();
  };

  return (
    <section
      id="celebrate"
      className="py-16 sm:py-24 bg-[#F7ECE6]/70 border-y border-[#B76E79]/20 text-[#2D0912]"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs tracking-[0.22em] uppercase text-[#A20D32] font-semibold mb-2">
          Make A Wish Together
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#650018] mb-3">
          Anniversary Celebration
        </h2>
        <p className="text-base text-[#2D0912]/75 max-w-lg mx-auto mb-10">
          Tap the candles to make a wish, or press the celebration button to light up the sky for our first year.
        </p>

        {/* Interactive Luxury 3-Tier Anniversary Cake */}
        <div className="relative mx-auto max-w-md rounded-3xl bg-white border border-[#B76E79]/30 shadow-sm px-6 pt-12 pb-10">
          <div className="relative mx-auto w-64 sm:w-72 flex flex-col items-center">
            {/* Candles Row */}
            <div className="flex items-end justify-center gap-7 mb-[-2px] z-10">
              {candlesLit.map((isLit, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleCandle(idx)}
                  aria-label={`Candle ${idx + 1}: ${isLit ? 'lit, tap to blow out' : 'unlit, tap to light'}`}
                  className="group flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#A20D32] rounded px-1"
                >
                  {/* Flame */}
                  <div className="h-7 flex items-end justify-center mb-0.5">
                    {isLit ? (
                      <div className="relative flex items-center justify-center animate-candle-flame">
                        <div className="w-5 h-7 rounded-full bg-[#E8C99B]/45 blur-[4px] absolute" />
                        <div className="w-3 h-5 rounded-full bg-gradient-to-t from-[#E87A14] via-[#F7B538] to-[#FFF8F3] shadow-[0_0_12px_rgba(247,181,56,0.9)]" />
                      </div>
                    ) : (
                      <div className="w-1 h-2 bg-[#2D0912]/35 rounded-full" />
                    )}
                  </div>
                  {/* Candle Body */}
                  <div className="w-3 h-11 rounded-t-sm bg-gradient-to-b from-[#E8C99B] to-[#C89F66] border border-[#B76E79]/30 relative">
                    <div className="absolute inset-x-0 top-2 h-0.5 bg-[#FFF8F3]/60" />
                    <div className="absolute inset-x-0 top-5 h-0.5 bg-[#FFF8F3]/60" />
                  </div>
                </button>
              ))}
            </div>

            {/* Top Tier */}
            <div className="w-36 h-14 rounded-t-xl bg-gradient-to-b from-[#FFF8F3] to-[#F3E2DA] border border-[#B76E79]/35 relative flex items-center justify-center shadow-inner">
              <span className="font-serif italic text-sm font-semibold text-[#650018]">
                Year One
              </span>
              {/* Burgundy Frosting Trim */}
              <div className="absolute inset-x-0 bottom-0 h-2 bg-[#A20D32]" />
            </div>

            {/* Middle Tier */}
            <div className="w-48 h-16 rounded-t-lg bg-gradient-to-b from-[#7A0924] to-[#650018] border border-[#E8C99B]/40 relative flex items-center justify-center">
              <span className="font-serif text-base tracking-wider text-[#E8C99B]">
                {husbandName} ♥ {wifeName}
              </span>
              <div className="absolute inset-x-0 bottom-0 h-2 bg-[#E8C99B]" />
            </div>

            {/* Bottom Tier */}
            <div className="w-60 h-18 rounded-t-lg bg-gradient-to-b from-[#FFF8F3] to-[#EFE0D7] border border-[#B76E79]/35 relative flex items-center justify-center">
              <div className="flex items-center gap-3 text-[#A20D32]">
                <span className="text-xs tracking-[0.2em] uppercase font-medium">
                  01 Dec 2026
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-2.5 bg-[#650018]" />
            </div>

            {/* Champagne Cake Stand */}
            <div className="w-68 h-3 rounded-full bg-gradient-to-r from-[#C89F66] via-[#E8C99B] to-[#C89F66] shadow-md" />
            <div className="w-16 h-5 bg-gradient-to-b from-[#C89F66] to-[#9E7842]" />
            <div className="w-32 h-2.5 rounded-full bg-gradient-to-r from-[#C89F66] via-[#E8C99B] to-[#C89F66]" />
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCelebrate}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-full bg-[#A20D32] text-[#FFF8F3] font-semibold text-sm sm:text-base shadow-lg hover:bg-[#650018] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <PartyPopper className="w-5 h-5 text-[#E8C99B]" />
              <span>Celebrate Our First Year ❤️</span>
            </button>

            <button
              type="button"
              onClick={() => setCandlesLit([true, true, true])}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[48px] rounded-full border border-[#650018]/25 text-xs sm:text-sm font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-4 h-4 text-[#A20D32]" />
              <span>Relight Candles</span>
            </button>
          </div>

          {celebrated && (
            <p className="mt-5 font-serif italic text-xl text-[#650018]">
              Happy First Anniversary, Adil &amp; Sehrish! May every wish come true.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
