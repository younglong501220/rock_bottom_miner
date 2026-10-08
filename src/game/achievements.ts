import { Achievement, GameStats, PlayerState } from './types';

export const ACHIEVEMENTS_LIST: Achievement[] = [
  {
    id: 'first_dig',
    title: '初入地心',
    description: '挖掘並採集第一個方塊，開啟冒險序章',
    icon: '⛏️',
    category: 'mining',
    target: 1,
    rewardGold: 30,
    isUnlocked: false,
  },
  {
    id: 'depth_50',
    title: '深入岩層',
    description: '挖掘深度達到 50 公尺',
    icon: '🧭',
    category: 'depth',
    target: 50,
    rewardGold: 100,
    isUnlocked: false,
  },
  {
    id: 'depth_100',
    title: '地底百米探勘',
    description: '挖掘深度達到 100 公尺，進入鐵石寒窟深處',
    icon: '🎖️',
    category: 'depth',
    target: 100,
    rewardGold: 300,
    isUnlocked: false,
  },
  {
    id: 'depth_200',
    title: '深淵先鋒',
    description: '挖掘深度達到 200 公尺，挑戰黃金火成岩地脈',
    icon: '🔥',
    category: 'depth',
    target: 200,
    rewardGold: 800,
    isUnlocked: false,
  },
  {
    id: 'first_diamond',
    title: '璀璨光芒',
    description: '開採並收集到第一顆稀有璀璨鑽石',
    icon: '💎',
    category: 'mining',
    target: 1,
    rewardGold: 500,
    isUnlocked: false,
  },
  {
    id: 'first_relic',
    title: '太古秘密',
    description: '發掘第一塊刻有失落符文的遠古遺跡石碑',
    icon: '📜',
    category: 'special',
    target: 1,
    rewardGold: 600,
    isUnlocked: false,
  },
  {
    id: 'drone_master',
    title: '智械先鋒隊',
    description: '使用自主採礦無人機開採累計 50 個方塊',
    icon: '🤖',
    category: 'equipment',
    target: 50,
    rewardGold: 450,
    isUnlocked: false,
  },
  {
    id: 'bomb_lover',
    title: '定向爆破師',
    description: '在探勘過程中施放 10 次高爆炸彈',
    icon: '💣',
    category: 'equipment',
    target: 10,
    rewardGold: 250,
    isUnlocked: false,
  },
  {
    id: 'blocks_500',
    title: '愚公移山',
    description: '累計開採超過 500 個地下方塊',
    icon: '🏔️',
    category: 'mining',
    target: 500,
    rewardGold: 600,
    isUnlocked: false,
  },
  {
    id: 'gold_10000',
    title: '礦脈巨賈',
    description: '探勘生涯累計賺取 10,000 金幣',
    icon: '💰',
    category: 'mining',
    target: 10000,
    rewardGold: 1000,
    isUnlocked: false,
  },
  {
    id: 'creature_hunter',
    title: '晶岩生物學家',
    description: '在幽暗洞穴中採掘 3 隻地底晶岩生物',
    icon: '🪲',
    category: 'special',
    target: 3,
    rewardGold: 500,
    isUnlocked: false,
  },
  {
    id: 'magma_breaker',
    title: '熔岩馴服者',
    description: '鑿破 5 個熾熱熔岩囊並收穫高熱晶核',
    icon: '🌋',
    category: 'special',
    target: 5,
    rewardGold: 400,
    isUnlocked: false,
  },
  {
    id: 'high_power',
    title: '神匠之鎬',
    description: '鎬頭強化等級達到 5 級以上',
    icon: '⚡',
    category: 'equipment',
    target: 5,
    rewardGold: 500,
    isUnlocked: false,
  },
  {
    id: 'core_breaker',
    title: '★ 征服岩底 ★',
    description: '擊碎 300 公尺深淵處的地核水晶，完成全通關！',
    icon: '👑',
    category: 'special',
    target: 1,
    rewardGold: 5000,
    isUnlocked: false,
  },
];

export function getAchievementProgress(
  id: string,
  stats: GameStats,
  player: PlayerState,
  powerLevel: number
): number {
  switch (id) {
    case 'first_dig':
      return stats.totalMined;
    case 'depth_50':
    case 'depth_100':
    case 'depth_200':
      return stats.deepestMeters;
    case 'first_diamond':
      return stats.diamondsCollected;
    case 'first_relic':
      return stats.relicsCollected;
    case 'drone_master':
      return stats.droneBlocksMined;
    case 'bomb_lover':
      return stats.bombsUsed;
    case 'blocks_500':
      return stats.totalMined;
    case 'gold_10000':
      return Math.floor(stats.totalGoldEarned);
    case 'creature_hunter':
      return stats.creaturesFound;
    case 'magma_breaker':
      return stats.magmaBroken;
    case 'high_power':
      return powerLevel;
    case 'core_breaker':
      return stats.coreHits >= 1 ? 1 : 0;
    default:
      return 0;
  }
}
