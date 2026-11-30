import { useState } from 'react';
import {
  CameraIcon,
  MapTrifoldIcon,
  MicrophoneIcon,
  SpeakerHighIcon,
  XIcon,
} from '@phosphor-icons/react';
import { speakText, stopSpeaking } from '../lib/speechService';
import { getUiText } from '../lib/translations';
import type { UiLanguageCode } from '../types/suno';

interface TutorialModalProps {
  uiLang: UiLanguageCode;
  onClose: () => void;
}

export function TutorialModal({ uiLang, onClose }: TutorialModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const copy = getUiText(uiLang);

  const steps = [
    {
      title: copy.tutorialSpeakTitle,
      body: copy.tutorialSpeakBody,
      icon: <MicrophoneIcon size={32} weight="fill" />,
    },
    {
      title: copy.tutorialCaptureTitle,
      body: copy.tutorialCaptureBody,
      icon: <CameraIcon size={32} weight="fill" />,
    },
    {
      title: copy.tutorialTrackTitle,
      body: copy.tutorialTrackBody,
      icon: <MapTrifoldIcon size={32} weight="fill" />,
    },
  ];

  const active = steps[stepIdx];

  const handleClose = () => {
    stopSpeaking();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C241E]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="SUNO 3-step guide"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-t-[20px] border border-[var(--suno-border)] bg-[var(--suno-surface)] shadow-2xl sm:rounded-[20px]">
        <div className="suno-kantha-strip" />
        <div className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
            {copy.howItWorks} ({stepIdx + 1}/3)
          </p>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close tutorial"
            className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)]"
          >
            <XIcon size={18} weight="bold" />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#DF5F16] text-white shadow-md">
            {active.icon}
          </div>
          <h2 className="mt-4 font-[var(--font-display)] text-xl font-semibold text-[var(--suno-ink)]">
            {active.title}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-[var(--suno-ink-muted)]">
            {active.body}
          </p>

          <button
            type="button"
            onClick={() => speakText(`${active.title}. ${active.body}`, uiLang)}
            className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-3.5 text-xs font-semibold text-[var(--suno-accent-text)]"
          >
            <SpeakerHighIcon size={16} weight="duotone" />
            <span>{copy.listenBtn}</span>
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[48px] px-3 text-xs font-semibold text-[var(--suno-ink-muted)]"
          >
            {copy.skipBtn}
          </button>
          <div className="flex gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i - 1)}
                className="min-h-[48px] rounded-[12px] border border-[var(--suno-border)] px-4 text-xs font-semibold text-[var(--suno-ink)]"
              >
                Back
              </button>
            )}
            {stepIdx < 2 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="min-h-[48px] rounded-[12px] bg-[#DF5F16] px-5 text-xs font-semibold text-white"
              >
                {copy.nextBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx(0)}
                className="min-h-[48px] rounded-[12px] border border-[var(--suno-border)] px-4 text-xs font-semibold text-[var(--suno-ink)]"
              >
                Replay
              </button>
            )}
            {stepIdx === 2 && (
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[48px] rounded-[12px] bg-[#17592B] px-5 text-xs font-semibold text-white"
              >
                Done
              </button>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
