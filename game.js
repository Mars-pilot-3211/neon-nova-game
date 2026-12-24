(() => {
  const ui = {
    container: document.getElementById("gameContainer"),
    scope: document.getElementById("scopeOverlay"),
    damageFlash: document.getElementById("damageFlash"),
    abilityAura: document.getElementById("abilityAura"),
    shieldPill: document.getElementById("shieldPill"),
    shieldText: document.getElementById("shieldText"),
    invisPill: document.getElementById("invisPill"),
    invisText: document.getElementById("invisText"),
    nadePill: document.getElementById("nadePill"),
    nadeText: document.getElementById("nadeText"),
    hookPill: document.getElementById("hookPill"),
    hookText: document.getElementById("hookText"),
    ultPill: document.getElementById("ultPill"),
    ultText: document.getElementById("ultText"),
    crosshair: document.getElementById("crosshair"),
    hitmarker: document.getElementById("hitmarker"),
    feed: document.getElementById("feed"),
    hudTop: document.getElementById("hudTop"),
    rangeHud: document.getElementById("rangeHud"),
    rangeHits: document.getElementById("rangeHits"),
    rangeHeads: document.getElementById("rangeHeads"),
    hudBottom: document.getElementById("hudBottom"),
    playerPill: document.getElementById("playerPill"),
    botPill: document.getElementById("botPill"),
    botBarWrap: document.getElementById("botBarWrap"),
    botHpFill: document.getElementById("botHpFill"),
    mapTag: document.getElementById("mapTag"),
    playerRounds: document.getElementById("playerRounds"),
    botRounds: document.getElementById("botRounds"),
    roundLabel: document.getElementById("roundLabel"),
    matchStateLabel: document.getElementById("matchStateLabel"),
    playerHpText: document.getElementById("playerHpText"),
    playerHpFill: document.getElementById("playerHpFill"),
    dashFill: document.getElementById("dashFill"),
    weaponsStrip: document.getElementById("weaponsStrip"),
    weaponName: document.getElementById("weaponName"),
    ammoCur: document.getElementById("ammoCur"),
    ammoMax: document.getElementById("ammoMax"),
    reloadHint: document.getElementById("reloadHint"),
    banner: document.getElementById("banner"),
    startMenu: document.getElementById("startMenu"),
    shopMenu: document.getElementById("shopMenu"),
    pauseMenu: document.getElementById("pauseMenu"),
    endMenu: document.getElementById("endMenu"),
    menuKeys: document.getElementById("menuKeys"),
    menuStreak: document.getElementById("menuStreak"),
    shopKeys: document.getElementById("shopKeys"),
    loadoutBar: document.getElementById("loadoutBar"),
    shopBody: document.getElementById("shopBody"),
    playBtn: document.getElementById("playBtn"),
    onlineBtn: document.getElementById("onlineBtn"),
    onlineMenu: document.getElementById("onlineMenu"),
    hostRoomBtn: document.getElementById("hostRoomBtn"),
    roomInfo: document.getElementById("roomInfo"),
    roomCodeText: document.getElementById("roomCodeText"),
    copyLinkBtn: document.getElementById("copyLinkBtn"),
    roomStatus: document.getElementById("roomStatus"),
    joinCodeInput: document.getElementById("joinCodeInput"),
    joinRoomBtn: document.getElementById("joinRoomBtn"),
    closeOnlineBtn: document.getElementById("closeOnlineBtn"),
    dmgLayer: document.getElementById("dmgLayer"),
    splitBtn: document.getElementById("splitBtn"),
    rangeBtn: document.getElementById("rangeBtn"),
    splitUI: document.getElementById("splitUI"),
    p1HpText: document.getElementById("p1HpText"),
    p1Weapon: document.getElementById("p1Weapon"),
    p1Ammo: document.getElementById("p1Ammo"),
    p2HpText: document.getElementById("p2HpText"),
    p2Weapon: document.getElementById("p2Weapon"),
    p2Ammo: document.getElementById("p2Ammo"),
    openShopBtn: document.getElementById("openShopBtn"),
    closeShopBtn: document.getElementById("closeShopBtn"),
    resumeBtn: document.getElementById("resumeBtn"),
    toMenuBtn: document.getElementById("toMenuBtn"),
    rematchBtn: document.getElementById("rematchBtn"),
    endMenuBtn: document.getElementById("endMenuBtn"),
    mapCards: Array.from(document.querySelectorAll(".map-card")),
    diffBtns: Array.from(document.querySelectorAll(".diff-btn")),
    tabBtns: Array.from(document.querySelectorAll(".tab-btn")),
    endBadge: document.getElementById("endBadge"),
    endTitle: document.getElementById("endTitle"),
    endScore: document.getElementById("endScore"),
    endHeadshots: document.getElementById("endHeadshots"),
    endReward: document.getElementById("endReward"),
  };

  // --- Weapons Catalog (Rivals style) ---
  const WEAPON_CATALOG = {
    ar: {
      id: "ar", name: "ASSAULT RIFLE", short: "AR", price: 0,
      desc: "Классический автомат для любой дистанции.",
      mag: 25, fireRate: 0.105, reloadTime: 1.2, bodyDmg: 22, headDmg: 42,
      pellets: 1, spread: 0.008, auto: true, recoil: 0.012, adsFov: 58,
      barrelLen: 0.44, bodySize: [0.11, 0.13, 0.56], hasScope: false, melee: false,
    },
    sniper: {
      id: "sniper", name: "SNIPER RIFLE", short: "SNIPER", price: 0,
      desc: "Оптический прицел на ПКМ. Ваншот в голову!",
      mag: 5, fireRate: 0.9, reloadTime: 1.65, bodyDmg: 78, headDmg: 150,
      pellets: 1, spread: 0.001, auto: false, recoil: 0.052, adsFov: 26,
      barrelLen: 0.72, bodySize: [0.1, 0.12, 0.68], hasScope: true, melee: false,
    },
    shotgun: {
      id: "shotgun", name: "SHOTGUN", short: "SHOTGUN", price: 25,
      desc: "6 дробин за выстрел. Разносит вблизи.",
      mag: 6, fireRate: 0.56, reloadTime: 1.4, bodyDmg: 15, headDmg: 25,
      pellets: 6, spread: 0.058, auto: false, recoil: 0.042, adsFov: 62,
      barrelLen: 0.42, bodySize: [0.13, 0.15, 0.54], hasScope: false, melee: false,
    },
    revolver: {
      id: "revolver", name: "REVOLVER", short: "REVOLVER", price: 35,
      desc: "Легендарный Rivals револьвер. Смертельный хэдшот!",
      mag: 6, fireRate: 0.34, reloadTime: 1.15, bodyDmg: 42, headDmg: 105,
      pellets: 1, spread: 0.003, auto: false, recoil: 0.036, adsFov: 56,
      barrelLen: 0.25, bodySize: [0.08, 0.11, 0.32], hasScope: false, melee: false,
    },
    smg: {
      id: "smg", name: "VECTOR SMG", short: "SMG", price: 45,
      desc: "Ультра-быстрая стрельба для пуша.",
      mag: 32, fireRate: 0.068, reloadTime: 1.05, bodyDmg: 16, headDmg: 30,
      pellets: 1, spread: 0.015, auto: true, recoil: 0.008, adsFov: 60,
      barrelLen: 0.3, bodySize: [0.1, 0.14, 0.42], hasScope: false, melee: false,
    },
    knife: {
      id: "knife", name: "KATANA", short: "KATANA", price: 0,
      desc: "Ближний бой: быстрый рывок + огромный урон!",
      mag: 1, fireRate: 0.38, reloadTime: 0, bodyDmg: 65, headDmg: 110,
      pellets: 1, spread: 0, auto: false, recoil: 0, adsFov: 75,
      barrelLen: 0.65, bodySize: [0.04, 0.06, 0.72], hasScope: false, melee: true,
    },
  };

  // --- Skin Wraps Catalog ---
  const SKINS = [
    { id: "classic", name: "Classic", rarity: "common", price: 0, body: 0x1e293b, accent: 0x38bdf8, css: "#38bdf8", desc: "Базовый тактический врап." },
    { id: "cyan", name: "Neon Cyan", rarity: "rare", price: 25, body: 0x0f172a, accent: 0x22d3ee, css: "#22d3ee", desc: "Яркий электрический неон." },
    { id: "crimson", name: "Crimson", rarity: "rare", price: 30, body: 0x240a10, accent: 0xf43f5e, css: "#f43f5e", desc: "Алая агрессия." },
    { id: "emerald", name: "Emerald", rarity: "rare", price: 30, body: 0x052e16, accent: 0x4ade80, css: "#4ade80", desc: "Ядовитый изумруд." },
    { id: "obsidian", name: "Obsidian", rarity: "epic", price: 45, body: 0x09090b, accent: 0x94a3b8, css: "#94a3b8", desc: "Тёмный матовый обсидиан." },
    { id: "violet", name: "Galaxy", rarity: "epic", price: 50, body: 0x1e1b4b, accent: 0xc084fc, css: "#c084fc", desc: "Космический фиолетовый блеск." },
    { id: "gold", name: "Gold Luxe", rarity: "legendary", price: 80, body: 0x292524, accent: 0xfacc15, css: "#facc15", desc: "Легендарное золото чемпиона!" },
  ];

  const CASE_PRICE = 25;

  // --- Persistent Save ---
  const SAVE_KEY = "rivals_arena_save_v2";
  const defaultSave = {
    keys: 120,
    streak: 0,
    ownedWeapons: ["ar", "sniper", "shotgun", "knife"],
    loadout: ["ar", "sniper", "shotgun", "knife"],
    ownedSkins: ["classic"],
    activeSkin: "classic",
    selectedMap: "neon",
  };
  let save;
  try {
    save = { ...defaultSave, ...JSON.parse(localStorage.getItem(SAVE_KEY) || "{}") };
    if (!Array.isArray(save.loadout) || save.loadout.length !== 4) {
      save.loadout = ["ar", "sniper", "shotgun", "knife"];
    }
    if (!save.ownedWeapons.includes("knife")) save.ownedWeapons.push("knife");
  } catch (_) {
    save = { ...defaultSave };
  }
  function persist() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    ui.menuKeys.textContent = save.keys;
    ui.menuStreak.textContent = save.streak;
    ui.shopKeys.textContent = save.keys;
  }
  persist();

  const getSkin = () => SKINS.find((s) => s.id === save.activeSkin) || SKINS[0];
  const getLoadoutWeapon = (slot) => WEAPON_CATALOG[save.loadout[slot]] || WEAPON_CATALOG.ar;

  // --- Audio ---
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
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
    o.connect(g); g.connect(audioCtx.destination);
    o.start(now); o.stop(now + dur);
  }
  function playWeaponSfx(id) {
    if (id === "sniper") { tone(185, 38, 0.28, "sawtooth", 0.14); tone(980, 260, 0.08, "triangle", 0.07); }
    else if (id === "shotgun") { tone(145, 36, 0.2, "square", 0.12); tone(320, 75, 0.1, "sawtooth", 0.08); }
    else if (id === "revolver") { tone(210, 55, 0.18, "sawtooth", 0.12); }
    else if (id === "smg") { tone(320, 110, 0.05, "triangle", 0.06); }
    else if (id === "knife") { tone(620, 190, 0.1, "triangle", 0.09); }
    else { tone(240, 82, 0.075, "sawtooth", 0.07); }
  }
  const sfx = {
    hit: () => tone(860, 520, 0.05, "triangle", 0.07),
    headshot: () => { tone(1320, 1760, 0.09, "sine", 0.12); setTimeout(() => tone(1760, 2200, 0.12, "sine", 0.09), 55); },
    reload: () => tone(420, 620, 0.1, "triangle", 0.06),
    dash: () => tone(300, 720, 0.11, "sine", 0.06),
    hurt: () => tone(170, 65, 0.16, "sawtooth", 0.1),
    buy: () => { tone(660, 990, 0.09, "triangle", 0.09); setTimeout(() => tone(990, 1320, 0.12, "sine", 0.08), 80); },
    mp: () => { tone(440, 660, 0.16, "triangle", 0.1); setTimeout(() => tone(554, 880, 0.24, "triangle", 0.1), 130); },
    win: () => { tone(523, 659, 0.14, "triangle", 0.09); setTimeout(() => tone(659, 880, 0.22, "triangle", 0.09), 110); },
    lose: () => { tone(310, 210, 0.18, "sawtooth", 0.08); setTimeout(() => tone(210, 120, 0.26, "sawtooth", 0.08), 140); },
  };

  // --- Difficulty ---
  const DIFFS = {
    easy: { acc: 0.32, fireDelay: 0.52, speed: 5.8, react: 0.45, dmg: 9 },
    normal: { acc: 0.54, fireDelay: 0.33, speed: 7.4, react: 0.25, dmg: 12 },
    pro: { acc: 0.74, fireDelay: 0.21, speed: 8.9, react: 0.14, dmg: 15 },
  };
  let difficulty = "normal";

  // --- Three.js Scene ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.05, 180);
  camera.rotation.order = "YXZ";
  scene.add(camera);
  const camera2 = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.05, 180);
  camera2.rotation.order = "YXZ";
  scene.add(camera2);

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

  const hemi = new THREE.HemisphereLight(0xffffff, 0x64748b, 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff7ed, 0.95);
  sun.position.set(18, 34, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2; sun.shadow.camera.far = 95;
  sun.shadow.camera.left = -30; sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
  scene.add(sun);

  // --- Dynamic Maps + Training Range ---
  const ARENA_HALF = 22;
  const mapGroup = new THREE.Group();
  scene.add(mapGroup);
  let colliders = [];
  let mapMeshes = [];
  let rangeTargets = []; // { group, head, body, baseX, moveAmp, speed, phase, hp, respawnTimer }
  let rangeHitMeshes = [];

  function makeFloorTexture(bg, line, accent) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = bg; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = line; x.lineWidth = 4; x.strokeRect(2, 2, 252, 252);
    x.fillStyle = accent; x.fillRect(10, 10, 8, 8);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    return tex;
  }

  function addMapBox(x, y, z, w, h, d, color, isCover = true, emissive = 0x000000, eInt = 0) {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.1, emissive, emissiveIntensity: eInt });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true; mesh.receiveShadow = true;
    mapGroup.add(mesh);
    if (isCover) {
      mapMeshes.push(mesh);
      colliders.push({ minX: x - w / 2, maxX: x + w / 2, minY: y - h / 2, maxY: y + h / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    }
    return mesh;
  }

  function spawnRangeTarget(x, z, moveAmp = 0, speed = 1.6) {
    const g = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45 });
    const hMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.45), bMat);
    body.position.y = 1.25; body.castShadow = true; body.userData = { part: "body" };
    g.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), hMat);
    head.position.y = 2.15; head.castShadow = true; head.userData = { part: "head" };
    g.add(head);

    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.35), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    legs.position.y = 0.32; g.add(legs);

    g.position.set(x, 0, z);
    mapGroup.add(g);

    const t = { group: g, head, body, baseX: x, moveAmp, speed, phase: Math.random() * 6, hp: 100, respawn: 0 };
    body.userData.target = t;
    head.userData.target = t;
    rangeTargets.push(t);
    rangeHitMeshes.push(head, body);
  }

  function buildMap(mapId) {
    while (mapGroup.children.length) mapGroup.remove(mapGroup.children[0]);
    colliders = []; mapMeshes = []; rangeTargets = []; rangeHitMeshes = [];
    ui.mapTag.textContent = mapId.toUpperCase();

    if (mapId === "range") {
      scene.background = new THREE.Color(0xdbeafe);
      scene.fog = new THREE.Fog(0xdbeafe, 40, 105);
      hemi.color.setHex(0xffffff); hemi.groundColor.setHex(0x64748b); hemi.intensity = 0.95;
      sun.color.setHex(0xfff7ed); sun.intensity = 0.95;

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
        new THREE.MeshStandardMaterial({ map: makeFloorTexture("#f1f5f9", "#cbd5e1", "#22c55e"), roughness: 0.85 })
      );
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; mapGroup.add(floor);

      // Firing line markers
      const line = new THREE.Mesh(new THREE.PlaneGeometry(ARENA_HALF * 2, 0.45), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      line.rotation.x = -Math.PI / 2; line.position.set(0, 0.02, 11); mapGroup.add(line);

      // Walls
      addMapBox(0, 2.5, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x334155);
      addMapBox(0, 2.5, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x334155);
      addMapBox(-ARENA_HALF - 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x334155);
      addMapBox(ARENA_HALF + 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x334155);

      // Low benches / crates for movement practice
      addMapBox(-10, 0.7, 13, 3.5, 1.4, 1.8, 0x475569);
      addMapBox(10, 0.7, 13, 3.5, 1.4, 1.8, 0x475569);

      // Targets: near, mid moving, far sniper moving
      spawnRangeTarget(-8, 4, 0, 0);
      spawnRangeTarget(0, 4, 0, 0);
      spawnRangeTarget(8, 4, 0, 0);
      spawnRangeTarget(-6, -4, 4.5, 2.0);
      spawnRangeTarget(6, -4, 4.5, 2.4);
      spawnRangeTarget(0, -14, 7.5, 1.8);
      return;
    }

    if (mapId === "docks") {
      scene.background = new THREE.Color(0xfdba74);
      scene.fog = new THREE.Fog(0xfb923c, 36, 95);
      hemi.color.setHex(0xfff7ed); hemi.groundColor.setHex(0x475569); hemi.intensity = 0.85;
      sun.color.setHex(0xfde68a); sun.intensity = 1.05;

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
        new THREE.MeshStandardMaterial({ map: makeFloorTexture("#cbd5e1", "#94a3b8", "#f97316"), roughness: 0.85 })
      );
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; mapGroup.add(floor);

      addMapBox(0, 2.5, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x334155);
      addMapBox(0, 2.5, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x334155);
      addMapBox(-ARENA_HALF - 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x334155);
      addMapBox(ARENA_HALF + 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x334155);

      addMapBox(-6.5, 1.4, 0, 3.2, 2.8, 7.2, 0xea580c);
      addMapBox(6.5, 1.4, 0, 3.2, 2.8, 7.2, 0x0284c7);
      addMapBox(0, 0.7, 0, 4.4, 1.4, 4.4, 0x475569);
      addMapBox(-13, 1.3, 8.5, 3.2, 2.6, 5.2, 0x0f766e);
      addMapBox(13, 1.3, -8.5, 3.2, 2.6, 5.2, 0x0f766e);
      addMapBox(-2.5, 1.0, 11, 4.2, 2.0, 1.5, 0x1e293b);
      addMapBox(2.5, 1.0, -11, 4.2, 2.0, 1.5, 0x1e293b);
      addMapBox(11, 0.9, 12, 3.5, 1.8, 3.5, 0xf59e0b);
      addMapBox(-11, 0.9, -12, 3.5, 1.8, 3.5, 0xf59e0b);
    } else if (mapId === "neon") {
      scene.background = new THREE.Color(0x090b1f);
      scene.fog = new THREE.Fog(0x090b1f, 32, 90);
      hemi.color.setHex(0xc4b5fd); hemi.groundColor.setHex(0x0f172a); hemi.intensity = 0.85;
      sun.color.setHex(0x38bdf8); sun.intensity = 0.9;

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
        new THREE.MeshStandardMaterial({ map: makeFloorTexture("#0f172a", "#1e293b", "#22d3ee"), roughness: 0.7 })
      );
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; mapGroup.add(floor);

      addMapBox(0, 2.5, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x1e1b4b);
      addMapBox(0, 2.5, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x1e1b4b);
      addMapBox(-ARENA_HALF - 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x1e1b4b);
      addMapBox(ARENA_HALF + 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x1e1b4b);
      addMapBox(0, 5.1, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 0.3, 1.1, 0xf43f5e, false, 0xf43f5e, 0.7);
      addMapBox(0, 5.1, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 0.3, 1.1, 0x22d3ee, false, 0x22d3ee, 0.7);

      addMapBox(0, 0.85, 0, 7.5, 1.7, 3.6, 0x1e1b4b, true, 0xa855f7, 0.25);
      addMapBox(-9, 1.6, 0, 2.2, 3.2, 2.2, 0x0f172a, true, 0x22d3ee, 0.4);
      addMapBox(9, 1.6, 0, 2.2, 3.2, 2.2, 0x0f172a, true, 0xf43f5e, 0.4);
      addMapBox(-5, 1.0, 9.5, 3.8, 2.0, 1.2, 0x1e293b, true, 0x22d3ee, 0.22);
      addMapBox(5, 1.0, 9.5, 3.8, 2.0, 1.2, 0x1e293b, true, 0x22d3ee, 0.22);
      addMapBox(-5, 1.0, -9.5, 3.8, 2.0, 1.2, 0x1e293b, true, 0xf43f5e, 0.22);
      addMapBox(5, 1.0, -9.5, 3.8, 2.0, 1.2, 0x1e293b, true, 0xf43f5e, 0.22);
      addMapBox(-15, 0.9, 12, 3, 1.8, 3, 0x312e81);
      addMapBox(15, 0.9, 12, 3, 1.8, 3, 0x312e81);
      addMapBox(-15, 0.9, -12, 3, 1.8, 3, 0x312e81);
      addMapBox(15, 0.9, -12, 3, 1.8, 3, 0x312e81);
    } else {
      scene.background = new THREE.Color(0xcce4f6);
      scene.fog = new THREE.Fog(0xcce4f6, 36, 98);
      hemi.color.setHex(0xffffff); hemi.groundColor.setHex(0x64748b); hemi.intensity = 0.95;
      sun.color.setHex(0xfff7ed); sun.intensity = 0.95;

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
        new THREE.MeshStandardMaterial({ map: makeFloorTexture("#e2e8f0", "#cbd5e1", "#38bdf8"), roughness: 0.85 })
      );
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; mapGroup.add(floor);

      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(ARENA_HALF * 2, 0.4), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      stripe.rotation.x = -Math.PI / 2; stripe.position.y = 0.015; mapGroup.add(stripe);

      addMapBox(0, 2.5, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x334155);
      addMapBox(0, 2.5, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 5, 1, 0x334155);
      addMapBox(-ARENA_HALF - 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x334155);
      addMapBox(ARENA_HALF + 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, 0x334155);
      addMapBox(0, 5.1, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 0.28, 1.1, 0xf43f5e, false);
      addMapBox(0, 5.1, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 0.28, 1.1, 0x38bdf8, false);

      addMapBox(-30, 8, -28, 6, 16, 6, 0x94a3b8, false);
      addMapBox(30, 10, -28, 6, 20, 6, 0x94a3b8, false);
      addMapBox(-30, 7, 28, 6, 14, 6, 0x94a3b8, false);
      addMapBox(30, 9, 28, 6, 18, 6, 0x94a3b8, false);

      addMapBox(0, 0.9, 0, 6.2, 1.8, 3.6, 0x475569);
      addMapBox(0, 0.45, 2.4, 3.6, 0.9, 1.4, 0x64748b);
      addMapBox(0, 0.45, -2.4, 3.6, 0.9, 1.4, 0x64748b);

      addMapBox(-9, 1.45, 0, 2.2, 2.9, 6.4, 0x1e293b);
      addMapBox(9, 1.45, 0, 2.2, 2.9, 6.4, 0x1e293b);

      addMapBox(-4.6, 1.0, 9.5, 3.8, 2.0, 1.4, 0x0284c7);
      addMapBox(4.6, 1.0, 9.5, 3.8, 2.0, 1.4, 0x0284c7);
      addMapBox(0, 0.65, 14, 2.8, 1.3, 1.5, 0x64748b);

      addMapBox(-4.6, 1.0, -9.5, 3.8, 2.0, 1.4, 0xe11d48);
      addMapBox(4.6, 1.0, -9.5, 3.8, 2.0, 1.4, 0xe11d48);
      addMapBox(0, 0.65, -14, 2.8, 1.3, 1.5, 0x64748b);

      addMapBox(-15, 0.9, 13, 3, 1.8, 3, 0x475569);
      addMapBox(15, 0.9, 13, 3, 1.8, 3, 0x475569);
      addMapBox(-15, 0.9, -13, 3, 1.8, 3, 0x475569);
      addMapBox(15, 0.9, -13, 3, 1.8, 3, 0x475569);
    }
  }
  buildMap(save.selectedMap);

  // --- Weapon Viewmodel ---
  const vmGroup = new THREE.Group();
  camera.add(vmGroup);
  const vmBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
  const vmAccentMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.42 });

  const vmBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.56), vmBodyMat);
  vmGroup.add(vmBody);
  const vmAccent = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.03, 0.46), vmAccentMat);
  vmAccent.position.set(0, 0.02, -0.02); vmGroup.add(vmAccent);
  const vmBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.44), vmAccentMat);
  vmBarrel.position.set(0, 0.04, -0.36); vmGroup.add(vmBarrel);
  const vmScope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 10), vmBodyMat);
  vmScope.rotation.x = Math.PI / 2; vmScope.position.set(0, 0.1, -0.06); vmGroup.add(vmScope);
  const vmGrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.09), vmBodyMat);
  vmGrip.rotation.x = 0.25; vmGrip.position.set(0, -0.1, 0.14); vmGroup.add(vmGrip);

  // Magazine + Hands/Sleeves for Rivals-style first-person feel
  const vmMag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.08), vmAccentMat);
  vmMag.position.set(0, -0.13, -0.02); vmMag.rotation.x = 0.18; vmGroup.add(vmMag);
  const handMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.11), handMat);
  rightHand.position.set(0.02, -0.12, 0.16); vmGroup.add(rightHand);
  const rightSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.28), sleeveMat);
  rightSleeve.position.set(0.05, -0.16, 0.34); vmGroup.add(rightSleeve);
  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), handMat);
  leftHand.position.set(-0.07, -0.07, -0.18); vmGroup.add(leftHand);
  const leftSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.24), sleeveMat);
  leftSleeve.position.set(-0.18, -0.14, -0.05); leftSleeve.rotation.y = -0.45; vmGroup.add(leftSleeve);

  const muzzleFlash = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  muzzleFlash.position.set(0, 0.04, -0.62); muzzleFlash.visible = false; vmGroup.add(muzzleFlash);
  vmGroup.position.set(0.3, -0.26, -0.45);

  function applySkinAndWeaponVisual(w) {
    const sk = getSkin();
    vmBodyMat.color.setHex(sk.body);
    vmAccentMat.color.setHex(sk.accent);
    vmAccentMat.emissive.setHex(sk.accent);
    vmBody.scale.set(w.bodySize[0] / 0.11, w.bodySize[1] / 0.13, w.bodySize[2] / 0.56);
    vmBarrel.scale.set(w.melee ? 0.5 : 1, w.melee ? 2.2 : 1, w.barrelLen / 0.44);
    vmBarrel.position.z = w.melee ? -0.32 : -0.16 - w.barrelLen / 2;
    vmScope.visible = !!w.hasScope;
    vmGrip.visible = !w.melee;
    vmMag.visible = !w.melee && w.id !== "revolver" && w.id !== "shotgun";
    leftHand.visible = !w.melee;
    leftSleeve.visible = !w.melee;
    muzzleFlash.position.z = vmBarrel.position.z - w.barrelLen / 2 - 0.06;
  }

  // --- Rival Bot ---
  const botGroup = new THREE.Group();
  const botBodyMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
  const botDarkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

  const botTorso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.52), botBodyMat);
  botTorso.position.y = 1.25; botTorso.castShadow = true; botTorso.userData.part = "body"; botGroup.add(botTorso);
  const botHead = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), new THREE.MeshStandardMaterial({ color: 0xffe4e6, roughness: 0.4 }));
  botHead.position.y = 2.12; botHead.castShadow = true; botHead.userData.part = "head"; botGroup.add(botHead);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  visor.position.set(0, 2.14, 0.28); botGroup.add(visor);
  const botLegs = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.7, 0.44), botDarkMat);
  botLegs.position.y = 0.35; botLegs.castShadow = true; botLegs.userData.part = "body"; botGroup.add(botLegs);
  const botGun = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.8), botDarkMat);
  botGun.position.set(0.52, 1.4, 0.38); botGroup.add(botGun);
  scene.add(botGroup);
  const botHitMeshes = [botHead, botTorso, botLegs];

  // --- Player 1 Avatar (visible to Player 2 in Split-Screen) ---
  const p1Group = new THREE.Group();
  const p1BodyMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45 });
  const p1Torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.52), p1BodyMat);
  p1Torso.position.y = 1.25; p1Torso.castShadow = true; p1Torso.userData.part = "body"; p1Group.add(p1Torso);
  const p1Head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.4 }));
  p1Head.position.y = 2.12; p1Head.castShadow = true; p1Head.userData.part = "head"; p1Group.add(p1Head);
  const p1Visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  p1Visor.position.set(0, 2.14, 0.28); p1Group.add(p1Visor);
  const p1Legs = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.7, 0.44), botDarkMat);
  p1Legs.position.y = 0.35; p1Legs.castShadow = true; p1Legs.userData.part = "body"; p1Group.add(p1Legs);
  p1Group.visible = false;
  scene.add(p1Group);
  const p1HitMeshes = [p1Head, p1Torso, p1Legs];

  // --- Tracers, Sparks & Grenades ---
  const tracers = [];
  const sparks = [];
  const grenades = [];
  function addTracer(start, end, color = 0xfef08a, life = 0.085) {
    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    tracers.push({ line, life, maxLife: life });
  }
  function addSparks(pos, color = 0xfacc15, count = 8) {
    const mat = new THREE.MeshBasicMaterial({ color });
    const geo = new THREE.BoxGeometry(0.09, 0.09, 0.09);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      scene.add(m);
      sparks.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 9,
        vy: Math.random() * 6 + 1,
        vz: (Math.random() - 0.5) * 9,
        life: 0.28 + Math.random() * 0.2,
      });
    }
  }
  function showDmgPopup(dmg, isHead) {
    const el = document.createElement("div");
    el.className = `dmg-pop${isHead ? " head" : ""}`;
    el.textContent = isHead ? `-${dmg}!` : `-${dmg}`;
    el.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 70)}px`);
    ui.dmgLayer.appendChild(el);
    setTimeout(() => el.remove(), 660);
  }

  // --- State ---
  let state = "menu"; // menu | playing | range | roundEnd | paused | matchEnd
  let mode = "duel"; // duel | range
  let roundNum = 1;
  let playerRounds = 0;
  let botRounds = 0;
  const TARGET_ROUNDS = 5;
  let totalHeadshots = 0;
  let matchKeys = 0;
  let rangeHitsCount = 0;
  let rangeHeadsCount = 0;

  const player = {
    x: 0, y: 0, z: 17.5, vy: 0, yaw: 0, pitch: 0,
    hp: 100, maxHp: 100, grounded: true, jumpsLeft: 2,
    slideTime: 0, slideCd: 0, slideVx: 0, slideVz: 0,
    shieldTime: 0, shieldCd: 0, invisTime: 0, invisCd: 0, nadeCd: 0,
    hookCd: 0, hookTime: 0, hookTarget: null,
    ultCharge: 0, ultTime: 0,
    equipAnim: 0,
    dashCd: 0, dashTime: 0, dashVx: 0, dashVz: 0,
    slotIdx: 0, ammo: [25, 5, 6, 1],
    fireCd: 0, reloadTimer: 0, recoilKick: 0, slashAnim: 0, bobT: 0, ads: false,
  };
  const bot = {
    x: 0, y: 0, z: -17.5, vy: 0, yaw: Math.PI, grounded: true, hp: 100, maxHp: 100,
    strafeDir: 1, strafeTimer: 1.2, fireCd: 0.7, seeTime: 0, flashTimer: 0,
    slotIdx: 0, ammo: [25, 5, 6, 1], reloadTimer: 0, dashCd: 0, dashTime: 0, dashVx: 0, dashVz: 0,
  };

  const keys = new Set();
  let mouseDown = false;
  let flashTimer = 0;
  let hitmarkerTimer = 0;
  let roundEndTimer = 0;

  // --- Helpers ---
  function renderWeaponsStrip() {
    ui.weaponsStrip.innerHTML = save.loadout
      .map((wid, i) => {
        const w = WEAPON_CATALOG[wid] || WEAPON_CATALOG.ar;
        return `<div class="slot ${i === player.slotIdx ? "active" : ""}" data-slot="${i}"><kbd>${i + 1}</kbd><span>${w.short}</span></div>`;
      })
      .join("");
  }
  function showBanner(text, color = "#fff") { ui.banner.textContent = text; ui.banner.style.color = color; ui.banner.classList.remove("hidden"); }
  function hideBanner() { ui.banner.classList.add("hidden"); }
  function pushFeed(text, cls = "") {
    const el = document.createElement("div");
    el.className = `feed-item ${cls}`; el.textContent = text;
    ui.feed.prepend(el);
    while (ui.feed.children.length > 4) ui.feed.lastChild.remove();
    setTimeout(() => el.remove(), 2600);
  }
  function showHitmarker(isHead) {
    ui.hitmarker.classList.remove("hidden", "head");
    if (isHead) ui.hitmarker.classList.add("head");
    hitmarkerTimer = isHead ? 0.22 : 0.14;
  }

  function selectSlot(idx) {
    if (idx < 0 || idx > 3) return;
    player.slotIdx = idx;
    player.reloadTimer = 0;
    player.equipAnim = 0.22;
    const w = getLoadoutWeapon(idx);
    applySkinAndWeaponVisual(w);
    renderWeaponsStrip();
    updateHUD();
  }
  function startReload() {
    const w = getLoadoutWeapon(player.slotIdx);
    if (w.melee || player.reloadTimer > 0 || player.ammo[player.slotIdx] >= w.mag) return;
    player.reloadTimer = w.reloadTime;
    sfx.reload();
    updateHUD();
  }

  function updateHUD() {
    const w = getLoadoutWeapon(player.slotIdx);
    ui.playerRounds.textContent = playerRounds;
    ui.botRounds.textContent = botRounds;
    ui.roundLabel.textContent = `РАУНД ${roundNum}`;

    const isMP = playerRounds === TARGET_ROUNDS - 1 || botRounds === TARGET_ROUNDS - 1;
    ui.playerPill.classList.toggle("matchpoint", playerRounds === TARGET_ROUNDS - 1);
    ui.botPill.classList.toggle("matchpoint", botRounds === TARGET_ROUNDS - 1);
    ui.matchStateLabel.textContent = isMP ? "МАТЧ ПОИНТ!" : "ДО 5 ПОБЕД";
    ui.matchStateLabel.classList.toggle("mp", isMP);

    ui.rangeHits.textContent = rangeHitsCount;
    ui.rangeHeads.textContent = rangeHeadsCount;

    ui.playerHpText.textContent = Math.max(0, Math.ceil(player.hp));
    ui.playerHpFill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    ui.botHpFill.style.width = `${Math.max(0, (bot.hp / bot.maxHp) * 100)}%`;
    ui.dashFill.style.width = `${Math.min(100, (1 - player.dashCd / 1.5) * 100)}%`;

    ui.weaponName.textContent = w.name;
    ui.ammoCur.textContent = w.melee ? "∞" : player.ammo[player.slotIdx];
    ui.ammoMax.textContent = w.melee ? "∞" : w.mag;
    if (w.melee) {
      ui.reloadHint.textContent = "ЛКМ — УДАР";
      ui.reloadHint.classList.remove("reloading");
    } else if (player.reloadTimer > 0) {
      ui.reloadHint.textContent = "ПЕРЕЗАРЯДКА...";
      ui.reloadHint.classList.add("reloading");
    } else if (player.ammo[player.slotIdx] === 0) {
      ui.reloadHint.textContent = "НАЖМИ [R]";
      ui.reloadHint.classList.add("reloading");
    } else {
      ui.reloadHint.textContent = "R — ПЕРЕЗАРЯДКА";
      ui.reloadHint.classList.remove("reloading");
    }
  }

  function tryPointerLock() {
    try {
      const r = renderer.domElement.requestPointerLock?.();
      if (r && typeof r.catch === "function") r.catch(() => {});
    } catch (_) {}
  }

  // --- Online 1v1 (PeerJS WebRTC) ---
  let peer = null;
  let conn = null;
  let isHost = false;
  let netSendTimer = 0;

  function setupConnection(c) {
    conn = c;
    c.on("open", () => {
      ui.roomStatus.textContent = "Соперник подключён! Старт...";
      if (isHost) {
        c.send({ type: "start", map: save.selectedMap });
      }
      setTimeout(() => {
        ui.onlineMenu.classList.add("hidden");
        startMatch("online");
      }, 350);
    });
    c.on("data", (msg) => {
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "start") {
        if (msg.map) save.selectedMap = msg.map;
        ui.onlineMenu.classList.add("hidden");
        startMatch("online");
      } else if (msg.type === "state") {
        bot.x = msg.x; bot.y = msg.y; bot.z = msg.z; bot.yaw = msg.yaw;
        botGroup.position.set(bot.x, bot.y, bot.z);
        botGroup.rotation.y = bot.yaw + Math.PI;
      } else if (msg.type === "shoot") {
        addTracer(
          new THREE.Vector3(msg.sx, msg.sy, msg.sz),
          new THREE.Vector3(msg.ex, msg.ey, msg.ez),
          0xf43f5e,
          0.09
        );
      } else if (msg.type === "hit") {
        if (player.shieldTime > 0) {
          sfx.hit();
          pushFeed("ЩИТ ЗАБЛОКИРОВАЛ!", "head");
          return;
        }
        player.hp = Math.max(0, player.hp - msg.dmg);
        ui.damageFlash.style.opacity = "0.9";
        setTimeout(() => (ui.damageFlash.style.opacity = "0"), 140);
        sfx.hurt();
        updateHUD();
        if (player.hp <= 0 && state === "playing") {
          conn.send({ type: "dead" });
          finishRound(false);
        }
      } else if (msg.type === "dead" && state === "playing") {
        finishRound(true);
      }
    });
    c.on("close", () => {
      if (mode === "online" && state !== "menu") {
        pushFeed("СОПЕРНИК ОТКЛЮЧИЛСЯ", "bad");
        setTimeout(goToMenu, 1400);
      }
    });
  }

  function hostOnlineRoom() {
    ensureAudio();
    if (typeof Peer === "undefined") {
      ui.roomStatus.textContent = "Ошибка загрузки PeerJS.";
      return;
    }
    const code = "RIVALS-" + Math.floor(1000 + Math.random() * 9000);
    isHost = true;
    ui.roomInfo.classList.remove("hidden");
    ui.roomCodeText.textContent = code;
    ui.roomStatus.textContent = "Создание комнаты...";
    if (peer) peer.destroy();
    peer = new Peer(code);
    peer.on("open", () => {
      ui.roomStatus.textContent = "Ждём друга... отправь ссылку!";
    });
    peer.on("connection", setupConnection);
    peer.on("error", () => {
      ui.roomStatus.textContent = "Не удалось создать. Попробуй ещё раз.";
    });
  }

  function joinOnlineRoom(codeRaw) {
    const code = (codeRaw || "").trim().toUpperCase();
    if (!code || typeof Peer === "undefined") return;
    ensureAudio();
    isHost = false;
    ui.roomInfo.classList.remove("hidden");
    ui.roomCodeText.textContent = code;
    ui.roomStatus.textContent = "Подключение...";
    if (peer) peer.destroy();
    peer = new Peer();
    peer.on("open", () => {
      const c = peer.connect(code, { reliable: true });
      setupConnection(c);
    });
    peer.on("error", () => {
      ui.roomStatus.textContent = "Комната не найдена.";
    });
  }

  ui.onlineBtn.addEventListener("click", () => {
    ui.startMenu.classList.add("hidden");
    ui.onlineMenu.classList.remove("hidden");
  });
  ui.closeOnlineBtn.addEventListener("click", () => {
    ui.onlineMenu.classList.add("hidden");
    ui.startMenu.classList.remove("hidden");
  });
  ui.hostRoomBtn.addEventListener("click", hostOnlineRoom);
  ui.joinRoomBtn.addEventListener("click", () => joinOnlineRoom(ui.joinCodeInput.value));
  ui.copyLinkBtn.addEventListener("click", () => {
    const url = `${location.origin}${location.pathname}?room=${ui.roomCodeText.textContent}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    ui.copyLinkBtn.textContent = "✅ ССЫЛКА СКОПИРОВАНА";
    setTimeout(() => (ui.copyLinkBtn.textContent = "📋 КОПИРОВАТЬ ССЫЛКУ"), 1800);
  });

  // Auto-open join modal if URL has ?room=CODE
  const urlRoom = new URLSearchParams(location.search).get("room");
  if (urlRoom) {
    ui.joinCodeInput.value = urlRoom.toUpperCase();
    ui.startMenu.classList.add("hidden");
    ui.onlineMenu.classList.remove("hidden");
  }

  function resetRound() {
    player.x = 0; player.y = 0;
    player.z = mode === "range" ? 16 : (mode === "online" && !isHost ? -17.5 : 17.5);
    player.vy = 0;
    player.yaw = (mode === "online" && !isHost) ? Math.PI : 0;
    player.pitch = 0;
    player.hp = player.maxHp; player.dashCd = 0; player.dashTime = 0;
    player.slideTime = 0; player.slideCd = 0; player.jumpsLeft = 2;
    player.shieldTime = 0; player.shieldCd = 0; player.invisTime = 0; player.invisCd = 0; player.nadeCd = 0;
    player.hookCd = 0; player.hookTime = 0; player.hookTarget = null;
    ui.abilityAura.classList.add("hidden"); ui.abilityAura.classList.remove("shield", "invis");
    vmBodyMat.transparent = false; vmBodyMat.opacity = 1;
    vmAccentMat.transparent = false; vmAccentMat.opacity = 1;
    player.fireCd = 0; player.reloadTimer = 0; player.ads = false;
    player.ammo = save.loadout.map((id) => (WEAPON_CATALOG[id] || WEAPON_CATALOG.ar).mag);
    camera.rotation.order = "YXZ"; camera.rotation.set(0, 0, 0);

    if (mode === "duel" || mode === "split" || mode === "online") {
      bot.x = 0; bot.y = 0;
      bot.z = (mode === "online" && !isHost) ? 17.5 : -17.5;
      bot.vy = 0; bot.yaw = (mode === "online" && !isHost) ? 0 : Math.PI;
      bot.grounded = true;
      bot.hp = bot.maxHp; bot.fireCd = 0.85; bot.seeTime = 0;
      bot.reloadTimer = 0; bot.dashCd = 0; bot.dashTime = 0;
      bot.ammo = save.loadout.map((id) => (WEAPON_CATALOG[id] || WEAPON_CATALOG.ar).mag);
      bot.strafeDir = Math.random() < 0.5 ? -1 : 1;
      botGroup.position.set(bot.x, bot.y, bot.z);
      botGroup.visible = true;
      p1Group.position.set(player.x, player.y, player.z);
      p1Group.visible = false;

      const isMP = playerRounds === TARGET_ROUNDS - 1 || botRounds === TARGET_ROUNDS - 1;
      if (isMP) { showBanner(`МАТЧ ПОИНТ • РАУНД ${roundNum}`, "#facc15"); sfx.mp(); }
      else showBanner(mode === "split" ? `1v1 • РАУНД ${roundNum}` : `РАУНД ${roundNum}`, "#38bdf8");
      setTimeout(() => { if (state === "playing") hideBanner(); }, 1200);
    } else {
      botGroup.visible = false;
      p1Group.visible = false;
      showBanner("ПОЛИГОН — РАЗМИНКА!", "#4ade80");
      setTimeout(() => { if (state === "playing") hideBanner(); }, 1100);
    }

    selectSlot(player.slotIdx);
    updateHUD();
  }

  function startMatch(selectedMode = "duel") {
    ensureAudio();
    mode = selectedMode;
    buildMap(mode === "range" ? "range" : save.selectedMap);
    roundNum = 1; playerRounds = 0; botRounds = 0;
    totalHeadshots = 0; matchKeys = 0;
    player.ultCharge = 0; player.ultTime = 0;
    rangeHitsCount = 0; rangeHeadsCount = 0;
    ui.feed.innerHTML = "";
    ui.startMenu.classList.add("hidden");
    ui.shopMenu.classList.add("hidden");
    ui.pauseMenu.classList.add("hidden");
    ui.endMenu.classList.add("hidden");
    ui.hudTop.classList.toggle("hidden", mode === "range");
    ui.botBarWrap.classList.toggle("hidden", mode !== "duel" && mode !== "online");
    ui.rangeHud.classList.toggle("hidden", mode !== "range");
    ui.hudBottom.classList.toggle("hidden", mode === "split");
    ui.splitUI.classList.toggle("hidden", mode !== "split");
    ui.crosshair.classList.toggle("hidden", mode === "split");
    state = "playing";
    resetRound();
    if (mode === "split") document.exitPointerLock?.();
    else tryPointerLock();
  }

  function goToMenu() {
    state = "menu";
    document.exitPointerLock?.();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    p1Group.visible = false;
    buildMap(save.selectedMap);
    ui.scope.classList.add("hidden"); ui.crosshair.classList.add("hidden");
    ui.splitUI.classList.add("hidden");
    ui.hudTop.classList.add("hidden"); ui.rangeHud.classList.add("hidden");
    ui.hudBottom.classList.add("hidden"); ui.botBarWrap.classList.add("hidden");
    ui.pauseMenu.classList.add("hidden"); ui.endMenu.classList.add("hidden");
    hideBanner();
    ui.startMenu.classList.remove("hidden");
  }

  function finishRound(playerWon) {
    state = "roundEnd"; roundEndTimer = 1.65;
    if (playerWon) {
      playerRounds += 1; matchKeys += 4;
      if (mode !== "split") {
        player.ultCharge = Math.min(3, player.ultCharge + 1);
        if (player.ultCharge === 3) pushFeed("⚡ УЛЬТА ГОТОВА! НАЖМИ [X]", "head");
      }
      showBanner(mode === "split" ? "P1 ЗАБРАЛ РАУНД!" : "РАУНД ЗА ТОБОЙ! +4 🔑", "#4ade80");
      pushFeed(`${mode === "split" ? "P1" : getLoadoutWeapon(player.slotIdx).short} • УСТРАНЕНИЕ`, "head");
      sfx.win(); botGroup.visible = false;
    } else {
      botRounds += 1;
      showBanner(mode === "split" ? "P2 ЗАБРАЛ РАУНД!" : "РАУНД ПРОИГРАН", "#f43f5e");
      pushFeed(mode === "split" ? "P2 УСТРАНИЛ P1" : "РИВАЛ УСТРАНИЛ ТЕБЯ", "bad");
      sfx.lose();
    }
    updateHUD();
  }

  function finishMatch() {
    state = "matchEnd";
    document.exitPointerLock?.();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
    ui.scope.classList.add("hidden"); ui.crosshair.classList.add("hidden");
    ui.splitUI.classList.add("hidden");
    const won = playerRounds >= TARGET_ROUNDS;
    if (mode !== "split") save.streak = won ? save.streak + 1 : 0;
    const bonus = won ? 15 + (mode === "split" ? 0 : Math.min(10, save.streak * 2)) : 6;
    const totalReward = matchKeys + bonus;
    save.keys += totalReward;
    persist();

    ui.endBadge.textContent = mode === "split" ? "1v1 SPLIT-SCREEN" : (won ? `СЕРИЯ ПОБЕД: ${save.streak} 🔥` : "МАТЧ ОКОНЧЕН");
    ui.endTitle.textContent = mode === "split" ? (won ? "P1 ПОБЕДИЛ!" : "P2 ПОБЕДИЛ!") : (won ? "ПОБЕДА!" : "ПОРАЖЕНИЕ");
    ui.endTitle.style.color = mode === "split" ? (won ? "#38bdf8" : "#f43f5e") : (won ? "#4ade80" : "#f43f5e");
    ui.endScore.textContent = `${playerRounds} : ${botRounds}`;
    ui.endHeadshots.textContent = String(totalHeadshots);
    ui.endReward.textContent = `+${totalReward} 🔑`;
    ui.endMenu.classList.remove("hidden");
    hideBanner();
  }

  // --- Shop & Crates UI ---
  let shopTab = "weapons";
  let lastCaseMsg = "";

  function renderShop() {
    ui.shopKeys.textContent = save.keys;
    ui.loadoutBar.innerHTML =
      `<span>Слоты:</span>` +
      save.loadout
        .map((id, i) => `<div class="loadout-chip">${i + 1}: ${(WEAPON_CATALOG[id] || WEAPON_CATALOG.ar).short}</div>`)
        .join("");

    if (shopTab === "weapons") {
      ui.shopBody.innerHTML = `<div class="shop-grid">` + Object.values(WEAPON_CATALOG).map((w) => {
        const owned = save.ownedWeapons.includes(w.id);
        const inSlot = save.loadout.indexOf(w.id);
        return `
          <div class="shop-card ${inSlot !== -1 ? "equipped" : ""}">
            <div class="shop-card-head">
              <div class="shop-name">${w.name}</div>
              <div class="badge">${w.headDmg} HS</div>
            </div>
            <div class="shop-desc">${w.desc}<br/>Урон: ${w.bodyDmg}${w.melee ? " • Ближний бой" : ` • Магазин: ${w.mag}`}</div>
            ${
              owned
                ? `<div class="slot-pick">${[0, 1, 2, 3].map((s) => `<button class="${save.loadout[s] === w.id ? "on" : ""}" data-equip="${w.id}" data-slot="${s}">${s + 1}</button>`).join("")}</div>`
                : `<button class="shop-btn buy" data-buy-weapon="${w.id}" ${save.keys < w.price ? "disabled" : ""}>КУПИТЬ • ${w.price} 🔑</button>`
            }
          </div>`;
      }).join("") + `</div>`;
    } else if (shopTab === "skins") {
      ui.shopBody.innerHTML = `<div class="shop-grid">` + SKINS.map((sk) => {
        const owned = save.ownedSkins.includes(sk.id);
        const active = save.activeSkin === sk.id;
        return `
          <div class="shop-card ${active ? "equipped" : ""}">
            <div class="shop-card-head">
              <div>
                <div class="shop-name">${sk.name}</div>
                <span class="rarity ${sk.rarity}">${sk.rarity}</span>
              </div>
              <div class="skin-swatch" style="background:${sk.css}"></div>
            </div>
            <div class="shop-desc">${sk.desc}</div>
            ${
              active
                ? `<button class="shop-btn equipped" disabled>НАДЕТО</button>`
                : owned
                ? `<button class="shop-btn" data-equip-skin="${sk.id}">НАДЕТЬ</button>`
                : `<button class="shop-btn buy" data-buy-skin="${sk.id}" ${save.keys < sk.price ? "disabled" : ""}>КУПИТЬ • ${sk.price} 🔑</button>`
            }
          </div>`;
      }).join("") + `</div>`;
    } else {
      ui.shopBody.innerHTML = `
        <div class="case-box">
          <div class="case-icon">📦</div>
          <div class="shop-name" style="font-size:18px;margin-bottom:6px">SKIN CASE</div>
          <div class="shop-desc" style="margin-bottom:14px">Выпадает случайный врап (Rare / Epic / Legendary). За повторку возвращается +10 🔑!</div>
          <button class="primary-btn" id="openCaseBtn" ${save.keys < CASE_PRICE ? "disabled" : ""}>ОТКРЫТЬ • ${CASE_PRICE} 🔑</button>
          ${lastCaseMsg ? `<div class="case-result">${lastCaseMsg}</div>` : ""}
        </div>`;
    }
  }

  ui.shopBody.addEventListener("click", (e) => {
    const buyW = e.target.closest("[data-buy-weapon]");
    if (buyW) {
      const w = WEAPON_CATALOG[buyW.dataset.buyWeapon];
      if (w && save.keys >= w.price && !save.ownedWeapons.includes(w.id)) {
        save.keys -= w.price; save.ownedWeapons.push(w.id); persist(); sfx.buy(); renderShop();
      }
      return;
    }
    const eqW = e.target.closest("[data-equip]");
    if (eqW) {
      save.loadout[Number(eqW.dataset.slot)] = eqW.dataset.equip;
      persist(); sfx.reload(); renderShop(); return;
    }
    const buyS = e.target.closest("[data-buy-skin]");
    if (buyS) {
      const sk = SKINS.find((s) => s.id === buyS.dataset.buySkin);
      if (sk && save.keys >= sk.price && !save.ownedSkins.includes(sk.id)) {
        save.keys -= sk.price; save.ownedSkins.push(sk.id); save.activeSkin = sk.id;
        persist(); sfx.buy(); renderShop();
      }
      return;
    }
    const eqS = e.target.closest("[data-equip-skin]");
    if (eqS) { save.activeSkin = eqS.dataset.equipSkin; persist(); sfx.reload(); renderShop(); return; }

    if (e.target.closest("#openCaseBtn") && save.keys >= CASE_PRICE) {
      save.keys -= CASE_PRICE;
      const pool = SKINS.filter((s) => s.id !== "classic");
      const r = Math.random();
      let pick;
      if (r < 0.14) pick = pool.find((s) => s.rarity === "legendary");
      else if (r < 0.44) {
        const ep = pool.filter((s) => s.rarity === "epic");
        pick = ep[Math.floor(Math.random() * ep.length)];
      } else {
        const ra = pool.filter((s) => s.rarity === "rare");
        pick = ra[Math.floor(Math.random() * ra.length)];
      }
      if (!pick) pick = pool[0];

      if (save.ownedSkins.includes(pick.id)) {
        save.keys += 10;
        lastCaseMsg = `Выпал дубликат <span style="color:${pick.css}">${pick.name}</span> — возврат +10 🔑`;
      } else {
        save.ownedSkins.push(pick.id);
        save.activeSkin = pick.id;
        lastCaseMsg = `🎉 Выпал <span style="color:${pick.css}">${pick.name}</span> (${pick.rarity.toUpperCase()}) и сразу надет!`;
      }
      sfx.buy(); persist(); renderShop();
    }
  });

  // --- Collision ---
  function moveWithCollisions(ent, dx, dz, radius, height) {
    let nx = Math.max(-ARENA_HALF + radius, Math.min(ARENA_HALF - radius, ent.x + dx));
    for (const c of colliders) {
      if (ent.y + height > c.minY && ent.y + 0.35 < c.maxY) {
        if (nx + radius > c.minX && nx - radius < c.maxX && ent.z + radius > c.minZ && ent.z - radius < c.maxZ) { nx = ent.x; break; }
      }
    }
    ent.x = nx;
    let nz = Math.max(-ARENA_HALF + radius, Math.min(ARENA_HALF - radius, ent.z + dz));
    for (const c of colliders) {
      if (ent.y + height > c.minY && ent.y + 0.35 < c.maxY) {
        if (ent.x + radius > c.minX && ent.x - radius < c.maxX && nz + radius > c.minZ && nz - radius < c.maxZ) { nz = ent.z; break; }
      }
    }
    ent.z = nz;
  }
  function getGroundHeight(x, z, radius, curY) {
    let ground = 0;
    for (const c of colliders) {
      if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ && c.maxY <= curY + 0.55) {
        if (c.maxY > ground) ground = c.maxY;
      }
    }
    return ground;
  }

  // --- Combat ---
  const raycaster = new THREE.Raycaster();
  function throwGrenade() {
    if (player.nadeCd > 0) return;
    player.nadeCd = 7;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    const dir = new THREE.Vector3(0, 0.22, -1).normalize().applyEuler(camera.rotation);
    mesh.position.copy(camera.position).add(dir.clone().multiplyScalar(0.7));
    scene.add(mesh);
    grenades.push({ mesh, vx: dir.x * 22, vy: dir.y * 22 + 3.5, vz: dir.z * 22, fuse: 1.15 });
    sfx.dash();
  }

  function updateGrenades(dt) {
    for (let i = grenades.length - 1; i >= 0; i--) {
      const g = grenades[i];
      g.fuse -= dt;
      g.vy -= 20 * dt;
      g.mesh.position.x += g.vx * dt;
      g.mesh.position.y += g.vy * dt;
      g.mesh.position.z += g.vz * dt;
      if (g.mesh.position.y < 0.2) {
        g.mesh.position.y = 0.2;
        g.vy *= -0.45; g.vx *= 0.72; g.vz *= 0.72;
      }
      if (Math.abs(g.mesh.position.x) > ARENA_HALF - 0.5) g.vx *= -0.6;
      if (Math.abs(g.mesh.position.z) > ARENA_HALF - 0.5) g.vz *= -0.6;
      if (g.fuse <= 0) {
        const pos = g.mesh.position.clone();
        scene.remove(g.mesh);
        grenades.splice(i, 1);
        addSparks(pos, 0xf43f5e, 18);
        addSparks(pos, 0xfacc15, 12);
        tone(140, 32, 0.35, "sawtooth", 0.16);
        const radius = 7.5;
        if (mode === "range") {
          for (const t of rangeTargets) {
            if (t.hp > 0) {
              const d = pos.distanceTo(t.group.position);
              if (d < radius) {
                const dmg = Math.round(95 * (1 - d / radius));
                t.hp -= dmg;
                showDmgPopup(dmg, false);
                if (t.hp <= 0) { rangeHitsCount += 1; t.group.visible = false; t.respawn = 1.1; }
              }
            }
          }
        } else if (bot.hp > 0) {
          const bPos = new THREE.Vector3(bot.x, bot.y + 1.2, bot.z);
          const d = pos.distanceTo(bPos);
          if (d < radius) {
            const dmg = Math.max(15, Math.round(90 * (1 - d / radius)));
            bot.hp = Math.max(0, bot.hp - dmg);
            bot.flashTimer = 0.18;
            showHitmarker(false);
            showDmgPopup(dmg, true);
            pushFeed(`💥 ВЗРЫВ -${dmg}`, "head");
            if (mode === "online" && conn && conn.open) conn.send({ type: "hit", dmg, isHead: false });
            if ((mode === "duel" || mode === "split") && bot.hp <= 0) finishRound(true);
            updateHUD();
          }
        }
      }
    }
  }

  function firePlayerWeapon() {
    const w = getLoadoutWeapon(player.slotIdx);
    const sk = getSkin();
    if (player.reloadTimer > 0 || player.fireCd > 0) return;
    if (!w.melee && player.ammo[player.slotIdx] <= 0) { startReload(); return; }

    if (!w.melee) player.ammo[player.slotIdx] -= 1;
    player.fireCd = w.fireRate * (player.ultTime > 0 ? 0.6 : 1);
    playWeaponSfx(w.id);

    if (w.melee) {
      player.slashAnim = 0.22;
      // small forward lunge
      const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
      moveWithCollisions(player, fx * 0.9, fz * 0.9, 0.45, 1.8);
    } else {
      player.recoilKick = Math.min(0.14, player.recoilKick + 0.08);
      player.pitch = Math.min(1.42, player.pitch + w.recoil * (player.ads ? 0.55 : 1));
      muzzleFlash.visible = true; flashTimer = 0.045;
    }

    let hitAny = false, hitHead = false, shotDamage = 0;
    const maxRange = w.melee ? 4.4 : 90;

    for (let p = 0; p < w.pellets; p++) {
      const spreadMul = player.ads ? 0.35 : 1;
      const sx = w.melee ? 0 : (Math.random() - 0.5) * w.spread * 2 * spreadMul;
      const sy = w.melee ? 0 : (Math.random() - 0.5) * w.spread * 2 * spreadMul;
      const dir = new THREE.Vector3(sx, sy, -1).normalize().applyEuler(camera.rotation);
      raycaster.set(camera.position, dir);

      const mapHits = raycaster.intersectObjects(mapMeshes, false);
      const mapDist = mapHits.length ? Math.min(maxRange, mapHits[0].distance) : maxRange;

      const tracerStart = camera.position.clone().add(new THREE.Vector3(0.18, -0.14, -0.35).applyEuler(camera.rotation));
      let tracerEnd = camera.position.clone().add(dir.clone().multiplyScalar(mapDist));

      if (mode === "range") {
        const hits = raycaster.intersectObjects(rangeHitMeshes, false);
        if (hits.length && hits[0].distance < mapDist) {
          const hit = hits[0];
          const t = hit.object.userData.target;
          if (t && t.hp > 0) {
            tracerEnd = hit.point.clone();
            const isHead = hit.object.userData.part === "head";
            const dmg = (isHead ? w.headDmg : w.bodyDmg) * (player.ultTime > 0 ? 2 : 1);
            t.hp -= dmg; shotDamage += dmg; hitAny = true;
            if (isHead) { hitHead = true; rangeHeadsCount += 1; }
            if (t.hp <= 0) {
              rangeHitsCount += 1;
              player.ultCharge = Math.min(3, player.ultCharge + 1);
              if (player.ultCharge === 3) pushFeed("⚡ УЛЬТА ГОТОВА! НАЖМИ [X]", "head");
              t.group.visible = false;
              t.respawn = 1.1;
            }
          }
        }
      } else {
        const botHits = bot.hp > 0 ? raycaster.intersectObjects(botHitMeshes, false) : [];
        if (botHits.length && botHits[0].distance < mapDist) {
          const hit = botHits[0];
          tracerEnd = hit.point.clone();
          const isHead = hit.object.userData.part === "head";
          const dmg = (isHead ? w.headDmg : w.bodyDmg) * (player.ultTime > 0 ? 2 : 1);
          bot.hp = Math.max(0, bot.hp - dmg);
          shotDamage += dmg; hitAny = true;
          addSparks(hit.point, isHead ? 0xfacc15 : 0xf43f5e, isHead ? 12 : 7);
          if (isHead) { hitHead = true; totalHeadshots += 1; matchKeys += 2; }
          bot.flashTimer = 0.1;
          if (mode === "online" && conn && conn.open) {
            conn.send({ type: "hit", dmg, isHead });
          }
        }
      }

      if (!w.melee) {
        addTracer(tracerStart, tracerEnd, hitHead ? 0xfacc15 : sk.accent, 0.085);
        if (mode === "online" && conn && conn.open) {
          conn.send({
            type: "shoot",
            sx: tracerStart.x, sy: tracerStart.y, sz: tracerStart.z,
            ex: tracerEnd.x, ey: tracerEnd.y, ez: tracerEnd.z,
          });
        }
      }
    }

    if (hitAny) {
      showHitmarker(hitHead);
      showDmgPopup(shotDamage, hitHead);
      if (hitHead) {
        sfx.headshot();
        pushFeed(mode === "range" ? `ХЭДШОТ -${shotDamage}` : `ХЭДШОТ -${shotDamage} (+2 🔑)`, "head");
      } else sfx.hit();
      if ((mode === "duel" || mode === "split") && bot.hp <= 0) finishRound(true);
    }

    if (!w.melee && player.ammo[player.slotIdx] === 0 && state === "playing") startReload();
    updateHUD();
  }

  function updateBot(dt) {
    if (bot.hp <= 0) return;
    const cfg = DIFFS[difficulty];
    if (bot.flashTimer > 0) { bot.flashTimer -= dt; botBodyMat.emissive.setHex(0xffffff); botBodyMat.emissiveIntensity = 0.55; }
    else botBodyMat.emissiveIntensity = 0;

    const dx = player.x - bot.x, dz = player.z - bot.z;
    const dist = Math.hypot(dx, dz) || 1;
    botGroup.rotation.y = Math.atan2(dx, dz);

    const origin = new THREE.Vector3(bot.x, bot.y + 1.85, bot.z);
    const target = new THREE.Vector3(player.x, player.y + 1.55, player.z);
    const dir = target.clone().sub(origin).normalize();
    raycaster.set(origin, dir);
    const obstacles = raycaster.intersectObjects(mapMeshes, false);
    const canSee = player.invisTime <= 0 && (!obstacles.length || obstacles[0].distance > dist - 0.5);

    bot.strafeTimer -= dt;
    if (bot.strafeTimer <= 0) { bot.strafeTimer = 0.7 + Math.random() * 1.1; bot.strafeDir = Math.random() < 0.5 ? -1 : 1; }
    const fwdX = dx / dist, fwdZ = dz / dist, rightX = -fwdZ, rightZ = fwdX;
    let moveX = rightX * bot.strafeDir, moveZ = rightZ * bot.strafeDir;
    if (dist > 14 || !canSee) { moveX += fwdX * 0.9; moveZ += fwdZ * 0.9; }
    else if (dist < 6.5) { moveX -= fwdX * 0.6; moveZ -= fwdZ * 0.6; }
    const len = Math.hypot(moveX, moveZ) || 1;
    moveWithCollisions(bot, (moveX / len) * cfg.speed * dt, (moveZ / len) * cfg.speed * dt, 0.55, 2.3);
    botGroup.position.set(bot.x, bot.y, bot.z);

    if (canSee) {
      bot.seeTime += dt; bot.fireCd -= dt;
      if (bot.seeTime >= cfg.react && bot.fireCd <= 0) {
        bot.fireCd = cfg.fireDelay * (0.85 + Math.random() * 0.4);
        const start = new THREE.Vector3(bot.x, bot.y + 1.5, bot.z);
        const accuracy = player.dashTime > 0 ? cfg.acc * 0.4 : cfg.acc;
        const hit = Math.random() < accuracy;
        const end = target.clone();
        if (!hit) { end.x += (Math.random() - 0.5) * 3.2; end.y += (Math.random() - 0.5) * 1.6; }
        addTracer(start, end, 0xf43f5e, 0.1);
        if (hit) {
          if (player.shieldTime > 0) {
            sfx.hit();
            pushFeed("ЩИТ ЗАБЛОКИРОВАЛ!", "head");
          } else {
            player.hp = Math.max(0, player.hp - cfg.dmg);
            ui.damageFlash.style.opacity = "0.9";
            setTimeout(() => (ui.damageFlash.style.opacity = "0"), 140);
            sfx.hurt(); updateHUD();
            if (player.hp <= 0) finishRound(false);
          }
        }
      }
    } else bot.seeTime = Math.max(0, bot.seeTime - dt * 1.5);
  }

  // --- Events ---
  ui.mapCards.forEach((card) => {
    card.classList.toggle("active", card.dataset.map === save.selectedMap);
    card.addEventListener("click", () => {
      save.selectedMap = card.dataset.map; persist();
      ui.mapCards.forEach((c) => c.classList.toggle("active", c === card));
      buildMap(save.selectedMap);
    });
  });
  ui.diffBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      difficulty = btn.dataset.diff;
      ui.diffBtns.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });
  ui.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      shopTab = btn.dataset.tab;
      ui.tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderShop();
    });
  });
  ui.openShopBtn.addEventListener("click", () => {
    ensureAudio(); lastCaseMsg = ""; renderShop();
    ui.startMenu.classList.add("hidden"); ui.shopMenu.classList.remove("hidden");
  });
  ui.closeShopBtn.addEventListener("click", () => {
    ui.shopMenu.classList.add("hidden"); ui.startMenu.classList.remove("hidden");
  });
  function fireP2Weapon() {
    const w = getLoadoutWeapon(bot.slotIdx);
    if (bot.reloadTimer > 0 || bot.fireCd > 0) return;
    if (!w.melee && bot.ammo[bot.slotIdx] <= 0) {
      bot.reloadTimer = w.reloadTime; sfx.reload(); return;
    }
    if (!w.melee) bot.ammo[bot.slotIdx] -= 1;
    bot.fireCd = w.fireRate;
    playWeaponSfx(w.id);

    const maxRange = w.melee ? 4.6 : 90;
    for (let p = 0; p < w.pellets; p++) {
      const sx = w.melee ? 0 : (Math.random() - 0.5) * w.spread * 2;
      const sy = w.melee ? 0 : (Math.random() - 0.5) * w.spread * 2;
      const dir = new THREE.Vector3(sx, sy, -1).normalize().applyEuler(camera2.rotation);
      raycaster.set(camera2.position, dir);
      const mapHits = raycaster.intersectObjects(mapMeshes, false);
      const mapDist = mapHits.length ? Math.min(maxRange, mapHits[0].distance) : maxRange;
      const tStart = camera2.position.clone().add(new THREE.Vector3(0, -0.15, -0.4).applyEuler(camera2.rotation));
      let tEnd = camera2.position.clone().add(dir.clone().multiplyScalar(mapDist));

      const p1Hits = player.hp > 0 ? raycaster.intersectObjects(p1HitMeshes, false) : [];
      if (p1Hits.length && p1Hits[0].distance < mapDist) {
        const hit = p1Hits[0];
        tEnd = hit.point.clone();
        const isHead = hit.object.userData.part === "head";
        const dmg = isHead ? w.headDmg : w.bodyDmg;
        player.hp = Math.max(0, player.hp - dmg);
        sfx.hit();
        if (player.hp <= 0) finishRound(false);
      }
      if (!w.melee) addTracer(tStart, tEnd, 0xf43f5e, 0.085);
    }
    if (!w.melee && bot.ammo[bot.slotIdx] === 0 && state === "playing") bot.reloadTimer = w.reloadTime;
  }

  function updateSplitScreen(dt) {
    // P1 turn (Q/E) & actions (F fire, R reload, C weapon, Shift dash)
    if (keys.has("KeyQ")) player.yaw += 2.6 * dt;
    if (keys.has("KeyE")) player.yaw -= 2.6 * dt;
    if (keys.has("KeyF")) firePlayerWeapon();

    // P2 timers
    bot.fireCd = Math.max(0, bot.fireCd - dt);
    bot.dashCd = Math.max(0, bot.dashCd - dt);
    if (bot.reloadTimer > 0) {
      bot.reloadTimer -= dt;
      if (bot.reloadTimer <= 0) bot.ammo[bot.slotIdx] = getLoadoutWeapon(bot.slotIdx).mag;
    }

    // P2 turn (J/L) & movement (Arrows)
    if (keys.has("KeyJ")) bot.yaw += 2.6 * dt;
    if (keys.has("KeyL")) bot.yaw -= 2.6 * dt;
    const fx2 = -Math.sin(bot.yaw), fz2 = -Math.cos(bot.yaw), rx2 = Math.cos(bot.yaw), rz2 = -Math.sin(bot.yaw);
    let mx2 = 0, mz2 = 0;
    if (keys.has("ArrowUp")) { mx2 += fx2; mz2 += fz2; }
    if (keys.has("ArrowDown")) { mx2 -= fx2; mz2 -= fz2; }
    if (keys.has("ArrowRight")) { mx2 += rx2; mz2 += rz2; }
    if (keys.has("ArrowLeft")) { mx2 -= rx2; mz2 -= rz2; }
    if (bot.dashTime > 0) {
      bot.dashTime -= dt;
      moveWithCollisions(bot, bot.dashVx * dt, bot.dashVz * dt, 0.5, 1.8);
    } else if (mx2 !== 0 || mz2 !== 0) {
      const len = Math.hypot(mx2, mz2);
      moveWithCollisions(bot, (mx2 / len) * 9.2 * dt, (mz2 / len) * 9.2 * dt, 0.5, 1.8);
    }
    if (keys.has("KeyI") && bot.grounded) { bot.vy = 8.4; bot.grounded = false; }
    bot.vy -= 21.5 * dt; bot.y += bot.vy * dt;
    const g2 = getGroundHeight(bot.x, bot.z, 0.4, bot.y);
    if (bot.y <= g2) { bot.y = g2; bot.vy = 0; bot.grounded = true; }
    if (keys.has("KeyK") || keys.has("Enter")) fireP2Weapon();

    // Update avatars
    p1Group.position.set(player.x, player.y, player.z);
    p1Group.rotation.y = player.yaw + Math.PI;
    botGroup.position.set(bot.x, bot.y, bot.z);
    botGroup.rotation.y = bot.yaw + Math.PI;

    // Update dual cameras
    camera.rotation.set(0, player.yaw, 0);
    camera.position.set(player.x, player.y + 1.55, player.z);
    camera2.rotation.set(0, bot.yaw, 0);
    camera2.position.set(bot.x, bot.y + 1.55, bot.z);

    // Update split HUD text
    const w1 = getLoadoutWeapon(player.slotIdx);
    const w2 = getLoadoutWeapon(bot.slotIdx);
    ui.p1HpText.textContent = Math.max(0, Math.ceil(player.hp));
    ui.p1Weapon.textContent = w1.short;
    ui.p1Ammo.textContent = w1.melee ? "∞" : (player.reloadTimer > 0 ? "..." : player.ammo[player.slotIdx]);
    ui.p2HpText.textContent = Math.max(0, Math.ceil(bot.hp));
    ui.p2Weapon.textContent = w2.short;
    ui.p2Ammo.textContent = w2.melee ? "∞" : (bot.reloadTimer > 0 ? "..." : bot.ammo[bot.slotIdx]);
  }

  ui.playBtn.addEventListener("click", () => startMatch("duel"));
  ui.splitBtn.addEventListener("click", () => startMatch("split"));
  ui.rangeBtn.addEventListener("click", () => startMatch("range"));
  ui.rematchBtn.addEventListener("click", () => startMatch(mode === "split" ? "split" : "duel"));
  ui.toMenuBtn.addEventListener("click", goToMenu);
  ui.endMenuBtn.addEventListener("click", goToMenu);
  ui.resumeBtn.addEventListener("click", () => { ui.pauseMenu.classList.add("hidden"); state = "playing"; tryPointerLock(); });

  document.addEventListener("pointerlockchange", () => {
    if (mode === "split") return;
    if (document.pointerLockElement !== renderer.domElement && state === "playing") {
      state = "paused"; mouseDown = false; player.ads = false;
      ui.scope.classList.add("hidden"); ui.pauseMenu.classList.remove("hidden");
    }
  });
  document.addEventListener("mousemove", (e) => {
    if (mode === "split") return;
    if (document.pointerLockElement !== renderer.domElement || state !== "playing") return;
    const sens = player.ads ? 0.0011 : 0.0022;
    player.yaw -= e.movementX * sens;
    player.pitch = Math.max(-1.42, Math.min(1.42, player.pitch - e.movementY * sens));
  });
  document.addEventListener("mousedown", (e) => {
    if (state !== "playing" || mode === "split") return;
    if (document.pointerLockElement !== renderer.domElement) tryPointerLock();
    if (e.button === 0) { mouseDown = true; firePlayerWeapon(); }
    else if (e.button === 2) player.ads = true;
  });
  document.addEventListener("mouseup", (e) => { if (e.button === 0) mouseDown = false; if (e.button === 2) player.ads = false; });
  document.addEventListener("contextmenu", (e) => { if (state === "playing") e.preventDefault(); });
  document.addEventListener("wheel", (e) => { if (state === "playing") selectSlot((player.slotIdx + (e.deltaY > 0 ? 1 : -1) + 4) % 4); });

  document.addEventListener("keydown", (e) => {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
    keys.add(e.code);
    if (state !== "playing") return;
    if (e.code === "Digit1") selectSlot(0);
    if (e.code === "Digit2") selectSlot(1);
    if (e.code === "Digit3") selectSlot(2);
    if (e.code === "Digit4") selectSlot(3);
    if (e.code === "KeyR") startReload();
    if (mode !== "split" && e.code === "KeyE" && player.shieldCd <= 0) {
      player.shieldTime = 3.5; player.shieldCd = 10;
      sfx.buy(); pushFeed("🛡 ЩИТ АКТИВИРОВАН", "head");
    }
    if (mode !== "split" && e.code === "KeyQ" && player.invisCd <= 0) {
      player.invisTime = 3.5; player.invisCd = 12;
      sfx.dash(); pushFeed("👻 НЕВИДИМОСТЬ", "");
    }
    if (e.code === "KeyG") throwGrenade();
    if (mode !== "split" && e.code === "KeyX" && player.ultCharge >= 3 && player.ultTime <= 0) {
      player.ultCharge = 0;
      player.ultTime = 8;
      player.shieldTime = Math.max(player.shieldTime, 3);
      player.ammo = save.loadout.map((id) => (WEAPON_CATALOG[id] || WEAPON_CATALOG.ar).mag);
      sfx.mp();
      showBanner("⚡ УЛЬТА: x2 УРОН!", "#facc15");
      setTimeout(() => { if (state === "playing") hideBanner(); }, 1100);
      updateHUD();
    }
    if (mode !== "split" && e.code === "KeyF" && player.hookCd <= 0) {
      const dir = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
      raycaster.set(camera.position, dir);
      const hits = raycaster.intersectObjects(mapMeshes, false);
      if (hits.length && hits[0].distance < 34) {
        player.hookTarget = hits[0].point.clone();
        player.hookTime = 0.36;
        player.hookCd = 5;
        player.grounded = false;
        addTracer(camera.position.clone().add(new THREE.Vector3(0.2, -0.15, -0.4).applyEuler(camera.rotation)), player.hookTarget, 0x22d3ee, 0.36);
        addSparks(player.hookTarget, 0x22d3ee, 6);
        sfx.dash();
      }
    }
    if (e.code === "KeyC" && mode === "split") selectSlot((player.slotIdx + 1) % 4);
    if (e.code === "KeyM" && mode === "split") bot.slotIdx = (bot.slotIdx + 1) % 4;
    if (e.code === "KeyU" && mode === "split") {
      const w2 = getLoadoutWeapon(bot.slotIdx);
      if (!w2.melee && bot.reloadTimer <= 0 && bot.ammo[bot.slotIdx] < w2.mag) { bot.reloadTimer = w2.reloadTime; sfx.reload(); }
    }
    if (e.code === "KeyO" && mode === "split" && bot.dashCd <= 0) {
      const fx = -Math.sin(bot.yaw), fz = -Math.cos(bot.yaw);
      bot.dashVx = fx * 24; bot.dashVz = fz * 24; bot.dashTime = 0.17; bot.dashCd = 1.5; sfx.dash();
    }
    if (e.code === "Escape" && mode === "split") {
      state = "paused"; ui.pauseMenu.classList.remove("hidden");
    }
    if (e.code === "ControlLeft" && player.slideCd <= 0 && player.grounded) {
      const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
      player.slideVx = fx * 19; player.slideVz = fz * 19;
      player.slideTime = 0.42; player.slideCd = 0.9; sfx.dash();
    }
    if (e.code === "Space" && !player.grounded && player.jumpsLeft > 0) {
      player.vy = 8.2; player.jumpsLeft -= 1; sfx.dash();
    }
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      if (player.dashCd <= 0) {
        const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
        let dx = 0, dz = 0;
        if (keys.has("KeyW")) { dx += fx; dz += fz; }
        if (keys.has("KeyS")) { dx -= fx; dz -= fz; }
        if (keys.has("KeyD")) { dx += rx; dz += rz; }
        if (keys.has("KeyA")) { dx -= rx; dz -= rz; }
        if (dx === 0 && dz === 0) { dx = fx; dz = fz; }
        const len = Math.hypot(dx, dz) || 1;
        player.dashVx = (dx / len) * 24; player.dashVz = (dz / len) * 24;
        player.dashTime = 0.17; player.dashCd = 1.5; sfx.dash();
      }
    }
  });
  document.addEventListener("keyup", (e) => keys.delete(e.code));

  // --- Main Loop ---
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    for (let i = tracers.length - 1; i >= 0; i--) {
      const t = tracers[i]; t.life -= dt;
      t.line.material.opacity = Math.max(0, t.life / t.maxLife);
      if (t.life <= 0) { scene.remove(t.line); t.line.geometry.dispose(); t.line.material.dispose(); tracers.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.life -= dt;
      s.vy -= 18 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      s.mesh.scale.setScalar(Math.max(0.01, s.life * 2.5));
      if (s.life <= 0) { scene.remove(s.mesh); sparks.splice(i, 1); }
    }
    if (hitmarkerTimer > 0) { hitmarkerTimer -= dt; if (hitmarkerTimer <= 0) ui.hitmarker.classList.add("hidden"); }
    if (flashTimer > 0) { flashTimer -= dt; if (flashTimer <= 0) muzzleFlash.visible = false; }

    if (state === "menu") {
      const a = now * 0.00024;
      camera.position.set(Math.sin(a) * 19, 9.5, Math.cos(a) * 19);
      camera.lookAt(0, 1.4, 0);
      vmGroup.visible = false; botGroup.position.set(0, 0, -10); botGroup.visible = true;
      renderer.render(scene, camera); return;
    }

    if (state === "roundEnd") {
      roundEndTimer -= dt;
      if (roundEndTimer <= 0) {
        if (playerRounds >= TARGET_ROUNDS || botRounds >= TARGET_ROUNDS) finishMatch();
        else { roundNum += 1; state = "playing"; resetRound(); }
      }
      renderer.render(scene, camera); return;
    }

    if (state === "playing") {
      player.fireCd = Math.max(0, player.fireCd - dt);
      player.dashCd = Math.max(0, player.dashCd - dt);
      player.slideCd = Math.max(0, player.slideCd - dt);
      player.shieldTime = Math.max(0, player.shieldTime - dt);
      player.shieldCd = Math.max(0, player.shieldCd - dt);
      player.invisTime = Math.max(0, player.invisTime - dt);
      player.invisCd = Math.max(0, player.invisCd - dt);
      player.nadeCd = Math.max(0, player.nadeCd - dt);
      player.hookCd = Math.max(0, player.hookCd - dt);
      player.ultTime = Math.max(0, player.ultTime - dt);
      updateGrenades(dt);

      // Visual & HUD update for Shield (E), Invis (Q), and Ult (X)
      ui.abilityAura.classList.toggle("hidden", player.shieldTime <= 0 && player.invisTime <= 0 && player.ultTime <= 0);
      ui.abilityAura.classList.toggle("ult", player.ultTime > 0);
      ui.abilityAura.classList.toggle("shield", player.shieldTime > 0 && player.ultTime <= 0);
      ui.abilityAura.classList.toggle("invis", player.invisTime > 0 && player.shieldTime <= 0 && player.ultTime <= 0);
      const isInvis = player.invisTime > 0;
      vmBodyMat.transparent = isInvis; vmBodyMat.opacity = isInvis ? 0.35 : 1;
      vmAccentMat.transparent = isInvis; vmAccentMat.opacity = isInvis ? 0.35 : 1;

      ui.shieldPill.className = `ab-pill ${player.shieldTime > 0 ? "active" : player.shieldCd <= 0 ? "ready" : ""}`;
      ui.shieldText.textContent = player.shieldTime > 0 ? `${Math.ceil(player.shieldTime)}с` : player.shieldCd > 0 ? `${Math.ceil(player.shieldCd)}с` : "ЩИТ";
      ui.invisPill.className = `ab-pill ${player.invisTime > 0 ? "active" : player.invisCd <= 0 ? "ready" : ""}`;
      ui.invisText.textContent = player.invisTime > 0 ? `${Math.ceil(player.invisTime)}с` : player.invisCd > 0 ? `${Math.ceil(player.invisCd)}с` : "ИНВИЗ";
      ui.nadePill.className = `ab-pill ${player.nadeCd <= 0 ? "ready" : ""}`;
      ui.nadeText.textContent = player.nadeCd > 0 ? `${Math.ceil(player.nadeCd)}с` : "ГРАНАТА";
      ui.hookPill.className = `ab-pill ${player.hookTime > 0 ? "active" : player.hookCd <= 0 ? "ready" : ""}`;
      ui.hookText.textContent = player.hookCd > 0 ? `${Math.ceil(player.hookCd)}с` : "КРЮК";
      ui.ultPill.className = `ab-pill ${player.ultTime > 0 || player.ultCharge >= 3 ? "active" : ""}`;
      ui.ultText.textContent = player.ultTime > 0 ? `УЛЬТА ${Math.ceil(player.ultTime)}с` : player.ultCharge >= 3 ? "ГОТОВА!" : `УЛЬТА ${player.ultCharge}/3`;
      player.equipAnim = Math.max(0, player.equipAnim - dt);
      player.recoilKick = Math.max(0, player.recoilKick - dt * 0.85);
      player.slashAnim = Math.max(0, player.slashAnim - dt);
      if (player.reloadTimer > 0) {
        player.reloadTimer -= dt;
        if (player.reloadTimer <= 0) { player.ammo[player.slotIdx] = getLoadoutWeapon(player.slotIdx).mag; updateHUD(); }
      }

      if (mode !== "split") {
        if (keys.has("ArrowLeft")) player.yaw += 2.2 * dt;
        if (keys.has("ArrowRight")) player.yaw -= 2.2 * dt;
        if (keys.has("ArrowUp")) player.pitch = Math.min(1.42, player.pitch + 1.6 * dt);
        if (keys.has("ArrowDown")) player.pitch = Math.max(-1.42, player.pitch - 1.6 * dt);
      }

      const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw), rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
      let mx = 0, mz = 0;
      if (keys.has("KeyW")) { mx += fx; mz += fz; }
      if (keys.has("KeyS")) { mx -= fx; mz -= fz; }
      if (keys.has("KeyD")) { mx += rx; mz += rz; }
      if (keys.has("KeyA")) { mx -= rx; mz -= rz; }

      if (player.hookTime > 0 && player.hookTarget) {
        player.hookTime -= dt;
        const hx = player.hookTarget.x - player.x;
        const hy = player.hookTarget.y - (player.y + 1.2);
        const hz = player.hookTarget.z - player.z;
        const hd = Math.hypot(hx, hy, hz) || 1;
        moveWithCollisions(player, (hx / hd) * 28 * dt, (hz / hd) * 28 * dt, 0.45, 1.8);
        player.vy = Math.max(2, (hy / hd) * 16);
      } else if (player.dashTime > 0) { player.dashTime -= dt; moveWithCollisions(player, player.dashVx * dt, player.dashVz * dt, 0.45, 1.8); }
      else if (player.slideTime > 0) { player.slideTime -= dt; moveWithCollisions(player, player.slideVx * dt, player.slideVz * dt, 0.45, 1.1); }
      else if (mx !== 0 || mz !== 0) {
        const len = Math.hypot(mx, mz), speed = player.ads ? 6.2 : 9.6;
        moveWithCollisions(player, (mx / len) * speed * dt, (mz / len) * speed * dt, 0.45, 1.8);
        player.bobT += dt * 11;
      }

      if (keys.has("Space") && player.grounded) { player.vy = 8.4; player.grounded = false; player.jumpsLeft = 1; }
      player.vy -= 21.5 * dt; player.y += player.vy * dt;
      const ground = getGroundHeight(player.x, player.z, 0.4, player.y);
      if (player.y <= ground) { player.y = ground; player.vy = 0; player.grounded = true; player.jumpsLeft = 2; }

      const w = getLoadoutWeapon(player.slotIdx);
      if (mouseDown && w.auto) firePlayerWeapon();

      const eyeH = player.slideTime > 0 ? 1.05 : 1.65;
      camera.rotation.order = "YXZ";
      camera.rotation.set(player.pitch, player.yaw, 0);
      camera.position.set(player.x, player.y + eyeH, player.z);

      const targetFov = (player.dashTime > 0 || player.slideTime > 0) ? 88 : player.ads && !w.melee ? w.adsFov : 75;
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 14);
      camera.updateProjectionMatrix();

      const isScoped = player.ads && w.id === "sniper";
      ui.scope.classList.toggle("hidden", !isScoped);
      ui.crosshair.classList.toggle("hidden", isScoped);
      vmGroup.visible = !isScoped;

      const bobX = Math.sin(player.bobT) * 0.012;
      const bobY = Math.abs(Math.cos(player.bobT)) * 0.012;
      const reloadDrop = player.reloadTimer > 0 ? -0.14 : 0;
      const equipDrop = -player.equipAnim * 0.65;
      vmGroup.position.set(
        player.ads && !w.melee ? 0 : 0.3 + bobX,
        (player.ads && !w.melee ? -0.22 : -0.26 - bobY) + reloadDrop + equipDrop,
        -0.45 + player.recoilKick
      );
      if (w.melee && player.slashAnim > 0) {
        vmGroup.rotation.set(0.4, (player.slashAnim / 0.22 - 0.5) * 1.6, -0.6);
      } else if (player.reloadTimer > 0) {
        vmGroup.rotation.set(-0.55, 0.2, 0.35);
      } else {
        vmGroup.rotation.set(player.recoilKick * 1.4, 0, w.melee ? 0.35 : 0);
      }

      if (mode === "online" && conn && conn.open) {
        netSendTimer -= dt;
        if (netSendTimer <= 0) {
          netSendTimer = 0.033;
          conn.send({ type: "state", x: player.x, y: player.y, z: player.z, yaw: player.yaw });
        }
      }

      if (mode === "range") {
        for (const t of rangeTargets) {
          if (t.hp <= 0) {
            t.respawn -= dt;
            if (t.respawn <= 0) { t.hp = 100; t.group.visible = true; }
          } else if (t.moveAmp > 0) {
            t.phase += dt * t.speed;
            t.group.position.x = t.baseX + Math.sin(t.phase) * t.moveAmp;
          }
        }
      } else if (mode === "split") {
        updateSplitScreen(dt);
      } else if (mode === "duel") {
        updateBot(dt);
      }

      ui.dashFill.style.width = `${Math.min(100, (1 - player.dashCd / 1.5) * 100)}%`;
    }

    if (mode === "split" && (state === "playing" || state === "roundEnd" || state === "paused")) {
      const w = window.innerWidth, h = window.innerHeight, half = Math.floor(w / 2);
      renderer.setScissorTest(true);

      // Left viewport: P1
      camera.aspect = half / h;
      camera.updateProjectionMatrix();
      p1Group.visible = false;
      botGroup.visible = bot.hp > 0;
      vmGroup.visible = true;
      renderer.setViewport(0, 0, half, h);
      renderer.setScissor(0, 0, half, h);
      renderer.render(scene, camera);

      // Right viewport: P2
      camera2.aspect = (w - half) / h;
      camera2.updateProjectionMatrix();
      p1Group.visible = player.hp > 0;
      botGroup.visible = false;
      vmGroup.visible = false;
      renderer.setViewport(half, 0, w - half, h);
      renderer.setScissor(half, 0, w - half, h);
      renderer.render(scene, camera2);

      renderer.setScissorTest(false);
    } else {
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
  }

  requestAnimationFrame(animate);
})();
