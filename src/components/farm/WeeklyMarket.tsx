"use client";

import { motion, AnimatePresence } from "framer-motion";
import { WeeklyMarketState, Inventory } from "@/types";
import { WEEKLY_BUYERS } from "@/lib/crops";
import { useState, useEffect } from "react";

interface WeeklyMarketProps {
  marketState: WeeklyMarketState;
  inventory: Inventory;
  onSellToBuyer: (buyerDefId: string, quantity: number) => void;
}

export default function WeeklyMarket({
  marketState,
  inventory,
  onSellToBuyer,
}: WeeklyMarketProps) {
  const [tick, setTick] = useState(0);
  const [sellAnim, setSellAnim] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(i);
  }, []);

  const getWeekLeft = () =>
    Math.max(0, Math.ceil((marketState.weekEndsAt - Date.now()) / 1000));
  const getFlashLeft = () =>
    marketState.flashEndsAt
      ? Math.max(0, Math.ceil((marketState.flashEndsAt - Date.now()) / 1000))
      : 0;

  const fmt = (s: number) => {
    if (s >= 86400)
      return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h`;
    if (s >= 3600)
      return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
    if (s >= 60) return `${Math.floor(s / 60)}m ${s % 60}s`;
    return `${s}s`;
  };

  const getStock = (buyer: { defId: string; quantityLeft: number }): number => {
    const def = WEEKLY_BUYERS.find((b) => b.id === buyer.defId);
    if (!def) return 0;
    if (def.wantsType === "fish") return inventory.fish?.[def.wantsId] || 0;
    if (def.wantsType === "crop")
      return inventory.harvested?.[def.wantsId] || 0;
    if (def.wantsType === "animal")
      return inventory.animalProducts?.[def.wantsId] || 0;
    if (def.wantsType === "factory")
      return inventory.factoryProducts?.[def.wantsId] || 0;
    if (def.wantsType === "recipe")
      return inventory.recipeProducts?.[def.wantsId] || 0;
    if (def.wantsType === "flower")
      return inventory.flowers?.[def.wantsId] || 0;
    return 0;
  };

  const handleSell = (buyerDefId: string, qty: number) => {
    setSellAnim(buyerDefId);
    setTimeout(() => setSellAnim(null), 800);
    onSellToBuyer(buyerDefId, qty);
  };

  const weekLeft = getWeekLeft();
  const flashLeft = getFlashLeft();
  const hasFlash = !!marketState.flashBuyerId && flashLeft > 0;

  // Sort: flash first, then by multiplier desc
  const sorted = [...marketState.activeBuyers].sort((a, b) => {
    const aFlash = a.defId === marketState.flashBuyerId ? 1 : 0;
    const bFlash = b.defId === marketState.flashBuyerId ? 1 : 0;
    if (aFlash !== bFlash) return bFlash - aFlash;
    return b.multiplier - a.multiplier;
  });

  return (
    <div
      style={{
        borderRadius: "1.25rem",
        overflow: "hidden",
        border: "1.5px solid rgba(250,204,21,0.28)",
        background: "rgba(20,12,4,0.96)",
      }}
    >
      {/* ── Header (always visible) ── */}
      <motion.div
        whileHover={{ background: "rgba(30,18,6,0.98)" }}
        onClick={() => setExpanded((e) => !e)}
        style={{
          padding: "0.65rem 1rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
          background: hasFlash ? "rgba(239,68,68,0.12)" : "transparent",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.1rem" }}>🎪</span>
          <div>
            <div
              style={{
                color: "#fde68a",
                fontSize: "0.72rem",
                fontWeight: "800",
                letterSpacing: "0.04em",
              }}
            >
              WEEKLY MARKET
            </div>
            {hasFlash ? (
              <motion.div
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ repeat: Infinity, duration: 0.7 }}
                style={{
                  color: "#f87171",
                  fontSize: "0.6rem",
                  fontWeight: "700",
                }}
              >
                ⚡ FLASH SALE! {fmt(flashLeft)} left!
              </motion.div>
            ) : (
              <div
                style={{ color: "rgba(251,191,36,0.45)", fontSize: "0.58rem" }}
              >
                ends in {fmt(weekLeft)}
              </div>
            )}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {/* Buyer count badges */}
          <div
            style={{
              background: "rgba(251,191,36,0.12)",
              border: "1px solid rgba(251,191,36,0.25)",
              borderRadius: "9999px",
              padding: "0.15rem 0.5rem",
              color: "#fde68a",
              fontSize: "0.6rem",
              fontWeight: "800",
            }}
          >
            {sorted.length} buyers
          </div>
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.25 }}
            style={{ color: "rgba(251,191,36,0.5)", fontSize: "0.8rem" }}
          >
            ▼
          </motion.span>
        </div>
      </motion.div>

      {/* ── Buyer list (collapsible) ── */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: "hidden" }}
          >
            <div
              style={{
                padding: "0 0.75rem 0.75rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {sorted.map((buyer) => {
                const def = WEEKLY_BUYERS.find((b) => b.id === buyer.defId);
                if (!def) return null;
                const isFlash = buyer.defId === marketState.flashBuyerId;
                const stock = getStock(buyer);
                const canSell = stock > 0 && buyer.quantityLeft > 0;
                const sellQty = Math.min(stock, buyer.quantityLeft);
                const totalEarn = sellQty * buyer.priceEach;
                const isSelling = sellAnim === buyer.defId;
                const isDone = buyer.quantityLeft === 0;

                return (
                  <motion.div
                    key={buyer.defId}
                    animate={isSelling ? { scale: [1, 1.03, 1] } : {}}
                    style={{
                      background: isFlash
                        ? "rgba(239,68,68,0.12)"
                        : isDone
                          ? "rgba(255,255,255,0.03)"
                          : "rgba(120,53,15,0.25)",
                      border: `1.5px solid ${isFlash ? "rgba(248,113,113,0.4)" : isDone ? "rgba(255,255,255,0.06)" : "rgba(251,191,36,0.22)"}`,
                      borderRadius: "0.875rem",
                      padding: "0.7rem",
                      opacity: isDone ? 0.45 : 1,
                    }}
                  >
                    {/* Flash badge */}
                    {isFlash && !isDone && (
                      <motion.div
                        animate={{ opacity: [1, 0.5, 1] }}
                        transition={{ repeat: Infinity, duration: 0.7 }}
                        style={{
                          marginBottom: "0.35rem",
                          display: "inline-flex",
                          background: "rgba(239,68,68,0.85)",
                          borderRadius: "9999px",
                          padding: "0.1rem 0.55rem",
                          color: "white",
                          fontSize: "0.55rem",
                          fontWeight: "800",
                        }}
                      >
                        ⚡ FLASH SALE — {fmt(flashLeft)} remaining
                      </motion.div>
                    )}

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.55rem",
                      }}
                    >
                      {/* Avatar */}
                      <div style={{ fontSize: "1.6rem", flexShrink: 0 }}>
                        {def.emoji}
                      </div>

                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.35rem",
                            flexWrap: "wrap",
                          }}
                        >
                          <span
                            style={{
                              color: "#fef3c7",
                              fontWeight: "800",
                              fontSize: "0.82rem",
                            }}
                          >
                            {def.name}
                          </span>
                          <span
                            style={{
                              background: isFlash
                                ? "rgba(239,68,68,0.2)"
                                : buyer.multiplier >= 4
                                  ? "rgba(251,191,36,0.18)"
                                  : "rgba(74,222,128,0.15)",
                              border: `1px solid ${isFlash ? "rgba(248,113,113,0.4)" : buyer.multiplier >= 4 ? "rgba(251,191,36,0.35)" : "rgba(74,222,128,0.3)"}`,
                              borderRadius: "9999px",
                              padding: "0.08rem 0.4rem",
                              color: isFlash
                                ? "#fca5a5"
                                : buyer.multiplier >= 4
                                  ? "#fde68a"
                                  : "#86efac",
                              fontSize: "0.6rem",
                              fontWeight: "800",
                            }}
                          >
                            {buyer.multiplier}x
                          </span>
                        </div>
                        <div
                          style={{
                            color: "rgba(251,191,36,0.5)",
                            fontSize: "0.6rem",
                            marginTop: "0.1rem",
                            fontStyle: "italic",
                          }}
                        >
                          {def.description}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            marginTop: "0.25rem",
                          }}
                        >
                          <span style={{ fontSize: "0.85rem" }}>
                            {def.wantsEmoji}
                          </span>
                          <span
                            style={{
                              color: "#e2e8f0",
                              fontSize: "0.7rem",
                              fontWeight: "600",
                            }}
                          >
                            {def.wantsName}
                          </span>
                          <span
                            style={{
                              color: "rgba(251,191,36,0.55)",
                              fontSize: "0.65rem",
                            }}
                          >
                            ${buyer.priceEach} each · wants {buyer.quantityLeft}{" "}
                            more
                          </span>
                        </div>
                      </div>

                      {/* Stock + sell */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: "0.3rem",
                          flexShrink: 0,
                        }}
                      >
                        <div
                          style={{
                            color: canSell ? "#4ade80" : "#fca5a5",
                            fontSize: "0.68rem",
                            fontWeight: "800",
                          }}
                        >
                          {stock} in stock
                        </div>
                        {isDone ? (
                          <div
                            style={{
                              color: "rgba(255,255,255,0.3)",
                              fontSize: "0.6rem",
                              fontWeight: "700",
                            }}
                          >
                            ✅ Filled
                          </div>
                        ) : (
                          <motion.button
                            whileHover={canSell ? { scale: 1.06 } : {}}
                            whileTap={canSell ? { scale: 0.94 } : {}}
                            onClick={() =>
                              canSell && handleSell(buyer.defId, sellQty)
                            }
                            disabled={!canSell}
                            style={{
                              padding: "0.3rem 0.65rem",
                              borderRadius: "0.5rem",
                              border: "none",
                              fontWeight: "800",
                              fontSize: "0.7rem",
                              cursor: canSell ? "pointer" : "not-allowed",
                              background: canSell
                                ? isFlash
                                  ? "linear-gradient(135deg,#dc2626,#b91c1c)"
                                  : "linear-gradient(135deg,#16a34a,#15803d)"
                                : "rgba(30,10,0,0.5)",
                              color: canSell
                                ? "white"
                                : "rgba(255,255,255,0.25)",
                              boxShadow: canSell
                                ? `0 3px 10px ${isFlash ? "rgba(220,38,38,0.4)" : "rgba(22,163,74,0.35)"}`
                                : "none",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {canSell
                              ? `Sell ${sellQty} · +$${totalEarn}`
                              : "Need items"}
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Week timer bar */}
              <div style={{ marginTop: "0.25rem" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "0.25rem",
                  }}
                >
                  <span
                    style={{
                      color: "rgba(251,191,36,0.4)",
                      fontSize: "0.58rem",
                    }}
                  >
                    Market closes in
                  </span>
                  <span
                    style={{
                      color: "rgba(251,191,36,0.6)",
                      fontSize: "0.58rem",
                      fontWeight: "700",
                    }}
                  >
                    {fmt(weekLeft)}
                  </span>
                </div>
                <div
                  style={{
                    height: "3px",
                    background: "rgba(255,255,255,0.06)",
                    borderRadius: "9999px",
                    overflow: "hidden",
                  }}
                >
                  <motion.div
                    animate={{ width: `${(weekLeft / (7 * 60)) * 100}%` }}
                    transition={{ duration: 1 }}
                    style={{
                      height: "100%",
                      borderRadius: "9999px",
                      background:
                        weekLeft < 120
                          ? "linear-gradient(90deg,#ef4444,#dc2626)"
                          : "linear-gradient(90deg,#fbbf24,#f59e0b)",
                    }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
