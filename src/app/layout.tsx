import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FarmLife - A Relaxing Farming Game",
  description: "Plant, grow, and harvest your own virtual farm",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
