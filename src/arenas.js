// src/arenas.js — Maps (NEON, ARENA, DOCKS, RANGE), textures, colliders, and targets

import { ARENA_HALF } from "./config.js";

export function createArenaManager(scene, hemi, sun, ui) {
  const mapGroup = new THREE.Group();
  scene.add(mapGroup);

  const arena = {
    colliders: [],
    mapMeshes: [],
    rangeTargets: [],
    rangeHitMeshes: [],
  };

  function makeFloorTexture(bg, line, accent) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = bg;
    x.fillRect(0, 0, 256, 256);
    x.strokeStyle = line;
    x.lineWidth = 4;
    x.strokeRect(2, 2, 252, 252);
    x.fillStyle = accent;
    x.fillRect(10, 10, 8, 8);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    return tex;
  }

  function addMapBox(x, y, z, w, h, d, color, isCover = true, emissive = 0x000000, eInt = 0) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.72,
      metalness: 0.1,
      emissive,
      emissiveIntensity: eInt,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mapGroup.add(mesh);
    if (isCover) {
      arena.mapMeshes.push(mesh);
      arena.colliders.push({
        minX: x - w / 2, maxX: x + w / 2,
        minY: y - h / 2, maxY: y + h / 2,
        minZ: z - d / 2, maxZ: z + d / 2,
      });
    }
    return mesh;
  }

  function spawnRangeTarget(x, z, moveAmp = 0, speed = 1.6) {
    const g = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45 });
    const hMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.45), bMat);
    body.position.y = 1.25;
    body.castShadow = true;
    body.userData = { part: "body" };
    g.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), hMat);
    head.position.y = 2.15;
    head.castShadow = true;
    head.userData = { part: "head" };
    g.add(head);

    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.65, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    legs.position.y = 0.32;
    g.add(legs);

    g.position.set(x, 0, z);
    mapGroup.add(g);

    const t = { group: g, head, body, baseX: x, moveAmp, speed, phase: Math.random() * 6, hp: 100, respawn: 0 };
    body.userData.target = t;
    head.userData.target = t;
    arena.rangeTargets.push(t);
    arena.rangeHitMeshes.push(head, body);
  }

  function addPerimeterWalls(color) {
    addMapBox(0, 2.5, -ARENA_HALF - 0.5, ARENA_HALF * 2 + 2, 5, 1, color);
    addMapBox(0, 2.5, ARENA_HALF + 0.5, ARENA_HALF * 2 + 2, 5, 1, color);
    addMapBox(-ARENA_HALF - 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, color);
    addMapBox(ARENA_HALF + 0.5, 2.5, 0, 1, 5, ARENA_HALF * 2 + 2, color);
  }

  function buildMap(mapId) {
    while (mapGroup.children.length) mapGroup.remove(mapGroup.children[0]);
    arena.colliders = [];
    arena.mapMeshes = [];
    arena.rangeTargets = [];
    arena.rangeHitMeshes = [];
    ui.mapTag.textContent = mapId.toUpperCase();

    if (mapId === "range") {
      scene.background = new THREE.Color(0xdbeafe);
      scene.fog = new THREE.Fog(0xdbeafe, 40, 105);
      hemi.color.setHex(0xffffff);
      hemi.groundColor.setHex(0x64748b);
      hemi.intensity = 0.95;
      sun.color.setHex(0xfff7ed);
      sun.intensity = 0.95;

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
        new THREE.MeshStandardMaterial({ map: makeFloorTexture("#f1f5f9", "#cbd5e1", "#22c55e"), roughness: 0.85 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      mapGroup.add(floor);

      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(ARENA_HALF * 2, 0.45),
        new THREE.MeshBasicMaterial({ color: 0x22c55e })
      );
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.02, 11);
      mapGroup.add(line);

      addPerimeterWalls(0x334155);
      addMapBox(-10, 0.7, 13, 3.5, 1.4, 1.8, 0x475569);
      addMapBox(10, 0.7, 13, 3.5, 1.4, 1.8, 0x475569);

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
      hemi.color.setHex(0xfff7ed);
      hemi.groundColor.setHex(0x475569);
      hemi.intensity = 0.85;
      sun.color.setHex(0xfde68a);
      sun.intensity = 1.05;

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
        new THREE.MeshStandardMaterial({ map: makeFloorTexture("#cbd5e1", "#94a3b8", "#f97316"), roughness: 0.85 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      mapGroup.add(floor);

      addPerimeterWalls(0x334155);
      addMapBox(-6.5, 1.4, 0, 3.2, 2.8, 7.2, 0xea580c);
      addMapBox(6.5, 1.4, 0, 3.2, 2.8, 7.2, 0x0284c7);
      addMapBox(0, 0.7, 0, 4.4, 1.4, 4.4, 0x475569);
      addMapBox(-13, 1.3, 8.5, 3.2, 2.6, 5.2, 0x0f766e);
      addMapBox(13, 1.3, -8.5, 3.2, 2.6, 5.2, 0x0f766e);
      addMapBox(-2.5, 1.0, 11, 4.2, 2.0, 1.5, 0x1e293b);
      addMapBox(2.5, 1.0, -11, 4.2, 2.0, 1.5, 0x1e293b);
      addMapBox(11, 0.9, 12, 3.5, 1.8, 3.5, 0xf59e0b);
      addMapBox(-11, 0.9, -12, 3.5, 1.8, 3.5, 0xf59e0b);
      return;
    }

    if (mapId === "neon") {
      scene.background = new THREE.Color(0x090b1f);
      scene.fog = new THREE.Fog(0x090b1f, 32, 90);
      hemi.color.setHex(0xc4b5fd);
      hemi.groundColor.setHex(0x0f172a);
      hemi.intensity = 0.85;
      sun.color.setHex(0x38bdf8);
      sun.intensity = 0.9;

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
        new THREE.MeshStandardMaterial({ map: makeFloorTexture("#0f172a", "#1e293b", "#22d3ee"), roughness: 0.7 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      mapGroup.add(floor);

      addPerimeterWalls(0x1e1b4b);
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
      return;
    }

    // Default: ARENA
    scene.background = new THREE.Color(0xcce4f6);
    scene.fog = new THREE.Fog(0xcce4f6, 36, 98);
    hemi.color.setHex(0xffffff);
    hemi.groundColor.setHex(0x64748b);
    hemi.intensity = 0.95;
    sun.color.setHex(0xfff7ed);
    sun.intensity = 0.95;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
      new THREE.MeshStandardMaterial({ map: makeFloorTexture("#e2e8f0", "#cbd5e1", "#38bdf8"), roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    mapGroup.add(floor);

    const stripe = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF * 2, 0.4),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.y = 0.015;
    mapGroup.add(stripe);

    addPerimeterWalls(0x334155);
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

  function moveWithCollisions(ent, dx, dz, radius, height) {
    let nx = Math.max(-ARENA_HALF + radius, Math.min(ARENA_HALF - radius, ent.x + dx));
    for (const c of arena.colliders) {
      if (ent.y + height > c.minY && ent.y + 0.35 < c.maxY) {
        if (nx + radius > c.minX && nx - radius < c.maxX && ent.z + radius > c.minZ && ent.z - radius < c.maxZ) {
          nx = ent.x;
          break;
        }
      }
    }
    ent.x = nx;

    let nz = Math.max(-ARENA_HALF + radius, Math.min(ARENA_HALF - radius, ent.z + dz));
    for (const c of arena.colliders) {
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
    for (const c of arena.colliders) {
      if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ && c.maxY <= curY + 0.55) {
        if (c.maxY > ground) ground = c.maxY;
      }
    }
    return ground;
  }

  function updateRangeTargets(dt) {
    for (const t of arena.rangeTargets) {
      if (t.hp <= 0) {
        t.respawn -= dt;
        if (t.respawn <= 0) {
          t.hp = 100;
          t.group.visible = true;
        }
      } else if (t.moveAmp > 0) {
        t.phase += dt * t.speed;
        t.group.position.x = t.baseX + Math.sin(t.phase) * t.moveAmp;
      }
    }
  }

  return { arena, buildMap, moveWithCollisions, getGroundHeight, updateRangeTargets };
}
