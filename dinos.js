let dinoUnlocked = JSON.parse(localStorage.getItem("dinoUnlocked") || "[]");
if (!Array.isArray(dinoUnlocked)) {
  dinoUnlocked = [];
}
let dinoCards = {};
try {
  const parsedDinoCards = JSON.parse(localStorage.getItem("dinoCards") || "{}");
  if (parsedDinoCards && typeof parsedDinoCards === "object" && !Array.isArray(parsedDinoCards)) {
    dinoCards = parsedDinoCards;
  }
} catch {
  dinoCards = {};
}
let dinoSquad = [null, null, null];
let selectingDinoSlot = null;
try {
  const rawSquad = localStorage.getItem("dinoSquad");
  if (rawSquad !== null) {
    const parsedSquad = JSON.parse(rawSquad);
    if (Array.isArray(parsedSquad)) {
      dinoSquad = [0, 1, 2].map(i => (typeof parsedSquad[i] === "string" && dinoCards[parsedSquad[i]] ? parsedSquad[i] : null));
    }
  } else {
    const starter = Object.keys(dinoCards).slice(0, 3);
    dinoSquad = [starter[0] || null, starter[1] || null, starter[2] || null];
  }
} catch {
  dinoSquad = [null, null, null];
}
let dinoBattle = {
  wins: 0,
  enemy: null,
  buffActive: false,
  nautilusSlots: [],
  trophies: 0,
  stage: 0,
  stageWins: 0,
  trophyUnlocked: false,
  freeRerollAvailable: false,
  pendingRankEggs: [],
  lastLog: ""
};
try {
  const parsedBattle = JSON.parse(localStorage.getItem("dinoBattle") || "{}");
  if (parsedBattle && typeof parsedBattle === "object" && !Array.isArray(parsedBattle)) {
    dinoBattle = Object.assign(dinoBattle, parsedBattle);
  }
} catch {}
dinoBattle.wins = Math.max(0, Math.floor(Number(dinoBattle.wins) || 0));
dinoBattle.trophies = Math.max(0, Math.floor(Number(dinoBattle.trophies) || 0));
if (dinoBattle.trophies === 0 && dinoBattle.wins > 0) {
  // Compatibility for saves created before trophies existed.
  dinoBattle.trophies = dinoBattle.wins * 3;
}
dinoBattle.stage = Math.max(0, Math.floor(Number(dinoBattle.stage) || 0));
dinoBattle.stageWins = Math.min(2, Math.max(0, Math.floor(Number(dinoBattle.stageWins) || 0)));
dinoBattle.trophyUnlocked = dinoBattle.trophyUnlocked === true || dinoBattle.wins > 0 || dinoBattle.trophies > 0;
dinoBattle.freeRerollAvailable = dinoBattle.freeRerollAvailable === true;
if (!Array.isArray(dinoBattle.nautilusSlots)) {
  dinoBattle.nautilusSlots = [];
}
if (!Array.isArray(dinoBattle.pendingRankEggs)) {
  dinoBattle.pendingRankEggs = [];
}
dinoBattle.pendingRankEggs = dinoBattle.pendingRankEggs.filter(reward => reward && typeof reward === "object");
delete dinoBattle.tier;
delete dinoBattle.charges;
delete dinoBattle.maxCharges;

let dinoUpgrades = {};
try {
  const parsedDinoUpgrades = JSON.parse(localStorage.getItem("dinoUpgrades") || "{}");
  if (parsedDinoUpgrades && typeof parsedDinoUpgrades === "object" && !Array.isArray(parsedDinoUpgrades)) {
    dinoUpgrades = parsedDinoUpgrades;
  }
} catch {
  dinoUpgrades = {};
}

const dinoRarities = [
  { name: "Common", multiplier: 1 },
  { name: "Rare", multiplier: 1.6 },
  { name: "Epic", multiplier: 2.5 },
  { name: "Legendary", multiplier: 4.0 },
  { name: "Mythic", multiplier: 6.0 }
];

const dinoRarityColors = ["#9aaab4", "#4da3ff", "#b58eff", "#e0b030", "#ff6b8a"];

const dinoDefinitions = [
  ["t-rex", "T-Rex", "t-rex.png", 16, 22, 2, "Apex predator with crushing jaws."],
  ["stegosaurus", "Stegosaurus", "stegosaurus.png", 12, 26, 1, "Plated herbivore that swings a spiked tail."],
  ["triceratops", "Triceratops", "triceratops.png", 14, 28, 1, "Three-horned charger built like a tank."],
  ["pterodactyl", "Pterodactyl", "pterodactyl.png", 13, 10, 3, "Swift sky hunter that strikes from above."],
  ["ankylosaurus", "Ankylosaurus", "ankylosaurus.png", 15, 30, 1, "Armored juggernaut with a club tail."],
  ["allosaurus", "Allosaurus", "allosaurus.png", 18, 20, 2, "Relentless pack hunter of the Jurassic."],
  ["brachiosaurus", "Brachiosaurus", "brachiosaurus.png", 20, 35, 1, "Towering giant whose stomp shakes the earth."],
  ["dilophosaurus", "Dilophosaurus", "dilophosaurus.png", 19, 12, 3, "Crested ambusher with venomous spit."],
  ["mosasaurus", "Mosasaurus", "mosasaurus.png", 24, 30, 2, "Colossal sea sovereign of the deep."],
  ["elasmosaurus", "Elasmosaurus", "elasmosaurus.png", 22, 26, 2, "Long-necked ocean striker."],
  ["archaeopteryx", "Archaeopteryx", "archaeopteryx.png", 21, 14, 3, "Feathered pioneer of ancient skies."],
  ["protoceratops", "Protoceratops", "protoceratops.png", 17, 20, 2, "Scrappy desert defender."],
  ["carnotaurus", "Carnotaurus", "carnotaurus.png", 26, 24, 2, "Horned sprinter that charges headfirst."],
  ["dimetrodon", "Dimetrodon", "dimetrodon.png", 23, 20, 3, "Sail-backed predator powered by the sun."],
  ["dunkleosteus", "Dunkleosteus", "dunkleosteus.png", 28, 38, 1, "Armored prehistoric terror of the seas."],
  ["ouranosaurus", "Ouranosaurus", "ouranosaurus.png", 25, 22, 2, "Sail-ridged runner with steady strikes."],
  ["beipiaosaurus", "Beipiaosaurus", "beipiaosaurus.png", 27, 24, 2, "Fluffy-clawed slasher with rapid hits."],
  ["gigantosaurus", "Gigantosaurus", "gigantosaurus.png", 34, 40, 1, "Massive carnivore rivaling the greatest."],
  ["quetzalcoatlus", "Quetzalcoatlus", "quetzalcoatlus.png", 32, 28, 2, "Sky titan with a wingspan like a glider."],
  ["purple-ankylosaurus", "Purple Anky", "purple-ankylosaurus.png", 38, 42, 1, "Rare crystal-shelled ankylosaur."],
  ["origami-dino", "Origami Dino", "origami-dino.png", 42, 30, 2, "Folded paper beast with razor edges."],
  ["toy-dino", "Toy Dino", "toy-dino.png", 46, 32, 1, "Plastic nostalgia that hits surprisingly hard."],
  ["photographer-dino", "Tourist Dino", "photographer-dino.png", 52, 36, 2, "Blinds enemies with a sudden camera flash."],
  ["pink-t-rex", "Pink T-Rex", "pink-t-rex.png", 64, 50, 1, "Stylish apex tyrant in vibrant pink."],
  ["google-dino", "Google Dino", "google-dino.svg", 90, 60, 1, "Unstoppable runner from the offline void."],
  ["abstractdactyl", "Abstractdactyl", "abstractdactyl.png", 9, 12, 3, "Abstract wings flutter in impossible directions."],
  ["bagaceratops", "Bagaceratops", "bagaceratops.png", 11, 20, 2, "Tiny horned browser of the Cretaceous understory."],
  ["chubby-anky", "Chubby Anky", "chubby-anky.png", 13, 30, 1, "Round, cheerful, and surprisingly immovable."],
  ["dimorphodon", "Dimorphodon", "dimorphodon.png", 15, 14, 3, "Two-toothed glider with a sharp little bite."],
  ["gallimimus", "Gallimimus", "gallimimus.png", 14, 16, 2, "Fleet-footed mimic that is always on the move."],
  ["guanlong", "Guanlong", "guanlong.png", 18, 18, 2, "Early tyrannosaur with a distinctive crest."],
  ["hagryphus", "Hagryphus", "hagryphus.png", 17, 24, 2, "Giant oviraptorosaur built for powerful strides."],
  ["ichty", "Ichty", "ichty.png", 8, 10, 3, "A pocket-sized swimmer with big ambitions."],
  ["longisquama", "Longisquama", "longisquama.png", 10, 12, 3, "Climbing oddity with a spectacular feathered crest."],
  ["microraptor", "Microraptor", "microraptor.png", 16, 12, 3, "Four-winged sprinter that attacks from every angle."],
  ["oviraptor", "Oviraptor", "oviraptor.png", 15, 18, 2, "Swift egg thief with a surprisingly hard bite."],
  ["placerias", "Placerias", "placerias.png", 22, 34, 1, "Bulky tusked herbivore from the Triassic."],
  ["plateosaurus", "Plateosaurus", "plateosaurus.png", 19, 28, 1, "Early sauropod with a long neck and sturdy stance."],
  ["trilobite", "Trilobite", "trilobite.png", 7, 22, 1, "Ancient armored crawler from before the dinosaurs."],
  ["yinlong", "Yinlong", "yinlong.png", 12, 16, 2, "One of the earliest horned dinosaurs."],
  ["amargasaurus", "Amargasaurus", "amargasaurus.png", 36, 40, 1, "Twin rows of spines turn its neck into a fortress."],
  ["camarasaurus", "Camarasaurus", "camarasaurus.png", 34, 38, 1, "Massive sauropod with a devastating tail swing."],
  ["deinonychus", "Deinonychus", "deinonychus.png", 28, 22, 2, "Swift sickle-clawed hunter."],
  ["isanosaurus", "Isanosaurus", "isanosaurus.png", 30, 36, 1, "Early giant from the dawn of sauropods."],
  ["kentrosaurus", "Kentrosaurus", "kentrosaurus.png", 26, 30, 1, "Spiky stegosaurid that doubles down on armor."],
  ["pachycephalosaurus", "Pachycephalosaurus", "pachycephalosaurus.png", 25, 26, 2, "Dome-headed charger that wins contests by ram."],
  ["plesiosaurus", "Plesiosaurus", "plesiosaurus.png", 32, 34, 2, "Long-necked marine reptile of ancient seas."],
  ["rhamphorhynchus", "Rhamphorhynchus", "rhamphorhynchus.png", 27, 20, 3, "Beaked flyer with a long, rudder-like tail."],
  ["sauropelta", "Sauropelta", "sauropelta.png", 29, 36, 1, "Armored herbivore draped in bony plates."],
  ["silvisaurus", "Silvisaurus", "silvisaurus.png", 31, 34, 1, "Heavily plated nodosaur built like a walking fortress."],
  ["velociraptor", "Velociraptor", "velociraptor.png", 24, 18, 3, "Intelligent pack hunter with lightning reflexes."],
  ["basilosaurus", "Basilosaurus", "basilosaurus.png", 48, 52, 1, "Ancient whale and sovereign of early oceans."],
  ["brachiocube", "Brachio Cube", "brachiocube.png", 44, 48, 1, "A perfectly cubic sauropod menace."],
  ["ichthyosaurus", "Ichthyosaurus", "ichthyosaurus.png", 42, 36, 2, "Dolphin-like marine reptile from the Jurassic seas."],
  ["pink-triceratops", "Pink Triceratops", "pink-triceratops.png", 46, 44, 1, "A flamboyant three-horned charger in vibrant pink."],
  ["therizinosaurus", "Therizinosaurus", "therizinosaurus.png", 54, 42, 2, "Giant claws give this gentle giant a fearsome edge."],
  ["tsintaosaurus", "Tsintaosaurus", "tsintaosaurus.png", 50, 44, 2, "Crested duck-billed dinosaur with a unicorn-like horn."],
  ["tupandactylus", "Tupandactylus", "tupandactylus.png", 40, 28, 3, "Giant crested flyer of the ancient skies."],
  ["cybersaurus", "Cybersaurus", "cybersaurus.png", 72, 55, 2, "Chrome-plated predator from the future grid."],
  ["kyoryu", "Kyoryu", "Kyōryū.png", 82, 62, 1, "A tiny creature in an oversized dinosaur costume, stomping around like a mighty king."],
  ["loch-ness-monster", "Loch Ness Monster", "loch-ness-monster.png", 68, 58, 1, "Scotland's most photographed mystery, now battling."],
  ["godzilla", "Godzilla", "godzilla.png", 110, 85, 1, "The undisputed king of monsters, awakened."]
].map(function([id, name, file, baseAtk, baseHp, hpUpgradeInterval, description]) {
  return {
    id,
    name,
    image: `assets/dinos/${file}`,
    baseAtk,
    baseHp,
    hpUpgradeInterval,
    baseDef: Math.max(1, baseAtk - 3),
    description
  };
});

// Most dinos defend a little softer than they attack; armored, plated,
// aquatic, or otherwise sturdy individuals can match or exceed their ATK.
const dinoBaseDefOverrides = {
  stegosaurus: 15,
  triceratops: 18,
  ankylosaurus: 20,
  protoceratops: 18,
  dunkleosteus: 32,
  "purple-ankylosaurus": 44,
  "toy-dino": 46,
  dimetrodon: 23,
  bagaceratops: 13,
  "chubby-anky": 18,
  kentrosaurus: 30,
  pachycephalosaurus: 29,
  placerias: 28,
  sauropelta: 33,
  silvisaurus: 35,
  trilobite: 14,
  amargasaurus: 42,
  basilosaurus: 50,
  brachiocube: 48,
  cybersaurus: 80,
  godzilla: 118,
  kyoryu: 88,
  "loch-ness-monster": 75,
  "pink-triceratops": 50
};
dinoDefinitions.forEach(function(dino) {
  if (dinoBaseDefOverrides[dino.id] !== undefined) {
    dino.baseDef = dinoBaseDefOverrides[dino.id];
  }
});

// Fixed per-dino rarity. Base quotas are assigned by strength, then a few
// character-specific overrides promote individual dinos above their band.
const dinoRarityDistribution = [27, 19, 11, 4, 1];
const dinoRarityOverrides = {
  rhamphorhynchus: 2,
  "purple-ankylosaurus": 2,
  quetzalcoatlus: 2,
  brachiocube: 3,
  "pink-t-rex": 3,
  "google-dino": 4
};
const dinoRarityById = new Map();
const dinosByStrength = dinoDefinitions.slice().sort(function(a, b) {
  return a.baseAtk - b.baseAtk || a.id.localeCompare(b.id);
});
let dinoRarityCursor = 0;
dinoRarityDistribution.forEach(function(count, rarity) {
  for (let i = 0; i < count; i += 1) {
    const dino = dinosByStrength[dinoRarityCursor];
    if (dino) {
      dinoRarityById.set(dino.id, rarity);
      dinoRarityCursor += 1;
    }
  }
});
dinoDefinitions.forEach(function(dino) {
  dino.rarity = dinoRarityById.get(dino.id) || 0;
  if (dinoRarityOverrides[dino.id] !== undefined) {
    dino.rarity = dinoRarityOverrides[dino.id];
  }
});
dinoDefinitions.sort(function(a, b) {
  return a.rarity - b.rarity || a.baseAtk - b.baseAtk || a.id.localeCompare(b.id);
});

// Migrate saved cards: one copy only; rarity is fixed per dino, damage grows separately.
Object.keys(dinoCards).forEach(function(id) {
  const card = dinoCards[id];
  if (!card || typeof card !== "object") {
    delete dinoCards[id];
    return;
  }
  const dino = dinoDefinitions.find(d => d.id === id);
  if (!dino) {
    delete dinoCards[id];
    return;
  }
  card.rarity = dino.rarity;
  // Older saves used damageBonus as the upgrade count. Preserve that as the
  // card level while storing future ATK gains as scaled bonus points.
  card.upgradeLevel = Math.max(0, Math.floor(Number(card.upgradeLevel !== undefined ? card.upgradeLevel : card.damageBonus) || 0));
  card.damageBonus = Math.max(0, Math.floor(Number(card.damageBonus) || 0));
  card.defenseBonus = Math.max(0, Math.floor(Number(card.defenseBonus) || 0));
  card.healthBonus = Math.max(0, Math.floor(Number(card.healthBonus) || 0));
  delete card.hp;
  delete card.shield;
  delete card.owned;
});

const DINO_PACK_RARITY_WEIGHTS = [4, 3, 1.5, 0.5, 0.2]; // Common / Rare appear more often.
const DINO_DAMAGE_UPGRADE_BASE_COST = 500;  // Common sparks for level 0, then +100 per level before rarity scaling.
const DINO_UPGRADE_MIN_GAINS = [1, 2, 3, 5, 8]; // Minimum ATK/DEF/HP gained per triggering upgrade, by rarity.
const DINO_FIGHT_SPARK_COST = 50;
const DINO_REROLL_COIN_COST = 1000;
const DINO_BUFF_COIN_COST = 5000;
const DINO_BUFF_COIN_MAX_COST = 10000;
const DINO_NAUTILUS_SHARD_COST = 2500;
const DINO_DUPLICATE_SHARD_MIN = 3000;
const DINO_DUPLICATE_SHARD_MAX = 8000;
const DINO_EGG_BASE_COST = 5000;
const DINO_EGG_COST_STEP = 2500;
const DINO_EGG_MEDAL_COST = 50000;

const dinoUpgradeTracks = {
  hatcheryIncubator: {
    name: "Hatchery Incubator",
    requiredRank: 1,
    description: "Eggs cost fewer medals, and duplicate eggs refund more shards.",
    formatValue: value => `-${value}% egg cost`,
    levels: [
      { value: 3, cost: { p: 1000 } },
      { value: 6, cost: { p: 2500 } },
      { value: 9, cost: { p: 5000 } },
      { value: 12, cost: { p: 10000 } },
      { value: 15, cost: { p: 20000 } }
    ]
  },
  battleTrainer: {
    name: "Battle Trainer",
    requiredRank: 1,
    description: "Individual card upgrades cost fewer sparks.",
    formatValue: value => `-${value}% upgrade costs`,
    levels: [
      { value: 5, cost: { p: 500 } },
      { value: 10, cost: { p: 1500 } },
      { value: 15, cost: { p: 3000 } },
      { value: 20, cost: { p: 6000 } },
      { value: 25, cost: { p: 12000 } }
    ]
  },
  scoutMap: {
    name: "Scout's Map",
    requiredRank: 2,
    description: "Rerolls cost fewer coins. Level 3 makes the first reroll after a victory free.",
    formatValue: value => `-${value}% reroll cost`,
    levels: [
      { value: 20, cost: { c: 500 } },
      { value: 40, cost: { c: 1500 } },
      { value: 60, cost: { c: 4000 } }
    ]
  },
  amberRefinery: {
    name: "Amber Refinery",
    requiredRank: 4,
    description: "Magic Amber costs fewer coins when bought for a battle.",
    formatValue: value => `-${value}% Magic Amber cost`,
    levels: [
      { value: 10, cost: { c: 5000 } },
      { value: 20, cost: { c: 10000 } },
      { value: 30, cost: { c: 20000 } }
    ]
  },
  nautilusWorkshop: {
    name: "Nautilus Workshop",
    requiredRank: 5,
    description: "Nautiluses cost fewer shards. Level 3 also restores shield when a Nautilus blocks a hit.",
    formatValue: value => `-${value}% Nautilus cost`,
    levels: [
      { value: 10, cost: { s: 2500 } },
      { value: 20, cost: { s: 5000 } },
      { value: 30, cost: { s: 10000 } }
    ]
  },
  trophyCabinet: {
    name: "Trophy Cabinet",
    requiredRank: 3,
    description: "Battle rewards are worth more, and defeats refund more sparks.",
    formatValue: value => `+${value}% battle rewards`,
    levels: [
      { value: 5, cost: { m: 1000 } },
      { value: 10, cost: { m: 3000 } },
      { value: 15, cost: { m: 7000 } },
      { value: 20, cost: { m: 15000 } },
      { value: 25, cost: { m: 30000 } }
    ]
  },
  luckyFossil: {
    name: "Lucky Fossil",
    requiredRank: 6,
    description: "Victories have a chance to award double trophies.",
    formatValue: value => `${value}% chance to double trophies`,
    levels: [
      { value: 10, cost: { s: 2500 } },
      { value: 20, cost: { s: 5000 } },
      { value: 30, cost: { s: 10000 } }
    ]
  }
};

const dinoLockedImage = (dinoDefinitions.find(dino => dino.id === "t-rex") || dinoDefinitions[0]).image;

function syncDinoUnlocks(silent = false) {
  // Dino cards are discovered only by hatching eggs; medal milestones no longer grant cards.
  return [];
}

function saveDinoCards() {
  dinoUnlocked = Object.keys(dinoCards);
  localStorage.setItem("dinoUnlocked", JSON.stringify(dinoUnlocked));
  localStorage.setItem("dinoCards", JSON.stringify(dinoCards));
}

function saveDinoSquad() {
  localStorage.setItem("dinoSquad", JSON.stringify(dinoSquad));
}

function saveDinoBattle() {
  localStorage.setItem("dinoBattle", JSON.stringify(dinoBattle));
}

function saveDinoUpgrades() {
  localStorage.setItem("dinoUpgrades", JSON.stringify(dinoUpgrades));
}

function getDinoUpgradeLevel(trackId) {
  const track = dinoUpgradeTracks[trackId];
  if (!track) {
    return 0;
  }
  return Math.min(track.levels.length, Math.max(0, Math.floor(Number(dinoUpgrades[trackId]) || 0)));
}

function getDinoUpgradeValue(trackId) {
  const track = dinoUpgradeTracks[trackId];
  const level = getDinoUpgradeLevel(trackId);
  return level > 0 ? track.levels[level - 1].value : 0;
}

function getDinoEggCost() {
  const ownedCount = Object.keys(dinoCards).length;
  const baseCost = Math.min(DINO_EGG_MEDAL_COST, DINO_EGG_BASE_COST + ownedCount * DINO_EGG_COST_STEP);
  const discount = getDinoUpgradeValue("hatcheryIncubator") / 100;
  return Math.max(100, Math.round(baseCost * (1 - discount) / 100) * 100);
}

function getDinoCardUpgradeCost(id) {
  const level = getDinoCardLevel(id);
  const rarityMultiplier = dinoRarities[getDinoCardRarity(id)].multiplier;
  const rawCost = (DINO_DAMAGE_UPGRADE_BASE_COST + level * 100) * rarityMultiplier;
  const discount = getDinoUpgradeValue("battleTrainer") / 100;
  return Math.max(50, Math.round(rawCost * (1 - discount) / 10) * 10);
}

function getDinoRerollCost() {
  if (dinoBattle.freeRerollAvailable && getDinoUpgradeLevel("scoutMap") >= 3) {
    return 0;
  }
  const discount = getDinoUpgradeValue("scoutMap") / 100;
  return Math.max(0, Math.round(DINO_REROLL_COIN_COST * (1 - discount) / 10) * 10);
}

function getDinoMagicAmberCost(enemy = dinoBattle.enemy) {
  const stage = Math.max(0, Math.floor(Number(enemy && enemy.stage !== undefined ? enemy.stage : dinoBattle.stage) || 0));
  const baseCost = Math.min(DINO_BUFF_COIN_MAX_COST, DINO_BUFF_COIN_COST + stage * 1000);
  const discount = getDinoUpgradeValue("amberRefinery") / 100;
  return Math.max(1000, Math.round(baseCost * (1 - discount) / 100) * 100);
}

function getDinoNautilusCost() {
  const discount = getDinoUpgradeValue("nautilusWorkshop") / 100;
  return Math.max(250, Math.round(DINO_NAUTILUS_SHARD_COST * (1 - discount) / 10) * 10);
}

function getDinoRankInfo(totalTrophies = dinoBattle.trophies) {
  let total = Math.max(0, Math.floor(Number(totalTrophies) || 0));
  let rank = 1;
  let currentThreshold = 0;
  let required = 10;
  while (total >= currentThreshold + required) {
    currentThreshold += required;
    rank += 1;
    required = 10 + (rank - 1) * 5;
  }
  const intoRank = total - currentThreshold;
  return {
    rank,
    currentThreshold,
    nextThreshold: currentThreshold + required,
    required,
    intoRank,
    remaining: Math.max(0, required - intoRank),
    progress: required > 0 ? Math.min(1, intoRank / required) : 1
  };
}

const DINO_SLOT_REQUIRED_RANKS = [1, 2, 4];
const DINO_BATTLE_LOG_REQUIRED_RANK = 2;

function getDinoSlotRequiredRank(slotIndex) {
  return DINO_SLOT_REQUIRED_RANKS[Math.min(2, Math.max(0, Math.floor(Number(slotIndex) || 0)))] || 1;
}

function isDinoSlotUnlocked(slotIndex) {
  return getDinoRankInfo(dinoBattle.trophies).rank >= getDinoSlotRequiredRank(slotIndex);
}

function getDinoMaxBattleSpeed() {
  const rank = getDinoRankInfo(dinoBattle.trophies).rank;
  if (rank >= 5) return 3;
  if (rank >= 3) return 2;
  return 1;
}

function getDinoBattleSpeedRequiredRank(speed) {
  if (speed >= 3) return 5;
  if (speed >= 2) return 3;
  return 1;
}

let dinoBattleSpeed = [1, 2, 3].includes(Number(localStorage.getItem("dinoBattleSpeed"))) ? Number(localStorage.getItem("dinoBattleSpeed")) : 1;
let dinoBattleLogEntries = [];
let dinoBattleLogOpen = false;

function getDinoBattleSpeed() {
  const maxSpeed = getDinoMaxBattleSpeed();
  if (dinoBattleSpeed > maxSpeed) {
    dinoBattleSpeed = maxSpeed;
  }
  return Math.max(1, Math.min(3, Math.floor(Number(dinoBattleSpeed) || 1)));
}

function scaleDinoBattleMs(milliseconds) {
  return Math.max(40, Math.round(milliseconds / getDinoBattleSpeed()));
}

function setDinoBattleSpeed(speed) {
  const requested = Math.max(1, Math.min(3, Math.floor(Number(speed) || 1)));
  if (requested > getDinoMaxBattleSpeed()) {
    return false;
  }
  dinoBattleSpeed = requested;
  localStorage.setItem("dinoBattleSpeed", String(dinoBattleSpeed));
  document.querySelectorAll("#dino-battle-dialog .dino-battle-speed-button").forEach(function(button) {
    const buttonSpeed = Number(button.dataset.battleSpeed) || 1;
    button.setAttribute("aria-pressed", String(buttonSpeed === dinoBattleSpeed));
    button.classList.toggle("is-active", buttonSpeed === dinoBattleSpeed);
  });
  const dialog = document.getElementById("dino-battle-dialog");
  if (dialog) {
    dialog.classList.remove("dino-battle-speed-1", "dino-battle-speed-2", "dino-battle-speed-3");
    dialog.classList.add(`dino-battle-speed-${dinoBattleSpeed}`);
  }
  return true;
}

function addDinoBattleLog(text, kind = "") {
  dinoBattleLogEntries.push({ text: String(text), kind: String(kind || "") });
  if (dinoBattleLogEntries.length > 120) {
    dinoBattleLogEntries = dinoBattleLogEntries.slice(-120);
  }
  const panel = document.querySelector(".dino-battle-log");
  if (panel) {
    const entry = document.createElement("div");
    entry.className = `dino-battle-log-entry${kind ? ` is-${kind}` : ""}`;
    entry.textContent = text;
    panel.appendChild(entry);
    panel.scrollTop = panel.scrollHeight;
  }
}

function spawnDinoDamageNumber(container, amount, kind, offsetX = 0) {
  if (!container || (!amount && kind !== "blocked")) {
    return;
  }
  const label = document.createElement("span");
  label.className = `dino-damage-number is-${kind}`;
  label.textContent = kind === "blocked" ? "Blocked" : `-${formatNumber(amount)}`;
  label.style.left = `calc(50% + ${offsetX}px)`;
  container.appendChild(label);
  label.addEventListener("animationend", function handler() {
    label.removeEventListener("animationend", handler);
    label.remove();
  }, { once: true });
  setTimeout(function() {
    if (label.isConnected) {
      label.remove();
    }
  }, scaleDinoBattleMs(800));
}

function spawnDinoShieldBreakEffect(container) {
  if (!container) {
    return;
  }
  const ring = document.createElement("span");
  ring.className = "dino-shield-break-ring";
  ring.setAttribute("aria-hidden", "true");
  container.appendChild(ring);
  ring.addEventListener("animationend", function handler() {
    ring.removeEventListener("animationend", handler);
    ring.remove();
  }, { once: true });
  setTimeout(function() {
    if (ring.isConnected) {
      ring.remove();
    }
  }, scaleDinoBattleMs(550));
}

function getDinoCard(id) {
  return dinoCards[id] || null;
}

function getDinoCardRarity(id) {
  const dino = dinoDefinitions.find(d => d.id === id);
  if (!dino) {
    return 0;
  }
  return Math.min(dinoRarities.length - 1, Math.max(0, Math.floor(Number(dino.rarity) || 0)));
}

function getDinoCardLevel(id) {
  const card = getDinoCard(id);
  const level = card && card.upgradeLevel !== undefined ? card.upgradeLevel : card && card.damageBonus;
  return Math.max(0, Math.floor(Number(level) || 0));
}

function getDinoDamageBonus(id) {
  const card = getDinoCard(id);
  return Math.max(0, Math.floor(Number(card && card.damageBonus) || 0));
}

function getDinoDefenseBonus(id) {
  const card = getDinoCard(id);
  return Math.max(0, Math.floor(Number(card && card.defenseBonus) || 0));
}

function getDinoHpBonus(id) {
  const card = getDinoCard(id);
  return Math.max(0, Math.floor(Number(card && card.healthBonus) || 0));
}

function getDinoHp(id) {
  const def = dinoDefinitions.find(d => d.id === id);
  const card = getDinoCard(id);
  if (!def || !card) {
    return 0;
  }
  const rarity = dinoRarities[getDinoCardRarity(id)];
  return Math.round(def.baseHp * rarity.multiplier) + getDinoHpBonus(id);
}

function getDinoAtk(id) {
  const def = dinoDefinitions.find(d => d.id === id);
  const card = getDinoCard(id);
  if (!def || !card) {
    return 0;
  }
  const rarity = dinoRarities[getDinoCardRarity(id)];
  return Math.round(def.baseAtk * rarity.multiplier) + getDinoDamageBonus(id);
}

function getDinoDef(id) {
  const def = dinoDefinitions.find(d => d.id === id);
  const card = getDinoCard(id);
  if (!def || !card) {
    return 0;
  }
  const rarity = dinoRarities[getDinoCardRarity(id)];
  return Math.round(def.baseDef * rarity.multiplier) + getDinoDefenseBonus(id);
}

function getDinoCardUpgradeGains(id) {
  const def = dinoDefinitions.find(d => d.id === id);
  const nextLevel = getDinoCardLevel(id) + 1;
  if (!def) {
    return { nextLevel, atk: 1, def: 0, hp: 0 };
  }

  const rarityIndex = getDinoCardRarity(id);
  const rarity = dinoRarities[rarityIndex];
  const minimumGain = DINO_UPGRADE_MIN_GAINS[rarityIndex] || 1;
  const atkGain = Math.max(minimumGain, Math.round(def.baseAtk * rarity.multiplier * 0.02));
  const defGain = Math.max(minimumGain, Math.round(def.baseDef * rarity.multiplier * 0.03));
  const hpGain = Math.max(minimumGain, Math.round(def.baseHp * rarity.multiplier * 0.02));

  return {
    nextLevel,
    atk: atkGain,
    def: nextLevel % 2 === 0 ? defGain : 0,
    hp: nextLevel % def.hpUpgradeInterval === 0 ? hpGain : 0
  };
}

function grantDinoCard(id, rarity = 0) {
  if (dinoCards[id]) {
    // No duplicate cards. Repeat hatches are converted to shards by openDinoPack.
    return;
  }
  const dino = dinoDefinitions.find(d => d.id === id);
  if (!dino) {
    return;
  }
  dinoCards[id] = { rarity: getDinoCardRarity(id), upgradeLevel: 0, damageBonus: 0, defenseBonus: 0, healthBonus: 0 };
  saveDinoCards();
  ensureDinoSquad();
}

function ensureDinoSquad() {
  dinoSquad = [0, 1, 2].map(i => (isDinoSlotUnlocked(i) && dinoSquad[i] && dinoCards[dinoSquad[i]] && dinoDefinitions.some(dino => dino.id === dinoSquad[i]) ? dinoSquad[i] : null));
  if (selectingDinoSlot !== null && !isDinoSlotUnlocked(selectingDinoSlot)) {
    selectingDinoSlot = null;
  }
  saveDinoSquad();
}

function getDinoSquadMembers() {
  ensureDinoSquad();
  return dinoSquad.filter(Boolean);
}

function getDinoSquadRawAtk() {
  const members = getDinoSquadMembers();
  return members.reduce((sum, id) => sum + getDinoAtk(id), 0);
}

function getDinoBattleAtk(id) {
  const atk = getDinoAtk(id);
  return dinoBattle.buffActive ? Math.round(atk * 1.25) : atk;
}

function getDinoSquadAtk() {
  return getDinoSquadMembers().reduce((sum, id) => sum + getDinoBattleAtk(id), 0);
}

function getDinoTeamProfile() {
  const members = getDinoSquadMembers();
  const size = members.length;
  const totalAtk = getDinoSquadRawAtk();
  const avgRarity = size
    ? members.reduce((sum, id) => sum + getDinoCardRarity(id), 0) / size
    : 0;
  const pools = members.map(id => getDinoHp(id) + getDinoDef(id));
  const totalPool = pools.reduce((sum, pool) => sum + pool, 0);
  const avgPool = size ? totalPool / size : 0;
  const weakestPool = size ? Math.min(...pools) : 0;
  return { members, size, totalAtk, avgRarity, totalPool, avgPool, weakestPool };
}

// Enemy strength follows battle stage (advanced by winning) plus the team's
// average rarity. Upgrading ATK does not directly inflate the next enemy pool.
const DINO_BATTLE_RARITY_SCALE = 0.18;

function getDinoBattleStage() {
  return Math.max(0, Math.floor(Number(dinoBattle.stage) || 0));
}

function getDinoBattleDifficulty() {
  const { avgRarity } = getDinoTeamProfile();
  return Math.max(0.5, 1 + getDinoBattleStage() * 0.3 + avgRarity * DINO_BATTLE_RARITY_SCALE);
}

function getDinoTeamKey() {
  ensureDinoSquad();
  return dinoSquad
    .map(id => (id ? `${id}@${getDinoCardRarity(id)}:${getDinoAtk(id)}:${getDinoDef(id)}:${getDinoHp(id)}` : ""))
    .join("|");
}

function generateDinoEnemy() {
  const { totalAtk, avgRarity, avgPool } = getDinoTeamProfile();
  const stage = getDinoBattleStage();
  const difficulty = getDinoBattleDifficulty();
  const poolSize = Math.min(dinoDefinitions.length, 7 + stage * 2);
  const pool = dinoDefinitions.slice().sort(function(a, b) {
    return a.baseAtk - b.baseAtk || a.id.localeCompare(b.id);
  }).slice(0, poolSize);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  const rarityMultiplier = dinoRarities[getDinoCardRarity(pick.id)].multiplier;

  // Aim for roughly 3 rounds at stage 0, rising toward 4 at higher stages.
  // Smaller early teams get a slightly shorter target so slot unlocks remain reachable.
  const size = getDinoSquadMembers().length;
  const baseTargetRounds = size <= 1 ? 2.2 : size === 2 ? 2.7 : 3;
  const targetRounds = baseTargetRounds + Math.min(1, stage * 0.1);
  const variance = 0.9 + Math.random() * 0.25;
  const totalEnemyPool = Math.max(20, Math.round(Math.max(1, totalAtk) * targetRounds * variance));
  const defRatio = pick.baseDef / Math.max(1, pick.baseAtk);
  const shieldFraction = Math.min(0.45, Math.max(0.08, 0.12 + (defRatio - 0.8) * 0.35));
  const maxShield = Math.round(totalEnemyPool * shieldFraction);
  const maxHp = Math.max(20, totalEnemyPool - maxShield);

  const pickedAtk = pick.baseAtk * rarityMultiplier * (1 + stage * 0.08);
  const durabilityAtk = avgPool * (0.42 + Math.min(0.25, stage * 0.03));
  const minAtk = durabilityAtk * 0.7;
  const maxAtk = durabilityAtk > 0 ? durabilityAtk * 1.25 : pickedAtk;
  const enemyAtk = Math.max(1, Math.round(Math.min(Math.max(pickedAtk, minAtk), Math.max(minAtk, maxAtk))));

  dinoBattle.enemy = {
    id: pick.id,
    name: pick.name,
    image: pick.image,
    hp: maxHp,
    maxHp,
    shield: maxShield,
    maxShield,
    atk: enemyAtk,
    stage,
    difficulty,
    teamAtk: totalAtk,
    avgRarity,
    teamKey: getDinoTeamKey()
  };
  saveDinoBattle();
}

function ensureDinoEnemy() {
  if (getDinoSquadMembers().length === 0) {
    return; // No matchup to build until at least one card is chosen.
  }
  const teamKey = getDinoTeamKey();
  if (!dinoBattle.enemy || !dinoBattle.enemy.hp || dinoBattle.enemy.teamKey !== teamKey) {
    generateDinoEnemy();
    return;
  }
  const enemy = dinoBattle.enemy;
  let changed = false;
  if (enemy.maxHp === undefined) {
    enemy.maxHp = enemy.hp;
    changed = true;
  }
  if (enemy.stage === undefined) {
    enemy.stage = getDinoBattleStage();
    changed = true;
  }
  if (enemy.maxShield === undefined) {
    const def = dinoDefinitions.find(d => d.id === enemy.id);
    const rarityMultiplier = def ? dinoRarities[getDinoCardRarity(enemy.id)].multiplier : 1;
    enemy.maxShield = Math.max(0, Math.round((Number(enemy.def) || (def ? def.baseDef * rarityMultiplier : 0))));
    enemy.shield = enemy.maxShield;
    changed = true;
  }
  if (changed) {
    saveDinoBattle();
  }
}

function getDinoPackPool() {
  // Eggs are the only source of cards, so every dino must be eligible for hatching.
  return dinoDefinitions.slice();
}

function getDinoPackWeight(dino, pool) {
  let weight = DINO_PACK_RARITY_WEIGHTS[dino.rarity] || DINO_PACK_RARITY_WEIGHTS[0];
  const ownedCount = pool.filter(candidate => Boolean(dinoCards[candidate.id])).length;
  if (ownedCount >= Math.ceil(pool.length * 0.7) && !dinoCards[dino.id]) {
    weight *= 2;
  }
  // Incubator: rarity focus (Outpost) makes rarer eggs more likely.
  const rarityBoost = typeof getOutpostTrackValue === "function" ? getOutpostTrackValue("eggRarity") : 0;
  if (rarityBoost > 0) {
    weight *= 1 + (rarityBoost / 100) * (Number(dino.rarity) || 0);
  }
  return weight;
}

function pickWeightedDino(pool) {
  if (!pool.length) {
    return null;
  }
  const totalWeight = pool.reduce(function(sum, dino) {
    return sum + getDinoPackWeight(dino, pool);
  }, 0);
  let roll = Math.random() * totalWeight;
  for (const dino of pool) {
    roll -= getDinoPackWeight(dino, pool);
    if (roll < 0) {
      return dino;
    }
  }
  return pool[pool.length - 1];
}

function showDinoPackReveal(picked, rolledRarity, wasOwned, duplicateShardReward = 0, onHatch = null) {
  const overlay = document.getElementById("dino-pack-overlay");
  const img = document.getElementById("dino-pack-image");
  const title = document.getElementById("dino-pack-title");
  const msg = document.getElementById("dino-pack-message");
  const inst = document.getElementById("dino-pack-instruction");
  if (!overlay || !img || !title || !msg || !inst) {
    return;
  }

  const rarityIndex = Math.min(dinoRarities.length - 1, Math.max(0, Number(rolledRarity) || 0));
  const rarityName = dinoRarities[rarityIndex].name;
  const rarityColor = dinoRarityColors[rarityIndex];
  let status = "closed";

  overlay.classList.remove("teeny-chest-opened", "teeny-chest-opening");
  img.src = "assets/dinos/dinosaur-egg.png";
  img.alt = "Dino Egg";
  title.hidden = false;
  title.textContent = "Dino Egg";
  msg.hidden = false;
  msg.textContent = "Click anywhere to open it";
  msg.style.color = "";
  inst.hidden = true;
  inst.textContent = "";
  overlay.hidden = false;
  if (overlay.tagName === "DIALOG" && typeof overlay.showModal === "function") {
    if (!overlay.open) {
      try {
        overlay.showModal();
      } catch {}
    }
  } else if (typeof overlay.showPopover === "function") {
    if (!overlay.hasAttribute("popover")) {
      overlay.setAttribute("popover", "manual");
    }
    try {
      if (!overlay.matches(":popover-open")) {
        overlay.showPopover();
      }
    } catch {}
  }
  void overlay.offsetWidth;
  overlay.focus({ preventScroll: true });

  function hatch() {
    if (status !== "closed") {
      return;
    }
    status = "opening";
    overlay.classList.add("teeny-chest-opening");
    setTimeout(function() {
      if (status !== "opening") {
        return;
      }
      status = "opened";
      if (typeof onHatch === "function") {
        onHatch();
      }
      overlay.classList.remove("teeny-chest-opening");
      overlay.classList.add("teeny-chest-opened");
      img.src = picked.image;
      img.alt = picked.name;
      title.textContent = picked.name;
      if (wasOwned) {
        msg.textContent = `Duplicate\nConverted into ${formatNumber(duplicateShardReward)} shards`;
      } else {
        msg.textContent = rarityName;
        msg.style.color = rarityColor;
      }
      inst.textContent = "Click anywhere to continue";
      inst.hidden = false;
    }, 650);
  }

  function close() {
    if (overlay.tagName === "DIALOG" && overlay.open) {
      overlay.close();
    } else if (typeof overlay.hidePopover === "function") {
      try {
        if (overlay.matches(":popover-open")) {
          overlay.hidePopover();
        }
      } catch {}
    }
    overlay.hidden = true;
    overlay.classList.remove("teeny-chest-opened", "teeny-chest-opening");
    overlay.removeEventListener("click", onClick);
    overlay.removeEventListener("keydown", onKeydown);
  }

  function onClick(event) {
    if (status === "opening") {
      return;
    }
    if (status === "opened") {
      close();
      return;
    }
    hatch();
  }

  function onKeydown(event) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    event.preventDefault();
    if (status === "opened") {
      close();
    } else if (status === "closed") {
      hatch();
    }
  }

  overlay.addEventListener("click", onClick);
  overlay.addEventListener("keydown", onKeydown);
}

function rollDinoEggReward() {
  const pool = getDinoPackPool();
  const picked = pickWeightedDino(pool);
  if (!picked) {
    return null;
  }
  const rarityIndex = getDinoCardRarity(picked.id);
  const wasOwned = Boolean(dinoCards[picked.id]);
  let duplicateShardReward = 0;
  if (wasOwned) {
    const baseReward = DINO_DUPLICATE_SHARD_MIN
      + Math.floor(Math.random() * (DINO_DUPLICATE_SHARD_MAX - DINO_DUPLICATE_SHARD_MIN + 1));
    duplicateShardReward = Math.round(baseReward * (1 + getDinoUpgradeValue("hatcheryIncubator") / 100));
  }
  return {
    pickedId: picked.id,
    rolledRarity: rarityIndex,
    wasOwned,
    duplicateShardReward,
    deferred: true
  };
}

function applyDinoEggReward(reward) {
  if (!reward) {
    return;
  }
  if (reward.wasOwned) {
    shards += reward.duplicateShardReward || 0;
    localStorage.setItem("shards", String(shards));
  } else {
    grantDinoCard(reward.pickedId);
  }
  updateCounterDisplays();
  updateOutpostAffordability();
  renderAchievements();
  renderDinos();
}

function openDinoPack() {
  const medalCost = getDinoEggCost();
  if (getLifetimeMedals() < medalCost) {
    showNotEnoughCurrency(["medals"]);
    return;
  }
  lifetimeMedals = getLifetimeMedals() - medalCost;
  localStorage.setItem("lifetimeMedals", String(lifetimeMedals));

  const reward = rollDinoEggReward();
  if (!reward) {
    return;
  }
  const picked = dinoDefinitions.find(dino => dino.id === reward.pickedId);
  if (picked) {
    showDinoPackReveal(
      picked,
      reward.rolledRarity,
      reward.wasOwned,
      reward.duplicateShardReward,
      function() {
        applyDinoEggReward(reward);
      }
    );
  }
}

function areAllDinosFound() {
  return dinoDefinitions.every(dino => Boolean(dinoCards[dino.id]));
}

// Auto hatch (Outpost): hatches without the reveal animation, silently
// adding the reward to the counters. Only runs once every Dino is found.
function hatchDinoEggSilently() {
  if (!areAllDinosFound()) {
    return false;
  }
  const medalCost = getDinoEggCost();
  if (getLifetimeMedals() < medalCost) {
    return false;
  }
  lifetimeMedals = getLifetimeMedals() - medalCost;
  localStorage.setItem("lifetimeMedals", String(lifetimeMedals));
  const reward = rollDinoEggReward();
  if (!reward) {
    return false;
  }
  applyDinoEggReward(reward);
  return true;
}

setInterval(function() {
  if (typeof outpostUpgrades === "undefined") {
    return;
  }
  if (!outpostUpgrades.autoHatch || !outpostUpgrades.autoHatchEnabled) {
    return;
  }
  if (document.querySelector("dialog[open]")) {
    return;
  }
  hatchDinoEggSilently();
}, 2000);

function rerollDinoEnemy() {
  const coinCost = getDinoRerollCost();
  const battleDialog = document.getElementById("dino-battle-dialog");
  if (dinoBattleAnimationActive) {
    return false;
  }
  if (coinCost > 0 && coins < coinCost) {
    showNotEnoughCurrency(["coins"], battleDialog);
    return false;
  }
  const enemyImage = document.querySelector(".dino-enemy-image");
  // Reroll: grow, change, shrink.
  if (enemyImage) {
    enemyImage.classList.add("dino-enemy-jump");
  }
  if (coinCost > 0) {
    coins -= coinCost;
    localStorage.setItem("coins", String(coins));
  } else {
    dinoBattle.freeRerollAvailable = false;
  }
  generateDinoEnemy();
  dinoBattle.lastLog = `Rerolled enemy: ${dinoBattle.enemy.name} (${formatNumber(dinoBattle.enemy.hp)} HP).`;
  saveDinoBattle();
  updateCounterDisplays();
  renderDinos();
  if (enemyImage) {
    enemyImage.classList.remove("dino-enemy-jump");
    enemyImage.classList.add("dino-enemy-jump");
  }
  return true;
}

function buyDinoBuff() {
  const coinCost = getDinoMagicAmberCost();
  const battleDialog = document.getElementById("dino-battle-dialog");
  if (dinoBattleAnimationActive) {
    return false;
  }
  if (dinoBattle.buffActive) {
    return false;
  }
  if (coins < coinCost) {
    showNotEnoughCurrency(["coins"], battleDialog);
    return false;
  }
  // Temporary upgrades are checked now and paid only when a fight finishes.
  dinoBattle.buffActive = true;
  dinoBattle.lastLog = "Magic Amber: +25% squad ATK for next battle.";
  saveDinoBattle();
  updateCounterDisplays();
  renderDinos();
  if (battleDialog && battleDialog.open) {
    openDinoBattleModal();
  }
  return true;
}

let dinoBattleAnimationActive = false;
let dinoBattleSession = 0;
let dinoFightSparkPaid = false;
let dinoFightEnemyBackup = null;
let selectingNautilusSlot = false;
let dinoBattleResultResolve = null;
const DINO_TEAM_ATTACK_MS = 600;
const DINO_ENEMY_REACTION_MS = 700;
const DINO_TEAM_HIT_MS = Math.round(DINO_TEAM_ATTACK_MS * 0.45);
const DINO_ENEMY_HIT_MS = Math.round(DINO_ENEMY_REACTION_MS * 0.5);
const DINO_TURN_PAUSE_MS = 250;

function waitDinoAnimation(milliseconds) {
  return new Promise(function(resolve) {
    setTimeout(resolve, scaleDinoBattleMs(milliseconds));
  });
}

function renderDinoEnemyHealth() {
  const enemy = dinoBattle.enemy;
  const bar = document.querySelector(".dino-enemy-health");
  const fill = document.querySelector(".dino-enemy-health-fill");
  const text = document.querySelector(".dino-enemy-health-text");
  if (!enemy || !bar || !fill || !text) {
    return;
  }
  const maxHp = Math.max(1, Number(enemy.maxHp) || Number(enemy.hp) || 1);
  const hp = Math.max(0, Math.min(maxHp, Number(enemy.hp) || 0));
  const percent = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  fill.style.width = `${percent}%`;
  text.textContent = `${formatNumber(hp)} / ${formatNumber(maxHp)}`;
  bar.setAttribute("aria-valuenow", String(hp));
  bar.setAttribute("aria-valuemax", String(maxHp));
}

function renderDinoEnemyShield() {
  const enemy = dinoBattle.enemy;
  const fill = document.querySelector(".dino-enemy-shield-fill");
  if (!enemy || !fill) {
    return;
  }
  const maxShield = Math.max(0, Number(enemy.maxShield) || 0);
  const shield = Math.max(0, Math.min(maxShield, Number(enemy.shield) || 0));
  const percent = maxShield > 0 ? Math.max(0, Math.min(100, (shield / maxShield) * 100)) : 0;
  fill.style.width = `${percent}%`;
}

function renderDinoStats(slotIndex, hp, shield) {
  const spot = document.querySelector(`.dino-team-spot-${slotIndex}`);
  if (!spot) {
    return;
  }
  const hpBar = spot.querySelector(".dino-team-hp-fill");
  const hpText = spot.querySelector(".dino-team-hp-text");
  const shieldBar = spot.querySelector(".dino-team-shield-fill");
  const shieldText = spot.querySelector(".dino-team-shield-text");
  const maxHp = Number(spot.dataset.maxHp) || 0;
  const maxShield = Number(spot.dataset.maxShield) || 0;
  if (hpBar) {
    const pct = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;
    hpBar.style.width = `${pct}%`;
  }
  if (hpText) {
    hpText.textContent = hp > 0 ? formatNumber(hp) : "";
  }
  if (shieldBar) {
    const pct = maxShield > 0 ? Math.max(0, Math.min(100, (shield / maxShield) * 100)) : 0;
    shieldBar.style.width = `${pct}%`;
  }
  if (shieldText) {
    shieldText.textContent = shield > 0 ? `Shield ${formatNumber(shield)}` : "";
  }
}

async function playDinoAnimation(element, className, duration, sessionId) {
  if (!element || sessionId !== dinoBattleSession) {
    return;
  }
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  await waitDinoAnimation(duration);
  if (sessionId === dinoBattleSession && element.isConnected) {
    element.classList.remove(className);
  }
}

async function animateDinoFight(sessionId) {
  const enemy = dinoBattle.enemy;
  if (!enemy) {
    return false;
  }
  const enemyImage = document.querySelector(".dino-enemy-image");
  const enemyDisplay = document.querySelector(".dino-enemy-display");
  dinoBattleLogEntries = [];
  const existingLogPanel = document.querySelector(".dino-battle-log");
  if (existingLogPanel) {
    existingLogPanel.innerHTML = "";
  }
  let battleRound = 0;
  const occupiedSlots = [0, 1, 2].filter(slotIndex => Boolean(dinoSquad[slotIndex]));
  let aliveSlots = [...occupiedSlots];
  let enemyWasDefeated = false;
  let fightResult = null; // 'win', 'lose', 'draw'
  const teamState = {};
  occupiedSlots.forEach(function(slotIndex) {
    const id = dinoSquad[slotIndex];
    teamState[slotIndex] = {
      id,
      hp: getDinoHp(id),
      maxHp: getDinoHp(id),
      shield: getDinoDef(id),
      maxShield: getDinoDef(id)
    };
  });

  // Helper: apply shield-then-HP damage to a target object
  function applyDamage(target, damage) {
    if (damage <= 0) {
      return { absorbedByShield: 0, overflowToHp: 0, shieldBroken: false };
    }
    const shieldBefore = Math.max(0, Number(target.shield) || 0);
    const shieldAbsorbed = Math.min(damage, shieldBefore);
    target.shield = Math.max(0, shieldBefore - shieldAbsorbed);
    const overflow = Math.max(0, damage - shieldAbsorbed);
    target.hp = Math.max(0, (Number(target.hp) || 0) - overflow);
    return {
      absorbedByShield: shieldAbsorbed,
      overflowToHp: overflow,
      shieldBroken: shieldBefore > 0 && target.shield === 0
    };
  }

  // Fight loops automatically until the enemy is defeated or all team dinos are dead.
  while (enemyWasDefeated === false && aliveSlots.length > 0) {
    if (sessionId !== dinoBattleSession) {
      return false;
    }

    // Stalemate check: if no alive dino can chip enemy shield/hp, the fight cannot be won.
    const canDamageEnemy = aliveSlots.some(slotIndex => {
      const id = dinoSquad[slotIndex];
      return id ? getDinoBattleAtk(id) > 0 : false;
    });
    if (!canDamageEnemy) {
      fightResult = 'draw';
      break;
    }
    battleRound += 1;
    addDinoBattleLog(`Round ${battleRound}`);

    // Team turn: each alive dino attacks the enemy in slot order.
    for (const slotIndex of aliveSlots) {
      if (sessionId !== dinoBattleSession) {
        return false;
      }
      const spot = document.querySelector(`.dino-team-spot-${slotIndex}`);
      const member = spot ? spot.querySelector(".dino-team-member") : null;

      const id = dinoSquad[slotIndex];
      const damage = id ? Math.max(0, getDinoBattleAtk(id)) : 0;

      if (member) {
        member.classList.remove("dino-team-attack");
        void member.offsetWidth;
        member.classList.add("dino-team-attack");
      }
      await waitDinoAnimation(DINO_TEAM_HIT_MS);
      if (sessionId !== dinoBattleSession) {
        return false;
      }

      if (damage > 0) {
        if (enemyImage) {
          enemyImage.classList.remove("dino-enemy-damaged");
          void enemyImage.offsetWidth;
          enemyImage.classList.add("dino-enemy-damaged");
        }
        const damageResult = applyDamage(enemy, damage);
        if (damageResult.absorbedByShield > 0) {
          spawnDinoDamageNumber(enemyDisplay, damageResult.absorbedByShield, "shield", -14);
        }
        if (damageResult.overflowToHp > 0) {
          spawnDinoDamageNumber(enemyDisplay, damageResult.overflowToHp, "hp", 14);
        }
        if (damageResult.shieldBroken) {
          spawnDinoShieldBreakEffect(enemyDisplay);
        }
        const attackerName = (dinoDefinitions.find(d => d.id === id) || {}).name || id;
        const shieldText = damageResult.absorbedByShield > 0 ? `, ${formatNumber(damageResult.absorbedByShield)} shield damage` : "";
        const hpText = damageResult.overflowToHp > 0 ? `${formatNumber(damageResult.overflowToHp)} HP damage` : "no HP damage";
        addDinoBattleLog(`${attackerName} hits ${enemy.name}: ${shieldText ? shieldText.slice(2) + ", " : ""}${hpText}${damageResult.shieldBroken ? " — shield broken" : ""}`, "team-hit");
        renderDinoEnemyHealth();
        renderDinoEnemyShield();
        saveDinoBattle();
      }

      await waitDinoAnimation(Math.max(0, DINO_TEAM_ATTACK_MS - DINO_TEAM_HIT_MS));
      if (sessionId !== dinoBattleSession) {
        return false;
      }
      if (member) {
        member.classList.remove("dino-team-attack");
      }
      if (enemyImage) {
        enemyImage.classList.remove("dino-enemy-damaged");
      }
      if (enemy.hp <= 0) {
        enemyWasDefeated = true;
        fightResult = 'win';
        break;
      }
    }

    if (enemyWasDefeated || sessionId !== dinoBattleSession) {
      break;
    }
    await waitDinoAnimation(DINO_TURN_PAUSE_MS);
    if (sessionId !== dinoBattleSession) {
      return false;
    }

    // Enemy turn: surviving enemy attacks each alive team dino in slot order.
    const enemyAtk = Math.max(0, Number(enemy.atk) || 0);
    const stillAlive = [];
    for (const slotIndex of aliveSlots) {
      if (sessionId !== dinoBattleSession) {
        return false;
      }

      const spot = document.querySelector(`.dino-team-spot-${slotIndex}`);
      const member = spot ? spot.querySelector(".dino-team-member") : null;
      const id = dinoSquad[slotIndex];

      if (enemyImage) {
        enemyImage.classList.remove("dino-enemy-attack");
        void enemyImage.offsetWidth;
        enemyImage.classList.add("dino-enemy-attack");
      }
      await waitDinoAnimation(DINO_ENEMY_HIT_MS);
      if (sessionId !== dinoBattleSession) {
        return false;
      }

      // On impact: target always recoils, then damage or Nautilus resolves immediately.
      if (member) {
        member.classList.remove("dino-team-recoil");
        void member.offsetWidth;
        member.classList.add("dino-team-recoil");
      }

      const targetState = teamState[slotIndex];
      const hasNautilus = Array.isArray(dinoBattle.nautilusSlots) && dinoBattle.nautilusSlots.includes(slotIndex);
      if (hasNautilus) {
        dinoBattle.nautilusSlots = dinoBattle.nautilusSlots.filter(protectedSlot => protectedSlot !== slotIndex);
        const nautilus = spot ? spot.querySelector(".dino-nautilus") : null;
        if (nautilus) {
          nautilus.classList.add("dino-nautilus-mario-death");
          nautilus.addEventListener("animationend", function handler() {
            nautilus.removeEventListener("animationend", handler);
            nautilus.remove();
          }, { once: true });
        }
        if (spot) {
          spot.classList.remove("has-nautilus");
        }
        spawnDinoDamageNumber(spot, 0, "blocked", 0);
        const defenderName = (dinoDefinitions.find(d => d.id === id) || {}).name || id;
        addDinoBattleLog(`${enemy.name} attacks ${defenderName}: blocked by Nautilus`, "blocked");
        if (targetState && getDinoUpgradeLevel("nautilusWorkshop") >= 3) {
          const restoredShield = Math.round(enemyAtk * 0.25);
          targetState.shield = Math.min(targetState.maxShield, Math.max(0, targetState.shield) + restoredShield);
          renderDinoStats(slotIndex, targetState.hp, targetState.shield);
          addDinoBattleLog(`Nautilus Workshop restores ${formatNumber(restoredShield)} shield to ${defenderName}`, "heal");
        }
        saveDinoBattle();
      } else if (targetState) {
        const damageResult = applyDamage(targetState, enemyAtk);
        if (damageResult.absorbedByShield > 0) {
          spawnDinoDamageNumber(spot, damageResult.absorbedByShield, "shield", -12);
        }
        if (damageResult.overflowToHp > 0) {
          spawnDinoDamageNumber(spot, damageResult.overflowToHp, "hp", 12);
        }
        if (damageResult.shieldBroken) {
          spawnDinoShieldBreakEffect(spot);
        }
        const defenderName = (dinoDefinitions.find(d => d.id === id) || {}).name || id;
        const shieldText = damageResult.absorbedByShield > 0 ? `${formatNumber(damageResult.absorbedByShield)} shield damage, ` : "";
        const hpText = damageResult.overflowToHp > 0 ? `${formatNumber(damageResult.overflowToHp)} HP damage` : "no HP damage";
        addDinoBattleLog(`${enemy.name} hits ${defenderName}: ${shieldText}${hpText}${damageResult.shieldBroken ? " — shield broken" : ""}`, "enemy-hit");
        renderDinoStats(slotIndex, targetState.hp, targetState.shield);
      }

      await waitDinoAnimation(Math.max(0, DINO_ENEMY_REACTION_MS - DINO_ENEMY_HIT_MS));
      if (sessionId !== dinoBattleSession) {
        return false;
      }
      if (enemyImage) {
        enemyImage.classList.remove("dino-enemy-attack");
      }
      if (member) {
        member.classList.remove("dino-team-recoil");
      }

      if (hasNautilus || (targetState && targetState.hp > 0)) {
        stillAlive.push(slotIndex);
      } else {
        if (member) {
          member.hidden = false;
          member.classList.remove("dino-team-attack", "dino-team-recoil");
          member.classList.remove("dino-team-defeated");
          void member.offsetWidth;
          member.classList.add("dino-team-defeated");
        }
        if (spot) {
          spot.classList.add("killed");
        }
        const defeatedName = (dinoDefinitions.find(d => d.id === id) || {}).name || id;
        addDinoBattleLog(`${defeatedName} was defeated`, "defeat");
      }
    }
    aliveSlots = stillAlive;
    if (aliveSlots.length > 0) {
      await waitDinoAnimation(DINO_TURN_PAUSE_MS);
      if (sessionId !== dinoBattleSession) {
        return false;
      }
    }
  }

  if (sessionId !== dinoBattleSession) {
    return false;
  }

  // If all team dinos died, it's a loss.
  if (!enemyWasDefeated && aliveSlots.length === 0) {
    fightResult = 'lose';
  }

  // Show result overlay and play enemy defeat animation.
  if (enemyWasDefeated && enemyImage) {
    enemyImage.classList.add("dino-enemy-jump");
    await waitDinoAnimation(300);
    if (sessionId !== dinoBattleSession) {
      return false;
    }
    enemyImage.classList.remove("dino-enemy-jump");
    enemyImage.classList.add("dino-enemy-flipped");
    await waitDinoAnimation(500);
    if (sessionId !== dinoBattleSession) {
      return false;
    }
  }

  const rewards = calculateDinoBattleRewards(enemy, fightResult);
  if (fightResult === 'win') {
    addDinoBattleLog(`Victory! +${formatNumber(rewards.medalReward)} medals, +${formatNumber(rewards.sparkReward)} sparks, +${formatNumber(rewards.trophyAward)} trophies`, "result");
  } else if (fightResult === 'lose') {
    addDinoBattleLog(`Defeat. +${formatNumber(rewards.consolation)} sparks consolation`, "result");
  } else {
    addDinoBattleLog(`Draw. +${formatNumber(rewards.drawRefund)} sparks refunded`, "result");
  }
  showDinoBattleResult(fightResult, rewards);
  await new Promise(function(resolve) {
    dinoBattleResultResolve = resolve;
  });
  dinoBattleResultResolve = null;
  if (sessionId !== dinoBattleSession) {
    return false;
  }
  hideDinoBattleResult();

  return { result: fightResult, won: enemyWasDefeated && sessionId === dinoBattleSession, rewards };
}

function calculateDinoBattleRewards(enemy, result) {
  const difficulty = Math.max(0.5, Number(enemy && enemy.difficulty) || getDinoBattleDifficulty());
  const trophyMultiplier = 1 + getDinoUpgradeValue("trophyCabinet") / 100;
  if (result === 'win') {
    const enemyStage = Math.max(0, Math.floor(Number(enemy && enemy.stage !== undefined ? enemy.stage : dinoBattle.stage) || 0));
    const enemyRarity = getDinoCardRarity(enemy.id);
    let trophyAward = Math.min(18, Math.max(1,
      2 + enemyStage + enemyRarity + Math.floor(difficulty / 2) + Math.floor(Math.random() * 3)
    ));
    const luckyChance = getDinoUpgradeValue("luckyFossil");
    if (luckyChance > 0 && Math.random() * 100 < luckyChance) {
      trophyAward = Math.min(36, trophyAward * 2);
    }
    const previousRank = getDinoRankInfo(dinoBattle.trophies).rank;
    const newRank = getDinoRankInfo((Math.floor(Number(dinoBattle.trophies) || 0)) + trophyAward).rank;
    return {
      medalReward: Math.round(250 * difficulty * trophyMultiplier * (typeof getMedalGainMultiplier === "function" ? getMedalGainMultiplier() : 1)),
      sparkReward: Math.round((100 + 40 * difficulty) * trophyMultiplier),
      trophyAward,
      previousRank,
      newRank,
      rankUp: newRank > previousRank
    };
  }
  if (result === 'lose') {
    return {
      consolation: Math.min(DINO_FIGHT_SPARK_COST, 40 + getDinoUpgradeLevel("trophyCabinet") * 2)
    };
  }
  return {
    drawRefund: Math.floor(DINO_FIGHT_SPARK_COST / 2)
  };
}

function showDinoBattleResult(result, rewards = null) {
  const scene = document.querySelector(".dino-battle-scene");
  if (!scene) {
    return;
  }
  const existing = scene.querySelector(".dino-battle-result");
  if (existing) {
    existing.remove();
  }
  const overlay = document.createElement("div");
  overlay.className = "dino-battle-result";
  const text = document.createElement("div");
  text.className = "dino-battle-result-text";
  if (result === 'win') {
    text.textContent = "You Win";
  } else if (result === 'lose') {
    text.textContent = "You Lose";
  } else {
    text.textContent = "Draw";
  }
  overlay.appendChild(text);

  const rewardLines = [];
  if (result === 'win' && rewards) {
    rewardLines.push(
      `+${formatNumber(rewards.medalReward)} medals`,
      `+${formatNumber(rewards.sparkReward)} sparks`,
      `+${formatNumber(rewards.trophyAward)} trophies`
    );
    if (rewards.rankUp) {
      rewardLines.push(`Rank ${rewards.newRank}! Egg reward`);
    }
  } else if (result === 'lose' && rewards) {
    rewardLines.push(`+${formatNumber(rewards.consolation)} sparks`);
  } else if (result === 'draw' && rewards) {
    rewardLines.push(`+${formatNumber(rewards.drawRefund)} sparks refunded`);
  }

  if (rewardLines.length > 0) {
    const rewardsBox = document.createElement("div");
    rewardsBox.className = "dino-battle-result-rewards";
    rewardLines.forEach(function(line) {
      const rewardLine = document.createElement("div");
      rewardLine.className = "dino-battle-result-reward";
      rewardLine.textContent = line;
      rewardsBox.appendChild(rewardLine);
    });
    overlay.appendChild(rewardsBox);
  }

  const dismissHint = document.createElement("div");
  dismissHint.className = "dino-battle-result-dismiss";
  dismissHint.textContent = "Click to continue";
  overlay.appendChild(dismissHint);
  overlay.addEventListener("click", function(event) {
    event.stopPropagation();
    event.preventDefault();
    if (dinoBattleResultResolve) {
      const resolve = dinoBattleResultResolve;
      dinoBattleResultResolve = null;
      resolve();
    }
  });
  scene.appendChild(overlay);
}

function refreshDinoBattleModalAfterFight() {
  const dialog = document.getElementById("dino-battle-dialog");
  if (!dialog || !dialog.open) {
    return;
  }
  const enemy = dinoBattle.enemy;
  if (!enemy) {
    return;
  }

  const teamDisplay = dialog.querySelector(".dino-team-display");
  if (teamDisplay) {
    teamDisplay.classList.remove("dino-nautilus-selecting");
  }
  dialog.querySelectorAll(".dino-team-spot").forEach(function(spot, slotIndex) {
    spot.classList.remove("killed", "has-nautilus", "dino-nautilus-choice");
    spot.querySelectorAll(".dino-amber-icon, .dino-nautilus").forEach(function(icon) {
      icon.remove();
    });
    const member = spot.querySelector(".dino-team-member");
    if (member) {
      member.hidden = false;
      member.classList.remove("dino-team-attack", "dino-team-recoil", "dino-team-defeated");
    }
    const id = dinoSquad[slotIndex];
    if (id) {
      renderDinoStats(slotIndex, getDinoHp(id), getDinoDef(id));
    }
  });

  const enemyImg = dialog.querySelector(".dino-enemy-image");
  if (enemyImg) {
    enemyImg.className = "dino-enemy-image";
    enemyImg.src = enemy.image || dinoDefinitions[0].image;
    enemyImg.alt = enemy.name || "Enemy";
  }
  renderDinoEnemyHealth();
  renderDinoEnemyShield();

  const enemyName = dialog.querySelector(".dino-enemy-column .dino-battle-summary-name");
  if (enemyName) {
    enemyName.textContent = enemy.name || "Enemy";
  }
  const enemyAtk = dialog.querySelector(".dino-enemy-column .dino-battle-summary-atk");
  if (enemyAtk) {
    enemyAtk.textContent = `${formatNumber(Number(enemy.atk) || 0)} ATK`;
  }
  const teamAtk = dialog.querySelector(".dino-team-column .dino-battle-summary-atk");
  if (teamAtk) {
    teamAtk.textContent = `${formatNumber(getDinoSquadAtk())} ATK${dinoBattle.buffActive ? " (+25%)" : ""}`;
  }
  updateDinoBattleButtonStates();
}

function hideDinoBattleResult() {
  const scene = document.querySelector(".dino-battle-scene");
  if (!scene) {
    return;
  }
  const existing = scene.querySelector(".dino-battle-result");
  if (existing) {
    existing.remove();
  }
}

function settleDinoTemporaryUpgrades(magicAmberPurchased, magicAmberCost, nautilusCount, nautilusUnitCost) {
  if (magicAmberPurchased && magicAmberCost > 0 && coins >= magicAmberCost) {
    coins -= magicAmberCost;
    localStorage.setItem("coins", String(coins));
  }
  const nautilusCost = Math.max(0, nautilusCount) * Math.max(0, nautilusUnitCost || 0);
  if (nautilusCost > 0 && shards >= nautilusCost) {
    shards -= nautilusCost;
    localStorage.setItem("shards", String(shards));
  }
}

function getDinoOccupiedSlots() {
  ensureDinoSquad();
  return [0, 1, 2].filter(slotIndex => Boolean(dinoSquad[slotIndex]));
}

function getDinoNautilusSlots() {
  if (!Array.isArray(dinoBattle.nautilusSlots)) {
    dinoBattle.nautilusSlots = [];
  }
  const occupiedSlots = getDinoOccupiedSlots();
  dinoBattle.nautilusSlots = [...new Set(dinoBattle.nautilusSlots)]
    .filter(slotIndex => occupiedSlots.includes(slotIndex))
    .sort((a, b) => a - b);
  return dinoBattle.nautilusSlots;
}

function buyDinoNautilus() {
  const battleDialog = document.getElementById("dino-battle-dialog");
  if (dinoBattleAnimationActive) {
    return false;
  }
  const occupiedSlots = getDinoOccupiedSlots();
  const nautilusSlots = getDinoNautilusSlots();
  if (nautilusSlots.length >= occupiedSlots.length) {
    return false;
  }
  if (shards < getDinoNautilusCost()) {
    showNotEnoughCurrency(["shards"], battleDialog);
    return false;
  }
  // No shards are reserved or taken until a fight reaches a result.
  selectingNautilusSlot = true;
  saveDinoBattle();
  if (battleDialog && battleDialog.open) {
    openDinoBattleModal();
  }
  return true;
}

function chooseDinoNautilusSlot(slotIndex) {
  const battleDialog = document.getElementById("dino-battle-dialog");
  if (!selectingNautilusSlot || dinoBattleAnimationActive) {
    return;
  }
  if (slotIndex < 0 || slotIndex > 2) {
    return;
  }
  if (!dinoSquad[slotIndex]) {
    selectingNautilusSlot = false;
    if (battleDialog && battleDialog.open) {
      openDinoBattleModal();
    }
    return;
  }
  const occupiedSlots = getDinoOccupiedSlots();
  const nautilusSlots = getDinoNautilusSlots();
  if (nautilusSlots.includes(slotIndex) || nautilusSlots.length >= occupiedSlots.length) {
    return;
  }
  nautilusSlots.push(slotIndex);
  nautilusSlots.sort((a, b) => a - b);
  saveDinoBattle();
  selectingNautilusSlot = false;
  // openDinoBattleModal re-renders everything with the nautilus applied.
  if (battleDialog && battleDialog.open) {
    openDinoBattleModal();
  }
}

function clearDinoTemporaryUpgrades() {
  dinoBattle.buffActive = false;
  dinoBattle.nautilusSlots = [];
  selectingNautilusSlot = false;
}

function updateDinoBattleTools() {
  const rank = getDinoRankInfo(dinoBattle.trophies).rank;
  const logButton = document.querySelector(".dino-battle-log-button");
  if (logButton) {
    const logLocked = rank < DINO_BATTLE_LOG_REQUIRED_RANK;
    logButton.classList.toggle("is-locked", logLocked);
    logButton.setAttribute("aria-disabled", String(logLocked));
    logButton.setAttribute("aria-pressed", String(Boolean(dinoBattleLogOpen && !logLocked)));
  }
  document.querySelectorAll(".dino-battle-speed-button").forEach(function(button) {
    const speed = Number(button.dataset.battleSpeed) || 1;
    const locked = speed > getDinoMaxBattleSpeed();
    button.classList.toggle("is-locked", locked);
    button.setAttribute("aria-disabled", String(locked));
    button.setAttribute("aria-pressed", String(speed === getDinoBattleSpeed() && !locked));
    button.classList.toggle("is-active", speed === getDinoBattleSpeed() && !locked);
  });
  const dialog = document.getElementById("dino-battle-dialog");
  if (dialog) {
    dialog.classList.remove("dino-battle-speed-1", "dino-battle-speed-2", "dino-battle-speed-3");
    dialog.classList.add(`dino-battle-speed-${getDinoBattleSpeed()}`);
  }
}

function updateDinoBattleButtonStates() {
  const dialog = document.getElementById("dino-battle-dialog");
  if (!dialog || !dialog.open) {
    return;
  }
  const members = getDinoSquadMembers();
  const nautilusSlots = getDinoNautilusSlots();
  const fightBtn = dialog.querySelector(".dino-fight-button");
  const rerollBtn = dialog.querySelector(".dino-reroll-button");
  const buffBtn = dialog.querySelector(".dino-buff-button");
  const nautilusBtn = dialog.querySelector(".dino-nautilus-button");
  if (fightBtn) {
    fightBtn.setAttribute("aria-disabled", String(sparks < DINO_FIGHT_SPARK_COST || dinoBattleAnimationActive));
  }
  if (rerollBtn) {
    const rerollCost = getDinoRerollCost();
    rerollBtn.setAttribute("aria-disabled", String((rerollCost > 0 && coins < rerollCost) || dinoBattleAnimationActive));
  }
  if (buffBtn) {
    buffBtn.setAttribute("aria-disabled", String(dinoBattle.buffActive || coins < getDinoMagicAmberCost() || dinoBattleAnimationActive));
  }
  if (nautilusBtn) {
    nautilusBtn.setAttribute(
      "aria-disabled",
      String(nautilusSlots.length >= members.length || shards < getDinoNautilusCost() || dinoBattleAnimationActive)
    );
  }
  updateDinoBattleTools();
}

function cancelDinoBattleSession() {
  const fightHadStarted = dinoBattleAnimationActive || dinoFightSparkPaid;
  dinoBattleSession += 1;
  dinoBattleAnimationActive = false;
  const resolveBattleResult = dinoBattleResultResolve;
  dinoBattleResultResolve = null;
  if (fightHadStarted && dinoFightEnemyBackup) {
    dinoBattle.enemy = dinoFightEnemyBackup;
  }
  dinoFightEnemyBackup = null;
  if (dinoFightSparkPaid) {
    sparks += DINO_FIGHT_SPARK_COST;
    localStorage.setItem("sparks", String(sparks));
    dinoFightSparkPaid = false;
    updateCounterDisplays();
    updateOutpostAffordability();
  }
  clearDinoTemporaryUpgrades();
  saveDinoBattle();
  renderDinos();
  updateDinoBattleButtonStates();
  hideDinoBattleResult();
  if (resolveBattleResult) {
    resolveBattleResult();
  }
}

async function fightDinoBattle() {
  if (dinoBattleAnimationActive) {
    return;
  }
  const members = getDinoSquadMembers();
  const sparkCost = DINO_FIGHT_SPARK_COST;
  const battleDialog = document.getElementById("dino-battle-dialog");
  if (sparks < sparkCost) {
    showNotEnoughCurrency(["sparks"], battleDialog);
    return;
  }
  if (members.length === 0) {
    showDinoActionMessage("Requires at least one team dino", battleDialog);
    return;
  }

  const sessionId = ++dinoBattleSession;
  const magicAmberPurchased = Boolean(dinoBattle.buffActive);
  const nautilusCount = Array.isArray(dinoBattle.nautilusSlots) ? dinoBattle.nautilusSlots.length : 0;
  let magicAmberCost = 0;
  let nautilusUnitCost = getDinoNautilusCost();
  let enemyDamage = 0;
  let enemyStartingHp = 0;
  selectingNautilusSlot = false;
  dinoBattleAnimationActive = true;
  updateDinoBattleButtonStates();
  try {
    ensureDinoEnemy();
    dinoFightEnemyBackup = dinoBattle.enemy ? Object.assign({}, dinoBattle.enemy) : null;
    magicAmberCost = magicAmberPurchased ? getDinoMagicAmberCost(dinoBattle.enemy) : 0;
    enemyStartingHp = Math.max(0, Number(dinoBattle.enemy.hp) || 0);
    sparks -= sparkCost;
    dinoFightSparkPaid = true;
    localStorage.setItem("sparks", String(sparks));

    const enemy = dinoBattle.enemy;
    const fightOutcome = await animateDinoFight(sessionId);
    if (sessionId !== dinoBattleSession) {
      return;
    }
    const enemyWasDefeated = fightOutcome.won;
    const fightResult = fightOutcome.result;
    const rewards = fightOutcome.rewards || calculateDinoBattleRewards(enemy, fightResult);

    enemyDamage = Math.max(0, enemyStartingHp - (Number(enemy.hp) || 0));
    // Only temporary purchases bought for this fight are settled on a result.
    settleDinoTemporaryUpgrades(magicAmberPurchased, magicAmberCost, nautilusCount, nautilusUnitCost);
    clearDinoTemporaryUpgrades();
    dinoFightEnemyBackup = null;
    dinoBattle.trophyUnlocked = true;

    if (fightResult === 'win') {
      const enemyStage = Math.max(0, Math.floor(Number(enemy.stage !== undefined ? enemy.stage : dinoBattle.stage) || 0));
      const trophyAward = rewards.trophyAward;
      const previousRank = rewards.previousRank;
      const medalReward = rewards.medalReward;
      const sparkReward = rewards.sparkReward;
      dinoBattle.wins += 1;
      dinoBattle.trophies = Math.max(0, Math.floor(Number(dinoBattle.trophies) || 0)) + trophyAward;
      dinoBattle.stageWins = Math.max(0, Math.floor(Number(dinoBattle.stageWins) || 0)) + 1;
      if (dinoBattle.stageWins >= 3) {
        dinoBattle.stage = enemyStage + 1;
        dinoBattle.stageWins = 0;
      }
      dinoBattle.freeRerollAvailable = getDinoUpgradeLevel("scoutMap") >= 3;

      sparks += sparkReward;
      localStorage.setItem("sparks", String(sparks));

      generateDinoEnemy();
      addLifetimeMedals(medalReward, false);
      const newRank = getDinoRankInfo(dinoBattle.trophies).rank;
      let rankMessage = "";
      if (rewards.rankUp) {
        if (!Array.isArray(dinoBattle.pendingRankEggs)) {
          dinoBattle.pendingRankEggs = [];
        }
        dinoBattle.pendingRankEggs.push({});
        rankMessage = ` Rank ${newRank} reached — a reward egg is waiting in Trophies.`;
      }
      dinoBattle.lastLog = `Victory! ${formatNumber(enemyDamage)} vs ${formatNumber(enemyStartingHp)} HP. +${formatNumber(medalReward)} medals, +${formatNumber(sparkReward)} sparks, +${formatNumber(trophyAward)} trophies.${rankMessage}`;
    } else if (fightResult === 'lose') {
      dinoBattle.stage = Math.max(0, Math.floor(Number(dinoBattle.stage) || 0) - 1);
      dinoBattle.stageWins = 0;
      dinoBattle.freeRerollAvailable = false;
      const consolation = rewards.consolation;
      sparks += consolation;
      localStorage.setItem("sparks", String(sparks));
      dinoBattle.lastLog = `Defeat (${formatNumber(enemyDamage)} vs ${formatNumber(enemyStartingHp)} HP). +${formatNumber(consolation)} sparks consolation.`;
      generateDinoEnemy();
    } else {
      const drawRefund = rewards.drawRefund;
      dinoBattle.freeRerollAvailable = false;
      sparks += drawRefund;
      localStorage.setItem("sparks", String(sparks));
      dinoBattle.lastLog = `Draw — neither side could deal damage. +${formatNumber(drawRefund)} sparks refunded.`;
    }

    dinoFightSparkPaid = false;
    saveDinoBattle();
    updateCounterDisplays();
    updateOutpostAffordability();
    renderDinos();
    hideDinoBattleResult();
    if (battleDialog && battleDialog.open) {
      refreshDinoBattleModalAfterFight();
      if (Array.isArray(dinoBattle.pendingRankEggs) && dinoBattle.pendingRankEggs.length > 0) {
        showDinoActionMessage("Rank up! Your reward egg is waiting in Trophies.", battleDialog);
      }
    }
  } finally {
    if (sessionId === dinoBattleSession) {
      dinoBattleAnimationActive = false;
      updateDinoBattleButtonStates();
    }
  }
}

let autoBattleTimer = null;
let autoBattleRerolls = 0;

function stopAutoBattle() {
  if (autoBattleTimer !== null) {
    clearTimeout(autoBattleTimer);
    autoBattleTimer = null;
  }
}

// Rough matchup check: would we need clearly more rounds to kill the enemy
// than it needs to kill us?
function isDinoMatchupBad() {
  const members = getDinoSquadMembers();
  const enemy = dinoBattle.enemy;
  if (!members.length || !enemy) {
    return false;
  }
  const teamAtk = Math.max(1, getDinoSquadAtk());
  const teamHp = members.reduce((sum, id) => sum + getDinoHp(id), 0);
  const enemyHp = Math.max(0, Number(enemy.hp) || 0) + Math.max(0, Number(enemy.shield) || 0);
  const enemyAtk = Math.max(1, Number(enemy.atk) || 0);
  const roundsToKill = enemyHp / teamAtk;
  const roundsToDie = teamHp / enemyAtk;
  return roundsToKill > roundsToDie * 1.1;
}

function maybeRunAutoBattle() {
  if (autoBattleTimer !== null) {
    return;
  }
  const dialog = document.getElementById("dino-battle-dialog");
  if (!outpostUpgrades.autoBattleEnabled || !dialog || !dialog.open) {
    return;
  }
  autoBattleTimer = setTimeout(async function() {
    autoBattleTimer = null;
    const currentDialog = document.getElementById("dino-battle-dialog");
    if (!outpostUpgrades.autoBattleEnabled || !currentDialog || !currentDialog.open) {
      return;
    }
    // A fight is already running (or its result is being displayed): wait.
    if (dinoBattleAnimationActive) {
      maybeRunAutoBattle();
      return;
    }
    if (sparks < DINO_FIGHT_SPARK_COST || getDinoSquadMembers().length === 0) {
      return;
    }
    const rerollCost = getDinoRerollCost();
    const canReroll = rerollCost === 0 || coins >= rerollCost;
    if (autoBattleRerolls < 3 && canReroll && isDinoMatchupBad()) {
      autoBattleRerolls += 1;
      if (rerollDinoEnemy()) {
        openDinoBattleModal();
        maybeRunAutoBattle();
      }
      return;
    }
    autoBattleRerolls = 0;
    const fightPromise = fightDinoBattle();
    // The fight only finishes once the result overlay is dismissed.
    const dismissTimer = setInterval(function() {
      const overlay = document.querySelector(".dino-battle-result");
      if (overlay) {
        overlay.click();
      }
    }, 400);
    try {
      await fightPromise;
      hideDinoBattleResult();
    } finally {
      clearInterval(dismissTimer);
      maybeRunAutoBattle();
    }
  }, 1200);
}

function assignDinoToSlot(slotIndex, id) {
  if (slotIndex < 0 || slotIndex > 2 || !isDinoSlotUnlocked(slotIndex) || !dinoCards[id]) {
    return;
  }
  ensureDinoSquad();
  for (let i = 0; i < 3; i += 1) {
    if (dinoSquad[i] === id) {
      dinoSquad[i] = null;
    }
  }
  dinoSquad[slotIndex] = id;
  selectingDinoSlot = null;
  saveDinoSquad();
  renderDinos();
}

function removeDinoFromSlot(slotIndex) {
  if (slotIndex < 0 || slotIndex > 2) {
    return;
  }
  ensureDinoSquad();
  dinoSquad[slotIndex] = null;
  selectingDinoSlot = null;
  saveDinoSquad();
  renderDinos();
}

function toggleDinoSquad(id) {
  if (!dinoCards[id]) {
    return;
  }
  ensureDinoSquad();
  const existingIndex = dinoSquad.indexOf(id);
  if (existingIndex !== -1) {
    dinoSquad[existingIndex] = null;
  } else {
    const emptyIndex = dinoSquad.findIndex((slotId, index) => slotId === null && isDinoSlotUnlocked(index));
    if (emptyIndex === -1) {
      return;
    }
    dinoSquad[emptyIndex] = id;
  }
  saveDinoSquad();
  renderDinos();
}

function upgradeDinoCard(id) {
  const card = getDinoCard(id);
  if (!card) {
    return false;
  }
  const gains = getDinoCardUpgradeGains(id);
  const cost = getDinoCardUpgradeCost(id);
  if (sparks < cost) {
    return false;
  }
  sparks -= cost;
  localStorage.setItem("sparks", String(sparks));
  card.upgradeLevel = gains.nextLevel;
  card.damageBonus = getDinoDamageBonus(id) + gains.atk;
  // DEF goes up every other upgrade (level 2, 4, 6...), by an amount scaled
  // to this dino's base DEF and rarity.
  if (gains.def > 0) {
    card.defenseBonus = getDinoDefenseBonus(id) + gains.def;
  }
  // HP goes up on the dino's own interval, scaled to its base HP and rarity.
  if (gains.hp > 0) {
    card.healthBonus = getDinoHpBonus(id) + gains.hp;
  }
  saveDinoCards();
  updateCounterDisplays();
  updateOutpostAffordability();
  renderDinos();
  return true;
}

let lastDinoPointer = { clientX: 0, clientY: 0 };

function positionDinoTooltip(tooltip, event) {
  const margin = 12;
  const clientX = Number(event.clientX) || 0;
  const clientY = Number(event.clientY) || 0;
  const maxLeft = window.innerWidth - tooltip.offsetWidth - margin * 2;
  const maxTop = window.innerHeight - tooltip.offsetHeight - margin * 2;
  tooltip.style.left = `${Math.max(margin, Math.min(clientX, maxLeft))}px`;
  tooltip.style.top = `${Math.max(margin, Math.min(clientY, maxTop))}px`;
}

function attachDinoTooltip(button, content) {
  const tooltip = document.createElement("span");
  tooltip.className = "unlock-tooltip encode-sans-semi-expanded-regular";
  tooltip.style.whiteSpace = "pre-line";
  tooltip.textContent = content;
  button.appendChild(tooltip);

  function trackPointer(event) {
    lastDinoPointer = { clientX: event.clientX, clientY: event.clientY };
    positionDinoTooltip(tooltip, event);
  }

  button.addEventListener("mouseenter", trackPointer);
  button.addEventListener("mousemove", trackPointer);
  if (button.matches(":hover")) {
    positionDinoTooltip(tooltip, lastDinoPointer);
  }
  requestAnimationFrame(function() {
    if (button.isConnected && button.matches(":hover")) {
      positionDinoTooltip(tooltip, lastDinoPointer);
    }
  });
  return tooltip;
}

document.addEventListener("mousemove", function(event) {
  lastDinoPointer = { clientX: event.clientX, clientY: event.clientY };
}, true);

function createDinoCloseButton(dialog, onClose = null) {
  const closeX = document.createElement("button");
  closeX.type = "button";
  closeX.className = "dino-modal-close-x";
  closeX.setAttribute("aria-label", "Close");
  const symbol = document.createElement("span");
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = "×";
  closeX.appendChild(symbol);
  attachDinoTooltip(closeX, "Close");
  closeX.addEventListener("click", function(event) {
    event.stopPropagation();
    animateDinoIcon(symbol);
    if (typeof onClose === "function") {
      onClose();
    } else if (typeof dialog.close === "function") {
      dialog.close();
    }
  });
  return closeX;
}

function showDinoActionMessage(message, dialog) {
  // Reuse the game's existing bottom-screen notification, not a popup-local log.
  showNotification([message]);

  // Native modal dialogs create a top layer; promote only this notification so
  // dino popup action messages still paint above the backdrop/content.
  const notification = document.getElementById("notification");
  if (!notification || !dialog || !dialog.open || typeof notification.showPopover !== "function") {
    return;
  }
  if (!notification.hasAttribute("popover")) {
    notification.setAttribute("popover", "manual");
  }
  notification.hidden = false;
  try {
    if (!notification.matches(":popover-open")) {
      notification.showPopover();
    }
  } catch {
    // Existing visibility remains as a fallback on browsers without Popover.
  }
}

function openDinoCardModal(id) {
  const dialog = document.getElementById("dino-card-dialog");
  const body = document.getElementById("dino-card-modal-body");
  const def = dinoDefinitions.find(d => d.id === id);
  const card = getDinoCard(id);
  if (!dialog || !body || !def || !card) {
    return;
  }

  const renderModalContent = function() {
    const currentCard = getDinoCard(id);
    if (!currentCard) {
      dialog.close();
      return;
    }
    const rarityIndex = getDinoCardRarity(id);
    const rarity = dinoRarities[rarityIndex];
    const atk = getDinoAtk(id);
    const hp = getDinoHp(id);
    const canUpgrade = sparks >= getDinoCardUpgradeCost(id);

    body.innerHTML = "";
    const cardFrame = document.createElement("div");
    cardFrame.className = `dino-modal-card dino-rarity-${rarityIndex}`;

    const badge = document.createElement("span");
    badge.className = `dino-rarity-badge dino-rarity-badge-${rarityIndex}`;
    badge.textContent = rarity.name;

    const img = document.createElement("img");
    img.src = def.image;
    img.alt = def.name;
    img.className = "dino-modal-image";

    const title = document.createElement("h2");
    title.className = "dino-modal-title";
    title.textContent = def.name;

    const desc = document.createElement("p");
    desc.className = "dino-modal-description";
    desc.textContent = def.description;

    const levelRow = document.createElement("div");
    levelRow.className = "dino-card-level-row";
    const levelAnchor = document.createElement("span");
    levelAnchor.className = "dino-card-level-anchor";
    const level = document.createElement("span");
    level.className = "dino-card-level";
    level.textContent = `Level ${getDinoCardLevel(id)}`;

    const upgradeBtn = document.createElement("button");
    upgradeBtn.type = "button";
    upgradeBtn.className = "dino-action-button dino-upgrade-button dino-level-upgrade";
    const upgradeIcon = document.createElement("img");
    upgradeIcon.src = "assets/dinos/upgrade.png";
    upgradeIcon.alt = "";
    upgradeIcon.setAttribute("aria-hidden", "true");
    upgradeBtn.appendChild(upgradeIcon);
    const gains = getDinoCardUpgradeGains(id);
    const upgradeCost = getDinoCardUpgradeCost(id);
    const gainLines = [`+${formatNumber(gains.atk)} ATK`];
    if (gains.def > 0) {
      gainLines.push(`+${formatNumber(gains.def)} DEF`);
    }
    if (gains.hp > 0) {
      gainLines.push(`+${formatNumber(gains.hp)} HP`);
    }
    const upgradeDetail = [`Upgrade to Level ${gains.nextLevel}`, ...gainLines, `Cost ${formatNumber(upgradeCost)} sparks`].join("\n");
    upgradeBtn.setAttribute("aria-disabled", String(!canUpgrade));
    upgradeBtn.setAttribute("aria-label", upgradeDetail);
    attachDinoTooltip(upgradeBtn, upgradeDetail);
    upgradeBtn.addEventListener("click", function() {
      if (sparks < getDinoCardUpgradeCost(id)) {
        showNotEnoughCurrency(["sparks"], dialog);
        return;
      }
      if (upgradeDinoCard(id)) {
        renderModalContent();
      }
    });

    levelAnchor.append(level, upgradeBtn);
    levelRow.appendChild(levelAnchor);

    const stats = document.createElement("p");
    stats.className = "dino-modal-stats";
    const hpValue = document.createElement("span");
    hpValue.className = "dino-hp-value";
    hpValue.textContent = formatNumber(hp);
    const hpLabel = document.createElement("span");
    hpLabel.className = "dino-hp-label";
    hpLabel.textContent = "HP";
    const damageValue = document.createElement("span");
    damageValue.className = "dino-damage-value";
    damageValue.textContent = formatNumber(atk);
    const damageLabel = document.createElement("span");
    damageLabel.className = "dino-damage-label";
    damageLabel.textContent = "ATK";
    const defValue = document.createElement("span");
    defValue.className = "dino-def-value";
    defValue.textContent = formatNumber(getDinoDef(id));
    const defLabel = document.createElement("span");
    defLabel.className = "dino-def-label";
    defLabel.textContent = "DEF";
    stats.append(hpValue, hpLabel, damageValue, damageLabel, defValue, defLabel);

    const closeX = createDinoCloseButton(dialog);
    cardFrame.append(badge, img, title, levelRow, desc, stats);
    body.appendChild(cardFrame);
    body.appendChild(closeX);
    if (dialog.open) {
      fitDinoText(title, 24, 14);
    }
  };

  renderModalContent();
  if (!dialog.open) {
    dialog.showModal();
  }
  fitDinoText(document.querySelector("#dino-card-dialog .dino-modal-title"), 24, 14);
}

function openDinoBattleModal() {
  const dialog = document.getElementById("dino-battle-dialog");
  const body = document.getElementById("dino-battle-modal-body");
  if (!dialog || !body) {
    return;
  }
  if (!dialog.dataset.autoBattleCloseBound) {
    dialog.dataset.autoBattleCloseBound = "true";
    dialog.addEventListener("close", stopAutoBattle);
  }
  const members = getDinoSquadMembers();
  if (members.length === 0) {
    return;
  }
  ensureDinoEnemy();

  body.innerHTML = "";
  const frame = document.createElement("div");
  frame.className = "dino-modal-card";

  const title = document.createElement("h2");
  title.className = "dino-modal-title";
  title.textContent = "Dino Battle";

  const currentRank = getDinoRankInfo(dinoBattle.trophies).rank;
  const tools = document.createElement("div");
  tools.className = "dino-battle-tools";
  const logButton = document.createElement("button");
  logButton.type = "button";
  logButton.className = "dino-battle-tool-button dino-battle-log-button";
  logButton.textContent = "Log";
  logButton.setAttribute("aria-label", "Toggle battle log");
  logButton.setAttribute("aria-pressed", String(Boolean(dinoBattleLogOpen && currentRank >= DINO_BATTLE_LOG_REQUIRED_RANK)));
  if (currentRank < DINO_BATTLE_LOG_REQUIRED_RANK) {
    logButton.classList.add("is-locked");
    logButton.setAttribute("aria-disabled", "true");
  }
  logButton.addEventListener("click", function() {
    if (getDinoRankInfo(dinoBattle.trophies).rank < DINO_BATTLE_LOG_REQUIRED_RANK) {
      showDinoActionMessage(`Battle log unlocks at Rank ${DINO_BATTLE_LOG_REQUIRED_RANK}`, dialog);
      return;
    }
    dinoBattleLogOpen = !dinoBattleLogOpen;
    const panel = dialog.querySelector(".dino-battle-log");
    if (panel) {
      panel.hidden = !dinoBattleLogOpen;
      if (dinoBattleLogOpen) {
        panel.scrollTop = panel.scrollHeight;
      }
    }
    updateDinoBattleTools();
  });
  tools.appendChild(logButton);
  [1, 2, 3].forEach(function(speed) {
    const speedButton = document.createElement("button");
    speedButton.type = "button";
    speedButton.className = "dino-battle-tool-button dino-battle-speed-button";
    speedButton.dataset.battleSpeed = String(speed);
    speedButton.textContent = `${speed}×`;
    speedButton.setAttribute("aria-label", speed === 1 ? "Battle speed 1x" : `${speed}x battle speed`);
    speedButton.setAttribute("aria-pressed", String(speed === getDinoBattleSpeed()));
    if (speed === getDinoBattleSpeed()) {
      speedButton.classList.add("is-active");
    }
    if (speed > getDinoMaxBattleSpeed()) {
      speedButton.classList.add("is-locked");
      speedButton.setAttribute("aria-disabled", "true");
    }
    speedButton.addEventListener("click", function() {
      const requiredRank = getDinoBattleSpeedRequiredRank(speed);
      if (getDinoRankInfo(dinoBattle.trophies).rank < requiredRank) {
        showDinoActionMessage(`${speed}x speed unlocks at Rank ${requiredRank}`, dialog);
        return;
      }
      setDinoBattleSpeed(speed);
      updateDinoBattleTools();
    });
    tools.appendChild(speedButton);
  });
  if (outpostUpgrades.autoBattle) {
    const autoBattleButton = document.createElement("button");
    autoBattleButton.type = "button";
    autoBattleButton.className = "dino-battle-tool-button dino-battle-auto-button";
    const updateAutoBattleLabel = function() {
      autoBattleButton.textContent = outpostUpgrades.autoBattleEnabled ? "Auto on" : "Auto";
      autoBattleButton.setAttribute("aria-pressed", String(outpostUpgrades.autoBattleEnabled));
      autoBattleButton.setAttribute("aria-label", `Auto battle: ${outpostUpgrades.autoBattleEnabled ? "on" : "off"}`);
      autoBattleButton.classList.toggle("is-active", outpostUpgrades.autoBattleEnabled);
    };
    updateAutoBattleLabel();
    autoBattleButton.addEventListener("click", function() {
      outpostUpgrades.autoBattleEnabled = !outpostUpgrades.autoBattleEnabled;
      saveOutpostUpgrades();
      updateAutoBattleLabel();
      if (outpostUpgrades.autoBattleEnabled) {
        maybeRunAutoBattle();
      } else {
        stopAutoBattle();
      }
    });
    tools.appendChild(autoBattleButton);
    if (outpostUpgrades.autoBattleEnabled) {
      setTimeout(maybeRunAutoBattle, 300);
    }
  }
  frame.appendChild(tools);
  dialog.classList.remove("dino-battle-speed-1", "dino-battle-speed-2", "dino-battle-speed-3");
  dialog.classList.add(`dino-battle-speed-${getDinoBattleSpeed()}`);

  const enemy = dinoBattle.enemy || {};

  const scene = document.createElement("div");
  scene.className = "dino-battle-scene";

  // Left column: team
  const teamColumn = document.createElement("div");
  teamColumn.className = "dino-battle-column dino-team-column";

  const teamVisual = document.createElement("div");
  teamVisual.className = "dino-battle-visual";
  const teamDisplay = document.createElement("div");
  teamDisplay.className = `dino-team-display${selectingNautilusSlot ? " dino-nautilus-selecting" : ""}`;
  teamDisplay.setAttribute("aria-label", "Your team");
  const squadSlots = [0, 1, 2].map(i => dinoSquad[i] || null);
  const nautilusSlots = getDinoNautilusSlots();
  squadSlots.forEach(function(slotId, slotIndex) {
    const slotUnlocked = isDinoSlotUnlocked(slotIndex);
    const slotDef = slotUnlocked && slotId ? dinoDefinitions.find(d => d.id === slotId) : null;
    const hasNautilus = slotUnlocked && nautilusSlots.includes(slotIndex);
    const spot = document.createElement("button");
    spot.type = "button";
    spot.className = `dino-team-spot dino-team-spot-${slotIndex}${slotDef ? " filled" : ""}${slotUnlocked ? "" : " is-locked"}${hasNautilus ? " has-nautilus" : ""}${selectingNautilusSlot && slotDef && !hasNautilus ? " dino-nautilus-choice" : ""}`;
    spot.setAttribute("aria-label", slotDef ? `${slotDef.name} team slot ${slotIndex + 1}` : slotUnlocked ? `Empty team slot ${slotIndex + 1}` : `Team slot ${slotIndex + 1} locked. Unlocks at Rank ${getDinoSlotRequiredRank(slotIndex)}`);
    if (!slotUnlocked) {
      spot.setAttribute("aria-disabled", "true");
    }
    spot.addEventListener("click", function(event) {
      event.stopPropagation();
      chooseDinoNautilusSlot(slotIndex);
    });

    const platform = document.createElement("span");
    platform.className = "dino-team-platform";
    platform.setAttribute("aria-hidden", "true");
    spot.appendChild(platform);

    if (!slotUnlocked) {
      const lockedLabel = document.createElement("span");
      lockedLabel.className = "dino-team-slot-lock";
      lockedLabel.textContent = `Rank ${getDinoSlotRequiredRank(slotIndex)}`;
      spot.appendChild(lockedLabel);
    }

    if (slotDef) {
      const member = document.createElement("img");
      member.className = "dino-team-member";
      member.src = slotDef.image;
      member.alt = slotDef.name;
      member.loading = "lazy";
      spot.appendChild(member);

      const atkText = document.createElement("span");
      atkText.className = "dino-team-member-atk";
      atkText.textContent = `${formatNumber(getDinoAtk(slotDef.id))} ATK`;
      spot.appendChild(atkText);

      const hpBar = document.createElement("div");
      hpBar.className = "dino-team-hp-bar";
      const hpFill = document.createElement("span");
      hpFill.className = "dino-team-hp-fill";
      hpFill.style.width = "100%";
      hpBar.appendChild(hpFill);
      spot.appendChild(hpBar);

      const shieldBar = document.createElement("div");
      shieldBar.className = "dino-team-shield-bar";
      const shieldFill = document.createElement("span");
      shieldFill.className = "dino-team-shield-fill";
      shieldFill.style.width = "100%";
      shieldBar.appendChild(shieldFill);
      spot.appendChild(shieldBar);

      spot.dataset.maxHp = getDinoHp(slotDef.id);
      spot.dataset.maxShield = getDinoDef(slotDef.id);
      spot.dataset.hp = getDinoHp(slotDef.id);
      spot.dataset.shield = getDinoDef(slotDef.id);

      if (dinoBattle.buffActive) {
        const amberIcon = document.createElement("img");
        amberIcon.className = "dino-amber-icon";
        amberIcon.src = "assets/dinos/amber-sharpen.png";
        amberIcon.alt = "";
        amberIcon.setAttribute("aria-hidden", "true");
        spot.appendChild(amberIcon);
      }
    }
    if (hasNautilus) {
      const nautilus = document.createElement("img");
      nautilus.className = "dino-nautilus";
      nautilus.src = "assets/dinos/nautilus.png";
      nautilus.alt = "";
      nautilus.setAttribute("aria-hidden", "true");
      spot.appendChild(nautilus);
    }
    teamDisplay.appendChild(spot);
  });

  const teamText = document.createElement("div");
  teamText.className = "dino-battle-text";
  const teamSummaryTitle = document.createElement("div");
  teamSummaryTitle.className = "dino-battle-summary-title";
  teamSummaryTitle.textContent = `Your Team (${members.length}/3)`;
  const teamSummaryAtk = document.createElement("div");
  teamSummaryAtk.className = "dino-battle-summary-atk";
  teamSummaryAtk.textContent = `${formatNumber(getDinoSquadAtk())} ATK${dinoBattle.buffActive ? " (+25%)" : ""}`;
  teamText.append(teamSummaryTitle, teamSummaryAtk);
  teamVisual.appendChild(teamDisplay);
  teamColumn.append(teamVisual, teamText);

  // Right column: enemy
  const enemyColumn = document.createElement("div");
  enemyColumn.className = "dino-battle-column dino-enemy-column";

  const enemyVisual = document.createElement("div");
  enemyVisual.className = "dino-battle-visual";
  const enemyDisplay = document.createElement("div");
  enemyDisplay.className = "dino-enemy-display";
  const enemyMaxHp = Math.max(1, Number(enemy.maxHp) || Number(enemy.hp) || 1);
  const enemyHp = Math.max(0, Math.min(enemyMaxHp, Number(enemy.hp) || 0));
  const enemyHealth = document.createElement("div");
  enemyHealth.className = "dino-enemy-health";
  enemyHealth.setAttribute("role", "progressbar");
  enemyHealth.setAttribute("aria-label", "Enemy health");
  enemyHealth.setAttribute("aria-valuemin", "0");
  enemyHealth.setAttribute("aria-valuemax", String(enemyMaxHp));
  enemyHealth.setAttribute("aria-valuenow", String(enemyHp));
  const enemyHealthFill = document.createElement("span");
  enemyHealthFill.className = "dino-enemy-health-fill";
  enemyHealthFill.style.width = `${(enemyHp / enemyMaxHp) * 100}%`;
  const enemyHealthText = document.createElement("span");
  enemyHealthText.className = "dino-enemy-health-text";
  enemyHealthText.textContent = `${formatNumber(enemyHp)} / ${formatNumber(enemyMaxHp)}`;
  enemyHealth.append(enemyHealthFill, enemyHealthText);
  enemyDisplay.appendChild(enemyHealth);

  const enemyShieldBar = document.createElement("div");
  enemyShieldBar.className = "dino-enemy-shield-bar";
  const enemyShieldFill = document.createElement("span");
  enemyShieldFill.className = "dino-enemy-shield-fill";
  const enemyMaxShield = Math.max(0, Number(enemy.maxShield) || 0);
  const enemyShield = Math.max(0, Math.min(enemyMaxShield, Number(enemy.shield) || 0));
  const pctShield = enemyMaxShield > 0 ? Math.max(0, Math.min(100, (enemyShield / enemyMaxShield) * 100)) : 0;
  enemyShieldFill.style.width = `${pctShield}%`;
  enemyShieldBar.appendChild(enemyShieldFill);
  enemyDisplay.appendChild(enemyShieldBar);

  const enemyImg = document.createElement("img");
  enemyImg.src = enemy.image || dinoDefinitions[0].image;
  enemyImg.alt = enemy.name || "Enemy";
  enemyImg.className = "dino-enemy-image";
  enemyDisplay.appendChild(enemyImg);

  const enemyText = document.createElement("div");
  enemyText.className = "dino-battle-text";
  const enemySummaryName = document.createElement("div");
  enemySummaryName.className = "dino-battle-summary-name";
  enemySummaryName.textContent = enemy.name || "Enemy";
  const enemySummaryAtk = document.createElement("div");
  enemySummaryAtk.className = "dino-battle-summary-atk";
  enemySummaryAtk.textContent = `${formatNumber(Number(enemy.atk) || 0)} ATK`;
  enemyText.append(enemySummaryName, enemySummaryAtk);
  enemyVisual.appendChild(enemyDisplay);
  enemyColumn.append(enemyVisual, enemyText);

  scene.append(teamColumn, enemyColumn);

  const actions = document.createElement("div");
  actions.className = "dino-modal-actions";

  function makeIconButton(className, iconSrc, detail, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `dino-action-button ${className}`;
    button.setAttribute("aria-label", detail);
    attachDinoTooltip(button, detail);
    const icon = document.createElement("img");
    icon.src = iconSrc;
    icon.alt = "";
    icon.setAttribute("aria-hidden", "true");
    button.appendChild(icon);
    button.addEventListener("click", function(event) {
      handler(event);
    });
    return button;
  }

  const fightDetail = `Fight\nCost ${formatNumber(DINO_FIGHT_SPARK_COST)} sparks\nRequires at least one team dino`;
  const fightBtn = makeIconButton(
    "dino-fight-button",
    "assets/dinos/battle-swords.svg",
    fightDetail,
    function() {
      if (sparks < DINO_FIGHT_SPARK_COST) {
        showNotEnoughCurrency(["sparks"], dialog);
        return;
      }
      if (getDinoSquadMembers().length === 0) {
        showDinoActionMessage("Requires at least one team dino", dialog);
        return;
      }
      fightDinoBattle();
    }
  );
  fightBtn.setAttribute("aria-disabled", String(sparks < DINO_FIGHT_SPARK_COST || dinoBattleAnimationActive));

  const rerollCost = getDinoRerollCost();
  const rerollDetail = rerollCost === 0
    ? "Reroll enemy\nFree after victory"
    : `Reroll enemy\nCost ${formatNumber(rerollCost)} coins`;
  const rerollBtn = makeIconButton(
    "dino-reroll-button",
    "assets/dinos/reroll.png",
    rerollDetail,
    function() {
      const enemyImage = document.querySelector(".dino-enemy-image");
      if (enemyImage) {
        enemyImage.classList.add("dino-enemy-grow");
      }
      setTimeout(function() {
        if (rerollDinoEnemy()) {
          openDinoBattleModal();
        }
      }, 350);
    }
  );
  rerollBtn.setAttribute("aria-disabled", String((rerollCost > 0 && coins < rerollCost) || dinoBattleAnimationActive));

  const magicAmberCost = getDinoMagicAmberCost(enemy);
  const buffDetail = dinoBattle.buffActive
    ? `Magic Amber active\n+25% ATK for next battle\nOriginal cost ${formatNumber(magicAmberCost)} coins`
    : `Magic Amber\n+25% ATK for next battle\nCost ${formatNumber(magicAmberCost)} coins`;
  const buffBtn = makeIconButton(
    "dino-buff-button",
    "assets/dinos/amber-sharpen.png",
    buffDetail,
    function() {
      if (dinoBattle.buffActive) {
        openDinoBattleModal();
        return;
      }
      if (buyDinoBuff()) {
        openDinoBattleModal();
      }
    }
  );
  buffBtn.setAttribute("aria-disabled", String(dinoBattle.buffActive || coins < magicAmberCost || dinoBattleAnimationActive));

  const nautilusDetail = `Nautilus\nShield one dino from one enemy attack\nCost ${formatNumber(getDinoNautilusCost())} shards`;
  const nautilusBtn = makeIconButton(
    "dino-nautilus-button",
    "assets/dinos/nautilus.png",
    nautilusDetail,
    function() {
      buyDinoNautilus();
    }
  );
  nautilusBtn.setAttribute(
    "aria-disabled",
    String(nautilusSlots.length >= members.length || shards < getDinoNautilusCost() || dinoBattleAnimationActive)
  );

  actions.append(fightBtn, rerollBtn, buffBtn, nautilusBtn);

  const logPanel = document.createElement("div");
  logPanel.className = "dino-battle-log";
  logPanel.hidden = !(dinoBattleLogOpen && currentRank >= DINO_BATTLE_LOG_REQUIRED_RANK);
  logPanel.setAttribute("aria-label", "Battle log");
  if (dinoBattleLogEntries.length === 0) {
    const placeholder = document.createElement("div");
    placeholder.className = "dino-battle-log-entry is-placeholder";
    placeholder.textContent = "No battle yet.";
    logPanel.appendChild(placeholder);
  } else {
    dinoBattleLogEntries.forEach(function(entry) {
      const logEntry = document.createElement("div");
      logEntry.className = `dino-battle-log-entry${entry.kind ? ` is-${entry.kind}` : ""}`;
      logEntry.textContent = entry.text;
      logPanel.appendChild(logEntry);
    });
  }
  if (!logPanel.hidden) {
    requestAnimationFrame(function() {
      logPanel.scrollTop = logPanel.scrollHeight;
    });
  }

  frame.append(title, scene, logPanel, actions);
  body.appendChild(frame);
  body.appendChild(createDinoCloseButton(dialog));
  if (!dialog.open) {
    dialog.showModal();
  }
}

function renderDinoUpgradeOffers(container) {
  if (!container) {
    return;
  }
  const dialog = document.getElementById("dino-trophy-dialog");
  container.innerHTML = "";
  const currentRank = getDinoRankInfo(dinoBattle.trophies).rank;
  Object.entries(dinoUpgradeTracks).forEach(function([trackId, track]) {
    const level = getDinoUpgradeLevel(trackId);
    const isMaxed = level >= track.levels.length;
    const nextLevel = isMaxed ? null : track.levels[level];
    const value = nextLevel ? nextLevel.value : track.levels[track.levels.length - 1].value;
    const requiredRank = Math.max(1, Math.floor(Number(track.requiredRank) || 1));
    const isLocked = currentRank < requiredRank;

    const offer = document.createElement("div");
    offer.className = `shop-upgrade outpost-upgrade${isLocked ? " dino-upgrade-locked" : ""}`;
    const descriptionLine = document.createElement("p");
    descriptionLine.textContent = `${track.name}: ${track.formatValue(value)}${isLocked ? ` (Unlocks at Rank ${requiredRank})` : isMaxed ? " (max)" : ` (Level ${level + 1}/${track.levels.length})`}`;
    offer.appendChild(descriptionLine);

    if (track.description) {
      const detail = document.createElement("p");
      detail.className = "outpost-upgrade-description";
      detail.textContent = isLocked ? `${track.description} Requires Rank ${requiredRank}.` : track.description;
      offer.appendChild(detail);
    }

    if (nextLevel && !isLocked) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "shop-buy-button";
      button.textContent = `Buy (${formatOutpostCost(nextLevel.cost)})`;
      button.dataset.outpostCost = "true";
      button.dataset.costC = String(Number(nextLevel.cost.c) || 0);
      button.dataset.costS = String(Number(nextLevel.cost.s) || 0);
      button.dataset.costP = String(Number(nextLevel.cost.p) || 0);
      button.dataset.costM = String(Number(nextLevel.cost.m) || 0);
      button.setAttribute("aria-disabled", String(!canAffordOutpostCost(nextLevel.cost)));
      button.addEventListener("click", function() {
        const missingCurrencies = getMissingOutpostCurrency(nextLevel.cost);
        if (missingCurrencies.length > 0) {
          showNotEnoughCurrency(missingCurrencies, dialog);
          return;
        }
        if (!payOutpostCost(nextLevel.cost)) {
          return;
        }
        dinoUpgrades[trackId] = level + 1;
        saveDinoUpgrades();
        updateCounterDisplays();
        updateOutpostAffordability();
        renderAchievements();
        renderDinos();
        openDinoTrophyModal();
      });
      offer.appendChild(button);
    } else if (isLocked) {
      const locked = document.createElement("p");
      locked.className = "dino-trophy-locked";
      locked.textContent = `Requires Rank ${requiredRank}`;
      offer.appendChild(locked);
    }
    container.appendChild(offer);
  });
}

function openDinoTrophyModal() {
  const dialog = document.getElementById("dino-trophy-dialog");
  const body = document.getElementById("dino-trophy-modal-body");
  if (!dialog || !body) {
    return;
  }

  const existingUpgradesList = body.querySelector(".dino-trophy-upgrades");
  const preservedScrollTop = existingUpgradesList ? existingUpgradesList.scrollTop : 0;
  const rankInfo = getDinoRankInfo(dinoBattle.trophies);
  body.innerHTML = "";
  const frame = document.createElement("div");
  frame.className = "dino-modal-card dino-trophy-card";

  const title = document.createElement("h2");
  title.className = "dino-modal-title";
  title.textContent = "Trophies";

  const cup = document.createElement("img");
  cup.className = "dino-trophy-cup";
  cup.src = "assets/dinos/cup.svg";
  cup.alt = "";
  cup.setAttribute("aria-hidden", "true");

  const rank = document.createElement("div");
  rank.className = "dino-trophy-rank";
  rank.textContent = `Rank ${rankInfo.rank}`;

  const progress = document.createElement("div");
  progress.className = "dino-trophy-progress";
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-label", "Progress to next rank");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", String(rankInfo.required));
  progress.setAttribute("aria-valuenow", String(rankInfo.intoRank));
  const progressFill = document.createElement("span");
  progressFill.className = "dino-trophy-progress-fill";
  progressFill.style.width = `${Math.round(rankInfo.progress * 100)}%`;
  progress.appendChild(progressFill);

  const progressText = document.createElement("div");
  progressText.className = "dino-trophy-progress-text";
  progressText.textContent = `${formatNumber(rankInfo.intoRank)} / ${formatNumber(rankInfo.required)}`;

  const pendingEggCount = Array.isArray(dinoBattle.pendingRankEggs) ? dinoBattle.pendingRankEggs.length : 0;
  const eggButton = document.createElement("button");
  eggButton.type = "button";
  eggButton.className = `dino-trophy-egg-button${pendingEggCount > 0 ? "" : " is-empty"}`;
  eggButton.setAttribute("aria-label", pendingEggCount > 0
    ? `Open rank egg reward (${formatNumber(pendingEggCount)} waiting)`
    : "Rank egg reward");
  const eggIcon = document.createElement("img");
  eggIcon.className = "icon dino-trophy-egg-icon";
  eggIcon.src = "assets/dinos/dinosaur-egg.png";
  eggIcon.alt = "";
  eggIcon.setAttribute("aria-hidden", "true");
  const eggCount = document.createElement("span");
  eggCount.className = "dino-trophy-egg-count";
  eggCount.textContent = pendingEggCount > 0 ? formatNumber(pendingEggCount) : "";
  eggButton.append(eggIcon, eggCount);
  eggButton.addEventListener("click", function() {
    animateDinoIcon(eggIcon);
    if (!Array.isArray(dinoBattle.pendingRankEggs) || dinoBattle.pendingRankEggs.length === 0) {
      return;
    }
    const pendingReward = dinoBattle.pendingRankEggs.shift();
    saveDinoBattle();
    const remainingEggs = dinoBattle.pendingRankEggs.length;
    eggCount.textContent = remainingEggs > 0 ? formatNumber(remainingEggs) : "";
    eggButton.classList.toggle("is-empty", remainingEggs === 0);
    eggButton.setAttribute("aria-label", remainingEggs > 0
      ? `Open rank egg reward (${formatNumber(remainingEggs)} waiting)`
      : "Rank egg reward");
    let reward = pendingReward && pendingReward.pickedId ? pendingReward : rollDinoEggReward();
    if (!reward) {
      return;
    }
    const picked = dinoDefinitions.find(dino => dino.id === reward.pickedId);
    if (!picked) {
      return;
    }
    showDinoPackReveal(
      picked,
      reward.rolledRarity || 0,
      Boolean(reward.wasOwned),
      reward.duplicateShardReward || 0,
      reward.deferred ? function() {
        applyDinoEggReward(reward);
      } : null
    );
  });

  const progressRow = document.createElement("div");
  progressRow.className = "dino-trophy-progress-row";
  progressRow.append(progress, eggButton);

  const upgradesTitle = document.createElement("h3");
  upgradesTitle.className = "dino-trophy-upgrades-title";
  upgradesTitle.textContent = "Dino Upgrades";
  const upgradesList = document.createElement("div");
  upgradesList.className = "dino-trophy-upgrades";
  renderDinoUpgradeOffers(upgradesList);
  upgradesList.scrollTop = preservedScrollTop;
  requestAnimationFrame(function() {
    upgradesList.scrollTop = preservedScrollTop;
  });

  frame.append(title, cup, rank, progressRow, progressText, upgradesTitle, upgradesList);
  body.appendChild(frame);
  body.appendChild(createDinoCloseButton(dialog));
  if (!dialog.open) {
    dialog.showModal();
  }
}

function areDinosUnlocked() {
  // Playtesting override in localStorage. If dinosUnlocked is "true", force dinos open;
  // otherwise follow normal Outpost progression so natural unlocking still works.
  if (localStorage.getItem("dinosUnlocked") === "true") {
    return true;
  }
  // Normal unlock path: Dinos come with the separate Outpost.
  return outpostUnlocked;
}

function setDinosUnlocked(enabled) {
  if (enabled) {
    localStorage.setItem("dinosUnlocked", "true");
    ensureDinoView();
  } else {
    localStorage.removeItem("dinosUnlocked");
    outpostUnlocked = false;
    outpostUpgrades.keyToOutpost = false;
    dinoUnlocked = [];
    dinoCards = {};
    dinoSquad = [];
    dinoBattle = {
      wins: 0,
      enemy: null,
      buffActive: false,
      nautilusSlots: [],
      trophies: 0,
      stage: 0,
      stageWins: 0,
      trophyUnlocked: false,
      freeRerollAvailable: false,
      pendingRankEggs: [],
      lastLog: ""
    };
    dinoUpgrades = {};
    dinoBattleSpeed = 1;
    dinoBattleLogEntries = [];
    dinoBattleLogOpen = false;
    localStorage.removeItem("dinoBattleSpeed");
    localStorage.setItem("outpostUnlocked", "false");
    localStorage.setItem("dinoUnlocked", "[]");
    localStorage.setItem("dinoCards", "{}");
    localStorage.setItem("dinoSquad", "[]");
    localStorage.removeItem("dinoBattle");
    localStorage.removeItem("dinoUpgrades");
    saveOutpostUpgrades();
    updateEconomyUI();
    renderGarden();
    renderOutpost();
    renderDinos();
    applyUnlockView();
  }
}
window.areDinosUnlocked = areDinosUnlocked;
window.setDinosUnlocked = setDinosUnlocked;

function renderDinos() {
  let grid = document.getElementById("dino-grid");
  if (!grid) {
    if (!areDinosUnlocked()) {
      applyUnlockView();
      return;
    }
    grid = document.createElement("div");
    grid.id = "dino-grid";
    unlocks.appendChild(grid);
  }
  const toggle = document.getElementById("unlock-toggle");
  grid.innerHTML = "";
  if (toggle) {
    grid.appendChild(toggle);
  }
  if (!areDinosUnlocked()) {
    applyUnlockView();
    return;
  }

  ensureDinoSquad();
  ensureDinoEnemy();

  const topRowBar = document.createElement("div");
  topRowBar.id = "dino-top-row";
  if (toggle) {
    topRowBar.appendChild(toggle);
  }

  // Egg Pack icon
  const eggCost = getDinoEggCost();
  const canAffordEgg = getLifetimeMedals() >= eggCost;
  const packBtn = document.createElement("button");
  packBtn.type = "button";
  packBtn.className = `dino-top-box dino-pack-box${canAffordEgg ? "" : " unavailable"}`;
  packBtn.setAttribute("aria-disabled", String(!canAffordEgg));
  packBtn.setAttribute("aria-label", `Hatch Dino Egg (${formatNumber(eggCost)} medals)`);
  const packImg = document.createElement("img");
  packImg.className = "icon dino-top-box-icon";
  packImg.src = "assets/dinos/dinosaur-egg.png";
  packImg.alt = "Dino Egg";
  packBtn.appendChild(packImg);
  attachDinoTooltip(
    packBtn,
    `Hatch Dino Egg\nCost: ${formatNumber(eggCost)} medals\n(${formatNumber(getLifetimeMedals())}/${formatNumber(eggCost)} medals)`
  );
  packBtn.addEventListener("click", openDinoPack);
  topRowBar.appendChild(packBtn);

  // 3 Team Slot boxes
  for (let slotIndex = 0; slotIndex < 3; slotIndex += 1) {
    const slotUnlocked = isDinoSlotUnlocked(slotIndex);
    const requiredRank = getDinoSlotRequiredRank(slotIndex);
    const slotId = slotUnlocked ? dinoSquad[slotIndex] : null;
    const slotDef = slotId ? dinoDefinitions.find(d => d.id === slotId) : null;
    const isSelecting = slotUnlocked && selectingDinoSlot === slotIndex;
    const slotBtn = document.createElement("button");
    slotBtn.type = "button";
    slotBtn.className = `dino-top-box dino-slot-box${isSelecting ? " selecting" : ""}${slotDef ? " filled" : ""}${slotUnlocked ? "" : " is-locked unavailable"}`;
    slotBtn.setAttribute("data-slot-index", String(slotIndex));
    slotBtn.setAttribute("aria-pressed", String(isSelecting));
    slotBtn.setAttribute("aria-disabled", String(!slotUnlocked));
    slotBtn.setAttribute("aria-label", slotDef ? `Team slot ${slotIndex + 1}: ${slotDef.name}` : slotUnlocked ? `Team slot ${slotIndex + 1}: Empty` : `Team slot ${slotIndex + 1} locked. Unlocks at Rank ${requiredRank}`);
    attachDinoTooltip(
      slotBtn,
      slotDef
        ? `Slot ${slotIndex + 1}: ${slotDef.name}`
        : slotUnlocked
          ? "Click to choose a dino"
          : `Slot ${slotIndex + 1}\nUnlocks at Rank ${requiredRank}`
    );

    if (slotDef) {
      const slotImg = document.createElement("img");
      slotImg.className = "icon dino-top-box-icon";
      slotImg.src = slotDef.image;
      slotImg.alt = slotDef.name;
      const slotLabel = document.createElement("span");
      slotLabel.className = "dino-top-label";
      slotLabel.textContent = `${formatNumber(getDinoAtk(slotDef.id))} ATK`;
      const removeBtn = document.createElement("span");
      removeBtn.className = "dino-slot-remove";
      removeBtn.textContent = "×";
      removeBtn.setAttribute("aria-label", "Remove from slot");
      attachDinoTooltip(removeBtn, "Remove from slot");
      removeBtn.addEventListener("click", function(event) {
        event.stopPropagation();
        animateDinoIcon(removeBtn);
        removeDinoFromSlot(slotIndex);
      });
      slotBtn.append(slotImg, slotLabel, removeBtn);
    } else if (!slotUnlocked) {
      const lockedLabel = document.createElement("span");
      lockedLabel.className = "dino-top-label dino-top-box-icon";
      lockedLabel.textContent = `Slot ${slotIndex + 1}`;
      const lockRankLabel = document.createElement("span");
      lockRankLabel.className = "dino-top-label dino-slot-lock-rank";
      lockRankLabel.textContent = `Rank ${requiredRank}`;
      slotBtn.append(lockedLabel, lockRankLabel);
    } else {
      const emptyLabel = document.createElement("span");
      emptyLabel.className = "dino-top-label dino-top-box-icon";
      emptyLabel.textContent = isSelecting ? "Pick..." : `Slot ${slotIndex + 1}`;
      slotBtn.appendChild(emptyLabel);
    }

    slotBtn.addEventListener("click", function() {
      if (!slotUnlocked) {
        showNotification([`Slot ${slotIndex + 1} unlocks at Rank ${requiredRank}.`]);
        return;
      }
      if (isSelecting || selectingDinoSlot !== null) {
        selectingDinoSlot = null;
      } else {
        selectingDinoSlot = slotIndex;
      }
      renderDinos();
    });
    topRowBar.appendChild(slotBtn);
  }

  // Battle box
  const squadMembers = getDinoSquadMembers();
  const battleBtn = document.createElement("button");
  battleBtn.type = "button";
  battleBtn.className = `dino-top-box dino-battle-box${squadMembers.length === 0 ? " unavailable" : ""}`;
  battleBtn.setAttribute("aria-disabled", String(squadMembers.length === 0));
  battleBtn.setAttribute("aria-label", squadMembers.length === 0 ? "You need at least a dino in your team." : "Open Dino Battle");
  const battleIcon = document.createElement("img");
  battleIcon.className = "icon dino-battle-icon dino-top-box-icon";
  battleIcon.src = "assets/dinos/battle-swords.svg";
  battleIcon.alt = "";
  battleIcon.setAttribute("aria-hidden", "true");
  battleBtn.appendChild(battleIcon);
  attachDinoTooltip(
    battleBtn,
    squadMembers.length === 0
      ? "You need at least a dino in your team."
      : `Dino Battle\nSquad ATK: ${formatNumber(getDinoSquadAtk())}`
  );
  battleBtn.addEventListener("click", function() {
    if (getDinoSquadMembers().length === 0) {
      return;
    }
    openDinoBattleModal();
  });
  topRowBar.appendChild(battleBtn);

  if (dinoBattle.trophyUnlocked || dinoBattle.wins > 0 || dinoBattle.trophies > 0) {
    const trophyInfo = getDinoRankInfo(dinoBattle.trophies);
    const trophyBtn = document.createElement("button");
    trophyBtn.type = "button";
    trophyBtn.className = "dino-top-box dino-trophy-box";
    trophyBtn.setAttribute("aria-label", `Trophies: ${formatNumber(dinoBattle.trophies || 0)}, Rank ${trophyInfo.rank}`);
    const trophyImg = document.createElement("img");
    trophyImg.className = "icon dino-trophy-icon dino-top-box-icon";
    trophyImg.src = "assets/dinos/cup.svg";
    trophyImg.alt = "";
    trophyImg.setAttribute("aria-hidden", "true");
    trophyBtn.appendChild(trophyImg);
    attachDinoTooltip(trophyBtn, `Trophies\nRank ${trophyInfo.rank}\n${formatNumber(dinoBattle.trophies || 0)} trophies`);
    trophyBtn.addEventListener("click", openDinoTrophyModal);
    topRowBar.appendChild(trophyBtn);
  }

  grid.appendChild(topRowBar);

  const cardsWrap = document.createElement("div");
  cardsWrap.id = "dino-cards-list";
  if (selectingDinoSlot !== null) {
    cardsWrap.classList.add("dino-selecting-slot");
  }

  dinoDefinitions.forEach(function(dino) {
    const card = getDinoCard(dino.id);
    const isUnlocked = Boolean(card);
    const rarityIndex = card ? getDinoCardRarity(dino.id) : 0;
    const rarity = dinoRarities[rarityIndex];
    const inSquad = isUnlocked && dinoSquad.includes(dino.id);

    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `dino-tile${isUnlocked ? ` dino-rarity-${rarityIndex}` : " locked"}${inSquad ? " in-squad" : ""}${isUnlocked && selectingDinoSlot !== null ? " dino-pick-highlight" : ""}`;
    tile.dataset.dinoId = dino.id;
    tile.setAttribute("aria-label", isUnlocked ? `${dino.name}, ${rarity.name}, ${formatNumber(getDinoAtk(dino.id))} ATK, ${formatNumber(getDinoDef(dino.id))} DEF` : "Locked dino");

    const topRow = document.createElement("div");
    topRow.className = "dino-card-top";
    const rarityTag = document.createElement("span");
    rarityTag.className = `dino-rarity-badge dino-rarity-badge-${rarityIndex}`;
    rarityTag.textContent = isUnlocked ? rarity.name : "Locked";
    topRow.appendChild(rarityTag);

    const image = document.createElement("img");
    image.className = "icon";
    image.src = isUnlocked ? dino.image : dinoLockedImage;
    image.alt = isUnlocked ? dino.name : "Locked dino";
    image.loading = "lazy";

    const name = document.createElement("span");
    name.className = "dino-name";
    name.textContent = isUnlocked ? dino.name : "???";

    const atkLine = document.createElement("span");
    atkLine.className = "dino-card-atk";
    atkLine.textContent = isUnlocked ? `${formatNumber(getDinoAtk(dino.id))} ATK · ${formatNumber(getDinoDef(dino.id))} DEF` : "hatch eggs to discover";

    tile.append(topRow, image, name, atkLine);
    tile.addEventListener("click", function() {
      if (!isUnlocked) {
        if (selectingDinoSlot !== null) {
          selectingDinoSlot = null;
          renderDinos();
        }
        return;
      }
      if (selectingDinoSlot !== null) {
        assignDinoToSlot(selectingDinoSlot, dino.id);
      } else {
        openDinoCardModal(dino.id);
      }
    });
    cardsWrap.appendChild(tile);
  });
  grid.appendChild(cardsWrap);
  applyUnlockView();
  cardsWrap.querySelectorAll(".dino-name").forEach(function(name) {
    fitDinoText(name, 12, 7);
  });
  cardsWrap.querySelectorAll(".dino-card-atk").forEach(function(atkLine) {
    fitDinoText(atkLine, 11, 7);
  });
}

function animateDinoIcon(icon) {
  if (!icon) {
    return;
  }
  icon.classList.remove("icon-clicked");
  void icon.offsetWidth;
  icon.classList.add("icon-clicked");
}

function fitDinoText(element, maxFontPx, minFontPx = 7) {
  if (!element) {
    return;
  }
  let size = maxFontPx;
  element.style.fontSize = `${size}px`;
  void element.offsetWidth;
  while (size > minFontPx
    && (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1)) {
    size -= 0.5;
    element.style.fontSize = `${size}px`;
  }
}

function animateDinoTopButtonIcon(button) {
  let selector = null;
  if (button.classList.contains("dino-pack-box")) {
    selector = ".dino-pack-box";
  } else if (button.classList.contains("dino-battle-box")) {
    selector = ".dino-battle-box";
  } else if (button.classList.contains("dino-trophy-box")) {
    selector = ".dino-trophy-box";
  } else if (button.classList.contains("dino-slot-box")) {
    const slotIndex = button.getAttribute("data-slot-index");
    selector = `.dino-slot-box[data-slot-index="${slotIndex}"]`;
  }

  const renderedButton = (selector && document.querySelector(selector)) || (button.isConnected ? button : null);
  if (!renderedButton) {
    return;
  }
  animateDinoIcon(renderedButton.querySelector(".dino-top-box-icon"));
}

const dinoCardDialog = document.getElementById("dino-card-dialog");
if (dinoCardDialog) {
  dinoCardDialog.addEventListener("click", function(event) {
    if (!(event.target instanceof Element)) {
      return;
    }
    if (!event.target.closest(".dino-modal-card")) {
      dinoCardDialog.close();
    }
  });
}

const dinoBattleDialog = document.getElementById("dino-battle-dialog");
if (dinoBattleDialog) {
  dinoBattleDialog.addEventListener("close", cancelDinoBattleSession);
  dinoBattleDialog.addEventListener("click", function(event) {
    if (!(event.target instanceof Element)) {
      return;
    }
    if (event.target.closest(".dino-battle-result")) {
      return;
    }
    if (!event.target.closest(".dino-modal-card")) {
      dinoBattleDialog.close();
    }
  });
}

const dinoTrophyDialog = document.getElementById("dino-trophy-dialog");
if (dinoTrophyDialog) {
  dinoTrophyDialog.addEventListener("click", function(event) {
    if (!(event.target instanceof Element)) {
      return;
    }
    if (!event.target.closest(".dino-modal-card")) {
      dinoTrophyDialog.close();
    }
  });
}

document.addEventListener("click", function(event) {
  const target = event.target instanceof Element ? event.target : null;
  const topButton = target ? target.closest(".dino-top-box") : null;

  if (selectingDinoSlot !== null) {
    const clickedDinoCard = Boolean(target && target.closest(".dino-tile"));
    const clickedTeamSlot = Boolean(target && target.closest(".dino-slot-box"));
    if (!clickedDinoCard && !clickedTeamSlot) {
      selectingDinoSlot = null;
      renderDinos();
    }
  }

  if (selectingNautilusSlot) {
    const clickedTeamSpot = Boolean(target && target.closest(".dino-team-spot"));
    const clickedNautilusButton = Boolean(target && target.closest(".dino-nautilus-button"));
    if (!clickedTeamSpot && !clickedNautilusButton) {
      selectingNautilusSlot = false;
      const dialog = document.getElementById("dino-battle-dialog");
      if (dialog && dialog.open) {
        openDinoBattleModal();
      } else {
        renderDinos();
      }
    }
  }

  if (topButton) {
    animateDinoTopButtonIcon(topButton);
  }

  const actionButton = target ? target.closest(".dino-action-button") : null;
  if (actionButton) {
    let renderedButton = actionButton.isConnected ? actionButton : null;
    if (!renderedButton) {
      const replacementSelectors = [
        ".dino-upgrade-button",
        ".dino-fight-button",
        ".dino-reroll-button",
        ".dino-buff-button",
        ".dino-nautilus-button"
      ];
      const selector = replacementSelectors.find(function(candidate) {
        return actionButton.classList.contains(candidate.slice(1));
      });
      renderedButton = selector ? document.querySelector(selector) : null;
    }
    animateDinoIcon(renderedButton ? renderedButton.querySelector("img") : null);
  }
});

function ensureDinoView() {
  if (!areDinosUnlocked()) {
    return;
  }
  let grid = document.getElementById("dino-grid");
  if (!grid) {
    grid = document.createElement("div");
    grid.id = "dino-grid";
    unlocks.appendChild(grid);
  }
  renderDinos();
}
