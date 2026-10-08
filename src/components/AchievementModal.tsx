import React, { useState } from 'react';
import { X, Trophy, CheckCircle2, Lock, Award, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS_LIST, getAchievementProgress } from '../game/achievements';
import { GameStats, PlayerState } from '../game/types';

interface AchievementModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  player: PlayerState;
  powerLevel: number;
}

export const AchievementModal: React.FC<AchievementModalProps> = ({
  isOpen,
  onClose,
  stats,
  player,
  powerLevel,
}) => {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  if (!isOpen) return null;

  const unlockedSet = new Set(stats.unlockedAchievements);
  const totalCount = ACHIEVEMENTS_LIST.length;
  const unlockedCount = ACHIEVEMENTS_LIST.filter((a) => unlockedSet.has(a.id)).length;
  const completionPercent = Math.round((unlockedCount / totalCount) * 100);

  const filteredAchievements = ACHIEVEMENTS_LIST.filter((a) => {
    const isUnlocked = unlockedSet.has(a.id);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#141824] border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-[#10131e]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/40">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                <span>成就與榮譽殿堂</span>
                <span className="text-xs font-mono font-bold text-amber-400 px-2 py-0.5 bg-amber-500/10 rounded-full border border-amber-500/30">
                  {unlockedCount} / {totalCount} ({completionPercent}%)
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">達成深淵挑戰以贏取海量獎勵金幣！</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Overview Bar */}
        <div className="px-5 py-3.5 bg-[#0f121b] border-b border-slate-800 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
              <span className="text-slate-300">總體成就進度</span>
              <span className="text-amber-400 font-mono-numbers font-bold">{completionPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          {/* Filter segment */}
          <div className="flex items-center gap-1 p-1 bg-slate-800/80 rounded-lg text-xs font-medium">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filter === 'all'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              全部
            </button>
            <button
              onClick={() => setFilter('unlocked')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filter === 'unlocked'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              已解鎖
            </button>
            <button
              onClick={() => setFilter('locked')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filter === 'locked'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              未解鎖
            </button>
          </div>
        </div>

        {/* List of achievements */}
        <div className="p-5 overflow-y-auto space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredAchievements.map((item) => {
              const isUnlocked = unlockedSet.has(item.id);
              const curProgress = getAchievementProgress(item.id, stats, player, powerLevel);
              const progressClamped = Math.min(item.target, curProgress);
              const pct = Math.min(100, Math.round((progressClamped / item.target) * 100));

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border transition-all relative overflow-hidden flex flex-col justify-between ${
                    isUnlocked
                      ? 'bg-[#192132] border-amber-500/50 shadow-md'
                      : 'bg-[#121622]/80 border-slate-800/80 opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border ${
                            isUnlocked
                              ? 'bg-amber-500/20 border-amber-400/60 shadow-sm'
                              : 'bg-slate-800/60 border-slate-700/60'
                          }`}
                        >
                          {item.icon}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                            <span>{item.title}</span>
                            {isUnlocked && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            )}
                          </h4>
                          <span className="text-[11px] font-bold text-amber-400 font-mono-numbers flex items-center gap-1 mt-0.5">
                            <Sparkles className="w-3 h-3" />
                            <span>+{item.rewardGold} 💰</span>
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        {isUnlocked ? (
                          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30">
                            已獲得
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700 flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5" />
                            <span>鎖定</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      {item.description}
                    </p>
                  </div>

                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1 text-slate-400">
                      <span>進度:</span>
                      <span className={isUnlocked ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                        {progressClamped.toLocaleString()} / {item.target.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isUnlocked ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-[#10131e] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors"
          >
            返回遊戲
          </button>
        </div>
      </div>
    </div>
  );
};
