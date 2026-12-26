// game.js — Main entry point tying together config, arenas, player, bot, menu, and mobile controls

import {
  ARENA_HALF, TARGET_ROUNDS, WEAPON_CATALOG,
  loadSave, persistSave, getSkin, getLoadoutWeapon,
  ensureAudio, tone, playWeaponSfx, sfx,
} from "./src/config.js";
import { createArenaManager } from "./src/arenas.js";
import { createPlayerState, createViewmodel, triggerJump, triggerDash } from "./src/player.js";
import { createBotState, createBotModel, createP1Avatar, updateBotAI } from "./src/bot.js";
import { getUI, isTouchDevice, createUIHelpers, createShopController, setupMobileControls } from "./src/menu.js";

const ui = getUI();
const save = loadSave();
persistSave(save, ui);

const helpers = createUIHelpers(ui, save);
const shop = createShopController(ui, save);
const isMobile = isTouchDevice();

function updateForcedLandscape() {
  const force = isMobile && window.innerHeight > window.innerWidth;
  document.body.classList.toggle("force-landscape", force);
  return force;
}
function getViewSize() {
  const force = updateForcedLandscape();
  return force
    ? { w: window.innerHeight, h: window.innerWidth }
    : { w: window.innerWidth, h: window.innerHeight };
}
const initSize = getViewSize();

let difficulty = "normal";

// --- Three.js Scene ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, initSize.w / initSize.h, 0.05, 180);
camera.rotation.order = "YXZ";
scene.add(camera);
const camera2 = new THREE.PerspectiveCamera(75, initSize.w / initSize.h, 0.05, 180);
camera2.rotation.order = "YXZ";
scene.add(camera2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(initSize.w, initSize.h);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
ui.container.appendChild(renderer.domElement);

window.addEventListener("resize", () => {
  const { w, h } = getViewSize();
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

const hemi = new THREE.HemisphereLight(0xffffff, 0x64748b, 0.95);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff7ed, 0.95);
sun.position.set(18, 34, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 2;
sun.shadow.camera.far = 95;
sun.shadow.camera.left = -30;
sun.shadow.camera.right = 30;
sun.shadow.camera.top = 30;
sun.shadow.camera.bottom = -30;
scene.add(sun);

// --- Modules ---
const arenaMgr = createArenaManager(scene, hemi, sun, ui);
const { arena, buildMap, moveWithCollisions, getGroundHeight, updateRangeTargets } = arenaMgr;
buildMap(save.selectedMap);

const vm = createViewmodel(camera);
const botModel = createBotModel(scene);
const p1Avatar = createP1Avatar(scene, botModel.botDarkMat);

const player = createPlayerState();
const bot = createBotState();

// --- Effects: Tracers, Sparks & Grenades ---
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

// --- Match State ---
let state = "menu"; // menu | playing | roundEnd | paused | matchEnd
let mode = "duel"; // duel | range | split | online
let roundNum = 1;
let playerRounds = 0;
let botRounds = 0;
let totalHeadshots = 0;
let matchKeys = 0;
let rangeHitsCount = 0;
let rangeHeadsCount = 0;

const keys = new Set();
let mouseDown = false;
let flashTimer = 0;
let roundEndTimer = 0;

function updateHUD() {
  helpers.updateHUD(player, bot, roundNum, playerRounds, botRounds, rangeHitsCount, rangeHeadsCount);
}

function selectSlot(idx) {
  if (idx < 0 || idx > 3) return;
  player.slotIdx = idx;
  player.reloadTimer = 0;
  player.equipAnim = 0.22;
  vm.applySkinAndWeapon(save, getLoadoutWeapon(save, idx));
  helpers.renderWeaponsStrip(player);
  updateHUD();
}

function startReload() {
  const w = getLoadoutWeapon(save, player.slotIdx);
  if (w.melee || player.reloadTimer > 0 || player.ammo[player.slotIdx] >= w.mag) return;
  player.reloadTimer = w.reloadTime;
  sfx.reload();
  updateHUD();
}

function tryPointerLock() {
  if (isMobile) return;
  try {
    const r = renderer.domElement.requestPointerLock?.();
    if (r && typeof r.catch === "function") r.catch(() => {});
  } catch (_) {}
}

function setTouchVisibility(show) {
  ui.touchUI.classList.toggle("hidden", !show);
}

// --- Mobile Touch Controls ---
const touchState = setupMobileControls(ui, {
  onLook: (dyaw, dpitch) => {
    if (state !== "playing" || mode === "split") return;
    player.yaw += dyaw;
    player.pitch = Math.max(-1.42, Math.min(1.42, player.pitch + dpitch));
  },
  onShoot: () => {
    if (state !== "playing") return;
    ensureAudio();
    firePlayerWeapon();
  },
  onJump: () => {
    if (state !== "playing") return;
    ensureAudio();
    triggerJump(player);
  },
  onReload: () => {
    if (state === "playing") startReload();
  },
  onSwap: () => {
    if (state === "playing") selectSlot((player.slotIdx + 1) % 4);
  },
  onDash: () => {
    if (state === "playing") triggerDash(player, touchState.moveX, touchState.moveZ);
  },
  onPause: () => {
    if (state === "playing") {
      state = "paused";
      mouseDown = false;
      touchState.firing = false;
      setTouchVisibility(false);
      ui.pauseMenu.classList.remove("hidden");
    }
  },
});

// --- Online 1v1 (PeerJS WebRTC) ---
let peer = null;
let conn = null;
let isHost = false;
let netSendTimer = 0;

function setupConnection(c) {
  conn = c;
  c.on("open", () => {
    ui.roomStatus.textContent = "Соперник подключён! Старт...";
    if (isHost) c.send({ type: "start", map: save.selectedMap });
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
      bot.x = msg.x;
      bot.y = msg.y;
      bot.z = msg.z;
      bot.yaw = msg.yaw;
      botModel.botGroup.position.set(bot.x, bot.y, bot.z);
      botModel.botGroup.rotation.y = bot.yaw + Math.PI;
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
        helpers.pushFeed("ЩИТ ЗАБЛОКИРОВАЛ!", "head");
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
      helpers.pushFeed("СОПЕРНИК ОТКЛЮЧИЛСЯ", "bad");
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
  peer.on("open", () => { ui.roomStatus.textContent = "Ждём друга... отправь ссылку!"; });
  peer.on("connection", setupConnection);
  peer.on("error", () => { ui.roomStatus.textContent = "Не удалось создать. Попробуй ещё раз."; });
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
  peer.on("error", () => { ui.roomStatus.textContent = "Комната не найдена."; });
}

// --- Round & Match Flow ---
function resetRound() {
  player.x = 0;
  player.y = 0;
  player.z = mode === "range" ? 16 : (mode === "online" && !isHost ? -17.5 : 17.5);
  player.vy = 0;
  player.yaw = (mode === "online" && !isHost) ? Math.PI : 0;
  player.pitch = 0;
  player.hp = player.maxHp;
  player.dashCd = 0;
  player.dashTime = 0;
  player.slideTime = 0;
  player.slideCd = 0;
  player.jumpsLeft = 2;
  player.shieldTime = 0;
  player.shieldCd = 0;
  player.invisTime = 0;
  player.invisCd = 0;
  player.nadeCd = 0;
  player.hookCd = 0;
  player.hookTime = 0;
  player.hookTarget = null;
  player.fireCd = 0;
  player.reloadTimer = 0;
  player.ads = false;
  player.ammo = save.loadout.map((id) => (WEAPON_CATALOG[id] || WEAPON_CATALOG.ar).mag);
  ui.abilityAura.classList.add("hidden");
  ui.abilityAura.classList.remove("shield", "invis", "ult");
  vm.setInvisVisual(false);
  camera.rotation.order = "YXZ";
  camera.rotation.set(0, 0, 0);

  if (mode === "duel" || mode === "split" || mode === "online") {
    bot.x = 0;
    bot.y = 0;
    bot.z = (mode === "online" && !isHost) ? 17.5 : -17.5;
    bot.vy = 0;
    bot.yaw = (mode === "online" && !isHost) ? 0 : Math.PI;
    bot.grounded = true;
    bot.hp = bot.maxHp;
    bot.fireCd = 0.85;
    bot.seeTime = 0;
    bot.reloadTimer = 0;
    bot.dashCd = 0;
    bot.dashTime = 0;
    bot.ammo = save.loadout.map((id) => (WEAPON_CATALOG[id] || WEAPON_CATALOG.ar).mag);
    bot.strafeDir = Math.random() < 0.5 ? -1 : 1;
    botModel.botGroup.position.set(bot.x, bot.y, bot.z);
    botModel.botGroup.visible = true;
    p1Avatar.p1Group.position.set(player.x, player.y, player.z);
    p1Avatar.p1Group.visible = false;

    const isMP = playerRounds === TARGET_ROUNDS - 1 || botRounds === TARGET_ROUNDS - 1;
    if (isMP) {
      helpers.showBanner(`МАТЧ ПОИНТ • РАУНД ${roundNum}`, "#facc15");
      sfx.mp();
    } else {
      helpers.showBanner(mode === "split" ? `1v1 • РАУНД ${roundNum}` : `РАУНД ${roundNum}`, "#22d3ee");
    }
    setTimeout(() => { if (state === "playing") helpers.hideBanner(); }, 1200);
  } else {
    botModel.botGroup.visible = false;
    p1Avatar.p1Group.visible = false;
    helpers.showBanner("ПОЛИГОН — РАЗМИНКА!", "#4ade80");
    setTimeout(() => { if (state === "playing") helpers.hideBanner(); }, 1100);
  }

  selectSlot(player.slotIdx);
  updateHUD();
}

function startMatch(selectedMode = "duel") {
  ensureAudio();
  mode = selectedMode;
  buildMap(mode === "range" ? "range" : save.selectedMap);
  roundNum = 1;
  playerRounds = 0;
  botRounds = 0;
  totalHeadshots = 0;
  matchKeys = 0;
  player.ultCharge = 0;
  player.ultTime = 0;
  rangeHitsCount = 0;
  rangeHeadsCount = 0;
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
  if (mode === "split") {
    document.exitPointerLock?.();
    setTouchVisibility(false);
  } else if (isMobile) {
    setTouchVisibility(true);
  } else {
    setTouchVisibility(false);
    tryPointerLock();
  }
}

function goToMenu() {
  state = "menu";
  touchState.firing = false;
  touchState.moveX = 0;
  touchState.moveZ = 0;
  setTouchVisibility(false);
  document.exitPointerLock?.();
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  p1Avatar.p1Group.visible = false;
  buildMap(save.selectedMap);
  ui.scope.classList.add("hidden");
  ui.crosshair.classList.add("hidden");
  ui.splitUI.classList.add("hidden");
  ui.hudTop.classList.add("hidden");
  ui.rangeHud.classList.add("hidden");
  ui.hudBottom.classList.add("hidden");
  ui.botBarWrap.classList.add("hidden");
  ui.pauseMenu.classList.add("hidden");
  ui.endMenu.classList.add("hidden");
  helpers.hideBanner();
  ui.startMenu.classList.remove("hidden");
}

function finishRound(playerWon) {
  state = "roundEnd";
  roundEndTimer = 1.65;
  if (playerWon) {
    playerRounds += 1;
    matchKeys += 4;
    if (mode !== "split") {
      player.ultCharge = Math.min(3, player.ultCharge + 1);
      if (player.ultCharge === 3) helpers.pushFeed("⚡ УЛЬТА ГОТОВА! НАЖМИ [X]", "head");
    }
    helpers.showBanner(mode === "split" ? "P1 ЗАБРАЛ РАУНД!" : "РАУНД ЗА ТОБОЙ! +4 🔑", "#4ade80");
    helpers.pushFeed(`${mode === "split" ? "P1" : getLoadoutWeapon(save, player.slotIdx).short} • УСТРАНЕНИЕ`, "head");
    sfx.win();
    botModel.botGroup.visible = false;
  } else {
    botRounds += 1;
    helpers.showBanner(mode === "split" ? "P2 ЗАБРАЛ РАУНД!" : "РАУНД ПРОИГРАН", "#f43f5e");
    helpers.pushFeed(mode === "split" ? "P2 УСТРАНИЛ P1" : "РИВАЛ УСТРАНИЛ ТЕБЯ", "bad");
    sfx.lose();
  }
  updateHUD();
}

function finishMatch() {
  state = "matchEnd";
  setTouchVisibility(false);
  document.exitPointerLock?.();
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
  ui.scope.classList.add("hidden");
  ui.crosshair.classList.add("hidden");
  ui.splitUI.classList.add("hidden");
  const won = playerRounds >= TARGET_ROUNDS;
  if (mode !== "split") save.streak = won ? save.streak + 1 : 0;
  const bonus = won ? 15 + (mode === "split" ? 0 : Math.min(10, save.streak * 2)) : 6;
  const totalReward = matchKeys + bonus;
  save.keys += totalReward;
  persistSave(save, ui);

  ui.endBadge.textContent = mode === "split" ? "1v1 SPLIT-SCREEN" : (won ? `СЕРИЯ ПОБЕД: ${save.streak} 🔥` : "МАТЧ ОКОНЧЕН");
  ui.endTitle.textContent = mode === "split" ? (won ? "P1 ПОБЕДИЛ!" : "P2 ПОБЕДИЛ!") : (won ? "ПОБЕДА!" : "ПОРАЖЕНИЕ");
  ui.endTitle.style.color = mode === "split" ? (won ? "#22d3ee" : "#f43f5e") : (won ? "#4ade80" : "#f43f5e");
  ui.endScore.textContent = `${playerRounds} : ${botRounds}`;
  ui.endHeadshots.textContent = String(totalHeadshots);
  ui.endReward.textContent = `+${totalReward} 🔑`;
  ui.endMenu.classList.remove("hidden");
  helpers.hideBanner();
}

// --- Combat: Grenades, Weapons & Split-Screen P2 ---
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
      g.vy *= -0.45;
      g.vx *= 0.72;
      g.vz *= 0.72;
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
        for (const t of arena.rangeTargets) {
          if (t.hp > 0) {
            const d = pos.distanceTo(t.group.position);
            if (d < radius) {
              const dmg = Math.round(95 * (1 - d / radius));
              t.hp -= dmg;
              helpers.showDmgPopup(dmg, false);
              if (t.hp <= 0) {
                rangeHitsCount += 1;
                t.group.visible = false;
                t.respawn = 1.1;
              }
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
          helpers.showHitmarker(false);
          helpers.showDmgPopup(dmg, true);
          helpers.pushFeed(`💥 ВЗРЫВ -${dmg}`, "head");
          if (mode === "online" && conn && conn.open) conn.send({ type: "hit", dmg, isHead: false });
          if ((mode === "duel" || mode === "split") && bot.hp <= 0) finishRound(true);
          updateHUD();
        }
      }
    }
  }
}

function firePlayerWeapon() {
  const w = getLoadoutWeapon(save, player.slotIdx);
  const sk = getSkin(save);
  if (player.reloadTimer > 0 || player.fireCd > 0) return;
  if (!w.melee && player.ammo[player.slotIdx] <= 0) {
    startReload();
    return;
  }

  if (!w.melee) player.ammo[player.slotIdx] -= 1;
  player.fireCd = w.fireRate * (player.ultTime > 0 ? 0.6 : 1);
  playWeaponSfx(w.id);

  if (w.melee) {
    player.slashAnim = 0.22;
    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    moveWithCollisions(player, fx * 0.9, fz * 0.9, 0.45, 1.8);
  } else {
    player.recoilKick = Math.min(0.14, player.recoilKick + 0.08);
    player.pitch = Math.min(1.42, player.pitch + w.recoil * (player.ads ? 0.55 : 1));
    vm.muzzleFlash.visible = true;
    flashTimer = 0.045;
  }

  let hitAny = false;
  let hitHead = false;
  let shotDamage = 0;
  const maxRange = w.melee ? 4.4 : 90;

  for (let p = 0; p < w.pellets; p++) {
    const spreadMul = player.ads ? 0.35 : 1;
    const sx = w.melee ? 0 : (Math.random() - 0.5) * w.spread * 2 * spreadMul;
    const sy = w.melee ? 0 : (Math.random() - 0.5) * w.spread * 2 * spreadMul;
    const dir = new THREE.Vector3(sx, sy, -1).normalize().applyEuler(camera.rotation);
    raycaster.set(camera.position, dir);

    const mapHits = raycaster.intersectObjects(arena.mapMeshes, false);
    const mapDist = mapHits.length ? Math.min(maxRange, mapHits[0].distance) : maxRange;

    const tracerStart = camera.position.clone().add(new THREE.Vector3(0.18, -0.14, -0.35).applyEuler(camera.rotation));
    let tracerEnd = camera.position.clone().add(dir.clone().multiplyScalar(mapDist));

    if (mode === "range") {
      const hits = raycaster.intersectObjects(arena.rangeHitMeshes, false);
      if (hits.length && hits[0].distance < mapDist) {
        const hit = hits[0];
        const t = hit.object.userData.target;
        if (t && t.hp > 0) {
          tracerEnd = hit.point.clone();
          const isHead = hit.object.userData.part === "head";
          const dmg = (isHead ? w.headDmg : w.bodyDmg) * (player.ultTime > 0 ? 2 : 1);
          t.hp -= dmg;
          shotDamage += dmg;
          hitAny = true;
          if (isHead) {
            hitHead = true;
            rangeHeadsCount += 1;
          }
          if (t.hp <= 0) {
            rangeHitsCount += 1;
            player.ultCharge = Math.min(3, player.ultCharge + 1);
            if (player.ultCharge === 3) helpers.pushFeed("⚡ УЛЬТА ГОТОВА! НАЖМИ [X]", "head");
            t.group.visible = false;
            t.respawn = 1.1;
          }
        }
      }
    } else {
      const botHits = bot.hp > 0 ? raycaster.intersectObjects(botModel.botHitMeshes, false) : [];
      if (botHits.length && botHits[0].distance < mapDist) {
        const hit = botHits[0];
        tracerEnd = hit.point.clone();
        const isHead = hit.object.userData.part === "head";
        const dmg = (isHead ? w.headDmg : w.bodyDmg) * (player.ultTime > 0 ? 2 : 1);
        bot.hp = Math.max(0, bot.hp - dmg);
        shotDamage += dmg;
        hitAny = true;
        addSparks(hit.point, isHead ? 0xfacc15 : 0xf43f5e, isHead ? 12 : 7);
        if (isHead) {
          hitHead = true;
          totalHeadshots += 1;
          matchKeys += 2;
        }
        bot.flashTimer = 0.1;
        if (mode === "online" && conn && conn.open) conn.send({ type: "hit", dmg, isHead });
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
    helpers.showHitmarker(hitHead);
    helpers.showDmgPopup(shotDamage, hitHead);
    if (hitHead) {
      sfx.headshot();
      helpers.pushFeed(mode === "range" ? `ХЭДШОТ -${shotDamage}` : `ХЭДШОТ -${shotDamage} (+2 🔑)`, "head");
    } else {
      sfx.hit();
    }
    if ((mode === "duel" || mode === "split") && bot.hp <= 0) finishRound(true);
  }

  if (!w.melee && player.ammo[player.slotIdx] === 0 && state === "playing") startReload();
  updateHUD();
}

function fireP2Weapon() {
  const w = getLoadoutWeapon(save, bot.slotIdx);
  if (bot.reloadTimer > 0 || bot.fireCd > 0) return;
  if (!w.melee && bot.ammo[bot.slotIdx] <= 0) {
    bot.reloadTimer = w.reloadTime;
    sfx.reload();
    return;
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
    const mapHits = raycaster.intersectObjects(arena.mapMeshes, false);
    const mapDist = mapHits.length ? Math.min(maxRange, mapHits[0].distance) : maxRange;
    const tStart = camera2.position.clone().add(new THREE.Vector3(0, -0.15, -0.4).applyEuler(camera2.rotation));
    let tEnd = camera2.position.clone().add(dir.clone().multiplyScalar(mapDist));

    const p1Hits = player.hp > 0 ? raycaster.intersectObjects(p1Avatar.p1HitMeshes, false) : [];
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
  if (keys.has("KeyQ")) player.yaw += 2.6 * dt;
  if (keys.has("KeyE")) player.yaw -= 2.6 * dt;
  if (keys.has("KeyF")) firePlayerWeapon();

  bot.fireCd = Math.max(0, bot.fireCd - dt);
  bot.dashCd = Math.max(0, bot.dashCd - dt);
  if (bot.reloadTimer > 0) {
    bot.reloadTimer -= dt;
    if (bot.reloadTimer <= 0) bot.ammo[bot.slotIdx] = getLoadoutWeapon(save, bot.slotIdx).mag;
  }

  if (keys.has("KeyJ")) bot.yaw += 2.6 * dt;
  if (keys.has("KeyL")) bot.yaw -= 2.6 * dt;
  const fx2 = -Math.sin(bot.yaw);
  const fz2 = -Math.cos(bot.yaw);
  const rx2 = Math.cos(bot.yaw);
  const rz2 = -Math.sin(bot.yaw);
  let mx2 = 0;
  let mz2 = 0;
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
  bot.vy -= 21.5 * dt;
  bot.y += bot.vy * dt;
  const g2 = getGroundHeight(bot.x, bot.z, 0.4, bot.y);
  if (bot.y <= g2) { bot.y = g2; bot.vy = 0; bot.grounded = true; }
  if (keys.has("KeyK") || keys.has("Enter")) fireP2Weapon();

  p1Avatar.p1Group.position.set(player.x, player.y, player.z);
  p1Avatar.p1Group.rotation.y = player.yaw + Math.PI;
  botModel.botGroup.position.set(bot.x, bot.y, bot.z);
  botModel.botGroup.rotation.y = bot.yaw + Math.PI;

  camera.rotation.set(0, player.yaw, 0);
  camera.position.set(player.x, player.y + 1.55, player.z);
  camera2.rotation.set(0, bot.yaw, 0);
  camera2.position.set(bot.x, bot.y + 1.55, bot.z);

  const w1 = getLoadoutWeapon(save, player.slotIdx);
  const w2 = getLoadoutWeapon(save, bot.slotIdx);
  ui.p1HpText.textContent = Math.max(0, Math.ceil(player.hp));
  ui.p1Weapon.textContent = w1.short;
  ui.p1Ammo.textContent = w1.melee ? "∞" : (player.reloadTimer > 0 ? "..." : player.ammo[player.slotIdx]);
  ui.p2HpText.textContent = Math.max(0, Math.ceil(bot.hp));
  ui.p2Weapon.textContent = w2.short;
  ui.p2Ammo.textContent = w2.melee ? "∞" : (bot.reloadTimer > 0 ? "..." : bot.ammo[bot.slotIdx]);
}

// --- UI & Input Events ---
ui.mapCards.forEach((card) => {
  card.classList.toggle("active", card.dataset.map === save.selectedMap);
  card.addEventListener("click", () => {
    save.selectedMap = card.dataset.map;
    persistSave(save, ui);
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

ui.openShopBtn.addEventListener("click", () => {
  ensureAudio();
  shop.resetCaseMsg();
  shop.renderShop();
  ui.startMenu.classList.add("hidden");
  ui.shopMenu.classList.remove("hidden");
});
ui.closeShopBtn.addEventListener("click", () => {
  ui.shopMenu.classList.add("hidden");
  ui.startMenu.classList.remove("hidden");
});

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

const urlRoom = new URLSearchParams(location.search).get("room");
if (urlRoom) {
  ui.joinCodeInput.value = urlRoom.toUpperCase();
  ui.startMenu.classList.add("hidden");
  ui.onlineMenu.classList.remove("hidden");
}

ui.playBtn.addEventListener("click", () => startMatch("duel"));
ui.splitBtn.addEventListener("click", () => startMatch("split"));
ui.rangeBtn.addEventListener("click", () => startMatch("range"));
ui.rematchBtn.addEventListener("click", () => startMatch(mode === "split" ? "split" : "duel"));
ui.toMenuBtn.addEventListener("click", goToMenu);
ui.endMenuBtn.addEventListener("click", goToMenu);
ui.resumeBtn.addEventListener("click", () => {
  ui.pauseMenu.classList.add("hidden");
  state = "playing";
  if (isMobile && mode !== "split") setTouchVisibility(true);
  else tryPointerLock();
});

document.addEventListener("pointerlockchange", () => {
  if (mode === "split" || isMobile) return;
  if (document.pointerLockElement !== renderer.domElement && state === "playing") {
    state = "paused";
    mouseDown = false;
    player.ads = false;
    ui.scope.classList.add("hidden");
    ui.pauseMenu.classList.remove("hidden");
  }
});

document.addEventListener("mousemove", (e) => {
  if (mode === "split" || isMobile) return;
  if (document.pointerLockElement !== renderer.domElement || state !== "playing") return;
  const sens = player.ads ? 0.0011 : 0.0022;
  player.yaw -= e.movementX * sens;
  player.pitch = Math.max(-1.42, Math.min(1.42, player.pitch - e.movementY * sens));
});

document.addEventListener("mousedown", (e) => {
  if (state !== "playing" || mode === "split" || isMobile) return;
  if (document.pointerLockElement !== renderer.domElement) tryPointerLock();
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
    player.shieldTime = 3.5;
    player.shieldCd = 10;
    sfx.buy();
    helpers.pushFeed("🛡 ЩИТ АКТИВИРОВАН", "head");
  }
  if (mode !== "split" && e.code === "KeyQ" && player.invisCd <= 0) {
    player.invisTime = 3.5;
    player.invisCd = 12;
    sfx.dash();
    helpers.pushFeed("👻 НЕВИДИМОСТЬ", "");
  }
  if (e.code === "KeyG") throwGrenade();
  if (mode !== "split" && e.code === "KeyX" && player.ultCharge >= 3 && player.ultTime <= 0) {
    player.ultCharge = 0;
    player.ultTime = 8;
    player.shieldTime = Math.max(player.shieldTime, 3);
    player.ammo = save.loadout.map((id) => (WEAPON_CATALOG[id] || WEAPON_CATALOG.ar).mag);
    sfx.mp();
    helpers.showBanner("⚡ УЛЬТА: x2 УРОН!", "#facc15");
    setTimeout(() => { if (state === "playing") helpers.hideBanner(); }, 1100);
    updateHUD();
  }
  if (mode !== "split" && e.code === "KeyF" && player.hookCd <= 0) {
    const dir = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
    raycaster.set(camera.position, dir);
    const hits = raycaster.intersectObjects(arena.mapMeshes, false);
    if (hits.length && hits[0].distance < 34) {
      player.hookTarget = hits[0].point.clone();
      player.hookTime = 0.36;
      player.hookCd = 5;
      player.grounded = false;
      addTracer(
        camera.position.clone().add(new THREE.Vector3(0.2, -0.15, -0.4).applyEuler(camera.rotation)),
        player.hookTarget,
        0x22d3ee,
        0.36
      );
      addSparks(player.hookTarget, 0x22d3ee, 6);
      sfx.dash();
    }
  }
  if (e.code === "KeyC" && mode === "split") selectSlot((player.slotIdx + 1) % 4);
  if (e.code === "KeyM" && mode === "split") bot.slotIdx = (bot.slotIdx + 1) % 4;
  if (e.code === "KeyU" && mode === "split") {
    const w2 = getLoadoutWeapon(save, bot.slotIdx);
    if (!w2.melee && bot.reloadTimer <= 0 && bot.ammo[bot.slotIdx] < w2.mag) {
      bot.reloadTimer = w2.reloadTime;
      sfx.reload();
    }
  }
  if (e.code === "KeyO" && mode === "split" && bot.dashCd <= 0) {
    const fx = -Math.sin(bot.yaw);
    const fz = -Math.cos(bot.yaw);
    bot.dashVx = fx * 24;
    bot.dashVz = fz * 24;
    bot.dashTime = 0.17;
    bot.dashCd = 1.5;
    sfx.dash();
  }
  if (e.code === "Escape" && mode === "split") {
    state = "paused";
    ui.pauseMenu.classList.remove("hidden");
  }
  if (e.code === "ControlLeft" && player.slideCd <= 0 && player.grounded) {
    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    player.slideVx = fx * 19;
    player.slideVz = fz * 19;
    player.slideTime = 0.42;
    player.slideCd = 0.9;
    sfx.dash();
  }
  if (e.code === "Space" && !player.grounded && player.jumpsLeft > 0) {
    player.vy = 8.2;
    player.jumpsLeft -= 1;
    sfx.dash();
  }
  if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
    const mx = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
    const mz = (keys.has("KeyW") ? 1 : 0) - (keys.has("KeyS") ? 1 : 0);
    triggerDash(player, mx, mz);
  }
});

document.addEventListener("keyup", (e) => keys.delete(e.code));

// --- Main Animation Loop ---
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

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
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life -= dt;
    s.vy -= 18 * dt;
    s.mesh.position.x += s.vx * dt;
    s.mesh.position.y += s.vy * dt;
    s.mesh.position.z += s.vz * dt;
    s.mesh.scale.setScalar(Math.max(0.01, s.life * 2.5));
    if (s.life <= 0) {
      scene.remove(s.mesh);
      sparks.splice(i, 1);
    }
  }
  helpers.tickHitmarker(dt);
  if (flashTimer > 0) {
    flashTimer -= dt;
    if (flashTimer <= 0) vm.muzzleFlash.visible = false;
  }

  if (state === "menu") {
    const a = now * 0.00024;
    camera.position.set(Math.sin(a) * 19, 9.5, Math.cos(a) * 19);
    camera.lookAt(0, 1.4, 0);
    vm.vmGroup.visible = false;
    botModel.botGroup.position.set(0, 0, -10);
    botModel.botGroup.visible = true;
    renderer.render(scene, camera);
    return;
  }

  if (state === "roundEnd") {
    roundEndTimer -= dt;
    if (roundEndTimer <= 0) {
      if (playerRounds >= TARGET_ROUNDS || botRounds >= TARGET_ROUNDS) finishMatch();
      else {
        roundNum += 1;
        state = "playing";
        resetRound();
      }
    }
    renderer.render(scene, camera);
    return;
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
    player.equipAnim = Math.max(0, player.equipAnim - dt);
    player.recoilKick = Math.max(0, player.recoilKick - dt * 0.85);
    player.slashAnim = Math.max(0, player.slashAnim - dt);

    updateGrenades(dt);
    vm.setInvisVisual(player.invisTime > 0);
    helpers.updateAbilityPills(player);

    if (player.reloadTimer > 0) {
      player.reloadTimer -= dt;
      if (player.reloadTimer <= 0) {
        player.ammo[player.slotIdx] = getLoadoutWeapon(save, player.slotIdx).mag;
        updateHUD();
      }
    }

    if (mode !== "split") {
      if (keys.has("ArrowLeft")) player.yaw += 2.2 * dt;
      if (keys.has("ArrowRight")) player.yaw -= 2.2 * dt;
      if (keys.has("ArrowUp")) player.pitch = Math.min(1.42, player.pitch + 1.6 * dt);
      if (keys.has("ArrowDown")) player.pitch = Math.max(-1.42, player.pitch - 1.6 * dt);
    }

    // Combined keyboard + mobile joystick movement
    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    const rx = Math.cos(player.yaw);
    const rz = -Math.sin(player.yaw);
    let inX = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0) + touchState.moveX;
    let inZ = (keys.has("KeyW") ? 1 : 0) - (keys.has("KeyS") ? 1 : 0) + touchState.moveZ;
    const inLen = Math.hypot(inX, inZ);
    if (inLen > 1) { inX /= inLen; inZ /= inLen; }
    const mx = fx * inZ + rx * inX;
    const mz = fz * inZ + rz * inX;

    if (player.hookTime > 0 && player.hookTarget) {
      player.hookTime -= dt;
      const hx = player.hookTarget.x - player.x;
      const hy = player.hookTarget.y - (player.y + 1.2);
      const hz = player.hookTarget.z - player.z;
      const hd = Math.hypot(hx, hy, hz) || 1;
      moveWithCollisions(player, (hx / hd) * 28 * dt, (hz / hd) * 28 * dt, 0.45, 1.8);
      player.vy = Math.max(2, (hy / hd) * 16);
    } else if (player.dashTime > 0) {
      player.dashTime -= dt;
      moveWithCollisions(player, player.dashVx * dt, player.dashVz * dt, 0.45, 1.8);
    } else if (player.slideTime > 0) {
      player.slideTime -= dt;
      moveWithCollisions(player, player.slideVx * dt, player.slideVz * dt, 0.45, 1.1);
    } else if (inLen > 0.05) {
      const speed = (player.ads ? 6.2 : 9.6) * Math.min(1, inLen);
      moveWithCollisions(player, mx * speed * dt, mz * speed * dt, 0.45, 1.8);
      player.bobT += dt * 11;
    }

    if (keys.has("Space") && player.grounded) {
      player.vy = 8.4;
      player.grounded = false;
      player.jumpsLeft = 1;
    }
    player.vy -= 21.5 * dt;
    player.y += player.vy * dt;
    const ground = getGroundHeight(player.x, player.z, 0.4, player.y);
    if (player.y <= ground) {
      player.y = ground;
      player.vy = 0;
      player.grounded = true;
      player.jumpsLeft = 2;
    }

    const w = getLoadoutWeapon(save, player.slotIdx);
    if ((mouseDown || touchState.firing) && w.auto) firePlayerWeapon();

    const eyeH = player.slideTime > 0 ? 1.05 : 1.65;
    camera.rotation.order = "YXZ";
    camera.rotation.set(player.pitch, player.yaw, 0);
    camera.position.set(player.x, player.y + eyeH, player.z);

    const targetFov = (player.dashTime > 0 || player.slideTime > 0) ? 88 : player.ads && !w.melee ? w.adsFov : 75;
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 14);
    camera.updateProjectionMatrix();

    const isScoped = player.ads && w.id === "sniper";
    ui.scope.classList.toggle("hidden", !isScoped);
    ui.crosshair.classList.toggle("hidden", isScoped || mode === "split");
    vm.vmGroup.visible = !isScoped;
    vm.updateTransform(player, w);

    if (mode === "online" && conn && conn.open) {
      netSendTimer -= dt;
      if (netSendTimer <= 0) {
        netSendTimer = 0.033;
        conn.send({ type: "state", x: player.x, y: player.y, z: player.z, yaw: player.yaw });
      }
    }

    if (mode === "range") {
      updateRangeTargets(dt);
    } else if (mode === "split") {
      updateSplitScreen(dt);
    } else if (mode === "duel") {
      updateBotAI(dt, {
        bot, botModel, player, difficulty, raycaster, arena,
        moveWithCollisions, addTracer, ui,
        pushFeed: helpers.pushFeed, updateHUD, finishRound,
      });
    }

    ui.dashFill.style.width = `${Math.min(100, (1 - player.dashCd / 1.5) * 100)}%`;
  }

  if (mode === "split" && (state === "playing" || state === "roundEnd" || state === "paused")) {
    const { w, h } = getViewSize();
    const half = Math.floor(w / 2);
    renderer.setScissorTest(true);

    camera.aspect = half / h;
    camera.updateProjectionMatrix();
    p1Avatar.p1Group.visible = false;
    botModel.botGroup.visible = bot.hp > 0;
    vm.vmGroup.visible = true;
    renderer.setViewport(0, 0, half, h);
    renderer.setScissor(0, 0, half, h);
    renderer.render(scene, camera);

    camera2.aspect = (w - half) / h;
    camera2.updateProjectionMatrix();
    p1Avatar.p1Group.visible = player.hp > 0;
    botModel.botGroup.visible = false;
    vm.vmGroup.visible = false;
    renderer.setViewport(half, 0, w - half, h);
    renderer.setScissor(half, 0, w - half, h);
    renderer.render(scene, camera2);

    renderer.setScissorTest(false);
  } else {
    const { w, h } = getViewSize();
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
}

requestAnimationFrame(animate);
