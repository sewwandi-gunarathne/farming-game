"use client";

import { FarmStats as FarmStatsType } from "@/types";
import { motion } from "framer-motion";
import { formatRelativeTime } from "@/lib/utils";

interface FarmStatsProps {
  stats: FarmStatsType;
  lastSaveTime: number | null;
}

const statItems = [
  { key: "totalPlots", label: "Plots", emoji: "🪴", color: "#86efac" },
  { key: "harvestedToday", label: "Harvested", emoji: "🌾", color: "#4ade80" },
  {
    key: "totalEarnings",
    label: "Earned",
    emoji: "💰",
    color: "#fbbf24",
    prefix: "$",
  },
];

export default function FarmStats({ stats, lastSaveTime }: FarmStatsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: "rgba(18, 42, 18, 0.92)",
        backdropFilter: "blur(16px)",
        borderRadius: "1rem",
        padding: "0.875rem 1.25rem",
        border: "1.5px solid rgba(74, 222, 128, 0.22)",
        boxShadow:
          "0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(74,222,128,0.1)",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "0.5rem",
        }}
      >
        {statItems.map((item, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ fontSize: "1.25rem", marginBottom: "0.15rem" }}>
              {item.emoji}
            </div>
            <div
              style={{
                color: item.color,
                fontSize: "1.9rem",
                fontWeight: "900",
                lineHeight: 1,
                textShadow: `0 0 20px ${item.color}55`,
              }}
            >
              {item.prefix ?? ""}
              {stats[item.key as keyof FarmStatsType]}
            </div>
            <div
              style={{
                color: "rgba(167,243,208,0.6)",
                fontSize: "0.62rem",
                fontWeight: "700",
                letterSpacing: "0.06em",
                marginTop: "0.2rem",
              }}
            >
              {item.label.toUpperCase()}
            </div>
          </div>
        ))}
      </div>
      {lastSaveTime && (
        <div
          style={{
            textAlign: "center",
            marginTop: "0.5rem",
            color: "rgba(167,243,208,0.3)",
            fontSize: "0.6rem",
            borderTop: "1px solid rgba(74,222,128,0.1)",
            paddingTop: "0.45rem",
          }}
        >
          💾 Saved {formatRelativeTime(lastSaveTime)}
        </div>
      )}
    </motion.div>
  );
}
