import React from 'react';
import { motion } from 'motion/react';
import { Contact, Thread, Template } from '../types';
import {
  Sparkles,
  Send,
  Clock,
  XCircle,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { SMOOTH_EASE } from './MotionPrimitives';

interface OptimalWorkflowSidebarProps {
  threads: Thread[];
  contacts: Contact[];
  templates: Template[];
  onExecuteAction: (threadId: string, templateId?: string) => void;
  onSnoozeThread: (threadId: string) => void;
  onCloseThread: (threadId: string) => void;
}

export const OptimalWorkflowSidebar: React.FC<OptimalWorkflowSidebarProps> = ({
  threads,
  contacts,
  templates,
  onExecuteAction,
  onSnoozeThread,
  onCloseThread,
}) => {
  const actionableThreads = threads.filter(
    (t) => t.status === 'waiting' || t.status === 'replied' || t.status === 'draft'
  );

  const getContact = (contactId: string) => contacts.find((c) => c.id === contactId);
  const getTemplate = (templateId?: string) => templates.find((t) => t.id === templateId);

  return (
    <aside className="w-80 border-l border-slate-800/80 bg-slate-900/75 backdrop-blur-md text-slate-100 flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/80">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/25 glow-amber">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-100 tracking-tight">
              Optimal Workflow
            </h3>
            <p className="text-[11px] text-slate-400">Suggested next steps</p>
          </div>
        </div>
        <span className="text-[11px] font-mono font-semibold text-indigo-300 tabular-nums">
          {actionableThreads.length} Ready
        </span>
      </div>

      {/* Suggestions List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {actionableThreads.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500/50 drop-shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
            <p className="font-semibold text-slate-300">All clear</p>
            <p className="text-[11px] mt-1">No pending follow-ups or replies requiring action.</p>
          </div>
        ) : (
          actionableThreads.map((thread, index) => {
            const contact = getContact(thread.contact_id);
            if (!contact) return null;

            const suggestedTemplate = getTemplate(thread.suggested_template_id);

            return (
              <motion.div
                key={thread.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.24, delay: Math.min(index * 0.04, 0.2), ease: SMOOTH_EASE }}
                className="bg-slate-950/85 border border-slate-800/90 rounded-xl p-3 relative group glow-indigo-hover"
              >
                {/* Contact Title */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-indigo-300 truncate">
                      {contact.company} · {contact.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">{contact.program}</p>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-amber-400 tabular-nums shrink-0">
                    P{contact.priority}
                  </span>
                </div>

                {/* Flow Summary */}
                <div className="text-[11px] text-slate-400 bg-slate-900/70 rounded-lg p-2.5 border border-slate-800/80 mb-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Clock className="w-3 h-3 text-slate-500 shrink-0" />
                    <span>Status:</span>
                    <span
                      className={`font-semibold ${
                        thread.status === 'waiting'
                          ? 'text-rose-300'
                          : thread.status === 'replied'
                          ? 'text-emerald-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {thread.status === 'waiting'
                        ? 'Waiting for Reply'
                        : thread.status === 'replied'
                        ? 'Replied'
                        : 'Draft'}
                    </span>
                  </div>

                  {suggestedTemplate && (
                    <div className="text-slate-300 truncate">
                      <span className="text-slate-500">Template: </span>
                      <span className="text-indigo-300 font-medium">{suggestedTemplate.name}</span>
                    </div>
                  )}

                  {thread.suggested_reason && (
                    <div className="text-[11px] text-slate-400 italic bg-slate-950/60 border border-slate-800/60 rounded-md px-2 py-1.5">
                      "{thread.suggested_reason}"
                    </div>
                  )}

                  <div className="text-[10px] text-emerald-400 flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3 h-3 shrink-0" />
                    <span>Optimal send: SAST 09:00</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onExecuteAction(thread.id, thread.suggested_template_id)}
                    className="flex-1 py-1.5 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 glow-indigo-sm hover:glow-indigo transition-all duration-200 cursor-pointer active:scale-[0.97]"
                  >
                    <Send className="w-3 h-3" />
                    <span>Approve</span>
                  </button>

                  <button
                    onClick={() => onSnoozeThread(thread.id)}
                    className="px-2.5 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                    title="Snooze 2 days"
                  >
                    Snooze
                  </button>

                  <button
                    onClick={() => onCloseThread(thread.id)}
                    className="p-1.5 bg-slate-900/90 hover:bg-rose-500/15 hover:text-rose-300 text-slate-500 rounded-lg transition-colors cursor-pointer"
                    title="Mark Closed"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </aside>
  );
};
