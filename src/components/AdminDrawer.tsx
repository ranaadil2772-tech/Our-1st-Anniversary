import React, { useRef, useState } from 'react';
import {
  Camera,
  Download,
  Eye,
  Music,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnniversaryTexts, AudioMetadata } from '../types/anniversary';

interface AdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editMode: boolean;
  onSetEditMode: (value: boolean) => void;
  texts: AnniversaryTexts;
  onUpdateTexts: (patch: Partial<AnniversaryTexts>) => void;
  onUploadHeroPhoto: (file: File) => void;
  onUploadFinalPhoto: (file: File) => void;
  onUploadGalleryMultiple: (files: FileList) => void;
  customAudioMeta: AudioMetadata | null;
  onUploadAudio: (file: File) => Promise<void>;
  onRemoveAudio: () => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (file: File) => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

type TabKey = 'texts' | 'media' | 'backup';

export const AdminDrawer: React.FC<AdminDrawerProps> = ({
  isOpen,
  onClose,
  editMode,
  onSetEditMode,
  texts,
  onUpdateTexts,
  onUploadHeroPhoto,
  onUploadFinalPhoto,
  onUploadGalleryMultiple,
  customAudioMeta,
  onUploadAudio,
  onRemoveAudio,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('texts');
  const [confirmReset, setConfirmReset] = useState(false);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Anniversary Customization Studio"
    >
      <div className="w-full max-w-lg bg-[#FFF8F3] text-[#2D0912] h-full shadow-2xl flex flex-col border-l border-[#B76E79]/30">
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-[#650018] text-[#FFF8F3] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#E8C99B]">
              Adil&apos;s Editing Studio
            </p>
            <h2 className="font-serif text-2xl font-semibold">
              Customize Anniversary Gift
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization studio"
            className="min-w-[44px] min-h-[44px] rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Toggle Banner */}
        <div className="px-6 py-3 bg-[#F7ECE6] border-b border-[#B76E79]/25 flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-medium text-[#650018]">
            {editMode
              ? 'Inline Edit Buttons: Visible on page'
              : 'Preview Mode: Clean gift view for Sehrish'}
          </span>
          <button
            type="button"
            onClick={() => onSetEditMode(!editMode)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              editMode
                ? 'bg-[#650018] text-[#FFF8F3]'
                : 'bg-white border border-[#650018]/30 text-[#650018]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{editMode ? 'Switch to Preview' : 'Enable Inline Edits'}</span>
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-6 pt-3 border-b border-[#B76E79]/20 flex items-center gap-2">
          {(
            [
              { id: 'texts', label: 'Texts & Letter' },
              { id: 'media', label: 'Photos & Music' },
              { id: 'backup', label: 'Backup & Info' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[#A20D32] text-[#650018]'
                  : 'border-transparent text-[#2D0912]/65 hover:text-[#650018]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {activeTab === 'texts' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#650018] mb-1">
                    Husband Name
                  </label>
                  <input
                    type="text"
                    value={texts.husbandName}
                    onChange={(e) => onUpdateTexts({ husbandName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#650018] mb-1">
                    Wife Name
                  </label>
                  <input
                    type="text"
                    value={texts.wifeName}
                    onChange={(e) => onUpdateTexts({ wifeName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Anniversary Date
                </label>
                <input
                  type="text"
                  value={texts.anniversaryDate}
                  onChange={(e) => onUpdateTexts({ anniversaryDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={texts.heroHeadline}
                  onChange={(e) => onUpdateTexts({ heroHeadline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={texts.heroSubtitle}
                  onChange={(e) => onUpdateTexts({ heroSubtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Love Letter Body
                </label>
                <textarea
                  rows={6}
                  value={texts.loveLetterBody}
                  onChange={(e) => onUpdateTexts({ loveLetterBody: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Secret Gift Surprise Message
                </label>
                <textarea
                  rows={3}
                  value={texts.secretGiftMessage}
                  onChange={(e) => onUpdateTexts({ secretGiftMessage: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#650018] mb-1">
                  Final Surprise Message
                </label>
                <textarea
                  rows={3}
                  value={texts.finalMessage}
                  onChange={(e) => onUpdateTexts({ finalMessage: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#B76E79]/40 bg-white text-sm"
                />
              </div>
            </>
          )}

          {activeTab === 'media' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-white border border-[#B76E79]/30 p-4 space-y-3">
                <h3 className="font-serif text-xl font-semibold text-[#650018]">
                  Couple Portraits
                </h3>
                <div className="flex flex-wrap gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs font-medium hover:bg-[#A20D32] cursor-pointer">
                    <Camera className="w-4 h-4" />
                    <span>Upload Hero Portrait</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onUploadHeroPhoto(f);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full border border-[#650018]/30 text-[#650018] text-xs font-medium hover:bg-[#650018]/5 cursor-pointer">
                    <Camera className="w-4 h-4" />
                    <span>Upload Final Surprise Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onUploadFinalPhoto(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#B76E79]/30 p-4 space-y-3">
                <h3 className="font-serif text-xl font-semibold text-[#650018]">
                  Bulk Gallery Upload
                </h3>
                <p className="text-xs text-[#2D0912]/70">
                  Select multiple photos at once—automatically compressed for fast Android mobile loading and persisted in IndexedDB.
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#A20D32] text-[#FFF8F3] text-xs font-medium hover:bg-[#650018] cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Select Multiple Gallery Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        onUploadGalleryMultiple(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              <div className="rounded-xl bg-white border border-[#B76E79]/30 p-4 space-y-3">
                <h3 className="font-serif text-xl font-semibold text-[#650018]">
                  Background Music
                </h3>
                <p className="text-xs text-[#2D0912]/70">
                  Current track:{' '}
                  <span className="font-semibold text-[#650018]">
                    {customAudioMeta?.name || 'Built-In Anniversary Music Box'}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs font-medium hover:bg-[#A20D32] cursor-pointer">
                    <Music className="w-4 h-4" />
                    <span>Upload Audio (MP3/M4A/WAV)</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void onUploadAudio(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {customAudioMeta && (
                    <button
                      type="button"
                      onClick={() => void onRemoveAudio()}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full border border-[#A20D32]/30 text-[#A20D32] text-xs font-medium cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Use Built-In Melody</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-white border border-[#B76E79]/30 p-4 space-y-2">
                <h3 className="font-serif text-xl font-semibold text-[#650018]">
                  How Your Data Is Saved
                </h3>
                <p className="text-xs sm:text-sm text-[#2D0912]/80 leading-relaxed">
                  All customized texts are saved in <span className="font-semibold">localStorage</span> and all uploaded photos &amp; songs are saved in <span className="font-semibold">IndexedDB</span> inside this browser. Because local browser storage is device-specific, edits made on one phone or computer do not automatically sync to another device.
                </p>
              </div>

              <div className="rounded-xl bg-white border border-[#B76E79]/30 p-4 space-y-3">
                <h3 className="font-serif text-xl font-semibold text-[#650018]">
                  Transfer Or Backup Keepsake
                </h3>
                <p className="text-xs text-[#2D0912]/75">
                  Export your personalized texts and uploaded photos as a single keepsake file, or import a saved backup on Sehrish&apos;s phone.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onExportBackup}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs font-medium hover:bg-[#A20D32] cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Keepsake (.json)</span>
                  </button>

                  <input
                    ref={backupInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void onImportBackup(f);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => backupInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full border border-[#650018]/30 text-[#650018] text-xs font-medium hover:bg-[#650018]/5 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Import Backup</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#A20D32]/25 p-4 space-y-3">
                <h3 className="font-serif text-xl font-semibold text-[#A20D32]">
                  Reset To Original Gift
                </h3>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full border border-[#A20D32]/35 text-[#A20D32] text-xs font-medium hover:bg-[#A20D32]/10 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset All Edits &amp; Photos</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#A20D32] font-medium">
                      Confirm restoring defaults?
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await onResetDefaults();
                        setConfirmReset(false);
                      }}
                      className="px-4 py-2 min-h-[40px] rounded-full bg-[#A20D32] text-[#FFF8F3] text-xs font-medium cursor-pointer"
                    >
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-4 py-2 min-h-[40px] rounded-full border border-[#B76E79]/40 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-6 py-4 bg-white border-t border-[#B76E79]/25 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onSetEditMode(false);
              onClose();
            }}
            className="w-full py-3 min-h-[48px] rounded-full bg-[#650018] text-[#FFF8F3] text-sm font-semibold hover:bg-[#A20D32] transition-colors cursor-pointer"
          >
            Done &amp; Preview Website
          </button>
        </div>
      </div>
    </div>
  );
};
