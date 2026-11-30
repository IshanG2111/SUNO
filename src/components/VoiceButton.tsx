import { MicrophoneIcon, StopCircleIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';

interface VoiceButtonProps {
  listening: boolean;
  label?: string;
  size?: 'floating' | 'hero';
  onClick: () => void;
  ariaLabel?: string;
}

export function VoiceButton({
  listening,
  label,
  size = 'floating',
  onClick,
  ariaLabel,
}: VoiceButtonProps) {
  const reduce = useReducedMotion();

  if (size === 'hero') {
    return (
      <div className="relative flex h-32 w-32 items-center justify-center">
        {/* Soft concentric Khadi-Terracotta halo inspired by SUNO voice rings */}
        <span
          aria-hidden="true"
          className="absolute h-32 w-32 rounded-full bg-[#DF5F16]/12"
        />
        <span
          aria-hidden="true"
          className="absolute h-26 w-26 rounded-full bg-[#DF5F16]/22"
        />
        {listening && !reduce && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.24, 1], opacity: [0.46, 0.14, 0.46] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute h-32 w-32 rounded-full bg-[#DF5F16]/35"
          />
        )}
        <button
          type="button"
          onClick={onClick}
          aria-label={
            ariaLabel ||
            (listening ? 'Stop voice recording' : 'Start speaking your report')
          }
          className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full text-white shadow-xl transition active:scale-95 ${
            listening
              ? 'bg-[#B83B0A] hover:bg-[#9E3106]'
              : 'bg-[#DF5F16] hover:bg-[#C54F0D]'
          }`}
        >
          {listening ? (
            <StopCircleIcon size={40} weight="fill" />
          ) : (
            <MicrophoneIcon size={40} weight="fill" />
          )}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || label || 'Report an issue by voice'}
      className="inline-flex h-12 min-w-[56px] max-w-[230px] flex-1 items-center justify-center gap-2.5 rounded-[12px] bg-[#E06324] px-5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#C85116] active:scale-[0.98]"
    >
      <MicrophoneIcon size={20} weight="fill" />
      {label && <span>{label}</span>}
    </button>
  );
}
