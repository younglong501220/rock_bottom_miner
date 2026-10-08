import React, { useEffect, useRef, useState } from 'react';
import {
  COLS,
  TILE_SIZE,
  TARGET_DEPTH,
  BlockType,
  BLOCK_DEFS,
  BlockInstance,
  PlayerState,
  Particle,
  FloatingText,
  OreDrop,
  LaserBeam,
  GameStats,
  CaveCreature,
  RandomGameEvent,
  RandomEventType,
} from './types';
import { generateRow, getCurrentBiome } from './world';
import { sound } from './audio';
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  Rocket,
  Bomb,
  Flame,
  Droplets,
  Sparkles,
  Zap,
} from 'lucide-react';

interface GameCanvasProps {
  playerState: PlayerState;
  setPlayerState: React.Dispatch<React.SetStateAction<PlayerState>>;
  stats: GameStats;
  setStats: React.Dispatch<React.SetStateAction<GameStats>>;
  onTriggerVictory: () => void;
  isGameActive: boolean;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  playerState,
  setPlayerState,
  stats,
  setStats,
  onTriggerVictory,
  isGameActive,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Dedicated 'shake' state variable as explicitly requested
  const [shake, setShake] = useState<number>(0);
  const shakeRef = useRef<number>(0);

  // Random event manager states
  const [activeEvent, setActiveEvent] = useState<RandomGameEvent | null>(null);
  const activeEventRef = useRef<RandomGameEvent | null>(null);
  const eventTimerRef = useRef<number>(600); // Frame counter until next random event check
  const magmaRiseTimerRef = useRef<number>(0);

  // Mutable game simulation refs
  const pRef = useRef<PlayerState>(playerState);
  pRef.current = playerState;

  const worldRef = useRef<BlockInstance[][]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const textsRef = useRef<FloatingText[]>([]);
  const dropsRef = useRef<OreDrop[]>([]);
  const lasersRef = useRef<LaserBeam[]>([]);
  const creaturesRef = useRef<CaveCreature[]>([]);
  const keysRef = useRef<Record<string, boolean>>({});
  const droneTimerRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  const textIdCounter = useRef<number>(0);
  const dropIdCounter = useRef<number>(0);
  const creatureIdCounter = useRef<number>(0);
  const hasTriggeredVictoryRef = useRef<boolean>(false);

  // Virtual touch button active states for mobile
  const touchState = useRef({
    left: false,
    right: false,
    down: false,
    up: false,
  });

  // Helper to trigger camera shake
  const triggerShake = (amount: number) => {
    shakeRef.current = Math.max(shakeRef.current, amount);
    setShake(shakeRef.current);
  };

  // Helper to get or generate world block
  const getBlock = (x: number, y: number): BlockInstance => {
    if (x < 0 || x >= COLS || y < 0) {
      return { type: BlockType.STONE, hp: 999999, maxHp: 999999 };
    }
    const world = worldRef.current;
    while (world.length <= y) {
      world.push(generateRow(world.length));
    }
    return world[y][x];
  };

  const spawnParticles = (
    x: number,
    y: number,
    color: string,
    count: number = 6,
    isSpark: boolean = false
  ) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 1;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        color,
        size: Math.random() * 4 + 2,
        life: 25,
        maxLife: 25,
        isSpark,
      });
    }
  };

  const addFloatingText = (
    x: number,
    y: number,
    text: string,
    color: string = '#fbbf24'
  ) => {
    textIdCounter.current++;
    textsRef.current.push({
      id: textIdCounter.current,
      x,
      y,
      text,
      color,
      life: 45,
      maxLife: 45,
      vy: -1.2,
    });
  };

  const spawnOreDrop = (x: number, y: number, type: BlockType, value: number) => {
    dropIdCounter.current++;
    const def = BLOCK_DEFS[type];
    dropsRef.current.push({
      id: dropIdCounter.current,
      x,
      y,
      vx: (Math.random() - 0.5) * 3,
      vy: -Math.random() * 3 - 1,
      type,
      value,
      color: def.oreColor || def.baseColor,
      life: 300,
    });
  };

  // Random Event Manager - Start Event
  const startRandomEvent = (type: RandomEventType) => {
    sound.init();
    sound.resume();

    if (type === 'magma_flow') {
      const ev: RandomGameEvent = {
        id: `magma_${Date.now()}`,
        name: '熔岩翻湧 (Magma Flow)',
        type: 'magma_flow',
        duration: 14,
        maxDuration: 14,
        message: '🔥 地心熔岩流正緩慢向上蔓延！注意避讓或迅速開採！',
        icon: '🌋',
        color: '#f97316',
      };
      activeEventRef.current = ev;
      setActiveEvent(ev);
      sound.playLavaSizzle();
      triggerShake(7);
      addFloatingText(pRef.current.x, pRef.current.y - 30, '⚠️ 熔岩流正在上升！', '#f97316');
    } else if (type === 'underground_water') {
      const ev: RandomGameEvent = {
        id: `water_${Date.now()}`,
        name: '地下伏流 (Underground Water)',
        type: 'underground_water',
        duration: 15,
        maxDuration: 15,
        message: '🌊 地底暗河倒灌！水阻使移動速度暫時降低，但噴射背包冷卻加速！',
        icon: '💧',
        color: '#38bdf8',
      };
      activeEventRef.current = ev;
      setActiveEvent(ev);
      sound.playWaterSplash();
      triggerShake(4);
      addFloatingText(pRef.current.x, pRef.current.y - 30, '🌊 地下水流湧入！', '#38bdf8');
    } else if (type === 'gem_vein') {
      const ev: RandomGameEvent = {
        id: `vein_${Date.now()}`,
        name: '富晶母脈 (Gem Vein)',
        type: 'gem_vein',
        duration: 10,
        maxDuration: 10,
        message: '✨ 地脈水晶共振！周圍未開採岩層已凝聚轉化為高價值晶礦！',
        icon: '💎',
        color: '#c084fc',
      };
      activeEventRef.current = ev;
      setActiveEvent(ev);
      sound.playGemChime(2);
      triggerShake(6);

      // Transform nearby stone/dirt blocks into high value gems
      const px = Math.floor((pRef.current.x + pRef.current.w / 2) / TILE_SIZE);
      const py = Math.floor((pRef.current.y + pRef.current.h / 2) / TILE_SIZE);
      let transformed = 0;

      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const tx = px + dx;
          const ty = py + dy;
          if (tx >= 0 && tx < COLS && ty > 0) {
            const b = getBlock(tx, ty);
            if (b.type === BlockType.STONE || b.type === BlockType.DIRT || b.type === BlockType.COAL) {
              const gemPool = [
                BlockType.GOLD,
                BlockType.AMETHYST,
                BlockType.FLUORITE,
                BlockType.DIAMOND,
                BlockType.ANCIENT_RELIC,
              ];
              const choice = gemPool[Math.floor(Math.random() * gemPool.length)];
              b.type = choice;
              b.hp = BLOCK_DEFS[choice].hp;
              b.maxHp = BLOCK_DEFS[choice].hp;
              spawnParticles((tx + 0.5) * TILE_SIZE, (ty + 0.5) * TILE_SIZE, BLOCK_DEFS[choice].oreColor || '#fbbf24', 8, true);
              transformed++;
              if (transformed >= 12) break;
            }
          }
        }
        if (transformed >= 12) break;
      }

      addFloatingText(pRef.current.x, pRef.current.y - 30, '💎 稀有晶礦簇已顯現！', '#c084fc');
    }
  };

  // Mine a specific block
  const mineBlock = (tx: number, ty: number, damage: number, isDrone: boolean = false) => {
    if (tx < 0 || tx >= COLS || ty < 0) return;
    const block = getBlock(tx, ty);
    if (block.type === BlockType.EMPTY) return;

    const def = BLOCK_DEFS[block.type];
    block.hp -= damage;
    sound.playHit(def.hardness);

    // Camera shake effect on mining a high-hp or high-hardness block
    if (def.hp >= 300 || def.hardness >= 4) {
      triggerShake(Math.min(9, Math.max(4, def.hardness * 1.5)));
    }

    spawnParticles(
      (tx + 0.5) * TILE_SIZE,
      (ty + 0.5) * TILE_SIZE,
      def.baseColor,
      3
    );

    if (block.type === BlockType.CORE) {
      triggerShake(8);
      addFloatingText((tx + 0.5) * TILE_SIZE, ty * TILE_SIZE, `-${Math.round(damage)}`, '#f43f5e');
    }

    if (block.hp <= 0) {
      const earnedGold = def.gold;
      sound.playBreak(block.type >= BlockType.GOLD);

      // Strong camera shake when shattering high-hp block
      if (def.hp >= 300 || block.type === BlockType.CORE) {
        triggerShake(Math.min(14, Math.max(6, def.hardness * 2.2)));
      }

      spawnParticles(
        (tx + 0.5) * TILE_SIZE,
        (ty + 0.5) * TILE_SIZE,
        def.oreColor || def.baseColor,
        14,
        true
      );

      // Sizzling Magma Pocket
      if (block.type === BlockType.LAVA_POCKET || block.type === BlockType.ACTIVE_MAGMA) {
        sound.playLavaSizzle();
        triggerShake(6);
        spawnParticles((tx + 0.5) * TILE_SIZE, (ty + 0.5) * TILE_SIZE, '#f97316', 22, true);
        addFloatingText((tx + 0.5) * TILE_SIZE, ty * TILE_SIZE, '🌋 熔岩沸騰！+180💰', '#ea580c');
        setStats((prev) => ({ ...prev, magmaBroken: prev.magmaBroken + 1 }));
      } else if (block.type === BlockType.WATER_SPRING) {
        sound.playWaterSplash();
        spawnParticles((tx + 0.5) * TILE_SIZE, (ty + 0.5) * TILE_SIZE, '#38bdf8', 18);
        addFloatingText((tx + 0.5) * TILE_SIZE, ty * TILE_SIZE, '💧 清泉噴湧！冷卻補滿', '#38bdf8');
        pRef.current.fuel = pRef.current.maxFuel;
      }

      // Spawn floating ore drop nugget that will be magnetically drawn
      spawnOreDrop(
        (tx + 0.5) * TILE_SIZE,
        (ty + 0.5) * TILE_SIZE,
        block.type,
        earnedGold
      );

      // Tally mined statistics
      setStats((prev) => {
        const oreCount = (prev.oresCollected[block.type] || 0) + 1;
        const newDiamonds = block.type === BlockType.DIAMOND ? prev.diamondsCollected + 1 : prev.diamondsCollected;
        const newRelics = block.type === BlockType.ANCIENT_RELIC ? prev.relicsCollected + 1 : prev.relicsCollected;
        const newDroneMined = isDrone ? prev.droneBlocksMined + 1 : prev.droneBlocksMined;
        const newCoreHits = block.type === BlockType.CORE ? prev.coreHits + 1 : prev.coreHits;

        return {
          ...prev,
          totalMined: prev.totalMined + 1,
          droneBlocksMined: newDroneMined,
          diamondsCollected: newDiamonds,
          relicsCollected: newRelics,
          coreHits: newCoreHits,
          oresCollected: {
            ...prev.oresCollected,
            [block.type]: oreCount,
          },
        };
      });

      if (block.type === BlockType.CORE && !hasTriggeredVictoryRef.current) {
        hasTriggeredVictoryRef.current = true;
        sound.playVictory();
        triggerShake(18);
        onTriggerVictory();
      }

      block.type = BlockType.EMPTY;
    }
  };

  // Detonate bomb with heavy camera shake
  const triggerBomb = () => {
    const p = pRef.current;
    if (p.bombs <= 0) return;

    setPlayerState((prev) => ({ ...prev, bombs: prev.bombs - 1 }));
    setStats((prev) => ({ ...prev, bombsUsed: prev.bombsUsed + 1 }));

    sound.playExplosion();
    // Tactile visual feedback: strong explosion camera shake!
    triggerShake(16);

    const px = Math.floor((p.x + p.w / 2) / TILE_SIZE);
    const py = Math.floor((p.y + p.h / 2) / TILE_SIZE);

    // Explode 3x3 surrounding radius
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = px + dx;
        const ty = py + dy;
        if (ty >= 0) {
          mineBlock(tx, ty, p.power * 4 + 160);
        }
      }
    }

    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#f43f5e', 32, true);
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#fbbf24', 24, true);
  };

  // Check AABB collision with solid blocks
  const checkCollision = (nx: number, ny: number, w: number, h: number): boolean => {
    const left = Math.floor(nx / TILE_SIZE);
    const right = Math.floor((nx + w) / TILE_SIZE);
    const top = Math.floor(ny / TILE_SIZE);
    const bottom = Math.floor((ny + h) / TILE_SIZE);

    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        if (x < 0 || x >= COLS) return true;
        if (y >= 0) {
          const b = getBlock(x, y);
          if (b.type !== BlockType.EMPTY) return true;
        }
      }
    }
    return false;
  };

  // Keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      sound.init();
      sound.resume();
      keysRef.current[e.code] = true;

      if (e.code === 'KeyQ') {
        triggerBomb();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Initialize initial world rows
  useEffect(() => {
    if (worldRef.current.length === 0) {
      for (let y = 0; y < 16; y++) {
        worldRef.current.push(generateRow(y));
      }
    }
  }, []);

  // Handle pointer digging on canvas
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    sound.init();
    sound.resume();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const clickY = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const p = pRef.current;
    const cameraY = p.y - canvas.height / 2;
    const worldClickX = clickX;
    const worldClickY = clickY + cameraY;

    const tx = Math.floor(worldClickX / TILE_SIZE);
    const ty = Math.floor(worldClickY / TILE_SIZE);

    const dist = Math.hypot(
      (tx + 0.5) * TILE_SIZE - (p.x + p.w / 2),
      (ty + 0.5) * TILE_SIZE - (p.y + p.h / 2)
    );

    // Reach limit: 3.2 tiles radius
    if (dist <= TILE_SIZE * 3.2) {
      mineBlock(tx, ty, p.power * 1.4);
    }
  };

  // Main 60FPS Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();
    let secondAccumulator = 0;

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      if (isGameActive) {
        secondAccumulator += dt;
        if (secondAccumulator >= 1.0) {
          secondAccumulator = 0;
          setStats((prev) => ({
            ...prev,
            timePlayedSeconds: prev.timePlayedSeconds + 1,
          }));

          // Event duration countdown
          if (activeEventRef.current) {
            activeEventRef.current.duration -= 1;
            setActiveEvent({ ...activeEventRef.current });

            if (activeEventRef.current.duration <= 0) {
              // Clean up event effects
              if (activeEventRef.current.type === 'magma_flow') {
                // Cool down remaining magma tiles into stone
                const world = worldRef.current;
                for (let r = 0; r < world.length; r++) {
                  for (let c = 0; c < COLS; c++) {
                    if (world[r][c].type === BlockType.ACTIVE_MAGMA) {
                      world[r][c].type = BlockType.STONE;
                      world[r][c].hp = BLOCK_DEFS[BlockType.STONE].hp;
                      world[r][c].maxHp = BLOCK_DEFS[BlockType.STONE].hp;
                    }
                  }
                }
              }
              activeEventRef.current = null;
              setActiveEvent(null);
            }
          }
        }

        // --- RANDOM EVENT MANAGER IN GAME LOOP ---
        if (!activeEventRef.current) {
          eventTimerRef.current -= 1;
          if (eventTimerRef.current <= 0) {
            eventTimerRef.current = Math.floor(1500 + Math.random() * 1200); // 25-45 seconds
            const depthM = Math.max(0, Math.floor(pRef.current.y / TILE_SIZE));

            if (depthM >= 10) {
              const eventTypes: RandomEventType[] = ['magma_flow', 'underground_water', 'gem_vein'];
              const chosen = eventTypes[Math.floor(Math.random() * eventTypes.length)];
              startRandomEvent(chosen);
            }
          }
        }

        // --- SPECIFIC EVENT BEHAVIORS ---
        const curEvent = activeEventRef.current;
        let isWaterSubmerged = false;

        if (curEvent) {
          if (curEvent.type === 'magma_flow') {
            // Magma slowly rising upward!
            magmaRiseTimerRef.current += 1;
            if (magmaRiseTimerRef.current >= 75) { // every 1.25s
              magmaRiseTimerRef.current = 0;
              const playerRow = Math.floor((pRef.current.y + pRef.current.h) / TILE_SIZE);
              const riseRow = playerRow + 2;

              if (riseRow >= 1 && riseRow < worldRef.current.length) {
                // Pick 2-3 columns to spawn rising magma
                for (let i = 0; i < 3; i++) {
                  const targetCol = Math.floor(Math.random() * COLS);
                  const block = getBlock(targetCol, riseRow);
                  if (block.type === BlockType.EMPTY) {
                    block.type = BlockType.ACTIVE_MAGMA;
                    block.hp = BLOCK_DEFS[BlockType.ACTIVE_MAGMA].hp;
                    block.maxHp = BLOCK_DEFS[BlockType.ACTIVE_MAGMA].hp;
                    spawnParticles((targetCol + 0.5) * TILE_SIZE, (riseRow + 0.5) * TILE_SIZE, '#f97316', 8, true);
                  }
                }
              }
            }

            // Check if player touches damaging active magma
            const p = pRef.current;
            const pTileX = Math.floor((p.x + p.w / 2) / TILE_SIZE);
            const pTileY = Math.floor((p.y + p.h) / TILE_SIZE);
            const underBlock = getBlock(pTileX, pTileY);

            if (underBlock.type === BlockType.ACTIVE_MAGMA) {
              // Sizzle, bounce upward, drain fuel
              p.vy = -7.0;
              p.fuel = Math.max(0, p.fuel - 18);
              triggerShake(8);
              sound.playLavaSizzle();
              spawnParticles(p.x + p.w / 2, p.y + p.h, '#ea580c', 16, true);
              addFloatingText(p.x, p.y, '🔥 熔岩高熱! -18燃料', '#ea580c');
            }
          } else if (curEvent.type === 'underground_water') {
            // Water stream cascades around player
            isWaterSubmerged = true;
            if (Math.random() < 0.25) {
              spawnParticles(
                pRef.current.x + Math.random() * pRef.current.w,
                pRef.current.y - 10,
                '#38bdf8',
                2
              );
            }
            // Jetpack is cooled and recharges fast
            pRef.current.fuel = Math.min(pRef.current.maxFuel, pRef.current.fuel + 1.2);
          }
        }

        // --- 1. UPDATE PHYSICS & CONTROLS ---
        const keys = keysRef.current;
        const touch = touchState.current;
        const p = pRef.current;

        const moveLeft = keys['KeyA'] || keys['ArrowLeft'] || touch.left;
        const moveRight = keys['KeyD'] || keys['ArrowRight'] || touch.right;
        const moveDown = keys['KeyS'] || keys['ArrowDown'] || touch.down;
        const moveUp = keys['KeyW'] || keys['ArrowUp'] || keys['Space'] || touch.up;

        // Speed is slowed temporarily during Underground Water event
        const speed = isWaterSubmerged ? 2.3 : 4.0;
        let isDiggingAction = false;

        if (moveLeft) {
          p.vx = -speed;
          p.facing = 'left';

          const tx = Math.floor((p.x - 4) / TILE_SIZE);
          const ty = Math.floor((p.y + p.h / 2) / TILE_SIZE);
          if (p.mineCooldown <= 0) {
            mineBlock(tx, ty, p.power);
            p.mineCooldown = 7;
            isDiggingAction = true;
          }
        } else if (moveRight) {
          p.vx = speed;
          p.facing = 'right';

          const tx = Math.floor((p.x + p.w + 4) / TILE_SIZE);
          const ty = Math.floor((p.y + p.h / 2) / TILE_SIZE);
          if (p.mineCooldown <= 0) {
            mineBlock(tx, ty, p.power);
            p.mineCooldown = 7;
            isDiggingAction = true;
          }
        } else {
          p.vx *= 0.65;
        }

        // Downward excavation
        if (moveDown) {
          const tx = Math.floor((p.x + p.w / 2) / TILE_SIZE);
          const ty = Math.floor((p.y + p.h + 6) / TILE_SIZE);
          if (p.mineCooldown <= 0) {
            mineBlock(tx, ty, p.power * 1.35);
            p.mineCooldown = 7;
            isDiggingAction = true;
          }
        }

        if (p.mineCooldown > 0) p.mineCooldown--;

        // Jetpack thrust
        let isJetpacking = false;
        if (moveUp && p.fuel > 0) {
          p.vy -= isWaterSubmerged ? 0.62 : 0.72;
          p.fuel = Math.max(0, p.fuel - (isWaterSubmerged ? 0.3 : 0.55));
          isJetpacking = true;
          spawnParticles(p.x + p.w / 2, p.y + p.h, isWaterSubmerged ? '#38bdf8' : '#f59e0b', 2);
        }
        sound.updateJetpack(isJetpacking);

        // Gravity
        p.vy += isWaterSubmerged ? 0.26 : 0.38;
        if (p.vy > 9.5) p.vy = 9.5;

        // X collision
        const nextX = p.x + p.vx;
        if (!checkCollision(nextX, p.y, p.w, p.h)) {
          p.x = nextX;
        } else {
          p.vx = 0;
        }

        // Y collision
        const nextY = p.y + p.vy;
        if (!checkCollision(p.x, nextY, p.w, p.h)) {
          p.y = nextY;
          p.grounded = false;
        } else {
          if (p.vy > 0) {
            p.grounded = true;
            // Ground recharge
            p.fuel = Math.min(p.maxFuel, p.fuel + 2.4);
          }
          p.vy = 0;
        }

        p.isMining = isDiggingAction;
        p.isJetpacking = isJetpacking;

        // Depth tracking
        const currentDepth = Math.max(0, Math.floor(p.y / TILE_SIZE));
        if (currentDepth > stats.deepestMeters) {
          setStats((prev) => ({
            ...prev,
            deepestMeters: currentDepth,
          }));
        }

        // --- 2. DRONE LOGIC ---
        if (p.droneLevel > 0) {
          droneTimerRef.current++;
          const interval = Math.max(14, 55 - p.droneLevel * 8);
          if (droneTimerRef.current >= interval) {
            droneTimerRef.current = 0;
            const px = Math.floor((p.x + p.w / 2) / TILE_SIZE);
            const py = Math.floor((p.y + p.h / 2) / TILE_SIZE);

            // Scan surrounding area for ores
            let targetFound = false;
            for (let dy = -3; dy <= 4; dy++) {
              for (let dx = -3; dx <= 3; dx++) {
                const b = getBlock(px + dx, py + dy);
                if (b.type >= BlockType.COAL) {
                  const targetX = (px + dx + 0.5) * TILE_SIZE;
                  const targetY = (py + dy + 0.5) * TILE_SIZE;

                  lasersRef.current.push({
                    startX: p.x + p.w / 2,
                    startY: p.y - 10,
                    targetX,
                    targetY,
                    life: 8,
                    color: '#06b6d4',
                  });

                  sound.playDroneLaser();
                  mineBlock(px + dx, py + dy, p.power * 0.95, true);
                  targetFound = true;
                  break;
                }
              }
              if (targetFound) break;
            }
          }
        }

        // --- 3. ORE DROPS & MAGNET UPDATE ---
        for (let i = dropsRef.current.length - 1; i >= 0; i--) {
          const drop = dropsRef.current[i];
          const dx = p.x + p.w / 2 - drop.x;
          const dy = p.y + p.h / 2 - drop.y;
          const dist = Math.hypot(dx, dy);

          // Magnet suction
          if (dist < p.magnetRange) {
            const pullForce = 8 / (dist + 1);
            drop.vx += (dx / dist) * pullForce * 1.5;
            drop.vy += (dy / dist) * pullForce * 1.5;
          } else {
            drop.vy += 0.2;
            drop.vx *= 0.92;
          }

          drop.x += drop.vx;
          drop.y += drop.vy;
          drop.life--;

          // Collection radius
          if (dist < 22) {
            p.gold += drop.value;
            setStats((prev) => ({
              ...prev,
              totalGoldEarned: prev.totalGoldEarned + drop.value,
            }));
            sound.playGemChime(drop.type >= BlockType.GOLD ? 2 : 1);
            addFloatingText(drop.x, drop.y, `+${drop.value}💰`, '#fbbf24');
            dropsRef.current.splice(i, 1);
            continue;
          }

          if (drop.life <= 0) {
            dropsRef.current.splice(i, 1);
          }
        }

        // --- 4. PARTICLES & TEXTS UPDATE ---
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const pt = particlesRef.current[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.life--;
          if (pt.life <= 0) particlesRef.current.splice(i, 1);
        }

        for (let i = textsRef.current.length - 1; i >= 0; i--) {
          const ft = textsRef.current[i];
          ft.y += ft.vy;
          ft.life--;
          if (ft.life <= 0) textsRef.current.splice(i, 1);
        }

        for (let i = lasersRef.current.length - 1; i >= 0; i--) {
          const laser = lasersRef.current[i];
          laser.life--;
          if (laser.life <= 0) lasersRef.current.splice(i, 1);
        }

        // Camera shake decay: smoothly dampen temporary offset
        if (shakeRef.current > 0) {
          shakeRef.current *= 0.88;
          if (shakeRef.current < 0.1) shakeRef.current = 0;
          setShake(shakeRef.current);
        }

        // Sync back state
        setPlayerState({ ...p });
      }

      // --- 5. RENDER CANVAS ---
      const p = pRef.current;
      const cameraY = p.y - canvas.height / 2;

      ctx.save();

      // Camera Shake Effect: Temporary offset transformation applied to rendering context
      if (shakeRef.current > 0.05) {
        const shakeOffsetX = (Math.random() - 0.5) * 2 * shakeRef.current;
        const shakeOffsetY = (Math.random() - 0.5) * 2 * shakeRef.current;
        ctx.translate(shakeOffsetX, shakeOffsetY);
      }

      // Camera Y scroll
      ctx.translate(0, -cameraY);

      // Subterranean background fill
      const depthMeters = Math.max(0, Math.floor(p.y / TILE_SIZE));
      const biome = getCurrentBiome(depthMeters);
      ctx.fillStyle = biome.bgColor;
      ctx.fillRect(0, cameraY, canvas.width, canvas.height);

      // Render visible world blocks
      const startRow = Math.max(0, Math.floor(cameraY / TILE_SIZE));
      const endRow = Math.ceil((cameraY + canvas.height) / TILE_SIZE);

      for (let y = startRow; y <= endRow; y++) {
        for (let x = 0; x < COLS; x++) {
          const b = getBlock(x, y);
          if (b.type === BlockType.EMPTY) continue;

          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;
          const def = BLOCK_DEFS[b.type];

          // Block base color
          ctx.fillStyle = def.baseColor;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          // Ore mineral crystals / inclusions
          if (def.oreColor) {
            ctx.fillStyle = def.oreColor;
            if (b.type === BlockType.CORE) {
              const pulse = Math.sin(time * 0.006) * 2;
              ctx.fillRect(px + 6 - pulse, py + 6 - pulse, TILE_SIZE - 12 + pulse * 2, TILE_SIZE - 12 + pulse * 2);
            } else if (b.type === BlockType.ACTIVE_MAGMA) {
              // Glowing bubbling magma
              ctx.fillStyle = '#f97316';
              ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
              ctx.fillStyle = '#ef4444';
              ctx.fillRect(px + 10, py + 10, TILE_SIZE - 20, TILE_SIZE - 20);
            } else if (b.type === BlockType.LAVA_POCKET) {
              ctx.fillStyle = '#f97316';
              ctx.fillRect(px + 8, py + 8, 24, 24);
              ctx.fillStyle = '#ea580c';
              ctx.fillRect(px + 14, py + 14, 12, 12);
            } else if (b.type === BlockType.WATER_SPRING) {
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(px + 6, py + 12, 28, 16);
              ctx.fillStyle = '#e0f2fe';
              ctx.fillRect(px + 10, py + 16, 20, 8);
            } else if (b.type === BlockType.ANCIENT_RELIC) {
              ctx.fillStyle = '#e0e7ff';
              ctx.fillRect(px + 10, py + 8, 20, 4);
              ctx.fillRect(px + 18, py + 12, 4, 16);
              ctx.fillRect(px + 10, py + 24, 20, 4);
            } else {
              ctx.fillRect(px + 8, py + 8, 8, 8);
              ctx.fillRect(px + 22, py + 16, 7, 7);
              ctx.fillRect(px + 12, py + 24, 6, 6);
            }
          }

          // Block border
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);

          // Damage cracks
          if (b.hp < b.maxHp) {
            const damageRatio = 1 - b.hp / b.maxHp;
            ctx.fillStyle = `rgba(0, 0, 0, ${damageRatio * 0.72})`;
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          }
        }
      }

      // Render Lasers
      for (const laser of lasersRef.current) {
        ctx.strokeStyle = laser.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(laser.startX, laser.startY);
        ctx.lineTo(laser.targetX, laser.targetY);
        ctx.stroke();
      }

      // Render Ore Drops
      for (const drop of dropsRef.current) {
        ctx.fillStyle = drop.color;
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Render Player Miner Sprite
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Gold Miner Helmet
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(p.x + 2, p.y + 2, p.w - 4, 9);

      // Cyan Visor
      ctx.fillStyle = '#22d3ee';
      const visorX = p.facing === 'right' ? p.x + 12 : p.x + 3;
      ctx.fillRect(visorX, p.y + 4, 11, 5);

      // Jetpack Thruster
      ctx.fillStyle = '#475569';
      const jetX = p.facing === 'right' ? p.x - 5 : p.x + p.w;
      ctx.fillRect(jetX, p.y + 8, 5, 16);

      // Animated Pickaxe Swing
      if (p.isMining) {
        ctx.fillStyle = '#cbd5e1';
        const pickX = p.facing === 'right' ? p.x + p.w + 2 : p.x - 8;
        ctx.fillRect(pickX, p.y + 12, 7, 7);
      }

      // Jetpack Thruster Flame
      if (p.isJetpacking) {
        const isAqua = activeEventRef.current?.type === 'underground_water';
        ctx.fillStyle = isAqua ? '#38bdf8' : '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(p.x + p.w / 2 - 4, p.y + p.h);
        ctx.lineTo(p.x + p.w / 2 + 4, p.y + p.h);
        ctx.lineTo(p.x + p.w / 2, p.y + p.h + 8 + Math.random() * 4);
        ctx.fill();
      }

      // Overhead Fuel Bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(p.x - 5, p.y - 14, 36, 6);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(
        p.x - 5,
        p.y - 14,
        36 * Math.max(0, p.fuel / p.maxFuel),
        6
      );

      // Render Mining Drone
      if (p.droneLevel > 0) {
        const droneAngle = time * 0.005;
        const droneDist = 38;
        const droneX = p.x + p.w / 2 + Math.cos(droneAngle) * droneDist;
        const droneY = p.y + p.h / 2 + Math.sin(droneAngle) * droneDist;

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(droneX, droneY, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(droneX, droneY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render Particles
      for (const pt of particlesRef.current) {
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
      }

      // Render Floating Numbers
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      for (const ft of textsRef.current) {
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }

      ctx.restore();

      // Subterranean Darkness & Lantern Lighting
      const lightRadius = p.lanternRadius;
      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        lightRadius * 0.35,
        canvas.width / 2,
        canvas.height / 2,
        lightRadius
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.7, 'rgba(0,0,0,0.4)');
      grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.92, 1 - biome.ambientLight * 0.4)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isGameActive, onTriggerVictory, stats.deepestMeters]);

  const currentDepth = Math.max(0, Math.floor(playerState.y / TILE_SIZE));
  const currentBiome = getCurrentBiome(currentDepth);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[800px] mx-auto flex flex-col items-center select-none"
    >
      {/* Upper HUD Statistics bar */}
      <div className="w-full bg-[#121520] border-b border-slate-800 px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-semibold">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">深度:</span>
            <span className="text-amber-400 font-mono-numbers font-bold text-sm sm:text-base">
              {currentDepth} m
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">地層:</span>
            <span
              className="font-bold tracking-wide"
              style={{ color: currentBiome.themeColor }}
            >
              {currentBiome.name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-amber-400 font-mono-numbers font-bold text-sm sm:text-base">
              {Math.floor(playerState.gold).toLocaleString()}
            </span>
            <span>💰</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-rose-400 font-mono-numbers font-bold text-sm sm:text-base">
              {playerState.bombs}
            </span>
            <span>💣</span>
          </div>
        </div>
      </div>

      {/* Canvas viewport */}
      <div className="relative w-full aspect-[800/480] bg-[#090a10] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={800}
          height={480}
          onPointerDown={handlePointerDown}
          className="w-full h-full block pixelated cursor-crosshair touch-none"
        />

        {/* Active Random Event Notification Banner */}
        {activeEvent && (
          <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md border border-amber-500/80 p-2.5 sm:px-3.5 sm:py-2 rounded-xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200 pointer-events-none max-w-sm sm:max-w-md">
            <div className="text-xl shrink-0 p-1 bg-amber-500/20 rounded-lg">
              {activeEvent.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white tracking-tight truncate">
                  {activeEvent.name}
                </span>
                <span className="text-[11px] font-mono font-bold text-amber-400 shrink-0">
                  {activeEvent.duration}s
                </span>
              </div>
              <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">
                {activeEvent.message}
              </p>
              {/* Event Progress Timer Bar */}
              <div className="w-full h-1 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full transition-all duration-300"
                  style={{ width: `${(activeEvent.duration / activeEvent.maxDuration) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Target 300m Milestone distance indicator */}
        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-300 pointer-events-none">
          目標岩底: <span className="text-amber-400 font-bold">{TARGET_DEPTH}m</span>
          <span className="text-[10px] text-slate-400 ml-1.5">
            (尚餘 {Math.max(0, TARGET_DEPTH - currentDepth)}m)
          </span>
        </div>

        {/* Quick Event Simulation Trigger dock */}
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity z-10">
          <span className="text-[10px] text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800 hidden sm:inline">
            事件模擬:
          </span>
          <button
            onClick={() => startRandomEvent('magma_flow')}
            title="觸發熔岩蔓延事件"
            className="px-2 py-1 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-[10px] font-bold border border-rose-800/80 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Flame className="w-2.5 h-2.5 text-rose-400" />
            <span>熔岩流</span>
          </button>
          <button
            onClick={() => startRandomEvent('underground_water')}
            title="觸發地下水脈事件"
            className="px-2 py-1 rounded bg-sky-950/80 hover:bg-sky-900 text-sky-300 text-[10px] font-bold border border-sky-800/80 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Droplets className="w-2.5 h-2.5 text-sky-400" />
            <span>地下水</span>
          </button>
          <button
            onClick={() => startRandomEvent('gem_vein')}
            title="觸發富晶母脈事件"
            className="px-2 py-1 rounded bg-purple-950/80 hover:bg-purple-900 text-purple-300 text-[10px] font-bold border border-purple-800/80 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Sparkles className="w-2.5 h-2.5 text-purple-400" />
            <span>富晶礦脈</span>
          </button>
        </div>
      </div>

      {/* On-Screen Touch Controls (Mobile Friendly) */}
      <div className="w-full bg-[#10131e] border-t border-slate-800 p-3 flex sm:hidden items-center justify-between gap-2">
        {/* Directional Pad */}
        <div className="flex items-center gap-1">
          <button
            onPointerDown={() => { touchState.current.left = true; }}
            onPointerUp={() => { touchState.current.left = false; }}
            onPointerLeave={() => { touchState.current.left = false; }}
            className="w-12 h-12 rounded-xl bg-slate-800/90 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-200 border border-slate-700 active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onPointerDown={() => { touchState.current.down = true; }}
            onPointerUp={() => { touchState.current.down = false; }}
            onPointerLeave={() => { touchState.current.down = false; }}
            className="w-12 h-12 rounded-xl bg-slate-800/90 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-200 border border-slate-700 active:scale-95 transition-transform"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            onPointerDown={() => { touchState.current.right = true; }}
            onPointerUp={() => { touchState.current.right = false; }}
            onPointerLeave={() => { touchState.current.right = false; }}
            className="w-12 h-12 rounded-xl bg-slate-800/90 active:bg-amber-500 active:text-slate-950 flex items-center justify-center text-slate-200 border border-slate-700 active:scale-95 transition-transform"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={triggerBomb}
            className="w-12 h-12 rounded-xl bg-rose-950/80 border border-rose-700/80 active:bg-rose-600 active:scale-95 text-rose-300 flex items-center justify-center transition-transform relative"
          >
            <Bomb className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {playerState.bombs}
            </span>
          </button>

          <button
            onPointerDown={() => { touchState.current.up = true; }}
            onPointerUp={() => { touchState.current.up = false; }}
            onPointerLeave={() => { touchState.current.up = false; }}
            className="h-12 px-4 rounded-xl bg-cyan-950/80 border border-cyan-700/80 active:bg-cyan-500 active:text-slate-950 active:scale-95 text-cyan-300 flex items-center justify-center gap-1.5 font-bold text-xs transition-transform"
          >
            <Rocket className="w-4 h-4" />
            <span>推進</span>
          </button>
        </div>
      </div>
    </div>
  );
};
