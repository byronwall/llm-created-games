Hi, here’s a practical breakdown of the game from the screenshots, followed by a single-file `index.html` starter you can run locally.

## Summary of mechanics

The Google Popcorn game appears to be a small arcade survival game with cute food characters.

### Core loop

- The player controls one popcorn kernel character.
- The player moves around an arena using arrow keys.
- Enemies or hazards launch round projectiles.
- The goal is to avoid getting hit.
- The player has hearts/lives.
- Some versions include multiple players at once.
- Each character has a special ability.
- A tutorial introduces:
  - movement
  - dodging projectiles
  - using a special ability when danger is nearby

### Player characters

From the selection screens, there are at least three roles:

| Character     |        Ability style | Visual cue                |
| ------------- | -------------------: | ------------------------- |
| Catch & throw | Offensive / redirect | Angry popcorn face        |
| Shield        |            Defensive | Blue bubble around player |
| Heal          |             Recovery | Crying / softer face      |

For your son’s version, I would start with one character and add unlockable abilities later.

### Hazards and obstacles

The screenshots show several obstacle concepts:

- Projectile throwers
  - The butter block launches small yellow balls.
  - Projectiles travel across the arena.
  - Getting hit removes a heart.

- Static obstacles
  - Food objects like microwave, flame, salt shaker, butter tray.
  - These can act as blockers, hazards, or level landmarks.

- Enemy zones
  - The butter block is a large enemy source.
  - It may stay mostly stationary while firing.

- Shield mechanic
  - A blue bubble surrounds a player.
  - It likely blocks or absorbs nearby projectiles.

### UI and game feel

The graphics are very soft and kid-friendly.

- Rounded red-brown border around the playfield.
- Warm tan arena background.
- Thick hand-drawn outlines.
- Squishy food characters.
- Simple face expressions.
- Large readable text.
- Bottom HUD with:
  - sound icon
  - character icons
  - score or player count
  - menu/emote button

- Hearts at top-left.
- Google logo styled as a cute marquee.
- Tutorials use big centered text and a highlighted target ring.

### Difficulty curve suggestion

For a single-player kid-friendly version:

| Level range | Introduce                 |   Difficulty |
| ----------- | ------------------------- | -----------: |
| 1           | Move to target            |    Very easy |
| 2           | One slow projectile       |         Easy |
| 3           | Multiple slow projectiles |         Easy |
| 4           | One stationary obstacle   |  Easy-medium |
| 5           | Shield ability            |       Medium |
| 6           | Faster projectiles        |       Medium |
| 7           | Moving enemy              |       Medium |
| 8+          | Mixed hazards             | Gradual ramp |

The important thing is to add one new idea at a time.

---

## Basic single-file `index.html`

This is a runnable shell with:

- single player
- levels
- hearts
- projectiles
- static obstacles
- shield ability with spacebar
- gradual difficulty
- canvas rendering
- cute placeholder graphics using shapes

Save this as `index.html` and open it in a browser.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Popcorn Dash</title>
    <style>
      :root {
        --bg: #f6e7c8;
        --panel: #c9905b;
        --border: #8e2b21;
        --text: #6b211b;
        --accent: #52f2e6;
        --hud: #111;
        --popcorn: #ffe46b;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: #2b2b2b;
        font-family:
          system-ui,
          -apple-system,
          BlinkMacSystemFont,
          "Segoe UI",
          sans-serif;
        color: var(--text);
      }

      .shell {
        width: min(94vw, 520px);
        aspect-ratio: 9 / 16;
        position: relative;
        background: var(--panel);
        border: 10px solid var(--border);
        border-radius: 28px;
        overflow: hidden;
        box-shadow: 0 20px 70px rgba(0, 0, 0, 0.45);
      }

      .logo {
        position: absolute;
        top: -2px;
        left: 50%;
        translate: -50% 0;
        z-index: 5;
        padding: 4px 24px 8px;
        background: #ffe9a8;
        border: 8px solid var(--border);
        border-radius: 0 0 18px 18px;
        font-size: clamp(34px, 10vw, 58px);
        font-weight: 900;
        line-height: 1;
        letter-spacing: 3px;
        color: #d96d2e;
        text-shadow: 0 2px 0 rgba(255, 255, 255, 0.3);
      }

      canvas {
        width: 100%;
        height: 100%;
        display: block;
        background: radial-gradient(
          circle at 45% 35%,
          #dba76a 0%,
          #c59160 40%,
          #9b6370 100%
        );
      }

      .overlay {
        position: absolute;
        inset: 0;
        z-index: 10;
        display: grid;
        place-items: center;
        padding: 24px;
        background: rgba(40, 20, 16, 0.15);
        text-align: center;
      }

      .card {
        width: 100%;
        padding: 28px 20px;
        border-radius: 24px;
        background: rgba(255, 238, 198, 0.88);
        border: 6px solid var(--border);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      }

      .card h1 {
        margin: 0 0 12px;
        font-size: 38px;
        line-height: 1;
      }

      .card p {
        margin: 8px 0;
        font-size: 18px;
        font-weight: 700;
      }

      .card button {
        margin-top: 18px;
        border: 0;
        border-radius: 999px;
        padding: 14px 22px;
        background: #f47b20;
        color: white;
        font-size: 18px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 5px 0 #9c3b14;
      }

      .card button:active {
        translate: 0 3px;
        box-shadow: 0 2px 0 #9c3b14;
      }

      .hidden {
        display: none;
      }
    </style>
  </head>
  <body>
    <main class="shell">
      <div class="logo">GOOGLE</div>
      <canvas id="game" width="450" height="800"></canvas>

      <section id="startOverlay" class="overlay">
        <div class="card">
          <h1>Popcorn Dash</h1>
          <p>Arrow keys: move</p>
          <p>Spacebar: bubble shield</p>
          <p>Survive each level!</p>
          <button id="startButton">Start Game</button>
        </div>
      </section>

      <section id="levelOverlay" class="overlay hidden">
        <div class="card">
          <h1 id="levelTitle">Level 1</h1>
          <p id="levelText">Move to the glowing target.</p>
          <button id="continueButton">Continue</button>
        </div>
      </section>

      <section id="gameOverOverlay" class="overlay hidden">
        <div class="card">
          <h1>Game Over</h1>
          <p id="finalScore">You reached level 1.</p>
          <button id="restartButton">Try Again</button>
        </div>
      </section>
    </main>

    <script>
      const canvas = document.querySelector("#game");
      const ctx = canvas.getContext("2d");

      const startOverlay = document.querySelector("#startOverlay");
      const levelOverlay = document.querySelector("#levelOverlay");
      const gameOverOverlay = document.querySelector("#gameOverOverlay");

      const levelTitle = document.querySelector("#levelTitle");
      const levelText = document.querySelector("#levelText");
      const finalScore = document.querySelector("#finalScore");

      const startButton = document.querySelector("#startButton");
      const continueButton = document.querySelector("#continueButton");
      const restartButton = document.querySelector("#restartButton");

      const keys = new Set();

      const game = {
        state: "start",
        level: 1,
        maxLevel: 10,
        lives: 3,
        score: 0,
        time: 0,
        levelTime: 0,
        targetReached: false,
        messageTimer: 0,
      };

      const player = {
        x: 225,
        y: 610,
        r: 18,
        speed: 190,
        invincible: 0,
        shield: 0,
        shieldCooldown: 0,
      };

      let projectiles = [];
      let enemies = [];
      let obstacles = [];
      let target = null;

      const levels = [
        {
          title: "Level 1",
          text: "Use the arrow keys to move to the glowing target.",
          duration: 8,
          projectileSpeed: 0,
          fireRate: 0,
          enemies: [],
          obstacles: [],
          target: { x: 335, y: 300, r: 22 },
        },
        {
          title: "Level 2",
          text: "Avoid one slow popcorn puff.",
          duration: 12,
          projectileSpeed: 90,
          fireRate: 1.8,
          enemies: [{ x: 70, y: 280 }],
          obstacles: [],
        },
        {
          title: "Level 3",
          text: "More puffs are coming. Keep moving.",
          duration: 14,
          projectileSpeed: 110,
          fireRate: 1.3,
          enemies: [{ x: 70, y: 260 }],
          obstacles: [],
        },
        {
          title: "Level 4",
          text: "Watch out for the microwave obstacle.",
          duration: 16,
          projectileSpeed: 120,
          fireRate: 1.1,
          enemies: [{ x: 70, y: 250 }],
          obstacles: [{ x: 165, y: 420, w: 120, h: 70, type: "microwave" }],
        },
        {
          title: "Level 5",
          text: "Press spacebar to use your bubble shield.",
          duration: 18,
          projectileSpeed: 135,
          fireRate: 0.95,
          enemies: [
            { x: 70, y: 240 },
            { x: 380, y: 340 },
          ],
          obstacles: [{ x: 205, y: 420, w: 55, h: 55, type: "fire" }],
        },
        {
          title: "Level 6",
          text: "The butter is getting faster.",
          duration: 20,
          projectileSpeed: 155,
          fireRate: 0.85,
          enemies: [
            { x: 70, y: 240 },
            { x: 380, y: 330 },
          ],
          obstacles: [{ x: 165, y: 450, w: 120, h: 70, type: "microwave" }],
        },
        {
          title: "Level 7",
          text: "Two directions at once.",
          duration: 22,
          projectileSpeed: 165,
          fireRate: 0.72,
          enemies: [
            { x: 60, y: 220 },
            { x: 390, y: 220 },
            { x: 225, y: 150 },
          ],
          obstacles: [{ x: 205, y: 440, w: 55, h: 55, type: "fire" }],
        },
        {
          title: "Level 8",
          text: "Stay calm. Use your shield wisely.",
          duration: 24,
          projectileSpeed: 180,
          fireRate: 0.65,
          enemies: [
            { x: 60, y: 210 },
            { x: 390, y: 270 },
            { x: 225, y: 130 },
          ],
          obstacles: [
            { x: 130, y: 430, w: 95, h: 58, type: "microwave" },
            { x: 270, y: 500, w: 55, h: 55, type: "fire" },
          ],
        },
        {
          title: "Level 9",
          text: "Tiny safe spaces.",
          duration: 26,
          projectileSpeed: 195,
          fireRate: 0.58,
          enemies: [
            { x: 55, y: 210 },
            { x: 395, y: 210 },
            { x: 225, y: 130 },
          ],
          obstacles: [
            { x: 110, y: 410, w: 95, h: 58, type: "microwave" },
            { x: 250, y: 410, w: 95, h: 58, type: "microwave" },
            { x: 205, y: 535, w: 55, h: 55, type: "fire" },
          ],
        },
        {
          title: "Level 10",
          text: "Final snack attack!",
          duration: 30,
          projectileSpeed: 215,
          fireRate: 0.5,
          enemies: [
            { x: 55, y: 190 },
            { x: 395, y: 190 },
            { x: 225, y: 120 },
            { x: 225, y: 330 },
          ],
          obstacles: [
            { x: 110, y: 430, w: 95, h: 58, type: "microwave" },
            { x: 250, y: 430, w: 95, h: 58, type: "microwave" },
            { x: 205, y: 550, w: 55, h: 55, type: "fire" },
          ],
        },
      ];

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
        console.log("Starting game");
        startOverlay.classList.add("hidden");
        resetGame();
        showLevelIntro();
      });

      continueButton.addEventListener("click", () => {
        console.log(`Starting level ${game.level}`);
        levelOverlay.classList.add("hidden");
        startLevel();
      });

      restartButton.addEventListener("click", () => {
        console.log("Restarting game");
        gameOverOverlay.classList.add("hidden");
        resetGame();
        showLevelIntro();
      });

      function resetGame() {
        game.state = "intro";
        game.level = 1;
        game.lives = 3;
        game.score = 0;
        game.time = 0;
        game.levelTime = 0;
        game.targetReached = false;

        player.x = 225;
        player.y = 610;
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

        player.x = 225;
        player.y = 610;
        player.invincible = 1.5;

        projectiles = [];
        enemies = config.enemies.map((enemy, index) => ({
          ...enemy,
          fireTimer: index * 0.4,
          wiggle: 0,
        }));

        obstacles = config.obstacles.map((obstacle) => ({ ...obstacle }));
        target = config.target ? { ...config.target } : null;
      }

      function getLevelConfig() {
        return levels[Math.min(game.level - 1, levels.length - 1)];
      }

      function useShield() {
        if (game.state !== "playing") return;
        if (player.shieldCooldown > 0) return;

        console.log("Shield activated");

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

        player.x = clamp(nextX, player.r + 16, canvas.width - player.r - 16);
        player.y = clamp(nextY, 95, canvas.height - 75);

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
            r: 9,
            age: 0,
          });

          console.log(`Projectile fired on level ${game.level}`);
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

        console.log(`Player hit. Lives remaining: ${game.lives}`);

        if (game.lives <= 0) {
          endGame();
        }
      }

      function checkTarget() {
        if (!target || game.targetReached) return;

        if (distance(player, target) < player.r + target.r) {
          console.log("Target reached");
          game.targetReached = true;
          advanceLevel();
        }
      }

      function checkLevelComplete() {
        const config = getLevelConfig();

        if (target) return;

        if (game.levelTime >= config.duration) {
          console.log(`Level ${game.level} complete`);
          advanceLevel();
        }
      }

      function advanceLevel() {
        game.score += 100 * game.level;

        if (game.level >= game.maxLevel) {
          gameOverOverlay.querySelector("h1").textContent = "You Win!";
          finalScore.textContent = `You finished all ${game.maxLevel} levels.`;
          gameOverOverlay.classList.remove("hidden");
          game.state = "gameover";
          return;
        }

        game.level += 1;
        showLevelIntro();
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

        const gradient = ctx.createRadialGradient(210, 300, 80, 230, 460, 640);
        gradient.addColorStop(0, "#dca66a");
        gradient.addColorStop(0.62, "#bf875f");
        gradient.addColorStop(1, "#8a4f6a");

        ctx.fillStyle = gradient;
        roundRect(15, 38, canvas.width - 30, canvas.height - 58, 22);
        ctx.fill();

        ctx.globalAlpha = 0.15;
        for (let r = 70; r < 700; r += 28) {
          ctx.beginPath();
          ctx.arc(230, 385, r, 0, Math.PI * 2);
          ctx.strokeStyle = "#ffe1a6";
          ctx.lineWidth = 8;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      function drawHeader() {
        ctx.fillStyle = "#8e2b21";
        roundRect(15, 38, canvas.width - 30, 8, 4);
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

        drawPopcornCharacter(
          player.x,
          player.y,
          player.r,
          "#e87a24",
          "focused",
        );

        if (player.shield > 0) {
          ctx.globalAlpha = 0.55;
          ctx.fillStyle = "#7ef7ff";
          ctx.beginPath();
          ctx.arc(player.x, player.y, 38, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#19c8f2";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(player.x, player.y, 38, 0, Math.PI * 2);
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
      }

      function drawProjectiles() {
        for (const p of projectiles) {
          ctx.fillStyle = "rgba(0,0,0,0.16)";
          ctx.beginPath();
          ctx.ellipse(p.x + 3, p.y + 5, p.r, p.r * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffd95a";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#a46a22";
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
          if (obstacle.type === "microwave") {
            drawMicrowave(obstacle);
            continue;
          }

          if (obstacle.type === "fire") {
            drawFire(obstacle);
          }
        }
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
        roundRect(15, canvas.height - 62, canvas.width - 30, 48, 10);
        ctx.fill();

        drawLives();
        drawBottomHud();
      }

      function drawLives() {
        for (let i = 0; i < 3; i++) {
          drawHeart(45 + i * 35, 70, i < game.lives);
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
        ctx.fillText(label, canvas.width / 2, canvas.height - 38);

        ctx.font = "900 18px system-ui";
        ctx.fillText(
          player.shieldCooldown <= 0
            ? "SPACE READY"
            : "SHIELD " + player.shieldCooldown.toFixed(1),
          canvas.width - 105,
          canvas.height - 38,
        );

        ctx.textAlign = "left";
        ctx.font = "900 32px system-ui";
        ctx.fillText("🔊", 42, canvas.height - 39);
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
    </script>
  </body>
</html>
```

## Good next upgrades

- Add touch controls for tablet play.
- Add a level select screen.
- Add collectible snacks for points.
- Add a “story mode” with simple messages.
- Add three unlockable abilities:
  - bubble shield
  - dash
  - heal

- Replace shape graphics with PNG sprites once the gameplay feels good.
