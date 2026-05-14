import {
  Plot,
  Inventory,
  AnimalHouse,
  Animal,
  AnimalType,
  HouseType,
  Weather,
  MachineState,
  MachineId,
  CraftingState,
  LeaderboardStats,
  DecorationState,
} from "@/types";
import {
  CROPS,
  ANIMALS,
  ANIMAL_HOUSES,
  MACHINES,
  RECIPES,
  DECORATIONS,
  getWeatherDef,
  MAX_CHARM_BONUS,
} from "./crops";

// ─── Weather helpers ──────────────────────────────────────────
export function getAdjustedGrowTime(
  base: number,
  weather: Weather | null,
): number {
  if (!weather) return base;
  return Math.round(base / getWeatherDef(weather.type).cropSpeedMultiplier);
}
export function getAdjustedProductionTime(
  base: number,
  weather: Weather | null,
): number {
  if (!weather) return base;
  return Math.round(base / getWeatherDef(weather.type).animalSpeedMultiplier);
}

// ─── Crop logic ───────────────────────────────────────────────
export const calculateGrowthStage = (
  plantedAt: number,
  growTime: number,
  weather: Weather | null = null,
): number => {
  const adjusted = getAdjustedGrowTime(growTime, weather);
  return Math.min(
    Math.round(((Date.now() - plantedAt) / 1000 / adjusted) * 100),
    100,
  );
};
export const isCropReady = (
  plantedAt: number,
  growTime: number,
  weather: Weather | null = null,
): boolean =>
  (Date.now() - plantedAt) / 1000 >= getAdjustedGrowTime(growTime, weather);

export const canPlant = (
  plot: Plot,
  inventory: Inventory,
  cropId: string,
): boolean => !plot.cropId && (inventory.seeds[cropId] || 0) > 0;

export const plantCrop = (
  plot: Plot,
  cropId: string,
  inventory: Inventory,
): { updatedPlot: Plot; updatedInventory: Inventory } => {
  if (!canPlant(plot, inventory, cropId)) throw new Error("Cannot plant crop");
  return {
    updatedPlot: {
      ...plot,
      cropId,
      plantedAt: Date.now(),
      isHarvestable: false,
      growthStage: 0,
    },
    updatedInventory: {
      ...inventory,
      seeds: { ...inventory.seeds, [cropId]: inventory.seeds[cropId] - 1 },
    },
  };
};

export const harvestCrop = (
  plot: Plot,
  inventory: Inventory,
): { updatedPlot: Plot; updatedInventory: Inventory; earnings: number } => {
  if (!plot.isHarvestable || !plot.cropId)
    throw new Error("Cannot harvest crop");
  const crop = CROPS.find((c) => c.id === plot.cropId)!;
  return {
    updatedPlot: {
      ...plot,
      cropId: null,
      plantedAt: null,
      isHarvestable: false,
      growthStage: 0,
    },
    updatedInventory: {
      ...inventory,
      coins: inventory.coins + crop.value,
      harvested: {
        ...inventory.harvested,
        [plot.cropId]: (inventory.harvested[plot.cropId] || 0) + 5,
      },
    },
    earnings: crop.value,
  };
};

export const buySeeds = (
  inventory: Inventory,
  cropId: string,
  quantity: number,
): Inventory => {
  const crop = CROPS.find((c) => c.id === cropId)!;
  const cost = crop.seedCost * quantity;
  if (inventory.coins < cost) throw new Error("Not enough coins");
  return {
    ...inventory,
    coins: inventory.coins - cost,
    seeds: {
      ...inventory.seeds,
      [cropId]: (inventory.seeds[cropId] || 0) + quantity,
    },
  };
};

// ─── Animal logic ─────────────────────────────────────────────
export const buildHouse = (
  houses: AnimalHouse[],
  houseType: HouseType,
  inventory: Inventory,
): { updatedHouses: AnimalHouse[]; updatedInventory: Inventory } => {
  const hd = ANIMAL_HOUSES.find((h) => h.id === houseType)!;
  const h = houses.find((h) => h.id === houseType)!;
  if (h.built) throw new Error("House already built");
  if (inventory.coins < hd.cost) throw new Error("Not enough coins");
  return {
    updatedHouses: houses.map((h) =>
      h.id === houseType ? { ...h, built: true } : h,
    ),
    updatedInventory: { ...inventory, coins: inventory.coins - hd.cost },
  };
};

export const buyAnimal = (
  houses: AnimalHouse[],
  animalType: AnimalType,
  inventory: Inventory,
): { updatedHouses: AnimalHouse[]; updatedInventory: Inventory } => {
  const ad = ANIMALS.find((a) => a.id === animalType)!;
  const hd = ANIMAL_HOUSES.find((h) => h.animalType === animalType)!;
  const h = houses.find((h) => h.id === hd.id)!;
  if (!h.built) throw new Error("Build the house first");
  if (h.animals.length >= hd.maxAnimals) throw new Error("House is full");
  if (inventory.coins < ad.cost) throw new Error("Not enough coins");
  const newAnimal: Animal = {
    id: `${animalType}-${Date.now()}-${Math.random()}`,
    type: animalType,
    fedAt: null,
    productReady: false,
    productReadyAt: null,
    lastProductAt: null,
  };
  return {
    updatedHouses: houses.map((h) =>
      h.id === hd.id ? { ...h, animals: [...h.animals, newAnimal] } : h,
    ),
    updatedInventory: { ...inventory, coins: inventory.coins - ad.cost },
  };
};

export const feedAnimal = (
  houses: AnimalHouse[],
  houseType: HouseType,
  animalId: string,
  inventory: Inventory,
  weather: Weather | null = null,
): { updatedHouses: AnimalHouse[]; updatedInventory: Inventory } => {
  const ad = ANIMALS.find((a) => a.houseType === houseType)!;
  const feedCount = inventory.harvested[ad.feedCropId] || 0;
  if (feedCount < 1) throw new Error(`Not enough ${ad.feedCropName}`);
  const now = Date.now();
  const adjTime = getAdjustedProductionTime(ad.productionTime, weather);
  return {
    updatedHouses: houses.map((h) =>
      h.id !== houseType
        ? h
        : {
            ...h,
            animals: h.animals.map((a) =>
              a.id !== animalId
                ? a
                : { ...a, fedAt: now, productReadyAt: now + adjTime * 1000 },
            ),
          },
    ),
    updatedInventory: {
      ...inventory,
      harvested: { ...inventory.harvested, [ad.feedCropId]: feedCount - 1 },
    },
  };
};

export const collectProduct = (
  houses: AnimalHouse[],
  houseType: HouseType,
  animalId: string,
  inventory: Inventory,
): {
  updatedHouses: AnimalHouse[];
  updatedInventory: Inventory;
  productName: string;
  productEmoji: string;
  earnings: number;
} => {
  const ad = ANIMALS.find((a) => a.houseType === houseType)!;
  return {
    updatedHouses: houses.map((h) =>
      h.id !== houseType
        ? h
        : {
            ...h,
            animals: h.animals.map((a) =>
              a.id !== animalId
                ? a
                : {
                    ...a,
                    productReady: false,
                    productReadyAt: null,
                    fedAt: null,
                    lastProductAt: Date.now(),
                  },
            ),
          },
    ),
    updatedInventory: {
      ...inventory,
      coins: inventory.coins + ad.productValue,
      animalProducts: {
        ...inventory.animalProducts,
        [ad.productId]: (inventory.animalProducts[ad.productId] || 0) + 1,
      },
    },
    productName: ad.productName,
    productEmoji: ad.productEmoji,
    earnings: ad.productValue,
  };
};

export const isAnimalProductReady = (animal: Animal): boolean =>
  !!animal.productReadyAt && Date.now() >= animal.productReadyAt;
export const isAnimalHungry = (animal: Animal): boolean =>
  !animal.fedAt && !animal.productReadyAt;
export const getAnimalTimeLeft = (animal: Animal): number =>
  animal.productReadyAt
    ? Math.max(0, Math.ceil((animal.productReadyAt - Date.now()) / 1000))
    : 0;

// ─── Machine logic ────────────────────────────────────────────
export const buildMachine = (
  machines: MachineState[],
  machineId: MachineId,
  inventory: Inventory,
): { updatedMachines: MachineState[]; updatedInventory: Inventory } => {
  const md = MACHINES.find((m) => m.id === machineId)!;
  const m = machines.find((m) => m.id === machineId)!;
  if (m.built) throw new Error("Machine already built");
  if (inventory.coins < md.cost) throw new Error("Not enough coins");
  return {
    updatedMachines: machines.map((m) =>
      m.id === machineId ? { ...m, built: true } : m,
    ),
    updatedInventory: { ...inventory, coins: inventory.coins - md.cost },
  };
};

export const startMachine = (
  machines: MachineState[],
  machineId: MachineId,
  inventory: Inventory,
): { updatedMachines: MachineState[]; updatedInventory: Inventory } => {
  const md = MACHINES.find((m) => m.id === machineId)!;
  const m = machines.find((m) => m.id === machineId)!;
  if (!m.built) throw new Error("Machine not built");
  if (m.processing || m.productReady) throw new Error("Machine is busy");
  const stock =
    md.inputType === "crop"
      ? inventory.harvested[md.inputId] || 0
      : inventory.animalProducts[md.inputId] || 0;
  if (stock < 1) throw new Error(`Need ${md.inputName} to process`);
  const newInv =
    md.inputType === "crop"
      ? {
          ...inventory,
          harvested: { ...inventory.harvested, [md.inputId]: stock - 1 },
        }
      : {
          ...inventory,
          animalProducts: {
            ...inventory.animalProducts,
            [md.inputId]: stock - 1,
          },
        };
  return {
    updatedMachines: machines.map((m) =>
      m.id === machineId
        ? { ...m, processing: true, startedAt: Date.now(), productReady: false }
        : m,
    ),
    updatedInventory: newInv,
  };
};

export const collectMachineProduct = (
  machines: MachineState[],
  machineId: MachineId,
  inventory: Inventory,
): {
  updatedMachines: MachineState[];
  updatedInventory: Inventory;
  outputName: string;
  outputEmoji: string;
  earnings: number;
} => {
  const md = MACHINES.find((m) => m.id === machineId)!;
  return {
    updatedMachines: machines.map((m) =>
      m.id === machineId
        ? { ...m, processing: false, startedAt: null, productReady: false }
        : m,
    ),
    updatedInventory: {
      ...inventory,
      coins: inventory.coins + md.outputValue,
      factoryProducts: {
        ...inventory.factoryProducts,
        [md.outputId]: (inventory.factoryProducts[md.outputId] || 0) + 1,
      },
    },
    outputName: md.outputName,
    outputEmoji: md.outputEmoji,
    earnings: md.outputValue,
  };
};

export const isMachineReady = (m: MachineState, id: MachineId): boolean => {
  const md = MACHINES.find((x) => x.id === id)!;
  return (
    m.processing &&
    !!m.startedAt &&
    (Date.now() - m.startedAt) / 1000 >= md.processingTime
  );
};
export const getMachineTimeLeft = (m: MachineState, id: MachineId): number => {
  const md = MACHINES.find((x) => x.id === id)!;
  if (!m.startedAt || !m.processing) return 0;
  return Math.max(
    0,
    Math.ceil(md.processingTime - (Date.now() - m.startedAt) / 1000),
  );
};
export const getMachineProgress = (m: MachineState, id: MachineId): number => {
  const md = MACHINES.find((x) => x.id === id)!;
  if (!m.startedAt || !m.processing) return 0;
  return Math.min(
    Math.round(((Date.now() - m.startedAt) / 1000 / md.processingTime) * 100),
    100,
  );
};

// ─── Recipe crafting ──────────────────────────────────────────
export const canCraftRecipe = (
  recipeId: string,
  inventory: Inventory,
): boolean => {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return false;
  return recipe.ingredients.every((ing) => {
    const stock =
      ing.type === "factoryProduct"
        ? inventory.factoryProducts?.[ing.id] || 0
        : inventory.animalProducts?.[ing.id] || 0;
    return stock >= 1;
  });
};

export const startCrafting = (
  recipeId: string,
  inventory: Inventory,
): { updatedInventory: Inventory; craftingState: CraftingState } => {
  const recipe = RECIPES.find((r) => r.id === recipeId)!;
  if (!canCraftRecipe(recipeId, inventory))
    throw new Error("Missing ingredients");

  let newInv = { ...inventory };
  const newFactory = { ...(inventory.factoryProducts || {}) };
  const newAnimal = { ...(inventory.animalProducts || {}) };

  for (const ing of recipe.ingredients) {
    if (ing.type === "factoryProduct")
      newFactory[ing.id] = (newFactory[ing.id] || 0) - 1;
    else newAnimal[ing.id] = (newAnimal[ing.id] || 0) - 1;
  }

  newInv = {
    ...newInv,
    factoryProducts: newFactory,
    animalProducts: newAnimal,
  };
  return {
    updatedInventory: newInv,
    craftingState: { recipeId, startedAt: Date.now(), ready: false },
  };
};

export const collectCraftedRecipe = (
  recipeId: string,
  inventory: Inventory,
): {
  updatedInventory: Inventory;
  recipeName: string;
  recipeEmoji: string;
  earnings: number;
} => {
  const recipe = RECIPES.find((r) => r.id === recipeId)!;
  return {
    updatedInventory: {
      ...inventory,
      coins: inventory.coins + recipe.outputValue,
      recipeProducts: {
        ...(inventory.recipeProducts || {}),
        [recipe.id]: ((inventory.recipeProducts || {})[recipe.id] || 0) + 1,
      },
    },
    recipeName: recipe.name,
    recipeEmoji: recipe.emoji,
    earnings: recipe.outputValue,
  };
};

export const isCraftingReady = (crafting: CraftingState): boolean => {
  if (!crafting.recipeId || !crafting.startedAt) return false;
  const recipe = RECIPES.find((r) => r.id === crafting.recipeId);
  if (!recipe) return false;
  return (Date.now() - crafting.startedAt) / 1000 >= recipe.craftTime;
};

export const getCraftingProgress = (crafting: CraftingState): number => {
  if (!crafting.recipeId || !crafting.startedAt) return 0;
  const recipe = RECIPES.find((r) => r.id === crafting.recipeId);
  if (!recipe) return 0;
  return Math.min(
    Math.round(
      ((Date.now() - crafting.startedAt) / 1000 / recipe.craftTime) * 100,
    ),
    100,
  );
};

export const getCraftingTimeLeft = (crafting: CraftingState): number => {
  if (!crafting.recipeId || !crafting.startedAt) return 0;
  const recipe = RECIPES.find((r) => r.id === crafting.recipeId);
  if (!recipe) return 0;
  return Math.max(
    0,
    Math.ceil(recipe.craftTime - (Date.now() - crafting.startedAt) / 1000),
  );
};

// ─── Decoration helpers ───────────────────────────────────────
export const getCharmBonus = (unlockedIds: string[]): number => {
  const total = DECORATIONS.filter((d) => unlockedIds.includes(d.id)).reduce(
    (sum, d) => sum + d.visitorBonus,
    0,
  );
  return Math.min(total, MAX_CHARM_BONUS);
};

export const checkMilestones = (
  lb: LeaderboardStats,
  rep: { stars: number },
  decorations: DecorationState,
): { newDecorations: DecorationState; newlyUnlocked: string[] } => {
  const newlyUnlocked: string[] = [];
  const alreadyUnlocked = new Set(decorations.unlockedIds);

  for (const dec of DECORATIONS) {
    if (alreadyUnlocked.has(dec.id)) continue;
    const { type, target } = dec.milestone;
    let achieved = false;
    switch (type) {
      case "coins_earned":
        achieved = lb.totalCoinsEarned >= target;
        break;
      case "visitors_satisfied":
        achieved = lb.visitorsSatisfied >= target;
        break;
      case "quests_completed":
        achieved = lb.questsCompleted >= target;
        break;
      case "animals_fed":
        achieved = lb.animalsFed >= target;
        break;
      case "factory_produced":
        achieved = lb.factoryItemsProduced >= target;
        break;
      case "rep_stars":
        achieved = rep.stars >= target;
        break;
      case "crops_harvested":
        achieved = lb.totalCoinsEarned >= target;
        break; // approximate via earnings
    }
    if (achieved) newlyUnlocked.push(dec.id);
  }

  if (newlyUnlocked.length === 0)
    return { newDecorations: decorations, newlyUnlocked: [] };
  return {
    newDecorations: {
      unlockedIds: [...decorations.unlockedIds, ...newlyUnlocked],
    },
    newlyUnlocked,
  };
};
