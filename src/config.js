// src/config.js — Weapon catalog, skins, difficulty, save storage, and audio synth

export const ARENA_HALF = 22;
export const TARGET_ROUNDS = 5;
export const CASE_PRICE = 25;
export const SAVE_KEY = "rivals_arena_save_v2";

export const WEAPON_CATALOG = {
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

export const SKINS = [
  { id: "classic", name: "Classic", rarity: "common", price: 0, body: 0x1e293b, accent: 0x38bdf8, css: "#38bdf8", desc: "Базовый тактический врап." },
  { id: "cyan", name: "Neon Cyan", rarity: "rare", price: 25, body: 0x0f172a, accent: 0x22d3ee, css: "#22d3ee", desc: "Яркий электрический неон." },
  { id: "crimson", name: "Crimson", rarity: "rare", price: 30, body: 0x240a10, accent: 0xf43f5e, css: "#f43f5e", desc: "Алая агрессия." },
  { id: "emerald", name: "Emerald", rarity: "rare", price: 30, body: 0x052e16, accent: 0x4ade80, css: "#4ade80", desc: "Ядовитый изумруд." },
  { id: "obsidian", name: "Obsidian", rarity: "epic", price: 45, body: 0x09090b, accent: 0x94a3b8, css: "#94a3b8", desc: "Тёмный матовый обсидиан." },
  { id: "violet", name: "Galaxy", rarity: "epic", price: 50, body: 0x1e1b4b, accent: 0xc084fc, css: "#c084fc", desc: "Космический фиолетовый блеск." },
  { id: "gold", name: "Gold Luxe", rarity: "legendary", price: 80, body: 0x292524, accent: 0xfacc15, css: "#facc15", desc: "Легендарное золото чемпиона!" },
];

export const DIFFS = {
  easy: { acc: 0.32, fireDelay: 0.52, speed: 5.8, react: 0.45, dmg: 9 },
  normal: { acc: 0.54, fireDelay: 0.33, speed: 7.4, react: 0.25, dmg: 12 },
  pro: { acc: 0.74, fireDelay: 0.21, speed: 8.9, react: 0.14, dmg: 15 },
};

const defaultSave = {
  keys: 120,
  streak: 0,
  ownedWeapons: ["ar", "sniper", "shotgun", "knife"],
  loadout: ["ar", "sniper", "shotgun", "knife"],
  ownedSkins: ["classic"],
  activeSkin: "classic",
  selectedMap: "neon",
};

export function loadSave() {
  try {
    const parsed = { ...defaultSave, ...JSON.parse(localStorage.getItem(SAVE_KEY) || "{}") };
    if (!Array.isArray(parsed.loadout) || parsed.loadout.length !== 4) {
      parsed.loadout = ["ar", "sniper", "shotgun", "knife"];
    }
    if (!parsed.ownedWeapons.includes("knife")) parsed.ownedWeapons.push("knife");
    return parsed;
  } catch (_) {
    return { ...defaultSave };
  }
}

export function persistSave(save, ui) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  if (ui) {
    ui.menuKeys.textContent = save.keys;
    ui.menuStreak.textContent = save.streak;
    ui.shopKeys.textContent = save.keys;
  }
}

export function getSkin(save) {
  return SKINS.find((s) => s.id === save.activeSkin) || SKINS[0];
}

export function getLoadoutWeapon(save, slot) {
  return WEAPON_CATALOG[save.loadout[slot]] || WEAPON_CATALOG.ar;
}

// --- Web Audio Synth ---
let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
}

export function tone(f1, f2, dur, type = "sawtooth", vol = 0.08) {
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

export function playWeaponSfx(id) {
  if (id === "sniper") {
    tone(185, 38, 0.28, "sawtooth", 0.14);
    tone(980, 260, 0.08, "triangle", 0.07);
  } else if (id === "shotgun") {
    tone(145, 36, 0.2, "square", 0.12);
    tone(320, 75, 0.1, "sawtooth", 0.08);
  } else if (id === "revolver") {
    tone(210, 55, 0.18, "sawtooth", 0.12);
  } else if (id === "smg") {
    tone(320, 110, 0.05, "triangle", 0.06);
  } else if (id === "knife") {
    tone(620, 190, 0.1, "triangle", 0.09);
  } else {
    tone(240, 82, 0.075, "sawtooth", 0.07);
  }
}

export const sfx = {
  hit: () => tone(860, 520, 0.05, "triangle", 0.07),
  headshot: () => {
    tone(1320, 1760, 0.09, "sine", 0.12);
    setTimeout(() => tone(1760, 2200, 0.12, "sine", 0.09), 55);
  },
  reload: () => tone(420, 620, 0.1, "triangle", 0.06),
  dash: () => tone(300, 720, 0.11, "sine", 0.06),
  hurt: () => tone(170, 65, 0.16, "sawtooth", 0.1),
  buy: () => {
    tone(660, 990, 0.09, "triangle", 0.09);
    setTimeout(() => tone(990, 1320, 0.12, "sine", 0.08), 80);
  },
  mp: () => {
    tone(440, 660, 0.16, "triangle", 0.1);
    setTimeout(() => tone(554, 880, 0.24, "triangle", 0.1), 130);
  },
  win: () => {
    tone(523, 659, 0.14, "triangle", 0.09);
    setTimeout(() => tone(659, 880, 0.22, "triangle", 0.09), 110);
  },
  lose: () => {
    tone(310, 210, 0.18, "sawtooth", 0.08);
    setTimeout(() => tone(210, 120, 0.26, "sawtooth", 0.08), 140);
  },
};
