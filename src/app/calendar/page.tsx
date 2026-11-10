"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  Edit2,
  Trash2,
  Receipt,
  X,
  Check,
} from "lucide-react";
import { Transaction } from "@/lib/types";
import { useLanguageTheme } from "@/context/LanguageThemeContext";
import TkMeter from "@/components/TkMeter";

export default function CalendarPage() {
  const { t, language } = useLanguageTheme();
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [dateTransactions, setDateTransactions] = useState<Transaction[]>([]);
  const [loadingTxns, setLoadingTxns] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);

  // Fetch transactions for selected date
  const loadDateTransactions = () => {
    setLoadingTxns(true);
    fetch(`/api/transactions?date=${selectedDate}`)
      .then((r) => r.json())
      .then((data) => setDateTransactions(data.transactions || []))
      .catch(console.error)
      .finally(() => setLoadingTxns(false));
  };

  useEffect(() => {
    loadDateTransactions();
  }, [selectedDate]);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleDeleteTxn = async (id: string) => {
    if (!confirm(t("deleteConfirm"))) return;
    const res = await fetch(`/api/transactions?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setDateTransactions((prev) => prev.filter((tItem) => tItem.id !== id));
    }
  };

  const handleSaveEditTxn = async () => {
    if (!editingTxn) return;
    const res = await fetch("/api/transactions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingTxn),
    });
    if (res.ok) {
      setDateTransactions((prev) =>
        prev.map((tItem) => (tItem.id === editingTxn.id ? editingTxn : tItem))
      );
      setEditingTxn(null);
    }
  };

  const renderCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const totalDays = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);

    const cells = [];
    for (let i = 0; i < startDay; i++) {
      cells.push(<div key={`empty-${i}`} className="h-12 sm:h-14" />);
    }

    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const isSelected = selectedDate === dateStr;
      const isToday = new Date().toISOString().split("T")[0] === dateStr;

      cells.push(
        <button
          key={day}
          type="button"
          onClick={() => setSelectedDate(dateStr)}
          className={`h-12 sm:h-14 rounded-2xl p-1 flex flex-col items-center justify-between transition-all border ${
            isSelected
              ? "bg-ortho-accent-emerald text-white dark:text-black font-bold shadow-md shadow-emerald-500/25 border-ortho-accent-emerald"
              : isToday
              ? "border-ortho-accent-orange text-ortho-accent-orange bg-orange-500/5 font-semibold"
              : "border-ortho-border-light dark:border-ortho-border-dark text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5"
          }`}
        >
          <span className="text-xs font-mono">{day}</span>
          {isToday && (
            <span className="text-[9px] font-mono uppercase tracking-tight">Today</span>
          )}
        </button>
      );
    }
    return cells;
  };

  const dayTotalExpense = dateTransactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((s, t) => s + t.amount, 0);

  const dayTotalIncome = dateTransactions
    .filter((t) => t.type === "INCOME")
    .reduce((s, t) => s + t.amount, 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center space-x-2">
              <CalendarIcon className="w-5 h-5 text-ortho-accent-emerald" />
              <span>{t("calendarTitle")}</span>
            </h1>
            <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-sans">
              {t("calendarSubtitle")}
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-ortho-accent-emerald hover:bg-emerald-600 text-white dark:text-black text-xs font-bold rounded-2xl flex items-center space-x-1.5 shadow-sm shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{t("addSpendForDate")}</span>
          </button>
        </div>

        {/* 2-Column Grid on Desktop: Calendar on Left, Selected Date's Statement on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Monthly Matrix */}
          <div className="lg:col-span-7 bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 sm:p-6 shadow-sm transition-colors space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white font-mono">
                {currentMonth.toLocaleDateString(language === "bn" ? "bn-BD" : "en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              <div className="flex items-center space-x-1">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs text-gray-400 font-mono font-semibold">
              <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
            </div>

            {/* Matrix */}
            <div className="grid grid-cols-7 gap-2">{renderCalendarDays()}</div>
          </div>

          {/* Right Column: Statement for Selected Date */}
          <div className="lg:col-span-5 bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 sm:p-6 shadow-sm transition-colors flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-ortho-border-light dark:border-ortho-border-dark">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-mono block">Selected Date</span>
                  <h4 className="text-base font-bold text-gray-900 dark:text-white font-mono">
                    {selectedDate}
                  </h4>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-gray-400 uppercase font-mono block">Day Net</span>
                  <span className="text-sm font-bold font-mono text-gray-900 dark:text-white">
                    -৳{dayTotalExpense.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Transactions List */}
              {loadingTxns ? (
                <div className="py-12 text-center text-xs text-gray-400 font-mono">Loading entries...</div>
              ) : dateTransactions.length === 0 ? (
                <div className="py-12 text-center text-xs text-gray-400 font-sans border border-dashed border-ortho-border-light dark:border-ortho-border-dark rounded-2xl">
                  {t("noDayEntries")}
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {dateTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-3 rounded-2xl bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark flex items-center justify-between text-xs hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white flex items-center space-x-1.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              tx.type === "INCOME"
                                ? "bg-green-500"
                                : tx.type === "INVESTMENT"
                                ? "bg-cyan-500"
                                : "bg-orange-500"
                            }`}
                          />
                          <span>{tx.category || tx.source || "General"}</span>
                        </div>
                        {tx.note && <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{tx.note}</p>}
                      </div>

                      <div className="flex items-center space-x-2">
                        <span
                          className={`font-mono font-bold ${
                            tx.type === "INCOME"
                              ? "text-green-500"
                              : tx.type === "INVESTMENT"
                              ? "text-cyan-500"
                              : "text-gray-900 dark:text-white"
                          }`}
                        >
                          {tx.type === "INCOME" ? "+" : "-"}৳{tx.amount.toLocaleString()}
                        </span>

                        <button
                          onClick={() => setEditingTxn(tx)}
                          className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded text-gray-400 hover:text-gray-900 dark:hover:text-white"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteTxn(tx.id)}
                          className="p-1 hover:bg-red-500/10 rounded text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="w-full py-2.5 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-ortho-accent-emerald hover:text-white dark:hover:text-black font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{t("addSpendForDate")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add Spend for this Date Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-md animate-in fade-in zoom-in-95">
            <TkMeter
              isModal={true}
              initialDate={selectedDate}
              onClose={() => setShowAddModal(false)}
              onSpendSuccess={() => {
                setShowAddModal(false);
                loadDateTransactions();
              }}
            />
          </div>
        </div>
      )}

      {/* Edit Entry Modal */}
      {editingTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-sm bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-ortho-border-light dark:border-ortho-border-dark">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">{t("editTransaction")}</h4>
              <button onClick={() => setEditingTxn(null)} className="text-gray-400 hover:text-gray-700 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1">{t("amount")} (৳):</label>
              <input
                type="number"
                value={editingTxn.amount}
                onChange={(e) => setEditingTxn({ ...editingTxn, amount: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs font-mono font-bold outline-none focus:border-ortho-accent-emerald"
              />
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1">{t("category")} / {t("source")}:</label>
              <input
                type="text"
                value={editingTxn.category || editingTxn.source || ""}
                onChange={(e) => setEditingTxn({ ...editingTxn, category: e.target.value, source: e.target.value })}
                className="w-full px-3 py-2 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs outline-none focus:border-ortho-accent-emerald"
              />
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1">{t("note")}:</label>
              <input
                type="text"
                value={editingTxn.note || ""}
                onChange={(e) => setEditingTxn({ ...editingTxn, note: e.target.value })}
                className="w-full px-3 py-2 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs outline-none focus:border-ortho-accent-emerald"
              />
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => setEditingTxn(null)}
                className="flex-1 py-2 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-semibold hover:bg-black/10 dark:hover:bg-white/20"
              >
                {t("cancel")}
              </button>
              <button
                onClick={handleSaveEditTxn}
                className="flex-1 py-2 rounded-xl bg-ortho-accent-emerald text-white dark:text-black text-xs font-bold hover:opacity-90"
              >
                {t("save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

