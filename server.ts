import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function parseImageDataUrl(
  dataUrl: unknown
): { mimeType: string; data: string } | null {
  if (typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(
    /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i
  );
  if (!match) return null;
  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const data = match[2];
  // Guard max ~12MB base64 per image
  if (data.length > 16 * 1024 * 1024) return null;
  return { mimeType, data };
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '25mb' }));

  // Check whether AI outfit editing is available on the server
  app.get('/api/ai-status', (_req, res) => {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.json({
        available: false,
        provider: 'gemini',
        model: 'gemini-3.1-flash-lite-image',
        message:
          'AI Outfit Editing is currently unavailable because no paid Gemini API key is configured on the server.',
      });
      return;
    }

    res.json({
      available: true,
      provider: 'gemini',
      model: 'gemini-3.1-flash-lite-image',
      message: 'AI Outfit Editing service is connected and ready.',
    });
  });

  // Server-side AI Outfit Editing endpoint
  app.post('/api/outfit-edit', async (req, res) => {
    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(503).json({
        code: 'AI_UNAVAILABLE',
        error:
          'AI Outfit Editing is currently unavailable because no paid Gemini API key is configured. Please connect a paid API key in Settings > Secrets.',
      });
      return;
    }

    try {
      const {
        coupleImageDataUrl,
        adilOutfit,
        sehrishOutfit,
        adilCustomText,
        sehrishCustomText,
        adilRefDataUrl,
        sehrishRefDataUrl,
        adilIdentityDataUrl,
        sehrishIdentityDataUrl,
      } = req.body ?? {};

      const baseImage = parseImageDataUrl(coupleImageDataUrl);
      if (!baseImage) {
        res.status(400).json({
          code: 'INVALID_IMAGE',
          error: 'Please provide a valid JPG, PNG, or WebP couple photograph.',
        });
        return;
      }

      const adilSelection =
        adilOutfit === 'Custom Outfit'
          ? String(adilCustomText || '').trim()
          : String(adilOutfit || 'Keep Current').trim();

      const sehrishSelection =
        sehrishOutfit === 'Custom Outfit'
          ? String(sehrishCustomText || '').trim()
          : String(sehrishOutfit || 'Keep Current').trim();

      const changeAdil = adilSelection !== '' && adilSelection !== 'Keep Current';
      const changeSehrish =
        sehrishSelection !== '' && sehrishSelection !== 'Keep Current';

      const adilRef = parseImageDataUrl(adilRefDataUrl);
      const sehrishRef = parseImageDataUrl(sehrishRefDataUrl);
      const adilIdentity = parseImageDataUrl(adilIdentityDataUrl);
      const sehrishIdentity = parseImageDataUrl(sehrishIdentityDataUrl);

      if (!changeAdil && !changeSehrish && !adilRef && !sehrishRef) {
        res.status(400).json({
          code: 'NO_OUTFIT_SELECTED',
          error:
            'Please select a new outfit or upload a clothing reference photo for Adil or Sehrish.',
        });
        return;
      }

      const parts: Array<
        { inlineData: { mimeType: string; data: string } } | { text: string }
      > = [
        {
          inlineData: {
            mimeType: baseImage.mimeType,
            data: baseImage.data,
          },
        },
      ];

      const instructions: string[] = [
        'Edit ONLY the clothing in the first image (the main couple photograph).',
        'CRITICAL IDENTITY & PRESERVATION RULES:',
        '1. Preserve both people’s exact original faces, facial features, expressions, hairstyles, and identities without alteration.',
        '2. Preserve natural skin tones, hands, poses, and exact body proportions.',
        '3. Keep the original garden background, trees, roses, lighting, shadows, and composition completely unchanged.',
        '4. Maintain realistic fabric folds, embroidery details, and natural outdoor golden-hour lighting on the new outfits.',
      ];

      if (adilIdentity) {
        parts.push({
          inlineData: { mimeType: adilIdentity.mimeType, data: adilIdentity.data },
        });
        instructions.push(
          'Use the newly attached portrait of Adil strictly to help keep his facial identity accurate.'
        );
      }

      if (sehrishIdentity) {
        parts.push({
          inlineData: {
            mimeType: sehrishIdentity.mimeType,
            data: sehrishIdentity.data,
          },
        });
        instructions.push(
          'Use the newly attached portrait of Sehrish strictly to help keep her facial identity accurate.'
        );
      }

      if (changeAdil || adilRef) {
        if (adilRef) {
          parts.push({
            inlineData: { mimeType: adilRef.mimeType, data: adilRef.data },
          });
        }
        instructions.push(
          `For Adil (the groom/man): change ONLY his outfit to ${
            adilSelection || 'the outfit shown in the attached reference garment photo'
          }${
            adilRef
              ? ', matching the style, color, and fabric of his uploaded clothing reference photograph'
              : ''
          }.`
        );
      } else {
        instructions.push('Keep Adil’s current clothing completely unchanged.');
      }

      if (changeSehrish || sehrishRef) {
        if (sehrishRef) {
          parts.push({
            inlineData: { mimeType: sehrishRef.mimeType, data: sehrishRef.data },
          });
        }
        instructions.push(
          `For Sehrish (the bride/woman): change ONLY her outfit to ${
            sehrishSelection || 'the outfit shown in the attached reference garment photo'
          }${
            sehrishRef
              ? ', matching the style, color, embroidery, and drape of her uploaded clothing reference photograph'
              : ''
          }.`
        );
      } else {
        instructions.push('Keep Sehrish’s current clothing completely unchanged.');
      }

      parts.push({ text: instructions.join('\n') });

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: { parts },
      });

      let editedImageDataUrl: string | null = null;
      let textNote = '';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? 'image/png';
          editedImageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          textNote += part.text;
        }
      }

      if (!editedImageDataUrl) {
        res.status(502).json({
          code: 'NO_IMAGE_RETURNED',
          error:
            textNote.trim() ||
            'The AI service did not return an edited photograph. Please try again with a clearer photo or selection.',
        });
        return;
      }

      res.json({
        imageDataUrl: editedImageDataUrl,
        note: textNote.trim() || undefined,
      });
    } catch (err: unknown) {
      const rawMessage =
        err instanceof Error ? err.message : 'AI outfit editing request failed.';
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;

      if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
        res.status(403).json({
          code: 'API_KEY_ERROR',
          error:
            'AI Outfit Editing requires a valid paid API key in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          code: 'QUOTA_EXCEEDED',
          error:
            'AI image editing quota has been reached or requires a billing-enabled API key in Settings > Secrets.',
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        code: 'UPSTREAM_ERROR',
        error: rawMessage,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Anniversary server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
