"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ForestState, ForestTree, Inventory } from "@/types";
import { TREES } from "@/lib/crops";
import { useState, useEffect } from "react";

interface ForestBackgroundProps {
  forestState: ForestState;
  inventory: Inventory;
  onChopTree: (treeId: string) => void;
}

export default function ForestBackground({
  forestState,
  inventory,
  onChopTree,
}: ForestBackgroundProps) {
  const [tick, setTick] = useState(0);
  const [choppingId, setChoppingId] = useState<string | null>(null);

  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(i);
  }, []);

  const handleChop = (tree: ForestTree) => {
    if (tree.state !== "grown") return;
    setChoppingId(tree.id);
    setTimeout(() => setChoppingId(null), 600);
    onChopTree(tree.id);
  };

  const getTimeLeft = (tree: ForestTree): number => {
    if (tree.state !== "chopped" || !tree.regrowsAt) return 0;
    return Math.max(0, Math.ceil((tree.regrowsAt - Date.now()) / 1000));
  };

  const formatTime = (s: number) =>
    s >= 60 ? `${Math.floor(s / 60)}m${s % 60}s` : `${s}s`;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        borderRadius: "1.25rem 1.25rem 0 0",
        overflow: "hidden",
        background:
          "linear-gradient(180deg, rgba(5,15,5,0.97) 0%, rgba(15,35,12,0.95) 100%)",
        border: "1.5px solid rgba(74,222,128,0.18)",
        borderBottom: "none",
        padding: "0.6rem 1rem 0.4rem",
        minHeight: "82px",
      }}
    >
      {/* Sky stars */}
      {[8, 20, 33, 48, 62, 75, 88].map((left, i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.2, 0.9, 0.2] }}
          transition={{
            repeat: Infinity,
            duration: 1.8 + i * 0.35,
            delay: i * 0.25,
          }}
          style={{
            position: "absolute",
            top: `${5 + (i % 3) * 7}%`,
            left: `${left}%`,
            width: "2px",
            height: "2px",
            borderRadius: "50%",
            background: "white",
            pointerEvents: "none",
          }}
        />
      ))}

      {/* Section label */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          marginBottom: "0.35rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            color: "rgba(74,222,128,0.65)",
            fontSize: "0.6rem",
            fontWeight: "800",
            letterSpacing: "0.08em",
          }}
        >
          🌳 FOREST
        </span>
        <span style={{ color: "rgba(74,222,128,0.3)", fontSize: "0.55rem" }}>
          tap to chop
        </span>
      </div>

      {/* Trees */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-around",
          height: "50px",
        }}
      >
        {forestState.trees.map((tree, i) => {
          const def = TREES.find((t) => t.id === tree.type)!;
          const isGrown = tree.state === "grown";
          const isChopped = tree.state === "chopped";
          const isChopping = choppingId === tree.id;
          const timeLeft = getTimeLeft(tree);
          const matCount = inventory.forestMaterials?.[def.materialId] || 0;

          return (
            <motion.div
              key={tree.id}
              onClick={() => handleChop(tree)}
              whileHover={isGrown ? { scale: 1.12, y: -3 } : {}}
              whileTap={isGrown ? { scale: 0.9 } : {}}
              animate={
                isChopping
                  ? { rotate: [0, -15, 15, -8, 0], x: [0, -3, 3, -2, 0] }
                  : {}
              }
              transition={isChopping ? { duration: 0.4 } : {}}
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                cursor: isGrown ? "pointer" : "default",
                opacity: isChopped ? 0.45 : 1,
              }}
            >
              {/* Sway animation */}
              <motion.span
                animate={isGrown ? { rotate: [0, 2, -2, 1, 0] } : {}}
                transition={
                  isGrown
                    ? {
                        repeat: Infinity,
                        duration: 2.5 + i * 0.5,
                        ease: "easeInOut",
                        delay: i * 0.4,
                      }
                    : {}
                }
                style={{
                  fontSize: isGrown ? "1.9rem" : "1.2rem",
                  lineHeight: 1,
                  filter: isGrown
                    ? "drop-shadow(0 2px 5px rgba(0,0,0,0.6))"
                    : "grayscale(0.8) opacity(0.5)",
                }}
              >
                {isGrown ? def.emoji : def.choppedEmoji}
              </motion.span>

              {/* Yield hint */}
              {isGrown && (
                <div
                  style={{
                    fontSize: "0.42rem",
                    color: "rgba(74,222,128,0.55)",
                    fontWeight: "700",
                    display: "flex",
                    alignItems: "center",
                    gap: "1px",
                  }}
                >
                  {def.materialEmoji}×{def.yield}
                </div>
              )}

              {/* Regrow timer */}
              {isChopped && timeLeft > 0 && (
                <motion.div
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                  style={{
                    fontSize: "0.42rem",
                    color: "rgba(251,191,36,0.7)",
                    fontWeight: "700",
                  }}
                >
                  ⏱{formatTime(timeLeft)}
                </motion.div>
              )}

              {/* Material burst */}
              <AnimatePresence>
                {isChopping && (
                  <motion.div
                    initial={{ opacity: 1, scale: 0.6, y: 0 }}
                    animate={{ opacity: 0, scale: 1.8, y: -24 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55 }}
                    style={{
                      position: "absolute",
                      top: 0,
                      fontSize: "1rem",
                      pointerEvents: "none",
                      zIndex: 10,
                    }}
                  >
                    {def.materialEmoji}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Material count badge */}
              {matCount > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: "-3px",
                    right: "-5px",
                    background: "rgba(74,222,128,0.92)",
                    borderRadius: "9999px",
                    minWidth: "14px",
                    height: "14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.42rem",
                    fontWeight: "800",
                    color: "#052e16",
                    padding: "0 2px",
                  }}
                >
                  {matCount}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Ground glow line */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          height: "2px",
          background:
            "linear-gradient(90deg,transparent,rgba(74,222,128,0.18),rgba(34,197,94,0.28),rgba(74,222,128,0.18),transparent)",
          marginTop: "0.2rem",
          borderRadius: "9999px",
        }}
      />
    </div>
  );
}
