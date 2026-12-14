import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { publicClient } from "./public-client.server";

// Visitors read content and send forms straight from the browser (src/lib/cms.ts, src/lib/submit.ts).
// Only the two functions below need the server: they hand out short-lived links to private files.
const admin = async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as SupabaseClient;
};

/** Only images referenced by visitor-visible content receive a temporary link. */
export const getPublishedMediaUrl = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ path: z.string().min(1).max(500) }).parse(data))
  .handler(async ({ data }) => {
    const { publishedMediaUrl } = await import("./media.server");
    return { url: await publishedMediaUrl(publicClient(), await admin(), data.path) };
  });

/** A short-lived link to a document, only when it is published and verified. */
export const getDocumentUrl = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid(), download: z.boolean().optional() }).parse(data))
  .handler(async ({ data }) => {
    const { data: doc } = await publicClient().from("company_documents").select("file_path").eq("id", data.id).maybeSingle();
    const path = doc && typeof doc["file_path"] === "string" ? doc["file_path"] : "";
    if (!path) return { url: null };
    const db = await admin();
    const { data: signed } = await db.storage.from("private").createSignedUrl(path, 300, data.download ? { download: true } : undefined);
    return { url: signed?.signedUrl ?? null };
  });
