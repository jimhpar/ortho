import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const session = await getCurrentUser();
  if (!session || session.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Unauthorized. Superadmin only." }, { status: 403 });
  }

  const db = readDb();
  // Don't send password hashes
  const users = db.users.map((u) => {
    const txnCount = db.transactions.filter((t) => t.userId === u.id).length;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      currency: u.currency,
      monthlyBudget: u.monthlyBudget,
      createdAt: u.createdAt,
      isSuspended: !!u.isSuspended,
      transactionsCount: txnCount,
    };
  });

  return NextResponse.json({ users });
}

export async function PUT(req: Request) {
  const session = await getCurrentUser();
  if (!session || session.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Unauthorized. Superadmin only." }, { status: 403 });
  }

  try {
    const { userId, role, isSuspended, monthlyBudget } = await req.json();
    if (!userId) return NextResponse.json({ error: "User ID required" }, { status: 400 });

    const db = readDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Protect self from suspending or demoting self
    if (user.id === session.userId && (isSuspended === true || role === "USER")) {
      return NextResponse.json({ error: "You cannot suspend or demote yourself." }, { status: 400 });
    }

    if (role !== undefined) user.role = role;
    if (isSuspended !== undefined) user.isSuspended = isSuspended;
    if (monthlyBudget !== undefined) user.monthlyBudget = Number(monthlyBudget);

    writeDb(db);
    return NextResponse.json({ success: true, user });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getCurrentUser();
  if (!session || session.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "Unauthorized. Superadmin only." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "User ID required" }, { status: 400 });

  if (userId === session.userId) {
    return NextResponse.json({ error: "Cannot delete yourself." }, { status: 400 });
  }

  const db = readDb();
  db.users = db.users.filter((u) => u.id !== userId);
  db.transactions = db.transactions.filter((t) => t.userId !== userId);
  writeDb(db);

  return NextResponse.json({ success: true, message: "User and related transactions deleted" });
}

