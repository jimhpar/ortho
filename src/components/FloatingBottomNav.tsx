"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, Plus, Receipt, User } from "lucide-react";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

interface FloatingBottomNavProps {
  onOpenQuickSpend: () => void;
}

export default function FloatingBottomNav({ onOpenQuickSpend }: FloatingBottomNavProps) {
  const pathname = usePathname();
  const { t } = useLanguageTheme();

  const navItems = [
    { label: t("dashboard"), href: "/dashboard", icon: LayoutDashboard },
    { label: t("analytics"), href: "/analytics", icon: BarChart3 },
    { label: t("spend"), isCenter: true, action: onOpenQuickSpend, icon: Plus },
    { label: t("history"), href: "/history", icon: Receipt },
    { label: t("profile"), href: "/profile", icon: User },
  ];

  return (
    // Only visible on mobile devices (< lg screen). Hidden on desktop as required!
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-auto px-2 lg:hidden">
      <div className="glass-dock rounded-full px-3 py-2 flex items-center space-x-1 sm:space-x-3 shadow-2xl bg-white/90 dark:bg-black/80 backdrop-blur-md border border-ortho-border-light dark:border-ortho-border-dark">
        {navItems.map((item, idx) => {
          const Icon = item.icon;

          if (item.isCenter) {
            return (
              <button
                key={idx}
                type="button"
                onClick={item.action}
                aria-label="Quick Spend Meter"
                className="relative -top-2 flex items-center justify-center w-12 h-12 rounded-full bg-ortho-accent-emerald text-white dark:text-black shadow-lg shadow-emerald-500/30 active:scale-95 transition-all focus:outline-none"
              >
                <Plus className="w-6 h-6 stroke-[2.5]" />
              </button>
            );
          }

          const isActive = pathname === item.href;

          return (
            <Link
              key={idx}
              href={item.href!}
              className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-full transition-all text-xs font-medium ${
                isActive
                  ? "bg-black/10 dark:bg-white/10 text-gray-900 dark:text-white font-semibold"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${
                  isActive ? "text-ortho-accent-emerald" : "text-current"
                }`}
              />
              <span className="text-[10px] hidden xs:inline tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
