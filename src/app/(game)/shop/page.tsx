"use client";

import { useState, useEffect } from "react";
import { Inventory, AnimalHouse, MachineState } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  loadInventory,
  saveInventory,
  loadAnimalHouses,
  saveAnimalHouses,
  loadMachines,
  saveMachines,
} from "@/lib/storage";
import { CROPS, ANIMALS, ANIMAL_HOUSES, MACHINES } from "@/lib/crops";
import { buySeeds, buildHouse, buyAnimal, buildMachine } from "@/lib/gameLogic";

export default function ShopPage() {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [animalHouses, setAnimalHouses] = useState<AnimalHouse[]>([]);
  const [machines, setMachines] = useState<MachineState[]>([]);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "seeds" | "houses" | "animals" | "machines"
  >("seeds");

  useEffect(() => {
    setInventory(loadInventory());
    setAnimalHouses(loadAnimalHouses());
    setMachines(loadMachines());
  }, []);

  const showMsg = (text: string, type: "success" | "error") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 2500);
  };

  const handleBuySeed = (cropId: string) => {
    if (!inventory) return;
    setBuyingId(cropId);
    setTimeout(() => setBuyingId(null), 600);
    try {
      const updated = buySeeds(inventory, cropId, 1);
      setInventory(updated);
      saveInventory(updated);
      showMsg(
        `Bought 1 ${CROPS.find((c) => c.id === cropId)?.name} seed! 🌱`,
        "success",
      );
    } catch {
      showMsg("Not enough coins! 💸", "error");
    }
  };

  const handleBuildHouse = (houseType: string) => {
    if (!inventory) return;
    setBuyingId(houseType);
    setTimeout(() => setBuyingId(null), 600);
    try {
      const { updatedHouses, updatedInventory } = buildHouse(
        animalHouses,
        houseType as any,
        inventory,
      );
      setAnimalHouses(updatedHouses);
      setInventory(updatedInventory);
      saveAnimalHouses(updatedHouses);
      saveInventory(updatedInventory);
      showMsg(
        `Built ${ANIMAL_HOUSES.find((h) => h.id === houseType)?.name}! 🏠`,
        "success",
      );
    } catch (e: any) {
      showMsg(e.message || "Cannot build!", "error");
    }
  };

  const handleBuyAnimal = (animalType: string) => {
    if (!inventory) return;
    setBuyingId(animalType);
    setTimeout(() => setBuyingId(null), 600);
    try {
      const { updatedHouses, updatedInventory } = buyAnimal(
        animalHouses,
        animalType as any,
        inventory,
      );
      setAnimalHouses(updatedHouses);
      setInventory(updatedInventory);
      saveAnimalHouses(updatedHouses);
      saveInventory(updatedInventory);
      showMsg(
        `Bought a ${ANIMALS.find((a) => a.id === animalType)?.name}! 🐾`,
        "success",
      );
    } catch (e: any) {
      showMsg(e.message || "Cannot buy!", "error");
    }
  };

  const handleBuildMachine = (machineId: string) => {
    if (!inventory) return;
    setBuyingId(machineId);
    setTimeout(() => setBuyingId(null), 600);
    try {
      const { updatedMachines, updatedInventory } = buildMachine(
        machines,
        machineId as any,
        inventory,
      );
      setMachines(updatedMachines);
      setInventory(updatedInventory);
      saveMachines(updatedMachines);
      saveInventory(updatedInventory);
      showMsg(
        `Built ${MACHINES.find((m) => m.id === machineId)?.name}! 🏭`,
        "success",
      );
    } catch (e: any) {
      showMsg(e.message || "Cannot build!", "error");
    }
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
    { id: "seeds", label: "🌱 Seeds" },
    { id: "houses", label: "🏠 Houses" },
    { id: "animals", label: "🐾 Animals" },
    { id: "machines", label: "🏭 Machines" },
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
              fontSize: "2rem",
              fontWeight: "800",
              margin: 0,
            }}
          >
            🛒 Shop
          </h1>
          <p
            style={{
              color: "rgba(251,191,36,0.8)",
              fontSize: "0.95rem",
              marginTop: "0.3rem",
            }}
          >
            Buy seeds, houses, animals & build factories
          </p>
        </div>

        {/* Coins banner */}
        <div
          style={{
            background: "rgba(120,53,15,0.6)",
            backdropFilter: "blur(12px)",
            borderRadius: "1rem",
            padding: "1rem 1.25rem",
            border: "1px solid rgba(251,191,36,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
          >
            <span style={{ fontSize: "2rem" }}>💰</span>
            <div>
              <div
                style={{
                  color: "#fef3c7",
                  fontSize: "1.75rem",
                  fontWeight: "800",
                  lineHeight: 1,
                }}
              >
                {inventory.coins}
              </div>
              <div
                style={{
                  color: "rgba(251,191,36,0.8)",
                  fontSize: "0.8rem",
                  fontWeight: "700",
                  letterSpacing: "0.06em",
                  marginTop: "0.2rem",
                }}
              >
                COINS AVAILABLE
              </div>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              style={{
                color: "rgba(251,191,36,0.6)",
                fontSize: "0.7rem",
                fontWeight: "600",
              }}
            >
              Factories built
            </div>
            <div
              style={{
                color: "#fef3c7",
                fontSize: "1.1rem",
                fontWeight: "800",
              }}
            >
              {machines.filter((m) => m.built).length} / {MACHINES.length}
            </div>
          </div>
        </div>

        {/* Message */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              style={{
                padding: "0.875rem 1.25rem",
                borderRadius: "0.875rem",
                textAlign: "center",
                fontWeight: "700",
                fontSize: "1rem",
                background:
                  message.type === "success"
                    ? "linear-gradient(135deg, rgba(22,163,74,0.9), rgba(16,185,129,0.9))"
                    : "rgba(220,38,38,0.85)",
                border: `1px solid ${message.type === "success" ? "rgba(74,222,128,0.5)" : "rgba(248,113,113,0.5)"}`,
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

        {/* ── SEEDS ── */}
        {activeTab === "seeds" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div
              style={{
                color: "#fde68a",
                fontSize: "0.85rem",
                fontWeight: "700",
                letterSpacing: "0.08em",
                paddingLeft: "0.25rem",
              }}
            >
              🌾 AVAILABLE SEEDS
            </div>
            {CROPS.map((crop, i) => {
              const canAfford = inventory.coins >= crop.seedCost;
              const owned = inventory.seeds[crop.id] || 0;
              return (
                <motion.div
                  key={crop.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  style={{
                    background: canAfford
                      ? "rgba(120,53,15,0.55)"
                      : "rgba(40,15,0,0.55)",
                    backdropFilter: "blur(12px)",
                    borderRadius: "1rem",
                    border: `1px solid ${canAfford ? "rgba(251,191,36,0.35)" : "rgba(255,255,255,0.1)"}`,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
                    <div
                      style={{
                        width: "3.5rem",
                        height: "3.5rem",
                        flexShrink: 0,
                        background: "rgba(0,0,0,0.25)",
                        borderRadius: "0.875rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "2rem",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {crop.emoji}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          color: "#fef3c7",
                          fontWeight: "800",
                          fontSize: "1.1rem",
                        }}
                      >
                        {crop.name}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.75rem",
                          marginTop: "0.35rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          style={{
                            color: "#fde68a",
                            fontSize: "0.8rem",
                            fontWeight: "600",
                          }}
                        >
                          ⏱ {crop.growTime}s
                        </span>
                        <span
                          style={{
                            color: "#86efac",
                            fontSize: "0.8rem",
                            fontWeight: "600",
                          }}
                        >
                          💵 ${crop.value} × 5
                        </span>
                        <span
                          style={{
                            color: "#93c5fd",
                            fontSize: "0.8rem",
                            fontWeight: "600",
                          }}
                        >
                          🌱 {owned} owned
                        </span>
                      </div>
                      <div
                        style={{
                          marginTop: "0.4rem",
                          display: "inline-flex",
                          alignItems: "center",
                          background: "rgba(74,222,128,0.15)",
                          border: "1px solid rgba(74,222,128,0.35)",
                          borderRadius: "9999px",
                          padding: "0.15rem 0.6rem",
                        }}
                      >
                        <span
                          style={{
                            color: "#4ade80",
                            fontSize: "0.78rem",
                            fontWeight: "700",
                          }}
                        >
                          +${crop.value * 5 - crop.seedCost} profit per seed
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: "0.4rem",
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          color: "#fef3c7",
                          fontWeight: "800",
                          fontSize: "1.2rem",
                        }}
                      >
                        ${crop.seedCost}
                      </div>
                      <motion.button
                        whileHover={canAfford ? { scale: 1.05 } : {}}
                        whileTap={canAfford ? { scale: 0.95 } : {}}
                        animate={
                          buyingId === crop.id ? { scale: [1, 1.2, 1] } : {}
                        }
                        onClick={() => canAfford && handleBuySeed(crop.id)}
                        disabled={!canAfford}
                        style={{
                          padding: "0.5rem 1.1rem",
                          borderRadius: "9999px",
                          border: "none",
                          fontWeight: "800",
                          fontSize: "0.875rem",
                          cursor: canAfford ? "pointer" : "not-allowed",
                          background: canAfford
                            ? "linear-gradient(135deg, #16a34a, #15803d)"
                            : "rgba(60,20,0,0.6)",
                          color: canAfford ? "white" : "rgba(255,255,255,0.3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {canAfford ? "Buy 🛒" : "Can't afford"}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ── HOUSES ── */}
        {activeTab === "houses" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div
              style={{
                color: "#fde68a",
                fontSize: "0.85rem",
                fontWeight: "700",
                letterSpacing: "0.08em",
                paddingLeft: "0.25rem",
              }}
            >
              🏠 ANIMAL HOUSES
            </div>
            {ANIMAL_HOUSES.map((houseDef, i) => {
              const house = animalHouses.find((h) => h.id === houseDef.id);
              const isBuilt = house?.built || false;
              const canAfford = inventory.coins >= houseDef.cost;
              const animalDef = ANIMALS.find(
                (a) => a.houseType === houseDef.id,
              )!;
              return (
                <motion.div
                  key={houseDef.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  style={{
                    background: isBuilt
                      ? "rgba(20,83,45,0.4)"
                      : canAfford
                        ? "rgba(120,53,15,0.55)"
                        : "rgba(40,15,0,0.55)",
                    backdropFilter: "blur(12px)",
                    borderRadius: "1rem",
                    border: `1px solid ${isBuilt ? "rgba(74,222,128,0.4)" : canAfford ? "rgba(251,191,36,0.35)" : "rgba(255,255,255,0.1)"}`,
                  }}
                >
                  <div
                    style={{
                      padding: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
                    <div
                      style={{
                        width: "3.5rem",
                        height: "3.5rem",
                        flexShrink: 0,
                        background: "rgba(0,0,0,0.25)",
                        borderRadius: "0.875rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "2rem",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {houseDef.emoji}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          color: "#fef3c7",
                          fontWeight: "800",
                          fontSize: "1.1rem",
                        }}
                      >
                        {houseDef.name}
                      </div>
                      <div
                        style={{
                          color: "rgba(251,191,36,0.6)",
                          fontSize: "0.8rem",
                          marginTop: "0.25rem",
                        }}
                      >
                        {houseDef.description}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.75rem",
                          marginTop: "0.35rem",
                        }}
                      >
                        <span
                          style={{
                            color: "#93c5fd",
                            fontSize: "0.78rem",
                            fontWeight: "600",
                          }}
                        >
                          👥 Max {houseDef.maxAnimals} {animalDef.name}s
                        </span>
                        <span
                          style={{
                            color: "#c4b5fd",
                            fontSize: "0.78rem",
                            fontWeight: "600",
                          }}
                        >
                          {animalDef.emoji} → {animalDef.productEmoji} $
                          {animalDef.productValue}
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: "0.4rem",
                        flexShrink: 0,
                      }}
                    >
                      {!isBuilt && (
                        <div
                          style={{
                            color: "#fef3c7",
                            fontWeight: "800",
                            fontSize: "1.2rem",
                          }}
                        >
                          ${houseDef.cost}
                        </div>
                      )}
                      <motion.button
                        whileHover={
                          !isBuilt && canAfford ? { scale: 1.05 } : {}
                        }
                        whileTap={!isBuilt && canAfford ? { scale: 0.95 } : {}}
                        onClick={() =>
                          !isBuilt && canAfford && handleBuildHouse(houseDef.id)
                        }
                        disabled={isBuilt || !canAfford}
                        style={{
                          padding: "0.5rem 1rem",
                          borderRadius: "9999px",
                          border: "none",
                          fontWeight: "800",
                          fontSize: "0.875rem",
                          cursor:
                            !isBuilt && canAfford ? "pointer" : "not-allowed",
                          background: isBuilt
                            ? "rgba(22,163,74,0.3)"
                            : canAfford
                              ? "linear-gradient(135deg, #b45309, #92400e)"
                              : "rgba(60,20,0,0.6)",
                          color: isBuilt
                            ? "#4ade80"
                            : canAfford
                              ? "white"
                              : "rgba(255,255,255,0.3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {isBuilt
                          ? "✓ Built"
                          : canAfford
                            ? "Build 🔨"
                            : "Can't afford"}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ── ANIMALS ── */}
        {activeTab === "animals" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div
              style={{
                color: "#fde68a",
                fontSize: "0.85rem",
                fontWeight: "700",
                letterSpacing: "0.08em",
                paddingLeft: "0.25rem",
              }}
            >
              🐾 BUY ANIMALS
            </div>
            {ANIMALS.map((animalDef, i) => {
              const houseDef = ANIMAL_HOUSES.find(
                (h) => h.id === animalDef.houseType,
              )!;
              const house = animalHouses.find(
                (h) => h.id === animalDef.houseType,
              );
              const isBuilt = house?.built || false;
              const isFull =
                (house?.animals.length || 0) >= houseDef.maxAnimals;
              const canAfford = inventory.coins >= animalDef.cost;
              const canBuy = isBuilt && !isFull && canAfford;
              const owned = house?.animals.length || 0;
              return (
                <motion.div
                  key={animalDef.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  style={{
                    background: canBuy
                      ? "rgba(120,53,15,0.55)"
                      : "rgba(40,15,0,0.55)",
                    backdropFilter: "blur(12px)",
                    borderRadius: "1rem",
                    border: `1px solid ${canBuy ? "rgba(251,191,36,0.35)" : "rgba(255,255,255,0.1)"}`,
                    opacity: isBuilt ? 1 : 0.55,
                  }}
                >
                  <div
                    style={{
                      padding: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
                    <div
                      style={{
                        width: "3.5rem",
                        height: "3.5rem",
                        flexShrink: 0,
                        background: "rgba(0,0,0,0.25)",
                        borderRadius: "0.875rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "2rem",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {animalDef.emoji}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          color: "#fef3c7",
                          fontWeight: "800",
                          fontSize: "1.1rem",
                        }}
                      >
                        {animalDef.name}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.6rem",
                          marginTop: "0.35rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          style={{
                            color: "#fde68a",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                          }}
                        >
                          🏠 {houseDef.name}
                        </span>
                        <span
                          style={{
                            color: "#86efac",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                          }}
                        >
                          🍽️ {animalDef.feedCropEmoji} {animalDef.feedCropName}
                        </span>
                        <span
                          style={{
                            color: "#c4b5fd",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                          }}
                        >
                          {animalDef.productEmoji} ${animalDef.productValue}
                        </span>
                      </div>
                      {!isBuilt ? (
                        <div
                          style={{
                            marginTop: "0.35rem",
                            color: "#f87171",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                          }}
                        >
                          ⚠️ Build {houseDef.name} first
                        </div>
                      ) : isFull ? (
                        <div
                          style={{
                            marginTop: "0.35rem",
                            color: "#f87171",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                          }}
                        >
                          🚫 House full ({owned}/{houseDef.maxAnimals})
                        </div>
                      ) : (
                        <div
                          style={{
                            marginTop: "0.35rem",
                            color: "#4ade80",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                          }}
                        >
                          {owned}/{houseDef.maxAnimals} in house
                        </div>
                      )}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: "0.4rem",
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          color: "#fef3c7",
                          fontWeight: "800",
                          fontSize: "1.2rem",
                        }}
                      >
                        ${animalDef.cost}
                      </div>
                      <motion.button
                        whileHover={canBuy ? { scale: 1.05 } : {}}
                        whileTap={canBuy ? { scale: 0.95 } : {}}
                        animate={
                          buyingId === animalDef.id
                            ? { scale: [1, 1.2, 1] }
                            : {}
                        }
                        onClick={() => canBuy && handleBuyAnimal(animalDef.id)}
                        disabled={!canBuy}
                        style={{
                          padding: "0.5rem 1rem",
                          borderRadius: "9999px",
                          border: "none",
                          fontWeight: "800",
                          fontSize: "0.875rem",
                          cursor: canBuy ? "pointer" : "not-allowed",
                          background: canBuy
                            ? "linear-gradient(135deg, #16a34a, #15803d)"
                            : "rgba(60,20,0,0.6)",
                          color: canBuy ? "white" : "rgba(255,255,255,0.3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {canBuy
                          ? "Buy 🐾"
                          : isFull
                            ? "Full"
                            : !isBuilt
                              ? "No house"
                              : "Can't afford"}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ── MACHINES ── */}
        {activeTab === "machines" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div
              style={{
                color: "#fde68a",
                fontSize: "0.85rem",
                fontWeight: "700",
                letterSpacing: "0.08em",
                paddingLeft: "0.25rem",
              }}
            >
              🏭 FACTORIES
            </div>
            {MACHINES.map((machineDef, i) => {
              const machine = machines.find((m) => m.id === machineDef.id);
              const isBuilt = machine?.built || false;
              const canAfford = inventory.coins >= machineDef.cost;
              return (
                <motion.div
                  key={machineDef.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  style={{
                    background: isBuilt
                      ? "rgba(20,83,45,0.4)"
                      : canAfford
                        ? "rgba(120,53,15,0.55)"
                        : "rgba(40,15,0,0.55)",
                    backdropFilter: "blur(12px)",
                    borderRadius: "1rem",
                    border: `1px solid ${isBuilt ? "rgba(74,222,128,0.4)" : canAfford ? "rgba(251,191,36,0.35)" : "rgba(255,255,255,0.1)"}`,
                  }}
                >
                  <div
                    style={{
                      padding: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                    }}
                  >
                    <div
                      style={{
                        width: "3.5rem",
                        height: "3.5rem",
                        flexShrink: 0,
                        background: "rgba(0,0,0,0.25)",
                        borderRadius: "0.875rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "2rem",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {machineDef.emoji}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          color: "#fef3c7",
                          fontWeight: "800",
                          fontSize: "1.1rem",
                        }}
                      >
                        {machineDef.name}
                      </div>
                      <div
                        style={{
                          color: "rgba(251,191,36,0.6)",
                          fontSize: "0.8rem",
                          marginTop: "0.25rem",
                        }}
                      >
                        {machineDef.description}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.6rem",
                          marginTop: "0.35rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          style={{
                            color: "#f87171",
                            fontSize: "0.78rem",
                            fontWeight: "600",
                          }}
                        >
                          📥 {machineDef.inputEmoji} {machineDef.inputName}
                        </span>
                        <span
                          style={{
                            color: "#4ade80",
                            fontSize: "0.78rem",
                            fontWeight: "600",
                          }}
                        >
                          📤 {machineDef.outputEmoji} {machineDef.outputName} ($
                          {machineDef.outputValue})
                        </span>
                        <span
                          style={{
                            color: "#fde68a",
                            fontSize: "0.78rem",
                            fontWeight: "600",
                          }}
                        >
                          ⏱ {machineDef.processingTime}s
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: "0.4rem",
                        flexShrink: 0,
                      }}
                    >
                      {!isBuilt && (
                        <div
                          style={{
                            color: "#fef3c7",
                            fontWeight: "800",
                            fontSize: "1.2rem",
                          }}
                        >
                          ${machineDef.cost}
                        </div>
                      )}
                      <motion.button
                        whileHover={
                          !isBuilt && canAfford ? { scale: 1.05 } : {}
                        }
                        whileTap={!isBuilt && canAfford ? { scale: 0.95 } : {}}
                        animate={
                          buyingId === machineDef.id
                            ? { scale: [1, 1.2, 1] }
                            : {}
                        }
                        onClick={() =>
                          !isBuilt &&
                          canAfford &&
                          handleBuildMachine(machineDef.id)
                        }
                        disabled={isBuilt || !canAfford}
                        style={{
                          padding: "0.5rem 1rem",
                          borderRadius: "9999px",
                          border: "none",
                          fontWeight: "800",
                          fontSize: "0.875rem",
                          cursor:
                            !isBuilt && canAfford ? "pointer" : "not-allowed",
                          background: isBuilt
                            ? "rgba(22,163,74,0.3)"
                            : canAfford
                              ? "linear-gradient(135deg, #7c3aed, #6d28d9)"
                              : "rgba(60,20,0,0.6)",
                          color: isBuilt
                            ? "#4ade80"
                            : canAfford
                              ? "white"
                              : "rgba(255,255,255,0.3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {isBuilt
                          ? "✓ Built"
                          : canAfford
                            ? "Build 🔧"
                            : "Can't afford"}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {/* Tip */}
            <div
              style={{
                background: "rgba(124,58,237,0.1)",
                backdropFilter: "blur(12px)",
                borderRadius: "0.875rem",
                padding: "0.875rem 1rem",
                border: "1px solid rgba(167,139,250,0.2)",
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
              }}
            >
              <span style={{ fontSize: "1.25rem" }}>💡</span>
              <span style={{ color: "#c4b5fd", fontSize: "0.875rem" }}>
                Factories process raw ingredients into higher-value products.
                Use them on the Farm page!
              </span>
            </div>
          </motion.div>
        )}

        {/* Tip */}
        <div
          style={{
            background: "rgba(69,26,3,0.55)",
            backdropFilter: "blur(12px)",
            borderRadius: "0.875rem",
            padding: "0.875rem 1rem",
            border: "1px solid rgba(251,191,36,0.2)",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <span style={{ fontSize: "1.25rem" }}>💡</span>
          <span style={{ color: "#fde68a", fontSize: "0.875rem" }}>
            {activeTab === "seeds" &&
              "Plant seeds on your farm and harvest them to earn coins!"}
            {activeTab === "houses" &&
              "Build a house first, then buy animals to live inside it."}
            {activeTab === "animals" &&
              "Feed animals using harvested crops, then collect their products!"}
            {activeTab === "machines" &&
              "Buy factories here, then run them on the Farm page to process goods."}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
