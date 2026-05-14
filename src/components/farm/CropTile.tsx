"use client";

import { Plot } from "@/types";
import { CROPS } from "@/lib/crops";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

interface CropTileProps {
  plot: Plot;
  onClick: () => void;
  isSelected: boolean;
  isPendingTarget?: boolean;
}

export default function CropTile({
  plot,
  onClick,
  isSelected,
  isPendingTarget,
}: CropTileProps) {
  const [growthPct, setGrowthPct] = useState(plot.growthStage ?? 0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const crop = plot.cropId ? CROPS.find((c) => c.id === plot.cropId) : null;

  useEffect(() => {
    if (!plot.cropId || !plot.plantedAt || !crop) return;
    const interval = setInterval(() => {
      const elapsed = (Date.now() - plot.plantedAt!) / 1000;
      const pct = Math.min((elapsed / crop.growTime) * 100, 100);
      const remaining = Math.max(Math.ceil(crop.growTime - elapsed), 0);
      setGrowthPct(Math.round(pct));
      setTimeLeft(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [plot.cropId, plot.plantedAt, plot.isHarvestable, crop]);

  useEffect(() => {
    if (!plot.cropId) {
      setTimeLeft(null);
      setGrowthPct(0);
    }
  }, [plot.cropId]);

  const isEmpty = !plot.cropId;
  const isReady = plot.isHarvestable || (timeLeft !== null && timeLeft <= 0);
  const isGrowing = plot.cropId && !isReady;

  const tileBg = isReady
    ? "rgba(120,53,15,0.7)"
    : isGrowing
      ? "rgba(69,26,3,0.65)"
      : isPendingTarget
        ? "rgba(34,197,94,0.2)"
        : "rgba(55,20,2,0.55)";

  const tileBorder = isReady
    ? "rgba(251,191,36,0.7)"
    : isSelected || isPendingTarget
      ? "rgba(74,222,128,0.7)"
      : isGrowing
        ? "rgba(180,83,9,0.4)"
        : "rgba(120,53,15,0.35)";

  const formatTime = (s: number) =>
    s >= 60 ? `${Math.floor(s / 60)}m${s % 60}s` : `${s}s`;

  return (
    <motion.div
      whileHover={{ scale: isEmpty || isReady ? 1.06 : 1.02 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      style={{
        position: "relative",
        aspectRatio: "1",
        borderRadius: "0.625rem",
        cursor: isEmpty || isReady || isPendingTarget ? "pointer" : "default",
        background: tileBg,
        border: `2px solid ${tileBorder}`,
        boxShadow: isReady
          ? "0 0 14px rgba(251,191,36,0.4), inset 0 0 6px rgba(251,191,36,0.1)"
          : isSelected || isPendingTarget
            ? "0 0 10px rgba(74,222,128,0.4)"
            : "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "visible",
        transition: "border-color 0.2s, background 0.2s, box-shadow 0.2s",
      }}
    >
      {/* Bouncing basket */}
      {isReady && (
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
          style={{
            position: "absolute",
            top: "-1rem",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "1rem",
            zIndex: 10,
            pointerEvents: "none",
            filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))",
          }}
        >
          🧺
        </motion.div>
      )}

      {/* Crop emoji — smaller */}
      <motion.span
        animate={isReady ? { scale: [1, 1.1, 1] } : {}}
        transition={isReady ? { repeat: Infinity, duration: 2 } : {}}
        style={{ fontSize: "1.6rem", lineHeight: 1, zIndex: 1 }}
      >
        {isEmpty ? (isPendingTarget ? "🟩" : "🟫") : (crop?.emoji ?? "🌱")}
      </motion.span>

      {/* Time left */}
      {isGrowing && timeLeft !== null && timeLeft > 0 && (
        <div
          style={{
            marginTop: "0.1rem",
            fontSize: "0.48rem",
            fontWeight: "700",
            color: "rgba(251,191,36,0.85)",
            letterSpacing: "0.02em",
            zIndex: 1,
          }}
        >
          {formatTime(timeLeft)}
        </div>
      )}

      {/* READY badge */}
      {isReady && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            position: "absolute",
            bottom: "0.2rem",
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(251,191,36,0.9)",
            borderRadius: "9999px",
            fontSize: "0.4rem",
            fontWeight: "800",
            color: "#451a03",
            padding: "0.1rem 0.3rem",
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
          }}
        >
          HARVEST
        </motion.div>
      )}

      {/* Growth bar */}
      {isGrowing && (
        <div
          style={{
            position: "absolute",
            bottom: "0.2rem",
            left: "0.3rem",
            right: "0.3rem",
            height: "2px",
            background: "rgba(0,0,0,0.3)",
            borderRadius: "9999px",
            overflow: "hidden",
          }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${growthPct}%` }}
            transition={{ duration: 0.6 }}
            style={{
              height: "100%",
              borderRadius: "9999px",
              background:
                growthPct > 75
                  ? "linear-gradient(90deg, #4ade80, #22c55e)"
                  : growthPct > 40
                    ? "linear-gradient(90deg, #facc15, #eab308)"
                    : "linear-gradient(90deg, #fb923c, #f97316)",
            }}
          />
        </div>
      )}
    </motion.div>
  );
}
