export interface Crop {
  id: string;
  name: string;
  emoji: string;
  growTime: number;
  value: number;
  seedCost: number;
  isRare?: boolean; // rare crops from ship gifts
}

export interface Plot {
  id: string;
  cropId: string | null;
  plantedAt: number | null;
  isHarvestable: boolean;
  growthStage: number;
}

export interface Inventory {
  coins: number;
  seeds: { [cropId: string]: number };
  harvested: { [cropId: string]: number };
  animalProducts: { [productId: string]: number };
  factoryProducts: { [productId: string]: number };
  recipeProducts: { [recipeId: string]: number };
  forestMaterials: { [materialId: string]: number };
  flowers: { [flowerId: string]: number };
  fish: { [fishId: string]: number };
}

export interface FarmStats {
  totalPlots: number;
  harvestedToday: number;
  totalEarnings: number;
}

export interface MarketPrice {
  cropId: string;
  basePrice: number;
  currentPrice: number;
  trend: "up" | "down" | "stable";
  change: number;
}

export type AnimalType = "chicken" | "cow" | "sheep";
export type HouseType = "coop" | "barn" | "pen";

export interface AnimalHouseDef {
  id: HouseType;
  name: string;
  emoji: string;
  animalType: AnimalType;
  cost: number;
  maxAnimals: number;
  description: string;
}

export interface AnimalDef {
  id: AnimalType;
  name: string;
  emoji: string;
  cost: number;
  feedCropId: string;
  feedCropEmoji: string;
  feedCropName: string;
  productId: string;
  productEmoji: string;
  productName: string;
  productValue: number;
  productionTime: number;
  houseType: HouseType;
}

export interface Animal {
  id: string;
  type: AnimalType;
  fedAt: number | null;
  productReady: boolean;
  productReadyAt: number | null;
  lastProductAt: number | null;
}

export interface AnimalHouse {
  id: HouseType;
  built: boolean;
  animals: Animal[];
}

// ─── Factory ────────────────────────────────────────────────
export type MachineId = "bakery" | "dairy" | "woolmill" | "saucefactory";

export interface MachineDef {
  id: MachineId;
  name: string;
  emoji: string;
  cost: number;
  inputType: "crop" | "animalProduct";
  inputId: string;
  inputEmoji: string;
  inputName: string;
  outputId: string;
  outputEmoji: string;
  outputName: string;
  outputValue: number;
  processingTime: number;
  description: string;
}

export interface MachineState {
  id: MachineId;
  built: boolean;
  processing: boolean;
  startedAt: number | null;
  productReady: boolean;
}

// ─── Weather ────────────────────────────────────────────────
export type WeatherType = "sunny" | "rainy" | "cloudy" | "stormy";

export interface Weather {
  type: WeatherType;
  startedAt: number;
  duration: number;
}

// ─── Reputation ─────────────────────────────────────────────
export interface Reputation {
  points: number;
  stars: number;
  satisfied: number;
  dismissed: number;
}

// ─── Quests ─────────────────────────────────────────────────
export type QuestType =
  | "harvest_crop"
  | "harvest_any"
  | "feed_animal"
  | "collect_product"
  | "satisfy_visitor"
  | "earn_coins"
  | "use_machine"
  | "collect_factory"
  | "craft_recipe"
  | "chop_tree"
  | "send_ship"
  | "grow_flower"
  | "catch_fish"
  | "catch_rare_fish"
  | "sell_market";

export interface QuestTemplate {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  emoji: string;
  target: number;
  targetId?: string;
  reward: number;
  reputationReward: number;
  minStars: number;
}

export interface ActiveQuest {
  templateId: string;
  progress: number;
  completed: boolean;
  completedAt: number | null;
}

export interface QuestState {
  active: ActiveQuest[];
  lastRefresh: number;
}

// ─── Recipe Board ───────────────────────────────────────────
export interface RecipeDef {
  id: string;
  name: string;
  emoji: string;
  ingredients: {
    id: string;
    emoji: string;
    name: string;
    type:
      | "factoryProduct"
      | "animalProduct"
      | "forestMaterial"
      | "fish"
      | "crop";
    qty?: number; // <-- add this (used in fish recipes)
  }[];
  outputValue: number;
  craftTime: number;
  minStars: number;
}

export interface CraftingState {
  recipeId: string | null;
  startedAt: number | null;
  ready: boolean;
}

// ─── Leaderboard ────────────────────────────────────────────
export interface LeaderboardStats {
  totalCoinsEarned: number;
  visitorsSatisfied: number;
  questsCompleted: number;
  factoryItemsProduced: number;
  animalsFed: number;
  recipiesCrafted: number;
  bestDayCoins: number;
  todayCoins: number;
  todayDate: string;
  shipsSent: number;
  treesChopped: number;
  flowersGrown: number;
}

// ─── Farm Decorations ───────────────────────────────────────
export interface DecorationDef {
  id: string;
  name: string;
  emoji: string;
  visitorBonus: number;
  milestone: {
    type:
      | "coins_earned"
      | "visitors_satisfied"
      | "quests_completed"
      | "animals_fed"
      | "factory_produced"
      | "rep_stars"
      | "crops_harvested"
      | "ships_sent"
      | "trees_chopped";
    target: number;
    description: string;
  };
}

export interface DecorationState {
  unlockedIds: string[];
}

// ─── Forest ─────────────────────────────────────────────────
export type TreeType = "oak" | "apple" | "coconut";

export interface TreeDef {
  id: TreeType;
  name: string;
  emoji: string;
  choppedEmoji: string;
  materialId: string;
  materialEmoji: string;
  materialName: string;
  materialValue: number;
  regrowTime: number; // seconds to regrow after chopping
  yield: number; // how many materials per chop
}

export type TreeState = "seedling" | "growing" | "grown" | "chopped";

export interface ForestTree {
  id: string;
  type: TreeType;
  state: TreeState;
  plantedAt: number;
  choppedAt: number | null;
  regrowsAt: number | null;
}

export interface ForestState {
  trees: ForestTree[];
}

// ─── Flower Corner ───────────────────────────────────────────
export type FlowerType = "rose" | "sunflower" | "tulip" | "daisy";

export interface FlowerDef {
  id: FlowerType;
  name: string;
  emoji: string;
  growTime: number; // seconds
  value: number; // sell value
  seedSource: "ship_gift" | "forest";
}

export interface FlowerPlot {
  id: string;
  flowerId: FlowerType | null;
  plantedAt: number | null;
  isHarvestable: boolean;
}

export interface FlowerState {
  plots: FlowerPlot[];
}

// ─── Ship / Harbor ───────────────────────────────────────────
export type ShipStatus =
  | "at_sea" // sailing, not yet arrived
  | "docked" // at harbor, waiting for cargo
  | "loading" // cargo being loaded
  | "departing" // leaving harbor
  | "returning"; // coming back with gifts

export interface ShipOrderItem {
  type:
    | "crop"
    | "animalProduct"
    | "factoryProduct"
    | "recipeProduct"
    | "forestMaterial"
    | "flower";
  id: string;
  emoji: string;
  name: string;
  quantity: number;
}

export interface ShipGift {
  type:
    | "coins"
    | "rareSeed"
    | "flowerSeed"
    | "forestSeed"
    | "reputation"
    | "mystery";
  id?: string;
  emoji: string;
  name: string;
  amount: number;
  quantity: number;
}

export interface ShipOrder {
  id: string;
  items: ShipOrderItem[];
  rewards: ShipGift[];
  coinReward: number;
  timeLimit: number; // seconds captain waits
}

export interface ShipState {
  status: ShipStatus;
  currentOrder: ShipOrder | null;
  dockedAt: number | null;
  departsAt: number | null;
  departedAt: number | null;
  returnsAt: number | null;
  pendingGifts: ShipGift[];
  totalShipsSent: number;
}

// ─── Fishing ──────────────────────────────────────────────────

export type FishRarity = "common" | "uncommon" | "rare" | "epic";

export type FishingStatus =
  | "idle" // rod put away
  | "casting" // line in water, waiting
  | "biting" // fish on! tap now!
  | "caught" // success
  | "missed" // window expired
  | "reeling"; // brief reel animation

export interface FishDef {
  id: string;
  name: string;
  emoji: string;
  value: number;
  rarity: FishRarity;
  minWait: number; // min seconds before bite
  maxWait: number; // max seconds before bite
  biteWindow: number; // seconds to tap before fish escapes
  weather: WeatherType[] | "any"; // which weather it appears in
}

export interface CaughtFish {
  fishId: string;
  quantity: number;
}

export interface FishingState {
  status: FishingStatus;
  castAt: number | null; // when line was cast
  biteAt: number | null; // when fish bit
  lastCaughtId: string | null; // for animation
  totalCaught: number;
}

// ─── Weekly Market ────────────────────────────────────────────

export type MarketBuyerTier = "common" | "rare" | "flash";

export interface WeeklyBuyerDef {
  id: string;
  name: string;
  emoji: string;
  tier: MarketBuyerTier;
  wantsType: "crop" | "animal" | "factory" | "recipe" | "fish" | "flower";
  wantsId: string;
  wantsEmoji: string;
  wantsName: string;
  baseMultiplier: number; // e.g. 3.0 = 3x base price
  quantity: number; // how many they want
  description: string;
}

export interface ActiveWeeklyBuyer {
  defId: string;
  multiplier: number; // actual multiplier this week
  priceEach: number; // computed sell price
  quantityLeft: number; // how many still available to sell
}

export interface WeeklyMarketState {
  weekStartAt: number; // timestamp this market week started
  weekEndsAt: number; // timestamp this week ends
  activeBuyers: ActiveWeeklyBuyer[];
  flashBuyerId: string | null; // if a flash buyer is active
  flashEndsAt: number | null;
  totalSoldThisWeek: number;
}
