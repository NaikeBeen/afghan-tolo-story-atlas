import { describe, expect, it } from "vitest";
import { products } from "@/data/catalog";
import { leaders } from "@/data/company";
import { buildCatalogPdf, buildSampleDocumentPdf } from "@/lib/catalog-pdf";
import { visibleCategories } from "@/lib/catalog";
import { mergeOrgChart, ORG_OUTLINE } from "@/lib/org-chart";
import type { StaffMember } from "@/lib/cms";

const verified: StaffMember[] = leaders.map((leader, index) => ({
  id: leader.id,
  sort_order: index,
  name: leader.name,
  job_title: leader.role,
  department_id: null,
  parent_id: index > 0 ? (leaders[0]?.id ?? null) : null,
  level: index === 0 ? "chairman" : "vice_chairman",
  status: "active",
  responsibilities: null,
  bio: null,
  email: null,
  phone: null,
  photo_path: null,
}));

describe("completion outline", () => {
  it("hides categories that have no published products", () => {
    const visible = visibleCategories(
      [
        { id: "antibiotics" },
        { id: "analgesics" },
      ],
      products,
    );
    expect(visible.map((item) => item.id)).toEqual(["antibiotics"]);
  });

  it("lists the requested positions without inventing employee names", () => {
    const chart = mergeOrgChart(verified);
    const titles = chart.map((member) => member.job_title?.en);
    for (const item of ORG_OUTLINE) expect(titles).toContain(item.title.en);
    const listed = chart.filter((member) => member.status === "listed");
    expect(listed).toHaveLength(ORG_OUTLINE.length);
    expect(listed.every((member) => !member.name?.en && !member.photo_path)).toBe(true);
    const sales = chart.find((member) => member.job_title?.en === "General Sales Manager");
    const zones = chart.find((member) => member.job_title?.en === "Zone Managers");
    const market = chart.find((member) => member.job_title?.en === "Market Development Manager");
    expect(zones?.parent_id).toBe(sales?.id);
    expect(sales?.parent_id).toBe("vice-chairman");
    expect(market?.parent_id).toBe("vice-chairman");
  });

  it("does not duplicate a position the panel already published", () => {
    const sales: StaffMember = {
      ...verified[0]!,
      id: "sales-row",
      job_title: { en: "General Sales Manager", fa: "", ps: "" },
      level: "department_manager",
      status: "listed",
      parent_id: "vice-chairman",
    };
    const chart = mergeOrgChart([...verified, sales]);
    expect(chart.filter((member) => member.job_title?.en === "General Sales Manager")).toHaveLength(1);
    expect(chart.find((member) => member.job_title?.en === "Zone Managers")?.parent_id).toBe("sales-row");
  });
});

describe("catalog pdf", () => {
  it("builds an English product catalog and a labelled sample document", async () => {
    const catalog = await buildCatalogPdf(products);
    const sample = await buildSampleDocumentPdf();
    expect(Buffer.from(catalog).subarray(0, 5).toString()).toBe("%PDF-");
    expect(Buffer.from(sample).subarray(0, 5).toString()).toBe("%PDF-");
    expect(catalog.byteLength).toBeGreaterThan(1000);
    expect(sample.byteLength).toBeGreaterThan(500);
  });
});
