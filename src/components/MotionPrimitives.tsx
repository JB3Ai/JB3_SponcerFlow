import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export const SMOOTH_EASE = [0.16, 1, 0.3, 1] as const;

export const TAB_TRANSITION = {
  duration: 0.24,
  ease: SMOOTH_EASE,
};

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  maxWidthClass?: string;
  accentGlowClass?: string;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  maxWidthClass = 'max-w-2xl',
  accentGlowClass = 'via-indigo-400/70',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            key="modal-panel"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: SMOOTH_EASE }}
            onClick={(e) => e.stopPropagation()}
            className={`relative modal-surface border border-indigo-500/20 rounded-2xl w-full ${maxWidthClass} overflow-hidden text-slate-100 flex flex-col max-h-[90vh]`}
          >
            {/* Luminous top rim accent */}
            <div
              aria-hidden="true"
              className={`pointer-events-none h-[1px] w-full bg-gradient-to-r from-transparent ${accentGlowClass} to-transparent shrink-0`}
            />
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
