import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_ANNIVERSARY_STATE } from './data/defaultData';
import {
  AnniversaryState,
  AnniversaryTexts,
  AudioMetadata,
  GalleryPhoto,
  ReasonItem,
  SpecialMoment,
  TimelineEvent,
} from './types/anniversary';
import {
  clearAllPhotosFromDB,
  clearStateFromLocalStorage,
  compressImageFile,
  deleteAudioFromDB,
  deletePhotoFromDB,
  loadAllPhotosFromDB,
  loadAudioFromDB,
  loadStateFromLocalStorage,
  saveAudioToDB,
  savePhotoToDB,
  saveStateToLocalStorage,
} from './utils/storage';
import { LoadingScreen } from './components/LoadingScreen';
import { IntroScreen } from './components/IntroScreen';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LoveStoryTimeline } from './components/LoveStoryTimeline';
import { MemoriesGallery } from './components/MemoriesGallery';
import { LoveLetterSection } from './components/LoveLetterSection';
import { ChatArchiveSection } from './components/ChatArchiveSection';
import { ReasonsGrid } from './components/ReasonsGrid';
import { SpecialMomentsScrapbook } from './components/SpecialMomentsScrapbook';
import { AnniversaryCakeSection } from './components/AnniversaryCakeSection';
import { SecretGiftSection } from './components/SecretGiftSection';
import { FinalSurpriseSection } from './components/FinalSurpriseSection';
import { MusicPlayer } from './components/MusicPlayer';
import { AdminDrawer } from './components/AdminDrawer';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { Toast, ToastMessage } from './components/Toast';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [introDismissed, setIntroDismissed] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  const [state, setState] = useState<AnniversaryState>(() =>
    loadStateFromLocalStorage(DEFAULT_ANNIVERSARY_STATE)
  );
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioMeta, setCustomAudioMeta] = useState<AudioMetadata | null>(null);

  const [celebrationBurst, setCelebrationBurst] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    const id = String(Date.now());
    setToast({ id, text, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Hydrate IndexedDB photos & audio on mount
  useEffect(() => {
    let active = true;
    let objectUrlToRevoke: string | null = null;

    const hydrate = async () => {
      try {
        const [loadedPhotos, loadedAudio] = await Promise.all([
          loadAllPhotosFromDB(),
          loadAudioFromDB(),
        ]);
        if (!active) return;
        setPhotos(loadedPhotos);
        if (loadedAudio) {
          objectUrlToRevoke = loadedAudio.url;
          setCustomAudioUrl(loadedAudio.url);
          setCustomAudioMeta(loadedAudio.meta);
        }
      } catch {
        // Fallback gracefully to defaults if IndexedDB unavailable
      } finally {
        window.setTimeout(() => {
          if (active) setIsLoading(false);
        }, 450);
      }
    };

    void hydrate();

    return () => {
      active = false;
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
    };
  }, []);

  // Persist editable texts & structured state to localStorage
  useEffect(() => {
    saveStateToLocalStorage(state);
  }, [state]);

  const triggerCelebration = useCallback(() => {
    setCelebrationBurst((c) => c + 1);
  }, []);

  const updateTexts = (patch: Partial<AnniversaryTexts>) => {
    setState((prev) => ({
      ...prev,
      texts: { ...prev.texts, ...patch },
    }));
  };

  // Photo Helper
  const storePhoto = async (key: string, file: File): Promise<boolean> => {
    try {
      const dataUrl = await compressImageFile(file);
      await savePhotoToDB(key, dataUrl);
      setPhotos((prev) => ({ ...prev, [key]: dataUrl }));
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to save photo in browser storage.';
      showToast(message, 'error');
      return false;
    }
  };

  const handleUploadHeroPhoto = async (file: File) => {
    const key = 'hero_couple_photo';
    const ok = await storePhoto(key, file);
    if (ok) {
      setState((prev) => ({ ...prev, heroPhotoKey: key }));
      showToast('Main couple portrait updated!');
    }
  };

  const handleUploadFinalPhoto = async (file: File) => {
    const key = 'final_couple_photo';
    const ok = await storePhoto(key, file);
    if (ok) {
      setState((prev) => ({ ...prev, finalPhotoKey: key }));
      showToast('Closing surprise portrait updated!');
    }
  };

  // Timeline Handlers
  const handleUpdateTimeline = (id: string, patch: Partial<TimelineEvent>) => {
    setState((prev) => ({
      ...prev,
      timeline: prev.timeline.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
    showToast('Love story chapter saved.');
  };

  const handleUploadTimelinePhoto = async (id: string, file: File) => {
    const key = `timeline_${id}_${Date.now()}`;
    const ok = await storePhoto(key, file);
    if (ok) {
      setState((prev) => ({
        ...prev,
        timeline: prev.timeline.map((item) =>
          item.id === id ? { ...item, photoKey: key } : item
        ),
      }));
      showToast('Story photo updated.');
    }
  };

  const handleSaveTimelinePhotoDataUrl = async (id: string, dataUrl: string) => {
    const key = `timeline_${id}_edited_${Date.now()}`;
    const prevKey = state.timeline.find((t) => t.id === id)?.photoKey;
    try {
      await savePhotoToDB(key, dataUrl);
      setPhotos((prev) => {
        const next = { ...prev, [key]: dataUrl };
        if (prevKey) {
          delete next[prevKey];
        }
        return next;
      });
      if (prevKey) {
        void deletePhotoFromDB(prevKey);
      }
      setState((prev) => ({
        ...prev,
        timeline: prev.timeline.map((item) =>
          item.id === id ? { ...item, photoKey: key } : item
        ),
      }));
      showToast('Our Beginning photograph saved!');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to save photo in browser storage.';
      showToast(message, 'error');
      throw err;
    }
  };

  const handleRestoreOriginalTimelinePhoto = async (id: string) => {
    const target = state.timeline.find((t) => t.id === id);
    const prevKey = target?.photoKey;
    if (prevKey) {
      await deletePhotoFromDB(prevKey);
      setPhotos((prev) => {
        const next = { ...prev };
        delete next[prevKey];
        return next;
      });
    }
    setState((prev) => ({
      ...prev,
      timeline: prev.timeline.map((item) =>
        item.id === id ? { ...item, photoKey: undefined } : item
      ),
    }));
    showToast('Restored original Our Beginning photograph.');
  };

  const handleAddTimeline = () => {
    const newItem: TimelineEvent = {
      id: `timeline-${Date.now()}`,
      title: 'A New Chapter',
      date: 'Our Journey',
      description: 'Write the story of this special milestone together.',
      fallbackImage: DEFAULT_ANNIVERSARY_STATE.timeline[0]?.fallbackImage,
    };
    setState((prev) => ({ ...prev, timeline: [...prev.timeline, newItem] }));
    showToast('New chapter added—tap Edit to customize.');
  };

  const handleDeleteTimeline = (id: string) => {
    const target = state.timeline.find((t) => t.id === id);
    if (target?.photoKey) {
      void deletePhotoFromDB(target.photoKey);
    }
    setState((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((t) => t.id !== id),
    }));
    showToast('Chapter removed.');
  };

  // Gallery Handlers
  const handleUploadGalleryMultiple = async (files: FileList) => {
    const newItems: GalleryPhoto[] = [];
    let successCount = 0;

    for (const file of Array.from(files)) {
      const id = `gallery-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const key = `photo_${id}`;
      const ok = await storePhoto(key, file);
      if (ok) {
        successCount += 1;
        newItems.push({
          id,
          photoKey: key,
          caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ') || 'Our Memory',
          date: 'Adil & Sehrish',
        });
      }
    }

    if (newItems.length > 0) {
      setState((prev) => ({
        ...prev,
        gallery: [...newItems, ...prev.gallery],
      }));
      showToast(
        `${successCount} ${successCount === 1 ? 'photo' : 'photos'} added to gallery!`
      );
    }
  };

  const handleReplaceGalleryPhoto = async (id: string, file: File) => {
    const key = `photo_${id}_${Date.now()}`;
    const ok = await storePhoto(key, file);
    if (ok) {
      const oldItem = state.gallery.find((g) => g.id === id);
      if (oldItem?.photoKey) {
        void deletePhotoFromDB(oldItem.photoKey);
      }
      setState((prev) => ({
        ...prev,
        gallery: prev.gallery.map((g) => (g.id === id ? { ...g, photoKey: key } : g)),
      }));
      showToast('Gallery photo replaced.');
    }
  };

  const handleUpdateGalleryItem = (id: string, patch: Partial<GalleryPhoto>) => {
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
    showToast('Caption updated.');
  };

  const handleDeleteGalleryItem = (id: string) => {
    const item = state.gallery.find((g) => g.id === id);
    if (item?.photoKey) {
      void deletePhotoFromDB(item.photoKey);
    }
    setState((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g.id !== id),
    }));
    showToast('Photo removed from gallery.');
  };

  // Reasons Handlers
  const handleUpdateReason = (id: number, patch: Partial<ReasonItem>) => {
    setState((prev) => ({
      ...prev,
      reasons: prev.reasons.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
    showToast('Reason updated.');
  };

  // Special Moments Handlers
  const handleAddMoment = async (momentData: Omit<SpecialMoment, 'id'>, file?: File) => {
    const id = `moment-${Date.now()}`;
    let photoKey: string | undefined;
    if (file) {
      const key = `photo_${id}`;
      const ok = await storePhoto(key, file);
      if (ok) photoKey = key;
    }
    const newMoment: SpecialMoment = {
      ...momentData,
      id,
      photoKey,
      fallbackImage: DEFAULT_ANNIVERSARY_STATE.moments[0]?.fallbackImage,
    };
    setState((prev) => ({ ...prev, moments: [newMoment, ...prev.moments] }));
    showToast('Special moment added to scrapbook!');
  };

  const handleUpdateMoment = (id: string, patch: Partial<SpecialMoment>) => {
    setState((prev) => ({
      ...prev,
      moments: prev.moments.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
    showToast('Moment updated.');
  };

  const handleUploadMomentPhoto = async (id: string, file: File) => {
    const key = `photo_${id}_${Date.now()}`;
    const ok = await storePhoto(key, file);
    if (ok) {
      setState((prev) => ({
        ...prev,
        moments: prev.moments.map((m) => (m.id === id ? { ...m, photoKey: key } : m)),
      }));
      showToast('Moment photo updated.');
    }
  };

  const handleDeleteMoment = (id: string) => {
    const item = state.moments.find((m) => m.id === id);
    if (item?.photoKey) {
      void deletePhotoFromDB(item.photoKey);
    }
    setState((prev) => ({
      ...prev,
      moments: prev.moments.filter((m) => m.id !== id),
    }));
    showToast('Moment removed from scrapbook.');
  };

  // Audio Handlers
  const handleUploadAudio = async (file: File) => {
    try {
      const meta = await saveAudioToDB(file);
      if (customAudioUrl) {
        URL.revokeObjectURL(customAudioUrl);
      }
      const nextUrl = URL.createObjectURL(file);
      setCustomAudioUrl(nextUrl);
      setCustomAudioMeta(meta);
      showToast('Background song saved! Press Play in the music bar.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load audio file.';
      showToast(message, 'error');
    }
  };

  const handleRemoveCustomAudio = async () => {
    await deleteAudioFromDB();
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    setCustomAudioUrl(null);
    setCustomAudioMeta(null);
    showToast('Restored built-in Anniversary Music Box.');
  };

  // Backup Export / Import / Reset
  const handleExportBackup = () => {
    try {
      const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        state,
        photos,
      };
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'adil-sehrish-anniversary-keepsake.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Keepsake backup downloaded!');
    } catch {
      showToast('Failed to export backup file.', 'error');
    }
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        state?: AnniversaryState;
        photos?: Record<string, string>;
      };
      if (!parsed.state || !parsed.state.texts) {
        throw new Error('Invalid keepsake backup file.');
      }

      if (parsed.photos) {
        for (const [key, dataUrl] of Object.entries(parsed.photos)) {
          if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
            await savePhotoToDB(key, dataUrl);
          }
        }
        setPhotos((prev) => ({ ...prev, ...parsed.photos }));
      }
      setState(parsed.state);
      showToast('Keepsake backup restored successfully!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid backup file.';
      showToast(msg, 'error');
    }
  };

  const handleResetDefaults = async () => {
    await clearAllPhotosFromDB();
    await deleteAudioFromDB();
    clearStateFromLocalStorage();
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }
    setPhotos({});
    setCustomAudioUrl(null);
    setCustomAudioMeta(null);
    setState(DEFAULT_ANNIVERSARY_STATE);
    showToast('Restored original anniversary keepsake.');
  };

  return (
    <div className="min-h-screen bg-[#FFF8F3] text-[#2D0912] flex flex-col">
      <LoadingScreen visible={isLoading} />
      <CelebrationOverlay burstTrigger={celebrationBurst} />
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {!introDismissed && (
        <IntroScreen
          headline={state.texts.introHeadline}
          buttonLabel={state.texts.introButtonLabel}
          husbandName={state.texts.husbandName}
          wifeName={state.texts.wifeName}
          anniversaryDate={state.texts.anniversaryDate}
          onOpenGift={() => {
            setIntroDismissed(true);
            triggerCelebration();
          }}
        />
      )}

      <Header
        husbandName={state.texts.husbandName}
        wifeName={state.texts.wifeName}
        editMode={editMode}
        onToggleEditMode={() => {
          setEditMode(true);
          setStudioOpen(true);
        }}
        onOpenStudio={() => setStudioOpen(true)}
      />

      {/* Subtle Edit Mode Status Strip when active */}
      {editMode && (
        <div className="bg-[#2D0912] text-[#FFF8F3] px-4 py-2 text-xs sm:text-sm flex flex-wrap items-center justify-center gap-3 border-b border-[#E8C99B]/30">
          <span className="text-[#E8C99B] font-medium">
            Editing Mode Active — Tap edit or photo buttons on any section.
          </span>
          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            className="underline hover:text-[#E8C99B] cursor-pointer"
          >
            Open Studio
          </button>
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="px-3 py-1 rounded-full bg-[#E8C99B] text-[#650018] font-semibold text-xs cursor-pointer"
          >
            Preview Mode
          </button>
        </div>
      )}

      <main className="flex-1">
        <HeroSection
          headline={state.texts.heroHeadline}
          husbandName={state.texts.husbandName}
          wifeName={state.texts.wifeName}
          anniversaryDate={state.texts.anniversaryDate}
          subtitle={state.texts.heroSubtitle}
          couplePhotoUrl={
            state.heroPhotoKey ? photos[state.heroPhotoKey] : undefined
          }
          editMode={editMode}
          onUploadCouplePhoto={(file) => void handleUploadHeroPhoto(file)}
        />

        <LoveStoryTimeline
          events={state.timeline}
          photos={photos}
          editMode={editMode}
          onUpdateEvent={handleUpdateTimeline}
          onUploadEventPhoto={(id, file) => void handleUploadTimelinePhoto(id, file)}
          onSaveEventPhotoDataUrl={handleSaveTimelinePhotoDataUrl}
          onRestoreOriginalEventPhoto={handleRestoreOriginalTimelinePhoto}
          onAddEvent={handleAddTimeline}
          onDeleteEvent={handleDeleteTimeline}
        />

        <MemoriesGallery
          items={state.gallery}
          photos={photos}
          editMode={editMode}
          onUploadMultiple={(files) => void handleUploadGalleryMultiple(files)}
          onReplacePhoto={(id, file) => void handleReplaceGalleryPhoto(id, file)}
          onUpdateItem={handleUpdateGalleryItem}
          onDeleteItem={handleDeleteGalleryItem}
        />

        <LoveLetterSection
          salutation={state.texts.loveLetterSalutation}
          body={state.texts.loveLetterBody}
          signature={state.texts.loveLetterSignature}
          editMode={editMode}
          onUpdateLetter={updateTexts}
        />

        <ChatArchiveSection
          husbandName={state.texts.husbandName}
          wifeName={state.texts.wifeName}
          editMode={editMode}
        />

        <ReasonsGrid
          reasons={state.reasons}
          editMode={editMode}
          onUpdateReason={handleUpdateReason}
        />

        <SpecialMomentsScrapbook
          moments={state.moments}
          photos={photos}
          editMode={editMode}
          onAddMoment={handleAddMoment}
          onUpdateMoment={handleUpdateMoment}
          onUploadMomentPhoto={(id, file) => void handleUploadMomentPhoto(id, file)}
          onDeleteMoment={handleDeleteMoment}
        />

        <AnniversaryCakeSection
          husbandName={state.texts.husbandName}
          wifeName={state.texts.wifeName}
          onTriggerCelebration={triggerCelebration}
        />

        <SecretGiftSection
          promptText={state.texts.secretGiftPrompt}
          giftTitle={state.texts.secretGiftTitle}
          giftMessage={state.texts.secretGiftMessage}
          editMode={editMode}
          onUpdateGift={updateTexts}
          onBurstCelebration={triggerCelebration}
        />

        <FinalSurpriseSection
          heading={state.texts.finalHeading}
          message={state.texts.finalMessage}
          signature={state.texts.finalSignature}
          finalPhotoUrl={
            state.finalPhotoKey ? photos[state.finalPhotoKey] : undefined
          }
          editMode={editMode}
          onUploadFinalPhoto={(file) => void handleUploadFinalPhoto(file)}
          onReplayCelebration={triggerCelebration}
        />
      </main>

      <footer className="bg-[#240008] text-[#E8C99B]/80 border-t border-[#E8C99B]/20 py-8 px-4 text-center text-xs sm:text-sm pb-20 sm:pb-8">
        <p className="font-serif italic text-lg text-[#FFF8F3] mb-1">
          {state.texts.husbandName} ❤️ {state.texts.wifeName}
        </p>
        <p>First Wedding Anniversary · {state.texts.anniversaryDate}</p>
      </footer>

      <MusicPlayer
        customAudioUrl={customAudioUrl}
        customAudioMeta={customAudioMeta}
        onUploadAudio={handleUploadAudio}
        onRemoveCustomAudio={handleRemoveCustomAudio}
      />

      <AdminDrawer
        isOpen={studioOpen}
        onClose={() => setStudioOpen(false)}
        editMode={editMode}
        onSetEditMode={setEditMode}
        texts={state.texts}
        onUpdateTexts={updateTexts}
        onUploadHeroPhoto={(file) => void handleUploadHeroPhoto(file)}
        onUploadFinalPhoto={(file) => void handleUploadFinalPhoto(file)}
        onUploadGalleryMultiple={(files) => void handleUploadGalleryMultiple(files)}
        customAudioMeta={customAudioMeta}
        onUploadAudio={handleUploadAudio}
        onRemoveAudio={handleRemoveCustomAudio}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}
