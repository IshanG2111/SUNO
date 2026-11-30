import {
  CopyIcon,
  FileTextIcon,
  PrinterIcon,
  XIcon,
} from '@phosphor-icons/react';
import { buildCollectiveBriefMarkdown } from '../lib/civicMemory';
import { CATEGORY_META, RESOLUTION_STATE_LABELS } from '../lib/i18n';
import { formatExactTimestamp } from '../lib/storage';
import type { CivicReport, RecurringHotspot } from '../types/suno';
import { ProvenanceBadge } from './ProvenanceBadge';

interface CollectiveBriefModalProps {
  reports: CivicReport[];
  hotspot?: RecurringHotspot | null;
  onClose: () => void;
  onCopied: (msg: string) => void;
}

export function CollectiveBriefModal({
  reports,
  hotspot,
  onClose,
  onCopied,
}: CollectiveBriefModalProps) {
  const linkedReports = hotspot
    ? reports.filter((r) => hotspot.reportIds.includes(r.id))
    : reports.filter((r) => r.resolutionState !== 'resolution_evidence_confirmed');

  const totalConfirmations = linkedReports.reduce(
    (acc, r) => acc + r.corroborationCount,
    0,
  );
  const allPhotos = linkedReports.flatMap((r) => r.evidence);
  const markdownBrief = buildCollectiveBriefMarkdown(
    reports,
    hotspot ?? undefined,
  );

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard?.writeText(markdownBrief);
      onCopied('Evidence brief copied');
    } catch {
      onCopied('Evidence brief ready');
    }
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdownBrief], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suno-evidence-brief-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onCopied('Downloaded collective evidence brief');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C241E]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Collective Evidence Brief"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[20px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-5 shadow-2xl sm:rounded-[20px]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-accent-text)]">
              Collective Evidence Brief
            </p>
            <h2 className="mt-0.5 font-[var(--font-display)] text-lg font-semibold text-[var(--suno-ink)]">
              {hotspot
                ? `${hotspot.title} - ${hotspot.areaName}`
                : 'Neighbourhood Active Evidence Summary'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close evidence brief"
            className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)]"
          >
            <XIcon size={18} weight="bold" />
          </button>
        </div>

        {/* Summary Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3 text-center">
            <p className="font-mono text-lg font-bold text-[var(--suno-ink)]">
              {linkedReports.length}
            </p>
            <p className="text-[11px] text-[var(--suno-ink-muted)]">
              Linked reports
            </p>
          </div>
          <div className="rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3 text-center">
            <p className="font-mono text-lg font-bold text-[var(--suno-ink)]">
              {totalConfirmations}
            </p>
            <p className="text-[11px] text-[var(--suno-ink-muted)]">
              Confirmations
            </p>
          </div>
          <div className="rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3 text-center">
            <p className="font-mono text-lg font-bold text-[var(--suno-ink)]">
              {allPhotos.length}
            </p>
            <p className="text-[11px] text-[var(--suno-ink-muted)]">
              Photos logged
            </p>
          </div>
        </div>

        {hotspot && (
          <div className="mt-3 rounded-[12px] border border-[#DF5F16]/35 bg-[var(--suno-accent-soft)] p-3 text-xs text-[var(--suno-ink)]">
            <p className="font-semibold">Recurrence Pattern ({hotspot.windowLabel})</p>
            <p className="mt-0.5 text-[var(--suno-ink-muted)]">
              {hotspot.explanation}
            </p>
          </div>
        )}

        {/* Photos */}
        {allPhotos.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
              Photographic Record
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {allPhotos.slice(0, 6).map((ev) => (
                <img
                  key={ev.id}
                  src={ev.url}
                  alt={ev.caption || 'Evidence'}
                  className="h-24 w-full rounded-[12px] border border-[var(--suno-border)] object-cover"
                />
              ))}
            </div>
          </div>
        )}

        {/* Linked Reports */}
        <div className="mt-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
            Timeline &amp; Fact Check
          </p>
          <div className="divide-y divide-[var(--suno-border)] rounded-[12px] border border-[var(--suno-border)]">
            {linkedReports.map((r) => (
              <div key={r.id} className="p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-mono font-semibold text-[var(--suno-ink)]">
                    {r.id} - {CATEGORY_META[r.category].shortLabel.en}
                  </span>
                  <ProvenanceBadge provenance={r.provenance} compact />
                </div>
                <p className="mt-1 font-medium text-[var(--suno-ink)]">{r.title}</p>
                <p className="mt-0.5 text-[var(--suno-ink-muted)]">
                  {formatExactTimestamp(r.createdAt)} - {RESOLUTION_STATE_LABELS[r.resolutionState].label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Integrity Notice */}
        <p className="mt-4 rounded-[12px] bg-[var(--suno-surface-muted)] p-3 text-xs text-[var(--suno-ink-muted)]">
          Unverified citizen observations and demo data are explicitly labeled above. This brief makes no claim of official government response unless verified.
        </p>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => void handleCopyBrief()}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-2 text-xs font-semibold text-[var(--suno-ink)]"
          >
            <CopyIcon size={15} weight="bold" />
            <span>Copy</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-2 text-xs font-semibold text-[var(--suno-ink)]"
          >
            <FileTextIcon size={15} weight="bold" />
            <span>Export MD</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[12px] bg-[#DF5F16] px-2 text-xs font-semibold text-white"
          >
            <PrinterIcon size={15} weight="bold" />
            <span>Save PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
