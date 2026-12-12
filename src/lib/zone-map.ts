import { geoCentroid, geoMercator, geoPath, type GeoProjection } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";

// Geometry and counting for the distribution zone map. No wording and no company facts live here.

export const MAP_W = 1000;
export const MAP_H = 760;
/** Kabul city, where the head office is. */
export const KABUL: [number, number] = [69.1723, 34.5553];

/** Used when a zone has no colour of its own in the management panel. */
export const ZONE_PALETTE = ["#F58220", "#F7B955", "#E8657F", "#B07CEB", "#6F7FF5", "#4AA9F0", "#3CC6BE", "#8ED07A"];
export const zoneColor = (color: string | null | undefined, index: number) =>
  color && /^#[0-9a-f]{6}$/i.test(color) ? color : ZONE_PALETTE[index % ZONE_PALETTE.length]!;

export type Selection = { kind: "province"; id: string } | { kind: "zone"; id: string } | { kind: "hq" } | null;

export interface ProvinceShape { id: string; d: string; cx: number; cy: number; width: number }
type Point = [number, number];

export function buildProjection(fc: FeatureCollection): GeoProjection {
  return geoMercator().fitExtent([[28, 28], [MAP_W - 28, MAP_H - 40]], fc);
}

/** One drawable outline per province, with the point and room available for its label. */
export function buildShapes(fc: FeatureCollection, projection: GeoProjection): ProvinceShape[] {
  const path = geoPath(projection);
  return fc.features.map((f) => {
    const [cx, cy] = path.centroid(f);
    const [[x0], [x1]] = path.bounds(f);
    return { id: String(f.id), d: path(f) ?? "", cx, cy, width: x1 - x0 };
  });
}

interface ZoneLike { id: string; center_province_id?: string | null }
interface ProvinceLike { id: string; zone_id: string | null; status: string }
interface LocationLike { province_id: string | null; status: string; office_type: string }

/**
 * Where a zone's marker sits: its chosen centre province, otherwise the geographic
 * middle of the provinces assigned to it. Null while the zone has no provinces.
 */
export function zoneCenter(zone: ZoneLike, provinces: ProvinceLike[], fc: FeatureCollection, projection: GeoProjection): Point | null {
  const byId = (id: string) => fc.features.find((f) => f.id === id) as Feature<Geometry> | undefined;
  const chosen = zone.center_province_id ? byId(zone.center_province_id) : undefined;
  const members = chosen ? [chosen] : provinces.filter((p) => p.zone_id === zone.id).map((p) => byId(p.id)).filter((f): f is Feature<Geometry> => !!f);
  if (members.length === 0) return null;
  return projection(geoCentroid({ type: "FeatureCollection", features: members }));
}

/** A gently lifted curve from the hub to a zone centre. */
export function arcPath(from: Point, to: Point, lift = 0.22): string {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const dx = x1 - x0;
  const dy = y1 - y0;
  // Perpendicular to the line, always bowing towards the top of the map.
  let nx = -dy;
  let ny = dx;
  if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
  const cx = (x0 + x1) / 2 + nx * lift;
  const cy = (y0 + y1) / 2 + ny * lift;
  const r = (n: number) => Math.round(n * 10) / 10;
  return `M${r(x0)},${r(y0)}Q${r(cx)},${r(cy)} ${r(x1)},${r(y1)}`;
}

/** Statuses that mean the company has confirmed its presence in a province. */
export const CONFIRMED = ["hq", "active", "covered"];
export const isConfirmed = (status: string) => CONFIRMED.includes(status);

/** Provinces with a confirmed representative: marked active, or holding an active representative record. */
export function officeProvinceIds(provinces: ProvinceLike[], locations: LocationLike[]): Set<string> {
  const ids = new Set(provinces.filter((p) => p.status === "active").map((p) => p.id));
  for (const x of locations) if (x.status === "active" && x.office_type === "representative" && x.province_id) ids.add(x.province_id);
  return ids;
}

/** Counts for one zone, taken only from the records the company has entered. */
export function zoneStats(zoneId: string, provinces: ProvinceLike[], locations: LocationLike[]) {
  const members = provinces.filter((p) => p.zone_id === zoneId);
  const offices = officeProvinceIds(members, locations.filter((x) => members.some((p) => p.id === x.province_id)));
  return { assigned: members.length, confirmed: members.filter((p) => isConfirmed(p.status)).length, offices: offices.size };
}

/** Keeps the zoomed map inside its frame. */
export function clampView(k: number, x: number, y: number, minK = 1, maxK = 6) {
  const kk = Math.min(maxK, Math.max(minK, k));
  return { k: kk, x: Math.min(0, Math.max(MAP_W * (1 - kk), x)), y: Math.min(0, Math.max(MAP_H * (1 - kk), y)) };
}

/** Zooms to `nextK` while the point (px, py) stays where it is. */
export function zoomAt(view: { k: number; x: number; y: number }, px: number, py: number, nextK: number) {
  const k = Math.min(6, Math.max(1, nextK));
  const r = k / view.k;
  return clampView(k, px - (px - view.x) * r, py - (py - view.y) * r);
}
