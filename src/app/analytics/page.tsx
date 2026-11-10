"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { BarChart3 } from "lucide-react";
import { Transaction } from "@/lib/types";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function AnalyticsPage() {
  const { t, language } = useLanguageTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7)
  );

  useEffect(() => {
    fetch(`/api/transactions?month=${selectedMonth}`)
      .then((r) => r.json())
      .then((d) => setTransactions(d.transactions || []))
      .finally(() => setLoading(false));
  }, [selectedMonth]);

  const totalExpense = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((s, t) => s + t.amount, 0);

  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((s, t) => s + t.amount, 0);

  const totalInvestment = transactions
    .filter((t) => t.type === "INVESTMENT")
    .reduce((s, t) => s + t.amount, 0);

  // Category Breakdown
  const categoryMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === "EXPENSE")
    .forEach((t) => {
      const cat = t.category || "General";
      categoryMap[cat] = (categoryMap[cat] || 0) + t.amount;
    });

  const sortedCategories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);

  const savingsRate =
    totalIncome > 0
      ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100))
      : 0;

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header with Title and Month selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-ortho-accent-emerald" />
              <span>{t("analyticsTitle")}</span>
            </h1>
            <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-sans">
              {t("analyticsSubtitle")}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">{t("selectMonth")}:</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-white dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark text-xs font-mono text-gray-900 dark:text-white rounded-2xl px-3.5 py-1.5 outline-none focus:border-ortho-accent-emerald shadow-sm transition-colors"
            />
          </div>
        </div>

        {/* 1. Cashflow Distribution Card (Fully styled for Light & Dark mode!) */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 sm:p-6 shadow-sm transition-colors space-y-4">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">
            {t("cashflowDistribution")}
          </h3>

          <div className="w-full bg-slate-100 dark:bg-black/40 h-5 rounded-full overflow-hidden flex border border-ortho-border-light dark:border-transparent">
            {totalIncome > 0 && (
              <>
                <div
                  className="bg-orange-500 h-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (totalExpense / totalIncome) * 100)}%`,
                  }}
                  title={`Expenses: ৳ ${totalExpense}`}
                />
                <div
                  className="bg-cyan-500 h-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (totalInvestment / totalIncome) * 100)}%`,
                  }}
                  title={`Investments: ৳ ${totalInvestment}`}
                />
                <div
                  className="bg-ortho-accent-emerald h-full transition-all duration-500"
                  style={{
                    width: `${Math.max(
                      0,
                      100 -
                        ((totalExpense + totalInvestment) / totalIncome) * 100
                    )}%`,
                  }}
                  title="Net Savings"
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs font-mono pt-1">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-orange-500 shrink-0" />
              <span className="text-gray-700 dark:text-gray-300">
                {t("expenseRatio")} ({totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0}%)
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-cyan-500 shrink-0" />
              <span className="text-gray-700 dark:text-gray-300">
                {t("investRatio")} ({totalIncome > 0 ? Math.round((totalInvestment / totalIncome) * 100) : 0}%)
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded bg-ortho-accent-emerald shrink-0" />
              <span className="text-gray-700 dark:text-gray-300">
                {t("savingsRatio")} ({savingsRate}%)
              </span>
            </div>
          </div>
        </div>

        {/* 2. Category Breakdown Card (Fully styled for Light & Dark mode!) */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 sm:p-6 shadow-sm transition-colors space-y-4">
          <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center justify-between">
            <span>{t("categoryBreakdown")}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-mono font-normal">
              {t("totalExpenseLabel")}: ৳ {totalExpense.toLocaleString()}
            </span>
          </h3>

          {sortedCategories.length === 0 ? (
            <div className="text-center py-8 text-xs text-gray-400">
              {t("noExpensesFound")}
            </div>
          ) : (
            <div className="space-y-4">
              {sortedCategories.map(([catName, amount]) => {
                const percentage = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
                return (
                  <div key={catName} className="space-y-1.5">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="text-gray-900 dark:text-white font-semibold">{catName}</span>
                      <span className="font-mono text-gray-600 dark:text-gray-300 font-medium">
                        ৳{amount.toLocaleString()} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-black/40 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-ortho-accent-emerald h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
