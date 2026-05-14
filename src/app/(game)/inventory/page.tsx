"use client";

import { useState, useEffect, useMemo } from "react";
import { Inventory, MarketPrice } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { loadInventory, saveInventory } from "@/lib/storage";
import { CROPS, ANIMALS, MACHINES } from "@/lib/crops";
import {
  calculateMarketPrices,
  calculateAnimalProductPrices,
  sellCrop,
  sellAllCrops,
  sellAnimalProduct,
} from "@/lib/market";

export default function InventoryPage() {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [cropPrices, setCropPrices] = useState<MarketPrice[]>([]);
  const [animalPrices, setAnimalPrices] = useState<MarketPrice[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [selectedFactory, setSelectedFactory] = useState<string | null>(null);
  const [sellQuantity, setSellQuantity] = useState(1);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [activeTab, setActiveTab] = useState<
    "harvested" | "products" | "factory" | "seeds"
  >("harvested");

  const totalHarvested = useMemo(
    () =>
      inventory
        ? Object.values(inventory.harvested).reduce(
            (a, b) => a + (b as number),
            0,
          )
        : 0,
    [inventory],
  );
  const totalSeeds = useMemo(
    () =>
      inventory
        ? Object.values(inventory.seeds).reduce((a, b) => a + (b as number), 0)
        : 0,
    [inventory],
  );
  const totalProducts = useMemo(
    () =>
      inventory
        ? Object.values(inventory.animalProducts || {}).reduce(
            (a, b) => a + (b as number),
            0,
          )
        : 0,
    [inventory],
  );
  const totalFactory = useMemo(
    () =>
      inventory
        ? Object.values(inventory.factoryProducts || {}).reduce(
            (a, b) => a + (b as number),
            0,
          )
        : 0,
    [inventory],
  );

  useEffect(() => {
    const inv = loadInventory();
    setInventory(inv);
    const total = Object.values(inv.harvested).reduce(
      (a, b) => a + (b as number),
      0,
    );
    setCropPrices(calculateMarketPrices(inv.harvested, total));
    setAnimalPrices(calculateAnimalProductPrices(inv.animalProducts || {}));
  }, []);

  const showMsg = (text: string, type: "success" | "error") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSellCrop = (cropId: string) => {
    if (!inventory) return;
    try {
      const updated = sellCrop(inventory, cropId, sellQuantity, cropPrices);
      setInventory(updated);
      saveInventory(updated);
      const total = Object.values(updated.harvested).reduce(
        (a, b) => a + (b as number),
        0,
      );
      setCropPrices(calculateMarketPrices(updated.harvested, total));
      const price = cropPrices.find((mp) => mp.cropId === cropId);
      showMsg(
        `Sold ${sellQuantity} ${CROPS.find((c) => c.id === cropId)?.name} for ${(price?.currentPrice ?? 0) * sellQuantity} coins! 🎉`,
        "success",
      );
      setSelectedCrop(null);
      setSellQuantity(1);
    } catch {
      showMsg("Failed to sell!", "error");
    }
  };

  const handleSellProduct = (productId: string) => {
    if (!inventory) return;
    try {
      const updated = sellAnimalProduct(
        inventory,
        productId,
        sellQuantity,
        animalPrices,
      );
      setInventory(updated);
      saveInventory(updated);
      setAnimalPrices(
        calculateAnimalProductPrices(updated.animalProducts || {}),
      );
      const price = animalPrices.find((mp) => mp.cropId === productId);
      const animal = ANIMALS.find((a) => a.productId === productId);
      showMsg(
        `Sold ${sellQuantity} ${animal?.productName} for ${(price?.currentPrice ?? 0) * sellQuantity} coins! 🎉`,
        "success",
      );
      setSelectedProduct(null);
      setSellQuantity(1);
    } catch {
      showMsg("Failed to sell!", "error");
    }
  };

  const handleSellFactory = (outputId: string, qty: number) => {
    if (!inventory) return;
    const machine = MACHINES.find((m) => m.outputId === outputId);
    if (!machine) return;
    const stock = inventory.factoryProducts?.[outputId] || 0;
    const sellQty = Math.min(qty, stock);
    if (sellQty === 0) {
      showMsg("Nothing to sell!", "error");
      return;
    }
    const earned = sellQty * machine.outputValue;
    const updated = {
      ...inventory,
      coins: inventory.coins + earned,
      factoryProducts: {
        ...(inventory.factoryProducts || {}),
        [outputId]: stock - sellQty,
      },
    };
    setInventory(updated);
    saveInventory(updated);
    showMsg(
      `Sold ${sellQty} ${machine.outputName} for ${earned} coins! 🎉`,
      "success",
    );
    setSelectedFactory(null);
    setSellQuantity(1);
  };

  const handleSellAll = () => {
    if (!inventory) return;
    const totalEarnings = Object.entries(inventory.harvested).reduce(
      (sum, [cropId, qty]) => {
        const price =
          cropPrices.find((mp) => mp.cropId === cropId)?.currentPrice || 0;
        return sum + price * (qty as number);
      },
      0,
    );
    const updated = sellAllCrops(inventory, cropPrices);
    setInventory(updated);
    saveInventory(updated);
    setCropPrices(calculateMarketPrices({}, 0));
    showMsg(`Sold all crops for ${totalEarnings} coins! 💰`, "success");
  };

  if (!inventory) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="text-5xl"
        >
          🌱
        </motion.div>
      </div>
    );
  }

  const tabs = [
    { id: "harvested", label: "🌾 Crops" },
    { id: "products", label: "🥚 Animal" },
    { id: "factory", label: "🏭 Factory" },
    { id: "seeds", label: "🌱 Seeds" },
  ];

  return (
    <div
      className="max-w-2xl mx-auto px-4"
      style={{ paddingTop: "5rem", paddingBottom: "3rem" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        {/* Title */}
        <div>
          <h1
            style={{
              color: "#FFD60A",
              fontSize: "1.75rem",
              fontWeight: "800",
              margin: 0,
            }}
          >
            📦 Inventory
          </h1>
          <p
            style={{
              color: "rgba(251,191,36,0.5)",
              fontSize: "0.75rem",
              marginTop: "0.2rem",
            }}
          >
            Manage crops, animal products, factory goods & seeds
          </p>
        </div>

        {/* Stats row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "0.5rem",
          }}
        >
          {[
            {
              emoji: "💰",
              value: inventory.coins,
              label: "COINS",
              color: "#FFD700",
              bg: "linear-gradient(135deg, rgba(250,204,21,0.25), rgba(202,138,4,0.25))",
              border: "rgba(250,204,21,0.4)",
            },
            {
              emoji: "🌾",
              value: totalHarvested,
              label: "CROPS",
              color: "#4ADE80",
              bg: "linear-gradient(135deg, rgba(34,197,94,0.25), rgba(16,185,129,0.25))",
              border: "rgba(74,222,128,0.25)",
            },
            {
              emoji: "🥚",
              value: totalProducts,
              label: "ANIMAL",
              color: "#c4b5fd",
              bg: "rgba(167,139,250,0.2)",
              border: "rgba(167,139,250,0.35)",
            },
            {
              emoji: "🏭",
              value: totalFactory,
              label: "FACTORY",
              color: "#f9a8d4",
              bg: "rgba(244,114,182,0.15)",
              border: "rgba(244,114,182,0.3)",
            },
            {
              emoji: "🌱",
              value: totalSeeds,
              label: "SEEDS",
              color: "#86efac",
              bg: "rgba(132,204,22,0.2)",
              border: "rgba(132,204,22,0.35)",
            },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                background: s.bg,
                backdropFilter: "blur(12px)",
                borderRadius: "0.875rem",
                padding: "0.65rem 0.4rem",
                border: `1px solid ${s.border}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.15rem",
              }}
            >
              <span style={{ fontSize: "1.2rem" }}>{s.emoji}</span>
              <div
                style={{
                  color: s.color,
                  fontSize: "1rem",
                  fontWeight: "800",
                  lineHeight: 1,
                }}
              >
                {s.value}
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.6)",
                  fontSize: "0.5rem",
                  fontWeight: "700",
                  letterSpacing: "0.04em",
                }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Message */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              style={{
                padding: "0.875rem 1.25rem",
                borderRadius: "0.875rem",
                textAlign: "center",
                fontWeight: "700",
                fontSize: "0.9rem",
                background:
                  message.type === "success"
                    ? "linear-gradient(135deg, rgba(22,163,74,0.9), rgba(16,185,129,0.9))"
                    : "rgba(220,38,38,0.85)",
                border: `1px solid ${message.type === "success" ? "rgba(74,222,128,0.4)" : "rgba(248,113,113,0.4)"}`,
                color: "white",
                backdropFilter: "blur(12px)",
              }}
            >
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            background: "rgba(22,101,52,0.35)",
            borderRadius: "0.875rem",
            padding: "0.3rem",
            gap: "0.3rem",
            border: "1px solid rgba(120,53,15,0.4)",
            backdropFilter: "blur(12px)",
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: "0.5rem 0.25rem",
                borderRadius: "0.625rem",
                fontSize: "0.72rem",
                fontWeight: "700",
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s",
                background:
                  activeTab === tab.id
                    ? "linear-gradient(135deg, #4ade80, #16a34a)"
                    : "transparent",
                color:
                  activeTab === tab.id ? "#ecfdf5" : "rgba(187,247,208,0.5)",
                boxShadow:
                  activeTab === tab.id ? "0 4px 12px rgba(0,0,0,0.3)" : "none",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── CROPS ── */}
        {activeTab === "harvested" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div
              style={{
                background: "rgba(30,41,20,0.65)",
                backdropFilter: "blur(12px)",
                borderRadius: "1rem",
                padding: "1rem",
                border: "1px solid rgba(120,53,15,0.4)",
              }}
            >
              <div
                style={{
                  color: "rgba(251,191,36,0.7)",
                  fontSize: "0.85rem",
                  fontWeight: "700",
                  letterSpacing: "0.08em",
                  marginBottom: "0.75rem",
                }}
              >
                📈 LIVE MARKET PRICES
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "0.5rem",
                }}
              >
                {CROPS.map((crop) => {
                  const price = cropPrices.find((mp) => mp.cropId === crop.id);
                  if (!price) return null;
                  const isUp = price.trend === "up";
                  const isDown = price.trend === "down";
                  return (
                    <div
                      key={crop.id}
                      style={{
                        background: isUp
                          ? "rgba(22,163,74,0.15)"
                          : isDown
                            ? "rgba(220,38,38,0.15)"
                            : "rgba(255,255,255,0.05)",
                        border: `1px solid ${isUp ? "rgba(74,222,128,0.25)" : isDown ? "rgba(248,113,113,0.25)" : "rgba(255,255,255,0.05)"}`,
                        borderRadius: "0.75rem",
                        padding: "0.625rem",
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: "1.5rem" }}>{crop.emoji}</div>
                      <div
                        style={{
                          color: "#fef3c7",
                          fontWeight: "800",
                          fontSize: "0.875rem",
                        }}
                      >
                        ${price.currentPrice}
                      </div>
                      <div
                        style={{
                          color: isUp
                            ? "#4ade80"
                            : isDown
                              ? "#f87171"
                              : "rgba(251,191,36,0.6)",
                          fontSize: "0.9rem",
                          fontWeight: "700",
                        }}
                      >
                        {isUp ? "↑" : isDown ? "↓" : "→"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {totalHarvested > 0 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSellAll}
                style={{
                  width: "100%",
                  padding: "0.875rem",
                  borderRadius: "0.875rem",
                  border: "1px solid rgba(74,222,128,0.4)",
                  background: "linear-gradient(135deg, #22c55e, #16a34a)",
                  color: "white",
                  fontWeight: "800",
                  fontSize: "0.95rem",
                  cursor: "pointer",
                }}
              >
                🌾 Sell All Crops at Market Price
              </motion.button>
            )}
            <div
              style={{
                background: "rgba(30,41,20,0.65)",
                backdropFilter: "blur(12px)",
                borderRadius: "1rem",
                padding: "1rem",
                border: "1px solid rgba(120,53,15,0.4)",
              }}
            >
              <div
                style={{
                  color: "rgba(251,191,36,0.7)",
                  fontSize: "0.85rem",
                  fontWeight: "700",
                  letterSpacing: "0.08em",
                  marginBottom: "0.75rem",
                }}
              >
                📦 STORAGE BIN
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                {CROPS.map((crop) => {
                  const qty = inventory.harvested[crop.id] || 0;
                  const mp = cropPrices.find((p) => p.cropId === crop.id);
                  if (!mp) return null;
                  const isEmpty = qty === 0;
                  return (
                    <motion.div
                      key={crop.id}
                      layout
                      style={{
                        background: isEmpty
                          ? "rgba(20,20,20,0.3)"
                          : "rgba(34,197,94,0.12)",
                        border: `1px solid ${isEmpty ? "rgba(255,255,255,0.05)" : "rgba(74,222,128,0.25)"}`,
                        borderRadius: "0.875rem",
                        overflow: "hidden",
                        opacity: isEmpty ? 0.5 : 1,
                      }}
                    >
                      <div style={{ padding: "0.875rem" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                            }}
                          >
                            <span style={{ fontSize: "2rem" }}>
                              {crop.emoji}
                            </span>
                            <div>
                              <div
                                style={{
                                  color: "#fef3c7",
                                  fontWeight: "700",
                                  fontSize: "1rem",
                                }}
                              >
                                {crop.name}
                              </div>
                              <div
                                style={{
                                  color: "rgba(251,191,36,0.5)",
                                  fontSize: "0.85rem",
                                }}
                              >
                                ${mp.currentPrice} each
                              </div>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div
                              style={{
                                color: isEmpty
                                  ? "rgba(255,255,255,0.3)"
                                  : "#fef3c7",
                                fontWeight: "800",
                                fontSize: "1.4rem",
                              }}
                            >
                              {isEmpty ? "—" : qty}
                            </div>
                            {!isEmpty && (
                              <div
                                style={{
                                  color: "rgba(251,191,36,0.5)",
                                  fontSize: "0.65rem",
                                }}
                              >
                                ${mp.currentPrice * qty} total
                              </div>
                            )}
                          </div>
                        </div>
                        {!isEmpty &&
                          (selectedCrop === crop.id ? (
                            <div style={{ marginTop: "0.75rem" }}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.75rem",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                <input
                                  type="range"
                                  min="1"
                                  max={qty}
                                  value={sellQuantity}
                                  onChange={(e) =>
                                    setSellQuantity(parseInt(e.target.value))
                                  }
                                  style={{ flex: 1, accentColor: "#22c55e" }}
                                />
                                <span
                                  style={{
                                    color: "#fef3c7",
                                    fontWeight: "800",
                                    minWidth: "1.5rem",
                                    textAlign: "center",
                                  }}
                                >
                                  {sellQuantity}
                                </span>
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1fr auto",
                                  gap: "0.5rem",
                                }}
                              >
                                <button
                                  onClick={() => handleSellCrop(crop.id)}
                                  style={{
                                    padding: "0.5rem",
                                    borderRadius: "0.625rem",
                                    background:
                                      "linear-gradient(135deg, rgba(22,163,74,0.8), rgba(16,185,129,0.8))",
                                    border: "1px solid rgba(74,222,128,0.3)",
                                    color: "white",
                                    fontWeight: "700",
                                    fontSize: "0.9rem",
                                    cursor: "pointer",
                                  }}
                                >
                                  Sell {sellQuantity} for $
                                  {mp.currentPrice * sellQuantity} 💰
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedCrop(null);
                                    setSellQuantity(1);
                                  }}
                                  style={{
                                    padding: "0.5rem 0.875rem",
                                    borderRadius: "0.625rem",
                                    background: "rgba(239,68,68,0.15)",
                                    border: "1px solid rgba(248,113,113,0.4)",
                                    color: "#fca5a5",
                                    fontWeight: "700",
                                    cursor: "pointer",
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setSelectedCrop(crop.id)}
                              style={{
                                marginTop: "0.6rem",
                                width: "100%",
                                padding: "0.5rem",
                                borderRadius: "0.625rem",
                                background: "rgba(34,197,94,0.15)",
                                border: "1px solid rgba(74,222,128,0.3)",
                                color: "#86efac",
                                fontWeight: "700",
                                fontSize: "0.9rem",
                                cursor: "pointer",
                              }}
                            >
                              Sell Crops →
                            </button>
                          ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              {totalHarvested === 0 && (
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    color: "rgba(255,255,255,0.4)",
                    fontWeight: "600",
                  }}
                >
                  🌱 No crops yet — start farming!
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── ANIMAL PRODUCTS ── */}
        {activeTab === "products" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div
              style={{
                background: "rgba(30,41,20,0.65)",
                backdropFilter: "blur(12px)",
                borderRadius: "1rem",
                padding: "1rem",
                border: "1px solid rgba(120,53,15,0.4)",
              }}
            >
              <div
                style={{
                  color: "rgba(251,191,36,0.7)",
                  fontSize: "0.85rem",
                  fontWeight: "700",
                  letterSpacing: "0.08em",
                  marginBottom: "0.75rem",
                }}
              >
                📈 PRODUCT PRICES
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "0.5rem",
                }}
              >
                {ANIMALS.map((animal) => {
                  const price = animalPrices.find(
                    (mp) => mp.cropId === animal.productId,
                  );
                  if (!price) return null;
                  const isUp = price.trend === "up";
                  const isDown = price.trend === "down";
                  return (
                    <div
                      key={animal.productId}
                      style={{
                        background: isUp
                          ? "rgba(22,163,74,0.15)"
                          : isDown
                            ? "rgba(220,38,38,0.15)"
                            : "rgba(255,255,255,0.05)",
                        border: `1px solid ${isUp ? "rgba(74,222,128,0.25)" : isDown ? "rgba(248,113,113,0.25)" : "rgba(255,255,255,0.05)"}`,
                        borderRadius: "0.75rem",
                        padding: "0.75rem",
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: "1.75rem" }}>
                        {animal.productEmoji}
                      </div>
                      <div
                        style={{
                          color: "#e2e8f0",
                          fontSize: "0.7rem",
                          fontWeight: "600",
                        }}
                      >
                        {animal.productName}
                      </div>
                      <div
                        style={{
                          color: "#fef3c7",
                          fontWeight: "800",
                          fontSize: "0.875rem",
                        }}
                      >
                        ${price.currentPrice}
                      </div>
                      <div
                        style={{
                          color: isUp
                            ? "#4ade80"
                            : isDown
                              ? "#f87171"
                              : "rgba(251,191,36,0.6)",
                          fontSize: "0.8rem",
                          fontWeight: "700",
                        }}
                      >
                        {isUp ? "↑" : isDown ? "↓" : "→"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div
              style={{
                background: "rgba(30,41,20,0.65)",
                backdropFilter: "blur(12px)",
                borderRadius: "1rem",
                padding: "1rem",
                border: "1px solid rgba(120,53,15,0.4)",
              }}
            >
              <div
                style={{
                  color: "rgba(251,191,36,0.7)",
                  fontSize: "0.85rem",
                  fontWeight: "700",
                  letterSpacing: "0.08em",
                  marginBottom: "0.75rem",
                }}
              >
                🧺 PRODUCT STORAGE
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                {ANIMALS.map((animal) => {
                  const qty =
                    (inventory.animalProducts || {})[animal.productId] || 0;
                  const mp = animalPrices.find(
                    (p) => p.cropId === animal.productId,
                  );
                  if (!mp) return null;
                  const isEmpty = qty === 0;
                  return (
                    <motion.div
                      key={animal.productId}
                      layout
                      style={{
                        background: isEmpty
                          ? "rgba(20,20,20,0.3)"
                          : "rgba(167,139,250,0.1)",
                        border: `1px solid ${isEmpty ? "rgba(255,255,255,0.05)" : "rgba(167,139,250,0.25)"}`,
                        borderRadius: "0.875rem",
                        overflow: "hidden",
                        opacity: isEmpty ? 0.5 : 1,
                      }}
                    >
                      <div style={{ padding: "0.875rem" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                            }}
                          >
                            <span style={{ fontSize: "2rem" }}>
                              {animal.productEmoji}
                            </span>
                            <div>
                              <div
                                style={{
                                  color: "#fef3c7",
                                  fontWeight: "700",
                                  fontSize: "1rem",
                                }}
                              >
                                {animal.productName}
                              </div>
                              <div
                                style={{
                                  color: "rgba(167,139,250,0.7)",
                                  fontSize: "0.75rem",
                                }}
                              >
                                from {animal.emoji} {animal.name} · $
                                {mp.currentPrice} each
                              </div>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div
                              style={{
                                color: isEmpty
                                  ? "rgba(255,255,255,0.3)"
                                  : "#fef3c7",
                                fontWeight: "800",
                                fontSize: "1.4rem",
                              }}
                            >
                              {isEmpty ? "—" : qty}
                            </div>
                            {!isEmpty && (
                              <div
                                style={{
                                  color: "rgba(167,139,250,0.5)",
                                  fontSize: "0.65rem",
                                }}
                              >
                                ${mp.currentPrice * qty} total
                              </div>
                            )}
                          </div>
                        </div>
                        {!isEmpty &&
                          (selectedProduct === animal.productId ? (
                            <div style={{ marginTop: "0.75rem" }}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.75rem",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                <input
                                  type="range"
                                  min="1"
                                  max={qty}
                                  value={sellQuantity}
                                  onChange={(e) =>
                                    setSellQuantity(parseInt(e.target.value))
                                  }
                                  style={{ flex: 1, accentColor: "#a78bfa" }}
                                />
                                <span
                                  style={{
                                    color: "#fef3c7",
                                    fontWeight: "800",
                                    minWidth: "1.5rem",
                                    textAlign: "center",
                                  }}
                                >
                                  {sellQuantity}
                                </span>
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1fr auto",
                                  gap: "0.5rem",
                                }}
                              >
                                <button
                                  onClick={() =>
                                    handleSellProduct(animal.productId)
                                  }
                                  style={{
                                    padding: "0.5rem",
                                    borderRadius: "0.625rem",
                                    background:
                                      "linear-gradient(135deg, rgba(124,58,237,0.8), rgba(109,40,217,0.8))",
                                    border: "1px solid rgba(167,139,250,0.3)",
                                    color: "white",
                                    fontWeight: "700",
                                    fontSize: "0.9rem",
                                    cursor: "pointer",
                                  }}
                                >
                                  Sell {sellQuantity} for $
                                  {mp.currentPrice * sellQuantity} 💰
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedProduct(null);
                                    setSellQuantity(1);
                                  }}
                                  style={{
                                    padding: "0.5rem 0.875rem",
                                    borderRadius: "0.625rem",
                                    background: "rgba(239,68,68,0.15)",
                                    border: "1px solid rgba(248,113,113,0.4)",
                                    color: "#fca5a5",
                                    fontWeight: "700",
                                    cursor: "pointer",
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() =>
                                setSelectedProduct(animal.productId)
                              }
                              style={{
                                marginTop: "0.6rem",
                                width: "100%",
                                padding: "0.5rem",
                                borderRadius: "0.625rem",
                                background: "rgba(124,58,237,0.15)",
                                border: "1px solid rgba(167,139,250,0.3)",
                                color: "#c4b5fd",
                                fontWeight: "700",
                                fontSize: "0.9rem",
                                cursor: "pointer",
                              }}
                            >
                              Sell Products →
                            </button>
                          ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              {totalProducts === 0 && (
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    color: "rgba(255,255,255,0.4)",
                    fontWeight: "600",
                  }}
                >
                  🐾 No products yet — feed your animals!
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── FACTORY PRODUCTS ── */}
        {activeTab === "factory" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div
              style={{
                background: "rgba(55,10,80,0.35)",
                backdropFilter: "blur(12px)",
                borderRadius: "1rem",
                padding: "1rem",
                border: "1px solid rgba(167,139,250,0.25)",
              }}
            >
              <div
                style={{
                  color: "#c4b5fd",
                  fontSize: "0.85rem",
                  fontWeight: "700",
                  letterSpacing: "0.08em",
                  marginBottom: "0.75rem",
                }}
              >
                🏭 FACTORY STORAGE
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                {MACHINES.map((machine) => {
                  const qty =
                    (inventory.factoryProducts || {})[machine.outputId] || 0;
                  const isEmpty = qty === 0;
                  return (
                    <motion.div
                      key={machine.outputId}
                      layout
                      style={{
                        background: isEmpty
                          ? "rgba(20,10,30,0.3)"
                          : "rgba(124,58,237,0.12)",
                        border: `1px solid ${isEmpty ? "rgba(167,139,250,0.08)" : "rgba(167,139,250,0.3)"}`,
                        borderRadius: "0.875rem",
                        overflow: "hidden",
                        opacity: isEmpty ? 0.5 : 1,
                      }}
                    >
                      <div style={{ padding: "0.875rem" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                            }}
                          >
                            <span style={{ fontSize: "2rem" }}>
                              {machine.outputEmoji}
                            </span>
                            <div>
                              <div
                                style={{
                                  color: "#fef3c7",
                                  fontWeight: "700",
                                  fontSize: "1rem",
                                }}
                              >
                                {machine.outputName}
                              </div>
                              <div
                                style={{
                                  color: "rgba(167,139,250,0.6)",
                                  fontSize: "0.75rem",
                                }}
                              >
                                from {machine.emoji} {machine.name} · $
                                {machine.outputValue} each
                              </div>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div
                              style={{
                                color: isEmpty
                                  ? "rgba(255,255,255,0.3)"
                                  : "#fef3c7",
                                fontWeight: "800",
                                fontSize: "1.4rem",
                              }}
                            >
                              {isEmpty ? "—" : qty}
                            </div>
                            {!isEmpty && (
                              <div
                                style={{
                                  color: "rgba(167,139,250,0.5)",
                                  fontSize: "0.65rem",
                                }}
                              >
                                ${machine.outputValue * qty} total
                              </div>
                            )}
                          </div>
                        </div>
                        {!isEmpty &&
                          (selectedFactory === machine.outputId ? (
                            <div style={{ marginTop: "0.75rem" }}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.75rem",
                                  marginBottom: "0.5rem",
                                }}
                              >
                                <input
                                  type="range"
                                  min="1"
                                  max={qty}
                                  value={sellQuantity}
                                  onChange={(e) =>
                                    setSellQuantity(parseInt(e.target.value))
                                  }
                                  style={{ flex: 1, accentColor: "#c4b5fd" }}
                                />
                                <span
                                  style={{
                                    color: "#fef3c7",
                                    fontWeight: "800",
                                    minWidth: "1.5rem",
                                    textAlign: "center",
                                  }}
                                >
                                  {sellQuantity}
                                </span>
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1fr auto",
                                  gap: "0.5rem",
                                }}
                              >
                                <button
                                  onClick={() =>
                                    handleSellFactory(
                                      machine.outputId,
                                      sellQuantity,
                                    )
                                  }
                                  style={{
                                    padding: "0.5rem",
                                    borderRadius: "0.625rem",
                                    background:
                                      "linear-gradient(135deg, rgba(88,28,135,0.9), rgba(109,40,217,0.9))",
                                    border: "1px solid rgba(167,139,250,0.4)",
                                    color: "white",
                                    fontWeight: "700",
                                    fontSize: "0.9rem",
                                    cursor: "pointer",
                                  }}
                                >
                                  Sell {sellQuantity} for $
                                  {machine.outputValue * sellQuantity} 💰
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedFactory(null);
                                    setSellQuantity(1);
                                  }}
                                  style={{
                                    padding: "0.5rem 0.875rem",
                                    borderRadius: "0.625rem",
                                    background: "rgba(239,68,68,0.15)",
                                    border: "1px solid rgba(248,113,113,0.4)",
                                    color: "#fca5a5",
                                    fontWeight: "700",
                                    cursor: "pointer",
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() =>
                                setSelectedFactory(machine.outputId)
                              }
                              style={{
                                marginTop: "0.6rem",
                                width: "100%",
                                padding: "0.5rem",
                                borderRadius: "0.625rem",
                                background: "rgba(88,28,135,0.2)",
                                border: "1px solid rgba(167,139,250,0.3)",
                                color: "#c4b5fd",
                                fontWeight: "700",
                                fontSize: "0.9rem",
                                cursor: "pointer",
                              }}
                            >
                              Sell Products →
                            </button>
                          ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              {totalFactory === 0 && (
                <div
                  style={{
                    textAlign: "center",
                    padding: "1rem",
                    color: "rgba(255,255,255,0.4)",
                    fontWeight: "600",
                  }}
                >
                  🏭 No factory products yet — run your machines!
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── SEEDS ── */}
        {activeTab === "seeds" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div
              style={{
                background: "rgba(30,41,20,0.65)",
                backdropFilter: "blur(12px)",
                borderRadius: "1rem",
                padding: "1rem",
                border: "1px solid rgba(120,53,15,0.4)",
              }}
            >
              <div
                style={{
                  color: "rgba(251,191,36,0.7)",
                  fontSize: "0.85rem",
                  fontWeight: "700",
                  letterSpacing: "0.08em",
                  marginBottom: "0.75rem",
                }}
              >
                🌱 SEED BAG
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                {CROPS.map((crop) => {
                  const qty = inventory.seeds[crop.id] || 0;
                  return (
                    <div
                      key={crop.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.875rem",
                        background:
                          qty > 0 ? "rgba(20,83,45,0.35)" : "rgba(30,10,0,0.3)",
                        border: `1px solid ${qty > 0 ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.05)"}`,
                        borderRadius: "0.875rem",
                        opacity: qty > 0 ? 1 : 0.45,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        <span style={{ fontSize: "2rem" }}>{crop.emoji}</span>
                        <div>
                          <div
                            style={{
                              color: "#fef3c7",
                              fontWeight: "700",
                              fontSize: "0.9rem",
                            }}
                          >
                            {crop.name}
                          </div>
                          <div
                            style={{
                              color: "rgba(74,222,128,0.5)",
                              fontSize: "0.75rem",
                            }}
                          >
                            Costs ${crop.seedCost} · Grows in {crop.growTime}s ·
                            Yields ×5
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          minWidth: "2.5rem",
                          height: "2.5rem",
                          borderRadius: "9999px",
                          background:
                            qty > 0
                              ? "rgba(22,163,74,0.25)"
                              : "rgba(30,10,0,0.4)",
                          border: `1px solid ${qty > 0 ? "rgba(74,222,128,0.3)" : "rgba(255,255,255,0.08)"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: qty > 0 ? "#4ade80" : "rgba(255,255,255,0.2)",
                          fontWeight: "800",
                          fontSize: "1rem",
                        }}
                      >
                        {qty}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
