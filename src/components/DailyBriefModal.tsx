import React from 'react';
import { motion } from 'motion/react';
import { Thread, Contact } from '../types';
import {
  X,
  Sparkles,
  Inbox,
  Clock,
  UserCheck,
  Send,
  TrendingUp,
} from 'lucide-react';
import { ModalShell, SMOOTH_EASE } from './MotionPrimitives';

interface DailyBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  threads: Thread[];
  contacts: Contact[];
  onOpenInbox: () => void;
  onBatchExecuteFollowups: () => void;
}

export const DailyBriefModal: React.FC<DailyBriefModalProps> = ({
  isOpen,
  onClose,
  threads,
  contacts,
  onOpenInbox,
  onBatchExecuteFollowups,
}) => {
  const repliesCount = threads.filter((t) => t.status === 'replied' || t.status === 'meeting-booked').length;
  const followupsReadyCount = threads.filter((t) => t.status === 'waiting' && t.sentiment === 'needs-follow-up').length;
  const draftCount = threads.filter((t) => t.status === 'draft').length;

  const getContact = (contactId: string) => contacts.find((c) => c.id === contactId);

  const pendingReplies = threads
    .filter((t) => t.status === 'replied')
    .slice(0, 3)
    .map((t) => {
      const c = getContact(t.contact_id);
      const lastMsg = t.history[t.history.length - 1];
      return {
        threadId: t.id,
        contactName: c?.name || 'Contact',
        company: c?.company || 'Organization',
        snippet: lastMsg?.body || 'Replied to campaign',
      };
    });

  const metrics = [
    {
      label: 'Replies Awaiting',
      value: repliesCount,
      icon: Inbox,
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      hoverGlow: 'hover:border-emerald-500/40 hover:shadow-[0_0_20px_-6px_rgba(16,185,129,0.35)]',
    },
    {
      label: 'Follow-Ups Ready',
      value: followupsReadyCount,
      icon: Clock,
      iconBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      hoverGlow: 'hover:border-rose-500/40 hover:shadow-[0_0_20px_-6px_rgba(244,63,94,0.35)]',
    },
    {
      label: 'Total Contacts',
      value: contacts.length,
      icon: UserCheck,
      iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      hoverGlow: 'hover:border-indigo-500/40 hover:shadow-[0_0_20px_-6px_rgba(99,102,241,0.35)]',
    },
    {
      label: 'Suggested Sends',
      value: draftCount + followupsReadyCount,
      icon: TrendingUp,
      iconBg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      hoverGlow: 'hover:border-purple-500/40 hover:shadow-[0_0_20px_-6px_rgba(168,85,247,0.35)]',
    },
  ];

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-xl"
      accentGlowClass="via-amber-400/70"
    >
      {/* Header */}
      <div className="p-5 border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-slate-900/95 to-indigo-950/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 glow-amber flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-white">Daily Brief Summary</h3>
              <span className="text-[11px] font-mono text-amber-300/90 tabular-nums">
                · 08:00 SAST
              </span>
            </div>
            <p className="text-xs text-slate-400">SponsorFlow Daily Intelligence & Actions</p>
          </div>
        </div>

        <button
          onClick={onClose}
          aria-label="Close Daily Brief"
          className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Digest Body */}
      <div className="p-6 space-y-5 overflow-y-auto">
        {/* 4 Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          {metrics.map(({ label, value, icon: Icon, iconBg, hoverGlow }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.04, ease: SMOOTH_EASE }}
              className={`bg-slate-950/80 border border-slate-800/90 rounded-xl p-3.5 flex items-center gap-3 transition-all duration-200 ${hoverGlow}`}
            >
              <div className={`p-2 rounded-lg border ${iconBg} shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-white tabular-nums leading-tight">{value}</div>
                <div className="text-[11px] text-slate-400">{label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Incoming Replies Preview List */}
        {pendingReplies.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="font-semibold text-xs text-slate-300">
              Urgent Replies Requiring Action
            </h4>
            <div className="space-y-2">
              {pendingReplies.map((r, i) => (
                <motion.div
                  key={r.threadId}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, delay: 0.14 + i * 0.04, ease: SMOOTH_EASE }}
                  className="p-3 bg-slate-950/80 border border-slate-800/90 rounded-xl flex items-center justify-between text-xs glow-indigo-hover"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-100 truncate">{r.contactName}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-slate-400 font-medium truncate">{r.company}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 italic line-clamp-1 mt-0.5">
                      "{r.snippet}"
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => {
              onClose();
              onOpenInbox();
            }}
            className="w-full sm:flex-1 py-2.5 px-4 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 glow-indigo-sm hover:glow-indigo transition-all duration-200 cursor-pointer active:scale-[0.98]"
          >
            <Inbox className="w-4 h-4" />
            <span>Go to Inbox Zero</span>
          </button>

          <button
            onClick={() => {
              onBatchExecuteFollowups();
              onClose();
            }}
            className="w-full sm:flex-1 py-2.5 px-4 bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 glow-emerald-sm hover:glow-emerald transition-all duration-200 cursor-pointer active:scale-[0.98]"
          >
            <Send className="w-4 h-4" />
            <span>Approve All {followupsReadyCount} Follow-Ups</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
