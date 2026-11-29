import React, { useState } from 'react';
import { Check, Edit3, Heart, RotateCcw, Sparkles, X } from 'lucide-react';
import { ReasonItem } from '../types/anniversary';

interface ReasonsGridProps {
  reasons: ReasonItem[];
  editMode: boolean;
  onUpdateReason: (id: number, patch: Partial<ReasonItem>) => void;
}

export const ReasonsGrid: React.FC<ReasonsGridProps> = ({
  reasons,
  editMode,
  onUpdateReason,
}) => {
  const [revealedIds, setRevealedIds] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftMessage, setDraftMessage] = useState('');

  const toggleReveal = (id: number) => {
    if (editingId === id) return;
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const revealAll = () => setRevealedIds(reasons.map((r) => r.id));
  const resetAll = () => setRevealedIds([]);

  const startEdit = (e: React.MouseEvent, item: ReasonItem) => {
    e.stopPropagation();
    setEditingId(item.id);
    setDraftTitle(item.title);
    setDraftMessage(item.message);
  };

  const saveEdit = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    onUpdateReason(id, {
      title: draftTitle.trim() || `Reason ${id}`,
      message: draftMessage.trim(),
    });
    setEditingId(null);
  };

  return (
    <section
      id="reasons"
      className="py-16 sm:py-24 bg-[#650018] text-[#FFF8F3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Action Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#E8C99B] font-semibold mb-2">
              Twenty Heartfelt Truths
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FFF8F3] mb-3">
              20 Reasons I Love You
            </h2>
            <p className="text-base text-[#FFF8F3]/80 leading-relaxed">
              Tap any card to reveal a reason my heart is endlessly grateful for you.{' '}
              <span className="text-[#E8C99B] tabular-nums font-medium">
                ({revealedIds.length} of {reasons.length} revealed)
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={revealAll}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#E8C99B] text-[#650018] text-sm font-semibold hover:bg-[#FFF8F3] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Reveal All 20</span>
            </button>
            {revealedIds.length > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full border border-[#E8C99B]/45 text-[#FFF8F3] text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Hide Cards</span>
              </button>
            )}
          </div>
        </div>

        {/* 20 Interactive Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {reasons.map((item) => {
            const isRevealed = revealedIds.includes(item.id) || editingId === item.id;
            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                className="perspective-1000 min-h-[210px]"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleReveal(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleReveal(item.id);
                    }
                  }}
                  aria-pressed={isRevealed}
                  aria-label={`Reason ${item.id}: ${isRevealed ? item.title : 'Tap to reveal'}`}
                  className={`relative w-full h-full min-h-[210px] preserve-3d transition-transform duration-500 cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C99B] ${
                    isRevealed ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front of Card */}
                  <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-[#7A0924] to-[#4E0013] border border-[#E8C99B]/35 p-6 flex flex-col items-center justify-center text-center shadow-lg hover:border-[#E8C99B]/70 transition-colors">
                    <span className="text-xs tracking-[0.2em] uppercase text-[#E8C99B]/85 tabular-nums mb-3">
                      Reason {String(item.id).padStart(2, '0')}
                    </span>
                    <div className="w-12 h-12 rounded-full bg-[#650018] border border-[#E8C99B]/40 flex items-center justify-center mb-3">
                      <Heart className="w-5 h-5 text-[#E8C99B] fill-[#A20D32]" />
                    </div>
                    <p className="font-serif italic text-xl text-[#FFF8F3]">
                      Tap To Reveal
                    </p>
                  </div>

                  {/* Back of Card (Revealed Message) */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-[#FFF8F3] text-[#2D0912] border border-[#E8C99B] p-5 flex flex-col justify-between shadow-lg">
                    {isEditing ? (
                      <div
                        className="space-y-2 h-full flex flex-col justify-between"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded border border-[#B76E79]/50 bg-white text-xs font-semibold text-[#650018]"
                        />
                        <textarea
                          rows={3}
                          value={draftMessage}
                          onChange={(e) => setDraftMessage(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded border border-[#B76E79]/50 bg-white text-xs text-[#2D0912] flex-1"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => saveEdit(e, item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#650018] text-[#FFF8F3] text-xs cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(null);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#B76E79]/40 text-xs cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#A20D32] tabular-nums">
                            #{String(item.id).padStart(2, '0')}
                          </span>
                          <Heart className="w-4 h-4 text-[#A20D32] fill-[#A20D32]" />
                        </div>

                        <div className="my-auto py-2">
                          <h3 className="font-serif text-lg font-semibold text-[#650018] mb-1.5 leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#2D0912]/80 leading-relaxed">
                            {item.message}
                          </p>
                        </div>

                        {editMode && (
                          <button
                            type="button"
                            onClick={(e) => startEdit(e, item)}
                            className="self-start inline-flex items-center gap-1 text-xs font-medium text-[#650018] hover:text-[#A20D32] py-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Reason</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
