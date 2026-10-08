import {
  COLS,
  TARGET_DEPTH,
  BlockType,
  BLOCK_DEFS,
  BlockInstance,
  BIOMES,
  Biome
} from './types';

/**
 * Procedural subterranean generator with diverse minerals & environmental pockets
 */
export function generateRow(y: number): BlockInstance[] {
  const row: BlockInstance[] = [];

  // Surface row (sky/open air where miner starts)
  if (y <= 0) {
    for (let x = 0; x < COLS; x++) {
      row.push({
        type: BlockType.EMPTY,
        hp: 0,
        maxHp: 0,
      });
    }
    return row;
  }

  // Final chamber at TARGET_DEPTH (300m+)
  if (y >= TARGET_DEPTH) {
    for (let x = 0; x < COLS; x++) {
      let type: BlockType = BlockType.OBSIDIAN;

      // Center monolithic core crystal (cols 7 to 12)
      if (y >= TARGET_DEPTH && y <= TARGET_DEPTH + 4 && x >= 7 && x <= 12) {
        type = BlockType.CORE;
      } else if ((x === 6 || x === 13) && Math.random() < 0.6) {
        type = BlockType.ANCIENT_GEM;
      } else if (Math.random() < 0.25) {
        type = BlockType.VOID_CRYSTAL;
      } else if (Math.random() < 0.25) {
        type = BlockType.DIAMOND;
      }

      const def = BLOCK_DEFS[type];
      row.push({
        type,
        hp: def.hp,
        maxHp: def.hp,
      });
    }
    return row;
  }

  // Pre-core chamber transition (depth 295 - 299)
  if (y >= TARGET_DEPTH - 5) {
    for (let x = 0; x < COLS; x++) {
      const rand = Math.random();
      let type = BlockType.OBSIDIAN;
      if (rand < 0.15) type = BlockType.ANCIENT_GEM;
      else if (rand < 0.3) type = BlockType.VOID_CRYSTAL;
      else if (rand < 0.45) type = BlockType.DIAMOND;
      else if (rand < 0.6) type = BlockType.ANCIENT_RELIC;
      else if (rand < 0.75) type = BlockType.GOLD;

      const def = BLOCK_DEFS[type];
      row.push({ type, hp: def.hp, maxHp: def.hp });
    }
    return row;
  }

  // Progressive biomes with diverse ores & hazards
  for (let x = 0; x < COLS; x++) {
    let type = BlockType.DIRT;
    const rand = Math.random();

    if (y < 40) {
      // 0 - 40m: Surface & Topsoil
      if (rand < 0.25) type = BlockType.STONE;
      else if (rand < 0.42) type = BlockType.COAL;
      else if (rand < 0.48 && y > 15) type = BlockType.COPPER;
      else type = BlockType.DIRT;
    } else if (y < 90) {
      // 40 - 90m: Copper Caverns
      if (rand < 0.3) type = BlockType.STONE;
      else if (rand < 0.45) type = BlockType.COAL;
      else if (rand < 0.68) type = BlockType.COPPER;
      else if (rand < 0.76) type = BlockType.AMETHYST; // Purple crystal geode
      else if (rand < 0.83) type = BlockType.IRON;
      else if (rand < 0.87) type = BlockType.WATER_SPRING; // Underground spring
      else type = BlockType.DIRT;
    } else if (y < 160) {
      // 90 - 160m: Iron & Basalt Grotto
      if (rand < 0.28) type = BlockType.STONE;
      else if (rand < 0.5) type = BlockType.IRON;
      else if (rand < 0.64) type = BlockType.COPPER;
      else if (rand < 0.74) type = BlockType.AMETHYST;
      else if (rand < 0.83) type = BlockType.FLUORITE; // Glowing fluorite
      else if (rand < 0.88) type = BlockType.WATER_SPRING;
      else if (rand < 0.93) type = BlockType.GOLD;
      else if (rand < 0.96) type = BlockType.ANCIENT_RELIC; // Ancient ruin inscription
      else type = BlockType.STONE;
    } else if (y < 230) {
      // 160 - 230m: Gold Igneous Strata
      if (rand < 0.2) type = BlockType.STONE;
      else if (rand < 0.38) type = BlockType.IRON;
      else if (rand < 0.6) type = BlockType.GOLD;
      else if (rand < 0.7) type = BlockType.LAVA_POCKET; // Sizzling magma pocket
      else if (rand < 0.78) type = BlockType.FLUORITE;
      else if (rand < 0.86) type = BlockType.DIAMOND;
      else if (rand < 0.92) type = BlockType.ANCIENT_RELIC;
      else type = BlockType.OBSIDIAN;
    } else {
      // 230 - 295m: Obsidian Abyss
      if (rand < 0.18) type = BlockType.STONE;
      else if (rand < 0.32) type = BlockType.GOLD;
      else if (rand < 0.52) type = BlockType.DIAMOND;
      else if (rand < 0.64) type = BlockType.VOID_CRYSTAL; // Deep violet void crystal
      else if (rand < 0.72) type = BlockType.ANCIENT_RELIC;
      else if (rand < 0.78) type = BlockType.LAVA_POCKET;
      else if (rand < 0.88) type = BlockType.OBSIDIAN;
      else type = BlockType.ANCIENT_GEM;
    }

    const def = BLOCK_DEFS[type];
    row.push({
      type,
      hp: def.hp,
      maxHp: def.hp,
    });
  }

  return row;
}

export function getCurrentBiome(depthMeters: number): Biome {
  for (const biome of BIOMES) {
    if (depthMeters <= biome.maxDepth) {
      return biome;
    }
  }
  return BIOMES[BIOMES.length - 1];
}
