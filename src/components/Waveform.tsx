import { motion, useReducedMotion } from 'motion/react';

interface WaveformProps {
  bins: number[];
  active: boolean;
  tone?: 'dark' | 'light';
}

export function Waveform({ bins, active, tone = 'light' }: WaveformProps) {
  const reduce = useReducedMotion();

  return (
    <div
      className="flex h-16 items-center justify-center gap-1.5"
      aria-hidden="true"
    >
      {bins.map((bin, idx) => {
        const heightPct = active
          ? Math.round(Math.max(0.2, bin) * 100)
          : Math.round((0.2 + ((idx % 3) * 0.14)) * 100);
        return (
          <motion.span
            key={idx}
            animate={
              reduce
                ? undefined
                : { scaleY: active ? Math.max(0.26, bin) : 0.42 }
            }
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            style={{ height: `${heightPct}%` }}
            className={`w-1.5 rounded-full ${
              active
                ? 'bg-[#DF5F16]'
                : tone === 'dark'
                  ? 'bg-white/30'
                  : 'bg-[#DF5F16]/45'
            }`}
          />
        );
      })}
    </div>
  );
}
