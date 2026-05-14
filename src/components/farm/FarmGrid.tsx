"use client";

import { Plot } from "@/types";
import CropTile from "./CropTile";
import Farmer, { FarmerState } from "./Farmer";
import { motion, AnimatePresence } from "framer-motion";
import { useRef } from "react";

interface HarvestAnimation {
  index: number;
  cropEmoji: string;
}

interface FarmGridProps {
  plots: Plot[];
  onPlotClick: (index: number, relPos?: { x: number; y: number }) => void;
  selectedPlotIndex: number | null;
  pendingCropId?: string | null;
  harvestAnimation?: HarvestAnimation | null;
  farmerState?: FarmerState;
}

export default function FarmGrid({
  plots,
  onPlotClick,
  selectedPlotIndex,
  pendingCropId,
  harvestAnimation,
  farmerState,
}: FarmGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);

  // Home position — top-left corner of grid
  const HOME = { x: -8, y: -8 };

  const handleTileClick = (index: number) => {
    if (!gridRef.current) {
      onPlotClick(index);
      return;
    }
    const gridRect = gridRef.current.getBoundingClientRect();
    const tiles = gridRef.current.querySelectorAll("[data-tile]");
    const tile = tiles[index] as HTMLElement;
    if (!tile) {
      onPlotClick(index);
      return;
    }
    const tileRect = tile.getBoundingClientRect();
    // Center of tile relative to grid top-left, offset for farmer size
    const relX = tileRect.left - gridRect.left + tileRect.width / 2 - 16;
    const relY = tileRect.top - gridRect.top + tileRect.height / 2 - 20;
    onPlotClick(index, { x: relX, y: relY });
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.5rem",
        }}
      >
        <span
          style={{
            color: "#4ade80",
            fontSize: "0.65rem",
            fontWeight: "800",
            letterSpacing: "0.08em",
          }}
        >
          {/* 🌾 YOUR FARM */}
        </span>
        {pendingCropId && (
          <span
            style={{
              color: "rgba(74,222,128,0.9)",
              fontSize: "0.6rem",
              fontWeight: "700",
            }}
          >
            ↓ Click a plot
          </span>
        )}
      </div>

      {/* Grid container — farmer lives inside here */}
      <div ref={gridRef} style={{ position: "relative" }}>
        {/* 3×3 Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "0.4rem",
          }}
        >
          {plots.map((plot, index) => (
            <motion.div
              key={plot.id}
              data-tile={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: index * 0.03,
                type: "spring",
                stiffness: 220,
              }}
            >
              <CropTile
                plot={plot}
                onClick={() => handleTileClick(index)}
                isSelected={selectedPlotIndex === index}
                isPendingTarget={!!(pendingCropId && !plot.cropId)}
              />
            </motion.div>
          ))}
        </div>

        {/* 🧑‍🌾 Farmer overlay — floats above the grid */}
        {farmerState && <Farmer state={farmerState} homePosition={HOME} />}
      </div>

      {/* Harvest float animation */}
      <AnimatePresence>
        {harvestAnimation && (
          <motion.div
            key={harvestAnimation.index}
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -80, scale: 1.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            style={{
              position: "fixed",
              bottom: "50%",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 60,
              pointerEvents: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.25rem",
              fontSize: "2rem",
            }}
          >
            <span>🧺</span>
            <motion.span
              initial={{ y: 0, opacity: 1 }}
              animate={{ y: -30, opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              style={{ fontSize: "1.25rem" }}
            >
              {harvestAnimation.cropEmoji}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
