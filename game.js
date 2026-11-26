const PLAYTESTING = true;
const PLAYTESTING_LIFETIME_MEDALS = null; // Set to a number to override the playtest total.
let count = Number(localStorage.getItem("count")) || 0;
let unlocked = JSON.parse(localStorage.getItem("unlocked")) || [];
let coins = Number(localStorage.getItem("coins")) || 0;
let shards = Number(localStorage.getItem("shards")) || 0;
let runStartCount = Number(localStorage.getItem("runStartCount")) || 0;
const savedHighestCount = Number(localStorage.getItem("highestCount")) || 0;
const hasSavedProgress = [
  "count",
  "unlocked",
  "coins",
  "shards",
  "runStartCount",
  "highestCount",
  "beginAgainCount",
  "beginAgainRunHighestCount",
  "shopUnlocked",
  "hasPrestiged",
  "bazaarUnlocked",
  "autoPrestigeEnabled",
  "autoShardExchangeEnabled",
  "achievements",
  "magicKeys",
  "magicUnlocked",
  "teeniesUnlocked",
  "teenyPageUnlocked",
  "magicKeyShopBought",
  "magicKeyBazaarBought",
  "teenyUnlocked",
  "specialIconsUnlocked",
  "specialThemeUnlocks",
  "unlockedThemeNames",
  "specialIconCooldowns",
  "iconEffectMilestones",
  "unlockView",
  "allAchievementsUnlocked",
  "pendingTeenyChests",
  "gameStats",
  "lifetimeMedals",
  "teenyProgressBaseline",
  "prestigeUpgrades",
  "autoEnabled",
  "iconClicksUnlocked",
  "selectedTheme"
].some(key => localStorage.getItem(key) !== null);
let beginAgainCount = Number(localStorage.getItem("beginAgainCount")) || 0;
const savedBeginAgainRunHighestCount = localStorage.getItem("beginAgainRunHighestCount");
let beginAgainRunHighestCount = beginAgainCount > 0
  ? Math.max(Number(savedBeginAgainRunHighestCount) || 0, count, runStartCount)
  : 0;
let highestCount = Math.max(
  savedHighestCount,
  count,
  runStartCount,
  ...(beginAgainCount === 0 ? unlocked.map(id => Number(id) || 0) : [])
);
localStorage.setItem("highestCount", highestCount);
const counterShortNotationThreshold = 1000;
const savedCounterDisplayModes = JSON.parse(localStorage.getItem("counterDisplayModes") || "{}") || {};
let counterDisplayModes = {
  count: savedCounterDisplayModes.count === "full" ? "full" : "short",
  coins: savedCounterDisplayModes.coins === "full" ? "full" : "short",
  shards: savedCounterDisplayModes.shards === "full" ? "full" : "short",
  medals: savedCounterDisplayModes.medals === "full" ? "full" : "short"
};
let shopUnlocked = localStorage.getItem("shopUnlocked") === "true" || coins > 0;
let hasPrestiged = localStorage.getItem("hasPrestiged") === "true" || shopUnlocked;
let bazaarUnlocked = localStorage.getItem("bazaarUnlocked") === "true";
let autoPrestigeEnabled = localStorage.getItem("autoPrestigeEnabled") === "true";
let autoShardExchangeEnabled = localStorage.getItem("autoShardExchangeEnabled") === "true";
let unlockedAchievements = JSON.parse(localStorage.getItem("achievements")) || [];
let magicKeys = Number(localStorage.getItem("magicKeys")) || 0;
let magicUnlocked = localStorage.getItem("magicUnlocked") === "true";
let teeniesUnlocked = localStorage.getItem("teeniesUnlocked") === "true";
let teenyPageUnlocked = teeniesUnlocked || localStorage.getItem("teenyPageUnlocked") === "true";
let magicKeyShopBought = localStorage.getItem("magicKeyShopBought") === "true";
let magicKeyBazaarBought = localStorage.getItem("magicKeyBazaarBought") === "true";
let teenyUnlocked = JSON.parse(localStorage.getItem("teenyUnlocked")) || [];
let specialIconsUnlocked = JSON.parse(localStorage.getItem("specialIconsUnlocked") || "[]");
let specialThemeUnlocks = JSON.parse(localStorage.getItem("specialThemeUnlocks") || "[]");
let unlockedThemeNames = JSON.parse(localStorage.getItem("unlockedThemeNames") || "[]");
let specialIconCooldowns = JSON.parse(localStorage.getItem("specialIconCooldowns") || "{}");
let iconEffectMilestones = JSON.parse(localStorage.getItem("iconEffectMilestones") || '{"click":[],"auto":[]}');
if (!Array.isArray(specialIconsUnlocked)) specialIconsUnlocked = [];
if (!Array.isArray(specialThemeUnlocks)) specialThemeUnlocks = [];
if (!Array.isArray(unlockedThemeNames)) unlockedThemeNames = [];
if (!specialIconCooldowns || typeof specialIconCooldowns !== "object" || Array.isArray(specialIconCooldowns)) {
  specialIconCooldowns = {};
}
if (!iconEffectMilestones || typeof iconEffectMilestones !== "object" || Array.isArray(iconEffectMilestones)) {
  iconEffectMilestones = { click: [], auto: [] };
}
iconEffectMilestones.click = Array.isArray(iconEffectMilestones.click) ? iconEffectMilestones.click : [];
iconEffectMilestones.auto = Array.isArray(iconEffectMilestones.auto) ? iconEffectMilestones.auto : [];
const autoShardExchangeTeenyId = "31";
const bitTeenyId = "37";
const wildOneTeenyId = "38";
const featureTeenyId = "39";
const waATeenyId = "40";
const zibzobTeenyId = "41";
const watcherTeenyId = "42";
const shopUpgradeTrackIds = [
  "startAt",
  "startIncrease",
  "startAutoCps",
  "doubleChance",
  "iconBonus",
  "countBoost",
  "coinBoost"
];
const bazaarUpgradeTrackIds = [
  "iconMultiplier",
  "clickMultiplier",
  "coinMultiplier",
  "shardBonus"
];
if (autoShardExchangeEnabled
  && !teenyUnlocked.includes(autoShardExchangeTeenyId)
  && !teenyUnlocked.includes(waATeenyId)) {
  autoShardExchangeEnabled = false;
  localStorage.setItem("autoShardExchangeEnabled", "false");
}
let wildOnePendingShop = localStorage.getItem("wildOnePendingShop") === "true";
let wildOnePendingBazaar = localStorage.getItem("wildOnePendingBazaar") === "true";
let watcherUIApplied = false;
let unlockView = localStorage.getItem("unlockView") === "teenies" ? "teenies" : "icons";
let allAchievementsUnlocked = localStorage.getItem("allAchievementsUnlocked") === "true";
let pendingTeenyChests = JSON.parse(localStorage.getItem("pendingTeenyChests") || "[]");
if (!Array.isArray(pendingTeenyChests)) {
  pendingTeenyChests = [];
}
const savedStats = JSON.parse(localStorage.getItem("gameStats") || "{}");
const storedLifetimeMedals = localStorage.getItem("lifetimeMedals");
let lifetimeMedals = storedLifetimeMedals === null ? null : Math.max(0, Number(storedLifetimeMedals) || 0);
const savedMedalClicks = Array.isArray(savedStats.medalClicks) ? savedStats.medalClicks : [];
const gameStats = {
  clicks: Number(savedStats.clicks) || 0,
  iconClicks: Array.isArray(savedStats.iconClicks) ? savedStats.iconClicks : [],
  iconClickCounts: savedStats.iconClickCounts && typeof savedStats.iconClickCounts === "object" ? savedStats.iconClickCounts : {},
  teenyClickCounts: savedStats.teenyClickCounts && typeof savedStats.teenyClickCounts === "object" ? savedStats.teenyClickCounts : {},
  shopPurchases: Number(savedStats.shopPurchases) || 0,
  bazaarPurchases: Number(savedStats.bazaarPurchases) || 0,
  maxIconsFound: Number(savedStats.maxIconsFound) || 0,
  maxThemes: Number(savedStats.maxThemes) || 0,
  medalClicks: [0, 1, 2].map(index => Number(savedMedalClicks[index]) || 0)
};
const savedTeenyProgressBaseline = JSON.parse(localStorage.getItem("teenyProgressBaseline") || "null");
let teenyProgressBaseline = savedTeenyProgressBaseline && typeof savedTeenyProgressBaseline === "object"
  ? {
    clicks: Number(savedTeenyProgressBaseline.clicks) || 0,
    iconClickCounts: savedTeenyProgressBaseline.iconClickCounts && typeof savedTeenyProgressBaseline.iconClickCounts === "object"
      ? savedTeenyProgressBaseline.iconClickCounts
      : {},
    teenyClickCounts: savedTeenyProgressBaseline.teenyClickCounts && typeof savedTeenyProgressBaseline.teenyClickCounts === "object"
      ? savedTeenyProgressBaseline.teenyClickCounts
      : {},
    medalClicks: [0, 1, 2].map(index => Number(savedTeenyProgressBaseline.medalClicks?.[index]) || 0),
    teenyUnlocked: Array.isArray(savedTeenyProgressBaseline.teenyUnlocked) ? savedTeenyProgressBaseline.teenyUnlocked : []
  }
  : null;
if (teeniesUnlocked && !teenyProgressBaseline) {
  captureTeenyProgressBaseline();
}
const savedUpgrades = JSON.parse(localStorage.getItem("prestigeUpgrades") || "{}");
const upgrades = {
  startAt: Number(savedUpgrades.startAt) || 0,
  startIncrease: Math.max(1, Number(savedUpgrades.startIncrease) || 1),
  startAutoCps: Math.max(0.5, Number(savedUpgrades.startAutoCps) || 0.5),
  doubleChance: Number(savedUpgrades.doubleChance) || 0,
  iconBonus: Number(savedUpgrades.iconBonus) || 0,
  improvedGraphics: savedUpgrades.improvedGraphics === true,
  keepIcons: savedUpgrades.keepIcons === true,
  iconMultiplier: Number(savedUpgrades.iconMultiplier) || 1,
  clickMultiplier: Number(savedUpgrades.clickMultiplier) || 1,
  coinMultiplier: Number(savedUpgrades.coinMultiplier) || 1,
  countBoost: Number(savedUpgrades.countBoost) || 0,
  coinBoost: Number(savedUpgrades.coinBoost) || 0,
  shardBonus: Number(savedUpgrades.shardBonus) || 0
};
let runStartIncrease = upgrades.startIncrease;
const counter = document.getElementById("counter");
const coinDisplay = document.getElementById("coin-display");
const coinCounter = document.getElementById("coin-counter");
const shardDisplay = document.getElementById("shard-display");
const shardCounter = document.getElementById("shard-counter");
const unlocks = document.getElementById("unlocks");
const themeOptions = document.getElementById("theme-options");
const increaseButton = document.querySelector(".start-button");
const autoButton = document.getElementById("auto-button");
const shopButton = document.getElementById("shop-button");
const shopPanel = document.getElementById("shop-panel");
const shopUpgrades = document.getElementById("shop-upgrades");
const bazaarButton = document.getElementById("bazaar-button");
const bazaarPanel = document.getElementById("bazaar-panel");
const bazaarUpgrades = document.getElementById("bazaar-upgrades");
const resetButton = document.getElementById("reset-button");
const achievementsButton = document.getElementById("achievements-button");
const achievementsPanel = document.getElementById("achievements-panel");
const achievementsList = document.getElementById("achievements-list");
const medalDisplay = document.getElementById("medal-display");
const medalCounter = document.getElementById("medal-counter");
const achievementsMedalCounter = document.getElementById("achievements-medal-counter");
const medalsContainer = document.getElementById("medals");
const resetDialog = document.getElementById("reset-dialog");
const beginAgainDialog = document.getElementById("begin-again-dialog");
const beginAgainChoiceButton = document.getElementById("begin-again-choice");
const cancelBeginAgainButton = document.getElementById("cancel-begin-again-choice");
const prestigeChoiceButton = document.getElementById("prestige-choice");
const autoPrestigeButton = document.getElementById("auto-prestige-toggle");
const fullResetButton = document.getElementById("full-reset-choice");
const cancelResetButton = document.getElementById("cancel-reset-choice");
const notification = document.getElementById("notification");
const teenyChestOverlay = document.getElementById("teeny-chest-overlay");
const teenyChestImage = document.getElementById("teeny-chest-image");
const teenyChestTitle = document.getElementById("teeny-chest-title");
const teenyChestMessage = document.getElementById("teeny-chest-message");
const teenyChestInstruction = document.getElementById("teeny-chest-instruction");
let notificationTimer = null;
let notificationHideTimer = null;
let notificationLines = [];
let autoTimer = null;
let autoTimerInterval = null;
let backteenyClickStreak = 0;
let autoUnlocked = beginAgainCount > 0 || highestCount >= 10000;
const savedAutoState = localStorage.getItem("autoEnabled");
let autoEnabled = autoUnlocked && (savedAutoState === null || savedAutoState === "true");
let iconClicksUnlocked = localStorage.getItem("iconClicksUnlocked") === "true";
const startingCounts = [50, 100, 250, 500, 750, 1000, ...Array.from({ length: 9 }, (_, index) => (index + 2) * 1000)];
const startIncreaseValues = Array.from({ length: 19 }, (_, index) => index + 2);
const maxStartAutoCps = 10;
const startAutoCpsValues = Array.from({ length: maxStartAutoCps }, (_, index) => index + 1);
const maxStartAt = 10000;
const maxStartIncrease = 20;
const maxIconBonus = 10;
const advancedUpgradeCaps = {
  startAt: 15000,
  startIncrease: 23,
  startAutoCps: 16,
  doubleChance: 125,
  iconBonus: 25,
  iconMultiplier: 8,
  clickMultiplier: 8,
  coinMultiplier: 8,
  countBoost: 30,
  coinBoost: 30,
  shardBonus: 3
};
const iconMultiplierValues = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const clickMultiplierValues = [1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const coinMultiplierValues = [2, 3, 4, 5];
const maxCoinUpgradePrice = 5;
const maxShardUpgradePrice = 3;
let upgradesWereClamped = false;
Object.entries(advancedUpgradeCaps).forEach(function([upgradeName, maximum]) {
  if (upgrades[upgradeName] > maximum) {
    upgrades[upgradeName] = maximum;
    upgradesWereClamped = true;
  }
});
if (upgradesWereClamped) {
  saveUpgrades();
}
const savedStartAt = Number(savedUpgrades.startAt) || 0;
if (savedStartAt > advancedUpgradeCaps.startAt && count === savedStartAt) {
  count = upgrades.startAt;
  runStartCount = count;
  localStorage.setItem("count", String(count));
  localStorage.setItem("runStartCount", String(runStartCount));
}
const doubleChanceValues = [10, 20, 30, 40, 50, 60, 70, 80, 85, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99];
const doubleChancePrices = doubleChanceValues.map((_, index) => getScaledCoinPrice(index, doubleChanceValues.length - 1));
const baseThemes = [
  { name: "ocean", threshold: 1500 },
  { name: "forest", threshold: 2500 },
  { name: "sunset", threshold: 3500 },
  { name: "lavender", threshold: 4500 },
  { name: "coral", threshold: 5500 },
  { name: "mint", threshold: 6500 },
  { name: "gold", threshold: 7500 },
  { name: "midnight", threshold: 8500 },
  { name: "silver", threshold: 9500 },
  { name: "berry", threshold: 10500 },
  { name: "peach", threshold: 11500 },
  { name: "aqua", threshold: 12500 },
  { name: "amber", threshold: 13500 },
  { name: "ice", threshold: 14500 }
];
const premiumThemeTeenies = ["3", "5", "8", "10", "13", "15", "18", "20", "23", "25", "28", "30", "33", "35"];
const themes = [
  ...baseThemes,
  ...baseThemes.map(function(theme, index) {
    const label = `${theme.name[0].toUpperCase()}${theme.name.slice(1)} Dark`;
    return {
      name: `${theme.name}-dark`,
      label,
      teenyId: premiumThemeTeenies[index]
    };
  }),
  { name: "citadel", label: "Citadel", teenyId: "40", special: true },
  { name: "torrent", label: "Torrent", teenyId: "41", special: true },
  { name: "origami", label: "Origami", teenyId: "42", special: true }
];
const clickMilestones = [
  1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000,
  12000, 14000, 16000, 18000, 20000, 22000, 24000, 26000, 28000, 30000,
  35000, 45000, 55000
];
const autoMilestones = [
  { threshold: 11000, clicksPerSecond: 1 },
  { threshold: 13000, clicksPerSecond: 2 },
  { threshold: 15000, clicksPerSecond: 3 },
  { threshold: 17000, clicksPerSecond: 4 },
  { threshold: 19000, clicksPerSecond: 5 },
  { threshold: 21000, clicksPerSecond: 6 },
  { threshold: 23000, clicksPerSecond: 7 },
  { threshold: 25000, clicksPerSecond: 8 },
  { threshold: 27000, clicksPerSecond: 9 },
  { threshold: 29000, clicksPerSecond: 10 },
  { threshold: 40000, clicksPerSecond: 11 },
  { threshold: 50000, clicksPerSecond: 12 },
  { threshold: 60000, clicksPerSecond: 13 }
];
const unlockDetails = {
  "100": {
    image: "assets/doughnut-svgrepo-com.svg",
    description: "Clicked 100 times"
  },
  "250": {
    image: "assets/fish-svgrepo-com.svg",
    description: "Clicked 250 times"
  },
  "500": {
    image: "assets/game-controller-svgrepo-com.svg",
    description: "Clicked 500 times"
  },
  "750": {
    image: "assets/thumbs-up-svgrepo-com.svg",
    description: "Clicked 750 times"
  },
  "1000": {
    image: "assets/french-fries-with-a-smile-svgrepo-com.svg",
    description: "Clicked 1,000 times.\nClicks increased by +1."
  },
  "1250": {
    image: "assets/cactus-svgrepo-com.svg",
    description: "Clicked 1,250 times"
  },
  "1500": {
    image: "assets/turtle-svgrepo-com.svg",
    description: "Clicked 1,500 times.\nUnlocked ocean theme."
  },
  "1750": {
    image: "assets/scallion-svgrepo-com.svg",
    description: "Clicked 1,750 times"
  },
  "2000": {
    image: "assets/foot-light-skin-tone-svgrepo-com.svg",
    description: "Clicked 2,000 times.\nClicks increased by +1."
  },
  "2250": {
    image: "assets/flower-bouquet-svgrepo-com.svg",
    description: "Clicked 2,250 times"
  },
  "2500": {
    image: "assets/chemistry-svgrepo-com.svg",
    description: "Clicked 2,500 times.\nUnlocked forest theme."
  },
  "2750": {
    image: "assets/atomic-structure-svgrepo-com.svg",
    description: "Clicked 2,750 times"
  },
  "3000": {
    image: "assets/well-behaved-svgrepo-com.svg",
    description: "Clicked 3,000 times.\nClicks increased by +1."
  },
  "3250": {
    image: "assets/stone-svgrepo-com.svg",
    description: "Clicked 3,250 times"
  },
  "3500": {
    image: "assets/ocarina-svgrepo-com.svg",
    description: "Clicked 3,500 times.\nUnlocked sunset theme."
  },
  "3750": {
    image: "assets/chinese-city-gate-tower-svgrepo-com.svg",
    description: "Clicked 3,750 times"
  },
  "4000": {
    image: "assets/axolotl-svgrepo-com.svg",
    description: "Clicked 4,000 times.\nClicks increased by +1."
  },
  "4250": {
    image: "assets/air-conditioner-svgrepo-com.svg",
    description: "Clicked 4,250 times"
  },
  "4500": {
    image: "assets/compass-svgrepo-com.svg",
    description: "Clicked 4,500 times.\nUnlocked lavender theme."
  },
  "4750": {
    image: "assets/con-circular-saw-svgrepo-com.svg",
    description: "Clicked 4,750 times"
  },
  "5000": {
    image: "assets/gamepad-svgrepo-com.svg",
    description: "Clicked 5,000 times.\nClicks increased by +1.\nUnlocked icon clicks."
  },
  "5500": {
    image: "assets/grape-svgrepo-com.svg",
    description: "Clicked 5,500 times.\nUnlocked coral theme."
  },
  "6000": {
    image: "assets/green-bra-svgrepo-com.svg",
    description: "Clicked 6,000 times.\nClicks increased by +1."
  },
  "6500": {
    image: "assets/little-flower-svgrepo-com.svg",
    description: "Clicked 6,500 times.\nUnlocked mint theme."
  },
  "7000": {
    image: "assets/recycling-svgrepo-com.svg",
    description: "Clicked 7,000 times.\nClicks increased by +1."
  },
  "7500": {
    image: "assets/rice-svgrepo-com.svg",
    description: "Clicked 7,500 times.\nUnlocked gold theme."
  },
  "8000": {
    image: "assets/roller-skates-svgrepo-com.svg",
    description: "Clicked 8,000 times.\nClicks increased by +1."
  },
  "8500": {
    image: "assets/saturn-svgrepo-com.svg",
    description: "Clicked 8,500 times.\nUnlocked midnight theme."
  },
  "9000": {
    image: "assets/shrimp-svgrepo-com.svg",
    description: "Clicked 9,000 times.\nClicks increased by +1."
  },
  "9500": {
    image: "assets/sun-svgrepo-com.svg",
    description: "Clicked 9,500 times.\nUnlocked silver theme."
  },
  "10000": {
    image: "assets/trojan-horse-rocking-chair-svgrepo-com.svg",
    description: "Clicked 10,000 times.\nClicks increased by +1."
  },
  "10500": {
    image: "assets/accordion-svgrepo-com.svg",
    description: "Clicked 10,500 times.\nUnlocked berry theme."
  },
  "11000": {
    image: "assets/badminton-shuttlecock-svgrepo-com.svg",
    description: "Clicked 11,000 times.\nAuto upgraded to 1 click per second."
  },
  "11500": {
    image: "assets/brand-google-chrome-svgrepo-com.svg",
    description: "Clicked 11,500 times.\nUnlocked peach theme."
  },
  "12000": {
    image: "assets/brand-html5-svgrepo-com.svg",
    description: "Clicked 12,000 times.\nClicks increased by +1."
  },
  "12500": {
    image: "assets/chameleon-svgrepo-com.svg",
    description: "Clicked 12,500 times.\nUnlocked aqua theme."
  },
  "13000": {
    image: "assets/condom-svgrepo-com.svg",
    description: "Clicked 13,000 times.\nAuto upgraded to 2 clicks per second."
  },
  "13500": {
    image: "assets/corkscrew-svgrepo-com.svg",
    description: "Clicked 13,500 times.\nUnlocked amber theme."
  },
  "14000": {
    image: "assets/crown-svgrepo-com.svg",
    description: "Clicked 14,000 times.\nClicks increased by +1."
  },
  "14500": {
    image: "assets/drumstick-svgrepo-com.svg",
    description: "Clicked 14,500 times.\nUnlocked ice theme."
  },
  "15000": {
    image: "assets/fire-truck-svgrepo-com.svg",
    description: "Clicked 15,000 times.\nAuto upgraded to 3 clicks per second."
  },
  "16000": {
    image: "assets/geometry-dash.svg",
    description: "Clicked 16,000 times.\nClicks increased by +1."
  },
  "17000": {
    image: "assets/kayaking-svgrepo-com.svg",
    description: "Clicked 17,000 times.\nAuto upgraded to 4 clicks per second."
  },
  "18000": {
    image: "assets/layer-svgrepo-com.svg",
    description: "Clicked 18,000 times.\nClicks increased by +1."
  },
  "19000": {
    image: "assets/logo-play-epic-games-svgrepo-com.svg",
    description: "Clicked 19,000 times.\nAuto upgraded to 5 clicks per second."
  },
  "20000": {
    image: "assets/news-svgrepo-com.svg",
    description: "Clicked 20,000 times.\nClicks increased by +1."
  },
  "21000": {
    image: "assets/newspaper-svgrepo-com.svg",
    description: "Clicked 21,000 times.\nAuto upgraded to 6 clicks per second."
  },
  "22000": {
    image: "assets/objects-color-diamond-svgrepo-com.svg",
    description: "Clicked 22,000 times.\nClicks increased by +1."
  },
  "23000": {
    image: "assets/progress-04-cursor-svgrepo-com.svg",
    description: "Clicked 23,000 times.\nAuto upgraded to 7 clicks per second."
  },
  "24000": {
    image: "assets/rice-ball-svgrepo-com.svg",
    description: "Clicked 24,000 times.\nClicks increased by +1."
  },
  "25000": {
    image: "assets/simulation-svgrepo-com.svg",
    description: "Clicked 25,000 times.\nAuto upgraded to 8 clicks per second."
  },
  "26000": {
    image: "assets/target-svgrepo-com.svg",
    description: "Clicked 26,000 times.\nClicks increased by +1."
  },
  "27000": {
    image: "assets/the-rudder-svgrepo-com.svg",
    description: "Clicked 27,000 times.\nAuto upgraded to 9 clicks per second."
  },
  "28000": {
    image: "assets/traffic-light-svgrepo-com.svg",
    description: "Clicked 28,000 times.\nClicks increased by +1."
  },
  "29000": {
    image: "assets/tv-svgrepo-com.svg",
    description: "Clicked 29,000 times.\nAuto upgraded to 10 clicks per second."
  },
  "30000": {
    image: "assets/twitter-svgrepo-com.svg",
    description: "Clicked 30,000 times.\nClicks increased by +1."
  },
  "35000": {
    image: "assets/icecream-svgrepo-com.svg",
    description: "Clicked 35,000 times.\nClicks increased by +1."
  },
  "40000": {
    image: "assets/pineapple-svgrepo-com.svg",
    description: "Clicked 40,000 times.\nAuto upgraded to 11 clicks per second."
  },
  "45000": {
    image: "assets/bird-svgrepo-com.svg",
    description: "Clicked 45,000 times.\nClicks increased by +1."
  },
  "50000": {
    image: "assets/binoculars-svgrepo-com.svg",
    description: "Clicked 50,000 times.\nAuto upgraded to 12 clicks per second."
  },
  "55000": {
    image: "assets/helmet-svgrepo-com.svg",
    description: "Clicked 55,000 times.\nClicks increased by +1."
  },
  "60000": {
    image: "assets/toaster-svgrepo-com.svg",
    description: "Clicked 60,000 times.\nAuto upgraded to 13 clicks per second."
  },
  "70000": {
    image: "assets/keyboard-svgrepo-com.svg",
    description: "Clicked 70,000 times."
  },
  "80000": {
    image: "assets/blackboard-svgrepo-com.svg",
    description: "Clicked 80,000 times."
  },
  "90000": {
    image: "assets/world-map-svgrepo-com.svg",
    description: "Clicked 90,000 times."
  },
  "100000": {
    image: "assets/android-color-svgrepo-com.svg",
    description: "Clicked 100,000 times."
  },
  "110000": {
    image: "assets/evernote-color-svgrepo-com.svg",
    description: "Clicked 110,000 times."
  },
  "120000": {
    image: "assets/paypal-color-svgrepo-com.svg",
    description: "Clicked 120,000 times."
  },
  "130000": {
    image: "assets/pinterest-color-svgrepo-com.svg",
    description: "Clicked 130,000 times."
  },
  "140000": {
    image: "assets/skype-color-svgrepo-com.svg",
    description: "Clicked 140,000 times."
  },
  "150000": {
    image: "assets/addiction-drug-fun-svgrepo-com.svg",
    description: "Clicked 150,000 times."
  },
  "160000": {
    image: "assets/agriculture-pitchfork-shovel-svgrepo-com.svg",
    description: "Clicked 160,000 times."
  },
  "170000": {
    image: "assets/animal-bird-domestic-4-svgrepo-com.svg",
    description: "Clicked 170,000 times."
  },
  "180000": {
    image: "assets/animal-ganco-goose-svgrepo-com.svg",
    description: "Clicked 180,000 times."
  },
  "190000": {
    image: "assets/astronaut-2-svgrepo-com.svg",
    description: "Clicked 190,000 times."
  },
  "200000": {
    image: "assets/bag-camera-drink-30-svgrepo-com.svg",
    description: "Clicked 200,000 times."
  },
  "210000": {
    image: "assets/banana-blackbarry-blackberries-svgrepo-com.svg",
    description: "Clicked 210,000 times."
  },
  "220000": {
    image: "assets/barricade-svgrepo-com.svg",
    description: "Clicked 220,000 times."
  },
  "230000": {
    image: "assets/beach-hat-holiday-svgrepo-com.svg",
    description: "Clicked 230,000 times."
  },
  "240000": {
    image: "assets/bitcoin-btc-cryptocurrency-svgrepo-com.svg",
    description: "Clicked 240,000 times."
  },
  "250000": {
    image: "assets/boat-lighthouse-outline-svgrepo-com.svg",
    description: "Clicked 250,000 times."
  },
  "260000": {
    image: "assets/bowl-food-noodle-svgrepo-com.svg",
    description: "Clicked 260,000 times."
  },
  "270000": {
    image: "assets/bug-svgrepo-com.svg",
    description: "Clicked 270,000 times."
  },
  "280000": {
    image: "assets/candle-svgrepo-com.svg",
    description: "Clicked 280,000 times."
  },
  "290000": {
    image: "assets/cap-education-hat-svgrepo-com.svg",
    description: "Clicked 290,000 times."
  },
  "300000": {
    image: "assets/carp-svgrepo-com.svg",
    description: "Clicked 300,000 times."
  },
  "320000": {
    image: "assets/castle-dracula-halloween-svgrepo-com.svg",
    description: "Clicked 320,000 times."
  },
  "340000": {
    image: "assets/chart-bearish-svgrepo-com.svg",
    description: "Clicked 340,000 times."
  },
  "360000": {
    image: "assets/chart-bullish-svgrepo-com.svg",
    description: "Clicked 360,000 times."
  },
  "380000": {
    image: "assets/christmas-hat-svgrepo-com.svg",
    description: "Clicked 380,000 times."
  },
  "400000": {
    image: "assets/coffee-light-svgrepo-com.svg",
    description: "Clicked 400,000 times."
  },
  "420000": {
    image: "assets/cpu-svgrepo-com.svg",
    description: "Clicked 420,000 times."
  },
  "440000": {
    image: "assets/darth-vader-svgrepo-com.svg",
    description: "Clicked 440,000 times."
  },
  "460000": {
    image: "assets/edit-electronic-feather-svgrepo-com.svg",
    description: "Clicked 460,000 times."
  },
  "480000": {
    image: "assets/group-17-svgrepo-com.svg",
    description: "Clicked 480,000 times."
  },
  "500000": {
    image: "assets/js-svgrepo-com.svg",
    description: "Clicked 500,000 times."
  },
  "520000": {
    image: "assets/lantern-3-svgrepo-com.svg",
    description: "Clicked 520,000 times."
  },
  "540000": {
    image: "assets/linux-svgrepo-com.svg",
    description: "Clicked 540,000 times."
  },
  "560000": {
    image: "assets/mask-svgrepo-com.svg",
    description: "Clicked 560,000 times."
  },
  "580000": {
    image: "assets/microsoft-svgrepo-com.svg",
    description: "Clicked 580,000 times."
  },
  "600000": {
    image: "assets/ms-outlook-svgrepo-com.svg",
    description: "Clicked 600,000 times."
  },
  "650000": {
    image: "assets/nissan-svgrepo-com.svg",
    description: "Clicked 650,000 times."
  },
  "700000": {
    image: "assets/piggy-piggy-bank-finance-svgrepo-com.svg",
    description: "Clicked 700,000 times."
  },
  "750000": {
    image: "assets/playstation-svgrepo-com.svg",
    description: "Clicked 750,000 times."
  },
  "800000": {
    image: "assets/predator-svgrepo-com.svg",
    description: "Clicked 800,000 times."
  },
  "850000": {
    image: "assets/small-fish-svgrepo-com.svg",
    description: "Clicked 850,000 times."
  },
  "900000": {
    image: "assets/suitcase-svgrepo-com.svg",
    description: "Clicked 900,000 times."
  },
  "950000": {
    image: "assets/twitch-svgrepo-com.svg",
    description: "Clicked 950,000 times."
  },
  "1000000": {
    image: "assets/pngegg.png",
    description: "Clicked 1,000,000 times."
  }
};
const originalIconIds = Object.keys(unlockDetails);
const originalIconIdSet = new Set(originalIconIds);
const totalIconCount = originalIconIds.length;
const halfIconCount = Math.ceil(totalIconCount / 2);
const medalImages = ["assets/medals/medal-1.svg", "assets/medals/medal-2.svg", "assets/medals/medal-3.svg"];
const medalElements = [];
let achievementRows = null;
const achievementDefinitions = [
  { id: "icons10", name: "Find 10 icons", target: 10, medals: 2, progress: () => gameStats.maxIconsFound },
  { id: "icons30", name: "Find 30 icons", target: 30, medals: 3, progress: () => gameStats.maxIconsFound },
  { id: "iconsHalf", name: "Find half of the icons", target: halfIconCount, medals: 4, progress: () => gameStats.maxIconsFound },
  { id: "iconsAll", name: "Find every icon", target: totalIconCount, medals: 6, progress: () => gameStats.maxIconsFound },
  { id: "coin1", name: "Earn your first coin", target: 1, medals: 1, progress: () => coins },
  { id: "clicks100", name: "Click 100 times", target: 100, medals: 1, progress: () => gameStats.clicks },
  { id: "clicks1000", name: "Click 1,000 times", target: 1000, medals: 2, progress: () => gameStats.clicks },
  { id: "iconClicks10", name: "Click 10 different icons", target: 10, medals: 2, progress: getOriginalIconClickCount },
  { id: "iconClicks30", name: "Click 30 different icons", target: 30, medals: 3, progress: getOriginalIconClickCount },
  { id: "iconClicksHalf", name: "Click half of the icons", target: halfIconCount, medals: 4, progress: getOriginalIconClickCount },
  { id: "iconClicksAll", name: "Click every icon", target: totalIconCount, medals: 6, progress: getOriginalIconClickCount },
  { id: "coins10", name: "Store 10 coins", target: 10, medals: 2, progress: () => coins },
  { id: "coins30", name: "Store 30 coins", target: 30, medals: 2, progress: () => coins },
  { id: "coins100", name: "Store 100 coins", target: 100, medals: 3, progress: () => coins },
  { id: "coins1000", name: "Store 1,000 coins", target: 1000, medals: 4, progress: () => coins },
  { id: "shard1", name: "Get your first shard", target: 1, medals: 2, progress: () => shards, visible: areShardFeaturesVisible },
  { id: "shards10", name: "Store 10 shards", target: 10, medals: 2, progress: () => shards, visible: areShardFeaturesVisible },
  { id: "shards30", name: "Store 30 shards", target: 30, medals: 3, progress: () => shards, visible: areShardFeaturesVisible },
  { id: "shards100", name: "Store 100 shards", target: 100, medals: 4, progress: () => shards, visible: areShardFeaturesVisible },
  { id: "bazaarUnlock", name: "Unlock the Bazaar", target: 1, medals: 3, progress: () => (bazaarUnlocked ? 1 : 0), visible: areShardFeaturesVisible },
  { id: "shopFirst", name: "Buy your first shop upgrade", target: 1, medals: 1, progress: () => gameStats.shopPurchases },
  { id: "bazaarFirst", name: "Buy your first bazaar upgrade", target: 1, medals: 1, progress: () => gameStats.bazaarPurchases, visible: () => bazaarUnlocked },
  { id: "shopMax", name: "Max out a shop upgrade", target: 1, medals: 2, progress: getMaxedShopUpgradeCount },
  { id: "shopMaxAll", name: "Max out every shop upgrade", target: 7, medals: 5, progress: getMaxedShopUpgradeCount },
  { id: "bazaarMax", name: "Max out a bazaar upgrade", target: 1, medals: 2, progress: getMaxedBazaarUpgradeCount, visible: () => bazaarUnlocked },
  { id: "bazaarMaxAll", name: "Max out every bazaar upgrade", target: 6, medals: 5, progress: getMaxedBazaarUpgradeCount, visible: () => bazaarUnlocked },
  { id: "medal1Clicks10", name: "Click the first medal 10 times", target: 10, medals: 1, progress: () => gameStats.medalClicks[0] },
  { id: "medal1Clicks30", name: "Click the first medal 30 times", target: 30, medals: 1, progress: () => gameStats.medalClicks[0] },
  { id: "medal1Clicks100", name: "Click the first medal 100 times", target: 100, medals: 2, progress: () => gameStats.medalClicks[0] },
  { id: "medal1Clicks1000", name: "Click the first medal 1,000 times", target: 1000, medals: 3, progress: () => gameStats.medalClicks[0] },
  { id: "medal2Clicks10", name: "Click the second medal 10 times", target: 10, medals: 1, progress: () => gameStats.medalClicks[1] },
  { id: "medal2Clicks30", name: "Click the second medal 30 times", target: 30, medals: 1, progress: () => gameStats.medalClicks[1] },
  { id: "medal2Clicks100", name: "Click the second medal 100 times", target: 100, medals: 2, progress: () => gameStats.medalClicks[1] },
  { id: "medal2Clicks1000", name: "Click the second medal 1,000 times", target: 1000, medals: 3, progress: () => gameStats.medalClicks[1] },
  { id: "themes10", name: "Unlock 10 original themes", target: 10, medals: 2, progress: () => gameStats.maxThemes },
  { id: "themesAll", name: "Unlock every original theme", target: baseThemes.length, medals: 4, progress: () => gameStats.maxThemes }
];

if (lifetimeMedals === null) {
  lifetimeMedals = achievementDefinitions
    .filter(achievement => unlockedAchievements.includes(achievement.id))
    .reduce((total, achievement) => total + achievement.medals, 0);
  localStorage.setItem("lifetimeMedals", String(lifetimeMedals));
}

function formatNumber(value) {
  return value.toLocaleString("en-US");
}

function formatShortNumber(value) {
  const absoluteValue = Math.abs(value);
  if (!Number.isFinite(value) || absoluteValue < counterShortNotationThreshold) {
    return formatNumber(value);
  }

  const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td"];
  let tier = Math.floor(Math.log10(absoluteValue) / 3);
  if (tier >= suffixes.length) {
    return value.toExponential(2);
  }

  let scaledValue = absoluteValue / (1000 ** tier);
  let precision = scaledValue < 10 ? 2 : scaledValue < 100 ? 1 : 0;
  if (Number(scaledValue.toFixed(precision)) >= 1000) {
    tier += 1;
    if (tier >= suffixes.length) {
      return value.toExponential(2);
    }
    scaledValue = absoluteValue / (1000 ** tier);
    precision = scaledValue < 10 ? 2 : scaledValue < 100 ? 1 : 0;
  }

  const sign = value < 0 ? "-" : "";
  return `${sign}${Number(scaledValue.toFixed(precision))}${suffixes[tier]}`;
}

const counterDisplayElements = {
  count: { element: counter, getValue: () => count, label: "Count" },
  coins: { element: coinCounter, getValue: () => coins, label: "Coins" },
  shards: { element: shardCounter, getValue: () => shards, label: "Shards" },
  medals: { element: medalCounter, getValue: () => getLifetimeMedals(), label: "Medals" }
};

function updateCounterDisplays() {
  Object.entries(counterDisplayElements).forEach(function([key, counterDisplay]) {
    const value = counterDisplay.getValue();
    const canToggle = Math.abs(value) >= counterShortNotationThreshold;
    const showFullNumber = counterDisplayModes[key] === "full";
    counterDisplay.element.textContent = showFullNumber
      ? formatNumber(value)
      : formatShortNumber(value);
    counterDisplay.element.classList.toggle("counter-toggleable", canToggle);

    if (canToggle) {
      const nextMode = showFullNumber ? "shortened" : "full";
      counterDisplay.element.setAttribute("role", "button");
      counterDisplay.element.setAttribute("tabindex", "0");
      counterDisplay.element.setAttribute("aria-pressed", String(showFullNumber));
      counterDisplay.element.setAttribute(
        "aria-label",
        `${counterDisplay.label}: ${showFullNumber ? formatNumber(value) : formatShortNumber(value)}. Activate to show the ${nextMode} number.`
      );
      counterDisplay.element.title = `Click to show the ${nextMode} number`;
    } else {
      counterDisplay.element.removeAttribute("role");
      counterDisplay.element.removeAttribute("tabindex");
      counterDisplay.element.removeAttribute("aria-pressed");
      counterDisplay.element.removeAttribute("aria-label");
      counterDisplay.element.removeAttribute("title");
    }
  });
}

function toggleCounterDisplayMode(key) {
  const counterDisplay = counterDisplayElements[key];
  if (Math.abs(counterDisplay.getValue()) < counterShortNotationThreshold) {
    return;
  }

  counterDisplayModes[key] = counterDisplayModes[key] === "full" ? "short" : "full";
  localStorage.setItem("counterDisplayModes", JSON.stringify(counterDisplayModes));
  updateCounterDisplays();
}

function setupCounterDisplayControls() {
  Object.entries(counterDisplayElements).forEach(function([key, counterDisplay]) {
    counterDisplay.element.addEventListener("click", () => toggleCounterDisplayMode(key));
    counterDisplay.element.addEventListener("keydown", function(event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCounterDisplayMode(key);
      }
    });
  });
}

function formatPrestigeReward(coinsEarned) {
  return `${coinsEarned} coin${coinsEarned === 1 ? "" : "s"}`;
}

const iconNames = {
  "100": "doughnut",
  "250": "fish",
  "100000": "android",
  "1000": "fries",
  "1500": "turtle",
  "2000": "foot",
  "12000": "html5",
  "130000": "pinterest",
  "140000": "skype",
  "500000": "JavaScript",
  "8500": "Saturn",
  "9500": "sun",
  "14000": "crown",
  "15000": "fire truck",
  "580000": "Windows",
  "1000000": "final"
};

function getIconName(iconId) {
  if (iconNames[iconId]) {
    return iconNames[iconId];
  }
  const unlock = unlockDetails[iconId];
  if (!unlock) {
    return `#${iconId}`;
  }
  return unlock.image.split("/").pop().replace(/\.(svg|png)$/, "").replace(/-svgrepo-com$/, "").replace(/-/g, " ");
}

function getIconClickCount(iconId) {
  return Number(gameStats.iconClickCounts[iconId]) || 0;
}

function getOriginalIconClickCount() {
  return new Set(
    gameStats.iconClicks.filter(iconId => originalIconIdSet.has(String(iconId)))
  ).size;
}

function getTeenyProgressCount(current, initial) {
  return Math.max(0, (Number(current) || 0) - (Number(initial) || 0));
}

function getTeenyIconClickCount(iconId) {
  const baseline = teenyProgressBaseline ? teenyProgressBaseline.iconClickCounts : {};
  return getTeenyProgressCount(gameStats.iconClickCounts[iconId], baseline[iconId]);
}

function getTeenyClickCount(teenyId) {
  const baseline = teenyProgressBaseline ? teenyProgressBaseline.teenyClickCounts : {};
  return getTeenyProgressCount(gameStats.teenyClickCounts[teenyId], baseline[teenyId]);
}

function getTeeniesUnlockedSinceFeature() {
  const baseline = teenyProgressBaseline ? teenyProgressBaseline.teenyUnlocked : [];
  return teenyUnlocked.filter(id => id !== "1" && !baseline.includes(id)).length;
}

function captureTeenyProgressBaseline() {
  teenyProgressBaseline = {
    clicks: gameStats.clicks,
    iconClickCounts: { ...gameStats.iconClickCounts },
    teenyClickCounts: { ...gameStats.teenyClickCounts },
    medalClicks: [...gameStats.medalClicks],
    teenyUnlocked: [...teenyUnlocked]
  };
  localStorage.setItem("teenyProgressBaseline", JSON.stringify(teenyProgressBaseline));
}

function getMedalName(index) {
  return ["first", "second", "third"][index] || `#${index + 1}`;
}

const teenyRequirements = {
  allOf: (...requirements) => ({
    label: requirements.map(requirement => requirement.label).join("; "),
    check: () => requirements.every(requirement => requirement.check()),
    parts: requirements.flatMap(requirement => requirement.parts || [requirement])
  }),
  iconClicks: (iconId, amount) => ({
    label: `Click the ${getIconName(iconId)} icon ${formatNumber(amount)} times`,
    check: () => getTeenyIconClickCount(iconId) >= amount,
    progress: () => `${formatNumber(getTeenyIconClickCount(iconId))}/${formatNumber(amount)}`
  }),
  teenyClicks: (teenyId, teenyName, amount) => ({
    label: `Click ${teenyName} ${formatNumber(amount)} times`,
    targetTeenyId: teenyId,
    targetTeenyName: teenyName,
    targetAmount: amount,
    check: () => getTeenyClickCount(teenyId) >= amount,
    progress: () => `${formatNumber(getTeenyClickCount(teenyId))}/${formatNumber(amount)}`
  }),
  totalClicks: amount => ({
    label: `Click Increase ${formatNumber(amount)} times`,
    check: () => getTeenyProgressCount(gameStats.clicks, teenyProgressBaseline?.clicks) >= amount,
    progress: () => `${formatNumber(getTeenyProgressCount(gameStats.clicks, teenyProgressBaseline?.clicks))}/${formatNumber(amount)}`
  }),
  coinBalance: amount => ({
    label: `Store ${formatNumber(amount)} coins`,
    check: () => coins >= amount,
    progress: () => `${formatNumber(coins)}/${formatNumber(amount)} coins`
  }),
  medalClicks: (index, amount) => ({
    label: `Click the ${getMedalName(index)} medal ${formatNumber(amount)} times`,
    check: () => getTeenyProgressCount(gameStats.medalClicks[index], teenyProgressBaseline?.medalClicks[index]) >= amount,
    progress: () => `${formatNumber(getTeenyProgressCount(gameStats.medalClicks[index], teenyProgressBaseline?.medalClicks[index]))}/${formatNumber(amount)}`
  }),
  everyMedal: amount => ({
    label: `Click every medal ${formatNumber(amount)} times`,
    check: () => gameStats.medalClicks.every((count, index) =>
      getTeenyProgressCount(count, teenyProgressBaseline?.medalClicks[index]) >= amount),
    progress: () => gameStats.medalClicks
      .map((count, index) =>
        `${getMedalName(index)} ${formatNumber(getTeenyProgressCount(count, teenyProgressBaseline?.medalClicks[index]))}/${formatNumber(amount)}`)
      .join(", ")
  }),
  differentIcons: (amount, times) => ({
    label: `Click ${formatNumber(amount)} different icons ${formatNumber(times)} times each`,
    check: () => Object.keys(gameStats.iconClickCounts).filter(iconId => getTeenyIconClickCount(iconId) >= times).length >= amount,
    progress: () => `${formatNumber(Object.keys(gameStats.iconClickCounts).filter(iconId => getTeenyIconClickCount(iconId) >= times).length)}/${formatNumber(amount)} icons`
  }),
  unlockTeenies: () => ({
    label: "Unlock Teenies",
    check: () => teeniesUnlocked,
    progress: () => teeniesUnlocked ? "Unlocked" : "Locked"
  }),
  teenies: amount => ({
    label: `Unlock ${formatNumber(amount)} other Teenies`,
    check: () => getTeeniesUnlockedSinceFeature() >= amount,
    progress: () => `${formatNumber(getTeeniesUnlockedSinceFeature())}/${formatNumber(amount)} Teenies`
  })
};

const teenyDefinitions = [
  { id: "1", name: "Tiny", image: "assets/teenies/teeny1-Tiny.svg", requirement: beginAgainCount > 0 ? teenyRequirements.unlockTeenies() : null, cost: null, effect: { double: 1 } },
  { id: "2", name: "Kitty", image: "assets/teenies/teeny2-Kitty.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("250", 50), teenyRequirements.totalClicks(250)), cost: { currency: "c", amount: 5 }, effect: { auto: 1 } },
  { id: "3", name: "Willy", image: "assets/teenies/teeny3-Willy.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("2000", 150), teenyRequirements.medalClicks(0, 100), teenyRequirements.teenyClicks("1", "Tiny", 100)), cost: null, effect: { coinGain: 5 } },
  { id: "4", name: "Mittens", image: "assets/teenies/teeny4-Mittens.svg", requirement: teenyRequirements.allOf(teenyRequirements.differentIcons(20, 25), teenyRequirements.everyMedal(100)), cost: { currency: "c", amount: 25 }, effect: { coinGain: 5 } },
  { id: "5", name: "Azure", image: "assets/teenies/teeny5-Azure.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("100", 250), teenyRequirements.teenyClicks("2", "Kitty", 100)), cost: { currency: "c", amount: 100 }, effect: { double: 2 } },
  { id: "6", name: "Erika", image: "assets/teenies/teeny6-Erika.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("30000", 250), teenyRequirements.differentIcons(25, 25)), cost: { currency: "c", amount: 500 }, effect: { double: 1 } },
  { id: "7", name: "Sunny", image: "assets/teenies/teeny7-Sunny.svg", requirement: teenyRequirements.allOf(teenyRequirements.medalClicks(2, 1000), teenyRequirements.differentIcons(25, 25)), cost: null, effect: { coinGain: 5 } },
  { id: "8", name: "Boo", image: "assets/teenies/teeny8-Boo.svg", requirement: teenyRequirements.allOf(teenyRequirements.everyMedal(500), teenyRequirements.totalClicks(2500), teenyRequirements.teenyClicks("3", "Willy", 250)), cost: { currency: "c", amount: 500 }, effect: { auto: 1 } },
  { id: "9", name: "Carl", image: "assets/teenies/teeny9-Carl.svg", requirement: teenyRequirements.allOf(teenyRequirements.differentIcons(50, 25), teenyRequirements.teenies(5)), cost: { currency: "c", amount: 1000 }, effect: { double: 2 } },
  { id: "10", name: "Yaki", image: "assets/teenies/teeny10-Yaki.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("1500", 500), teenyRequirements.medalClicks(0, 500)), cost: { currency: "c", amount: 1000 }, effect: { auto: 1 } },
  { id: "11", name: "Cameron", image: "assets/teenies/teeny11-Cameron.svg", requirement: teenyRequirements.allOf(teenyRequirements.medalClicks(2, 5000), teenyRequirements.differentIcons(50, 50), teenyRequirements.teenyClicks("4", "Mittens", 500)), cost: { currency: "c", amount: 2500 }, effect: { double: 2 } },
  { id: "12", name: "Red", image: "assets/teenies/teeny12-Red.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("14000", 1000), teenyRequirements.everyMedal(250)), cost: { currency: "c", amount: 5000 }, effect: { coinGain: 5 } },
  { id: "13", name: "Mandy", image: "assets/teenies/teeny13-Mandy.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("950000", 500), teenyRequirements.everyMedal(1000)), cost: { currency: "s", amount: 25 }, effect: { coinGain: 5 } },
  { id: "14", name: "Neo", image: "assets/teenies/teeny14-Neo.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("8500", 500), teenyRequirements.totalClicks(5000)), cost: null, effect: { auto: 1 } },
  { id: "15", name: "Alex", image: "assets/teenies/teeny15-Alex.svg", requirement: teenyRequirements.allOf(teenyRequirements.differentIcons(100, 100), teenyRequirements.iconClicks("140000", 250), teenyRequirements.teenyClicks("6", "Erika", 1000)), cost: { currency: "s", amount: 50 }, effect: { coinGain: 10 } },
  { id: "16", name: "Venice", image: "assets/teenies/teeny16-Venice.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("9500", 1500), teenyRequirements.iconClicks("540000", 250)), cost: { currency: "c", amount: 5000 }, effect: { double: 5 } },
  { id: "17", name: "Riley", image: "assets/teenies/teeny17-Riley.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("15000", 2000), teenyRequirements.medalClicks(0, 1000)), cost: null, effect: { coinGain: 10 } },
  { id: "18", name: "Neon", image: "assets/teenies/teeny18-Neon.svg", requirement: teenyRequirements.allOf(teenyRequirements.everyMedal(2500), teenyRequirements.teenies(16), teenyRequirements.teenyClicks("9", "Carl", 1000)), cost: { currency: "c", amount: 10000 }, effect: { auto: 1 } },
  { id: "19", name: "Mice", image: "assets/teenies/teeny19-Mice.svg", requirement: teenyRequirements.allOf(teenyRequirements.medalClicks(0, 10000), teenyRequirements.differentIcons(75, 150)), cost: { currency: "c", amount: 25000 }, effect: { coinGain: 10 } },
  { id: "20", name: "Sahara", image: "assets/teenies/teeny20-Sahara.svg", requirement: teenyRequirements.allOf(teenyRequirements.medalClicks(2, 10000), teenyRequirements.iconClicks("2000", 500)), cost: null, effect: { auto: 1 } },
  { id: "21", name: "Damian", image: "assets/teenies/teeny21-Damian.svg", requirement: teenyRequirements.allOf(teenyRequirements.differentIcons(100, 200), teenyRequirements.teenyClicks("15", "Alex", 1000)), cost: { currency: "c", amount: 50000 }, effect: { double: 5 } },
  { id: "22", name: "Winner", image: "assets/teenies/teeny22-Winner.svg", requirement: teenyRequirements.allOf(teenyRequirements.everyMedal(5000), teenyRequirements.totalClicks(25000), teenyRequirements.teenyClicks("13", "Mandy", 2000)), cost: { currency: "s", amount: 100 }, effect: { auto: 1 } },
  { id: "23", name: "Eco", image: "assets/teenies/teeny23-Eco.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("130000", 500), teenyRequirements.differentIcons(75, 200)), cost: null, effect: { coinGain: 10 } },
  { id: "24", name: "Boyz", image: "assets/teenies/teeny24-Boyz.svg", requirement: teenyRequirements.allOf(teenyRequirements.teenies(15), teenyRequirements.everyMedal(1000)), cost: { currency: "c", amount: 100000 }, effect: { auto: 1 } },
  { id: "25", name: "Nova", image: "assets/teenies/teeny25-Nova.svg", requirement: teenyRequirements.allOf(teenyRequirements.teenies(20), teenyRequirements.iconClicks("950000", 500), teenyRequirements.teenyClicks("18", "Neon", 2500)), cost: { currency: "c", amount: 100000 }, effect: { double: 5 } },
  { id: "26", name: "Spark", image: "assets/teenies/teeny26-Spark.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("1000000", 500), teenyRequirements.everyMedal(5000)), cost: null, effect: { coinGain: 15 } },
  { id: "27", name: "Clef", image: "assets/teenies/teeny27-Clef.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("130000", 2000), teenyRequirements.iconClicks("540000", 1000)), cost: { currency: "s", amount: 250 }, effect: { coinGain: 15 } },
  { id: "28", name: "Crystal", image: "assets/teenies/teeny28-Crystal.svg", requirement: teenyRequirements.allOf(teenyRequirements.teenies(25), teenyRequirements.totalClicks(50000)), cost: { currency: "s", amount: 500 }, effect: { coinGain: 20 } },
  { id: "29", name: "Buzz", image: "assets/teenies/teeny29-Buzz.svg", requirement: teenyRequirements.allOf(teenyRequirements.iconClicks("12000", 2500), teenyRequirements.everyMedal(2500)), cost: { currency: "c", amount: 250000 }, effect: { auto: 1 } },
  { id: "30", name: "E404", image: "assets/teenies/teeny30-E404.svg", requirement: teenyRequirements.allOf(teenyRequirements.medalClicks(1, 25000), teenyRequirements.differentIcons(75, 500), teenyRequirements.teenyClicks("22", "Winner", 5000)), cost: { currency: "s", amount: 750 }, effect: { double: 5 } },
  { id: "31", name: "Mizu", image: "assets/teenies/teeny31-Mizu.svg", requirement: teenyRequirements.allOf(teenyRequirements.teenies(29), teenyRequirements.teenyClicks("27", "Clef", 3000)), cost: null, effect: { auto: 1 } },
  { id: "32", name: "Poo", image: "assets/teenies/teeny32-Poo.svg", requirement: teenyRequirements.allOf(teenyRequirements.everyMedal(10000), teenyRequirements.coinBalance(5000)), cost: null, effect: { coinGain: 15 } },
  { id: "33", name: "Johnny", image: "assets/teenies/teeny33-Johnny.svg", requirement: teenyRequirements.allOf(teenyRequirements.differentIcons(100, 500), teenyRequirements.teenyClicks("31", "Mizu", 5000)), cost: { currency: "c", amount: 250000 }, effect: { auto: 2 } },
  { id: "34", name: "Sakura", image: "assets/teenies/teeny34-Sakura.svg", requirement: teenyRequirements.allOf(teenyRequirements.teenies(32), teenyRequirements.everyMedal(10000)), cost: { currency: "s", amount: 1000 }, effect: { double: 5 } },
  { id: "35", name: "Backteeny", image: "assets/teenies/teeny35-Backteeny.svg", requirement: teenyRequirements.allOf(teenyRequirements.teenies(33), teenyRequirements.iconClicks("950000", 5000), teenyRequirements.iconClicks("540000", 5000), teenyRequirements.totalClicks(250000)), cost: { currency: "c", amount: 1000000 }, effect: { auto: 2, double: 10, coinGain: 35 } },
  { id: "36", name: "Ecs", image: "assets/teenies/teeny36-Ecs.svg", chosen: true, description: "Keep all icons and their effects after the new beginning.", effect: {} },
  { id: "37", name: "Bit", image: "assets/teenies/teeny37-Bit.svg", chosen: true, description: "Every click you make counts twice, for everything. Shop and bazaar upgrades also cost much less.", effect: {} },
  { id: "38", name: "TheWildOne", image: "assets/teenies/teeny38-TheWildOne.svg", chosen: true, description: "Keep every shop and bazaar upgrade after a new beginning. Once their section is unlocked again, they are already maxed out.", effect: {} },
  { id: "39", name: "Feature", image: "assets/teenies/teeny39-Feature.svg", chosen: true, description: "Keep every normal Teeny unlocked after a new beginning, along with everything they unlock.", effect: {} },
  { id: "40", name: "Wa-a", image: "assets/teenies/teeny40-Wa-a.svg", chosen: true, description: "Start every new beginning with coins, shards, the shop, achievements and the bazaar already unlocked. Auto settings are kept.", effect: {} },
  { id: "41", name: "Zibzob", image: "assets/teenies/teeny41-Zibzob.svg", chosen: true, description: "Keep every achievement unlocked after a new beginning and automatically earn all their medals each time.", effect: {} },
  { id: "42", name: "TheWatcher", image: "assets/teenies/teeny42-TheWatcher.svg", chosen: true, description: "The achievements section is removed and your medals are shown among the main counters.", effect: {} }
];

const advancedUpgradeTracks = {
  startAt: {
    name: "Start next run at",
    currency: "c",
    formatValue: value => formatNumber(value),
    levels: [
      { value: 12000, price: 12500 },
      { value: 14000, price: 25000 },
      { value: 15000, price: 50000 }
    ]
  },
  startIncrease: {
    name: "Start next run clicks at",
    currency: "c",
    formatValue: value => `+${value}`,
    levels: [
      { value: 21, price: 7500 },
      { value: 22, price: 17500 },
      { value: 23, price: 37500 }
    ]
  },
  startAutoCps: {
    name: "Auto starting speed",
    currency: "c",
    formatValue: value => `${value}/s`,
    levels: [
      { value: 12, price: 5000 },
      { value: 14, price: 12500 },
      { value: 16, price: 25000 }
    ]
  },
  doubleChance: {
    name: "Double icon click chance",
    currency: "c",
    formatValue: value => value <= 100 ? `${value}%` : `100% double / ${value - 100}% triple`,
    levels: [
      { value: 100, price: 12500 },
      { value: 110, price: 30000 },
      { value: 125, price: 50000 }
    ]
  },
  iconBonus: {
    name: "Extra points per icon click",
    currency: "c",
    formatValue: value => `+${value}`,
    levels: [
      { value: 15, price: 5000 },
      { value: 20, price: 12500 },
      { value: 25, price: 25000 }
    ]
  },
  iconMultiplier: {
    name: "Icon points",
    currency: "s",
    formatValue: value => `x${value}`,
    levels: [
      { value: 6, price: 15 },
      { value: 7, price: 40 },
      { value: 8, price: 75 }
    ]
  },
  clickMultiplier: {
    name: "Click points",
    currency: "s",
    formatValue: value => `x${value}`,
    levels: [
      { value: 6, price: 15 },
      { value: 7, price: 40 },
      { value: 8, price: 75 }
    ]
  },
  coinMultiplier: {
    name: "Coin gain",
    currency: "s",
    formatValue: value => `x${value}`,
    levels: [
      { value: 6, price: 15 },
      { value: 7, price: 40 },
      { value: 8, price: 75 }
    ]
  },
  countBoost: {
    name: "Count power",
    currency: "c",
    formatValue: value => `+${value}%`,
    levels: [
      { value: 10, price: 7500 },
      { value: 20, price: 20000 },
      { value: 30, price: 50000 }
    ]
  },
  coinBoost: {
    name: "Coin yield",
    currency: "c",
    formatValue: value => `+${value}%`,
    levels: [
      { value: 10, price: 7500 },
      { value: 20, price: 20000 },
      { value: 30, price: 50000 }
    ]
  },
  shardBonus: {
    name: "Shard yield",
    currency: "s",
    formatValue: value => `+${value} per exchange`,
    levels: [
      { value: 1, price: 12 },
      { value: 2, price: 35 },
      { value: 3, price: 75 }
    ]
  }
};
const effectOnlyTeenies = teenyDefinitions
  .filter(teeny => !premiumThemeTeenies.includes(teeny.id))
  .map(teeny => teeny.id);
const upgradeUnlockOrder = [
  "countBoost",
  "coinBoost",
  "shardBonus",
  "startAt",
  "startIncrease",
  "startAutoCps",
  "doubleChance",
  "iconBonus",
  "iconMultiplier",
  "clickMultiplier",
  "coinMultiplier"
];
const upgradeUnlockAssignments = [
  ...upgradeUnlockOrder.map((trackId, index) => ({ trackId, levelIndex: 0, teenyIndex: index })),
  ...upgradeUnlockOrder.map((trackId, index) => ({ trackId, levelIndex: 1, teenyIndex: index + 5 })),
  ...upgradeUnlockOrder.map((trackId, index) => ({ trackId, levelIndex: 2, teenyIndex: Math.min(index + 11, 20) }))
];
upgradeUnlockAssignments.forEach(function({ trackId, levelIndex, teenyIndex }) {
  advancedUpgradeTracks[trackId].levels[levelIndex].teenyId = effectOnlyTeenies[teenyIndex];
});

let selectedTheme = null;
function initializePlaytestState() {
  const iconIds = Object.keys(unlockDetails);
  const teenyIds = teenyDefinitions.map(teeny => teeny.id);

  count = 10000000;
  highestCount = count;
  unlocked = iconIds;
  coins = 100000000;
  shards = 1000000;
  runStartCount = count;
  runStartIncrease = advancedUpgradeCaps.startIncrease;
  // Treat the playtest save as a finished endgame so the Chosen Teenies and
  // the special-icon strip are visible instead of hidden behind new beginnings.
  beginAgainCount = 7;
  beginAgainRunHighestCount = 100000000;
  shopUnlocked = true;
  hasPrestiged = true;
  bazaarUnlocked = true;
  autoPrestigeEnabled = false;
  unlockedAchievements = achievementDefinitions.map(achievement => achievement.id);
  lifetimeMedals = getMaxMedals() * 2;
  magicKeys = 3;
  magicUnlocked = true;
  magicKeyShopBought = true;
  magicKeyBazaarBought = true;
  teeniesUnlocked = true;
  teenyPageUnlocked = true;
  teenyUnlocked = teenyIds;
  pendingTeenyChests = [];
  unlockView = "teenies";
  allAchievementsUnlocked = true;
  // Playtest unlocks the special icons (and their themes) as well.
  specialIconsUnlocked = getSpecialIconDefinitions().map(icon => icon.id);
  localStorage.setItem("specialIconsUnlocked", JSON.stringify(specialIconsUnlocked));
  specialThemeUnlocks = getSpecialIconDefinitions()
    .map(icon => icon.themeName)
    .filter(name => name);
  localStorage.setItem("specialThemeUnlocks", JSON.stringify(specialThemeUnlocks));
  autoUnlocked = true;
  autoEnabled = false;
  autoShardExchangeEnabled = false;
  iconClicksUnlocked = true;
  const savedSelectedTheme = localStorage.getItem("selectedTheme");
  selectedTheme = themes.some(theme =>
    theme.name === savedSelectedTheme && isThemeUnlocked(theme)
  ) ? savedSelectedTheme : "ice-dark";

  upgrades.startAt = advancedUpgradeCaps.startAt;
  upgrades.startIncrease = advancedUpgradeCaps.startIncrease;
  upgrades.startAutoCps = advancedUpgradeCaps.startAutoCps;
  upgrades.doubleChance = advancedUpgradeCaps.doubleChance;
  upgrades.iconBonus = advancedUpgradeCaps.iconBonus;
  upgrades.improvedGraphics = true;
  upgrades.keepIcons = true;
  upgrades.iconMultiplier = advancedUpgradeCaps.iconMultiplier;
  upgrades.clickMultiplier = advancedUpgradeCaps.clickMultiplier;
  upgrades.coinMultiplier = advancedUpgradeCaps.coinMultiplier;
  upgrades.countBoost = advancedUpgradeCaps.countBoost;
  upgrades.coinBoost = advancedUpgradeCaps.coinBoost;
  upgrades.shardBonus = advancedUpgradeCaps.shardBonus;

  gameStats.clicks = 250000;
  gameStats.iconClicks = iconIds;
  gameStats.iconClickCounts = Object.fromEntries(iconIds.map(id => [id, 10000]));
  gameStats.teenyClickCounts = Object.fromEntries(teenyIds.map(id => [id, 10000]));
  gameStats.shopPurchases = 10;
  gameStats.bazaarPurchases = 10;
  gameStats.maxIconsFound = iconIds.length;
  gameStats.maxThemes = baseThemes.length;
  gameStats.medalClicks = [50000, 50000, 50000];

  localStorage.setItem("count", String(count));
  localStorage.setItem("highestCount", String(highestCount));
  localStorage.setItem("unlocked", JSON.stringify(unlocked));
  localStorage.setItem("coins", String(coins));
  localStorage.setItem("shards", String(shards));
  localStorage.setItem("runStartCount", String(runStartCount));
  localStorage.setItem("beginAgainCount", String(beginAgainCount));
  localStorage.setItem("beginAgainRunHighestCount", String(beginAgainRunHighestCount));
  localStorage.setItem("shopUnlocked", "true");
  localStorage.setItem("hasPrestiged", "true");
  localStorage.setItem("bazaarUnlocked", "true");
  localStorage.setItem("autoPrestigeEnabled", "false");
  localStorage.setItem("achievements", JSON.stringify(unlockedAchievements));
  localStorage.setItem("lifetimeMedals", String(lifetimeMedals));
  localStorage.setItem("magicKeys", String(magicKeys));
  localStorage.setItem("magicUnlocked", "true");
  localStorage.setItem("magicKeyShopBought", "true");
  localStorage.setItem("magicKeyBazaarBought", "true");
  localStorage.setItem("teeniesUnlocked", "true");
  localStorage.setItem("teenyPageUnlocked", "true");
  localStorage.setItem("teenyUnlocked", JSON.stringify(teenyUnlocked));
  localStorage.setItem("pendingTeenyChests", JSON.stringify(pendingTeenyChests));
  localStorage.setItem("unlockView", unlockView);
  localStorage.setItem("allAchievementsUnlocked", "true");
  localStorage.setItem("autoEnabled", "false");
  localStorage.setItem("autoShardExchangeEnabled", "false");
  localStorage.setItem("selectedTheme", selectedTheme);

  captureTeenyProgressBaseline();
  saveStats();
  saveUpgrades();
}

function applyPlaytestLifetimeMedalOverride() {
  const overrideKey = "playtestLifetimeMedalsOverride";
  if (!PLAYTESTING || !Number.isFinite(PLAYTESTING_LIFETIME_MEDALS)) {
    localStorage.removeItem(overrideKey);
    return;
  }

  const override = Math.max(0, Math.floor(PLAYTESTING_LIFETIME_MEDALS));
  if (localStorage.getItem(overrideKey) === String(override)) {
    return;
  }
  lifetimeMedals = override;
  localStorage.setItem("lifetimeMedals", String(lifetimeMedals));
  localStorage.setItem(overrideKey, String(override));
}

// Seed the playtest state whenever playtesting is enabled, even when a save
// already exists (for example after flipping PLAYTESTING from false to true).
// The marker keeps the seeded run from being wiped on every reload.
const playtestFlagKey = "playtestFlag";
const wasPlaytesting = localStorage.getItem(playtestFlagKey) === "true";
if (PLAYTESTING && (!hasSavedProgress || !wasPlaytesting)) {
  initializePlaytestState();
}
localStorage.setItem(playtestFlagKey, String(PLAYTESTING));
// Ensure special icons and their premium themes are unlocked in playtesting
// mode even when the seeded run is not re-initialized (wasPlaytesting is true).
if (PLAYTESTING) {
  specialIconsUnlocked = getSpecialIconDefinitions().map(icon => icon.id);
  localStorage.setItem("specialIconsUnlocked", JSON.stringify(specialIconsUnlocked));
  specialThemeUnlocks = getSpecialIconDefinitions()
    .map(icon => icon.themeName)
    .filter(name => name);
  localStorage.setItem("specialThemeUnlocks", JSON.stringify(specialThemeUnlocks));
}
applyPlaytestLifetimeMedalOverride();
applyWildOneUpgrades();
processAutomaticShardExchange();

if (upgrades.improvedGraphics) {
  document.body.classList.add("improved-graphics");
}
setupCounterDisplayControls();
updateEconomyUI();
updateIncreaseButton();
updateThemeOptions();
renderShop();
renderBazaar();
buildMedals();

Object.keys(unlockDetails).forEach(function(id) {
  if (unlocked.includes(id)) {
    showUnlock(id);
  }
});
enableIconClicks();
ensureTeenyView();
checkSpecialUnlocks();
setInterval(updateSpecialIconTooltips, 1000);

const savedTheme = localStorage.getItem("selectedTheme");
if (themes.some(theme => theme.name === savedTheme && isThemeUnlocked(theme))) {
  selectedTheme = savedTheme;
  applyTheme();
} else if (savedTheme) {
  localStorage.removeItem("selectedTheme");
}

updateAutoButton();
autoButton.addEventListener("click", function() {
  autoEnabled = !autoEnabled;
  localStorage.setItem("autoEnabled", String(autoEnabled));
  updateAutoButton();

  if (autoEnabled) {
    startAutoClicking();
  } else {
    stopAutoClicking();
  }
});
shopButton.addEventListener("click", function() {
  shopPanel.hidden = !shopPanel.hidden;
  shopButton.setAttribute("aria-expanded", String(!shopPanel.hidden));
  updateIconsVisibility();
});
bazaarButton.addEventListener("click", function() {
  bazaarPanel.hidden = !bazaarPanel.hidden;
  bazaarButton.setAttribute("aria-expanded", String(!bazaarPanel.hidden));
  updateIconsVisibility();
});
achievementsButton.addEventListener("click", function() {
  achievementsPanel.hidden = !achievementsPanel.hidden;
  achievementsButton.setAttribute("aria-expanded", String(!achievementsPanel.hidden));
  renderAchievements();
  updateIconsVisibility();
});
window.addEventListener("resize", () => requestAnimationFrame(updateIconsVisibility));
resetButton.addEventListener("click", reset);
prestigeChoiceButton.addEventListener("click", function() {
  resetDialog.close();
  prestigeReset();
});
autoPrestigeButton.addEventListener("click", function() {
  autoPrestigeEnabled = !autoPrestigeEnabled;
  localStorage.setItem("autoPrestigeEnabled", String(autoPrestigeEnabled));
  updateAutoPrestigeButton();

  if (autoPrestigeEnabled) {
    const prestigeReward = autoPrestige();
    if (prestigeReward && !teeniesUnlocked) {
      showNotification([`Auto prestige earned ${formatPrestigeReward(prestigeReward.coins)}.`]);
    }
  }
});
fullResetButton.addEventListener("click", function() {
  resetDialog.close();
  resetEntireGame();
});
cancelResetButton.addEventListener("click", function() {
  resetDialog.close();
});
beginAgainChoiceButton.addEventListener("click", function() {
  beginAgainDialog.close();
  beginAgainReset();
});
cancelBeginAgainButton.addEventListener("click", function() {
  beginAgainDialog.close();
});
document.addEventListener("click", function(event) {
  // The auto clicker dispatches synthetic clicks; they must not clear the
  // manual Backteeny streak, or begin again is impossible while it runs.
  if (!event.isTrusted) {
    return;
  }
  if (backteenyClickStreak > 0
    && event.target instanceof Element
    && !event.target.closest('[data-teeny-id="35"]')) {
    backteenyClickStreak = 0;
  }
});
if (autoEnabled) {
  startAutoClicking();
}
if (autoPrestigeEnabled && bazaarUnlocked) {
  const prestigeReward = autoPrestige();
  if (prestigeReward && !teeniesUnlocked) {
    showNotification([`Auto prestige earned ${formatPrestigeReward(prestigeReward.coins)}.`]);
  }
}
renderTeenyChest();
teenyChestOverlay.addEventListener("click", handleTeenyChestOverlayClick);
teenyChestOverlay.addEventListener("keydown", function(event) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    handleTeenyChestOverlayClick();
  }
});

increaseButton.onclick = function(event) {
  const clickMultiplier = getBitClickMultiplier();
  if (event.isTrusted) {
    gameStats.clicks += clickMultiplier;
    saveStats();
  }
  addToCount(getClickPoints() * clickMultiplier);
};

function addToCount(amount) {
  const previousCount = count;
  count += Math.round(amount * getCountMultiplier());
  if (beginAgainCount > 0) {
    const previousBeginAgainRunHighestCount = beginAgainRunHighestCount;
    beginAgainRunHighestCount = Math.max(beginAgainRunHighestCount, count);
    if (beginAgainRunHighestCount !== previousBeginAgainRunHighestCount) {
      localStorage.setItem("beginAgainRunHighestCount", String(beginAgainRunHighestCount));
    }
  }
  const previousHighestCount = highestCount;
  highestCount = Math.max(highestCount, count);
  if (highestCount !== previousHighestCount) {
    localStorage.setItem("highestCount", highestCount);
  }
  updateEconomyUI();
  updateIncreaseButton();
  updateThemeOptions();
  localStorage.setItem("count", count);

  const newRewards = [];
  Object.keys(unlockDetails).forEach(function(id) {
    if (count >= Number(id) && !unlocked.includes(id)) {
      unlocked.push(id);
      localStorage.setItem("unlocked", JSON.stringify(unlocked));
      showUnlock(id);
    }
  });
  clickMilestones.forEach(function(threshold) {
    if (previousHighestCount < threshold
      && highestCount >= threshold
      && !iconEffectMilestones.click.includes(threshold)) {
      newRewards.push(`Click power upgraded to +${getClickPoints(threshold)}.`);
    }
  });
  themes.forEach(function(theme) {
    if (theme.threshold !== undefined
      && !unlockedThemeNames.includes(theme.name)
      && previousHighestCount < theme.threshold
      && highestCount >= theme.threshold) {
      newRewards.push(`Unlocked ${theme.name} theme.`);
    }
  });
  autoMilestones.forEach(function(milestone) {
    if (previousHighestCount < milestone.threshold
      && highestCount >= milestone.threshold
      && !iconEffectMilestones.auto.includes(milestone.threshold)
      && getAutoClicksPerSecond(milestone.threshold) > getAutoClicksPerSecond(previousHighestCount)) {
      newRewards.push(`Auto upgraded to ${milestone.clicksPerSecond} click(s) per second.`);
    }
  });
  if (previousHighestCount < 5000 && highestCount >= 5000 && !iconClicksUnlocked) {
    newRewards.push("Unlocked icon clicks.");
    iconClicksUnlocked = true;
    localStorage.setItem("iconClicksUnlocked", "true");
  }
  enableIconClicks();

  if (highestCount >= 10000 && !autoUnlocked) {
    autoUnlocked = true;
    autoEnabled = localStorage.getItem("autoEnabled") !== "false";
    localStorage.setItem("autoEnabled", String(autoEnabled));
    newRewards.push(`Unlocked Auto at ${getAutoClicksPerSecond()}/s.`);
  }

  const rewardsToAnnounce = autoPrestigeEnabled ? [] : newRewards;
  if (autoPrestigeEnabled && bazaarUnlocked) {
    const prestigeReward = autoPrestige();
    if (prestigeReward && !teeniesUnlocked) {
      rewardsToAnnounce.push(`Auto prestige earned ${formatPrestigeReward(prestigeReward.coins)}.`);
    }
  }
  checkAchievements();
  showNotification(rewardsToAnnounce);
  updateAutoButton();
  if (autoEnabled) {
    startAutoClicking();
  }
}

function updateAutoButton() {
  autoButton.hidden = !autoUnlocked;
  autoButton.textContent = `auto ${getAutoClicksPerSecond()}/s`;
  autoButton.setAttribute("aria-pressed", String(autoEnabled));
}

function updateEconomyUI() {
  if (coins > 0) {
    shopUnlocked = true;
    localStorage.setItem("shopUnlocked", "true");
  }
  applyWildOneUpgrades();
  checkAchievements();
  updateCounterDisplays();
  shardDisplay.hidden = shards === 0 && !bazaarUnlocked;
  const earnedCoins = getPrestigeCoins();
  resetButton.textContent = earnedCoins > 0 ? `Reset +${earnedCoins}c` : "Reset";
  if (resetDialog.open) {
    prestigeChoiceButton.textContent = `Prestige for ${earnedCoins}c`;
  }

  coinDisplay.hidden = !shopUnlocked && coins === 0 && shards === 0;
  shopButton.hidden = !shopUnlocked;
  bazaarButton.hidden = !bazaarUnlocked;
  applyWatcherUI();
  medalsContainer.hidden = !shopUnlocked;
  updateAutoPrestigeButton();
  updateTeenyProgress();
}

function applyWatcherUI() {
  if (!isChosenTeenyUnlocked(watcherTeenyId)) {
    medalDisplay.hidden = true;
    return;
  }

  medalDisplay.hidden = false;
  achievementsButton.hidden = true;
  achievementsPanel.hidden = true;
  if (watcherUIApplied) {
    return;
  }
  watcherUIApplied = true;
  achievementsButton.remove();
  achievementsPanel.remove();
}

function updateAutoPrestigeButton() {
  autoPrestigeButton.hidden = !bazaarUnlocked;
  autoPrestigeButton.textContent = `Auto prestige: ${autoPrestigeEnabled ? "on" : "off"}`;
  autoPrestigeButton.setAttribute("aria-pressed", String(autoPrestigeEnabled));
  document.body.classList.toggle("auto-prestige-enabled", autoPrestigeEnabled);
}

function updateIconsVisibility() {
  const openPanels = [shopPanel, bazaarPanel, achievementsPanel].filter(panel => !panel.hidden);
  const fixedHeight = themeOptions.scrollHeight + document.querySelector(".content").scrollHeight + medalsContainer.scrollHeight;
  const panelsHeight = openPanels.reduce((height, panel) => height + panel.scrollHeight, 0);
  const gapCount = openPanels.length + 2;
  const layoutHeight = fixedHeight + panelsHeight + gapCount * 12 + 32;
  const hideIcons = window.matchMedia("(max-width: 600px)").matches
    && openPanels.length > 0
    && layoutHeight >= window.innerHeight;
  document.body.classList.toggle("hide-icons-for-open-panels", hideIcons);
}

function getPrestigeCoins() {
  const base = Math.floor(Math.max(0, count) / 20000) * upgrades.coinMultiplier;
  const coinGainBonus = getTeenyEffect("coinGain");
  return Math.floor(base * (1 + coinGainBonus / 100) * (1 + upgrades.coinBoost / 100));
}

function convertCoinsToShards() {
  const exchanges = Math.floor(coins / 4);
  if (exchanges === 0) {
    return 0;
  }

  const coinsSpent = exchanges * 4;
  coins -= coinsSpent;
  const shardsEarned = exchanges * (1 + upgrades.shardBonus);
  shards += shardsEarned;
  localStorage.setItem("coins", String(coins));
  localStorage.setItem("shards", String(shards));
  return shardsEarned;
}

function processAutomaticShardExchange() {
  return autoShardExchangeEnabled && teenyUnlocked.includes(autoShardExchangeTeenyId)
    ? convertCoinsToShards()
    : 0;
}

function getScaledCoinPrice(levelIndex, maxLevelIndex) {
  const progress = maxLevelIndex === 0 ? 1 : levelIndex / maxLevelIndex;
  return Math.round(1 + (maxCoinUpgradePrice - 1) * progress ** 2);
}

function getShardPrice(levelIndex, maxLevelIndex) {
  const progress = maxLevelIndex === 0 ? 1 : levelIndex / maxLevelIndex;
  return Math.round(1 + (maxShardUpgradePrice - 1) * progress ** 2);
}

function showNotification(messages) {
  if (messages.length === 0) {
    return;
  }

  notificationLines = [...new Set([...notificationLines, ...messages])];
  notification.textContent = notificationLines.join("\n");
  notification.hidden = false;
  clearTimeout(notificationTimer);
  clearTimeout(notificationHideTimer);
  requestAnimationFrame(function() {
    notification.classList.add("notification-visible");
  });
  notificationTimer = setTimeout(function() {
    notification.classList.remove("notification-visible");
    notificationHideTimer = setTimeout(function() {
      notification.hidden = true;
      notification.textContent = "";
      notificationLines = [];
    }, 350);
  }, 3000);
}

function saveUpgrades() {
  localStorage.setItem("prestigeUpgrades", JSON.stringify(upgrades));
}

function saveStats() {
  localStorage.setItem("gameStats", JSON.stringify(gameStats));
}

function getMedals() {
  return achievementDefinitions
    .filter(achievement => unlockedAchievements.includes(achievement.id))
    .reduce((total, achievement) => total + achievement.medals, 0);
}

function getLifetimeMedals() {
  if (lifetimeMedals === null) {
    lifetimeMedals = getMedals();
    localStorage.setItem("lifetimeMedals", String(lifetimeMedals));
  }
  return lifetimeMedals;
}

function addLifetimeMedals(amount) {
  lifetimeMedals = getLifetimeMedals() + amount;
  localStorage.setItem("lifetimeMedals", String(lifetimeMedals));
  renderAchievements();
  checkSpecialUnlocks();
}

function getMaxMedals() {
  return achievementDefinitions.reduce((total, achievement) => total + achievement.medals, 0);
}

function getSpecialIconDefinitions() {
  const countableTeenies = teenyDefinitions.filter(teeny => !teeny.chosen && teeny.id !== "35");
  return [
    {
      id: "medal-chest",
      name: "Golden Chest",
      image: "assets/chest-gold-svgrepo-com.svg",
      requirement: () => `Earn ${formatNumber(getMaxMedals() * 2)} total medals (${formatNumber(getLifetimeMedals())}/${formatNumber(getMaxMedals() * 2)}).`,
      unlockedWhen: () => getLifetimeMedals() >= getMaxMedals() * 2,
      effectDescription: "A chest can be opened once every hour.",
      cooldown: 60 * 60 * 1000
    },
    {
      id: "coin-factory",
      name: "Coin Factory",
      image: "assets/energy-factory-illustration-8-svgrepo-com.svg",
      requirement: () => `Unlock 3 of The Chosen Teenies (${teenyDefinitions.filter(teeny => teeny.chosen && teenyUnlocked.includes(teeny.id)).length}/3).`,
      unlockedWhen: () => teenyDefinitions.filter(teeny => teeny.chosen && teenyUnlocked.includes(teeny.id)).length >= 3,
      effectDescription: "Each click gives coins equal to the current value of a normal icon click.",
      autoClickable: true
    },
    {
      id: "medal-hat",
      name: "Cowboy Hat",
      image: "assets/hat-cowboy-hobbies-6-svgrepo-com.svg",
      requirement: () => {
        const teeniesClicked500Times = countableTeenies.filter(teeny =>
          (Number(gameStats.teenyClickCounts[teeny.id]) || 0) >= 500
        ).length;
        return `Click all ${countableTeenies.length} regular Teenies 500 times, excluding Backteeny and The Chosen Teenies (${teeniesClicked500Times}/${countableTeenies.length}).`;
      },
      unlockedWhen: () => countableTeenies
        .every(teeny => (Number(gameStats.teenyClickCounts[teeny.id]) || 0) >= 500),
      effectDescription: "Grants 2-10 medals once every two hours.",
      cooldown: 2 * 60 * 60 * 1000
    },
    {
      id: "spellbook",
      name: "Spellbook",
      image: "assets/spellbook-magic-svgrepo-com.svg",
      requirement: () => `Reach 10,000,000 on the counter (${formatNumber(highestCount)}/10,000,000).`,
      unlockedWhen: () => highestCount >= 10000000,
      effectDescription: "Each click gives ten times the current value of a normal icon click.",
      autoClickable: true
    },
    {
      id: "citadel",
      name: "Citadel",
      image: "assets/building-house-landmark-svgrepo-com.svg",
      requirement: () => `Reach 30,000,000 on the counter (${formatNumber(beginAgainRunHighestCount)}/30,000,000).`,
      unlockedWhen: () => beginAgainCount > 0 && beginAgainRunHighestCount >= 30000000,
      effectDescription: "Unlocks the Citadel theme.",
      themeName: "citadel"
    },
    {
      id: "torrent",
      name: "Torrent",
      image: "assets/cascade-liquid-moisture-svgrepo-com.svg",
      requirement: () => `Reach 50,000,000 on the counter (${formatNumber(beginAgainRunHighestCount)}/50,000,000).`,
      unlockedWhen: () => beginAgainCount > 0 && beginAgainRunHighestCount >= 50000000,
      effectDescription: "Unlocks the Torrent theme.",
      themeName: "torrent"
    },
    {
      id: "origami",
      name: "Origami",
      image: "assets/fox-origami-paper-svgrepo-com.svg",
      requirement: () => `Reach 100,000,000 on the counter (${formatNumber(beginAgainRunHighestCount)}/100,000,000).`,
      unlockedWhen: () => beginAgainCount > 0 && beginAgainRunHighestCount >= 100000000,
      effectDescription: "Unlocks the Origami theme.",
      themeName: "origami"
    }
  ];
}

function checkSpecialUnlocks() {
  const newlyUnlocked = [];
  let unlocksChanged = false;
  let themesChanged = false;
  const icons = getSpecialIconDefinitions();
  // Ecs (teeny 36) keeps all icons including special ones, so don't remove them.
  const ecsActive = (typeof teenyUnlocked !== "undefined" && teenyUnlocked.includes("36")) || PLAYTESTING;
  specialIconsUnlocked = specialIconsUnlocked.filter(function(id) {
    const icon = icons.find(candidate => candidate.id === id);
    if (["coin-factory", "medal-hat"].includes(id) && icon && !icon.unlockedWhen() && !ecsActive) {
      unlocksChanged = true;
      return false;
    }
    return true;
  });
  icons.forEach(function(icon) {
    if (specialIconsUnlocked.includes(icon.id) || !icon.unlockedWhen()) {
      return;
    }
    specialIconsUnlocked.push(icon.id);
    newlyUnlocked.push(icon);
    if (icon.themeName && !specialThemeUnlocks.includes(icon.themeName)) {
      specialThemeUnlocks.push(icon.themeName);
      themesChanged = true;
    }
  });
  if (newlyUnlocked.length > 0 || unlocksChanged) {
    localStorage.setItem("specialIconsUnlocked", JSON.stringify(specialIconsUnlocked));
  }
  if (themesChanged) {
    localStorage.setItem("specialThemeUnlocks", JSON.stringify(specialThemeUnlocks));
    updateThemeOptions();
  }
  if (newlyUnlocked.length > 0 || unlocksChanged) {
    renderSpecialIcons();
  }
}

function getMedalThreshold(index) {
  return Math.ceil(getMaxMedals() * (index + 1) / medalImages.length);
}

function isMedalUnlocked(index) {
  return getMedals() >= getMedalThreshold(index);
}

function checkMagicUnlock() {
  // Wa-a already starts every run with the bazaar unlocked, so the magic key
  // that completing every achievement would award is no longer needed.
  if (isChosenTeenyUnlocked(waATeenyId)) {
    return;
  }
  if (magicUnlocked || getMedals() < getMaxMedals()) {
    return;
  }

  magicUnlocked = true;
  magicKeys += 1;
  localStorage.setItem("magicUnlocked", "true");
  localStorage.setItem("magicKeys", magicKeys);
  renderShop();
  renderBazaar();
  showNotification([
    "You earned a magic key.",
    "New items appeared in the shop and the bazaar."
  ]);
}

function renderMedals() {
  medalElements.forEach(function(medal, index) {
    const unlockedMedal = isMedalUnlocked(index);
    medal.classList.toggle("medal-locked", !unlockedMedal);
    medal.setAttribute("aria-label", `Medal ${index + 1}${unlockedMedal ? "" : " (locked)"}`);
  });
}

function buildMedals() {
  // Clear any existing medals so repeated calls (e.g. fast reset) don't duplicate them.
  medalsContainer.innerHTML = "";
  medalElements.length = 0;
  medalImages.forEach(function(src, index) {
    const medal = document.createElement("img");
    medal.src = src;
    medal.className = "icon medal";
    medal.alt = `Medal ${index + 1}`;
    medal.addEventListener("click", function(event) {
      medal.classList.remove("icon-clicked");
      void medal.offsetWidth;
      medal.classList.add("icon-clicked");
      if (!isMedalUnlocked(index) || !event.isTrusted) {
        return;
      }
      gameStats.medalClicks[index] += getBitClickMultiplier();
      saveStats();
      checkAchievements();
      updateTeenyProgress();
    });
    medalsContainer.appendChild(medal);
    medalElements.push(medal);
  });
  renderMedals();
}

function isUpgradeTrackMaxed(trackId) {
  const levels = advancedUpgradeTracks[trackId].levels;
  return upgrades[trackId] >= levels[levels.length - 1].value;
}

function getMaxedShopUpgradeCount() {
  return [
    isUpgradeTrackMaxed("startAt"),
    isUpgradeTrackMaxed("startIncrease"),
    isUpgradeTrackMaxed("startAutoCps"),
    isUpgradeTrackMaxed("doubleChance"),
    isUpgradeTrackMaxed("iconBonus"),
    isUpgradeTrackMaxed("countBoost"),
    isUpgradeTrackMaxed("coinBoost")
  ].filter(Boolean).length;
}

function getMaxedBazaarUpgradeCount() {
  return [
    upgrades.improvedGraphics,
    upgrades.keepIcons,
    isUpgradeTrackMaxed("iconMultiplier"),
    isUpgradeTrackMaxed("clickMultiplier"),
    isUpgradeTrackMaxed("coinMultiplier"),
    isUpgradeTrackMaxed("shardBonus")
  ].filter(Boolean).length;
}

function getUnlockedThemeCount() {
  return baseThemes.filter(isThemeUnlocked).length;
}

function renderAchievements() {
  const medalsText = formatNumber(getLifetimeMedals());
  if (achievementsMedalCounter) {
    achievementsMedalCounter.textContent = medalsText;
  }
  updateCounterDisplays();
  if (watcherUIApplied) {
    return;
  }

  if (!achievementRows) {
    achievementRows = achievementDefinitions.map(function(achievement) {
      const item = document.createElement("div");
      item.className = "achievement";

      const name = document.createElement("p");
      name.className = "achievement-name";
      name.textContent = achievement.name;

      const progress = document.createElement("span");
      progress.className = "achievement-progress";

      const medal = document.createElement("span");
      medal.className = "achievement-medal";
      medal.textContent = `+${achievement.medals} medal${achievement.medals === 1 ? "" : "s"}`;

      item.append(name, progress, medal);
      achievementsList.appendChild(item);
      return { achievement, item, progress };
    });
  }

  achievementRows.forEach(function(row) {
    const complete = unlockedAchievements.includes(row.achievement.id);
    const current = Math.min(row.achievement.progress(), row.achievement.target);
    row.item.hidden = !isAchievementVisible(row.achievement);
    row.item.classList.toggle("achievement-complete", complete);
    row.progress.textContent = complete ? "Unlocked" : `${current} / ${row.achievement.target}`;
  });
}

function isAchievementVisible(achievement) {
  return !achievement.visible || achievement.visible();
}

function updateAchievementStats() {
  const themeCount = getUnlockedThemeCount();
  const iconsFound = beginAgainCount === 0
    ? originalIconIds.filter(id => unlocked.includes(id)).length
    : originalIconIds.filter(id => Number(id) <= highestCount).length;
  let changed = false;
  if (iconsFound > gameStats.maxIconsFound) {
    gameStats.maxIconsFound = iconsFound;
    changed = true;
  }
  if (themeCount > gameStats.maxThemes) {
    gameStats.maxThemes = themeCount;
    changed = true;
  }
  if (changed) {
    saveStats();
  }
}

function updateAllAchievementsFlag() {
  const complete = achievementDefinitions.every(achievement => unlockedAchievements.includes(achievement.id));
  if (complete) {
    allAchievementsUnlocked = true;
  }
  const stored = String(allAchievementsUnlocked);
  if (localStorage.getItem("allAchievementsUnlocked") !== stored) {
    localStorage.setItem("allAchievementsUnlocked", stored);
  }
}

function grantAllAchievements() {
  const missing = achievementDefinitions.filter(achievement => !unlockedAchievements.includes(achievement.id));
  if (missing.length === 0) {
    return;
  }
  missing.forEach(achievement => unlockedAchievements.push(achievement.id));
  localStorage.setItem("achievements", JSON.stringify(unlockedAchievements));
  addLifetimeMedals(missing.reduce((total, achievement) => total + achievement.medals, 0));
  showNotification([`Cheat: unlocked ${missing.length} achievement${missing.length === 1 ? "" : "s"}.`]);
  renderMedals();
  if (!achievementsPanel.hidden) {
    renderAchievements();
  }
}

function checkAchievements() {
  updateAchievementStats();

  // Reading the key on every check makes it possible to flip the cheat from
  // the inspector without reloading the page.
  if (localStorage.getItem("allAchievementsUnlocked") === "true") {
    allAchievementsUnlocked = true;
  }

  if (allAchievementsUnlocked) {
    shopUnlocked = true;
    localStorage.setItem("shopUnlocked", "true");
    grantAllAchievements();
  }

  if (shopUnlocked) {
    const newlyUnlocked = achievementDefinitions.filter(function(achievement) {
      return !unlockedAchievements.includes(achievement.id)
        && achievement.progress() >= achievement.target;
    });

    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach(achievement => unlockedAchievements.push(achievement.id));
      localStorage.setItem("achievements", JSON.stringify(unlockedAchievements));
      const medalsEarned = newlyUnlocked.reduce((total, achievement) => total + achievement.medals, 0);
      addLifetimeMedals(medalsEarned);
      showNotification([
        newlyUnlocked.length === 1
          ? `Achievement unlocked: ${newlyUnlocked[0].name} (+${medalsEarned} medal${medalsEarned === 1 ? "" : "s"}).`
          : `Unlocked ${newlyUnlocked.length} achievements (+${medalsEarned} medals).`
      ]);
      renderMedals();
    }

    if (newlyUnlocked.length > 0 || !achievementsPanel.hidden) {
      renderAchievements();
    }
  }

  checkMagicUnlock();
  updateAllAchievementsFlag();
}

function renderShop() {
  shopUpgrades.innerHTML = "";
  const nextStartAt = startingCounts.find(value => value > upgrades.startAt);
  const startAtPriceIndex = nextStartAt === undefined ? -1 : startingCounts.indexOf(nextStartAt);
  const nextStartIncrease = startIncreaseValues.find(value => value > upgrades.startIncrease);
  const startIncreasePriceIndex = nextStartIncrease === undefined ? -1 : startIncreaseValues.indexOf(nextStartIncrease);
  const nextStartAutoCps = startAutoCpsValues.find(value => value > upgrades.startAutoCps);
  const nextDoubleChance = doubleChanceValues.find(value => value > upgrades.doubleChance);
  const nextIconBonus = upgrades.iconBonus < maxIconBonus ? upgrades.iconBonus + 1 : undefined;
  const startAtOffer = getUpgradeOfferData(
    "startAt",
    nextStartAt,
    nextStartAt === undefined ? null : getScaledCoinPrice(startAtPriceIndex, startingCounts.length - 1)
  );
  const startIncreaseOffer = getUpgradeOfferData(
    "startIncrease",
    nextStartIncrease,
    nextStartIncrease === undefined ? null : getScaledCoinPrice(startIncreasePriceIndex, startIncreaseValues.length - 1)
  );
  const autoStartOffer = getUpgradeOfferData(
    "startAutoCps",
    nextStartAutoCps,
    nextStartAutoCps === undefined
      ? null
      : getScaledCoinPrice(startAutoCpsValues.indexOf(nextStartAutoCps), startAutoCpsValues.length - 1)
  );
  const doubleChanceOffer = getUpgradeOfferData(
    "doubleChance",
    nextDoubleChance,
    nextDoubleChance === undefined ? null : doubleChancePrices[doubleChanceValues.indexOf(nextDoubleChance)]
  );
  const iconBonusOffer = getUpgradeOfferData(
    "iconBonus",
    nextIconBonus,
    nextIconBonus === undefined ? null : getScaledCoinPrice(nextIconBonus - 1, maxIconBonus - 1)
  );

  addShopOffer(
    advancedUpgradeTracks.startAt.name,
    advancedUpgradeTracks.startAt.formatValue(startAtOffer.value),
    startAtOffer.price,
    function() { upgrades.startAt = startAtOffer.value; },
    "c",
    startAtOffer.status
  );
  addShopOffer(
    advancedUpgradeTracks.startIncrease.name,
    advancedUpgradeTracks.startIncrease.formatValue(startIncreaseOffer.value),
    startIncreaseOffer.price,
    function() { upgrades.startIncrease = startIncreaseOffer.value; },
    "c",
    startIncreaseOffer.status
  );
  addShopOffer(
    advancedUpgradeTracks.startAutoCps.name,
    advancedUpgradeTracks.startAutoCps.formatValue(autoStartOffer.value),
    autoStartOffer.price,
    function() { upgrades.startAutoCps = autoStartOffer.value; },
    "c",
    autoStartOffer.status
  );
  addShopOffer(
    advancedUpgradeTracks.doubleChance.name,
    advancedUpgradeTracks.doubleChance.formatValue(doubleChanceOffer.value),
    doubleChanceOffer.price,
    function() { upgrades.doubleChance = doubleChanceOffer.value; },
    "c",
    doubleChanceOffer.status
  );
  addShopOffer(
    advancedUpgradeTracks.iconBonus.name,
    advancedUpgradeTracks.iconBonus.formatValue(iconBonusOffer.value),
    iconBonusOffer.price,
    function() { upgrades.iconBonus = iconBonusOffer.value; },
    "c",
    iconBonusOffer.status
  );
  addNewUpgradeOffer("countBoost", shopUpgrades);
  addNewUpgradeOffer("coinBoost", shopUpgrades);

  if (areCoinUpgradesMaxed()) {
    const exchangeOffer = addShopOffer(
      "Shard exchange",
      `${1 + upgrades.shardBonus} shard${1 + upgrades.shardBonus === 1 ? "" : "s"}`,
      4,
      function() { shards += 1 + upgrades.shardBonus; },
      "c",
      "",
      function() {
        if (localStorage.getItem("shardPurchaseNotificationShown") === "true") {
          return null;
        }
        localStorage.setItem("shardPurchaseNotificationShown", "true");
        return "Bought a shard.";
      }
    );
    if (teenyUnlocked.includes(autoShardExchangeTeenyId)) {
      const autoExchangeButton = document.createElement("button");
      autoExchangeButton.type = "button";
      autoExchangeButton.className = "shop-buy-button auto-shard-exchange-toggle";
      autoExchangeButton.textContent = `Auto: ${autoShardExchangeEnabled ? "on" : "off"}`;
      autoExchangeButton.setAttribute("aria-label", `Automatically exchange coins for shards: ${autoShardExchangeEnabled ? "on" : "off"}`);
      autoExchangeButton.setAttribute("aria-pressed", String(autoShardExchangeEnabled));
      autoExchangeButton.addEventListener("click", function() {
        autoShardExchangeEnabled = !autoShardExchangeEnabled;
        localStorage.setItem("autoShardExchangeEnabled", String(autoShardExchangeEnabled));
        if (autoShardExchangeEnabled) {
          convertCoinsToShards();
        }
        updateEconomyUI();
        renderShop();
      });
      exchangeOffer.appendChild(autoExchangeButton);
    }

    if (!bazaarUnlocked) {
      addShopOffer(
        "Unlock Bazaar",
        "10 shards",
        10,
        function() {
          bazaarUnlocked = true;
          localStorage.setItem("bazaarUnlocked", "true");
        },
        "s",
        "",
        "Bazaar unlocked."
      );
    }
  }

  if (magicUnlocked && !teeniesUnlocked && !magicKeyShopBought) {
    addShopOffer(
      "Magic key",
      "",
      1000,
      function() {
        magicKeys += 1;
        magicKeyShopBought = true;
        localStorage.setItem("magicKeyShopBought", "true");
      },
      "c",
      "",
      "Bought a magic key."
    );
  }
  updateIconsVisibility();
}

function getAdvancedUpgradeProgress(trackId) {
  const track = advancedUpgradeTracks[trackId];
  const next = track.levels.find(level => level.value > upgrades[trackId]);
  if (!next) {
    return { available: null, locked: null };
  }
  return teenyUnlocked.includes(next.teenyId)
    ? { available: next, locked: null }
    : { available: null, locked: next };
}

function getUpgradeOfferData(trackId, nextBaseValue, nextBasePrice) {
  if (nextBaseValue !== undefined) {
    return {
      value: nextBaseValue,
      price: getDiscountedUpgradePrice(nextBasePrice),
      status: ""
    };
  }

  const progress = getAdvancedUpgradeProgress(trackId);
  if (progress.available) {
    return {
      value: progress.available.value,
      price: getDiscountedUpgradePrice(progress.available.price),
      status: `Level ${advancedUpgradeTracks[trackId].levels.indexOf(progress.available) + 1}/${advancedUpgradeTracks[trackId].levels.length}`
    };
  }

  return {
    value: upgrades[trackId],
    price: null,
    status: progress.locked ? "" : "max"
  };
}

function addNewUpgradeOffer(trackId, target) {
  const track = advancedUpgradeTracks[trackId];
  const progress = getAdvancedUpgradeProgress(trackId);
  if (!progress.available && upgrades[trackId] === 0) {
    return;
  }

  const value = progress.available ? progress.available.value : upgrades[trackId];
  const status = progress.available
    ? `Level ${track.levels.indexOf(progress.available) + 1}/${track.levels.length}`
    : progress.locked ? "" : "max";
  addShopOffer(
    track.name,
    track.formatValue(value),
    progress.available ? getDiscountedUpgradePrice(progress.available.price) : null,
    progress.available ? function() { upgrades[trackId] = value; } : null,
    track.currency,
    status,
    progress.available ? `${track.name} upgraded to ${track.formatValue(value)}.` : "",
    target
  );
}

function areCoinUpgradesMaxed() {
  return upgrades.startAt >= maxStartAt
    && upgrades.startIncrease >= maxStartIncrease
    && upgrades.startAutoCps >= maxStartAutoCps
    && upgrades.doubleChance >= 99
    && upgrades.iconBonus >= maxIconBonus;
}

function areShardFeaturesVisible() {
  return areCoinUpgradesMaxed() || shards > 0 || bazaarUnlocked;
}

function addShopOffer(name, value, price, purchase, currency = "c", status = "", notificationMessage = "", target = shopUpgrades, buttonLabel = "") {
  const offer = document.createElement("div");
  offer.className = "shop-upgrade";

  const description = document.createElement("p");
  description.textContent = value ? `${name}: ${value}${status ? ` (${status})` : ""}` : name;
  offer.appendChild(description);

  if (price !== null) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shop-buy-button";
    button.textContent = buttonLabel || `Buy (${formatNumber(price)}${currency})`;
    button.disabled = getCurrencyBalance(currency) < price;
    button.addEventListener("click", function() {
      if (getCurrencyBalance(currency) < price) {
        return;
      }
      if (currency === "s") {
        shards -= price;
      } else if (currency === "k") {
        magicKeys -= price;
      } else {
        coins -= price;
      }
      purchase();
      localStorage.setItem("coins", coins);
      localStorage.setItem("shards", shards);
      localStorage.setItem("magicKeys", magicKeys);
      if (target === bazaarUpgrades) {
        gameStats.bazaarPurchases += 1;
      } else {
        gameStats.shopPurchases += 1;
      }
      saveStats();
      saveUpgrades();
      updateEconomyUI();
      updateAutoButton();
      updateIncreaseButton();
      if (autoEnabled) {
        startAutoClicking();
      }
      renderShop();
      renderBazaar();
      const purchaseNotification = typeof notificationMessage === "function"
        ? notificationMessage()
        : notificationMessage;
      if (purchaseNotification !== null) {
        showNotification([purchaseNotification || `Upgrade purchased: ${name} ${value}.`]);
      }
    });
    offer.appendChild(button);
  }
  target.appendChild(offer);
  return offer;
}

function getCurrencyBalance(currency) {
  if (currency === "s") {
    return shards;
  }
  if (currency === "k") {
    return magicKeys;
  }
  return coins;
}

function renderBazaar() {
  bazaarUpgrades.innerHTML = "";
  if (!bazaarUnlocked) {
    updateIconsVisibility();
    return;
  }

  if (upgrades.improvedGraphics) {
    addShopOffer("Improved graphics", "owned", null, null, "s", "", "", bazaarUpgrades);
  } else {
    addShopOffer(
      "Improved graphics",
      "",
      getDiscountedUpgradePrice(1),
      function() {
        upgrades.improvedGraphics = true;
        document.body.classList.add("improved-graphics");
      },
      "s",
      "",
      "Improved graphics unlocked.",
      bazaarUpgrades
    );
  }

  if (upgrades.keepIcons) {
    addShopOffer("Keep all icons", "owned", null, null, "s", "", "", bazaarUpgrades);
  } else {
    addShopOffer(
      "Keep all icons on prestige",
      "",
      getDiscountedUpgradePrice(2),
      function() { upgrades.keepIcons = true; },
      "s",
      "",
      "All icons will now be kept on prestige.",
      bazaarUpgrades
    );
  }

  const nextIconMultiplier = iconMultiplierValues.find(value => value > upgrades.iconMultiplier);
  const nextClickMultiplier = clickMultiplierValues.find(value => value > upgrades.clickMultiplier);
  const nextCoinMultiplier = coinMultiplierValues.find(value => value > upgrades.coinMultiplier);
  const iconMultiplierOffer = getUpgradeOfferData(
    "iconMultiplier",
    nextIconMultiplier,
    nextIconMultiplier === undefined
      ? null
      : getShardPrice(iconMultiplierValues.indexOf(nextIconMultiplier), iconMultiplierValues.length - 1)
  );
  const clickMultiplierOffer = getUpgradeOfferData(
    "clickMultiplier",
    nextClickMultiplier,
    nextClickMultiplier === undefined
      ? null
      : getShardPrice(clickMultiplierValues.indexOf(nextClickMultiplier), clickMultiplierValues.length - 1)
  );
  const coinMultiplierOffer = getUpgradeOfferData(
    "coinMultiplier",
    nextCoinMultiplier,
    nextCoinMultiplier === undefined
      ? null
      : getShardPrice(coinMultiplierValues.indexOf(nextCoinMultiplier), coinMultiplierValues.length - 1)
  );

  addShopOffer(
    advancedUpgradeTracks.iconMultiplier.name,
    advancedUpgradeTracks.iconMultiplier.formatValue(iconMultiplierOffer.value),
    iconMultiplierOffer.price,
    function() { upgrades.iconMultiplier = iconMultiplierOffer.value; },
    "s",
    iconMultiplierOffer.status,
    iconMultiplierOffer.price !== null
      ? `Icon points multiplied to ${advancedUpgradeTracks.iconMultiplier.formatValue(iconMultiplierOffer.value)}.`
      : "",
    bazaarUpgrades
  );
  addShopOffer(
    advancedUpgradeTracks.clickMultiplier.name,
    advancedUpgradeTracks.clickMultiplier.formatValue(clickMultiplierOffer.value),
    clickMultiplierOffer.price,
    function() { upgrades.clickMultiplier = clickMultiplierOffer.value; },
    "s",
    clickMultiplierOffer.status,
    clickMultiplierOffer.price !== null
      ? `Click points multiplied to ${advancedUpgradeTracks.clickMultiplier.formatValue(clickMultiplierOffer.value)}.`
      : "",
    bazaarUpgrades
  );
  addShopOffer(
    advancedUpgradeTracks.coinMultiplier.name,
    advancedUpgradeTracks.coinMultiplier.formatValue(coinMultiplierOffer.value),
    coinMultiplierOffer.price,
    function() { upgrades.coinMultiplier = coinMultiplierOffer.value; },
    "s",
    coinMultiplierOffer.status,
    coinMultiplierOffer.price !== null
      ? `Coin gain multiplied to ${advancedUpgradeTracks.coinMultiplier.formatValue(coinMultiplierOffer.value)}.`
      : "",
    bazaarUpgrades
  );
  addNewUpgradeOffer("shardBonus", bazaarUpgrades);

  if (magicUnlocked) {
    if (!teeniesUnlocked && !magicKeyBazaarBought) {
      addShopOffer(
        "Magic key",
        "",
        200,
        function() {
          magicKeys += 1;
          magicKeyBazaarBought = true;
          localStorage.setItem("magicKeyBazaarBought", "true");
        },
        "s",
        "",
        "Bought a magic key.",
        bazaarUpgrades
      );
    }

    if (teeniesUnlocked) {
      addShopOffer("Teenies", "owned", null, null, "s", "", "", bazaarUpgrades);
    } else {
      addShopOffer(
        "Teenies",
        "locked",
        3,
        function() {
          const tinyWasUnlocked = teenyUnlocked.includes("1");
          teeniesUnlocked = true;
          teenyPageUnlocked = true;
          localStorage.setItem("teeniesUnlocked", "true");
          localStorage.setItem("teenyPageUnlocked", "true");
          captureTeenyProgressBaseline();
          ensureTeenyView();
          if (!tinyWasUnlocked) {
            queueTeenyChest(teenyDefinitions.find(teeny => teeny.id === "1"));
          }
        },
        "k",
        "",
        "Teenies unlocked.\nUse the new icon next to your first icon to view them.",
        bazaarUpgrades,
        `magic keys (${magicKeys}/3)`
      );
    }
  }
  updateIconsVisibility();
}

function getAutoClicksPerSecond(atCount = highestCount) {
  const milestonesReached = autoMilestones.filter(milestone =>
    atCount >= milestone.threshold || iconEffectMilestones.auto.includes(milestone.threshold)
  );
  const milestoneRate = milestonesReached.length > 0 ? milestonesReached[milestonesReached.length - 1].clicksPerSecond : 0.5;
  return Math.max(upgrades.startAutoCps, milestoneRate) + getTeenyEffect("auto");
}

function startAutoClicking() {
  if (!autoUnlocked || !autoEnabled) {
    return;
  }

  const interval = 1000 / getAutoClicksPerSecond();
  if (autoTimer !== null && autoTimerInterval === interval) {
    return;
  }
  stopAutoClicking();
  autoTimerInterval = interval;
  autoTimer = setInterval(function() {
    if (pendingTeenyChests.length > 0) {
      return;
    }
    const icons = unlocks.querySelectorAll(
      ".unlock-item > .icon[data-id].icon-clickable, .special-icon[data-auto-clickable='true']"
    );
    if (icons.length > 0) {
      icons[Math.floor(Math.random() * icons.length)].click();
    }
  }, interval);
}

function stopAutoClicking() {
  clearInterval(autoTimer);
  autoTimer = null;
  autoTimerInterval = null;
}

function enableIconClicks() {
  if (highestCount < 5000 && beginAgainCount === 0) {
    return;
  }

  unlocks.querySelectorAll(".unlock-item > .icon[data-id]:not(.icon-clickable)").forEach(function(icon) {
    icon.classList.add("icon-clickable");
    icon.addEventListener("click", function(event) {
      const iconId = icon.dataset.id;
      const clickMultiplier = event.isTrusted ? getBitClickMultiplier() : 1;
      if (event.isTrusted && iconId) {
        gameStats.iconClickCounts[iconId] = getIconClickCount(iconId) + clickMultiplier;
        if (!gameStats.iconClicks.includes(iconId)) {
          gameStats.iconClicks.push(iconId);
        }
        saveStats();
      }
      addToCount(getIconClickYield() * clickMultiplier);
      icon.classList.remove("icon-clicked");
      void icon.offsetWidth;
      icon.classList.add("icon-clicked");
    });
  });
}

function getIconClickYield() {
  const points = Math.round((1 + upgrades.iconBonus) * upgrades.iconMultiplier);
  const doubleChance = Math.min(100, upgrades.doubleChance + getTeenyEffect("double"));
  const tripleChance = Math.max(0, upgrades.doubleChance - 100);
  const roll = Math.random() * 100;
  const multiplier = roll < tripleChance ? 3 : roll < doubleChance ? 2 : 1;
  return points * multiplier;
}

function updateIncreaseButton() {
  // Bit doubles clicks behind the scenes; the label keeps showing the base amount.
  const increaseAmount = Math.round(getClickPoints() * getCountMultiplier());
  increaseButton.textContent = increaseAmount === 1 ? "Increase" : `Increase +${increaseAmount}`;
}

function getIncreaseAmount(atCount = highestCount) {
  return runStartIncrease + clickMilestones.filter(threshold =>
    atCount >= threshold || iconEffectMilestones.click.includes(threshold)
  ).length;
}

function getClickPoints(atCount = highestCount) {
  return Math.round(getIncreaseAmount(atCount) * upgrades.clickMultiplier);
}

function getCountMultiplier() {
  return 1 + upgrades.countBoost / 100;
}

function updateThemeOptions() {
  let themesChanged = false;
  themes.forEach(function(theme) {
    if (!isThemeUnlocked(theme)) {
      return;
    }
    if (!unlockedThemeNames.includes(theme.name)) {
      unlockedThemeNames.push(theme.name);
      themesChanged = true;
    }
    if (!themeOptions.querySelector(`[data-theme="${theme.name}"]`)) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `theme-circle theme-circle-${theme.name}`;
      button.setAttribute("aria-label", `${theme.label || theme.name} color theme`);
      button.setAttribute("aria-pressed", "false");
      button.dataset.theme = theme.name;
      button.addEventListener("click", function() {
        selectTheme(theme.name);
      });
      const rowClass = theme.teenyId ? "theme-row-dark" : "theme-row-base";
      let row = themeOptions.querySelector(`.${rowClass}`);
      if (!row) {
        row = document.createElement("div");
        row.className = `theme-row ${rowClass}`;
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", theme.teenyId ? "Dark themes" : "Original themes");
        themeOptions.appendChild(row);
      }
      row.appendChild(button);
    }
  });
  if (themesChanged) {
    localStorage.setItem("unlockedThemeNames", JSON.stringify(unlockedThemeNames));
  }
}

function isThemeUnlocked(theme) {
  if (unlockedThemeNames.includes(theme.name)) {
    return true;
  }
  if (theme.special) {
    return specialThemeUnlocks.includes(theme.name);
  }
  if (theme.teenyId) {
    return teenyUnlocked.includes(theme.teenyId);
  }
  return highestCount >= theme.threshold
    || unlocked.includes(String(theme.threshold));
}

function selectTheme(themeName) {
  selectedTheme = selectedTheme === themeName ? null : themeName;
  if (selectedTheme) {
    localStorage.setItem("selectedTheme", selectedTheme);
  } else {
    localStorage.removeItem("selectedTheme");
  }
  applyTheme();
}

function applyTheme() {
  themes.forEach(theme => document.body.classList.remove(`theme-${theme.name}`));
  if (selectedTheme) {
    document.body.classList.add(`theme-${selectedTheme}`);
  }

  themeOptions.querySelectorAll(".theme-circle").forEach(function(button) {
    button.setAttribute("aria-pressed", String(button.dataset.theme === selectedTheme));
  });
}

function showUnlock(id) {
  const unlock = unlockDetails[id];

  unlocks.insertAdjacentHTML("beforeend", `
    <div class="unlock-item">
      <img src="${unlock.image}" class="icon" alt="${unlock.description}" data-id="${id}">
      <span class="unlock-tooltip encode-sans-semi-expanded-regular" style="white-space: pre-line;">${unlock.description}</span>
    </div>
  `);
  const item = unlocks.lastElementChild;
  const tooltip = item.querySelector(".unlock-tooltip");

  item.addEventListener("mousemove", function(event) {
    tooltip.style.left = `${event.clientX}px`;
    tooltip.style.top = `${event.clientY}px`;
  });
}

function formatTimeRemaining(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [
    ...(hours ? [`${hours}h`] : []),
    ...(minutes || hours ? [`${minutes}m`] : []),
    `${seconds}s`
  ].join(" ");
}

function getSpecialIconCooldownRemaining(icon) {
  return icon.cooldown
    ? Math.max(0, (Number(specialIconCooldowns[icon.id]) || 0) - Date.now())
    : 0;
}

function getSpecialIconTooltip(icon) {
  const unlockedIcon = specialIconsUnlocked.includes(icon.id);
  const lines = [unlockedIcon ? icon.effectDescription || "Unlocked." : icon.requirement()];
  if (unlockedIcon && icon.cooldown) {
    const remaining = getSpecialIconCooldownRemaining(icon);
    lines.push(remaining > 0 ? `Ready in ${formatTimeRemaining(remaining)}.` : "Ready now.");
  }
  return lines.join("\n");
}

function updateSpecialIconTooltips() {
  const container = document.getElementById("special-icons");
  if (!container) {
    return;
  }
  container.querySelectorAll(".special-icon").forEach(function(button) {
    const icon = getSpecialIconDefinitions().find(candidate => candidate.id === button.dataset.specialId);
    if (icon) {
      button.querySelector(".unlock-tooltip").textContent = getSpecialIconTooltip(icon);
    }
  });
}

function renderSpecialIcons() {
  const container = document.getElementById("special-icons");
  if (!container) {
    return;
  }
  container.hidden = beginAgainCount === 0;
  container.innerHTML = "";
  if (container.hidden) {
    return;
  }

  getSpecialIconDefinitions().forEach(function(icon) {
    const isUnlocked = specialIconsUnlocked.includes(icon.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `special-icon${isUnlocked ? " unlocked" : " locked"}`;
    button.dataset.specialId = icon.id;
    button.setAttribute("aria-label", `${isUnlocked ? "Unlocked" : "Locked"} special icon: ${icon.name}`);
    if (isUnlocked && icon.autoClickable) {
      button.dataset.autoClickable = "true";
    }

    if (isUnlocked) {
      const image = document.createElement("img");
      image.className = "icon";
      image.src = icon.image;
      image.alt = "";
      button.appendChild(image);
    } else {
      const question = document.createElement("span");
      question.className = "special-icon-question";
      question.textContent = "?";
      button.appendChild(question);
    }

    const tooltip = document.createElement("span");
    tooltip.className = "unlock-tooltip encode-sans-semi-expanded-regular";
    tooltip.style.whiteSpace = "pre-line";
    tooltip.textContent = getSpecialIconTooltip(icon);
    button.appendChild(tooltip);
    button.addEventListener("mousemove", function(event) {
      const margin = 12;
      tooltip.textContent = getSpecialIconTooltip(icon);
      const maxLeft = window.innerWidth - tooltip.offsetWidth - margin * 2;
      const maxTop = window.innerHeight - tooltip.offsetHeight - margin * 2;
      tooltip.style.left = `${Math.max(margin, Math.min(event.clientX, maxLeft))}px`;
      tooltip.style.top = `${Math.max(margin, Math.min(event.clientY, maxTop))}px`;
    });
    button.addEventListener("click", function(event) {
      const content = button.querySelector("img, .special-icon-question");
      if (content) {
        content.classList.remove("icon-clicked");
        void content.offsetWidth;
        content.classList.add("icon-clicked");
      }
      if (specialIconsUnlocked.includes(icon.id)) {
        handleSpecialIconClick(icon, event);
      }
    });
    container.appendChild(button);
  });
}

function setSpecialIconCooldown(icon) {
  specialIconCooldowns[icon.id] = Date.now() + icon.cooldown;
  localStorage.setItem("specialIconCooldowns", JSON.stringify(specialIconCooldowns));
  updateSpecialIconTooltips();
}

function handleSpecialIconClick(icon, event) {
  if (!specialIconsUnlocked.includes(icon.id)) {
    return;
  }
  const cooldownRemaining = getSpecialIconCooldownRemaining(icon);
  if (cooldownRemaining > 0) {
    return;
  }
  const clickMultiplier = event && event.isTrusted ? getBitClickMultiplier() : 1;

  if (icon.id === "medal-chest") {
    setSpecialIconCooldown(icon);
    pendingTeenyChests.push({ teenyId: "36", title: "Chosen Chest", status: "closed" });
    savePendingTeenyChests();
    renderTeenyChest();
  } else if (icon.id === "coin-factory") {
    const coinsEarned = Math.round(getIconClickYield() * getCountMultiplier() * clickMultiplier);
    coins += coinsEarned;
    localStorage.setItem("coins", String(coins));
    updateEconomyUI();
    renderShop();
    renderBazaar();
  } else if (icon.id === "medal-hat") {
    setSpecialIconCooldown(icon);
    const medalsEarned = (2 + Math.floor(Math.random() * 9)) * clickMultiplier;
    addLifetimeMedals(medalsEarned);
  } else if (icon.id === "spellbook") {
    addToCount(getIconClickYield() * 10 * clickMultiplier);
  }
}

function getTeenyEffect(type) {
  return teenyDefinitions.reduce(function(total, teeny) {
    if (!teenyUnlocked.includes(teeny.id)) {
      return total;
    }
    return total + (teeny.effect[type] || 0);
  }, 0);
}

function isChosenTeenyUnlocked(teenyId) {
  return teenyUnlocked.includes(teenyId);
}

function getBitClickMultiplier() {
  return isChosenTeenyUnlocked(bitTeenyId) ? 2 : 1;
}

function getUpgradeDiscountMultiplier() {
  // The Wild One keeps upgrades instead, so it replaces Bit's discount.
  if (isChosenTeenyUnlocked(wildOneTeenyId)) {
    return 1;
  }
  return isChosenTeenyUnlocked(bitTeenyId) ? 0.5 : 1;
}

function getDiscountedUpgradePrice(price) {
  if (price === null || price === undefined) {
    return price;
  }
  return Math.max(1, Math.round(price * getUpgradeDiscountMultiplier()));
}

function applyWildOneUpgrades() {
  let changed = false;
  if (wildOnePendingShop && shopUnlocked) {
    shopUpgradeTrackIds.forEach(function(trackId) {
      upgrades[trackId] = advancedUpgradeCaps[trackId];
    });
    runStartIncrease = upgrades.startIncrease;
    wildOnePendingShop = false;
    localStorage.setItem("wildOnePendingShop", "false");
    changed = true;
  }
  if (wildOnePendingBazaar && bazaarUnlocked) {
    upgrades.improvedGraphics = true;
    upgrades.keepIcons = true;
    bazaarUpgradeTrackIds.forEach(function(trackId) {
      upgrades[trackId] = advancedUpgradeCaps[trackId];
    });
    wildOnePendingBazaar = false;
    localStorage.setItem("wildOnePendingBazaar", "false");
    changed = true;
  }
  if (!changed) {
    return;
  }

  saveUpgrades();
  if (upgrades.improvedGraphics) {
    document.body.classList.add("improved-graphics");
  }
  renderShop();
  renderBazaar();
  updateIncreaseButton();
  updateAutoButton();
  if (autoEnabled) {
    startAutoClicking();
  }
}

function describeTeenyCost(cost) {
  if (!cost) {
    return "";
  }
  return `${formatNumber(cost.amount)} ${cost.currency === "s" ? "shard" : "coin"}${cost.amount === 1 ? "" : "s"}`;
}

function describeTeenyEffect(effect) {
  const parts = [];
  if (effect.auto) {
    parts.push(`+${effect.auto} auto click${effect.auto === 1 ? "" : "s"} per second`);
  }
  if (effect.coinGain) {
    parts.push(`+${effect.coinGain}% coin gain`);
  }
  if (effect.double) {
    parts.push(`+${effect.double}% double chance`);
  }
  return parts.join(", ");
}

function getTeenyUnlockMessages(teeny) {
  const themeUnlocks = themes
    .filter(theme => theme.teenyId === teeny.id)
    .map(theme => `Unlocked ${theme.label} theme.`);
  const upgradeUnlocks = Object.values(advancedUpgradeTracks).flatMap(track =>
    track.levels
      .filter(level => level.teenyId === teeny.id)
      .map(level => `Unlocked ${track.name} upgrade (${track.formatValue(level.value)}).`)
  );
  const featureUnlocks = teeny.id === autoShardExchangeTeenyId
    ? ["Unlocked Auto Shard Exchange."]
    : [];
  return [...themeUnlocks, ...upgradeUnlocks, ...featureUnlocks];
}

function canAffordTeeny(teeny) {
  return !teeny.cost || getCurrencyBalance(teeny.cost.currency) >= teeny.cost.amount;
}

function areTeenyRequirementsMet(teeny) {
  return !teeny.requirement || teeny.requirement.check();
}

function isTeenyReady(teeny) {
  return !teeny.chosen
    && !teenyUnlocked.includes(teeny.id)
    && areTeenyRequirementsMet(teeny)
    && canAffordTeeny(teeny);
}

function getTeenyTooltip(teeny) {
  if (teeny.chosen) {
    return teeny.description;
  }
  const backteenyInstruction = teeny.id === "35" ? "\nClick 5 times to begin again." : "";
  if (teenyUnlocked.includes(teeny.id)) {
    const effect = describeTeenyEffect(teeny.effect);
    return [
      ...(effect ? [`${effect}.`] : []),
      ...getTeenyUnlockMessages(teeny),
      ...(backteenyInstruction ? [backteenyInstruction.trim()] : [])
    ].join("\n");
  }
  const requirements = teeny.requirement
    ? (teeny.requirement.parts || [teeny.requirement])
      .map(requirement => {
        const targetTeeny = teenyDefinitions.find(candidate => candidate.id === requirement.targetTeenyId);
        const targetName = targetTeeny && !teenyUnlocked.includes(targetTeeny.id)
          ? "???"
          : targetTeeny?.name || requirement.targetTeenyName;
        const label = requirement.targetTeenyId
          ? `Click ${targetName} ${formatNumber(requirement.targetAmount)} times`
          : requirement.label;
        return `${label} (${requirement.progress()})`;
      })
      .join("\n")
    : "Free";
  const cost = teeny.cost
    ? `\nPay ${describeTeenyCost(teeny.cost)} (${formatNumber(getCurrencyBalance(teeny.cost.currency))}/${formatNumber(teeny.cost.amount)} ${teeny.cost.currency === "s" ? "shards" : "coins"}).`
    : "";
  return `${requirements}.${cost}`;
}

function updateTeenyProgress() {
  const grid = document.getElementById("teeny-grid");
  if (!grid) {
    return;
  }

  teenyDefinitions.forEach(function(teeny) {
    if (teeny.chosen && beginAgainCount === 0) {
      return;
    }
    const tile = grid.querySelector(`[data-teeny-id="${teeny.id}"]`);
    if (!tile) {
      return;
    }
    tile.classList.toggle("ready", isTeenyReady(teeny));
    tile.querySelector(".unlock-tooltip").textContent = getTeenyTooltip(teeny);
  });
  checkSpecialUnlocks();
}

function savePendingTeenyChests() {
  localStorage.setItem("pendingTeenyChests", JSON.stringify(pendingTeenyChests));
}

function queueTeenyChest(teeny) {
  pendingTeenyChests.push({ teenyId: teeny.id, status: "closed" });
  savePendingTeenyChests();
  renderTeenyChest();
}

function renderTeenyChest() {
  const chest = pendingTeenyChests[0];
  if (!chest) {
    teenyChestOverlay.hidden = true;
    teenyChestOverlay.setAttribute("aria-hidden", "true");
    teenyChestOverlay.classList.remove("teeny-chest-opening", "teeny-chest-opened");
    return;
  }

  const teeny = teenyDefinitions.find(candidate => candidate.id === chest.teenyId);
  if (!teeny) {
    pendingTeenyChests.shift();
    savePendingTeenyChests();
    renderTeenyChest();
    return;
  }

  teenyChestOverlay.hidden = false;
  teenyChestOverlay.setAttribute("aria-hidden", "false");
  teenyChestOverlay.classList.remove("teeny-chest-opening");
  teenyChestOverlay.classList.toggle("teeny-chest-opened", chest.status === "opened");
  const chestTitle = chest.title || `${teeny.name}'s chest`;
  teenyChestOverlay.setAttribute("aria-label", chest.status === "opened" ? "Teeny chest reward" : chestTitle);
  teenyChestImage.alt = `${chestTitle}'s gold chest`;
  const isOpened = chest.status === "opened" && chest.reward;
  teenyChestTitle.hidden = Boolean(isOpened);
  teenyChestImage.hidden = Boolean(isOpened);
  teenyChestTitle.textContent = chestTitle;
  teenyChestInstruction.hidden = !isOpened;
  if (isOpened) {
    const rewards = [];
    if (chest.reward.coins > 0) {
      rewards.push(`${formatNumber(chest.reward.coins)} coins`);
    }
    if (chest.reward.shards > 0) {
      rewards.push(`${formatNumber(chest.reward.shards)} shards`);
    }
    teenyChestMessage.textContent = `${chest.reward.jackpot ? "Jackpot! " : ""}${rewards.join(" and ")}`;
    teenyChestInstruction.textContent = "Click anywhere to continue";
  } else {
    teenyChestMessage.textContent = "Click anywhere to open it.";
  }
  teenyChestOverlay.focus({ preventScroll: true });
}

function rollTeenyChestPrize(teenyId) {
  const tier = teenyDefinitions.findIndex(teeny => teeny.id === teenyId) + 1;
  const prizeTypeRoll = Math.random();
  const jackpot = Math.random() < 0.03;
  const multiplier = jackpot ? 20 + Math.floor(Math.random() * 11) : 1;
  const randomAmount = amount => amount + Math.floor(Math.random() * (Math.floor(amount / 4) + 1));
  const coinsAwarded = prizeTypeRoll < 0.75 ? randomAmount(15 * tier * tier) * multiplier : 0;
  const shardsAwarded = prizeTypeRoll >= 0.4 ? randomAmount(tier) * multiplier : 0;

  return {
    coins: coinsAwarded,
    shards: shardsAwarded,
    jackpot
  };
}

function handleTeenyChestOverlayClick() {
  const chest = pendingTeenyChests[0];
  if (!chest || chest.status === "opening") {
    return;
  }

  if (chest.status === "opened") {
    pendingTeenyChests.shift();
    savePendingTeenyChests();
    renderTeenyChest();
    return;
  }

  chest.status = "opening";
  teenyChestOverlay.classList.add("teeny-chest-opening");
  setTimeout(function() {
    if (pendingTeenyChests[0] !== chest) {
      return;
    }
    const reward = rollTeenyChestPrize(chest.teenyId);
    const clickMultiplier = getBitClickMultiplier();
    reward.coins *= clickMultiplier;
    reward.shards *= clickMultiplier;
    chest.status = "opened";
    chest.reward = reward;
    coins += reward.coins;
    shards += reward.shards;
    localStorage.setItem("coins", String(coins));
    localStorage.setItem("shards", String(shards));
    savePendingTeenyChests();
    updateEconomyUI();
    renderShop();
    renderBazaar();
    renderTeenyChest();
  }, 650);
}

function handleTeenyClick(teeny) {
  if (teenyUnlocked.includes(teeny.id)) {
    return;
  }

  if (!isTeenyReady(teeny)) {
    return;
  }

  if (teeny.cost) {
    if (teeny.cost.currency === "s") {
      shards -= teeny.cost.amount;
      localStorage.setItem("shards", shards);
    } else {
      coins -= teeny.cost.amount;
      localStorage.setItem("coins", coins);
    }
  }

  teenyUnlocked.push(teeny.id);
  localStorage.setItem("teenyUnlocked", JSON.stringify(teenyUnlocked));
  const unlockedThemes = getTeenyUnlockMessages(teeny);
  updateThemeOptions();
  renderTeenies();
  updateEconomyUI();
  updateIncreaseButton();
  updateAutoButton();
  if (autoEnabled) {
    startAutoClicking();
  }
  renderShop();
  renderBazaar();
  const effectDescription = describeTeenyEffect(teeny.effect);
  showNotification([
    `Unlocked Teeny: ${teeny.name}.`,
    ...(effectDescription ? [`${effectDescription}.`] : []),
    ...unlockedThemes
  ]);
  queueTeenyChest(teeny);
}

function renderTeenies() {
  const grid = document.getElementById("teeny-grid");
  if (!grid) {
    return;
  }

  const toggle = document.getElementById("unlock-toggle");
  grid.innerHTML = "";
  if (toggle) {
    grid.appendChild(toggle);
  }
  teenyDefinitions.filter(teeny => !teeny.chosen || beginAgainCount > 0).forEach(function(teeny) {
    const isUnlocked = teenyUnlocked.includes(teeny.id);
    const isReady = !isUnlocked && isTeenyReady(teeny);
    const chosenIndex = teeny.chosen ? Number(teeny.id) - 35 : 0;
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `teeny-tile${isUnlocked ? "" : " locked"}${isReady ? " ready" : ""}${teeny.chosen ? ` chosen-teeny chosen-teeny-${chosenIndex}` : ""}`;
    tile.dataset.teenyId = teeny.id;

    const image = document.createElement("img");
    image.className = "icon";
    image.src = isUnlocked ? teeny.image : "assets/teenies/teeny1-Tiny.svg";
    image.alt = isUnlocked ? teeny.name : "Locked Teeny";
    image.loading = "lazy";

    const name = document.createElement("span");
    name.className = "teeny-name";
    name.textContent = isUnlocked ? teeny.name : "???";

    const tooltip = document.createElement("span");
    tooltip.className = "unlock-tooltip encode-sans-semi-expanded-regular";
    tooltip.textContent = getTeenyTooltip(teeny);
    tooltip.style.whiteSpace = "pre-line";

    tile.append(image, name, tooltip);

    tile.addEventListener("mousemove", function(event) {
      const margin = 12;
      const maxLeft = window.innerWidth - tooltip.offsetWidth - margin * 2;
      const maxTop = window.innerHeight - tooltip.offsetHeight - margin * 2;
      tooltip.style.left = `${Math.max(margin, Math.min(event.clientX, maxLeft))}px`;
      tooltip.style.top = `${Math.max(margin, Math.min(event.clientY, maxTop))}px`;
    });
    tile.addEventListener("click", function(event) {
      if (event.isTrusted && teenyUnlocked.includes(teeny.id)) {
        gameStats.teenyClickCounts[teeny.id] = (Number(gameStats.teenyClickCounts[teeny.id]) || 0) + getBitClickMultiplier();
        saveStats();
        updateTeenyProgress();
        if (teeny.id === "35") {
          backteenyClickStreak += 1;
          showNotification(["Click 5 times to begin again."]);
          if (backteenyClickStreak >= 5) {
            backteenyClickStreak = 0;
            beginAgainDialog.showModal();
          }
        } else {
          backteenyClickStreak = 0;
        }
      }
      image.classList.remove("icon-clicked");
      void image.offsetWidth;
      image.classList.add("icon-clicked");
      handleTeenyClick(teeny);
    });

    grid.appendChild(tile);
  });
  applyUnlockView();
}

function ensureTeenyView() {
  if (!teenyPageUnlocked) {
    return;
  }

  if (teeniesUnlocked && !teenyUnlocked.includes("1")) {
    teenyUnlocked.push("1");
    localStorage.setItem("teenyUnlocked", JSON.stringify(teenyUnlocked));
  }

  let toggle = document.getElementById("unlock-toggle");
  if (!toggle) {
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "unlock-toggle";

    const image = document.createElement("img");
    image.id = "unlock-toggle-image";
    image.className = "icon";
    image.src = "assets/teenies/teeny1-Tiny.svg";
    image.alt = "";

    toggle.append(image);
    toggle.addEventListener("click", toggleUnlockView);
    unlocks.prepend(toggle);
  }

  if (!document.getElementById("teeny-grid")) {
    const grid = document.createElement("div");
    grid.id = "teeny-grid";
    unlocks.appendChild(grid);
  }

  let specialIcons = document.getElementById("special-icons");
  if (!specialIcons) {
    specialIcons = document.createElement("div");
    specialIcons.id = "special-icons";
    unlocks.appendChild(specialIcons);
  }

  renderTeenies();
  renderSpecialIcons();
  applyUnlockView();
}

function toggleUnlockView() {
  const image = document.getElementById("unlock-toggle-image");
  if (image) {
    image.classList.remove("icon-clicked");
    void image.offsetWidth;
    image.classList.add("icon-clicked");
  }
  unlockView = unlockView === "teenies" ? "icons" : "teenies";
  localStorage.setItem("unlockView", unlockView);
  applyUnlockView();
}

function applyUnlockView() {
  const teeniesView = unlockView === "teenies";
  document.body.classList.toggle("teenies-view", teeniesView);

  const toggle = document.getElementById("unlock-toggle");
  if (!toggle) {
    return;
  }
  toggle.setAttribute("aria-pressed", String(teeniesView));
  toggle.setAttribute("aria-label", teeniesView ? "Show icons" : "Show Teenies");

  const grid = document.getElementById("teeny-grid");
  if (teeniesView && grid) {
    grid.prepend(toggle);
  } else {
    unlocks.prepend(toggle);
    const specialIcons = document.getElementById("special-icons");
    if (specialIcons) {
      unlocks.insertBefore(specialIcons, toggle.nextSibling);
    }
  }

  const image = document.getElementById("unlock-toggle-image");
  if (image) {
    image.src = teeniesView ? "assets/doughnut-svgrepo-com.svg" : "assets/teenies/teeny1-Tiny.svg";
  }
}

function reset() {
  if (hasPrestiged || beginAgainCount > 0) {
    const earnedCoins = getPrestigeCoins();
    prestigeChoiceButton.textContent = beginAgainCount > 0
      ? `Reset count (+${earnedCoins}c)`
      : `Prestige for ${earnedCoins}c`;
    updateAutoPrestigeButton();
    resetDialog.showModal();
    return;
  }

  prestigeReset();
}

function prestigeReset() {
  const earnedCoins = getPrestigeCoins();
  const themeToKeep = selectedTheme;
  coins += earnedCoins;
  processAutomaticShardExchange();
  count = upgrades.startAt;
  runStartCount = count;
  runStartIncrease = upgrades.startIncrease;
  if (!upgrades.keepIcons && beginAgainCount === 0) {
    unlocked = Object.keys(unlockDetails).filter(id => Number(id) <= count);
  }
  localStorage.setItem("coins", coins);
  localStorage.setItem("shards", shards);
  localStorage.setItem("count", count);
  localStorage.setItem("unlocked", JSON.stringify(unlocked));
  localStorage.setItem("runStartCount", runStartCount);
  if (earnedCoins > 0) {
    hasPrestiged = true;
    localStorage.setItem("hasPrestiged", "true");
    shopUnlocked = true;
    localStorage.setItem("shopUnlocked", "true");
  }
  if (themes.some(theme => theme.name === themeToKeep && isThemeUnlocked(theme))) {
    selectedTheme = themeToKeep;
    localStorage.setItem("selectedTheme", selectedTheme);
  } else {
    localStorage.removeItem("selectedTheme");
    selectedTheme = null;
  }
  document.body.classList.remove(...themes.map(theme => `theme-${theme.name}`));

  autoUnlocked = beginAgainCount > 0 || highestCount >= 10000;
  autoEnabled = autoUnlocked && localStorage.getItem("autoEnabled") !== "false";
  if (!autoEnabled) {
    stopAutoClicking();
  }

  unlocks.innerHTML = "";
  unlocked.forEach(showUnlock);
  themeOptions.innerHTML = "";
  updateThemeOptions();
  enableIconClicks();
  ensureTeenyView();
  updateEconomyUI();
  updateIncreaseButton();
  updateAutoButton();
  applyTheme();
  renderShop();
  if (autoEnabled) {
    startAutoClicking();
  }
  if (earnedCoins > 0) {
    showNotification([`Prestige earned ${formatPrestigeReward(earnedCoins)}.`]);
  }
}

function autoPrestige() {
  const earnedCoins = getPrestigeCoins();
  if (!bazaarUnlocked || !autoPrestigeEnabled || earnedCoins === 0) {
    return null;
  }

  const remainingPoints = count % 20000;
  const nextCount = upgrades.startAt + remainingPoints;
  coins += earnedCoins;
  processAutomaticShardExchange();
  count = nextCount < 20000 ? nextCount : upgrades.startAt;
  runStartCount = count;
  runStartIncrease = upgrades.startIncrease;
  localStorage.setItem("coins", coins);
  localStorage.setItem("shards", shards);
  localStorage.setItem("count", count);
  localStorage.setItem("runStartCount", runStartCount);
  updateEconomyUI();
  updateIncreaseButton();
  updateAutoButton();
  renderShop();
  if (autoEnabled) {
    startAutoClicking();
  }
  return { coins: earnedCoins };
}

function beginAgainReset() {
  // Fast path: when all chosen teenies are owned, only medals change.
  // Skip the heavy computation and page reload to avoid lag.
  if (beginAgainCount >= 7) {
    const totalMedalsToKeep = getLifetimeMedals();
    const zibzobActive = teenyUnlocked.includes(zibzobTeenyId);
    const waAActive = teenyUnlocked.includes(waATeenyId);
    const previousAutoPrestige = autoPrestigeEnabled;
    const previousAutoShardExchange = autoShardExchangeEnabled;
    const previousAutoEnabled = autoEnabled;

    // Reset state
    count = 0;
    highestCount = 0;
    coins = 0;
    shards = 0;
    runStartCount = 0;
    beginAgainCount += 1;
    beginAgainRunHighestCount = 0;
    allAchievementsUnlocked = false;

    // Add medals if Zibzob
    if (zibzobActive) {
      lifetimeMedals = totalMedalsToKeep + getMaxMedals();
    } else {
      lifetimeMedals = totalMedalsToKeep;
    }

    // Reset gameStats
    gameStats.clicks = 0;
    gameStats.iconClicks = [];
    gameStats.iconClickCounts = {};
    gameStats.teenyClickCounts = {};
    gameStats.shopPurchases = 0;
    gameStats.bazaarPurchases = 0;
    gameStats.maxIconsFound = Object.keys(unlockDetails).length;
    gameStats.maxThemes = baseThemes.length;
    gameStats.medalClicks = [0, 0, 0];

    // Update localStorage
    localStorage.setItem("count", "0");
    localStorage.setItem("highestCount", "0");
    localStorage.setItem("coins", "0");
    localStorage.setItem("shards", "0");
    localStorage.setItem("runStartCount", "0");
    localStorage.setItem("beginAgainCount", String(beginAgainCount));
    localStorage.setItem("beginAgainRunHighestCount", "0");
    localStorage.setItem("lifetimeMedals", String(lifetimeMedals));
    localStorage.setItem("gameStats", JSON.stringify(gameStats));
    localStorage.setItem("allAchievementsUnlocked", "false");
    localStorage.setItem("pendingTeenyChests", "[]");
    localStorage.setItem("unlockView", "teenies");
    localStorage.setItem("autoEnabled", previousAutoEnabled ? "true" : "false");
    localStorage.removeItem("unlockedThemeNames");
    unlockedThemeNames = [];

    if (waAActive) {
      localStorage.setItem("shopUnlocked", "true");
      localStorage.setItem("bazaarUnlocked", "true");
      localStorage.setItem("autoPrestigeEnabled", String(previousAutoPrestige));
      localStorage.setItem("autoShardExchangeEnabled", String(previousAutoShardExchange));
    }

    if (zibzobActive) {
      localStorage.setItem(
        "achievements",
        JSON.stringify(achievementDefinitions.map(achievement => achievement.id))
      );
      allAchievementsUnlocked = true;
      localStorage.setItem("allAchievementsUnlocked", "true");
    }

    // Zibzob keeps achievements unlocked
    if (zibzobActive) {
      unlockedAchievements = achievementDefinitions.map(achievement => achievement.id);
    }

    // Re-render
    unlocks.innerHTML = "";
    unlocked.forEach(showUnlock);
    themeOptions.innerHTML = "";
    updateEconomyUI();
    updateIncreaseButton();
    updateThemeOptions();
    renderShop();
    renderBazaar();
    buildMedals();
    renderTeenyChest();
    enableIconClicks();
    ensureTeenyView();
    checkSpecialUnlocks();
    updateAutoButton();
    updateAutoPrestigeButton();
    if (autoEnabled) {
      startAutoClicking();
    }

    // Show notification
    if (zibzobActive) {
      showNotification([`New beginning: +${getMaxMedals()} medals.`]);
    } else {
      showNotification(["New beginning."]);
    }

    return;
  }

  allAchievementsUnlocked = false;
  const nextBeginAgainCount = beginAgainCount + 1;
  const totalMedalsToKeep = getLifetimeMedals();
  const chosenTeeniesToKeep = teenyDefinitions
    .filter(teeny => teeny.chosen && Number(teeny.id) <= 35 + nextBeginAgainCount)
    .map(teeny => teeny.id);
  const chosenTeeniesAfterReset = new Set(chosenTeeniesToKeep);
  const featureActive = chosenTeeniesAfterReset.has(featureTeenyId);
  const wildOneActive = chosenTeeniesAfterReset.has(wildOneTeenyId);
  const waAActive = chosenTeeniesAfterReset.has(waATeenyId);
  const zibzobActive = chosenTeeniesAfterReset.has(zibzobTeenyId);
  const previousAutoPrestige = autoPrestigeEnabled;
  const previousAutoShardExchange = autoShardExchangeEnabled;
  const previousAutoEnabled = autoEnabled;
  const newlyChosenTeeny = chosenTeeniesToKeep.find(id => !teenyUnlocked.includes(id));
  const normalTeenyIds = teenyDefinitions.filter(teeny => !teeny.chosen).map(teeny => teeny.id);
  const teeniesToKeep = featureActive
    ? [...new Set([...chosenTeeniesToKeep, ...normalTeenyIds])]
    : chosenTeeniesToKeep;
  const allIconIds = Object.keys(unlockDetails);
  // Ecs (teeny 36) keeps all icons including special ones across new beginnings.
  const ecsActive = teenyUnlocked.includes("36") || PLAYTESTING;
  const specialIconsToKeep = ecsActive
    ? [...specialIconsUnlocked]
    : specialIconsUnlocked.filter(id => !["coin-factory", "medal-hat"].includes(id));
  const iconEffectMilestonesToKeep = {
    click: [...new Set([
      ...iconEffectMilestones.click,
      ...clickMilestones.filter(threshold => highestCount >= threshold)
    ])],
    auto: [...new Set([
      ...iconEffectMilestones.auto,
      ...autoMilestones
        .filter(milestone => highestCount >= milestone.threshold)
        .map(milestone => milestone.threshold)
    ])]
  };

  [
    "count",
    "highestCount",
    "coins",
    "shards",
    "runStartCount",
    "prestigeUpgrades",
    "autoEnabled",
    "shopUnlocked",
    "hasPrestiged",
    "bazaarUnlocked",
    "autoPrestigeEnabled",
    "autoShardExchangeEnabled",
    "achievements",
    "gameStats",
    "magicKeys",
    "magicUnlocked",
    "magicKeyShopBought",
    "magicKeyBazaarBought",
    "teeniesUnlocked",
    "teenyProgressBaseline",
    "pendingTeenyChests",
    "allAchievementsUnlocked",
    "unlockedThemeNames",
    "shardPurchaseNotificationShown"
  ].forEach(key => localStorage.removeItem(key));

  localStorage.setItem("beginAgainCount", String(nextBeginAgainCount));
  localStorage.setItem("beginAgainRunHighestCount", "0");
  localStorage.setItem(
    "lifetimeMedals",
    String(totalMedalsToKeep + (zibzobActive ? getMaxMedals() : 0))
  );
  localStorage.setItem("count", "0");
  localStorage.setItem("highestCount", "0");
  localStorage.setItem("coins", "0");
  localStorage.setItem("shards", "0");
  localStorage.setItem("runStartCount", "0");
  localStorage.setItem("unlocked", JSON.stringify(allIconIds));
  localStorage.setItem("iconEffectMilestones", JSON.stringify(iconEffectMilestonesToKeep));
  localStorage.setItem("autoEnabled", previousAutoEnabled ? "true" : "false");
  localStorage.setItem("allAchievementsUnlocked", "false");
  localStorage.setItem("specialIconsUnlocked", JSON.stringify(specialIconsToKeep));
  localStorage.setItem("teenyPageUnlocked", "true");
  localStorage.setItem("teenyUnlocked", JSON.stringify(teeniesToKeep));
  localStorage.setItem("unlockView", "teenies");
  localStorage.setItem("wildOnePendingShop", String(wildOneActive));
  localStorage.setItem("wildOnePendingBazaar", String(wildOneActive));
  if (featureActive) {
    localStorage.setItem("teeniesUnlocked", "true");
  }
  if (waAActive) {
    localStorage.setItem("shopUnlocked", "true");
    localStorage.setItem("bazaarUnlocked", "true");
    localStorage.setItem("autoPrestigeEnabled", String(previousAutoPrestige));
    localStorage.setItem("autoShardExchangeEnabled", String(previousAutoShardExchange));
  }
  if (zibzobActive) {
    localStorage.setItem(
      "achievements",
      JSON.stringify(achievementDefinitions.map(achievement => achievement.id))
    );
  }
  localStorage.setItem(
    "pendingTeenyChests",
    JSON.stringify(newlyChosenTeeny ? [{ teenyId: newlyChosenTeeny, status: "closed" }] : [])
  );
  location.reload();
}

function resetEntireGame() {
  [
    "count",
    "highestCount",
    "unlocked",
    "coins",
    "shards",
    "runStartCount",
    "shopUnlocked",
    "hasPrestiged",
    "bazaarUnlocked",
    "autoPrestigeEnabled",
    "autoShardExchangeEnabled",
    "prestigeUpgrades",
    "autoEnabled",
    "iconClicksUnlocked",
    "selectedTheme",
    "achievements",
    "gameStats",
    "magicKeys",
    "magicUnlocked",
    "magicKeyShopBought",
    "magicKeyBazaarBought",
    "teeniesUnlocked",
    "teenyPageUnlocked",
    "teenyProgressBaseline",
    "teenyUnlocked",
    "pendingTeenyChests",
    "unlockView",
    "allAchievementsUnlocked",
    "beginAgainCount",
    "beginAgainRunHighestCount",
    "lifetimeMedals",
    "playtestLifetimeMedalsOverride",
    "specialIconsUnlocked",
    "specialThemeUnlocks",
    "unlockedThemeNames",
    "specialIconCooldowns",
    "iconEffectMilestones",
    "wildOnePendingShop",
    "wildOnePendingBazaar",
    "playtestFlag"
  ].forEach(key => localStorage.removeItem(key));
  location.reload();
}
