import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Plus, Minus, Globe2, Compass, LocateFixed, Mouse } from "lucide-react";
import PHOTO from "../../assets/photo.webp";
import { STATUS_META, spreadOverlappingMarkers } from "../../data/cityCoordinates";

const INDONESIA_BOUNDS = [
  [-11.2, 94.5],
  [6.5, 141.5],
];

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeImageUrl(url) {
  const s = String(url || "").trim();
  if (!s) return PHOTO;
  if (
    s.startsWith("https://") ||
    s.startsWith("http://") ||
    s.startsWith("data:image/") ||
    s.startsWith("/") ||
    s.startsWith("./")
  ) {
    return s;
  }
  return PHOTO;
}

export default function AtlasMap({
  items,
  selectedId,
  onSelect,
  flyTrigger,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const markerMapRef = useRef(new Map());
  const [scrollZoom, setScrollZoom] = useState(false);
  const [viewMode, setViewMode] = useState("indonesia");

  const markersData = useMemo(() => spreadOverlappingMarkers(items), [items]);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-2.5, 117.5],
      zoom: 5,
      minZoom: 2,
      maxZoom: 15,
      zoomControl: false,
      scrollWheelZoom: false,
      worldCopyJump: true,
      attributionControl: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      maxZoom: 19,
      className: "atlas-osm-tiles",
    }).addTo(map);

    map.fitBounds(INDONESIA_BOUNDS, { padding: [24, 24] });

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layer;

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      markerMapRef.current.clear();
    };
  }, []);

  // Toggle scroll wheel zoom safely
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (scrollZoom) map.scrollWheelZoom.enable();
    else map.scrollWheelZoom.disable();
  }, [scrollZoom]);

  // Render markers cleanly whenever filtered items or selectedId changes
  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();
    markerMapRef.current.clear();

    markersData.forEach((item, index) => {
      const isSelected = String(item.id) === String(selectedId);
      const statusMeta = STATUS_META[item.status] || STATUS_META.Lainnya;
      const photoUrl = safeImageUrl(item.photo);
      const safeName = escapeHtml(item.name);
      const safeCity = escapeHtml(item.city);
      const safeStatus = escapeHtml(item.status);
      const statusSlug = (item.status || "lainnya").toLowerCase();

      const icon = L.divIcon({
        className: "atlas-div-icon-wrap",
        iconSize: [52, 52],
        iconAnchor: [26, 26],
        html: `
          <div class="atlas-marker ${statusSlug} ${isSelected ? "active" : ""}" style="--pin-delay:${Math.min(index * 45, 500)}ms; --pin-ring:${statusMeta.ring}">
            <span class="atlas-marker-pulse"></span>
            <span class="atlas-marker-ring">
              <img src="${escapeHtml(photoUrl)}" alt="${safeName}" onerror="this.onerror=null;this.src='${escapeHtml(PHOTO)}'" />
            </span>
            <span class="atlas-marker-dot"></span>
            <div class="atlas-marker-tooltip">
              <strong>${safeName}</strong>
              <span>${safeCity} · ${safeStatus}</span>
            </div>
          </div>
        `,
      });

      const marker = L.marker([item.displayLat, item.displayLng], {
        icon,
        zIndexOffset: isSelected ? 1000 : 0,
      });

      marker.on("click", () => {
        onSelect(item);
      });

      marker.addTo(layer);
      markerMapRef.current.set(String(item.id), marker);
    });
  }, [markersData, selectedId, onSelect]);

  // Smooth flyTo whenever selected item changes or trigger increments
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const target = markersData.find((x) => String(x.id) === String(selectedId));
    if (!target) return;

    const currentZoom = map.getZoom();
    const nextZoom = Math.max(currentZoom, 7);
    map.flyTo([target.displayLat, target.displayLng], Math.min(nextZoom, 10), {
      duration: 1.05,
      easeLinearity: 0.25,
    });
  }, [selectedId, flyTrigger, markersData]);

  const handleIndonesiaView = () => {
    const map = mapRef.current;
    if (!map) return;
    setViewMode("indonesia");
    map.flyToBounds(INDONESIA_BOUNDS, { padding: [24, 24], duration: 1.1 });
  };

  const handleWorldView = () => {
    const map = mapRef.current;
    if (!map) return;
    setViewMode("world");
    map.flyTo([18, 42], 2, { duration: 1.2 });
  };

  const handleFitMarkers = () => {
    const map = mapRef.current;
    if (!map || !markersData.length) return;
    setViewMode("fit");
    if (markersData.length === 1) {
      map.flyTo([markersData[0].displayLat, markersData[0].displayLng], 8, { duration: 1.0 });
      return;
    }
    const bounds = L.latLngBounds(markersData.map((m) => [m.displayLat, m.displayLng]));
    map.flyToBounds(bounds, { padding: [55, 55], maxZoom: 9, duration: 1.1 });
  };

  return (
    <div className="atlas-map-stage">
      <div
        ref={containerRef}
        className="atlas-leaflet-canvas"
        data-lenis-prevent={scrollZoom ? "" : undefined}
        aria-label="Peta interaktif persebaran alumni VISTARA"
      />

      {/* Ambient corner vignette */}
      <div className="atlas-map-vignette" aria-hidden="true" />

      {/* Top-Left View Presets */}
      <div className="atlas-map-hud top-left">
        <button
          type="button"
          className={`atlas-hud-btn ${viewMode === "indonesia" ? "active" : ""}`}
          onClick={handleIndonesiaView}
        >
          <Compass size={14} /> Indonesia
        </button>
        <button
          type="button"
          className={`atlas-hud-btn ${viewMode === "world" ? "active" : ""}`}
          onClick={handleWorldView}
        >
          <Globe2 size={14} /> Dunia
        </button>
        {markersData.length > 0 && (
          <button
            type="button"
            className={`atlas-hud-btn ${viewMode === "fit" ? "active" : ""}`}
            onClick={handleFitMarkers}
          >
            <LocateFixed size={14} /> Semua Pin
          </button>
        )}
      </div>

      {/* Top-Right Zoom & Wheel Controls */}
      <div className="atlas-map-hud top-right">
        <button
          type="button"
          className={`atlas-hud-btn ${scrollZoom ? "active" : ""}`}
          onClick={() => setScrollZoom((v) => !v)}
          title={scrollZoom ? "Nonaktifkan zoom scroll mouse" : "Aktifkan zoom scroll mouse"}
        >
          <Mouse size={14} />
          <span className="atlas-hud-hide-sm">{scrollZoom ? "Scroll Zoom: On" : "Scroll Zoom"}</span>
        </button>
        <div className="atlas-zoom-stack">
          <button
            type="button"
            className="atlas-hud-icon"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="Perbesar peta"
          >
            <Plus size={15} />
          </button>
          <button
            type="button"
            className="atlas-hud-icon"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="Perkecil peta"
          >
            <Minus size={15} />
          </button>
        </div>
      </div>

      {/* Bottom-Left Legend */}
      <div className="atlas-map-legend">
        <span className="atlas-legend-item">
          <i className="dot kuliah" /> Kuliah
        </span>
        <span className="atlas-legend-item">
          <i className="dot bekerja" /> Bekerja
        </span>
        <span className="atlas-legend-item">
          <i className="dot lainnya" /> Lainnya
        </span>
      </div>
    </div>
  );
}
