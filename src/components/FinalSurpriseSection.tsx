import React, { useRef } from 'react';
import { ArrowUp, Camera, Heart, Sparkles } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { DEFAULT_IMAGES } from '../data/defaultData';

interface FinalSurpriseSectionProps {
  heading: string;
  message: string;
  signature: string;
  finalPhotoUrl?: string;
  editMode: boolean;
  onUploadFinalPhoto: (file: File) => void;
  onReplayCelebration: () => void;
}

export const FinalSurpriseSection: React.FC<FinalSurpriseSectionProps> = ({
  heading,
  message,
  signature,
  finalPhotoUrl,
  editMode,
  onUploadFinalPhoto,
  onReplayCelebration,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <section
      id="forever"
      className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-[#3B000E] text-[#FFF8F3] py-20 px-4 sm:px-6 lg:px-8"
    >
      {/* Twilight Roses Backdrop */}
      <div className="absolute inset-0">
        <SafeImage
          src={DEFAULT_IMAGES.finalBackdrop}
          alt="Romantic twilight garden with candlelight and rose petals"
          className="w-full h-full object-cover opacity-35"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#240008] via-[#4A0012]/80 to-[#650018]/90"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Framed Final Portrait */}
        <div className="relative mx-auto w-56 h-56 sm:w-68 sm:h-68 rounded-full p-2 bg-gradient-to-br from-[#E8C99B]/70 via-[#B76E79]/40 to-[#E8C99B]/60 shadow-[0_20px_60px_rgba(0,0,0,0.5)] mb-8">
          <div className="relative w-full h-full rounded-full overflow-hidden bg-[#2D0912]">
            <SafeImage
              src={finalPhotoUrl || DEFAULT_IMAGES.weddingMoment}
              alt="Adil and Sehrish forever keepsake"
              className="w-full h-full object-cover"
              fallbackTitle="Adil & Sehrish"
            />
            {editMode && (
              <>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadFinalPhoto(file);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-[#650018]/90 text-[#FFF8F3] text-xs font-medium border border-[#E8C99B]/50 hover:bg-[#A20D32] cursor-pointer whitespace-nowrap"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Change Photo</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#A20D32]/30 border border-[#E8C99B]/40 mb-5 animate-heartbeat">
          <Heart className="w-6 h-6 text-[#E8C99B] fill-[#A20D32]" />
        </div>

        <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-[#FFF8F3] mb-6 leading-tight">
          {heading}
        </h2>

        <p className="text-base sm:text-xl text-[#FFF8F3]/90 max-w-2xl mx-auto leading-relaxed mb-8">
          {message}
        </p>

        <p className="font-serif italic text-2xl sm:text-3xl text-[#E8C99B] whitespace-pre-line mb-10">
          {signature}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onReplayCelebration}
            className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[48px] rounded-full bg-[#E8C99B] text-[#650018] font-semibold text-sm sm:text-base hover:bg-[#FFF8F3] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-[#A20D32]" />
            <span>Replay Fireworks ❤️</span>
          </button>

          <a
            href="#hero"
            className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[48px] rounded-full border border-[#E8C99B]/45 text-[#FFF8F3] text-sm sm:text-base font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Back To Top</span>
          </a>
        </div>
      </div>
    </section>
  );
};
