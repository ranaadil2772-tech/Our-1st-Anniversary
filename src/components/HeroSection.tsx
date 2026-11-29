import React, { useRef } from 'react';
import { Camera, ChevronDown, Heart, Sparkles } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { DEFAULT_IMAGES } from '../data/defaultData';

interface HeroSectionProps {
  headline: string;
  husbandName: string;
  wifeName: string;
  anniversaryDate: string;
  subtitle: string;
  couplePhotoUrl?: string;
  editMode: boolean;
  onUploadCouplePhoto: (file: File) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  headline,
  husbandName,
  wifeName,
  anniversaryDate,
  subtitle,
  couplePhotoUrl,
  editMode,
  onUploadCouplePhoto,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadCouplePhoto(file);
    }
    e.target.value = '';
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#650018] text-[#FFF8F3]"
    >
      {/* Romantic roses backdrop with measured contrast scrim */}
      <div className="absolute inset-0">
        <SafeImage
          src={DEFAULT_IMAGES.heroBackdrop}
          alt="Romantic burgundy and ivory roses in candlelight"
          className="w-full h-full object-cover opacity-35"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#450010]/85 via-[#650018]/80 to-[#450010]/95"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 sm:pt-16 sm:pb-14 lg:pt-20 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Column */}
          <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
            <p className="text-xs sm:text-sm tracking-[0.24em] uppercase text-[#E8C99B] mb-4">
              {anniversaryDate} · First Wedding Anniversary
            </p>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-[#FFF8F3] mb-5">
              {headline}
            </h1>

            <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
              <span className="h-px w-10 bg-[#E8C99B]/55" aria-hidden="true" />
              <p className="font-serif italic text-2xl sm:text-3xl text-[#E8C99B]">
                {husbandName} &amp; {wifeName}
              </p>
              <span className="h-px w-10 bg-[#E8C99B]/55" aria-hidden="true" />
            </div>

            <p className="text-base sm:text-lg text-[#FFF8F3]/85 max-w-xl mx-auto lg:mx-0 leading-relaxed mb-8">
              {subtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <a
                href="#story"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-full bg-[#E8C99B] text-[#650018] font-semibold text-sm sm:text-base hover:bg-[#FFF8F3] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                <Heart className="w-4 h-4 fill-[#A20D32] text-[#A20D32]" />
                <span>Explore Our Story</span>
              </a>

              <a
                href="#letter"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-full border border-[#E8C99B]/55 text-[#FFF8F3] font-medium text-sm sm:text-base hover:bg-[#FFF8F3]/10 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Read Love Letter</span>
              </a>
            </div>
          </div>

          {/* Right Couple Photo Frame */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="relative mx-auto w-full max-w-md lg:max-w-none lg:h-full min-h-[340px] sm:min-h-[420px] rounded-2xl p-2.5 bg-gradient-to-br from-[#E8C99B]/55 via-[#B76E79]/35 to-[#E8C99B]/40 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              <div className="relative w-full h-full min-h-[320px] sm:min-h-[400px] rounded-xl overflow-hidden bg-[#3B000E]">
                <SafeImage
                  src={couplePhotoUrl || DEFAULT_IMAGES.couplePortrait}
                  alt={`${husbandName} and ${wifeName} couple portrait`}
                  className="w-full h-full object-cover"
                  fallbackTitle={`${husbandName} & ${wifeName}`}
                />

                {/* Subtle bottom scrim with photo caption & upload button */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#240008]/90 via-[#240008]/45 to-transparent p-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-serif italic text-lg text-[#E8C99B]">
                      {husbandName} &amp; {wifeName}
                    </p>
                    <p className="text-xs text-[#FFF8F3]/80">
                      {couplePhotoUrl ? 'Your Personal Couple Portrait' : 'Upload your favorite couple photo'}
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    aria-label="Upload main couple photo"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-full text-xs font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                      editMode
                        ? 'bg-[#E8C99B] text-[#650018] hover:bg-[#FFF8F3]'
                        : 'bg-[#650018]/85 text-[#FFF8F3] border border-[#E8C99B]/50 hover:bg-[#A20D32]'
                    }`}
                  >
                    <Camera className="w-4 h-4" />
                    <span>{couplePhotoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Anniversary Summary Strip */}
        <div className="mt-10 pt-8 border-t border-[#E8C99B]/20 grid grid-cols-2 md:grid-cols-4 gap-6 text-center lg:text-left">
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#E8C99B] tabular-nums">
              365 Days
            </p>
            <p className="text-xs sm:text-sm text-[#FFF8F3]/75 mt-1">
              Together as husband &amp; wife
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#E8C99B] tabular-nums">
              01 Dec 2026
            </p>
            <p className="text-xs sm:text-sm text-[#FFF8F3]/75 mt-1">
              Our First Anniversary date
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#E8C99B] tabular-nums">
              20 Reasons
            </p>
            <p className="text-xs sm:text-sm text-[#FFF8F3]/75 mt-1">
              Why my heart chooses you
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#E8C99B] flex items-center justify-center lg:justify-start gap-2">
              <Sparkles className="w-5 h-5" />
              <span>Forever</span>
            </p>
            <p className="text-xs sm:text-sm text-[#FFF8F3]/75 mt-1">
              Every chapter still ahead
            </p>
          </div>
        </div>

        {/* Animated Scroll Indicator */}
        <div className="mt-8 flex justify-center">
          <a
            href="#story"
            aria-label="Scroll down to Our Love Story"
            className="inline-flex flex-col items-center gap-1.5 text-xs tracking-widest uppercase text-[#E8C99B]/80 hover:text-[#FFF8F3] transition-colors py-2 px-4"
          >
            <span>Begin The Journey</span>
            <ChevronDown className="w-5 h-5 animate-scroll-cue" />
          </a>
        </div>
      </div>
    </section>
  );
};
