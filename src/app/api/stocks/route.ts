import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { StockMarket } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const market = searchParams.get("market") as StockMarket | null;
  const q = searchParams.get("q")?.toLowerCase();

  const db = readDb();
  let list = db.stocks;

  if (market) {
    list = list.filter((s) => s.market === market);
  }

  if (q) {
    list = list.filter(
      (s) =>
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q)
    );
  }

  // Micro-fluctuation to give realistic live market heartbeat
  const liveList = list.map((item) => {
    // Subtle tick between -0.15% to +0.15%
    const jitter = (Math.random() - 0.5) * 0.003;
    const adjustedPrice = Number((item.price * (1 + jitter)).toFixed(2));
    return {
      ...item,
      price: adjustedPrice,
      updatedAt: new Date().toISOString(),
    };
  });

  return NextResponse.json({ stocks: liveList });
}

