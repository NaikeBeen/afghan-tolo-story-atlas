import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { PUBLIC_TABLES, TABLE_ORDER } from "./cms.schema";
import { COMMON_COLUMNS, FORM_IDS, MAX_UPLOAD_BYTES, UPLOAD_TYPES, formDef, formSchema, type FormValues } from "./forms";
import { publicClient } from "./public-client.server";

const admin = async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as SupabaseClient;
};

const submitInput = z.object({
  form: z.enum(FORM_IDS),
  locale: z.enum(["en", "fa", "ps"]),
  /** Honeypot: real visitors leave this empty. */
  website: z.string().max(200),
  ref: z.string().uuid().optional(),
  values: z.record(z.string(), z.unknown()),
});

/** Stores one submission of a public form. Visitors can never read what is stored. */
export const submitForm = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => {
    const input = submitInput.parse(data);
    const values: FormValues = formSchema(formDef(input.form)).parse(input.values);
    return { form: input.form, locale: input.locale, website: input.website, ref: input.ref ?? null, values };
  })
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const };
    const def = formDef(data.form);
    const row: Record<string, unknown> = { kind: data.form, locale: data.locale, email: "" };
    const details: Record<string, string> = {};
    let attachments: string[] = [];
    for (const field of def.fields) {
      const value = data.values[field.name];
      if (field.type === "file") {
        attachments = Array.isArray(value) ? value : [];
      } else if (typeof value === "string") {
        if (COMMON_COLUMNS.some((c) => c === field.name)) row[field.name] = value || (field.name === "email" ? "" : null);
        else if (value) details[field.name] = value;
      }
    }
    // Only files uploaded through this form's own upload step may be attached.
    if (attachments.some((p) => !p.startsWith(`${def.folder}/uploads/`) || p.includes(".."))) return { ok: false as const };
    if (def.table === "job_applications" && data.ref) row["vacancy_id"] = data.ref;
    const db = await admin();
    const { error } = await db.from(def.table).insert({ ...row, details, attachments });
    if (error) {
      console.error(`${def.table} insert failed`, error.message);
      return { ok: false as const };
    }
    return { ok: true as const };
  });

/** Gives the browser a one-time address to upload one attachment into private storage. */
export const createUpload = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ form: z.enum(FORM_IDS), type: z.string().max(120), size: z.number().int().positive().max(MAX_UPLOAD_BYTES) }).parse(data),
  )
  .handler(async ({ data }) => {
    const def = formDef(data.form);
    const ext = UPLOAD_TYPES[data.type];
    if (!ext || !def.fields.some((f) => f.type === "file")) return { ok: false as const };
    const path = `${def.folder}/uploads/${crypto.randomUUID()}.${ext}`;
    const db = await admin();
    const { data: signed, error } = await db.storage.from("private").createSignedUploadUrl(path);
    if (error || !signed) {
      console.error("upload url failed", error?.message);
      return { ok: false as const };
    }
    return { ok: true as const, path, token: signed.token };
  });

/** Published rows of one content table, as JSON text. */
export const listPublic = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ table: z.enum(PUBLIC_TABLES) }).parse(data))
  .handler(async ({ data }) => {
    const order = TABLE_ORDER[data.table] ?? { column: "sort_order", ascending: true };
    const { data: rows, error } = await publicClient().from(data.table).select("*").order(order.column, { ascending: order.ascending }).limit(500);
    if (error) {
      console.error(`${data.table} read failed`, error.message);
      return { json: "[]" };
    }
    return { json: JSON.stringify(rows ?? []) };
  });

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ slug: z.string().min(1).max(200) }).parse(data))
  .handler(async ({ data }) => {
    const { data: row, error } = await publicClient().from("news_articles").select("*").eq("slug", data.slug).maybeSingle();
    if (error) console.error("news_articles read failed", error.message);
    return { json: JSON.stringify(row ?? null) };
  });

/** Only images referenced by visitor-visible content receive a temporary link. */
export const getPublishedMediaUrl = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ path: z.string().min(1).max(500) }).parse(data))
  .handler(async ({ data }) => {
    const { publishedMediaUrl } = await import("./media.server");
    return { url: await publishedMediaUrl(publicClient(), await admin(), data.path) };
  });

/** A short-lived link to a document, only when it is published and verified. */
export const getDocumentUrl = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { data: doc } = await publicClient().from("company_documents").select("file_path").eq("id", data.id).maybeSingle();
    const path = doc && typeof doc["file_path"] === "string" ? doc["file_path"] : "";
    if (!path) return { url: null };
    const db = await admin();
    const { data: signed } = await db.storage.from("private").createSignedUrl(path, 300);
    return { url: signed?.signedUrl ?? null };
  });
