export type UserRole = "USER" | "SUPERADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  currency: string; // e.g. "BDT" or "$"
  monthlyBudget: number;
  createdAt: string;
  isSuspended?: boolean;
}

export type TransactionType = "EXPENSE" | "INCOME" | "INVESTMENT";

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  category?: string; // e.g. "Food & Groceries"
  source?: string;   // e.g. "Salary" (for Income) or "Bank DPS" (for Investment)
  note?: string;
  date: string;      // YYYY-MM-DD
  createdAt: string; // ISO datetime
}

export interface Category {
  id: string;
  userId?: string | null; // null for default/system
  name: string;
  icon: string;
  color?: string;
}

export interface IncomeSource {
  id: string;
  userId?: string | null;
  name: string;
  icon: string;
}

export type StockMarket = "WORLD" | "BANGLADESH";

export interface StockQuote {
  ticker: string;
  name: string;
  market: StockMarket;
  price: number;
  change: number;
  changePercent: number;
  currency: string; // "USD" or "BDT"
  volume: string;
  high24h: number;
  low24h: number;
  updatedAt: string;
}

export interface InvestmentOffer {
  id: string;
  bankName: string;
  title: string;
  type: "DPS" | "FDR" | "MUTUAL_FUND" | "BOND";
  interestRate: number; // e.g. 8.5
  tenure: string;       // e.g. "3 Years"
  minAmount: number;    // e.g. 1000
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  tag?: string;         // e.g. "Shariah Compliant", "High Yield"
  affiliateUrl: string;
  description: string;
  clicksCount: number;
  isActive: boolean;
}

export interface AIInsightResponse {
  advice: string;
  habitSummary: string;
  potentialSavings: number;
  actionableTips: string[];
  anomaliesDetected?: string[];
  generatedAt: string;
}

