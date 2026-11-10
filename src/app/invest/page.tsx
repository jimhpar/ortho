"use client";

import React, { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Layers, ExternalLink, ShieldCheck, Clock } from "lucide-react";
import { InvestmentOffer } from "@/lib/types";
import { useLanguageTheme } from "@/context/LanguageThemeContext";

export default function InvestPage() {
  const { t } = useLanguageTheme();
  const [offers, setOffers] = useState<InvestmentOffer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<string>("ALL");

  useEffect(() => {
    fetch("/api/investments")
      .then((r) => r.json())
      .then((d) => setOffers(d.offers || []))
      .finally(() => setLoading(false));
  }, []);

  const handleTrackAndRedirect = async (offer: InvestmentOffer) => {
    try {
      await fetch("/api/investments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId: offer.id }),
      });
    } catch {}
    window.open(offer.affiliateUrl, "_blank");
  };

  const filteredOffers = offers.filter((o) =>
    filterType === "ALL" ? true : o.type === filterType
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center space-x-2">
            <Layers className="w-5 h-5 text-ortho-accent-emerald" />
            <span>{t("investHubTitle")}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-sans">
            {t("investHubSubtitle")}
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { label: t("allSchemes"), val: "ALL" },
            { label: t("dpsFilter"), val: "DPS" },
            { label: t("fdrFilter"), val: "FDR" },
            { label: t("mutualFundFilter"), val: "MUTUAL_FUND" },
          ].map((f) => (
            <button
              key={f.val}
              type="button"
              onClick={() => setFilterType(f.val)}
              className={`px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-colors border ${
                filterType === f.val
                  ? "bg-ortho-accent-emerald text-white dark:text-black font-bold border-ortho-accent-emerald shadow-sm shadow-emerald-500/20"
                  : "bg-white dark:bg-ortho-surface-dark text-gray-700 dark:text-gray-300 border-ortho-border-light dark:border-ortho-border-dark hover:border-gray-400"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Offers Grid (Fully styled for Light & Dark mode!) */}
        {loading ? (
          <div className="py-20 text-center text-xs text-gray-400 font-mono">
            Loading investment offers...
          </div>
        ) : filteredOffers.length === 0 ? (
          <div className="py-20 text-center text-xs text-gray-400">
            {t("noOffersFound")}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredOffers.map((offer) => (
              <div
                key={offer.id}
                className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark hover:border-ortho-accent-emerald rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-ortho-accent-emerald font-bold border border-ortho-border-light dark:border-transparent">
                        {offer.bankName}
                      </span>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white mt-2">
                        {offer.title}
                      </h3>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xl font-black text-ortho-accent-emerald font-mono">
                        {offer.interestRate}%
                      </span>
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-mono">
                        {t("interestRate")}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-sans">
                    {offer.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-ortho-border-light dark:border-ortho-border-dark text-[11px] font-mono text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span>{t("tenure")}: {offer.tenure}</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-gray-400" />
                      <span>{t("risk")}: {offer.riskLevel}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleTrackAndRedirect(offer)}
                  className="w-full py-3 px-4 rounded-2xl bg-ortho-accent-emerald hover:bg-emerald-600 text-white dark:text-black font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-sm shadow-emerald-500/20 hover:scale-[1.01]"
                >
                  <span>{t("applyOrView")}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
