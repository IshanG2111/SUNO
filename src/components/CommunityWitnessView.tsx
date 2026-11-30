import { useMemo, useState } from 'react';
import {
  BellIcon,
  BellSlashIcon,
  CheckCircleIcon,
  FileTextIcon,
  FireIcon,
  LockSimpleIcon,
  MapPinIcon,
} from '@phosphor-icons/react';
import {
  CATEGORY_META,
  getCategoryLabel,
  getResolutionLabel,
} from '../lib/i18n';
import { formatExactTimestamp, formatRelativeTime } from '../lib/storage';
import { getUiText } from '../lib/translations';
import type {
  CivicReport,
  CorroborationSignal,
  RecurringHotspot,
  UiLanguageCode,
} from '../types/suno';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { CategoryIcon } from './CategoryIcon';
import { EmptyState } from './EmptyState';
import { ProvenanceBadge } from './ProvenanceBadge';

type FeedFilter = 'all' | 'before_after' | 'hotspots' | 'verified';

interface CommunityWitnessViewProps {
  reports: CivicReport[];
  hotspots: RecurringHotspot[];
  uiLang: UiLanguageCode;
  onSelectReport: (report: CivicReport) => void;
  onViewOnMap: (report: CivicReport) => void;
  onQuickConfirm: (reportId: string, signal: CorroborationSignal) => void;
  onToggleFollow: (reportId: string) => void;
  onOpenBrief: (hotspot?: RecurringHotspot) => void;
}

export function CommunityWitnessView({
  reports,
  hotspots,
  uiLang,
  onSelectReport,
  onViewOnMap,
  onQuickConfirm,
  onToggleFollow,
  onOpenBrief,
}: CommunityWitnessViewProps) {
  const [filter, setFilter] = useState<FeedFilter>('all');
  const uiText = getUiText(uiLang);

  const visibleReports = useMemo(() => {
    const sorted = [...reports].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
    if (filter === 'before_after') {
      return sorted.filter((r) => r.evidence.length >= 2);
    }
    if (filter === 'hotspots') {
      const hsIds = new Set(hotspots.flatMap((h) => h.reportIds));
      return sorted.filter((r) => r.isRecurring || hsIds.has(r.id));
    }
    if (filter === 'verified') {
      return sorted.filter(
        (r) =>
          r.resolutionState === 'community_verified' ||
          r.resolutionState === 'resolution_evidence_confirmed',
      );
    }
    return sorted;
  }, [reports, hotspots, filter]);

  return (
    <div className="space-y-4">
      {/* Header + Collective Brief Trigger */}
      <div className="rounded-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-5 shadow-[0_2px_12px_rgba(31,38,33,0.04)]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-[var(--font-display)] text-xl font-bold tracking-tight text-[var(--suno-ink)]">
            {uiText.communityTitle}
          </h2>
          <button
            type="button"
            onClick={() => onOpenBrief()}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[10px] bg-[#1F2621] px-3.5 text-xs font-semibold text-white dark:bg-[#F5F0E4] dark:text-[#1F2621]"
          >
            <FileTextIcon size={15} weight="bold" />
            <span>{uiText.evidenceBriefBtn}</span>
          </button>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--suno-ink-muted)]">
          {uiText.communitySub}
        </p>

        {/* Filter Tabs */}
        <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-0.5">
          {(
            [
              { id: 'all', label: uiText.tabAllEvidence },
              { id: 'before_after', label: uiText.tabBeforeAfter },
              { id: 'hotspots', label: uiText.tabHotspots },
              { id: 'verified', label: uiText.tabVerifiedFixed },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`min-h-[36px] shrink-0 rounded-[8px] border px-3 text-xs font-semibold transition ${
                filter === item.id
                  ? 'border-[#17592B] bg-[#17592B] text-white shadow-xs dark:border-[#2E8B4A] dark:bg-[#2E8B4A]'
                  : 'border-[var(--suno-border)] bg-[var(--suno-canvas)] text-[var(--suno-ink)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recurring Hotspots Banner */}
      {hotspots.length > 0 && (filter === 'all' || filter === 'hotspots') && (
        <div className="space-y-2.5">
          {hotspots.map((hs) => (
            <div
              key={hs.id}
              className="flex items-center justify-between gap-3 rounded-[20px] border border-[var(--suno-border)] border-l-4 border-l-[#E06324] bg-[var(--suno-surface)] p-4 shadow-[0_2px_10px_rgba(31,38,33,0.03)]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F2621] dark:text-[#F5F0E4]">
                  <FireIcon size={16} weight="fill" className="shrink-0 text-[#E06324]" />
                  <span>{hs.title}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--suno-ink-muted)]">
                  {hs.reportCount} reports ({hs.windowLabel}) - {hs.explanation}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenBrief(hs)}
                className="min-h-[36px] shrink-0 rounded-[8px] border border-[#E06324]/40 bg-[var(--suno-surface)] px-3 text-xs font-semibold text-[var(--suno-accent-text)] transition hover:bg-[var(--suno-accent-soft)]"
              >
                {uiText.briefBtn} ({hs.reportIds.length})
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Image-Led Evidence Cards */}
      {visibleReports.length === 0 ? (
        <EmptyState
          title="No reports match this view yet"
          description="Switch to All Evidence to view neighbourhood reports and photos."
        />
      ) : (
        <div className="space-y-4">
          {visibleReports.map((r) => {
            const meta = CATEGORY_META[r.category];
            const resMeta = getResolutionLabel(r.resolutionState, uiLang);
            const hasPair = r.evidence.length >= 2;
            const confirmedExists = r.mySignals.includes('still_exists');

            return (
              <article
                key={r.id}
                className="overflow-hidden rounded-[20px] border border-[var(--suno-border)] bg-[var(--suno-surface)]"
              >
                {/* Visual Evidence Header */}
                {hasPair ? (
                  <div className="p-3 pb-0">
                    <BeforeAfterSlider
                      beforeEvidence={r.evidence[0]}
                      afterEvidence={r.evidence[r.evidence.length - 1]}
                      resolutionState={r.resolutionState}
                    />
                  </div>
                ) : r.evidence[0] ? (
                  <button
                    type="button"
                    onClick={() => onSelectReport(r)}
                    className="block w-full text-left"
                  >
                    <img
                      src={r.evidence[0].url}
                      alt={r.title}
                      className="h-52 w-full object-cover"
                    />
                  </button>
                ) : null}

                <div className="space-y-2.5 p-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                    <span className={`inline-flex items-center gap-1 font-semibold ${meta.textTintClass}`}>
                      <CategoryIcon category={r.category} size={13} weight="fill" />
                      <span>{getCategoryLabel(r.category, uiLang, true)}</span>
                    </span>
                    <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
                    <ProvenanceBadge provenance={r.provenance} compact />
                    <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        resMeta.isVerified
                          ? 'text-[var(--suno-green)]'
                          : 'text-[var(--suno-ink-muted)]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-[1px] ${
                          resMeta.isVerified ? 'bg-[var(--suno-green)]' : 'bg-[var(--suno-ink-muted)]/60'
                        }`}
                        aria-hidden="true"
                      />
                      {resMeta.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectReport(r)}
                    className="block w-full text-left"
                  >
                    <h3 className="font-[var(--font-display)] text-base font-semibold text-[var(--suno-ink)]">
                      {r.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--suno-ink-muted)]">
                      {r.summary}
                    </p>
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--suno-ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <LockSimpleIcon size={13} weight="bold" className="text-[#1E6F36]" />
                      <span>{r.reporterDisplay}</span>
                    </span>
                    <span>
                      Reported {formatExactTimestamp(r.createdAt)} - Updated{' '}
                      {formatRelativeTime(r.updatedAt)}
                    </span>
                  </div>

                  <p className="flex items-center gap-1 text-xs font-medium text-[var(--suno-ink)]">
                    <MapPinIcon size={13} weight="fill" className="text-[#DF5F16]" />
                    <span>{r.location.areaName}</span>
                    <span className="ml-auto font-mono text-[11px] text-[var(--suno-ink-muted)]">
                      {r.corroborationCount} confirmations - {r.evidence.length} photo(s)
                    </span>
                  </p>

                  {/* Purposeful Interactions (No likes/followers) */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--suno-border)] pt-3">
                    <button
                      type="button"
                      disabled={confirmedExists}
                      onClick={() => onQuickConfirm(r.id, 'still_exists')}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] px-3 text-xs font-semibold transition ${
                        confirmedExists
                          ? 'bg-[#1E6F36]/15 text-[#1C241E] dark:text-[#F5F0E4]'
                          : 'bg-[#DF5F16] text-white'
                      }`}
                    >
                      <CheckCircleIcon size={15} weight="fill" />
                      <span>{confirmedExists ? 'Confirmed' : 'Still exists'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectReport(r)}
                      className="min-h-[40px] rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-3 text-xs font-semibold text-[var(--suno-ink)]"
                    >
                      Add evidence
                    </button>

                    <button
                      type="button"
                      onClick={() => onViewOnMap(r)}
                      className="min-h-[40px] rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-3 text-xs font-semibold text-[var(--suno-ink)]"
                    >
                      View on map
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFollow(r.id)}
                      aria-label={r.followedByMe ? 'Unfollow issue' : 'Follow issue'}
                      className="ml-auto flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] text-[var(--suno-ink)]"
                    >
                      {r.followedByMe ? (
                        <BellSlashIcon size={16} weight="bold" className="text-[#DF5F16]" />
                      ) : (
                        <BellIcon size={16} weight="bold" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
