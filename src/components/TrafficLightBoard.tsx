import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Contact, Thread, ThreadStatus, Template } from '../types';
import { Clock, Tag, Plus, Search } from 'lucide-react';
import { SMOOTH_EASE } from './MotionPrimitives';

interface TrafficLightBoardProps {
  threads: Thread[];
  contacts: Contact[];
  templates: Template[];
  onUpdateThreadStatus: (threadId: string, newStatus: ThreadStatus) => void;
  onSendEmailNow: (threadId: string, templateId?: string, customBody?: string) => void;
  onOpenThreadDetail: (thread: Thread) => void;
  onOpenImportModal: () => void;
}

interface ColumnConfig {
  status: ThreadStatus;
  label: string;
  badgeText: string;
  lightDot: string;
  dotGlow: string;
  cardHoverGlow: string;
  headerAccent: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    status: 'draft',
    label: 'Draft',
    badgeText: 'text-amber-300',
    lightDot: 'bg-amber-400',
    dotGlow: 'shadow-[0_0_8px_rgba(251,191,36,0.75)]',
    cardHoverGlow: 'hover:border-amber-500/40 hover:shadow-[0_0_22px_-8px_rgba(245,158,11,0.35)]',
    headerAccent: 'via-amber-400/40',
  },
  {
    status: 'queued',
    label: 'Queued',
    badgeText: 'text-blue-300',
    lightDot: 'bg-blue-400',
    dotGlow: 'shadow-[0_0_8px_rgba(96,165,250,0.75)]',
    cardHoverGlow: 'hover:border-blue-500/40 hover:shadow-[0_0_22px_-8px_rgba(59,130,246,0.35)]',
    headerAccent: 'via-blue-400/40',
  },
  {
    status: 'sent',
    label: 'Sent',
    badgeText: 'text-emerald-300',
    lightDot: 'bg-emerald-400',
    dotGlow: 'shadow-[0_0_8px_rgba(52,211,153,0.75)]',
    cardHoverGlow: 'hover:border-emerald-500/40 hover:shadow-[0_0_22px_-8px_rgba(16,185,129,0.35)]',
    headerAccent: 'via-emerald-400/40',
  },
  {
    status: 'delivered',
    label: 'Delivered',
    badgeText: 'text-slate-300',
    lightDot: 'bg-slate-300',
    dotGlow: 'shadow-[0_0_6px_rgba(203,213,225,0.5)]',
    cardHoverGlow: 'hover:border-slate-500/50 hover:shadow-[0_0_20px_-8px_rgba(148,163,184,0.3)]',
    headerAccent: 'via-slate-400/30',
  },
  {
    status: 'opened',
    label: 'Opened',
    badgeText: 'text-orange-300',
    lightDot: 'bg-orange-400',
    dotGlow: 'shadow-[0_0_8px_rgba(251,146,60,0.75)]',
    cardHoverGlow: 'hover:border-orange-500/40 hover:shadow-[0_0_22px_-8px_rgba(249,115,22,0.35)]',
    headerAccent: 'via-orange-400/40',
  },
  {
    status: 'waiting',
    label: 'Waiting Reply',
    badgeText: 'text-rose-300',
    lightDot: 'bg-rose-400 animate-glow-breathe',
    dotGlow: 'shadow-[0_0_10px_rgba(251,113,133,0.85)]',
    cardHoverGlow: 'hover:border-rose-500/45 hover:shadow-[0_0_22px_-8px_rgba(244,63,94,0.38)]',
    headerAccent: 'via-rose-400/45',
  },
  {
    status: 'replied',
    label: 'Replied',
    badgeText: 'text-teal-300',
    lightDot: 'bg-teal-400',
    dotGlow: 'shadow-[0_0_10px_rgba(45,212,191,0.8)]',
    cardHoverGlow: 'hover:border-teal-500/45 hover:shadow-[0_0_24px_-8px_rgba(20,184,166,0.4)]',
    headerAccent: 'via-teal-400/50',
  },
  {
    status: 'meeting-booked',
    label: 'Meeting Booked',
    badgeText: 'text-purple-300',
    lightDot: 'bg-purple-400',
    dotGlow: 'shadow-[0_0_10px_rgba(192,132,252,0.85)]',
    cardHoverGlow: 'hover:border-purple-500/45 hover:shadow-[0_0_24px_-8px_rgba(168,85,247,0.42)]',
    headerAccent: 'via-purple-400/50',
  },
  {
    status: 'closed',
    label: 'Closed',
    badgeText: 'text-slate-400',
    lightDot: 'bg-slate-500',
    dotGlow: '',
    cardHoverGlow: 'hover:border-slate-600/60',
    headerAccent: 'via-slate-600/30',
  },
];

export const TrafficLightBoard: React.FC<TrafficLightBoardProps> = ({
  threads,
  contacts,
  onUpdateThreadStatus,
  onOpenThreadDetail,
  onOpenImportModal,
}) => {
  const [filterTag, setFilterTag] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const getContact = (contactId: string): Contact | undefined => {
    return contacts.find((c) => c.id === contactId);
  };

  const getDaysAgo = (dateIso: string): number => {
    const diffMs = Date.now() - new Date(dateIso).getTime();
    return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-transparent text-slate-100 overflow-hidden">
      {/* Top Filter & Toolbar */}
      <div className="px-6 py-3 bg-slate-900/70 backdrop-blur-md border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search contacts, companies, or programs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950/85 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 input-glow transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0">
            <Tag className="w-3.5 h-3.5" />
            <select
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              className="bg-slate-950/85 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 input-glow cursor-pointer transition-all"
            >
              <option value="all">All Tags</option>
              <option value="corporate">Corporate</option>
              <option value="fiscal-host">Fiscal Host</option>
              <option value="employee-nominator">Employee Nominator</option>
              <option value="local-sa">Local SA</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenImportModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold glow-indigo-sm hover:glow-indigo transition-all duration-200 cursor-pointer active:scale-[0.97] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Import Contacts</span>
          </button>
        </div>
      </div>

      {/* Traffic Light Kanban Horizontal Scroll Board */}
      <div className="flex-1 overflow-x-auto p-4 flex gap-3 items-start">
        {COLUMNS.map((col, colIndex) => {
          const columnThreads = threads.filter((t) => {
            if (t.status !== col.status) return false;
            const contact = getContact(t.contact_id);
            if (!contact) return false;

            if (filterTag !== 'all' && !contact.tags.includes(filterTag as any)) {
              return false;
            }

            if (searchTerm.trim()) {
              const term = searchTerm.toLowerCase();
              const nameMatch = contact.name.toLowerCase().includes(term);
              const companyMatch = contact.company.toLowerCase().includes(term);
              const progMatch = contact.program.toLowerCase().includes(term);
              if (!nameMatch && !companyMatch && !progMatch) return false;
            }

            return true;
          });

          return (
            <motion.div
              key={col.status}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(colIndex * 0.025, 0.2), ease: SMOOTH_EASE }}
              className="w-72 flex-shrink-0 bg-slate-900/55 backdrop-blur-sm border border-slate-800/80 rounded-xl flex flex-col max-h-full overflow-hidden"
            >
              {/* Luminous column top hairline */}
              <div
                aria-hidden="true"
                className={`h-[1px] w-full bg-gradient-to-r from-transparent ${col.headerAccent} to-transparent`}
              />

              {/* Column Header */}
              <div className="p-3 border-b border-slate-800/70 flex items-center justify-between bg-slate-900/80">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${col.lightDot} ${col.dotGlow}`} />
                  <span className="text-xs font-semibold tracking-tight text-slate-100">
                    {col.label}
                  </span>
                </div>
                <span className={`text-xs font-mono font-semibold tabular-nums ${col.badgeText}`}>
                  {columnThreads.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="p-2.5 overflow-y-auto space-y-2.5 flex-1">
                {columnThreads.length === 0 ? (
                  <div className="h-24 flex items-center justify-center text-slate-600 text-xs italic border border-dashed border-slate-800/70 rounded-lg">
                    No contacts
                  </div>
                ) : (
                  columnThreads.map((thread) => {
                    const contact = getContact(thread.contact_id);
                    if (!contact) return null;
                    const daysAgo = getDaysAgo(thread.last_activity);

                    return (
                      <motion.div
                        layout
                        key={thread.id}
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.16, ease: SMOOTH_EASE }}
                        className={`group bg-slate-950/90 hover:bg-slate-900/95 border border-slate-800/90 rounded-xl p-3 cursor-pointer relative transition-all duration-200 ${col.cardHoverGlow}`}
                        onClick={() => onOpenThreadDetail(thread)}
                      >
                        {/* Top Priority & Company */}
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                          <span className="font-semibold text-slate-300 truncate max-w-[160px]">
                            {contact.company}
                          </span>
                          <span className="text-amber-400 font-mono text-[10px] font-semibold tabular-nums">
                            P{contact.priority}
                          </span>
                        </div>

                        {/* Contact Name & Program */}
                        <div className="mb-2">
                          <h4 className="font-bold text-sm text-slate-100 group-hover:text-indigo-300 transition-colors">
                            {contact.name}
                          </h4>
                          <p className="text-xs text-slate-400 truncate">
                            {contact.program}
                          </p>
                        </div>

                        {/* Sentiment Indicator (clean unboxed text) */}
                        {thread.sentiment && (
                          <div className="mb-2 text-[11px] font-medium">
                            {thread.sentiment === 'positive' && (
                              <span className="text-emerald-300">
                                Interested · Book Call
                              </span>
                            )}
                            {thread.sentiment === 'needs-follow-up' && (
                              <span className="text-rose-300">
                                72h Follow-up Window
                              </span>
                            )}
                            {thread.sentiment === 'negative' && (
                              <span className="text-slate-500">
                                Closed / Passed
                              </span>
                            )}
                          </div>
                        )}

                        {/* Last Activity Time */}
                        <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-800/70 pt-2 mt-2">
                          <span className="flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3 text-slate-600" />
                            {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}
                          </span>

                          {/* Quick Status Dropdown */}
                          <select
                            value={thread.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              onUpdateThreadStatus(thread.id, e.target.value as ThreadStatus);
                            }}
                            className="bg-slate-900/90 text-slate-300 border border-slate-700/80 rounded px-1.5 py-0.5 text-[10px] input-glow cursor-pointer transition-colors"
                          >
                            {COLUMNS.map((c) => (
                              <option key={c.status} value={c.status}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
