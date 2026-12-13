import React, { useState, useEffect } from 'react';
import { HeaderNav } from './components/HeaderNav';
import { GameCanvas } from './game/GameCanvas';
import { UpgradePanel, UpgradeConfig, getUpgradeIcons } from './components/UpgradePanel';
import { WorkshopView } from './components/WorkshopView';
import { CodexModal } from './components/CodexModal';
import { GuideModal } from './components/GuideModal';
import { ExportModal } from './components/ExportModal';
import { VictoryModal } from './components/VictoryModal';
import { AchievementModal } from './components/AchievementModal';
import { AchievementToast } from './components/AchievementToast';
import { ACHIEVEMENTS_LIST, getAchievementProgress } from './game/achievements';
import { sound } from './game/audio';
import { PlayerState, GameStats, TILE_SIZE, Achievement } from './game/types';
import { RotateCcw, HelpCircle, BookOpen, Trophy } from 'lucide-react';

const INITIAL_PLAYER: PlayerState = {
  x: 9.5 * TILE_SIZE,
  y: 0,
  vx: 0,
  vy: 0,
  w: 26,
  h: 34,
  grounded: false,
  fuel: 100,
  maxFuel: 100,
  power: 12,
  droneLevel: 0,
  bombs: 3,
  maxBombs: 5,
  gold: 0,
  magnetRange: 80,
  lanternRadius: 180,
  facing: 'right',
  isMining: false,
  isJetpacking: false,
  mineCooldown: 0,
};

const INITIAL_STATS: GameStats = {
  totalMined: 0,
  deepestMeters: 0,
  totalGoldEarned: 0,
  bombsUsed: 0,
  timePlayedSeconds: 0,
  coreHits: 0,
  droneBlocksMined: 0,
  diamondsCollected: 0,
  relicsCollected: 0,
  creaturesFound: 0,
  magmaBroken: 0,
  oresCollected: {},
  unlockedAchievements: [],
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'game' | 'workshop' | 'codex' | 'guide'>('game');
  const [isMuted, setIsMuted] = useState<boolean>(sound.getMuted());
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showCodexModal, setShowCodexModal] = useState<boolean>(false);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [showVictoryModal, setShowVictoryModal] = useState<boolean>(false);
  const [showAchievementModal, setShowAchievementModal] = useState<boolean>(false);
  const [toastAchievement, setToastAchievement] = useState<Achievement | null>(null);

  // Upgrade Levels
  const [upgradeLevels, setUpgradeLevels] = useState({
    power: 1,
    fuel: 1,
    drone: 0,
    bomb: 1,
    magnet: 1,
    lantern: 1,
  });

  const [playerState, setPlayerState] = useState<PlayerState>(() => {
    try {
      const saved = localStorage.getItem('rock_bottom_player_save');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_PLAYER;
  });

  const [stats, setStats] = useState<GameStats>(() => {
    try {
      const saved = localStorage.getItem('rock_bottom_stats_save');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_STATS,
          ...parsed,
          unlockedAchievements: parsed.unlockedAchievements || [],
        };
      }
    } catch {}
    return INITIAL_STATS;
  });

  // Save progress periodically to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('rock_bottom_player_save', JSON.stringify(playerState));
      localStorage.setItem('rock_bottom_stats_save', JSON.stringify(stats));
      localStorage.setItem('rock_bottom_levels_save', JSON.stringify(upgradeLevels));
    } catch {}
  }, [playerState.gold, playerState.power, stats, upgradeLevels]);

  // Load levels on mount
  useEffect(() => {
    try {
      const savedLvls = localStorage.getItem('rock_bottom_levels_save');
      if (savedLvls) setUpgradeLevels(JSON.parse(savedLvls));
    } catch {}
  }, []);

  // Check achievements unlock conditions
  useEffect(() => {
    const currentUnlocked = new Set(stats.unlockedAchievements);
    let newlyUnlockedItem: Achievement | null = null;
    let addedGold = 0;
    const newUnlockedIds: string[] = [];

    for (const ach of ACHIEVEMENTS_LIST) {
      if (!currentUnlocked.has(ach.id)) {
        const prog = getAchievementProgress(ach.id, stats, playerState, upgradeLevels.power);
        if (prog >= ach.target) {
          newUnlockedIds.push(ach.id);
          newlyUnlockedItem = ach;
          addedGold += ach.rewardGold;
        }
      }
    }

    if (newUnlockedIds.length > 0) {
      sound.playAchievement();
      setStats((prev) => ({
        ...prev,
        unlockedAchievements: [...prev.unlockedAchievements, ...newUnlockedIds],
      }));
      setPlayerState((p) => ({
        ...p,
        gold: p.gold + addedGold,
      }));
      if (newlyUnlockedItem) {
        setToastAchievement(newlyUnlockedItem);
      }
    }
  }, [stats.totalMined, stats.deepestMeters, stats.droneBlocksMined, stats.diamondsCollected, stats.relicsCollected, stats.bombsUsed, stats.totalGoldEarned, stats.creaturesFound, stats.magmaBroken, stats.coreHits, upgradeLevels.power]);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.setMuted(next);
  };

  // Upgrade handlers
  const handleUpgrade = (type: 'power' | 'fuel' | 'drone' | 'bomb' | 'magnet' | 'lantern') => {
    sound.init();
    sound.resume();

    const lvl = upgradeLevels[type];
    let cost = 0;

    switch (type) {
      case 'power':
        cost = Math.floor(40 * Math.pow(1.52, lvl - 1));
        if (playerState.gold >= cost) {
          sound.playUpgrade();
          setPlayerState((p) => ({
            ...p,
            gold: p.gold - cost,
            power: p.power + 14,
          }));
          setUpgradeLevels((l) => ({ ...l, power: l.power + 1 }));
        }
        break;

      case 'fuel':
        cost = Math.floor(50 * Math.pow(1.5, lvl - 1));
        if (playerState.gold >= cost) {
          sound.playUpgrade();
          setPlayerState((p) => ({
            ...p,
            gold: p.gold - cost,
            maxFuel: p.maxFuel + 45,
            fuel: p.maxFuel + 45,
          }));
          setUpgradeLevels((l) => ({ ...l, fuel: l.fuel + 1 }));
        }
        break;

      case 'drone':
        cost = Math.floor(150 * Math.pow(1.8, lvl));
        if (playerState.gold >= cost && lvl < 6) {
          sound.playUpgrade();
          setPlayerState((p) => ({
            ...p,
            gold: p.gold - cost,
            droneLevel: p.droneLevel + 1,
          }));
          setUpgradeLevels((l) => ({ ...l, drone: l.drone + 1 }));
        }
        break;

      case 'bomb':
        cost = Math.floor(40 * Math.pow(1.28, lvl - 1));
        if (playerState.gold >= cost) {
          sound.playUpgrade();
          setPlayerState((p) => ({
            ...p,
            gold: p.gold - cost,
            bombs: p.bombs + 2,
            maxBombs: p.maxBombs + 1,
          }));
          setUpgradeLevels((l) => ({ ...l, bomb: l.bomb + 1 }));
        }
        break;

      case 'magnet':
        cost = Math.floor(70 * Math.pow(1.6, lvl - 1));
        if (playerState.gold >= cost && lvl < 5) {
          sound.playUpgrade();
          setPlayerState((p) => ({
            ...p,
            gold: p.gold - cost,
            magnetRange: p.magnetRange + 40,
          }));
          setUpgradeLevels((l) => ({ ...l, magnet: l.magnet + 1 }));
        }
        break;

      case 'lantern':
        cost = Math.floor(60 * Math.pow(1.45, lvl - 1));
        if (playerState.gold >= cost && lvl < 5) {
          sound.playUpgrade();
          setPlayerState((p) => ({
            ...p,
            gold: p.gold - cost,
            lanternRadius: p.lanternRadius + 45,
          }));
          setUpgradeLevels((l) => ({ ...l, lantern: l.lantern + 1 }));
        }
        break;
    }
  };

  const icons = getUpgradeIcons();

  const upgradesConfig: UpgradeConfig[] = [
    {
      id: 'power',
      name: '強化鎬頭',
      icon: icons.power,
      level: upgradeLevels.power,
      cost: Math.floor(40 * Math.pow(1.52, upgradeLevels.power - 1)),
      currentDesc: `鎬力: ${playerState.power}`,
      nextDesc: `鎬力提升至 ${playerState.power + 14} (快速擊碎玄武岩與深層黑曜岩)`,
      canAfford: playerState.gold >= Math.floor(40 * Math.pow(1.52, upgradeLevels.power - 1)),
      onUpgrade: () => handleUpgrade('power'),
    },
    {
      id: 'fuel',
      name: '噴射背包',
      icon: icons.fuel,
      level: upgradeLevels.fuel,
      cost: Math.floor(50 * Math.pow(1.5, upgradeLevels.fuel - 1)),
      currentDesc: `燃料: ${playerState.maxFuel}`,
      nextDesc: `燃料上限增加至 ${playerState.maxFuel + 45} (滯空爬升時間大幅延長)`,
      canAfford: playerState.gold >= Math.floor(50 * Math.pow(1.5, upgradeLevels.fuel - 1)),
      onUpgrade: () => handleUpgrade('fuel'),
    },
    {
      id: 'drone',
      name: '採礦無人機',
      icon: icons.drone,
      level: upgradeLevels.drone,
      cost: Math.floor(150 * Math.pow(1.8, upgradeLevels.drone)),
      currentDesc: `等級: ${upgradeLevels.drone}`,
      nextDesc:
        upgradeLevels.drone === 0
          ? '解鎖自主巡航無人機，自動雷射開採周圍珍稀礦物'
          : `雷射開採頻率加速，傷害提升至 ${(playerState.power * 0.95).toFixed(0)}`,
      canAfford: playerState.gold >= Math.floor(150 * Math.pow(1.8, upgradeLevels.drone)),
      maxed: upgradeLevels.drone >= 6,
      onUpgrade: () => handleUpgrade('drone'),
    },
    {
      id: 'bomb',
      name: '補給炸彈',
      icon: icons.bomb,
      level: upgradeLevels.bomb,
      cost: Math.floor(40 * Math.pow(1.28, upgradeLevels.bomb - 1)),
      currentDesc: `庫存: ${playerState.bombs} 顆`,
      nextDesc: `補給 +2 顆高爆破炸彈 (按 Q 鍵瞬爆 3x3 區域)`,
      canAfford: playerState.gold >= Math.floor(40 * Math.pow(1.28, upgradeLevels.bomb - 1)),
      onUpgrade: () => handleUpgrade('bomb'),
    },
    {
      id: 'magnet',
      name: '礦石磁吸',
      icon: icons.magnet,
      level: upgradeLevels.magnet,
      cost: Math.floor(70 * Math.pow(1.6, upgradeLevels.magnet - 1)),
      currentDesc: `範圍: ${playerState.magnetRange}px`,
      nextDesc: `吸引半徑增加至 ${playerState.magnetRange + 40}px (自動吸取掉落金幣礦碎)`,
      canAfford: playerState.gold >= Math.floor(70 * Math.pow(1.6, upgradeLevels.magnet - 1)),
      maxed: upgradeLevels.magnet >= 5,
      onUpgrade: () => handleUpgrade('magnet'),
    },
    {
      id: 'lantern',
      name: '深淵探燈',
      icon: icons.lantern,
      level: upgradeLevels.lantern,
      cost: Math.floor(60 * Math.pow(1.45, upgradeLevels.lantern - 1)),
      currentDesc: `視野: ${playerState.lanternRadius}px`,
      nextDesc: `探照光照半徑增加至 ${playerState.lanternRadius + 45}px (驅散深淵暗角)`,
      canAfford: playerState.gold >= Math.floor(60 * Math.pow(1.45, upgradeLevels.lantern - 1)),
      maxed: upgradeLevels.lantern >= 5,
      onUpgrade: () => handleUpgrade('lantern'),
    },
  ];

  const handleRestartRun = () => {
    localStorage.removeItem('rock_bottom_player_save');
    localStorage.removeItem('rock_bottom_stats_save');
    localStorage.removeItem('rock_bottom_levels_save');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[#0b0d14] text-slate-100 flex flex-col justify-between">
      {/* Universal Top Bar */}
      <HeaderNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'codex') {
            setShowCodexModal(true);
          } else if (tab === 'guide') {
            setShowGuideModal(true);
          } else {
            setActiveTab(tab);
          }
        }}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenExport={() => setShowExportModal(true)}
        onOpenAchievements={() => setShowAchievementModal(true)}
        unlockedAchievementsCount={stats.unlockedAchievements.length}
        totalAchievementsCount={ACHIEVEMENTS_LIST.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-2 sm:p-4 w-full">
        {activeTab === 'game' ? (
          <div className="w-full max-w-[820px] bg-[#141724] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <GameCanvas
              playerState={playerState}
              setPlayerState={setPlayerState}
              stats={stats}
              setStats={setStats}
              onTriggerVictory={() => setShowVictoryModal(true)}
              isGameActive={
                !showVictoryModal &&
                !showExportModal &&
                !showCodexModal &&
                !showGuideModal &&
                !showAchievementModal
              }
            />

            {/* Quick Upgrade Dock at bottom of game window */}
            <UpgradePanel upgrades={upgradesConfig} gold={playerState.gold} />

            {/* Controls Bar Helper */}
            <div className="bg-[#0f111a] border-t border-slate-800/80 px-4 py-2 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
              <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                <span>
                  移動: <kbd className="px-1.5 py-0.5 bg-slate-800 text-amber-400 rounded font-mono font-bold">A/D</kbd>
                </span>
                <span>
                  向下掘: <kbd className="px-1.5 py-0.5 bg-slate-800 text-amber-400 rounded font-mono font-bold">S</kbd>
                </span>
                <span>
                  推進: <kbd className="px-1.5 py-0.5 bg-slate-800 text-amber-400 rounded font-mono font-bold">W / 空白</kbd>
                </span>
                <span>
                  炸彈: <kbd className="px-1.5 py-0.5 bg-slate-800 text-rose-400 rounded font-mono font-bold">Q</kbd>
                </span>
                <span className="hidden md:inline text-slate-500">
                  · 點擊岩石/生物直接開採
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowAchievementModal(true)}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Trophy className="w-3 h-3 text-amber-400" />
                  <span>成就</span>
                </button>
                <button
                  onClick={() => setShowCodexModal(true)}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>圖鑑</span>
                </button>
                <button
                  onClick={() => setShowGuideModal(true)}
                  className="hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>玩法</span>
                </button>
                <button
                  onClick={handleRestartRun}
                  title="重置進度重開局"
                  className="hover:text-rose-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>重置</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <WorkshopView
            upgrades={upgradesConfig}
            gold={playerState.gold}
            stats={stats}
            onBackToGame={() => setActiveTab('game')}
          />
        )}
      </main>

      {/* Clean Unboxed Footer */}
      <footer className="w-full py-3 px-6 border-t border-slate-900 bg-[#090b10] text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-400 font-medium">岩底深淵 · Rock Bottom Web</span>
          <span aria-hidden="true">·</span>
          <span>致敬經典挖掘核心機制</span>
          <span aria-hidden="true">·</span>
          <span>深度 300m 終極地核</span>
        </div>
        <div className="text-slate-500 font-mono text-[11px]">
          HTML5 Canvas · Web Audio API · 零外部資源
        </div>
      </footer>

      {/* Toast Notification */}
      <AchievementToast
        achievement={toastAchievement}
        onDismiss={() => setToastAchievement(null)}
      />

      {/* Modals */}
      <AchievementModal
        isOpen={showAchievementModal}
        onClose={() => setShowAchievementModal(false)}
        stats={stats}
        player={playerState}
        powerLevel={upgradeLevels.power}
      />

      <CodexModal
        isOpen={showCodexModal}
        onClose={() => setShowCodexModal(false)}
        oresCollected={stats.oresCollected}
      />

      <GuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
      />

      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />

      <VictoryModal
        isOpen={showVictoryModal}
        stats={stats}
        onContinue={() => setShowVictoryModal(false)}
        onRestart={handleRestartRun}
      />
    </div>
  );
}
