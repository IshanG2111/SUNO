import { getCategoryLabel } from '../lib/i18n';
import { getUiText } from '../lib/translations';
import type { CivicCategory, UiLanguageCode } from '../types/suno';
import { CategoryIcon } from './CategoryIcon';

const FILTER_ORDER: Array<CivicCategory | 'all'> = [
  'all',
  'pothole',
  'blocked_drain',
  'water_leak',
  'garbage',
  'streetlight',
  'footpath',
  'public_hazard',
];

interface CategoryFilterProps {
  selected: CivicCategory | 'all';
  counts: Record<string, number>;
  uiLang: UiLanguageCode;
  onSelect: (category: CivicCategory | 'all') => void;
}

export function CategoryFilter({
  selected,
  counts,
  uiLang,
  onSelect,
}: CategoryFilterProps) {
  const uiText = getUiText(uiLang);
  return (
    <div
      className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
      role="group"
      aria-label="Filter map markers by category"
    >
      {FILTER_ORDER.map((cat) => {
        const active = selected === cat;
        const label =
          cat === 'all' ? uiText.catAll : getCategoryLabel(cat, uiLang, true);
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect(cat)}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[8px] border px-3 text-xs font-semibold transition ${
              active
                ? 'border-[#17592B] bg-[#17592B] text-white shadow-xs dark:border-[#2E8B4A] dark:bg-[#2E8B4A]'
                : 'border-[var(--suno-border)] bg-[var(--suno-surface)] text-[var(--suno-ink)] hover:border-[#DF5F16]/60'
            }`}
          >
            {cat !== 'all' && (
              <CategoryIcon
                category={cat}
                size={15}
                weight={active ? 'fill' : 'duotone'}
                className={active ? 'text-white' : 'text-[var(--suno-accent)]'}
              />
            )}
            <span>{label}</span>
            <span className="font-mono text-[11px] opacity-80">
              {counts[cat] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}
