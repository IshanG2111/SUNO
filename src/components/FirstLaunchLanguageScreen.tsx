import { useEffect, useState } from 'react';
import {
  ArrowClockwiseIcon,
  ArrowRightIcon,
  CaretDownIcon,
  CaretRightIcon,
  CaretUpIcon,
  CheckIcon,
} from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SUPPORTED_LANGUAGES, getUiText } from '../lib/translations';
import type { UiLanguageCode } from '../types/suno';
import { IndianSkylineAccent } from './IndianSkylineAccent';
import { SunoBrandMark } from './SunoBrandMark';

const SCRIPT_BADGES: Record<UiLanguageCode, string> = {
  en: 'Aa',
  hi: 'अ',
  bn: 'বা',
  mr: 'म',
  ta: 'த',
  te: 'తె',
  kn: 'ಕ',
  gu: 'ગુ',
  ml: 'മ',
  pa: 'ਪੰ',
  or: 'ଓ',
};

const PRIMARY_COUNT = 6;

interface FirstLaunchLanguageScreenProps {
  initialLanguage: UiLanguageCode;
  onContinue: (language: UiLanguageCode) => void;
}

export function FirstLaunchLanguageScreen({
  initialLanguage,
  onContinue,
}: FirstLaunchLanguageScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selected, setSelected] = useState<UiLanguageCode>(initialLanguage);
  const [showAll, setShowAll] = useState(
    () =>
      SUPPORTED_LANGUAGES.findIndex((l) => l.code === initialLanguage) >=
      PRIMARY_COUNT,
  );
  const [greetingIndex, setGreetingIndex] = useState(() =>
    Math.max(
      0,
      SUPPORTED_LANGUAGES.findIndex((l) => l.code === initialLanguage),
    ),
  );
  const [userPinnedGreeting, setUserPinnedGreeting] = useState(false);

  const copy = getUiText(selected);

  useEffect(() => {
    if (userPinnedGreeting || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setGreetingIndex((prev) => (prev + 1) % SUPPORTED_LANGUAGES.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [userPinnedGreeting, prefersReducedMotion]);

  const activeGreeting =
    SUPPORTED_LANGUAGES[greetingIndex] ?? SUPPORTED_LANGUAGES[0];

  const handleSelectLanguage = (code: UiLanguageCode) => {
    setSelected(code);
    setUserPinnedGreeting(true);
    const idx = SUPPORTED_LANGUAGES.findIndex((l) => l.code === code);
    if (idx >= 0) {
      setGreetingIndex(idx);
    }
  };

  const visibleLanguages = showAll
    ? SUPPORTED_LANGUAGES
    : SUPPORTED_LANGUAGES.slice(0, PRIMARY_COUNT);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--suno-canvas)] text-[var(--suno-ink)]">
      <motion.div
        className="suno-kantha-strip shrink-0 origin-left"
        initial={prefersReducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between px-5 pb-4 pt-6 sm:px-6 sm:pt-8">
        <div>
          {/* Compact Top SUNO Brand Identity */}
          <motion.div
            className="flex items-center justify-center gap-3 text-left"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.86, rotate: -4 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            >
              <SunoBrandMark size={50} />
            </motion.div>
            <div>
              <p className="font-[var(--font-display)] text-xl font-bold leading-none tracking-tight">
                SUNO
              </p>
              <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--suno-green)]">
                <span
                  className="h-1.5 w-1.5 rounded-[1px] bg-[var(--suno-green)]"
                  aria-hidden="true"
                />
                India Civic Voice
              </span>
            </div>
          </motion.div>

          {/* Animated Multilingual "Hello" Welcome Stage */}
          <motion.section
            aria-label="Multilingual welcome greeting"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="suno-jaali-bg relative mt-4 overflow-hidden rounded-[20px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-5 pb-4 pt-5 text-center shadow-[0_6px_24px_rgba(31,38,33,0.05)]"
          >
            <div className="min-h-[86px] flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeGreeting.code}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 16, scale: 0.94, filter: 'blur(6px)' }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -12, scale: 1.03, filter: 'blur(5px)' }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.15 }
                      : { type: 'spring', stiffness: 260, damping: 24, mass: 0.85 }
                  }
                  className="flex flex-col items-center"
                >
                  <p
                    lang={activeGreeting.code}
                    className="py-1 font-[var(--font-display)] text-4xl font-bold leading-[1.3] tracking-tight text-[var(--suno-ink)] sm:text-[42px]"
                  >
                    {activeGreeting.helloWord}
                  </p>

                  {/* Calligraphic pen-stroke underline animating per script */}
                  <svg
                    width="124"
                    height="12"
                    viewBox="0 0 124 12"
                    fill="none"
                    aria-hidden="true"
                    className="mt-0.5 overflow-visible"
                  >
                    <defs>
                      <linearGradient
                        id={`hello-stroke-${activeGreeting.code}`}
                        x1="0"
                        y1="6"
                        x2="124"
                        y2="6"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#E06324" />
                        <stop offset="55%" stopColor="#E9A83B" />
                        <stop offset="100%" stopColor="#22763F" />
                      </linearGradient>
                    </defs>
                    <motion.path
                      d="M4 7.5C32 3.5 58 10 90 5.5C103 3.8 113 5 120 6.5"
                      stroke={`url(#hello-stroke-${activeGreeting.code})`}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.2 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>

                  <p className="mt-2 text-[11px] font-semibold tracking-wide text-[var(--suno-accent-text)]">
                    {activeGreeting.helloWord !== activeGreeting.helloLatin
                      ? `${activeGreeting.helloLatin} · ${activeGreeting.englishName}`
                      : activeGreeting.englishName}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--suno-ink-muted)]">
              {copy.tagline}
            </p>

            {/* Script switcher dots + cycle toggle */}
            <div className="mt-3 flex items-center justify-center gap-1.5">
              {SUPPORTED_LANGUAGES.map((lang, idx) => {
                const current = idx === greetingIndex;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    aria-label={`Preview greeting in ${lang.englishName}`}
                    onClick={() => {
                      setUserPinnedGreeting(true);
                      setGreetingIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      current
                        ? 'w-5 bg-[#E06324]'
                        : 'w-1.5 bg-[var(--suno-border)] hover:bg-[#E06324]/50'
                    }`}
                  />
                );
              })}
              {userPinnedGreeting && (
                <button
                  type="button"
                  onClick={() => setUserPinnedGreeting(false)}
                  aria-label="Replay greetings in all languages"
                  title="Replay greetings across all languages"
                  className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--suno-border)] bg-[var(--suno-canvas)] text-[var(--suno-ink-muted)] transition hover:border-[#E06324] hover:text-[#E06324]"
                >
                  <ArrowClockwiseIcon size={11} weight="bold" />
                </button>
              )}
            </div>
          </motion.section>

          {/* Heading */}
          <motion.div
            className="mt-5 text-center"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14 }}
          >
            <h1 className="font-[var(--font-display)] text-xl font-semibold tracking-tight sm:text-2xl">
              {copy.chooseLanguageHeading}
            </h1>
            <p className="mt-1 text-xs text-[var(--suno-ink-muted)]">
              {copy.chooseLanguageSub}
            </p>
          </motion.div>

          {/* Language Selector Cards */}
          <div
            role="radiogroup"
            aria-label="Choose your language"
            className="mt-4 space-y-2"
          >
            {visibleLanguages.map((lang, idx) => {
              const active = selected === lang.code;
              return (
                <motion.button
                  key={lang.code}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleSelectLanguage(lang.code)}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    delay: prefersReducedMotion ? 0 : 0.16 + Math.min(idx, 6) * 0.03,
                  }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  className={`flex min-h-[54px] w-full items-center justify-between rounded-[16px] border px-4 py-2.5 text-left shadow-[0_2px_10px_rgba(31,38,33,0.03)] transition-colors ${
                    active
                      ? 'border-[#E06324] bg-[var(--suno-accent-soft)]'
                      : 'border-[var(--suno-border)] bg-[var(--suno-surface)] hover:border-[#E06324]/50'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] text-sm font-bold transition-colors ${
                        active
                          ? 'bg-[#E06324] text-white'
                          : 'bg-[var(--suno-surface-muted)] text-[var(--suno-accent-text)]'
                      }`}
                    >
                      {SCRIPT_BADGES[lang.code]}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--suno-ink)]">
                        {lang.nativeLabel}
                      </p>
                      {lang.nativeLabel !== lang.englishName && (
                        <p className="text-[11px] text-[var(--suno-ink-muted)]">
                          {lang.englishName}
                        </p>
                      )}
                    </div>
                  </div>

                  {active ? (
                    <motion.span
                      layoutId="sunoSelectedLanguageCheck"
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E06324] text-white"
                    >
                      <CheckIcon size={14} weight="bold" />
                    </motion.span>
                  ) : (
                    <CaretRightIcon
                      size={16}
                      weight="bold"
                      className="text-[var(--suno-ink-muted)]"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="mt-2.5 flex min-h-[40px] w-full items-center justify-center gap-1 text-xs font-semibold text-[var(--suno-ink-muted)] hover:text-[var(--suno-ink)]"
          >
            <span>
              {showAll
                ? copy.fewerLanguagesBtn
                : `+ ${copy.moreLanguagesBtn} (${SUPPORTED_LANGUAGES.length - PRIMARY_COUNT})`}
            </span>
            {showAll ? (
              <CaretUpIcon size={14} weight="bold" />
            ) : (
              <CaretDownIcon size={14} weight="bold" />
            )}
          </button>
        </div>

        {/* Continue Action + Skyline Illustration */}
        <div className="pt-4">
          <motion.button
            type="button"
            onClick={() => onContinue(selected)}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[16px] bg-[#E06324] px-6 text-base font-semibold text-white shadow-md transition-colors hover:bg-[#C85116]"
          >
            <span>{copy.continueBtn}</span>
            <ArrowRightIcon size={18} weight="bold" />
          </motion.button>

          <IndianSkylineAccent className="mt-3.5 opacity-80" />
        </div>
      </div>
    </div>
  );
}
