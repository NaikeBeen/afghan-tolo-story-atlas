import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Loader2, LogOut } from "lucide-react";
import { useState, type FormEvent } from "react";
import { inputClass } from "@/components/site/Cms";
import { supabase } from "@/integrations/supabase/client";
import { AdminProvider, useAdminSession } from "@/lib/admin-auth";
import { canView, ROLE_LABELS, SECTIONS } from "@/lib/admin-config";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Management panel — Afghan Tolo" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminLayout,
});

type Mode = "signin" | "signup" | "forgot";

function SignIn() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setNote({ ok: false, text: "The email or password is not correct, or the email is not confirmed yet." });
    } else if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setNote(error ? { ok: false, text: error.message } : { ok: true, text: "Check your email and open the confirmation link, then sign in here." });
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setNote(error ? { ok: false, text: error.message } : { ok: true, text: "If this email has an account, a reset link has been sent." });
    }
    setBusy(false);
  };

  const titles: Record<Mode, string> = { signin: "Sign in", signup: "Create your staff account", forgot: "Reset your password" };
  return (
    <div className="container-page flex justify-center py-16 md:py-24">
      <form onSubmit={submit} className="w-full max-w-md rounded-[2rem] border bg-card p-8 shadow-soft">
        <p className="eyebrow">Management panel</p>
        <h1 className="mt-4 text-3xl font-semibold">{titles[mode]}</h1>
        {mode === "signup" && <p className="mt-3 text-sm text-muted-foreground">Use the email address a Super Administrator invited. Accounts without an assigned role have no access.</p>}
        <label className="mt-6 block text-sm font-semibold text-heading">Email
          <input type="email" required autoComplete="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} mt-1.5`} />
        </label>
        {mode !== "forgot" && (
          <label className="mt-4 block text-sm font-semibold text-heading">Password
            <input type="password" required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} mt-1.5`} />
          </label>
        )}
        {note && <p role="alert" className={`mt-4 rounded-2xl p-3 text-sm font-medium ${note.ok ? "bg-brand-soft text-accent-foreground" : "bg-destructive/10 text-destructive"}`}>{note.text}</p>}
        <button type="submit" disabled={busy} className="btn btn-brand mt-6 w-full">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
        </button>
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm font-semibold text-heading">
          {mode !== "signin" && <button type="button" className="underline" onClick={() => { setMode("signin"); setNote(null); }}>Back to sign in</button>}
          {mode === "signin" && <button type="button" className="underline" onClick={() => { setMode("signup"); setNote(null); }}>First time? Create account</button>}
          {mode === "signin" && <button type="button" className="underline" onClick={() => { setMode("forgot"); setNote(null); }}>Forgot password</button>}
        </div>
      </form>
    </div>
  );
}

function AdminLayout() {
  const session = useAdminSession();
  if (session.loading) return <div className="flex justify-center py-32"><Loader2 className="size-8 animate-spin text-brand" aria-label="Loading" /></div>;
  if (!session.userId) return <SignIn />;

  const signOut = <button type="button" className="btn btn-outline" onClick={() => void supabase.auth.signOut()}><LogOut className="size-4" aria-hidden="true" />Sign out</button>;
  if (session.roles.length === 0) {
    return (
      <div className="container-page max-w-xl py-24 text-center">
        <h1 className="text-3xl font-semibold">No access yet</h1>
        <p className="mt-4 text-muted-foreground">You are signed in as <span dir="ltr">{session.email}</span>, but no role has been assigned to this account. Ask a Super Administrator to give you access.</p>
        <div className="mt-8 flex justify-center">{signOut}</div>
      </div>
    );
  }

  const visible = SECTIONS.filter((s) => canView(session.roles, s.module));
  const groups = [...new Set(visible.map((s) => s.group))];
  const link = "block rounded-xl px-3 py-2 text-sm font-semibold text-foreground/80 hover:bg-secondary data-[status=active]:bg-brand-soft data-[status=active]:text-accent-foreground";
  return (
    <AdminProvider value={session}>
      <div className="container-page grid gap-8 py-10 lg:grid-cols-[15rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
          <p className="eyebrow">Management panel</p>
          <p className="mt-3 truncate text-sm text-muted-foreground" dir="ltr">{session.email}</p>
          <p className="text-xs text-muted-foreground">{session.roles.map((r) => ROLE_LABELS[r]).join(", ")}</p>
          <nav aria-label="Management panel" className="mt-5 space-y-5">
            <div>
              <Link to="/admin" activeOptions={{ exact: true }} className={link}>Dashboard</Link>
              {canView(session.roles, "users") && <Link to="/admin/users" className={link}>Users & roles</Link>}
            </div>
            {groups.map((g) => (
              <div key={g}>
                <p className="px-3 text-xs font-bold tracking-wider text-muted-foreground uppercase">{g}</p>
                <div className="mt-1">
                  {visible.filter((s) => s.group === g).map((s) => <Link key={s.id} to="/admin/$module" params={{ module: s.id }} className={link}>{s.title}</Link>)}
                </div>
              </div>
            ))}
          </nav>
          <div className="mt-6">{signOut}</div>
        </aside>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </AdminProvider>
  );
}
