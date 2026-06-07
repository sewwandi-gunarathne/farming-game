"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ShipState, Inventory } from "@/types";
import { useState, useEffect } from "react";
import { ShipGift } from "@/types";

interface OceanHarborProps {
  shipState: ShipState;
  inventory: Inventory;
  onLoadCargo: () => void;
  onClaimGifts: () => void;
}

export default function OceanHarbor({
  shipState,
  inventory,
  onLoadCargo,
  onClaimGifts,
}: OceanHarborProps) {
  const [tick, setTick] = useState(0);
  const [seagullX, setSeagullX] = useState(-15);
  const [seagullActive, setSea] = useState(false);

  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(i);
  }, []);

  // Seagull flies across every ~14s
  useEffect(() => {
    const launch = () => {
      setSea(true);
      setSeagullX(-15);
      const t = setInterval(() => {
        setSeagullX((x) => {
          if (x > 112) {
            clearInterval(t);
            setSea(false);
            return -15;
          }
          return x + 0.6;
        });
      }, 40);
    };
    launch();
    const i = setInterval(launch, 14000);
    return () => clearInterval(i);
  }, []);

  const getDockedLeft = (): number => {
    if (!shipState.departsAt) return 0;
    return Math.max(0, Math.ceil((shipState.departsAt - Date.now()) / 1000));
  };
  const getReturnLeft = (): number => {
    if (!shipState.returnsAt) return 0;
    return Math.max(0, Math.ceil((shipState.returnsAt - Date.now()) / 1000));
  };
  const fmt = (s: number) =>
    s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;

  const isDocked = shipState.status === "docked";
  const isAtSea =
    shipState.status === "at_sea" || shipState.status === "returning";
  const hasGifts = shipState.pendingGifts?.length > 0;
  const order = shipState.currentOrder;
  const dockedLeft = getDockedLeft();
  const returnLeft = getReturnLeft();

  const getHave = (item: { type: string; id: string }): number => {
    if (item.type === "crop") return inventory.harvested?.[item.id] || 0;
    if (item.type === "animal") return inventory.animalProducts?.[item.id] || 0;
    if (item.type === "factory")
      return inventory.factoryProducts?.[item.id] || 0;
    if (item.type === "recipe") return inventory.recipeProducts?.[item.id] || 0;
    if (item.type === "forest")
      return inventory.forestMaterials?.[item.id] || 0;
    return 0;
  };

  const canLoad = order
    ? order.items.every((item) => getHave(item) >= item.quantity)
    : false;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        borderRadius: "1.25rem",
        overflow: "hidden",
      }}
    >
      {/* ═══ OCEAN CANVAS ═══════════════════════════════════════ */}
      <div
        style={{
          position: "relative",
          height: "148px",
          background:
            "linear-gradient(180deg,#060e20 0%,#0a1a36 28%,#0c2850 62%,#0d3a6e 100%)",
          overflow: "hidden",
        }}
      >
        {/* Moon */}
        <div
          style={{
            position: "absolute",
            top: "10px",
            right: "16%",
            width: "24px",
            height: "24px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle,rgba(255,245,180,0.65) 0%,rgba(255,220,100,0.12) 70%,transparent 100%)",
            filter: "blur(0.5px)",
          }}
        />
        {/* Moon shimmer on water */}
        <div
          style={{
            position: "absolute",
            top: "30px",
            right: "calc(16% + 12px - 1px)",
            width: "2px",
            height: "55px",
            background:
              "linear-gradient(180deg,rgba(255,240,170,0.22),transparent)",
            transform: "translateX(-50%)",
          }}
        />

        {/* Stars */}
        {[4, 13, 24, 38, 50, 64, 74, 86, 94].map((l, i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.25, 0.95, 0.25] }}
            transition={{
              repeat: Infinity,
              duration: 1.8 + i * 0.28,
              delay: i * 0.18,
            }}
            style={{
              position: "absolute",
              top: `${3 + (i % 4) * 5}%`,
              left: `${l}%`,
              width: "2px",
              height: "2px",
              borderRadius: "50%",
              background: "white",
              pointerEvents: "none",
            }}
          />
        ))}

        {/* Seagull */}
        {seagullActive && (
          <motion.div
            style={{
              position: "absolute",
              top: "14%",
              left: `${seagullX}%`,
              fontSize: "0.85rem",
              pointerEvents: "none",
              zIndex: 3,
            }}
            animate={{ y: [0, -3, 0, -2, 0] }}
            transition={{ repeat: Infinity, duration: 1.1 }}
          >
            🦅
          </motion.div>
        )}

        {/* 3 animated wave layers */}
        {[0, 1, 2].map((l) => (
          <motion.div
            key={l}
            animate={{ x: l % 2 === 0 ? [0, -45, 0] : [0, 45, 0] }}
            transition={{
              repeat: Infinity,
              duration: 4.5 + l * 1.8,
              ease: "easeInOut",
            }}
            style={{
              position: "absolute",
              bottom: `${l * 15}px`,
              left: "-6%",
              width: "112%",
              height: "30px",
              opacity: 0.1 + l * 0.06,
            }}
          >
            <svg
              viewBox="0 0 420 30"
              preserveAspectRatio="none"
              style={{ width: "100%", height: "100%" }}
            >
              <path
                d={`M0,15 C45,${7 - l * 2} 90,${23 + l * 2} 135,15 C180,${7 - l * 2} 225,${23 + l * 2} 270,15 C315,${7 - l * 2} 360,${23 + l * 2} 420,15 L420,30 L0,30 Z`}
                fill={l === 0 ? "#3b82f6" : l === 1 ? "#60a5fa" : "#93c5fd"}
              />
            </svg>
          </motion.div>
        ))}

        {/* Wooden dock */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: "88px",
            height: "26px",
            background: "linear-gradient(180deg,#92400e,#78350f)",
            borderRadius: "5px 5px 0 0",
            border: "1px solid rgba(251,191,36,0.25)",
            borderBottom: "none",
            zIndex: 2,
          }}
        >
          {[18, 35, 52, 70].map((x) => (
            <div
              key={x}
              style={{
                position: "absolute",
                top: 0,
                left: `${x}%`,
                width: "1px",
                height: "100%",
                background: "rgba(0,0,0,0.35)",
              }}
            />
          ))}
        </div>

        {/* Ship */}
        <AnimatePresence>
          {isDocked ? (
            <motion.div
              key="docked"
              initial={{ x: "120%" }}
              animate={{
                x: "-50%",
                y: [0, -3, 0, -2, 0],
                rotate: [0, 1, -1, 0.5, 0],
              }}
              transition={{
                x: { duration: 1.5, ease: "easeOut" },
                y: { repeat: Infinity, duration: 2.8, ease: "easeInOut" },
                rotate: { repeat: Infinity, duration: 3.2, ease: "easeInOut" },
              }}
              style={{
                position: "absolute",
                bottom: "18px",
                left: "50%",
                fontSize: "2.6rem",
                filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))",
                zIndex: 4,
              }}
            >
              ⛵
            </motion.div>
          ) : (
            <motion.div
              key="sailing"
              initial={{ x: "-50%" }}
              animate={{ x: "130%", y: [0, -5, 0] }}
              transition={{
                x: { duration: 3, ease: "easeIn" },
                y: { repeat: Infinity, duration: 2 },
              }}
              style={{
                position: "absolute",
                bottom: "18px",
                left: "50%",
                fontSize: "2.6rem",
                filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))",
                zIndex: 4,
              }}
            >
              ⛵
            </motion.div>
          )}
        </AnimatePresence>

        {/* Captain */}
        <AnimatePresence>
          {isDocked && (
            <motion.div
              key="captain"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: 1.2 }}
              style={{
                position: "absolute",
                bottom: "22px",
                left: "calc(50% + 42px)",
                zIndex: 5,
              }}
            >
              <motion.div
                animate={{ y: [0, -2, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{ fontSize: "1.35rem" }}
              >
                👨‍✈️
              </motion.div>
              {/* Speech bubble */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.8, type: "spring" }}
                style={{
                  position: "absolute",
                  bottom: "100%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: "rgba(255,255,255,0.95)",
                  borderRadius: "0.5rem",
                  padding: "0.15rem 0.45rem",
                  fontSize: "0.48rem",
                  fontWeight: "800",
                  color: "#1e3a5f",
                  whiteSpace: "nowrap",
                  marginBottom: "4px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
                }}
              >
                {order
                  ? "I need supplies!"
                  : hasGifts
                    ? "Gifts for you! 🎁"
                    : "Hello farmer!"}
                <div
                  style={{
                    position: "absolute",
                    bottom: "-4px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 0,
                    height: 0,
                    borderLeft: "4px solid transparent",
                    borderRight: "4px solid transparent",
                    borderTop: "4px solid rgba(255,255,255,0.95)",
                  }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* At sea label */}
        {isAtSea && returnLeft > 0 && (
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ repeat: Infinity, duration: 2.2 }}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              color: "rgba(147,197,253,0.75)",
              fontSize: "0.7rem",
              fontWeight: "700",
              textAlign: "center",
              pointerEvents: "none",
            }}
          >
            ⛵ Returning in
            <br />
            <span style={{ fontSize: "1rem", color: "#93c5fd" }}>
              {fmt(returnLeft)}
            </span>
          </motion.div>
        )}

        {/* Gifts banner */}
        {hasGifts && isDocked && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              position: "absolute",
              top: "6px",
              left: "50%",
              transform: "translateX(-50%)",
              background:
                "linear-gradient(135deg,rgba(251,191,36,0.92),rgba(245,158,11,0.92))",
              border: "1px solid rgba(251,191,36,0.5)",
              borderRadius: "9999px",
              padding: "0.18rem 0.7rem",
              color: "#451a03",
              fontSize: "0.62rem",
              fontWeight: "800",
              whiteSpace: "nowrap",
              zIndex: 6,
            }}
          >
            🎁 Captain brought gifts!
          </motion.div>
        )}
      </div>

      {/* ═══ HARBOR PANEL ════════════════════════════════════════ */}
      <div
        style={{
          background:
            "linear-gradient(180deg,rgba(6,18,42,0.98),rgba(8,22,50,0.98))",
          border: "1.5px solid rgba(96,165,250,0.18)",
          borderTop: "none",
          borderRadius: "0 0 1.25rem 1.25rem",
          padding: "0.75rem 1rem",
        }}
      >
        {/* Gifts panel */}
        <AnimatePresence>
          {hasGifts && isDocked && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              style={{ marginBottom: "0.75rem", overflow: "hidden" }}
            >
              <div
                style={{
                  background: "rgba(251,191,36,0.1)",
                  border: "1.5px solid rgba(251,191,36,0.32)",
                  borderRadius: "0.875rem",
                  padding: "0.7rem",
                }}
              >
                <div
                  style={{
                    color: "#fde68a",
                    fontWeight: "800",
                    fontSize: "0.78rem",
                    marginBottom: "0.45rem",
                  }}
                >
                  🎁 Captain's gifts for you!
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "0.4rem",
                    flexWrap: "wrap",
                    marginBottom: "0.55rem",
                  }}
                >
                  {shipState.pendingGifts.map((g, i) => (
                    <div
                      key={i}
                      style={{
                        background: "rgba(251,191,36,0.12)",
                        border: "1px solid rgba(251,191,36,0.28)",
                        borderRadius: "0.5rem",
                        padding: "0.25rem 0.55rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.28rem",
                      }}
                    >
                      <span style={{ fontSize: "0.9rem" }}>{g.emoji}</span>
                      <span
                        style={{
                          color: "#fef3c7",
                          fontSize: "0.68rem",
                          fontWeight: "700",
                        }}
                      >
                        {g.name}
                      </span>
                      {g.quantity > 1 && (
                        <span
                          style={{
                            color: "rgba(251,191,36,0.55)",
                            fontSize: "0.62rem",
                          }}
                        >
                          ×{g.quantity}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onClaimGifts}
                  style={{
                    width: "100%",
                    padding: "0.48rem",
                    borderRadius: "0.6rem",
                    background: "linear-gradient(135deg,#d97706,#b45309)",
                    border: "1px solid rgba(251,191,36,0.38)",
                    color: "white",
                    fontWeight: "800",
                    fontSize: "0.82rem",
                    cursor: "pointer",
                  }}
                >
                  🎁 Claim All Gifts
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Docked + order */}
        {isDocked && order && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Board header + countdown */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.35rem",
                }}
              >
                <span style={{ fontSize: "0.95rem" }}>📋</span>
                <span
                  style={{
                    color: "#93c5fd",
                    fontSize: "0.68rem",
                    fontWeight: "800",
                    letterSpacing: "0.04em",
                  }}
                >
                  CAPTAIN'S CARGO BOARD
                </span>
              </div>
              <motion.div
                animate={{ opacity: dockedLeft < 60 ? [1, 0.35, 1] : 1 }}
                transition={{
                  repeat: dockedLeft < 60 ? Infinity : 0,
                  duration: 0.75,
                }}
                style={{
                  background:
                    dockedLeft < 60
                      ? "rgba(239,68,68,0.18)"
                      : "rgba(96,165,250,0.1)",
                  border: `1px solid ${dockedLeft < 60 ? "rgba(248,113,113,0.4)" : "rgba(96,165,250,0.22)"}`,
                  borderRadius: "9999px",
                  padding: "0.18rem 0.5rem",
                  color: dockedLeft < 60 ? "#fca5a5" : "#93c5fd",
                  fontSize: "0.62rem",
                  fontWeight: "800",
                }}
              >
                ⏱ {fmt(dockedLeft)}
              </motion.div>
            </div>

            {/* Items */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.28rem",
                marginBottom: "0.55rem",
              }}
            >
              {order.items.map((item, i) => {
                const have = getHave(item);
                const ok = have >= item.quantity;
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.32rem 0.55rem",
                      borderRadius: "0.5rem",
                      background: ok
                        ? "rgba(22,163,74,0.14)"
                        : "rgba(255,255,255,0.04)",
                      border: `1px solid ${ok ? "rgba(74,222,128,0.28)" : "rgba(255,255,255,0.07)"}`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.38rem",
                      }}
                    >
                      <span style={{ fontSize: "0.95rem" }}>{item.emoji}</span>
                      <span
                        style={{
                          color: ok ? "#86efac" : "#e2e8f0",
                          fontSize: "0.72rem",
                          fontWeight: "600",
                        }}
                      >
                        {item.name}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <span
                        style={{
                          color: ok ? "#4ade80" : "#fca5a5",
                          fontSize: "0.7rem",
                          fontWeight: "800",
                        }}
                      >
                        {have}/{item.quantity}
                      </span>
                      <span style={{ fontSize: "0.8rem" }}>
                        {ok ? "✅" : "❌"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reward strip */}
            <div
              style={{
                background: "rgba(251,191,36,0.07)",
                border: "1px solid rgba(251,191,36,0.18)",
                borderRadius: "0.6rem",
                padding: "0.42rem 0.7rem",
                marginBottom: "0.55rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  color: "rgba(251,191,36,0.55)",
                  fontSize: "0.62rem",
                  fontWeight: "700",
                }}
              >
                REWARD
              </span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.45rem",
                }}
              >
                <span
                  style={{
                    color: "#fef3c7",
                    fontSize: "0.78rem",
                    fontWeight: "800",
                  }}
                >
                  💰 {order.coinReward}
                </span>
                {(order.rewards || []).map((g: ShipGift, i: number) => (
                  <span key={i} style={{ fontSize: "0.88rem" }} title={g.name}>
                    {g.emoji}
                  </span>
                ))}
              </div>
            </div>

            {/* Load cargo button */}
            <motion.button
              whileHover={canLoad ? { scale: 1.03 } : {}}
              whileTap={canLoad ? { scale: 0.97 } : {}}
              onClick={() => canLoad && onLoadCargo()}
              disabled={!canLoad}
              style={{
                width: "100%",
                padding: "0.6rem",
                borderRadius: "0.75rem",
                border: "none",
                fontWeight: "800",
                fontSize: "0.88rem",
                cursor: canLoad ? "pointer" : "not-allowed",
                background: canLoad
                  ? "linear-gradient(135deg,#1d4ed8,#1e40af)"
                  : "rgba(20,30,60,0.6)",
                color: canLoad ? "white" : "rgba(255,255,255,0.28)",
                boxShadow: canLoad ? "0 4px 18px rgba(29,78,216,0.45)" : "none",
                transition: "all 0.2s",
              }}
            >
              {canLoad
                ? "⚓ Load Cargo & Send Ship 🚢"
                : "⚓ Gather items to load cargo"}
            </motion.button>
          </motion.div>
        )}

        {/* At sea info */}
        {isAtSea && !hasGifts && (
          <div style={{ textAlign: "center", padding: "0.4rem 0" }}>
            <div style={{ fontSize: "1.8rem", marginBottom: "0.2rem" }}>⛵</div>
            <div
              style={{
                color: "#93c5fd",
                fontWeight: "700",
                fontSize: "0.78rem",
              }}
            >
              Ship is at sea
            </div>
            <div
              style={{
                color: "rgba(147,197,253,0.45)",
                fontSize: "0.68rem",
                marginTop: "0.15rem",
              }}
            >
              Returns in{" "}
              <span style={{ color: "#93c5fd", fontWeight: "800" }}>
                {fmt(returnLeft)}
              </span>
            </div>
            <div
              style={{
                color: "rgba(147,197,253,0.3)",
                fontSize: "0.6rem",
                marginTop: "0.35rem",
              }}
            >
              Prepare items while you wait 🌾
            </div>
          </div>
        )}

        {/* Docked but no order yet */}
        {isDocked && !order && !hasGifts && (
          <div style={{ textAlign: "center", padding: "0.4rem 0" }}>
            <motion.div
              animate={{ rotate: [0, 8, -8, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              style={{ fontSize: "1.7rem" }}
            >
              👨‍✈️
            </motion.div>
            <div
              style={{
                color: "#93c5fd",
                fontSize: "0.72rem",
                fontWeight: "700",
                marginTop: "0.28rem",
              }}
            >
              Captain is preparing the board...
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
