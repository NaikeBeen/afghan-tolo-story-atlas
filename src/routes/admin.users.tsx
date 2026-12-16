import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { inputClass } from "@/components/site/Cms";
import { SearchableSelect } from "@/components/site/SearchableSelect";
import { db, useAdmin } from "@/lib/admin-auth";
import { canManage, canView, ROLE_LABELS, ROLES, type Role } from "@/lib/admin-config";

export const Route = createFileRoute("/admin/users")({ component: UsersPage });

function UsersPage() {
  const { roles, userId } = useAdmin();
  const editable = canManage(roles, "users");
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "users"] });
  const data = useQuery({
    queryKey: ["admin", "users"],
    enabled: canView(roles, "users"),
    queryFn: async () => {
      const [profiles, userRoles, invites] = await Promise.all([
        db.from("profiles").select("id, email").order("email"),
        db.from("user_roles").select("user_id, role"),
        db.from("admin_invites").select("email, role").order("email"),
      ]);
      return { profiles: profiles.data ?? [], roles: userRoles.data ?? [], invites: invites.data ?? [] };
    },
  });
  const toggle = useMutation({
    mutationFn: async ({ user, role, on }: { user: string; role: Role; on: boolean }) => {
      const q = on ? db.from("user_roles").insert({ user_id: user, role }) : db.from("user_roles").delete().eq("user_id", user).eq("role", role);
      const { error } = await q;
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: (e) => toast.error(`Could not change the role: ${e.message}`),
  });
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("content_manager");
  const invite = useMutation({
    mutationFn: async () => {
      const { error } = await db.from("admin_invites").insert({ email: email.trim().toLowerCase(), role });
      if (error) throw error;
    },
    onSuccess: async () => { setEmail(""); toast.success("Invitation saved"); await refresh(); },
    onError: (e) => toast.error(`Could not save: ${e.message}`),
  });
  const removeInvite = useMutation({
    mutationFn: async (mail: string) => {
      const { error } = await db.from("admin_invites").delete().eq("email", mail);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  if (!canView(roles, "users")) return <p className="text-muted-foreground">Your role does not include user management.</p>;
  const has = (user: string, r: Role) => data.data?.roles.some((x) => x["user_id"] === user && x["role"] === r) ?? false;

  return (
    <div>
      <h1 className="text-3xl font-semibold">Users & roles</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Each role opens only the sections it needs. A person may hold several roles.</p>
      <div className="mt-6 space-y-4">
        {data.data?.profiles.map((p) => (
          <article key={String(p["id"])} className="rounded-3xl border bg-card p-5 shadow-soft">
            <p className="font-semibold text-heading" dir="ltr">{String(p["email"])}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {ROLES.map((r) => (
                <label key={r} className="flex min-h-9 items-center gap-2 text-sm">
                  <input type="checkbox" className="size-4 accent-[var(--brand)]" checked={has(String(p["id"]), r)}
                    disabled={!editable || toggle.isPending || (p["id"] === userId && r === "super_admin")}
                    onChange={(e) => toggle.mutate({ user: String(p["id"]), role: r, on: e.target.checked })} />
                  {ROLE_LABELS[r]}
                </label>
              ))}
            </div>
          </article>
        ))}
        {data.data?.profiles.length === 0 && <p className="text-muted-foreground">No accounts yet.</p>}
      </div>

      {editable && (
        <>
          <h2 className="mt-12 text-xl font-semibold">Invite a staff member</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Enter their email and role. When they create an account with that email on this page's sign-in screen, the role is assigned automatically.</p>
          <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_16rem_auto]" onSubmit={(e) => { e.preventDefault(); invite.mutate(); }}>
            <input type="email" required dir="ltr" placeholder="name@afghantolo.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} aria-label="Email" />
            <SearchableSelect label="Role" value={role} onValueChange={(next) => setRole(next as Role)} options={ROLES.map((item) => ({ value: item, label: ROLE_LABELS[item] }))} />
            <button type="submit" className="btn btn-brand" disabled={invite.isPending}>Invite</button>
          </form>
          <ul className="mt-4 divide-y rounded-3xl border bg-card px-5 text-sm shadow-soft">
            {data.data?.invites.map((i) => (
              <li key={String(i["email"])} className="flex items-center justify-between gap-3 py-2">
                <span><span className="font-semibold text-heading" dir="ltr">{String(i["email"])}</span> — {ROLE_LABELS[i["role"] as Role]}</span>
                <button type="button" aria-label="Remove invitation" className="inline-flex size-10 items-center justify-center rounded-full text-destructive hover:bg-destructive/10" onClick={() => removeInvite.mutate(String(i["email"]))}><Trash2 className="size-4" aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
