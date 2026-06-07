import {
  Crop,
  Inventory,
  AnimalHouseDef,
  AnimalDef,
  AnimalHouse,
  WeatherType,
  QuestTemplate,
  MachineDef,
  MachineState,
  RecipeDef,
  DecorationDef,
  TreeDef,
  FlowerDef,
  ShipOrder,
  ForestState,
  FlowerState,
} from "@/types";

// ─── Crops (regular) ─────────────────────────────────────────
export const CROPS: Crop[] = [
  {
    id: "wheat",
    name: "Wheat",
    emoji: "🌾",
    growTime: 30,
    value: 10,
    seedCost: 2,
  },
  {
    id: "carrot",
    name: "Carrot",
    emoji: "🥕",
    growTime: 45,
    value: 15,
    seedCost: 3,
  },
  {
    id: "tomato",
    name: "Tomato",
    emoji: "🍅",
    growTime: 60,
    value: 20,
    seedCost: 4,
  },
  {
    id: "corn",
    name: "Corn",
    emoji: "🌽",
    growTime: 75,
    value: 25,
    seedCost: 5,
  },
];

// ─── Rare Crops (from ship gifts) ────────────────────────────
export const RARE_CROPS: Crop[] = [
  {
    id: "strawberry",
    name: "Strawberry",
    emoji: "🍓",
    growTime: 20,
    value: 35,
    seedCost: 0,
    isRare: true,
  },
  {
    id: "pumpkin",
    name: "Pumpkin",
    emoji: "🎃",
    growTime: 90,
    value: 45,
    seedCost: 0,
    isRare: true,
  },
  {
    id: "sunflower",
    name: "Sunflower",
    emoji: "🌻",
    growTime: 50,
    value: 30,
    seedCost: 0,
    isRare: true,
  },
];

export const ALL_CROPS = [...CROPS, ...RARE_CROPS];

// ─── Animals ─────────────────────────────────────────────────
export const ANIMAL_HOUSES: AnimalHouseDef[] = [
  {
    id: "coop",
    name: "Chicken Coop",
    emoji: "🏚️",
    animalType: "chicken",
    cost: 15,
    maxAnimals: 3,
    description: "A cozy home for your chickens",
  },
  {
    id: "barn",
    name: "Cow Barn",
    emoji: "🏠",
    animalType: "cow",
    cost: 25,
    maxAnimals: 3,
    description: "A spacious barn for your cows",
  },
  {
    id: "pen",
    name: "Sheep Pen",
    emoji: "🏡",
    animalType: "sheep",
    cost: 20,
    maxAnimals: 2,
    description: "A warm pen for your sheep",
  },
];

export const ANIMALS: AnimalDef[] = [
  {
    id: "chicken",
    name: "Chicken",
    emoji: "🐔",
    cost: 8,
    feedCropId: "wheat",
    feedCropEmoji: "🌾",
    feedCropName: "Wheat",
    productId: "egg",
    productEmoji: "🥚",
    productName: "Egg",
    productValue: 15,
    productionTime: 60,
    houseType: "coop",
  },
  {
    id: "cow",
    name: "Cow",
    emoji: "🐄",
    cost: 12,
    feedCropId: "corn",
    feedCropEmoji: "🌽",
    feedCropName: "Corn",
    productId: "milk",
    productEmoji: "🥛",
    productName: "Milk",
    productValue: 25,
    productionTime: 120,
    houseType: "barn",
  },
  {
    id: "sheep",
    name: "Sheep",
    emoji: "🐑",
    cost: 10,
    feedCropId: "carrot",
    feedCropEmoji: "🥕",
    feedCropName: "Carrot",
    productId: "wool",
    productEmoji: "🧶",
    productName: "Wool",
    productValue: 20,
    productionTime: 180,
    houseType: "pen",
  },
];

export const DEFAULT_ANIMAL_HOUSES: AnimalHouse[] = [
  { id: "coop", built: false, animals: [] },
  { id: "barn", built: false, animals: [] },
  { id: "pen", built: false, animals: [] },
];

// ─── Machines ────────────────────────────────────────────────
export const MACHINES: MachineDef[] = [
  {
    id: "bakery",
    name: "Bakery",
    emoji: "🥖",
    cost: 30,
    inputType: "crop",
    inputId: "wheat",
    inputEmoji: "🌾",
    inputName: "Wheat",
    outputId: "bun",
    outputEmoji: "🥐",
    outputName: "Bun",
    outputValue: 30,
    processingTime: 45,
    description: "Bakes wheat into delicious buns",
  },
  {
    id: "dairy",
    name: "Dairy Factory",
    emoji: "🧀",
    cost: 40,
    inputType: "animalProduct",
    inputId: "milk",
    inputEmoji: "🥛",
    inputName: "Milk",
    outputId: "cheese",
    outputEmoji: "🧀",
    outputName: "Cheese",
    outputValue: 45,
    processingTime: 60,
    description: "Processes milk into premium cheese",
  },
  {
    id: "woolmill",
    name: "Wool Mill",
    emoji: "👕",
    cost: 45,
    inputType: "animalProduct",
    inputId: "wool",
    inputEmoji: "🧶",
    inputName: "Wool",
    outputId: "shirt",
    outputEmoji: "👕",
    outputName: "Shirt",
    outputValue: 50,
    processingTime: 90,
    description: "Spins wool into fine shirts",
  },
  {
    id: "saucefactory",
    name: "Sauce Factory",
    emoji: "🫙",
    cost: 35,
    inputType: "crop",
    inputId: "tomato",
    inputEmoji: "🍅",
    inputName: "Tomato",
    outputId: "sauce",
    outputEmoji: "🫙",
    outputName: "Tomato Sauce",
    outputValue: 40,
    processingTime: 60,
    description: "Turns tomatoes into rich sauce",
  },
];

export const DEFAULT_MACHINES: MachineState[] = MACHINES.map((m) => ({
  id: m.id,
  built: false,
  processing: false,
  startedAt: null,
  productReady: false,
}));

// ─── Recipes ─────────────────────────────────────────────────
export const RECIPES: RecipeDef[] = [
  {
    id: "sandwich",
    name: "Sandwich",
    emoji: "🥪",
    ingredients: [
      { id: "bun", emoji: "🥐", name: "Bun", type: "factoryProduct" },
      { id: "cheese", emoji: "🧀", name: "Cheese", type: "factoryProduct" },
    ],
    outputValue: 120,
    craftTime: 10,
    minStars: 0,
  },
  {
    id: "pizza",
    name: "Pizza",
    emoji: "🍕",
    ingredients: [
      { id: "sauce", emoji: "🫙", name: "Sauce", type: "factoryProduct" },
      { id: "cheese", emoji: "🧀", name: "Cheese", type: "factoryProduct" },
    ],
    outputValue: 110,
    craftTime: 10,
    minStars: 0,
  },
  {
    id: "outfit",
    name: "Outfit",
    emoji: "👗",
    ingredients: [
      { id: "shirt", emoji: "👕", name: "Shirt", type: "factoryProduct" },
      { id: "wool", emoji: "🧶", name: "Wool", type: "animalProduct" },
    ],
    outputValue: 130,
    craftTime: 10,
    minStars: 1,
  },
  {
    id: "breakfast",
    name: "Breakfast",
    emoji: "🥐",
    ingredients: [
      { id: "bun", emoji: "🥐", name: "Bun", type: "factoryProduct" },
      { id: "egg", emoji: "🥚", name: "Egg", type: "animalProduct" },
    ],
    outputValue: 90,
    craftTime: 10,
    minStars: 0,
  },
  {
    id: "pastry",
    name: "Pastry",
    emoji: "🧁",
    ingredients: [
      { id: "bun", emoji: "🥐", name: "Bun", type: "factoryProduct" },
      { id: "sauce", emoji: "🫙", name: "Sauce", type: "factoryProduct" },
    ],
    outputValue: 85,
    craftTime: 10,
    minStars: 1,
  },
  {
    id: "giftbox",
    name: "Gift Box",
    emoji: "🎁",
    ingredients: [
      { id: "shirt", emoji: "👕", name: "Shirt", type: "factoryProduct" },
      { id: "cheese", emoji: "🧀", name: "Cheese", type: "factoryProduct" },
    ],
    outputValue: 150,
    craftTime: 10,
    minStars: 2,
  },
];

// ─── Decorations ─────────────────────────────────────────────
export const DECORATIONS: DecorationDef[] = [
  {
    id: "fence",
    name: "Fence",
    emoji: "🪵",
    visitorBonus: 2,
    milestone: {
      type: "coins_earned",
      target: 200,
      description: "Earn 200 coins total",
    },
  },
  {
    id: "flowerbed",
    name: "Flower Bed",
    emoji: "🌸",
    visitorBonus: 3,
    milestone: {
      type: "visitors_satisfied",
      target: 3,
      description: "Satisfy 3 visitors",
    },
  },
  {
    id: "lantern",
    name: "Lantern",
    emoji: "🏮",
    visitorBonus: 3,
    milestone: {
      type: "quests_completed",
      target: 2,
      description: "Complete 2 quests",
    },
  },
  {
    id: "birdbath",
    name: "Bird Bath",
    emoji: "🐦",
    visitorBonus: 2,
    milestone: {
      type: "animals_fed",
      target: 5,
      description: "Feed animals 5 times",
    },
  },
  {
    id: "pond",
    name: "Pond",
    emoji: "🌊",
    visitorBonus: 4,
    milestone: {
      type: "factory_produced",
      target: 5,
      description: "Produce 5 factory items",
    },
  },
  {
    id: "windmill",
    name: "Windmill",
    emoji: "🌀",
    visitorBonus: 4,
    milestone: {
      type: "rep_stars",
      target: 2,
      description: "Reach ⭐⭐ reputation",
    },
  },
  {
    id: "stonepath",
    name: "Stone Path",
    emoji: "🪨",
    visitorBonus: 3,
    milestone: {
      type: "crops_harvested",
      target: 20,
      description: "Harvest 20 crops total",
    },
  },
  {
    id: "scarecrow",
    name: "Scarecrow",
    emoji: "🎃",
    visitorBonus: 4,
    milestone: {
      type: "visitors_satisfied",
      target: 10,
      description: "Satisfy 10 visitors",
    },
  },
  {
    id: "anchor",
    name: "Anchor",
    emoji: "⚓",
    visitorBonus: 5,
    milestone: { type: "ships_sent", target: 3, description: "Send 3 ships" },
  },
  {
    id: "woodsign",
    name: "Wood Sign",
    emoji: "🪧",
    visitorBonus: 3,
    milestone: {
      type: "trees_chopped",
      target: 5,
      description: "Chop 5 trees",
    },
  },
];

export const MAX_CHARM_BONUS = 30;

// ─── Forest Trees ─────────────────────────────────────────────
export const TREES: TreeDef[] = [
  {
    id: "oak",
    name: "Oak Tree",
    emoji: "🌳",
    choppedEmoji: "🪵",
    materialId: "wood",
    materialEmoji: "🪵",
    materialName: "Wood",
    materialValue: 20,
    regrowTime: 180,
    yield: 3,
  },
  {
    id: "apple",
    name: "Apple Tree",
    emoji: "🍎",
    choppedEmoji: "🌿",
    materialId: "apple",
    materialEmoji: "🍎",
    materialName: "Apple",
    materialValue: 15,
    regrowTime: 120,
    yield: 4,
  },
  {
    id: "coconut",
    name: "Coconut Tree",
    emoji: "🥥",
    choppedEmoji: "🌴",
    materialId: "rope",
    materialEmoji: "🪢",
    materialName: "Rope",
    materialValue: 25,
    regrowTime: 240,
    yield: 2,
  },
];

export const FOREST_TREE_LAYOUT: {
  type: "oak" | "apple" | "coconut";
  x: number;
}[] = [
  { type: "oak", x: 5 },
  { type: "apple", x: 22 },
  { type: "coconut", x: 39 },
  { type: "oak", x: 56 },
  { type: "apple", x: 73 },
  { type: "coconut", x: 88 },
];

export function initForestState(): ForestState {
  return {
    trees: FOREST_TREE_LAYOUT.map((t, i) => ({
      id: `tree-${i}`,
      type: t.type,
      state: "grown" as const,
      plantedAt: Date.now() - 300000,
      choppedAt: null,
      regrowsAt: null,
    })),
  };
}

// ─── Flowers ─────────────────────────────────────────────────
export const FLOWERS: FlowerDef[] = [
  {
    id: "rose",
    name: "Rose",
    emoji: "🌹",
    growTime: 60,
    value: 40,
    seedSource: "ship_gift",
  },
  {
    id: "sunflower",
    name: "Sunflower",
    emoji: "🌻",
    growTime: 45,
    value: 30,
    seedSource: "ship_gift",
  },
  {
    id: "tulip",
    name: "Tulip",
    emoji: "🌷",
    growTime: 50,
    value: 35,
    seedSource: "ship_gift",
  },
  {
    id: "daisy",
    name: "Daisy",
    emoji: "🌼",
    growTime: 30,
    value: 25,
    seedSource: "forest",
  },
];

export const FLOWER_PLOT_COUNT = 4;

export function initFlowerState(): FlowerState {
  return {
    plots: Array.from({ length: FLOWER_PLOT_COUNT }, (_, i) => ({
      id: `flower-${i}`,
      flowerId: null,
      plantedAt: null,
      isHarvestable: false,
    })),
  };
}

// ─── Ship Orders ─────────────────────────────────────────────
const SHIP_ORDER_TEMPLATES: Omit<ShipOrder, "id">[] = [
  {
    items: [
      { type: "crop", id: "wheat", emoji: "🌾", name: "Wheat", quantity: 3 },
      {
        type: "animalProduct",
        id: "egg",
        emoji: "🥚",
        name: "Egg",
        quantity: 2,
      },
    ],
    rewards: [
      { type: "coins", emoji: "💰", name: "Coins", amount: 120, quantity: 1 },
      {
        type: "flowerSeed",
        id: "daisy",
        emoji: "🌼",
        name: "Daisy Seeds",
        amount: 2,
        quantity: 1,
      },
    ],
    timeLimit: 300,
    coinReward: 0,
  },
  {
    items: [
      {
        type: "factoryProduct",
        id: "cheese",
        emoji: "🧀",
        name: "Cheese",
        quantity: 2,
      },
      {
        type: "forestMaterial",
        id: "wood",
        emoji: "🪵",
        name: "Wood",
        quantity: 2,
      },
    ],
    rewards: [
      { type: "coins", emoji: "💰", name: "Coins", amount: 200, quantity: 1 },
      {
        type: "rareSeed",
        id: "strawberry",
        emoji: "🍓",
        name: "Strawberry Seeds",
        amount: 3,
        quantity: 1,
      },
    ],
    timeLimit: 300,
    coinReward: 0,
  },
  {
    items: [
      {
        type: "forestMaterial",
        id: "rope",
        emoji: "🪢",
        name: "Rope",
        quantity: 2,
      },
      {
        type: "factoryProduct",
        id: "shirt",
        emoji: "👕",
        name: "Shirt",
        quantity: 1,
      },
    ],
    rewards: [
      { type: "coins", emoji: "💰", name: "Coins", amount: 250, quantity: 1 },
      {
        type: "rareSeed",
        id: "pumpkin",
        emoji: "🎃",
        name: "Pumpkin Seeds",
        amount: 2,
        quantity: 1,
      },
    ],
    timeLimit: 300,
    coinReward: 0,
  },
  {
    items: [
      {
        type: "recipeProduct",
        id: "sandwich",
        emoji: "🥪",
        name: "Sandwich",
        quantity: 1,
      },
      {
        type: "forestMaterial",
        id: "wood",
        emoji: "🪵",
        name: "Wood",
        quantity: 3,
      },
    ],
    rewards: [
      { type: "coins", emoji: "💰", name: "Coins", amount: 350, quantity: 1 },
      {
        type: "flowerSeed",
        id: "rose",
        emoji: "🌹",
        name: "Rose Seeds",
        amount: 2,
        quantity: 1,
      },
      {
        type: "reputation",
        emoji: "⭐",
        name: "Reputation",
        amount: 30,
        quantity: 1,
      },
    ],
    timeLimit: 300,
    coinReward: 0,
  },
  {
    items: [
      {
        type: "recipeProduct",
        id: "giftbox",
        emoji: "🎁",
        name: "Gift Box",
        quantity: 1,
      },
      {
        type: "forestMaterial",
        id: "rope",
        emoji: "🪢",
        name: "Rope",
        quantity: 3,
      },
      { type: "flower", id: "rose", emoji: "🌹", name: "Rose", quantity: 2 },
    ],
    rewards: [
      { type: "coins", emoji: "💰", name: "Coins", amount: 500, quantity: 1 },
      {
        type: "rareSeed",
        id: "sunflower",
        emoji: "🌻",
        name: "Sunflower Seeds",
        amount: 3,
        quantity: 1,
      },
      {
        type: "reputation",
        emoji: "⭐",
        name: "Reputation",
        amount: 50,
        quantity: 1,
      },
    ],
    timeLimit: 300,
    coinReward: 0,
  },
  {
    items: [
      { type: "crop", id: "corn", emoji: "🌽", name: "Corn", quantity: 4 },
      {
        type: "animalProduct",
        id: "milk",
        emoji: "🥛",
        name: "Milk",
        quantity: 2,
      },
      {
        type: "forestMaterial",
        id: "apple",
        emoji: "🍎",
        name: "Apple",
        quantity: 3,
      },
    ],
    rewards: [
      { type: "coins", emoji: "💰", name: "Coins", amount: 180, quantity: 1 },
      {
        type: "flowerSeed",
        id: "tulip",
        emoji: "🌷",
        name: "Tulip Seeds",
        amount: 3,
        quantity: 1,
      },
    ],
    timeLimit: 300,
    coinReward: 0,
  },
];

export function generateShipOrder(
  repStars: number,
  shipsSent: number,
): ShipOrder {
  // Higher rep + more ships sent = richer orders
  const tier = Math.min(
    Math.floor((repStars + shipsSent) / 2),
    SHIP_ORDER_TEMPLATES.length - 1,
  );
  const pool = SHIP_ORDER_TEMPLATES.slice(0, Math.max(tier + 1, 2));
  const tmpl = pool[Math.floor(Math.random() * pool.length)];
  return { ...tmpl, id: `order-${Date.now()}` };
}

// ─── Ship timing ─────────────────────────────────────────────
export const SHIP_DOCK_DURATION = 300; // 5 minutes docked
export const SHIP_RETURN_DELAY = 900; // 15 minutes to return

// ─── Inventory default ────────────────────────────────────────
export const DEFAULT_INVENTORY: Inventory = {
  coins: 50,
  seeds: { wheat: 3, carrot: 2, tomato: 1, corn: 0 },
  harvested: {},
  animalProducts: {},
  factoryProducts: {},
  recipeProducts: {},
  forestMaterials: {},
  flowers: {},
  fish: {},
};

// ─── Weather ─────────────────────────────────────────────────
export interface WeatherDef {
  type: WeatherType;
  emoji: string;
  label: string;
  description: string;
  cropSpeedMultiplier: number;
  animalSpeedMultiplier: number;
  color: string;
  bgTint: string;
}

export const WEATHER_TYPES: WeatherDef[] = [
  {
    type: "sunny",
    emoji: "☀️",
    label: "Sunny",
    description: "Normal growing conditions",
    cropSpeedMultiplier: 1.0,
    animalSpeedMultiplier: 1.0,
    color: "#fde68a",
    bgTint: "rgba(251,191,36,0.06)",
  },
  {
    type: "rainy",
    emoji: "🌧️",
    label: "Rainy",
    description: "Crops grow 30% faster!",
    cropSpeedMultiplier: 1.3,
    animalSpeedMultiplier: 1.0,
    color: "#93c5fd",
    bgTint: "rgba(96,165,250,0.08)",
  },
  {
    type: "cloudy",
    emoji: "⛅",
    label: "Cloudy",
    description: "Crops grow 10% slower",
    cropSpeedMultiplier: 0.9,
    animalSpeedMultiplier: 1.0,
    color: "#d1d5db",
    bgTint: "rgba(156,163,175,0.06)",
  },
  {
    type: "stormy",
    emoji: "🌩️",
    label: "Stormy",
    description: "Crops & animals 50% slower",
    cropSpeedMultiplier: 0.5,
    animalSpeedMultiplier: 0.5,
    color: "#a78bfa",
    bgTint: "rgba(139,92,246,0.08)",
  },
];

export const WEATHER_DURATION = 180;
export function getWeatherDef(type: WeatherType): WeatherDef {
  return WEATHER_TYPES.find((w) => w.type === type)!;
}
export function randomWeather(current?: WeatherType): WeatherType {
  const pool: WeatherType[] = [
    "sunny",
    "sunny",
    "sunny",
    "sunny",
    "rainy",
    "rainy",
    "rainy",
    "cloudy",
    "cloudy",
    "stormy",
  ];
  return pool.filter((w) => w !== current)[
    Math.floor(Math.random() * pool.filter((w) => w !== current).length)
  ];
}

// ─── Reputation ──────────────────────────────────────────────
export const REPUTATION_LEVELS = [
  { stars: 0, label: "New Farmer", minPoints: 0, visitorBonus: 1.25 },
  { stars: 1, label: "Known Farmer", minPoints: 50, visitorBonus: 1.3 },
  { stars: 2, label: "Good Farmer", minPoints: 150, visitorBonus: 1.35 },
  { stars: 3, label: "Great Farmer", minPoints: 300, visitorBonus: 1.4 },
  { stars: 4, label: "Star Farmer", minPoints: 500, visitorBonus: 1.5 },
  { stars: 5, label: "Legend Farmer", minPoints: 800, visitorBonus: 2.0 },
];

export function getRepStars(points: number): number {
  let stars = 0;
  for (const l of REPUTATION_LEVELS) {
    if (points >= l.minPoints) stars = l.stars;
  }
  return stars;
}
export function getRepLevel(points: number) {
  return REPUTATION_LEVELS[getRepStars(points)];
}
export function getNextRepLevel(points: number) {
  const s = getRepStars(points);
  return s < 5 ? REPUTATION_LEVELS[s + 1] : null;
}

// ─── Quest Templates ─────────────────────────────────────────
export const QUEST_TEMPLATES: QuestTemplate[] = [
  {
    id: "harvest_wheat_5",
    type: "harvest_crop",
    title: "Wheat Harvest",
    description: "Harvest 5 wheat",
    emoji: "🌾",
    target: 5,
    targetId: "wheat",
    reward: 30,
    reputationReward: 10,
    minStars: 0,
  },
  {
    id: "harvest_carrot_5",
    type: "harvest_crop",
    title: "Carrot Picking",
    description: "Harvest 5 carrots",
    emoji: "🥕",
    target: 5,
    targetId: "carrot",
    reward: 40,
    reputationReward: 10,
    minStars: 0,
  },
  {
    id: "harvest_tomato_3",
    type: "harvest_crop",
    title: "Tomato Time",
    description: "Harvest 3 tomatoes",
    emoji: "🍅",
    target: 3,
    targetId: "tomato",
    reward: 35,
    reputationReward: 10,
    minStars: 0,
  },
  {
    id: "harvest_corn_3",
    type: "harvest_crop",
    title: "Corn Collection",
    description: "Harvest 3 corn",
    emoji: "🌽",
    target: 3,
    targetId: "corn",
    reward: 45,
    reputationReward: 10,
    minStars: 0,
  },
  {
    id: "harvest_any_10",
    type: "harvest_any",
    title: "Busy Farmer",
    description: "Harvest any 10 crops",
    emoji: "🧺",
    target: 10,
    reward: 50,
    reputationReward: 15,
    minStars: 0,
  },
  {
    id: "feed_chicken_3",
    type: "feed_animal",
    title: "Happy Chickens",
    description: "Feed chickens 3 times",
    emoji: "🐔",
    target: 3,
    targetId: "chicken",
    reward: 25,
    reputationReward: 8,
    minStars: 0,
  },
  {
    id: "collect_egg_3",
    type: "collect_product",
    title: "Egg Collector",
    description: "Collect 3 eggs",
    emoji: "🥚",
    target: 3,
    targetId: "egg",
    reward: 35,
    reputationReward: 10,
    minStars: 0,
  },
  {
    id: "collect_milk_2",
    type: "collect_product",
    title: "Fresh Dairy",
    description: "Collect 2 milk",
    emoji: "🥛",
    target: 2,
    targetId: "milk",
    reward: 40,
    reputationReward: 12,
    minStars: 1,
  },
  {
    id: "collect_wool_2",
    type: "collect_product",
    title: "Wool Gatherer",
    description: "Collect 2 wool",
    emoji: "🧶",
    target: 2,
    targetId: "wool",
    reward: 35,
    reputationReward: 12,
    minStars: 1,
  },
  {
    id: "satisfy_visitor_1",
    type: "satisfy_visitor",
    title: "Welcoming Host",
    description: "Satisfy 1 visitor",
    emoji: "😊",
    target: 1,
    reward: 20,
    reputationReward: 15,
    minStars: 0,
  },
  {
    id: "satisfy_visitor_3",
    type: "satisfy_visitor",
    title: "Popular Farm",
    description: "Satisfy 3 visitors",
    emoji: "🤝",
    target: 3,
    reward: 60,
    reputationReward: 30,
    minStars: 1,
  },
  {
    id: "earn_coins_100",
    type: "earn_coins",
    title: "Good Business",
    description: "Earn 100 coins",
    emoji: "💰",
    target: 100,
    reward: 30,
    reputationReward: 10,
    minStars: 0,
  },
  {
    id: "earn_coins_300",
    type: "earn_coins",
    title: "Thriving Farm",
    description: "Earn 300 coins",
    emoji: "💎",
    target: 300,
    reward: 80,
    reputationReward: 25,
    minStars: 2,
  },
  {
    id: "use_bakery_3",
    type: "use_machine",
    title: "Fresh Baked",
    description: "Produce 3 buns",
    emoji: "🥐",
    target: 3,
    targetId: "bakery",
    reward: 50,
    reputationReward: 15,
    minStars: 1,
  },
  {
    id: "use_dairy_2",
    type: "use_machine",
    title: "Cheese Maker",
    description: "Produce 2 cheeses",
    emoji: "🧀",
    target: 2,
    targetId: "dairy",
    reward: 60,
    reputationReward: 18,
    minStars: 1,
  },
  {
    id: "collect_factory_5",
    type: "collect_factory",
    title: "Factory Output",
    description: "Collect 5 factory products",
    emoji: "🏭",
    target: 5,
    reward: 90,
    reputationReward: 25,
    minStars: 2,
  },
  {
    id: "craft_recipe_1",
    type: "craft_recipe",
    title: "Home Cook",
    description: "Craft 1 recipe",
    emoji: "🍳",
    target: 1,
    reward: 60,
    reputationReward: 20,
    minStars: 1,
  },
  {
    id: "craft_recipe_3",
    type: "craft_recipe",
    title: "Master Chef",
    description: "Craft 3 recipes",
    emoji: "👨‍🍳",
    target: 3,
    reward: 120,
    reputationReward: 40,
    minStars: 2,
  },
  // Forest quests
  {
    id: "chop_tree_3",
    type: "chop_tree",
    title: "Lumberjack",
    description: "Chop 3 trees",
    emoji: "🪓",
    target: 3,
    reward: 60,
    reputationReward: 15,
    minStars: 0,
  },
  {
    id: "chop_tree_8",
    type: "chop_tree",
    title: "Forest Worker",
    description: "Chop 8 trees",
    emoji: "🌳",
    target: 8,
    reward: 120,
    reputationReward: 25,
    minStars: 1,
  },
  // Ship quests
  {
    id: "send_ship_1",
    type: "send_ship",
    title: "First Voyage",
    description: "Send the ship once",
    emoji: "⛵",
    target: 1,
    reward: 80,
    reputationReward: 20,
    minStars: 0,
  },
  {
    id: "send_ship_3",
    type: "send_ship",
    title: "Sea Merchant",
    description: "Send the ship 3 times",
    emoji: "🚢",
    target: 3,
    reward: 200,
    reputationReward: 40,
    minStars: 2,
  },
  // Flower quests
  {
    id: "grow_flower_3",
    type: "grow_flower",
    title: "Flower Garden",
    description: "Grow 3 flowers",
    emoji: "🌸",
    target: 3,
    reward: 50,
    reputationReward: 12,
    minStars: 1,
  },
  // Fishing quests
  {
    id: "catch_fish_3",
    type: "catch_fish",
    title: "Fisherman",
    description: "Catch 3 fish",
    emoji: "🎣",
    target: 3,
    reward: 60,
    reputationReward: 15,
    minStars: 0,
  },
  {
    id: "catch_fish_10",
    type: "catch_fish",
    title: "Angler",
    description: "Catch 10 fish",
    emoji: "🐟",
    target: 10,
    reward: 150,
    reputationReward: 30,
    minStars: 1,
  },
  {
    id: "catch_rare_fish_1",
    type: "catch_rare_fish",
    title: "Rare Catch",
    description: "Catch 1 rare fish",
    emoji: "🦈",
    target: 1,
    reward: 100,
    reputationReward: 25,
    minStars: 1,
  },
  // Market quests
  {
    id: "sell_market_1",
    type: "sell_market",
    title: "Market Trader",
    description: "Sell at the weekly market",
    emoji: "🎪",
    target: 1,
    reward: 80,
    reputationReward: 20,
    minStars: 0,
  },
  {
    id: "sell_market_3",
    type: "sell_market",
    title: "Market Regular",
    description: "Sell 3 times at market",
    emoji: "🏪",
    target: 3,
    reward: 180,
    reputationReward: 35,
    minStars: 2,
  },
];

export function pickQuests(stars: number): QuestTemplate[] {
  const eligible = QUEST_TEMPLATES.filter((q) => q.minStars <= stars);
  return [...eligible].sort(() => Math.random() - 0.5).slice(0, 3);
}

// ─── Fish definitions ─────────────────────────────────────────
import {
  FishDef,
  WeeklyBuyerDef,
  WeeklyMarketState,
  ActiveWeeklyBuyer,
  FishingState,
} from "@/types";

export const FISH: FishDef[] = [
  {
    id: "sardine",
    name: "Sardine",
    emoji: "🐟",
    value: 8,
    rarity: "common",
    minWait: 4,
    maxWait: 9,
    biteWindow: 4,
    weather: "any",
  },
  {
    id: "shrimp",
    name: "Shrimp",
    emoji: "🦐",
    value: 12,
    rarity: "common",
    minWait: 5,
    maxWait: 10,
    biteWindow: 4,
    weather: "any",
  },
  {
    id: "clownfish",
    name: "Clownfish",
    emoji: "🐠",
    value: 18,
    rarity: "uncommon",
    minWait: 6,
    maxWait: 12,
    biteWindow: 3,
    weather: ["sunny", "cloudy"],
  },
  {
    id: "pufferfish",
    name: "Pufferfish",
    emoji: "🐡",
    value: 22,
    rarity: "uncommon",
    minWait: 7,
    maxWait: 13,
    biteWindow: 3,
    weather: ["rainy", "cloudy"],
  },
  {
    id: "salmon",
    name: "Salmon",
    emoji: "🍣",
    value: 35,
    rarity: "rare",
    minWait: 8,
    maxWait: 15,
    biteWindow: 2,
    weather: ["rainy", "cloudy"],
  },
  {
    id: "squid",
    name: "Squid",
    emoji: "🦑",
    value: 40,
    rarity: "rare",
    minWait: 9,
    maxWait: 16,
    biteWindow: 2,
    weather: ["stormy", "rainy"],
  },
  {
    id: "bigcatch",
    name: "Big Catch!",
    emoji: "🦈",
    value: 80,
    rarity: "epic",
    minWait: 12,
    maxWait: 20,
    biteWindow: 1.5,
    weather: ["stormy"],
  },
];

export const FISH_RECIPES: RecipeDef[] = [
  {
    id: "sushi",
    name: "Sushi",
    emoji: "🍱",
    craftTime: 45,
    outputValue: 90,
    minStars: 1,
    ingredients: [
      { type: "fish", id: "salmon", qty: 1, emoji: "🍣", name: "Salmon" },
      { type: "crop", id: "wheat", qty: 1, emoji: "🌾", name: "Wheat" },
    ],
  },
  {
    id: "fishstew",
    name: "Fish Stew",
    emoji: "🍲",
    craftTime: 40,
    outputValue: 55,
    minStars: 0,
    ingredients: [
      { type: "fish", id: "sardine", qty: 2, emoji: "🐟", name: "Sardine" },
      { type: "crop", id: "tomato", qty: 1, emoji: "🍅", name: "Tomato" },
    ],
  },
  {
    id: "shrimpbowl",
    name: "Shrimp Bowl",
    emoji: "🥘",
    craftTime: 35,
    outputValue: 48,
    minStars: 1,
    ingredients: [
      { type: "fish", id: "shrimp", qty: 2, emoji: "🦐", name: "Shrimp" },
      { type: "crop", id: "corn", qty: 1, emoji: "🌽", name: "Corn" },
    ],
  },
];

export function initFishingState(): FishingState {
  return {
    status: "idle",
    castAt: null,
    biteAt: null,
    lastCaughtId: null,
    totalCaught: 0,
  };
}

export function pickFishForWeather(weatherType: string): FishDef {
  const eligible = FISH.filter(
    (f) => f.weather === "any" || (f.weather as string[]).includes(weatherType),
  );
  const weights = eligible.map((f) =>
    f.rarity === "common"
      ? 50
      : f.rarity === "uncommon"
        ? 28
        : f.rarity === "rare"
          ? 14
          : 5,
  );
  const total = weights.reduce((a, b) => a + b, 0);
  let rand = Math.random() * total;
  for (let i = 0; i < eligible.length; i++) {
    rand -= weights[i];
    if (rand <= 0) return eligible[i];
  }
  return eligible[0];
}

// ─── Weekly Market ────────────────────────────────────────────

export const WEEKLY_BUYERS: WeeklyBuyerDef[] = [
  {
    id: "chef_sofia",
    name: "Chef Sofia",
    emoji: "👩‍🍳",
    tier: "common",
    wantsType: "fish",
    wantsId: "salmon",
    wantsEmoji: "🍣",
    wantsName: "Salmon",
    baseMultiplier: 3.0,
    quantity: 5,
    description: "Running a seaside restaurant!",
  },
  {
    id: "lord_pemby",
    name: "Lord Pemby",
    emoji: "🎩",
    tier: "common",
    wantsType: "flower",
    wantsId: "rose",
    wantsEmoji: "🌹",
    wantsName: "Rose",
    baseMultiplier: 4.0,
    quantity: 3,
    description: "Needs flowers for his estate",
  },
  {
    id: "merchant_al",
    name: "Merchant Al",
    emoji: "🧙",
    tier: "common",
    wantsType: "factory",
    wantsId: "cheese",
    wantsEmoji: "🧀",
    wantsName: "Cheese",
    baseMultiplier: 2.5,
    quantity: 4,
    description: "Exporting to the mainland!",
  },
  {
    id: "baker_maya",
    name: "Baker Maya",
    emoji: "👩‍🍳",
    tier: "common",
    wantsType: "crop",
    wantsId: "wheat",
    wantsEmoji: "🌾",
    wantsName: "Wheat",
    baseMultiplier: 2.0,
    quantity: 8,
    description: "Opening a new bakery branch",
  },
  {
    id: "sailor_tom",
    name: "Sailor Tom",
    emoji: "⚓",
    tier: "common",
    wantsType: "fish",
    wantsId: "squid",
    wantsEmoji: "🦑",
    wantsName: "Squid",
    baseMultiplier: 3.5,
    quantity: 4,
    description: "Stocks up before long voyages",
  },
  {
    id: "herbalist",
    name: "Herbalist Mia",
    emoji: "🌿",
    tier: "common",
    wantsType: "flower",
    wantsId: "sunflower",
    wantsEmoji: "🌻",
    wantsName: "Sunflower",
    baseMultiplier: 3.0,
    quantity: 5,
    description: "Makes natural remedies",
  },
  {
    id: "inn_keeper",
    name: "Innkeeper Bob",
    emoji: "🏨",
    tier: "common",
    wantsType: "recipe",
    wantsId: "sushi",
    wantsEmoji: "🍱",
    wantsName: "Sushi",
    baseMultiplier: 2.5,
    quantity: 3,
    description: "Menu upgrade for the inn!",
  },
  {
    id: "ranch_hand",
    name: "Ranch Hand",
    emoji: "🤠",
    tier: "common",
    wantsType: "animal",
    wantsId: "milk",
    wantsEmoji: "🥛",
    wantsName: "Milk",
    baseMultiplier: 2.0,
    quantity: 6,
    description: "Bulk buying for the ranch",
  },
  // Rare buyers — high multipliers
  {
    id: "royal_chef",
    name: "Royal Chef",
    emoji: "👑",
    tier: "rare",
    wantsType: "recipe",
    wantsId: "fishstew",
    wantsEmoji: "🍲",
    wantsName: "Fish Stew",
    baseMultiplier: 5.0,
    quantity: 2,
    description: "Cooking for the royal family!",
  },
  {
    id: "museum_rep",
    name: "Museum Rep",
    emoji: "🏛️",
    tier: "rare",
    wantsType: "fish",
    wantsId: "bigcatch",
    wantsEmoji: "🦈",
    wantsName: "Big Catch",
    baseMultiplier: 6.0,
    quantity: 1,
    description: "Wants it for the exhibition!",
  },
  // Flash buyers — appear for 1 hour only
  {
    id: "mystery_man",
    name: "Mystery Man",
    emoji: "🕵️",
    tier: "flash",
    wantsType: "fish",
    wantsId: "pufferfish",
    wantsEmoji: "🐡",
    wantsName: "Pufferfish",
    baseMultiplier: 8.0,
    quantity: 2,
    description: "Pays top price, no questions asked",
  },
  {
    id: "duchess",
    name: "The Duchess",
    emoji: "👸",
    tier: "flash",
    wantsType: "flower",
    wantsId: "tulip",
    wantsEmoji: "🌷",
    wantsName: "Tulip",
    baseMultiplier: 10.0,
    quantity: 2,
    description: "In town for one day only!",
  },
];

export const WEEKLY_MARKET_DURATION = 7 * 60; // 7 minutes in dev (would be 7 days in prod)
export const FLASH_BUYER_DURATION = 60; // 60 seconds

export function generateWeeklyMarket(repStars: number): WeeklyMarketState {
  const now = Date.now();
  // Pick 3 common buyers + chance of 1 rare if rep >= 2
  const common = WEEKLY_BUYERS.filter((b) => b.tier === "common")
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const rare =
    repStars >= 2
      ? WEEKLY_BUYERS.filter((b) => b.tier === "rare")
          .sort(() => Math.random() - 0.5)
          .slice(0, 1)
      : [];
  const buyers = [...common, ...rare];

  const activeBuyers: ActiveWeeklyBuyer[] = buyers.map((b) => {
    const variance = 0.9 + Math.random() * 0.3; // ±15% multiplier variance
    const multiplier = Math.round(b.baseMultiplier * variance * 10) / 10;
    // Get base item price
    const basePrice =
      b.wantsType === "fish"
        ? FISH.find((f) => f.id === b.wantsId)?.value || 20
        : b.wantsType === "crop"
          ? CROPS.find((c) => c.id === b.wantsId)?.value || 10
          : b.wantsType === "factory"
            ? 30
            : b.wantsType === "recipe"
              ? 60
              : b.wantsType === "animal"
                ? 20
                : b.wantsType === "flower"
                  ? 25
                  : 20;
    return {
      defId: b.id,
      multiplier,
      priceEach: Math.round(basePrice * multiplier),
      quantityLeft: b.quantity,
    };
  });

  return {
    weekStartAt: now,
    weekEndsAt: now + WEEKLY_MARKET_DURATION * 1000,
    activeBuyers,
    flashBuyerId: null,
    flashEndsAt: null,
    totalSoldThisWeek: 0,
  };
}

export function maybeSpawnFlashBuyer(
  market: WeeklyMarketState,
): WeeklyMarketState {
  if (market.flashBuyerId) return market; // already one active
  if (Math.random() > 0.15) return market; // 15% chance per check
  const flash = WEEKLY_BUYERS.filter((b) => b.tier === "flash");
  const pick = flash[Math.floor(Math.random() * flash.length)];
  const basePrice =
    pick.wantsType === "fish"
      ? FISH.find((f) => f.id === pick.wantsId)?.value || 20
      : pick.wantsType === "flower"
        ? 25
        : 30;
  const flashBuyer: ActiveWeeklyBuyer = {
    defId: pick.id,
    multiplier: pick.baseMultiplier,
    priceEach: Math.round(basePrice * pick.baseMultiplier),
    quantityLeft: pick.quantity,
  };
  return {
    ...market,
    activeBuyers: [...market.activeBuyers, flashBuyer],
    flashBuyerId: pick.id,
    flashEndsAt: Date.now() + FLASH_BUYER_DURATION * 1000,
  };
}
