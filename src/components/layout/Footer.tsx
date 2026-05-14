"use client";

import { motion } from "framer-motion";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: "rgba(10, 18, 10, 0.95)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(74, 222, 128, 0.15)",
        padding: "0.55rem 1rem",
        textAlign: "center",
        zIndex: 30,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "1rem",
          alignItems: "center",
        }}
      >
        <span
          style={{
            color: "rgba(167,243,208,0.6)",
            fontSize: "0.75rem",
            fontWeight: "600",
          }}
        >
          🌱 Plant. Grow. Harvest.
        </span>
        <span style={{ color: "rgba(74,222,128,0.25)" }}>|</span>
        <span
          style={{
            color: "rgba(167,243,208,0.6)",
            fontSize: "0.75rem",
            fontWeight: "600",
          }}
        >
          💚 Made with love for farmers
        </span>
      </div>
    </motion.footer>
  );
}
