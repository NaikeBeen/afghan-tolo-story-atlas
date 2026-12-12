import { Link } from "@tanstack/react-router";
import { ArrowRight, Maximize2, Minimize2, Minus, Plus, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { FeatureCollection } from "geojson";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import geo from "@/data/afghanistan-provinces.geo.json";
import { company } from "@/data/company";
import { pg } from "@/data/pages";
import { PROVINCES } from "@/data/provinces";
import { useTx, type DistributionLocation, type Province, type Zone } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { KABUL, MAP_H, MAP_W, arcPath, buildProjection, buildShapes, clampView, isConfirmed, officeProvinceIds, zoneCenter, zoneColor, zoneStats, zoomAt, type Selection } from "@/lib/zone-map";

// The boundaries are fixed, so they are projected once when this file loads.
const FC = geo as unknown as FeatureCollection;
const PROJECTION = buildProjection(FC);
const SHAPES = buildShapes(FC, PROJECTION);
const SILHOUETTE = SHAPES.map((s) => s.d).join("");
const HUB = PROJECTION(KABUL) as [number, number];
const STATIC_NAMES = new Map(PROVINCES.map((p) => [p.id, p.name]));
const css = (vars: Record<string, string | number>) => vars as CSSProperties;

interface Props {
  zones: Zone[];
  provinces: Province[];
  locations: DistributionLocation[];
  selection: Selection;
  onSelect: (next: Selection) => void;
}

export default function ZoneMap({ zones, provinces, locations, selection, onSelect }: Props) {
  const { tr, lang, num } = useI18n();
  const tx = useTx();
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const viewRef = useRef<SVGGElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const view = useRef({ k: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: false, startX: 0, startY: 0, dist: 0, k: 1 });
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [compact, setCompact] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [tip, setTip] = useState<{ title: string; sub?: string } | null>(null);

  const model = useMemo(() => {
    const zoneInfo = zones.map((zone, i) => {
      const center = zoneCenter(zone, provinces, FC, PROJECTION);
      return { zone, index: i, color: zoneColor(zone.color, i), center, arc: center ? arcPath(HUB, center) : null };
    });
    const zoneById = new Map(zoneInfo.map((z) => [z.zone.id, z]));
    const provinceById = new Map(provinces.map((p) => [p.id, p]));
    const offices = officeProvinceIds(provinces, locations);
    const planned = new Set([
      ...provinces.filter((p) => p.status === "planned").map((p) => p.id),
      ...locations.filter((x) => x.status !== "active" && x.province_id).map((x) => x.province_id as string),
    ].filter((id) => !offices.has(id)));
    return { zoneInfo, zoneById, provinceById, offices, planned };
  }, [zones, provinces, locations]);

  // The panel's wording in the visitor's language first, then the built-in name, so a label never falls back to another language.
  const nameOf = (id: string) => model.provinceById.get(id)?.name?.[lang] || STATIC_NAMES.get(id)?.[lang] || tx(model.provinceById.get(id)?.name) || id;
  const zoneOfProvince = (id: string) => model.zoneById.get(model.provinceById.get(id)?.zone_id ?? "");
  const activeZoneId = selection?.kind === "zone" ? selection.id : selection?.kind === "province" ? (model.provinceById.get(selection.id)?.zone_id ?? null) : null;
  const selectedProvinceId = selection?.kind === "province" ? selection.id : null;
  const stateOf = (zoneId: string | null | undefined) => (!activeZoneId ? undefined : zoneId === activeZoneId ? "on" : "dim");

  /* ---------- zoom and pan: written straight to the SVG, never through React state ---------- */
  const apply = useCallback((next: { k: number; x: number; y: number }, animate = false) => {
    view.current = next;
    const g = viewRef.current;
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!g || !root || !svg) return;
    g.style.transition = animate ? "transform 420ms cubic-bezier(0.2, 0.7, 0.2, 1)" : "none";
    g.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.k})`;
    root.style.setProperty("--inv", String(1 / Math.sqrt(next.k)));
    root.dataset["zoom"] = next.k >= 1.8 ? "near" : "far";
    svg.style.touchAction = next.k > 1.01 ? "none" : "pan-y";
    svg.style.cursor = next.k > 1.01 ? "grab" : "";
  }, []);

  const toMap = (clientX: number, clientY: number) => {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return { x: MAP_W / 2, y: MAP_H / 2, scale: 1 };
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y, scale: 1 / ctm.a };
  };
  const zoomBy = (factor: number) => apply(zoomAt(view.current, MAP_W / 2, MAP_H / 2, view.current.k * factor), !reduced);
  const resetMap = () => { apply({ k: 1, x: 0, y: 0 }, !reduced); onSelect(null); };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      const pinch = e.ctrlKey || e.metaKey;
      const zoomed = view.current.k > 1.01;
      // On a page that scrolls, a plain wheel keeps scrolling the page until the map is zoomed in or full screen.
      if (!pinch && !zoomed && !document.fullscreenElement) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const at = toMap(e.clientX, e.clientY);
      apply(zoomAt(view.current, at.x, at.y, view.current.k * Math.exp(-dy * (pinch ? 0.01 : 0.0015))));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [apply]);

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) gesture.current = { ...gesture.current, moved: false, startX: e.clientX, startY: e.clientY };
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      gesture.current = { ...gesture.current, moved: true, dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: view.current.k };
    }
  };
  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      if (Math.hypot(e.clientX - gesture.current.startX, e.clientY - gesture.current.startY) > 5) gesture.current.moved = true;
      if (view.current.k <= 1.01 || !gesture.current.moved) return;
      const { scale } = toMap(e.clientX, e.clientY);
      apply(clampView(view.current.k, view.current.x + (e.clientX - prev.x) * scale, view.current.y + (e.clientY - prev.y) * scale));
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const mid = toMap((a.x + b.x) / 2, (a.y + b.y) / 2);
      apply(zoomAt(view.current, mid.x, mid.y, gesture.current.k * (Math.hypot(a.x - b.x, a.y - b.y) / gesture.current.dist)));
    }
  };
  const onPointerEnd = (e: ReactPointerEvent<SVGSVGElement>) => { pointers.current.delete(e.pointerId); };

  /* ---------- entrance, screen size, full screen ---------- */
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) { setInView(true); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!inView) return;
    if (reduced) { setReady(true); return; }
    const t = window.setTimeout(() => setReady(true), 2100);
    return () => window.clearTimeout(t);
  }, [inView, reduced]);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    setCanFullscreen(!!document.fullscreenEnabled);
    const onFs = () => setIsFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => { mq.removeEventListener("change", sync); document.removeEventListener("fullscreenchange", onFs); };
  }, []);
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.().catch(() => undefined);
  };

  /* ---------- tooltip: follows the mouse without re-rendering ---------- */
  const moveTip = (e: ReactPointerEvent) => {
    const stage = stageRef.current;
    const el = tipRef.current;
    if (!stage || !el || e.pointerType !== "mouse") return;
    const r = stage.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - r.left, 90), r.width - 90);
    el.style.transform = `translate(${x}px, ${Math.max(e.clientY - r.top - 14, 56)}px) translate(-50%, -100%)`;
  };
  const hoverProps = (title: string, sub?: string, id?: string) => ({
    onPointerEnter: (e: ReactPointerEvent) => { if (e.pointerType === "mouse") { moveTip(e); setTip(sub ? { title, sub } : { title }); if (id) setHover(id); } },
    onPointerLeave: () => { setTip(null); if (id) setHover(null); },
  });
  const pick = (next: Selection) => { if (!gesture.current.moved) onSelect(next); };
  const keyPick = (next: Selection) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(next); }
  };

  const hoverShape = hover ? SHAPES.find((s) => s.id === hover) : undefined;
  const selectedShape = selectedProvinceId ? SHAPES.find((s) => s.id === selectedProvinceId) : undefined;
  const statusLabel = (s: string) => tr(pg.dist.status[s] ?? pg.dist.status["open"]!);
  const pendingOr = (n: number) => (n > 0 ? num(n) : tr(pg.map.pending));

  /* ---------- information panel ---------- */
  const row = (label: string, value: ReactNode) => (
    <div className="flex items-baseline justify-between gap-4 border-t border-night-line py-3 first:border-t-0">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="text-end text-sm font-semibold text-ink-foreground">{value}</dd>
    </div>
  );
  const zoneTag = (color: string, name: string, onClick?: () => void) => {
    const inner = <><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />{name}</>;
    return onClick
      ? <button type="button" onClick={onClick} className="inline-flex items-center gap-2 underline-offset-4 hover:underline">{inner}</button>
      : <span className="inline-flex items-center gap-2">{inner}</span>;
  };

  let panelKey = "none";
  let panel: ReactNode;
  if (selection?.kind === "hq") {
    panelKey = "hq";
    panel = (
      <>
        <p className="text-xs font-bold tracking-wider text-brand uppercase">{tr(pg.map.hqRole)}</p>
        <h3 className="mt-2 text-2xl font-semibold text-ink-foreground">{tr(pg.map.hq)}</h3>
        <p className="mt-1 text-sm text-ink-muted">{tr(company.name)}</p>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">{tr(pg.map.hqText)}</p>
        <dl className="mt-4">
          {row(tr(pg.dist.contact), tr(pg.map.hqPlace))}
          {row(tr(pg.map.zones), num(zones.length))}
        </dl>
      </>
    );
  } else if (selection?.kind === "zone" && model.zoneById.get(selection.id)) {
    const z = model.zoneById.get(selection.id)!;
    const stats = zoneStats(z.zone.id, provinces, locations);
    const members = provinces.filter((p) => p.zone_id === z.zone.id);
    panelKey = `zone-${z.zone.id}`;
    panel = (
      <>
        <p className="text-xs font-bold tracking-wider uppercase" style={{ color: z.color }}>{tr(z.zone.status === "active" ? pg.dist.activeZone : pg.map.provisional)}</p>
        <h3 className="mt-2 flex items-center gap-3 text-2xl font-semibold text-ink-foreground">
          <span className="size-3.5 shrink-0 rounded-full" style={{ backgroundColor: z.color, boxShadow: `0 0 14px ${z.color}` }} aria-hidden="true" />
          {tx(z.zone.name)}
        </h3>
        {tx(z.zone.description) && <p className="mt-3 text-sm leading-relaxed text-ink-muted">{tx(z.zone.description)}</p>}
        <dl className="mt-4">
          {row(tr(pg.map.assigned), num(stats.assigned))}
          {row(tr(pg.map.confirmedCoverage), pendingOr(stats.confirmed))}
          {row(tr(pg.map.offices), pendingOr(stats.offices))}
          {z.zone.manager_name && row(tr(pg.dist.zoneManager), z.zone.manager_name)}
        </dl>
        <ul className="mt-4 flex flex-wrap gap-2">
          {members.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onSelect({ kind: "province", id: p.id })}
                className="min-h-10 rounded-full border border-night-line bg-night px-3.5 text-sm font-semibold text-ink-foreground transition-colors hover:border-brand">
                {nameOf(p.id)}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-ink-muted">{tr(pg.map.provisionalNote)}</p>
      </>
    );
  } else if (selectedProvinceId) {
    const p = model.provinceById.get(selectedProvinceId);
    const z = zoneOfProvince(selectedProvinceId);
    const local = locations.filter((x) => x.province_id === selectedProvinceId);
    const english = STATIC_NAMES.get(selectedProvinceId)?.en;
    panelKey = `province-${selectedProvinceId}`;
    panel = (
      <>
        <p className="text-xs font-bold tracking-wider text-brand uppercase">{tr(pg.dist.statProvinces)}</p>
        <h3 className="mt-2 text-2xl font-semibold text-ink-foreground">{nameOf(selectedProvinceId)}</h3>
        {lang !== "en" && english && <p className="mt-1 text-sm text-ink-muted" dir="ltr">{english}</p>}
        <dl className="mt-4">
          {row(tr(pg.dist.zone), z ? zoneTag(z.color, tx(z.zone.name), () => onSelect({ kind: "zone", id: z.zone.id })) : tr(pg.map.unassigned))}
          {row(tr(pg.map.coverageStatus), p ? (isConfirmed(p.status) ? statusLabel(p.status) : `${statusLabel(p.status)} · ${tr(pg.map.pending)}`) : tr(pg.map.coveragePending))}
          {row(tr(pg.map.office), p?.representative || (model.offices.has(selectedProvinceId) ? tr(pg.map.confirmedOffice) : tr(pg.map.officePending)))}
          {p?.contact && row(tr(pg.dist.contact), <span dir="ltr">{p.contact}</span>)}
          {tx(p?.coverage) && row(tr(pg.dist.coverage), tx(p?.coverage))}
          {local.map((x) => row(
            `${tr(pg.dist.officeTypes[x.office_type] ?? pg.dist.officeTypes["office"]!)} — ${tr(pg.dist.status[x.status] ?? pg.dist.status["planned"]!)}`,
            [tx(x.city), tx(x.address)].filter(Boolean).join("، ") || tr(pg.map.officePending),
          ))}
        </dl>
        {p?.status === "open" && (
          <Link to="/business-cooperation" search={{ form: "representation", province: selectedProvinceId }} className="btn btn-brand mt-5">
            {tr(pg.dist.applyNow)}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        )}
      </>
    );
  } else {
    panel = (
      <>
        <p className="text-xs font-bold tracking-wider text-brand uppercase">{tr(pg.map.hqRole)}</p>
        <h3 className="mt-2 text-2xl font-semibold text-ink-foreground">{tr(pg.map.hq)}</h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{tr(pg.map.hqText)}</p>
        <p className="mt-4 rounded-2xl border border-dashed border-night-line p-4 text-sm leading-relaxed text-ink-muted">{tr(pg.map.selectPrompt)}</p>
      </>
    );
  }

  const controlClass = "flex size-11 items-center justify-center rounded-xl border border-night-line bg-night/85 text-ink-foreground backdrop-blur transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-brand";
  const chipClass = (on: boolean) => cn(
    "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors",
    on ? "border-brand bg-brand text-brand-foreground" : "border-night-line bg-night-raised/60 text-ink-foreground hover:border-brand",
  );
  const legend: { label: string; icon: ReactNode }[] = [
    { label: tr(pg.map.hq), icon: <><circle cx="10" cy="10" r="8" className="zm-lg-ring" /><circle cx="10" cy="10" r="5" className="zm-hq-dot" /><circle cx="10" cy="10" r="1.8" className="zm-hq-core" /></> },
    { label: tr(pg.map.legendZone), icon: <>{[0, 4, 6].map((c, i) => <rect key={c} x={2 + i * 5.6} y="4" width="4.6" height="12" rx="1.5" fill={zoneColor(null, c)} />)}</> },
    { label: tr(pg.map.zoneCenter), icon: <><circle cx="10" cy="10" r="6" className="zm-center-ring" style={css({ "--zc": zoneColor(null, 5) })} /><circle cx="10" cy="10" r="2.2" fill={zoneColor(null, 5)} /></> },
    { label: tr(pg.map.confirmedOffice), icon: <rect x="5.5" y="5.5" width="9" height="9" rx="1.5" transform="rotate(45 10 10)" className="zm-office" style={css({ "--zc": zoneColor(null, 0) })} /> },
    { label: tr(pg.map.plannedLocation), icon: <rect x="5.5" y="5.5" width="9" height="9" rx="1.5" transform="rotate(45 10 10)" className="zm-office-planned" /> },
    { label: tr(pg.map.confirmedCoverage), icon: <rect x="3" y="4" width="14" height="12" rx="3" fill={zoneColor(null, 0)} stroke="white" strokeWidth="1.4" /> },
    { label: tr(pg.map.coveragePending), icon: <rect x="3" y="4" width="14" height="12" rx="3" fill={zoneColor(null, 0)} fillOpacity="0.6" /> },
  ];
  const hqCount = provinces.filter((p) => p.status === "hq").length;
  const stats = [
    { value: num(SHAPES.length), label: tr(pg.map.statProvinces) },
    { value: zones.length ? num(zones.length) : tr(pg.map.pending), label: tr(pg.map.statZones) },
    { value: hqCount ? num(hqCount) : tr(pg.map.pending), label: tr(pg.map.hqRole) },
    { value: pendingOr(model.offices.size), label: tr(pg.map.offices) },
    { value: pendingOr(provinces.filter((p) => isConfirmed(p.status)).length), label: tr(pg.map.statCovered) },
  ];

  return (
    <div ref={rootRef} className="zone-map" data-in={inView} data-zoom="far">
      <div className="flex gap-2 overflow-x-auto pb-3 lg:flex-wrap lg:overflow-visible" role="group" aria-label={tr(pg.map.zones)}>
        <button type="button" aria-pressed={!selection} onClick={resetMap} className={chipClass(!selection)}>{tr(pg.map.allAfghanistan)}</button>
        {model.zoneInfo.map((z) => (
          <button key={z.zone.id} type="button" aria-pressed={activeZoneId === z.zone.id} onClick={() => onSelect({ kind: "zone", id: z.zone.id })} className={chipClass(activeZoneId === z.zone.id)}>
            <span className="size-2.5 rounded-full ring-2 ring-night/40" style={{ backgroundColor: z.color }} aria-hidden="true" />
            {tx(z.zone.name)}
          </button>
        ))}
      </div>

      <div className="mt-3 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div ref={stageRef} className="zm-stage relative min-w-0" onPointerMove={moveTip}>
          <svg ref={svgRef} viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="zm-svg" role="group" aria-label={tr(pg.map.mapLabel)} style={{ direction: "ltr" }}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onPointerLeave={onPointerEnd}>
            <defs>
              <filter id="zm-soft" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="16" /></filter>
            </defs>
            <g ref={viewRef}>
              <path d={SILHOUETTE} className="zm-shadow zm-fade" transform="translate(0 26)" filter="url(#zm-soft)" />
              <path d={SILHOUETTE} className="zm-base zm-fade" transform="translate(0 9)" />

              <g>
                {SHAPES.map((s) => {
                  const z = zoneOfProvince(s.id);
                  const p = model.provinceById.get(s.id);
                  const name = nameOf(s.id);
                  return (
                    <path key={s.id} d={s.d} className="zm-province zm-fade" data-state={stateOf(z?.zone.id)} data-confirmed={p && isConfirmed(p.status) ? "" : undefined}
                      style={css({ ...(z ? { "--zc": z.color } : {}), "--d": `${0.25 + (z?.index ?? 0) * 0.07}s` })}
                      role="button" tabIndex={0} aria-pressed={selectedProvinceId === s.id} aria-label={z ? `${name} — ${tx(z.zone.name)}` : name}
                      onClick={() => pick({ kind: "province", id: s.id })} onKeyDown={keyPick({ kind: "province", id: s.id })}
                      {...hoverProps(name, z ? tx(z.zone.name) : undefined, s.id)} />
                  );
                })}
              </g>
              {hoverShape && hoverShape.id !== selectedProvinceId && <path d={hoverShape.d} className="zm-outline zm-outline-hover" />}
              {selectedShape && <path d={selectedShape.d} className="zm-outline zm-outline-selected" style={css({ "--zc": zoneOfProvince(selectedShape.id)?.color ?? "white" })} />}

              <g className="zm-fade" style={css({ "--d": "1.5s" })} aria-hidden="true">
                {SHAPES.map((s) => {
                  const name = nameOf(s.id);
                  // Hidden until zoomed in: names wider than their province, and names under the head office label.
                  const underHub = Math.abs(s.cx - HUB[0]) < 80 && s.cy > HUB[1] - 34 && s.cy < HUB[1] + 10;
                  const small = underHub || name.length * 6.4 > s.width * 0.92;
                  return (
                    <text key={s.id} x={s.cx} y={s.cy} className="zm-label" direction={lang === "en" ? "ltr" : "rtl"}
                      data-small={small ? "" : undefined} data-on={s.id === selectedProvinceId || s.id === hover ? "" : undefined} data-state={stateOf(zoneOfProvince(s.id)?.zone.id)}>
                      {name}
                    </text>
                  );
                })}
              </g>

              <g>
                {model.zoneInfo.map((z) => z.arc && (
                  <g key={z.zone.id} className="zm-arc" data-state={selection?.kind === "hq" ? "on" : stateOf(z.zone.id)} style={css({ "--zc": z.color, "--i": z.index })}>
                    <path id={`zm-arc-${z.index}`} d={z.arc} pathLength={1} className="zm-arc-line" />
                    {!compact && !reduced && <path d={z.arc} pathLength={1} className="zm-arc-streak" />}
                    {ready && !reduced && (
                      <g className="zm-particle">
                        <circle r="6.5" className="zm-particle-halo" />
                        <circle r="2.4" className="zm-particle-core" />
                        <animateMotion dur={`${3.6 + (z.index % 4) * 0.5}s`} begin={`-${z.index * 0.45}s`} repeatCount="indefinite">
                          <mpath href={`#zm-arc-${z.index}`} />
                        </animateMotion>
                      </g>
                    )}
                  </g>
                ))}
              </g>

              <g className="zm-fade" style={css({ "--d": "1.4s" })}>
                {SHAPES.map((s) => {
                  const office = model.offices.has(s.id);
                  if (!office && !model.planned.has(s.id)) return null;
                  const label = tr(office ? pg.map.confirmedOffice : pg.map.plannedLocation);
                  return (
                    <g key={s.id} transform={`translate(${s.cx} ${s.cy - 16})`} {...hoverProps(nameOf(s.id), label)} onClick={() => pick({ kind: "province", id: s.id })} className="cursor-pointer">
                      <g className="zm-marker">
                        <rect x="-5.5" y="-5.5" width="11" height="11" rx="2" transform="rotate(45)" className={office ? "zm-office" : "zm-office-planned"} style={css({ "--zc": zoneOfProvince(s.id)?.color ?? "white" })} />
                      </g>
                    </g>
                  );
                })}
                {model.zoneInfo.map((z) => z.center && (
                  <g key={z.zone.id} transform={`translate(${z.center[0]} ${z.center[1]})`} className="zm-focus cursor-pointer" style={css({ "--zc": z.color })} data-state={stateOf(z.zone.id)}
                    role="button" tabIndex={0} aria-pressed={activeZoneId === z.zone.id} aria-label={`${tx(z.zone.name)} — ${tr(pg.map.zoneCenter)}`}
                    onClick={() => pick({ kind: "zone", id: z.zone.id })} onKeyDown={keyPick({ kind: "zone", id: z.zone.id })} {...hoverProps(tx(z.zone.name), tr(pg.map.zoneCenter))}>
                    <g className="zm-marker zm-center">
                      <circle r="10" className="zm-pulse" />
                      <circle r="6.5" className="zm-center-ring" />
                      <circle r="2.4" className="zm-center-dot" />
                      <circle r="15" fill="transparent" />
                    </g>
                  </g>
                ))}
              </g>

              <g transform={`translate(${HUB[0]} ${HUB[1]})`} className="zm-fade zm-focus cursor-pointer" style={css({ "--d": "0.9s" })}
                role="button" tabIndex={0} aria-pressed={selection?.kind === "hq"} aria-label={`${tr(company.name)} — ${tr(pg.map.hq)}`}
                onClick={() => pick({ kind: "hq" })} onKeyDown={keyPick({ kind: "hq" })} {...hoverProps(tr(pg.map.hq), tr(pg.map.hqRole))}>
                <g className="zm-marker zm-hq">
                  <circle r="13" className="zm-pulse" />
                  <circle r="13" className="zm-pulse zm-pulse-late" />
                  <circle r="8.5" className="zm-hq-dot" />
                  <circle r="3" className="zm-hq-core" />
                  <text x="0" y="-19" className="zm-hq-label" direction={lang === "en" ? "ltr" : "rtl"}>{tr(pg.map.hq)}</text>
                </g>
              </g>
            </g>
          </svg>

          <div className="absolute end-3 top-3 flex flex-col gap-2">
            <button type="button" className={controlClass} onClick={() => zoomBy(1.6)} aria-label={tr(pg.map.zoomIn)} title={tr(pg.map.zoomIn)}><Plus className="size-5" aria-hidden="true" /></button>
            <button type="button" className={controlClass} onClick={() => zoomBy(1 / 1.6)} aria-label={tr(pg.map.zoomOut)} title={tr(pg.map.zoomOut)}><Minus className="size-5" aria-hidden="true" /></button>
            <button type="button" className={controlClass} onClick={resetMap} aria-label={tr(pg.map.reset)} title={tr(pg.map.reset)}><RotateCcw className="size-5" aria-hidden="true" /></button>
            {canFullscreen && (
              <button type="button" className={cn(controlClass, "hidden md:flex")} onClick={toggleFullscreen} aria-label={tr(isFullscreen ? pg.map.exitFullscreen : pg.map.fullscreen)} title={tr(isFullscreen ? pg.map.exitFullscreen : pg.map.fullscreen)}>
                {isFullscreen ? <Minimize2 className="size-5" aria-hidden="true" /> : <Maximize2 className="size-5" aria-hidden="true" />}
              </button>
            )}
          </div>

          <div ref={tipRef} className="pointer-events-none absolute top-0 left-0 z-10" aria-hidden="true">
            <AnimatePresence>
              {tip && (
                <motion.div key="tip" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.16 }}
                  className="rounded-xl border border-night-line bg-night/90 px-3 py-2 text-center whitespace-nowrap shadow-lift backdrop-blur">
                  <p className="text-sm font-semibold text-ink-foreground">{tip.title}</p>
                  {tip.sub && <p className="text-xs text-ink-muted">{tip.sub}</p>}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <aside className="min-w-0 overflow-hidden rounded-[1.75rem] border border-night-line bg-night-raised/70 p-6 backdrop-blur lg:sticky lg:top-28" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={panelKey} initial={{ opacity: 0, y: reduced ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -8 }} transition={{ duration: reduced ? 0 : 0.22 }}>
              {panel}
              {selection && (
                <button type="button" onClick={resetMap} className="btn btn-on-ink mt-5 w-full justify-center">
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {tr(pg.map.showAll)}
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>

      <p className="mt-3 text-xs text-ink-muted">{tr(pg.map.zoomHint)}</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <section className="rounded-3xl border border-night-line bg-night-raised/50 p-5" aria-label={tr(pg.map.legendTitle)}>
          <h3 className="text-xs font-bold tracking-wider text-ink-muted uppercase">{tr(pg.map.legendTitle)}</h3>
          <ul className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2">
            {legend.map((item) => (
              <li key={item.label} className="flex items-center gap-3 text-sm text-ink-foreground">
                <svg viewBox="0 0 20 20" className="size-5 shrink-0" aria-hidden="true">{item.icon}</svg>
                {item.label}
              </li>
            ))}
          </ul>
        </section>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-night-line bg-night-line sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end bg-night-raised/90 p-4 last:col-span-2">
              <dt className="mt-1 text-xs leading-snug text-ink-muted">{s.label}</dt>
              <dd className={cn("font-display font-semibold text-ink-foreground", /\d|[۰-۹]/.test(s.value) ? "text-3xl" : "text-base text-ink-muted")}>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
