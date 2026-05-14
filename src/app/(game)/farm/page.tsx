"use client";

import { useState, useEffect, useRef } from "react";
import {
  Plot,
  Inventory,
  FarmStats as FarmStatsType,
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
import FarmGrid from "@/components/farm/FarmGrid";
import FarmStats from "@/components/farm/FarmStats";
import { useFarmer } from "@/components/farm/Farmer";
import ForestBackground from "@/components/farm/ForestBackground";
import FlowerCorner from "@/components/farm/FlowerCorner";
import OceanHarbor from "@/components/farm/OceanHarbor";
import FishingPond from "@/components/farm/FishingPond";
import WeeklyMarket from "@/components/farm/WeeklyMarket";
import { FlowerType } from "@/types";
import { ShipGift } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  loadPlots,
  savePlots,
  loadInventory,
  saveInventory,
  getLastSaveTime,
  loadAnimalHouses,
  saveAnimalHouses,
  loadWeather,
  saveWeather,
  loadReputation,
  saveReputation,
  loadQuestState,
  saveQuestState,
  loadMachines,
  saveMachines,
  loadLeaderboard,
  saveLeaderboard,
  addLeaderboardCoins,
  loadCrafting,
  saveCrafting,
  loadDecorations,
  saveDecorations,
  loadForestState,
  saveForestState,
  loadFlowerState,
  saveFlowerState,
  loadShipState,
  saveShipState,
  loadFishingState,
  saveFishingState,
  loadWeeklyMarket,
  saveWeeklyMarket,
} from "@/lib/storage";
import {
  plantCrop,
  harvestCrop,
  calculateGrowthStage,
  isCropReady,
  feedAnimal,
  collectProduct,
  isAnimalProductReady,
  isAnimalHungry,
  getAnimalTimeLeft,
  startMachine,
  collectMachineProduct,
  isMachineReady,
  getMachineTimeLeft,
  getMachineProgress,
  canCraftRecipe,
  startCrafting,
  collectCraftedRecipe,
  isCraftingReady,
  getCraftingProgress,
  getCraftingTimeLeft,
  getCharmBonus,
  checkMilestones,
} from "@/lib/gameLogic";
import {
  CROPS,
  ANIMALS,
  ANIMAL_HOUSES,
  MACHINES,
  RECIPES,
  DECORATIONS,
  TREES,
  FLOWERS,
  FISH,
  FISH_RECIPES,
  WEEKLY_BUYERS,
  WEEKLY_MARKET_DURATION,
  FLASH_BUYER_DURATION,
  WEATHER_DURATION,
  randomWeather,
  getWeatherDef,
  QUEST_TEMPLATES,
  pickQuests,
  SHIP_DOCK_DURATION,
  SHIP_RETURN_DELAY,
  generateShipOrder,
  initForestState,
  initFlowerState,
  initFishingState,
  generateWeeklyMarket,
  maybeSpawnFlashBuyer,
  pickFishForWeather,
  getRepStars,
  getRepLevel,
  getNextRepLevel,
  MAX_CHARM_BONUS,
} from "@/lib/crops";

// ─── Section color tokens ──────────────────────────────────────
const C = {
  farm: {
    bg: "rgba(20, 50, 18, 0.92)",
    border: "rgba(74,222,128,0.35)",
    label: "#4ade80",
    glow: "rgba(74,222,128,0.12)",
  },
  animals: {
    bg: "rgba(50, 28, 8, 0.92)",
    border: "rgba(251,146,60,0.38)",
    label: "#fb923c",
    glow: "rgba(251,146,60,0.10)",
  },
  factory: {
    bg: "rgba(35, 10, 55, 0.92)",
    border: "rgba(167,139,250,0.38)",
    label: "#a78bfa",
    glow: "rgba(167,139,250,0.10)",
  },
  charm: {
    bg: "rgba(50, 10, 30, 0.88)",
    border: "rgba(249,168,212,0.32)",
    label: "#f9a8d4",
    glow: "rgba(249,168,212,0.08)",
  },
  stats: {
    bg: "rgba(18, 42, 18, 0.94)",
    border: "rgba(74,222,128,0.28)",
    label: "#86efac",
    glow: "rgba(74,222,128,0.06)",
  },
  coins: {
    bg: "rgba(50, 28, 5, 0.92)",
    border: "rgba(251,191,36,0.35)",
    label: "#fbbf24",
  },
  seeds: {
    bg: "rgba(10, 40, 22, 0.92)",
    border: "rgba(74,222,128,0.32)",
    label: "#4ade80",
  },
  rep: {
    bg: "rgba(45, 22, 5, 0.88)",
    border: "rgba(251,191,36,0.28)",
    label: "#fbbf24",
  },
};

// ─── Visitor / quest helpers (same logic as before) ────────────
interface VisitorItem {
  type: "crop" | "product" | "factory" | "recipe";
  id: string;
  emoji: string;
  name: string;
  qty: number;
  priceEach: number;
}
interface Visitor {
  id: string;
  name: string;
  emoji: string;
  greeting: string;
  items: VisitorItem[];
  arrivedAt: number;
  waitTime: number;
}

const VISITOR_TEMPLATES = [
  {
    name: "Chef Maria",
    emoji: "👩‍🍳",
    greeting: "I need fresh ingredients for tonight!",
    wants: [
      { type: "crop" as const, id: "tomato", qty: 2 },
      { type: "crop" as const, id: "corn", qty: 1 },
    ],
  },
  {
    name: "Farmer Joe",
    emoji: "🧑‍🌾",
    greeting: "Got any surplus grain and veggies?",
    wants: [
      { type: "crop" as const, id: "wheat", qty: 3 },
      { type: "crop" as const, id: "carrot", qty: 2 },
    ],
  },
  {
    name: "Baker Sam",
    emoji: "🧁",
    greeting: "Baking early tomorrow — need supplies!",
    wants: [
      { type: "crop" as const, id: "wheat", qty: 2 },
      { type: "product" as const, id: "egg", qty: 2 },
    ],
  },
  {
    name: "Market Trader",
    emoji: "🧀",
    greeting: "Looking to stock up on dairy and fibre!",
    wants: [
      { type: "product" as const, id: "milk", qty: 1 },
      { type: "product" as const, id: "wool", qty: 1 },
    ],
  },
  {
    name: "Village Kid",
    emoji: "👦",
    greeting: "Do you have anything I can buy?",
    wants: [{ type: "crop" as const, id: "carrot", qty: 1 }],
  },
  {
    name: "Shop Owner",
    emoji: "🏪",
    greeting: "Restocking my shelves — what have you got?",
    wants: [
      { type: "crop" as const, id: "tomato", qty: 1 },
      { type: "product" as const, id: "egg", qty: 1 },
    ],
  },
  {
    name: "Old Grandma",
    emoji: "👵",
    greeting: "Making soup for the whole village!",
    wants: [
      { type: "crop" as const, id: "carrot", qty: 2 },
      { type: "crop" as const, id: "corn", qty: 1 },
    ],
  },
  {
    name: "Dairy Buyer",
    emoji: "🥛",
    greeting: "Fresh milk is always in demand!",
    wants: [{ type: "product" as const, id: "milk", qty: 2 }],
  },
  {
    name: "Businessman",
    emoji: "👨‍💼",
    greeting: "I'll pay well for quality processed goods!",
    wants: [
      { type: "factory" as const, id: "bun", qty: 2 },
      { type: "factory" as const, id: "cheese", qty: 1 },
    ],
  },
  {
    name: "Head Chef",
    emoji: "🧑‍🍳",
    greeting: "My restaurant needs sauce and baked goods!",
    wants: [
      { type: "factory" as const, id: "sauce", qty: 2 },
      { type: "factory" as const, id: "bun", qty: 1 },
    ],
  },
  {
    name: "Department Store",
    emoji: "🏬",
    greeting: "We sell shirts at a premium — need stock!",
    wants: [{ type: "factory" as const, id: "shirt", qty: 2 }],
  },
  {
    name: "Gift Buyer",
    emoji: "🎁",
    greeting: "Looking for premium gifts for the holidays!",
    wants: [
      { type: "factory" as const, id: "cheese", qty: 1 },
      { type: "factory" as const, id: "shirt", qty: 1 },
    ],
  },
  {
    name: "Food Critic",
    emoji: "🍽️",
    greeting: "I hear your recipes are extraordinary!",
    wants: [{ type: "recipe" as const, id: "sandwich", qty: 1 }],
  },
  {
    name: "VIP Guest",
    emoji: "🌟",
    greeting: "Only the finest dishes for me please!",
    wants: [{ type: "recipe" as const, id: "giftbox", qty: 1 }],
  },
  {
    name: "Cafe Owner",
    emoji: "☕",
    greeting: "My customers love homemade pastries!",
    wants: [{ type: "recipe" as const, id: "pastry", qty: 2 }],
  },
];

function getItemStock(item: VisitorItem, inv: Inventory): number {
  if (item.type === "crop") return inv.harvested[item.id] || 0;
  if (item.type === "product") return inv.animalProducts?.[item.id] || 0;
  if (item.type === "factory") return inv.factoryProducts?.[item.id] || 0;
  return inv.recipeProducts?.[item.id] || 0;
}
function getItemBaseValue(item: VisitorItem): number {
  if (item.type === "crop")
    return CROPS.find((c) => c.id === item.id)?.value || 10;
  if (item.type === "product")
    return ANIMALS.find((a) => a.productId === item.id)?.productValue || 15;
  if (item.type === "factory")
    return MACHINES.find((m) => m.outputId === item.id)?.outputValue || 30;
  return RECIPES.find((r) => r.id === item.id)?.outputValue || 80;
}
function createVisitor(
  repStars: number,
  visitorBonus: number,
  charmBonus: number,
  machines: MachineState[],
): Visitor {
  const builtOutputs = MACHINES.filter((m) =>
    machines.find((ms) => ms.id === m.id && ms.built),
  ).map((m) => m.outputId);
  const available = VISITOR_TEMPLATES.filter((t) => {
    if (repStars < 3 && (t.emoji === "🌟" || t.emoji === "🍽️")) return false;
    if (repStars < 2 && t.emoji === "☕") return false;
    const nf = t.wants.some((w) => w.type === "factory");
    const nr = t.wants.some((w) => w.type === "recipe");
    if (nf && !builtOutputs.length) return false;
    if (nr && repStars < 2) return false;
    if (nf)
      return t.wants
        .filter((w) => w.type === "factory")
        .every((w) => builtOutputs.includes(w.id));
    return true;
  });
  const tmpl =
    available[Math.floor(Math.random() * available.length)] ||
    VISITOR_TEMPLATES[0];
  const totalBonus = visitorBonus + charmBonus / 100;
  const items: VisitorItem[] = tmpl.wants.map((w) => ({
    type: w.type,
    id: w.id,
    qty: w.qty,
    emoji:
      w.type === "crop"
        ? CROPS.find((c) => c.id === w.id)?.emoji || "🌾"
        : w.type === "product"
          ? ANIMALS.find((a) => a.productId === w.id)?.productEmoji || "🥚"
          : w.type === "factory"
            ? MACHINES.find((m) => m.outputId === w.id)?.outputEmoji || "📦"
            : RECIPES.find((r) => r.id === w.id)?.emoji || "🍳",
    name:
      w.type === "crop"
        ? CROPS.find((c) => c.id === w.id)?.name || w.id
        : w.type === "product"
          ? ANIMALS.find((a) => a.productId === w.id)?.productName || w.id
          : w.type === "factory"
            ? MACHINES.find((m) => m.outputId === w.id)?.outputName || w.id
            : RECIPES.find((r) => r.id === w.id)?.name || w.id,
    priceEach: Math.round(
      getItemBaseValue({ type: w.type, id: w.id } as any) * totalBonus,
    ),
  }));
  return {
    id: `v-${Date.now()}-${Math.random()}`,
    name: tmpl.name,
    emoji: tmpl.emoji,
    greeting: tmpl.greeting,
    items,
    arrivedAt: Date.now(),
    waitTime: 90,
  };
}
function canFulfillAny(v: Visitor, inv: Inventory) {
  return v.items.some((i) => getItemStock(i, inv) > 0);
}
function canFulfillAll(v: Visitor, inv: Inventory) {
  return v.items.every((i) => getItemStock(i, inv) >= i.qty);
}
function doSellToVisitor(
  v: Visitor,
  inv: Inventory,
): { newInventory: Inventory; earned: number } {
  let earned = 0;
  const nh = { ...inv.harvested },
    np = { ...(inv.animalProducts || {}) },
    nf = { ...(inv.factoryProducts || {}) },
    nr = { ...(inv.recipeProducts || {}) };
  for (const item of v.items) {
    const stock =
      item.type === "crop"
        ? nh[item.id] || 0
        : item.type === "product"
          ? np[item.id] || 0
          : item.type === "factory"
            ? nf[item.id] || 0
            : nr[item.id] || 0;
    const qty = Math.min(stock, item.qty);
    if (!qty) continue;
    earned += qty * item.priceEach;
    if (item.type === "crop") nh[item.id] = stock - qty;
    else if (item.type === "product") np[item.id] = stock - qty;
    else if (item.type === "factory") nf[item.id] = stock - qty;
    else nr[item.id] = stock - qty;
  }
  return {
    newInventory: {
      ...inv,
      coins: inv.coins + earned,
      harvested: nh,
      animalProducts: np,
      factoryProducts: nf,
      recipeProducts: nr,
    },
    earned,
  };
}

function advanceQuest(
  qs: QuestState,
  type: string,
  amount: number,
  targetId?: string,
): { newState: QuestState; justCompleted: string[] } {
  const justCompleted: string[] = [];
  const newActive = qs.active.map((aq) => {
    if (aq.completed) return aq;
    const tmpl = QUEST_TEMPLATES.find((t) => t.id === aq.templateId);
    if (!tmpl || tmpl.type !== type) return aq;
    if (tmpl.targetId && tmpl.targetId !== targetId) return aq;
    const np = aq.progress + amount;
    const completed = np >= tmpl.target;
    if (completed) justCompleted.push(aq.templateId);
    return {
      ...aq,
      progress: Math.min(np, tmpl.target),
      completed,
      completedAt: completed ? Date.now() : null,
    };
  });
  return { newState: { ...qs, active: newActive }, justCompleted };
}
function refreshCompleted(qs: QuestState, stars: number): QuestState {
  const newActive = qs.active.map((aq) => {
    if (!aq.completed) return aq;
    const used = qs.active.map((x) => x.templateId);
    const eligible = QUEST_TEMPLATES.filter(
      (t) => t.minStars <= stars && !used.includes(t.id),
    );
    if (!eligible.length) return aq;
    const pick = eligible[Math.floor(Math.random() * eligible.length)];
    return {
      templateId: pick.id,
      progress: 0,
      completed: false,
      completedAt: null,
    };
  });
  return { ...qs, active: newActive, lastRefresh: Date.now() };
}

// ─── Main Page ────────────────────────────────────────────────
export default function FarmPage() {
  // ─── Farmer avatar ──────────────────────────────────────────
  const FARMER_HOME = { x: -8, y: -8 };
  const { farmerState, triggerAction, celebrate } = useFarmer(FARMER_HOME);

  const [plots, setPlots] = useState<Plot[]>([]);
  const [inventory, setInventory] = useState<Inventory | null>(null);

  // ─── World state ─────────────────────────────────────────────
  const [forestState, setForestState] = useState<ForestState | null>(null);
  const [flowerState, setFlowerState] = useState<FlowerState | null>(null);
  const [shipState, setShipState] = useState<ShipState | null>(null);
  const [fishingState, setFishingState] = useState<FishingState | null>(null);
  const [weeklyMarket, setWeeklyMarket] = useState<WeeklyMarketState | null>(
    null,
  );
  const [animalHouses, setAnimalHouses] = useState<AnimalHouse[]>([]);
  const [machines, setMachines] = useState<MachineState[]>([]);
  const [crafting, setCrafting] = useState<CraftingState>({
    recipeId: null,
    startedAt: null,
    ready: false,
  });
  const [decorations, setDecorations] = useState<DecorationState>({
    unlockedIds: [],
  });
  const [leaderboard, setLeaderboard] = useState<LeaderboardStats>({
    totalCoinsEarned: 0,
    visitorsSatisfied: 0,
    questsCompleted: 0,
    factoryItemsProduced: 0,
    animalsFed: 0,
    recipiesCrafted: 0,
    bestDayCoins: 0,
    todayCoins: 0,
    todayDate: "",
    shipsSent: 0, // add this
    treesChopped: 0, // add this
    flowersGrown: 0, // add this
  });
  const [selectedPlotIndex, setSelectedPlotIndex] = useState<number | null>(
    null,
  );
  const [showSeedSelector, setShowSeedSelector] = useState(false);
  const [pendingCropId, setPendingCropId] = useState<string | null>(null);
  const [lastSaveTime, setLastSaveTime] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<{
    text: string;
    emoji: string;
  } | null>(null);
  const [stats, setStats] = useState<FarmStatsType>({
    totalPlots: 9,
    harvestedToday: 0,
    totalEarnings: 0,
  });
  const [harvestAnimation, setHarvestAnimation] = useState<{
    index: number;
    cropEmoji: string;
  } | null>(null);
  const [, setTick] = useState(0);
  const [weather, setWeather] = useState<Weather>({
    type: "sunny",
    startedAt: Date.now(),
    duration: WEATHER_DURATION,
  });
  const [weatherTimeLeft, setWeatherTimeLeft] = useState(WEATHER_DURATION);
  const [reputation, setReputation] = useState<Reputation>({
    points: 0,
    stars: 0,
    satisfied: 0,
    dismissed: 0,
  });
  const [questState, setQuestState] = useState<QuestState>({
    active: [],
    lastRefresh: 0,
  });
  const [showQuests, setShowQuests] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showRecipes, setShowRecipes] = useState(false);
  const [questToast, setQuestToast] = useState<{
    title: string;
    reward: number;
  } | null>(null);
  const [decToast, setDecToast] = useState<{
    name: string;
    emoji: string;
  } | null>(null);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [visitorTimers, setVisitorTimers] = useState<{ [id: string]: number }>(
    {},
  );
  const nextVisitorRef = useRef<number>(Date.now() + 60000);

  useEffect(() => {
    setPlots(loadPlots());
    const inv = loadInventory();
    setInventory(inv);
    setAnimalHouses(loadAnimalHouses());
    setMachines(loadMachines());
    setCrafting(loadCrafting());
    const dec = loadDecorations();
    setDecorations(dec);
    setLastSaveTime(getLastSaveTime());
    const rep = loadReputation();
    setReputation(rep);
    setWeather(loadWeather());
    setQuestState(loadQuestState(rep.stars));
    setLeaderboard(loadLeaderboard());
    // World state
    setForestState(loadForestState());
    setFlowerState(loadFlowerState());
    setShipState(loadShipState());
    setFishingState(loadFishingState());
    const market = loadWeeklyMarket();
    setWeeklyMarket(market);
  }, []);

  useEffect(() => {
    if (!plots.length || !inventory) return;
    const i = setInterval(() => {
      savePlots(plots);
      saveInventory(inventory);
      saveAnimalHouses(animalHouses);
      saveMachines(machines);
      saveCrafting(crafting);
      setLastSaveTime(Date.now());
    }, 30000);
    return () => clearInterval(i);
  }, [plots, inventory, animalHouses, machines, crafting]);

  useEffect(() => {
    if (!plots.length) return;
    const i = setInterval(() => {
      setPlots((cur) =>
        cur.map((plot) => {
          if (!plot.cropId || !plot.plantedAt) return plot;
          const crop = CROPS.find((c) => c.id === plot.cropId)!;
          return {
            ...plot,
            isHarvestable: isCropReady(plot.plantedAt, crop.growTime, weather),
            growthStage: calculateGrowthStage(
              plot.plantedAt,
              crop.growTime,
              weather,
            ),
          };
        }),
      );
    }, 1000);
    return () => clearInterval(i);
  }, [weather]);

  useEffect(() => {
    const i = setInterval(() => {
      setAnimalHouses((cur) =>
        cur.map((house) => ({
          ...house,
          animals: house.animals.map((a) => ({
            ...a,
            productReady: isAnimalProductReady(a),
          })),
        })),
      );
      setMachines((cur) =>
        cur.map((m) => ({ ...m, productReady: isMachineReady(m, m.id) })),
      );
      setCrafting((cur) =>
        cur.recipeId && cur.startedAt
          ? { ...cur, ready: isCraftingReady(cur) }
          : cur,
      );
      setTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    const i = setInterval(() => {
      setWeather((cur) => {
        const rem = Math.max(
          0,
          cur.duration - (Date.now() - cur.startedAt) / 1000,
        );
        setWeatherTimeLeft(Math.ceil(rem));
        if (rem <= 0) {
          const nt = randomWeather(cur.type);
          const nw = {
            type: nt,
            startedAt: Date.now(),
            duration: WEATHER_DURATION,
          };
          saveWeather(nw);
          const def = getWeatherDef(nt);
          showToast(`${def.emoji} Weather changed to ${def.label}!`, def.emoji);
          return nw;
        }
        return cur;
      });
    }, 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (!inventory) return;
    const i = setInterval(() => {
      const now = Date.now();
      const repLevel = getRepLevel(reputation.points);
      const charm = getCharmBonus(decorations.unlockedIds);
      if (now >= nextVisitorRef.current) {
        setVisitors((cur) => {
          if (cur.length >= 2) return cur;
          const v = createVisitor(
            reputation.stars,
            repLevel.visitorBonus,
            charm,
            machines,
          );
          nextVisitorRef.current = now + 60000;
          return [...cur, v];
        });
      }
      setVisitors((cur) =>
        cur.filter((v) => (now - v.arrivedAt) / 1000 < v.waitTime),
      );
      setVisitorTimers(() => {
        const u: { [id: string]: number } = {};
        visitors.forEach((v) => {
          u[v.id] = Math.max(
            0,
            Math.ceil(v.waitTime - (now - v.arrivedAt) / 1000),
          );
        });
        return u;
      });
    }, 1000);
    return () => clearInterval(i);
  }, [inventory, visitors, reputation, machines, decorations]);

  const showToast = (text: string, emoji: string) => {
    setToastMsg({ text, emoji });
    setTimeout(() => setToastMsg(null), 2500);
  };

  const checkAndUnlockDecorations = (
    lb: LeaderboardStats,
    rep: { stars: number },
    dec: DecorationState,
  ) => {
    const { newDecorations, newlyUnlocked } = checkMilestones(lb, rep, dec);
    if (newlyUnlocked.length > 0) {
      setDecorations(newDecorations);
      saveDecorations(newDecorations);
      const first = DECORATIONS.find((d) => d.id === newlyUnlocked[0])!;
      setDecToast({ name: first.name, emoji: first.emoji });
      setTimeout(() => setDecToast(null), 3500);
    }
  };

  const updateLB = (
    lb: LeaderboardStats,
    updates: Partial<LeaderboardStats>,
    earnedCoins = 0,
  ): LeaderboardStats => {
    let newLB = { ...lb, ...updates };
    if (earnedCoins > 0) newLB = addLeaderboardCoins(newLB, earnedCoins);
    saveLeaderboard(newLB);
    return newLB;
  };

  const progressQuest = (
    type: string,
    amount: number,
    targetId?: string,
    inv?: Inventory,
    rep?: Reputation,
    qs?: QuestState,
    lb?: LeaderboardStats,
  ): Inventory | undefined => {
    const cQS = qs || questState;
    const cRep = rep || reputation;
    const cLB = lb || leaderboard;
    const { newState, justCompleted } = advanceQuest(
      cQS,
      type,
      amount,
      targetId,
    );
    let updRep = { ...cRep };
    let bonus = 0;
    justCompleted.forEach((tId) => {
      const tmpl = QUEST_TEMPLATES.find((t) => t.id === tId)!;
      bonus += tmpl.reward;
      updRep = {
        ...updRep,
        points: updRep.points + tmpl.reputationReward,
        stars: getRepStars(updRep.points + tmpl.reputationReward),
      };
      setQuestToast({ title: tmpl.title, reward: tmpl.reward });
      setTimeout(() => setQuestToast(null), 3000);
    });
    const refreshed = refreshCompleted(newState, updRep.stars);
    setQuestState(refreshed);
    saveQuestState(refreshed);
    if (justCompleted.length > 0) {
      setReputation(updRep);
      saveReputation(updRep);
      const newLB = updateLB(cLB, {
        questsCompleted: cLB.questsCompleted + justCompleted.length,
      });
      setLeaderboard(newLB);
      checkAndUnlockDecorations(newLB, updRep, decorations);
      if (inv && bonus > 0) {
        const ni = { ...inv, coins: inv.coins + bonus };
        setInventory(ni);
        saveInventory(ni);
        return ni;
      }
    }
    return inv;
  };

  const handlePlotClick = (
    index: number,
    relPos?: { x: number; y: number },
  ) => {
    const plot = plots[index];
    if (pendingCropId && !plot.cropId) {
      if (relPos) triggerAction({ action: "planting", target: relPos });
      handlePlantSeed(pendingCropId, index);
      return;
    }
    const crop = CROPS.find((c) => c.id === plot.cropId);
    const isReady =
      plot.isHarvestable ||
      (plot.plantedAt &&
        crop &&
        isCropReady(plot.plantedAt, crop.growTime, weather));
    if (isReady) {
      if (!inventory) return;
      // Farmer walks to harvest
      if (relPos) triggerAction({ action: "harvesting", target: relPos });
      try {
        const { updatedPlot, updatedInventory, earnings } = harvestCrop(
          { ...plot, isHarvestable: true },
          inventory,
        );
        const newPlots = [...plots];
        newPlots[index] = updatedPlot;
        setPlots(newPlots);
        setStats((p) => ({
          ...p,
          harvestedToday: p.harvestedToday + 1,
          totalEarnings: p.totalEarnings + earnings,
        }));
        showToast(
          `Harvested ${crop?.name}! +${earnings} coins`,
          crop?.emoji || "🌾",
        );
        setHarvestAnimation({ index, cropEmoji: crop?.emoji || "🌾" });
        setTimeout(() => setHarvestAnimation(null), 1200);
        savePlots(newPlots);
        const newLB = updateLB(leaderboard, {}, earnings);
        setLeaderboard(newLB);
        checkAndUnlockDecorations(newLB, reputation, decorations);
        let inv =
          progressQuest("harvest_crop", 1, crop?.id, updatedInventory) ||
          updatedInventory;
        inv = progressQuest("harvest_any", 1, undefined, inv) || inv;
        setInventory(inv);
        saveInventory(inv);
      } catch (e) {
        console.error(e);
      }
    } else if (!plot.cropId) {
      setSelectedPlotIndex(index);
      setShowSeedSelector(true);
    }
  };

  const handleSeedSelect = (cropId: string) => {
    setPendingCropId(cropId);
    setShowSeedSelector(false);
    if (selectedPlotIndex !== null) handlePlantSeed(cropId, selectedPlotIndex);
  };

  const handlePlantSeed = (cropId: string, plotIndex: number) => {
    if (!inventory) return;
    try {
      const { updatedPlot, updatedInventory } = plantCrop(
        plots[plotIndex],
        cropId,
        inventory,
      );
      const newPlots = [...plots];
      newPlots[plotIndex] = updatedPlot;
      setPlots(newPlots);
      setInventory(updatedInventory);
      setSelectedPlotIndex(null);
      setPendingCropId(null);
      savePlots(newPlots);
      saveInventory(updatedInventory);
    } catch (e) {
      console.error(e);
    }
  };

  const handleFeedAnimal = (houseId: string, animalId: string) => {
    if (!inventory) return;
    try {
      const { updatedHouses, updatedInventory } = feedAnimal(
        animalHouses,
        houseId as any,
        animalId,
        inventory,
        weather,
      );
      const ad = ANIMALS.find((a) => a.houseType === houseId)!;
      setAnimalHouses(updatedHouses);
      saveAnimalHouses(updatedHouses);
      showToast(`Fed your ${ad.name}!`, ad.emoji);
      triggerAction({ action: "feeding", target: { x: 20, y: 20 } });
      const newLB = updateLB(leaderboard, {
        animalsFed: leaderboard.animalsFed + 1,
      });
      setLeaderboard(newLB);
      checkAndUnlockDecorations(newLB, reputation, decorations);
      const inv =
        progressQuest("feed_animal", 1, ad.id, updatedInventory) ||
        updatedInventory;
      setInventory(inv);
      saveInventory(inv);
    } catch (e: any) {
      showToast(e.message || "No feed!", "❌");
    }
  };

  const handleCollectProduct = (houseId: string, animalId: string) => {
    if (!inventory) return;
    try {
      const {
        updatedHouses,
        updatedInventory,
        productName,
        productEmoji,
        earnings,
      } = collectProduct(animalHouses, houseId as any, animalId, inventory);
      const ad = ANIMALS.find((a) => a.houseType === houseId)!;
      setAnimalHouses(updatedHouses);
      saveAnimalHouses(updatedHouses);
      setStats((p) => ({ ...p, totalEarnings: p.totalEarnings + earnings }));
      showToast(`Collected ${productName}! +${earnings} coins`, productEmoji);
      triggerAction({ action: "collecting", target: { x: 20, y: 20 } });
      const newLB = updateLB(leaderboard, {}, earnings);
      setLeaderboard(newLB);
      checkAndUnlockDecorations(newLB, reputation, decorations);
      const inv =
        progressQuest("collect_product", 1, ad.productId, updatedInventory) ||
        updatedInventory;
      setInventory(inv);
      saveInventory(inv);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartMachine = (machineId: string) => {
    if (!inventory) return;
    try {
      const { updatedMachines, updatedInventory } = startMachine(
        machines,
        machineId as any,
        inventory,
      );
      setMachines(updatedMachines);
      saveMachines(updatedMachines);
      const md = MACHINES.find((m) => m.id === machineId)!;
      showToast(`${md.name} started!`, md.emoji);
      const inv =
        progressQuest("use_machine", 1, machineId, updatedInventory) ||
        updatedInventory;
      setInventory(inv);
      saveInventory(inv);
    } catch (e: any) {
      showToast(e.message || "Cannot start!", "❌");
    }
  };

  const handleCollectMachineProduct = (machineId: string) => {
    if (!inventory) return;
    try {
      const {
        updatedMachines,
        updatedInventory,
        outputName,
        outputEmoji,
        earnings,
      } = collectMachineProduct(machines, machineId as any, inventory);
      setMachines(updatedMachines);
      saveMachines(updatedMachines);
      setStats((p) => ({ ...p, totalEarnings: p.totalEarnings + earnings }));
      showToast(`${outputName} ready! +${earnings} coins`, outputEmoji);
      triggerAction({ action: "processing", target: { x: 20, y: 50 } });
      const newLB = updateLB(
        leaderboard,
        { factoryItemsProduced: leaderboard.factoryItemsProduced + 1 },
        earnings,
      );
      setLeaderboard(newLB);
      checkAndUnlockDecorations(newLB, reputation, decorations);
      let inv =
        progressQuest("collect_factory", 1, undefined, updatedInventory) ||
        updatedInventory;
      setInventory(inv);
      saveInventory(inv);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartCrafting = (recipeId: string) => {
    if (!inventory || crafting.recipeId) return;
    try {
      const { updatedInventory, craftingState } = startCrafting(
        recipeId,
        inventory,
      );
      setCrafting(craftingState);
      saveCrafting(craftingState);
      showToast(
        `Crafting ${RECIPES.find((r) => r.id === recipeId)?.name}…`,
        RECIPES.find((r) => r.id === recipeId)?.emoji || "🍳",
      );
      setInventory(updatedInventory);
      saveInventory(updatedInventory);
    } catch (e: any) {
      showToast(e.message || "Missing ingredients!", "❌");
    }
  };

  const handleCollectRecipe = () => {
    if (!inventory || !crafting.recipeId || !crafting.ready) return;
    try {
      const { updatedInventory, recipeName, recipeEmoji, earnings } =
        collectCraftedRecipe(crafting.recipeId, inventory);
      showToast(`${recipeName} crafted! +${earnings} coins`, recipeEmoji);
      triggerAction({ action: "crafting", target: { x: 20, y: 70 } });
      setTimeout(() => celebrate(), 1500);
      const newCraft = { recipeId: null, startedAt: null, ready: false };
      setCrafting(newCraft);
      saveCrafting(newCraft);
      setStats((p) => ({ ...p, totalEarnings: p.totalEarnings + earnings }));
      const newLB = updateLB(
        leaderboard,
        { recipiesCrafted: leaderboard.recipiesCrafted + 1 },
        earnings,
      );
      setLeaderboard(newLB);
      checkAndUnlockDecorations(newLB, reputation, decorations);
      const inv =
        progressQuest("craft_recipe", 1, undefined, updatedInventory) ||
        updatedInventory;
      setInventory(inv);
      saveInventory(inv);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSellToVisitor = (visitorId: string) => {
    if (!inventory) return;
    const visitor = visitors.find((v) => v.id === visitorId);
    if (!visitor || !canFulfillAny(visitor, inventory)) return;
    const { newInventory, earned } = doSellToVisitor(visitor, inventory);
    setVisitors((cur) => cur.filter((v) => v.id !== visitorId));
    setStats((p) => ({ ...p, totalEarnings: p.totalEarnings + earned }));
    showToast(`Sold to ${visitor.name}! +${earned} coins`, visitor.emoji);
    celebrate();
    const newRep = {
      ...reputation,
      points: reputation.points + 10,
      stars: getRepStars(reputation.points + 10),
      satisfied: reputation.satisfied + 1,
    };
    setReputation(newRep);
    saveReputation(newRep);
    const newLB = updateLB(
      leaderboard,
      { visitorsSatisfied: leaderboard.visitorsSatisfied + 1 },
      earned,
    );
    setLeaderboard(newLB);
    checkAndUnlockDecorations(newLB, newRep, decorations);
    let inv =
      progressQuest("satisfy_visitor", 1, undefined, newInventory, newRep) ||
      newInventory;
    inv = progressQuest("earn_coins", earned, undefined, inv, newRep) || inv;
    setInventory(inv);
    saveInventory(inv);
  };

  const dismissVisitor = (visitorId: string) => {
    setVisitors((cur) => cur.filter((v) => v.id !== visitorId));
    const newRep = {
      ...reputation,
      points: Math.max(0, reputation.points - 2),
      dismissed: reputation.dismissed + 1,
    };
    newRep.stars = getRepStars(newRep.points);
    setReputation(newRep);
    saveReputation(newRep);
  };

  // ─── Ship ticker ──────────────────────────────────────────────
  useEffect(() => {
    if (!shipState) return;
    const interval = setInterval(() => {
      setShipState((prev) => {
        if (!prev) return prev;
        const now = Date.now();

        // Ship arrives — docked
        if (
          (prev.status === "at_sea" || prev.status === "returning") &&
          prev.returnsAt &&
          now >= prev.returnsAt
        ) {
          const order = generateShipOrder(
            reputation?.stars || 0,
            prev.totalShipsSent,
          );
          const newShip: ShipState = {
            ...prev,
            status: "docked",
            currentOrder: order,
            dockedAt: now,
            departsAt: now + SHIP_DOCK_DURATION * 1000,
            returnsAt: null,
          };
          saveShipState(newShip);
          return newShip;
        }

        // Ship departs if time runs out
        if (
          prev.status === "docked" &&
          prev.departsAt &&
          now >= prev.departsAt
        ) {
          const newShip: ShipState = {
            ...prev,
            status: "returning",
            currentOrder: null,
            dockedAt: null,
            departsAt: null,
            departedAt: now,
            returnsAt: now + SHIP_RETURN_DELAY * 1000,
          };
          saveShipState(newShip);
          return newShip;
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [shipState?.status, reputation?.stars]);

  // ─── Forest ticker (tree regrow) ──────────────────────────────
  useEffect(() => {
    if (!forestState) return;
    const interval = setInterval(() => {
      setForestState((prev) => {
        if (!prev) return prev;
        const now = Date.now();
        let changed = false;
        const trees = prev.trees.map((t) => {
          if (t.state === "chopped" && t.regrowsAt && now >= t.regrowsAt) {
            changed = true;
            return { ...t, state: "grown" as const, regrowsAt: null };
          }
          return t;
        });
        if (!changed) return prev;
        const next = { ...prev, trees };
        saveForestState(next);
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [forestState]);

  // ─── World handlers ───────────────────────────────────────────
  const handleChopTree = (treeId: string) => {
    if (!forestState || !inventory) return;
    const tree = forestState.trees.find((t) => t.id === treeId);
    if (!tree || tree.state !== "grown") return;
    const def = TREES.find((t) => t.id === tree.type);
    if (!def) return;

    // Give materials to inventory
    const newMaterials = {
      ...(inventory.forestMaterials || {}),
      [def.materialId]:
        (inventory.forestMaterials?.[def.materialId] || 0) + def.yield,
    };
    const newInv = { ...inventory, forestMaterials: newMaterials };
    setInventory(newInv);
    saveInventory(newInv);

    // Mark tree as chopped
    const newTrees = forestState.trees.map((t) =>
      t.id === treeId
        ? {
            ...t,
            state: "chopped" as const,
            regrowsAt: Date.now() + def.regrowTime * 1000,
          }
        : t,
    );
    const newForest = { ...forestState, trees: newTrees };
    setForestState(newForest);
    saveForestState(newForest);

    showToast(
      `Got ${def.yield} ${def.materialEmoji} ${def.materialName}!`,
      def.materialEmoji,
    );
    triggerAction({ action: "collecting", target: { x: 10, y: -20 } });
  };

  const handlePlantFlower = (plotId: string, flowerId: string) => {
    if (!flowerState || !inventory) return;
    const seedCount = inventory.flowers?.[flowerId] || 0;
    if (seedCount <= 0) return;

    const newPlots = flowerState.plots.map((p) =>
      p.id === plotId
        ? {
            ...p,
            flowerId: flowerId as FlowerType, // cast to FlowerType
            plantedAt: Date.now(),
            isHarvestable: false, // not isReady
          }
        : p,
    );
    const newFlower = { ...flowerState, plots: newPlots };
    setFlowerState(newFlower);
    saveFlowerState(newFlower);

    const newFlowers = {
      ...(inventory.flowers || {}),
      [flowerId]: seedCount - 1,
    };
    const newInv = { ...inventory, flowers: newFlowers };
    setInventory(newInv);
    saveInventory(newInv);

    const def = FLOWERS.find((f) => f.id === flowerId);
    showToast(`Planted ${def?.name}! 🌸`, def?.emoji || "🌸");
    triggerAction({ action: "planting", target: { x: 10, y: 60 } });
  };

  const handleHarvestFlower = (plotId: string) => {
    if (!flowerState || !inventory) return;
    const plot = flowerState.plots.find((p) => p.id === plotId);
    if (!plot?.flowerId || !plot.plantedAt) return;
    const def = FLOWERS.find((f) => f.id === plot.flowerId);
    if (!def) return;
    const elapsed = (Date.now() - plot.plantedAt) / 1000;
    if (elapsed < def.growTime) return;

    // Collect flower and earn coins
    const newPlots = flowerState.plots.map((p) =>
      p.id === plotId
        ? { ...p, flowerId: null, plantedAt: null, isReady: false }
        : p,
    );
    const newFlowerState = { ...flowerState, plots: newPlots };
    setFlowerState(newFlowerState);
    saveFlowerState(newFlowerState);

    const newInv = { ...inventory, coins: inventory.coins + def.value };
    setInventory(newInv);
    saveInventory(newInv);

    showToast(`Harvested ${def.name}! +${def.value} coins 🌸`, def.emoji);
    celebrate();
  };

  const handleLoadCargo = () => {
    if (!shipState || !inventory || !shipState.currentOrder) return;
    const order = shipState.currentOrder;

    // Deduct items from inventory
    let newInv = { ...inventory };
    for (const item of order.items) {
      if (item.type === "crop") {
        newInv = {
          ...newInv,
          harvested: {
            ...newInv.harvested,
            [item.id]: (newInv.harvested?.[item.id] || 0) - item.qty, // qty not quantity
          },
        };
      } else if (item.type === "animalProduct") {
        // not "animal"
        newInv = {
          ...newInv,
          animalProducts: {
            ...newInv.animalProducts,
            [item.id]: (newInv.animalProducts?.[item.id] || 0) - item.qty,
          },
        };
      } else if (item.type === "factoryProduct") {
        // not "factory"
        newInv = {
          ...newInv,
          factoryProducts: {
            ...newInv.factoryProducts,
            [item.id]: (newInv.factoryProducts?.[item.id] || 0) - item.qty,
          },
        };
      } else if (item.type === "recipeProduct") {
        // not "recipe"
        newInv = {
          ...newInv,
          recipeProducts: {
            ...newInv.recipeProducts,
            [item.id]: (newInv.recipeProducts?.[item.id] || 0) - item.qty,
          },
        };
      } else if (item.type === "forestMaterial") {
        // not "forest"
        newInv = {
          ...newInv,
          forestMaterials: {
            ...newInv.forestMaterials,
            [item.id]: (newInv.forestMaterials?.[item.id] || 0) - item.qty,
          },
        };
      }
    }

    // Add rewards from the rewards array
    let totalCoinReward = 0;
    const pendingGifts: ShipGift[] = [];

    for (const reward of order.rewards) {
      if (reward.type === "coins") {
        totalCoinReward += reward.amount;
      } else {
        pendingGifts.push(reward);
      }
    }

    newInv = { ...newInv, coins: newInv.coins + totalCoinReward };
    setInventory(newInv);
    saveInventory(newInv);

    // Update ship state
    const newShip: ShipState = {
      ...shipState,
      status: "at_sea",
      currentOrder: null,
      dockedAt: null,
      departsAt: null,
      departedAt: Date.now(),
      returnsAt: Date.now() + SHIP_RETURN_DELAY * 1000,
      pendingGifts,
      totalShipsSent: shipState.totalShipsSent + 1,
    };
    setShipState(newShip);
    saveShipState(newShip);

    showToast(`Ship sent! +${totalCoinReward} coins! ⛵`, "⛵");
    celebrate();
  };

  const handleClaimGifts = () => {
    if (!shipState || !inventory) return;
    let newInv = { ...inventory };

    for (const gift of shipState.pendingGifts) {
      if (gift.type === "flowerSeed") {
        // not "flower_seed"
        newInv = {
          ...newInv,
          flowers: {
            ...(newInv.flowers || {}),
            [gift.id!]: (newInv.flowers?.[gift.id!] || 0) + gift.amount,
          },
        };
      } else if (gift.type === "rareSeed") {
        // not "rare_seed"
        newInv = {
          ...newInv,
          seeds: {
            ...newInv.seeds,
            [gift.id!]: (newInv.seeds[gift.id!] || 0) + gift.amount,
          },
        };
      } else if (gift.type === "coins") {
        newInv = { ...newInv, coins: newInv.coins + gift.amount };
      } else if (gift.type === "forestSeed") {
        // if you have such type
        // handle forest seeds
      }
      // reputation and mystery can be handled similarly
    }
    setInventory(newInv);
    saveInventory(newInv);

    const newShip = { ...shipState, pendingGifts: [] };
    setShipState(newShip);
    saveShipState(newShip);

    showToast("Gifts claimed! 🎁", "🎁");
    celebrate();
  };

  // ─── Fishing ticker ───────────────────────────────────────────
  useEffect(() => {
    if (!fishingState) return;
    const interval = setInterval(() => {
      setFishingState((prev) => {
        if (!prev) return prev;
        const now = Date.now();

        // Casting — wait for bite
        if (prev.status === "casting" && prev.castAt) {
          const fish = pickFishForWeather(weather?.type || "sunny");
          const elapsed = (now - prev.castAt) / 1000;
          const waitTime =
            fish.minWait + Math.random() * (fish.maxWait - fish.minWait);
          if (elapsed >= waitTime) {
            const next = {
              ...prev,
              status: "biting" as const,
              biteAt: now,
              lastCaughtId: fish.id,
            };
            saveFishingState(next);
            return next;
          }
        }

        // Biting — check if window expired
        if (prev.status === "biting" && prev.biteAt) {
          const fish =
            FISH.find((f) => f.id === prev.lastCaughtId) ||
            pickFishForWeather(weather?.type || "sunny");
          const elapsed = (now - prev.biteAt) / 1000;
          if (elapsed >= fish.biteWindow) {
            const next = {
              ...prev,
              status: "idle" as const,
              castAt: null,
              biteAt: null,
            };
            saveFishingState(next);
            return next;
          }
        }
        return prev;
      });
    }, 500);
    return () => clearInterval(interval);
  }, [fishingState?.status, weather?.type]);

  // ─── Weekly market ticker ─────────────────────────────────────
  useEffect(() => {
    if (!weeklyMarket) return;
    const interval = setInterval(() => {
      setWeeklyMarket((prev) => {
        if (!prev) return prev;
        const now = Date.now();
        // Week expired — generate new market
        if (now >= prev.weekEndsAt) {
          const fresh = generateWeeklyMarket(reputation?.stars || 0);
          saveWeeklyMarket(fresh);
          return fresh;
        }
        // Flash buyer expired
        if (prev.flashBuyerId && prev.flashEndsAt && now >= prev.flashEndsAt) {
          const next = {
            ...prev,
            activeBuyers: prev.activeBuyers.filter(
              (b) => b.defId !== prev.flashBuyerId,
            ),
            flashBuyerId: null,
            flashEndsAt: null,
          };
          saveWeeklyMarket(next);
          return next;
        }
        // Maybe spawn flash buyer (15% chance per 30s check)
        return prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [weeklyMarket?.weekEndsAt, reputation?.stars]);

  // ─── Fishing handlers ─────────────────────────────────────────
  const handleCastLine = () => {
    if (!fishingState || fishingState.status !== "idle") return;
    const next: FishingState = {
      ...fishingState,
      status: "casting",
      castAt: Date.now(),
    };
    setFishingState(next);
    saveFishingState(next);
  };

  const handleCatchFish = (): { fishId: string; value: number } | null => {
    if (!fishingState || !inventory || fishingState.status !== "biting")
      return null;
    const fishId = fishingState.lastCaughtId;
    if (!fishId) return null;
    const def = FISH.find((f) => f.id === fishId);
    if (!def) return null;

    // Add fish to inventory
    const newFish = {
      ...(inventory.fish || {}),
      [fishId]: (inventory.fish?.[fishId] || 0) + 1,
    };
    const newInv = { ...inventory, fish: newFish };
    setInventory(newInv);
    saveInventory(newInv);

    // Reset fishing state
    const next: FishingState = {
      ...fishingState,
      status: "idle",
      castAt: null,
      biteAt: null,
      lastCaughtId: fishId,
      totalCaught: fishingState.totalCaught + 1,
    };
    setFishingState(next);
    saveFishingState(next);

    showToast(`Caught ${def.name}! 🎣`, def.emoji);
    triggerAction({ action: "collecting", target: { x: 10, y: 80 } });
    const isRare = def.rarity === "rare" || def.rarity === "epic";
    if (isRare) celebrate();

    return { fishId, value: def.value };
  };

  const handleMissFish = () => {
    if (!fishingState) return;
    const next: FishingState = {
      ...fishingState,
      status: "idle",
      castAt: null,
      biteAt: null,
    };
    setFishingState(next);
    saveFishingState(next);
  };

  // ─── Weekly market handler ────────────────────────────────────
  const handleSellToMarket = (buyerDefId: string, quantity: number) => {
    if (!weeklyMarket || !inventory) return;
    const def = WEEKLY_BUYERS.find((b) => b.id === buyerDefId);
    const buyer = weeklyMarket.activeBuyers.find((b) => b.defId === buyerDefId);
    if (!def || !buyer) return;

    const sellQty = Math.min(quantity, buyer.quantityLeft);
    const earned = sellQty * buyer.priceEach;

    // Deduct items from inventory
    let newInv = { ...inventory, coins: inventory.coins + earned };
    if (def.wantsType === "fish")
      newInv = {
        ...newInv,
        fish: {
          ...(newInv.fish || {}),
          [def.wantsId]: (newInv.fish?.[def.wantsId] || 0) - sellQty,
        },
      };
    if (def.wantsType === "crop")
      newInv = {
        ...newInv,
        harvested: {
          ...newInv.harvested,
          [def.wantsId]: (newInv.harvested?.[def.wantsId] || 0) - sellQty,
        },
      };
    if (def.wantsType === "animal")
      newInv = {
        ...newInv,
        animalProducts: {
          ...(newInv.animalProducts || {}),
          [def.wantsId]: (newInv.animalProducts?.[def.wantsId] || 0) - sellQty,
        },
      };
    if (def.wantsType === "factory")
      newInv = {
        ...newInv,
        factoryProducts: {
          ...(newInv.factoryProducts || {}),
          [def.wantsId]: (newInv.factoryProducts?.[def.wantsId] || 0) - sellQty,
        },
      };
    if (def.wantsType === "recipe")
      newInv = {
        ...newInv,
        recipeProducts: {
          ...(newInv.recipeProducts || {}),
          [def.wantsId]: (newInv.recipeProducts?.[def.wantsId] || 0) - sellQty,
        },
      };
    if (def.wantsType === "flower")
      newInv = {
        ...newInv,
        flowers: {
          ...(newInv.flowers || {}),
          [def.wantsId]: (newInv.flowers?.[def.wantsId] || 0) - sellQty,
        },
      };
    setInventory(newInv);
    saveInventory(newInv);

    // Update buyer quantity
    const updatedBuyers = weeklyMarket.activeBuyers.map((b) =>
      b.defId === buyerDefId
        ? { ...b, quantityLeft: b.quantityLeft - sellQty }
        : b,
    );
    const newMarket = {
      ...weeklyMarket,
      activeBuyers: updatedBuyers,
      totalSoldThisWeek: weeklyMarket.totalSoldThisWeek + sellQty,
    };
    setWeeklyMarket(newMarket);
    saveWeeklyMarket(newMarket);

    showToast(`Sold to ${def.name}! +${earned} coins 🎪`, def.emoji);
    celebrate();
  };

  if (!inventory) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="text-5xl"
        >
          🌱
        </motion.div>
      </div>
    );
  }

  const weatherDef = getWeatherDef(weather.type);
  const repLevel = getRepLevel(reputation.points);
  const nextLevel = getNextRepLevel(reputation.points);
  const repPct = nextLevel
    ? ((reputation.points - repLevel.minPoints) /
        (nextLevel.minPoints - repLevel.minPoints)) *
      100
    : 100;
  const activeQuestTemplates = questState.active
    .map((aq) => ({
      aq,
      tmpl: QUEST_TEMPLATES.find((t) => t.id === aq.templateId)!,
    }))
    .filter((x) => x.tmpl);
  const charmBonus = getCharmBonus(decorations.unlockedIds);
  const craftReady = crafting.ready || isCraftingReady(crafting);
  const craftProgress = getCraftingProgress(crafting);
  const craftTimeLeft = getCraftingTimeLeft(crafting);
  const lbRows = [
    {
      emoji: "💰",
      label: "Total Coins Earned",
      value: leaderboard.totalCoinsEarned,
    },
    { emoji: "🌟", label: "Best Day Coins", value: leaderboard.bestDayCoins },
    {
      emoji: "🤝",
      label: "Visitors Satisfied",
      value: leaderboard.visitorsSatisfied,
    },
    {
      emoji: "🏆",
      label: "Quests Completed",
      value: leaderboard.questsCompleted,
    },
    {
      emoji: "🏭",
      label: "Factory Items Made",
      value: leaderboard.factoryItemsProduced,
    },
    { emoji: "🐾", label: "Animals Fed", value: leaderboard.animalsFed },
    {
      emoji: "🍳",
      label: "Recipes Crafted",
      value: leaderboard.recipiesCrafted,
    },
  ];

  // ── Reusable card style helper ──────────────────────────────
  const card = (c: { bg: string; border: string; glow?: string }) => ({
    background: c.bg,
    backdropFilter: "blur(16px)",
    border: `1.5px solid ${c.border}`,
    borderRadius: "1.25rem",
    boxShadow: c.glow
      ? `0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 ${c.glow}`
      : "0 4px 24px rgba(0,0,0,0.4)",
  });

  return (
    <div
      className="max-w-3xl mx-auto px-4"
      style={{ paddingTop: "5rem", paddingBottom: "10rem" }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-3"
      >
        {/* ── Coins & Seeds ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.6rem",
          }}
        >
          {[
            {
              emoji: "💰",
              value: inventory.coins,
              label: "COINS",
              c: C.coins,
              vc: "#fbbf24",
              lc: "rgba(251,191,36,0.6)",
            },
            {
              emoji: "🌱",
              value: Object.values(inventory.seeds).reduce((a, b) => a + b, 0),
              label: "SEEDS",
              c: C.seeds,
              vc: "#4ade80",
              lc: "rgba(74,222,128,0.6)",
            },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                ...card({ bg: s.c.bg, border: s.c.border }),
                padding: "0.875rem 1.1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.7rem",
              }}
            >
              <span style={{ fontSize: "2rem" }}>{s.emoji}</span>
              <div>
                <div
                  style={{
                    color: s.vc,
                    fontSize: "1.5rem",
                    fontWeight: "900",
                    textShadow: `0 0 20px ${s.vc}55`,
                  }}
                >
                  {s.value}
                </div>
                <div
                  style={{
                    color: s.lc,
                    fontSize: "0.65rem",
                    fontWeight: "700",
                    letterSpacing: "0.06em",
                  }}
                >
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        <FarmStats stats={stats} lastSaveTime={lastSaveTime} />

        {/* ── Weather ── */}
        <motion.div
          animate={
            weatherTimeLeft <= 20 ? { opacity: [1, 0.5, 1] } : { opacity: 1 }
          }
          transition={
            weatherTimeLeft <= 20 ? { repeat: Infinity, duration: 0.8 } : {}
          }
          style={{
            ...card({
              bg: `rgba(15,30,15,0.85)`,
              border: `${weatherDef.color}45`,
            }),
            padding: "0.7rem 1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <span style={{ fontSize: "1.8rem" }}>{weatherDef.emoji}</span>
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.25rem",
              }}
            >
              <span
                style={{
                  color: weatherDef.color,
                  fontWeight: "800",
                  fontSize: "0.85rem",
                }}
              >
                {weatherDef.label}
              </span>
              <span
                style={{
                  color: "rgba(255,255,255,0.45)",
                  fontSize: "0.65rem",
                  fontWeight: "600",
                }}
              >
                ⏱ {Math.floor(weatherTimeLeft / 60)}:
                {String(weatherTimeLeft % 60).padStart(2, "0")}
              </span>
            </div>
            <div
              style={{
                height: "4px",
                background: "rgba(255,255,255,0.1)",
                borderRadius: "9999px",
                overflow: "hidden",
              }}
            >
              <motion.div
                animate={{
                  width: `${(weatherTimeLeft / WEATHER_DURATION) * 100}%`,
                }}
                transition={{ duration: 0.5 }}
                style={{
                  height: "100%",
                  background: weatherDef.color,
                  borderRadius: "9999px",
                  boxShadow: `0 0 8px ${weatherDef.color}`,
                }}
              />
            </div>
            <div
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: "0.62rem",
                marginTop: "0.2rem",
              }}
            >
              {weatherDef.description}
            </div>
          </div>
        </motion.div>

        {/* ── Reputation ── */}
        <div
          style={{
            ...card(C.rep),
            padding: "0.65rem 1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", gap: "0.15rem" }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                style={{
                  fontSize: "1rem",
                  opacity: i < reputation.stars ? 1 : 0.2,
                  filter:
                    i < reputation.stars ? "drop-shadow(0 0 4px gold)" : "none",
                }}
              >
                ⭐
              </span>
            ))}
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.25rem",
              }}
            >
              <span
                style={{
                  color: "#fbbf24",
                  fontWeight: "700",
                  fontSize: "0.75rem",
                }}
              >
                {repLevel.label}
              </span>
              {nextLevel && (
                <span
                  style={{ color: "rgba(251,191,36,0.5)", fontSize: "0.62rem" }}
                >
                  {reputation.points}/{nextLevel.minPoints} pts
                </span>
              )}
            </div>
            <div
              style={{
                height: "4px",
                background: "rgba(255,255,255,0.1)",
                borderRadius: "9999px",
                overflow: "hidden",
              }}
            >
              <motion.div
                animate={{ width: `${repPct}%` }}
                transition={{ duration: 0.6 }}
                style={{
                  height: "100%",
                  background: "linear-gradient(90deg,#fbbf24,#f59e0b)",
                  borderRadius: "9999px",
                  boxShadow: "0 0 8px rgba(251,191,36,0.5)",
                }}
              />
            </div>
          </div>
          <div
            style={{
              color: "rgba(251,191,36,0.65)",
              fontSize: "0.65rem",
              fontWeight: "700",
              whiteSpace: "nowrap",
            }}
          >
            +{Math.round(repLevel.visitorBonus * 100 - 100)}% tips
          </div>
        </div>

        {/* ── Farm Charm ── */}
        <div style={{ ...card(C.charm), padding: "0.6rem 1rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "0.5rem",
            }}
          >
            <span
              style={{
                color: C.charm.label,
                fontSize: "0.65rem",
                fontWeight: "800",
                letterSpacing: "0.06em",
                whiteSpace: "nowrap",
              }}
            >
              🌸 FARM CHARM
            </span>
            <div
              style={{
                flex: 1,
                height: "4px",
                background: "rgba(255,255,255,0.08)",
                borderRadius: "9999px",
                overflow: "hidden",
              }}
            >
              <motion.div
                animate={{ width: `${(charmBonus / MAX_CHARM_BONUS) * 100}%` }}
                transition={{ duration: 0.8 }}
                style={{
                  height: "100%",
                  background: "linear-gradient(90deg,#f9a8d4,#ec4899)",
                  borderRadius: "9999px",
                  boxShadow: "0 0 8px rgba(249,168,212,0.5)",
                }}
              />
            </div>
            <span
              style={{
                color: C.charm.label,
                fontSize: "0.65rem",
                fontWeight: "700",
                whiteSpace: "nowrap",
              }}
            >
              +{charmBonus}% tips
            </span>
          </div>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {DECORATIONS.map((dec) => {
              const unlocked = decorations.unlockedIds.includes(dec.id);
              return (
                <motion.div
                  key={dec.id}
                  animate={unlocked ? { scale: [1, 1.2, 1] } : {}}
                  transition={unlocked ? { duration: 0.5 } : {}}
                  title={
                    unlocked
                      ? `${dec.name} (+${dec.visitorBonus}% tips)`
                      : `🔒 ${dec.milestone.description}`
                  }
                  style={{
                    width: "2.1rem",
                    height: "2.1rem",
                    borderRadius: "0.5rem",
                    background: unlocked
                      ? "rgba(249,168,212,0.15)"
                      : "rgba(255,255,255,0.03)",
                    border: `1px solid ${unlocked ? "rgba(249,168,212,0.4)" : "rgba(255,255,255,0.08)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: unlocked ? "1.1rem" : "0.9rem",
                    opacity: unlocked ? 1 : 0.25,
                    filter: unlocked ? "none" : "grayscale(1)",
                    boxShadow: unlocked
                      ? "0 0 8px rgba(249,168,212,0.25)"
                      : "none",
                  }}
                >
                  {dec.emoji}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ── Pending seed banner ── */}
        <AnimatePresence>
          {pendingCropId && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              style={{
                background: "rgba(20,50,18,0.9)",
                border: "1.5px solid rgba(74,222,128,0.4)",
                borderRadius: "0.875rem",
                padding: "0.65rem 1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backdropFilter: "blur(12px)",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <span style={{ fontSize: "1.3rem" }}>
                  {CROPS.find((c) => c.id === pendingCropId)?.emoji}
                </span>
                <span
                  style={{
                    color: "#a7f3d0",
                    fontSize: "0.82rem",
                    fontWeight: "600",
                  }}
                >
                  Click an empty plot to plant{" "}
                  <strong>
                    {CROPS.find((c) => c.id === pendingCropId)?.name}
                  </strong>
                </span>
              </div>
              <button
                onClick={() => {
                  setPendingCropId(null);
                  setSelectedPlotIndex(null);
                }}
                style={{
                  color: "rgba(167,243,208,0.5)",
                  fontSize: "1.1rem",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══ SIDE-BY-SIDE ═══ */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.75rem",
            alignItems: "start",
          }}
        >
          {/* LEFT — Forest + Crop Grid */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* Forest background */}
            {forestState && (
              <ForestBackground
                forestState={forestState}
                inventory={inventory}
                onChopTree={handleChopTree}
              />
            )}
            {/* Crop Grid */}
            <div
              style={{
                ...card(C.farm),
                padding: "0.875rem",
                borderRadius: forestState ? "0 0 1rem 1rem" : "1rem",
                borderTop: forestState ? "none" : undefined,
              }}
            >
              <div style={{ marginBottom: "0.6rem" }}>
                <span
                  style={{
                    color: C.farm.label,
                    fontSize: "0.68rem",
                    fontWeight: "800",
                    letterSpacing: "0.08em",
                  }}
                >
                  🌾 YOUR FARM
                </span>
              </div>
              <FarmGrid
                plots={plots}
                onPlotClick={handlePlotClick}
                selectedPlotIndex={selectedPlotIndex}
                pendingCropId={pendingCropId}
                harvestAnimation={harvestAnimation}
                farmerState={farmerState}
              />
            </div>
          </div>

          {/* RIGHT — Animals + Factories */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            {/* ANIMAL YARD */}
            <div style={{ ...card(C.animals), padding: "0.875rem" }}>
              <div style={{ marginBottom: "0.6rem" }}>
                <span
                  style={{
                    color: C.animals.label,
                    fontSize: "0.68rem",
                    fontWeight: "800",
                    letterSpacing: "0.08em",
                  }}
                >
                  🐾 ANIMAL YARD
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                {ANIMAL_HOUSES.map((houseDef) => {
                  const house = animalHouses.find((h) => h.id === houseDef.id);
                  const animalDef = ANIMALS.find(
                    (a) => a.houseType === houseDef.id,
                  )!;
                  if (!house) return null;
                  return (
                    <div
                      key={houseDef.id}
                      style={{
                        background: house.built
                          ? "rgba(65,35,10,0.7)"
                          : "rgba(25,12,4,0.5)",
                        border: `1.5px solid ${house.built ? "rgba(251,146,60,0.35)" : "rgba(255,255,255,0.07)"}`,
                        borderRadius: "0.875rem",
                        padding: "0.75rem",
                        opacity: house.built ? 1 : 0.55,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          marginBottom: house.built ? "0.6rem" : "0",
                        }}
                      >
                        <span style={{ fontSize: "1.4rem" }}>
                          {houseDef.emoji}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              color: "#fef3c7",
                              fontWeight: "700",
                              fontSize: "0.82rem",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {houseDef.name}
                          </div>
                          <div
                            style={{
                              color: house.built
                                ? "rgba(251,146,60,0.7)"
                                : "rgba(255,255,255,0.3)",
                              fontSize: "0.62rem",
                            }}
                          >
                            {house.built
                              ? `${animalDef.feedCropEmoji} ${animalDef.feedCropName} · ${animalDef.productEmoji} $${animalDef.productValue}`
                              : "Not built — visit Shop"}
                          </div>
                        </div>
                        {house.built && (
                          <span
                            style={{
                              background: "rgba(251,146,60,0.15)",
                              border: "1px solid rgba(251,146,60,0.3)",
                              borderRadius: "0.3rem",
                              padding: "0.15rem 0.4rem",
                              color: "#fb923c",
                              fontSize: "0.58rem",
                              fontWeight: "700",
                            }}
                          >
                            {house.animals.length}/{houseDef.maxAnimals}
                          </span>
                        )}
                      </div>
                      {house.built && (
                        <div
                          style={{
                            display: "flex",
                            gap: "0.45rem",
                            flexWrap: "wrap",
                          }}
                        >
                          {house.animals.map((animal) => {
                            const isReady = isAnimalProductReady(animal);
                            const isHungry = isAnimalHungry(animal);
                            const timeLeft = getAnimalTimeLeft(animal);
                            const hasFeed =
                              (inventory.harvested[animalDef.feedCropId] || 0) >
                              0;
                            return (
                              <motion.div
                                key={animal.id}
                                whileHover={{
                                  scale: isReady || isHungry ? 1.08 : 1,
                                }}
                                whileTap={{
                                  scale: isReady || isHungry ? 0.93 : 1,
                                }}
                                onClick={() => {
                                  if (isReady)
                                    handleCollectProduct(
                                      houseDef.id,
                                      animal.id,
                                    );
                                  else if (isHungry)
                                    handleFeedAnimal(houseDef.id, animal.id);
                                }}
                                style={{
                                  position: "relative",
                                  background: isReady
                                    ? "rgba(120,53,15,0.8)"
                                    : isHungry
                                      ? "rgba(200,30,30,0.2)"
                                      : "rgba(65,35,10,0.5)",
                                  border: `2px solid ${isReady ? "rgba(251,191,36,0.8)" : isHungry ? "rgba(248,113,113,0.6)" : "rgba(251,146,60,0.3)"}`,
                                  borderRadius: "0.75rem",
                                  padding: "0.55rem 0.5rem",
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: "0.15rem",
                                  minWidth: "58px",
                                  cursor:
                                    isReady || isHungry ? "pointer" : "default",
                                  boxShadow: isReady
                                    ? "0 0 16px rgba(251,191,36,0.3)"
                                    : isHungry
                                      ? "0 0 12px rgba(248,113,113,0.2)"
                                      : "none",
                                }}
                              >
                                {isReady && (
                                  <motion.div
                                    animate={{ y: [0, -5, 0] }}
                                    transition={{
                                      repeat: Infinity,
                                      duration: 1.1,
                                    }}
                                    style={{
                                      position: "absolute",
                                      top: "-1.1rem",
                                      fontSize: "1.1rem",
                                      pointerEvents: "none",
                                    }}
                                  >
                                    🧺
                                  </motion.div>
                                )}
                                {isHungry && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.5 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    style={{
                                      position: "absolute",
                                      top: "-1.7rem",
                                      left: "50%",
                                      transform: "translateX(-50%)",
                                      background: "rgba(255,255,255,0.98)",
                                      borderRadius: "0.75rem",
                                      padding: "0.12rem 0.4rem",
                                      whiteSpace: "nowrap",
                                      border: "1px solid rgba(0,0,0,0.1)",
                                      boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "0.1rem",
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: "0.55rem",
                                        opacity: 0.4,
                                      }}
                                    >
                                      💭
                                    </span>
                                    <span style={{ fontSize: "0.85rem" }}>
                                      {animalDef.feedCropEmoji}
                                    </span>
                                    <span
                                      style={{
                                        fontSize: "0.55rem",
                                        color: "#666",
                                        fontWeight: "700",
                                      }}
                                    >
                                      ?
                                    </span>
                                  </motion.div>
                                )}
                                <motion.span
                                  animate={
                                    isReady ? { scale: [1, 1.1, 1] } : {}
                                  }
                                  transition={
                                    isReady
                                      ? { repeat: Infinity, duration: 1.8 }
                                      : {}
                                  }
                                  style={{ fontSize: "1.75rem", lineHeight: 1 }}
                                >
                                  {animalDef.emoji}
                                </motion.span>
                                {isReady ? (
                                  <div
                                    style={{
                                      fontSize: "0.5rem",
                                      fontWeight: "800",
                                      color: "#fbbf24",
                                    }}
                                  >
                                    {animalDef.productEmoji} TAP!
                                  </div>
                                ) : isHungry ? (
                                  <div
                                    style={{
                                      fontSize: "0.5rem",
                                      fontWeight: "700",
                                      color: hasFeed
                                        ? "#fca5a5"
                                        : "rgba(248,113,113,0.45)",
                                    }}
                                  >
                                    {hasFeed ? "FEED ME" : "NO FEED"}
                                  </div>
                                ) : timeLeft > 0 ? (
                                  <div
                                    style={{
                                      fontSize: "0.5rem",
                                      color: "rgba(251,146,60,0.8)",
                                      fontWeight: "700",
                                    }}
                                  >
                                    {timeLeft > 60
                                      ? `${Math.floor(timeLeft / 60)}m${timeLeft % 60}s`
                                      : `${timeLeft}s`}
                                  </div>
                                ) : null}
                              </motion.div>
                            );
                          })}
                          {Array.from({
                            length: houseDef.maxAnimals - house.animals.length,
                          }).map((_, i) => (
                            <div
                              key={`e-${i}`}
                              style={{
                                background: "rgba(25,12,4,0.4)",
                                border: "1px dashed rgba(251,146,60,0.15)",
                                borderRadius: "0.75rem",
                                padding: "0.55rem 0.5rem",
                                minWidth: "58px",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "0.15rem",
                                opacity: 0.4,
                              }}
                            >
                              <span style={{ fontSize: "1.2rem" }}>➕</span>
                              <span
                                style={{
                                  fontSize: "0.45rem",
                                  color: "rgba(255,255,255,0.3)",
                                }}
                              >
                                Shop
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* FACTORIES */}
            <div style={{ ...card(C.factory), padding: "0.875rem" }}>
              <div style={{ marginBottom: "0.6rem" }}>
                <span
                  style={{
                    color: C.factory.label,
                    fontSize: "0.68rem",
                    fontWeight: "800",
                    letterSpacing: "0.08em",
                  }}
                >
                  🏭 FACTORIES
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                {MACHINES.map((machineDef) => {
                  const machine = machines.find((m) => m.id === machineDef.id);
                  if (!machine) return null;
                  const isReady =
                    machine.productReady ||
                    isMachineReady(machine, machineDef.id);
                  const isProcessing = machine.processing && !isReady;
                  const timeLeft = getMachineTimeLeft(machine, machineDef.id);
                  const progress = getMachineProgress(machine, machineDef.id);
                  const hasInput =
                    machineDef.inputType === "crop"
                      ? (inventory.harvested[machineDef.inputId] || 0) > 0
                      : (inventory.animalProducts?.[machineDef.inputId] || 0) >
                        0;
                  const canStart =
                    machine.built && !isProcessing && !isReady && hasInput;
                  return (
                    <div
                      key={machineDef.id}
                      style={{
                        background: machine.built
                          ? "rgba(55,20,80,0.6)"
                          : "rgba(18,8,28,0.5)",
                        border: `1.5px solid ${machine.built ? "rgba(167,139,250,0.4)" : "rgba(255,255,255,0.07)"}`,
                        borderRadius: "0.875rem",
                        padding: "0.75rem",
                        opacity: machine.built ? 1 : 0.55,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          marginBottom: machine.built ? "0.55rem" : 0,
                        }}
                      >
                        <span style={{ fontSize: "1.4rem" }}>
                          {machineDef.emoji}
                        </span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              color: "#f0fdf4",
                              fontWeight: "700",
                              fontSize: "0.82rem",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {machineDef.name}
                          </div>
                          <div
                            style={{
                              color: machine.built
                                ? "rgba(167,139,250,0.7)"
                                : "rgba(255,255,255,0.3)",
                              fontSize: "0.62rem",
                            }}
                          >
                            {machine.built
                              ? `${machineDef.inputEmoji} → ${machineDef.outputEmoji} $${machineDef.outputValue}`
                              : "Not built — visit Shop"}
                          </div>
                        </div>
                        {machine.built && (
                          <span
                            style={{
                              background: isReady
                                ? "rgba(251,191,36,0.2)"
                                : isProcessing
                                  ? "rgba(167,139,250,0.2)"
                                  : "rgba(255,255,255,0.06)",
                              border: `1px solid ${isReady ? "rgba(251,191,36,0.5)" : isProcessing ? "rgba(167,139,250,0.5)" : "rgba(255,255,255,0.1)"}`,
                              borderRadius: "0.4rem",
                              padding: "0.15rem 0.4rem",
                              color: isReady
                                ? "#fbbf24"
                                : isProcessing
                                  ? "#c4b5fd"
                                  : "rgba(255,255,255,0.3)",
                              fontSize: "0.58rem",
                              fontWeight: "700",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {isReady
                              ? "✓ READY"
                              : isProcessing
                                ? "⚙ RUN"
                                : "IDLE"}
                          </span>
                        )}
                      </div>
                      {machine.built && (
                        <>
                          {isProcessing && (
                            <div style={{ marginBottom: "0.5rem" }}>
                              <div
                                style={{
                                  height: "4px",
                                  background: "rgba(255,255,255,0.08)",
                                  borderRadius: "9999px",
                                  overflow: "hidden",
                                  marginBottom: "0.25rem",
                                }}
                              >
                                <motion.div
                                  animate={{ width: `${progress}%` }}
                                  transition={{ duration: 0.5 }}
                                  style={{
                                    height: "100%",
                                    borderRadius: "9999px",
                                    background:
                                      "linear-gradient(90deg,#7c3aed,#a78bfa)",
                                    boxShadow: "0 0 8px rgba(167,139,250,0.5)",
                                  }}
                                />
                              </div>
                              <div
                                style={{
                                  color: "rgba(167,139,250,0.75)",
                                  fontSize: "0.58rem",
                                  fontWeight: "700",
                                  textAlign: "center",
                                }}
                              >
                                ⏱ {timeLeft}s remaining
                              </div>
                            </div>
                          )}
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            {isReady ? (
                              <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() =>
                                  handleCollectMachineProduct(machineDef.id)
                                }
                                style={{
                                  flex: 1,
                                  padding: "0.5rem",
                                  borderRadius: "0.625rem",
                                  border: "none",
                                  fontWeight: "800",
                                  fontSize: "0.75rem",
                                  cursor: "pointer",
                                  background:
                                    "linear-gradient(135deg,rgba(251,191,36,0.95),rgba(202,138,4,0.95))",
                                  color: "#0a0f0a",
                                  boxShadow: "0 0 16px rgba(251,191,36,0.3)",
                                }}
                              >
                                🧺 Collect {machineDef.outputEmoji} +$
                                {machineDef.outputValue}
                              </motion.button>
                            ) : isProcessing ? (
                              <div
                                style={{
                                  flex: 1,
                                  padding: "0.5rem",
                                  borderRadius: "0.625rem",
                                  background: "rgba(167,139,250,0.1)",
                                  border: "1px solid rgba(167,139,250,0.2)",
                                  textAlign: "center",
                                  color: "#c4b5fd",
                                  fontSize: "0.72rem",
                                  fontWeight: "600",
                                }}
                              >
                                ⚙️ Processing {machineDef.inputEmoji} →{" "}
                                {machineDef.outputEmoji}
                              </div>
                            ) : (
                              <motion.button
                                whileHover={canStart ? { scale: 1.04 } : {}}
                                whileTap={canStart ? { scale: 0.96 } : {}}
                                onClick={() =>
                                  canStart && handleStartMachine(machineDef.id)
                                }
                                disabled={!canStart}
                                style={{
                                  flex: 1,
                                  padding: "0.5rem",
                                  borderRadius: "0.625rem",
                                  border: "none",
                                  fontWeight: "700",
                                  fontSize: "0.75rem",
                                  cursor: canStart ? "pointer" : "not-allowed",
                                  background: canStart
                                    ? "linear-gradient(135deg,#7c3aed,#6d28d9)"
                                    : "rgba(20,10,35,0.5)",
                                  color: canStart
                                    ? "white"
                                    : "rgba(255,255,255,0.25)",
                                }}
                              >
                                {canStart
                                  ? `▶ Process ${machineDef.inputEmoji}`
                                  : `Need ${machineDef.inputEmoji}`}
                              </motion.button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── Toasts ── */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -20 }}
              style={{
                position: "fixed",
                bottom: "7rem",
                left: "50%",
                transform: "translateX(-50%)",
                background:
                  "linear-gradient(135deg,rgba(22,163,74,0.97),rgba(16,185,129,0.97))",
                backdropFilter: "blur(16px)",
                borderRadius: "1rem",
                padding: "0.875rem 1.75rem",
                color: "white",
                zIndex: 50,
                border: "1px solid rgba(74,222,128,0.5)",
                whiteSpace: "nowrap",
                boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.4 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  fontSize: "0.95rem",
                  fontWeight: "700",
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>{toastMsg.emoji}</span>
                {toastMsg.text}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {questToast && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: -30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -30 }}
              style={{
                position: "fixed",
                top: "5rem",
                left: "50%",
                transform: "translateX(-50%)",
                background:
                  "linear-gradient(135deg,rgba(234,179,8,0.98),rgba(202,138,4,0.98))",
                backdropFilter: "blur(16px)",
                borderRadius: "1rem",
                padding: "0.875rem 1.75rem",
                color: "#0a0f0a",
                zIndex: 55,
                border: "1px solid rgba(251,191,36,0.6)",
                whiteSpace: "nowrap",
                boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  fontSize: "0.95rem",
                  fontWeight: "800",
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>🌟</span>Quest Complete:{" "}
                {questToast.title}!
                <span
                  style={{
                    background: "rgba(0,0,0,0.12)",
                    borderRadius: "0.5rem",
                    padding: "0.1rem 0.5rem",
                  }}
                >
                  +{questToast.reward}💰
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {decToast && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: -30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -30 }}
              style={{
                position: "fixed",
                top: "8rem",
                left: "50%",
                transform: "translateX(-50%)",
                background:
                  "linear-gradient(135deg,rgba(236,72,153,0.98),rgba(219,39,119,0.98))",
                backdropFilter: "blur(16px)",
                borderRadius: "1rem",
                padding: "0.875rem 1.75rem",
                color: "white",
                zIndex: 54,
                border: "1px solid rgba(249,168,212,0.6)",
                whiteSpace: "nowrap",
                boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  fontSize: "0.95rem",
                  fontWeight: "800",
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>{decToast.emoji}</span>New
                Decoration Unlocked: {decToast.name}! 🎉
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Seed Selector */}
        <AnimatePresence>
          {showSeedSelector && (
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              style={{
                position: "fixed",
                bottom: "5rem",
                left: "50%",
                transform: "translateX(-50%)",
                width: "min(480px,92vw)",
                background: "rgba(12,25,12,0.98)",
                backdropFilter: "blur(20px)",
                borderRadius: "1.5rem",
                padding: "1.25rem",
                zIndex: 40,
                border: "1.5px solid rgba(74,222,128,0.3)",
                boxShadow: "0 30px 60px rgba(0,0,0,0.7)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.875rem",
                }}
              >
                <h3
                  style={{
                    color: "#a7f3d0",
                    fontWeight: "800",
                    fontSize: "1rem",
                    margin: 0,
                  }}
                >
                  🌱 Choose a Seed
                </h3>
                <button
                  onClick={() => {
                    setShowSeedSelector(false);
                    setSelectedPlotIndex(null);
                  }}
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "none",
                    borderRadius: "50%",
                    width: "1.75rem",
                    height: "1.75rem",
                    color: "#86efac",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✕
                </button>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "0.6rem",
                }}
              >
                {CROPS.map((crop) => {
                  const available = (inventory.seeds[crop.id] || 0) > 0;
                  return (
                    <motion.button
                      key={crop.id}
                      whileHover={available ? { scale: 1.03 } : {}}
                      whileTap={available ? { scale: 0.97 } : {}}
                      onClick={() => available && handleSeedSelect(crop.id)}
                      disabled={!available}
                      style={{
                        background: available
                          ? "rgba(20,50,18,0.85)"
                          : "rgba(10,20,10,0.5)",
                        border: available
                          ? "1.5px solid rgba(74,222,128,0.3)"
                          : "1px solid rgba(255,255,255,0.06)",
                        borderRadius: "0.75rem",
                        padding: "0.75rem",
                        cursor: available ? "pointer" : "not-allowed",
                        opacity: available ? 1 : 0.4,
                        display: "flex",
                        alignItems: "center",
                        gap: "0.6rem",
                        textAlign: "left",
                      }}
                    >
                      <span style={{ fontSize: "1.75rem" }}>{crop.emoji}</span>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            color: "#f0fdf4",
                            fontWeight: "700",
                            fontSize: "0.8rem",
                          }}
                        >
                          {crop.name}
                        </div>
                        <div
                          style={{
                            color: "rgba(251,191,36,0.6)",
                            fontSize: "0.65rem",
                          }}
                        >
                          ⏱ {crop.growTime}s
                        </div>
                        <div
                          style={{
                            color: available
                              ? "#4ade80"
                              : "rgba(255,100,100,0.5)",
                            fontSize: "0.65rem",
                          }}
                        >
                          {inventory.seeds[crop.id] || 0} left
                        </div>
                      </div>
                      {available && (
                        <div
                          style={{
                            background: "rgba(74,222,128,0.12)",
                            border: "1px solid rgba(74,222,128,0.25)",
                            borderRadius: "0.4rem",
                            padding: "0.15rem 0.4rem",
                            color: "#4ade80",
                            fontSize: "0.6rem",
                            fontWeight: "700",
                          }}
                        >
                          +{crop.value}💰
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ═══ FLOWER CORNER ═══ */}
        {flowerState && (
          <FlowerCorner
            flowerState={flowerState}
            inventory={inventory}
            onPlantFlower={handlePlantFlower}
            onHarvestFlower={handleHarvestFlower}
          />
        )}

        {/* ═══ FISHING POND ═══ */}
        {fishingState && weather && (
          <FishingPond
            fishingState={fishingState}
            inventory={inventory}
            weather={weather.type}
            onCast={handleCastLine}
            onCatch={handleCatchFish}
            onMiss={handleMissFish}
          />
        )}

        {/* ═══ WEEKLY MARKET ═══ */}
        {weeklyMarket && (
          <WeeklyMarket
            marketState={weeklyMarket}
            inventory={inventory}
            onSellToBuyer={handleSellToMarket}
          />
        )}

        {/* ═══ OCEAN HARBOR ═══ */}
        {shipState && (
          <OceanHarbor
            shipState={shipState}
            inventory={inventory}
            onLoadCargo={handleLoadCargo}
            onClaimGifts={handleClaimGifts}
          />
        )}
      </motion.div>

      {/* ═══ VISITOR CARDS ═══ */}
      <div
        style={{
          position: "fixed",
          bottom: "5rem",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 45,
          display: "flex",
          flexDirection: "row",
          gap: "0.75rem",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        <AnimatePresence>
          {visitors.map((visitor) => {
            const timeLeft = visitorTimers[visitor.id] ?? visitor.waitTime;
            const pct = (timeLeft / visitor.waitTime) * 100;
            const hasAll = canFulfillAll(visitor, inventory);
            const hasAny = canFulfillAny(visitor, inventory);
            const timerColor =
              pct > 60 ? "#4ade80" : pct > 30 ? "#fbbf24" : "#f87171";
            const totalEarn = visitor.items.reduce(
              (sum, item) =>
                sum +
                Math.min(getItemStock(item, inventory), item.qty) *
                  item.priceEach,
              0,
            );
            return (
              <motion.div
                key={visitor.id}
                initial={{ opacity: 0, y: 80, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 80, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                style={{
                  width: "260px",
                  background: "rgba(12,22,12,0.98)",
                  backdropFilter: "blur(20px)",
                  borderRadius: "1.25rem",
                  border: `1.5px solid ${hasAll ? "rgba(251,191,36,0.6)" : hasAny ? "rgba(251,191,36,0.25)" : "rgba(255,255,255,0.1)"}`,
                  boxShadow: hasAll
                    ? "0 0 24px rgba(251,191,36,0.2),0 16px 40px rgba(0,0,0,0.6)"
                    : "0 16px 40px rgba(0,0,0,0.6)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "3px",
                    background: "rgba(255,255,255,0.06)",
                  }}
                >
                  <motion.div
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.5 }}
                    style={{
                      height: "100%",
                      background: timerColor,
                      boxShadow: `0 0 6px ${timerColor}`,
                    }}
                  />
                </div>
                <div style={{ padding: "0.875rem" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "0.6rem",
                      marginBottom: "0.6rem",
                    }}
                  >
                    <div
                      style={{
                        width: "2.75rem",
                        height: "2.75rem",
                        borderRadius: "50%",
                        background: "rgba(40,22,5,0.7)",
                        border: "2px solid rgba(251,191,36,0.35)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.4rem",
                        flexShrink: 0,
                      }}
                    >
                      {visitor.emoji}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div
                          style={{
                            color: "#f0fdf4",
                            fontWeight: "800",
                            fontSize: "0.85rem",
                          }}
                        >
                          {visitor.name}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                            background: "rgba(255,255,255,0.07)",
                            borderRadius: "9999px",
                            padding: "0.15rem 0.5rem",
                          }}
                        >
                          <span style={{ fontSize: "0.6rem" }}>⏱</span>
                          <span
                            style={{
                              color: timerColor,
                              fontSize: "0.7rem",
                              fontWeight: "800",
                            }}
                          >
                            {timeLeft}s
                          </span>
                        </div>
                      </div>
                      <div
                        style={{
                          color: "rgba(251,191,36,0.55)",
                          fontSize: "0.65rem",
                          fontStyle: "italic",
                          lineHeight: 1.3,
                        }}
                      >
                        "{visitor.greeting}"
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.3rem",
                      marginBottom: "0.7rem",
                    }}
                  >
                    {visitor.items.map((item, idx) => {
                      const stock = getItemStock(item, inventory);
                      const canSell = stock > 0;
                      const hasEnough = stock >= item.qty;
                      return (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            background: hasEnough
                              ? "rgba(22,50,22,0.7)"
                              : canSell
                                ? "rgba(50,35,5,0.6)"
                                : "rgba(255,255,255,0.03)",
                            border: `1px solid ${hasEnough ? "rgba(74,222,128,0.3)" : canSell ? "rgba(251,191,36,0.2)" : "rgba(255,255,255,0.07)"}`,
                            borderRadius: "0.5rem",
                            padding: "0.3rem 0.5rem",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.4rem",
                            }}
                          >
                            <span style={{ fontSize: "1rem" }}>
                              {item.emoji}
                            </span>
                            <div>
                              <div
                                style={{
                                  color: "#f0fdf4",
                                  fontSize: "0.72rem",
                                  fontWeight: "600",
                                }}
                              >
                                {item.name}
                              </div>
                              <div
                                style={{
                                  color: "rgba(255,255,255,0.35)",
                                  fontSize: "0.58rem",
                                }}
                              >
                                Have:{stock} Need:{item.qty}
                              </div>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div
                              style={{
                                color: "#4ade80",
                                fontSize: "0.72rem",
                                fontWeight: "800",
                              }}
                            >
                              +${item.priceEach * Math.min(stock, item.qty)}
                            </div>
                            <div
                              style={{
                                color: hasEnough
                                  ? "#4ade80"
                                  : canSell
                                    ? "#fbbf24"
                                    : "#f87171",
                                fontSize: "0.58rem",
                                fontWeight: "700",
                              }}
                            >
                              {hasEnough ? "✓" : canSell ? "⚠" : "✗"}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto",
                      gap: "0.4rem",
                    }}
                  >
                    <motion.button
                      whileHover={hasAny ? { scale: 1.03 } : {}}
                      whileTap={hasAny ? { scale: 0.97 } : {}}
                      onClick={() => handleSellToVisitor(visitor.id)}
                      disabled={!hasAny}
                      style={{
                        padding: "0.55rem 0.75rem",
                        borderRadius: "0.625rem",
                        border: "none",
                        fontWeight: "800",
                        fontSize: "0.8rem",
                        cursor: hasAny ? "pointer" : "not-allowed",
                        background: hasAll
                          ? "linear-gradient(135deg,#16a34a,#15803d)"
                          : hasAny
                            ? "linear-gradient(135deg,rgba(180,83,9,0.9),rgba(146,64,14,0.9))"
                            : "rgba(15,25,15,0.6)",
                        color: hasAny ? "white" : "rgba(255,255,255,0.2)",
                        boxShadow: hasAll
                          ? "0 4px 12px rgba(22,163,74,0.3)"
                          : "none",
                      }}
                    >
                      {hasAll
                        ? `✓ Sell · +${totalEarn}💰`
                        : hasAny
                          ? `⚡ Partial · +${totalEarn}💰`
                          : "Nothing to sell"}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => dismissVisitor(visitor.id)}
                      style={{
                        padding: "0.55rem 0.7rem",
                        borderRadius: "0.625rem",
                        background: "rgba(220,38,38,0.1)",
                        border: "1px solid rgba(248,113,113,0.25)",
                        color: "rgba(248,113,113,0.7)",
                        fontWeight: "700",
                        fontSize: "0.75rem",
                        cursor: "pointer",
                      }}
                    >
                      😢
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {visitors.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              background: "rgba(12,22,12,0.85)",
              backdropFilter: "blur(12px)",
              borderRadius: "0.875rem",
              padding: "0.6rem 1.25rem",
              border: "1px solid rgba(74,222,128,0.12)",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <span style={{ fontSize: "1.1rem" }}>🚶</span>
            <span
              style={{
                color: "rgba(167,243,208,0.4)",
                fontSize: "0.7rem",
                fontWeight: "600",
              }}
            >
              Visitors arrive every 60s…
            </span>
          </motion.div>
        )}
      </div>

      {/* ═══ BOTTOM-LEFT FLOATING BUTTONS ═══ */}
      <div
        style={{
          position: "fixed",
          bottom: "5.5rem",
          left: "1.5rem",
          zIndex: 46,
          display: "flex",
          flexDirection: "column",
          gap: "0.6rem",
          alignItems: "flex-start",
        }}
      >
        {/* Quest Panel */}
        <AnimatePresence>
          {showQuests && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              style={{
                position: "absolute",
                bottom: "3.5rem",
                left: 0,
                width: "280px",
                background: "rgba(25,20,5,0.98)",
                backdropFilter: "blur(20px)",
                borderRadius: "1.25rem",
                border: "1.5px solid rgba(251,191,36,0.3)",
                boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "0.875rem 1rem 0.6rem",
                  borderBottom: "1px solid rgba(255,255,255,0.07)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span style={{ fontSize: "1.1rem" }}>🌟</span>
                  <span
                    style={{
                      color: "#fbbf24",
                      fontWeight: "800",
                      fontSize: "0.9rem",
                    }}
                  >
                    Active Quests
                  </span>
                </div>
                <span
                  style={{ color: "rgba(251,191,36,0.4)", fontSize: "0.65rem" }}
                >
                  Complete for bonus coins!
                </span>
              </div>
              <div
                style={{
                  padding: "0.75rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                {activeQuestTemplates.map(({ aq, tmpl }) => {
                  const pct = Math.min((aq.progress / tmpl.target) * 100, 100);
                  return (
                    <motion.div
                      key={aq.templateId}
                      layout
                      style={{
                        background: aq.completed
                          ? "rgba(22,50,22,0.6)"
                          : "rgba(255,255,255,0.04)",
                        border: `1px solid ${aq.completed ? "rgba(74,222,128,0.3)" : "rgba(255,255,255,0.08)"}`,
                        borderRadius: "0.75rem",
                        padding: "0.65rem 0.75rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          marginBottom: "0.35rem",
                        }}
                      >
                        <span style={{ fontSize: "1.1rem" }}>{tmpl.emoji}</span>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{
                                color: aq.completed ? "#4ade80" : "#f0fdf4",
                                fontWeight: "700",
                                fontSize: "0.78rem",
                              }}
                            >
                              {tmpl.title}
                            </span>
                            <span
                              style={{
                                background: "rgba(251,191,36,0.12)",
                                border: "1px solid rgba(251,191,36,0.25)",
                                borderRadius: "0.3rem",
                                padding: "0.1rem 0.35rem",
                                color: "#fbbf24",
                                fontSize: "0.58rem",
                                fontWeight: "700",
                              }}
                            >
                              +{tmpl.reward}💰
                            </span>
                          </div>
                          <div
                            style={{
                              color: "rgba(255,255,255,0.4)",
                              fontSize: "0.62rem",
                            }}
                          >
                            {tmpl.description}
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <div
                          style={{
                            flex: 1,
                            height: "4px",
                            background: "rgba(255,255,255,0.08)",
                            borderRadius: "9999px",
                            overflow: "hidden",
                          }}
                        >
                          <motion.div
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.5 }}
                            style={{
                              height: "100%",
                              borderRadius: "9999px",
                              background: aq.completed
                                ? "linear-gradient(90deg,#4ade80,#22c55e)"
                                : "linear-gradient(90deg,#fbbf24,#f59e0b)",
                            }}
                          />
                        </div>
                        <span
                          style={{
                            color: aq.completed
                              ? "#4ade80"
                              : "rgba(251,191,36,0.6)",
                            fontSize: "0.6rem",
                            fontWeight: "700",
                            minWidth: "2.5rem",
                            textAlign: "right",
                          }}
                        >
                          {aq.completed
                            ? "✓ Done"
                            : `${aq.progress}/${tmpl.target}`}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Leaderboard Panel */}
        <AnimatePresence>
          {showLeaderboard && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              style={{
                position: "absolute",
                bottom: "3.5rem",
                left: "3.6rem",
                width: "270px",
                background: "rgba(5,15,25,0.98)",
                backdropFilter: "blur(20px)",
                borderRadius: "1.25rem",
                border: "1.5px solid rgba(96,165,250,0.3)",
                boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "0.875rem 1rem 0.6rem",
                  borderBottom: "1px solid rgba(255,255,255,0.07)",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <span style={{ fontSize: "1.1rem" }}>🏆</span>
                <span
                  style={{
                    color: "#93c5fd",
                    fontWeight: "800",
                    fontSize: "0.9rem",
                  }}
                >
                  Your Records
                </span>
              </div>
              <div
                style={{
                  padding: "0.75rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.4rem",
                }}
              >
                {lbRows.map((row, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      borderRadius: "0.625rem",
                      padding: "0.5rem 0.75rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <span style={{ fontSize: "1rem" }}>{row.emoji}</span>
                      <span
                        style={{
                          color: "rgba(255,255,255,0.55)",
                          fontSize: "0.72rem",
                        }}
                      >
                        {row.label}
                      </span>
                    </div>
                    <span
                      style={{
                        color: "#93c5fd",
                        fontWeight: "800",
                        fontSize: "0.85rem",
                      }}
                    >
                      {row.value.toLocaleString()}
                    </span>
                  </div>
                ))}
                <div
                  style={{
                    marginTop: "0.25rem",
                    padding: "0.5rem",
                    background: "rgba(96,165,250,0.07)",
                    border: "1px solid rgba(96,165,250,0.15)",
                    borderRadius: "0.625rem",
                    textAlign: "center",
                    color: "rgba(147,197,253,0.55)",
                    fontSize: "0.62rem",
                  }}
                >
                  📅 Today: {leaderboard.todayCoins} coins
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recipe Panel */}
        <AnimatePresence>
          {showRecipes && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              style={{
                position: "absolute",
                bottom: "3.5rem",
                left: "7.2rem",
                width: "290px",
                background: "rgba(20,8,35,0.98)",
                backdropFilter: "blur(20px)",
                borderRadius: "1.25rem",
                border: "1.5px solid rgba(167,139,250,0.3)",
                boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "0.875rem 1rem 0.6rem",
                  borderBottom: "1px solid rgba(255,255,255,0.07)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span style={{ fontSize: "1.1rem" }}>🍳</span>
                  <span
                    style={{
                      color: "#c4b5fd",
                      fontWeight: "800",
                      fontSize: "0.9rem",
                    }}
                  >
                    Recipe Board
                  </span>
                </div>
                {crafting.recipeId && (
                  <span
                    style={{
                      background: "rgba(167,139,250,0.15)",
                      border: "1px solid rgba(167,139,250,0.3)",
                      borderRadius: "9999px",
                      padding: "0.1rem 0.5rem",
                      color: "#c4b5fd",
                      fontSize: "0.62rem",
                      fontWeight: "700",
                    }}
                  >
                    {craftReady ? "✓ READY" : "⚙ CRAFTING"}
                  </span>
                )}
              </div>

              {crafting.recipeId && (
                <div
                  style={{
                    margin: "0.75rem 0.75rem 0",
                    background: craftReady
                      ? "rgba(50,30,5,0.7)"
                      : "rgba(40,15,60,0.6)",
                    border: `1px solid ${craftReady ? "rgba(251,191,36,0.4)" : "rgba(167,139,250,0.3)"}`,
                    borderRadius: "0.875rem",
                    padding: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "0.4rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.4rem",
                      }}
                    >
                      <span style={{ fontSize: "1.25rem" }}>
                        {RECIPES.find((r) => r.id === crafting.recipeId)?.emoji}
                      </span>
                      <span
                        style={{
                          color: "#f0fdf4",
                          fontWeight: "700",
                          fontSize: "0.8rem",
                        }}
                      >
                        {RECIPES.find((r) => r.id === crafting.recipeId)?.name}
                      </span>
                    </div>
                    {craftReady ? (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleCollectRecipe}
                        style={{
                          padding: "0.3rem 0.75rem",
                          borderRadius: "9999px",
                          border: "none",
                          background:
                            "linear-gradient(135deg,rgba(251,191,36,0.95),rgba(202,138,4,0.95))",
                          color: "#0a0f0a",
                          fontWeight: "800",
                          fontSize: "0.72rem",
                          cursor: "pointer",
                        }}
                      >
                        🧺 Collect! +$
                        {
                          RECIPES.find((r) => r.id === crafting.recipeId)
                            ?.outputValue
                        }
                      </motion.button>
                    ) : (
                      <span
                        style={{
                          color: "rgba(167,139,250,0.7)",
                          fontSize: "0.7rem",
                          fontWeight: "700",
                        }}
                      >
                        ⏱ {craftTimeLeft}s
                      </span>
                    )}
                  </div>
                  {!craftReady && (
                    <div
                      style={{
                        height: "3px",
                        background: "rgba(255,255,255,0.08)",
                        borderRadius: "9999px",
                        overflow: "hidden",
                      }}
                    >
                      <motion.div
                        animate={{ width: `${craftProgress}%` }}
                        transition={{ duration: 0.5 }}
                        style={{
                          height: "100%",
                          background: "linear-gradient(90deg,#7c3aed,#a78bfa)",
                          borderRadius: "9999px",
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  padding: "0.75rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.4rem",
                }}
              >
                {RECIPES.filter((r) => r.minStars <= reputation.stars).map(
                  (recipe) => {
                    const canCraft = canCraftRecipe(recipe.id, inventory);
                    const isCrafting = crafting.recipeId === recipe.id;
                    const locked = crafting.recipeId && !isCrafting;
                    return (
                      <div
                        key={recipe.id}
                        style={{
                          background: canCraft
                            ? "rgba(55,20,80,0.5)"
                            : "rgba(255,255,255,0.02)",
                          border: `1px solid ${canCraft ? "rgba(167,139,250,0.3)" : "rgba(255,255,255,0.05)"}`,
                          borderRadius: "0.75rem",
                          padding: "0.6rem 0.75rem",
                          opacity: locked ? 0.45 : 1,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.6rem",
                          }}
                        >
                          <span style={{ fontSize: "1.5rem" }}>
                            {recipe.emoji}
                          </span>
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              <span
                                style={{
                                  color: "#f0fdf4",
                                  fontWeight: "700",
                                  fontSize: "0.8rem",
                                }}
                              >
                                {recipe.name}
                              </span>
                              <span
                                style={{
                                  color: "#4ade80",
                                  fontWeight: "800",
                                  fontSize: "0.75rem",
                                }}
                              >
                                +${recipe.outputValue}
                              </span>
                            </div>
                            <div
                              style={{
                                display: "flex",
                                gap: "0.3rem",
                                marginTop: "0.2rem",
                                flexWrap: "wrap",
                              }}
                            >
                              {recipe.ingredients.map((ing, i) => {
                                const stock =
                                  ing.type === "factoryProduct"
                                    ? inventory.factoryProducts?.[ing.id] || 0
                                    : inventory.animalProducts?.[ing.id] || 0;
                                return (
                                  <span
                                    key={i}
                                    style={{
                                      background:
                                        stock > 0
                                          ? "rgba(74,222,128,0.1)"
                                          : "rgba(220,38,38,0.1)",
                                      border: `1px solid ${stock > 0 ? "rgba(74,222,128,0.2)" : "rgba(248,113,113,0.2)"}`,
                                      borderRadius: "0.35rem",
                                      padding: "0.1rem 0.35rem",
                                      fontSize: "0.62rem",
                                      color: stock > 0 ? "#4ade80" : "#f87171",
                                      fontWeight: "600",
                                    }}
                                  >
                                    {ing.emoji} {ing.name} ({stock})
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                          <motion.button
                            whileHover={
                              canCraft && !locked ? { scale: 1.06 } : {}
                            }
                            whileTap={
                              canCraft && !locked ? { scale: 0.94 } : {}
                            }
                            onClick={() =>
                              canCraft &&
                              !locked &&
                              handleStartCrafting(recipe.id)
                            }
                            disabled={!canCraft || !!locked}
                            style={{
                              padding: "0.35rem 0.6rem",
                              borderRadius: "0.5rem",
                              border: "none",
                              fontWeight: "700",
                              fontSize: "0.7rem",
                              cursor:
                                canCraft && !locked ? "pointer" : "not-allowed",
                              background:
                                canCraft && !locked
                                  ? "linear-gradient(135deg,#7c3aed,#6d28d9)"
                                  : "rgba(20,10,35,0.5)",
                              color:
                                canCraft && !locked
                                  ? "white"
                                  : "rgba(255,255,255,0.2)",
                              whiteSpace: "nowrap",
                              flexShrink: 0,
                            }}
                          >
                            {isCrafting ? "…" : canCraft ? "Craft" : "Need"}
                          </motion.button>
                        </div>
                      </div>
                    );
                  },
                )}
                {RECIPES.filter((r) => r.minStars > reputation.stars).length >
                  0 && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "0.5rem",
                      color: "rgba(255,255,255,0.2)",
                      fontSize: "0.65rem",
                    }}
                  >
                    🔒{" "}
                    {
                      RECIPES.filter((r) => r.minStars > reputation.stars)
                        .length
                    }{" "}
                    more recipes unlock at higher reputation
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Three floating buttons */}
        <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
          {/* Quest */}
          <div style={{ position: "relative" }}>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                setShowQuests((v) => !v);
                setShowLeaderboard(false);
                setShowRecipes(false);
              }}
              style={{
                width: "3rem",
                height: "3rem",
                borderRadius: "50%",
                background: showQuests
                  ? "linear-gradient(135deg,#fbbf24,#f59e0b)"
                  : "rgba(40,22,5,0.95)",
                border: `2px solid ${showQuests ? "rgba(251,191,36,0.8)" : "rgba(251,191,36,0.3)"}`,
                boxShadow: showQuests
                  ? "0 0 20px rgba(251,191,36,0.5)"
                  : "0 4px 16px rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.4rem",
                cursor: "pointer",
              }}
              animate={showQuests ? {} : { y: [0, -3, 0] }}
              transition={showQuests ? {} : { repeat: Infinity, duration: 2 }}
            >
              🌟
            </motion.button>
            {!showQuests &&
              questState.active.filter((q) => !q.completed).length > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: "-0.25rem",
                    right: "-0.25rem",
                    width: "1.1rem",
                    height: "1.1rem",
                    borderRadius: "50%",
                    background: "#ef4444",
                    border: "2px solid rgba(12,22,12,0.95)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.55rem",
                    fontWeight: "800",
                    color: "white",
                  }}
                >
                  {questState.active.filter((q) => !q.completed).length}
                </div>
              )}
          </div>

          {/* Leaderboard */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              setShowLeaderboard((v) => !v);
              setShowQuests(false);
              setShowRecipes(false);
            }}
            style={{
              width: "3rem",
              height: "3rem",
              borderRadius: "50%",
              background: showLeaderboard
                ? "linear-gradient(135deg,#3b82f6,#1d4ed8)"
                : "rgba(5,15,30,0.95)",
              border: `2px solid ${showLeaderboard ? "rgba(96,165,250,0.8)" : "rgba(96,165,250,0.25)"}`,
              boxShadow: showLeaderboard
                ? "0 0 20px rgba(96,165,250,0.5)"
                : "0 4px 16px rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.4rem",
              cursor: "pointer",
            }}
          >
            🏆
          </motion.button>

          {/* Recipe */}
          <div style={{ position: "relative" }}>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                setShowRecipes((v) => !v);
                setShowQuests(false);
                setShowLeaderboard(false);
              }}
              style={{
                width: "3rem",
                height: "3rem",
                borderRadius: "50%",
                background: showRecipes
                  ? "linear-gradient(135deg,#7c3aed,#6d28d9)"
                  : "rgba(20,8,35,0.95)",
                border: `2px solid ${showRecipes ? "rgba(167,139,250,0.8)" : "rgba(167,139,250,0.25)"}`,
                boxShadow: showRecipes
                  ? "0 0 20px rgba(167,139,250,0.5)"
                  : "0 4px 16px rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.4rem",
                cursor: "pointer",
              }}
            >
              🍳
            </motion.button>
            {craftReady && (
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                style={{
                  position: "absolute",
                  top: "-0.25rem",
                  right: "-0.25rem",
                  width: "1.1rem",
                  height: "1.1rem",
                  borderRadius: "50%",
                  background: "#fbbf24",
                  border: "2px solid rgba(12,22,12,0.95)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.6rem",
                }}
              >
                ✓
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
