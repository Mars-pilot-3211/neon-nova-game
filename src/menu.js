// src/menu.js — DOM references, HUD, Shop/Cases UI, and Mobile Touch Controls

import { WEAPON_CATALOG, SKINS, CASE_PRICE, TARGET_ROUNDS, getLoadoutWeapon, persistSave, sfx } from "./config.js";

export function getUI() {
  return {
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
    // Mobile touch controls
    touchUI: document.getElementById("touchUI"),
    joyBase: document.getElementById("joyBase"),
    joyKnob: document.getElementById("joyKnob"),
    touchLookZone: document.getElementById("touchLookZone"),
    touchShootBtn: document.getElementById("touchShootBtn"),
    touchJumpBtn: document.getElementById("touchJumpBtn"),
    touchReloadBtn: document.getElementById("touchReloadBtn"),
    touchSwapBtn: document.getElementById("touchSwapBtn"),
    touchDashBtn: document.getElementById("touchDashBtn"),
    touchPauseBtn: document.getElementById("touchPauseBtn"),
  };
}

export function isTouchDevice() {
  return (
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia?.("(pointer: coarse)")?.matches
  );
}

export function createUIHelpers(ui, save) {
  let hitmarkerTimer = 0;

  function renderWeaponsStrip(player) {
    ui.weaponsStrip.innerHTML = save.loadout
      .map((wid, i) => {
        const w = WEAPON_CATALOG[wid] || WEAPON_CATALOG.ar;
        return `<div class="slot ${i === player.slotIdx ? "active" : ""}" data-slot="${i}"><kbd>${i + 1}</kbd><span>${w.short}</span></div>`;
      })
      .join("");
  }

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

  function tickHitmarker(dt) {
    if (hitmarkerTimer > 0) {
      hitmarkerTimer -= dt;
      if (hitmarkerTimer <= 0) ui.hitmarker.classList.add("hidden");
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

  function updateHUD(player, bot, roundNum, playerRounds, botRounds, rangeHitsCount, rangeHeadsCount) {
    const w = getLoadoutWeapon(save, player.slotIdx);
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

  function updateAbilityPills(player) {
    ui.abilityAura.classList.toggle("hidden", player.shieldTime <= 0 && player.invisTime <= 0 && player.ultTime <= 0);
    ui.abilityAura.classList.toggle("ult", player.ultTime > 0);
    ui.abilityAura.classList.toggle("shield", player.shieldTime > 0 && player.ultTime <= 0);
    ui.abilityAura.classList.toggle("invis", player.invisTime > 0 && player.shieldTime <= 0 && player.ultTime <= 0);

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
  }

  return {
    renderWeaponsStrip, showBanner, hideBanner, pushFeed,
    showHitmarker, tickHitmarker, showDmgPopup, updateHUD, updateAbilityPills,
  };
}

export function createShopController(ui, save) {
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

  ui.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      shopTab = btn.dataset.tab;
      ui.tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderShop();
    });
  });

  ui.shopBody.addEventListener("click", (e) => {
    const buyW = e.target.closest("[data-buy-weapon]");
    if (buyW) {
      const w = WEAPON_CATALOG[buyW.dataset.buyWeapon];
      if (w && save.keys >= w.price && !save.ownedWeapons.includes(w.id)) {
        save.keys -= w.price;
        save.ownedWeapons.push(w.id);
        persistSave(save, ui);
        sfx.buy();
        renderShop();
      }
      return;
    }
    const eqW = e.target.closest("[data-equip]");
    if (eqW) {
      save.loadout[Number(eqW.dataset.slot)] = eqW.dataset.equip;
      persistSave(save, ui);
      sfx.reload();
      renderShop();
      return;
    }
    const buyS = e.target.closest("[data-buy-skin]");
    if (buyS) {
      const sk = SKINS.find((s) => s.id === buyS.dataset.buySkin);
      if (sk && save.keys >= sk.price && !save.ownedSkins.includes(sk.id)) {
        save.keys -= sk.price;
        save.ownedSkins.push(sk.id);
        save.activeSkin = sk.id;
        persistSave(save, ui);
        sfx.buy();
        renderShop();
      }
      return;
    }
    const eqS = e.target.closest("[data-equip-skin]");
    if (eqS) {
      save.activeSkin = eqS.dataset.equipSkin;
      persistSave(save, ui);
      sfx.reload();
      renderShop();
      return;
    }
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
      sfx.buy();
      persistSave(save, ui);
      renderShop();
    }
  });

  return { renderShop, resetCaseMsg: () => { lastCaseMsg = ""; } };
}

// --- Mobile Touch Controls (Left Joystick + Right Finger Aim + Otish + Sakrash) ---
export function setupMobileControls(ui, callbacks) {
  const touchState = {
    moveX: 0, // -1..1 (left/right)
    moveZ: 0, // -1..1 (back/forward, positive = forward)
    firing: false,
  };

  let joyId = null;
  let joyCenter = { x: 0, y: 0 };
  const JOY_RADIUS = 48;

  let lookId = null;
  let lastLook = { x: 0, y: 0 };
  const LOOK_SENS = 0.0055;

  function updateKnob(dx, dy) {
    ui.joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }

  // Left joystick
  ui.joyBase.addEventListener("touchstart", (e) => {
    e.preventDefault();
    const t = e.changedTouches[0];
    joyId = t.identifier;
    const rect = ui.joyBase.getBoundingClientRect();
    joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const dx = Math.max(-JOY_RADIUS, Math.min(JOY_RADIUS, t.clientX - joyCenter.x));
    const dy = Math.max(-JOY_RADIUS, Math.min(JOY_RADIUS, t.clientY - joyCenter.y));
    touchState.moveX = dx / JOY_RADIUS;
    touchState.moveZ = -dy / JOY_RADIUS;
    updateKnob(dx, dy);
  }, { passive: false });

  ui.joyBase.addEventListener("touchmove", (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) {
        const rawX = t.clientX - joyCenter.x;
        const rawY = t.clientY - joyCenter.y;
        const dist = Math.hypot(rawX, rawY) || 1;
        const clamped = Math.min(JOY_RADIUS, dist);
        const dx = (rawX / dist) * clamped;
        const dy = (rawY / dist) * clamped;
        touchState.moveX = dx / JOY_RADIUS;
        touchState.moveZ = -dy / JOY_RADIUS;
        updateKnob(dx, dy);
      }
    }
  }, { passive: false });

  function resetJoy(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) {
        joyId = null;
        touchState.moveX = 0;
        touchState.moveZ = 0;
        updateKnob(0, 0);
      }
    }
  }
  ui.joyBase.addEventListener("touchend", resetJoy);
  ui.joyBase.addEventListener("touchcancel", resetJoy);

  // Right-side finger aim zone
  ui.touchLookZone.addEventListener("touchstart", (e) => {
    e.preventDefault();
    if (lookId !== null) return;
    const t = e.changedTouches[0];
    lookId = t.identifier;
    lastLook = { x: t.clientX, y: t.clientY };
  }, { passive: false });

  ui.touchLookZone.addEventListener("touchmove", (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === lookId) {
        const dx = t.clientX - lastLook.x;
        const dy = t.clientY - lastLook.y;
        lastLook = { x: t.clientX, y: t.clientY };
        callbacks.onLook(-dx * LOOK_SENS, -dy * LOOK_SENS);
      }
    }
  }, { passive: false });

  function resetLook(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === lookId) lookId = null;
    }
  }
  ui.touchLookZone.addEventListener("touchend", resetLook);
  ui.touchLookZone.addEventListener("touchcancel", resetLook);

  // Shoot ("Otish") button
  ui.touchShootBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    touchState.firing = true;
    ui.touchShootBtn.classList.add("pressed");
    callbacks.onShoot();
  }, { passive: false });

  function endShoot(e) {
    e.preventDefault();
    touchState.firing = false;
    ui.touchShootBtn.classList.remove("pressed");
  }
  ui.touchShootBtn.addEventListener("touchend", endShoot, { passive: false });
  ui.touchShootBtn.addEventListener("touchcancel", endShoot, { passive: false });

  // Jump ("Sakrash") button
  ui.touchJumpBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    callbacks.onJump();
  }, { passive: false });

  // Extra mobile buttons
  ui.touchReloadBtn?.addEventListener("touchstart", (e) => {
    e.preventDefault();
    callbacks.onReload();
  }, { passive: false });

  ui.touchSwapBtn?.addEventListener("touchstart", (e) => {
    e.preventDefault();
    callbacks.onSwap();
  }, { passive: false });

  ui.touchDashBtn?.addEventListener("touchstart", (e) => {
    e.preventDefault();
    callbacks.onDash();
  }, { passive: false });

  ui.touchPauseBtn?.addEventListener("touchstart", (e) => {
    e.preventDefault();
    callbacks.onPause();
  }, { passive: false });

  // Rotate-to-landscape prompt controls
  const rotatePrompt = document.getElementById("rotatePrompt");
  const rotateLockBtn = document.getElementById("rotateLockBtn");
  const rotateDismissBtn = document.getElementById("rotateDismissBtn");

  rotateLockBtn?.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock("landscape");
      }
    } catch (_) {
      // Orientation lock isn't supported on all browsers (e.g. iOS Safari)
    }
  });

  rotateDismissBtn?.addEventListener("click", () => {
    rotatePrompt?.classList.add("dismissed");
  });

  return touchState;
}
