import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Eye,
  Move,
  RotateCcw,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { compressImageFile } from '../utils/storage';
import {
  ATTACHED_ADIL_PORTRAIT,
  ATTACHED_SEHRISH_PORTRAIT,
  renderCroppedImageToDataUrl,
} from '../utils/imageEditor';

interface OurBeginningPhotoEditorModalProps {
  isOpen: boolean;
  currentPhotoUrl: string;
  originalPhotoUrl: string;
  hasCustomPhoto: boolean;
  onClose: () => void;
  onSavePhoto: (dataUrl: string) => Promise<void>;
  onRestoreOriginal: () => Promise<void>;
}

export const OurBeginningPhotoEditorModal: React.FC<
  OurBeginningPhotoEditorModalProps
> = ({
  isOpen,
  currentPhotoUrl,
  originalPhotoUrl,
  hasCustomPhoto,
  onClose,
  onSavePhoto,
  onRestoreOriginal,
}) => {
  const [workingSrc, setWorkingSrc] = useState<string>(currentPhotoUrl);
  const [zoom, setZoom] = useState<number>(1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origOffsetX: 0,
    origOffsetY: 0,
  });

  useEffect(() => {
    if (!isOpen) return;
    setWorkingSrc(currentPhotoUrl);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setPreviewDataUrl(null);
    setErrorMsg(null);
  }, [isOpen, currentPhotoUrl]);

  if (!isOpen) return null;

  const handleFileUpload = async (file: File) => {
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      const dataUrl = await compressImageFile(file, 1600, 0.9);
      setWorkingSrc(dataUrl);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
      setPreviewDataUrl(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not load the selected photo.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectPreset = (src: string) => {
    setErrorMsg(null);
    setWorkingSrc(src);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setPreviewDataUrl(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (previewDataUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: offsetX,
      origOffsetY: offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dxPercent = ((e.clientX - dragStateRef.current.startX) / rect.width) * 100;
    const dyPercent = ((e.clientY - dragStateRef.current.startY) / rect.height) * 100;
    const maxOffset = Math.max(15, (zoom - 1) * 55 + 25);

    setOffsetX(
      Math.max(-maxOffset, Math.min(maxOffset, dragStateRef.current.origOffsetX + dxPercent))
    );
    setOffsetY(
      Math.max(-maxOffset, Math.min(maxOffset, dragStateRef.current.origOffsetY + dyPercent))
    );
  };

  const handlePointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  const handleGeneratePreview = async () => {
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      const rendered = await renderCroppedImageToDataUrl(
        workingSrc,
        zoom,
        offsetX,
        offsetY
      );
      setPreviewDataUrl(rendered);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to generate cropped preview.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      const finalDataUrl =
        previewDataUrl ??
        (await renderCroppedImageToDataUrl(workingSrc, zoom, offsetX, offsetY));
      await onSavePhoto(finalDataUrl);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save edited photo.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestore = async () => {
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      await onRestoreOriginal();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to restore original photo.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Our Beginning Photo Upload and Crop Editor"
    >
      <div className="w-full max-w-2xl max-h-[94vh] bg-[#FFF8F3] text-[#2D0912] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#B76E79]/35 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#650018] text-[#FFF8F3] flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#E8C99B]">
              01 · Our Beginning
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold">
              Upload, Crop &amp; Frame Photo
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo editor"
            className="min-w-[44px] min-h-[44px] rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {errorMsg && (
            <div className="rounded-xl bg-[#A20D32]/10 border border-[#A20D32]/30 px-4 py-3 text-xs sm:text-sm text-[#A20D32]">
              {errorMsg}
            </div>
          )}

          {/* Upload & Quick Portrait Choices */}
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileUpload(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs sm:text-sm font-medium hover:bg-[#A20D32] cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              <span>Upload New Photo</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectPreset(originalPhotoUrl)}
              className="px-3.5 py-2 min-h-[40px] rounded-full border border-[#B76E79]/40 bg-white text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
            >
              Original Couple Photo
            </button>

            <button
              type="button"
              onClick={() => handleSelectPreset(ATTACHED_ADIL_PORTRAIT)}
              className="px-3.5 py-2 min-h-[40px] rounded-full border border-[#B76E79]/40 bg-white text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
            >
              Adil&apos;s Portrait
            </button>

            <button
              type="button"
              onClick={() => handleSelectPreset(ATTACHED_SEHRISH_PORTRAIT)}
              className="px-3.5 py-2 min-h-[40px] rounded-full border border-[#B76E79]/40 bg-white text-xs font-medium text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
            >
              Sehrish&apos;s Portrait
            </button>
          </div>

          {/* Interactive 4:3 Crop/Zoom/Reposition Stage OR Preview */}
          {previewDataUrl ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#A20D32]">
                  Preview Before Saving
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewDataUrl(null)}
                  className="text-xs font-medium text-[#650018] underline cursor-pointer"
                >
                  Back to Crop &amp; Adjust
                </button>
              </div>
              <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border-2 border-[#E8C99B] shadow-md bg-[#2D0912]">
                <img
                  src={previewDataUrl}
                  alt="Cropped preview for Our Beginning"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#2D0912]/70">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#650018]">
                  <Move className="w-3.5 h-3.5" />
                  Drag image to reposition inside 4:3 frame
                </span>
                <span className="tabular-nums font-medium">
                  Zoom: {zoom.toFixed(2)}x
                </span>
              </div>

              <div
                ref={stageRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#2D0912] border border-[#B76E79]/45 touch-none select-none cursor-grab active:cursor-grabbing"
              >
                <img
                  src={workingSrc}
                  alt="Adjust framing for Our Beginning"
                  draggable={false}
                  style={{
                    transform: `translate3d(${offsetX}%, ${offsetY}%, 0) scale(${zoom})`,
                  }}
                  className="w-full h-full object-cover pointer-events-none transition-transform duration-75"
                />
                {/* Subtle rule-of-thirds crop guide */}
                <div
                  className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
                  aria-hidden="true"
                >
                  <div className="border-r border-b border-white/15" />
                  <div className="border-r border-b border-white/15" />
                  <div className="border-b border-white/15" />
                  <div className="border-r border-b border-white/15" />
                  <div className="border-r border-b border-white/15" />
                  <div className="border-b border-white/15" />
                  <div className="border-r border-white/15" />
                  <div className="border-r border-white/15" />
                  <div />
                </div>
              </div>

              {/* Zoom & Reset Controls */}
              <div className="flex flex-wrap items-center gap-3 bg-white rounded-2xl p-3.5 border border-[#B76E79]/25">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                  aria-label="Zoom out"
                  className="min-w-[40px] min-h-[40px] rounded-full border border-[#B76E79]/35 flex items-center justify-center text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  aria-label="Zoom level"
                  className="flex-1 accent-[#A20D32] cursor-pointer"
                />

                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
                  aria-label="Zoom in"
                  className="min-w-[40px] min-h-[40px] rounded-full border border-[#B76E79]/35 flex items-center justify-center text-[#650018] hover:bg-[#650018]/5 cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setOffsetX(0);
                    setOffsetY(0);
                  }}
                  className="px-3 py-2 min-h-[40px] rounded-full text-xs font-medium text-[#650018] hover:bg-[#650018]/8 cursor-pointer"
                >
                  Reset Frame
                </button>

                <button
                  type="button"
                  onClick={() => void handleGeneratePreview()}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#F7ECE6] text-[#650018] text-xs font-semibold hover:bg-[#E8C99B]/45 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#B76E79]/25 flex flex-wrap items-center justify-between gap-3">
          {hasCustomPhoto || workingSrc !== originalPhotoUrl ? (
            <button
              type="button"
              onClick={() => void handleRestore()}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full border border-[#A20D32]/35 text-[#A20D32] text-xs sm:text-sm font-medium hover:bg-[#A20D32]/8 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore Original Photo</span>
            </button>
          ) : (
            <span className="text-xs text-[#2D0912]/55">
              Saved locally in your browser
            </span>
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
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-full bg-[#650018] text-[#FFF8F3] text-xs sm:text-sm font-semibold hover:bg-[#A20D32] disabled:opacity-50 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{isProcessing ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
