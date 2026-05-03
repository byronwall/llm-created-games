const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");

const startOverlay = document.querySelector("#startOverlay");
const mapOverlay = document.querySelector("#mapOverlay");
const levelOverlay = document.querySelector("#levelOverlay");
const gameOverOverlay = document.querySelector("#gameOverOverlay");
const levelPath = document.querySelector("#levelPath");
const mapSummary = document.querySelector("#mapSummary");

const levelTitle = document.querySelector("#levelTitle");
const levelText = document.querySelector("#levelText");
const finalScore = document.querySelector("#finalScore");

const startButton = document.querySelector("#startButton");
const continueButton = document.querySelector("#continueButton");
const restartButton = document.querySelector("#restartButton");

const keys = new Set();
const levels = window.POPCORN_LEVELS || [];
const saveKey = "popcorn-dash-progress";

const progress = loadProgress();

const game = {
  state: "start",
  level: 1,
  maxLevel: levels.length,
  lives: 3,
  score: 0,
  time: 0,
  levelTime: 0,
  targetReached: false,
  messageTimer: 0,
};

const player = {
  x: 640,
  y: 560,
  r: 24,
  speed: 280,
  invincible: 0,
  shield: 0,
  shieldCooldown: 0,
};

let projectiles = [];
let enemies = [];
let obstacles = [];
let target = null;

window.addEventListener("keydown", (event) => {
  keys.add(event.key);

  if (event.key === " ") {
    event.preventDefault();
    useShield();
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key);
});

startButton.addEventListener("click", () => {
  startOverlay.classList.add("hidden");
  showMap();
});

continueButton.addEventListener("click", () => {
  levelOverlay.classList.add("hidden");
  startLevel();
});

restartButton.addEventListener("click", () => {
  gameOverOverlay.classList.add("hidden");
  showMap();
});

levelPath.addEventListener("click", (event) => {
  const button = event.target.closest(".level-stone");
  if (!button || button.disabled) return;

  startSelectedLevel(Number(button.dataset.level));
});

function loadProgress() {
  const fallback = { highestUnlocked: 1, completed: [] };

  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (!saved || typeof saved !== "object") return fallback;

    return {
      highestUnlocked: Math.max(1, Number(saved.highestUnlocked) || 1),
      completed: Array.isArray(saved.completed) ? saved.completed : [],
    };
  } catch {
    return fallback;
  }
}

function saveProgress() {
  localStorage.setItem(saveKey, JSON.stringify(progress));
}

function completeLevel(levelNumber) {
  if (!progress.completed.includes(levelNumber)) {
    progress.completed.push(levelNumber);
  }

  progress.highestUnlocked = Math.min(
    game.maxLevel,
    Math.max(progress.highestUnlocked, levelNumber + 1),
  );
  saveProgress();
}

function showMap() {
  game.state = "map";
  resetArena();
  renderLevelPath();
  levelOverlay.classList.add("hidden");
  gameOverOverlay.classList.add("hidden");
  mapOverlay.classList.remove("hidden");
}

function renderLevelPath() {
  levelPath.innerHTML = "";

  const completedCount = progress.completed.length;
  mapSummary.textContent = `${completedCount} of ${game.maxLevel} levels won`;

  for (let index = 0; index < levels.length; index++) {
    const levelNumber = index + 1;
    const isComplete = progress.completed.includes(levelNumber);
    const isUnlocked = levelNumber <= progress.highestUnlocked;
    const button = document.createElement("button");

    button.className = "level-stone";
    if (isComplete) button.classList.add("complete");
    if (levelNumber === progress.highestUnlocked && !isComplete) {
      button.classList.add("current");
    }
    if (!isUnlocked) button.classList.add("locked");

    button.type = "button";
    button.dataset.level = String(levelNumber);
    button.disabled = !isUnlocked;
    button.innerHTML = `<span>Level ${levelNumber}</span><small>${isComplete ? "Won" : isUnlocked ? "Play" : "Locked"}</small>`;
    levelPath.append(button);
  }
}

function startSelectedLevel(levelNumber) {
  game.level = clamp(levelNumber, 1, game.maxLevel);
  mapOverlay.classList.add("hidden");
  resetGame();
  game.level = clamp(levelNumber, 1, game.maxLevel);
  showLevelIntro();
}

function resetGame() {
  game.state = "intro";
  game.lives = 3;
  game.score = 0;
  game.time = 0;
  game.levelTime = 0;
  game.targetReached = false;

  resetArena();
}

function resetArena() {
  player.x = 640;
  player.y = 560;
  player.invincible = 0;
  player.shield = 0;
  player.shieldCooldown = 0;

  projectiles = [];
  enemies = [];
  obstacles = [];
  target = null;
}

function showLevelIntro() {
  const config = getLevelConfig();

  game.state = "intro";
  levelTitle.textContent = config.title;
  levelText.textContent = config.text;
  levelOverlay.classList.remove("hidden");
}

function startLevel() {
  const config = getLevelConfig();

  game.state = "playing";
  game.levelTime = 0;
  game.targetReached = false;

  player.x = 640;
  player.y = 560;
  player.invincible = 1.5;

  projectiles = [];
  enemies = (config.enemies || []).map((enemy, index) => ({
    ...enemy,
    fireTimer: index * 0.4,
    wiggle: 0,
  }));

  obstacles = (config.obstacles || []).map((obstacle) => ({ ...obstacle }));
  target = config.target ? { ...config.target } : null;
}

function getLevelConfig() {
  return levels[Math.min(game.level - 1, levels.length - 1)];
}

function useShield() {
  if (game.state !== "playing") return;
  if (player.shieldCooldown > 0) return;

  player.shield = 1.7;
  player.shieldCooldown = 5.5;
}

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;

  update(dt);
  draw();

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

function update(dt) {
  game.time += dt;

  if (game.state !== "playing") return;

  game.levelTime += dt;

  updatePlayer(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  updateTimers(dt);
  checkTarget();
  checkLevelComplete();
}

function updateTimers(dt) {
  player.invincible = Math.max(0, player.invincible - dt);
  player.shield = Math.max(0, player.shield - dt);
  player.shieldCooldown = Math.max(0, player.shieldCooldown - dt);
}

function updatePlayer(dt) {
  let dx = 0;
  let dy = 0;

  if (keys.has("ArrowLeft")) dx -= 1;
  if (keys.has("ArrowRight")) dx += 1;
  if (keys.has("ArrowUp")) dy -= 1;
  if (keys.has("ArrowDown")) dy += 1;

  const length = Math.hypot(dx, dy) || 1;
  dx /= length;
  dy /= length;

  const nextX = player.x + dx * player.speed * dt;
  const nextY = player.y + dy * player.speed * dt;

  player.x = clamp(nextX, player.r + 28, canvas.width - player.r - 28);
  player.y = clamp(nextY, 100, canvas.height - 82);

  for (const obstacle of obstacles) {
    pushCircleOutOfRect(player, obstacle);
  }
}

function updateEnemies(dt) {
  const config = getLevelConfig();

  if (!config.fireRate) return;

  for (const enemy of enemies) {
    enemy.fireTimer -= dt;
    enemy.wiggle += dt;

    if (enemy.fireTimer > 0) continue;

    enemy.fireTimer = config.fireRate + Math.random() * 0.35;

    const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    const spread = (Math.random() - 0.5) * 0.35;

    projectiles.push({
      x: enemy.x,
      y: enemy.y,
      vx: Math.cos(angle + spread) * config.projectileSpeed,
      vy: Math.sin(angle + spread) * config.projectileSpeed,
      r: enemy.type === "fire" ? 11 : 9,
      type: enemy.type || "butter",
      age: 0,
    });
  }
}

function updateProjectiles(dt) {
  for (const p of projectiles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.age += dt;
  }

  projectiles = projectiles.filter((p) => {
    const offscreen =
      p.x < -30 ||
      p.x > canvas.width + 30 ||
      p.y < 60 ||
      p.y > canvas.height + 30;
    return !offscreen && p.age < 8;
  });

  for (const p of projectiles) {
    if (obstacles.some((obstacle) => circleIntersectsRect(p, obstacle))) {
      p.remove = true;
      continue;
    }

    if (player.shield > 0 && distance(p, player) < player.r + 34) {
      p.remove = true;
      continue;
    }

    if (player.invincible <= 0 && distance(p, player) < player.r + p.r) {
      p.remove = true;
      damagePlayer();
    }
  }

  projectiles = projectiles.filter((p) => !p.remove);
}

function damagePlayer() {
  game.lives -= 1;
  player.invincible = 1.5;

  if (game.lives <= 0) {
    endGame();
  }
}

function checkTarget() {
  if (!target || game.targetReached) return;

  if (distance(player, target) < player.r + target.r) {
    game.targetReached = true;
    advanceLevel();
  }
}

function checkLevelComplete() {
  const config = getLevelConfig();

  if (target) return;

  if (game.levelTime >= config.duration) {
    advanceLevel();
  }
}

function advanceLevel() {
  game.score += 100 * game.level;
  completeLevel(game.level);

  if (game.level >= game.maxLevel) {
    gameOverOverlay.querySelector("h1").textContent = "You Win!";
    finalScore.textContent = `You finished all ${game.maxLevel} levels.`;
    gameOverOverlay.classList.remove("hidden");
    game.state = "gameover";
    return;
  }

  game.level += 1;
  showMap();
}

function endGame() {
  game.state = "gameover";
  gameOverOverlay.querySelector("h1").textContent = "Game Over";
  finalScore.textContent = `You reached level ${game.level}.`;
  gameOverOverlay.classList.remove("hidden");
}

function draw() {
  drawBackground();
  drawHeader();
  drawTarget();
  drawObstacles();
  drawEnemies();
  drawProjectiles();
  drawPlayer();
  drawHud();
}

function drawBackground() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createRadialGradient(590, 250, 120, 650, 430, 820);
  gradient.addColorStop(0, "#dca66a");
  gradient.addColorStop(0.62, "#bf875f");
  gradient.addColorStop(1, "#8a4f6a");

  ctx.fillStyle = gradient;
  roundRect(24, 46, canvas.width - 48, canvas.height - 70, 22);
  ctx.fill();

  ctx.globalAlpha = 0.15;
  for (let r = 70; r < 700; r += 28) {
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffe1a6";
    ctx.lineWidth = 8;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawHeader() {
  ctx.fillStyle = "#8e2b21";
  roundRect(24, 46, canvas.width - 48, 8, 4);
  ctx.fill();
}

function drawTarget() {
  if (!target) return;

  const pulse = 1 + Math.sin(game.time * 5) * 0.08;

  ctx.save();
  ctx.translate(target.x, target.y);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = "#52f2e6";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, target.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlayer() {
  if (player.invincible > 0 && Math.floor(game.time * 12) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  const glow = ctx.createRadialGradient(
    player.x,
    player.y,
    8,
    player.x,
    player.y,
    58,
  );
  glow.addColorStop(0, "rgba(255, 248, 80, 0.9)");
  glow.addColorStop(1, "rgba(255, 248, 80, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 58, 0, Math.PI * 2);
  ctx.fill();

  drawPopcornCharacter(player.x, player.y, player.r, "#e87a24", "focused");

  if (player.shield > 0) {
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#7ef7ff";
    ctx.beginPath();
    ctx.arc(player.x, player.y, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#19c8f2";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 48, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;

  ctx.fillStyle = "#fff12e";
  ctx.beginPath();
  ctx.moveTo(player.x, player.y - 50);
  ctx.lineTo(player.x - 16, player.y - 80);
  ctx.lineTo(player.x + 16, player.y - 80);
  ctx.closePath();
  ctx.fill();
}

function drawEnemies() {
  for (const enemy of enemies) {
    if (enemy.type === "microwave") {
      drawMicrowaveEnemy(enemy);
      continue;
    }

    if (enemy.type === "fire") {
      drawFireEnemy(enemy);
      continue;
    }

    drawButterEnemy(enemy);
  }
}

function drawButterEnemy(enemy) {
    const y = enemy.y + Math.sin(enemy.wiggle * 3) * 3;

    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    ctx.ellipse(enemy.x, y + 38, 45, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f7c94e";
    roundRect(enemy.x - 42, y - 30, 84, 70, 10);
    ctx.fill();

    ctx.fillStyle = "#ffe06b";
    roundRect(enemy.x - 42, y - 30, 84, 22, 10);
    ctx.fill();

    ctx.strokeStyle = "#8a4f15";
    ctx.lineWidth = 6;
    roundRect(enemy.x - 42, y - 30, 84, 70, 10);
    ctx.stroke();

    ctx.fillStyle = "#4c1d10";
    ctx.beginPath();
    ctx.arc(enemy.x - 13, y + 2, 4, 0, Math.PI * 2);
    ctx.arc(enemy.x + 13, y + 2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#9b3f20";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(enemy.x - 22, y - 8);
    ctx.lineTo(enemy.x - 8, y - 13);
    ctx.moveTo(enemy.x + 22, y - 8);
    ctx.lineTo(enemy.x + 8, y - 13);
    ctx.stroke();

    ctx.fillStyle = "#9b3f20";
    ctx.beginPath();
    ctx.ellipse(enemy.x, y + 17, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
}

function drawProjectiles() {
  for (const p of projectiles) {
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.beginPath();
    ctx.ellipse(p.x + 3, p.y + 5, p.r, p.r * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle =
      p.type === "fire" ? "#ff6730" : p.type === "microwave" ? "#90d7e0" : "#ffd95a";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle =
      p.type === "fire" ? "#8e2b21" : p.type === "microwave" ? "#2f474d" : "#a46a22";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#fff3a3";
    ctx.beginPath();
    ctx.arc(p.x - 3, p.y - 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawObstacles() {
  for (const obstacle of obstacles) {
    drawWall(obstacle);
  }
}

function drawWall(o) {
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h + 10, o.w * 0.46, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#9b7560";
  roundRect(o.x, o.y, o.w, o.h, 10);
  ctx.fill();

  ctx.strokeStyle = "#5f3529";
  ctx.lineWidth = 6;
  roundRect(o.x, o.y, o.w, o.h, 10);
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.18)";
  for (let x = o.x + 18; x < o.x + o.w - 16; x += 42) {
    roundRect(x, o.y + 12, 22, o.h - 24, 5);
    ctx.fill();
  }
}

function drawMicrowaveEnemy(enemy) {
  const y = enemy.y + Math.sin(enemy.wiggle * 2.5) * 3;
  drawMicrowave({ x: enemy.x - 58, y: y - 34, w: 116, h: 74 });
}

function drawFireEnemy(enemy) {
  const y = enemy.y + Math.sin(enemy.wiggle * 4) * 4;
  drawFire({ x: enemy.x - 32, y: y - 28, w: 64, h: 68 });
}

function drawMicrowave(o) {
  ctx.fillStyle = "#466d73";
  roundRect(o.x, o.y, o.w, o.h, 8);
  ctx.fill();

  ctx.strokeStyle = "#2f474d";
  ctx.lineWidth = 5;
  roundRect(o.x, o.y, o.w, o.h, 8);
  ctx.stroke();

  ctx.fillStyle = "#4d5f95";
  roundRect(o.x + 16, o.y + 15, o.w * 0.48, o.h - 28, 4);
  ctx.fill();

  ctx.fillStyle = "#7ca1a3";
  roundRect(o.x + o.w - 34, o.y + 15, 18, 10, 3);
  ctx.fill();

  ctx.fillStyle = "#31484f";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(
      o.x + o.w - 30 + (i % 2) * 11,
      o.y + 38 + Math.floor(i / 2) * 10,
      3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

function drawFire(o) {
  const cx = o.x + o.w / 2;
  const cy = o.y + o.h / 2;

  ctx.fillStyle = "#b35326";
  ctx.beginPath();
  ctx.moveTo(cx, cy - 36);
  ctx.bezierCurveTo(cx - 32, cy - 10, cx - 28, cy + 32, cx, cy + 32);
  ctx.bezierCurveTo(cx + 32, cy + 32, cx + 30, cy - 8, cx + 10, cy - 18);
  ctx.bezierCurveTo(cx + 5, cy - 32, cx + 1, cy - 40, cx, cy - 36);
  ctx.fill();

  ctx.fillStyle = "#ef8d34";
  ctx.beginPath();
  ctx.moveTo(cx, cy - 15);
  ctx.bezierCurveTo(cx - 15, cy + 4, cx - 13, cy + 22, cx, cy + 22);
  ctx.bezierCurveTo(cx + 14, cy + 20, cx + 14, cy + 2, cx, cy - 15);
  ctx.fill();

  ctx.fillStyle = "#4a2d1d";
  ctx.beginPath();
  ctx.arc(cx - 8, cy + 8, 3, 0, Math.PI * 2);
  ctx.arc(cx + 8, cy + 8, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#4a2d1d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy + 14, 7, 0, Math.PI);
  ctx.stroke();
}

function drawPopcornCharacter(x, y, r, color, mood) {
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(x, y + r + 8, r * 1.1, r * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.strokeStyle = "#6a3a13";
  ctx.lineWidth = 5;

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fff2b4";
  ctx.beginPath();
  ctx.arc(x - 3, y - r + 5, r * 0.52, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(x - 7, y, 3.5, 0, Math.PI * 2);
  ctx.arc(x + 7, y, 3.5, 0, Math.PI * 2);
  ctx.fill();

  if (mood === "focused") {
    ctx.strokeStyle = "#6a3a13";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 8);
    ctx.lineTo(x - 5, y - 11);
    ctx.moveTo(x + 13, y - 8);
    ctx.lineTo(x + 5, y - 11);
    ctx.stroke();
  }

  ctx.fillStyle = "#6a3a13";
  roundRect(x - 9, y + r - 4, 6, 12, 3);
  ctx.fill();
  roundRect(x + 3, y + r - 4, 6, 12, 3);
  ctx.fill();
}

function drawHud() {
  ctx.fillStyle = "#050505";
  roundRect(24, canvas.height - 68, canvas.width - 48, 52, 10);
  ctx.fill();

  drawLives();
  drawBottomHud();
}

function drawLives() {
  for (let i = 0; i < 3; i++) {
    drawHeart(58 + i * 42, 78, i < game.lives);
  }
}

function drawBottomHud() {
  ctx.fillStyle = "#f47b20";
  ctx.font = "900 30px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const config = getLevelConfig();
  const remaining =
    game.state === "playing" && !target
      ? Math.max(0, Math.ceil(config.duration - game.levelTime))
      : game.level;

  const label = target ? `Level ${game.level}` : `${remaining}s`;
  ctx.fillText(label, canvas.width / 2, canvas.height - 42);

  ctx.font = "900 18px system-ui";
  ctx.fillText(
    player.shieldCooldown <= 0
      ? "SPACE READY"
      : "SHIELD " + player.shieldCooldown.toFixed(1),
    canvas.width - 130,
    canvas.height - 42,
  );

  ctx.textAlign = "left";
  ctx.font = "900 32px system-ui";
  ctx.fillText("🔊", 54, canvas.height - 43);
}

function drawHeart(x, y, filled) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = filled ? "#ff5f78" : "#5d4737";
  ctx.strokeStyle = "#6a3a13";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(0, 13);
  ctx.bezierCurveTo(-25, -6, -11, -24, 0, -12);
  ctx.bezierCurveTo(11, -24, 25, -6, 0, 13);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function pushCircleOutOfRect(circle, rect) {
  const closestX = clamp(circle.x, rect.x, rect.x + rect.w);
  const closestY = clamp(circle.y, rect.y, rect.y + rect.h);
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  const d = Math.hypot(dx, dy);

  if (d >= circle.r || d === 0) return;

  const overlap = circle.r - d;
  circle.x += (dx / d) * overlap;
  circle.y += (dy / d) * overlap;
}

function circleIntersectsRect(circle, rect) {
  const closestX = clamp(circle.x, rect.x, rect.x + rect.w);
  const closestY = clamp(circle.y, rect.y, rect.y + rect.h);
  return Math.hypot(circle.x - closestX, circle.y - closestY) < circle.r;
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
