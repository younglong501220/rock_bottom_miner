/**
 * Standalone single-file HTML generator for Rock Bottom Web
 * Allows players to export and run the entire offline game with zero dependencies.
 */

export function getStandaloneHtmlString(): string {
  return `<!DOCTYPE html>
<html lang="zh-TW">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
<title>岩底深淵 (Rock Bottom Web - Standalone)</title>
<style>
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    user-select: none;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
  body {
    background: #0b0d14;
    color: #e2e8f0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 12px;
  }
  #game-wrapper {
    position: relative;
    width: 800px;
    max-width: 100%;
    background: #141724;
    border-radius: 12px;
    box-shadow: 0 12px 48px rgba(0,0,0,0.85);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid #252c42;
  }
  header {
    background: #10131e;
    padding: 12px 18px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #20273a;
  }
  .stat-group {
    display: flex;
    gap: 16px;
    align-items: center;
    font-size: 14px;
    font-weight: 600;
  }
  .stat-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .stat-item span {
    color: #fbbf24;
    font-family: monospace;
    font-size: 15px;
  }
  canvas {
    background: #090a10;
    display: block;
    width: 100%;
    height: 480px;
    image-rendering: pixelated;
    cursor: crosshair;
  }
  #ui-panel {
    background: #131623;
    padding: 12px 16px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    border-top: 1px solid #22293e;
  }
  @media (max-width: 640px) {
    #ui-panel {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  .btn-upgrade {
    background: #1c2132;
    border: 1px solid #313c56;
    border-radius: 8px;
    padding: 10px 12px;
    color: #e2e8f0;
    cursor: pointer;
    transition: all 0.15s ease;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  .btn-upgrade:hover:not(:disabled) {
    background: #262e45;
    border-color: #fbbf24;
    transform: translateY(-2px);
  }
  .btn-upgrade:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .btn-title {
    font-size: 13px;
    font-weight: bold;
    color: #fff;
  }
  .btn-sub {
    font-size: 11px;
    color: #94a3b8;
  }
  .btn-cost {
    font-size: 12px;
    font-weight: bold;
    color: #fbbf24;
    margin-top: 2px;
  }
  #hud-hint {
    position: absolute;
    top: 60px;
    left: 15px;
    background: rgba(13, 16, 26, 0.85);
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12px;
    pointer-events: none;
    line-height: 1.6;
    color: #cbd5e1;
    border: 1px solid #2a344d;
    backdrop-filter: blur(4px);
  }
  #victory-modal {
    display: none;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(8, 10, 16, 0.92);
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 99;
    padding: 24px;
    text-align: center;
  }
  #victory-modal h1 {
    font-size: 34px;
    color: #fbbf24;
    margin-bottom: 12px;
    text-shadow: 0 0 25px rgba(251, 191, 36, 0.5);
  }
  #victory-modal p {
    margin-bottom: 24px;
    color: #e2e8f0;
    font-size: 16px;
    max-width: 500px;
  }
  #victory-modal button {
    padding: 12px 28px;
    font-size: 15px;
    font-weight: bold;
    background: #fbbf24;
    color: #0b0d14;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(251, 191, 36, 0.4);
    transition: transform 0.15s ease;
  }
  #victory-modal button:hover {
    transform: scale(1.05);
  }
</style>
</head>
<body>

<div id="game-wrapper">
  <header>
    <div class="stat-group">
      <div class="stat-item">深度: <span id="depth-txt">0 m</span></div>
      <div class="stat-item">地層: <span id="biome-txt" style="color: #10b981;">表土岩層</span></div>
    </div>
    <div class="stat-group">
      <div class="stat-item">金幣: <span id="gold-txt">0</span> 💰</div>
      <div class="stat-item">炸彈: <span id="bomb-txt">3</span> 💣</div>
    </div>
  </header>

  <canvas id="canvas" width="800" height="480"></canvas>

  <div id="hud-hint">
    🎮 <b>操作指南:</b><br>
    [A / D] 或 [← / →]: 左右移動<br>
    [W] 或 [空白鍵]: 噴射推進<br>
    [S] 或 [↓]: 向下挖掘<br>
    [Q]: 放置炸彈爆破<br>
    點擊/拖曳亦可挖掘近處岩石
  </div>

  <div id="ui-panel">
    <button class="btn-upgrade" id="btn-power" onclick="buyUpgrade('power')">
      <div class="btn-title">⛏️ 強化鎬子</div>
      <div class="btn-sub" id="power-sub">鎬力: 12</div>
      <div class="btn-cost" id="power-cost">40 💰</div>
    </button>
    <button class="btn-upgrade" id="btn-fuel" onclick="buyUpgrade('fuel')">
      <div class="btn-title">🚀 噴射背包</div>
      <div class="btn-sub" id="fuel-sub">燃料: 100</div>
      <div class="btn-cost" id="fuel-cost">50 💰</div>
    </button>
    <button class="btn-upgrade" id="btn-drone" onclick="buyUpgrade('drone')">
      <div class="btn-title">🤖 採礦無人機</div>
      <div class="btn-sub" id="drone-sub">等級: 0</div>
      <div class="btn-cost" id="drone-cost">150 💰</div>
    </button>
    <button class="btn-upgrade" id="btn-bomb" onclick="buyUpgrade('bomb')">
      <div class="btn-title">💣 補給炸彈</div>
      <div class="btn-sub" id="bomb-sub">+1 顆炸彈</div>
      <div class="btn-cost" id="bomb-cost">40 💰</div>
    </button>
  </div>

  <div id="victory-modal">
    <h1>💥 抵達岩底 (ROCK BOTTOM)! 💥</h1>
    <p>你擊碎了深淵 300m 的地底核心，征服了整個地層！</p>
    <button onclick="restartGame()">重新開始挑戰</button>
  </div>
</div>

<script>
// 音效引擎
let audioCtx = null;
function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
function playTone(freq, type, duration, vol=0.1) {
  if (!audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

const SFX = {
  hit: () => playTone(140, 'triangle', 0.08, 0.15),
  break: () => playTone(85, 'sawtooth', 0.14, 0.2),
  gem: () => {
    playTone(523, 'sine', 0.08, 0.1);
    setTimeout(() => playTone(659, 'sine', 0.1, 0.1), 50);
    setTimeout(() => playTone(784, 'sine', 0.12, 0.12), 100);
  },
  bomb: () => playTone(60, 'square', 0.35, 0.3),
  upgrade: () => {
    playTone(440, 'sine', 0.08, 0.15);
    setTimeout(() => playTone(880, 'sine', 0.15, 0.15), 70);
  }
};

const TILE_SIZE = 40;
const COLS = 20; 
const TARGET_DEPTH = 300;

const BIOMES = [
  { maxD: 40, name: "表土岩層", color: "#10b981", bg: "#0f131a" },
  { maxD: 90, name: "銅脈地窟", color: "#f97316", bg: "#15131a" },
  { maxD: 160, name: "鐵石寒窟", color: "#38bdf8", bg: "#0e1522" },
  { maxD: 230, name: "黃金火成岩", color: "#fbbf24", bg: "#1c1510" },
  { maxD: 290, name: "黑曜深淵", color: "#c084fc", bg: "#120f18" },
  { maxD: 9999, name: "★ 岩底核心 ★", color: "#f43f5e", bg: "#20080f" }
];

const BLOCK_TYPES = {
  EMPTY: 0,
  DIRT: 1,
  STONE: 2,
  COAL: 3,
  COPPER: 4,
  IRON: 5,
  GOLD: 6,
  DIAMOND: 7,
  OBSIDIAN: 8,
  AMETHYST: 9,
  FLUORITE: 10,
  RELIC: 11,
  LAVA: 12,
  WATER: 13,
  CORE: 14
};

const BLOCK_DATA = {
  [BLOCK_TYPES.DIRT]:     { hp: 15,  gold: 1,   color: '#6d4c3d', name: '泥土' },
  [BLOCK_TYPES.STONE]:    { hp: 35,  gold: 3,   color: '#4f5565', name: '灰岩' },
  [BLOCK_TYPES.COAL]:     { hp: 55,  gold: 8,   color: '#27292e', oreColor: '#52555e', name: '煤礦' },
  [BLOCK_TYPES.COPPER]:   { hp: 95,  gold: 20,  color: '#454a4f', oreColor: '#d97736', name: '銅礦' },
  [BLOCK_TYPES.IRON]:     { hp: 170, gold: 45,  color: '#3c434f', oreColor: '#cbd5e1', name: '鐵礦' },
  [BLOCK_TYPES.AMETHYST]: { hp: 220, gold: 70,  color: '#34263f', oreColor: '#c084fc', name: '紫水晶' },
  [BLOCK_TYPES.FLUORITE]: { hp: 260, gold: 85,  color: '#1d3434', oreColor: '#34d399', name: '螢石' },
  [BLOCK_TYPES.GOLD]:     { hp: 320, gold: 110, color: '#423c33', oreColor: '#fbbf24', name: '金礦' },
  [BLOCK_TYPES.RELIC]:    { hp: 480, gold: 200, color: '#2b2938', oreColor: '#e0e7ff', name: '遺跡石碑' },
  [BLOCK_TYPES.DIAMOND]:  { hp: 650, gold: 280, color: '#243b44', oreColor: '#22d3ee', name: '鑽石' },
  [BLOCK_TYPES.OBSIDIAN]: { hp: 1100,gold: 500, color: '#1d1726', oreColor: '#a855f7', name: '黑曜岩' },
  [BLOCK_TYPES.LAVA]:     { hp: 180, gold: 150, color: '#451a03', oreColor: '#ea580c', name: '熔岩囊' },
  [BLOCK_TYPES.WATER]:    { hp: 120, gold: 90,  color: '#162e3b', oreColor: '#38bdf8', name: '地下清泉' },
  [BLOCK_TYPES.CORE]:     { hp: 3200,gold: 9999,color: '#4c0d1b', oreColor: '#ff0055', name: '岩底核心' }
};

const world = [];

function generateRow(y) {
  const row = [];
  if (y <= 0) {
    for (let x = 0; x < COLS; x++) row.push({ type: BLOCK_TYPES.EMPTY, hp: 0, maxHp: 0 });
    return row;
  }
  if (y >= TARGET_DEPTH) {
    for (let x = 0; x < COLS; x++) {
      const type = (x >= 7 && x <= 12) ? BLOCK_TYPES.CORE : BLOCK_TYPES.OBSIDIAN;
      row.push({ type, hp: BLOCK_DATA[type].hp, maxHp: BLOCK_DATA[type].hp });
    }
    return row;
  }

  for (let x = 0; x < COLS; x++) {
    let type = BLOCK_TYPES.DIRT;
    const rand = Math.random();

    if (y < 40) {
      if (rand < 0.25) type = BLOCK_TYPES.STONE;
      else if (rand < 0.45) type = BLOCK_TYPES.COAL;
    } else if (y < 90) {
      if (rand < 0.3) type = BLOCK_TYPES.STONE;
      else if (rand < 0.5) type = BLOCK_TYPES.COAL;
      else if (rand < 0.72) type = BLOCK_TYPES.COPPER;
      else if (rand < 0.82) type = BLOCK_TYPES.AMETHYST;
      else if (rand < 0.88) type = BLOCK_TYPES.WATER;
    } else if (y < 160) {
      if (rand < 0.3) type = BLOCK_TYPES.STONE;
      else if (rand < 0.52) type = BLOCK_TYPES.IRON;
      else if (rand < 0.68) type = BLOCK_TYPES.AMETHYST;
      else if (rand < 0.8) type = BLOCK_TYPES.FLUORITE;
      else if (rand < 0.9) type = BLOCK_TYPES.GOLD;
      else if (rand < 0.95) type = BLOCK_TYPES.RELIC;
    } else if (y < 230) {
      if (rand < 0.2) type = BLOCK_TYPES.STONE;
      else if (rand < 0.4) type = BLOCK_TYPES.IRON;
      else if (rand < 0.65) type = BLOCK_TYPES.GOLD;
      else if (rand < 0.75) type = BLOCK_TYPES.LAVA;
      else if (rand < 0.88) type = BLOCK_TYPES.DIAMOND;
      else if (rand < 0.94) type = BLOCK_TYPES.RELIC;
    } else {
      if (rand < 0.2) type = BLOCK_TYPES.GOLD;
      else if (rand < 0.45) type = BLOCK_TYPES.DIAMOND;
      else if (rand < 0.6) type = BLOCK_TYPES.RELIC;
      else if (rand < 0.7) type = BLOCK_TYPES.LAVA;
      else type = BLOCK_TYPES.OBSIDIAN;
    }

    const maxHp = BLOCK_DATA[type].hp;
    row.push({ type, hp: maxHp, maxHp });
  }
  return row;
}

function getBlock(x, y) {
  if (x < 0 || x >= COLS || y < 0) return { type: BLOCK_TYPES.STONE, hp: 999999, maxHp: 999999 };
  while (world.length <= y) {
    world.push(generateRow(world.length));
  }
  return world[y][x];
}

const player = {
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
  gold: 0,
  mineCooldown: 0
};

const particles = [];
const floatingTexts = [];
let droneTimer = 0;
let isVictory = false;
let screenShake = 0;
let stats = { mined: 0, droneMined: 0, diamonds: 0, relics: 0, bombs: 0 };
let achievements = {};

function checkAchievement(id, title, condition) {
  if (!achievements[id] && condition) {
    achievements[id] = true;
    SFX.upgrade();
    addFloatingText(player.x, player.y - 20, '🏆 成就解鎖: ' + title, '#fbbf24');
  }
}

const upgrades = {
  power: { level: 1, cost: 40 },
  fuel:  { level: 1, cost: 50 },
  drone: { level: 0, cost: 150 },
  bomb:  { level: 1, cost: 40 }
};

const keys = {};
window.addEventListener('keydown', e => {
  initAudio();
  keys[e.code] = true;
  if (e.code === 'KeyQ') useBomb();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.addEventListener('mousedown', (e) => {
  initAudio();
  const rect = canvas.getBoundingClientRect();
  const clickX = (e.clientX - rect.left) * (canvas.width / rect.width);
  const clickY = (e.clientY - rect.top) * (canvas.height / rect.height);
  
  const cameraY = player.y - canvas.height / 2;
  const worldClickX = clickX;
  const worldClickY = clickY + cameraY;

  const tx = Math.floor(worldClickX / TILE_SIZE);
  const ty = Math.floor(worldClickY / TILE_SIZE);

  const dist = Math.hypot((tx+0.5)*TILE_SIZE - (player.x + player.w/2), (ty+0.5)*TILE_SIZE - (player.y + player.h/2));
  if (dist < TILE_SIZE * 3.0) {
    mineBlock(tx, ty, player.power * 1.5);
  }
});

function addFloatingText(x, y, text, color='#fbbf24') {
  floatingTexts.push({ x, y, text, color, life: 40, vy: -1.2 });
}

function spawnParticles(x, y, color, count=6) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 5 - 2,
      color,
      size: Math.random() * 4 + 2,
      life: 25
    });
  }
}

function mineBlock(tx, ty, dmg, isDrone=false) {
  const block = getBlock(tx, ty);
  if (block.type === BLOCK_TYPES.EMPTY) return;

  block.hp -= dmg;
  SFX.hit();
  spawnParticles((tx + 0.5) * TILE_SIZE, (ty + 0.5) * TILE_SIZE, BLOCK_DATA[block.type].color, 3);

  if (block.type === BLOCK_TYPES.OBSIDIAN || block.type === BLOCK_TYPES.CORE || block.type === BLOCK_TYPES.RELIC) {
    screenShake = Math.max(screenShake, 4.5);
  }

  if (block.hp <= 0) {
    const bData = BLOCK_DATA[block.type];
    const earned = bData.gold;
    player.gold += earned;
    stats.mined++;
    if (isDrone) stats.droneMined++;
    if (block.type === BLOCK_TYPES.DIAMOND) stats.diamonds++;
    if (block.type === BLOCK_TYPES.RELIC) stats.relics++;

    checkAchievement('dig_1', '初出茅廬 (挖掘第一個方塊)', stats.mined >= 1);
    checkAchievement('diamond_1', '璀璨光芒 (收集第一顆鑽石)', stats.diamonds >= 1);
    checkAchievement('drone_50', '智械開採 (無人機開採50個方塊)', stats.droneMined >= 50);

    SFX.break();
    SFX.gem();
    spawnParticles((tx + 0.5) * TILE_SIZE, (ty + 0.5) * TILE_SIZE, bData.oreColor || bData.color, 12);
    addFloatingText((tx + 0.5) * TILE_SIZE, ty * TILE_SIZE, '+' + earned + '💰', '#fbbf24');

    if (block.type === BLOCK_TYPES.CORE) {
      screenShake = 16;
      triggerVictory();
    }
    block.type = BLOCK_TYPES.EMPTY;
  }
}

function useBomb() {
  if (player.bombs <= 0) return;
  player.bombs--;
  stats.bombs++;
  SFX.bomb();
  screenShake = 12;

  checkAchievement('bomb_1', '火線交鋒 (首次使用炸藥爆破)', stats.bombs >= 1);

  const px = Math.floor((player.x + player.w / 2) / TILE_SIZE);
  const py = Math.floor((player.y + player.h / 2) / TILE_SIZE);

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const tx = px + dx;
      const ty = py + dy;
      if (ty >= 0) {
        mineBlock(tx, ty, player.power * 4 + 120);
      }
    }
  }
  spawnParticles(player.x + player.w/2, player.y + player.h/2, '#f87171', 24);
  updateUI();
}

function buyUpgrade(type) {
  initAudio();
  const up = upgrades[type];
  if (player.gold >= up.cost) {
    player.gold -= up.cost;
    up.level++;
    SFX.upgrade();

    if (type === 'power') {
      player.power += 14;
      up.cost = Math.floor(up.cost * 1.55);
    } else if (type === 'fuel') {
      player.maxFuel += 45;
      player.fuel = player.maxFuel;
      up.cost = Math.floor(up.cost * 1.5);
    } else if (type === 'drone') {
      player.droneLevel++;
      up.cost = Math.floor(up.cost * 1.8);
    } else if (type === 'bomb') {
      player.bombs += 1;
      up.cost = Math.floor(up.cost * 1.25);
    }
    updateUI();
  }
}

function updateUI() {
  document.getElementById('gold-txt').textContent = Math.floor(player.gold);
  document.getElementById('bomb-txt').textContent = player.bombs;
  const depthM = Math.max(0, Math.floor(player.y / TILE_SIZE));
  document.getElementById('depth-txt').textContent = depthM + ' m';

  let currentBiome = BIOMES[0];
  for (let b of BIOMES) {
    if (depthM < b.maxD) { currentBiome = b; break; }
  }
  const biomeEl = document.getElementById('biome-txt');
  biomeEl.textContent = currentBiome.name;
  biomeEl.style.color = currentBiome.color;

  document.getElementById('power-sub').textContent = '鎬力: ' + player.power;
  document.getElementById('power-cost').textContent = upgrades.power.cost + ' 💰';
  document.getElementById('btn-power').disabled = player.gold < upgrades.power.cost;

  document.getElementById('fuel-sub').textContent = '上限: ' + player.maxFuel;
  document.getElementById('fuel-cost').textContent = upgrades.fuel.cost + ' 💰';
  document.getElementById('btn-fuel').disabled = player.gold < upgrades.fuel.cost;

  document.getElementById('drone-sub').textContent = '等級: ' + player.droneLevel;
  document.getElementById('drone-cost').textContent = upgrades.drone.cost + ' 💰';
  document.getElementById('btn-drone').disabled = player.gold < upgrades.drone.cost;

  document.getElementById('bomb-cost').textContent = upgrades.bomb.cost + ' 💰';
  document.getElementById('btn-bomb').disabled = player.gold < upgrades.bomb.cost;
}

function triggerVictory() {
  isVictory = true;
  document.getElementById('victory-modal').style.display = 'flex';
}

function restartGame() {
  location.reload();
}

function checkCollision(nx, ny) {
  const left = Math.floor(nx / TILE_SIZE);
  const right = Math.floor((nx + player.w) / TILE_SIZE);
  const top = Math.floor(ny / TILE_SIZE);
  const bottom = Math.floor((ny + player.h) / TILE_SIZE);

  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (x < 0 || x >= COLS) return true;
      if (y >= 0) {
        const b = getBlock(x, y);
        if (b.type !== BLOCK_TYPES.EMPTY) return true;
      }
    }
  }
  return false;
}

function update() {
  if (isVictory) return;

  const speed = 3.8;
  if (keys['KeyA'] || keys['ArrowLeft']) {
    player.vx = -speed;
    const tx = Math.floor((player.x - 4) / TILE_SIZE);
    const ty = Math.floor((player.y + player.h/2) / TILE_SIZE);
    if (player.mineCooldown <= 0) {
      mineBlock(tx, ty, player.power);
      player.mineCooldown = 8;
    }
  } else if (keys['KeyD'] || keys['ArrowRight']) {
    player.vx = speed;
    const tx = Math.floor((player.x + player.w + 4) / TILE_SIZE);
    const ty = Math.floor((player.y + player.h/2) / TILE_SIZE);
    if (player.mineCooldown <= 0) {
      mineBlock(tx, ty, player.power);
      player.mineCooldown = 8;
    }
  } else {
    player.vx *= 0.7;
  }

  if ((keys['KeyW'] || keys['ArrowUp'] || keys['Space']) && player.fuel > 0) {
    player.vy -= 0.7;
    player.fuel -= 0.6;
    spawnParticles(player.x + player.w / 2, player.y + player.h, '#f59e0b', 1);
  }

  if (keys['KeyS'] || keys['ArrowDown']) {
    const tx = Math.floor((player.x + player.w / 2) / TILE_SIZE);
    const ty = Math.floor((player.y + player.h + 6) / TILE_SIZE);
    if (player.mineCooldown <= 0) {
      mineBlock(tx, ty, player.power * 1.3);
      player.mineCooldown = 8;
    }
  }

  if (player.mineCooldown > 0) player.mineCooldown--;

  player.vy += 0.35;
  if (player.vy > 9.5) player.vy = 9.5;

  const nextX = player.x + player.vx;
  if (!checkCollision(nextX, player.y)) {
    player.x = nextX;
  } else {
    player.vx = 0;
  }

  const nextY = player.y + player.vy;
  if (!checkCollision(player.x, nextY)) {
    player.y = nextY;
    player.grounded = false;
  } else {
    if (player.vy > 0) {
      player.grounded = true;
      player.fuel = Math.min(player.maxFuel, player.fuel + 2.0);
    }
    player.vy = 0;
  }

  if (player.droneLevel > 0) {
    droneTimer++;
    if (droneTimer >= Math.max(15, 60 - player.droneLevel * 9)) {
      droneTimer = 0;
      const px = Math.floor((player.x + player.w/2) / TILE_SIZE);
      const py = Math.floor((player.y + player.h/2) / TILE_SIZE);
      for (let dy = -2; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const b = getBlock(px + dx, py + dy);
          if (b.type >= BLOCK_TYPES.COAL) {
            mineBlock(px + dx, py + dy, player.power * 0.9);
            spawnParticles((px+dx+0.5)*TILE_SIZE, (py+dy+0.5)*TILE_SIZE, '#06b6d4', 4);
            break;
          }
        }
      }
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy;
    ft.life--;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  updateUI();
}

function render() {
  const cameraY = player.y - canvas.height / 2;
  ctx.save();
  if (screenShake > 0) {
    const sx = (Math.random() - 0.5) * screenShake;
    const sy = (Math.random() - 0.5) * screenShake;
    ctx.translate(sx, sy);
    screenShake *= 0.88;
    if (screenShake < 0.2) screenShake = 0;
  }
  ctx.translate(0, -cameraY);

  ctx.fillStyle = '#0b0d14';
  ctx.fillRect(0, cameraY, canvas.width, canvas.height);

  const startY = Math.max(0, Math.floor(cameraY / TILE_SIZE));
  const endY = Math.ceil((cameraY + canvas.height) / TILE_SIZE);

  for (let y = startY; y <= endY; y++) {
    for (let x = 0; x < COLS; x++) {
      const b = getBlock(x, y);
      if (b.type === BLOCK_TYPES.EMPTY) continue;

      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const bData = BLOCK_DATA[b.type];

      ctx.fillStyle = bData.color;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      if (bData.oreColor) {
        ctx.fillStyle = bData.oreColor;
        ctx.fillRect(px + 10, py + 10, 8, 8);
        ctx.fillRect(px + 22, py + 18, 6, 6);
        ctx.fillRect(px + 14, py + 24, 7, 7);
      }

      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);

      if (b.hp < b.maxHp) {
        const damagePercent = 1 - (b.hp / b.maxHp);
        ctx.fillStyle = 'rgba(0, 0, 0, ' + (damagePercent * 0.7) + ')';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(player.x, player.y, player.w, player.h);

  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(player.x + 3, player.y + 4, player.w - 6, 8);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(player.x + (player.vx >= 0 ? 12 : 4), player.y + 6, 10, 5);

  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(player.x - 4, player.y - 12, 34, 5);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(player.x - 4, player.y - 12, 34 * (player.fuel / player.maxFuel), 5);

  if (player.droneLevel > 0) {
    const droneAngle = Date.now() * 0.005;
    const droneX = player.x + player.w/2 + Math.cos(droneAngle) * 36;
    const droneY = player.y + player.h/2 + Math.sin(droneAngle) * 36;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(droneX, droneY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let p of particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }

  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  for (let ft of floatingTexts) {
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }

  ctx.restore();
  const grad = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, 80,
    canvas.width / 2, canvas.height / 2, 380
  );
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.85)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

for (let y = 0; y < 15; y++) world.push(generateRow(y));
updateUI();
requestAnimationFrame(gameLoop);
</script>
</body>
</html>`;
}
