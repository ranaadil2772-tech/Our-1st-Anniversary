import React, { useState } from 'react';
import { Check, Edit3, Gift, Heart, Sparkles, X } from 'lucide-react';

interface SecretGiftSectionProps {
  promptText: string;
  giftTitle: string;
  giftMessage: string;
  editMode: boolean;
  onUpdateGift: (patch: {
    secretGiftPrompt?: string;
    secretGiftTitle?: string;
    secretGiftMessage?: string;
  }) => void;
  onBurstCelebration: () => void;
}

export const SecretGiftSection: React.FC<SecretGiftSectionProps> = ({
  promptText,
  giftTitle,
  giftMessage,
  editMode,
  onUpdateGift,
  onBurstCelebration,
}) => {
  const [opened, setOpened] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftPrompt, setDraftPrompt] = useState(promptText);
  const [draftTitle, setDraftTitle] = useState(giftTitle);
  const [draftMessage, setDraftMessage] = useState(giftMessage);

  const handleOpenGift = () => {
    setOpened(true);
    onBurstCelebration();
  };

  const startEdit = () => {
    setOpened(true);
    setDraftPrompt(promptText);
    setDraftTitle(giftTitle);
    setDraftMessage(giftMessage);
    setIsEditing(true);
  };

  const saveEdit = () => {
    onUpdateGift({
      secretGiftPrompt: draftPrompt.trim() || 'Sehrish, I Have Something Special For You.',
      secretGiftTitle: draftTitle.trim() || 'A Promise For Every Tomorrow',
      secretGiftMessage: draftMessage.trim(),
    });
    setIsEditing(false);
  };

  return (
    <section id="gift" className="py-16 sm:py-24 bg-[#FFF8F3] text-[#2D0912]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs tracking-[0.22em] uppercase text-[#A20D32] font-semibold mb-2">
          A Hidden Keepsake
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#650018] mb-8">
          {promptText}
        </h2>

        {!opened ? (
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={handleOpenGift}
              aria-label="Open your secret anniversary gift"
              className="group relative w-64 h-64 rounded-3xl bg-gradient-to-br from-[#650018] via-[#7E0B26] to-[#460011] border border-[#E8C99B]/45 shadow-[0_24px_60px_rgba(101,0,24,0.28)] flex flex-col items-center justify-center cursor-pointer transition-transform duration-300 hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A20D32]"
            >
              {/* Champagne Gold Ribbon Cross */}
              <div
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-7 bg-gradient-to-r from-[#C89F66] via-[#E8C99B] to-[#C89F66] opacity-90"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-7 bg-gradient-to-b from-[#C89F66] via-[#E8C99B] to-[#C89F66] opacity-90"
                aria-hidden="true"
              />

              {/* Center Bow Medallion */}
              <div className="relative z-10 w-20 h-20 rounded-full bg-[#FFF8F3] border-2 border-[#E8C99B] shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Gift className="w-9 h-9 text-[#A20D32]" />
              </div>

              <span className="relative z-10 mt-10 px-4 py-1.5 rounded-full bg-[#240008]/85 text-[#E8C99B] text-xs tracking-widest uppercase font-medium border border-[#E8C99B]/35">
                Tap To Unwrap
              </span>
            </button>
          </div>
        ) : (
          <div className="rounded-3xl bg-gradient-to-b from-[#650018] to-[#4A0012] text-[#FFF8F3] border border-[#E8C99B]/45 p-8 sm:p-12 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-[#E8C99B]/15 border border-[#E8C99B]/50 flex items-center justify-center mx-auto mb-5">
              <Sparkles className="w-7 h-7 text-[#E8C99B]" />
            </div>

            {isEditing ? (
              <div className="space-y-4 text-left max-w-lg mx-auto">
                <div>
                  <label className="block text-xs text-[#E8C99B] mb-1">
                    Section Prompt
                  </label>
                  <input
                    type="text"
                    value={draftPrompt}
                    onChange={(e) => setDraftPrompt(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#2D0912] border border-[#E8C99B]/40 text-sm text-[#FFF8F3]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#E8C99B] mb-1">
                    Surprise Title
                  </label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#2D0912] border border-[#E8C99B]/40 text-sm text-[#FFF8F3]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#E8C99B] mb-1">
                    Surprise Message
                  </label>
                  <textarea
                    rows={4}
                    value={draftMessage}
                    onChange={(e) => setDraftMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#2D0912] border border-[#E8C99B]/40 text-sm text-[#FFF8F3]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={saveEdit}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-full bg-[#E8C99B] text-[#650018] text-sm font-semibold cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Surprise</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-full border border-[#E8C99B]/40 text-sm cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h3 className="font-serif italic text-3xl sm:text-4xl text-[#E8C99B] mb-4">
                  {giftTitle}
                </h3>
                <p className="text-base sm:text-lg text-[#FFF8F3]/90 leading-relaxed max-w-xl mx-auto mb-8">
                  {giftMessage}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onBurstCelebration}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#E8C99B] text-[#650018] text-sm font-semibold hover:bg-[#FFF8F3] cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-[#A20D32] text-[#A20D32]" />
                    <span>Send Love</span>
                  </button>

                  {editMode && (
                    <button
                      type="button"
                      onClick={startEdit}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full border border-[#E8C99B]/45 text-sm text-[#FFF8F3] hover:bg-white/10 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Customize Surprise</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setOpened(false)}
                    className="px-4 py-2.5 min-h-[44px] rounded-full text-xs text-[#E8C99B]/80 hover:text-[#FFF8F3] cursor-pointer"
                  >
                    Wrap Gift Again
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
