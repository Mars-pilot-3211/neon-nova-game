(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const ui = {
    score: document.getElementById("score"),
    best: document.getElementById("best"),
    wave: document.getElementById("wave"),
    combo: document.getElementById("combo"),
    comboCard: document.getElementById("comboCard"),
    lives: document.getElementById("lives"),
    buffs: document.getElementById("buffs"),
    soundBtn: document.getElementById("soundBtn"),
    pauseBtn: document.getElementById("pauseBtn"),
    startOverlay: document.getElementById("startOverlay"),
    pauseOverlay: document.getElementById("pauseOverlay"),
    gameOverOverlay: document.getElementById("gameOverOverlay"),
    startBtn: document.getElementById("startBtn"),
    resumeBtn: document.getElementById("resumeBtn"),
    restartFromPauseBtn: document.getElementById("restartFromPauseBtn"),
    restartBtn: document.getElementById("restartBtn"),
    finalScore: document.getElementById("finalScore"),
    finalBest: document.getElementById("finalBest"),
    finalWave: document.getElementById("finalWave"),
    endBadge: document.getElementById("endBadge"),
    waveBanner: document.getElementById("waveBanner"),
  };

  // --- Audio (Web Audio API synth, zero assets) ---
  let audioCtx = null;
  let soundEnabled = true;

  function ensureAudio() {
    if (!audioCtx && soundEnabled) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, endFreq, dur, type = "sine", vol = 0.08) {
    if (!soundEnabled || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  const sfx = {
    shoot: () => playTone(680, 260, 0.08, "triangle", 0.05),
    hit: () => playTone(320, 140, 0.06, "square", 0.04),
    boom: () => playTone(160, 38, 0.24, "sawtooth", 0.1),
    power: () => {
      playTone(440, 880, 0.16, "triangle", 0.09);
      setTimeout(() => playTone(660, 1180, 0.18, "sine", 0.07), 70);
    },
    hurt: () => playTone(210, 60, 0.28, "sawtooth", 0.12),
    dash: () => playTone(280, 760, 0.12, "sine", 0.06),
    wave: () => {
      playTone(330, 550, 0.18, "triangle", 0.08);
      setTimeout(() => playTone(440, 880, 0.22, "triangle", 0.08), 110);
    },
  };

  // --- Viewport ---
  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  // --- Storage ---
  const BEST_KEY = "neon_nova_best_v1";
  let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
  ui.best.textContent = bestScore;

  // --- State ---
  let state = "menu"; // menu | playing | paused | gameover
  let lastTime = 0;
  let shake = 0;
  let score = 0;
  let wave = 1;
  let combo = 1;
  let comboTimer = 0;
  let waveEnemiesLeft = 0;
  let spawnTimer = 0;
  let bossActive = false;

  const stars = Array.from({ length: 120 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.8 + 0.4,
    s: Math.random() * 70 + 20,
    a: Math.random() * 0.7 + 0.25,
  }));

  let player;
  let bullets = [];
  let enemyBullets = [];
  let enemies = [];
  let particles = [];
  let pickups = [];
  let floaters = [];

  // Input
  const keys = new Set();
  const pointer = { x: W / 2, y: H * 0.75, active: false, down: false };

  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      e.preventDefault();
    }
    keys.add(code);

    if (code === "KeyP" && (state === "playing" || state === "paused")) {
      togglePause();
    } else if (code === "KeyM") {
      toggleSound();
    } else if ((code === "ShiftLeft" || code === "ShiftRight") && state === "playing") {
      tryDash();
    } else if (code === "Enter" && state === "menu") {
      startGame();
    } else if (code === "Enter" && state === "gameover") {
      startGame();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  canvas.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (e.pointerType === "touch") pointer.active = true;
  });

  canvas.addEventListener("pointerdown", (e) => {
    ensureAudio();
    if (e.button === 2 && state === "playing") {
      tryDash();
      return;
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.down = true;
    pointer.active = true;
  });

  window.addEventListener("pointerup", () => {
    pointer.down = false;
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // --- Helpers ---
  const rand = (a, b) => Math.random() * (b - a) + a;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;

  function showWaveBanner(text) {
    ui.waveBanner.textContent = text;
    ui.waveBanner.classList.remove("hidden");
    ui.waveBanner.style.animation = "none";
    void ui.waveBanner.offsetWidth;
    ui.waveBanner.style.animation = "";
    setTimeout(() => ui.waveBanner.classList.add("hidden"), 1650);
  }

  function addParticles(x, y, color, count = 14, speed = 220, size = 3.2) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = rand(speed * 0.25, speed);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: rand(0.28, 0.72),
        maxLife: 0.72,
        r: rand(1.4, size),
        color,
      });
    }
  }

  function addFloater(x, y, text, color = "#facc15") {
    floaters.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function spawnPickup(x, y) {
    if (Math.random() > 0.22) return;
    const roll = Math.random();
    let type = "rapid";
    if (roll < 0.34) type = "triple";
    else if (roll < 0.62) type = "rapid";
    else if (roll < 0.84) type = "shield";
    else type = "heal";

    pickups.push({
      x,
      y,
      type,
      r: 13,
      vy: 95,
      t: 0,
    });
  }

  function createPlayer() {
    return {
      x: W / 2,
      y: H * 0.78,
      r: 16,
      speed: 420,
      lives: 3,
      maxLives: 5,
      invuln: 0,
      fireCd: 0,
      dashCd: 0,
      dashTime: 0,
      dashDx: 0,
      dashDy: -1,
      rapidTimer: 0,
      tripleTimer: 0,
      shield: false,
    };
  }

  function startWave(n) {
    wave = n;
    ui.wave.textContent = wave;
    bossActive = false;

    if (wave % 3 === 0) {
      waveEnemiesLeft = 0;
      bossActive = true;
      showWaveBanner(`БОСС • ВОЛНА ${wave}`);
      spawnBoss();
    } else {
      waveEnemiesLeft = 7 + wave * 3;
      spawnTimer = 0.45;
      showWaveBanner(`ВОЛНА ${wave}`);
    }
    sfx.wave();
  }

  function spawnEnemy() {
    const roll = Math.random();
    const x = rand(40, W - 40);
    const y = -36;
    if (wave >= 2 && roll < 0.22) {
      // Sniper / shooter
      enemies.push({
        type: "shooter",
        x,
        y,
        r: 18,
        hp: 2 + Math.floor(wave / 3),
        maxHp: 2 + Math.floor(wave / 3),
        vy: rand(70, 115),
        vx: rand(-55, 55),
        fireCd: rand(1.1, 2.1),
        color: "#a855f7",
        pts: 180,
        t: Math.random() * 6,
      });
    } else if (roll < 0.48) {
      // Fast rusher
      enemies.push({
        type: "dart",
        x,
        y,
        r: 14,
        hp: 1,
        maxHp: 1,
        vy: rand(175, 255) + wave * 8,
        vx: 0,
        fireCd: 99,
        color: "#f43f5e",
        pts: 120,
        t: Math.random() * 6,
      });
    } else {
      // Tank / cruiser
      const hp = 2 + Math.floor(wave / 2);
      enemies.push({
        type: "tank",
        x,
        y,
        r: 22,
        hp,
        maxHp: hp,
        vy: rand(75, 115) + wave * 4,
        vx: rand(-30, 30),
        fireCd: rand(1.8, 3.1),
        color: "#fb923c",
        pts: 220,
        t: Math.random() * 6,
      });
    }
  }

  function spawnBoss() {
    const hp = 32 + wave * 12;
    enemies.push({
      type: "boss",
      x: W / 2,
      y: -80,
      targetY: Math.min(130, H * 0.2),
      r: 46,
      hp,
      maxHp: hp,
      vx: 110 + wave * 8,
      vy: 90,
      fireCd: 1.0,
      color: "#f43f5e",
      pts: 1500 + wave * 300,
      t: 0,
    });
  }

  function tryDash() {
    if (!player || player.dashCd > 0) return;
    let dx = 0;
    let dy = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
    if (dx === 0 && dy === 0) dy = -1;
    const len = Math.hypot(dx, dy) || 1;
    player.dashDx = dx / len;
    player.dashDy = dy / len;
    player.dashTime = 0.16;
    player.dashCd = 1.1;
    player.invuln = Math.max(player.invuln, 0.26);
    addParticles(player.x, player.y, "#38bdf8", 14, 180, 3);
    sfx.dash();
  }

  function firePlayer() {
    const baseSpeed = 820;
    if (player.tripleTimer > 0) {
      [-0.22, 0, 0.22].forEach((ang) => {
        bullets.push({
          x: player.x,
          y: player.y - 18,
          vx: Math.sin(ang) * baseSpeed,
          vy: -Math.cos(ang) * baseSpeed,
          r: 4.5,
          color: "#38bdf8",
        });
      });
    } else {
      bullets.push({
        x: player.x - 7,
        y: player.y - 16,
        vx: 0,
        vy: -baseSpeed,
        r: 4,
        color: "#38bdf8",
      });
      bullets.push({
        x: player.x + 7,
        y: player.y - 16,
        vx: 0,
        vy: -baseSpeed,
        r: 4,
        color: "#38bdf8",
      });
    }
    player.fireCd = player.rapidTimer > 0 ? 0.085 : 0.155;
    sfx.shoot();
  }

  function damagePlayer() {
    if (player.invuln > 0) return;
    if (player.shield) {
      player.shield = false;
      player.invuln = 1.0;
      shake = 10;
      addParticles(player.x, player.y, "#22d3ee", 24, 260, 4);
      addFloater(player.x, player.y - 24, "ЩИТ СБИТ", "#22d3ee");
      sfx.hurt();
      updateHUD();
      return;
    }

    player.lives -= 1;
    player.invuln = 1.4;
    combo = 1;
    comboTimer = 0;
    shake = 14;
    addParticles(player.x, player.y, "#f43f5e", 28, 300, 4);
    sfx.hurt();
    updateHUD();

    if (player.lives <= 0) {
      endGame();
    }
  }

  function updateHUD() {
    ui.score.textContent = score;
    ui.best.textContent = bestScore;
    ui.wave.textContent = wave;
    ui.combo.textContent = `x${combo}`;
    ui.comboCard.classList.toggle("hot", combo >= 3);
    ui.lives.textContent = "❤".repeat(Math.max(0, player ? player.lives : 0));

    // Active buffs
    const pills = [];
    if (player && player.tripleTimer > 0) {
      pills.push(`<div class="buff-pill" style="border-color:#38bdf8">✦ ТРОЙНОЙ ${Math.ceil(player.tripleTimer)}с</div>`);
    }
    if (player && player.rapidTimer > 0) {
      pills.push(`<div class="buff-pill" style="border-color:#facc15">⚡ СКОРОСТРЕЛ ${Math.ceil(player.rapidTimer)}с</div>`);
    }
    if (player && player.shield) {
      pills.push(`<div class="buff-pill" style="border-color:#22d3ee">🛡 ЩИТ</div>`);
    }
    ui.buffs.innerHTML = pills.join("");
  }

  function startGame() {
    ensureAudio();
    score = 0;
    combo = 1;
    comboTimer = 0;
    bullets = [];
    enemyBullets = [];
    enemies = [];
    particles = [];
    pickups = [];
    floaters = [];
    player = createPlayer();
    state = "playing";
    ui.startOverlay.classList.add("hidden");
    ui.pauseOverlay.classList.add("hidden");
    ui.gameOverOverlay.classList.add("hidden");
    startWave(1);
    updateHUD();
  }

  function endGame() {
    state = "gameover";
    const isNewBest = score > bestScore;
    if (isNewBest) {
      bestScore = score;
      localStorage.setItem(BEST_KEY, String(bestScore));
    }
    ui.finalScore.textContent = score;
    ui.finalBest.textContent = bestScore;
    ui.finalWave.textContent = wave;
    ui.endBadge.textContent = isNewBest ? "НОВЫЙ РЕКОРД!" : "МИССИЯ ПРОВАЛЕНА";
    ui.gameOverOverlay.classList.remove("hidden");
    updateHUD();
  }

  function togglePause() {
    if (state === "playing") {
      state = "paused";
      ui.pauseOverlay.classList.remove("hidden");
    } else if (state === "paused") {
      state = "playing";
      ui.pauseOverlay.classList.add("hidden");
      lastTime = performance.now();
    }
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    ui.soundBtn.textContent = soundEnabled ? "🔊" : "🔇";
  }

  ui.startBtn.addEventListener("click", startGame);
  ui.restartBtn.addEventListener("click", startGame);
  ui.restartFromPauseBtn.addEventListener("click", startGame);
  ui.resumeBtn.addEventListener("click", togglePause);
  ui.pauseBtn.addEventListener("click", () => {
    if (state === "playing" || state === "paused") togglePause();
  });
  ui.soundBtn.addEventListener("click", toggleSound);

  // --- Update loop ---
  function update(dt) {
    // Stars always scroll
    for (const s of stars) {
      s.y += s.s * dt * (state === "playing" ? 1.2 : 0.45);
      if (s.y > H + 4) {
        s.y = -4;
        s.x = Math.random() * W;
      }
    }

    if (state !== "playing") return;

    shake = Math.max(0, shake - dt * 38);

    // Combo decay
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 1;
        updateHUD();
      }
    }

    // Player timers
    player.invuln = Math.max(0, player.invuln - dt);
    player.fireCd = Math.max(0, player.fireCd - dt);
    player.dashCd = Math.max(0, player.dashCd - dt);
    if (player.rapidTimer > 0) player.rapidTimer = Math.max(0, player.rapidTimer - dt);
    if (player.tripleTimer > 0) player.tripleTimer = Math.max(0, player.tripleTimer - dt);

    // Player movement
    if (player.dashTime > 0) {
      player.dashTime -= dt;
      player.x += player.dashDx * 1100 * dt;
      player.y += player.dashDy * 1100 * dt;
    } else {
      let mx = 0;
      let my = 0;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;
      if (keys.has("KeyW") || keys.has("ArrowUp")) my -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) my += 1;

      if (mx !== 0 || my !== 0) {
        pointer.active = false;
        const len = Math.hypot(mx, my);
        player.x += (mx / len) * player.speed * dt;
        player.y += (my / len) * player.speed * dt;
      } else if (pointer.active) {
        const dx = pointer.x - player.x;
        const dy = pointer.y - player.y;
        player.x += dx * Math.min(1, dt * 13);
        player.y += dy * Math.min(1, dt * 13);
      }
    }

    player.x = clamp(player.x, 22, W - 22);
    player.y = clamp(player.y, 70, H - 26);

    // Shooting
    const wantsFire = keys.has("Space") || pointer.down;
    if (wantsFire && player.fireCd <= 0) {
      firePlayer();
    }

    // Spawning
    if (waveEnemiesLeft > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnEnemy();
        waveEnemiesLeft -= 1;
        spawnTimer = Math.max(0.28, 0.92 - wave * 0.05) * rand(0.75, 1.25);
      }
    } else if (enemies.length === 0) {
      startWave(wave + 1);
    }

    // Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -20 || b.x < -20 || b.x > W + 20) bullets.splice(i, 1);
    }

    // Enemy bullets
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (dist2(b.x, b.y, player.x, player.y) < (b.r + player.r - 4) ** 2) {
        enemyBullets.splice(i, 1);
        damagePlayer();
        continue;
      }
      if (b.y > H + 30 || b.y < -30 || b.x < -30 || b.x > W + 30) {
        enemyBullets.splice(i, 1);
      }
    }

    // Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.t += dt;

      if (e.type === "boss") {
        if (e.y < e.targetY) {
          e.y += e.vy * dt;
        } else {
          e.x += e.vx * dt;
          if (e.x < 70 || e.x > W - 70) e.vx *= -1;
        }
        e.fireCd -= dt;
        if (e.fireCd <= 0) {
          const count = 7;
          const base = Math.atan2(player.y - e.y, player.x - e.x);
          for (let k = 0; k < count; k++) {
            const ang = base + (k - (count - 1) / 2) * 0.22;
            const spd = 260 + wave * 6;
            enemyBullets.push({
              x: e.x,
              y: e.y + 28,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              r: 6,
              color: "#fb7185",
            });
          }
          e.fireCd = Math.max(0.75, 1.35 - wave * 0.04);
        }
      } else {
        e.y += e.vy * dt;
        if (e.type === "dart") {
          e.x += Math.sin(e.t * 4.5) * 90 * dt;
        } else {
          e.x += e.vx * dt;
          if (e.x < 28 || e.x > W - 28) e.vx *= -1;
        }

        if (e.type === "shooter" || e.type === "tank") {
          e.fireCd -= dt;
          if (e.fireCd <= 0 && e.y > 40 && e.y < H * 0.72) {
            const ang = Math.atan2(player.y - e.y, player.x - e.x);
            const spd = 250 + wave * 8;
            enemyBullets.push({
              x: e.x,
              y: e.y + e.r * 0.5,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              r: 5,
              color: e.color,
            });
            e.fireCd = e.type === "shooter" ? rand(1.1, 1.8) : rand(1.9, 2.8);
          }
        }
      }

      // Check collision with player
      if (dist2(e.x, e.y, player.x, player.y) < (e.r + player.r - 4) ** 2) {
        damagePlayer();
        if (e.type !== "boss") {
          addParticles(e.x, e.y, e.color, 18, 220, 3.5);
          enemies.splice(i, 1);
          continue;
        }
      }

      // Check collision with bullets
      let dead = false;
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (dist2(e.x, e.y, b.x, b.y) < (e.r + b.r) ** 2) {
          bullets.splice(j, 1);
          e.hp -= 1;
          addParticles(b.x, b.y, "#e0f2fe", 4, 120, 2.2);
          sfx.hit();
          if (e.hp <= 0) {
            dead = true;
            break;
          }
        }
      }

      if (dead) {
        combo = Math.min(12, combo + 1);
        comboTimer = 2.8;
        const gained = e.pts * combo;
        score += gained;
        if (score > bestScore) {
          bestScore = score;
          localStorage.setItem(BEST_KEY, String(bestScore));
        }
        shake = Math.max(shake, e.type === "boss" ? 18 : 6);
        addParticles(e.x, e.y, e.color, e.type === "boss" ? 65 : 22, e.type === "boss" ? 420 : 250, e.type === "boss" ? 5 : 3.5);
        addFloater(e.x, e.y, `+${gained}`, combo >= 3 ? "#facc15" : "#38bdf8");
        sfx.boom();
        spawnPickup(e.x, e.y);
        if (e.type === "boss") bossActive = false;
        enemies.splice(i, 1);
        updateHUD();
        continue;
      }

      if (e.y > H + 60) {
        enemies.splice(i, 1);
      }
    }

    // Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.t += dt;
      p.y += p.vy * dt;
      if (dist2(p.x, p.y, player.x, player.y) < (p.r + player.r + 6) ** 2) {
        if (p.type === "triple") {
          player.tripleTimer = 9;
          addFloater(p.x, p.y, "ТРОЙНОЙ ВЫСТРЕЛ", "#38bdf8");
        } else if (p.type === "rapid") {
          player.rapidTimer = 8;
          addFloater(p.x, p.y, "СКОРОСТРЕЛ", "#facc15");
        } else if (p.type === "shield") {
          player.shield = true;
          addFloater(p.x, p.y, "ЩИТ АКТИВЕН", "#22d3ee");
        } else if (p.type === "heal") {
          player.lives = Math.min(player.maxLives, player.lives + 1);
          addFloater(p.x, p.y, "+1 ЖИЗНЬ", "#4ade80");
        }
        addParticles(p.x, p.y, "#fff", 14, 180, 3);
        sfx.power();
        pickups.splice(i, 1);
        updateHUD();
        continue;
      }
      if (p.y > H + 30) pickups.splice(i, 1);
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Floaters
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= dt;
      f.y -= 42 * dt;
      if (f.life <= 0) floaters.splice(i, 1);
    }

    // Periodic HUD refresh for buff timers
    if (player.rapidTimer > 0 || player.tripleTimer > 0) {
      updateHUD();
    }
  }

  // --- Draw loop ---
  function draw() {
    ctx.save();
    if (shake > 0) {
      ctx.translate(rand(-shake, shake), rand(-shake, shake));
    }

    // Background clear
    ctx.fillStyle = "rgba(5, 8, 22, 0.92)";
    ctx.fillRect(-20, -20, W + 40, H + 40);

    // Subtle neon grid glow
    ctx.strokeStyle = "rgba(56, 189, 248, 0.045)";
    ctx.lineWidth = 1;
    const grid = 64;
    for (let x = 0; x < W; x += grid) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Stars
    for (const s of stars) {
      ctx.fillStyle = `rgba(226, 232, 240, ${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pickups
    for (const p of pickups) {
      const colors = {
        triple: "#38bdf8",
        rapid: "#facc15",
        shield: "#22d3ee",
        heal: "#4ade80",
      };
      const icons = {
        triple: "✦",
        rapid: "⚡",
        shield: "◈",
        heal: "+",
      };
      const c = colors[p.type];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.shadowColor = c;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = c;
      ctx.fillStyle = "rgba(8, 13, 30, 0.85)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + Math.sin(p.t * 6) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(icons[p.type], 0, 1);
      ctx.restore();
    }

    // Player bullets
    for (const b of bullets) {
      ctx.save();
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(b.x - 2, b.y - 10, 4, 18);
      ctx.restore();
    }

    // Enemy bullets
    for (const b of enemyBullets) {
      ctx.save();
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Enemies
    for (const e of enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.shadowColor = e.color;
      ctx.shadowBlur = e.type === "boss" ? 26 : 16;
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.strokeStyle = e.color;
      ctx.lineWidth = e.type === "boss" ? 3.5 : 2.5;

      if (e.type === "dart") {
        ctx.beginPath();
        ctx.moveTo(0, e.r + 4);
        ctx.lineTo(-e.r, -e.r);
        ctx.lineTo(0, -e.r * 0.45);
        ctx.lineTo(e.r, -e.r);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (e.type === "shooter") {
        ctx.beginPath();
        ctx.moveTo(0, e.r);
        ctx.lineTo(-e.r, 0);
        ctx.lineTo(0, -e.r);
        ctx.lineTo(e.r, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (e.type === "boss") {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + e.t * 0.4;
          const rx = Math.cos(a) * e.r;
          const ry = Math.sin(a) * (e.r * 0.8);
          if (k === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Core
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(0, 0, 14 + Math.sin(e.t * 8) * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Boss HP bar
        const bw = Math.min(340, W * 0.55);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(-bw / 2, -e.r - 22, bw, 8);
        ctx.fillStyle = "#f43f5e";
        ctx.fillRect(-bw / 2, -e.r - 22, bw * (e.hp / e.maxHp), 8);
      } else {
        ctx.beginPath();
        ctx.roundRect(-e.r, -e.r * 0.8, e.r * 2, e.r * 1.6, 8);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Player ship
    if (player && state !== "gameover") {
      const blink = player.invuln > 0 && Math.floor(player.invuln * 18) % 2 === 0;
      if (!blink) {
        ctx.save();
        ctx.translate(player.x, player.y);

        // Shield aura
        if (player.shield) {
          ctx.strokeStyle = "rgba(34, 211, 238, 0.85)";
          ctx.lineWidth = 2.5;
          ctx.shadowColor = "#22d3ee";
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(0, 0, player.r + 12, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Engine flame
        ctx.fillStyle = "#38bdf8";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(-6, 12);
        ctx.lineTo(0, 26 + Math.random() * 10);
        ctx.lineTo(6, 12);
        ctx.closePath();
        ctx.fill();

        // Ship body
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(18, 14);
        ctx.lineTo(0, 7);
        ctx.lineTo(-18, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cockpit
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(0, -4, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    // Particles
    for (const pt of particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating scores / callouts
    ctx.font = "800 15px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    for (const f of floaters) {
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  lastTime = performance.now();
  requestAnimationFrame(loop);
})();
