import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { homepageSettings } from "@/db/schema";

export async function getSetting(key: string): Promise<string | null> {
  const rows = await db
    .select({ value: homepageSettings.value })
    .from(homepageSettings)
    .where(eq(homepageSettings.key, key))
    .limit(1);
  return rows[0]?.value ?? null;
}

export async function getSettingsMap(keys?: string[]): Promise<Record<string, string>> {
  const rows = keys && keys.length > 0
    ? await db.select().from(homepageSettings).where(inArray(homepageSettings.key, keys))
    : await db.select().from(homepageSettings);

  const map: Record<string, string> = {};
  for (const row of rows) {
    if (row.value !== null) {
      map[row.key] = row.value;
    }
  }
  return map;
}

export async function upsertSetting(key: string, value: string): Promise<void> {
  await db
    .insert(homepageSettings)
    .values({ key, value, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: homepageSettings.key,
      set: { value, updatedAt: new Date() },
    });
}
