import type { SupabaseClient } from "@supabase/supabase-js";

const IMAGE_REFERENCES = [
  ["news_articles", "image_path"],
  ["events", "image_path"],
  ["staff_members", "photo_path"],
  ["clients", "logo_path"],
  ["testimonials", "photo_path"],
] as const;

/** The public client enforces publication, scheduling and permission policies. */
export async function publishedMediaUrl(publicDb: SupabaseClient, storageDb: SupabaseClient, path: string) {
  if (!/^media\/[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(path)) return null;
  for (const [table, column] of IMAGE_REFERENCES) {
    const { data, error } = await publicDb.from(table).select("id").eq(column, path).eq("published", true).limit(1);
    if (error || !data?.length) continue;
    const { data: signed, error: signingError } = await storageDb.storage.from("private").createSignedUrl(path, 300);
    return signingError ? null : signed?.signedUrl ?? null;
  }
  return null;
}