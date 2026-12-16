import { Briefcase, Building2, FlaskConical, MapPinned, Megaphone, Truck, UserRound, Wallet, Warehouse, type LucideIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { leaders } from "@/data/company";
import { pg } from "@/data/pages";
import type { StaffMember } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const stripes = ["brand", "primary"] as const;

function accentOf(member: StaffMember): (typeof stripes)[number] {
  if (member.level === "chairman") return "brand";
  if (member.level === "vice_chairman") return "primary";
  return stripes[Math.abs(member.sort_order) % stripes.length] ?? "brand";
}

function iconOf(member: StaffMember): LucideIcon {
  const title = member.job_title?.en ?? "";
  if (title.includes("Sales")) return Briefcase;
  if (title.includes("Market")) return Megaphone;
  if (title.includes("Zone")) return MapPinned;
  if (title.includes("Medical")) return FlaskConical;
  if (title.includes("Finance")) return Wallet;
  if (title.includes("Administrative")) return Building2;
  if (title.includes("Warehouse")) return Warehouse;
  if (title.includes("Logistics")) return Truck;
  return UserRound;
}

function OrgCard({ member, heading, subtitle, named, fill, onOpen }: { member: StaffMember; heading: string; subtitle: string; named: boolean; fill?: boolean; onOpen: () => void }) {
  const leader = leaders.find((item) => item.name.en === member.name?.en);
  const lead = member.level === "chairman" || member.level === "vice_chairman";
  const Icon = iconOf(member);
  return (
    <button
      type="button"
      onClick={onOpen}
      data-accent={accentOf(member)}
      data-lead={lead ? "true" : "false"}
      data-fill={fill ? "true" : "false"}
      className={cn(
        "org-card card-lift relative flex rounded-2xl border bg-card shadow-soft",
        lead ? "items-center gap-3 px-4 py-3.5 text-start" : "flex-col items-center gap-2 px-3 py-3.5 text-center",
      )}
    >
      <span className={cn("org-mark flex shrink-0 items-center justify-center rounded-full font-bold", lead ? "size-12 text-sm" : "size-10")}>
        {leader ? leader.initials : <Icon className={lead ? "size-5" : "size-4"} strokeWidth={1.75} aria-hidden="true" />}
      </span>
      <span className="min-w-0">
        <span className={cn("block font-semibold text-balance text-heading", lead ? "font-display text-lg leading-tight" : "text-[0.8rem] leading-snug")}>{heading}</span>
        {subtitle && (
          <span className={cn("mt-0.5 block", named ? "text-sm text-muted-foreground" : "text-xs font-medium text-muted-foreground")}>{subtitle}</span>
        )}
      </span>
    </button>
  );
}

/**
 * Connected leadership tree. The lines are drawn left to right so they meet;
 * the words inside each card follow the visitor's language.
 */
export function OrgTree({
  roots,
  childrenOf,
  nameOf,
  roleOf,
  onOpen,
}: {
  roots: StaffMember[];
  childrenOf: (id: string) => StaffMember[];
  nameOf: (member: StaffMember) => string;
  roleOf: (member: StaffMember) => string;
  onOpen: (member: StaffMember) => void;
}) {
  const { tr, dir } = useI18n();
  const pending = tr(pg.org.status["listed"]!);
  const scroller = useRef<HTMLDivElement>(null);
  const anchor = roots.map((member) => member.id).join("|");
  useEffect(() => {
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [anchor]);
  const node = (member: StaffMember) => {
    const kids = childrenOf(member.id);
    const name = nameOf(member);
    const role = roleOf(member);
    return (
      <li key={member.id}>
        <div dir={dir}>
          <OrgCard member={member} heading={role || name} subtitle={name && role ? name : name ? "" : pending} named={Boolean(name)} onOpen={() => onOpen(member)} />
        </div>
        {kids.length > 0 && <ul>{kids.map(node)}</ul>}
      </li>
    );
  };
  return (
    <div ref={scroller} className="org-chart">
      <ul>{roots.map(node)}</ul>
    </div>
  );
}

/** Same cards, without connectors, for a search result. */
export function OrgCardGrid({ members, nameOf, roleOf, onOpen }: { members: StaffMember[]; nameOf: (member: StaffMember) => string; roleOf: (member: StaffMember) => string; onOpen: (member: StaffMember) => void }) {
  const { tr, dir } = useI18n();
  const pending = tr(pg.org.status["listed"]!);
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {members.map((member) => {
        const name = nameOf(member);
        const role = roleOf(member);
        return (
          <li key={member.id} dir={dir}>
            <OrgCard member={member} fill heading={role || name} subtitle={name && role ? name : name ? "" : pending} named={Boolean(name)} onOpen={() => onOpen(member)} />
          </li>
        );
      })}
    </ul>
  );
}
