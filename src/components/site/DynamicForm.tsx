import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Paperclip, ShieldCheck, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { products } from "@/data/catalog";
import { pg } from "@/data/pages";
import { PROVINCES } from "@/data/provinces";
import { MAX_FILES, MAX_UPLOAD_BYTES, UPLOAD_TYPES, formDef, formSchema, type FormField, type FormId } from "@/lib/forms";
import { useI18n } from "@/lib/i18n";
import { submitPublicForm, uploadAttachment } from "@/lib/submit";
import { inputClass } from "./Cms";
import { SearchableSelect } from "./SearchableSelect";

interface Attached { name: string; path: string }

/** One of the public forms, drawn from its definition in src/lib/forms.ts. */
export function DynamicForm({ form, preset, refId }: { form: FormId; preset?: Record<string, string>; refId?: string }) {
  const { tr, lang } = useI18n();
  const def = formDef(form);
  // One token per attempt: a double click or a retry after a network error is stored once.
  const token = useRef<string | null>(null);

  const [values, setValues] = useState<Record<string, string>>(preset ?? {});
  const [files, setFiles] = useState<Attached[]>([]);
  const [bad, setBad] = useState<Set<string>>(new Set());
  const [honeypot, setHoneypot] = useState("");
  const [uploading, setUploading] = useState(false);
  const [fileError, setFileError] = useState(false);
  /** The reference number once the submission is stored. */
  const [done, setDone] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (input: { values: Record<string, string>; attachments: string[] }) => {
      token.current ??= crypto.randomUUID();
      return submitPublicForm({ form, locale: lang, token: token.current, ...input, ...(refId ? { ref: refId } : {}) });
    },
    onSuccess: (reference) => setDone(reference),
  });
  const failed = mutation.isError;
  const id = (name: string) => `${form}-${name}`;

  const attach = async (list: FileList | null) => {
    if (!list) return;
    setFileError(false);
    setUploading(true);
    try {
      const added: Attached[] = [];
      for (const file of Array.from(list).slice(0, MAX_FILES - files.length)) {
        if (!UPLOAD_TYPES[file.type] || file.size > MAX_UPLOAD_BYTES) throw new Error("rejected");
        added.push({ name: file.name, path: await uploadAttachment(form, file) });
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
    // Automated senders fill the hidden field: nothing is stored for them.
    if (honeypot) return;
    const text: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed.data)) if (typeof value === "string") text[key] = value;
    mutation.mutate({ values: text, attachments: files.map((f) => f.path) });
  };

  if (done !== null) {
    return (
      <div className="flex flex-col items-center py-10 text-center" role="status">
        <CheckCircle2 className="size-16 text-brand" aria-hidden="true" />
        <p className="mt-6 font-display text-2xl font-semibold text-heading">{tr(pg.form.success)}</p>
        <p className="mt-5 text-sm font-semibold text-muted-foreground">{tr(pg.form.reference)}</p>
        <p className="mt-1 rounded-2xl bg-brand-soft px-5 py-2 font-display text-2xl font-semibold tracking-wider text-heading select-all" dir="ltr" data-testid="reference">{done}</p>
        <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">{tr(pg.form.successNote)}</p>
        <button type="button" className="btn btn-outline mt-8" onClick={() => { setDone(null); token.current = null; setValues(preset ?? {}); setFiles([]); mutation.reset(); }}>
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
      const options =
        field.type === "select" ? (field.options ?? []).map((option) => ({ value: option.value, label: tr(option.label) }))
        : field.type === "province" ? PROVINCES.map((province) => ({ value: province.id, label: tr(province.name) }))
        : products.map((product) => ({ value: product.name, label: product.name }));
      return (
        <SearchableSelect
          id={id(field.name)}
          value={values[field.name] ?? ""}
          onValueChange={(next) => setValues((current) => ({ ...current, [field.name]: next }))}
          options={options}
          placeholder={tr(pg.form.choose)}
          searchPlaceholder={tr(pg.common.search)}
          emptyText={tr(pg.common.noResults)}
          allowEmpty
          invalid={bad.has(field.name)}
        />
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
            {bad.has(field.name) && (
              <p id={`${id(field.name)}-error`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                {tr(field.type === "tel" ? pg.form.invalidPhone : field.type === "email" ? pg.form.invalidEmail : field.type === "province" ? pg.form.chooseProvince : pg.form.invalid)}
              </p>
            )}
          </div>
        ))}
        {/* Hidden from people; catches automated submissions. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={id("website")}>Website</label>
          <input id={id("website")} tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </div>
      </div>
      {bad.size > 0 && <p role="alert" className="mt-5 rounded-2xl bg-destructive/10 p-4 text-sm font-medium text-destructive">{tr(pg.form.fixErrors)}</p>}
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
