"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  Receipt,
  Calendar as CalendarIcon,
  TrendingUp,
  Tag,
  Briefcase,
  Layers,
  X,
  Globe,
  Sun,
  Moon,
} from "lucide-react";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

interface LeftSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQuickSpend?: () => void;
  onSelectDateForSpend?: (dateStr: string) => void;
}

export default function LeftSidebar({
  isOpen,
  onClose,
}: LeftSidebarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme, language, toggleLanguage, t } = useLanguageTheme();

  const mainNavItems = [
    { label: t("dashboard"), href: "/dashboard", icon: LayoutDashboard },
    { label: t("analytics"), href: "/analytics", icon: BarChart3 },
    { label: t("history"), href: "/history", icon: Receipt },
    { label: t("bankOffers"), href: "/invest", icon: Layers },
  ];

  const financialToolItems = [
    { label: t("calendar"), href: "/calendar", icon: CalendarIcon },
    { label: t("stocks"), href: "/stocks", icon: TrendingUp },
    { label: t("categories"), href: "/categories", icon: Tag },
    { label: t("sources"), href: "/sources", icon: Briefcase },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Main Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 md:w-80 bg-white dark:bg-ortho-surface-dark border-r border-ortho-border-light dark:border-ortho-border-dark flex flex-col transition-transform duration-300 ease-in-out shadow-xl lg:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 sm:p-5 border-b border-ortho-border-light dark:border-ortho-border-dark flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center space-x-2.5 group">
            <div className="w-9 h-9 rounded-2xl bg-ortho-accent-emerald flex items-center justify-center font-black text-white dark:text-black text-lg shadow-sm shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              অ
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-base font-bold tracking-tight text-gray-900 dark:text-white">
                  Ortho
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-ortho-accent-emerald font-semibold">
                  অর্থ
                </span>
              </div>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                {t("personalFinanceHub")}
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-gray-400 hover:text-gray-900 dark:hover:text-white lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Navigation & Tools Vertical List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-6">
          {/* SECTION 1: MAIN NAVIGATION */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 dark:text-gray-500 px-3 block mb-1 font-semibold">
              Overview
            </span>

            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-ortho-accent-emerald text-white dark:text-black shadow-sm shadow-emerald-500/20"
                      : "text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* SECTION 2: FINANCIAL TOOLS (CLICKING RENDERS DIRECTLY ON MAIN SCREEN AS REQUESTED!) */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 dark:text-gray-500 px-3 block mb-1 font-semibold">
              Financial Tools
            </span>

            {financialToolItems.map((tool) => {
              const Icon = tool.icon;
              const isActive = pathname === tool.href;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  onClick={onClose}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-ortho-accent-emerald text-white dark:text-black shadow-sm shadow-emerald-500/20"
                      : "text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tool.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer: Theme & Language Switchers */}
        <div className="p-3.5 border-t border-ortho-border-light dark:border-ortho-border-dark bg-black/5 dark:bg-black/20 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 transition-colors font-mono font-medium"
            title="Toggle Light/Dark Theme"
          >
            {theme === "light" ? (
              <>
                <Sun className="w-4 h-4 text-amber-500" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-cyan-400" />
                <span>Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 transition-colors font-mono font-bold"
            title="Toggle English / বাংলা"
          >
            <Globe className="w-4 h-4 text-ortho-accent-emerald" />
            <span>{language === "en" ? "EN" : "বাংলা"}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
