import React, { useEffect } from 'react';
import { Award, Sparkles, X } from 'lucide-react';
import { Achievement } from '../game/types';

interface AchievementToastProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, onDismiss }) => {
  useEffect(() => {
    if (!achievement) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, 4500);
    return () => clearTimeout(timer);
  }, [achievement, onDismiss]);

  if (!achievement) return null;

  return (
    <div className="fixed top-16 right-4 sm:right-6 z-50 max-w-sm w-full animate-in slide-in-from-top-4 fade-in duration-300">
      <div className="bg-[#181e2e]/95 backdrop-blur-md border-2 border-amber-400/90 rounded-2xl p-4 shadow-[0_10px_35px_rgba(251,191,36,0.25)] flex items-start gap-3.5 relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -right-10 -bottom-10 w-28 h-28 bg-amber-500/15 rounded-full blur-xl pointer-events-none" />

        <div className="w-12 h-12 rounded-xl bg-amber-400/20 border border-amber-400/60 flex items-center justify-center text-2xl shrink-0 shadow-inner">
          {achievement.icon}
        </div>

        <div className="flex-1 pr-6">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-0.5">
            <Award className="w-3.5 h-3.5" />
            <span>解鎖新成就！</span>
          </div>

          <h4 className="text-sm font-bold text-white tracking-tight">{achievement.title}</h4>
          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{achievement.description}</p>

          <div className="mt-2 flex items-center gap-1 text-xs font-bold text-emerald-400 font-mono-numbers">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>獲得獎勵: +{achievement.rewardGold} 金幣</span>
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
