import React from 'react';
import { X, Gamepad2, Compass, Sparkles } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#141824] border border-slate-700 w-full max-w-xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-[#10131e]">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white tracking-wide">操作手冊與生存指南</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <div className="space-y-2">
            <h3 className="font-bold text-amber-300 text-xs tracking-wider uppercase flex items-center gap-1.5">
              <Compass className="w-4 h-4" /> 基本操作控制
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
                <span className="text-slate-400">左右移動</span>
                <kbd className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-amber-400 font-mono font-bold">A / D 或 ← / →</kbd>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
                <span className="text-slate-400">向下挖掘</span>
                <kbd className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-amber-400 font-mono font-bold">S 或 ↓</kbd>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
                <span className="text-slate-400">噴射背包推進</span>
                <kbd className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-amber-400 font-mono font-bold">W / 空白鍵</kbd>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
                <span className="text-slate-400">放置炸彈爆破</span>
                <kbd className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-amber-400 font-mono font-bold">Q</kbd>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-between sm:col-span-2">
                <span className="text-slate-400">滑鼠 / 觸控點擊挖掘</span>
                <span className="text-amber-400 font-medium">直接點擊周圍 3 格內岩石</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <h3 className="font-bold text-amber-300 text-xs tracking-wider uppercase flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> 挖掘與探勘技巧
            </h3>
            <ul className="list-disc list-inside space-y-1.5 text-slate-300 text-xs pl-1">
              <li>
                <strong className="text-white">著地充能</strong>：噴射背包滯空消耗燃料，只要角色雙腳落回任何實體地面就會迅速自動補滿。
              </li>
              <li>
                <strong className="text-white">自動無人機</strong>：解鎖採礦無人機後，無人機會定時對周圍高價礦石發射雷射脈衝開採。
              </li>
              <li>
                <strong className="text-white">炸彈爆破</strong>：按 <code className="text-amber-400 font-mono">Q</code> 鍵可在身邊引爆 3×3 範圍，適合突破高硬度黑曜岩。
              </li>
              <li>
                <strong className="text-white">終極目標 300m</strong>：一路向下鑽探至 300 公尺處將發現巨大的「岩底核心 (Core)」，擊碎核心即可通關宣告征服！
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-[#10131e] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors"
          >
            瞭解，開始挖掘
          </button>
        </div>
      </div>
    </div>
  );
};
