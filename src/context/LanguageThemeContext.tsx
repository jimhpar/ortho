"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type ThemeMode = "light" | "dark";
export type LanguageMode = "en" | "bn";

interface LanguageThemeContextType {
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  language: LanguageMode;
  setLanguage: (l: LanguageMode) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations: Record<LanguageMode, Record<string, string>> = {
  en: {
    // Nav & Common
    dashboard: "Dashboard",
    analytics: "Analytics",
    instantSpend: "Instant Spend",
    history: "History",
    profile: "Profile & Settings",
    calendar: "Calendar & Day History",
    stocks: "Stock Market",
    categories: "Categories",
    sources: "Income Sources",
    bankOffers: "Bank Offers",
    logout: "Sign Out",
    welcome: "Welcome",
    personalFinanceHub: "Minimalist Personal Finance",

    // Dashboard
    todaySpend: "Today's Spent",
    remainingBudget: "Remaining Budget",
    totalIncome: "Total Monthly Income",
    totalInvest: "Savings & Investments",
    instantSpendTitle: "Instant Expense Entry (TK Ribbon Meter)",
    instantSpendSubtitle: "Slide the horizontal ruler or tap the number to enter exact amount",
    recentActivity: "Recent Activity",
    viewAll: "View All",
    noTransactionsYet: "No transactions recorded yet.",

    // AI Insights
    aiInsights: "AI Insights",
    aiSubtitle: "Personalized spending analysis & smart savings advice",
    refreshAi: "Refresh Analysis",
    analyzingAi: "AI is analyzing your financial patterns...",
    potentialSavings: "Potential Savings",
    actionableTips: "Actionable Tips",

    // Analytics Page
    analyticsTitle: "Financial Analytics",
    analyticsSubtitle: "Cashflow distribution, spending ratio & category breakdown",
    selectMonth: "Month",
    cashflowDistribution: "Cashflow Distribution",
    expenseRatio: "Expenses",
    investRatio: "Investments",
    savingsRatio: "Net Savings",
    categoryBreakdown: "Category Breakdown",
    totalExpenseLabel: "Total Expenses",
    noExpensesFound: "No expenses recorded for this month.",

    // History Page
    historyTitle: "Monthly Transaction History",
    historySubtitle: "Complete statement of this month's expenses, income, and investments",
    monthSelector: "Select Month",
    totalMonthIncome: "Total Income",
    totalMonthExpense: "Total Expense",
    totalMonthInvest: "Total Investment",
    allFilter: "All",
    expenseFilter: "Expenses",
    incomeFilter: "Income",
    investFilter: "Investments",
    searchPlaceholder: "Search by category, source, note or amount...",
    noRecordsFound: "No transactions found matching your criteria.",
    clickToView: "Click to View Details",
    transactionDetails: "Transaction Details",
    editTransaction: "Edit Transaction",
    recordId: "Record ID",
    saveChanges: "Save Changes",
    deleteRecord: "Delete Record",
    deleteConfirm: "Are you sure you want to delete this transaction record?",

    // Bank Investment Hub
    investHubTitle: "Partner Bank Investment Hub",
    investHubSubtitle: "Curated high-yield DPS, FDR & Mutual Fund schemes from premier banks",
    allSchemes: "All Schemes",
    dpsFilter: "DPS",
    fdrFilter: "FDR",
    mutualFundFilter: "Mutual Funds",
    interestRate: "Annual Profit / Return",
    tenure: "Tenure",
    risk: "Risk Level",
    applyOrView: "Apply / View Details",
    noOffersFound: "No schemes available at the moment.",

    // Calendar & Day History
    calendarTitle: "Interactive Financial Calendar",
    calendarSubtitle: "Inspect past day-wise spending, add historical records, and edit entries",
    dailySummaryFor: "Daily Summary for",
    addSpendForDate: "Add Spend on this Date",
    noDayEntries: "No records recorded on this date.",

    // Stocks Page
    stockHubTitle: "Live Stock Market Hub",
    stockHubSubtitle: "Real-time market quotes for global tech and Dhaka Stock Exchange (DSE)",
    worldTab: "World Stocks",
    bdTab: "Bangladesh (DSE)",
    stockSearch: "Search stocks (e.g. GP, AAPL, SQUR)...",
    volume: "Volume",

    // Categories & Sources Management
    manageCategoriesTitle: "Manage Spending Categories",
    manageCategoriesSubtitle: "Add, rename, or delete your custom and default expense categories",
    manageSourcesTitle: "Manage Income Sources",
    manageSourcesSubtitle: "Add, rename, or delete your income and revenue streams",
    newCategory: "New Category...",
    newSource: "New Income Source...",
    addCategory: "Add Category",
    addSource: "Add Source",

    // General Actions
    spend: "Spend",
    addIncome: "Add Income",
    invest: "Invest",
    edit: "Edit",
    delete: "Delete",
    save: "Save",
    cancel: "Cancel",
    add: "Add",
    date: "Date",
    note: "Note / Description",
    amount: "Amount",
    category: "Category",
    source: "Source",
    type: "Type",

    // Settings
    themeSettings: "Appearance & Theme",
    languageSettings: "Language Preference",
    lightMode: "Light Mode (Default)",
    darkMode: "Dark Mode",
    english: "English (Default)",
    bengali: "বাংলা (Bengali)",
    currency: "Currency",
    monthlyBudget: "Monthly Budget Target",
    homescreenWidget: "Device Homescreen Widget & PWA",
  },
  bn: {
    // Nav & Common
    dashboard: "ড্যাশবোর্ড",
    analytics: "অ্যানালিটিক্স",
    instantSpend: "ইনস্ট্যান্ট খরচ",
    history: "হিস্টোরি",
    profile: "প্রোফাইল ও সেটিংস",
    calendar: "ক্যালেন্ডার ও হিস্টোরি",
    stocks: "স্টক মার্কেট",
    categories: "ক্যাটাগরি",
    sources: "আয়ের উৎস",
    bankOffers: "ব্যাংক অফার",
    logout: "লগআউট",
    welcome: "স্বাগতম",
    personalFinanceHub: "সহজ ও আধুনিক অর্থ ব্যবস্থাপনা",

    // Dashboard
    todaySpend: "আজকের মোট খরচ",
    remainingBudget: "বাজেট অবশিষ্ট",
    totalIncome: "চলতি মাসের মোট আয়",
    totalInvest: "মোট সঞ্চয় ও বিনিয়োগ",
    instantSpendTitle: "ইনস্ট্যান্ট খরচ এন্ট্রি (TK Ribbon Meter)",
    instantSpendSubtitle: "স্ক্রিনশটের মতো রুলার স্লাইড করে অথবা সংখ্যায় ক্লিক করে সরাসরি টাকা এন্ট্রি দিন",
    recentActivity: "সাম্প্রতিক লেনদেনসমূহ",
    viewAll: "সব দেখুন",
    noTransactionsYet: "এখনও কোনো লেনদেন রেকর্ড নেই।",

    // AI Insights
    aiInsights: "AI Insights (অর্থ এআই)",
    aiSubtitle: "ব্যক্তিগত ব্যয় বিশ্লেষণ ও স্মার্ট সঞ্চয় পরামর্শ",
    refreshAi: "রিফ্রেশ করুন",
    analyzingAi: "এআই আপনার খরচের প্যাটার্ন বিশ্লেষণ করছে...",
    potentialSavings: "সম্ভাব্য সঞ্চয়",
    actionableTips: "করণীয় টিপস",

    // Analytics Page
    analyticsTitle: "ফিন্যান্সিয়াল অ্যানালিটিক্স",
    analyticsSubtitle: "ব্যয়, আয় ও ক্যাটাগরিভিত্তিক বিশদ পরিসংখ্যান",
    selectMonth: "মাস নির্বাচন",
    cashflowDistribution: "আয় ও ব্যয়ের অনুপাত (Cashflow Distribution)",
    expenseRatio: "খরচ",
    investRatio: "বিনিয়োগ",
    savingsRatio: "নিট সঞ্চয়",
    categoryBreakdown: "খাতভিত্তিক খরচের তালিকা",
    totalExpenseLabel: "মোট খরচ",
    noExpensesFound: "এই মাসে কোনো খরচের হিসাব নেই।",

    // History Page
    historyTitle: "চলতি মাসের ট্রানজাকশন হিস্টোরি",
    historySubtitle: "এই মাসের সমস্ত খরচ, আয় ও বিনিয়োগের বিবরণী",
    monthSelector: "মাস নির্বাচন",
    totalMonthIncome: "মোট আয়",
    totalMonthExpense: "মোট খরচ",
    totalMonthInvest: "মোট বিনিয়োগ",
    allFilter: "সব (All)",
    expenseFilter: "খরচ (Expense)",
    incomeFilter: "আয় (Income)",
    investFilter: "বিনিয়োগ (Invest)",
    searchPlaceholder: "খাত, উৎস, নোট বা টাকার অংকে খুঁজুন...",
    noRecordsFound: "কোনো লেনদেন রেকর্ড পাওয়া যায়নি।",
    clickToView: "ক্লিক করে বিবরণ দেখুন",
    transactionDetails: "লেনদেনের বিস্তারিত বিবরণ",
    editTransaction: "লেনদেন সম্পাদনা করুন",
    recordId: "রেকর্ড আইডি",
    saveChanges: "পরিবর্তন সংরক্ষণ করুন",
    deleteRecord: "রেকর্ড মুছে ফেলুন",
    deleteConfirm: "আপনি কি নিশ্চিতভাবে এই লেনদেনটি মুছে ফেলতে চান?",

    // Bank Investment Hub
    investHubTitle: "পার্টনার ব্যাংক ইনভেস্টমেন্ট হাব",
    investHubSubtitle: "স্বনামধন্য ব্যাংকের সেরা মুনাফার ডিপিএস, এফডিআর ও মিউচুয়াল ফান্ড অফার",
    allSchemes: "সকল স্কিম",
    dpsFilter: "ডিপিএস (DPS)",
    fdrFilter: "এফডিআর (FDR)",
    mutualFundFilter: "মিউচুয়াল ফান্ড",
    interestRate: "বার্ষিক মুনাফা হার",
    tenure: "মেয়াদ",
    risk: "ঝুঁকি লেভেল",
    applyOrView: "আবেদন বা বিস্তারিত দেখুন",
    noOffersFound: "বর্তমানে কোনো স্কিম অফার নেই।",

    // Calendar & Day History
    calendarTitle: "ইন্টারেক্টিভ ক্যালেন্ডার হিস্টোরি",
    calendarSubtitle: "দিনভিত্তিক অতীতের খরচের হিসাব দেখুন ও নতুন এন্ট্রি দিন",
    dailySummaryFor: "তারিখের হিসাব:",
    addSpendForDate: "এই তারিখে খরচ যোগ",
    noDayEntries: "এই তারিখে কোনো খরচ বা আয় রেকর্ড নেই।",

    // Stocks Page
    stockHubTitle: "লাইভ স্টক মার্কেট হাব",
    stockHubSubtitle: "আন্তর্জাতিক টেক স্টক এবং ঢাকা স্টক এক্সচেঞ্জ (DSE) রিয়েল-টাইম তথ্য",
    worldTab: "আন্তর্জাতিক শেয়ার বাজার",
    bdTab: "বাংলাদেশ (DSE)",
    stockSearch: "স্টক খুঁজুন (e.g. GP, AAPL, SQUR)...",
    volume: "ভলিউম",

    // Categories & Sources Management
    manageCategoriesTitle: "খরচের ক্যাটাগরি ম্যানেজমেন্ট",
    manageCategoriesSubtitle: "নতুন ক্যাটাগরি তৈরি, এডিট বা ডিলিট করুন",
    manageSourcesTitle: "আয়ের উৎস ম্যানেজমেন্ট",
    manageSourcesSubtitle: "আয়ের নতুন উৎস তৈরি, এডিট বা ডিলিট করুন",
    newCategory: "নতুন ক্যাটাগরি...",
    newSource: "নতুন আয়ের উৎস...",
    addCategory: "ক্যাটাগরি যোগ",
    addSource: "উৎস যোগ",

    // General Actions
    spend: "খরচ",
    addIncome: "আয় যোগ",
    invest: "বিনিয়োগ",
    edit: "এডিট",
    delete: "মুছে ফেলুন",
    save: "সংরক্ষণ",
    cancel: "বাতিল",
    add: "যোগ",
    date: "তারিখ",
    note: "নোট বা বিবরণ",
    amount: "পরিমাণ",
    category: "ক্যাটাগরি",
    source: "উৎস",
    type: "ধরণ",

    // Settings
    themeSettings: "থিম ও ডিসপ্লে",
    languageSettings: "ভাষার পছন্দ",
    lightMode: "লাইট মোড (ডিফল্ট)",
    darkMode: "ডার্ক মোড",
    english: "English",
    bengali: "বাংলা",
    currency: "মুদ্রা",
    monthlyBudget: "মাসিক বাজেট টার্গেট",
    homescreenWidget: "ডিভাইস হোমস্ক্রিন উইজেট ও PWA",
  },
};

const LanguageThemeContext = createContext<LanguageThemeContextType>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
  language: "en",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (k) => k,
});

export function LanguageThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [language, setLanguageState] = useState<LanguageMode>("en");
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("ortho_theme") as ThemeMode | null;
    const savedLang = localStorage.getItem("ortho_lang") as LanguageMode | null;

    if (savedTheme === "dark" || savedTheme === "light") {
      setThemeState(savedTheme);
      applyTheme(savedTheme);
    } else {
      setThemeState("light");
      applyTheme("light");
    }

    if (savedLang === "bn" || savedLang === "en") {
      setLanguageState(savedLang);
    } else {
      setLanguageState("en");
    }

    setMounted(true);
  }, []);

  const applyTheme = (mode: ThemeMode) => {
    const root = document.documentElement;
    if (mode === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.add("light");
      root.classList.remove("dark");
    }
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    localStorage.setItem("ortho_theme", mode);
    applyTheme(mode);
  };

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
  };

  const setLanguage = (lang: LanguageMode) => {
    setLanguageState(lang);
    localStorage.setItem("ortho_lang", lang);
  };

  const toggleLanguage = () => {
    const next = language === "en" ? "bn" : "en";
    setLanguage(next);
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || translations["en"]?.[key] || key;
  };

  return (
    <LanguageThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        toggleLanguage,
        t,
      }}
    >
      {children}
    </LanguageThemeContext.Provider>
  );
}

export function useLanguageTheme() {
  return useContext(LanguageThemeContext);
}
