import React, { useState } from 'react';
import {
  Camera,
  Check,
  Edit3,
  Heart,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { TimelineEvent } from '../types/anniversary';
import { DEFAULT_IMAGES } from '../data/defaultData';
import { SafeImage } from './SafeImage';
import { OurBeginningPhotoEditorModal } from './OurBeginningPhotoEditorModal';
import { OurBeginningOutfitModal } from './OurBeginningOutfitModal';

interface LoveStoryTimelineProps {
  events: TimelineEvent[];
  photos: Record<string, string>;
  editMode: boolean;
  onUpdateEvent: (id: string, patch: Partial<TimelineEvent>) => void;
  onUploadEventPhoto: (id: string, file: File) => void;
  onSaveEventPhotoDataUrl: (id: string, dataUrl: string) => Promise<void>;
  onRestoreOriginalEventPhoto: (id: string) => Promise<void>;
  onAddEvent: () => void;
  onDeleteEvent: (id: string) => void;
}

export const LoveStoryTimeline: React.FC<LoveStoryTimelineProps> = ({
  events,
  photos,
  editMode,
  onUpdateEvent,
  onUploadEventPhoto,
  onSaveEventPhotoDataUrl,
  onRestoreOriginalEventPhoto,
  onAddEvent,
  onDeleteEvent,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDate, setDraftDate] = useState('');
  const [draftDesc, setDraftDesc] = useState('');

  const [photoEditorOpen, setPhotoEditorOpen] = useState(false);
  const [outfitModalOpen, setOutfitModalOpen] = useState(false);

  const beginningEvent =
    events.find((e) => e.id === 'timeline-1') ?? events[0] ?? null;

  const startEdit = (item: TimelineEvent) => {
    setEditingId(item.id);
    setDraftTitle(item.title);
    setDraftDate(item.date);
    setDraftDesc(item.description);
  };

  const saveEdit = (id: string) => {
    onUpdateEvent(id, {
      title: draftTitle.trim() || 'Cherished Milestone',
      date: draftDate.trim() || 'Special Day',
      description: draftDesc.trim(),
    });
    setEditingId(null);
  };

  return (
    <section id="story" className="py-16 sm:py-24 bg-[#FFF8F3] text-[#2D0912]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-18">
          <p className="text-xs tracking-[0.22em] uppercase text-[#A20D32] font-semibold mb-3">
            Chapter By Chapter
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#650018] mb-4">
            Our Love Story
          </h2>
          <p className="text-base text-[#2D0912]/75 leading-relaxed">
            Every milestone that shaped our first year—from our very first hello to celebrating our first anniversary together.
          </p>
          {editMode && (
            <button
              type="button"
              onClick={onAddEvent}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-sm font-medium hover:bg-[#A20D32] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Story Chapter</span>
            </button>
          )}
        </div>

        {/* Vertical Timeline */}
        <div className="relative">
          {/* Center vertical hairline on desktop, left hairline on mobile */}
          <div
            className="absolute left-5 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#B76E79]/45 to-transparent md:-translate-x-1/2"
            aria-hidden="true"
          />

          <div className="space-y-12 sm:space-y-16">
            {events.map((event, idx) => {
              const isEven = idx % 2 === 0;
              const isOurBeginning =
                event.id === 'timeline-1' || idx === 0;
              const hasCustomPhoto = Boolean(
                event.photoKey && photos[event.photoKey]
              );
              const imgSrc =
                (event.photoKey && photos[event.photoKey]) || event.fallbackImage;
              const isEditing = editingId === event.id;

              return (
                <article
                  key={event.id}
                  id={isOurBeginning ? 'our-beginning' : undefined}
                  className="relative pl-14 md:pl-0 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-center"
                >
                  {/* Timeline Heart Marker */}
                  <div
                    className="absolute left-5 md:left-1/2 top-6 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 w-10 h-10 rounded-full bg-[#FFF8F3] border border-[#B76E79]/60 flex items-center justify-center shadow-sm z-10"
                    aria-hidden="true"
                  >
                    <Heart className="w-4 h-4 text-[#A20D32] fill-[#A20D32]" />
                  </div>

                  {/* Image Card */}
                  <div
                    className={`${
                      isEven ? 'md:order-1 md:pr-8' : 'md:order-2 md:pl-8'
                    }`}
                  >
                    <div className="relative rounded-2xl overflow-hidden bg-white border border-[#B76E79]/25 shadow-sm aspect-[4/3]">
                      <SafeImage
                        src={imgSrc}
                        alt={event.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={event.title}
                      />

                      {!isOurBeginning && editMode && (
                        <label className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#650018]/90 text-[#FFF8F3] text-xs font-medium hover:bg-[#A20D32] cursor-pointer shadow-md transition-colors">
                          <Camera className="w-4 h-4" />
                          <span>Replace Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) onUploadEventPhoto(event.id, file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      )}
                    </div>

                    {/* Dedicated Photo & Outfit Controls for Our Beginning */}
                    {isOurBeginning && (
                      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPhotoEditorOpen(true)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs sm:text-sm font-medium hover:bg-[#A20D32] transition-colors shadow-sm cursor-pointer"
                        >
                          <Camera className="w-4 h-4 text-[#E8C99B]" />
                          <span>Upload &amp; Edit Photo</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setOutfitModalOpen(true)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full border border-[#B76E79]/55 bg-white text-[#650018] text-xs sm:text-sm font-medium hover:bg-[#F7ECE6] hover:border-[#A20D32] transition-colors shadow-sm cursor-pointer"
                        >
                          <span>Change Our Outfits 👗</span>
                        </button>

                        {hasCustomPhoto && (
                          <button
                            type="button"
                            onClick={() => void onRestoreOriginalEventPhoto(event.id)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-full border border-[#A20D32]/30 bg-[#FFF8F3] text-[#A20D32] text-xs font-medium hover:bg-[#A20D32]/8 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Restore Original</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Content Column */}
                  <div
                    className={`${
                      isEven ? 'md:order-2 md:pl-8' : 'md:order-1 md:pr-8 md:text-right'
                    }`}
                  >
                    <div className="bg-white/85 border border-[#B76E79]/25 rounded-2xl p-6 sm:p-8 shadow-sm">
                      {isEditing ? (
                        <div className="space-y-4 text-left">
                          <div>
                            <label className="block text-xs font-medium text-[#650018] mb-1">
                              Chapter Date
                            </label>
                            <input
                              type="text"
                              value={draftDate}
                              onChange={(e) => setDraftDate(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm text-[#2D0912] focus:outline-none focus:border-[#A20D32]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#650018] mb-1">
                              Chapter Title
                            </label>
                            <input
                              type="text"
                              value={draftTitle}
                              onChange={(e) => setDraftTitle(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm text-[#2D0912] focus:outline-none focus:border-[#A20D32]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#650018] mb-1">
                              Story Description
                            </label>
                            <textarea
                              rows={3}
                              value={draftDesc}
                              onChange={(e) => setDraftDesc(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm text-[#2D0912] focus:outline-none focus:border-[#A20D32]"
                            />
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => saveEdit(event.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs font-medium hover:bg-[#A20D32] cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full border border-[#B76E79]/40 text-[#2D0912] text-xs font-medium hover:bg-[#650018]/5 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                              <span>Cancel</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs font-medium tracking-wider uppercase text-[#A20D32] mb-2">
                            {String(idx + 1).padStart(2, '0')} · {event.date}
                          </p>
                          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#650018] mb-3">
                            {event.title}
                          </h3>
                          <p className="text-sm sm:text-base text-[#2D0912]/80 leading-relaxed">
                            {event.description}
                          </p>

                          {editMode && (
                            <div
                              className={`mt-5 pt-4 border-t border-[#B76E79]/20 flex items-center gap-2 ${
                                isEven ? 'justify-start' : 'md:justify-end justify-start'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => startEdit(event)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border border-[#650018]/25 text-xs font-medium text-[#650018] hover:bg-[#650018]/8 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              {events.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteEvent(event.id)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border border-[#A20D32]/25 text-xs font-medium text-[#A20D32] hover:bg-[#A20D32]/10 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {beginningEvent && (
        <>
          <OurBeginningPhotoEditorModal
            isOpen={photoEditorOpen}
            currentPhotoUrl={
              (beginningEvent.photoKey && photos[beginningEvent.photoKey]) ||
              beginningEvent.fallbackImage ||
              DEFAULT_IMAGES.couplePortrait
            }
            originalPhotoUrl={
              beginningEvent.fallbackImage || DEFAULT_IMAGES.couplePortrait
            }
            hasCustomPhoto={Boolean(
              beginningEvent.photoKey && photos[beginningEvent.photoKey]
            )}
            onClose={() => setPhotoEditorOpen(false)}
            onSavePhoto={(dataUrl) =>
              onSaveEventPhotoDataUrl(beginningEvent.id, dataUrl)
            }
            onRestoreOriginal={() =>
              onRestoreOriginalEventPhoto(beginningEvent.id)
            }
          />

          <OurBeginningOutfitModal
            isOpen={outfitModalOpen}
            currentPhotoUrl={
              (beginningEvent.photoKey && photos[beginningEvent.photoKey]) ||
              beginningEvent.fallbackImage ||
              DEFAULT_IMAGES.couplePortrait
            }
            originalPhotoUrl={
              beginningEvent.fallbackImage || DEFAULT_IMAGES.couplePortrait
            }
            hasCustomPhoto={Boolean(
              beginningEvent.photoKey && photos[beginningEvent.photoKey]
            )}
            onClose={() => setOutfitModalOpen(false)}
            onSavePhoto={(dataUrl) =>
              onSaveEventPhotoDataUrl(beginningEvent.id, dataUrl)
            }
            onRestoreOriginal={() =>
              onRestoreOriginalEventPhoto(beginningEvent.id)
            }
          />
        </>
      )}
    </section>
  );
};

