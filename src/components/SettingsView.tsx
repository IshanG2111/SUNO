import { useState } from 'react';
import {
  ArrowCounterClockwiseIcon,
  BookOpenIcon,
  KeyIcon,
  LockSimpleIcon,
  MoonIcon,
  SpeakerHighIcon,
  SunIcon,
  TextAaIcon,
  TranslateIcon,
  WifiSlashIcon,
} from '@phosphor-icons/react';
import { loadOptionalGeminiKey, saveOptionalGeminiKey } from '../lib/geminiEnhancer';
import { getOrCreateDeviceToken, restoreDeviceToken } from '../lib/privacy';
import { SUPPORTED_LANGUAGES, getUiText } from '../lib/translations';
import {
  loadOptionalWisprKey,
  loadVoiceInputPreference,
  saveOptionalWisprKey,
  saveVoiceInputPreference,
} from '../lib/wisprFlow';
import type {
  AccessibilityPreferences,
  PrivacyPreferences,
  UiLanguageCode,
  VoiceInputPreference,
} from '../types/suno';

interface SettingsViewProps {
  uiLang: UiLanguageCode;
  onChangeUiLang: (code: UiLanguageCode) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  privacyPrefs: PrivacyPreferences;
  onChangePrivacyPrefs: (next: PrivacyPreferences) => void;
  a11yPrefs: AccessibilityPreferences;
  onChangeA11yPrefs: (next: AccessibilityPreferences) => void;
  simulatedOffline: boolean;
  onToggleSimulatedOffline: () => void;
  pendingSyncCount: number;
  onSyncPending: () => void;
  onOpenWelcome: () => void;
  onOpenTutorial: () => void;
  onResetDemoData: () => void;
  onNotify: (msg: string) => void;
}

export function SettingsView({
  uiLang,
  onChangeUiLang,
  darkMode,
  onToggleDarkMode,
  privacyPrefs,
  onChangePrivacyPrefs,
  a11yPrefs,
  onChangeA11yPrefs,
  simulatedOffline,
  onToggleSimulatedOffline,
  pendingSyncCount,
  onSyncPending,
  onOpenWelcome,
  onOpenTutorial,
  onResetDemoData,
  onNotify,
}: SettingsViewProps) {
  const [geminiKey, setGeminiKey] = useState(() => loadOptionalGeminiKey());
  const [wisprKey, setWisprKey] = useState(() => loadOptionalWisprKey());
  const [voiceModePref, setVoiceModePref] = useState<VoiceInputPreference>(() =>
    loadVoiceInputPreference(),
  );
  const [tokenInput, setTokenInput] = useState(() => getOrCreateDeviceToken());
  const copy = getUiText(uiLang);

  return (
    <div className="space-y-4">
      {/* Crisp Open Page Heading */}
      <div className="px-1 pt-1">
        <h2 className="font-[var(--font-display)] text-xl font-bold tracking-tight text-[var(--suno-ink)]">
          {copy.navSettings}
        </h2>
        <p className="mt-0.5 text-xs text-[var(--suno-ink-muted)]">
          {copy.settingsSub}
        </p>
      </div>

      {/* Language Selection (All 11 Languages) */}
      <section className="rounded-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-5 shadow-[0_2px_12px_rgba(31,38,33,0.04)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--suno-ink)]">
          <TranslateIcon size={18} weight="bold" className="text-[#DF5F16]" />
          <span>{copy.interfaceLanguageTitle}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = uiLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeUiLang(lang.code)}
                className={`min-h-[44px] rounded-[12px] border px-3 py-1.5 text-left text-xs font-medium transition ${
                  active
                    ? 'border-[#DF5F16] bg-[var(--suno-accent-soft)] font-semibold text-[var(--suno-ink)]'
                    : 'border-[var(--suno-border)] bg-[var(--suno-canvas)] text-[var(--suno-ink)]'
                }`}
              >
                <span className="block">{lang.nativeLabel}</span>
                {lang.nativeLabel !== lang.englishName && (
                  <span className="text-[10px] text-[var(--suno-ink-muted)]">
                    {lang.englishName}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Voice & Accessibility */}
      <section className="space-y-3.5 rounded-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-5 shadow-[0_2px_12px_rgba(31,38,33,0.04)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <SpeakerHighIcon size={20} weight="duotone" className="text-[#DF5F16]" />
            <div>
              <p className="text-sm font-semibold text-[var(--suno-ink)]">
                {copy.voiceReadbackTitle}
              </p>
              <p className="text-xs text-[var(--suno-ink-muted)]">
                {copy.voiceReadbackSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={a11yPrefs.voiceReadback}
            onClick={() =>
              onChangeA11yPrefs({
                ...a11yPrefs,
                voiceReadback: !a11yPrefs.voiceReadback,
              })
            }
            className={`min-h-[38px] rounded-[12px] px-4 text-xs font-semibold ${
              a11yPrefs.voiceReadback
                ? 'bg-[#DF5F16] text-white'
                : 'bg-[var(--suno-surface-muted)] text-[var(--suno-ink-muted)]'
            }`}
          >
            {a11yPrefs.voiceReadback ? copy.onLabel : copy.offLabel}
          </button>
        </div>

        <div className="border-t border-[var(--suno-border)] pt-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--suno-ink)]">
            <TextAaIcon size={16} weight="bold" className="text-[#DF5F16]" />
            <span>{copy.textSizeTitle}</span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(['standard', 'large', 'xl'] as const).map((scale) => (
              <button
                key={scale}
                type="button"
                onClick={() =>
                  onChangeA11yPrefs({ ...a11yPrefs, textScale: scale })
                }
                className={`min-h-[42px] rounded-[12px] border text-xs font-semibold transition ${
                  a11yPrefs.textScale === scale
                    ? 'border-[#22763F] bg-[#22763F] text-white dark:border-[#2E8B4A] dark:bg-[#2E8B4A]'
                    : 'border-[var(--suno-border)] bg-[var(--suno-canvas)] text-[var(--suno-ink)]'
                }`}
              >
                {scale === 'xl'
                  ? copy.textXl
                  : scale === 'large'
                    ? copy.textLarge
                    : copy.textStandard}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--suno-border)] pt-3">
          <div className="flex items-center gap-2.5">
            {darkMode ? (
              <MoonIcon size={20} weight="duotone" className="text-[#DF5F16]" />
            ) : (
              <SunIcon size={20} weight="duotone" className="text-[#DF5F16]" />
            )}
            <span className="text-sm font-semibold text-[var(--suno-ink)]">
              {copy.appearanceTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[38px] rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-4 text-xs font-semibold text-[var(--suno-ink)]"
          >
            {darkMode ? copy.modeDark : copy.modeLight}
          </button>
        </div>
      </section>

      {/* Privacy Safeguards */}
      <section className="space-y-3.5 rounded-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-5 shadow-[0_2px_12px_rgba(31,38,33,0.04)]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--suno-ink)]">
          <LockSimpleIcon size={18} weight="fill" className="text-[#1E6F36]" />
          <span>{copy.privacyDesignTitle}</span>
        </div>

        {(
          [
            {
              key: 'autoRedactPii',
              label: copy.privacyRedactLabel,
            },
            {
              key: 'stripExif',
              label: copy.privacyExifLabel,
            },
            {
              key: 'blurFacesAndPlates',
              label: copy.privacyBlurLabel,
            },
          ] as const
        ).map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--suno-ink)]">{item.label}</span>
            <button
              type="button"
              role="switch"
              aria-checked={privacyPrefs[item.key]}
              onClick={() =>
                onChangePrivacyPrefs({
                  ...privacyPrefs,
                  [item.key]: !privacyPrefs[item.key],
                })
              }
              className={`min-h-[34px] shrink-0 rounded-[12px] px-3 text-xs font-semibold ${
                privacyPrefs[item.key]
                  ? 'bg-[#1E6F36] text-white'
                  : 'bg-[var(--suno-surface-muted)] text-[var(--suno-ink-muted)]'
              }`}
            >
              {privacyPrefs[item.key] ? copy.onLabel : copy.offLabel}
            </button>
          </div>
        ))}

        <div className="border-t border-[var(--suno-border)] pt-3">
          <p className="text-xs font-semibold text-[var(--suno-ink)]">
            Private Reporting Token (for Activity Recovery)
          </p>
          <div className="mt-1.5 flex gap-2">
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              aria-label="Private device token"
              className="min-h-[40px] flex-1 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-3 font-mono text-xs text-[var(--suno-ink)]"
            />
            <button
              type="button"
              onClick={() => {
                if (restoreDeviceToken(tokenInput)) {
                  onNotify('Private token saved');
                }
              }}
              className="min-h-[40px] rounded-[12px] bg-[#1C241E] px-3 text-xs font-semibold text-[#FAF4E8]"
            >
              Save
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[var(--suno-ink-muted)]">
            Public reports always show &ldquo;Anonymous reporter&rdquo;. Anonymous to the public protects neighbourhood privacy without claiming zero server infrastructure logs.
          </p>
        </div>
      </section>

      {/* Tutorial, Welcome Greeting Replay, Offline & Optional Keys */}
      <section className="space-y-3.5 rounded-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-5 shadow-[0_2px_12px_rgba(31,38,33,0.04)]">
        <button
          type="button"
          onClick={onOpenWelcome}
          className="flex min-h-[48px] w-full items-center justify-between rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-4 text-xs font-semibold text-[var(--suno-ink)]"
        >
          <span className="inline-flex items-center gap-2">
            <TranslateIcon size={17} weight="duotone" className="text-[#DF5F16]" />
            <span>Multilingual Welcome Greeting</span>
          </span>
          <span className="text-[var(--suno-accent-text)]">{copy.openLabel}</span>
        </button>

        <button
          type="button"
          onClick={onOpenTutorial}
          className="flex min-h-[48px] w-full items-center justify-between rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-4 text-xs font-semibold text-[var(--suno-ink)]"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpenIcon size={17} weight="duotone" className="text-[#DF5F16]" />
            <span>{copy.tutorialBtn}</span>
          </span>
          <span className="text-[var(--suno-accent-text)]">{copy.openLabel}</span>
        </button>

        <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3">
          <div className="flex items-center gap-2">
            <WifiSlashIcon size={18} weight="bold" className="text-[#D68A18]" />
            <div>
              <p className="text-xs font-semibold text-[var(--suno-ink)]">
                {copy.offlineSimLabel} ({pendingSyncCount})
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {pendingSyncCount > 0 && !simulatedOffline && (
              <button
                type="button"
                onClick={onSyncPending}
                className="min-h-[34px] rounded-[12px] bg-[#1E6F36] px-3 text-xs font-semibold text-white"
              >
                {copy.syncLabel}
              </button>
            )}
            <button
              type="button"
              aria-label="Toggle simulated offline mode"
              onClick={onToggleSimulatedOffline}
              className={`min-h-[34px] rounded-[12px] px-3 text-xs font-semibold ${
                simulatedOffline
                  ? 'bg-[#D68A18] text-white'
                  : 'bg-[var(--suno-surface-muted)] text-[var(--suno-ink)]'
              }`}
            >
              {simulatedOffline ? copy.offlineLabel : copy.onlineLabel}
            </button>
          </div>
        </div>

        <div className="rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--suno-ink)]">
              Voice Input Engine (Wispr Flow)
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(
              [
                { id: 'browser_mic', label: 'Auto Mic + Live Speech' },
                { id: 'wispr_desktop', label: 'Wispr Hotkey Only' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setVoiceModePref(opt.id);
                  saveVoiceInputPreference(opt.id);
                  onNotify(`Voice mode set to ${opt.label}`);
                }}
                className={`min-h-[40px] rounded-[10px] border px-2 text-xs font-semibold transition ${
                  voiceModePref === opt.id
                    ? 'border-[#E06324] bg-[#E06324] text-white'
                    : 'border-[var(--suno-border)] bg-[var(--suno-surface)] text-[var(--suno-ink)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-[var(--suno-ink-muted)]">
            Auto Mic starts live speech + camera together on Report tap (with Wispr API fallback when configured). Switch to Wispr Hotkey Only to dictate exclusively via Ctrl + Win.
          </p>

          <div className="mt-2.5 flex gap-2 border-t border-[var(--suno-border)] pt-2.5">
            <input
              type="password"
              value={wisprKey}
              onChange={(e) => setWisprKey(e.target.value)}
              placeholder="Optional Wispr API key (fl-...)"
              aria-label="Optional Wispr Flow API key"
              className="min-h-[40px] flex-1 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 text-xs text-[var(--suno-ink)]"
            />
            <button
              type="button"
              onClick={() => {
                saveOptionalWisprKey(wisprKey);
                onNotify('Wispr Flow API key saved');
              }}
              className="min-h-[40px] rounded-[12px] bg-[#1C241E] px-3 text-xs font-semibold text-[#FAF4E8]"
            >
              Save
            </button>
          </div>
        </div>

        <div className="rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--suno-ink)]">
            <KeyIcon size={15} weight="bold" className="text-[#DF5F16]" />
            <span>Optional Gemini API Key</span>
          </div>
          <div className="mt-2 flex gap-2">
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIza... (optional)"
              aria-label="Optional Gemini API key"
              className="min-h-[40px] flex-1 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 text-xs text-[var(--suno-ink)]"
            />
            <button
              type="button"
              onClick={() => {
                saveOptionalGeminiKey(geminiKey);
                onNotify('API key preference saved');
              }}
              className="min-h-[40px] rounded-[12px] bg-[#1C241E] px-3 text-xs font-semibold text-[#FAF4E8]"
            >
              Save
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetDemoData();
            onNotify('Neighbourhood demo data reset');
          }}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)] text-xs font-semibold text-[var(--suno-ink)]"
        >
          <ArrowCounterClockwiseIcon size={15} weight="bold" />
          <span>{copy.resetDemoBtn}</span>
        </button>
      </section>

      {/* About SUNO */}
      <footer className="rounded-[20px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-4 text-xs text-[var(--suno-ink-muted)]">
        <p className="font-semibold text-[var(--suno-ink)]">
          SUNO - {copy.tagline}
        </p>
        <p className="mt-1">
          {copy.aboutTagline}
        </p>
      </footer>
    </div>
  );
}
