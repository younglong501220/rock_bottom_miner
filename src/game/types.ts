export const TILE_SIZE = 40;
export const COLS = 20;
export const TARGET_DEPTH = 300;

export enum BlockType {
  EMPTY = 0,
  DIRT = 1,
  STONE = 2,
  COAL = 3,
  COPPER = 4,
  IRON = 5,
  GOLD = 6,
  DIAMOND = 7,
  OBSIDIAN = 8,
  ANCIENT_GEM = 9,
  CORE = 10,
  AMETHYST = 11,
  FLUORITE = 12,
  ANCIENT_RELIC = 13,
  VOID_CRYSTAL = 14,
  LAVA_POCKET = 15,
  WATER_SPRING = 16,
  ACTIVE_MAGMA = 17,
  WATER_FLOOD = 18,
}

export interface BlockDef {
  id: BlockType;
  name: string;
  hp: number;
  gold: number;
  baseColor: string;
  oreColor?: string;
  sparkle?: boolean;
  glow?: boolean;
  hardness: number; // 1-5 (impacts screen shake and hit sounds)
  description: string;
}

export const BLOCK_DEFS: Record<BlockType, BlockDef> = {
  [BlockType.EMPTY]: {
    id: BlockType.EMPTY,
    name: '空間',
    hp: 0,
    gold: 0,
    baseColor: 'transparent',
    hardness: 0,
    description: '已挖掘的空洞通道',
  },
  [BlockType.DIRT]: {
    id: BlockType.DIRT,
    name: '鬆軟泥土',
    hp: 15,
    gold: 1,
    baseColor: '#6d4c3d',
    hardness: 1,
    description: '表層土壤，非常鬆軟易碎',
  },
  [BlockType.STONE]: {
    id: BlockType.STONE,
    name: '灰岩石層',
    hp: 35,
    gold: 3,
    baseColor: '#4f5565',
    hardness: 1,
    description: '地殼普遍存在的堅韌灰岩',
  },
  [BlockType.COAL]: {
    id: BlockType.COAL,
    name: '富碳煤礦',
    hp: 55,
    gold: 8,
    baseColor: '#27292e',
    oreColor: '#52555e',
    hardness: 2,
    description: '燃燒能源礦物，具有良好交易價值',
  },
  [BlockType.COPPER]: {
    id: BlockType.COPPER,
    name: '紅脈銅礦',
    hp: 95,
    gold: 20,
    baseColor: '#454a4f',
    oreColor: '#d97736',
    sparkle: true,
    hardness: 2,
    description: '延展性極佳的金屬，工業升級必備',
  },
  [BlockType.IRON]: {
    id: BlockType.IRON,
    name: '堅固鐵礦',
    hp: 170,
    gold: 45,
    baseColor: '#3c434f',
    oreColor: '#cbd5e1',
    sparkle: true,
    hardness: 3,
    description: '質地極硬的重金屬，打造鎬頭的核心',
  },
  [BlockType.AMETHYST]: {
    id: BlockType.AMETHYST,
    name: '紫水晶洞',
    hp: 220,
    gold: 70,
    baseColor: '#34263f',
    oreColor: '#c084fc',
    sparkle: true,
    hardness: 3,
    description: '地底天然晶洞，閃爍著典雅紫羅蘭晶光',
  },
  [BlockType.FLUORITE]: {
    id: BlockType.FLUORITE,
    name: '螢光晶石',
    hp: 260,
    gold: 85,
    baseColor: '#1d3434',
    oreColor: '#34d399',
    sparkle: true,
    glow: true,
    hardness: 3,
    description: '自體發出微弱磷光的罕見螢石礦，能照明局部黑暗',
  },
  [BlockType.GOLD]: {
    id: BlockType.GOLD,
    name: '閃耀金礦',
    hp: 320,
    gold: 110,
    baseColor: '#423c33',
    oreColor: '#fbbf24',
    sparkle: true,
    hardness: 3,
    description: '深層火成岩中的高價純金礦脈',
  },
  [BlockType.ANCIENT_RELIC]: {
    id: BlockType.ANCIENT_RELIC,
    name: '遠古遺跡石碑',
    hp: 480,
    gold: 200,
    baseColor: '#2b2938',
    oreColor: '#e0e7ff',
    sparkle: true,
    glow: true,
    hardness: 4,
    description: '刻有失落文明符文的遠古殘片，極具考古價值',
  },
  [BlockType.DIAMOND]: {
    id: BlockType.DIAMOND,
    name: '璀璨鑽石',
    hp: 650,
    gold: 280,
    baseColor: '#243b44',
    oreColor: '#22d3ee',
    sparkle: true,
    hardness: 4,
    description: '地底高壓結晶，折射出耀眼青光',
  },
  [BlockType.VOID_CRYSTAL]: {
    id: BlockType.VOID_CRYSTAL,
    name: '深淵虛空晶',
    hp: 850,
    gold: 380,
    baseColor: '#191326',
    oreColor: '#e879f9',
    sparkle: true,
    glow: true,
    hardness: 4,
    description: '吸收了地脈暗能的深色虛空晶體，價值連城',
  },
  [BlockType.OBSIDIAN]: {
    id: BlockType.OBSIDIAN,
    name: '黑曜岩壁',
    hp: 1100,
    gold: 500,
    baseColor: '#1d1726',
    oreColor: '#a855f7',
    sparkle: true,
    hardness: 5,
    description: '深淵高壓冷凝的黑色玻璃岩，極難開鑿',
  },
  [BlockType.ANCIENT_GEM]: {
    id: BlockType.ANCIENT_GEM,
    name: '太古赤晶',
    hp: 1600,
    gold: 950,
    baseColor: '#2e1922',
    oreColor: '#f43f5e',
    sparkle: true,
    hardness: 5,
    description: '吸收了地心熱能的遠古赤紅晶石',
  },
  [BlockType.LAVA_POCKET]: {
    id: BlockType.LAVA_POCKET,
    name: '熾熱熔岩囊',
    hp: 180,
    gold: 150,
    baseColor: '#451a03',
    oreColor: '#ea580c',
    sparkle: true,
    glow: true,
    hardness: 2,
    description: '即將噴湧的液態熔岩囊，破壞時會爆散熾熱金紅火花與高額熔岩結晶！',
  },
  [BlockType.WATER_SPRING]: {
    id: BlockType.WATER_SPRING,
    name: '地下清泉脈',
    hp: 120,
    gold: 90,
    baseColor: '#162e3b',
    oreColor: '#38bdf8',
    sparkle: true,
    glow: true,
    hardness: 2,
    description: '地底湧動的純淨水泉，擊碎時噴濺清涼水花並為噴射背包瞬間降溫補滿！',
  },
  [BlockType.ACTIVE_MAGMA]: {
    id: BlockType.ACTIVE_MAGMA,
    name: '向上蔓延的熔岩流',
    hp: 80,
    gold: 180,
    baseColor: '#991b1b',
    oreColor: '#f97316',
    sparkle: true,
    glow: true,
    hardness: 2,
    description: '地質事件湧現的熾熱熔岩，正緩慢向上侵蝕蔓延！觸碰會燙傷並向上擊退。',
  },
  [BlockType.WATER_FLOOD]: {
    id: BlockType.WATER_FLOOD,
    name: '地下伏流水層',
    hp: 30,
    gold: 25,
    baseColor: '#075985',
    oreColor: '#38bdf8',
    sparkle: true,
    glow: true,
    hardness: 1,
    description: '地下水脈倒灌區域，涉水會使移動變得緩慢，但同時極速冷卻噴射背包。',
  },
  [BlockType.CORE]: {
    id: BlockType.CORE,
    name: '★ 岩底核心 ★',
    hp: 3200,
    gold: 9999,
    baseColor: '#4c0d1b',
    oreColor: '#ff0055',
    sparkle: true,
    hardness: 5,
    description: '封印深淵底部的最終地核水晶，擊碎即可通關！',
  },
};

export interface Biome {
  maxDepth: number;
  name: string;
  themeColor: string;
  bgColor: string;
  ambientLight: number;
  description: string;
}

export const BIOMES: Biome[] = [
  {
    maxDepth: 40,
    name: '表土岩層',
    themeColor: '#10b981',
    bgColor: '#0f131a',
    ambientLight: 0.85,
    description: '靠近地表的疏鬆土壤與淺層石炭',
  },
  {
    maxDepth: 90,
    name: '銅脈地窟',
    themeColor: '#f97316',
    bgColor: '#15131a',
    ambientLight: 0.65,
    description: '溫潤的紅銅礦脈，空氣開始變得乾燥',
  },
  {
    maxDepth: 160,
    name: '鐵石寒窟',
    themeColor: '#38bdf8',
    bgColor: '#0e1522',
    ambientLight: 0.5,
    description: '幽冷堅硬的玄武岩與粗糙鐵晶石窟，偶有清泉暗脈',
  },
  {
    maxDepth: 230,
    name: '黃金火成岩',
    themeColor: '#fbbf24',
    bgColor: '#1c1510',
    ambientLight: 0.4,
    description: '地熱蒸騰的地層，金礦結晶與熾熱熔岩囊隨處可見',
  },
  {
    maxDepth: 290,
    name: '黑曜深淵',
    themeColor: '#c084fc',
    bgColor: '#120f18',
    ambientLight: 0.3,
    description: '近乎永夜的深邃裂隙，蘊藏璀璨鑽石、古代遺跡石碑與黑曜岩',
  },
  {
    maxDepth: 9999,
    name: '★ 岩底地核 ★',
    themeColor: '#f43f5e',
    bgColor: '#20080f',
    ambientLight: 0.45,
    description: '地底 300 公尺終點！巨型岩底結晶心臟在此脈動',
  },
];

export interface BlockInstance {
  type: BlockType;
  hp: number;
  maxHp: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  grounded: boolean;
  fuel: number;
  maxFuel: number;
  power: number;
  droneLevel: number;
  bombs: number;
  maxBombs: number;
  gold: number;
  magnetRange: number;
  lanternRadius: number;
  facing: 'left' | 'right';
  isMining: boolean;
  isJetpacking: boolean;
  mineCooldown: number;
}

export interface OreDrop {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: BlockType;
  value: number;
  color: string;
  life: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  isSpark?: boolean;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  vy: number;
}

export interface LaserBeam {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  life: number;
  color: string;
}

export interface CaveCreature {
  id: number;
  type: 'gem_mole' | 'crystal_beetle';
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  rewardGold: number;
  color: string;
  direction: -1 | 1;
}

export type RandomEventType = 'magma_flow' | 'underground_water' | 'gem_vein';

export interface RandomGameEvent {
  id: string;
  name: string;
  type: RandomEventType;
  duration: number; // remaining seconds
  maxDuration: number;
  message: string;
  icon: string;
  color: string;
}

export interface SubterraneanEvent {
  id: string;
  name: string;
  type: 'seismic_tremor' | 'magma_surge' | 'water_spring';
  duration: number; // frames
  message: string;
  color: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'depth' | 'mining' | 'equipment' | 'special';
  target: number;
  rewardGold: number;
  isUnlocked: boolean;
}

export interface GameStats {
  totalMined: number;
  deepestMeters: number;
  totalGoldEarned: number;
  bombsUsed: number;
  timePlayedSeconds: number;
  coreHits: number;
  droneBlocksMined: number;
  diamondsCollected: number;
  relicsCollected: number;
  creaturesFound: number;
  magmaBroken: number;
  oresCollected: Partial<Record<BlockType, number>>;
  unlockedAchievements: string[];
}
