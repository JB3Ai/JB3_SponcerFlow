import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Campaign, QueueItem, Contact, Thread } from '../types';
import {
  Play,
  Pause,
  Clock,
  ShieldCheck,
  Zap,
  ListOrdered,
} from 'lucide-react';
import { SMOOTH_EASE } from './MotionPrimitives';

interface CampaignSequencerProps {
  campaign: Campaign;
  threads: Thread[];
  contacts: Contact[];
  queueItems: QueueItem[];
  onToggleCampaignStatus: (newStatus: 'sending' | 'paused') => void;
  onUpdateThrottle: (throttlePerHour: number, delayRange: [number, number]) => void;
  onProcessQueueStep: () => void;
}

export const CampaignSequencer: React.FC<CampaignSequencerProps> = ({
  campaign,
  threads,
  contacts,
  onToggleCampaignStatus,
  onUpdateThrottle,
  onProcessQueueStep,
}) => {
  const [throttle, setThrottle] = useState<number>(campaign.throttle_per_hour);
  const [minDelay, setMinDelay] = useState<number>(campaign.random_delay_range[0]);
  const [maxDelay, setMaxDelay] = useState<number>(campaign.random_delay_range[1]);
  const [savedLimits, setSavedLimits] = useState(false);

  const queuedThreads = threads.filter((t) => t.status === 'queued' || t.status === 'draft');
  const sentThreadsCount = threads.filter(
    (t) =>
      t.status === 'sent' ||
      t.status === 'delivered' ||
      t.status === 'opened' ||
      t.status === 'waiting' ||
      t.status === 'replied' ||
      t.status === 'meeting-booked'
  ).length;

  const totalContacts = threads.length;
  const progressPct = totalContacts > 0 ? Math.round((sentThreadsCount / totalContacts) * 100) : 0;

  const handleSaveSettings = () => {
    onUpdateThrottle(throttle, [minDelay, maxDelay]);
    setSavedLimits(true);
    setTimeout(() => setSavedLimits(false), 1600);
  };

  const getContact = (contactId: string) => contacts.find((c) => c.id === contactId);

  const sastFormatter = new Intl.DateTimeFormat('en-ZA', {
    timeZone: 'Africa/Johannesburg',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const currentSastTime = sastFormatter.format(new Date());
  const currentSastHour = parseInt(currentSastTime.split(':')[0], 10);
  const inSendWindow = currentSastHour >= 8 && currentSastHour < 18;

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] bg-transparent text-slate-100 overflow-y-auto p-6 space-y-6 w-full">
      {/* Campaign Header & Status Banner */}
      <div className="bg-slate-900/75 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl shadow-slate-950/40 flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-1">
            <h2 className="font-bold text-lg text-white">{campaign.name}</h2>
            <span
              className={`text-xs font-semibold capitalize ${
                campaign.status === 'sending' ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              · {campaign.status}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Email sequencer for sponsor@jb3ai.com with rate-limit protection
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onToggleCampaignStatus(campaign.status === 'sending' ? 'paused' : 'sending')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all duration-200 cursor-pointer active:scale-[0.97] text-white ${
              campaign.status === 'sending'
                ? 'bg-gradient-to-b from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 glow-amber'
                : 'bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 glow-emerald'
            }`}
          >
            {campaign.status === 'sending' ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause Sequencer</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Start Sequencer</span>
              </>
            )}
          </button>

          <button
            onClick={onProcessQueueStep}
            className="px-4 py-2.5 bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 glow-indigo-sm hover:glow-indigo transition-all duration-200 cursor-pointer active:scale-[0.97]"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Process Next Email</span>
          </button>
        </div>
      </div>

      {/* Progress & Safety Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Progress Bar Card */}
        <div className="bg-slate-900/75 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 space-y-3 glow-indigo-hover">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>Sequencer Progress</span>
            <span className="text-indigo-300 font-bold tabular-nums">{progressPct}%</span>
          </div>
          <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.6, ease: SMOOTH_EASE }}
              className="bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 h-full shadow-[0_0_16px_rgba(52,211,153,0.55)]"
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
            <span>Sent: {sentThreadsCount}</span>
            <span>Queued: {queuedThreads.length}</span>
            <span>Total: {totalContacts}</span>
          </div>
        </div>

        {/* Deliverability Throttle Controls */}
        <div className="bg-slate-900/75 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 space-y-3 glow-indigo-hover">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Gmail Rate Limits & Safety</span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Hourly Cap:</span>
            <input
              type="number"
              min={1}
              max={50}
              value={throttle}
              onChange={(e) => setThrottle(Number(e.target.value))}
              className="w-16 bg-slate-950 border border-slate-800 rounded-md px-2 py-0.5 text-right font-mono text-emerald-400 text-xs tabular-nums input-glow"
            />
            <span className="text-[10px]">emails/hr</span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Random Delay:</span>
            <div className="flex items-center gap-1 font-mono text-xs tabular-nums">
              <input
                type="number"
                value={minDelay}
                onChange={(e) => setMinDelay(Number(e.target.value))}
                className="w-12 bg-slate-950 border border-slate-800 rounded-md px-1 text-center text-slate-200 input-glow"
              />
              <span>-</span>
              <input
                type="number"
                value={maxDelay}
                onChange={(e) => setMaxDelay(Number(e.target.value))}
                className="w-12 bg-slate-950 border border-slate-800 rounded-md px-1 text-center text-slate-200 input-glow"
              />
              <span className="text-[10px]">sec</span>
            </div>
          </div>
          <button
            onClick={handleSaveSettings}
            className={`w-full py-1.5 text-[11px] rounded-lg font-semibold transition-all duration-200 cursor-pointer ${
              savedLimits
                ? 'bg-emerald-600/80 text-white glow-emerald-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            {savedLimits ? 'Safety Limits Saved' : 'Update Safety Limits'}
          </button>
        </div>

        {/* Send Window Schedule */}
        <div className="bg-slate-900/75 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 space-y-2 text-xs glow-indigo-hover">
          <div className="flex items-center gap-2 font-bold text-slate-200">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Sending Window (SAST)</span>
          </div>
          <p className="text-slate-400">
            Sends occur during business hours (08:00–18:00 South African Standard Time) to optimize response rates.
          </p>
          <div
            className={`pt-2 font-mono text-[11px] tabular-nums ${
              inSendWindow ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            {inSendWindow
              ? `Inside active window · ${currentSastTime} SAST`
              : `Outside active window · ${currentSastTime} SAST`}
          </div>
        </div>
      </div>

      {/* Outbox Queue Table */}
      <div className="bg-slate-900/75 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl shadow-slate-950/40">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-indigo-400 drop-shadow-[0_0_6px_rgba(129,140,248,0.6)]" />
            <h3 className="font-bold text-sm text-white">Outbox Queue Items</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {queuedThreads.length} items scheduled
          </span>
        </div>

        {queuedThreads.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs italic border border-dashed border-slate-800 rounded-xl">
            No emails currently in queue. Import contacts or move drafts to 'Queued'.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                  <th className="py-2.5 px-3 font-medium">Contact</th>
                  <th className="py-2.5 px-3 font-medium">Company</th>
                  <th className="py-2.5 px-3 font-medium">Program</th>
                  <th className="py-2.5 px-3 font-medium">Priority</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium">Est. Send</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {queuedThreads.map((thread, idx) => {
                  const contact = getContact(thread.contact_id);
                  if (!contact) return null;

                  return (
                    <tr key={thread.id} className="hover:bg-indigo-950/25 transition-colors duration-150">
                      <td className="py-3 px-3 font-bold text-indigo-300">{contact.name}</td>
                      <td className="py-3 px-3 text-slate-300">{contact.company}</td>
                      <td className="py-3 px-3 text-slate-400">{contact.program}</td>
                      <td className="py-3 px-3 font-mono font-bold text-amber-400 tabular-nums">
                        P{contact.priority}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-blue-300 capitalize">
                        {thread.status}
                      </td>
                      <td className="py-3 px-3 text-slate-400 font-mono tabular-nums">
                        +{(idx + 1) * 2}m
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
