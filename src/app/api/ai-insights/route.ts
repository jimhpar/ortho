import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === session.userId);
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const txns = db.transactions.filter(
    (t) => t.userId === session.userId && t.date.startsWith(currentMonth)
  );

  const totalIncome = txns
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = txns
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalInvestment = txns
    .filter((t) => t.type === "INVESTMENT")
    .reduce((sum, t) => sum + t.amount, 0);

  // Category breakdown
  const categoryExpenses: Record<string, number> = {};
  txns
    .filter((t) => t.type === "EXPENSE")
    .forEach((t) => {
      const cat = t.category || "Uncategorized";
      categoryExpenses[cat] = (categoryExpenses[cat] || 0) + t.amount;
    });

  const budget = user?.monthlyBudget || 50000;
  const savingsRate = totalIncome > 0 ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1) : "0";

  let aiAdvice = "";
  let habitSummary = "";
  let potentialSavings = 0;
  let actionableTips: string[] = [];

  // Try calling Gemini API if key is present
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `
You are 'অর্থ এআই' (Ortho AI), a modern personal finance advisor for a Bangladeshi user.
Here is the user's financial breakdown for this month (${currentMonth}):
- Monthly Budget: ৳ ${budget}
- Total Income: ৳ ${totalIncome}
- Total Expenses: ৳ ${totalExpense}
- Total Investments: ৳ ${totalInvestment}
- Category Expenses: ${JSON.stringify(categoryExpenses)}
- Savings Rate: ${savingsRate}%

Analyze their spending habit with high precision and minimalism.
Provide output in valid JSON format with the following exact keys:
{
  "habitSummary": "Short 2-sentence summary in Bengali (Bangla) of their spending behavior",
  "advice": "1 or 2 constructive recommendations in Bengali",
  "potentialSavings": numeric estimated amount in BDT they could save,
  "actionableTips": ["Tip 1 in Bengali", "Tip 2 in Bengali", "Tip 3 in Bengali"]
}
`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        habitSummary = parsed.habitSummary;
        aiAdvice = parsed.advice;
        potentialSavings = parsed.potentialSavings || Math.round(totalExpense * 0.15);
        actionableTips = parsed.actionableTips || [];
      }
    } catch (e) {
      console.warn("Gemini call failed or timed out, using smart heuristic:", e);
    }
  }

  // Fallback to intelligent deterministic financial heuristic if AI key isn't provided or errored
  if (!habitSummary) {
    const highestCategory = Object.entries(categoryExpenses).sort((a, b) => b[1] - a[1])[0];
    const topCatName = highestCategory ? highestCategory[0] : "দৈনন্দিন খরচ";
    const topCatAmount = highestCategory ? highestCategory[1] : 0;

    potentialSavings = Math.round(totalExpense * 0.15);

    if (totalExpense > budget * 0.8) {
      habitSummary = `চলতি মাসে আপনার খরচের পরিমাণ বাজেটের ${Math.round((totalExpense / budget) * 100)}% ছুঁয়েছে। সবচেয়ে বেশি খরচ হয়েছে '${topCatName}' খাতে (৳ ${topCatAmount.toLocaleString()})।`;
      aiAdvice = `মাসের বাকি দিনগুলোতে অপ্রয়োজনীয় ডাইনিং ও কেনাকাটা সীমিত রেখে আপনি প্রায় ৳ ${potentialSavings.toLocaleString()} সঞ্চয় করতে পারেন।`;
      actionableTips = [
        `'${topCatName}' খাতে সাপ্তাহিক সীমা নির্ধারণ করুন।`,
        "অতিরিক্ত অনলাইন অর্ডারের বদলে হোমমেড ফুড ও সাপ্তাহিক বাজার প্ল্যান ফলো করুন।",
        "জরুরি ফান্ড ও ডিপিএস-এ প্রতি মাসের শুরুতে নির্দিষ্ট অর্থ সরিয়ে রাখুন।",
      ];
    } else {
      habitSummary = `চমৎকার নিয়ন্ত্রণ! চলতি মাসে আপনার সেভিংস রেট প্রায় ${savingsRate}%। ব্যয়ের ক্ষেত্রে সুষম ভারসাম্য বজায় রয়েছে।`;
      aiAdvice = `অলস অর্থ ফেলে না রেখে ব্যাংক ডিপিএস বা মিউচুয়াল ফান্ডে নিয়মিত বিনিয়োগ করলে চক্রবৃদ্ধি মুনাফা বৃদ্ধি পাবে।`;
      actionableTips = [
        "প্রতি মাসে ইনকামের অন্তত ২০% স্বয়ংক্রিয়ভাবে ইনভেস্টমেন্টে ট্রান্সফার করুন।",
        "অনাকাঙ্ক্ষিত খরচের জন্য ৩-৬ মাসের ইমার্জেন্সি ফান্ড প্রস্তুত রাখুন।",
        "ব্যাংকের আকর্ষণীয় মুনাফা স্কিমগুলো ঘুরে দেখুন।",
      ];
    }
  }

  return NextResponse.json({
    habitSummary,
    advice: aiAdvice,
    potentialSavings,
    actionableTips,
    generatedAt: new Date().toISOString(),
    metrics: {
      totalIncome,
      totalExpense,
      totalInvestment,
      budget,
      savingsRate: `${savingsRate}%`,
      categoryExpenses,
    },
  });
}

