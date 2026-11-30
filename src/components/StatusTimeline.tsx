import { SparkleIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { HONEST_TIMELINE_STAGES } from '../lib/i18n';
import { formatExactTimestamp, getNextHonestDemoStep } from '../lib/storage';
import type { CivicReport } from '../types/suno';
import { ProvenanceBadge } from './ProvenanceBadge';

interface StatusTimelineProps {
  report: CivicReport;
  onSimulateNextStage: (reportId: string) => void;
}

export function StatusTimeline({
  report,
  onSimulateNextStage,
}: StatusTimelineProps) {
  const reduce = useReducedMotion();
  const nextSimStep = getNextHonestDemoStep(report.status);
  const currentStageIndex = HONEST_TIMELINE_STAGES.findIndex(
    (s) => s.status === report.status,
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
          Honest Status Timeline
        </h3>
        {nextSimStep && (
          <button
            type="button"
            onClick={() => onSimulateNextStage(report.id)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[12px] border border-dashed border-[var(--suno-border)] bg-[var(--suno-surface-muted)] px-3 text-xs font-medium text-[var(--suno-ink)] transition hover:border-[#DF5F16] active:scale-95"
          >
            <SparkleIcon size={14} weight="bold" />
            <span>Demo: Simulate Stage</span>
          </button>
        )}
      </div>

      <ol className="mt-3 space-y-3 border-l-2 border-[var(--suno-border)] pl-4">
        {HONEST_TIMELINE_STAGES.map((stage, idx) => {
          const historyMatch = [...report.statusHistory]
            .reverse()
            .find((h) => h.status === stage.status);
          const reached = idx <= currentStageIndex || Boolean(historyMatch);
          const dotColor =
            stage.status === 'resolution_verified' && reached
              ? 'bg-[#1E6F36]'
              : reached
                ? 'bg-[#DF5F16]'
                : 'bg-[var(--suno-border)]';

          return (
            <motion.li
              key={stage.status}
              initial={reduce ? false : { opacity: 0.9 }}
              animate={{ opacity: 1 }}
              className="relative"
            >
              <span
                className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--suno-surface)] ${dotColor}`}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    reached
                      ? 'text-[var(--suno-ink)]'
                      : 'text-[var(--suno-ink-muted)] opacity-70'
                  }`}
                >
                  {stage.label}
                </p>
                {historyMatch ? (
                  <ProvenanceBadge provenance={historyMatch.provenance} compact />
                ) : (
                  <span className="text-[11px] font-medium text-[var(--suno-ink-muted)]">
                    {stage.status === 'submitted_to_authority'
                      ? 'Not submitted externally'
                      : 'Pending'}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[var(--suno-ink-muted)]">
                {historyMatch ? historyMatch.note : stage.honestNote}
              </p>
              {historyMatch && (
                <p className="mt-0.5 font-mono text-[11px] text-[var(--suno-ink-muted)]">
                  {formatExactTimestamp(historyMatch.timestamp)}
                </p>
              )}
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
