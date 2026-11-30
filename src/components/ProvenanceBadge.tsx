import { CheckCircleIcon, FlaskIcon, SparkleIcon } from '@phosphor-icons/react';
import type { DataProvenance } from '../types/suno';

interface ProvenanceBadgeProps {
  provenance: DataProvenance;
  compact?: boolean;
}

export function ProvenanceBadge({ provenance, compact = false }: ProvenanceBadgeProps) {
  if (compact) {
    if (provenance === 'real_submission') {
      return (
        <span className="inline-flex items-center gap-1 font-semibold text-[var(--suno-green)]">
          <CheckCircleIcon size={12} weight="fill" />
          <span>Real</span>
        </span>
      );
    }
    if (provenance === 'simulated_update') {
      return (
        <span className="inline-flex items-center gap-1 font-medium text-[var(--suno-ink-muted)]">
          <SparkleIcon size={12} weight="bold" />
          <span>Simulated</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-medium text-[var(--suno-ink-muted)]">
        <FlaskIcon size={12} weight="bold" />
        <span>Demo</span>
      </span>
    );
  }

  if (provenance === 'real_submission') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#1E6F36]/35 bg-transparent px-2 py-0.5 text-[11px] font-semibold text-[var(--suno-green)]">
        <CheckCircleIcon size={12} weight="fill" />
        <span>Real Submission</span>
      </span>
    );
  }

  if (provenance === 'simulated_update') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--suno-border)] bg-transparent px-2 py-0.5 text-[11px] font-medium text-[var(--suno-ink-muted)]">
        <SparkleIcon size={12} weight="bold" />
        <span>Simulated Update</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--suno-border)] bg-transparent px-2 py-0.5 text-[11px] font-medium text-[var(--suno-ink-muted)]">
      <FlaskIcon size={12} weight="bold" />
      <span>Demo Data</span>
    </span>
  );
}
