import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { Transaction } from "@/lib/types";

export async function GET(req: Request) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const dateParam = searchParams.get("date"); // YYYY-MM-DD
  const monthParam = searchParams.get("month"); // YYYY-MM
  const typeParam = searchParams.get("type"); // EXPENSE, INCOME, INVESTMENT

  const db = readDb();
  let userTxns = db.transactions.filter((t) => t.userId === session.userId);

  if (dateParam) {
    userTxns = userTxns.filter((t) => t.date === dateParam);
  } else if (monthParam) {
    userTxns = userTxns.filter((t) => t.date.startsWith(monthParam));
  }

  if (typeParam) {
    userTxns = userTxns.filter((t) => t.type === typeParam);
  }

  // Sort descending by date, then createdAt
  userTxns.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ transactions: userTxns });
}

export async function POST(req: Request) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { type, amount, category, source, note, date } = await req.json();

    if (!amount || Number(amount) <= 0) {
      return NextResponse.json({ error: "Valid amount is required." }, { status: 400 });
    }

    const txDate = date || new Date().toISOString().split("T")[0];

    const newTxn: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: session.userId,
      type: type || "EXPENSE",
      amount: Number(amount),
      category: category?.trim() || undefined,
      source: source?.trim() || undefined,
      note: note?.trim() || undefined,
      date: txDate,
      createdAt: new Date().toISOString(),
    };

    const db = readDb();
    db.transactions.unshift(newTxn);
    writeDb(db);

    return NextResponse.json({ success: true, transaction: newTxn });
  } catch (error) {
    console.error("Add transaction error:", error);
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, amount, category, source, note, date, type } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Transaction ID is required." }, { status: 400 });
    }

    const db = readDb();
    const index = db.transactions.findIndex((t) => t.id === id && t.userId === session.userId);
    if (index === -1) {
      return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
    }

    if (amount !== undefined) db.transactions[index].amount = Number(amount);
    if (category !== undefined) db.transactions[index].category = category;
    if (source !== undefined) db.transactions[index].source = source;
    if (note !== undefined) db.transactions[index].note = note;
    if (date !== undefined) db.transactions[index].date = date;
    if (type !== undefined) db.transactions[index].type = type;

    writeDb(db);

    return NextResponse.json({ success: true, transaction: db.transactions[index] });
  } catch (error) {
    console.error("Update transaction error:", error);
    return NextResponse.json({ error: "Failed to update transaction" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Transaction ID is required" }, { status: 400 });
  }

  const db = readDb();
  const initialLength = db.transactions.length;
  db.transactions = db.transactions.filter((t) => !(t.id === id && t.userId === session.userId));

  if (db.transactions.length === initialLength) {
    return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
  }

  writeDb(db);
  return NextResponse.json({ success: true, message: "Transaction deleted" });
}

