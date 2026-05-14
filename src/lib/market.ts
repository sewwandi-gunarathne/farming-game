import { MarketPrice, Inventory } from "@/types";
import { CROPS, ANIMALS } from "./crops";

export const calculateMarketPrices = (
  harvestedAmounts: { [cropId: string]: number },
  totalHarvested: number,
): MarketPrice[] => {
  return CROPS.map((crop) => {
    const basePrice = crop.value;
    const harvestedCount = harvestedAmounts[crop.id] || 0;

    let priceModifier = 1.0;
    let trend: "up" | "down" | "stable" = "stable";
    let change = 0;

    if (harvestedCount > 0) {
      const supplyFactor = Math.min(harvestedCount / 10, 0.5);
      priceModifier -= supplyFactor;
      const randomFactor = Math.random() * 0.2 - 0.1;
      priceModifier += randomFactor;
      if (randomFactor > 0.05) trend = "up";
      else if (randomFactor < -0.05) trend = "down";
      change = Math.round(randomFactor * 100);
    }

    const currentPrice = Math.max(
      Math.round(basePrice * priceModifier),
      Math.round(basePrice * 0.2),
    );

    return { cropId: crop.id, basePrice, currentPrice, trend, change };
  });
};

export const calculateAnimalProductPrices = (productAmounts: {
  [productId: string]: number;
}): MarketPrice[] => {
  return ANIMALS.map((animal) => {
    const basePrice = animal.productValue;
    const amount = productAmounts[animal.productId] || 0;
    let priceModifier = 1.0;
    let trend: "up" | "down" | "stable" = "stable";
    let change = 0;

    if (amount > 0) {
      const supplyFactor = Math.min(amount / 5, 0.4);
      priceModifier -= supplyFactor;
      const randomFactor = Math.random() * 0.2 - 0.1;
      priceModifier += randomFactor;
      if (randomFactor > 0.05) trend = "up";
      else if (randomFactor < -0.05) trend = "down";
      change = Math.round(randomFactor * 100);
    }

    const currentPrice = Math.max(
      Math.round(basePrice * priceModifier),
      Math.round(basePrice * 0.2),
    );

    return { cropId: animal.productId, basePrice, currentPrice, trend, change };
  });
};

export const sellCrop = (
  inventory: Inventory,
  cropId: string,
  quantity: number,
  marketPrices: MarketPrice[],
): Inventory => {
  const marketPrice = marketPrices.find((mp) => mp.cropId === cropId)!;
  if (!inventory.harvested[cropId] || inventory.harvested[cropId] < quantity) {
    throw new Error("Not enough crops to sell");
  }
  return {
    ...inventory,
    coins: inventory.coins + marketPrice.currentPrice * quantity,
    harvested: {
      ...inventory.harvested,
      [cropId]: inventory.harvested[cropId] - quantity,
    },
  };
};

export const sellAnimalProduct = (
  inventory: Inventory,
  productId: string,
  quantity: number,
  marketPrices: MarketPrice[],
): Inventory => {
  const marketPrice = marketPrices.find((mp) => mp.cropId === productId)!;
  const current = inventory.animalProducts[productId] || 0;
  if (current < quantity) throw new Error("Not enough products to sell");
  return {
    ...inventory,
    coins: inventory.coins + marketPrice.currentPrice * quantity,
    animalProducts: {
      ...inventory.animalProducts,
      [productId]: current - quantity,
    },
  };
};

export const sellAllCrops = (
  inventory: Inventory,
  marketPrices: MarketPrice[],
): Inventory => {
  let totalEarnings = 0;
  const newHarvested = { ...inventory.harvested };
  Object.keys(newHarvested).forEach((cropId) => {
    const quantity = newHarvested[cropId];
    if (quantity > 0) {
      const marketPrice = marketPrices.find((mp) => mp.cropId === cropId);
      if (marketPrice) {
        totalEarnings += marketPrice.currentPrice * quantity;
        newHarvested[cropId] = 0;
      }
    }
  });
  return {
    ...inventory,
    coins: inventory.coins + totalEarnings,
    harvested: newHarvested,
  };
};
