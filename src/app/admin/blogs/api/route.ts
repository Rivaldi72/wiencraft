import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { blogs } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET() {
  try {
    const rows = await db.select().from(blogs).orderBy(sql`created_at desc`);
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: "Gagal mengambil data blog." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await db.insert(blogs).values(body).returning();
    return NextResponse.json(result[0]);
  } catch (e) {
    return NextResponse.json({ error: "Gagal menyimpan blog." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...data } = body;
    const result = await db.update(blogs).set(data).where(eq(blogs.id, id)).returning();
    return NextResponse.json(result[0]);
  } catch (e) {
    return NextResponse.json({ error: "Gagal mengupdate blog." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    await db.delete(blogs).where(eq(blogs.id, id));
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Gagal menghapus blog." }, { status: 500 });
  }
}
