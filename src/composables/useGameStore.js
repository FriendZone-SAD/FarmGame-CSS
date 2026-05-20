import { reactive } from "vue";
import { SEEDS } from "../data/seeds";
import { useWeatherStore } from "./weatherStore";
import { parse } from "vue/compiler-sfc";

const state = reactive({
  gold: 0,
  seeds: { radish: 3, carrot: 0, tomato: 0, corn: 0, pumpkin: 0 },
  inventory: { radish: 0, carrot: 0, tomato: 0, corn: 0, pumpkin: 0 },
  plots: Array(12).fill(null),
  nextSeedPackAt: Date.now() + 40 * 60 * 1000, // เวลาที่กล่องเมล็ดพร้อมให้ซื้อ (ตั้งค่าเริ่มต้นเป็น 40 นาทีจากตอนนี้)
});

function isValidSave(data) {
  return (
    data &&
    typeof data.gold === "number" &&
    typeof data.seeds === "object" &&
    typeof data.inventory === "object" &&
    Array.isArray(data.plots) &&
    (data.plots.length === 9 || data.plots.length === 12)
  );
}

function saveState() {
  const { weatherState, exportWeather } = useWeatherStore();
  const weatherData = exportWeather();

  localStorage.setItem(
    "PlayerData",
    JSON.stringify({
      ...state,
      ...weatherData,
    }),
  );
}

function loadState() {
  const { loadWeather, changeWeather } = useWeatherStore();

  try {
    const saved = localStorage.getItem("PlayerData");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isValidSave(parsed)) {
        if (parsed.plots.length === 9) {
          parsed.plots = [...parsed.plots, null, null, null];
        }
        // ถ้าไม่มี nextSeedPackAt ให้ตั้งค่าเริ่มต้นเป็น 40 นาทีจากตอนนี้
        if (typeof parsed.nextSeedPackAt === "undefined") {
          parsed.nextSeedPackAt = Date.now() + 40 * 60 * 1000;
        }
        // Load weather data
        loadWeather({
          currentWeather: parsed.currentWeather,
          weatherChangedAt: parsed.weatherChangedAt || Date.now(),
        });

        // Load game state (exclude weather fields)
        const { currentWeather, weatherChangedAt, ...gameData } = parsed;
        Object.assign(state, gameData);

        // ตรวจสอบว่าสภาพอากาศควรเปลี่ยนหรือไม่ (ถ้าผ่านไป 5 นาที)
        if (parsed.weatherChangedAt) {
          const timeSinceChange = Date.now() - parsed.weatherChangedAt;

          if (timeSinceChange > 5 * 60 * 1000) {
            changeWeather();
            saveState();
          }
        }
      } else {
        console.warn("Invalid save state shape, starting fresh.");
        changeWeather();
        saveState();
      }
    } else {
      changeWeather();
      saveState();
    }
  } catch (error) {
    console.warn("Failed to parse save file, starting fresh:", error);
    changeWeather();
    saveState();
  }
}

// ฟังก์ชันสำหรับสุ่มเมล็ดพิเศษ
function rollSpecialSeed() {
  const specialSeeds = SEEDS.filter((seed) => seed.hidden);
  const roll = Math.random() * 100;
  let rarity;

  if (roll < 58) {
    rarity = "common";
  } else if (roll < 83) {
    rarity = "rare";
  } else if (roll < 98) {
    rarity = "epic";
  } else {
    rarity = "legendary";
  }

  const seedsOfRarity = specialSeeds.filter((seed) => seed.rarity === rarity);
  if (seedsOfRarity.length === 0) return null;

  return seedsOfRarity[Math.floor(Math.random() * seedsOfRarity.length)];
}
// ฟังก์ชันสำหรับเช็คว่ากล่องเมล็ดพร้อมให้ซื้อหรือไม่
function isSeedPackAvailable() {
  return Date.now() >= state.nextSeedPackAt;
}
// ฟังก์ชันสำหรับซื้อกล่องเมล็ด
function buySeedPack() {
  const packCost = 39; // กำหนดราคากล่องเมล็ด
  if (!isSeedPackAvailable()) return null;
  if (state.gold < packCost) return null;

  const rewardSeed = rollSpecialSeed();
  if (!rewardSeed) return null;

  state.gold -= packCost;
  state.seeds[rewardSeed.id] = (state.seeds[rewardSeed.id] || 0) + 1;
  state.nextSeedPackAt = Date.now() + 40 * 60 * 1000;
  saveState();

  return rewardSeed;
}

//เพื่อปรับเวลาการเติบโต
function plantSeed(plotIndex, seedId) {
  const { getWeatherMultiplier } = useWeatherStore();

  if (state.plots[plotIndex] !== null) return;
  if (state.seeds[seedId] <= 0) return;

  const seedDef = SEEDS.find((s) => s.id === seedId);
  if (!seedDef) return;

  state.seeds[seedId] -= 1;
  const multiplier = getWeatherMultiplier();
  const adjustedGrowthTime = seedDef.growthTime / multiplier;

  state.plots[plotIndex] = {
    seedId,
    plantedAt: Date.now(),
    growthTime: adjustedGrowthTime,
    ready: false,
    hasWorm: false,
  };
  saveState();
}

function harvestPlot(plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.ready) return;

  // add checker that have worm or not if have when harvest make it not go to the inventory
  if (plot.hasWorm) {
    state.plots[plotIndex] = null;
    saveState();
    return;
  }

  state.inventory[plot.seedId] = (state.inventory[plot.seedId] || 0) + 1;
  state.plots[plotIndex] = null;
  saveState();
}

// make hasWorm in plot to be false
function removeWorm(plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.hasWorm) return;

  plot.hasWorm = false;
}

function sellAll(seedId) {
  if (state.inventory[seedId] <= 0) return;
  const seedDef = SEEDS.find((s) => s.id === seedId);
  if (!seedDef) return;

  const amount = state.inventory[seedId];
  state.gold += amount * seedDef.sellPrice;
  state.inventory[seedId] = 0;
  saveState();
}

function sellOne(seedId) {
  if (state.inventory[seedId] <= 0) return;
  const seedDef = SEEDS.find((s) => s.id === seedId);
  if (!seedDef) return;

  state.gold += seedDef.sellPrice;
  state.inventory[seedId] -= 1;
  saveState();
}

function tickPlots() {
  const { checkAndUpdateWeather } = useWeatherStore();

  let needsSave = false;
  const now = Date.now();

  // Check and update weather
  checkAndUpdateWeather();

  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (plot && !plot.ready) {
      const elapsed = now - plot.plantedAt;
      const remaining = plot.growthTime * 1000 - elapsed;
      if (remaining <= 0) {
        plot.ready = true;
        needsSave = true;
      }
      // reandom put worm on the plant
      if (!plot.hasWorm && Math.random() < 0.05) {
        plot.hasWorm = true;
        needsSave = true;
      }
    }
  }
  if (needsSave) {
    saveState();
  }
}

function buySeed(seedId) {
  const seedDef = SEEDS.find((s) => s.id === seedId);
  if (!seedDef) return;
  if (state.gold >= seedDef.buyPrice) {
    state.gold -= seedDef.buyPrice;
    state.seeds[seedId] = (state.seeds[seedId] || 0) + 1;
    saveState();
  }
}

export function useGameStore() {
  return {
    state,
    loadState,
    saveState,
    plantSeed,
    harvestPlot,
    sellAll,
    sellOne,
    buySeed,
    tickPlots,
    removeWorm,
    buySeedPack,
    isSeedPackAvailable,
  };
}