import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-[20px] border border-dashed border-[var(--suno-border)] bg-[var(--suno-surface)] p-6 text-center">
      <p className="font-[var(--font-display)] text-base font-semibold text-[var(--suno-ink)]">
        {title}
      </p>
      <p className="mt-1.5 text-sm text-[var(--suno-ink-muted)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
