import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { resolveSafeMediaFile } from "@/server/media/storage";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await context.params;
  const resolved = await resolveSafeMediaFile(segments);

  if (!resolved) {
    return NextResponse.json({ error: "Media tidak ditemukan." }, { status: 404 });
  }

  try {
    const buffer = await fs.readFile(resolved.filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": resolved.contentType,
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Media tidak ditemukan." }, { status: 404 });
  }
}
