import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge, inputClass } from "@/components/site/Cms";
import { SearchableSelect } from "@/components/site/SearchableSelect";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { db, useAdmin } from "@/lib/admin-auth";
import { canManage, humanize, type InboxSection } from "@/lib/admin-config";

type Row = Record<string, unknown>;
const HIDDEN = ["id", "details", "attachments", "status", "assigned_to", "internal_notes", "vacancy_id", "client_token", "reference", "department", "notified_at"];
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export function InboxManager({ section }: { section: InboxSection }) {
  const { roles } = useAdmin();
  const editable = canManage(roles, section.module);
  const qc = useQueryClient();
  const key = ["admin", section.table];
  const list = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await db.from(section.table).select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });
  const [open, setOpen] = useState<Row | null>(null);
  const [filter, setFilter] = useState("");
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const rows = (list.data ?? []).filter((r) => (!filter || r["status"] === filter)
    && (!needle || ["reference", "full_name", "email", "phone", "organization", "department", "assigned_to", "subject", "message"].some((k) => str(r[k]).toLowerCase().includes(needle))));

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await db.from(section.table).update({ status: open?.["status"], assigned_to: open?.["assigned_to"] || null, internal_notes: open?.["internal_notes"] || null }).eq("id", open?.["id"]);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Saved");
      setOpen(null);
      await qc.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e) => toast.error(`Could not save: ${e.message}`),
  });

  const openFile = async (path: string) => {
    const { data, error } = await db.storage.from("private").createSignedUrl(path, 300);
    if (error || !data) toast.error("This file cannot be opened with your role.");
    else window.open(data.signedUrl, "_blank", "noopener");
  };

  const exportCsv = () => {
    const all = list.data ?? [];
    const cols = [...new Set(all.flatMap((r) => Object.keys(r)))];
    const cell = (v: unknown) => `"${(typeof v === "object" && v !== null ? JSON.stringify(v) : str(v)).replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...all.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${section.table}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const details = open && typeof open["details"] === "object" && open["details"] ? (open["details"] as Row) : {};
  const attachments = Array.isArray(open?.["attachments"]) ? (open["attachments"] as string[]) : [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">{section.title}</h1>
        <div className="flex flex-wrap gap-3">
          <input type="search" aria-label="Search submissions" placeholder="Search name, reference, email…" value={q} onChange={(e) => setQ(e.target.value)} className={`${inputClass} w-full sm:w-64`} />
          <SearchableSelect
            label="Status"
            className="w-auto sm:w-56"
            value={filter}
            onValueChange={setFilter}
            placeholder="All statuses"
            allowEmpty
            options={section.statuses.map((status) => ({ value: status, label: humanize(status) }))}
          />
          <button type="button" className="btn btn-outline" onClick={exportCsv} disabled={!list.data?.length}><Download className="size-4" aria-hidden="true" />Export</button>
        </div>
      </div>
      <p className="mt-4 rounded-2xl border border-dashed bg-card p-4 text-sm text-muted-foreground">
        Email notifications are not set up yet, so no email is sent for new submissions. Every submission is saved here with its reference number and responsible department. Departments are set under Form routing.
      </p>
      <div className="mt-6 overflow-x-auto rounded-3xl border bg-card shadow-soft">
        <table className="w-full min-w-[48rem] text-sm">
          <thead className="border-b bg-surface text-xs tracking-wider text-muted-foreground uppercase">
            <tr>{["Received", "Reference", "Name", "Type", "Department", "Status"].map((h) => <th key={h} className="px-4 py-3 text-start font-bold">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y">
            {list.isPending && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>}
            {list.isError && <tr><td colSpan={6} className="px-4 py-8 text-center text-destructive">This inbox could not be loaded.</td></tr>}
            {list.data && rows.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No submissions.</td></tr>}
            {rows.map((r) => (
              <tr key={str(r["id"])} className="cursor-pointer hover:bg-surface" onClick={() => setOpen({ ...r })}>
                <td className="px-4 py-3 whitespace-nowrap">{str(r["created_at"]).slice(0, 10)}</td>
                <td className="px-4 py-3 font-mono whitespace-nowrap">{str(r["reference"])}</td>
                <td className="px-4 py-3 font-semibold text-heading">{str(r["full_name"])}</td>
                <td className="px-4 py-3">{humanize(str(r["kind"] ?? r["inquiry_type"]))}</td>
                <td className="px-4 py-3">{str(r["department"]) || "—"}</td>
                <td className="px-4 py-3"><Badge tone={r["status"] === section.statuses[0] ? "good" : "info"}>{humanize(str(r["status"]))}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-2xl">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl text-heading">{str(open["full_name"])}</DialogTitle>
                <DialogDescription>
                  Reference {str(open["reference"])} · received {str(open["created_at"]).slice(0, 16).replace("T", " ")} · routed to {str(open["department"]) || "no department"} · email notification {open["notified_at"] ? "sent" : "pending (email not set up)"}
                </DialogDescription>
              </DialogHeader>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {[...Object.entries(open).filter(([k, v]) => !HIDDEN.includes(k) && k !== "created_at" && k !== "full_name" && str(v) !== ""), ...Object.entries(details)].map(([k, v]) => (
                  <div key={k} className={str(v).length > 60 ? "sm:col-span-2" : ""}>
                    <dt className="text-xs font-bold tracking-wider text-muted-foreground uppercase">{humanize(k)}</dt>
                    <dd className="mt-0.5 whitespace-pre-line text-foreground" dir="auto">{str(v)}</dd>
                  </div>
                ))}
              </dl>
              {attachments.length > 0 && (
                <div>
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Attachments</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {attachments.map((p, i) => <li key={p}><button type="button" className="btn btn-outline" onClick={() => void openFile(p)}>File {i + 1}</button></li>)}
                  </ul>
                </div>
              )}
              <form className="space-y-4 border-t pt-5" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-heading">Status
                    <SearchableSelect className="mt-1.5" value={str(open["status"])} disabled={!editable} onValueChange={(status) => setOpen({ ...open, status })} options={section.statuses.map((status) => ({ value: status, label: humanize(status) }))} />
                  </label>
                  <label className="block text-sm font-semibold text-heading">Responsible staff
                    <input value={str(open["assigned_to"])} disabled={!editable} onChange={(e) => setOpen({ ...open, assigned_to: e.target.value })} className={`${inputClass} mt-1.5`} />
                  </label>
                </div>
                <label className="block text-sm font-semibold text-heading">Internal notes
                  <textarea rows={3} value={str(open["internal_notes"])} disabled={!editable} onChange={(e) => setOpen({ ...open, internal_notes: e.target.value })} className={`${inputClass} mt-1.5`} />
                </label>
                {editable && (
                  <div className="flex justify-end">
                    <button type="submit" className="btn btn-brand" disabled={save.isPending}>{save.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Save</button>
                  </div>
                )}
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
