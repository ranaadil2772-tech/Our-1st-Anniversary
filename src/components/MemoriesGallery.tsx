import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Expand,
  Info,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { GalleryPhoto } from '../types/anniversary';
import { SafeImage } from './SafeImage';

interface MemoriesGalleryProps {
  items: GalleryPhoto[];
  photos: Record<string, string>;
  editMode: boolean;
  onUploadMultiple: (files: FileList) => void;
  onReplacePhoto: (id: string, file: File) => void;
  onUpdateItem: (id: string, patch: Partial<GalleryPhoto>) => void;
  onDeleteItem: (id: string) => void;
}

export const MemoriesGallery: React.FC<MemoriesGalleryProps> = ({
  items,
  photos,
  editMode,
  onUploadMultiple,
  onReplacePhoto,
  onUpdateItem,
  onDeleteItem,
}) => {
  const multiInputRef = useRef<HTMLInputElement | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [slideshowActive, setSlideshowActive] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState('');
  const [draftDate, setDraftDate] = useState('');

  // Slideshow timer inside lightbox
  useEffect(() => {
    if (lightboxIndex === null || !slideshowActive || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
    }, 3600);
    return () => window.clearInterval(timer);
  }, [lightboxIndex, slideshowActive, items.length]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setSlideshowActive(false);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, items.length]);

  const getSrc = (item: GalleryPhoto) =>
    (item.photoKey && photos[item.photoKey]) || item.fallbackImage;

  const openSlideshow = () => {
    if (items.length === 0) return;
    setLightboxIndex(0);
    setSlideshowActive(true);
  };

  const beginCaptionEdit = (item: GalleryPhoto) => {
    setEditingId(item.id);
    setDraftCaption(item.caption);
    setDraftDate(item.date);
  };

  const saveCaptionEdit = (id: string) => {
    onUpdateItem(id, {
      caption: draftCaption.trim() || 'A cherished memory together',
      date: draftDate.trim() || 'Year One',
    });
    setEditingId(null);
  };

  const activeLightboxItem =
    lightboxIndex !== null && items[lightboxIndex] ? items[lightboxIndex] : null;

  return (
    <section
      id="gallery"
      className="py-16 sm:py-24 bg-[#F7ECE6]/70 border-y border-[#B76E79]/20 text-[#2D0912]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#A20D32] font-semibold mb-2">
              Captured Moments
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#650018] mb-3">
              Our Memories Gallery
            </h2>
            <p className="text-base text-[#2D0912]/75 leading-relaxed">
              Frame your favorite photographs together, add personal captions, or launch a full-screen anniversary slideshow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={multiInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onUploadMultiple(e.target.files);
                }
                e.target.value = '';
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => multiInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-sm font-medium hover:bg-[#A20D32] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Photos</span>
            </button>

            {items.length > 0 && (
              <button
                type="button"
                onClick={openSlideshow}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full border border-[#650018]/30 bg-white text-[#650018] text-sm font-medium hover:bg-[#650018]/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Slideshow</span>
              </button>
            )}
          </div>
        </div>

        {/* Device-specific local storage transparency notice */}
        <div className="mb-10 flex items-start gap-3 rounded-xl bg-white/85 border border-[#B76E79]/30 px-4 py-3 text-xs sm:text-sm text-[#2D0912]/80">
          <Info className="w-4 h-4 text-[#A20D32] shrink-0 mt-0.5" />
          <p>
            Photos and captions are saved directly in this browser&apos;s local storage (IndexedDB). Local storage is device-specific and does not automatically sync between devices—use the{' '}
            <span className="font-semibold text-[#650018]">Export Keepsake Backup</span>{' '}
            option in Customize Studio to transfer your customized gallery to another phone or computer.
          </p>
        </div>

        {/* Gallery Grid */}
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#B76E79]/50 bg-white/70 p-12 text-center">
            <Camera className="w-10 h-10 text-[#B76E79] mx-auto mb-3" />
            <h3 className="font-serif text-2xl text-[#650018] mb-2">
              Your Memory Frame Awaits
            </h3>
            <p className="text-sm text-[#2D0912]/70 max-w-md mx-auto mb-6">
              Upload one or multiple photographs from your device to create your personalized anniversary gallery.
            </p>
            <button
              type="button"
              onClick={() => multiInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-sm font-medium hover:bg-[#A20D32] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add First Photo</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {items.map((item, idx) => {
              const isEditing = editingId === item.id;
              return (
                <figure
                  key={item.id}
                  className="group rounded-2xl bg-white p-3.5 border border-[#B76E79]/30 shadow-sm flex flex-col"
                >
                  {/* Romantic Rose-Gold Framed Image */}
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#2D0912]/5 border border-[#E8C99B]/40">
                    <SafeImage
                      src={getSrc(item)}
                      alt={item.caption}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={item.caption}
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setLightboxIndex(idx);
                        setSlideshowActive(false);
                      }}
                      aria-label={`Expand ${item.caption}`}
                      className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-[#240008]/65 text-[#FFF8F3] backdrop-blur-sm flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Expand className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Caption & Controls */}
                  <figcaption className="pt-4 px-1 flex-1 flex flex-col justify-between">
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={draftDate}
                          onChange={(e) => setDraftDate(e.target.value)}
                          placeholder="Date or occasion"
                          className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-xs text-[#2D0912] focus:outline-none focus:border-[#A20D32]"
                        />
                        <textarea
                          rows={2}
                          value={draftCaption}
                          onChange={(e) => setDraftCaption(e.target.value)}
                          placeholder="Photo caption"
                          className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm text-[#2D0912] focus:outline-none focus:border-[#A20D32]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => saveCaptionEdit(item.id)}
                            className="px-3.5 py-1.5 min-h-[36px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs font-medium cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3.5 py-1.5 min-h-[36px] rounded-full border border-[#B76E79]/40 text-xs font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-xs text-[#A20D32] font-medium mb-1">
                            {item.date}
                          </p>
                          <p className="font-serif text-lg leading-snug text-[#2D0912]">
                            {item.caption}
                          </p>
                        </div>

                        {editMode && (
                          <div className="mt-4 pt-3 border-t border-[#B76E79]/20 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => beginCaptionEdit(item)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[40px] rounded-full border border-[#650018]/25 text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Caption</span>
                            </button>

                            <label className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[40px] rounded-full border border-[#650018]/25 text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer">
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Replace</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) onReplacePhoto(item.id, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => onDeleteItem(item.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[40px] rounded-full border border-[#A20D32]/25 text-xs font-medium text-[#A20D32] hover:bg-[#A20D32]/10 cursor-pointer ml-auto"
                              aria-label="Delete photo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox + Slideshow Modal */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#1B0007]/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Memory photo viewer"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4 text-[#FFF8F3]">
            <p className="text-xs sm:text-sm text-[#E8C99B] tabular-nums">
              {lightboxIndex + 1} of {items.length} · {activeLightboxItem.date}
            </p>
            <div className="flex items-center gap-2">
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSlideshowActive((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-full border border-[#E8C99B]/40 text-xs sm:text-sm text-[#FFF8F3] hover:bg-white/10 cursor-pointer"
                >
                  {slideshowActive ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Slideshow</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  setSlideshowActive(false);
                }}
                aria-label="Close photo viewer"
                className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 text-[#FFF8F3] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Photo Stage */}
          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            {items.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + items.length) % items.length)
                }
                aria-label="Previous photo"
                className="absolute left-1 sm:left-4 z-10 min-w-[44px] min-h-[44px] rounded-full bg-black/50 hover:bg-black/75 text-[#FFF8F3] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div className="max-w-4xl max-h-full w-full h-full flex items-center justify-center">
              <img
                src={getSrc(activeLightboxItem)}
                alt={activeLightboxItem.caption}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] max-w-full rounded-xl object-contain shadow-2xl border border-[#E8C99B]/30"
              />
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % items.length)}
                aria-label="Next photo"
                className="absolute right-1 sm:right-4 z-10 min-w-[44px] min-h-[44px] rounded-full bg-black/50 hover:bg-black/75 text-[#FFF8F3] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Caption */}
          <div className="text-center max-w-2xl mx-auto pb-2">
            <p className="font-serif italic text-xl sm:text-2xl text-[#FFF8F3]">
              {activeLightboxItem.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
