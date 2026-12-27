import React from 'react';
import { motion } from 'motion/react';
import {
  Send,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  Users,
  FileText,
  Sliders,
  Inbox,
  LayoutGrid,
  LogOut,
  Mail,
  Zap,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { SMOOTH_EASE } from './MotionPrimitives';

type TabKey = 'board' | 'inbox' | 'templates' | 'contacts' | 'campaigns';

interface HeaderProps {
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  user: User | null;
  accessToken: string | null;
  onLogin: () => void;
  onLogout: () => void;
  onSyncInbox: () => void;
  isSyncing: boolean;
  onOpenDailyBrief: () => void;
  repliesCount: number;
  followupsCount: number;
}

const NAV_ITEMS: { key: TabKey; label: string; mobileLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'board', label: 'Pipeline Board', mobileLabel: 'Board', icon: LayoutGrid },
  { key: 'inbox', label: 'Inbox Zero', mobileLabel: 'Inbox', icon: Inbox },
  { key: 'templates', label: 'Templates', mobileLabel: 'Templates', icon: FileText },
  { key: 'contacts', label: 'Contacts', mobileLabel: 'Contacts', icon: Users },
  { key: 'campaigns', label: 'Sequencer', mobileLabel: 'Queue', icon: Sliders },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  user,
  accessToken,
  onLogin,
  onLogout,
  onSyncInbox,
  isSyncing,
  onOpenDailyBrief,
  repliesCount,
  followupsCount,
}) => {
  return (
    <header className="header-glow-bar bg-slate-900/85 backdrop-blur-xl border-b border-slate-800/80 text-slate-100 sticky top-0 z-30 shadow-lg shadow-slate-950/50">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Logo & Account Info */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-emerald-500 to-indigo-500 p-[1.5px] flex items-center justify-center glow-indigo-sm">
              <div className="w-full h-full bg-slate-950 rounded-[10.5px] flex items-center justify-center">
                <Send className="w-4 h-4 text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.65)]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-lg text-white whitespace-nowrap">SponsorFlow</span>
                <span className="text-[11px] font-medium text-emerald-400 whitespace-nowrap">
                  · Isikolo AI
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                <span className="font-mono text-slate-300 whitespace-nowrap">sponsor@jb3ai.com</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs with Animated Sliding Glow Indicator */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 bg-slate-950/75 p-1 rounded-xl border border-slate-800/90 shadow-inner shadow-slate-950/80"
          >
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="header-active-tab-pill"
                      transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-b from-indigo-500 to-indigo-600 glow-indigo-sm"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-3.5 h-3.5 transition-colors duration-200 ${
                      isActive ? 'text-indigo-100' : 'text-slate-400'
                    }`}
                  />
                  <span className="relative z-10">{label}</span>
                  {key === 'inbox' && repliesCount > 0 && (
                    <span className="relative z-10 tabular-nums px-1.5 py-0.5 rounded-full text-[10px] leading-none font-bold bg-emerald-400 text-slate-950 glow-emerald-sm">
                      {repliesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Daily Brief Button */}
            <button
              onClick={onOpenDailyBrief}
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:border-amber-400/60 hover:shadow-[0_0_18px_-4px_rgba(245,158,11,0.45)] text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97]"
              title="View Morning Brief & Action Summary"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Daily Brief</span>
              {(repliesCount > 0 || followupsCount > 0) && (
                <span className="tabular-nums text-[10px] font-bold text-amber-200/90">
                  {repliesCount + followupsCount}
                </span>
              )}
            </button>

            {/* Sync Inbox Button */}
            <button
              onClick={onSyncInbox}
              disabled={isSyncing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 border border-slate-700/90 hover:border-indigo-500/40 hover:shadow-[0_0_16px_-4px_rgba(99,102,241,0.35)] text-xs font-medium transition-all duration-200 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97]"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync Gmail'}</span>
            </button>

            {/* OAuth Connection Status / Sign In Button */}
            {user && accessToken ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800 shrink-0">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 glow-emerald-sm text-[11px] font-medium whitespace-nowrap">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span className="hidden sm:inline">Gmail Live</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  title="Disconnect Google Account"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onLogin}
                className="text-xs font-semibold bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white px-3.5 py-1.5 rounded-lg flex items-center gap-2 glow-indigo-sm hover:glow-indigo transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97]"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Connect Gmail API</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Tab Navigation */}
      <div className="md:hidden flex items-center justify-around bg-slate-950/95 border-t border-slate-800/80 py-1.5 px-1 text-[11px]">
        {NAV_ITEMS.map(({ key, mobileLabel, icon: Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                isActive ? 'text-indigo-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-active-tab-bg"
                  transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                  className="absolute inset-0 rounded-lg bg-indigo-500/15 border border-indigo-500/30 glow-indigo-sm"
                />
              )}
              <Icon className="relative z-10 w-4 h-4" />
              <span className="relative z-10 font-medium whitespace-nowrap">{mobileLabel}</span>
              {key === 'inbox' && repliesCount > 0 && (
                <span className="relative z-10 absolute -top-0.5 right-1.5 tabular-nums text-[9px] font-bold text-emerald-400">
                  {repliesCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
};
