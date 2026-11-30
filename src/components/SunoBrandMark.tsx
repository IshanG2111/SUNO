interface SunoBrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Custom SUNO brand emblem displaying the official civic voice-map mark.
 */
export function SunoBrandMark({ size = 40, className = '' }: SunoBrandMarkProps) {
  return (
    <img
      src="/suno-logo.png"
      alt="SUNO logo"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-[24%] object-cover shadow-sm ring-1 ring-[#D8D4C8]/80 dark:ring-[#3A433D] ${className}`.trim()}
      decoding="async"
    />
  );
}
