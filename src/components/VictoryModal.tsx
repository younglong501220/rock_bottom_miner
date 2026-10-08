import React from 'react';
import { Trophy, RotateCcw, ArrowDownCircle, Coins, Pickaxe, Clock } from 'lucide-react';
import { GameStats } from '../game/types';

interface VictoryModalProps {
  isOpen: boolean;
  stats: GameStats;
  onContinue: () => void;
  onRestart: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  stats,
  onContinue,
  onRestart,
}) => {
  if (!isOpen) return null;

  const minutes = Math.floor(stats.timePlayedSeconds / 60);
  const seconds = stats.timePlayedSeconds % 60;
  const timeFormatted = `${minutes}分 ${seconds < 10 ? '0' : ''}${seconds}秒`;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#151926] border-2 border-amber-500/80 w-full max-w-lg rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.3)] overflow-hidden text-center p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center mx-auto mb-4 text-3xl shadow-inner">
          <Trophy className="w-8 h-8 text-amber-400 animate-bounce" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-black text-amber-400 mb-2 tracking-tight">
          💥 抵達岩底 (ROCK BOTTOM)! 💥
        </h1>
        <p className="text-slate-300 text-sm mb-6 leading-relaxed max-w-md mx-auto">
          太震撼了！你成功突破地殼深度 300 公尺的重重硬岩，擊碎了深淵地核水晶，徹底征服了岩底世界！
        </p>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-3 mb-6 bg-slate-900/80 p-4 rounded-xl border border-slate-800 text-left">
          <div className="flex items-center gap-2.5">
            <Coins className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-[11px] text-slate-400">總採集金幣</div>
              <div className="text-sm font-bold text-amber-400 font-mono-numbers">
                {Math.floor(stats.totalGoldEarned).toLocaleString()} 💰
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Pickaxe className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <div className="text-[11px] text-slate-400">挖掘方塊數</div>
              <div className="text-sm font-bold text-cyan-300 font-mono-numbers">
                {stats.totalMined.toLocaleString()} 塊
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ArrowDownCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <div>
              <div className="text-[11px] text-slate-400">極限到達深度</div>
              <div className="text-sm font-bold text-rose-400 font-mono-numbers">
                {stats.deepestMeters} m
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[11px] text-slate-400">通關耗費時間</div>
              <div className="text-sm font-bold text-emerald-400 font-mono-numbers">
                {timeFormatted}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onContinue}
            className="flex-1 py-3 px-5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-amber-500/25 active:scale-95"
          >
            繼續無盡深淵挖掘 🚀
          </button>
          <button
            onClick={onRestart}
            className="py-3 px-5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm rounded-xl border border-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            重新挑戰
          </button>
        </div>
      </div>
    </div>
  );
};
