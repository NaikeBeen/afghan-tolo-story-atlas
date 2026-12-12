import type { FeatureCollection } from "geojson";
import { describe, expect, it } from "vitest";
import geo from "@/data/afghanistan-provinces.geo.json";
import { PROVINCE_IDS } from "@/data/provinces";
import { KABUL, MAP_H, MAP_W, arcPath, buildProjection, buildShapes, officeProvinceIds, zoneCenter, zoneColor, zoneStats, zoomAt } from "@/lib/zone-map";

const fc = geo as unknown as FeatureCollection;
const projection = buildProjection(fc);
const shapes = buildShapes(fc, projection);

describe("zone map", () => {
  it("draws all 34 provinces, matching the province list, inside the frame", () => {
    expect(shapes.map((s) => s.id).sort()).toEqual([...PROVINCE_IDS].sort());
    for (const s of shapes) {
      expect(s.d.length).toBeGreaterThan(20);
      expect(s.cx).toBeGreaterThan(0); expect(s.cx).toBeLessThan(MAP_W);
      expect(s.cy).toBeGreaterThan(0); expect(s.cy).toBeLessThan(MAP_H);
    }
  });

  it("keeps the geography the right way round: Herat west of Kabul, Kandahar south of Balkh", () => {
    const at = (id: string) => shapes.find((s) => s.id === id)!;
    expect(at("herat").cx).toBeLessThan(at("kabul").cx);
    expect(at("balkh").cy).toBeLessThan(at("kandahar").cy);
    const hub = projection(KABUL)!;
    expect(Math.hypot(hub[0] - at("kabul").cx, hub[1] - at("kabul").cy)).toBeLessThan(40);
  });

  it("starts every connection at Kabul and ends it at the zone centre", () => {
    const hub = projection(KABUL)!;
    const provinces = [{ id: "herat", zone_id: "w", status: "open" }, { id: "farah", zone_id: "w", status: "open" }];
    const center = zoneCenter({ id: "w" }, provinces, fc, projection)!;
    const d = arcPath(hub, center);
    expect(d.startsWith(`M${Math.round(hub[0] * 10) / 10},${Math.round(hub[1] * 10) / 10}`)).toBe(true);
    expect(d.endsWith(`${Math.round(center[0] * 10) / 10},${Math.round(center[1] * 10) / 10}`)).toBe(true);
    expect(zoneCenter({ id: "empty" }, provinces, fc, projection)).toBeNull();
    const chosen = zoneCenter({ id: "w", center_province_id: "herat" }, provinces, fc, projection)!;
    expect(chosen[0]).toBeCloseTo(projection([62.2, 34.3])![0], -2);
  });

  it("counts coverage and offices only from confirmed records", () => {
    const provinces = [
      { id: "kabul", zone_id: "c", status: "hq" }, { id: "logar", zone_id: "c", status: "open" },
      { id: "parwan", zone_id: "c", status: "planned" }, { id: "herat", zone_id: "w", status: "open" },
    ];
    const locations = [
      { province_id: "logar", status: "planned", office_type: "representative" },
      { province_id: "herat", status: "active", office_type: "representative" },
      { province_id: "kabul", status: "active", office_type: "warehouse" },
    ];
    expect(zoneStats("c", provinces, locations)).toEqual({ assigned: 3, confirmed: 1, offices: 0 });
    expect(zoneStats("w", provinces, locations)).toEqual({ assigned: 1, confirmed: 0, offices: 1 });
    expect([...officeProvinceIds(provinces, locations)]).toEqual(["herat"]);
  });

  it("falls back to the default colour when a zone has none or an invalid one", () => {
    expect(zoneColor("#123ABC", 2)).toBe("#123ABC");
    expect(zoneColor("", 0)).toBe("#F58220");
    expect(zoneColor("red", 0)).toBe("#F58220");
  });

  it("zooms around the given point and never leaves the frame", () => {
    const v = zoomAt({ k: 1, x: 0, y: 0 }, 500, 380, 2);
    expect(v).toEqual({ k: 2, x: -500, y: -380 });
    expect(zoomAt(v, 0, 0, 0.2)).toEqual({ k: 1, x: 0, y: 0 });
    expect(zoomAt({ k: 1, x: 0, y: 0 }, 1000, 760, 50).k).toBe(6);
  });
});
