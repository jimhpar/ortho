import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { InvestmentOffer } from "@/lib/types";

export async function GET() {
  const db = readDb();
  const offers = db.investmentOffers.filter((o) => o.isActive);
  return NextResponse.json({ offers });
}

// Track affiliate click
export async function POST(req: Request) {
  try {
    const { offerId } = await req.json();
    if (!offerId) return NextResponse.json({ error: "Offer ID required" }, { status: 400 });

    const db = readDb();
    const offer = db.investmentOffers.find((o) => o.id === offerId);
    if (offer) {
      offer.clicksCount = (offer.clicksCount || 0) + 1;
      writeDb(db);
      return NextResponse.json({ success: true, clicksCount: offer.clicksCount });
    }

    return NextResponse.json({ error: "Offer not found" }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to track click" }, { status: 500 });
  }
}

// Admin offer management (Add/Update)
export async function PUT(req: Request) {
  const session = await getCurrentUser();
  if (!session || session.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Superadmin access required" }, { status: 403 });
  }

  try {
    const body: Partial<InvestmentOffer> = await req.json();
    const db = readDb();

    if (body.id) {
      const index = db.investmentOffers.findIndex((o) => o.id === body.id);
      if (index === -1) return NextResponse.json({ error: "Offer not found" }, { status: 404 });
      db.investmentOffers[index] = { ...db.investmentOffers[index], ...body };
      writeDb(db);
      return NextResponse.json({ success: true, offer: db.investmentOffers[index] });
    } else {
      const newOffer: InvestmentOffer = {
        id: `off_${Date.now()}`,
        bankName: body.bankName || "Partner Bank",
        title: body.title || "New Scheme",
        type: body.type || "DPS",
        interestRate: Number(body.interestRate) || 8.0,
        tenure: body.tenure || "3 Years",
        minAmount: Number(body.minAmount) || 1000,
        riskLevel: body.riskLevel || "LOW",
        tag: body.tag || "New",
        affiliateUrl: body.affiliateUrl || "https://example.com",
        description: body.description || "",
        clicksCount: 0,
        isActive: true,
      };
      db.investmentOffers.push(newOffer);
      writeDb(db);
      return NextResponse.json({ success: true, offer: newOffer });
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to manage offer" }, { status: 500 });
  }
}

