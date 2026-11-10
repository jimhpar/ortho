"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, Edit2, X, ChevronRight, Tag, Briefcase, Layers, Volume2, VolumeX } from "lucide-react";
import { Category, IncomeSource, TransactionType } from "@/lib/types";

interface TkMeterProps {
  initialAmount?: number;
  initialDate?: string;
  initialType?: TransactionType;
  categories?: Category[];
  sources?: IncomeSource[];
  onSpendSuccess?: (newTxn: any) => void;
  onClose?: () => void;
  isModal?: boolean;
}

// Synthetic Web Audio tick sound for physical dial
class DialSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  playTick() {
    if (!this.enabled || typeof window === "undefined") return;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(450, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.02);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.02);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.02);
    } catch {}
  }
}

const dialSound = new DialSoundEngine();

export default function TkMeter({
  initialAmount = 250,
  initialDate,
  initialType = "EXPENSE",
  categories = [],
  sources = [],
  onSpendSuccess,
  onClose,
  isModal = false,
}: TkMeterProps) {
  const [txnType, setTxnType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState<number>(initialAmount);
  const [isManualInput, setIsManualInput] = useState<boolean>(false);
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [txDate, setTxDate] = useState<string>(
    initialDate || new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [successAnim, setSuccessAnim] = useState<boolean>(false);

  const rulerContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<boolean>(false);
  const startXRef = useRef<number>(0);
  const startAmountRef = useRef<number>(initialAmount);
  const lastTickAmountRef = useRef<number>(initialAmount);

  const defaultCats: Category[] = categories.length > 0 ? categories : [
    { id: "cat_1", userId: null, name: "Food & Dining", icon: "Utensils", color: "#F97316" },
    { id: "cat_2", userId: null, name: "Groceries", icon: "ShoppingCart", color: "#10B981" },
    { id: "cat_3", userId: null, name: "Transport", icon: "Car", color: "#06B6D4" },
    { id: "cat_4", userId: null, name: "Bills", icon: "Receipt", color: "#6366F1" },
    { id: "cat_5", userId: null, name: "Shopping", icon: "ShoppingBag", color: "#8B5CF6" },
  ];

  const defaultSources: IncomeSource[] = sources.length > 0 ? sources : [
    { id: "src_1", userId: null, name: "Monthly Salary", icon: "Briefcase" },
    { id: "src_2", userId: null, name: "Software Freelance", icon: "Laptop" },
    { id: "src_3", userId: null, name: "Investment Profit", icon: "TrendingUp" },
    { id: "src_4", userId: null, name: "Rental Income", icon: "Home" },
  ];

  useEffect(() => {
    if (txnType === "EXPENSE" && defaultCats.length > 0) {
      setSelectedTag(defaultCats[0].name);
    } else if (txnType === "INCOME" && defaultSources.length > 0) {
      setSelectedTag(defaultSources[0].name);
    } else if (txnType === "INVESTMENT") {
      setSelectedTag("Monthly DPS / FDR");
    }
  }, [txnType]);

  const triggerTickFeedback = (newAmount: number) => {
    if (Math.abs(newAmount - lastTickAmountRef.current) >= 20) {
      dialSound.playTick();
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(6);
      }
      lastTickAmountRef.current = newAmount;
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    startAmountRef.current = amount;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = startXRef.current - e.clientX;
    const change = Math.round(dx * 4);
    const rawVal = startAmountRef.current + change;
    const snapped = Math.max(10, Math.round(rawVal / 10) * 10);
    setAmount(snapped);
    triggerTickFeedback(snapped);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {}
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
    const step = delta > 0 ? 50 : -50;
    setAmount((prev) => {
      const nextVal = Math.max(10, prev + step);
      triggerTickFeedback(nextVal);
      return nextVal;
    });
  };

  const adjustAmount = (delta: number) => {
    setAmount((prev) => {
      const nextVal = Math.max(10, prev + delta);
      triggerTickFeedback(nextVal);
      return nextVal;
    });
  };

  const handleSaveTransaction = async () => {
    if (amount <= 0) return;
    setLoading(true);

    try {
      const payload: any = {
        type: txnType,
        amount: Number(amount),
        date: txDate,
        note: note.trim() || undefined,
      };

      if (txnType === "EXPENSE") {
        payload.category = selectedTag || "General";
      } else {
        payload.source = selectedTag || (txnType === "INCOME" ? "Salary" : "Bank DPS");
      }

      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessAnim(true);
        setTimeout(() => {
          setSuccessAnim(false);
          setNote("");
          if (onSpendSuccess) onSpendSuccess(data.transaction);
          if (onClose) onClose();
        }, 1100);
      } else {
        alert(data.error || "Failed to record transaction");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const renderRulerTicks = () => {
    const ticks = [];
    for (let i = -24; i <= 24; i++) {
      const tickValue = Math.max(0, amount + i * 50);
      const isMajor = tickValue % 200 === 0;
      const isSemiMajor = tickValue % 100 === 0 && !isMajor;

      ticks.push(
        <div
          key={i}
          className="flex flex-col items-center justify-end"
          style={{ width: "24px", flexShrink: 0 }}
        >
          {isMajor && (
            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-mono select-none mb-1">
              {tickValue >= 1000 ? `${(tickValue / 1000).toFixed(1)}k` : tickValue}
            </span>
          )}
          <div
            className={`transition-all rounded-full ${
              isMajor
                ? "h-7 w-[2px] bg-gray-500 dark:bg-gray-400"
                : isSemiMajor
                ? "h-4 w-[1.5px] bg-gray-400 dark:bg-gray-600"
                : "h-2.5 w-[1px] bg-gray-300 dark:bg-gray-800"
            }`}
          />
        </div>
      );
    }
    return ticks;
  };

  const getAccentColor = () => {
    if (txnType === "INCOME") return "text-green-500";
    if (txnType === "INVESTMENT") return "text-cyan-500";
    return "text-ortho-accent-orange";
  };

  const getButtonBg = () => {
    if (txnType === "INCOME") return "bg-green-500 hover:bg-green-600 text-white";
    if (txnType === "INVESTMENT") return "bg-cyan-500 hover:bg-cyan-600 text-white";
    return "bg-ortho-accent-emerald hover:bg-emerald-600 text-white dark:text-black";
  };

  return (
    <div
      className={`relative w-full max-w-lg mx-auto bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-xl transition-colors ${
        isModal ? "glass-modal" : ""
      }`}
    >
      {/* Top Header & Type Switcher */}
      <div className="flex items-center justify-between mb-4">
        {/* Type Toggle Pills */}
        <div className="flex items-center space-x-1 p-1 bg-black/5 dark:bg-black/40 rounded-xl border border-ortho-border-light dark:border-ortho-border-dark text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setTxnType("EXPENSE")}
            className={`px-3 py-1 rounded-lg transition-all ${
              txnType === "EXPENSE"
                ? "bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/30 font-bold"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setTxnType("INCOME")}
            className={`px-3 py-1 rounded-lg transition-all ${
              txnType === "INCOME"
                ? "bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/30 font-bold"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            Income
          </button>
          <button
            type="button"
            onClick={() => setTxnType("INVESTMENT")}
            className={`px-3 py-1 rounded-lg transition-all ${
              txnType === "INVESTMENT"
                ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 font-bold"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            Invest
          </button>
        </div>

        <div className="flex items-center space-x-2">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => {
              dialSound.enabled = !soundEnabled;
              setSoundEnabled(!soundEnabled);
            }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors"
            title={soundEnabled ? "Mute Dial Sound" : "Enable Dial Sound"}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Date pill */}
          <input
            type="date"
            value={txDate}
            onChange={(e) => setTxDate(e.target.value)}
            className="text-xs bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-lg px-2.5 py-1 text-gray-700 dark:text-gray-300 font-mono outline-none focus:border-ortho-accent-emerald transition-colors"
          />

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Display: Big Bold Taka Readout */}
      <div className="text-center my-3 relative">
        <div className="flex items-center justify-center space-x-2">
          {isManualInput ? (
            <div className="flex items-center justify-center">
              <span className={`text-3xl font-mono mr-1 ${getAccentColor()}`}>৳</span>
              <input
                type="number"
                autoFocus
                value={amount}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value));
                  setAmount(val);
                  triggerTickFeedback(val);
                }}
                onBlur={() => setIsManualInput(false)}
                onKeyDown={(e) => e.key === "Enter" && setIsManualInput(false)}
                className="text-4xl md:text-5xl font-extrabold text-center bg-black/5 dark:bg-black/40 border-b-2 border-ortho-accent-orange text-gray-900 dark:text-white w-48 outline-none font-mono py-1 rounded"
              />
            </div>
          ) : (
            <div
              onClick={() => setIsManualInput(true)}
              className="group cursor-pointer inline-flex items-baseline space-x-1 hover:opacity-90 transition-opacity"
              title="Click to type exact amount"
            >
              <span className={`text-2xl md:text-3xl font-mono font-medium ${getAccentColor()}`}>
                ৳
              </span>
              <span className="text-5xl md:text-6xl font-black tracking-tight text-gray-900 dark:text-white font-mono">
                {amount.toLocaleString("en-US")}
              </span>
              <Edit2 className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity ml-1 self-center" />
            </div>
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-ortho-muted-dark mt-1 font-mono">
          {txnType === "INCOME" ? "INCOME ENTRY • আয়" : txnType === "INVESTMENT" ? "SAVINGS / INVESTMENT • বিনিয়োগ" : "EXPENSE ENTRY • ব্যয়"}
        </p>
      </div>

      {/* Horizontal Ruler / Dial Ribbon (Tape Measure with Center Needle) */}
      <div className="relative my-5 select-none">
        <div
          ref={rulerContainerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className="relative h-20 bg-slate-100 dark:bg-black/60 rounded-2xl border border-ortho-border-light dark:border-ortho-border-dark flex items-center justify-center overflow-hidden cursor-ew-resize active:cursor-grabbing touch-none shadow-inner"
        >
          {/* Centered Orange Needle / Pointer (Matching Screenshot) */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0 flex flex-col items-center justify-between pointer-events-none z-20">
            <div className="w-2.5 h-2.5 rounded-full bg-ortho-accent-orange shadow-lg shadow-orange-500/50 -mt-1" />
            <div className="w-[2.5px] h-full bg-ortho-accent-orange shadow-sm shadow-orange-500" />
            <div className="w-1.5 h-1.5 rounded-full bg-ortho-accent-orange -mb-0.5" />
          </div>

          {/* Vignette Gradients for Depth */}
          <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white dark:from-ortho-surface-dark to-transparent pointer-events-none z-10" />
          <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white dark:from-ortho-surface-dark to-transparent pointer-events-none z-10" />

          {/* Dynamic Tick Marks Ribbon */}
          <div className="flex items-center space-x-0 overflow-hidden pointer-events-none">
            {renderRulerTicks()}
          </div>
        </div>

        {/* Quick Stepper Pills below dial */}
        <div className="flex items-center justify-center space-x-2 mt-3">
          {[-500, -100, -50, +50, +100, +500].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => adjustAmount(step)}
              className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-ortho-border-light dark:border-ortho-border-dark text-gray-700 dark:text-gray-300 transition-colors"
            >
              {step > 0 ? `+${step}` : step}
            </button>
          ))}
        </div>
      </div>

      {/* Category / Source Horizontal Pill Selector */}
      <div className="mb-4">
        <label className="text-xs text-gray-500 dark:text-ortho-muted-dark font-medium block mb-2 flex items-center space-x-1">
          {txnType === "EXPENSE" ? (
            <Tag className="w-3 h-3 text-ortho-accent-orange" />
          ) : txnType === "INCOME" ? (
            <Briefcase className="w-3 h-3 text-green-500" />
          ) : (
            <Layers className="w-3 h-3 text-cyan-500" />
          )}
          <span>
            {txnType === "EXPENSE" ? "Select Category:" : txnType === "INCOME" ? "Select Income Source:" : "Select Investment Target:"}
          </span>
        </label>
        <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-1">
          {txnType === "EXPENSE" &&
            defaultCats.map((cat) => {
              const isSelected = selectedTag === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedTag(cat.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1.5 border ${
                    isSelected
                      ? "bg-ortho-accent-emerald text-white dark:text-black font-semibold border-ortho-accent-emerald shadow-sm shadow-emerald-500/20"
                      : "bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-ortho-border-light dark:border-ortho-border-dark hover:border-gray-400"
                  }`}
                >
                  <span>{cat.name}</span>
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </button>
              );
            })}

          {txnType === "INCOME" &&
            defaultSources.map((src) => {
              const isSelected = selectedTag === src.name;
              return (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setSelectedTag(src.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1.5 border ${
                    isSelected
                      ? "bg-green-500 text-white font-semibold border-green-500 shadow-sm"
                      : "bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-ortho-border-light dark:border-ortho-border-dark hover:border-gray-400"
                  }`}
                >
                  <span>{src.name}</span>
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </button>
              );
            })}

          {txnType === "INVESTMENT" &&
            ["City Bank DPS", "BRAC Bank FDR", "IDLC Mutual Fund", "EBL Max Saver", "National Savings"].map(
              (inv) => {
                const isSelected = selectedTag === inv;
                return (
                  <button
                    key={inv}
                    type="button"
                    onClick={() => setSelectedTag(inv)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1.5 border ${
                      isSelected
                        ? "bg-cyan-500 text-white font-semibold border-cyan-500 shadow-sm"
                        : "bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-ortho-border-light dark:border-ortho-border-dark hover:border-gray-400"
                    }`}
                  >
                    <span>{inv}</span>
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                );
              }
            )}
        </div>
      </div>

      {/* Optional Note field */}
      <div className="mb-5">
        <input
          type="text"
          placeholder="Note or description (e.g. Lunch with team, pantry, bonus)..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full text-xs bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl px-3.5 py-2.5 text-gray-800 dark:text-gray-200 placeholder-gray-400 outline-none focus:border-ortho-accent-emerald transition-colors font-sans"
        />
      </div>

      {/* Action Button */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        disabled={loading || amount <= 0}
        onClick={handleSaveTransaction}
        className={`w-full py-3.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 shadow-md transition-all ${
          successAnim ? "bg-green-500 text-white" : getButtonBg()
        }`}
      >
        {successAnim ? (
          <>
            <Check className="w-5 h-5 stroke-[2.5]" />
            <span>Recorded Successfully!</span>
          </>
        ) : loading ? (
          <div className="w-5 h-5 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <span>
              {txnType === "INCOME"
                ? `Add Income +৳ ${amount.toLocaleString()}`
                : txnType === "INVESTMENT"
                ? `Invest ৳ ${amount.toLocaleString()}`
                : `Spend ৳ ${amount.toLocaleString()}`}
            </span>
            <ChevronRight className="w-4 h-4 ml-1" />
          </>
        )}
      </motion.button>
    </div>
  );
}
