import { CheckCircleIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  const reduce = useReducedMotion();
  if (!message) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-20 z-[60] w-full max-w-sm -translate-x-1/2 px-4"
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 rounded-[14px] border border-[#1E6F36]/40 bg-[#1C241E] px-4 py-3 text-xs font-medium text-[#FAF4E8] shadow-lg"
      >
        <CheckCircleIcon size={18} weight="fill" className="shrink-0 text-[#3B9657]" />
        <span>{message}</span>
      </motion.div>
    </div>
  );
}
