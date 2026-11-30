/**
 * Delicate Indian civic architectural skyline accent inspired by New Delhi's
 * public monuments, roadside neem trees, streetlamps, and neighbourhood roads.
 */
export function IndianSkylineAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none w-full select-none ${className}`.trim()}
      aria-hidden="true"
    >
      {/* Distant low cityscape */}
      <path
        d="M12 62V44H28V38H44V62M268 62V42H284V34H302V48H322V40H346V62"
        fill="#D8CEBA"
        fillOpacity="0.45"
      />
      {/* Left neem tree cluster */}
      <circle cx="56" cy="40" r="14" fill="#6D9473" fillOpacity="0.38" />
      <circle cx="72" cy="44" r="11" fill="#17592B" fillOpacity="0.28" />
      <path d="M62 46V62M71 48V62" stroke="#5E7B62" strokeWidth="2" strokeLinecap="round" opacity="0.55" />

      {/* Central archway monument silhouette (India Gate homage) */}
      <path
        d="M152 62V30H158V22H168V17H192V22H202V30H208V62H192V44C192 36.8 186.6 32 180 32C173.4 32 168 36.8 168 44V62H152Z"
        fill="#DF5F16"
        fillOpacity="0.24"
        stroke="#DF5F16"
        strokeOpacity="0.42"
        strokeWidth="1.2"
      />
      <rect x="163" y="25" width="34" height="3" rx="1.5" fill="#DF5F16" fillOpacity="0.35" />

      {/* Right streetlamp & foliage */}
      <circle cx="240" cy="44" r="12" fill="#6D9473" fillOpacity="0.32" />
      <path
        d="M239 46V62"
        stroke="#5E7B62"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M288 62V26C288 21.5 284 19 279 19H272"
        stroke="#17592B"
        strokeOpacity="0.48"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="272" cy="22" r="2.8" fill="#D68A18" fillOpacity="0.7" />

      {/* Winding neighbourhood road foreground */}
      <path
        d="M0 64C78 58 140 57 180 62C220 67 288 60 360 63V72H0V64Z"
        fill="#EFE5D3"
      />
      <path
        d="M0 64C78 58 140 57 180 62C220 67 288 60 360 63"
        stroke="#DF5F16"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />
    </svg>
  );
}
