import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { IncomeSource } from "@/lib/types";

export async function GET() {
  const session = await getCurrentUser();
  const db = readDb();
  return NextResponse.json({ sources: db.incomeSources });
}

export async function POST(req: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name, icon } = await req.json();
    if (!name?.trim()) {
      return NextResponse.json({ error: "Source name is required" }, { status: 400 });
    }

    const newSource: IncomeSource = {
      id: `src_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: session.userId,
      name: name.trim(),
      icon: icon || "Briefcase",
    };

    const db = readDb();
    db.incomeSources.push(newSource);
    writeDb(db);

    return NextResponse.json({ success: true, source: newSource });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create source" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id, name, icon } = await req.json();
    if (!id || !name?.trim()) {
      return NextResponse.json({ error: "Source ID and name are required" }, { status: 400 });
    }

    const db = readDb();
    const index = db.incomeSources.findIndex((s) => s.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Source not found" }, { status: 404 });
    }

    db.incomeSources[index].name = name.trim();
    if (icon) db.incomeSources[index].icon = icon;

    writeDb(db);
    return NextResponse.json({ success: true, source: db.incomeSources[index] });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update source" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Source ID is required" }, { status: 400 });

  const db = readDb();
  const initialLength = db.incomeSources.length;
  db.incomeSources = db.incomeSources.filter((s) => s.id !== id);

  if (db.incomeSources.length === initialLength) {
    return NextResponse.json({ error: "Source not found" }, { status: 404 });
  }

  writeDb(db);
  return NextResponse.json({ success: true, message: "Source deleted" });
}
