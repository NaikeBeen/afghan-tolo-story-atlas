import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Paperclip, ShieldCheck, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { products } from "@/data/catalog";
import { pg } from "@/data/pages";
import { supabase } from "@/integrations/supabase/client";
import { useContent, useTx } from "@/lib/cms";
import { createUpload, submitForm } from "@/lib/forms.functions";
import { MAX_FILES, MAX_UPLOAD_BYTES, UPLOAD_TYPES, formDef, formSchema, type FormField, type FormId } from "@/lib/forms";
import { useI18n } from "@/lib/i18n";
import { inputClass } from "./Cms";

interface Attached { name: string; path: string }

/** One of the public forms, drawn from its definition in src/lib/forms.ts. */
export function DynamicForm({ form, preset, refId }: { form: FormId; preset?: Record<string, string>; refId?: string }) {
  const { tr, lang } = useI18n();
  const tx = useTx();
  const def = formDef(form);
  const provinces = useContent("provinces").rows;
  const send = useServerFn(submitForm);
  const requestUpload = useServerFn(createUpload);

  const [values, setValues] = useState<Record<string, string>>(preset ?? {});
  const [files, setFiles] = useState<Attached[]>([]);
  const [bad, setBad] = useState<Set<string>>(new Set());
  const [honeypot, setHoneypot] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fileError, setFileError] = useState(false);
  const [done, setDone] = useState(false);

  const mutation = useMutation({ mutationFn: send, onSuccess: (r) => r.ok && setDone(true) });
  const failed = mutation.isError || mutation.data?.ok === false;
  const id = (name: string) => `${form}-${name}`;

  const attach = async (list: FileList | null) => {
    if (!list) return;
    setFileError(false);
    setUploading(true);
    try {
      const added: Attached[] = [];
      for (const file of Array.from(list).slice(0, MAX_FILES - files.length)) {
        if (!UPLOAD_TYPES[file.type] || file.size > MAX_UPLOAD_BYTES) throw new Error("rejected");
        const ticket = await requestUpload({ data: { form, type: file.type, size: file.size } });
        if (!ticket.ok) throw new Error("rejected");
        const { error } = await supabase.storage.from("private").uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
        if (error) throw error;
        added.push({ name: file.name, path: ticket.path });
      }
      setFiles((f) => [...f, ...added]);
    } catch {
      setFileError(true);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const input: Record<string, string | string[]> = {};
    for (const field of def.fields) input[field.name] = field.type === "file" ? files.map((f) => f.path) : (values[field.name] ?? "");
    const parsed = formSchema(def).safeParse(input);
    if (!parsed.success) {
      setBad(new Set(parsed.error.issues.map((i) => String(i.path[0]))));
      return;
    }
    setBad(new Set());
    mutation.mutate({ data: { form, locale: lang, website: honeypot, values: parsed.data, ...(refId ? { ref: refId } : {}) } });
  };

  if (done) {
    return (
      <div className="flex flex-col items-center py-10 text-center" role="status">
        <CheckCircle2 className="size-16 text-brand" aria-hidden="true" />
        <p className="mt-6 font-display text-2xl font-semibold text-heading">{tr(pg.form.success)}</p>
        <button type="button" className="btn btn-outline mt-8" onClick={() => { setDone(false); setValues(preset ?? {}); setFiles([]); mutation.reset(); }}>
          {tr(pg.form.another)}
        </button>
      </div>
    );
  }

  const control = (field: FormField) => {
    const common = {
      id: id(field.name),
      value: values[field.name] ?? "",
      "aria-invalid": bad.has(field.name),
      "aria-describedby": `${id(field.name)}-error`,
      className: inputClass,
      onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [field.name]: e.target.value })),
    };
    if (field.type === "textarea") return <textarea rows={4} {...common} />;
    if (field.type === "select" || field.type === "province" || field.type === "product") {
      return (
        <select {...common}>
          <option value="">{tr(pg.form.choose)}</option>
          {field.type === "select" && field.options?.map((o) => <option key={o.value} value={o.value}>{tr(o.label)}</option>)}
          {field.type === "province" && provinces.map((p) => <option key={p.id} value={p.id}>{tx(p.name)}</option>)}
          {field.type === "product" && products.map((p) => <option key={p.slug} value={p.name}>{p.name}</option>)}
        </select>
      );
    }
    const ltr = field.type === "email" || field.type === "tel";
    return <input type={field.type} {...(ltr ? { dir: "ltr" } : {})} autoComplete={field.type === "email" ? "email" : field.type === "tel" ? "tel" : "on"} {...common} />;
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        {def.fields.map((field) => (
          <div key={field.name} className={field.type === "textarea" || field.type === "file" ? "sm:col-span-2" : ""}>
            <label htmlFor={id(field.name)} className="mb-2 block text-sm font-semibold text-heading">
              {tr(field.label)}
              {!field.required && <span className="font-normal text-muted-foreground"> ({tr(pg.form.optional)})</span>}
            </label>
            {field.type === "file" ? (
              <div>
                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-input bg-background px-4 py-4 text-sm font-semibold text-heading hover:border-brand">
                  {uploading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Paperclip className="size-5 text-brand" aria-hidden="true" />}
                  <span className="font-normal text-muted-foreground">{tr(uploading ? pg.form.uploading : pg.form.fileHint)}</span>
                  <input id={id(field.name)} type="file" multiple className="sr-only" disabled={uploading || files.length >= MAX_FILES}
                    accept={Object.keys(UPLOAD_TYPES).join(",")} onChange={(e) => { void attach(e.target.files); e.target.value = ""; }} />
                </label>
                {files.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {files.map((file) => (
                      <li key={file.path} className="flex items-center justify-between gap-3 rounded-xl bg-surface px-4 py-2 text-sm">
                        <span className="min-w-0 truncate" dir="ltr">{file.name}</span>
                        <button type="button" aria-label={tr(pg.form.remove)} className="shrink-0 text-muted-foreground hover:text-destructive" onClick={() => setFiles((f) => f.filter((x) => x.path !== file.path))}>
                          <X className="size-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {fileError && <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">{tr(pg.form.fileBad)}</p>}
              </div>
            ) : control(field)}
            {bad.has(field.name) && <p id={`${id(field.name)}-error`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">{tr(pg.form.invalid)}</p>}
          </div>
        ))}
        {/* Hidden from people; catches automated submissions. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={id("website")}>Website</label>
          <input id={id("website")} tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </div>
      </div>
      {failed && <p role="alert" className="mt-5 rounded-2xl bg-destructive/10 p-4 text-sm font-medium text-destructive">{tr(pg.form.error)}</p>}
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={mutation.isPending || uploading} className="btn btn-brand">
          {mutation.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {tr(mutation.isPending ? pg.form.sending : pg.form.send)}
        </button>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-brand" aria-hidden="true" />
          {tr(pg.form.privacy)}
        </p>
      </div>
    </form>
  );
}
