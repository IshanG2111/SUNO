import { DEMO_NEIGHBOURHOOD_REPORTS } from '../data/demoReports';
import { DEFAULT_PRIVACY_PREFERENCES } from './privacy';
import type {
  AccessibilityPreferences,
  CivicReport,
  DraftReport,
  PrivacyPreferences,
  ReportStatus,
  UiLanguageCode,
} from '../types/suno';

const STORAGE_KEY_REPORTS = 'suno_civic_reports_v3';
const STORAGE_KEY_DRAFTS = 'suno_draft_reports_v1';
const STORAGE_KEY_LANG = 'suno_ui_language_code_v2';
const STORAGE_KEY_LANG_CHOSEN = 'suno_language_chosen_v1';
const STORAGE_KEY_THEME = 'suno_theme_v2';
const STORAGE_KEY_PRIVACY = 'suno_privacy_prefs_v1';
const STORAGE_KEY_A11Y = 'suno_a11y_prefs_v1';

const VALID_LANGS: UiLanguageCode[] = [
  'en',
  'hi',
  'bn',
  'mr',
  'ta',
  'te',
  'kn',
  'gu',
  'ml',
  'pa',
  'or',
];

export function hasChosenInitialLanguage(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY_LANG_CHOSEN) === 'true';
  } catch {
    return false;
  }
}

export function markInitialLanguageChosen(): void {
  try {
    localStorage.setItem(STORAGE_KEY_LANG_CHOSEN, 'true');
  } catch {
    // ignore
  }
}

export function loadUiLanguageCode(): UiLanguageCode {
  try {
    const val = localStorage.getItem(STORAGE_KEY_LANG) as UiLanguageCode | null;
    if (val && VALID_LANGS.includes(val)) return val;
    return 'en';
  } catch {
    return 'en';
  }
}

export function saveUiLanguageCode(code: UiLanguageCode): void {
  try {
    localStorage.setItem(STORAGE_KEY_LANG, code);
  } catch {
    // ignore
  }
}

export function loadReports(): CivicReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REPORTS);
    if (!raw) {
      localStorage.setItem(
        STORAGE_KEY_REPORTS,
        JSON.stringify(DEMO_NEIGHBOURHOOD_REPORTS),
      );
      return DEMO_NEIGHBOURHOOD_REPORTS;
    }
    const parsed = JSON.parse(raw) as CivicReport[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEMO_NEIGHBOURHOOD_REPORTS;
    }
    return parsed;
  } catch {
    return DEMO_NEIGHBOURHOOD_REPORTS;
  }
}

export function saveReports(reports: CivicReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(reports));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function resetDemoReports(): CivicReport[] {
  saveReports(DEMO_NEIGHBOURHOOD_REPORTS);
  return DEMO_NEIGHBOURHOOD_REPORTS;
}

export function loadDrafts(): DraftReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DRAFTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DraftReport[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDrafts(drafts: DraftReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_DRAFTS, JSON.stringify(drafts));
  } catch {
    // ignore
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'light' || saved === 'dark') return saved;
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(STORAGE_KEY_THEME, theme);
  } catch {
    // ignore
  }
}

export function loadPrivacyPreferences(): PrivacyPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRIVACY);
    if (!raw) return DEFAULT_PRIVACY_PREFERENCES;
    return { ...DEFAULT_PRIVACY_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PRIVACY_PREFERENCES;
  }
}

export function savePrivacyPreferences(prefs: PrivacyPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY_PRIVACY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadAccessibilityPreferences(): AccessibilityPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_A11Y);
    if (!raw) return { textScale: 'standard', voiceReadback: true };
    return { textScale: 'standard', voiceReadback: true, ...JSON.parse(raw) };
  } catch {
    return { textScale: 'standard', voiceReadback: true };
  }
}

export function saveAccessibilityPreferences(
  prefs: AccessibilityPreferences,
): void {
  try {
    localStorage.setItem(STORAGE_KEY_A11Y, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function generateReportId(): string {
  const num = 5000 + Math.floor(Math.random() * 4900);
  return `SUNO-${num}`;
}

export function generateClientRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatExactTimestamp(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function getNextHonestDemoStep(current: ReportStatus): {
  status: ReportStatus;
  label: string;
  note: string;
} | null {
  switch (current) {
    case 'added_to_suno':
      return {
        status: 'community_confirmed',
        label: 'Shared with the community',
        note: 'Simulated demo step: neighbouring residents corroborated this issue.',
      };
    case 'community_confirmed':
      return {
        status: 'ready_to_submit',
        label: 'Ready to submit externally',
        note: 'Simulated demo step: collective evidence packet compiled for ward routing.',
      };
    case 'ready_to_submit':
      return {
        status: 'submitted_to_authority',
        label: 'Submitted to external authority',
        note: 'Simulated demo step: official portal ticket logged (demo simulation only).',
      };
    case 'submitted_to_authority':
      return {
        status: 'in_progress',
        label: 'Work in progress',
        note: 'Simulated demo step: resident photographed crew inspecting the site.',
      };
    case 'in_progress':
      return {
        status: 'resolution_verified',
        label: 'Resolution evidence confirmed',
        note: 'Simulated demo step: after-repair photo verified by community.',
      };
    case 'resolution_verified':
      return null;
  }
}
