import { AnniversaryState, AudioMetadata } from '../types/anniversary';

const DB_NAME = 'adil_sehrish_anniversary_db';
const DB_VERSION = 1;
const PHOTO_STORE = 'photos';
const AUDIO_STORE = 'audio';
const STATE_STORAGE_KEY = 'adil_sehrish_anniversary_state_v1';
const AUDIO_META_KEY = 'adil_sehrish_audio_meta_v1';

interface StoredPhotoRecord {
  key: string;
  dataUrl: string;
  updatedAt: number;
}

interface StoredAudioRecord {
  key: string;
  blob: Blob;
  name: string;
  mimeType: string;
  updatedAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) {
        db.createObjectStore(PHOTO_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        db.createObjectStore(AUDIO_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Unable to open local photo database.'));
  });
}

/**
 * Optimizes an uploaded image file for mobile & desktop performance:
 * - Validates image MIME type
 * - Resizes to max 1600px on longest side using HTML5 Canvas
 * - Compresses to JPEG (0.85 quality) for fast IndexedDB storage & Android rendering
 */
export function compressImageFile(file: File, maxDimension = 1600, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));

    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Unexpected image read result.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode this image. Please try JPG or PNG.'));
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }

          ctx.fillStyle = '#FFF8F3';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          const optimized = canvas.toDataURL('image/jpeg', quality);
          resolve(optimized);
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };

    reader.readAsDataURL(file);
  });
}

export async function savePhotoToDB(key: string, dataUrl: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE, 'readwrite');
    const store = tx.objectStore(PHOTO_STORE);
    const record: StoredPhotoRecord = {
      key,
      dataUrl,
      updatedAt: Date.now(),
    };
    store.put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save photo in browser storage.'));
    };
  });
}

export async function loadAllPhotosFromDB(): Promise<Record<string, string>> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const store = tx.objectStore(PHOTO_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const records = (req.result as StoredPhotoRecord[]) || [];
        const map: Record<string, string> = {};
        for (const rec of records) {
          if (rec?.key && rec?.dataUrl) {
            map[rec.key] = rec.dataUrl;
          }
        }
        db.close();
        resolve(map);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return {};
  }
}

export async function deletePhotoFromDB(key: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Graceful no-op if DB unavailable
  }
}

export async function clearAllPhotosFromDB(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Graceful no-op
  }
}

export async function saveAudioToDB(file: File): Promise<AudioMetadata> {
  if (!file.type.startsWith('audio/')) {
    throw new Error('Please choose a valid audio file (MP3, M4A, WAV, or OGG).');
  }

  const maxBytes = 25 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('Audio file is larger than 25 MB. Please choose a smaller track.');
  }

  const db = await openDatabase();
  const metadata: AudioMetadata = {
    name: file.name,
    mimeType: file.type,
    updatedAt: Date.now(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    const record: StoredAudioRecord = {
      key: 'custom_song',
      blob: file,
      name: file.name,
      mimeType: file.type,
      updatedAt: metadata.updatedAt,
    };
    tx.objectStore(AUDIO_STORE).put(record);
    tx.oncomplete = () => {
      db.close();
      try {
        window.localStorage.setItem(AUDIO_META_KEY, JSON.stringify(metadata));
      } catch {
        // Ignore storage quota warning for metadata
      }
      resolve(metadata);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Unable to store audio file locally.'));
    };
  });
}

export async function loadAudioFromDB(): Promise<{ url: string; meta: AudioMetadata } | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(AUDIO_STORE, 'readonly');
      const req = tx.objectStore(AUDIO_STORE).get('custom_song');
      req.onsuccess = () => {
        const record = req.result as StoredAudioRecord | undefined;
        db.close();
        if (!record?.blob) {
          resolve(null);
          return;
        }
        const url = URL.createObjectURL(record.blob);
        resolve({
          url,
          meta: {
            name: record.name,
            mimeType: record.mimeType,
            updatedAt: record.updatedAt,
          },
        });
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function deleteAudioFromDB(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(AUDIO_STORE, 'readwrite');
      tx.objectStore(AUDIO_STORE).delete('custom_song');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
    window.localStorage.removeItem(AUDIO_META_KEY);
  } catch {
    // Graceful no-op
  }
}

export function loadStateFromLocalStorage(fallback: AnniversaryState): AnniversaryState {
  try {
    const raw = window.localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AnniversaryState>;
    const rawTimeline =
      Array.isArray(parsed.timeline) && parsed.timeline.length > 0
        ? parsed.timeline
        : fallback.timeline;
    const timeline = rawTimeline.filter(
      (item) => item.id !== 'timeline-3' && item.title !== 'Our Wedding Day'
    );
    return {
      texts: { ...fallback.texts, ...(parsed.texts ?? {}) },
      heroPhotoKey: parsed.heroPhotoKey ?? fallback.heroPhotoKey,
      finalPhotoKey: parsed.finalPhotoKey ?? fallback.finalPhotoKey,
      timeline: timeline.length > 0 ? timeline : fallback.timeline,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : fallback.gallery,
      reasons: Array.isArray(parsed.reasons) && parsed.reasons.length > 0 ? parsed.reasons : fallback.reasons,
      moments: Array.isArray(parsed.moments) ? parsed.moments : fallback.moments,
    };
  } catch {
    return fallback;
  }
}

export function saveStateToLocalStorage(state: AnniversaryState): void {
  try {
    window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore localStorage unavailability
  }
}

export function clearStateFromLocalStorage(): void {
  try {
    window.localStorage.removeItem(STATE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
