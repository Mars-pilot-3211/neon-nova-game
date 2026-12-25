// src/bot.js — Rival bot state, 3D avatar models (Bot + P1), and AI combat logic

import { DIFFS, sfx } from "./config.js";

export function createBotState() {
  return {
    x: 0, y: 0, z: -17.5, vy: 0, yaw: Math.PI, grounded: true, hp: 100, maxHp: 100,
    strafeDir: 1, strafeTimer: 1.2, fireCd: 0.7, seeTime: 0, flashTimer: 0,
    slotIdx: 0, ammo: [25, 5, 6, 1], reloadTimer: 0, dashCd: 0, dashTime: 0, dashVx: 0, dashVz: 0,
  };
}

export function createBotModel(scene) {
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
  return { botGroup, botBodyMat, botDarkMat, botHitMeshes: [botHead, botTorso, botLegs] };
}

export function createP1Avatar(scene, darkMat) {
  const p1Group = new THREE.Group();
  const p1BodyMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45 });

  const p1Torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.15, 0.52), p1BodyMat);
  p1Torso.position.y = 1.25;
  p1Torso.castShadow = true;
  p1Torso.userData.part = "body";
  p1Group.add(p1Torso);

  const p1Head = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.56, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.4 })
  );
  p1Head.position.y = 2.12;
  p1Head.castShadow = true;
  p1Head.userData.part = "head";
  p1Group.add(p1Head);

  const p1Visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  p1Visor.position.set(0, 2.14, 0.28);
  p1Group.add(p1Visor);

  const p1Legs = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.7, 0.44), darkMat);
  p1Legs.position.y = 0.35;
  p1Legs.castShadow = true;
  p1Legs.userData.part = "body";
  p1Group.add(p1Legs);

  p1Group.visible = false;
  scene.add(p1Group);
  return { p1Group, p1HitMeshes: [p1Head, p1Torso, p1Legs] };
}

export function updateBotAI(dt, ctx) {
  const { bot, botModel, player, difficulty, raycaster, arena, moveWithCollisions, addTracer, ui, pushFeed, updateHUD, finishRound } = ctx;
  if (bot.hp <= 0) return;

  const cfg = DIFFS[difficulty];
  if (bot.flashTimer > 0) {
    bot.flashTimer -= dt;
    botModel.botBodyMat.emissive.setHex(0xffffff);
    botModel.botBodyMat.emissiveIntensity = 0.55;
  } else {
    botModel.botBodyMat.emissiveIntensity = 0;
  }

  const dx = player.x - bot.x;
  const dz = player.z - bot.z;
  const dist = Math.hypot(dx, dz) || 1;
  botModel.botGroup.rotation.y = Math.atan2(dx, dz);

  const origin = new THREE.Vector3(bot.x, bot.y + 1.85, bot.z);
  const target = new THREE.Vector3(player.x, player.y + 1.55, player.z);
  const dir = target.clone().sub(origin).normalize();
  raycaster.set(origin, dir);
  const obstacles = raycaster.intersectObjects(arena.mapMeshes, false);
  const canSee = player.invisTime <= 0 && (!obstacles.length || obstacles[0].distance > dist - 0.5);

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
  botModel.botGroup.position.set(bot.x, bot.y, bot.z);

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
        if (player.shieldTime > 0) {
          sfx.hit();
          pushFeed("ЩИТ ЗАБЛОКИРОВАЛ!", "head");
        } else {
          player.hp = Math.max(0, player.hp - cfg.dmg);
          ui.damageFlash.style.opacity = "0.9";
          setTimeout(() => (ui.damageFlash.style.opacity = "0"), 140);
          sfx.hurt();
          updateHUD();
          if (player.hp <= 0) finishRound(false);
        }
      }
    }
  } else {
    bot.seeTime = Math.max(0, bot.seeTime - dt * 1.5);
  }
}
