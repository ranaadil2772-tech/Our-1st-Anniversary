import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { compressImageFile } from '../utils/storage';
import {
  ATTACHED_ADIL_PORTRAIT,
  ATTACHED_SEHRISH_PORTRAIT,
  urlToDataUrl,
} from '../utils/imageEditor';

export const ADIL_OUTFIT_OPTIONS = [
  'Keep Current',
  'Black Sherwani',
  'White Sherwani',
  'Maroon Sherwani',
  'Black Suit',
  'White Kurta Shalwar',
  'Custom Outfit',
] as const;

export const SEHRISH_OUTFIT_OPTIONS = [
  'Keep Current',
  'Red Bridal Dress',
  'White Bridal Dress',
  'Maroon Lehenga',
  'Pink Bridal Dress',
  'Golden Lehenga',
  'Custom Outfit',
] as const;

interface AiStatusResponse {
  available: boolean;
  message: string;
}

interface OurBeginningOutfitModalProps {
  isOpen: boolean;
  currentPhotoUrl: string;
  originalPhotoUrl: string;
  hasCustomPhoto: boolean;
  onClose: () => void;
  onSavePhoto: (dataUrl: string) => Promise<void>;
  onRestoreOriginal: () => Promise<void>;
}

export const OurBeginningOutfitModal: React.FC<OurBeginningOutfitModalProps> = ({
  isOpen,
  currentPhotoUrl,
  originalPhotoUrl,
  hasCustomPhoto,
  onClose,
  onSavePhoto,
  onRestoreOriginal,
}) => {
  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [checkingAi, setCheckingAi] = useState(false);

  const [adilOutfit, setAdilOutfit] = useState<string>('Black Sherwani');
  const [adilCustomText, setAdilCustomText] = useState<string>('');
  const [adilRefDataUrl, setAdilRefDataUrl] = useState<string | null>(null);

  const [sehrishOutfit, setSehrishOutfit] = useState<string>('Red Bridal Dress');
  const [sehrishCustomText, setSehrishCustomText] = useState<string>('');
  const [sehrishRefDataUrl, setSehrishRefDataUrl] = useState<string | null>(null);

  const [useIdentityRefs, setUseIdentityRefs] = useState<boolean>(true);
  const [editedPreviewUrl, setEditedPreviewUrl] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const adilRefInput = useRef<HTMLInputElement | null>(null);
  const sehrishRefInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setEditedPreviewUrl(null);
    setErrorMsg(null);

    let active = true;
    const checkStatus = async () => {
      setCheckingAi(true);
      try {
        const res = await fetch('/api/ai-status');
        if (!res.ok) {
          throw new Error('AI image-editing backend is not connected.');
        }
        const data = (await res.json()) as AiStatusResponse;
        if (active) setAiStatus(data);
      } catch {
        if (active) {
          setAiStatus({
            available: false,
            message:
              'AI Outfit Editing is currently unavailable because no AI image-editing service / paid API key is connected.',
          });
        }
      } finally {
        if (active) setCheckingAi(false);
      }
    };

    void checkStatus();
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUploadRef = async (
    file: File,
    setter: (dataUrl: string | null) => void
  ) => {
    setErrorMsg(null);
    try {
      const compressed = await compressImageFile(file, 1024, 0.85);
      setter(compressed);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to load reference clothing photo.'
      );
    }
  };

  const handleApplyOutfitChanges = async () => {
    setErrorMsg(null);

    if (adilOutfit === 'Custom Outfit' && !adilCustomText.trim() && !adilRefDataUrl) {
      setErrorMsg("Please describe or upload a reference photo for Adil's custom outfit.");
      return;
    }
    if (
      sehrishOutfit === 'Custom Outfit' &&
      !sehrishCustomText.trim() &&
      !sehrishRefDataUrl
    ) {
      setErrorMsg(
        "Please describe or upload a reference photo for Sehrish's custom outfit."
      );
      return;
    }

    setIsApplying(true);
    try {
      const coupleImageDataUrl = await urlToDataUrl(currentPhotoUrl, 1400, 0.9);
      let adilIdentityDataUrl: string | undefined;
      let sehrishIdentityDataUrl: string | undefined;

      if (useIdentityRefs) {
        try {
          [adilIdentityDataUrl, sehrishIdentityDataUrl] = await Promise.all([
            urlToDataUrl(ATTACHED_ADIL_PORTRAIT, 900, 0.85),
            urlToDataUrl(ATTACHED_SEHRISH_PORTRAIT, 900, 0.85),
          ]);
        } catch {
          // Proceed with base couple photo if portrait conversion fails
        }
      }

      const res = await fetch('/api/outfit-edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coupleImageDataUrl,
          adilOutfit,
          sehrishOutfit,
          adilCustomText: adilCustomText.trim(),
          sehrishCustomText: sehrishCustomText.trim(),
          adilRefDataUrl,
          sehrishRefDataUrl,
          adilIdentityDataUrl,
          sehrishIdentityDataUrl,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'AI Outfit Editing is unavailable because no AI editing service is running on this host.'
        );
      }

      const data = (await res.json()) as {
        imageDataUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.imageDataUrl) {
        throw new Error(
          data.error || 'AI Outfit Editing is currently unavailable.'
        );
      }

      setEditedPreviewUrl(data.imageDataUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'AI Outfit Editing could not complete. Original photo remains unchanged.'
      );
    } finally {
      setIsApplying(false);
    }
  };

  const handleSave = async () => {
    if (!editedPreviewUrl) return;
    setIsSaving(true);
    try {
      await onSavePhoto(editedPreviewUrl);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save edited photograph.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestore = async () => {
    setIsSaving(true);
    try {
      await onRestoreOriginal();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to restore original photo.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Change Our Outfits Customization Studio"
    >
      <div className="w-full max-w-3xl max-h-[94vh] bg-[#FFF8F3] text-[#2D0912] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#B76E79]/35 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#650018] text-[#FFF8F3] flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#E8C99B]">
              01 · Our Beginning
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold">
              Change Our Outfits 👗
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close outfit customization panel"
            className="min-w-[44px] min-h-[44px] rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Honest AI Availability Status */}
          <div
            className={`rounded-2xl px-4 py-3.5 border flex items-start gap-3 text-xs sm:text-sm ${
              checkingAi
                ? 'bg-white border-[#B76E79]/30 text-[#2D0912]/80'
                : aiStatus?.available
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-[#F7ECE6] border-[#B76E79]/45 text-[#650018]'
            }`}
          >
            {checkingAi ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0 mt-0.5 text-[#650018]" />
            ) : aiStatus?.available ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#A20D32]" />
            )}
            <div className="space-y-1">
              <p className="font-semibold">
                {checkingAi
                  ? 'Checking AI image-editing service...'
                  : aiStatus?.available
                    ? 'AI Outfit Editing Service Connected'
                    : 'AI Outfit Editing Unavailable'}
              </p>
              {!checkingAi && (
                <p className="opacity-90 leading-relaxed">
                  {aiStatus?.message}
                </p>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-[#A20D32]/10 border border-[#A20D32]/35 px-4 py-3 text-xs sm:text-sm text-[#A20D32]">
              {errorMsg}
            </div>
          )}

          {/* Before / After Preview Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white p-3 border border-[#B76E79]/25">
              <p className="text-xs font-semibold text-[#650018] mb-2">
                Current Couple Photograph
              </p>
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#2D0912]/5">
                <img
                  src={currentPhotoUrl}
                  alt="Current Our Beginning couple photograph"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white p-3 border border-[#B76E79]/25 flex flex-col">
              <p className="text-xs font-semibold text-[#A20D32] mb-2">
                {editedPreviewUrl ? 'AI Edited Preview (Unsaved)' : 'Edited Outfit Preview'}
              </p>
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F7ECE6] flex items-center justify-center text-center p-4">
                {isApplying ? (
                  <div className="flex flex-col items-center gap-2 text-[#650018]">
                    <Loader2 className="w-7 h-7 animate-spin text-[#A20D32]" />
                    <p className="text-xs font-medium">
                      Preserving faces &amp; tailoring outfits...
                    </p>
                  </div>
                ) : editedPreviewUrl ? (
                  <img
                    src={editedPreviewUrl}
                    alt="AI edited couple outfits preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-xs text-[#2D0912]/65 max-w-[26ch]">
                    Select outfits below and tap{' '}
                    <span className="font-semibold text-[#650018]">
                      Apply Outfit Changes
                    </span>{' '}
                    to preview before saving.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Adil & Sehrish Outfit Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Adil's Outfit Card */}
            <div className="rounded-2xl bg-white border border-[#B76E79]/30 p-4 sm:p-5 space-y-4">
              <div>
                <h4 className="font-serif text-xl font-semibold text-[#650018]">
                  Adil&apos;s Outfit
                </h4>
                <p className="text-xs text-[#2D0912]/65">
                  Choose style or upload a clothing reference
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {ADIL_OUTFIT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAdilOutfit(opt)}
                    className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      adilOutfit === opt
                        ? 'bg-[#650018] text-[#FFF8F3]'
                        : 'bg-[#FFF8F3] border border-[#B76E79]/35 text-[#2D0912] hover:border-[#A20D32]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {adilOutfit === 'Custom Outfit' && (
                <input
                  type="text"
                  value={adilCustomText}
                  onChange={(e) => setAdilCustomText(e.target.value)}
                  placeholder="Describe Adil's custom outfit (e.g., Navy velvet prince coat)"
                  className="w-full px-3 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-xs sm:text-sm focus:outline-none focus:border-[#A20D32]"
                />
              )}

              <div className="pt-2 border-t border-[#B76E79]/20">
                <input
                  ref={adilRefInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadRef(f, setAdilRefDataUrl);
                    e.target.value = '';
                  }}
                />
                {adilRefDataUrl ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={adilRefDataUrl}
                      alt="Adil outfit reference"
                      className="w-12 h-12 rounded-lg object-cover border border-[#B76E79]/40"
                    />
                    <span className="text-xs text-[#650018] font-medium flex-1 truncate">
                      Clothing reference attached
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdilRefDataUrl(null)}
                      aria-label="Remove Adil clothing reference"
                      className="min-w-[36px] min-h-[36px] rounded-full text-[#A20D32] hover:bg-[#A20D32]/10 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => adilRefInput.current?.click()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-full border border-[#650018]/30 text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Adil Clothing Reference</span>
                  </button>
                )}
              </div>
            </div>

            {/* Sehrish's Outfit Card */}
            <div className="rounded-2xl bg-white border border-[#B76E79]/30 p-4 sm:p-5 space-y-4">
              <div>
                <h4 className="font-serif text-xl font-semibold text-[#650018]">
                  Sehrish&apos;s Outfit
                </h4>
                <p className="text-xs text-[#2D0912]/65">
                  Choose bridal attire or upload a clothing reference
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {SEHRISH_OUTFIT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSehrishOutfit(opt)}
                    className={`px-3 py-2 min-h-[38px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      sehrishOutfit === opt
                        ? 'bg-[#A20D32] text-[#FFF8F3]'
                        : 'bg-[#FFF8F3] border border-[#B76E79]/35 text-[#2D0912] hover:border-[#A20D32]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {sehrishOutfit === 'Custom Outfit' && (
                <input
                  type="text"
                  value={sehrishCustomText}
                  onChange={(e) => setSehrishCustomText(e.target.value)}
                  placeholder="Describe Sehrish's custom outfit (e.g., Ivory organza saree)"
                  className="w-full px-3 py-2.5 rounded-lg border border-[#B76E79]/40 bg-[#FFF8F3] text-xs sm:text-sm focus:outline-none focus:border-[#A20D32]"
                />
              )}

              <div className="pt-2 border-t border-[#B76E79]/20">
                <input
                  ref={sehrishRefInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadRef(f, setSehrishRefDataUrl);
                    e.target.value = '';
                  }}
                />
                {sehrishRefDataUrl ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={sehrishRefDataUrl}
                      alt="Sehrish outfit reference"
                      className="w-12 h-12 rounded-lg object-cover border border-[#B76E79]/40"
                    />
                    <span className="text-xs text-[#650018] font-medium flex-1 truncate">
                      Clothing reference attached
                    </span>
                    <button
                      type="button"
                      onClick={() => setSehrishRefDataUrl(null)}
                      aria-label="Remove Sehrish clothing reference"
                      className="min-w-[36px] min-h-[36px] rounded-full text-[#A20D32] hover:bg-[#A20D32]/10 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => sehrishRefInput.current?.click()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-full border border-[#650018]/30 text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Sehrish Clothing Reference</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Attached Identity Reference Portraits */}
          <div className="rounded-2xl bg-white border border-[#B76E79]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2 shrink-0">
                <img
                  src={ATTACHED_ADIL_PORTRAIT}
                  alt="Adil face reference"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#FFF8F3]"
                />
                <img
                  src={ATTACHED_SEHRISH_PORTRAIT}
                  alt="Sehrish face reference"
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#FFF8F3]"
                />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#650018]">
                  Face &amp; Identity Preservation References
                </p>
                <p className="text-xs text-[#2D0912]/70">
                  Keeps original faces, skin tones, proportions, and garden backdrop untouched.
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#650018] cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={useIdentityRefs}
                onChange={(e) => setUseIdentityRefs(e.target.checked)}
                className="w-4 h-4 accent-[#650018]"
              />
              <span>Include attached portraits</span>
            </label>
          </div>

          {/* Apply Outfit Changes Trigger */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => void handleApplyOutfitChanges()}
              disabled={isApplying}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-full bg-[#A20D32] text-[#FFF8F3] text-sm font-semibold shadow-lg hover:bg-[#650018] disabled:opacity-55 transition-colors cursor-pointer"
            >
              {isApplying ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#E8C99B]" />
              )}
              <span>
                {isApplying ? 'Applying Outfit Changes...' : 'Apply Outfit Changes'}
              </span>
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#B76E79]/25 flex flex-wrap items-center justify-between gap-3">
          {hasCustomPhoto && (
            <button
              type="button"
              onClick={() => void handleRestore()}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full border border-[#A20D32]/35 text-[#A20D32] text-xs sm:text-sm font-medium hover:bg-[#A20D32]/8 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore Original Photo</span>
            </button>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-full border border-[#B76E79]/40 text-xs sm:text-sm font-medium text-[#2D0912] hover:bg-[#650018]/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={!editedPreviewUrl || isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs sm:text-sm font-semibold hover:bg-[#A20D32] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
