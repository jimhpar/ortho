import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET() {
  const session = await getCurrentUser();
  if (!session || session.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Unauthorized. Superadmin only." }, { status: 403 });
  }

  const db = readDb();
  const totalUsers = db.users.length;
  const activeUsers = db.users.filter((u) => !u.isSuspended).length;
  const totalTransactions = db.transactions.length;

  const totalExpenseVolume = db.transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncomeVolume = db.transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalInvestmentVolume = db.transactions
    .filter((t) => t.type === "INVESTMENT")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalAffiliateClicks = db.investmentOffers.reduce(
    (sum, o) => sum + (o.clicksCount || 0),
    0
  );

  return NextResponse.json({
    stats: {
      totalUsers,
      activeUsers,
      totalTransactions,
      totalExpenseVolume,
      totalIncomeVolume,
      totalInvestmentVolume,
      totalAffiliateClicks,
      totalActiveOffers: db.investmentOffers.filter((o) => o.isActive).length,
    },
  });
}

