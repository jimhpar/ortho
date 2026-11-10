"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ArrowRight,
  Lock,
  Mail,
  User as UserIcon,
  Sun,
  Moon,
  Globe,
} from "lucide-react";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function AuthPage() {
  const router = useRouter();
  const { theme, toggleTheme, language, toggleLanguage } = useLanguageTheme();

  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [currency, setCurrency] = useState<string>("BDT");
  const [monthlyBudget, setMonthlyBudget] = useState<string>("50000");

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    submitAuth(demoEmail, demoPass, true);
  };

  const submitAuth = async (
    targetEmail?: string,
    targetPass?: string,
    forceLogin?: boolean
  ) => {
    setErrorMsg("");
    setLoading(true);

    const activeEmail = targetEmail || email;
    const activePass = targetPass || password;
    const activeIsLogin = forceLogin !== undefined ? forceLogin : isLogin;

    try {
      if (activeIsLogin) {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: activeEmail, password: activePass }),
        });
        const data = await res.json();

        if (res.ok && data.success) {
          router.push(data.redirectUrl || "/dashboard");
        } else {
          setErrorMsg(data.error || "Login failed");
        }
      } else {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email: activeEmail,
            password: activePass,
            currency,
            monthlyBudget: Number(monthlyBudget),
          }),
        });
        const data = await res.json();

        if (res.ok && data.success) {
          router.push("/dashboard");
        } else {
          setErrorMsg(data.error || "Registration failed");
        }
      }
    } catch (e) {
      console.error(e);
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitAuth();
  };

  return (
    <div className="min-h-screen bg-ortho-bg-light dark:bg-ortho-bg-dark text-gray-900 dark:text-gray-100 flex flex-col items-center justify-center p-4 selection:bg-ortho-accent-emerald selection:text-white transition-colors">
      {/* Top Controls: Theme & Language */}
      <div className="fixed top-4 right-4 flex items-center space-x-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark text-gray-600 dark:text-gray-300 shadow-sm hover:scale-105 transition-transform"
          title="Toggle Theme"
        >
          {theme === "light" ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-cyan-400" />}
        </button>

        <button
          type="button"
          onClick={toggleLanguage}
          className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark text-xs font-mono font-semibold text-gray-700 dark:text-gray-300 shadow-sm flex items-center space-x-1"
        >
          <Globe className="w-3.5 h-3.5 text-ortho-accent-emerald" />
          <span>{language === "en" ? "EN" : "বাং"}</span>
        </button>
      </div>

      {/* Brand Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-ortho-accent-emerald text-white dark:text-black font-black text-3xl shadow-lg shadow-emerald-500/20 mb-3">
          অ
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center justify-center space-x-2 text-gray-900 dark:text-white">
          <span>Ortho</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-ortho-accent-emerald border border-ortho-border-light dark:border-white/10">
            অর্থ
          </span>
        </h1>
        <p className="text-xs text-gray-500 dark:text-ortho-muted-dark mt-1 font-mono">
          {language === "bn"
            ? "সহজ ও আধুনিক ব্যক্তিগত অর্থ ব্যবস্থাপনা"
            : "Minimalist Personal Finance • Clean 60:30:10 Design"}
        </p>
      </div>

      {/* Main Auth Card */}
      <div className="w-full max-w-md bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 sm:p-8 shadow-xl transition-colors relative overflow-hidden">
        {/* Switcher Tab */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-black/5 dark:bg-black/40 rounded-2xl border border-ortho-border-light dark:border-ortho-border-dark mb-6">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setErrorMsg("");
            }}
            className={`py-2 text-xs font-semibold rounded-xl transition-all ${
              isLogin
                ? "bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-sm font-bold"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {language === "bn" ? "সাইন-ইন (Sign In)" : "Sign In"}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setErrorMsg("");
            }}
            className={`py-2 text-xs font-semibold rounded-xl transition-all ${
              !isLogin
                ? "bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-sm font-bold"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {language === "bn" ? "নতুন অ্যাকাউন্ট (Sign Up)" : "Sign Up"}
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs text-center font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div>
                  <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                    {language === "bn" ? "আপনার নাম" : "Full Name"}
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tanvir Ahmed"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs outline-none focus:border-ortho-accent-emerald transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                      {language === "bn" ? "মুদ্রা" : "Currency"}
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full px-3 py-2.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs outline-none focus:border-ortho-accent-emerald"
                    >
                      <option value="BDT">৳ BDT (Taka)</option>
                      <option value="USD">$ USD</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
                      {language === "bn" ? "মাসিক বাজেট" : "Monthly Budget"}
                    </label>
                    <input
                      type="number"
                      placeholder="50000"
                      value={monthlyBudget}
                      onChange={(e) => setMonthlyBudget(e.target.value)}
                      className="w-full px-3 py-2.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs font-mono outline-none focus:border-ortho-accent-emerald"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              {language === "bn" ? "ইমেইল এড্রেস" : "Email Address"}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs font-mono outline-none focus:border-ortho-accent-emerald transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              {language === "bn" ? "পাসওয়ার্ড" : "Password"}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs font-mono outline-none focus:border-ortho-accent-emerald transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl font-semibold text-xs bg-ortho-accent-emerald text-white dark:text-black shadow-lg shadow-emerald-500/20 hover:opacity-90 flex items-center justify-center space-x-2 transition-all active:scale-[0.99] mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>
                  {isLogin
                    ? (language === "bn" ? "সাইন-ইন করুন (অটো ডিটেক্ট রোল)" : "Sign In (Auto Detect Role)")
                    : (language === "bn" ? "সাইন-আপ ও অটো সাইন-ইন" : "Sign Up & Auto Sign-In")}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Demo Fast Access Buttons for testing */}
        <div className="mt-6 pt-5 border-t border-ortho-border-light dark:border-ortho-border-dark">
          <p className="text-[11px] text-gray-500 text-center mb-3 font-mono">
            {language === "bn" ? "টেস্টিংয়ের জন্য ওয়ান-ক্লিক লগইন:" : "One-Click Fast Demo Login:"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin("user@ortho.app", "user123")}
              className="py-2 px-3 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-ortho-border-light dark:border-ortho-border-dark text-[11px] text-gray-700 dark:text-gray-300 flex flex-col items-center justify-center transition-colors"
            >
              <span className="font-semibold text-gray-900 dark:text-white">Regular User</span>
              <span className="text-[9px] text-gray-400 font-mono">user@ortho.app</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin("admin@ortho.app", "admin123")}
              className="py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] text-amber-600 dark:text-amber-300 flex flex-col items-center justify-center transition-colors"
            >
              <span className="font-semibold flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3 text-amber-500" />
                <span>Superadmin</span>
              </span>
              <span className="text-[9px] text-amber-500/80 font-mono">admin@ortho.app</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
