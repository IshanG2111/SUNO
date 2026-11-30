import { CloudArrowUpIcon, WifiSlashIcon } from '@phosphor-icons/react';

interface OfflineBannerProps {
  isOffline: boolean;
  pendingCount: number;
  onSync: () => void;
}

export function OfflineBanner({
  isOffline,
  pendingCount,
  onSync,
}: OfflineBannerProps) {
  if (!isOffline && pendingCount === 0) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 rounded-[12px] border border-[#D68A18]/60 bg-[#D68A18]/15 px-3.5 py-2.5 text-xs font-medium text-[var(--suno-ink)]"
    >
      <span className="inline-flex items-center gap-2">
        {isOffline ? (
          <WifiSlashIcon size={16} weight="bold" className="text-[#D68A18]" />
        ) : (
          <CloudArrowUpIcon size={16} weight="bold" className="text-[#1E6F36]" />
        )}
        <span>
          {isOffline
            ? 'Offline mode - reports save locally as Pending Sync.'
            : `${pendingCount} local report(s) waiting to sync.`}
        </span>
      </span>

      {!isOffline && pendingCount > 0 && (
        <button
          type="button"
          onClick={onSync}
          className="min-h-[32px] rounded-[12px] bg-[#1C241E] px-3 text-[11px] font-semibold text-[#FAF4E8]"
        >
          Sync now
        </button>
      )}
    </div>
  );
}
