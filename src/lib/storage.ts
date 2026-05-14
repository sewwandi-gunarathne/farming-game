import {
  Plot,
  Inventory,
  AnimalHouse,
  Weather,
  Reputation,
  QuestState,
  MachineState,
  LeaderboardStats,
  CraftingState,
  DecorationState,
  ForestState,
  FlowerState,
  ShipState,
  FishingState,
  WeeklyMarketState,
} from "@/types";
import {
  DEFAULT_INVENTORY,
  DEFAULT_ANIMAL_HOUSES,
  DEFAULT_MACHINES,
  WEATHER_DURATION,
  pickQuests,
  initForestState,
  initFlowerState,
  initFishingState,
  generateWeeklyMarket,
} from "./crops";

const STORAGE_KEYS = {
  PLOTS: "farm_plots",
  INVENTORY: "farm_inventory",
  LAST_SAVE: "farm_last_save",
  ANIMAL_HOUSES: "farm_animal_houses",
  WEATHER: "farm_weather",
  REPUTATION: "farm_reputation",
  QUESTS: "farm_quests",
  MACHINES: "farm_machines",
  LEADERBOARD: "farm_leaderboard",
  CRAFTING: "farm_crafting",
  DECORATIONS: "farm_decorations",
  FOREST: "farm_forest",
  FLOWERS: "farm_flowers",
  SHIP: "farm_ship",
  FISHING: "farm_fishing",
  WEEKLY_MARKET: "farm_weekly_market",
};

const GRID_SIZE = 9;

// ─── Plots ───────────────────────────────────────────────────
export const initializePlots = (): Plot[] =>
  Array.from({ length: GRID_SIZE }, (_, i) => ({
    id: `plot-${i}`,
    cropId: null,
    plantedAt: null,
    isHarvestable: false,
    growthStage: 0,
  }));

export const loadPlots = (): Plot[] => {
  if (typeof window === "undefined") return initializePlots();
  const s = localStorage.getItem(STORAGE_KEYS.PLOTS);
  return s ? JSON.parse(s) : initializePlots();
};
export const savePlots = (plots: Plot[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.PLOTS, JSON.stringify(plots));
  localStorage.setItem(STORAGE_KEYS.LAST_SAVE, Date.now().toString());
};

// ─── Inventory ───────────────────────────────────────────────
export const loadInventory = (): Inventory => {
  if (typeof window === "undefined") return DEFAULT_INVENTORY;
  const s = localStorage.getItem(STORAGE_KEYS.INVENTORY);
  if (s) {
    const p = JSON.parse(s);
    if (!p.animalProducts) p.animalProducts = {};
    if (!p.factoryProducts) p.factoryProducts = {};
    if (!p.recipeProducts) p.recipeProducts = {};
    if (!p.forestMaterials) p.forestMaterials = {};
    if (!p.flowers) p.flowers = {};
    if (!p.fish) p.fish = {};
    return p;
  }
  return DEFAULT_INVENTORY;
};
export const saveInventory = (inv: Inventory) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inv));
};

// ─── Animal Houses ───────────────────────────────────────────
export const loadAnimalHouses = (): AnimalHouse[] => {
  if (typeof window === "undefined") return DEFAULT_ANIMAL_HOUSES;
  const s = localStorage.getItem(STORAGE_KEYS.ANIMAL_HOUSES);
  return s ? JSON.parse(s) : DEFAULT_ANIMAL_HOUSES;
};
export const saveAnimalHouses = (houses: AnimalHouse[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.ANIMAL_HOUSES, JSON.stringify(houses));
};

// ─── Machines ────────────────────────────────────────────────
export const loadMachines = (): MachineState[] => {
  if (typeof window === "undefined") return DEFAULT_MACHINES;
  const s = localStorage.getItem(STORAGE_KEYS.MACHINES);
  return s ? JSON.parse(s) : DEFAULT_MACHINES;
};
export const saveMachines = (machines: MachineState[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.MACHINES, JSON.stringify(machines));
};

export const getLastSaveTime = (): number | null => {
  if (typeof window === "undefined") return null;
  const s = localStorage.getItem(STORAGE_KEYS.LAST_SAVE);
  return s ? parseInt(s) : null;
};

// ─── Weather ─────────────────────────────────────────────────
export const loadWeather = (): Weather => {
  if (typeof window === "undefined")
    return { type: "sunny", startedAt: Date.now(), duration: WEATHER_DURATION };
  const s = localStorage.getItem(STORAGE_KEYS.WEATHER);
  return s
    ? JSON.parse(s)
    : { type: "sunny", startedAt: Date.now(), duration: WEATHER_DURATION };
};
export const saveWeather = (w: Weather) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.WEATHER, JSON.stringify(w));
};

// ─── Reputation ──────────────────────────────────────────────
export const DEFAULT_REPUTATION: Reputation = {
  points: 0,
  stars: 0,
  satisfied: 0,
  dismissed: 0,
};
export const loadReputation = (): Reputation => {
  if (typeof window === "undefined") return DEFAULT_REPUTATION;
  const s = localStorage.getItem(STORAGE_KEYS.REPUTATION);
  return s ? JSON.parse(s) : DEFAULT_REPUTATION;
};
export const saveReputation = (rep: Reputation) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.REPUTATION, JSON.stringify(rep));
};

// ─── Quests ──────────────────────────────────────────────────
export const loadQuestState = (stars: number): QuestState => {
  if (typeof window === "undefined") {
    const t = pickQuests(stars);
    return {
      active: t.map((q) => ({
        templateId: q.id,
        progress: 0,
        completed: false,
        completedAt: null,
      })),
      lastRefresh: Date.now(),
    };
  }
  const s = localStorage.getItem(STORAGE_KEYS.QUESTS);
  if (s) return JSON.parse(s);
  const t = pickQuests(stars);
  return {
    active: t.map((q) => ({
      templateId: q.id,
      progress: 0,
      completed: false,
      completedAt: null,
    })),
    lastRefresh: Date.now(),
  };
};
export const saveQuestState = (state: QuestState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.QUESTS, JSON.stringify(state));
};

// ─── Leaderboard ─────────────────────────────────────────────
const todayStr = () => new Date().toISOString().slice(0, 10);

export const DEFAULT_LEADERBOARD: LeaderboardStats = {
  totalCoinsEarned: 0,
  visitorsSatisfied: 0,
  questsCompleted: 0,
  factoryItemsProduced: 0,
  animalsFed: 0,
  recipiesCrafted: 0,
  bestDayCoins: 0,
  todayCoins: 0,
  todayDate: todayStr(),
  shipsSent: 0,
  treesChopped: 0,
  flowersGrown: 0,
};

export const loadLeaderboard = (): LeaderboardStats => {
  if (typeof window === "undefined") return DEFAULT_LEADERBOARD;
  const s = localStorage.getItem(STORAGE_KEYS.LEADERBOARD);
  if (s) {
    const parsed: LeaderboardStats = JSON.parse(s);
    if (parsed.todayDate !== todayStr()) {
      parsed.bestDayCoins = Math.max(parsed.bestDayCoins, parsed.todayCoins);
      parsed.todayCoins = 0;
      parsed.todayDate = todayStr();
    }
    if (!parsed.shipsSent) parsed.shipsSent = 0;
    if (!parsed.treesChopped) parsed.treesChopped = 0;
    if (!parsed.flowersGrown) parsed.flowersGrown = 0;
    return parsed;
  }
  return DEFAULT_LEADERBOARD;
};
export const saveLeaderboard = (lb: LeaderboardStats) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(lb));
};
export const addLeaderboardCoins = (
  lb: LeaderboardStats,
  amount: number,
): LeaderboardStats => {
  const today = todayStr();
  const newTodayCoins =
    lb.todayDate === today ? lb.todayCoins + amount : amount;
  return {
    ...lb,
    totalCoinsEarned: lb.totalCoinsEarned + amount,
    todayCoins: newTodayCoins,
    todayDate: today,
    bestDayCoins: Math.max(lb.bestDayCoins, newTodayCoins),
  };
};

// ─── Crafting ────────────────────────────────────────────────
export const DEFAULT_CRAFTING: CraftingState = {
  recipeId: null,
  startedAt: null,
  ready: false,
};
export const loadCrafting = (): CraftingState => {
  if (typeof window === "undefined") return DEFAULT_CRAFTING;
  const s = localStorage.getItem(STORAGE_KEYS.CRAFTING);
  return s ? JSON.parse(s) : DEFAULT_CRAFTING;
};
export const saveCrafting = (c: CraftingState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.CRAFTING, JSON.stringify(c));
};

// ─── Decorations ─────────────────────────────────────────────
export const DEFAULT_DECORATIONS: DecorationState = { unlockedIds: [] };
export const loadDecorations = (): DecorationState => {
  if (typeof window === "undefined") return DEFAULT_DECORATIONS;
  const s = localStorage.getItem(STORAGE_KEYS.DECORATIONS);
  return s ? JSON.parse(s) : DEFAULT_DECORATIONS;
};
export const saveDecorations = (d: DecorationState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.DECORATIONS, JSON.stringify(d));
};

// ─── Forest ──────────────────────────────────────────────────
export const loadForestState = (): ForestState => {
  if (typeof window === "undefined") return initForestState();
  const s = localStorage.getItem(STORAGE_KEYS.FOREST);
  return s ? JSON.parse(s) : initForestState();
};
export const saveForestState = (f: ForestState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.FOREST, JSON.stringify(f));
};

// ─── Flowers ─────────────────────────────────────────────────
export const loadFlowerState = (): FlowerState => {
  if (typeof window === "undefined") return initFlowerState();
  const s = localStorage.getItem(STORAGE_KEYS.FLOWERS);
  return s ? JSON.parse(s) : initFlowerState();
};
export const saveFlowerState = (f: FlowerState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.FLOWERS, JSON.stringify(f));
};

// ─── Ship ────────────────────────────────────────────────────
export const DEFAULT_SHIP: ShipState = {
  status: "at_sea",
  currentOrder: null,
  dockedAt: null,
  departsAt: null,
  departedAt: null,
  returnsAt: Date.now() + 60000, // first arrival in 1 min
  pendingGifts: [],
  totalShipsSent: 0,
};

export const loadShipState = (): ShipState => {
  if (typeof window === "undefined") return DEFAULT_SHIP;
  const s = localStorage.getItem(STORAGE_KEYS.SHIP);
  if (s) return JSON.parse(s);
  return DEFAULT_SHIP;
};
export const saveShipState = (ship: ShipState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.SHIP, JSON.stringify(ship));
};

// ─── Fishing ─────────────────────────────────────────────────
export const loadFishingState = (): FishingState => {
  if (typeof window === "undefined") return initFishingState();
  const s = localStorage.getItem(STORAGE_KEYS.FISHING);
  if (s) return JSON.parse(s);
  return initFishingState();
};
export const saveFishingState = (f: FishingState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.FISHING, JSON.stringify(f));
};

// ─── Weekly Market ────────────────────────────────────────────
export const loadWeeklyMarket = (): WeeklyMarketState => {
  if (typeof window === "undefined") return generateWeeklyMarket(0);
  const s = localStorage.getItem(STORAGE_KEYS.WEEKLY_MARKET);
  if (s) {
    const parsed: WeeklyMarketState = JSON.parse(s);
    // If market week has expired — generate a fresh one
    if (Date.now() > parsed.weekEndsAt) {
      const fresh = generateWeeklyMarket(0);
      localStorage.setItem(STORAGE_KEYS.WEEKLY_MARKET, JSON.stringify(fresh));
      return fresh;
    }
    return parsed;
  }
  return generateWeeklyMarket(0);
};
export const saveWeeklyMarket = (m: WeeklyMarketState) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.WEEKLY_MARKET, JSON.stringify(m));
};
