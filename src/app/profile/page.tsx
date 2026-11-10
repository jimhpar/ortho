"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { useRouter } from "next/navigation";
import {
  User,
  LogOut,
  Smartphone,
  ShieldCheck,
  Sun,
  Moon,
  Globe,
  Wallet,
  Check,
} from "lucide-react";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function ProfilePage() {
  const router = useRouter();
  const { theme, setTheme, language, setLanguage, t } = useLanguageTheme();

  const [user, setUser] = useState<any>(null);
  const [budget, setBudget] = useState<number>(50000);
  const [currency, setCurrency] = useState<string>("BDT");
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUser(d.user);
          setBudget(d.user.monthlyBudget || 50000);
          setCurrency(d.user.currency || "BDT");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  return (
    <AppLayout userRole={user?.role} userName={user?.name}>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center space-x-2">
            <User className="w-5 h-5 text-ortho-accent-emerald" />
            <span>{t("profile")}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-mono">
            {language === "bn" ? "অ্যাকাউন্ট বিবরণী, থিম, ভাষা ও বাজেট সেটিংস" : "Account details, theme, language & budget settings"}
          </p>
        </div>

        {/* User Info Card */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-sm flex items-center justify-between transition-colors">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-ortho-accent-emerald text-white dark:text-black font-black text-2xl flex items-center justify-center shadow-sm shadow-emerald-500/20">
              {user?.name ? user.name[0].toUpperCase() : "O"}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">{user?.name || "User"}</h3>
                {user?.role === "SUPERADMIN" && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center space-x-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Superadmin</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5">{user?.email}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-semibold flex items-center space-x-1.5 transition-colors border border-red-500/20"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t("logout")}</span>
          </button>
        </div>

        {/* Theme Settings (Light Mode Default, Switchable to Dark) */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-sm space-y-3 transition-colors">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center space-x-2">
            <Sun className="w-4 h-4 text-amber-500" />
            <span>{t("themeSettings")}</span>
          </h4>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`p-4 rounded-2xl border text-left flex items-start justify-between transition-all ${theme === "light"
                  ? "border-ortho-accent-emerald bg-emerald-500/5 ring-1 ring-ortho-accent-emerald"
                  : "border-ortho-border-light dark:border-ortho-border-dark hover:border-gray-400"
                }`}
            >
              <div>
                <Sun className="w-5 h-5 text-amber-500 mb-2" />
                <span className="font-semibold text-xs text-gray-900 dark:text-white block">
                  {t("lightMode")}
                </span>
                <span className="text-[10px] text-gray-500 block font-sans">
                  Crisp 60:30:10 minimal white canvas
                </span>
              </div>
              {theme === "light" && <Check className="w-4 h-4 text-ortho-accent-emerald stroke-[3]" />}
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`p-4 rounded-2xl border text-left flex items-start justify-between transition-all ${theme === "dark"
                  ? "border-ortho-accent-emerald bg-emerald-500/5 ring-1 ring-ortho-accent-emerald"
                  : "border-ortho-border-light dark:border-ortho-border-dark hover:border-gray-400"
                }`}
            >
              <div>
                <Moon className="w-5 h-5 text-cyan-400 mb-2" />
                <span className="font-semibold text-xs text-gray-900 dark:text-white block">
                  {t("darkMode")}
                </span>
                <span className="text-[10px] text-gray-500 block font-sans">
                  Deep obsidian black canvas
                </span>
              </div>
              {theme === "dark" && <Check className="w-4 h-4 text-ortho-accent-emerald stroke-[3]" />}
            </button>
          </div>
        </div>

        {/* Language Settings (English Default, Switchable to Bengali) */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-sm space-y-3 transition-colors">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center space-x-2">
            <Globe className="w-4 h-4 text-ortho-accent-emerald" />
            <span>{t("languageSettings")}</span>
          </h4>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`p-4 rounded-2xl border text-left flex items-start justify-between transition-all ${language === "en"
                  ? "border-ortho-accent-emerald bg-emerald-500/5 ring-1 ring-ortho-accent-emerald"
                  : "border-ortho-border-light dark:border-ortho-border-dark hover:border-gray-400"
                }`}
            >
              <div>
                <span className="text-sm font-bold text-gray-900 dark:text-white font-mono block mb-1">EN</span>
                <span className="font-semibold text-xs text-gray-900 dark:text-white block">
                  {t("english")}
                </span>
                <span className="text-[10px] text-gray-500 block font-sans">
                  Default global standard
                </span>
              </div>
              {language === "en" && <Check className="w-4 h-4 text-ortho-accent-emerald stroke-[3]" />}
            </button>

            <button
              type="button"
              onClick={() => setLanguage("bn")}
              className={`p-4 rounded-2xl border text-left flex items-start justify-between transition-all ${language === "bn"
                  ? "border-ortho-accent-emerald bg-emerald-500/5 ring-1 ring-ortho-accent-emerald"
                  : "border-ortho-border-light dark:border-ortho-border-dark hover:border-gray-400"
                }`}
            >
              <div>
                <span className="text-sm font-bold text-ortho-accent-emerald font-mono block mb-1">বাং</span>
                <span className="font-semibold text-xs text-gray-900 dark:text-white block">
                  {t("bengali")}
                </span>
                <span className="text-[10px] text-gray-500 block font-sans">
                  বাংলা ভাষা ইন্টারফেস
                </span>
              </div>
              {language === "bn" && <Check className="w-4 h-4 text-ortho-accent-emerald stroke-[3]" />}
            </button>
          </div>
        </div>

        {/* Homescreen Widget & Mobile App Feature Card */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-sm space-y-3 transition-colors">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-ortho-accent-orange/10 text-ortho-accent-orange flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">{t("homescreenWidget")}</h4>
              <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-mono">
                Android & iOS Mobile App and Widget Shortcuts
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark space-y-2 text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
            <p className="font-semibold text-gray-900 dark:text-white">
              {language === "bn" ? "কিভাবে মোবাইল হোমস্ক্রিনে অ্যাপ ও উইজেট স্থাপন করবেন:" : "How to install on Android & iOS homescreen:"}
            </p>
            <ol className="list-decimal list-inside space-y-1 text-gray-600 dark:text-gray-400">
              <li>{language === "bn" ? "ব্রাউজার মেন্যু (Share / 3-dots) ওপেন করুন।" : "Open your browser menu (Share or 3 dots)."}</li>
              <li>{language === "bn" ? "'Add to Home Screen' বা 'Install App' এ ট্যাপ করুন।" : "Tap 'Add to Home Screen' or 'Install App'."}</li>
              <li>{language === "bn" ? "হোমস্ক্রিন আইকনে লং-প্রেস করলে সাথে সাথে 'Quick Spend' ও 'Monthly History' শর্টকাট উইজেট চালু হবে।" : "Long-press the Ortho icon on your homescreen to launch 'Quick Spend' or 'Monthly History' shortcuts instantly."}</li>
            </ol>
          </div>
        </div>

        {/* Monthly Budget Target */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-sm space-y-4 transition-colors">
          <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center space-x-2">
            <Wallet className="w-4 h-4 text-ortho-accent-emerald" />
            <span>{t("monthlyBudget")}</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">{t("currency")}:</label>
              <input
                type="text"
                disabled
                value="৳ BDT (Bangladeshi Taka)"
                className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs text-gray-700 dark:text-gray-300 font-mono"
              />
            </div>

            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">{t("monthlyBudget")} (৳):</label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs text-gray-900 dark:text-white font-mono outline-none focus:border-ortho-accent-emerald"
              />
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
