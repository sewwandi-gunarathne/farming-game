"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

// ─── Types ────────────────────────────────────────────────────
export type FarmerAction =
  | "idle"
  | "walking"
  | "harvesting"
  | "planting"
  | "feeding"
  | "collecting"
  | "processing"
  | "crafting"
  | "celebrating";

export interface FarmerTarget {
  x: number; // pixel x relative to grid container
  y: number; // pixel y relative to grid container
}

export interface FarmerState {
  action: FarmerAction;
  target: FarmerTarget | null;
  actionEmoji: string;
  facingLeft: boolean;
}

interface FarmerProps {
  state: FarmerState;
  homePosition: FarmerTarget;
  onActionComplete?: () => void;
}

// ─── Action emoji map ─────────────────────────────────────────
const ACTION_SPEECH: Record<FarmerAction, string> = {
  idle: "",
  walking: "",
  harvesting: "🌾",
  planting: "🌱",
  feeding: "🍽️",
  collecting: "🧺",
  processing: "⚙️",
  crafting: "🍳",
  celebrating: "🎉",
};

// ─── Farmer Component ─────────────────────────────────────────
export default function Farmer({
  state,
  homePosition,
  onActionComplete,
}: FarmerProps) {
  const [showSpeech, setShowSpeech] = useState(false);
  const [showDust, setShowDust] = useState(false);

  const currentX = state.target ? state.target.x : homePosition.x;
  const currentY = state.target ? state.target.y : homePosition.y;

  const isActing = state.action !== "idle" && state.action !== "walking";
  const isWalking = state.action === "walking";
  const isCelebrating = state.action === "celebrating";

  // Show speech bubble on action
  useEffect(() => {
    if (isActing && ACTION_SPEECH[state.action]) {
      setShowSpeech(true);
      setShowDust(true);
      const t1 = setTimeout(() => setShowSpeech(false), 1200);
      const t2 = setTimeout(() => setShowDust(false), 600);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [state.action, isActing]);

  // Notify parent when action completes
  useEffect(() => {
    if (isActing) {
      const t = setTimeout(() => {
        onActionComplete?.();
      }, 1400);
      return () => clearTimeout(t);
    }
  }, [state.action]);

  return (
    <motion.div
      animate={{ x: currentX, y: currentY }}
      transition={{
        type: "spring",
        stiffness: 120,
        damping: 18,
        mass: 0.8,
      }}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: 20,
        pointerEvents: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Speech bubble */}
      <AnimatePresence>
        {showSpeech && ACTION_SPEECH[state.action] && (
          <motion.div
            initial={{ opacity: 0, scale: 0, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0, y: -4 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            style={{
              position: "absolute",
              top: "-2.2rem",
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(255,255,255,0.97)",
              border: "1.5px solid rgba(0,0,0,0.08)",
              borderRadius: "0.75rem",
              padding: "0.2rem 0.5rem",
              fontSize: "1.1rem",
              whiteSpace: "nowrap",
              boxShadow: "0 3px 10px rgba(0,0,0,0.2)",
              // speech bubble tail
              zIndex: 30,
            }}
          >
            {ACTION_SPEECH[state.action]}
            {/* Tail */}
            <div
              style={{
                position: "absolute",
                bottom: "-6px",
                left: "50%",
                transform: "translateX(-50%)",
                width: 0,
                height: 0,
                borderLeft: "5px solid transparent",
                borderRight: "5px solid transparent",
                borderTop: "6px solid rgba(255,255,255,0.97)",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dust puff when arriving */}
      <AnimatePresence>
        {showDust && (
          <motion.div
            initial={{ opacity: 0.8, scale: 0.5, y: 8 }}
            animate={{ opacity: 0, scale: 1.8, y: 16 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              position: "absolute",
              bottom: "-0.5rem",
              left: "50%",
              transform: "translateX(-50%)",
              fontSize: "0.9rem",
              pointerEvents: "none",
            }}
          >
            💨
          </motion.div>
        )}
      </AnimatePresence>

      {/* Farmer emoji */}
      <motion.div
        // Flip horizontally when facing left
        animate={{
          scaleX: state.facingLeft ? -1 : 1,
          // Walking bob
          y: isWalking ? [0, -3, 0, -3, 0] : 0,
          // Action bob
          rotate:
            isActing && !isCelebrating
              ? [0, -8, 8, -8, 0]
              : isCelebrating
                ? [0, -12, 12, -12, 12, 0]
                : [0, 1, -1, 0],
        }}
        transition={{
          y: isWalking
            ? { repeat: Infinity, duration: 0.35, ease: "easeInOut" }
            : { duration: 0.2 },
          rotate: isActing
            ? { duration: 0.5, ease: "easeInOut" }
            : { repeat: Infinity, duration: 3, ease: "easeInOut" },
          scaleX: { duration: 0.15 },
        }}
        style={{
          fontSize: "1.8rem",
          lineHeight: 1,
          filter: isCelebrating
            ? "drop-shadow(0 0 8px rgba(251,191,36,0.8))"
            : isActing
              ? "drop-shadow(0 2px 4px rgba(0,0,0,0.4))"
              : "drop-shadow(0 2px 3px rgba(0,0,0,0.3))",
          cursor: "default",
          userSelect: "none",
        }}
      >
        🧑‍🌾
      </motion.div>

      {/* Shadow */}
      <motion.div
        animate={{
          scaleX: isActing ? 1.2 : isWalking ? [1, 0.8, 1] : 1,
          opacity: isActing ? 0.5 : 0.3,
        }}
        transition={
          isWalking ? { repeat: Infinity, duration: 0.35 } : { duration: 0.2 }
        }
        style={{
          width: "1.4rem",
          height: "0.35rem",
          background: "rgba(0,0,0,0.4)",
          borderRadius: "50%",
          marginTop: "-0.1rem",
          filter: "blur(2px)",
        }}
      />
    </motion.div>
  );
}

// ─── Hook: useFarmer ──────────────────────────────────────────
// Controls farmer state — call triggerFarmerAction from farm_page.tsx

export interface FarmerActionPayload {
  action: FarmerAction;
  target: FarmerTarget;
  actionEmoji?: string;
  facingLeft?: boolean;
}

export function useFarmer(homePosition: FarmerTarget) {
  const [farmerState, setFarmerState] = useState<FarmerState>({
    action: "idle",
    target: null,
    actionEmoji: "",
    facingLeft: false,
  });
  const [isbusy, setIsBusy] = useState(false);

  const triggerAction = (payload: FarmerActionPayload) => {
    if (isbusy) return;
    setIsBusy(true);

    const facingLeft = payload.target.x < homePosition.x;

    // Step 1 — walk to target
    setFarmerState({
      action: "walking",
      target: payload.target,
      actionEmoji: payload.actionEmoji || "",
      facingLeft,
    });

    // Step 2 — perform action after arriving (~500ms walk)
    const walkTime = Math.abs(payload.target.x - homePosition.x) * 1.5 + 400;
    setTimeout(
      () => {
        setFarmerState((prev) => ({
          ...prev,
          action: payload.action,
        }));
      },
      Math.min(walkTime, 700),
    );

    // Step 3 — walk back home
    setTimeout(
      () => {
        setFarmerState({
          action: "walking",
          target: homePosition,
          actionEmoji: "",
          facingLeft: homePosition.x < payload.target.x,
        });
      },
      Math.min(walkTime, 700) + 800,
    );

    // Step 4 — idle at home
    setTimeout(
      () => {
        setFarmerState({
          action: "idle",
          target: null,
          actionEmoji: "",
          facingLeft: false,
        });
        setIsBusy(false);
      },
      Math.min(walkTime, 700) + 800 + 600,
    );
  };

  const celebrate = () => {
    setFarmerState((prev) => ({
      ...prev,
      action: "celebrating",
      target: null,
    }));
    setTimeout(() => {
      setFarmerState((prev) => ({ ...prev, action: "idle" }));
    }, 1500);
  };

  return { farmerState, triggerAction, celebrate, isBusy: isbusy };
}
