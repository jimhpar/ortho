import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { Category } from "@/lib/types";

export async function GET() {
  const session = await getCurrentUser();
  const db = readDb();
  // Return all active categories
  const categories = db.categories;
  return NextResponse.json({ categories });
}

export async function POST(req: Request) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, icon, color } = await req.json();
    if (!name?.trim()) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }

    const newCategory: Category = {
      id: `cat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: session.userId,
      name: name.trim(),
      icon: icon || "Tag",
      color: color || "#10B981",
    };

    const db = readDb();
    db.categories.push(newCategory);
    writeDb(db);

    return NextResponse.json({ success: true, category: newCategory });
  } catch (error) {
    console.error("Add category error:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id, name, icon, color } = await req.json();
    if (!id || !name?.trim()) {
      return NextResponse.json({ error: "Category ID and name are required" }, { status: 400 });
    }

    const db = readDb();
    const index = db.categories.findIndex((c) => c.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    db.categories[index].name = name.trim();
    if (icon) db.categories[index].icon = icon;
    if (color) db.categories[index].color = color;

    writeDb(db);
    return NextResponse.json({ success: true, category: db.categories[index] });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getCurrentUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Category ID is required" }, { status: 400 });

  const db = readDb();
  const initialCount = db.categories.length;
  db.categories = db.categories.filter((c) => c.id !== id);

  if (db.categories.length === initialCount) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  writeDb(db);
  return NextResponse.json({ success: true, message: "Category deleted" });
}
