import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Search, UserRound } from "lucide-react";
import { useState } from "react";
import { Badge, inputClass } from "@/components/site/Cms";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, LeaderPortrait, PageHero, SectionHeading } from "@/components/site/Sections";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { leaders } from "@/data/company";
import { pg } from "@/data/pages";
import { ui } from "@/data/ui";
import { useContent, useMediaUrl, useTx, type StaffMember } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/organization")({
  head: () => seo("Organization — Afghan Tolo Trading Company", "The leadership and organizational structure of Afghan Tolo Trading Company: Chairman Haji Seyed Nasim Banuri and Vice Chairman Haji Mohammad Aziz Fazli."),
  component: OrganizationPage,
});

function Avatar({ member, className }: { member: StaffMember; className?: string }) {
  const url = useMediaUrl(member.photo_path);
  return (
    <span className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-primary", className)}>
      {url ? <img src={url} alt="" loading="lazy" className="size-full object-cover" /> : <UserRound className="size-1/2" strokeWidth={1.5} aria-hidden="true" />}
    </span>
  );
}

function OrganizationPage() {
  const { tr } = useI18n();
  const tx = useTx();
  const staffQ = useContent("staff_members");
  // The two confirmed leaders always appear, even when the staff list cannot be read.
  const verified: StaffMember[] = leaders.map((leader, i) => ({
    id: leader.id, sort_order: i, name: leader.name, job_title: leader.role, department_id: null,
    parent_id: i > 0 ? (leaders[0]?.id ?? null) : null, level: i === 0 ? "chairman" : "vice_chairman", status: "active",
    responsibilities: null, bio: null, email: null, phone: null, photo_path: null,
  }));
  const staff = staffQ.rows.length > 0 ? staffQ.rows : staffQ.loading ? [] : verified;
  const departments = useContent("departments").rows;
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [open, setOpen] = useState<StaffMember | null>(null);
  const [closed, setClosed] = useState<Set<string>>(new Set());

  const byId = new Map(staff.map((m) => [m.id, m]));
  const childrenOf = (id: string | null) => staff.filter((m) => (m.parent_id && byId.has(m.parent_id) ? m.parent_id : null) === id);
  const label = (m: StaffMember) => tx(m.name) || tr(pg.org.status[m.status] ?? pg.org.status["vacant"]!);
  const needle = q.trim().toLowerCase();
  const filtering = needle !== "" || dept !== "";
  const matches = staff.filter((m) => (!dept || m.department_id === dept) && (!needle || `${tx(m.name)} ${tx(m.job_title)}`.toLowerCase().includes(needle)));

  const card = (m: StaffMember) => (
    <button type="button" onClick={() => setOpen(m)} className={cn("card-lift flex w-full items-center gap-4 rounded-2xl border bg-card p-4 text-start shadow-soft", m.status !== "active" && "border-dashed bg-transparent shadow-none")}>
      <Avatar member={m} className="size-14" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-lg font-semibold text-heading">{label(m)}</span>
        <span className="block truncate text-sm text-muted-foreground">{tx(m.job_title)}</span>
      </span>
      <Badge tone={m.status === "active" ? "good" : "muted"}>{tr(pg.org.status[m.status] ?? pg.org.status["planned"]!)}</Badge>
    </button>
  );

  const branch = (m: StaffMember) => {
    const kids = childrenOf(m.id);
    const isOpen = !closed.has(m.id);
    return (
      <li key={m.id}>
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">{card(m)}</div>
          {kids.length > 0 && (
            <button type="button" aria-expanded={isOpen} aria-label={tr(isOpen ? pg.org.collapse : pg.org.expand)}
              onClick={() => setClosed((s) => { const n = new Set(s); if (n.has(m.id)) n.delete(m.id); else n.add(m.id); return n; })}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border bg-card text-heading hover:border-brand">
              <ChevronDown className={cn("size-5 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
            </button>
          )}
        </div>
        {kids.length > 0 && isOpen && <ul className="ms-6 mt-3 space-y-3 border-s-2 border-brand/30 ps-5 md:ms-10">{kids.map(branch)}</ul>}
      </li>
    );
  };

  const boss = open?.parent_id ? byId.get(open.parent_id) : undefined;
  const openDept = departments.find((d) => d.id === open?.department_id);

  return (
    <>
      <PageHero eyebrow={pg.org.eyebrow} title={pg.org.title} lead={pg.org.lead} />

      <section className="container-page mt-20 grid gap-8 md:grid-cols-2">
        {leaders.map((leader, i) => (
          <Reveal key={leader.id} delay={i * 120}>
            <article className="group card-lift flex h-full flex-col overflow-hidden rounded-[2rem] border bg-card shadow-soft">
              <LeaderPortrait className="aspect-16/10 w-full rounded-none" />
              <div className="flex flex-1 flex-col p-8">
                <p className="text-xs font-bold tracking-wider text-accent-foreground uppercase">{tr(leader.department)}</p>
                <h2 className="mt-3 text-3xl font-semibold">{tr(leader.name)}</h2>
                <p className="mt-1 text-lg font-semibold text-muted-foreground">{tr(leader.role)}</p>
                <p className="mt-5 leading-relaxed text-foreground/85">{tr(leader.message[0]!)}</p>
                <Link to="/about" hash={leader.id} className="mt-auto inline-flex items-center gap-2 pt-6 font-bold text-heading hover:text-accent-foreground">
                  {tr(ui.cta.readMessage)}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="mt-24 border-y bg-surface py-20">
        <div className="container-page">
          <SectionHeading title={pg.org.chart} lead={pg.org.chartLead} />
          <div className="mt-10 grid gap-3 sm:grid-cols-[1fr_16rem]">
            <label className="relative block">
              <span className="sr-only">{tr(pg.org.searchStaff)}</span>
              <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr(pg.org.searchStaff)} className={`${inputClass} ps-12`} />
            </label>
            {departments.length > 0 && (
              <select aria-label={tr(pg.org.department)} value={dept} onChange={(e) => setDept(e.target.value)} className={inputClass}>
                <option value="">{tr(pg.org.department)}: {tr(pg.common.all)}</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{tx(d.name)}</option>)}
              </select>
            )}
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground" aria-label={tr(pg.common.legend)}>
            {["active", "vacant", "planned"].map((s) => (
              <li key={s} className="flex items-center gap-2">
                <Badge tone={s === "active" ? "good" : "muted"}>{tr(pg.org.status[s]!)}</Badge>
                {tr(pg.org.statusNotes[s]!)}
              </li>
            ))}
          </ul>
          <div className="mt-8 max-w-3xl">
            {staffQ.loading ? (
              <div role="status" aria-label={tr(pg.common.loading)} className="space-y-3">
                {[0, 1].map((i) => <div key={i} className={cn("h-[5.5rem] animate-pulse rounded-2xl border bg-card motion-reduce:animate-none", i === 1 && "ms-11 md:ms-16")} />)}
              </div>
            ) : filtering ? (
              matches.length === 0 ? <p className="py-8 text-muted-foreground">{tr(pg.common.noResults)}</p> : <ul className="space-y-3">{matches.map((m) => <li key={m.id}>{card(m)}</li>)}</ul>
            ) : (
              <ul className="space-y-3">{childrenOf(null).map(branch)}</ul>
            )}
            {!staffQ.loading && staff.length <= leaders.length && (
              <p className="mt-6 rounded-2xl border border-dashed bg-card p-5 leading-relaxed text-muted-foreground">{tr(pg.org.moreSoon)}</p>
            )}
          </div>
        </div>
      </section>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="rounded-3xl sm:max-w-lg">
          {open && (
            <>
              <DialogHeader className="items-center text-center sm:text-center">
                <Avatar member={open} className="size-24" />
                <DialogTitle className="mt-3 font-display text-2xl text-heading">{label(open)}</DialogTitle>
                <DialogDescription>{tx(open.job_title)}</DialogDescription>
                <Badge tone={open.status === "active" ? "good" : "muted"}>{tr(pg.org.status[open.status] ?? pg.org.status["planned"]!)}</Badge>
              </DialogHeader>
              <dl className="space-y-3 text-sm">
                {openDept && <div><dt className="font-bold text-heading">{tr(pg.org.department)}</dt><dd className="text-muted-foreground">{tx(openDept.name)}</dd></div>}
                {boss && <div><dt className="font-bold text-heading">{tr(pg.org.reportsTo)}</dt><dd className="text-muted-foreground">{label(boss)} — {tx(boss.job_title)}</dd></div>}
                {tx(open.responsibilities) && <div><dt className="font-bold text-heading">{tr(pg.org.responsibilities)}</dt><dd className="whitespace-pre-line text-muted-foreground">{tx(open.responsibilities)}</dd></div>}
                {tx(open.bio) && <div><dd className="whitespace-pre-line leading-relaxed text-foreground/85">{tx(open.bio)}</dd></div>}
                {(open.email || open.phone) && <div><dt className="font-bold text-heading">{tr(pg.dist.contact)}</dt><dd className="text-muted-foreground" dir="ltr">{[open.phone, open.email].filter(Boolean).join(" · ")}</dd></div>}
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>

      <CtaBand type="general" />
    </>
  );
}
