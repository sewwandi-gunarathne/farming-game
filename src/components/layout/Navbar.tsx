"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { href: "/farm", label: "Farm", emoji: "🌾" },
    { href: "/inventory", label: "Inventory", emoji: "📦" },
    { href: "/shop", label: "Shop", emoji: "🛒" },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: scrolled
          ? "rgba(12, 22, 12, 0.97)"
          : "linear-gradient(to bottom, rgba(12,22,12,0.92), transparent)",
        backdropFilter: "blur(20px)",
        borderBottom: scrolled ? "1px solid rgba(74,222,128,0.2)" : "none",
        transition: "all 0.3s ease",
      }}
    >
      <div style={{ padding: "0.7rem 1.5rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <Link href="/farm" style={{ textDecoration: "none" }}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              style={{
                fontSize: "1.2rem",
                fontWeight: "900",
                letterSpacing: "-0.02em",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              <motion.span
                animate={{ rotate: [0, 12, -12, 0] }}
                transition={{ repeat: Infinity, duration: 3 }}
              >
                🌿
              </motion.span>
              <span
                style={{
                  background: "linear-gradient(135deg, #4ade80, #86efac)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                FarmLife
              </span>
            </motion.div>
          </Link>

          {/* Nav buttons */}
          <div style={{ display: "flex", gap: "0.4rem" }}>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{ textDecoration: "none" }}
                >
                  <motion.div
                    whileHover={{ scale: 1.06, y: -1 }}
                    whileTap={{ scale: 0.94 }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      padding: "0.4rem 1rem",
                      borderRadius: "9999px",
                      fontSize: "0.8rem",
                      fontWeight: "700",
                      cursor: "pointer",
                      background: isActive
                        ? "linear-gradient(135deg, #16a34a, #15803d)"
                        : "rgba(74,222,128,0.12)",
                      border: isActive
                        ? "1px solid rgba(74,222,128,0.6)"
                        : "1px solid rgba(74,222,128,0.2)",
                      color: isActive ? "#f0fdf4" : "#86efac",
                      boxShadow: isActive
                        ? "0 0 16px rgba(74,222,128,0.3)"
                        : "none",
                      transition: "all 0.2s",
                    }}
                  >
                    <span style={{ fontSize: "1rem" }}>{item.emoji}</span>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        style={{
                          width: "5px",
                          height: "5px",
                          borderRadius: "50%",
                          background: "#4ade80",
                          boxShadow: "0 0 6px #4ade80",
                          display: "inline-block",
                        }}
                      />
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
