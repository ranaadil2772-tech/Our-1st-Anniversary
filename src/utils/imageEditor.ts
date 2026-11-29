export const ATTACHED_SEHRISH_PORTRAIT =
  './assets/aistudio/WhatsApp_Image_2026-11-29_at_5.34.50_PM_0657dcb2.jpeg';
export const ATTACHED_ADIL_PORTRAIT =
  './assets/aistudio/WhatsApp_Image_2026-11-29_at_5.34.50_PM__1__55378c01.jpeg';

/**
 * Loads any image URL (local asset, blob URL, or data URL) and converts it
 * into a clean compressed JPEG Data URL suitable for Canvas editing or API upload.
 */
export function urlToDataUrl(src: string, maxDimension = 1600, quality = 0.88): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => reject(new Error('Could not load the selected image.'));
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
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.fillStyle = '#FFF8F3';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to process image.'));
      }
    };
    img.src = src;
  });
}

/**
 * Renders a 4:3 cropped, zoomed, and repositioned image onto an HTML5 Canvas.
 * offsetX and offsetY are percentage shifts relative to the viewport (-50 to +50).
 */
export function renderCroppedImageToDataUrl(
  src: string,
  zoom: number,
  offsetXPercent: number,
  offsetYPercent: number,
  outputWidth = 1200,
  outputHeight = 900,
  quality = 0.9
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => reject(new Error('Could not decode image for cropping.'));
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = outputWidth;
        canvas.height = outputHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas rendering is unavailable on this browser.'));
          return;
        }

        ctx.fillStyle = '#2D0912';
        ctx.fillRect(0, 0, outputWidth, outputHeight);

        const imgAspect = img.naturalWidth / img.naturalHeight;
        const frameAspect = outputWidth / outputHeight;

        let baseWidth: number;
        let baseHeight: number;
        if (imgAspect > frameAspect) {
          baseHeight = outputHeight;
          baseWidth = baseHeight * imgAspect;
        } else {
          baseWidth = outputWidth;
          baseHeight = baseWidth / imgAspect;
        }

        const drawWidth = baseWidth * zoom;
        const drawHeight = baseHeight * zoom;

        const panX = (offsetXPercent / 100) * outputWidth;
        const panY = (offsetYPercent / 100) * outputHeight;

        const drawX = (outputWidth - drawWidth) / 2 + panX;
        const drawY = (outputHeight - drawHeight) / 2 + panY;

        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Failed to crop image.'));
      }
    };
    img.src = src;
  });
}
