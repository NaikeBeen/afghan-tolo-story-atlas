import { l, type L } from "@/data/types";
import type { StaffMember } from "@/lib/cms";

/** Unfilled posts the client asked to show. No names: employee details are still pending. */
export const ORG_OUTLINE: { key: string; parent: "vice" | "sales"; level: string; sort: number; title: L }[] = [
  { key: "sales", parent: "vice", level: "department_manager", sort: 10, title: l("General Sales Manager", "مدیر عمومی فروش", "د پلور عمومي مدیر") },
  { key: "market", parent: "vice", level: "department_manager", sort: 11, title: l("Market Development Manager", "مدیر توسعه بازار", "د بازار د پراختیا مدیر") },
  { key: "zones", parent: "sales", level: "zone_manager", sort: 12, title: l("Zone Managers", "مدیران حوزه", "د حوزو مدیران") },
  { key: "medical", parent: "vice", level: "officer", sort: 13, title: l("Medical and Scientific Relations Officer", "مسئول روابط طبی و علمی", "د طبي او علمي اړیکو مسئول") },
  { key: "finance", parent: "vice", level: "officer", sort: 14, title: l("Finance Department Officer", "مسئول بخش مالی", "د مالي څانګې مسئول") },
  { key: "admin", parent: "vice", level: "officer", sort: 15, title: l("Administrative Department Officer", "مسئول بخش اداری", "د اداري څانګې مسئول") },
  { key: "warehouse", parent: "vice", level: "officer", sort: 16, title: l("Warehouse Officer / Warehouse Manager", "مسئول و مدیر گدام", "د ګدام مسئول او مدیر") },
  { key: "logistics", parent: "vice", level: "officer", sort: 17, title: l("Logistics Officer / Logistics Manager", "مسئول و مدیر لجستیک", "د لوجستیک مسئول او مدیر") },
];

const titleEn = (member: StaffMember) => (member.job_title?.en ?? "").trim();

/**
 * Adds any requested position that is not already in the published staff list.
 * Zone Managers sit under General Sales Manager. The other posts sit under the Vice Chairman.
 * These lines are a structure outline until management confirms reporting.
 */
export function mergeOrgChart(rows: StaffMember[]): StaffMember[] {
  const have = new Set(rows.map(titleEn));
  const vice = rows.find((member) => member.level === "vice_chairman");
  const ids = new Map<string, string>();
  const existingSales = rows.find((member) => titleEn(member) === "General Sales Manager");
  if (existingSales) ids.set("sales", existingSales.id);

  const added: StaffMember[] = [];
  for (const item of ORG_OUTLINE) {
    if (have.has(item.title.en)) continue;
    const id = `outline-${item.key}`;
    ids.set(item.key, id);
    const parentId = item.parent === "sales" ? (ids.get("sales") ?? null) : (vice?.id ?? null);
    added.push({
      id,
      sort_order: item.sort,
      name: { en: "", fa: "", ps: "" },
      job_title: item.title,
      department_id: null,
      parent_id: parentId,
      level: item.level,
      status: "listed",
      responsibilities: null,
      bio: null,
      email: null,
      phone: null,
      photo_path: null,
    });
  }
  const chart = [...rows, ...added];
  const byTitle = new Map(chart.map((member) => [titleEn(member), member]));
  const sales = byTitle.get("General Sales Manager");
  const viceMember = chart.find((member) => member.level === "vice_chairman");
  // Listed outline posts keep the intended reporting line. Named staff are left as published.
  return chart.map((member) => {
    const item = ORG_OUTLINE.find((entry) => entry.title.en === titleEn(member));
    if (!item || member.status !== "listed") return member;
    const parent = item.parent === "sales" ? sales : viceMember;
    if (!parent || parent.id === member.id || member.parent_id === parent.id) return member;
    return { ...member, parent_id: parent.id };
  });
}
