"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import TkMeter from "@/components/TkMeter";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Layers,
  ChevronRight,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { Transaction, AIInsightResponse, Category } from "@/lib/types";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function DashboardPage() {
  const { t, language } = useLanguageTheme();
  const [user, setUser] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // AI Insights State
  const [aiInsight, setAiInsight] = useState<AIInsightResponse | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const userRes = await fetch("/api/auth/me");
      if (userRes.ok) {
        const uData = await userRes.json();
        setUser(uData.user);
      }

      const currentMonth = new Date().toISOString().slice(0, 7);
      const txRes = await fetch(`/api/transactions?month=${currentMonth}`);
      if (txRes.ok) {
        const tData = await txRes.json();
        setTransactions(tData.transactions || []);
      }

      const catRes = await fetch("/api/categories");
      if (catRes.ok) {
        const cData = await catRes.json();
        setCategories(cData.categories || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadAiInsights = async () => {
    try {
      setLoadingAi(true);
      const res = await fetch("/api/ai-insights", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setAiInsight(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    loadData();
    loadAiInsights();

    const handleTxUpdate = () => loadData();
    window.addEventListener("ortho_transaction_updated", handleTxUpdate);
    return () => window.removeEventListener("ortho_transaction_updated", handleTxUpdate);
  }, []);

  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalInvestment = transactions
    .filter((t) => t.type === "INVESTMENT")
    .reduce((sum, t) => sum + t.amount, 0);

  const budget = user?.monthlyBudget || 50000;
  const remainingBudget = Math.max(0, budget - totalExpense);
  const budgetUsagePercent = Math.min(100, Math.round((totalExpense / budget) * 100));

  const todayStr = new Date().toISOString().split("T")[0];
  const todayExpense = transactions
    .filter((t) => t.type === "EXPENSE" && t.date === todayStr)
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <AppLayout userRole={user?.role} userName={user?.name}>
      <div className="space-y-6">
        {/* 1. INSTANT EXPENSE ENTRY (TK RIBBON METER) AT THE VERY TOP (User Requirement!) */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-4 sm:p-6 shadow-sm transition-colors">
          <div className="mb-3 text-center">
            <h2 className="text-base font-bold text-gray-900 dark:text-white tracking-tight">
              {t("instantSpendTitle")}
            </h2>
            <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-sans">
              {t("instantSpendSubtitle")}
            </p>
          </div>

          <TkMeter
            categories={categories}
            onSpendSuccess={() => loadData()}
          />
        </div>

        {/* 2. OVERVIEW SUMMARY CARDS MOVED BELOW THE INSTANT SPEND (User Requirement!) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Today's Spent */}
          <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-2xl p-4 shadow-sm transition-colors">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-ortho-muted-dark font-medium mb-1">
              <span>{t("todaySpend")}</span>
              <Calendar className="w-3.5 h-3.5 text-ortho-accent-orange" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-sm font-mono text-ortho-accent-orange font-bold">৳</span>
              <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">
                {todayExpense.toLocaleString("en-US")}
              </span>
            </div>
            <p className="text-[10px] text-gray-400 font-mono mt-1">
              {new Date().toLocaleDateString(language === "bn" ? "bn-BD" : "en-US", {
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>

          {/* Card 2: Remaining Budget */}
          <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-2xl p-4 shadow-sm transition-colors">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-ortho-muted-dark font-medium mb-1">
              <span>{t("remainingBudget")} ({100 - budgetUsagePercent}%)</span>
              <Wallet className="w-3.5 h-3.5 text-ortho-accent-emerald" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-sm font-mono text-ortho-accent-emerald font-bold">৳</span>
              <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">
                {remainingBudget.toLocaleString("en-US")}
              </span>
            </div>
            <div className="w-full bg-gray-100 dark:bg-black/40 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetUsagePercent > 85 ? "bg-red-500" : "bg-ortho-accent-emerald"
                }`}
                style={{ width: `${budgetUsagePercent}%` }}
              />
            </div>
          </div>

          {/* Card 3: Total Income */}
          <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-2xl p-4 shadow-sm transition-colors">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-ortho-muted-dark font-medium mb-1">
              <span>{t("totalIncome")}</span>
              <ArrowDownRight className="w-3.5 h-3.5 text-green-500" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-sm font-mono text-green-500 font-bold">৳</span>
              <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">
                {totalIncome.toLocaleString("en-US")}
              </span>
            </div>
            <p className="text-[10px] text-gray-400 font-mono mt-1">
              {language === "bn" ? "বেতন ও অন্যান্য সোর্স" : "Salary & other sources"}
            </p>
          </div>

          {/* Card 4: Investments */}
          <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-2xl p-4 shadow-sm transition-colors">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-ortho-muted-dark font-medium mb-1">
              <span>{t("totalInvest")}</span>
              <Layers className="w-3.5 h-3.5 text-cyan-500" />
            </div>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-sm font-mono text-cyan-500 font-bold">৳</span>
              <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">
                {totalInvestment.toLocaleString("en-US")}
              </span>
            </div>
            <Link
              href="/invest"
              className="text-[10px] text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center space-x-0.5 mt-1"
            >
              <span>{language === "bn" ? "নতুন অফার দেখুন" : "Explore Offers"}</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* 3. AI Insights Card (Powered by Gemini) */}
        <div className="bg-white dark:bg-gradient-to-br dark:from-ortho-surface-dark dark:via-ortho-surface-dark dark:to-black/80 border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 sm:p-6 shadow-sm transition-colors relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-ortho-accent-emerald/10 text-ortho-accent-emerald flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center space-x-1.5">
                  <span>{t("aiInsights")}</span>
                  <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-emerald-500/10 text-ortho-accent-emerald border border-emerald-500/20">
                    Gemini AI
                  </span>
                </h3>
                <p className="text-[11px] text-gray-500 dark:text-ortho-muted-dark font-mono">
                  {t("aiSubtitle")}
                </p>
              </div>
            </div>

            <button
              onClick={loadAiInsights}
              disabled={loadingAi}
              className="p-1.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
              title={t("refreshAi")}
            >
              <RefreshCw className={`w-4 h-4 ${loadingAi ? "animate-spin text-ortho-accent-emerald" : ""}`} />
            </button>
          </div>

          {loadingAi ? (
            <div className="py-8 text-center text-xs text-gray-500 font-mono">
              {t("analyzingAi")}
            </div>
          ) : aiInsight ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed max-w-xl">
                  {aiInsight.habitSummary}
                </div>
                {aiInsight.potentialSavings > 0 && (
                  <div className="shrink-0 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2 rounded-xl text-right">
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-mono">
                      {t("potentialSavings")}:
                    </span>
                    <span className="text-base font-black text-ortho-accent-emerald font-mono">
                      ৳ {aiInsight.potentialSavings.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">
                  {t("actionableTips")}:
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {aiInsight.actionableTips?.map((tip, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-ortho-border-light dark:border-ortho-border-dark text-xs text-gray-700 dark:text-gray-300 leading-normal flex items-start space-x-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-ortho-accent-emerald shrink-0 mt-1.5" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-gray-400 py-4 text-center">
              Click refresh to generate AI insights.
            </div>
          )}
        </div>

        {/* 4. Recent Activity Preview */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white font-mono">
              {t("recentActivity")}
            </h3>
            <Link
              href="/history"
              className="text-xs text-ortho-accent-emerald hover:underline flex items-center space-x-1"
            >
              <span>{t("viewAll")}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {transactions.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-400">
              {t("noTransactionsYet")}
            </div>
          ) : (
            <div className="divide-y divide-ortho-border-light dark:divide-ortho-border-dark">
              {transactions.slice(0, 5).map((tItem) => (
                <div key={tItem.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                        tItem.type === "INCOME"
                          ? "bg-green-500/10 text-green-500"
                          : tItem.type === "INVESTMENT"
                          ? "bg-cyan-500/10 text-cyan-500"
                          : "bg-orange-500/10 text-orange-500"
                      }`}
                    >
                      {tItem.type === "INCOME" ? "+" : "-"}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {tItem.category || tItem.source || "Expense"}
                      </div>
                      <div className="text-[11px] text-gray-400 font-mono">
                        {tItem.date} {tItem.note ? `• ${tItem.note}` : ""}
                      </div>
                    </div>
                  </div>

                  <div className="font-mono font-bold text-sm text-right text-gray-900 dark:text-white">
                    <span
                      className={
                        tItem.type === "INCOME"
                          ? "text-green-500"
                          : tItem.type === "INVESTMENT"
                          ? "text-cyan-500"
                          : "text-gray-900 dark:text-white"
                      }
                    >
                      {tItem.type === "INCOME" ? "+" : "-"}৳{tItem.amount.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
