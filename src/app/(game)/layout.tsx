import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-20 h-80 w-80 rounded-full bg-[color:var(--grass-green)]/14 blur-3xl" />
        <div className="absolute right-0 top-10 h-72 w-72 rounded-full bg-[color:var(--sky-blue)]/12 blur-3xl" />
      </div>
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}
