import { useEffect, useRef, useState, type ReactNode } from 'react';
import L from 'leaflet';
import { getUiText } from '../lib/translations';
import type { CivicReport, RecurringHotspot, UiLanguageCode } from '../types/suno';
import {
  renderCategoryMarkerHtml,
  renderClusterMarkerHtml,
  renderPickerPinHtml,
} from './CategoryIcon';

interface NeighbourhoodMapProps {
  mode: 'explore' | 'picker';
  centerLat: number;
  centerLng: number;
  reports: CivicReport[];
  hotspots?: RecurringHotspot[];
  selectedReportId?: string | null;
  highlightedReportId?: string | null;
  showHeatmap?: boolean;
  onSelectReport?: (report: CivicReport) => void;
  onSelectHotspot?: (hotspot: RecurringHotspot) => void;
  pickerLat?: number;
  pickerLng?: number;
  onPickerChange?: (lat: number, lng: number) => void;
  darkMode: boolean;
  uiLang?: UiLanguageCode;
  heightClass?: string;
  bottomOverlay?: ReactNode;
}

const COLONY_LABELS = [
  'Shivalik Block B',
  'Press Enclave Marg',
  'Malviya Nagar Mkt',
  'Saket Metro Gate',
  'Geetanjali Park',
  'Khirki Extension',
];

function createCartographicFallbackLayer(darkMode: boolean): L.GridLayer {
  const Grid = L.GridLayer.extend({
    createTile(coords: L.Coords) {
      const tile = document.createElement('canvas');
      const size = this.getTileSize();
      tile.width = size.x;
      tile.height = size.y;
      const ctx = tile.getContext('2d');
      if (!ctx) return tile;

      // Pastel warm cream terrain canvas
      ctx.fillStyle = darkMode ? '#1A211C' : '#F4EFE4';
      ctx.fillRect(0, 0, size.x, size.y);

      const hash = Math.abs((coords.x * 73856093) ^ (coords.y * 19349663));

      if (hash % 3 === 0) {
        ctx.fillStyle = darkMode
          ? 'rgba(46, 139, 74, 0.22)'
          : 'rgba(182, 218, 189, 0.45)';
        ctx.fillRect(26, 28, 96, 82);
      } else if (hash % 5 === 0) {
        ctx.fillStyle = darkMode ? '#223630' : '#D4E8E3';
        ctx.beginPath();
        ctx.moveTo(0, 206);
        ctx.quadraticCurveTo(128, 172, size.x, 198);
        ctx.lineTo(size.x, 224);
        ctx.quadraticCurveTo(128, 198, 0, 232);
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = darkMode
        ? 'rgba(245,240,228,0.06)'
        : 'rgba(222,213,196,0.55)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 4; i++) {
        const yBase = 30 + i * 58 + (hash % 16);
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        ctx.bezierCurveTo(
          size.x * 0.33,
          yBase - 16,
          size.x * 0.66,
          yBase + 16,
          size.x,
          yBase - 6,
        );
        ctx.stroke();
      }

      ctx.strokeStyle = darkMode ? '#29332D' : '#FFFFFF';
      ctx.lineWidth = 4.5;
      for (let offset = 64; offset < size.x; offset += 64) {
        ctx.beginPath();
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset, size.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, offset);
        ctx.lineTo(size.x, offset);
        ctx.stroke();
      }

      ctx.strokeStyle = darkMode ? '#3A453E' : '#FFFFFF';
      ctx.lineWidth = 9;
      if ((coords.x + coords.y) % 2 === 0) {
        ctx.beginPath();
        ctx.moveTo(0, 128);
        ctx.lineTo(size.x, 128);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(128, 0);
        ctx.lineTo(128, size.y);
        ctx.stroke();
      }

      ctx.fillStyle = darkMode
        ? 'rgba(245,240,228,0.28)'
        : 'rgba(110,115,105,0.5)';
      ctx.font = '500 10px sans-serif';
      const label = COLONY_LABELS[hash % COLONY_LABELS.length];
      ctx.fillText(label, 24, 120);

      return tile;
    },
  });

  return new (Grid as unknown as new () => L.GridLayer)();
}

interface MarkerCluster {
  lat: number;
  lng: number;
  items: CivicReport[];
}

function buildPixelClusters(
  map: L.Map,
  reports: CivicReport[],
  thresholdPx: number,
): MarkerCluster[] {
  const clusters: MarkerCluster[] = [];
  for (const r of reports) {
    const pt = map.latLngToContainerPoint([r.location.lat, r.location.lng]);
    let matched: MarkerCluster | null = null;
    for (const c of clusters) {
      const cpt = map.latLngToContainerPoint([c.lat, c.lng]);
      if (Math.hypot(pt.x - cpt.x, pt.y - cpt.y) <= thresholdPx) {
        matched = c;
        break;
      }
    }
    if (matched) {
      matched.items.push(r);
      const len = matched.items.length;
      matched.lat =
        matched.items.reduce((acc, item) => acc + item.location.lat, 0) / len;
      matched.lng =
        matched.items.reduce((acc, item) => acc + item.location.lng, 0) / len;
    } else {
      clusters.push({ lat: r.location.lat, lng: r.location.lng, items: [r] });
    }
  }
  return clusters;
}

export function NeighbourhoodMap({
  mode,
  centerLat,
  centerLng,
  reports,
  hotspots = [],
  selectedReportId,
  highlightedReportId,
  showHeatmap = false,
  onSelectReport,
  onSelectHotspot,
  pickerLat,
  pickerLng,
  onPickerChange,
  darkMode,
  uiLang = 'en',
  heightClass = 'h-[430px]',
  bottomOverlay,
}: NeighbourhoodMapProps) {
  const uiText = getUiText(uiLang);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayersRef = useRef<L.LayerGroup | null>(null);
  const hotspotLayerRef = useRef<L.LayerGroup | null>(null);
  const heatmapLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const onPickerChangeRef = useRef(onPickerChange);
  const onSelectReportRef = useRef(onSelectReport);
  const onSelectHotspotRef = useRef(onSelectHotspot);
  const [zoomLevel, setZoomLevel] = useState(mode === 'picker' ? 16 : 15);
  const [tileProvider, setTileProvider] = useState<'osm' | 'esri' | 'offline'>(
    'osm',
  );

  onPickerChangeRef.current = onPickerChange;
  onSelectReportRef.current = onSelectReport;
  onSelectHotspotRef.current = onSelectHotspot;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialZoom = mode === 'picker' ? 16 : 15;
    const map = L.map(containerRef.current, {
      center: [centerLat, centerLng],
      zoom: initialZoom,
      zoomControl: false,
      attributionControl: true,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    baseLayersRef.current = L.layerGroup().addTo(map);
    hotspotLayerRef.current = L.layerGroup().addTo(map);
    heatmapLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    map.on('zoomend', () => {
      if (typeof map.getZoom === 'function') setZoomLevel(map.getZoom());
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (mode === 'picker' && onPickerChangeRef.current) {
        onPickerChangeRef.current(e.latlng.lat, e.latlng.lng);
      }
    });

    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(containerRef.current);
    const timer = setTimeout(() => map.invalidateSize(), 120);

    return () => {
      clearTimeout(timer);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      baseLayersRef.current = null;
      hotspotLayerRef.current = null;
      heatmapLayerRef.current = null;
      markersLayerRef.current = null;
      pickerMarkerRef.current = null;
      radiusCircleRef.current = null;
    };
  }, [mode]);

  useEffect(() => {
    const baseGroup = baseLayersRef.current;
    if (!baseGroup) return;
    baseGroup.clearLayers();

    // Pastel canvas sits underneath as zIndex 1 for instant load & offline resilience
    const fallbackTerrain = createCartographicFallbackLayer(darkMode);
    if (typeof fallbackTerrain.setZIndex === 'function') {
      fallbackTerrain.setZIndex(1);
    }
    baseGroup.addLayer(fallbackTerrain);

    // OpenStreetMap standard tiles (zero API key required, reliable full street detail in India)
    const osmUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    const esriBackupUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';

    let errorCount = 0;
    let esriAdded = false;

    const primaryLayer = L.tileLayer(osmUrl, {
      maxZoom: 19,
      className: 'suno-live-tiles',
      attribution: '&copy; OpenStreetMap contributors',
      opacity: 1,
    });
    if (typeof primaryLayer.setZIndex === 'function') primaryLayer.setZIndex(2);

    primaryLayer.on('tileload', () => {
      setTileProvider('osm');
    });

    primaryLayer.on('tileerror', (ev) => {
      const tileEl = (ev as L.TileErrorEvent).tile;
      if (tileEl) tileEl.style.opacity = '0';
      errorCount += 1;
      if (errorCount >= 3 && !esriAdded && baseLayersRef.current) {
        esriAdded = true;
        const esriLayer = L.tileLayer(esriBackupUrl, {
          maxZoom: 19,
          className: 'suno-live-tiles',
          attribution: '&copy; Esri',
          opacity: 1,
        });
        if (typeof esriLayer.setZIndex === 'function') esriLayer.setZIndex(3);
        let esriErr = 0;
        esriLayer.on('tileload', () => setTileProvider('esri'));
        esriLayer.on('tileerror', (ee) => {
          const el = (ee as L.TileErrorEvent).tile;
          if (el) el.style.opacity = '0';
          esriErr += 1;
          if (esriErr >= 4) setTileProvider('offline');
        });
        baseLayersRef.current.addLayer(esriLayer);
      }
    });

    baseGroup.addLayer(primaryLayer);
  }, [darkMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const current = map.getCenter();
    const moved =
      Math.abs(current.lat - centerLat) > 0.0004 ||
      Math.abs(current.lng - centerLng) > 0.0004;
    if (moved) {
      map.flyTo([centerLat, centerLng], mode === 'picker' ? 16 : 15, {
        duration: 0.55,
      });
    }
  }, [centerLat, centerLng, mode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'explore' || !selectedReportId) return;
    const target = reports.find((r) => r.id === selectedReportId);
    if (!target) return;
    const cur = map.getCenter();
    const dist =
      Math.abs(cur.lat - target.location.lat) +
      Math.abs(cur.lng - target.location.lng);
    if (dist > 0.0012) {
      map.flyTo([target.location.lat, target.location.lng], Math.max(15, zoomLevel), {
        duration: 0.45,
      });
    }
  }, [selectedReportId, reports, mode, zoomLevel]);

  useEffect(() => {
    const group = hotspotLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (mode !== 'explore') return;

    for (const hs of hotspots) {
      const ring = L.circle([hs.lat, hs.lng], {
        radius: 190,
        color: '#D48C21',
        weight: 2,
        dashArray: '6 6',
        fillColor: '#E8A842',
        fillOpacity: 0.14,
      });
      ring.bindTooltip(`${hs.title} (${hs.reportCount} linked)`, {
        direction: 'top',
      });
      ring.on('click', () => onSelectHotspotRef.current?.(hs));
      group.addLayer(ring);
    }
  }, [hotspots, mode]);

  useEffect(() => {
    const heatGroup = heatmapLayerRef.current;
    if (!heatGroup) return;
    heatGroup.clearLayers();
    if (!showHeatmap || mode !== 'explore') return;

    for (const r of reports) {
      if (
        r.resolutionState === 'community_verified' ||
        r.resolutionState === 'resolution_evidence_confirmed'
      ) {
        continue;
      }
      const weight =
        r.corroborationCount +
        r.signalCounts.getting_worse * 2 +
        (r.urgency === 'urgent' ? 3 : 0);
      const radius = Math.min(260, 85 + weight * 18);
      const outer = L.circle([r.location.lat, r.location.lng], {
        radius,
        stroke: false,
        fillColor: r.urgency === 'urgent' ? '#E06324' : '#D48C21',
        fillOpacity: 0.24,
      });
      const core = L.circle([r.location.lat, r.location.lng], {
        radius: radius * 0.45,
        stroke: false,
        fillColor: '#E06324',
        fillOpacity: 0.36,
      });
      heatGroup.addLayer(outer);
      heatGroup.addLayer(core);
    }
  }, [reports, showHeatmap, mode]);

  useEffect(() => {
    const map = mapRef.current;
    const group = markersLayerRef.current;
    if (!group || !map) return;
    group.clearLayers();

    const shouldCluster =
      mode === 'explore' &&
      zoomLevel <= 14 &&
      typeof map.latLngToContainerPoint === 'function';

    if (shouldCluster) {
      const clusters = buildPixelClusters(map, reports, 46);
      for (const cluster of clusters) {
        if (cluster.items.length === 1) {
          const r = cluster.items[0];
          const icon = L.divIcon({
            className: 'suno-pin-wrapper',
            html: renderCategoryMarkerHtml(r.category, {
              selected: r.id === selectedReportId,
              highlightedDuplicate: r.id === highlightedReportId,
              resolutionState: r.resolutionState,
              createdByMe: r.createdByMe,
              urgency: r.urgency,
              count: r.corroborationCount,
            }),
            iconSize: [42, 48],
            iconAnchor: [21, 38],
          });
          const m = L.marker([r.location.lat, r.location.lng], {
            icon,
            keyboard: true,
            alt: `${r.title} - ${r.location.areaName}`,
          });
          m.on('click', () => onSelectReportRef.current?.(r));
          group.addLayer(m);
        } else {
          const hasUrgent = cluster.items.some(
            (i) => i.urgency === 'urgent' && i.resolutionState === 'open',
          );
          const icon = L.divIcon({
            className: 'suno-pin-wrapper',
            html: renderClusterMarkerHtml(cluster.items.length, hasUrgent),
            iconSize: [52, 52],
            iconAnchor: [26, 26],
          });
          const m = L.marker([cluster.lat, cluster.lng], {
            icon,
            keyboard: true,
            alt: `${cluster.items.length} nearby issues`,
          });
          m.on('click', () => {
            map.flyTo([cluster.lat, cluster.lng], Math.min(17, zoomLevel + 2), {
              duration: 0.45,
            });
          });
          group.addLayer(m);
        }
      }
      return;
    }

    for (const report of reports) {
      const icon = L.divIcon({
        className: 'suno-pin-wrapper',
        html: renderCategoryMarkerHtml(report.category, {
          selected: report.id === selectedReportId,
          highlightedDuplicate: report.id === highlightedReportId,
          resolutionState: report.resolutionState,
          createdByMe: report.createdByMe,
          urgency: report.urgency,
          count: report.corroborationCount,
        }),
        iconSize: [42, 48],
        iconAnchor: [21, 38],
      });

      const marker = L.marker([report.location.lat, report.location.lng], {
        icon,
        keyboard: true,
        alt: `${report.title} - ${report.location.areaName}`,
      });

      if (mode === 'explore') {
        marker.on('click', () => onSelectReportRef.current?.(report));
      } else {
        marker.bindTooltip(
          `${report.title} (${report.corroborationCount} confirming)`,
          { direction: 'top', offset: [0, -14] },
        );
      }
      group.addLayer(marker);
    }
  }, [reports, selectedReportId, highlightedReportId, mode, zoomLevel]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'picker') return;

    const lat = pickerLat ?? centerLat;
    const lng = pickerLng ?? centerLng;

    if (!pickerMarkerRef.current) {
      const marker = L.marker([lat, lng], {
        draggable: true,
        zIndexOffset: 900,
        icon: L.divIcon({
          className: 'suno-pin-wrapper',
          html: renderPickerPinHtml(),
          iconSize: [44, 52],
          iconAnchor: [22, 46],
        }),
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onPickerChangeRef.current?.(pos.lat, pos.lng);
      });

      pickerMarkerRef.current = marker;
    } else {
      pickerMarkerRef.current.setLatLng([lat, lng]);
    }

    if (!radiusCircleRef.current) {
      radiusCircleRef.current = L.circle([lat, lng], {
        radius: 180,
        color: '#E06324',
        weight: 1.5,
        dashArray: '5 5',
        fillColor: '#E06324',
        fillOpacity: 0.09,
      }).addTo(map);
    } else {
      radiusCircleRef.current.setLatLng([lat, lng]);
    }
  }, [mode, pickerLat, pickerLng, centerLat, centerLng]);

  const handleFitAllPins = () => {
    const map = mapRef.current;
    if (!map || reports.length === 0) return;
    if (typeof map.fitBounds === 'function' && typeof L.latLngBounds === 'function') {
      const bounds = L.latLngBounds(
        reports.map((r) => [r.location.lat, r.location.lng] as [number, number]),
      );
      map.fitBounds(bounds, {
        paddingTopLeft: [36, 48],
        paddingBottomRight: [36, 86],
        maxZoom: 16,
      });
    } else {
      map.flyTo([centerLat, centerLng], 15, { duration: 0.45 });
    }
  };

  return (
    <div
      className={`relative isolate z-0 w-full overflow-hidden rounded-[22px] border border-[var(--suno-border)] bg-[var(--suno-terrain)] shadow-[0_4px_18px_rgba(31,38,33,0.06)] ${heightClass}`}
    >
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full"
        aria-label={
          mode === 'picker'
            ? 'Interactive location picker map. Tap anywhere or drag pin.'
            : 'Neighbourhood civic reports map'
        }
      />

      {mode === 'explore' && (
        <div className="pointer-events-none absolute left-3 top-3 z-[400] flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--suno-border)] bg-[var(--suno-surface)]/95 px-2.5 py-1 text-[11px] font-semibold text-[var(--suno-ink)] shadow-sm backdrop-blur-sm">
            <span
              className={`h-2 w-2 rounded-full ${
                tileProvider === 'offline' ? 'bg-[#D48C21]' : 'bg-[#22763F]'
              }`}
            />
            <span>{tileProvider === 'offline' ? uiText.offlineBadge : uiText.liveMapBadge}</span>
          </span>

          {reports.length > 1 && (
            <button
              type="button"
              onClick={handleFitAllPins}
              className="pointer-events-auto rounded-[8px] border border-[var(--suno-border)] bg-[var(--suno-surface)]/95 px-2.5 py-1 text-[11px] font-semibold text-[var(--suno-accent-text)] shadow-sm backdrop-blur-sm transition hover:border-[#E06324]"
            >
              {uiText.fitAllBtn} ({reports.length})
            </button>
          )}
        </div>
      )}

      {bottomOverlay && (
        <div className="pointer-events-none absolute inset-x-3 bottom-5 z-[410]">
          <div className="pointer-events-auto flex items-center justify-center gap-2">
            {bottomOverlay}
          </div>
        </div>
      )}
    </div>
  );
}
