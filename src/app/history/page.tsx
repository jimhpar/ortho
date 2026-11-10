"use client";

import React, { useState, useEffect, useRef } from "react";
import AppLayout from "@/components/AppLayout";
import {
  Receipt,
  Search,
  Edit2,
  Trash2,
  X,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Transaction, TransactionType } from "@/lib/types";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function HistoryPage() {
  const { t, language } = useLanguageTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Month & Year state
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear());
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(currentDate.getMonth()); // 0-11
  const [showIosDatePicker, setShowIosDatePicker] = useState<boolean>(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  // Selected Month formatted YYYY-MM
  const selectedMonth = `${selectedYear}-${String(selectedMonthIndex + 1).padStart(2, "0")}`;

  // Modal / Drawer for Viewing & Editing
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editFormData, setEditFormData] = useState<Partial<Transaction>>({});
  const [savingEdit, setSavingEdit] = useState<boolean>(false);

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const monthsBn = [
    "জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন",
    "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"
  ];

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/transactions?month=${selectedMonth}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [selectedMonth]);

  // Click outside to close iOS date picker popover
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setShowIosDatePicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredList = transactions.filter((tItem) => {
    const matchesType = filterType === "ALL" || tItem.type === filterType;
    const matchesSearch =
      (tItem.category && tItem.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (tItem.source && tItem.source.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (tItem.note && tItem.note.toLowerCase().includes(searchQuery.toLowerCase())) ||
      tItem.amount.toString().includes(searchQuery);
    return matchesType && matchesSearch;
  });

  const totalExpense = transactions
    .filter((tItem) => tItem.type === "EXPENSE")
    .reduce((s, tItem) => s + tItem.amount, 0);

  const totalIncome = transactions
    .filter((tItem) => tItem.type === "INCOME")
    .reduce((s, tItem) => s + tItem.amount, 0);

  const totalInvestment = transactions
    .filter((tItem) => tItem.type === "INVESTMENT")
    .reduce((s, tItem) => s + tItem.amount, 0);

  const handleOpenDetails = (txn: Transaction) => {
    setSelectedTxn(txn);
    setEditFormData({ ...txn });
    setIsEditing(false);
  };

  const handleSaveEdit = async () => {
    if (!selectedTxn || !editFormData.amount) return;
    setSavingEdit(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedTxn.id,
          amount: Number(editFormData.amount),
          category: editFormData.category,
          source: editFormData.source,
          note: editFormData.note,
          date: editFormData.date,
          type: editFormData.type,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTransactions((prev) =>
          prev.map((tItem) => (tItem.id === selectedTxn.id ? data.transaction : tItem))
        );
        setSelectedTxn(data.transaction);
        setIsEditing(false);
      } else {
        alert("Failed to update transaction");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteTxn = async (id: string) => {
    if (!confirm(t("deleteConfirm"))) return;
    const res = await fetch(`/api/transactions?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setTransactions((prev) => prev.filter((tItem) => tItem.id !== id));
      setSelectedTxn(null);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header with Title and iOS-style Mini Month Picker */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center space-x-2">
              <Receipt className="w-5 h-5 text-ortho-accent-emerald" />
              <span>{t("historyTitle")}</span>
            </h1>
            <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-sans">
              {t("historySubtitle")}
            </p>
          </div>

          {/* iOS STYLE MINI CALENDAR / MONTH PICKER (User Requirement!) */}
          <div className="relative" ref={datePickerRef}>
            <button
              type="button"
              onClick={() => setShowIosDatePicker(!showIosDatePicker)}
              className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-2xl shadow-sm hover:border-ortho-accent-emerald transition-all text-xs font-semibold text-gray-900 dark:text-white"
            >
              <CalendarIcon className="w-4 h-4 text-ortho-accent-emerald" />
              <span>
                {language === "bn" ? monthsBn[selectedMonthIndex] : months[selectedMonthIndex]} {selectedYear}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {/* iOS Popover Dropdown */}
            {showIosDatePicker && (
              <div className="absolute right-0 mt-2 z-50 w-72 bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-4 shadow-2xl animate-in fade-in zoom-in-95 space-y-3">
                {/* Year Controller */}
                <div className="flex items-center justify-between pb-2 border-b border-ortho-border-light dark:border-ortho-border-dark">
                  <button
                    onClick={() => setSelectedYear(selectedYear - 1)}
                    className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl text-gray-600 dark:text-gray-300"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-black text-gray-900 dark:text-white font-mono">
                    {selectedYear}
                  </span>
                  <button
                    onClick={() => setSelectedYear(selectedYear + 1)}
                    className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl text-gray-600 dark:text-gray-300"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* 12 Months Grid */}
                <div className="grid grid-cols-3 gap-2">
                  {months.map((m, idx) => {
                    const isSelected = selectedMonthIndex === idx;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setSelectedMonthIndex(idx);
                          setShowIosDatePicker(false);
                        }}
                        className={`py-2 rounded-xl text-xs font-medium transition-all ${
                          isSelected
                            ? "bg-ortho-accent-emerald text-white dark:text-black font-bold shadow-sm shadow-emerald-500/25"
                            : "text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5"
                        }`}
                      >
                        {language === "bn" ? monthsBn[idx] : m}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 1. Summary Cards (Fully styled for Light & Dark mode!) */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-3xl bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark text-center shadow-sm transition-colors">
            <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-mono">
              {t("totalMonthIncome")}
            </span>
            <span className="text-base sm:text-lg font-bold text-green-500 font-mono">
              +৳{totalIncome.toLocaleString()}
            </span>
          </div>

          <div className="p-4 rounded-3xl bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark text-center shadow-sm transition-colors">
            <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-mono">
              {t("totalMonthExpense")}
            </span>
            <span className="text-base sm:text-lg font-bold text-orange-500 font-mono">
              -৳{totalExpense.toLocaleString()}
            </span>
          </div>

          <div className="p-4 rounded-3xl bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark text-center shadow-sm transition-colors">
            <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-mono">
              {t("totalMonthInvest")}
            </span>
            <span className="text-base sm:text-lg font-bold text-cyan-500 font-mono">
              ৳{totalInvestment.toLocaleString()}
            </span>
          </div>
        </div>

        {/* 2. Filter & Search Bar (Light & Dark theme) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-3 shadow-sm transition-colors">
          <div className="flex items-center space-x-1.5 w-full sm:w-auto overflow-x-auto no-scrollbar">
            {[
              { label: t("allFilter"), val: "ALL" },
              { label: t("expenseFilter"), val: "EXPENSE" },
              { label: t("incomeFilter"), val: "INCOME" },
              { label: t("investFilter"), val: "INVESTMENT" },
            ].map((f) => (
              <button
                key={f.val}
                type="button"
                onClick={() => setFilterType(f.val)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  filterType === f.val
                    ? "bg-ortho-accent-emerald text-white dark:text-black font-bold shadow-sm shadow-emerald-500/20"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t("searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-4 py-1.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-ortho-accent-emerald font-sans"
            />
          </div>
        </div>

        {/* 3. Transactions List (Light & Dark theme) */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl overflow-hidden shadow-sm transition-colors">
          {loading ? (
            <div className="py-16 text-center text-xs text-gray-400 font-mono">
              Loading transactions statement...
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-16 text-center text-xs text-gray-400 font-sans">
              {t("noRecordsFound")}
            </div>
          ) : (
            <div className="divide-y divide-ortho-border-light dark:divide-ortho-border-dark">
              {filteredList.map((tx) => (
                <div
                  key={tx.id}
                  onClick={() => handleOpenDetails(tx)}
                  className="p-4 sm:p-5 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors group"
                >
                  <div className="flex items-center space-x-3.5">
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center font-bold text-sm ${
                        tx.type === "INCOME"
                          ? "bg-green-500/10 text-green-500"
                          : tx.type === "INVESTMENT"
                          ? "bg-cyan-500/10 text-cyan-500"
                          : "bg-orange-500/10 text-orange-500"
                      }`}
                    >
                      {tx.type === "INCOME" ? "+" : "-"}
                    </div>

                    <div>
                      <div className="font-semibold text-xs sm:text-sm text-gray-900 dark:text-white group-hover:text-ortho-accent-emerald transition-colors">
                        {tx.category || tx.source || "General Record"}
                      </div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400 font-mono flex items-center space-x-2 mt-0.5">
                        <span>{tx.date}</span>
                        {tx.note && <span>• {tx.note}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`font-mono font-black text-sm sm:text-base ${
                        tx.type === "INCOME"
                          ? "text-green-500"
                          : tx.type === "INVESTMENT"
                          ? "text-cyan-500"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {tx.type === "INCOME" ? "+" : "-"}৳{tx.amount.toLocaleString()}
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {tx.type} • {t("clickToView")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Details & Edit Slide-Over / Modal */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-md bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-ortho-border-light dark:border-ortho-border-dark">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                  {isEditing ? t("editTransaction") : t("transactionDetails")}
                </h3>
                <p className="text-[10px] text-gray-400 font-mono">
                  {t("recordId")}: {selectedTxn.id}
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedTxn(null);
                  setIsEditing(false);
                }}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isEditing ? (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="text-gray-500 block mb-1">{t("type")}:</label>
                  <select
                    value={editFormData.type}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        type: e.target.value as TransactionType,
                      })
                    }
                    className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-gray-900 dark:text-white outline-none focus:border-ortho-accent-emerald"
                  >
                    <option value="EXPENSE">Expense</option>
                    <option value="INCOME">Income</option>
                    <option value="INVESTMENT">Investment</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">{t("amount")} (৳):</label>
                  <input
                    type="number"
                    value={editFormData.amount}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        amount: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-gray-900 dark:text-white font-mono outline-none focus:border-ortho-accent-emerald font-bold"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">
                    {t("category")} / {t("source")}:
                  </label>
                  <input
                    type="text"
                    value={editFormData.category || editFormData.source || ""}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        category: e.target.value,
                        source: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-gray-900 dark:text-white outline-none focus:border-ortho-accent-emerald"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">{t("date")}:</label>
                  <input
                    type="date"
                    value={editFormData.date}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, date: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-gray-900 dark:text-white font-mono outline-none focus:border-ortho-accent-emerald"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">{t("note")}:</label>
                  <input
                    type="text"
                    value={editFormData.note || ""}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, note: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-gray-900 dark:text-white outline-none focus:border-ortho-accent-emerald"
                  />
                </div>

                <div className="flex space-x-2 pt-3">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 font-semibold hover:bg-black/10 dark:hover:bg-white/20 transition-colors"
                  >
                    {t("cancel")}
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    disabled={savingEdit}
                    className="flex-1 py-2.5 rounded-xl bg-ortho-accent-emerald text-white dark:text-black font-bold hover:opacity-90 transition-colors flex items-center justify-center space-x-1"
                  >
                    {savingEdit ? (
                      <div className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{t("saveChanges")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center py-2">
                  <span className="text-xs text-gray-400 font-mono uppercase block mb-1">
                    {selectedTxn.type} AMOUNT
                  </span>
                  <span
                    className={`text-4xl font-black font-mono ${
                      selectedTxn.type === "INCOME"
                        ? "text-green-500"
                        : selectedTxn.type === "INVESTMENT"
                        ? "text-cyan-500"
                        : "text-gray-900 dark:text-white"
                    }`}
                  >
                    ৳ {selectedTxn.amount.toLocaleString()}
                  </span>
                </div>

                <div className="bg-black/5 dark:bg-black/30 rounded-2xl p-4 border border-ortho-border-light dark:border-ortho-border-dark space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t("category")} / {t("source")}:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      {selectedTxn.category || selectedTxn.source || "General"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t("date")}:</span>
                    <span className="text-gray-900 dark:text-white font-mono">{selectedTxn.date}</span>
                  </div>
                  {selectedTxn.note && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">{t("note")}:</span>
                      <span className="text-gray-800 dark:text-gray-200">{selectedTxn.note}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-400">Timestamp:</span>
                    <span className="text-gray-500 font-mono text-[10px]">
                      {new Date(selectedTxn.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex space-x-2 pt-2">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-gray-900 dark:text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-ortho-accent-emerald" />
                    <span>{t("edit")}</span>
                  </button>

                  <button
                    onClick={() => handleDeleteTxn(selectedTxn.id)}
                    className="py-2.5 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 font-semibold text-xs flex items-center justify-center space-x-1.5 transition-colors border border-red-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t("delete")}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
