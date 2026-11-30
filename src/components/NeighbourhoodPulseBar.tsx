import type { NeighbourhoodPulseStats } from '../types/suno';

export type PulseFilterKey =
  | 'all'
  | 'active'
  | 'week'
  | 'hotspots'
  | 'updated'
  | 'verified'
  | 'awaiting';

interface NeighbourhoodPulseBarProps {
  pulse: NeighbourhoodPulseStats;
  activeKey: PulseFilterKey;
  onSelect: (key: PulseFilterKey) => void;
}

export function NeighbourhoodPulseBar({
  pulse,
  activeKey,
  onSelect,
}: NeighbourhoodPulseBarProps) {
  const items: Array<{ key: PulseFilterKey; label: string; count: number }> = [
    { key: 'active', label: 'Active', count: pulse.activeIssues.length },
    {
      key: 'week',
      label: 'This week',
      count: pulse.newlyReportedThisWeek.length,
    },
    {
      key: 'hotspots',
      label: 'Hotspots',
      count: pulse.recurringHotspots.length,
    },
    {
      key: 'updated',
      label: 'Updated',
      count: pulse.recentlyUpdated.length,
    },
    {
      key: 'verified',
      label: 'Verified fixed',
      count: pulse.verifiedResolutions.length,
    },
    {
      key: 'awaiting',
      label: 'Awaiting verify',
      count: pulse.awaitingVerification.length,
    },
  ];

  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
      {items.map((item) => {
        const selected = activeKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelect(selected ? 'all' : item.key)}
            className={`flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-[12px] border px-3 py-1.5 text-left transition ${
              selected
                ? 'border-[#1C241E] bg-[#1C241E] text-[#FAF4E8] dark:border-[#F5F0E4] dark:bg-[#F5F0E4] dark:text-[#1C241E]'
                : 'border-[var(--suno-border)] bg-[var(--suno-surface)] text-[var(--suno-ink)]'
            }`}
          >
            <span
              className={`font-mono text-sm font-bold ${
                selected ? '' : 'text-[var(--suno-accent-text)]'
              }`}
            >
              {item.count}
            </span>
            <span className="text-[11px] font-medium opacity-85">
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
