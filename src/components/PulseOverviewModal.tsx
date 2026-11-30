import { ChartBarIcon, FireIcon, MapPinIcon, XIcon } from '@phosphor-icons/react';
import { CATEGORY_META, getCategoryLabel } from '../lib/i18n';
import { getUiText } from '../lib/translations';
import type {
  CivicCategory,
  CivicReport,
  NeighbourhoodPulseStats,
  RecurringHotspot,
  UiLanguageCode,
} from '../types/suno';
import { CategoryIcon } from './CategoryIcon';

interface PulseOverviewModalProps {
  areaLabel: string;
  pulse: NeighbourhoodPulseStats;
  reports: CivicReport[];
  uiLang: UiLanguageCode;
  onSelectHotspot: (hotspot: RecurringHotspot) => void;
  onFilterByPulse: (key: 'active' | 'hotspots' | 'week' | 'verified') => void;
  onClose: () => void;
}

export function PulseOverviewModal({
  areaLabel,
  pulse,
  reports,
  uiLang,
  onSelectHotspot,
  onFilterByPulse,
  onClose,
}: PulseOverviewModalProps) {
  const uiText = getUiText(uiLang);
  const categoryBreakdown = (
    Object.keys(CATEGORY_META) as CivicCategory[]
  )
    .map((cat) => ({
      cat,
      count: reports.filter((r) => r.category === cat).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const maxCatCount = Math.max(1, categoryBreakdown[0]?.count ?? 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C241E]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Neighbourhood Pulse and Civic Memory"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-[22px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] shadow-2xl sm:rounded-[22px]">
        <div className="suno-kantha-strip" />

        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--suno-accent-text)]">
                <ChartBarIcon size={15} weight="bold" />
                <span>{uiText.pulseTitle}</span>
              </div>
              <h2 className="mt-0.5 font-[var(--font-display)] text-xl font-bold text-[var(--suno-ink)]">
                {uiText.pulseSubtitle}
              </h2>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--suno-ink-muted)]">
                <MapPinIcon size={13} weight="fill" className="text-[#DF5F16]" />
                <span>{areaLabel}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Neighbourhood Pulse"
              className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] text-[var(--suno-ink)]"
            >
              <XIcon size={18} weight="bold" />
            </button>
          </div>

          {/* 2x2 Color-Coded KPI Grid inspired by Mockup Screen 10 */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onFilterByPulse('active');
                onClose();
              }}
              className="rounded-[16px] border border-[#DF5F16]/30 bg-[#FDECE1] p-3.5 text-left transition hover:border-[#DF5F16] dark:bg-[#3B2214]"
            >
              <p className="font-mono text-2xl font-bold text-[#C54F0D] dark:text-[#F99D69]">
                {pulse.activeIssues.length}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[var(--suno-ink)]">
                {uiText.kpiActive}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                onFilterByPulse('hotspots');
                onClose();
              }}
              className="rounded-[16px] border border-[#C43E22]/30 bg-[#FCE8E3] p-3.5 text-left transition hover:border-[#C43E22] dark:bg-[#3A1E1B]"
            >
              <p className="font-mono text-2xl font-bold text-[#B83217] dark:text-[#F79683]">
                {pulse.recurringHotspots.length}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[var(--suno-ink)]">
                {uiText.kpiHotspots}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                onFilterByPulse('week');
                onClose();
              }}
              className="rounded-[16px] border border-[#256E7D]/30 bg-[#E6F2F4] p-3.5 text-left transition hover:border-[#256E7D] dark:bg-[#193036]"
            >
              <p className="font-mono text-2xl font-bold text-[#1D5A67] dark:text-[#7AC6D6]">
                {pulse.newlyReportedThisWeek.length}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[var(--suno-ink)]">
                {uiText.kpiWeek}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                onFilterByPulse('verified');
                onClose();
              }}
              className="rounded-[16px] border border-[#1E6F36]/30 bg-[#E5F3E8] p-3.5 text-left transition hover:border-[#1E6F36] dark:bg-[#183020]"
            >
              <p className="font-mono text-2xl font-bold text-[#17592B] dark:text-[#6AD18B]">
                {pulse.verifiedResolutions.length}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[var(--suno-ink)]">
                {uiText.kpiFixed}
              </p>
            </button>
          </div>

          {/* Top Issues Breakdown */}
          <div className="mt-4 rounded-[18px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
              {uiText.topIssuesHeading}
            </h3>
            <div className="mt-3 space-y-2.5">
              {categoryBreakdown.map(({ cat, count }) => {
                const meta = CATEGORY_META[cat];
                const pct = Math.round((count / maxCatCount) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="inline-flex items-center gap-2 text-[var(--suno-ink)]">
                        <CategoryIcon category={cat} size={15} />
                        <span>{getCategoryLabel(cat, uiLang)}</span>
                      </span>
                      <span className="font-mono text-[var(--suno-ink)]">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--suno-surface-muted)]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: meta.colorHex,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recurring Hotspot Highlight */}
          {pulse.recurringHotspots.length > 0 && (
            <div className="mt-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
                {uiText.hotspotsHeading}
              </h3>
              {pulse.recurringHotspots.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    onSelectHotspot(hs);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-[#D68A18]/45 bg-[var(--suno-surface)] p-3.5 text-left transition hover:border-[#DF5F16]"
                >
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--suno-ink)]">
                      <FireIcon size={16} weight="fill" className="text-[#DF5F16]" />
                      <span>{hs.title}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--suno-ink-muted)]">
                      {hs.areaName} - {hs.reportCount} reports ({hs.windowLabel})
                    </p>
                  </div>
                  <span className="shrink-0 rounded-[8px] border border-[#E06324]/40 bg-[var(--suno-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--suno-accent-text)]">
                    {uiText.briefBtn}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
