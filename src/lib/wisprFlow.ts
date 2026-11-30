import type { VoiceInputPreference } from '../types/suno';

const STORAGE_KEY_VOICE_PREF = 'suno_voice_input_mode_v2';
const STORAGE_KEY_WISPR_API_KEY = 'suno_wispr_api_key_v1';

export function isMobilePhoneDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIpadDesktopMode =
    navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua);
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || isIpadDesktopMode;
}

export function loadVoiceInputPreference(): VoiceInputPreference {
  try {
    const val = localStorage.getItem(STORAGE_KEY_VOICE_PREF);
    if (val === 'wispr_desktop' || val === 'browser_mic') return val;
    // Always auto-start mic + speech when pressing Report unless the user explicitly switches to hotkey-only mode
    return 'browser_mic';
  } catch {
    return 'browser_mic';
  }
}

export function saveVoiceInputPreference(pref: VoiceInputPreference): void {
  try {
    localStorage.setItem(STORAGE_KEY_VOICE_PREF, pref);
  } catch {
    // ignore
  }
}

export function loadOptionalWisprKey(): string {
  try {
    return localStorage.getItem(STORAGE_KEY_WISPR_API_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveOptionalWisprKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (!trimmed) localStorage.removeItem(STORAGE_KEY_WISPR_API_KEY);
    else localStorage.setItem(STORAGE_KEY_WISPR_API_KEY, trimmed);
  } catch {
    // ignore
  }
}

function mapLocaleToIso639(speechLocale: string): string[] {
  const short = speechLocale.split('-')[0]?.toLowerCase();
  if (!short) return ['hi', 'en'];
  if (short === 'hi') return ['hi', 'en'];
  return [short, 'en'];
}

export async function transcribeWithWisprApi(
  wavBase64: string,
  speechLocale: string,
): Promise<{
  ok: boolean;
  text?: string;
  detectedLanguage?: string;
  error?: string;
}> {
  const key = loadOptionalWisprKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch('/api/transcribe/wispr', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { 'X-Wispr-Api-Key': key } : {}),
      },
      body: JSON.stringify({
        audioBase64: wavBase64,
        languages: mapLocaleToIso639(speechLocale),
      }),
      signal: controller.signal,
    });
    const data = (await res.json()) as {
      text?: string;
      detected_language?: string;
      detail?: string;
    };
    if (!res.ok) {
      return {
        ok: false,
        error: data.detail || `Wispr Flow API error (${res.status})`,
      };
    }
    return {
      ok: Boolean(data.text?.trim()),
      text: data.text?.trim(),
      detectedLanguage: data.detected_language,
    };
  } catch {
    return {
      ok: false,
      error: 'Could not reach SUNO backend for Wispr Flow API transcription.',
    };
  } finally {
    clearTimeout(timer);
  }
}
