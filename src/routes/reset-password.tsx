import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { inputClass } from "@/components/site/Cms";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Set a new password — Afghan Tolo" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    // The emailed link signs the visitor in with a recovery session.
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    setNote(error ? { ok: false, text: error.message } : { ok: true, text: "Your password has been changed." });
  };

  return (
    <div className="container-page flex justify-center py-16 md:py-24">
      <form onSubmit={submit} className="w-full max-w-md rounded-[2rem] border bg-card p-8 shadow-soft">
        <h1 className="text-3xl font-semibold">Set a new password</h1>
        {!ready && <p className="mt-4 text-muted-foreground">Open this page from the reset link in your email.</p>}
        {ready && !note?.ok && (
          <>
            <label className="mt-6 block text-sm font-semibold text-heading">New password
              <input type="password" required minLength={8} autoComplete="new-password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} mt-1.5`} />
            </label>
            <button type="submit" disabled={busy} className="btn btn-brand mt-6 w-full">{busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Save password</button>
          </>
        )}
        {note && <p role="alert" className={`mt-4 rounded-2xl p-3 text-sm font-medium ${note.ok ? "bg-brand-soft text-accent-foreground" : "bg-destructive/10 text-destructive"}`}>{note.text}</p>}
        <Link to="/admin" className="mt-6 inline-block text-sm font-semibold text-heading underline">Go to the management panel</Link>
      </form>
    </div>
  );
}
