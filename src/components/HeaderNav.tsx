import React from 'react';
import { Volume2, VolumeX, Download, BookOpen, HelpCircle, Hammer, Trophy } from 'lucide-react';

interface HeaderNavProps {
  activeTab: 'game' | 'workshop' | 'codex' | 'guide';
  setActiveTab: (tab: 'game' | 'workshop' | 'codex' | 'guide') => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenExport: () => void;
  onOpenAchievements: () => void;
  unlockedAchievementsCount: number;
  totalAchievementsCount: number;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  setActiveTab,
  isMuted,
  onToggleMute,
  onOpenExport,
  onOpenAchievements,
  unlockedAchievementsCount,
  totalAchievementsCount,
}) => {
  return (
    <header className="w-full bg-[#10131e] border-b border-slate-800/80 px-4 sm:px-6 py-3 flex items-center justify-between z-20 select-none flex-wrap gap-y-2">
      {/* Zone 1: Brand Wordmark (Single text element in display font) */}
      <div className="flex items-center gap-2">
        <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-amber-400 flex items-center gap-1.5">
          <span className="text-xl">⛏️</span>
          <span>岩底深淵</span>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest hidden sm:inline ml-1">
            Rock Bottom
          </span>
        </span>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav className="flex items-center gap-1 sm:gap-2">
        <button
          onClick={() => setActiveTab('game')}
          className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'game'
              ? 'bg-amber-400/15 text-amber-300 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          深淵挖掘
        </button>
        <button
          onClick={() => setActiveTab('workshop')}
          className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'workshop'
              ? 'bg-amber-400/15 text-amber-300 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Hammer className="w-3.5 h-3.5" />
          <span>工坊升級</span>
        </button>
        <button
          onClick={onOpenAchievements}
          className="px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium text-slate-400 hover:text-amber-300 transition-colors whitespace-nowrap flex items-center gap-1.5 group cursor-pointer"
        >
          <Trophy className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
          <span>成就獎章</span>
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
            {unlockedAchievementsCount}/{totalAchievementsCount}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('codex')}
          className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap hidden md:flex items-center gap-1.5 ${
            activeTab === 'codex'
              ? 'bg-amber-400/15 text-amber-300 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>地層圖鑑</span>
        </button>
        <button
          onClick={() => setActiveTab('guide')}
          className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap hidden sm:flex items-center gap-1.5 ${
            activeTab === 'guide'
              ? 'bg-amber-400/15 text-amber-300 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>操作指南</span>
        </button>
      </nav>

      {/* Zone 3: Primary Actions (Mute & Export standalone HTML) */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleMute}
          title={isMuted ? '開啟音效' : '靜音'}
          aria-label={isMuted ? '開啟音效' : '靜音'}
          className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
        </button>

        <button
          onClick={onOpenExport}
          title="匯出單一 HTML 檔案"
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-lg border border-slate-700/80 flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">單檔 HTML</span>
        </button>
      </div>
    </header>
  );
};
