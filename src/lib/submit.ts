import { supabase } from "@/integrations/supabase/client";
import { UPLOAD_TYPES, formDef, type FormId } from "./forms";

export interface Submission {
  form: FormId | "contact";
  locale: "en" | "fa" | "ps";
  /** Text answers by field name. */
  values: Record<string, string>;
  attachments?: string[];
  /** The vacancy a job application answers. */
  ref?: string;
  /** Identifies this attempt, so a double click or a retry is stored once. */
  token: string;
}

/**
 * Stores one submission and returns its reference number (AT-XXXXXXXX).
 * The database checks the answers, assigns the responsible department and never lets visitors read submissions.
 * Throws when nothing was stored, so the page never shows a false confirmation.
 */
export async function submitPublicForm(input: Submission): Promise<string> {
  const { data, error } = await supabase
    .rpc("submit_public_form", {
      _form: input.form, _locale: input.locale, _values: input.values, _token: input.token,
      _attachments: input.attachments ?? [],
      ...(input.ref ? { _ref: input.ref } : {}),
    })
    .abortSignal(AbortSignal.timeout(20_000));
  if (error || typeof data !== "string" || !data) throw new Error(error?.message ?? "The submission was not stored");
  return data;
}

/** Puts one attachment in the form's private upload folder and returns its path. Visitors cannot read it back. */
export async function uploadAttachment(form: FormId, file: File): Promise<string> {
  const ext = UPLOAD_TYPES[file.type];
  if (!ext) throw new Error("File type not allowed");
  const path = `${formDef(form).folder}/uploads/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("private").upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return path;
}
