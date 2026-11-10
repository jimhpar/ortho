import fs from "fs";
import path from "path";
import { User, Transaction, Category, IncomeSource, StockQuote, InvestmentOffer } from "./types";
import { hashPassword } from "./auth";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "ortho_db.json");

interface DatabaseSchema {
  users: User[];
  transactions: Transaction[];
  categories: Category[];
  incomeSources: IncomeSource[];
  stocks: StockQuote[];
  investmentOffers: InvestmentOffer[];
}

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0];

    const initialDb: DatabaseSchema = {
      users: [
        {
          id: "usr_admin",
          name: "Super Administrator",
          email: "admin@ortho.app",
          passwordHash: hashPassword("admin123"),
          role: "SUPERADMIN",
          currency: "BDT",
          monthlyBudget: 150000,
          createdAt: new Date().toISOString(),
        },
        {
          id: "usr_demo",
          name: "Tanvir Ahmed",
          email: "user@ortho.app",
          passwordHash: hashPassword("user123"),
          role: "USER",
          currency: "BDT",
          monthlyBudget: 50000,
          createdAt: new Date().toISOString(),
        },
      ],
      categories: [
        { id: "cat_1", userId: null, name: "Food & Dining", icon: "Utensils", color: "#F97316" },
        { id: "cat_2", userId: null, name: "Groceries & Market", icon: "ShoppingCart", color: "#10B981" },
        { id: "cat_3", userId: null, name: "Transportation & Fuel", icon: "Car", color: "#06B6D4" },
        { id: "cat_4", userId: null, name: "Bills & Utilities", icon: "Receipt", color: "#6366F1" },
        { id: "cat_5", userId: null, name: "Health & Medicine", icon: "HeartPulse", color: "#EC4899" },
        { id: "cat_6", userId: null, name: "Shopping & Lifestyle", icon: "ShoppingBag", color: "#8B5CF6" },
        { id: "cat_7", userId: null, name: "Education & Books", icon: "BookOpen", color: "#3B82F6" },
      ],
      incomeSources: [
        { id: "src_1", userId: null, name: "Monthly Salary", icon: "Briefcase" },
        { id: "src_2", userId: null, name: "Software Freelancing", icon: "Laptop" },
        { id: "src_3", userId: null, name: "Stock Dividend / Profit", icon: "TrendingUp" },
        { id: "src_4", userId: null, name: "Rental Income", icon: "Home" },
      ],
      transactions: [
        {
          id: "txn_1",
          userId: "usr_demo",
          type: "INCOME",
          amount: 65000,
          source: "Monthly Salary",
          note: "November Base Salary",
          date: threeDaysAgo,
          createdAt: new Date().toISOString(),
        },
        {
          id: "txn_2",
          userId: "usr_demo",
          type: "EXPENSE",
          amount: 450,
          category: "Food & Dining",
          note: "Lunch with team",
          date: today,
          createdAt: new Date().toISOString(),
        },
        {
          id: "txn_3",
          userId: "usr_demo",
          type: "EXPENSE",
          amount: 2800,
          category: "Groceries & Market",
          note: "Weekly vegetable & pantry shopping",
          date: yesterday,
          createdAt: new Date().toISOString(),
        },
        {
          id: "txn_4",
          userId: "usr_demo",
          type: "EXPENSE",
          amount: 1500,
          category: "Bills & Utilities",
          note: "Internet fiber bill payment",
          date: threeDaysAgo,
          createdAt: new Date().toISOString(),
        },
        {
          id: "txn_5",
          userId: "usr_demo",
          type: "INVESTMENT",
          amount: 5000,
          source: "City Bank Islamic DPS",
          note: "Monthly DPS Installment",
          date: yesterday,
          createdAt: new Date().toISOString(),
        },
      ],
      stocks: [
        // World Stocks
        {
          ticker: "AAPL",
          name: "Apple Inc.",
          market: "WORLD",
          price: 228.45,
          change: 3.25,
          changePercent: 1.44,
          currency: "USD",
          volume: "54.2M",
          high24h: 229.8,
          low24h: 225.1,
          updatedAt: new Date().toISOString(),
        },
        {
          ticker: "GOOGL",
          name: "Alphabet Inc. (Google)",
          market: "WORLD",
          price: 176.82,
          change: 2.14,
          changePercent: 1.22,
          currency: "USD",
          volume: "28.9M",
          high24h: 178.5,
          low24h: 174.9,
          updatedAt: new Date().toISOString(),
        },
        {
          ticker: "NVDA",
          name: "NVIDIA Corporation",
          market: "WORLD",
          price: 145.6,
          change: -1.85,
          changePercent: -1.25,
          currency: "USD",
          volume: "76.4M",
          high24h: 148.2,
          low24h: 144.1,
          updatedAt: new Date().toISOString(),
        },
        {
          ticker: "TSLA",
          name: "Tesla, Inc.",
          market: "WORLD",
          price: 312.15,
          change: 14.8,
          changePercent: 4.97,
          currency: "USD",
          volume: "88.1M",
          high24h: 315.0,
          low24h: 298.5,
          updatedAt: new Date().toISOString(),
        },
        {
          ticker: "S&P 500",
          name: "S&P 500 Index",
          market: "WORLD",
          price: 5985.3,
          change: 22.4,
          changePercent: 0.38,
          currency: "USD",
          volume: "3.8B",
          high24h: 5998.0,
          low24h: 5960.0,
          updatedAt: new Date().toISOString(),
        },
        // Bangladesh Stocks (DSE)
        {
          ticker: "GP",
          name: "Grameenphone Ltd.",
          market: "BANGLADESH",
          price: 314.5,
          change: 4.2,
          changePercent: 1.35,
          currency: "BDT",
          volume: "1.4M",
          high24h: 318.0,
          low24h: 310.0,
          updatedAt: new Date().toISOString(),
        },
        {
          ticker: "BATBC",
          name: "British American Tobacco BD",
          market: "BANGLADESH",
          price: 412.0,
          change: -3.5,
          changePercent: -0.84,
          currency: "BDT",
          volume: "890K",
          high24h: 418.5,
          low24h: 409.0,
          updatedAt: new Date().toISOString(),
        },
        {
          ticker: "SQURPHARMA",
          name: "Square Pharmaceuticals PLC",
          market: "BANGLADESH",
          price: 228.6,
          change: 1.8,
          changePercent: 0.79,
          currency: "BDT",
          volume: "2.1M",
          high24h: 230.0,
          low24h: 226.5,
          updatedAt: new Date().toISOString(),
        },
        {
          ticker: "BRACBANK",
          name: "BRAC Bank PLC",
          market: "BANGLADESH",
          price: 58.4,
          change: 1.2,
          changePercent: 2.1,
          currency: "BDT",
          volume: "4.5M",
          high24h: 59.2,
          low24h: 56.8,
          updatedAt: new Date().toISOString(),
        },
        {
          ticker: "BEXIMCO",
          name: "Beximco Limited",
          market: "BANGLADESH",
          price: 115.6,
          change: -0.4,
          changePercent: -0.34,
          currency: "BDT",
          volume: "1.8M",
          high24h: 117.0,
          low24h: 114.8,
          updatedAt: new Date().toISOString(),
        },
      ],
      investmentOffers: [
        {
          id: "off_1",
          bankName: "BRAC Bank PLC",
          title: "Prothom Fixed Deposit (FDR)",
          type: "FDR",
          interestRate: 8.75,
          tenure: "1 Year - 3 Years",
          minAmount: 50000,
          riskLevel: "LOW",
          tag: "Guaranteed Return",
          affiliateUrl: "https://www.bracbank.com",
          description: "Earn attractive profit with flexible quarterly or monthly interest payout directly into your account.",
          clicksCount: 342,
          isActive: true,
        },
        {
          id: "off_2",
          bankName: "City Bank Islamic",
          title: "Mudaraba Monthly DPS Scheme",
          type: "DPS",
          interestRate: 9.2,
          tenure: "3 to 5 Years",
          minAmount: 1000,
          riskLevel: "LOW",
          tag: "100% Shariah Compliant",
          affiliateUrl: "https://www.thecitybank.com",
          description: "Disciplined monthly savings under Islamic Shariah principles with high expected profit rate.",
          clicksCount: 521,
          isActive: true,
        },
        {
          id: "off_3",
          bankName: "IDLC Finance",
          title: "IDLC Balanced Mutual Fund",
          type: "MUTUAL_FUND",
          interestRate: 11.5,
          tenure: "Flexible Open-Ended",
          minAmount: 5000,
          riskLevel: "MEDIUM",
          tag: "High Capital Growth",
          affiliateUrl: "https://idlc.com",
          description: "Professionally managed portfolio of top DSE stocks & fixed income assets aiming for long-term compound growth.",
          clicksCount: 288,
          isActive: true,
        },
        {
          id: "off_4",
          bankName: "Eastern Bank Ltd (EBL)",
          title: "EBL Max Saver DPS",
          type: "DPS",
          interestRate: 8.9,
          tenure: "5 Years",
          minAmount: 2000,
          riskLevel: "LOW",
          tag: "Popular Choice",
          affiliateUrl: "https://www.ebl.com.bd",
          description: "High yielding deposit pension scheme with complimentary life insurance coverage.",
          clicksCount: 195,
          isActive: true,
        },
      ],
    };

    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf-8");
  }
}

export function readDb(): DatabaseSchema {
  ensureDbFile();
  const content = fs.readFileSync(DB_FILE, "utf-8");
  return JSON.parse(content) as DatabaseSchema;
}

export function writeDb(data: DatabaseSchema): void {
  ensureDbFile();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

