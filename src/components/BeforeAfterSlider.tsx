import { useState } from 'react';
import { ArrowsLeftRightIcon, ColumnsIcon } from '@phosphor-icons/react';
import { RESOLUTION_STATE_LABELS } from '../lib/i18n';
import { formatExactTimestamp } from '../lib/storage';
import type { EvidenceMedia, ResolutionVerificationState } from '../types/suno';

interface BeforeAfterSliderProps {
  beforeEvidence: EvidenceMedia;
  afterEvidence: EvidenceMedia;
  resolutionState: ResolutionVerificationState;
}

export function BeforeAfterSlider({
  beforeEvidence,
  afterEvidence,
  resolutionState,
}: BeforeAfterSliderProps) {
  const [splitPct, setSplitPct] = useState(50);
  const [viewMode, setViewMode] = useState<'slider' | 'side_by_side'>('slider');
  const resMeta = RESOLUTION_STATE_LABELS[resolutionState];

  return (
    <div className="space-y-2.5 rounded-[20px] border border-[var(--suno-border)] bg-[var(--suno-canvas)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--suno-ink-muted)]">
            Before &amp; After Comparison
          </p>
          <span
            className={`mt-1 inline-flex items-center gap-1.5 text-xs font-semibold ${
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
        </div>

        <button
          type="button"
          onClick={() =>
            setViewMode((m) => (m === 'slider' ? 'side_by_side' : 'slider'))
          }
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[12px] border border-[var(--suno-border)] bg-[var(--suno-surface)] px-3 text-xs font-medium text-[var(--suno-ink)]"
        >
          {viewMode === 'slider' ? (
            <>
              <ColumnsIcon size={14} weight="bold" />
              <span>Side-by-side</span>
            </>
          ) : (
            <>
              <ArrowsLeftRightIcon size={14} weight="bold" />
              <span>Slider</span>
            </>
          )}
        </button>
      </div>

      {viewMode === 'slider' ? (
        <div className="space-y-2">
          <div className="relative h-56 w-full overflow-hidden rounded-[12px] border border-[var(--suno-border)]">
            {/* After image (base layer) */}
            <img
              src={afterEvidence.url}
              alt="After update photo"
              className="h-full w-full object-cover"
            />
            {/* Before image clipped cleanly */}
            <div
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${splitPct}%` }}
            >
              <img
                src={beforeEvidence.url}
                alt="Before original report photo"
                className="h-56 max-w-none object-cover"
                style={{ width: '100%', minWidth: '320px' }}
              />
            </div>

            {/* Divider line */}
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
              style={{ left: `${splitPct}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#1C241E] text-white shadow">
                <ArrowsLeftRightIcon size={14} weight="bold" />
              </div>
            </div>

            <span className="absolute bottom-2 left-2 rounded bg-[#1C241E]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
              Before ({formatExactTimestamp(beforeEvidence.capturedAt)})
            </span>
            <span className="absolute bottom-2 right-2 rounded bg-[#1E6F36]/95 px-2 py-0.5 text-[10px] font-semibold text-white">
              After ({formatExactTimestamp(afterEvidence.capturedAt)})
            </span>
          </div>

          <input
            type="range"
            min={5}
            max={95}
            value={splitPct}
            aria-label="Before and after comparison slider"
            onChange={(e) => setSplitPct(Number(e.target.value))}
            className="h-6 w-full cursor-pointer accent-[#DF5F16]"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <img
              src={beforeEvidence.url}
              alt="Before evidence"
              className="h-40 w-full rounded-[12px] border border-[var(--suno-border)] object-cover"
            />
            <p className="mt-1 text-[11px] font-semibold text-[var(--suno-ink)]">
              Before - {formatExactTimestamp(beforeEvidence.capturedAt)}
            </p>
          </div>
          <div>
            <img
              src={afterEvidence.url}
              alt="After evidence"
              className="h-40 w-full rounded-[12px] border border-[var(--suno-border)] object-cover"
            />
            <p className="mt-1 text-[11px] font-semibold text-[#17592B] dark:text-[#6AD18B]">
              After - {formatExactTimestamp(afterEvidence.capturedAt)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
