"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const features = [
  {
    emoji: "🌱",
    title: "Plant Seeds",
    desc: "Choose from a variety of crops and watch them grow in real time",
    bg: "rgba(74,222,128,0.07)",
    border: "rgba(74,222,128,0.18)",
    hoverBg: "rgba(74,222,128,0.13)",
  },
  {
    emoji: "🌾",
    title: "Harvest Crops",
    desc: "Harvest at the perfect moment for maximum coins",
    bg: "rgba(251,191,36,0.07)",
    border: "rgba(251,191,36,0.18)",
    hoverBg: "rgba(251,191,36,0.13)",
  },
  {
    emoji: "🐾",
    title: "Raise Animals",
    desc: "Build houses, feed animals and collect eggs, milk and wool",
    bg: "rgba(251,146,60,0.07)",
    border: "rgba(251,146,60,0.18)",
    hoverBg: "rgba(251,146,60,0.13)",
  },
  {
    emoji: "🏭",
    title: "Run Factories",
    desc: "Process raw goods into premium products to sell for more coins",
    bg: "rgba(167,139,250,0.07)",
    border: "rgba(167,139,250,0.18)",
    hoverBg: "rgba(167,139,250,0.13)",
  },
  {
    emoji: "🛒",
    title: "Visit the Shop",
    desc: "Buy seeds, build houses and unlock new machines",
    bg: "rgba(96,165,250,0.07)",
    border: "rgba(96,165,250,0.18)",
    hoverBg: "rgba(96,165,250,0.13)",
  },
  {
    emoji: "👥",
    title: "Serve Visitors",
    desc: "Satisfy farm visitors for bonus coins and reputation rewards",
    bg: "rgba(34,211,238,0.07)",
    border: "rgba(34,211,238,0.18)",
    hoverBg: "rgba(34,211,238,0.13)",
  },
  {
    emoji: "🌟",
    title: "Complete Quests",
    desc: "Chase daily quests to earn bonus coins and grow your reputation",
    bg: "rgba(251,191,36,0.07)",
    border: "rgba(251,191,36,0.18)",
    hoverBg: "rgba(251,191,36,0.13)",
  },
  {
    emoji: "🌤️",
    title: "Weather System",
    desc: "Dynamic weather affects crop growth — plan your planting wisely",
    bg: "rgba(147,197,253,0.07)",
    border: "rgba(147,197,253,0.18)",
    hoverBg: "rgba(147,197,253,0.13)",
  },
];

const stats = [
  { emoji: "🌾", label: "Crop Types", value: "4" },
  { emoji: "🐾", label: "Animals", value: "3" },
  { emoji: "🏭", label: "Factories", value: "4" },
  { emoji: "⚡", label: "Real-time", value: "Growth" },
];

export default function HomePage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background:
          "linear-gradient(160deg, #0d1a0d 0%, #0a0f0a 40%, #0f0a18 100%)",
      }}
    >
      {/* Ambient glow blobs */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          overflow: "hidden",
          zIndex: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-10%",
            left: "-5%",
            width: "50%",
            height: "50%",
            background:
              "radial-gradient(ellipse, rgba(22,101,52,0.15) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-10%",
            right: "-5%",
            width: "45%",
            height: "45%",
            background:
              "radial-gradient(ellipse, rgba(88,28,135,0.12) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "40%",
            right: "20%",
            width: "30%",
            height: "30%",
            background:
              "radial-gradient(ellipse, rgba(251,191,36,0.05) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* ── HERO ── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingTop: "7rem",
            paddingBottom: "4rem",
            paddingLeft: "1.5rem",
            paddingRight: "1.5rem",
            textAlign: "center",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            style={{ maxWidth: "720px", width: "100%" }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "rgba(74,222,128,0.08)",
                border: "1px solid rgba(74,222,128,0.2)",
                borderRadius: "9999px",
                padding: "0.35rem 1rem",
                marginBottom: "1.5rem",
              }}
            >
              <span style={{ fontSize: "0.8rem" }}>🌱</span>
              <span
                style={{
                  color: "#4ade80",
                  fontSize: "0.75rem",
                  fontWeight: "700",
                  letterSpacing: "0.08em",
                }}
              >
                RELAXING FARM SIMULATION
              </span>
            </motion.div>

            {/* Title */}
            <motion.h1
              style={{
                fontSize: "clamp(3rem, 8vw, 5.5rem)",
                fontWeight: "900",
                lineHeight: 1.05,
                marginBottom: "1.25rem",
                letterSpacing: "-0.03em",
              }}
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ repeat: Infinity, duration: 4 }}
            >
              <span
                style={{
                  background: "linear-gradient(135deg, #f0fdf4, #86efac)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                🌾 FarmLife
              </span>
            </motion.h1>

            <p
              style={{
                fontSize: "1.2rem",
                color: "#86efac",
                marginBottom: "0.75rem",
                fontWeight: "500",
              }}
            >
              Build, grow, and harvest your dream farm
            </p>
            <p
              style={{
                fontSize: "0.95rem",
                color: "rgba(134,239,172,0.5)",
                marginBottom: "2.5rem",
                maxWidth: "480px",
                margin: "0 auto 2.5rem",
                lineHeight: 1.7,
              }}
            >
              A real-time farming game with crops, animals, factories, visitors,
              quests and dynamic weather.
            </p>

            {/* CTA */}
            <Link href="/farm" style={{ display: "inline-block" }}>
              <motion.button
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 0 40px rgba(74,222,128,0.35)",
                }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: "0.875rem 2.5rem",
                  borderRadius: "9999px",
                  background: "linear-gradient(135deg, #16a34a, #15803d)",
                  border: "1px solid rgba(74,222,128,0.4)",
                  color: "#f0fdf4",
                  fontSize: "1rem",
                  fontWeight: "800",
                  cursor: "pointer",
                  boxShadow:
                    "0 0 24px rgba(74,222,128,0.2), 0 8px 24px rgba(0,0,0,0.4)",
                  letterSpacing: "0.02em",
                }}
              >
                🌾 Begin Your Farm →
              </motion.button>
            </Link>

            {/* Floating emojis */}
            <div
              style={{
                marginTop: "3rem",
                display: "flex",
                gap: "1.5rem",
                justifyContent: "center",
                opacity: 0.35,
              }}
            >
              {["🌱", "🌿", "🌾", "🍃", "🌻", "🥕", "🍅"].map((item, i) => (
                <motion.span
                  key={i}
                  style={{ fontSize: "1.75rem" }}
                  animate={{ y: [0, -8, 0], rotate: [0, 8, -8, 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.5 + i * 0.2,
                    delay: i * 0.25,
                  }}
                >
                  {item}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── STATS BAR ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 0,
            maxWidth: "640px",
            margin: "0 auto 5rem",
            padding: "0 1.5rem",
          }}
        >
          {stats.map((s, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "1.25rem 0.5rem",
                background: "rgba(15, 30, 15, 0.6)",
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(74,222,128,0.1)",
                borderRadius:
                  i === 0 ? "1rem 0 0 1rem" : i === 3 ? "0 1rem 1rem 0" : "0",
                borderLeft: i > 0 ? "none" : "1px solid rgba(74,222,128,0.1)",
              }}
            >
              <span style={{ fontSize: "1.5rem", marginBottom: "0.35rem" }}>
                {s.emoji}
              </span>
              <span
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "900",
                  color: "#4ade80",
                  lineHeight: 1,
                }}
              >
                {s.value}
              </span>
              <span
                style={{
                  fontSize: "0.65rem",
                  color: "rgba(134,239,172,0.45)",
                  marginTop: "0.2rem",
                  fontWeight: "600",
                  letterSpacing: "0.06em",
                }}
              >
                {s.label.toUpperCase()}
              </span>
            </div>
          ))}
        </motion.div>

        {/* ── FEATURES ── */}
        <div
          style={{
            maxWidth: "960px",
            margin: "0 auto",
            padding: "0 1.5rem 5rem",
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            style={{ textAlign: "center", marginBottom: "2.5rem" }}
          >
            <h2
              style={{
                fontSize: "2rem",
                fontWeight: "800",
                color: "#f0fdf4",
                letterSpacing: "-0.02em",
                marginBottom: "0.5rem",
              }}
            >
              🌟 What You Can Do
            </h2>
            <p style={{ color: "rgba(134,239,172,0.45)", fontSize: "0.9rem" }}>
              Everything you need for the perfect farm life
            </p>
          </motion.div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "0.875rem",
            }}
          >
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i + 0.5 }}
                whileHover={{ scale: 1.04, y: -4 }}
                style={{
                  background: f.bg,
                  border: `1px solid ${f.border}`,
                  borderRadius: "1rem",
                  padding: "1.25rem",
                  textAlign: "center",
                  backdropFilter: "blur(8px)",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = f.hoverBg;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = f.bg;
                }}
              >
                <div style={{ fontSize: "2rem", marginBottom: "0.6rem" }}>
                  {f.emoji}
                </div>
                <div
                  style={{
                    color: "#f0fdf4",
                    fontWeight: "700",
                    fontSize: "0.82rem",
                    marginBottom: "0.35rem",
                  }}
                >
                  {f.title}
                </div>
                <div
                  style={{
                    color: "rgba(134,239,172,0.5)",
                    fontSize: "0.72rem",
                    lineHeight: "1.5",
                  }}
                >
                  {f.desc}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── HOW TO PLAY ── */}
        <div
          style={{
            maxWidth: "860px",
            margin: "0 auto",
            padding: "0 1.5rem 8rem",
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            style={{ textAlign: "center", marginBottom: "2.5rem" }}
          >
            <h2
              style={{
                fontSize: "2rem",
                fontWeight: "800",
                color: "#f0fdf4",
                letterSpacing: "-0.02em",
                marginBottom: "0.5rem",
              }}
            >
              🎮 How to Play
            </h2>
            <p style={{ color: "rgba(134,239,172,0.45)", fontSize: "0.9rem" }}>
              Simple to learn, satisfying to master
            </p>
          </motion.div>

          <div style={{ position: "relative" }}>
            {/* Connector line */}
            <div
              style={{
                position: "absolute",
                top: "2.25rem",
                left: "12.5%",
                right: "12.5%",
                height: "1px",
                background:
                  "linear-gradient(90deg, transparent, rgba(74,222,128,0.3), rgba(251,191,36,0.3), transparent)",
                zIndex: 0,
              }}
            />

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "1rem",
                position: "relative",
                zIndex: 1,
              }}
            >
              {[
                {
                  step: "1",
                  emoji: "🏡",
                  text: "Start with empty farm plots",
                  bg: "rgba(74,222,128,0.07)",
                  border: "rgba(74,222,128,0.2)",
                  num: "#4ade80",
                },
                {
                  step: "2",
                  emoji: "🌱",
                  text: "Plant seeds from your inventory",
                  bg: "rgba(74,222,128,0.07)",
                  border: "rgba(74,222,128,0.2)",
                  num: "#4ade80",
                },
                {
                  step: "3",
                  emoji: "⏳",
                  text: "Wait for your crops to grow",
                  bg: "rgba(251,191,36,0.07)",
                  border: "rgba(251,191,36,0.2)",
                  num: "#fbbf24",
                },
                {
                  step: "4",
                  emoji: "💰",
                  text: "Harvest and earn coins!",
                  bg: "rgba(251,191,36,0.07)",
                  border: "rgba(251,191,36,0.2)",
                  num: "#fbbf24",
                },
              ].map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 * i + 0.8 }}
                  whileHover={{ scale: 1.04, y: -4 }}
                  style={{
                    background: s.bg,
                    border: `1px solid ${s.border}`,
                    borderRadius: "1rem",
                    padding: "1.5rem 0.875rem",
                    textAlign: "center",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <div
                    style={{
                      width: "2rem",
                      height: "2rem",
                      borderRadius: "50%",
                      background: s.num,
                      color: "#0a0f0a",
                      fontWeight: "900",
                      fontSize: "0.9rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 0.875rem",
                      boxShadow: `0 0 12px ${s.num}55`,
                    }}
                  >
                    {s.step}
                  </div>
                  <div style={{ fontSize: "2.25rem", marginBottom: "0.6rem" }}>
                    {s.emoji}
                  </div>
                  <div
                    style={{
                      color: "rgba(134,239,172,0.7)",
                      fontSize: "0.78rem",
                      fontWeight: "600",
                      lineHeight: 1.5,
                    }}
                  >
                    {s.text}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            style={{ textAlign: "center", marginTop: "3rem" }}
          >
            <p
              style={{
                color: "rgba(134,239,172,0.4)",
                fontSize: "0.85rem",
                marginBottom: "1.25rem",
              }}
            >
              Ready to start your farming journey? 🍅🌸🥕🍃
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
