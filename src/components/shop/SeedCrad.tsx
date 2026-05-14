"use client";

import { Crop } from "@/types";
import { motion } from "framer-motion";

interface SeedCardProps {
  crop: Crop;
  quantity: number;
  onBuy: (cropId: string) => void;
  coins: number;
}

export default function SeedCard({
  crop,
  quantity,
  onBuy,
  coins,
}: SeedCardProps) {
  const canAfford = coins >= crop.seedCost;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-amber-800/40 backdrop-blur-md rounded-2xl p-4 border border-amber-700/50"
    >
      <div className="flex items-center gap-3 mb-3">
        <span className="text-4xl">{crop.emoji}</span>
        <div>
          <h3 className="font-bold text-amber-50">{crop.name}</h3>
          <p className="text-xs text-amber-200/70">Grows in {crop.growTime}s</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-amber-200">Price</span>
          <span className="text-amber-50 font-bold">${crop.seedCost}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-amber-200">Sell for</span>
          <span className="text-amber-50 font-bold">${crop.value}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-amber-200">Owned</span>
          <span className="text-amber-50 font-bold">{quantity}</span>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onBuy(crop.id)}
        disabled={!canAfford}
        className={`
          w-full mt-4 py-3 rounded-xl font-medium transition-all
          ${
            canAfford
              ? "bg-amber-600 text-white hover:bg-amber-500 shadow-lg"
              : "bg-amber-900/50 text-amber-200/50 cursor-not-allowed"
          }
        `}
      >
        {canAfford ? "Buy Seed" : "Not Enough Coins"}
      </motion.button>
    </motion.div>
  );
}
