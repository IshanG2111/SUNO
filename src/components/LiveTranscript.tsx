import type { UncertainWordSpan } from '../types/suno';

interface LiveTranscriptProps {
  interimText: string;
  uncertainSpans?: UncertainWordSpan[];
  placeholder?: string;
}

export function LiveTranscript({
  interimText,
  uncertainSpans,
  placeholder = 'Your words appear here as you speak...',
}: LiveTranscriptProps) {
  const hasUncertain = Boolean(
    uncertainSpans && uncertainSpans.some((s) => s.uncertain),
  );

  return (
    <div className="rounded-[14px] border border-[var(--suno-border)] bg-[var(--suno-surface)] p-3.5 text-sm leading-relaxed text-[var(--suno-ink)]">
      {uncertainSpans && hasUncertain ? (
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#A53C06] dark:text-[#F99D69]">
            Uncertain words highlighted
          </p>
          <p>
            {uncertainSpans.map((span, i) =>
              span.uncertain ? (
                <mark
                  key={i}
                  className="rounded bg-[#D68A18]/25 px-1 text-[#8E5600] underline decoration-[#D68A18] decoration-wavy dark:text-[#F8D08B]"
                >
                  {span.text}
                </mark>
              ) : (
                <span key={i}>{span.text}</span>
              ),
            )}
          </p>
        </div>
      ) : (
        <p
          className={
            interimText ? 'text-[var(--suno-ink)]' : 'text-[var(--suno-ink-muted)]'
          }
        >
          {interimText || placeholder}
        </p>
      )}
    </div>
  );
}
