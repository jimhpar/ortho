"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import {
  TrendingUp,
  Search,
  Globe,
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
} from "lucide-react";
import { StockQuote } from "@/lib/types";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function StocksPage() {
  const { t } = useLanguageTheme();
  const [stockMarket, setStockMarket] = useState<"WORLD" | "BANGLADESH">("WORLD");
  const [search, setSearch] = useState<string>("");
  const [stocks, setStocks] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadStocks = () => {
    setLoading(true);
    const url = `/api/stocks?market=${stockMarket}${search ? `&q=${encodeURIComponent(search)}` : ""}`;
    fetch(url)
      .then((r) => r.json())
      .then((data) => setStocks(data.stocks || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStocks();
  }, [stockMarket, search]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-ortho-accent-emerald" />
              <span>{t("stockHubTitle")}</span>
            </h1>
            <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-sans">
              {t("stockHubSubtitle")}
            </p>
          </div>

          <button
            onClick={loadStocks}
            disabled={loading}
            className="p-2 sm:px-3 sm:py-2 bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark text-xs font-semibold rounded-2xl flex items-center space-x-1.5 shadow-sm hover:scale-105 transition-transform"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-ortho-accent-emerald" : ""}`} />
            <span className="hidden sm:inline">Refresh Quotes</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 transition-colors">
          <div className="grid grid-cols-2 gap-1 p-1 bg-black/5 dark:bg-black/40 rounded-2xl w-full sm:w-auto text-xs font-semibold">
            <button
              onClick={() => setStockMarket("WORLD")}
              className={`px-4 py-2 rounded-xl flex items-center justify-center space-x-2 transition-all ${
                stockMarket === "WORLD"
                  ? "bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-sm font-bold"
                  : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Globe className="w-4 h-4 text-cyan-500" />
              <span>{t("worldTab")}</span>
            </button>

            <button
              onClick={() => setStockMarket("BANGLADESH")}
              className={`px-4 py-2 rounded-xl flex items-center justify-center space-x-2 transition-all ${
                stockMarket === "BANGLADESH"
                  ? "bg-white dark:bg-white/10 text-ortho-accent-emerald shadow-sm font-bold"
                  : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Landmark className="w-4 h-4 text-ortho-accent-emerald" />
              <span>{t("bdTab")}</span>
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t("stockSearch")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-2xl text-xs outline-none focus:border-ortho-accent-emerald transition-colors"
            />
          </div>
        </div>

        {/* Stocks Grid Cards */}
        {loading ? (
          <div className="py-20 text-center text-xs text-gray-400 font-mono">
            Fetching market data...
          </div>
        ) : stocks.length === 0 ? (
          <div className="py-20 text-center text-xs text-gray-400">
            No stock ticker found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stocks.map((stk) => {
              const isPositive = stk.change >= 0;
              return (
                <div
                  key={stk.ticker}
                  className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 shadow-sm hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono font-black text-base text-gray-900 dark:text-white block">
                        {stk.ticker}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 block truncate max-w-[160px]">
                        {stk.name}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="font-mono font-black text-lg text-gray-900 dark:text-white block">
                        {stk.currency === "BDT" ? "৳" : "$"}{stk.price.toLocaleString()}
                      </span>
                      <span
                        className={`inline-flex items-center space-x-0.5 text-xs font-mono font-bold ${
                          isPositive ? "text-green-500" : "text-red-500"
                        }`}
                      >
                        {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                        <span>
                          {isPositive ? "+" : ""}
                          {stk.changePercent}%
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-ortho-border-light dark:border-ortho-border-dark text-[11px] font-mono text-gray-500 dark:text-gray-400">
                    <div>
                      <span className="block text-[10px] uppercase text-gray-400">High 24h</span>
                      <span className="text-gray-800 dark:text-gray-200 font-semibold">{stk.high24h}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-gray-400">Low 24h</span>
                      <span className="text-gray-800 dark:text-gray-200 font-semibold">{stk.low24h}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] uppercase text-gray-400">Volume</span>
                      <span className="text-gray-800 dark:text-gray-200 font-semibold">{stk.volume}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

