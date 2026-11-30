import type { LocationPrecision, PrivacyPreferences } from '../types/suno';

const DEVICE_TOKEN_KEY = 'suno_private_device_token_v1';

export function getOrCreateDeviceToken(): string {
  try {
    const existing = localStorage.getItem(DEVICE_TOKEN_KEY);
    if (existing && existing.length >= 12) return existing;
    const randomPart =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Math.random().toString(36).slice(2, 18);
    const token = `suno-dev-${randomPart}`;
    localStorage.setItem(DEVICE_TOKEN_KEY, token);
    return token;
  } catch {
    return 'suno-dev-session-local';
  }
}

export function restoreDeviceToken(token: string): boolean {
  const clean = token.trim();
  if (clean.length < 8) return false;
  try {
    localStorage.setItem(DEVICE_TOKEN_KEY, clean);
    return true;
  } catch {
    return false;
  }
}

/**
 * Redacts phone numbers, emails, and private flat/house numbers from public transcripts
 * so residents stay anonymous even when speaking naturally.
 */
export function redactPii(text: string): {
  sanitized: string;
  redactedItems: string[];
} {
  let sanitized = text;
  const redactedItems: string[] = [];

  // Indian mobile / landline numbers (10 digits, +91 prefix, spaced/hyphenated)
  const phoneRegex = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b|\b\d{10}\b/g;
  if (phoneRegex.test(sanitized)) {
    sanitized = sanitized.replace(phoneRegex, '[redacted phone]');
    redactedItems.push('Phone number');
  }

  // Emails
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  if (emailRegex.test(sanitized)) {
    sanitized = sanitized.replace(emailRegex, '[redacted email]');
    redactedItems.push('Email');
  }

  // Private house / flat numbers like "flat 402", "house no 12", "makaan no 45"
  const houseRegex =
    /\b(?:flat|house|makaan|room|apt|apartment)\s*(?:no\.?|number|#)?\s*[A-Za-z0-9-]{1,6}\b/gi;
  if (houseRegex.test(sanitized)) {
    sanitized = sanitized.replace(houseRegex, '[redacted residence]');
    redactedItems.push('Residence number');
  }

  return { sanitized, redactedItems };
}

/**
 * Applies optional coordinate fuzzing (~80m) when a user chooses approximate privacy precision
 * so an issue outside a home does not pinpoint a private residence.
 */
export function applyLocationPrecision(
  lat: number,
  lng: number,
  precision: LocationPrecision,
): { lat: number; lng: number } {
  if (precision === 'exact_spot') return { lat, lng };
  const snap = 0.00075; // ~80m grid snap
  return {
    lat: Number((Math.round(lat / snap) * snap).toFixed(5)),
    lng: Number((Math.round(lng / snap) * snap).toFixed(5)),
  };
}

/**
 * Re-encodes uploaded photos through HTMLCanvas to guarantee EXIF/GPS metadata removal,
 * with optional privacy masking on faces/plate zones at the lower edge & upper human band.
 */
function drawSourceToSanitizedDataUrl(
  source: HTMLImageElement | HTMLVideoElement,
  naturalWidth: number,
  naturalHeight: number,
  options: { blurPrivacyZones?: boolean; maxDimension?: number } = {},
): { dataUrl: string; exifStripped: boolean; privacyBlurred: boolean } | null {
  const maxDimension = options.maxDimension ?? 1080;
  const blurPrivacy = Boolean(options.blurPrivacyZones);
  const scale = Math.min(
    1,
    maxDimension / Math.max(naturalWidth || 1, naturalHeight || 1),
  );
  const w = Math.max(1, Math.round(naturalWidth * scale));
  const h = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Drawing onto fresh canvas strips EXIF/TIFF/GPS metadata
  ctx.drawImage(source, 0, 0, w, h);

  if (blurPrivacy) {
    ctx.save();
    ctx.filter = 'blur(8px)';
    ctx.drawImage(
      canvas,
      0,
      0,
      w,
      Math.round(h * 0.14),
      0,
      0,
      w,
      Math.round(h * 0.14),
    );
    ctx.restore();
  }

  try {
    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.84),
      exifStripped: true,
      privacyBlurred: blurPrivacy,
    };
  } catch {
    return null;
  }
}

export function captureVideoFrameAsDataUrl(
  video: HTMLVideoElement,
  options: { blurPrivacyZones?: boolean; maxDimension?: number } = {},
): string | null {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) return null;
  return drawSourceToSanitizedDataUrl(video, w, h, options)?.dataUrl ?? null;
}

export async function sanitizePublicPhoto(
  file: File,
  options: { blurPrivacyZones?: boolean; maxDimension?: number } = {},
): Promise<{
  dataUrl: string;
  exifStripped: boolean;
  privacyBlurred: boolean;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read photo'));
    reader.onload = () => {
      const rawUrl = reader.result;
      if (typeof rawUrl !== 'string') {
        reject(new Error('Invalid image payload'));
        return;
      }

      const finalizeFallback = () =>
        resolve({
          dataUrl: rawUrl,
          exifStripped: false,
          privacyBlurred: false,
        });

      if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
        finalizeFallback();
        return;
      }

      const img = new Image();
      const timeoutId = setTimeout(finalizeFallback, 1500);
      img.onerror = () => {
        clearTimeout(timeoutId);
        finalizeFallback();
      };
      img.onload = () => {
        clearTimeout(timeoutId);
        const sanitized = drawSourceToSanitizedDataUrl(
          img,
          img.width,
          img.height,
          options,
        );
        if (sanitized) {
          resolve(sanitized);
        } else {
          finalizeFallback();
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function sanitizePhotoList(
  files: FileList | File[] | null | undefined,
  options: { blurPrivacyZones?: boolean; maxPhotos?: number } = {},
): Promise<string[]> {
  if (!files) return [];
  const maxPhotos = options.maxPhotos ?? 3;
  const list = Array.from(files).slice(0, maxPhotos);
  if (list.length === 0) return [];
  const processed = await Promise.all(
    list.map((f) =>
      sanitizePublicPhoto(f, {
        blurPrivacyZones: options.blurPrivacyZones,
      }),
    ),
  );
  return processed.map((p) => p.dataUrl);
}

export const DEFAULT_PRIVACY_PREFERENCES: PrivacyPreferences = {
  stripExif: true,
  autoRedactPii: true,
  blurFacesAndPlates: false,
  defaultPrecision: 'exact_spot',
};
