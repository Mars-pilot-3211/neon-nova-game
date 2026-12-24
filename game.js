(() => {
  // --- UI ---
  const ui = {
    container: document.getElementById("gameContainer"),
    scope: document.getElementById("scopeOverlay"),
    damageFlash: document.getElementById("damageFlash"),
    crosshair: document.getElementById("crosshair"),
    hitmarker: document.getElementById("hitmarker"),
    feed: document.getElementById("feed"),
    hudTop: document.getElementById("hudTop"),
    hudBottom: document.getElementById("hudBottom"),
    botBarWrap: document.getElementById("botBarWrap"),
    botHpFill: document.getElementById("botHpFill"),
    playerRounds: document.getElementById("playerRounds"),
    botRounds: document.getElementById("botRounds"),
    roundLabel: document.getElementById("roundLabel"),
    playerHpText: document.getElementById("playerHpText"),
    playerHpFill: document.getElementById("playerHpFill"),
    dashFill: document.getElementById("dashFill"),
    weaponName: document.getElementById("weaponName"),
    ammoCur: document.getElementById("ammoCur"),
    ammoMax: document.getElementById("ammoMax"),
    reloadHint: document.getElementById("reloadHint"),
    slots: Array.from(document.querySelectorAll(".slot")),
    banner: document.getElementById("banner"),
    startMenu: document.getElementById("startMenu"),
    pauseMenu: document.getElementById("pauseMenu"),
    endMenu: document.getElementById("endMenu"),
    playBtn: document.getElementById("playBtn"),
    resumeBtn: document.getElementById("resumeBtn"),
    restartBtn: document.getElementById("restartBtn"),
    rematchBtn: document.getElementById("rematchBtn"),
    diffBtns: Array.from(document.querySelectorAll(".diff-btn")),
    endBadge: document.getElementById("endBadge"),
    endTitle: document.getElementById("endTitle"),
    endScore: document.getElementById("endScore"),
    endHeadshots: document.getElementById("endHeadshots"),
    endDamage: document.getElementById("endDamage"),
  };

  // --- Audio (Web Audio synth) ---
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function tone(f1, f2, dur, type = "sawtooth", vol = 0.08) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, now);
    o.frequency.exponentialRampToValueAtTime(Math.max(25, f2), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(now);
    o.stop(now + dur);
  }

  const sfx = {
    ar: () => tone(240, 80, 0.075, "sawtooth", 0.07),
    sniper: () => {
      tone(190, 42, 0.28, "sawtooth", 0.14);
      tone(980, 260, 0.08, "triangle", 0.07);
    },
    shotgun: () => {
      tone(150, 38, 0.19, "square", 0.12);
      tone(340, 75, 0.1, "sawtooth", 0.08);
    },
    hit: () => tone(860, 520, 0.05, "triangle", 0.07),
    headshot: () => {
      tone(1320, 1760, 0.09, "sine", 0.11);
      setTimeout(() => tone(1760, 2100, 0.12, "sine", 0.08), 55);
    },
    reload: () => tone(420, 620, 0.1, "triangle", 0.06),
    dash: () => tone(300, 720, 0.11, "sine", 0.06),
    hurt: () => tone(170, 65, 0.16, "sawtooth", 0.1),
    win: () => {
      tone(523, 659, 0.14, "triangle", 0.09);
      setTimeout(() => tone(659, 880, 0.2, "triangle", 0.09), 110);
    },
    lose: () => {
      tone(310, 210, 0.18, "sawtooth", 0.08);
      setTimeout(() => tone(210, 120, 0.26, "sawtooth", 0.08), 140);
    },
  };

  // --- Weapons (Rivals-style crisp hitscan) ---
  const WEAPONS = [
    {
      id: "ar",
      name: "ASSAULT RIFLE",
      mag: 25,
      fireRate: 0.105,
      reloadTime: 1.25,
      bodyDmg: 22,
      headDmg: 42,
      pellets: 1,
      spread: 0.008,
      auto: true,
      recoil: 0.012,
      adsFov: 60,
      color: 0x38bdf8,
      sfx: sfx.ar,
    },
    {
      id: "sniper",
      name: "SNIPER RIFLE",
      mag: 5,
      fireRate: 0.92,
      reloadTime: 1.7,
      bodyDmg: 78,
      headDmg: 150,
      pellets: 1,
      spread: 0.001,
      auto: false,
      recoil: 0.055,
      adsFov: 28,
      color: 0xfacc15,
      sfx: sfx.sniper,
    },
    {
      id: "shotgun",
      name: "SHOTGUN",
      mag: 6,
      fireRate: 0.58,
      reloadTime: 1.45,
      bodyDmg: 15,
      headDmg: 24,
      pellets: 6,
      spread: 0.058,
      auto: false,
      recoil: 0.042,
      adsFov: 64,
      color: 0xf97316,
      sfx: sfx.shotgun,
    },
  ];

  const DIFFS = {
    easy: { acc: 0.34, fireDelay: 0.52, speed: 5.8, react: 0.45, dmg: 9 },
    normal: { acc: 0.55, fireDelay: 0.33, speed: 7.4, react: 0.25, dmg: 12 },
    pro: { acc: 0.74, fireDelay: 0.21, speed: 8.8, react: 0.14, dmg: 15 },
  };
  let difficulty = "normal";

  // --- Three.js Scene ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcce4f6);
  scene.fog = new THREE.Fog(0xcce4f6, 36, 95);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.05, 160);
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  ui.container.appendChild(renderer.domElement);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Lights (bright clean Roblox Rivals arena look)
  const hemi = new THREE.HemisphereLight(0xffffff, 0x64748b, 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff7ed, 0.95);
  sun.position.set(18, 32, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 90;
  sun.shadow.camera.left = -28;
  sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 28;
  sun.shadow.camera.bottom = -28;
  scene.add(sun);

  // --- Arena Geometry + Colliders ---
  const ARENA_HALF = 22;
  const colliders = []; // { minX, maxX, minY, maxY, minZ, maxZ, mesh }
  const mapMeshes = [];

  function addBox(x, y, z, w, h, d, color, isCover = true) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.72,
      metalness: 0.08,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    if (isCover) {
      mapMeshes.push(mesh);
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minY: y - h / 2,
        maxY: y + h / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
        mesh,
      });
    }
    return mesh;
  }

  // Floor with crisp subtle checker/grid texture
  const floorCanvas = document.createElement("canvas");
  floorCanvas.width = 256;
  floorCanvas.height = 256;
  const fctx = floorCanvas.getContext("2d");
  fctx.fillStyle = "#e2e8f0";
  fctx.fillRect(0, 0, 256, 256);
  fctx.strokeStyle = "#cbd5e1";
  fctx.lineWidth = 4;
  fctx.strokeRect(2, 2, 252, 252);
  fctx.fillStyle = "#dbeafe";
  fctx.fillRect(12, 12, 4, 4);
  const floorTex = new THREE.CanvasTexture(floorCanvas);
  floorTex.wrapS = THREE.RepeatWrapping;
  floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(16, 16);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Center stripe line
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA_HALF * 2, 0.35),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  stripe.rotation.x = -Math.PI / 2;
  stripe.position.y = 0.01;
  scene.add(stripe);

  // Outer walls
  addBox(0, 2.5, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x334155);
  addBox(0, 2.5, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x334155);
  addBox(-ARENA_HALF - 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x334155);
  addBox(ARENA_HALF + 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x334155);

  // Accent top trim on walls
  addBox(0, 5.1, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 0.25, 1.1, 0x38bdf8, false);
  addBox(0, 5.1, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 0.25, 1.1, 0xf43f5e, false);

  // Symmetric Rivals Arena cover layout
  addBox(0, 0.85, 0, 6, 1.7, 3.2, 0x475569); // center low platform
  addBox(-8.5, 1.4, 0, 2.2, 2.8, 6.5, 0x1e293b); // left flank pillar
  addBox(8.5, 1.4, 0, 2.2, 2.8, 6.5, 0x1e293b); // right flank pillar

  // Player side (positive Z)
  addBox(-4.5, 1.0, 9.5, 3.6, 2.0, 1.4, 0x0284c7);
  addBox(4.5, 1.0, 9.5, 3.6, 2.0, 1.4, 0x0284c7);
  addBox(0, 0.65, 14, 2.6, 1.3, 1.6, 0x64748b);

  // Bot side (negative Z)
  addBox(-4.5, 1.0, -9.5, 3.6, 2.0, 1.4, 0xe11d48);
  addBox(4.5, 1.0, -9.5, 3.6, 2.0, 1.4, 0xe11d48);
  addBox(0, 0.65, -14, 2.6, 1.3, 1.6, 0x64748b);

  // Corner cubes for jump/angle plays
  addBox(-15, 0.9, 13, 3, 1.8, 3, 0x475569);
  addBox(15, 0.9, 13, 3, 1.8, 3, 0x475569);
  addBox(-15, 0.9, -13, 3, 1.8, 3, 0x475569);
  addBox(15, 0.9, -13, 3, 1.8, 3, 0x475569);

  // --- Weapon Viewmodel (attached to camera) ---
  const vmGroup = new THREE.Group();
  camera.add(vmGroup);

  const vmBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.13, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 })
  );
  vmGroup.add(vmBody);

  const vmBarrel = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.045, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.35 })
  );
  vmBarrel.position.set(0, 0.035, -0.35);
  vmGroup.add(vmBarrel);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  muzzleFlash.position.set(0, 0.03, -0.58);
  muzzleFlash.visible = false;
  vmGroup.add(muzzleFlash);

  vmGroup.position.set(0.3, -0.26, -0.45);

  // --- Rival Bot Model ---
  const botGroup = new THREE.Group();
  const botBodyMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
  const botDarkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

  const botTorso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.52), botBodyMat);
  botTorso.position.y = 1.25;
  botTorso.castShadow = true;
  botTorso.userData.part = "body";
  botGroup.add(botTorso);

  const botHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.56, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xffe4e6, roughness: 0.4 })
  );
  botHead.position.y = 2.12;
  botHead.castShadow = true;
  botHead.userData.part = "head";
  botGroup.add(botHead);

  // Visor so player clearly sees front of rival
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  visor.position.set(0, 2.14, 0.28);
  botGroup.add(visor);

  const botLegs = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.7, 0.44), botDarkMat);
  botLegs.position.y = 0.35;
  botLegs.castShadow = true;
  botLegs.userData.part = "body";
  botGroup.add(botLegs);

  const botGun = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.8), botDarkMat);
  botGun.position.set(0.52, 1.4, 0.38);
  botGroup.add(botGun);

  scene.add(botGroup);

  const botHitMeshes = [botHead, botTorso, botLegs];

  // --- Tracers & Sparks ---
  const tracers = [];
  function addTracer(start, end, color = 0xfef08a, life = 0.09) {
    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    tracers.push({ line, life, maxLife: life });
  }

  // --- Game State ---
  let state = "menu"; // menu | playing | roundEnd | paused | matchEnd
  let roundNum = 1;
  let playerRounds = 0;
  let botRounds = 0;
  const TARGET_ROUNDS = 5;

  let totalHeadshots = 0;
  let totalDamage = 0;

  const player = {
    x: 0,
    y: 0,
    z: 17.5,
    vy: 0,
    yaw: 0,
    pitch: 0,
    hp: 100,
    maxHp: 100,
    grounded: true,
    dashCd: 0,
    dashTime: 0,
    dashVx: 0,
    dashVz: 0,
    weaponIdx: 0,
    ammo: WEAPONS.map((w) => w.mag),
    fireCd: 0,
    reloadTimer: 0,
    recoilKick: 0,
    bobT: 0,
    ads: false,
  };

  const bot = {
    x: 0,
    y: 0,
    z: -17.5,
    hp: 100,
    maxHp: 100,
    strafeDir: 1,
    strafeTimer: 1.2,
    fireCd: 0.7,
    seeTime: 0,
    flashTimer: 0,
  };

  const keys = new Set();
  let mouseDown = false;
  let flashTimer = 0;
  let hitmarkerTimer = 0;
  let roundEndTimer = 0;

  // --- Helpers ---
  function showBanner(text, color = "#fff") {
    ui.banner.textContent = text;
    ui.banner.style.color = color;
    ui.banner.classList.remove("hidden");
  }

  function hideBanner() {
    ui.banner.classList.add("hidden");
  }

  function pushFeed(text, cls = "") {
    const el = document.createElement("div");
    el.className = `feed-item ${cls}`;
    el.textContent = text;
    ui.feed.prepend(el);
    while (ui.feed.children.length > 4) ui.feed.lastChild.remove();
    setTimeout(() => el.remove(), 2600);
  }

  function showHitmarker(isHead) {
    ui.hitmarker.classList.remove("hidden", "head");
    if (isHead) ui.hitmarker.classList.add("head");
    hitmarkerTimer = isHead ? 0.22 : 0.14;
  }

  function selectWeapon(idx) {
    if (idx < 0 || idx >= WEAPONS.length) return;
    player.weaponIdx = idx;
    player.reloadTimer = 0;
    const w = WEAPONS[idx];
    vmBarrel.material.color.setHex(w.color);
    vmBarrel.material.emissive.setHex(w.color);
    vmBarrel.scale.set(1, 1, idx === 1 ? 1.5 : idx === 2 ? 0.78 : 1);
    ui.slots.forEach((el, i) => el.classList.toggle("active", i === idx));
    updateHUD();
  }

  function startReload() {
    const w = WEAPONS[player.weaponIdx];
    if (player.reloadTimer > 0 || player.ammo[player.weaponIdx] >= w.mag) return;
    player.reloadTimer = w.reloadTime;
    sfx.reload();
    updateHUD();
  }

  function updateHUD() {
    const w = WEAPONS[player.weaponIdx];
    ui.playerRounds.textContent = playerRounds;
    ui.botRounds.textContent = botRounds;
    ui.roundLabel.textContent = `РАУНД ${roundNum}`;

    ui.playerHpText.textContent = Math.max(0, Math.ceil(player.hp));
    ui.playerHpFill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    ui.botHpFill.style.width = `${Math.max(0, (bot.hp / bot.maxHp) * 100)}%`;
    ui.dashFill.style.width = `${Math.min(100, (1 - player.dashCd / 1.5) * 100)}%`;

    ui.weaponName.textContent = w.name;
    ui.ammoCur.textContent = player.ammo[player.weaponIdx];
    ui.ammoMax.textContent = w.mag;
    if (player.reloadTimer > 0) {
      ui.reloadHint.textContent = "ПЕРЕЗАРЯДКА...";
      ui.reloadHint.classList.add("reloading");
    } else if (player.ammo[player.weaponIdx] === 0) {
      ui.reloadHint.textContent = "НАЖМИ [R]";
      ui.reloadHint.classList.add("reloading");
    } else {
      ui.reloadHint.textContent = "R — ПЕРЕЗАРЯДКА";
      ui.reloadHint.classList.remove("reloading");
    }
  }

  function resetRound() {
    player.x = 0;
    player.y = 0;
    player.z = 17.5;
    player.vy = 0;
    player.yaw = 0;
    player.pitch = 0;
    player.hp = player.maxHp;
    player.dashCd = 0;
    player.dashTime = 0;
    player.fireCd = 0;
    player.reloadTimer = 0;
    player.ammo = WEAPONS.map((w) => w.mag);
    player.ads = false;

    bot.x = 0;
    bot.y = 0;
    bot.z = -17.5;
    bot.hp = bot.maxHp;
    bot.fireCd = 0.8;
    bot.seeTime = 0;
    bot.strafeDir = Math.random() < 0.5 ? -1 : 1;
    botGroup.position.set(bot.x, bot.y, bot.z);
    botGroup.visible = true;

    selectWeapon(player.weaponIdx);
    showBanner(`РАУНД ${roundNum}`, "#38bdf8");
    setTimeout(() => {
      if (state === "playing") hideBanner();
    }, 1050);
    updateHUD();
  }

  function tryPointerLock() {
    try {
      const res = renderer.domElement.requestPointerLock?.();
      if (res && typeof res.catch === "function") res.catch(() => {});
    } catch (_) {}
  }

  function startMatch() {
    ensureAudio();
    roundNum = 1;
    playerRounds = 0;
    botRounds = 0;
    totalHeadshots = 0;
    totalDamage = 0;
    ui.feed.innerHTML = "";
    ui.startMenu.classList.add("hidden");
    ui.pauseMenu.classList.add("hidden");
    ui.endMenu.classList.add("hidden");
    ui.hudTop.classList.remove("hidden");
    ui.hudBottom.classList.remove("hidden");
    ui.botBarWrap.classList.remove("hidden");
    ui.crosshair.classList.remove("hidden");
    state = "playing";
    camera.rotation.order = "YXZ";
    camera.rotation.set(0, 0, 0);
    resetRound();
    tryPointerLock();
  }

  function finishRound(playerWon) {
    state = "roundEnd";
    roundEndTimer = 1.6;
    if (playerWon) {
      playerRounds += 1;
      showBanner("РАУНД ЗА ТОБОЙ!", "#4ade80");
      pushFeed("ТЫ УСТРАНИЛ РИВАЛА", "head");
      sfx.win();
      botGroup.visible = false;
    } else {
      botRounds += 1;
      showBanner("РАУНД ПРОИГРАН", "#f43f5e");
      pushFeed("РИВАЛ УСТРАНИЛ ТЕБЯ", "bad");
      sfx.lose();
    }
    updateHUD();
  }

  function finishMatch() {
    state = "matchEnd";
    document.exitPointerLock?.();
    ui.scope.classList.add("hidden");
    ui.crosshair.classList.add("hidden");
    const won = playerRounds >= TARGET_ROUNDS;
    ui.endBadge.textContent = won ? "ЧЕМПИОН АРЕНЫ" : "ПОПРОБУЙ ЕЩЁ РАЗ";
    ui.endTitle.textContent = won ? "ПОБЕДА!" : "ПОРАЖЕНИЕ";
    ui.endTitle.style.color = won ? "#4ade80" : "#f43f5e";
    ui.endScore.textContent = `${playerRounds} : ${botRounds}`;
    ui.endHeadshots.textContent = String(totalHeadshots);
    ui.endDamage.textContent = String(totalDamage);
    ui.endMenu.classList.remove("hidden");
    hideBanner();
  }

  // --- Collision ---
  function moveWithCollisions(ent, dx, dz, radius, height) {
    let nx = Math.max(-ARENA_HALF + radius, Math.min(ARENA_HALF - radius, ent.x + dx));
    for (const c of colliders) {
      if (ent.y + height > c.minY && ent.y + 0.35 < c.maxY) {
        if (nx + radius > c.minX && nx - radius < c.maxX && ent.z + radius > c.minZ && ent.z - radius < c.maxZ) {
          nx = ent.x;
          break;
        }
      }
    }
    ent.x = nx;

    let nz = Math.max(-ARENA_HALF + radius, Math.min(ARENA_HALF - radius, ent.z + dz));
    for (const c of colliders) {
      if (ent.y + height > c.minY && ent.y + 0.35 < c.maxY) {
        if (ent.x + radius > c.minX && ent.x - radius < c.maxX && nz + radius > c.minZ && nz - radius < c.maxZ) {
          nz = ent.z;
          break;
        }
      }
    }
    ent.z = nz;
  }

  function getGroundHeight(x, z, radius, curY) {
    let ground = 0;
    for (const c of colliders) {
      if (
        x + radius > c.minX &&
        x - radius < c.maxX &&
        z + radius > c.minZ &&
        z - radius < c.maxZ &&
        c.maxY <= curY + 0.55
      ) {
        if (c.maxY > ground) ground = c.maxY;
      }
    }
    return ground;
  }

  // --- Shooting ---
  const raycaster = new THREE.Raycaster();
  function firePlayerWeapon() {
    const w = WEAPONS[player.weaponIdx];
    if (player.reloadTimer > 0 || player.fireCd > 0) return;
    if (player.ammo[player.weaponIdx] <= 0) {
      startReload();
      return;
    }

    player.ammo[player.weaponIdx] -= 1;
    player.fireCd = w.fireRate;
    player.recoilKick = Math.min(0.14, player.recoilKick + 0.08);
    player.pitch = Math.min(1.42, player.pitch + w.recoil * (player.ads ? 0.55 : 1));
    muzzleFlash.visible = true;
    flashTimer = 0.045;
    w.sfx();

    let hitAny = false;
    let hitHead = false;
    let shotDamage = 0;

    for (let p = 0; p < w.pellets; p++) {
      const spreadMul = player.ads ? 0.35 : 1;
      const sx = (Math.random() - 0.5) * w.spread * 2 * spreadMul;
      const sy = (Math.random() - 0.5) * w.spread * 2 * spreadMul;

      const dir = new THREE.Vector3(sx, sy, -1).normalize();
      dir.applyEuler(camera.rotation);

      raycaster.set(camera.position, dir);
      const mapHits = raycaster.intersectObjects(mapMeshes, false);
      const botHits = bot.hp > 0 ? raycaster.intersectObjects(botHitMeshes, false) : [];

      const mapDist = mapHits.length ? mapHits[0].distance : 90;
      const tracerStart = camera.position.clone().add(new THREE.Vector3(0.18, -0.14, -0.35).applyEuler(camera.rotation));
      let tracerEnd = camera.position.clone().add(dir.clone().multiplyScalar(mapDist));

      if (botHits.length && botHits[0].distance < mapDist) {
        const hit = botHits[0];
        tracerEnd = hit.point.clone();
        const isHead = hit.object.userData.part === "head";
        const dmg = isHead ? w.headDmg : w.bodyDmg;
        bot.hp = Math.max(0, bot.hp - dmg);
        shotDamage += dmg;
        totalDamage += dmg;
        hitAny = true;
        if (isHead) {
          hitHead = true;
          totalHeadshots += 1;
        }
        bot.flashTimer = 0.1;
      }

      addTracer(tracerStart, tracerEnd, hitHead ? 0xfacc15 : w.color, 0.085);
    }

    if (hitAny) {
      showHitmarker(hitHead);
      if (hitHead) {
        sfx.headshot();
        pushFeed(`ХЭДШОТ -${shotDamage}`, "head");
      } else {
        sfx.hit();
      }
      if (bot.hp <= 0) {
        finishRound(true);
      }
    }

    if (player.ammo[player.weaponIdx] === 0 && state === "playing") {
      startReload();
    }
    updateHUD();
  }

  // --- Bot AI ---
  function updateBot(dt) {
    if (bot.hp <= 0) return;
    const cfg = DIFFS[difficulty];

    // Flash material when hit
    if (bot.flashTimer > 0) {
      bot.flashTimer -= dt;
      botBodyMat.emissive.setHex(0xffffff);
      botBodyMat.emissiveIntensity = 0.55;
    } else {
      botBodyMat.emissiveIntensity = 0;
    }

    // Face player
    const dx = player.x - bot.x;
    const dz = player.z - bot.z;
    const dist = Math.hypot(dx, dz) || 1;
    botGroup.rotation.y = Math.atan2(dx, dz);

    // Check LOS
    const origin = new THREE.Vector3(bot.x, bot.y + 1.85, bot.z);
    const target = new THREE.Vector3(player.x, player.y + 1.55, player.z);
    const dir = target.clone().sub(origin).normalize();
    raycaster.set(origin, dir);
    const obstacles = raycaster.intersectObjects(mapMeshes, false);
    const canSee = !obstacles.length || obstacles[0].distance > dist - 0.5;

    // Movement: strafe + range management
    bot.strafeTimer -= dt;
    if (bot.strafeTimer <= 0) {
      bot.strafeTimer = 0.7 + Math.random() * 1.1;
      bot.strafeDir = Math.random() < 0.5 ? -1 : 1;
    }

    const fwdX = dx / dist;
    const fwdZ = dz / dist;
    const rightX = -fwdZ;
    const rightZ = fwdX;

    let moveX = rightX * bot.strafeDir;
    let moveZ = rightZ * bot.strafeDir;
    if (dist > 14 || !canSee) {
      moveX += fwdX * 0.9;
      moveZ += fwdZ * 0.9;
    } else if (dist < 6.5) {
      moveX -= fwdX * 0.6;
      moveZ -= fwdZ * 0.6;
    }
    const len = Math.hypot(moveX, moveZ) || 1;
    moveWithCollisions(bot, (moveX / len) * cfg.speed * dt, (moveZ / len) * cfg.speed * dt, 0.55, 2.3);
    botGroup.position.set(bot.x, bot.y, bot.z);

    // Shooting
    if (canSee) {
      bot.seeTime += dt;
      bot.fireCd -= dt;
      if (bot.seeTime >= cfg.react && bot.fireCd <= 0) {
        bot.fireCd = cfg.fireDelay * (0.85 + Math.random() * 0.4);
        const start = new THREE.Vector3(bot.x, bot.y + 1.5, bot.z);
        const accuracy = player.dashTime > 0 ? cfg.acc * 0.4 : cfg.acc;
        const hit = Math.random() < accuracy;
        const end = target.clone();
        if (!hit) {
          end.x += (Math.random() - 0.5) * 3.2;
          end.y += (Math.random() - 0.5) * 1.6;
        }
        addTracer(start, end, 0xf43f5e, 0.1);
        if (hit) {
          player.hp = Math.max(0, player.hp - cfg.dmg);
          ui.damageFlash.style.opacity = "0.9";
          setTimeout(() => (ui.damageFlash.style.opacity = "0"), 140);
          sfx.hurt();
          updateHUD();
          if (player.hp <= 0) {
            finishRound(false);
          }
        }
      }
    } else {
      bot.seeTime = Math.max(0, bot.seeTime - dt * 1.5);
    }
  }

  // --- Events ---
  ui.diffBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      difficulty = btn.dataset.diff;
      ui.diffBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  ui.playBtn.addEventListener("click", startMatch);
  ui.rematchBtn.addEventListener("click", startMatch);
  ui.restartBtn.addEventListener("click", startMatch);
  ui.resumeBtn.addEventListener("click", () => {
    ui.pauseMenu.classList.add("hidden");
    state = "playing";
    tryPointerLock();
  });

  document.addEventListener("pointerlockchange", () => {
    const locked = document.pointerLockElement === renderer.domElement;
    if (!locked && state === "playing") {
      state = "paused";
      mouseDown = false;
      player.ads = false;
      ui.scope.classList.add("hidden");
      ui.pauseMenu.classList.remove("hidden");
    }
  });

  document.addEventListener("mousemove", (e) => {
    if (document.pointerLockElement !== renderer.domElement || state !== "playing") return;
    const sens = player.ads ? 0.0011 : 0.0022;
    player.yaw -= e.movementX * sens;
    player.pitch = Math.max(-1.42, Math.min(1.42, player.pitch - e.movementY * sens));
  });

  document.addEventListener("mousedown", (e) => {
    if (state !== "playing") return;
    if (document.pointerLockElement !== renderer.domElement) {
      tryPointerLock();
    }
    if (e.button === 0) {
      mouseDown = true;
      firePlayerWeapon();
    } else if (e.button === 2) {
      player.ads = true;
    }
  });

  document.addEventListener("mouseup", (e) => {
    if (e.button === 0) mouseDown = false;
    if (e.button === 2) player.ads = false;
  });

  document.addEventListener("contextmenu", (e) => {
    if (state === "playing") e.preventDefault();
  });

  document.addEventListener("wheel", (e) => {
    if (state !== "playing") return;
    const next = (player.weaponIdx + (e.deltaY > 0 ? 1 : -1) + WEAPONS.length) % WEAPONS.length;
    selectWeapon(next);
  });

  document.addEventListener("keydown", (e) => {
    if (["Space"].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if (state !== "playing") return;

    if (e.code === "Digit1") selectWeapon(0);
    if (e.code === "Digit2") selectWeapon(1);
    if (e.code === "Digit3") selectWeapon(2);
    if (e.code === "KeyR") startReload();
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      if (player.dashCd <= 0) {
        const fwdX = -Math.sin(player.yaw);
        const fwdZ = -Math.cos(player.yaw);
        const rightX = Math.cos(player.yaw);
        const rightZ = -Math.sin(player.yaw);
        let dx = 0;
        let dz = 0;
        if (keys.has("KeyW")) { dx += fwdX; dz += fwdZ; }
        if (keys.has("KeyS")) { dx -= fwdX; dz -= fwdZ; }
        if (keys.has("KeyD")) { dx += rightX; dz += rightZ; }
        if (keys.has("KeyA")) { dx -= rightX; dz -= rightZ; }
        if (dx === 0 && dz === 0) { dx = fwdX; dz = fwdZ; }
        const len = Math.hypot(dx, dz) || 1;
        player.dashVx = (dx / len) * 24;
        player.dashVz = (dz / len) * 24;
        player.dashTime = 0.17;
        player.dashCd = 1.5;
        sfx.dash();
      }
    }
  });

  document.addEventListener("keyup", (e) => keys.delete(e.code));

  // --- Main loop ---
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // Update tracers
    for (let i = tracers.length - 1; i >= 0; i--) {
      const t = tracers[i];
      t.life -= dt;
      t.line.material.opacity = Math.max(0, t.life / t.maxLife);
      if (t.life <= 0) {
        scene.remove(t.line);
        t.line.geometry.dispose();
        t.line.material.dispose();
        tracers.splice(i, 1);
      }
    }

    if (hitmarkerTimer > 0) {
      hitmarkerTimer -= dt;
      if (hitmarkerTimer <= 0) ui.hitmarker.classList.add("hidden");
    }

    if (flashTimer > 0) {
      flashTimer -= dt;
      if (flashTimer <= 0) muzzleFlash.visible = false;
    }

    if (state === "menu") {
      // Orbit camera preview around the arena
      const a = now * 0.00025;
      camera.position.set(Math.sin(a) * 19, 9.5, Math.cos(a) * 19);
      camera.lookAt(0, 1.4, 0);
      vmGroup.visible = false;
      botGroup.position.set(0, 0, -10);
      renderer.render(scene, camera);
      return;
    }

    vmGroup.visible = true;

    if (state === "roundEnd") {
      roundEndTimer -= dt;
      if (roundEndTimer <= 0) {
        if (playerRounds >= TARGET_ROUNDS || botRounds >= TARGET_ROUNDS) {
          finishMatch();
        } else {
          roundNum += 1;
          state = "playing";
          resetRound();
        }
      }
      renderer.render(scene, camera);
      return;
    }

    if (state === "playing") {
      // Timers
      player.fireCd = Math.max(0, player.fireCd - dt);
      player.dashCd = Math.max(0, player.dashCd - dt);
      player.recoilKick = Math.max(0, player.recoilKick - dt * 0.85);
      if (player.reloadTimer > 0) {
        player.reloadTimer -= dt;
        if (player.reloadTimer <= 0) {
          player.ammo[player.weaponIdx] = WEAPONS[player.weaponIdx].mag;
          updateHUD();
        }
      }

      // Optional arrow-key aiming fallback (great if pointer lock is blocked)
      if (keys.has("ArrowLeft")) player.yaw += 2.2 * dt;
      if (keys.has("ArrowRight")) player.yaw -= 2.2 * dt;
      if (keys.has("ArrowUp")) player.pitch = Math.min(1.42, player.pitch + 1.6 * dt);
      if (keys.has("ArrowDown")) player.pitch = Math.max(-1.42, player.pitch - 1.6 * dt);

      // Movement
      const fwdX = -Math.sin(player.yaw);
      const fwdZ = -Math.cos(player.yaw);
      const rightX = Math.cos(player.yaw);
      const rightZ = -Math.sin(player.yaw);
      let mx = 0;
      let mz = 0;
      if (keys.has("KeyW")) { mx += fwdX; mz += fwdZ; }
      if (keys.has("KeyS")) { mx -= fwdX; mz -= fwdZ; }
      if (keys.has("KeyD")) { mx += rightX; mz += rightZ; }
      if (keys.has("KeyA")) { mx -= rightX; mz -= rightZ; }

      if (player.dashTime > 0) {
        player.dashTime -= dt;
        moveWithCollisions(player, player.dashVx * dt, player.dashVz * dt, 0.45, 1.8);
      } else if (mx !== 0 || mz !== 0) {
        const len = Math.hypot(mx, mz);
        const speed = player.ads ? 6.2 : 9.4;
        moveWithCollisions(player, (mx / len) * speed * dt, (mz / len) * speed * dt, 0.45, 1.8);
        player.bobT += dt * 11;
      }

      // Jump & gravity
      if (keys.has("Space") && player.grounded) {
        player.vy = 8.4;
        player.grounded = false;
      }
      player.vy -= 21.5 * dt;
      player.y += player.vy * dt;
      const ground = getGroundHeight(player.x, player.z, 0.4, player.y);
      if (player.y <= ground) {
        player.y = ground;
        player.vy = 0;
        player.grounded = true;
      }

      // Auto-fire
      const w = WEAPONS[player.weaponIdx];
      if (mouseDown && w.auto) firePlayerWeapon();

      // Camera & FOV (always reset Z roll after menu lookAt!)
      camera.rotation.order = "YXZ";
      camera.rotation.set(player.pitch, player.yaw, 0);
      camera.position.set(player.x, player.y + 1.65, player.z);

      const targetFov = player.dashTime > 0 ? 86 : player.ads ? w.adsFov : 75;
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 14);
      camera.updateProjectionMatrix();

      const isScoped = player.ads && w.id === "sniper";
      ui.scope.classList.toggle("hidden", !isScoped);
      ui.crosshair.classList.toggle("hidden", isScoped);
      vmGroup.visible = !isScoped;

      // Viewmodel sway + recoil
      const bobX = Math.sin(player.bobT) * 0.012;
      const bobY = Math.abs(Math.cos(player.bobT)) * 0.012;
      vmGroup.position.set(
        player.ads ? 0 : 0.3 + bobX,
        player.ads ? -0.22 : -0.26 - bobY,
        -0.45 + player.recoilKick
      );
      vmGroup.rotation.x = player.recoilKick * 1.4;

      updateBot(dt);
      ui.dashFill.style.width = `${Math.min(100, (1 - player.dashCd / 1.5) * 100)}%`;
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
