// src/player.js — Player state, viewmodel with hands & skins, and movement helpers

import { getSkin, sfx } from "./config.js";

export function createPlayerState() {
  return {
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
}

export function createViewmodel(camera) {
  const vmGroup = new THREE.Group();
  camera.add(vmGroup);

  const vmBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
  const vmAccentMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.42 });

  const vmBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.56), vmBodyMat);
  vmGroup.add(vmBody);

  const vmAccent = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.03, 0.46), vmAccentMat);
  vmAccent.position.set(0, 0.02, -0.02);
  vmGroup.add(vmAccent);

  const vmBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.44), vmAccentMat);
  vmBarrel.position.set(0, 0.04, -0.36);
  vmGroup.add(vmBarrel);

  const vmScope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 10), vmBodyMat);
  vmScope.rotation.x = Math.PI / 2;
  vmScope.position.set(0, 0.1, -0.06);
  vmGroup.add(vmScope);

  const vmGrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.09), vmBodyMat);
  vmGrip.rotation.x = 0.25;
  vmGrip.position.set(0, -0.1, 0.14);
  vmGroup.add(vmGrip);

  // Magazine + Hands/Sleeves
  const vmMag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.08), vmAccentMat);
  vmMag.position.set(0, -0.13, -0.02);
  vmMag.rotation.x = 0.18;
  vmGroup.add(vmMag);

  const handMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });

  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.11), handMat);
  rightHand.position.set(0.02, -0.12, 0.16);
  vmGroup.add(rightHand);

  const rightSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.28), sleeveMat);
  rightSleeve.position.set(0.05, -0.16, 0.34);
  vmGroup.add(rightSleeve);

  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), handMat);
  leftHand.position.set(-0.07, -0.07, -0.18);
  vmGroup.add(leftHand);

  const leftSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.24), sleeveMat);
  leftSleeve.position.set(-0.18, -0.14, -0.05);
  leftSleeve.rotation.y = -0.45;
  vmGroup.add(leftSleeve);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  muzzleFlash.position.set(0, 0.04, -0.62);
  muzzleFlash.visible = false;
  vmGroup.add(muzzleFlash);

  vmGroup.position.set(0.3, -0.26, -0.45);

  function applySkinAndWeapon(save, w) {
    const sk = getSkin(save);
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

  function setInvisVisual(isInvis) {
    vmBodyMat.transparent = isInvis;
    vmBodyMat.opacity = isInvis ? 0.35 : 1;
    vmAccentMat.transparent = isInvis;
    vmAccentMat.opacity = isInvis ? 0.35 : 1;
  }

  function updateTransform(player, w) {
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
  }

  return { vmGroup, muzzleFlash, applySkinAndWeapon, setInvisVisual, updateTransform };
}

export function triggerJump(player) {
  if (player.grounded) {
    player.vy = 8.4;
    player.grounded = false;
    player.jumpsLeft = 1;
    sfx.dash();
  } else if (player.jumpsLeft > 0) {
    player.vy = 8.2;
    player.jumpsLeft -= 1;
    sfx.dash();
  }
}

export function triggerDash(player, moveInputX, moveInputZ) {
  if (player.dashCd > 0) return;
  const fx = -Math.sin(player.yaw);
  const fz = -Math.cos(player.yaw);
  const rx = Math.cos(player.yaw);
  const rz = -Math.sin(player.yaw);
  let dx = fx * moveInputZ + rx * moveInputX;
  let dz = fz * moveInputZ + rz * moveInputX;
  if (dx === 0 && dz === 0) {
    dx = fx;
    dz = fz;
  }
  const len = Math.hypot(dx, dz) || 1;
  player.dashVx = (dx / len) * 24;
  player.dashVz = (dz / len) * 24;
  player.dashTime = 0.17;
  player.dashCd = 1.5;
  sfx.dash();
}
