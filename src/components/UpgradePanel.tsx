import React from 'react';
import { Pickaxe, Rocket, Bot, Bomb, Magnet, Flame, ChevronRight } from 'lucide-react';

export interface UpgradeConfig {
  id: string;
  name: string;
  icon: React.ReactNode;
  level: number;
  cost: number;
  currentDesc: string;
  nextDesc: string;
  onUpgrade: () => void;
  canAfford: boolean;
  maxed?: boolean;
}

interface UpgradePanelProps {
  upgrades: UpgradeConfig[];
  gold: number;
}

export const UpgradePanel: React.FC<UpgradePanelProps> = ({ upgrades, gold }) => {
  return (
    <div className="w-full bg-[#131622] border-t border-slate-800 p-3 sm:p-4 select-none">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              裝備升級工作台
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              · 強化裝備以攻克深層高耐久礦脈
            </span>
          </div>
          <div className="text-xs text-amber-400 font-bold font-mono-numbers flex items-center gap-1.5">
            <span>現有金幣:</span>
            <span className="text-sm">{Math.floor(gold).toLocaleString()}</span>
            <span>💰</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
          {upgrades.map((item) => {
            return (
              <button
                key={item.id}
                onClick={item.onUpgrade}
                disabled={!item.canAfford || item.maxed}
                className={`relative group p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between ${
                  item.canAfford && !item.maxed
                    ? 'bg-[#1a2030] hover:bg-[#232b40] border-slate-700/80 hover:border-amber-400/80 shadow-md hover:-translate-y-0.5 cursor-pointer'
                    : 'bg-[#121520]/80 border-slate-800/80 opacity-55 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="p-1.5 rounded-lg bg-slate-900/80 text-amber-400 border border-slate-800 shadow-inner">
                      {item.icon}
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300 font-semibold">
                      Lv.{item.level}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-white tracking-tight truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                    {item.currentDesc}
                  </div>
                </div>

                <div className="mt-2.5 pt-1.5 border-t border-slate-800/80 flex items-center justify-between">
                  {item.maxed ? (
                    <span className="text-[11px] text-emerald-400 font-bold">已達上限</span>
                  ) : (
                    <>
                      <div className="flex items-center gap-1 text-xs font-bold text-amber-400 font-mono-numbers">
                        <span>{item.cost.toLocaleString()}</span>
                        <span className="text-[10px]">💰</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition-colors" />
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export function getUpgradeIcons() {
  return {
    power: <Pickaxe className="w-4 h-4" />,
    fuel: <Rocket className="w-4 h-4" />,
    drone: <Bot className="w-4 h-4" />,
    bomb: <Bomb className="w-4 h-4" />,
    magnet: <Magnet className="w-4 h-4" />,
    lantern: <Flame className="w-4 h-4" />,
  };
}
