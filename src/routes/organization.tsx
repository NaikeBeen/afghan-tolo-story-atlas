import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search, UserRound } from "lucide-react";
import { useState } from "react";
import { Badge, LoadError, inputClass } from "@/components/site/Cms";
import { SearchableSelect } from "@/components/site/SearchableSelect";
import { OrgCardGrid, OrgTree } from "@/components/site/OrgChart";
import { Reveal } from "@/components/site/Reveal";
import { CtaBand, LeaderPortrait, PageHero, SectionHeading } from "@/components/site/Sections";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { leaders } from "@/data/company";
import { pg } from "@/data/pages";
import { ui } from "@/data/ui";
import { fx } from "@/data/extra";
import { useContent, useMediaUrl, useTx, type StaffMember } from "@/lib/cms";
import { mergeOrgChart } from "@/lib/org-chart";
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
  const staff = staffQ.loading ? [] : mergeOrgChart(staffQ.rows.length > 0 ? staffQ.rows : verified);
  const departments = useContent("departments").rows;
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [open, setOpen] = useState<StaffMember | null>(null);

  const byId = new Map(staff.map((m) => [m.id, m]));
  const childrenOf = (id: string | null) =>
    staff
      .filter((m) => (m.parent_id && byId.has(m.parent_id) ? m.parent_id : null) === id)
      .sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id));
  const label = (m: StaffMember) => tx(m.name) || tx(m.job_title) || tr(pg.org.status["listed"]!);
  const needle = q.trim().toLowerCase();
  const filtering = needle !== "" || dept !== "";
  const matches = staff.filter((m) => (!dept || m.department_id === dept) && (!needle || `${tx(m.name)} ${tx(m.job_title)}`.toLowerCase().includes(needle)));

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
              <SearchableSelect
                label={tr(pg.org.department)}
                value={dept}
                onValueChange={setDept}
                placeholder={`${tr(pg.org.department)}: ${tr(pg.common.all)}`}
                searchPlaceholder={tr(pg.common.search)}
                emptyText={tr(pg.common.noResults)}
                allowEmpty
                options={departments.map((department) => ({ value: department.id, label: tx(department.name) }))}
              />
            )}
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground" aria-label={tr(pg.common.legend)}>
            {["active", "listed", "vacant", "planned"].map((s) => (
              <li key={s} className="flex items-center gap-2">
                <Badge tone={s === "active" ? "good" : "muted"}>{tr(pg.org.status[s]!)}</Badge>
                {tr(pg.org.statusNotes[s]!)}
              </li>
            ))}
          </ul>
          <div className="relative mt-8 overflow-hidden rounded-[2rem] border bg-card shadow-soft">
            <div aria-hidden="true" className="h-1.5 bg-linear-to-r from-ink via-brand to-primary" />
            <div className="px-3 py-8 sm:px-6">
              {staffQ.loading ? (
                <div role="status" aria-label={tr(pg.common.loading)} className="flex flex-col items-center gap-5">
                  <div className="h-20 w-64 animate-pulse rounded-2xl bg-secondary motion-reduce:animate-none" />
                  <div className="h-16 w-56 animate-pulse rounded-2xl bg-secondary motion-reduce:animate-none" />
                  <div className="grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
                    {[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-secondary motion-reduce:animate-none" />)}
                  </div>
                </div>
              ) : filtering ? (
                matches.length === 0 ? <p className="py-8 text-center text-muted-foreground">{tr(pg.common.noResults)}</p> : (
                  <OrgCardGrid members={matches} nameOf={(m) => tx(m.name)} roleOf={(m) => tx(m.job_title)} onOpen={setOpen} />
                )
              ) : (
                <OrgTree roots={childrenOf(null)} childrenOf={(id) => childrenOf(id)} nameOf={(m) => tx(m.name)} roleOf={(m) => tx(m.job_title)} onOpen={setOpen} />
              )}
            </div>
          </div>
          {staffQ.failed && <LoadError retry={staffQ.retry} className="mt-6" />}
          {!staffQ.loading && staff.some((m) => m.status === "listed") && (
            <p className="mx-auto mt-6 max-w-3xl rounded-2xl border border-dashed bg-card p-5 leading-relaxed text-muted-foreground">{tr(fx.org.listedNote)}</p>
          )}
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
