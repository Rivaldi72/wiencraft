import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET() {
  try {
    const rows = await db.select().from(products).orderBy(sql`created_at desc`);
    return NextResponse.json(rows);
  } catch (e) {
    return NextResponse.json({ error: "Gagal mengambil data produk." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await db.insert(products).values(body).returning();
    return NextResponse.json(result[0]);
  } catch (e) {
    return NextResponse.json({ error: "Gagal menyimpan produk." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...data } = body;
    const result = await db.update(products).set(data).where(eq(products.id, id)).returning();
    return NextResponse.json(result[0]);
  } catch (e) {
    return NextResponse.json({ error: "Gagal mengupdate produk." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    await db.delete(products).where(eq(products.id, id));
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Gagal menghapus produk." }, { status: 500 });
  }
}
