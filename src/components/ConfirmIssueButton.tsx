import { useState, type ChangeEvent } from 'react';
import {
  ArrowsClockwiseIcon,
  CameraIcon,
  CheckCircleIcon,
  TrendUpIcon,
  WrenchIcon,
} from '@phosphor-icons/react';
import { CORROBORATION_SIGNAL_META } from '../lib/i18n';
import { sanitizePublicPhoto } from '../lib/privacy';
import type { CivicReport, CorroborationSignal } from '../types/suno';

interface ConfirmIssueButtonProps {
  report: CivicReport;
  blurPrivacyZones?: boolean;
  onConfirmSignal: (
    reportId: string,
    signal: CorroborationSignal,
    note?: string,
    photoUrl?: string,
  ) => void;
}

const SECONDARY_SIGNALS: CorroborationSignal[] = [
  'getting_worse',
  'added_evidence',
  'report_changed',
  'suggest_fixed',
];

function SignalGlyph({ signal }: { signal: CorroborationSignal }) {
  switch (signal) {
    case 'still_exists':
      return <CheckCircleIcon size={18} weight="fill" />;
    case 'getting_worse':
      return <TrendUpIcon size={15} weight="bold" />;
    case 'added_evidence':
      return <CameraIcon size={15} weight="bold" />;
    case 'report_changed':
      return <ArrowsClockwiseIcon size={15} weight="bold" />;
    case 'suggest_fixed':
      return <WrenchIcon size={15} weight="bold" />;
  }
}

export function ConfirmIssueButton({
  report,
  blurPrivacyZones = false,
  onConfirmSignal,
}: ConfirmIssueButtonProps) {
  const [selectedSecondary, setSelectedSecondary] =
    useState<CorroborationSignal | null>(null);
  const [note, setNote] = useState('');
  const [extraPhoto, setExtraPhoto] = useState<string | undefined>();
  const [photoBusy, setPhotoBusy] = useState(false);

  const alreadyConfirmedExists = report.mySignals.includes('still_exists');

  const handlePhotoPick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try {
      const processed = await sanitizePublicPhoto(file, { blurPrivacyZones });
      setExtraPhoto(processed.dataUrl);
      if (!selectedSecondary) setSelectedSecondary('added_evidence');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handlePrimaryConfirm = () => {
    if (alreadyConfirmedExists && !extraPhoto && !note.trim()) return;
    const signal: CorroborationSignal = extraPhoto
      ? 'added_evidence'
      : 'still_exists';
    onConfirmSignal(report.id, signal, note.trim() || undefined, extraPhoto);
    setNote('');
    setExtraPhoto(undefined);
  };

  return (
    <div className="space-y-3 rounded-[20px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-4">
      <div>
        <p className="text-sm font-semibold text-[var(--suno-ink)]">
          {report.corroborationCount} residents confirming
        </p>
        <p className="text-xs text-[var(--suno-ink-muted)]">
          Corroborate anonymously to strengthen collective evidence.
        </p>
      </div>

      {/* Signal Breakdown */}
      <div className="grid grid-cols-5 gap-1">
        {(['still_exists', ...SECONDARY_SIGNALS] as CorroborationSignal[]).map(
          (sig) => (
            <div
              key={sig}
              className="rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-1.5 py-2 text-center"
            >
              <p className="font-mono text-xs font-bold text-[var(--suno-ink)]">
                {report.signalCounts[sig]}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[9px] font-medium text-[var(--suno-ink-muted)]">
                {sig === 'still_exists'
                  ? 'Exists'
                  : sig === 'getting_worse'
                    ? 'Worse'
                    : sig === 'added_evidence'
                      ? 'Evidence'
                      : sig === 'report_changed'
                        ? 'Changed'
                        : 'Fixed?'}
              </p>
            </div>
          ),
        )}
      </div>

      {/* Primary Corroboration Action */}
      <button
        type="button"
        onClick={handlePrimaryConfirm}
        disabled={alreadyConfirmedExists && !extraPhoto && !note.trim()}
        className={`flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[12px] px-4 text-sm font-semibold transition active:scale-[0.98] ${
          alreadyConfirmedExists && !extraPhoto && !note.trim()
            ? 'border border-[#1E6F36]/40 bg-[#1E6F36]/15 text-[#17592B] dark:text-[#6AD18B]'
            : 'bg-[#DF5F16] text-white hover:bg-[#C54F0D]'
        }`}
      >
        <CheckCircleIcon size={20} weight="fill" />
        <span>
          {alreadyConfirmedExists
            ? 'Confirmed: issue still exists'
            : 'Confirm this issue still exists'}
        </span>
      </button>

      {/* Secondary Purposeful Actions */}
      <div className="flex flex-wrap gap-1.5">
        <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 text-xs font-medium text-[var(--suno-ink)]">
          <CameraIcon size={15} weight="bold" />
          <span>
            {photoBusy ? 'Processing...' : extraPhoto ? 'Photo Ready' : 'Add photo'}
          </span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handlePhotoPick}
          />
        </label>

        {SECONDARY_SIGNALS.map((sig) => {
          const active = selectedSecondary === sig;
          return (
            <button
              key={sig}
              type="button"
              onClick={() =>
                setSelectedSecondary((cur) => (cur === sig ? null : sig))
              }
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-[12px] border px-3 text-xs font-medium transition ${
                active
                  ? 'border-[#1C241E] bg-[#1C241E] text-[#FAF4E8] dark:border-[#F5F0E4] dark:bg-[#F5F0E4] dark:text-[#1C241E]'
                  : 'border-[var(--suno-border)] bg-[var(--suno-surface)] text-[var(--suno-ink)]'
              }`}
            >
              <SignalGlyph signal={sig} />
              <span>{CORROBORATION_SIGNAL_META[sig].label}</span>
            </button>
          );
        })}
      </div>

      {(selectedSecondary || extraPhoto) && (
        <div className="space-y-2 border-t border-[var(--suno-border)] pt-2.5">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              selectedSecondary
                ? CORROBORATION_SIGNAL_META[selectedSecondary].helper
                : 'Add optional evidence note'
            }
            className="min-h-[44px] w-full rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 text-xs text-[var(--suno-ink)]"
          />
          {extraPhoto && (
            <img
              src={extraPhoto}
              alt="Evidence preview"
              className="h-24 w-32 rounded-[12px] border border-[var(--suno-border)] object-cover"
            />
          )}
          <button
            type="button"
            onClick={() => {
              const sig = selectedSecondary || 'added_evidence';
              onConfirmSignal(
                report.id,
                sig,
                note.trim() || undefined,
                extraPhoto,
              );
              setNote('');
              setExtraPhoto(undefined);
              setSelectedSecondary(null);
            }}
            className="min-h-[44px] w-full rounded-[12px] bg-[#17592B] px-4 text-xs font-semibold text-white"
          >
            Submit Anonymous Evidence
          </button>
        </div>
      )}
    </div>
  );
}
