import { useMemo, useState } from 'react';
import {
  CloudArrowUpIcon,
  CopyIcon,
  LockSimpleIcon,
  MapPinIcon,
  MicrophoneIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import { getCategoryLabel, getStatusLabel } from '../lib/i18n';
import { getOrCreateDeviceToken } from '../lib/privacy';
import { formatExactTimestamp } from '../lib/storage';
import { getUiText } from '../lib/translations';
import type {
  CivicReport,
  DraftReport,
  UiLanguageCode,
} from '../types/suno';
import { CategoryIcon } from './CategoryIcon';
import { EmptyState } from './EmptyState';
import { ProvenanceBadge } from './ProvenanceBadge';

interface PrivateActivityViewProps {
  reports: CivicReport[];
  drafts: DraftReport[];
  uiLang: UiLanguageCode;
  isOffline: boolean;
  onSyncPending: () => void;
  onSelectReport: (report: CivicReport) => void;
  onResumeDraft: (draft: DraftReport) => void;
  onDeleteDraft: (draftId: string) => void;
  onDeleteOwnReport: (reportId: string) => void;
  onStartNewReport: () => void;
  onCopyToken: (msg: string) => void;
}

export function PrivateActivityView({
  reports,
  drafts,
  uiLang,
  isOffline,
  onSyncPending,
  onSelectReport,
  onResumeDraft,
  onDeleteDraft,
  onDeleteOwnReport,
  onStartNewReport,
  onCopyToken,
}: PrivateActivityViewProps) {
  const [subTab, setSubTab] = useState<'submitted' | 'drafts' | 'followed'>(
    'submitted',
  );
  const uiText = getUiText(uiLang);
  const deviceToken = useMemo(() => getOrCreateDeviceToken(), []);

  const mySubmitted = useMemo(
    () =>
      reports.filter(
        (r) => r.createdByMe || r.provenance === 'real_submission',
      ),
    [reports],
  );
  const pendingOrFailed = useMemo(
    () =>
      mySubmitted.filter(
        (r) => r.syncState === 'pending_sync' || r.syncState === 'failed',
      ),
    [mySubmitted],
  );
  const followedIssues = useMemo(
    () => reports.filter((r) => r.followedByMe || r.mySignals.length > 0),
    [reports],
  );

  const handleCopyDeviceToken = async () => {
    try {
      await navigator.clipboard?.writeText(deviceToken);
      onCopyToken('Private device recovery token copied');
    } catch {
      onCopyToken('Token ready');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-[22px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-5 shadow-[0_2px_12px_rgba(31,38,33,0.04)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <LockSimpleIcon size={18} weight="fill" className="text-[#1E6F36]" />
              <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--suno-ink)]">
                {uiText.activityTitle}
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[var(--suno-ink-muted)]">
              {uiText.activitySub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyDeviceToken()}
            title={deviceToken}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] px-2.5 text-[11px] font-semibold text-[var(--suno-ink)]"
          >
            <CopyIcon size={13} weight="bold" />
            <span>{uiText.privateTokenBtn}</span>
          </button>
        </div>

        {pendingOrFailed.length > 0 && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-[12px] border border-[#D68A18]/50 bg-[#D68A18]/15 p-3 text-xs font-medium text-[var(--suno-ink)]">
            <span className="inline-flex items-center gap-1.5">
              <CloudArrowUpIcon size={16} weight="bold" className="text-[#D68A18]" />
              {pendingOrFailed.length} report(s) pending sync
            </span>
            {!isOffline && (
              <button
                type="button"
                onClick={onSyncPending}
                className="rounded-[8px] bg-[#1C241E] px-3 py-1.5 text-[11px] font-semibold text-[#FAF4E8]"
              >
                Retry Sync
              </button>
            )}
          </div>
        )}

        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-[12px] bg-[var(--suno-surface-muted)] p-1">
          <button
            type="button"
            onClick={() => setSubTab('submitted')}
            className={`min-h-[42px] rounded-[10px] px-2 text-xs font-semibold transition ${
              subTab === 'submitted'
                ? 'bg-[var(--suno-surface)] text-[var(--suno-ink)] shadow-sm'
                : 'text-[var(--suno-ink-muted)]'
            }`}
          >
            {uiText.tabSubmitted} ({mySubmitted.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('drafts')}
            className={`min-h-[42px] rounded-[10px] px-2 text-xs font-semibold transition ${
              subTab === 'drafts'
                ? 'bg-[var(--suno-surface)] text-[var(--suno-ink)] shadow-sm'
                : 'text-[var(--suno-ink-muted)]'
            }`}
          >
            {uiText.tabDrafts} ({drafts.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('followed')}
            className={`min-h-[42px] rounded-[10px] px-2 text-xs font-semibold transition ${
              subTab === 'followed'
                ? 'bg-[var(--suno-surface)] text-[var(--suno-ink)] shadow-sm'
                : 'text-[var(--suno-ink-muted)]'
            }`}
          >
            {uiText.tabFollowed} ({followedIssues.length})
          </button>
        </div>
      </div>

      {subTab === 'drafts' ? (
        drafts.length === 0 ? (
          <EmptyState
            title="No saved drafts"
            description="Incomplete reports saved while reviewing appear here so you can finish them later."
          />
        ) : (
          <div className="space-y-2.5">
            {drafts.map((d) => (
              <div
                key={d.id}
                className="rounded-[20px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
                    Draft - {getCategoryLabel(d.category, uiLang, true)}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--suno-ink-muted)]">
                    {formatExactTimestamp(d.updatedAt)}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[var(--suno-ink)]">
                  {d.summary || d.transcript}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onResumeDraft(d)}
                    className="min-h-[42px] flex-1 rounded-[12px] bg-[#DF5F16] px-4 text-xs font-semibold text-white"
                  >
                    Resume Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDraft(d.id)}
                    aria-label="Delete draft"
                    className="flex h-[42px] w-[42px] items-center justify-center rounded-[12px] border border-[var(--suno-border)] text-[var(--suno-ink-muted)]"
                  >
                    <TrashIcon size={16} weight="bold" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        (() => {
          const list = subTab === 'submitted' ? mySubmitted : followedIssues;
          if (list.length === 0) {
            return (
              <EmptyState
                title={
                  subTab === 'submitted'
                    ? 'No reports submitted from this device yet'
                    : 'Not following any neighbourhood issues yet'
                }
                description={
                  subTab === 'submitted'
                    ? 'Tap Report an issue and speak naturally to create your first anonymous report.'
                    : 'Tap the bell icon or corroborate an issue on the map to track updates privately.'
                }
                action={
                  subTab === 'submitted' ? (
                    <button
                      type="button"
                      onClick={onStartNewReport}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-[28px] bg-[#DF5F16] px-6 text-sm font-semibold text-white"
                    >
                      <MicrophoneIcon size={18} weight="fill" />
                      <span>Report an issue</span>
                    </button>
                  ) : undefined
                }
              />
            );
          }

          return (
            <div className="divide-y divide-[var(--suno-border)] overflow-hidden rounded-[20px] border border-[var(--suno-border)] bg-[var(--suno-surface)]">
              {list.map((r) => (
                <div key={r.id} className="p-4">
                  <button
                    type="button"
                    onClick={() => onSelectReport(r)}
                    className="flex w-full items-start gap-3 text-left"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--suno-surface-muted)] text-[var(--suno-ink)]">
                      <CategoryIcon category={r.category} size={20} weight="duotone" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                        <span className="font-mono font-semibold text-[var(--suno-ink-muted)]">
                          {r.id}
                        </span>
                        <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
                        <ProvenanceBadge provenance={r.provenance} compact />
                        {r.syncState === 'pending_sync' && (
                          <>
                            <span className="text-[var(--suno-border)]" aria-hidden="true">/</span>
                            <span className="font-semibold text-[#8A5600] dark:text-[#F8D08B]">
                              Pending sync
                            </span>
                          </>
                        )}
                        <span className="ml-auto rounded-[6px] border border-[var(--suno-border)] px-2 py-0.5 text-[11px] font-semibold text-[var(--suno-ink)]">
                          {getStatusLabel(r.status, uiLang)}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-[var(--suno-ink)]">
                        {r.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--suno-ink-muted)]">
                        <MapPinIcon size={12} weight="fill" className="text-[#DF5F16]" />
                        <span className="truncate">{r.location.areaName}</span>
                        <span className="ml-auto font-mono text-[11px]">
                          {formatExactTimestamp(r.updatedAt)}
                        </span>
                      </p>
                    </div>
                  </button>

                  {subTab === 'submitted' && r.createdByMe && (
                    <div className="mt-2.5 flex justify-end border-t border-[var(--suno-border)] pt-2">
                      <button
                        type="button"
                        onClick={() => onDeleteOwnReport(r.id)}
                        className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-[var(--suno-ink-muted)] hover:text-[#B84722]"
                      >
                        <TrashIcon size={14} weight="bold" />
                        <span>Remove my report</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        })()
      )}
    </div>
  );
}
