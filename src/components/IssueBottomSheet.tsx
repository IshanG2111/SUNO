import {
  BellIcon,
  BellSlashIcon,
  BuildingsIcon,
  ClockIcon,
  CloudArrowUpIcon,
  FileTextIcon,
  LockSimpleIcon,
  MapPinIcon,
  ShareNetworkIcon,
  TranslateIcon,
  WarningIcon,
  XIcon,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { getAuthorityRoutingSuggestion } from '../lib/authorityRouting';
import {
  CONDITION_LABELS,
  ISSUE_SUBTYPE_LABELS,
  SEVERITY_LABELS,
} from '../lib/civicTaxonomy';
import {
  CATEGORY_META,
  LANGUAGE_LABELS,
  getCategoryLabel,
  getResolutionLabel,
  getStatusLabel,
  getUrgencyLabel,
} from '../lib/i18n';
import { formatExactTimestamp, formatRelativeTime } from '../lib/storage';
import type {
  CivicReport,
  CorroborationSignal,
  UiLanguageCode,
} from '../types/suno';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { CategoryIcon } from './CategoryIcon';
import { ConfirmIssueButton } from './ConfirmIssueButton';
import { PhotoEvidenceGallery } from './PhotoEvidenceGallery';
import { ProvenanceBadge } from './ProvenanceBadge';
import { StatusTimeline } from './StatusTimeline';

interface IssueBottomSheetProps {
  report: CivicReport;
  uiLang: UiLanguageCode;
  blurPrivacyZones?: boolean;
  onClose: () => void;
  onAddSignal: (
    reportId: string,
    signal: CorroborationSignal,
    note?: string,
    photoUrl?: string,
  ) => void;
  onToggleFollow: (reportId: string) => void;
  onSimulateStatusStep: (reportId: string) => void;
  onShareIssue: (report: CivicReport) => void;
  onOpenBrief: () => void;
}

export function IssueBottomSheet({
  report,
  uiLang,
  blurPrivacyZones = false,
  onClose,
  onAddSignal,
  onToggleFollow,
  onSimulateStatusStep,
  onShareIssue,
  onOpenBrief,
}: IssueBottomSheetProps) {
  const reduce = useReducedMotion();
  const meta = CATEGORY_META[report.category];
  const resMeta = getResolutionLabel(report.resolutionState, uiLang);
  const routing = getAuthorityRoutingSuggestion(
    report.category,
    report.location.areaName,
  );

  const photoUrls = report.evidence.map((e) => e.url);
  const firstEvidence = report.evidence[0];
  const latestEvidence =
    report.evidence.length >= 2
      ? report.evidence[report.evidence.length - 1]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C241E]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? undefined : { opacity: 0, y: 26 }}
        transition={{ type: 'spring', stiffness: 250, damping: 26 }}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] shadow-2xl sm:rounded-[22px]"
      >
        <div className="suno-kantha-strip" />
        <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] text-white"
              style={{ backgroundColor: meta.colorHex }}
            >
              <CategoryIcon category={report.category} size={24} weight="fill" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-xs font-semibold text-[var(--suno-ink-muted)]">
                  {report.id}
                </span>
                <ProvenanceBadge provenance={report.provenance} />
                {report.syncState === 'pending_sync' && (
                  <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#D68A18]/45 bg-[var(--suno-surface)] px-2 py-0.5 text-[11px] font-semibold text-[#8A5600] dark:text-[#F8D08B]">
                    <CloudArrowUpIcon size={12} weight="bold" />
                    Pending Sync
                  </span>
                )}
              </div>
              <h2
                id="issue-detail-title"
                className="mt-0.5 font-[var(--font-display)] text-lg font-semibold leading-snug text-[var(--suno-ink)]"
              >
                {report.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleFollow(report.id)}
              aria-label={report.followedByMe ? 'Unfollow issue' : 'Follow issue'}
              className={`flex h-11 w-11 items-center justify-center rounded-[12px] border transition active:scale-95 ${
                report.followedByMe
                  ? 'border-[#DF5F16] bg-[var(--suno-accent-soft)] text-[var(--suno-accent-text)]'
                  : 'border-[var(--suno-border)] bg-[var(--suno-surface-muted)] text-[var(--suno-ink)]'
              }`}
            >
              {report.followedByMe ? (
                <BellSlashIcon size={18} weight="bold" />
              ) : (
                <BellIcon size={18} weight="bold" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onShareIssue(report)}
              aria-label="Share issue"
              className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)] text-[var(--suno-ink)] transition active:scale-95"
            >
              <ShareNetworkIcon size={18} weight="bold" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close issue details"
              className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface-muted)] text-[var(--suno-ink)] transition active:scale-95"
            >
              <XIcon size={18} weight="bold" />
            </button>
          </div>
        </div>

        {/* Category, Status & Resolution Verification State */}
        <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-y border-[var(--suno-border)] py-2.5 text-xs">
          <span className={`font-semibold ${meta.textTintClass}`}>
            {getCategoryLabel(report.category, uiLang)}
          </span>
          <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
          <span className="font-medium text-[var(--suno-ink)]">
            {getStatusLabel(report.status, uiLang)}
          </span>
          <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              resMeta.isVerified
                ? 'text-[var(--suno-green)]'
                : 'text-[#8A5600] dark:text-[#F8D08B]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-[1px] ${
                resMeta.isVerified ? 'bg-[var(--suno-green)]' : 'bg-[#D68A18]'
              }`}
              aria-hidden="true"
            />
            {resMeta.label}
          </span>
          {report.urgency !== 'normal' && (
            <>
              <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#8A5600] dark:text-[#F8D08B]">
                <WarningIcon size={13} weight="fill" className="text-[#D68A18]" />
                {getUrgencyLabel(report.urgency, uiLang)}
              </span>
            </>
          )}
        </div>

        {/* Anonymous Summary */}
        <div className="mt-4 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--suno-ink-muted)]">
            <LockSimpleIcon size={14} weight="bold" className="text-[#1E6F36]" />
            <span>{report.reporterDisplay}</span>
          </div>
          <p className="text-base leading-relaxed text-[var(--suno-ink)]">
            {report.summary}
          </p>
          {report.intelligence && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-[var(--suno-border)] pt-2 text-[11px] text-[var(--suno-ink-muted)]">
              <span className="font-semibold text-[var(--suno-ink)]">
                {ISSUE_SUBTYPE_LABELS[report.intelligence.issue_type]}
              </span>
              <span>/</span>
              <span>{SEVERITY_LABELS[report.intelligence.severity]}</span>
              {report.intelligence.associated_conditions.length > 0 && (
                <>
                  <span>/</span>
                  <span>
                    {report.intelligence.associated_conditions
                      .slice(0, 3)
                      .map((c) => CONDITION_LABELS[c])
                      .join(', ')}
                  </span>
                </>
              )}
              {report.intelligence.evidence.length > 0 && (
                <>
                  <span>/</span>
                  <span className="font-mono text-[10px] uppercase tracking-wider">
                    From{' '}
                    {Array.from(
                      new Set(report.intelligence.evidence.map((e) => e.source)),
                    ).join(' + ')}
                  </span>
                </>
              )}
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--suno-ink-muted)]">
            <span className="inline-flex items-center gap-1">
              <TranslateIcon size={14} weight="bold" />
              {LANGUAGE_LABELS[report.detectedLanguage]}
            </span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon size={14} weight="bold" />
              {formatRelativeTime(report.createdAt)} ({formatExactTimestamp(report.createdAt)})
            </span>
          </div>
          {report.safetyNotice && (
            <p className="mt-2.5 rounded-[12px] bg-red-50 p-2.5 text-xs font-medium text-red-900 dark:bg-red-950/50 dark:text-red-100">
              {report.safetyNotice}
            </p>
          )}
        </div>

        {/* Location */}
        <div className="mt-3 flex items-start gap-2.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3.5">
          <MapPinIcon size={20} weight="fill" className="mt-0.5 shrink-0 text-[#DF5F16]" />
          <div className="text-sm">
            <p className="font-semibold text-[var(--suno-ink)]">
              {report.location.areaName}
            </p>
            <p className="mt-0.5 font-mono text-xs text-[var(--suno-ink-muted)]">
              {report.location.lat.toFixed(5)}, {report.location.lng.toFixed(5)}
              {report.location.precision === 'approximate_80m'
                ? ' (~80m privacy zone)'
                : ''}
            </p>
          </div>
        </div>

        {/* Before & After Comparison when 2+ evidence photos exist */}
        {firstEvidence && latestEvidence && (
          <div className="mt-4">
            <BeforeAfterSlider
              beforeEvidence={firstEvidence}
              afterEvidence={latestEvidence}
              resolutionState={report.resolutionState}
            />
          </div>
        )}

        {/* Photo Gallery */}
        <div className="mt-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
            Original &amp; Follow-up Evidence ({photoUrls.length})
          </h3>
          <PhotoEvidenceGallery photos={photoUrls} />
        </div>

        {/* Community Corroboration */}
        <div className="mt-5">
          <ConfirmIssueButton
            report={report}
            blurPrivacyZones={blurPrivacyZones}
            onConfirmSignal={onAddSignal}
          />
          {report.contributions.length > 0 && (
            <div className="mt-3 space-y-2 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3">
              {report.contributions.slice(0, 5).map((corr) => (
                <div
                  key={corr.id}
                  className="flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[var(--suno-ink)]">
                      {corr.contributorLabel}
                    </span>{' '}
                    <span className="rounded bg-[var(--suno-surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--suno-accent-text)]">
                      {corr.signal.replace('_', ' ')}
                    </span>
                    {corr.note && (
                      <p className="mt-0.5 text-[var(--suno-ink-muted)]">
                        {corr.note}
                      </p>
                    )}
                  </div>
                  <ProvenanceBadge provenance={corr.provenance} compact />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Smart Authority Routing (Honest Directory) */}
        <div className="mt-5 rounded-[16px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--suno-ink)]">
              <BuildingsIcon size={16} weight="bold" className="text-[#DF5F16]" />
              <span>Suggested Civic Body</span>
            </span>
            <button
              type="button"
              onClick={onOpenBrief}
              className="inline-flex items-center gap-1 font-semibold text-[var(--suno-accent-text)] underline"
            >
              <FileTextIcon size={14} weight="bold" />
              <span>Evidence Brief</span>
            </button>
          </div>
          <p className="mt-1.5 font-semibold text-[var(--suno-ink)]">
            {routing.civicBody} ({routing.department})
          </p>
          <p className="mt-1 text-[var(--suno-ink-muted)]">{routing.reason}</p>
          <p className="mt-1 font-mono text-[11px] text-[var(--suno-ink)]">
            {routing.channelLabel}: {routing.channelReference}
          </p>
          <p className="mt-1.5 rounded bg-[var(--suno-surface)] px-2.5 py-1.5 text-[11px] text-[var(--suno-ink-muted)]">
            {routing.honestStateNote}
          </p>
        </div>

        {/* Honest Timeline */}
        <div className="mt-5">
            <StatusTimeline
            report={report}
            onSimulateNextStage={onSimulateStatusStep}
          />
        </div>
        </div>
      </motion.div>
    </div>
  );
}
