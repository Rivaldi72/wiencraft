import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { blogs, categories, products } from "@/db/schema";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_IMAGE_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif", "heif"]);
const MEDIA_URL_PREFIX = "/api/media/";
const SAFE_SEGMENT_REGEX = /^[a-zA-Z0-9._-]+$/;

const CONTENT_TYPE_BY_EXT: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

export class MediaValidationError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "MediaValidationError";
    this.status = status;
  }
}

export function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim();
  return configured ? path.resolve(configured) : path.resolve(process.cwd(), "data/uploads");
}

export interface SavedMediaResult {
  url: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export async function saveUploadedImage(file: File): Promise<SavedMediaResult> {
  if (!(file instanceof File) || file.size === 0) {
    throw new MediaValidationError("File gambar tidak ditemukan atau kosong.", 400);
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new MediaValidationError("Ukuran gambar maksimal 10 MB.", 413);
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());

  let metadata: Metadata;
  try {
    metadata = await sharp(inputBuffer, { failOn: "error" }).metadata();
  } catch {
    throw new MediaValidationError("File bukan gambar yang valid atau file rusak.", 400);
  }

  if (!metadata.format || !ALLOWED_IMAGE_FORMATS.has(metadata.format)) {
    throw new MediaValidationError(
      "Format gambar tidak didukung. Gunakan JPG, PNG, WebP, AVIF, GIF, atau HEIF.",
      400,
    );
  }

  // .rotate() auto-orients based on EXIF; sharp strips metadata by default.
  const { data: outputBuffer, info } = await sharp(inputBuffer, { failOn: "error" })
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const filename = `${crypto.randomUUID()}.webp`;

  const uploadDir = getUploadDir();
  const targetDir = path.resolve(uploadDir, year, month);
  if (!targetDir.startsWith(uploadDir + path.sep)) {
    throw new MediaValidationError("Direktori penyimpanan tidak valid.", 400);
  }

  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.resolve(targetDir, filename);
  if (!targetPath.startsWith(uploadDir + path.sep)) {
    throw new MediaValidationError("Lokasi file tidak valid.", 400);
  }

  await fs.writeFile(targetPath, outputBuffer);

  return {
    url: `${MEDIA_URL_PREFIX}${year}/${month}/${filename}`,
    width: info.width,
    height: info.height,
    sizeBytes: info.size,
  };
}

export async function resolveSafeMediaFile(
  segments: string[],
): Promise<{ filePath: string; contentType: string; sizeBytes: number } | null> {
  if (!Array.isArray(segments) || segments.length === 0 || segments.length > 4) {
    return null;
  }

  for (const segment of segments) {
    if (
      !segment ||
      segment === "." ||
      segment === ".." ||
      segment.includes("..") ||
      segment.includes("\0") ||
      segment.includes("/") ||
      segment.includes("\\") ||
      !SAFE_SEGMENT_REGEX.test(segment)
    ) {
      return null;
    }
  }

  const uploadDir = getUploadDir();
  const candidate = path.resolve(uploadDir, ...segments);
  if (!candidate.startsWith(uploadDir + path.sep)) {
    return null;
  }

  try {
    const [realUploadDir, realFilePath] = await Promise.all([
      fs.realpath(uploadDir),
      fs.realpath(candidate),
    ]);
    if (!realFilePath.startsWith(realUploadDir + path.sep)) {
      return null;
    }

    const stat = await fs.stat(realFilePath);
    if (!stat.isFile()) {
      return null;
    }

    const ext = path.extname(realFilePath).toLowerCase();
    const contentType = CONTENT_TYPE_BY_EXT[ext];
    if (!contentType) {
      return null;
    }

    return {
      filePath: realFilePath,
      contentType,
      sizeBytes: stat.size,
    };
  } catch {
    return null;
  }
}

async function isMediaUrlReferenced(url: string): Promise<boolean> {
  const [productHit, categoryHit, blogHit] = await Promise.all([
    db
      .select({ id: products.id })
      .from(products)
      .where(sql`${products.images}::jsonb @> ${JSON.stringify([url])}::jsonb`)
      .limit(1),
    db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.image, url))
      .limit(1),
    db
      .select({ id: blogs.id })
      .from(blogs)
      .where(eq(blogs.thumbnail, url))
      .limit(1),
  ]);

  return productHit.length > 0 || categoryHit.length > 0 || blogHit.length > 0;
}

export async function cleanupOrphanMediaUrls(urls: readonly string[]): Promise<void> {
  const candidates = Array.from(
    new Set(urls.map((u) => u.trim()).filter((u) => u.startsWith(MEDIA_URL_PREFIX))),
  );
  if (candidates.length === 0) return;

  for (const url of candidates) {
    try {
      const stillUsed = await isMediaUrlReferenced(url);
      if (stillUsed) continue;

      const relativePath = url.slice(MEDIA_URL_PREFIX.length);
      const segments = relativePath.split("/").filter(Boolean);
      const resolved = await resolveSafeMediaFile(segments);
      if (!resolved) continue;

      await fs.unlink(resolved.filePath);
    } catch {
      // Non-fatal orphan cleanup failure should not break CMS mutations.
    }
  }
}
