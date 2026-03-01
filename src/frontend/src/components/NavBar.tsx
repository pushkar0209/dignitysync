import { Button } from "@/components/ui/button";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/try", label: "Try It" },
  { href: "/glossary", label: "Glossary" },
  { href: "/impact", label: "Impact" },
  { href: "/dashboard", label: "Dashboard" },
];

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <header
      className="sticky top-0 z-50 border-b border-border/60 backdrop-blur-md"
      style={{ background: "oklch(0.22 0.1 264 / 0.96)" }}
    >
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src="/assets/generated/dignitysync-logo-transparent.dim_200x200.png"
                alt="DignitySync"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span
                className="font-display font-bold text-base leading-tight"
                style={{ color: "oklch(0.92 0.1 75)" }}
              >
                DignitySync
              </span>
              <span
                className="text-[10px] font-body tracking-widest uppercase"
                style={{ color: "oklch(0.65 0.08 264)" }}
              >
                Linguistic Dignity Engine
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive =
                currentPath === link.href ||
                (link.href !== "/" && currentPath.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`relative px-4 py-2 text-sm font-body font-medium transition-colors rounded-md ${
                    isActive
                      ? "text-ds-saffron"
                      : "text-white/70 hover:text-white"
                  }`}
                  style={isActive ? { color: "oklch(0.82 0.16 68)" } : {}}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                      style={{ background: "oklch(0.82 0.16 68)" }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/try">
              <Button
                size="sm"
                className="font-body text-sm font-semibold"
                style={{
                  background: "oklch(0.82 0.16 68)",
                  color: "oklch(0.18 0.06 40)",
                }}
              >
                Try the Prototype
              </Button>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden p-2 rounded-md text-white/80 hover:text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t overflow-hidden"
            style={{
              borderColor: "oklch(0.35 0.08 264)",
              background: "oklch(0.2 0.1 264)",
            }}
          >
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive =
                  currentPath === link.href ||
                  (link.href !== "/" && currentPath.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`px-4 py-3 text-sm font-body font-medium rounded-lg transition-colors ${
                      isActive
                        ? "text-ds-saffron"
                        : "text-white/70 hover:text-white hover:bg-white/10"
                    }`}
                    style={
                      isActive
                        ? {
                            color: "oklch(0.82 0.16 68)",
                            background: "oklch(0.28 0.12 264)",
                          }
                        : {}
                    }
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link to="/try" onClick={() => setMenuOpen(false)}>
                <Button
                  size="sm"
                  className="w-full mt-2 font-body font-semibold"
                  style={{
                    background: "oklch(0.82 0.16 68)",
                    color: "oklch(0.18 0.06 40)",
                  }}
                >
                  Try the Prototype
                </Button>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
