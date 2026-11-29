import React, { useState } from 'react';
import { Camera, Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import { SpecialMoment } from '../types/anniversary';
import { SafeImage } from './SafeImage';

interface SpecialMomentsScrapbookProps {
  moments: SpecialMoment[];
  photos: Record<string, string>;
  editMode: boolean;
  onAddMoment: (moment: Omit<SpecialMoment, 'id'>, file?: File) => Promise<void>;
  onUpdateMoment: (id: string, patch: Partial<SpecialMoment>) => void;
  onUploadMomentPhoto: (id: string, file: File) => void;
  onDeleteMoment: (id: string) => void;
}

export const SpecialMomentsScrapbook: React.FC<SpecialMomentsScrapbookProps> = ({
  moments,
  photos,
  editMode,
  onAddMoment,
  onUpdateMoment,
  onUploadMomentPhoto,
  onDeleteMoment,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newFile, setNewFile] = useState<File | undefined>(undefined);
  const [isSavingNew, setIsSavingNew] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDate, setDraftDate] = useState('');
  const [draftTag, setDraftTag] = useState('');
  const [draftMessage, setDraftMessage] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMessage.trim()) return;
    setIsSavingNew(true);
    try {
      await onAddMoment(
        {
          title: newTitle.trim(),
          date: newDate.trim() || '2026',
          eventTag: newTag.trim() || 'Special Memory',
          message: newMessage.trim(),
        },
        newFile
      );
      setNewTitle('');
      setNewDate('');
      setNewTag('');
      setNewMessage('');
      setNewFile(undefined);
      setShowAddForm(false);
    } finally {
      setIsSavingNew(false);
    }
  };

  const beginEdit = (moment: SpecialMoment) => {
    setEditingId(moment.id);
    setDraftTitle(moment.title);
    setDraftDate(moment.date);
    setDraftTag(moment.eventTag);
    setDraftMessage(moment.message);
  };

  const saveEdit = (id: string) => {
    onUpdateMoment(id, {
      title: draftTitle.trim() || 'Special Moment',
      date: draftDate.trim() || '2026',
      eventTag: draftTag.trim() || 'Memory',
      message: draftMessage.trim(),
    });
    setEditingId(null);
  };

  return (
    <section id="moments" className="py-16 sm:py-24 bg-[#FFF8F3] text-[#2D0912]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#A20D32] font-semibold mb-2">
              Our Scrapbook
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#650018] mb-3">
              Our Special Moments
            </h2>
            <p className="text-base text-[#2D0912]/75 leading-relaxed">
              Personal snapshots, dates to treasure, and romantic notes preserved page by page.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-sm font-medium hover:bg-[#A20D32] transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap"
          >
            {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showAddForm ? 'Close Form' : 'Add Special Moment'}</span>
          </button>
        </div>

        {/* Add New Moment Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreate}
            className="mb-12 rounded-2xl bg-white border border-[#B76E79]/35 p-6 sm:p-8 shadow-sm max-w-3xl"
          >
            <h3 className="font-serif text-2xl font-semibold text-[#650018] mb-5">
              Add To Our Scrapbook
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Moment Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Moonlight Dinner"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm focus:outline-none focus:border-[#A20D32]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Date
                </label>
                <input
                  type="text"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  placeholder="e.g., 14 February 2026"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm focus:outline-none focus:border-[#A20D32]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Occasion
                </label>
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="e.g., Date Night"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm focus:outline-none focus:border-[#A20D32]"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-[#650018] mb-1">
                Romantic Note *
              </label>
              <textarea
                rows={3}
                required
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Write what made this day unforgettable..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm focus:outline-none focus:border-[#A20D32]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full border border-[#650018]/30 text-sm font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>{newFile ? newFile.name : 'Attach Photo (Optional)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setNewFile(e.target.files?.[0])}
                />
              </label>

              <button
                type="submit"
                disabled={isSavingNew}
                className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-sm font-medium hover:bg-[#A20D32] disabled:opacity-50 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isSavingNew ? 'Saving...' : 'Save Moment'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Scrapbook Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {moments.map((moment, idx) => {
            const imgSrc =
              (moment.photoKey && photos[moment.photoKey]) || moment.fallbackImage;
            const isEditing = editingId === moment.id;

            return (
              <article
                key={moment.id}
                className={`rounded-2xl bg-white border border-[#B76E79]/30 shadow-sm overflow-hidden flex flex-col ${
                  idx % 2 === 1 ? 'md:translate-y-4' : ''
                }`}
              >
                <div className="relative aspect-[16/10] bg-[#450010]/10 overflow-hidden">
                  <SafeImage
                    src={imgSrc}
                    alt={moment.title}
                    className="w-full h-full object-cover"
                    fallbackTitle={moment.title}
                  />

                  {editMode && (
                    <label className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#650018]/90 text-[#FFF8F3] text-xs font-medium hover:bg-[#A20D32] cursor-pointer shadow-md">
                      <Camera className="w-4 h-4" />
                      <span>Replace Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onUploadMomentPhoto(moment.id, file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  )}
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={draftDate}
                          onChange={(e) => setDraftDate(e.target.value)}
                          placeholder="Date"
                          className="px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-xs"
                        />
                        <input
                          type="text"
                          value={draftTag}
                          onChange={(e) => setDraftTag(e.target.value)}
                          placeholder="Occasion"
                          className="px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-xs"
                        />
                      </div>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        placeholder="Title"
                        className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm font-medium"
                      />
                      <textarea
                        rows={3}
                        value={draftMessage}
                        onChange={(e) => setDraftMessage(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-sm"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(moment.id)}
                          className="px-4 py-2 min-h-[40px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs font-medium cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-4 py-2 min-h-[40px] rounded-full border border-[#B76E79]/40 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        {/* Unboxed clean metadata */}
                        <div className="flex items-center gap-2 text-xs text-[#A20D32] font-medium mb-2">
                          <span>{moment.date}</span>
                          <span aria-hidden="true">·</span>
                          <span>{moment.eventTag}</span>
                        </div>
                        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#650018] mb-2.5">
                          {moment.title}
                        </h3>
                        <p className="text-sm sm:text-base text-[#2D0912]/80 leading-relaxed">
                          {moment.message}
                        </p>
                      </div>

                      {editMode && (
                        <div className="mt-5 pt-4 border-t border-[#B76E79]/20 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => beginEdit(moment)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border border-[#650018]/25 text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteMoment(moment.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border border-[#A20D32]/25 text-xs font-medium text-[#A20D32] hover:bg-[#A20D32]/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
