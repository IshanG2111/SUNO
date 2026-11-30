import { renderToStaticMarkup } from 'react-dom/server';
import { CATEGORY_META } from '../lib/i18n';
import type {
  CivicCategory,
  ResolutionVerificationState,
  UrgencyLevel,
} from '../types/suno';

interface CategoryIconProps {
  category: CivicCategory;
  size?: number;
  weight?: 'regular' | 'bold' | 'duotone' | 'fill';
  className?: string;
}

/**
 * Custom two-tone civic iconography tailored for Indian street issues:
 * crisp geometric silhouettes designed for legibility from 14px chips to 48px map pins.
 */
export function CategoryIcon({
  category,
  size = 22,
  className = '',
}: CategoryIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className,
    'aria-hidden': true as const,
  };

  switch (category) {
    case 'pothole':
      // Perspective road with jagged asphalt crater & water puddle
      return (
        <svg {...common}>
          <path
            d="M4 19L8 5H16L20 19H4Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 6.5V9"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M7.5 14.5C8.2 12.6 10.6 12 12.6 12.5C14.7 13 16.8 12.8 16.5 15.1C16.2 17 13.7 17.5 11.4 17.2C9.1 16.9 7 16.1 7.5 14.5Z"
            fill="currentColor"
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'garbage':
      // Overflowing street bin with tilted lid and waste mound
      return (
        <svg {...common}>
          <path
            d="M6.5 9.5H17.5L16.3 20H7.7L6.5 9.5Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 7.2L16.5 4.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M8.8 9.2C8.8 7.5 10.4 6.5 12 7.2C13.4 6.4 15.3 7.3 15.2 9.2"
            fill="currentColor"
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M10.2 13V16.8M13.8 13V16.8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'blocked_drain':
      // Slotted storm grate with backed-up swirling water wave
      return (
        <svg {...common}>
          <rect
            x="4"
            y="13"
            width="16"
            height="7"
            rx="2"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M8 15.5V18M12 15.5V18M16 15.5V18"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M4 9.5C5.6 8 7.4 8 9 9.5C10.6 11 12.4 11 14 9.5C15.6 8 17.4 8 20 9.5"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <path
            d="M6.5 6C7.8 5 9.2 5 10.5 6C11.8 7 13.2 7 14.5 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      );

    case 'water_leak':
      // Cracked water pipe joint spraying pressurized droplets
      return (
        <svg {...common}>
          <path
            d="M3.5 10H10.5V14H3.5"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 8.5V15.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M14.5 9.5C16.2 11.4 16.8 12.6 16.8 14C16.8 15.4 15.7 16.5 14.3 16.5C12.9 16.5 11.8 15.4 11.8 14C11.8 12.6 12.7 11.3 14.5 9.5Z"
            fill="currentColor"
            fillOpacity="0.3"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M18.6 6.8C19.6 8.2 20.1 9.1 20.1 10.1C20.1 11.1 19.3 11.9 18.3 11.9C17.3 11.9 16.5 11.1 16.5 10.1C16.5 9.1 17.2 8.1 18.6 6.8Z"
            fill="currentColor"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'streetlight':
      // Curved Indian streetlamp pole with unlit fixture & fault spark
      return (
        <svg {...common}>
          <path
            d="M6.5 20V8.5C6.5 5.8 8.5 4.5 11.2 4.5H15.5"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <rect
            x="14"
            y="4.5"
            width="5.5"
            height="3.2"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M16.5 10.2L14.5 13.5H17.5L15.5 17"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 20H9.5"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'footpath':
      // Stepped sidewalk curb with tilted broken paving slab
      return (
        <svg {...common}>
          <path
            d="M3.5 15.5H11.5L13 19.5H3.5V15.5Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12.2 13.5L19.5 10.2L20.8 14.2L13.6 17.4L12.2 13.5Z"
            fill="currentColor"
            fillOpacity="0.3"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M7 10.5L9 7.5M10.5 11.5L13 9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'public_hazard':
      // Open manhole rim with warning diamond & hazard mark
      return (
        <svg {...common}>
          <ellipse
            cx="12"
            cy="17"
            rx="7.5"
            ry="3"
            fill="currentColor"
            fillOpacity="0.26"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M12 4.5L17.5 13.5H6.5L12 4.5Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M12 8.2V10.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12.5" r="0.8" fill="currentColor" />
        </svg>
      );

    default:
      // Civic voice ripple megaphone
      return (
        <svg {...common}>
          <path
            d="M5 10.5V13.5L14.5 17V7L5 10.5Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 14.5L9 19"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M17.5 9.5C18.5 10.8 18.5 13.2 17.5 14.5M20 7.5C21.6 10 21.6 14 20 16.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function renderCategoryMarkerHtml(
  category: CivicCategory,
  options: {
    selected?: boolean;
    highlightedDuplicate?: boolean;
    resolutionState?: ResolutionVerificationState;
    createdByMe?: boolean;
    urgency?: UrgencyLevel;
    count?: number;
  },
): string {
  const meta = CATEGORY_META[category];
  const resolved =
    options.resolutionState === 'community_verified' ||
    options.resolutionState === 'resolution_evidence_confirmed';
  const fill = resolved ? '#1E6F36' : meta.colorHex;
  const scale =
    options.selected || options.highlightedDuplicate ? 'scale(1.14)' : 'scale(1)';

  let outerRing = '0 6px 14px rgba(28, 36, 30, 0.24)';
  if (options.highlightedDuplicate) {
    outerRing =
      '0 0 0 6px rgba(223, 95, 22, 0.36), 0 10px 20px rgba(28, 36, 30, 0.3)';
  } else if (options.selected) {
    outerRing =
      '0 0 0 5px rgba(28, 36, 30, 0.26), 0 10px 20px rgba(28, 36, 30, 0.28)';
  } else if (!resolved && options.urgency === 'urgent') {
    outerRing =
      '0 0 0 4px rgba(214, 138, 24, 0.52), 0 6px 14px rgba(28, 36, 30, 0.24)';
  }

  const iconSvg = renderToStaticMarkup(
    <CategoryIcon category={category} size={19} />,
  );

  const countBadge =
    options.count && options.count > 1
      ? `<span style="position:absolute;top:-5px;right:-6px;background:#1C241E;color:#FAF4E8;font-size:10px;font-weight:700;min-width:18px;height:18px;border-radius:9999px;display:flex;align-items:center;justify-content:center;padding:0 4px;border:2px solid #FFFDF8;">${options.count}</span>`
      : '';

  const mineChip = options.createdByMe
    ? `<span style="position:absolute;top:-6px;left:-6px;background:#22763F;color:#FFFFFF;font-size:8px;font-weight:700;padding:1px 4px;border-radius:5px;border:1.5px solid #FFFDF8;">MY</span>`
    : '';

  const labelChip =
    options.selected || options.highlightedDuplicate
      ? `<span style="position:absolute;top:45px;left:50%;transform:translateX(-50%);background:rgba(255,255,255,0.97);color:#1F2621;font-size:10px;font-weight:700;padding:2px 7px;border-radius:8px;white-space:nowrap;border:1px solid #DF5F16;box-shadow:0 4px 10px rgba(31,38,33,0.14);">${meta.shortLabel.en}</span>`
      : '';

  // Verified resolved markers use a rounded shield-diamond shape; open markers use sculpted cartographic teardrop pins
  if (resolved) {
    return `
      <div style="position:relative;width:40px;height:40px;display:flex;flex-direction:column;align-items:center;transform:${scale};transition:transform 150ms ease;">
        <div style="position:relative;width:36px;height:36px;border-radius:11px;background:${fill};color:#FFFFFF;border:2.5px solid #FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:${outerRing};">
          ${iconSvg}
          ${countBadge}
          ${mineChip}
        </div>
        ${labelChip}
      </div>
    `;
  }

  return `
    <div style="position:relative;width:40px;height:44px;display:flex;flex-direction:column;align-items:center;transform:${scale};transition:transform 150ms ease;">
      <div style="position:relative;width:36px;height:36px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);background:${fill};color:#FFFFFF;border:2.5px solid #FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:${outerRing};">
        <div style="transform:rotate(45deg);display:flex;align-items:center;justify-content:center;">
          ${iconSvg}
        </div>
      </div>
      ${countBadge}
      ${mineChip}
      ${labelChip}
    </div>
  `;
}

export function renderClusterMarkerHtml(
  count: number,
  hasUrgent: boolean,
): string {
  const bg = hasUrgent ? '#DF5F16' : '#1C241E';
  const ringColor = hasUrgent ? 'rgba(223, 95, 22, 0.28)' : 'rgba(23, 89, 43, 0.2)';

  return `
    <div style="width:52px;height:52px;border-radius:9999px;background:${ringColor};display:flex;align-items:center;justify-content:center;">
      <div style="width:40px;height:40px;border-radius:9999px;background:${bg};color:#FFFFFF;border:2.5px solid #FFFDF8;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;box-shadow:0 6px 14px rgba(28,36,30,0.28);">
        <span style="font-size:14px;font-weight:700;">${count}</span>
        <span style="font-size:8px;font-weight:600;opacity:0.9;">issues</span>
      </div>
    </div>
  `;
}

export function renderPickerPinHtml(): string {
  return `
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translateY(-10px);">
      <div style="width:42px;height:42px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);background:#DF5F16;color:#FFFFFF;border:3px solid #FFFDF8;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 22px rgba(223,95,22,0.42);">
        <div style="transform:rotate(45deg);width:12px;height:12px;border-radius:9999px;background:#FAF4E8;"></div>
      </div>
      <div style="width:10px;height:4px;border-radius:9999px;background:rgba(28,36,30,0.35);margin-top:5px;"></div>
    </div>
  `;
}
