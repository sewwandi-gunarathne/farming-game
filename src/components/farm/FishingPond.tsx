"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FishingState, Inventory, WeatherType } from "@/types";
import { FISH, pickFishForWeather } from "@/lib/crops";
import { useState, useEffect, useRef } from "react";

interface FishingPondProps {
  fishingState: FishingState;
  inventory: Inventory;
  weather: WeatherType;
  onCast: () => void;
  onCatch: () => { fishId: string; value: number } | null;
  onMiss: () => void;
}

export default function FishingPond({
  fishingState,
  inventory,
  weather,
  onCast,
  onCatch,
  onMiss,
}: FishingPondProps) {
  const [tick, setTick] = useState(0);
  const [ripples, setRipples] = useState<{ id: number; x: number }[]>([]);
  const [catchAnim, setCatchAnim] = useState<{
    emoji: string;
    value: number;
  } | null>(null);
  const [missAnim, setMissAnim] = useState(false);
  const [bitePulse, setBitePulse] = useState(false);
  const rippleId = useRef(0);

  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(i);
  }, []);

  // Spawn random ripples on pond surface
  useEffect(() => {
    const i = setInterval(() => {
      if (fishingState.status === "idle") {
        setRipples((r) => [
          ...r.slice(-4),
          { id: rippleId.current++, x: 15 + Math.random() * 70 },
        ]);
      }
    }, 1800);
    return () => clearInterval(i);
  }, [fishingState.status]);

  // Pulse when fish is biting
  useEffect(() => {
    if (fishingState.status === "biting") {
      const i = setInterval(() => setBitePulse((p) => !p), 300);
      return () => clearInterval(i);
    }
    setBitePulse(false);
  }, [fishingState.status]);

  const handleCatch = () => {
    if (fishingState.status !== "biting") return;
    const result = onCatch();
    if (result) {
      const def = FISH.find((f) => f.id === result.fishId);
      setCatchAnim({ emoji: def?.emoji || "🐟", value: result.value });
      setTimeout(() => setCatchAnim(null), 2000);
    }
  };

  const handleMiss = () => {
    setMissAnim(true);
    setTimeout(() => setMissAnim(false), 1200);
    onMiss();
  };

  const getBiteTimeLeft = (): number => {
    if (!fishingState.biteAt) return 0;
    const def =
      FISH.find((f) => f.id === fishingState.lastCaughtId) ||
      pickFishForWeather(weather);
    return Math.max(
      0,
      Math.ceil(def.biteWindow - (Date.now() - fishingState.biteAt) / 1000),
    );
  };

  const getCastTimeLeft = (): number => {
    if (!fishingState.castAt) return 0;
    const sampleFish = pickFishForWeather(weather);
    const waitTime =
      sampleFish.minWait +
      Math.random() * (sampleFish.maxWait - sampleFish.minWait);
    return Math.max(
      0,
      Math.ceil(waitTime - (Date.now() - fishingState.castAt) / 1000),
    );
  };

  const isIdle = fishingState.status === "idle";
  const isCasting = fishingState.status === "casting";
  const isBiting = fishingState.status === "biting";
  const fishCount = Object.values(inventory.fish || {}).reduce(
    (a, b) => a + b,
    0,
  );

  // Weather tint on water
  const waterTint =
    weather === "stormy"
      ? "rgba(30,40,80,0.95)"
      : weather === "rainy"
        ? "rgba(20,40,70,0.92)"
        : weather === "cloudy"
          ? "rgba(25,45,75,0.88)"
          : "rgba(10,35,80,0.85)";

  return (
    <div
      style={{
        borderRadius: "1.25rem",
        overflow: "hidden",
        border: "1.5px solid rgba(56,189,248,0.25)",
        background: "rgba(5,15,35,0.95)",
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          padding: "0.5rem 1rem 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            color: "rgba(56,189,248,0.7)",
            fontSize: "0.62rem",
            fontWeight: "800",
            letterSpacing: "0.08em",
          }}
        >
          🎣 FISHING POND
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {fishCount > 0 && (
            <span
              style={{
                color: "rgba(56,189,248,0.6)",
                fontSize: "0.6rem",
                fontWeight: "700",
              }}
            >
              🐟 {fishCount} in bucket
            </span>
          )}
          <span style={{ fontSize: "0.65rem" }}>
            {weather === "stormy"
              ? "⛈️"
              : weather === "rainy"
                ? "🌧️"
                : weather === "cloudy"
                  ? "☁️"
                  : "☀️"}
          </span>
        </div>
      </div>

      {/* ── Pond water ── */}
      <div
        style={{
          position: "relative",
          height: "110px",
          margin: "0.4rem 0.75rem",
          borderRadius: "1rem",
          overflow: "hidden",
          background: waterTint,
        }}
      >
        {/* Water shimmer layers */}
        {[0, 1, 2].map((l) => (
          <motion.div
            key={l}
            animate={{
              x: l % 2 === 0 ? [0, -30, 0] : [0, 30, 0],
              opacity: [0.06, 0.12, 0.06],
            }}
            transition={{
              repeat: Infinity,
              duration: 3 + l * 1.2,
              ease: "easeInOut",
            }}
            style={{
              position: "absolute",
              bottom: `${l * 12}px`,
              left: "-5%",
              width: "110%",
              height: "22px",
            }}
          >
            <svg
              viewBox="0 0 300 22"
              preserveAspectRatio="none"
              style={{ width: "100%", height: "100%" }}
            >
              <path
                d={`M0,11 C30,${5 - l * 2} 60,${17 + l * 2} 90,11 C120,${5 - l * 2} 150,${17 + l * 2} 180,11 C210,${5 - l * 2} 240,${17 + l * 2} 270,11 C285,7 300,11 300,11 L300,22 L0,22 Z`}
                fill={
                  weather === "stormy"
                    ? "#1e40af"
                    : weather === "rainy"
                      ? "#1d4ed8"
                      : "#2563eb"
                }
              />
            </svg>
          </motion.div>
        ))}

        {/* Lily pads */}
        {[18, 72].map((x, i) => (
          <motion.div
            key={i}
            animate={{ rotate: [0, 3, -3, 0], y: [0, -1, 0] }}
            transition={{
              repeat: Infinity,
              duration: 4 + i,
              ease: "easeInOut",
              delay: i * 0.8,
            }}
            style={{
              position: "absolute",
              bottom: `${12 + i * 8}px`,
              left: `${x}%`,
              fontSize: "1rem",
              pointerEvents: "none",
            }}
          >
            🪷
          </motion.div>
        ))}

        {/* Ripples */}
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.div
              key={r.id}
              initial={{
                opacity: 0.6,
                scale: 0.3,
                width: "20px",
                height: "20px",
              }}
              animate={{ opacity: 0, scale: 2.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5 }}
              style={{
                position: "absolute",
                top: "30%",
                left: `${r.x}%`,
                borderRadius: "50%",
                border: "1.5px solid rgba(147,197,253,0.4)",
                pointerEvents: "none",
                transform: "translate(-50%,-50%)",
              }}
            />
          ))}
        </AnimatePresence>

        {/* Bobber when casting/biting */}
        <AnimatePresence>
          {(isCasting || isBiting) && (
            <motion.div
              key="bobber"
              initial={{ y: -30, opacity: 0 }}
              animate={{
                y: isBiting ? [0, -8, 0, -6, 0] : [0, -3, 0],
                opacity: 1,
                scale: isBiting ? (bitePulse ? 1.4 : 1) : 1,
              }}
              exit={{ opacity: 0, y: -20 }}
              transition={{
                y: {
                  repeat: Infinity,
                  duration: isBiting ? 0.4 : 1.8,
                  ease: "easeInOut",
                },
                scale: { duration: 0.2 },
              }}
              style={{
                position: "absolute",
                top: "28%",
                left: "52%",
                fontSize: isBiting ? "1.4rem" : "1rem",
                filter: isBiting
                  ? "drop-shadow(0 0 8px rgba(251,191,36,0.8))"
                  : "none",
                cursor: isBiting ? "pointer" : "default",
                pointerEvents: isBiting ? "auto" : "none",
                zIndex: 5,
              }}
              onClick={isBiting ? handleCatch : undefined}
            >
              🎣
            </motion.div>
          )}
        </AnimatePresence>

        {/* Fishing line */}
        {(isCasting || isBiting) && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "55%",
              width: "1px",
              height: "45%",
              background: "rgba(255,255,255,0.25)",
              pointerEvents: "none",
            }}
          />
        )}

        {/* BITE alert */}
        <AnimatePresence>
          {isBiting && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                position: "absolute",
                top: "8px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(251,191,36,0.95)",
                borderRadius: "9999px",
                padding: "0.2rem 0.75rem",
                color: "#451a03",
                fontSize: "0.65rem",
                fontWeight: "800",
                whiteSpace: "nowrap",
                zIndex: 6,
                boxShadow: "0 0 12px rgba(251,191,36,0.6)",
              }}
            >
              🐟 FISH ON! TAP NOW! ⏱ {getBiteTimeLeft()}s
            </motion.div>
          )}
        </AnimatePresence>

        {/* Miss animation */}
        <AnimatePresence>
          {missAnim && (
            <motion.div
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 0, y: -30 }}
              exit={{ opacity: 0 }}
              style={{
                position: "absolute",
                top: "20%",
                left: "50%",
                transform: "translateX(-50%)",
                fontSize: "0.75rem",
                color: "#fca5a5",
                fontWeight: "800",
                whiteSpace: "nowrap",
                zIndex: 6,
              }}
            >
              💨 It got away!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Catch animation */}
        <AnimatePresence>
          {catchAnim && (
            <motion.div
              initial={{ opacity: 1, scale: 0.5, y: 20 }}
              animate={{ opacity: 0, scale: 1.8, y: -40 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              style={{
                position: "absolute",
                top: "20%",
                left: "50%",
                transform: "translateX(-50%)",
                textAlign: "center",
                pointerEvents: "none",
                zIndex: 7,
              }}
            >
              <div style={{ fontSize: "1.8rem" }}>{catchAnim.emoji}</div>
              <div
                style={{
                  fontSize: "0.6rem",
                  fontWeight: "800",
                  color: "#4ade80",
                  marginTop: "0.1rem",
                }}
              >
                +${catchAnim.value}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Idle hint */}
        {isIdle && (
          <motion.div
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
            style={{
              position: "absolute",
              bottom: "10px",
              left: "50%",
              transform: "translateX(-50%)",
              color: "rgba(147,197,253,0.5)",
              fontSize: "0.58rem",
              fontWeight: "600",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            tap cast to fish
          </motion.div>
        )}
      </div>

      {/* ── Controls row ── */}
      <div
        style={{
          padding: "0 0.75rem 0.75rem",
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
        }}
      >
        {/* Cast / Tap button */}
        <motion.button
          whileHover={
            isIdle ? { scale: 1.05 } : isBiting ? { scale: 1.08 } : {}
          }
          whileTap={{ scale: 0.94 }}
          onClick={isIdle ? onCast : isBiting ? handleCatch : undefined}
          disabled={isCasting}
          style={{
            flex: 1,
            padding: "0.55rem",
            borderRadius: "0.75rem",
            border: "none",
            fontWeight: "800",
            fontSize: "0.85rem",
            cursor: isIdle || isBiting ? "pointer" : "not-allowed",
            background: isBiting
              ? "linear-gradient(135deg,#d97706,#b45309)"
              : isIdle
                ? "linear-gradient(135deg,#0284c7,#0369a1)"
                : "rgba(15,30,60,0.6)",
            color: isCasting ? "rgba(255,255,255,0.3)" : "white",
            boxShadow: isBiting
              ? "0 0 20px rgba(251,191,36,0.5)"
              : isIdle
                ? "0 4px 14px rgba(2,132,199,0.4)"
                : "none",
            transition: "all 0.2s",
          }}
        >
          {isBiting
            ? "🐟 TAP! TAP! TAP!"
            : isCasting
              ? `🎣 Waiting... (${getCastTimeLeft()}s)`
              : "🎣 Cast Line"}
        </motion.button>

        {/* Fish inventory mini display */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.15rem",
            background: "rgba(2,132,199,0.1)",
            border: "1px solid rgba(56,189,248,0.18)",
            borderRadius: "0.625rem",
            padding: "0.35rem 0.5rem",
            minWidth: "52px",
          }}
        >
          {FISH.filter((f) => (inventory.fish?.[f.id] || 0) > 0)
            .slice(0, 3)
            .map((f) => (
              <div
                key={f.id}
                style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}
              >
                <span style={{ fontSize: "0.65rem" }}>{f.emoji}</span>
                <span
                  style={{
                    color: "rgba(147,197,253,0.7)",
                    fontSize: "0.45rem",
                    fontWeight: "700",
                  }}
                >
                  ×{inventory.fish?.[f.id]}
                </span>
              </div>
            ))}
          {fishCount === 0 && (
            <span
              style={{
                color: "rgba(147,197,253,0.3)",
                fontSize: "0.45rem",
                textAlign: "center",
              }}
            >
              empty
            </span>
          )}
        </div>
      </div>

      {/* ── Weather bonus hint ── */}
      {weather === "stormy" && (
        <div style={{ padding: "0 0.75rem 0.6rem" }}>
          <div
            style={{
              background: "rgba(239,68,68,0.12)",
              border: "1px solid rgba(248,113,113,0.25)",
              borderRadius: "0.5rem",
              padding: "0.3rem 0.6rem",
              color: "#fca5a5",
              fontSize: "0.6rem",
              fontWeight: "700",
            }}
          >
            ⛈️ Stormy weather! 🦈 Big Catch & 🦑 Squid are biting!
          </div>
        </div>
      )}
      {weather === "rainy" && (
        <div style={{ padding: "0 0.75rem 0.6rem" }}>
          <div
            style={{
              background: "rgba(59,130,246,0.12)",
              border: "1px solid rgba(96,165,250,0.25)",
              borderRadius: "0.5rem",
              padding: "0.3rem 0.6rem",
              color: "#93c5fd",
              fontSize: "0.6rem",
              fontWeight: "700",
            }}
          >
            🌧️ Rainy weather! 🍣 Salmon & 🐡 Pufferfish chances up!
          </div>
        </div>
      )}
    </div>
  );
}
