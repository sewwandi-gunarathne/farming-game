"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FlowerState, FlowerPlot, Inventory } from "@/types";
import { FLOWERS } from "@/lib/crops";
import { useState, useEffect } from "react";

interface FlowerCornerProps {
  flowerState: FlowerState;
  inventory: Inventory;
  onPlantFlower: (plotId: string, flowerId: string) => void;
  onHarvestFlower: (plotId: string) => void;
}

export default function FlowerCorner({
  flowerState,
  inventory,
  onPlantFlower,
  onHarvestFlower,
}: FlowerCornerProps) {
  const [tick, setTick] = useState(0);
  const [showSelector, setShowSelector] = useState<string | null>(null);

  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(i);
  }, []);

  const getTimeLeft = (plot: FlowerPlot): number => {
    if (!plot.flowerId || !plot.plantedAt) return 0;
    const def = FLOWERS.find((f) => f.id === plot.flowerId);
    if (!def) return 0;
    return Math.max(
      0,
      Math.ceil(def.growTime - (Date.now() - plot.plantedAt) / 1000),
    );
  };

  const isReady = (plot: FlowerPlot): boolean => {
    if (!plot.flowerId || !plot.plantedAt) return false;
    const def = FLOWERS.find((f) => f.id === plot.flowerId);
    if (!def) return false;
    return (Date.now() - plot.plantedAt) / 1000 >= def.growTime;
  };

  const getProgress = (plot: FlowerPlot): number => {
    if (!plot.flowerId || !plot.plantedAt) return 0;
    const def = FLOWERS.find((f) => f.id === plot.flowerId);
    if (!def) return 0;
    return Math.min(
      100,
      ((Date.now() - plot.plantedAt) / 1000 / def.growTime) * 100,
    );
  };

  const formatTime = (s: number) =>
    s >= 60 ? `${Math.floor(s / 60)}m${s % 60}s` : `${s}s`;
  const availableFlowers = FLOWERS.filter(
    (f) => (inventory.flowers?.[f.id] || 0) > 0,
  );

  const handlePlotClick = (plot: FlowerPlot) => {
    if (isReady(plot)) {
      onHarvestFlower(plot.id);
      return;
    }
    if (!plot.flowerId) {
      setShowSelector(plot.id);
    }
  };

  return (
    <div
      style={{
        position: "relative",
        background: "rgba(38,10,26,0.92)",
        border: "1.5px solid rgba(249,168,212,0.25)",
        borderRadius: "1rem",
        padding: "0.65rem 0.9rem",
      }}
    >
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
            color: "#f9a8d4",
            fontSize: "0.6rem",
            fontWeight: "800",
            letterSpacing: "0.08em",
          }}
        >
          🌸 FLOWER CORNER
        </span>
        <span style={{ color: "rgba(249,168,212,0.35)", fontSize: "0.55rem" }}>
          grow captain's gifts here
        </span>
      </div>

      <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
        {/* 4 flower plots */}
        {flowerState.plots.map((plot) => {
          const ready = isReady(plot);
          const growing = !!plot.flowerId && !ready;
          const timeLeft = getTimeLeft(plot);
          const progress = getProgress(plot);
          const def = plot.flowerId
            ? FLOWERS.find((f) => f.id === plot.flowerId)
            : null;

          return (
            <motion.div
              key={plot.id}
              whileHover={{ scale: ready || !plot.flowerId ? 1.1 : 1.02 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => handlePlotClick(plot)}
              style={{
                flex: 1,
                aspectRatio: "1",
                borderRadius: "0.7rem",
                background: ready
                  ? "rgba(100,18,55,0.75)"
                  : growing
                    ? "rgba(55,10,35,0.7)"
                    : "rgba(28,6,18,0.65)",
                border: `2px solid ${ready ? "rgba(249,168,212,0.75)" : growing ? "rgba(249,168,212,0.22)" : "rgba(249,168,212,0.1)"}`,
                boxShadow: ready ? "0 0 12px rgba(249,168,212,0.3)" : "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                cursor: ready || !plot.flowerId ? "pointer" : "default",
                position: "relative",
                overflow: "hidden",
                minHeight: "48px",
              }}
            >
              {ready && (
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  style={{
                    position: "absolute",
                    top: "-0.75rem",
                    fontSize: "0.85rem",
                    pointerEvents: "none",
                  }}
                >
                  🧺
                </motion.div>
              )}

              <motion.span
                animate={
                  ready
                    ? { scale: [1, 1.14, 1], rotate: [0, 6, -6, 0] }
                    : growing
                      ? { rotate: [0, 3, -3, 0] }
                      : {}
                }
                transition={
                  ready
                    ? { repeat: Infinity, duration: 2 }
                    : growing
                      ? { repeat: Infinity, duration: 3.5 }
                      : {}
                }
                style={{ fontSize: def ? "1.4rem" : "0.85rem", lineHeight: 1 }}
              >
                {def ? def.emoji : "🌱"}
              </motion.span>

              {ready && (
                <div
                  style={{
                    fontSize: "0.36rem",
                    fontWeight: "800",
                    color: "#f9a8d4",
                    marginTop: "0.1rem",
                  }}
                >
                  HARVEST
                </div>
              )}
              {growing && timeLeft > 0 && (
                <div
                  style={{
                    fontSize: "0.36rem",
                    color: "rgba(249,168,212,0.55)",
                    fontWeight: "700",
                    marginTop: "0.1rem",
                  }}
                >
                  ⏱{formatTime(timeLeft)}
                </div>
              )}
              {!plot.flowerId && (
                <div
                  style={{
                    fontSize: "0.36rem",
                    color: "rgba(249,168,212,0.35)",
                    fontWeight: "600",
                  }}
                >
                  tap
                </div>
              )}

              {growing && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "0.18rem",
                    left: "0.25rem",
                    right: "0.25rem",
                    height: "2px",
                    background: "rgba(255,255,255,0.08)",
                    borderRadius: "9999px",
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                    style={{
                      height: "100%",
                      borderRadius: "9999px",
                      background: "linear-gradient(90deg,#f9a8d4,#ec4899)",
                    }}
                  />
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Seed inventory sidebar */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
            minWidth: "36px",
          }}
        >
          {availableFlowers.length > 0 ? (
            availableFlowers.slice(0, 4).map((f) => (
              <div
                key={f.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.15rem",
                }}
              >
                <span style={{ fontSize: "0.65rem" }}>{f.emoji}</span>
                <span
                  style={{
                    fontSize: "0.45rem",
                    color: "rgba(249,168,212,0.55)",
                    fontWeight: "700",
                  }}
                >
                  ×{inventory.flowers?.[f.id] || 0}
                </span>
              </div>
            ))
          ) : (
            <div
              style={{
                fontSize: "0.42rem",
                color: "rgba(249,168,212,0.28)",
                textAlign: "center",
                lineHeight: 1.3,
              }}
            >
              seeds
              <br />
              from
              <br />
              ship 🚢
            </div>
          )}
        </div>
      </div>

      {/* Flower selector sheet */}
      <AnimatePresence>
        {showSelector && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            style={{
              position: "absolute",
              bottom: "calc(100% + 0.5rem)",
              left: "0.75rem",
              right: "0.75rem",
              background: "rgba(25,5,15,0.98)",
              backdropFilter: "blur(20px)",
              border: "1.5px solid rgba(249,168,212,0.28)",
              borderRadius: "1rem",
              padding: "0.75rem",
              zIndex: 30,
              boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
            }}
          >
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
                  color: "#f9a8d4",
                  fontSize: "0.75rem",
                  fontWeight: "800",
                }}
              >
                🌸 Choose Flower
              </span>
              <button
                onClick={() => setShowSelector(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(249,168,212,0.5)",
                  cursor: "pointer",
                  fontSize: "0.9rem",
                }}
              >
                ✕
              </button>
            </div>

            {availableFlowers.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  color: "rgba(249,168,212,0.4)",
                  fontSize: "0.72rem",
                  padding: "0.5rem",
                }}
              >
                No flower seeds yet!
                <br />
                <span style={{ fontSize: "0.65rem" }}>
                  Complete ship orders to earn them 🚢
                </span>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "0.4rem",
                }}
              >
                {availableFlowers.map((f) => (
                  <motion.button
                    key={f.id}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      onPlantFlower(showSelector!, f.id);
                      setShowSelector(null);
                    }}
                    style={{
                      background: "rgba(55,12,35,0.85)",
                      border: "1px solid rgba(249,168,212,0.22)",
                      borderRadius: "0.625rem",
                      padding: "0.5rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ fontSize: "1.2rem" }}>{f.emoji}</span>
                    <div>
                      <div
                        style={{
                          color: "#fdf2f8",
                          fontSize: "0.7rem",
                          fontWeight: "700",
                        }}
                      >
                        {f.name}
                      </div>
                      <div
                        style={{
                          color: "rgba(249,168,212,0.45)",
                          fontSize: "0.58rem",
                        }}
                      >
                        ⏱{f.growTime}s · ${f.value}
                      </div>
                      <div
                        style={{
                          color: "#f9a8d4",
                          fontSize: "0.58rem",
                          fontWeight: "700",
                        }}
                      >
                        ×{inventory.flowers?.[f.id] || 0} left
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
