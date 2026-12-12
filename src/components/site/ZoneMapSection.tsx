import { ClientOnly } from "@tanstack/react-router";
import { Component, Suspense, lazy, type ReactNode } from "react";
import { pg } from "@/data/pages";
import type { DistributionLocation, Province, Zone } from "@/lib/cms";
import { useI18n } from "@/lib/i18n";
import type { Selection } from "@/lib/zone-map";

// The map and its boundary data load on their own, after the rest of the page.
const ZoneMap = lazy(() => import("./ZoneMap"));

class MapBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

interface Props {
  zones: Zone[];
  provinces: Province[];
  locations: DistributionLocation[];
  selection: Selection;
  onSelect: (next: Selection) => void;
}

/** The dark band holding the interactive zone map; keeps its space while the map loads. */
export function ZoneMapSection(props: Props) {
  const { tr } = useI18n();
  const placeholder = <div className="zm-stage aspect-[1000/760] w-full animate-pulse motion-reduce:animate-none lg:w-[calc(100%-22.25rem)]" role="status" aria-label={tr(pg.common.loading)} />;
  return (
    <section className="zone-map-band mt-24 py-16 md:py-20" aria-labelledby="zone-map-title">
      <div className="container-page">
        <p className="text-xs font-bold tracking-[0.18em] text-brand uppercase">{tr(pg.map.eyebrow)}</p>
        <h2 id="zone-map-title" className="mt-3 max-w-3xl text-3xl font-semibold text-ink-foreground md:text-4xl">{tr(pg.map.title)}</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-ink-muted">{tr(pg.map.lead)}</p>
        <div className="mt-8">
          <MapBoundary fallback={<p className="rounded-3xl border border-dashed border-night-line p-6 text-ink-muted" role="alert">{tr(pg.map.loadFail)}</p>}>
            <ClientOnly fallback={placeholder}>
              <Suspense fallback={placeholder}>
                <ZoneMap {...props} />
              </Suspense>
            </ClientOnly>
          </MapBoundary>
        </div>
      </div>
    </section>
  );
}
