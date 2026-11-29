import React, { useState } from 'react';
import { Check, Edit3, Heart, MailOpen, X } from 'lucide-react';

interface LoveLetterSectionProps {
  salutation: string;
  body: string;
  signature: string;
  editMode: boolean;
  onUpdateLetter: (patch: {
    loveLetterSalutation?: string;
    loveLetterBody?: string;
    loveLetterSignature?: string;
  }) => void;
}

export const LoveLetterSection: React.FC<LoveLetterSectionProps> = ({
  salutation,
  body,
  signature,
  editMode,
  onUpdateLetter,
}) => {
  const [isOpened, setIsOpened] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftSalutation, setDraftSalutation] = useState(salutation);
  const [draftBody, setDraftBody] = useState(body);
  const [draftSignature, setDraftSignature] = useState(signature);

  const startEdit = () => {
    setIsOpened(true);
    setDraftSalutation(salutation);
    setDraftBody(body);
    setDraftSignature(signature);
    setIsEditing(true);
  };

  const saveEdit = () => {
    onUpdateLetter({
      loveLetterSalutation: draftSalutation,
      loveLetterBody: draftBody,
      loveLetterSignature: draftSignature,
    });
    setIsEditing(false);
  };

  return (
    <section id="letter" className="py-16 sm:py-24 bg-[#FFF8F3] text-[#2D0912]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs tracking-[0.22em] uppercase text-[#A20D32] font-semibold mb-2">
            From My Heart To Yours
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#650018] mb-3">
            A Letter For Sehrish
          </h2>
          <p className="text-base text-[#2D0912]/75">
            {isOpened
              ? 'Words written to celebrate every moment of our first year.'
              : 'Tap the wax seal below to unseal and read your anniversary letter.'}
          </p>
        </div>

        {/* Luxury Envelope & Letter Container */}
        <div className="relative mx-auto max-w-2xl">
          {!isOpened ? (
            <button
              type="button"
              onClick={() => setIsOpened(true)}
              className="group relative w-full rounded-2xl bg-gradient-to-br from-[#650018] via-[#7A0924] to-[#4A0012] p-8 sm:p-14 text-center text-[#FFF8F3] shadow-[0_24px_60px_rgba(101,0,24,0.22)] border border-[#E8C99B]/40 overflow-hidden cursor-pointer transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A20D32]"
            >
              {/* Subtle Envelope Flap Triangle Lines */}
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
                viewBox="0 0 600 360"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M0 0 L300 205 L600 0"
                  fill="none"
                  stroke="#E8C99B"
                  strokeWidth="1.5"
                />
                <path
                  d="M0 360 L235 160 M600 360 L365 160"
                  fill="none"
                  stroke="#E8C99B"
                  strokeWidth="1"
                />
              </svg>

              <div className="relative z-10 flex flex-col items-center">
                {/* Wax Seal */}
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#D94366] via-[#A20D32] to-[#540013] border-2 border-[#E8C99B]/65 shadow-xl flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                  <Heart className="w-8 h-8 text-[#E8C99B] fill-[#E8C99B]/25" />
                </div>

                <p className="font-serif italic text-2xl sm:text-3xl text-[#E8C99B] mb-2">
                  For My Dearest Sehrish
                </p>
                <p className="text-xs sm:text-sm tracking-[0.18em] uppercase text-[#FFF8F3]/80">
                  Tap To Open Envelope
                </p>
              </div>
            </button>
          ) : (
            <div className="relative rounded-2xl bg-white border border-[#B76E79]/35 shadow-[0_20px_55px_rgba(101,0,24,0.12)] p-7 sm:p-12 transition-all">
              {/* Top Letter Header */}
              <div className="flex items-center justify-between gap-4 pb-6 mb-6 border-b border-[#B76E79]/25">
                <div className="flex items-center gap-2.5 text-[#650018]">
                  <MailOpen className="w-5 h-5 text-[#A20D32]" />
                  <span className="font-serif italic text-lg">
                    01 December 2026
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {editMode && !isEditing && (
                    <button
                      type="button"
                      onClick={startEdit}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border border-[#650018]/25 text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Letter</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setIsOpened(false);
                    }}
                    className="px-3.5 py-2 min-h-[40px] rounded-full text-xs font-medium text-[#2D0912]/70 hover:text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
                  >
                    Close Envelope
                  </button>
                </div>
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#650018] mb-1">
                      Salutation
                    </label>
                    <input
                      type="text"
                      value={draftSalutation}
                      onChange={(e) => setDraftSalutation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-base text-[#2D0912] focus:outline-none focus:border-[#A20D32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#650018] mb-1">
                      Letter Message
                    </label>
                    <textarea
                      rows={8}
                      value={draftBody}
                      onChange={(e) => setDraftBody(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-base text-[#2D0912] leading-relaxed focus:outline-none focus:border-[#A20D32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#650018] mb-1">
                      Signature
                    </label>
                    <textarea
                      rows={2}
                      value={draftSignature}
                      onChange={(e) => setDraftSignature(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-base text-[#2D0912] focus:outline-none focus:border-[#A20D32]"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-sm font-medium hover:bg-[#A20D32] cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save Letter</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-full border border-[#B76E79]/40 text-sm font-medium cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <p className="font-serif italic text-2xl sm:text-3xl text-[#650018]">
                    {salutation}
                  </p>

                  <div className="space-y-4 font-serif text-lg sm:text-xl leading-relaxed text-[#2D0912]/90 whitespace-pre-line">
                    {body}
                  </div>

                  <p className="font-serif italic text-xl sm:text-2xl text-[#A20D32] pt-2 whitespace-pre-line">
                    {signature}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
