import { NextResponse } from "next/server";
import { getSession } from "@/server/auth/session";
import { MediaValidationError, saveUploadedImage } from "@/server/media/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { error: "Sesi tidak valid. Silakan login sebagai admin." },
      { status: 401 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar wajib diunggah pada field 'file'." },
        { status: 400 },
      );
    }

    const saved = await saveUploadedImage(file);
    return NextResponse.json(saved, { status: 200 });
  } catch (err) {
    if (err instanceof MediaValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Gagal memproses file gambar. Pastikan file tidak rusak." },
      { status: 400 },
    );
  }
}
