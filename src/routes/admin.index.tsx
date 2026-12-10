import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { products } from "@/data/catalog";
import { db, useAdmin } from "@/lib/admin-auth";
import { canView, humanize, SECTIONS, SETTING_KEYS } from "@/lib/admin-config";
import { expiryState } from "@/lib/cms";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const { roles } = useAdmin();
  const sections = SECTIONS.filter((s) => canView(roles, s.module));
  const counts = useQuery({
    queryKey: ["admin", "dashboard", roles.join()],
    queryFn: async () => {
      const result: Record<string, { total: number; pending: number; published: number }> = {};
      await Promise.all(sections.map(async (s) => {
        const total = await db.from(s.table).select("*", { count: "exact", head: true });
        if (s.kind === "inbox") {
          const pending = await db.from(s.table).select("*", { count: "exact", head: true }).eq("status", s.statuses[0] ?? "new");
          result[s.id] = { total: total.count ?? 0, pending: pending.count ?? 0, published: 0 };
        } else {
          const hasFlag = s.fields.some((f) => f.name === "published");
          const pub = hasFlag ? await db.from(s.table).select("*", { count: "exact", head: true }).eq("published", true) : total;
          result[s.id] = { total: total.count ?? 0, pending: 0, published: pub.count ?? 0 };
        }
      }));
      return result;
    },
  });
  const expiring = useQuery({
    queryKey: ["admin", "expiring"],
    enabled: canView(roles, "content"),
    queryFn: async () => {
      const { data } = await db.from("company_documents").select("id, title, expiry_date").not("expiry_date", "is", null);
      return (data ?? []).filter((d) => ["expiring", "expired"].includes(expiryState(String(d["expiry_date"]))));
    },
  });
  const settings = useQuery({
    queryKey: ["admin", "settings-set"],
    enabled: canView(roles, "content"),
    queryFn: async () => ((await db.from("site_settings").select("key, value")).data ?? []).filter((r) => String(r["value"]).trim() !== "").map((r) => String(r["key"])),
  });
  const missing = settings.data ? SETTING_KEYS.filter((k) => !settings.data.includes(k)) : [];
  const activity = useQuery({
    queryKey: ["admin", "activity"],
    enabled: canView(roles, "users"),
    queryFn: async () => (await db.from("audit_logs").select("*").order("at", { ascending: false }).limit(12)).data ?? [],
  });

  const tile = "card-lift block rounded-3xl border bg-card p-5 shadow-soft";
  return (
    <div>
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      {(expiring.data?.length ?? 0) > 0 && (
        <p className="mt-6 flex items-start gap-3 rounded-2xl bg-destructive/10 p-4 text-sm font-medium text-destructive">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {expiring.data?.length} company document(s) have expired or expire within 90 days. Review them under Company documents.
        </p>
      )}
      {missing.length > 0 && (
        <p className="mt-6 rounded-2xl border border-dashed bg-card p-4 text-sm text-muted-foreground">
          <span className="font-bold text-heading">Company information not provided yet: </span>
          {missing.map(humanize).join(", ")}. These stay hidden on the website until entered under{" "}
          <Link to="/admin/$module" params={{ module: "settings" }} className="font-bold text-heading underline">Contact &amp; site settings</Link>.
        </p>
      )}
      <p className="mt-4 rounded-2xl border border-dashed bg-card p-4 text-sm text-muted-foreground">
        <span className="font-bold text-heading">Email notifications are not set up. </span>
        New submissions are saved in the inboxes below with a reference number and a responsible department, but no email is sent. Sending email needs a verified company email domain.
      </p>
      <h2 className="mt-8 text-xl font-semibold">Waiting for review</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.filter((s) => s.kind === "inbox").map((s) => (
          <Link key={s.id} to="/admin/$module" params={{ module: s.id }} className={tile}>
            <span className="font-display text-4xl font-semibold text-brand">{counts.data?.[s.id]?.pending ?? "–"}</span>
            <span className="mt-2 block font-semibold text-heading">{s.title}</span>
            <span className="text-sm text-muted-foreground">{counts.data?.[s.id]?.total ?? 0} in total</span>
          </Link>
        ))}
      </div>
      <h2 className="mt-10 text-xl font-semibold">Website content</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className={tile}>
          <span className="font-display text-4xl font-semibold text-brand">{products.length}</span>
          <span className="mt-2 block font-semibold text-heading">Products in the catalog</span>
          <span className="text-sm text-muted-foreground">Managed by the developer for now</span>
        </div>
        {sections.filter((s) => s.kind === "content").map((s) => (
          <Link key={s.id} to="/admin/$module" params={{ module: s.id }} className={tile}>
            <span className="font-display text-4xl font-semibold text-brand">{counts.data?.[s.id]?.published ?? "–"}</span>
            <span className="mt-2 block font-semibold text-heading">{s.title}</span>
            <span className="text-sm text-muted-foreground">{counts.data?.[s.id]?.total ?? 0} in total</span>
          </Link>
        ))}
      </div>
      {activity.data && activity.data.length > 0 && (
        <>
          <h2 className="mt-10 text-xl font-semibold">Recent activity</h2>
          <ul className="mt-4 divide-y rounded-3xl border bg-card px-5 text-sm shadow-soft">
            {activity.data.map((a) => (
              <li key={String(a["id"])} className="flex flex-wrap justify-between gap-3 py-3">
                <span><span className="font-semibold text-heading">{humanize(String(a["action"]).toLowerCase())}</span> in {humanize(String(a["table_name"]))}</span>
                <span className="text-muted-foreground" dir="ltr">{String(a["at"]).slice(0, 16).replace("T", " ")}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
