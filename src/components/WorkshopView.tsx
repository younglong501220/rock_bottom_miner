import React from 'react';
import { Hammer, Sparkles, ChevronRight, ShieldCheck, Zap } from 'lucide-react';
import { UpgradeConfig } from './UpgradePanel';
import { GameStats } from '../game/types';

interface WorkshopViewProps {
  upgrades: UpgradeConfig[];
  gold: number;
  stats: GameStats;
  onBackToGame: () => void;
}

export const WorkshopView: React.FC<WorkshopViewProps> = ({
  upgrades,
  gold,
  stats,
  onBackToGame,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-[#141825] border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="p-1.5 bg-amber-400/20 rounded-lg text-amber-400">
                <Hammer className="w-5 h-5" />
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-black text-white tracking-tight">
                深淵熔煉工坊 (Abyss Forge & Workshop)
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              升級你的機械採礦裝備。深層的玄武岩與黑曜岩硬度極高，唯有裝備高壓鑽頭、強效推進背包與自主雷射無人機，才能直達地心核心！
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-900/90 border border-slate-800 px-4 py-2.5 rounded-xl text-right">
              <div className="text-[11px] text-slate-400 font-medium">可用金幣庫存</div>
              <div className="text-lg font-bold text-amber-400 font-mono-numbers">
                {Math.floor(gold).toLocaleString()} 💰
              </div>
            </div>

            <button
              onClick={onBackToGame}
              className="py-2.5 px-5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>返回挖掘</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Upgrades List Detailed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {upgrades.map((item) => {
          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                item.canAfford && !item.maxed
                  ? 'bg-[#181d2c] border-slate-700/80 hover:border-amber-400/80 shadow-lg'
                  : 'bg-[#121520]/80 border-slate-800/80'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-amber-400 shadow-inner">
                    {item.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white tracking-wide">{item.name}</h3>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 border border-slate-700">
                        等級 {item.level}
                      </span>
                    </div>
                    <div className="text-xs text-emerald-400 font-mono mt-0.5">
                      當前能力: {item.currentDesc}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                升級下一階段預覽：<span className="text-slate-200 font-semibold">{item.nextDesc}</span>
              </p>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <div className="text-xs text-slate-400">
                  升級造價:{' '}
                  <span className="font-bold text-amber-400 font-mono-numbers text-sm">
                    {item.cost.toLocaleString()} 💰
                  </span>
                </div>

                <button
                  onClick={item.onUpgrade}
                  disabled={!item.canAfford || item.maxed}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    item.canAfford && !item.maxed
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md active:scale-95 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{item.maxed ? '已達滿級' : '立即升級'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Explorer Career Stats */}
      <div className="bg-[#141825] border border-slate-800 rounded-2xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>探勘生涯數據統計</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-slate-400 block">累積挖掘方塊</span>
            <span className="text-base font-bold text-white font-mono-numbers mt-0.5 block">
              {stats.totalMined.toLocaleString()}
            </span>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-slate-400 block">歷史最深下潛</span>
            <span className="text-base font-bold text-amber-400 font-mono-numbers mt-0.5 block">
              {stats.deepestMeters} m
            </span>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-slate-400 block">總獲取金幣</span>
            <span className="text-base font-bold text-amber-400 font-mono-numbers mt-0.5 block">
              {Math.floor(stats.totalGoldEarned).toLocaleString()}
            </span>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
            <span className="text-slate-400 block">消耗炸藥總數</span>
            <span className="text-base font-bold text-rose-400 font-mono-numbers mt-0.5 block">
              {stats.bombsUsed.toLocaleString()} 顆
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
