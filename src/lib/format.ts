/**
 * Format an integer or numeric string price into Indonesian Rupiah.
 * Returns "Hubungi Kami" when price is null, undefined, empty, or invalid.
 */
export function formatRupiah(price: number | string | null | undefined): string {
  if (price === null || price === undefined) {
    return "Hubungi Kami";
  }

  if (typeof price === "string" && price.trim() === "") {
    return "Hubungi Kami";
  }

  const numeric = typeof price === "string" ? Number(price) : price;
  if (!Number.isFinite(numeric) || numeric < 0) {
    return "Hubungi Kami";
  }

  return `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(numeric))}`;
}

/**
 * Convert arbitrary text into a lowercase, Indonesian-friendly ASCII URL slug.
 */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
