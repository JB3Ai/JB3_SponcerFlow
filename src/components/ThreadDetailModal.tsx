import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Contact, Thread, Template, ThreadStatus } from '../types';
import {
  X,
  Send,
  Clock,
  Mail,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { ModalShell, SMOOTH_EASE } from './MotionPrimitives';

interface ThreadDetailModalProps {
  thread: Thread | null;
  onClose: () => void;
  contacts: Contact[];
  templates: Template[];
  onUpdateStatus: (threadId: string, status: ThreadStatus) => void;
  onSendEmailInThread: (threadId: string, templateId?: string, customBody?: string) => void;
}

export const ThreadDetailModal: React.FC<ThreadDetailModalProps> = ({
  thread,
  onClose,
  contacts,
  templates,
  onUpdateStatus,
  onSendEmailInThread,
}) => {
  // Always invoke hooks unconditionally so AnimatePresence exit transitions work cleanly
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('t1');
  const [composerText, setComposerText] = useState<string>('');

  useEffect(() => {
    setComposerText('');
    setSelectedTemplateId(thread?.suggested_template_id || 't1');
  }, [thread?.id, thread?.suggested_template_id]);

  const contact = thread ? contacts.find((c) => c.id === thread.contact_id) : undefined;
  const isOpen = Boolean(thread && contact);

  const handleApplyTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    if (!contact) return;
    const tpl = templates.find((t) => t.id === tplId);
    if (tpl) {
      const body = tpl.body_text
        .replace(/{{first_name}}/g, contact.name.split(' ')[0])
        .replace(/{{company}}/g, contact.company)
        .replace(/{{program}}/g, contact.program)
        .replace(/{{my_calendly_link}}/g, 'https://calendly.com/sponsor-jb3ai/15min')
        .replace(/{{days_since_sent}}/g, '3');
      setComposerText(body);
    }
  };

  const handleSend = () => {
    if (thread && composerText.trim()) {
      onSendEmailInThread(thread.id, selectedTemplateId, composerText);
      setComposerText('');
    }
  };

  const sortedHistory = thread
    ? [...thread.history].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )
    : [];

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return {
      dateStr: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      timeStr: d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
    };
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
      accentGlowClass="via-indigo-400/80"
    >
      {thread && contact && (
        <>
          {/* Header */}
          <div className="p-4 border-b border-slate-800/80 bg-slate-950/90 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 glow-indigo-sm shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-base text-white truncate">{contact.name}</h3>
                <p className="text-xs text-indigo-300/90 truncate">
                  {contact.company} · {contact.program} · <span className="font-mono text-slate-400">{contact.email}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={thread.status}
                onChange={(e) => onUpdateStatus(thread.id, e.target.value as ThreadStatus)}
                className="bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 rounded-lg px-2.5 py-1.5 input-glow cursor-pointer"
              >
                <option value="draft">Draft</option>
                <option value="queued">Queued</option>
                <option value="sent">Sent</option>
                <option value="delivered">Delivered</option>
                <option value="opened">Opened</option>
                <option value="waiting">Waiting Reply</option>
                <option value="replied">Replied</option>
                <option value="meeting-booked">Meeting Booked</option>
                <option value="closed">Closed</option>
              </select>

              <button
                onClick={onClose}
                aria-label="Close Thread Details"
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Body: Contact Details & History */}
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
            {/* Left Metadata Panel */}
            <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-800/80 bg-slate-950/75 p-4 space-y-4 overflow-y-auto text-xs shrink-0">
              <div>
                <h4 className="font-semibold text-slate-400 text-[11px] mb-1">
                  Contact Details
                </h4>
                <p className="font-semibold text-slate-100">{contact.name}</p>
                <p className="text-slate-400 font-mono text-[11px] break-all">{contact.email}</p>
              </div>

              <div>
                <h4 className="font-semibold text-slate-400 text-[11px] mb-1.5">
                  Priority & Tags
                </h4>
                <div className="text-amber-300 font-mono font-semibold tabular-nums mb-1.5">
                  Priority {contact.priority}
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-slate-300">
                  {contact.tags.map((t, i) => (
                    <React.Fragment key={t}>
                      {i > 0 && <span aria-hidden="true" className="text-slate-600">·</span>}
                      <span>{t}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {contact.notes && (
                <div>
                  <h4 className="font-semibold text-slate-400 text-[11px] mb-1">
                    Notes
                  </h4>
                  <p className="text-slate-300 italic bg-slate-900/70 p-2.5 rounded-lg border border-slate-800/80">
                    {contact.notes}
                  </p>
                </div>
              )}

              <div>
                <h4 className="font-semibold text-slate-400 text-[11px] mb-1.5">
                  Custom Variables
                </h4>
                <div className="space-y-1 font-mono text-[10px] text-slate-400">
                  {Object.entries(contact.custom_vars).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2 border-b border-slate-800/60 pb-1">
                      <span>{k}</span>
                      <span className="text-indigo-300 text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right History & Composer */}
            <div className="flex-1 flex flex-col bg-slate-900/40 overflow-hidden min-h-0">
              {/* Visual Vertical Timeline */}
              <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-6">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    <h4 className="font-semibold text-xs text-slate-200 tabular-nums">
                      Interaction Timeline ({sortedHistory.length} messages)
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    Chronological
                  </span>
                </div>

                {sortedHistory.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700/80 flex items-center justify-center mx-auto text-slate-400">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <p className="text-xs text-slate-300">No email interactions logged yet for this thread.</p>
                    <p className="text-[11px] text-slate-500">Use the quick composer below to send or queue outreach.</p>
                  </div>
                ) : (
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[1px] before:bg-gradient-to-b before:from-indigo-500/50 before:via-slate-700/70 before:to-emerald-500/40">
                    {/* Timeline Start Node */}
                    <div className="relative flex items-center gap-3 text-[11px] text-slate-500">
                      <div className="absolute -left-6 top-0.5 w-3 h-3 rounded-full bg-slate-700 border-2 border-slate-900" />
                      <span>Outreach thread initialized for {contact.company}</span>
                    </div>

                    {sortedHistory.map((msg, index) => {
                      const isOutbound = msg.direction === 'outbound';
                      const { dateStr, timeStr } = formatDate(msg.timestamp);

                      return (
                        <motion.div
                          key={msg.id || index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.24, delay: index * 0.04, ease: SMOOTH_EASE }}
                          className="relative group"
                        >
                          {/* Timeline Node Badge */}
                          <div
                            className={`absolute -left-8 top-1.5 w-6 h-6 rounded-full flex items-center justify-center text-white border-2 border-slate-900 ${
                              isOutbound
                                ? 'bg-indigo-600 text-indigo-100 glow-indigo-sm'
                                : 'bg-emerald-600 text-emerald-100 glow-emerald-sm'
                            }`}
                          >
                            {isOutbound ? (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowDownLeft className="w-3.5 h-3.5" />
                            )}
                          </div>

                          {/* Event Card */}
                          <div
                            className={`rounded-xl border p-4 text-xs space-y-2 transition-all duration-200 ${
                              isOutbound
                                ? 'bg-slate-900/90 border-indigo-500/25 hover:border-indigo-400/50 hover:shadow-[0_0_22px_-6px_rgba(99,102,241,0.3)]'
                                : 'bg-emerald-950/20 border-emerald-500/25 hover:border-emerald-400/50 hover:shadow-[0_0_22px_-6px_rgba(16,185,129,0.28)]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                              <div className="flex items-center gap-2 text-[11px]">
                                <span
                                  className={`font-mono font-semibold ${
                                    isOutbound ? 'text-indigo-400' : 'text-emerald-400'
                                  }`}
                                >
                                  {isOutbound ? 'Outbound' : 'Inbound Reply'}
                                </span>
                                <span aria-hidden="true" className="text-slate-600">·</span>
                                <span className="font-semibold text-slate-200">
                                  From: {msg.sender}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 tabular-nums">
                                <span>{dateStr}</span>
                                <span aria-hidden="true">·</span>
                                <span>{timeStr}</span>
                              </div>
                            </div>

                            <div className="font-semibold text-indigo-300 text-xs">
                              {msg.subject}
                            </div>

                            <p className="whitespace-pre-wrap text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 font-sans text-xs">
                              {msg.body}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 pt-1 font-mono">
                              <span className="flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                                {isOutbound ? 'Sent via Workspace Gmail API' : 'Received via Inbox Sync'}
                              </span>
                              <span>To: {msg.recipient}</span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Composer */}
              <div className="p-4 bg-slate-950/90 border-t border-slate-800/80 space-y-2.5 shrink-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Quick Email Composer
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Load Template:</span>
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => handleApplyTemplate(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200 input-glow cursor-pointer"
                    >
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  placeholder="Type email body or pick a template above..."
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 input-glow font-sans transition-all"
                />

                <div className="flex justify-end">
                  <button
                    onClick={handleSend}
                    className="px-4 py-2 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 glow-indigo-sm hover:glow-indigo transition-all duration-200 cursor-pointer active:scale-[0.98]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Email Now via Gmail API</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </ModalShell>
  );
};
