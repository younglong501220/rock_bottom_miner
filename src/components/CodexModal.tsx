import React from 'react';
import { X, Sparkles } from 'lucide-react';
import { BLOCK_DEFS, BlockType } from '../game/types';

interface CodexModalProps {
  isOpen: boolean;
  onClose: () => void;
  oresCollected: Partial<Record<BlockType, number>>;
}

export const CodexModal: React.FC<CodexModalProps> = ({ isOpen, onClose, oresCollected }) => {
  if (!isOpen) return null;

  const blockList = Object.values(BLOCK_DEFS).filter((b) => b.id !== BlockType.EMPTY);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#141824] border border-slate-700 w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-[#10131e]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white tracking-wide">深淵礦物與地層圖鑑 (Mineral Codex)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Minerals */}
        <div className="p-5 overflow-y-auto space-y-3">
          <p className="text-xs text-slate-400 leading-relaxed">
            深入地底岩層採集各種稀有礦石。越深層的礦物硬度與耐久度越高，但獲得的金幣價值呈現指數級倍增！
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {blockList.map((block) => {
              const count = oresCollected[block.id] || 0;
              const isDiscovered = count > 0;

              return (
                <div
                  key={block.id}
                  className={`p-3.5 rounded-lg border transition-all ${
                    isDiscovered
                      ? 'bg-[#1a2030] border-slate-700/80 shadow-sm'
                      : 'bg-[#121520]/70 border-slate-800/60 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded border border-black/40 flex items-center justify-center relative shadow-inner"
                        style={{ backgroundColor: block.baseColor }}
                      >
                        {block.oreColor && (
                          <div
                            className="w-4 h-4 rounded-xs shadow-sm"
                            style={{ backgroundColor: block.oreColor }}
                          />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                          {block.name}
                          {!isDiscovered && (
                            <span className="text-[10px] text-slate-500 font-normal">未開採</span>
                          )}
                        </div>
                        <div className="text-xs text-amber-400 font-mono-numbers mt-0.5">
                          價值: {block.gold} 💰 · 耐久: {block.hp} HP
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[11px] text-slate-400 block">已開採</span>
                      <span className="text-xs font-bold text-emerald-400 font-mono-numbers">
                        {count.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">
                    {block.description}
                  </p>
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
            關閉圖鑑
          </button>
        </div>
      </div>
    </div>
  );
};
