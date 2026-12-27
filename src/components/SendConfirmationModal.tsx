import React from 'react';
import { Mail, Send, X } from 'lucide-react';
import { ModalShell } from './MotionPrimitives';

interface SendConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  recipientEmail: string;
  subject: string;
  bodySnippet: string;
}

export const SendConfirmationModal: React.FC<SendConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  recipientEmail,
  subject,
  bodySnippet,
}) => {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-md"
      accentGlowClass="via-emerald-400/75"
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/90 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/25 glow-indigo-sm">
            <Mail className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-sm text-white">{title}</h3>
        </div>
        <button
          onClick={onClose}
          aria-label="Close Confirmation"
          className="p-1 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Details */}
      <div className="p-5 space-y-3 text-xs">
        <div className="p-3 bg-emerald-950/30 border border-emerald-500/25 rounded-xl space-y-0.5">
          <div className="text-slate-400 font-medium text-[11px]">Sending Account</div>
          <div className="font-mono font-semibold text-emerald-300">sponsor@jb3ai.com</div>
        </div>

        <div className="space-y-0.5">
          <div className="text-slate-400 font-medium text-[11px]">To Recipient</div>
          <div className="font-semibold text-slate-100 font-mono break-all">{recipientEmail}</div>
        </div>

        <div className="space-y-0.5">
          <div className="text-slate-400 font-medium text-[11px]">Subject Line</div>
          <div className="font-semibold text-indigo-300">{subject}</div>
        </div>

        <div className="space-y-1">
          <div className="text-slate-400 font-medium text-[11px]">Body Snippet</div>
          <p className="text-slate-300 italic bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/90 max-h-28 overflow-y-auto font-sans line-clamp-3">
            "{bodySnippet}"
          </p>
        </div>

        <p className="text-[11px] text-slate-400 bg-amber-500/5 border border-amber-500/20 rounded-lg p-2.5">
          This will dispatch a real email from your Google Workspace sponsor@jb3ai.com account using the official Gmail API.
        </p>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/90 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="px-5 py-2 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold glow-indigo-sm hover:glow-indigo transition-all duration-200 flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Confirm & Send via Gmail</span>
        </button>
      </div>
    </ModalShell>
  );
};
