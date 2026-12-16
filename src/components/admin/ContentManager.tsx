import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { inputClass } from "@/components/site/Cms";
import { SearchableSelect } from "@/components/site/SearchableSelect";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { db, useAdmin } from "@/lib/admin-auth";
import { canManage, humanize, type ContentSection, type Field } from "@/lib/admin-config";

type Row = Record<string, unknown>;
const LANGS = [["en", "English", "ltr"], ["fa", "دری", "rtl"], ["ps", "پښتو", "rtl"]] as const;
const asText = (v: unknown): Record<string, string> => (v && typeof v === "object" ? (v as Record<string, string>) : {});

/** Short text shown in the list for any kind of value. */
export function display(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") {
    const t = asText(value);
    return t["en"] || t["fa"] || t["ps"] || "—";
  }
  const s = String(value);
  return /^\d{4}-\d{2}-\d{2}T/.test(s) ? s.slice(0, 10) : s.length > 60 ? `${s.slice(0, 60)}…` : humanize(s);
}

function FileField({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: string | null) => void }) {
  const [busy, setBusy] = useState(false);
  const path = typeof value === "string" ? value : "";
  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const target = `${field.kind === "image" ? "media" : "content/documents"}/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage.from("private").upload(target, file, { contentType: file.type });
    setBusy(false);
    if (error) toast.error(`Upload failed: ${error.message}`);
    else onChange(target);
  };
  const open = async () => {
    const { data } = await db.storage.from("private").createSignedUrl(path, 300);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener");
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input type="file" disabled={busy} accept={field.kind === "image" ? "image/jpeg,image/png" : "application/pdf,image/jpeg,image/png"} onChange={(e) => void upload(e.target.files?.[0])} className="text-sm" />
      {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {path && (
        <>
          <button type="button" className="text-sm font-bold text-heading underline" onClick={() => void open()}>Open current file</button>
          <button type="button" className="text-sm text-destructive underline" onClick={() => onChange(null)}>Remove</button>
        </>
      )}
    </div>
  );
}

export function ContentManager({ section }: { section: ContentSection }) {
  const { roles } = useAdmin();
  const editable = canManage(roles, section.module);
  const qc = useQueryClient();
  const key = ["admin", section.table];
  const list = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await db.from(section.table).select("*").order(section.order, { ascending: !["published_at", "event_date"].includes(section.order) });
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });
  const refFields = section.fields.filter((f) => f.ref);
  const refs = useQueries({
    queries: refFields.map((f) => ({
      queryKey: ["admin", "ref", f.ref?.table],
      queryFn: async () => {
        const { data } = await db.from(f.ref?.table ?? "").select(`id, ${f.ref?.label ?? "id"}`);
        return (data ?? []) as unknown as Row[];
      },
    })),
  });
  const refRows = (f: Field) => refs[refFields.indexOf(f)]?.data ?? [];

  const [original, setOriginal] = useState<Row | null>(null);
  const [draft, setDraft] = useState<Row | null>(null);
  const set = (name: string, value: unknown) => setDraft((d) => ({ ...d, [name]: value }));

  const save = useMutation({
    mutationFn: async () => {
      const payload: Row = {};
      for (const f of section.fields) {
        const v = draft?.[f.name];
        if (f.kind === "number") payload[f.name] = Number(v) || 0;
        else if (f.kind === "bool") payload[f.name] = v === true;
        else if (f.kind === "l" || f.kind === "lt") payload[f.name] = asText(v);
        else if (f.kind === "datetime") payload[f.name] = v ? new Date(String(v)).toISOString() : new Date().toISOString();
        else if (f.kind === "images") payload[f.name] = Array.isArray(v) ? v : [];
        else if (["date", "ref", "file", "image"].includes(f.kind)) payload[f.name] = v || null;
        else payload[f.name] = v ?? "";
      }
      const q = original ? db.from(section.table).update(payload).eq(section.pk, original[section.pk]) : db.from(section.table).insert(payload);
      const { error } = await q;
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Saved");
      setDraft(null);
      await qc.invalidateQueries({ queryKey: key });
      await qc.invalidateQueries({ queryKey: ["content", section.table] });
    },
    onError: (e) => toast.error(`Could not save: ${e.message}`),
  });
  const remove = useMutation({
    mutationFn: async (row: Row) => {
      const { error } = await db.from(section.table).delete().eq(section.pk, row[section.pk]);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Deleted");
      await qc.invalidateQueries({ queryKey: key });
      await qc.invalidateQueries({ queryKey: ["content", section.table] });
    },
    onError: (e) => toast.error(`Could not delete: ${e.message}`),
  });

  const control = (f: Field) => {
    const v = draft?.[f.name];
    if (f.kind === "l" || f.kind === "lt") {
      const t = asText(v);
      return (
        <div className="grid gap-2">
          {LANGS.map(([code, name, dir]) => {
            const props = { dir, placeholder: name, "aria-label": `${f.label} (${name})`, value: t[code] ?? "", className: inputClass, onChange: (e: { target: { value: string } }) => set(f.name, { ...t, [code]: e.target.value }) };
            return f.kind === "lt" ? <textarea key={code} rows={3} {...props} /> : <input key={code} {...props} />;
          })}
        </div>
      );
    }
    if (f.kind === "bool") return <input id={f.name} type="checkbox" checked={v === true} onChange={(e) => set(f.name, e.target.checked)} className="size-5 accent-[var(--brand)]" />;
    if (f.kind === "images") {
      const paths = Array.isArray(v) ? (v as string[]) : [];
      return (
        <div className="space-y-2">
          {paths.map((p) => (
            <div key={p} className="flex items-center gap-3 text-sm"><span className="truncate text-muted-foreground" dir="ltr">{p}</span><button type="button" className="text-destructive underline" onClick={() => set(f.name, paths.filter((x) => x !== p))}>Remove</button></div>
          ))}
          {paths.length < 12 && <FileField key={paths.length} field={{ ...f, kind: "image" }} value="" onChange={(p) => p && set(f.name, [...paths, p])} />}
        </div>
      );
    }
    if (f.kind === "file" || f.kind === "image") return <FileField field={f} value={v} onChange={(p) => set(f.name, p)} />;
    if (f.kind === "select" || f.kind === "ref") {
      const options = f.kind === "select"
        ? (f.options ?? []).map((option) => ({ value: option, label: humanize(option) }))
        : refRows(f).filter((row) => row["id"] !== original?.["id"]).map((row) => ({ value: String(row["id"]), label: display(row[f.ref?.label ?? "id"]) }));
      return (
        <SearchableSelect
          id={f.name}
          value={typeof v === "string" ? v : ""}
          onValueChange={(next) => set(f.name, next)}
          options={options}
          placeholder="—"
          allowEmpty
          disabled={original !== null && f.name === section.pk}
        />
      );
    }
    if (f.kind === "long") return <textarea id={f.name} rows={3} value={typeof v === "string" ? v : ""} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />;
    const type = f.kind === "date" ? "date" : f.kind === "datetime" ? "datetime-local" : f.kind === "number" ? "number" : "text";
    const shown = f.kind === "datetime" && typeof v === "string" ? v.slice(0, 16) : v === null || v === undefined ? "" : String(v);
    return <input id={f.name} type={type} value={shown} onChange={(e) => set(f.name, e.target.value)} className={inputClass} />;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{section.title}</h1>
          {section.help && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{section.help}</p>}
        </div>
        {editable && !section.fixed && (
          <button type="button" className="btn btn-brand" onClick={() => { setOriginal(null); setDraft({ sort_order: 0 }); }}>
            <Plus className="size-4" aria-hidden="true" />Add
          </button>
        )}
      </div>
      <div className="mt-6 overflow-x-auto rounded-3xl border bg-card shadow-soft">
        <table className="w-full min-w-[36rem] text-start text-sm">
          <thead className="border-b bg-surface text-xs tracking-wider text-muted-foreground uppercase">
            <tr>{section.list.map((c) => <th key={c} className="px-4 py-3 text-start font-bold">{humanize(c)}</th>)}<th className="px-4 py-3" /></tr>
          </thead>
          <tbody className="divide-y">
            {list.isPending && <tr><td colSpan={section.list.length + 1} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>}
            {list.isError && <tr><td colSpan={section.list.length + 1} className="px-4 py-8 text-center text-destructive">This section could not be loaded.</td></tr>}
            {list.data?.length === 0 && <tr><td colSpan={section.list.length + 1} className="px-4 py-8 text-center text-muted-foreground">Nothing here yet.</td></tr>}
            {list.data?.map((row) => (
              <tr key={String(row[section.pk])}>
                {section.list.map((c) => <td key={c} className="px-4 py-3">{display(row[c])}</td>)}
                <td className="px-4 py-2 text-end whitespace-nowrap">
                  {editable && (
                    <>
                      <button type="button" aria-label="Edit" className="inline-flex size-10 items-center justify-center rounded-full hover:bg-secondary" onClick={() => { setOriginal(row); setDraft({ ...row }); }}><Pencil className="size-4" aria-hidden="true" /></button>
                      {!section.fixed && <button type="button" aria-label="Delete" className="inline-flex size-10 items-center justify-center rounded-full text-destructive hover:bg-destructive/10" onClick={() => { if (window.confirm("Delete this item permanently?")) remove.mutate(row); }}><Trash2 className="size-4" aria-hidden="true" /></button>}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={draft !== null} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-heading">{original ? "Edit" : "Add"} — {section.title}</DialogTitle>
            <DialogDescription>Text can be entered in English, Dari and Pashto. A missing language falls back to another one.</DialogDescription>
          </DialogHeader>
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
            {section.fields.map((f) => (
              <div key={f.name} className={f.kind === "bool" ? "flex items-center gap-3" : ""}>
                {f.kind === "bool" && control(f)}
                <label htmlFor={f.name} className="mb-1.5 block text-sm font-semibold text-heading">{f.label}</label>
                {f.kind !== "bool" && control(f)}
                {f.help && <p className="mt-1 text-xs text-muted-foreground">{f.help}</p>}
              </div>
            ))}
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" className="btn btn-outline" onClick={() => setDraft(null)}>Cancel</button>
              <button type="submit" className="btn btn-brand" disabled={save.isPending}>{save.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Save</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
