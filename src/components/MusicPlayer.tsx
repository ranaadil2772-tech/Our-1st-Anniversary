import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, Trash2, Upload, Volume2, VolumeX } from 'lucide-react';
import { AudioMetadata } from '../types/anniversary';
import { RomanticMusicBox } from '../utils/musicBoxAudio';

interface MusicPlayerProps {
  customAudioUrl: string | null;
  customAudioMeta: AudioMetadata | null;
  onUploadAudio: (file: File) => Promise<void>;
  onRemoveCustomAudio: () => Promise<void>;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  customAudioUrl,
  customAudioMeta,
  onUploadAudio,
  onRemoveCustomAudio,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const musicBoxRef = useRef<RomanticMusicBox | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    musicBoxRef.current = new RomanticMusicBox();
    return () => {
      musicBoxRef.current?.stop();
    };
  }, []);

  // Keep volume synced
  useEffect(() => {
    const effectiveVolume = muted ? 0 : volume;
    if (audioElRef.current) {
      audioElRef.current.volume = effectiveVolume;
    }
    musicBoxRef.current?.setVolume(effectiveVolume);
  }, [volume, muted]);

  // Pause cleanly if audio source changes
  useEffect(() => {
    setIsPlaying(false);
    musicBoxRef.current?.stop();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
  }, [customAudioUrl]);

  const togglePlay = async () => {
    if (isPlaying) {
      if (customAudioUrl && audioElRef.current) {
        audioElRef.current.pause();
      } else {
        musicBoxRef.current?.stop();
      }
      setIsPlaying(false);
      return;
    }

    // Play ONLY on explicit user interaction
    if (customAudioUrl && audioElRef.current) {
      try {
        audioElRef.current.volume = muted ? 0 : volume;
        await audioElRef.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      musicBoxRef.current?.setVolume(muted ? 0 : volume);
      musicBoxRef.current?.start();
      setIsPlaying(true);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onUploadAudio(file);
    }
    e.target.value = '';
  };

  const trackLabel = customAudioMeta?.name
    ? customAudioMeta.name.replace(/\.[^/.]+$/, '')
    : 'Anniversary Music Box';

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-2 pb-safe">
      {customAudioUrl && (
        <audio
          ref={audioElRef}
          src={customAudioUrl}
          loop
          preload="metadata"
          onEnded={() => setIsPlaying(false)}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Expandable Audio Panel */}
      {expanded && (
        <div className="w-72 rounded-2xl bg-[#2D0912]/95 backdrop-blur-md text-[#FFF8F3] border border-[#E8C99B]/40 shadow-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[#E8C99B]">
                {customAudioUrl ? 'Your Uploaded Song' : 'Built-In Melody'}
              </p>
              <p className="text-sm font-medium truncate">{trackLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="min-w-[40px] min-h-[40px] rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              {muted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-[#E8C99B]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#E8C99B]" />
              )}
            </button>
          </div>

          {/* Volume Slider */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#FFF8F3]/70">Vol</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                setMuted(false);
                setVolume(Number(e.target.value));
              }}
              aria-label="Music volume"
              className="w-full accent-[#E8C99B] cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-full bg-[#E8C99B] text-[#650018] text-xs font-semibold hover:bg-[#FFF8F3] cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{customAudioUrl ? 'Change Song' : 'Upload Song'}</span>
            </button>

            {customAudioUrl && (
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  void onRemoveCustomAudio();
                }}
                aria-label="Remove uploaded song"
                className="min-w-[40px] min-h-[40px] rounded-full border border-[#E8C99B]/35 text-[#E8C99B] hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Floating Trigger Bar */}
      <div className="flex items-center gap-1 rounded-full bg-[#650018]/95 backdrop-blur-md text-[#FFF8F3] border border-[#E8C99B]/45 shadow-xl p-1">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause anniversary music' : 'Play anniversary music'}
          className="min-w-[42px] min-h-[42px] rounded-full bg-[#E8C99B] text-[#650018] flex items-center justify-center hover:bg-[#FFF8F3] transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label="Music player controls"
          className="px-3 py-2 min-h-[42px] flex items-center gap-2 text-xs font-medium text-[#FFF8F3] hover:text-[#E8C99B] transition-colors cursor-pointer max-w-[165px]"
        >
          <Music className="w-3.5 h-3.5 text-[#E8C99B] shrink-0" />
          <span className="truncate">{trackLabel}</span>
        </button>
      </div>
    </div>
  );
};
