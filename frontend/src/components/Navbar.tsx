"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartLineUp,
  List,
  Moon,
  SignOut,
  Sun,
  UserCircle,
  X,
} from "@phosphor-icons/react";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/components/AuthContext";

const APP_NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/ai-insights", label: "AI Insights" },
  { href: "/history", label: "History" },
  { href: "/settings", label: "Settings" },
  { href: "/about", label: "About" },
];

const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "How It Works" },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = user ? APP_NAV_LINKS : PUBLIC_NAV_LINKS;

  const handleToggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    toggleTheme();
    showToast(`${next.charAt(0).toUpperCase() + next.slice(1)} mode enabled.`, "info");
  };

  return (
    <nav className="sticky top-0 z-50 glass-nav border-b border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex-shrink-0 flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-all duration-300">
              <ChartLineUp size={20} className="text-white brand-logo-icon" />
            </div>
            <span className="font-mono font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              DataSight<span className="text-accent">.AI</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-2">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    active
                      ? "bg-dark-card/50 text-white border border-dark-border px-3 py-2 rounded-md text-sm font-medium"
                      : "text-slate-300 hover:text-white hover:bg-dark-card border border-transparent px-3 py-2 rounded-md text-sm font-medium"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 ml-4">
            <button
              onClick={handleToggleTheme}
              title="Toggle theme"
              className="w-9 h-9 rounded-lg border border-dark-border hover:border-primary bg-dark-card/50 flex items-center justify-center text-slate-300 hover:text-white"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <span
                  title={user.email || "Signed in"}
                  className="hidden lg:flex items-center gap-1.5 text-xs text-slate-300 bg-dark-card/50 border border-dark-border px-2.5 py-1.5 rounded-lg max-w-[180px] truncate"
                >
                  <UserCircle size={16} className="text-accent flex-shrink-0" />
                  <span className="truncate">{user.email}</span>
                </span>
                <button
                  onClick={signOut}
                  title="Sign out"
                  className="h-9 px-3 rounded-lg border border-dark-border hover:border-red-500/50 hover:bg-red-500/10 text-slate-300 hover:text-red-400 text-xs font-medium flex items-center gap-1.5"
                >
                  <SignOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-medium flex items-center on-solid-white shadow-sm"
              >
                Sign In
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={handleToggleTheme}
              title="Toggle theme"
              className="w-9 h-9 rounded-lg border border-dark-border bg-dark-card/50 flex items-center justify-center text-slate-300 hover:text-white"
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="text-slate-300 hover:text-white focus:outline-none p-1"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={24} /> : <List size={24} />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-dark-bg border-b border-dark-border pb-4 px-4 shadow-lg">
          <div className="flex flex-col space-y-2 mt-2">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={
                    active
                      ? "bg-dark-card/50 text-white px-3 py-2 rounded-md text-base font-medium"
                      : "text-slate-300 hover:text-white hover:bg-dark-card px-3 py-2 rounded-md text-base font-medium"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-dark-border mt-2">
              {user ? (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="w-full text-left px-3 py-2 rounded-md text-red-400 hover:bg-red-500/10 flex items-center gap-2 text-base font-medium"
                >
                  <SignOut size={18} /> Logout ({user.email})
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center px-3 py-2 rounded-md bg-primary text-white font-medium"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
