"use client";

import React, { useState } from "react";
import Link from "next/link";
import LeftSidebar from "./LeftSidebar";
import FloatingBottomNav from "./FloatingBottomNav";
import TkMeter from "./TkMeter";
import { Menu, Plus, ShieldCheck, Sun, Moon, Globe, User } from "lucide-react";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

interface AppLayoutProps {
  children: React.ReactNode;
  userRole?: string;
  userName?: string;
}

export default function AppLayout({ children, userRole, userName }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSpendOpen, setQuickSpendOpen] = useState(false);
  const [quickSpendDate, setQuickSpendDate] = useState<string | undefined>(undefined);
  const { theme, toggleTheme, language, toggleLanguage, t } = useLanguageTheme();

  return (
    <div className="min-h-screen bg-ortho-bg-light dark:bg-ortho-bg-dark text-gray-900 dark:text-gray-100 flex flex-col font-sans transition-colors selection:bg-ortho-accent-emerald selection:text-white">
      {/* Left Sidebar */}
      <LeftSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenQuickSpend={() => {
          setQuickSpendDate(undefined);
          setQuickSpendOpen(true);
        }}
      />

      {/* Main Container Area */}
      <div className="lg:pl-72 md:lg:pl-80 flex-1 flex flex-col min-h-screen pb-20 lg:pb-8">
        {/* Top Minimalist Header */}
        <header className="sticky top-0 z-30 h-16 sm:h-20 bg-white/90 dark:bg-ortho-surface-dark/90 backdrop-blur-md border-b border-ortho-border-light dark:border-ortho-border-dark px-4 sm:px-8 flex items-center justify-between transition-colors shadow-sm">
          {/* Left: Mobile hamburger & Welcome */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 lg:hidden focus:outline-none"
              aria-label="Open Sidebar Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              <span className="text-sm sm:text-base font-bold tracking-tight text-gray-900 dark:text-white">
                {userName ? `${t("welcome")}, ${userName}` : "Ortho • অর্থ"}
              </span>
              {userRole === "SUPERADMIN" && (
                <span className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-mono flex items-center space-x-1 font-semibold">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Admin</span>
                </span>
              )}
            </div>
          </div>

          {/* Right Header Controls: Larger Instant Spend, Profile, Theme, Language */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* 1. LARGER, HIGHLY VISIBLE INSTANT SPEND BUTTON (Top Right as requested) */}
            <button
              onClick={() => {
                setQuickSpendDate(undefined);
                setQuickSpendOpen(true);
              }}
              className="px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold bg-ortho-accent-emerald hover:bg-emerald-600 text-white dark:text-black rounded-2xl shadow-md shadow-emerald-500/25 hover:shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center space-x-2"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
              <span>{t("instantSpend")}</span>
            </button>

            {/* 2. THEME TOGGLE */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 sm:p-2.5 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 transition-colors"
              title="Toggle Theme"
            >
              {theme === "light" ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-cyan-400" />}
            </button>

            {/* 3. LANGUAGE TOGGLE */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-xs font-mono font-bold text-gray-700 dark:text-gray-300 transition-colors flex items-center space-x-1"
              title="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-ortho-accent-emerald" />
              <span>{language === "en" ? "EN" : "বাং"}</span>
            </button>

            {/* 4. PROFILE SECTION IN TOP RIGHT FOR WEB VIEW (User Requirement!) */}
            <Link
              href="/profile"
              className="flex items-center space-x-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors group border border-transparent hover:border-ortho-border-light dark:hover:border-ortho-border-dark"
              title="My Profile & Settings"
            >
              <div className="w-8 h-8 rounded-xl bg-ortho-accent-emerald/20 text-ortho-accent-emerald font-bold flex items-center justify-center text-xs group-hover:scale-105 transition-transform">
                {userName ? userName[0].toUpperCase() : <User className="w-4 h-4" />}
              </div>
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 hidden md:inline max-w-[120px] truncate">
                {userName || "Profile"}
              </span>
            </Link>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating Bottom Nav (Mobile Only — hidden on desktop) */}
      <FloatingBottomNav
        onOpenQuickSpend={() => {
          setQuickSpendDate(undefined);
          setQuickSpendOpen(true);
        }}
      />

      {/* Global Quick Spend TkMeter Modal */}
      {quickSpendOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-200">
            <TkMeter
              isModal={true}
              initialDate={quickSpendDate}
              onClose={() => setQuickSpendOpen(false)}
              onSpendSuccess={() => {
                setQuickSpendOpen(false);
                window.dispatchEvent(new Event("ortho_transaction_updated"));
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
