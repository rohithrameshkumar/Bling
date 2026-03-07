import React, { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import LocationSearch from "./LocationSearch";

const BOARD_COLORS = {
  CBSE: "#F97316", IB: "#9333EA", IGCSE: "#2563EB",
  ICSE: "#16A34A", "CBSE+IB": "#7C3AED", "CBSE+IGCSE": "#0891B2",
  "ICSE+IGCSE": "#059669",
};

const DEMO_COLORS = {
  population_density: { low: "#DBEAFE", high: "#1E40AF" },
  avg_household_income: { low: "#D1FAE5", high: "#065F46" },
  education_index: { low: "#FEF3C7", high: "#92400E" },
  school_age_pct: { low: "#FCE7F3", high: "#9D174D" },
  literacy_rate: { low: "#E0E7FF", high: "#3730A3" },
  ward_population: { low: "#FEE2E2", high: "#991B1B" },
  sex_ratio: { low: "#FEF9C3", high: "#854D0E" },
  residential_growth_score: { low: "#ECFDF5", high: "#064E3B" },
  it_corridor_score: { low: "#F3F4F6", high: "#2563EB" },
  schools_in_area: { low: "#FFF7ED", high: "#C2410C" },
  avg_fee_in_area: { low: "#F0FDF4", high: "#166534" },
  underserved_score: { low: "#FEF2F2", high: "#B91C1C" },
  census_2011_population: { low: "#EDE9FE", high: "#5B21B6" },
  projected_2026_population: { low: "#CFFAFE", high: "#155E75" },
};

const METRIC_LABELS = {
  population_density: "Pop. Density", avg_household_income: "Avg Income",
  education_index: "Education Idx", school_age_pct: "School-Age %",
  literacy_rate: "Literacy Rate", ward_population: "Ward Pop.",
  sex_ratio: "Sex Ratio", residential_growth_score: "Growth",
  it_corridor_score: "IT Corridor", schools_in_area: "Schools",
  avg_fee_in_area: "Avg Fee", underserved_score: "Under-served",
  census_2011_population: "Pop. 2011", projected_2026_population: "Pop. 2026",
};

const BASE_MAPS = [
  { id: "light", name: "Light", url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", attr: "&copy; OSM &copy; CARTO" },
  { id: "dark", name: "Dark", url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", attr: "&copy; OSM &copy; CARTO" },
  { id: "street", name: "Street", url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", attr: "&copy; OpenStreetMap" },
  { id: "satellite", name: "Satellite", url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attr: "&copy; Esri" },
  { id: "topo", name: "Topo", url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", attr: "&copy; OpenTopoMap" },
];

function boardColor(b) { return BOARD_COLORS[b] || "#6B7280"; }

function createSchoolIcon(board, isSelected) {
  const color = boardColor(board);
  const size = isSelected ? 36 : 28;
  const label = board === "CBSE+IB" ? "CB+IB" : board === "CBSE+IGCSE" ? "CB+IG" : board.substring(0, 2);
  return L.divIcon({
    html: `<div class="school-marker" style="background:${color};width:${size}px;height:${size}px;${isSelected ? "box-shadow:0 0 0 3px white,0 0 0 5px " + color + ";" : ""}">${label}</div>`,
    className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2],
  });
}

function createSiteIcon() {
  return L.divIcon({
    html: `<div class="site-marker" title="Potential Site">&#9733;</div>`,
    className: "", iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -20],
  });
}

function createPotentialSiteIcon(priority) {
  const colors = { High: "#16A34A", Medium: "#F59E0B", Low: "#94A3B8" };
  const color = colors[priority] || "#F59E0B";
  return L.divIcon({
    html: `<div class="potential-site-marker" style="border-color:${color}" title="Pipeline Site"><svg width="16" height="16" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3" fill="white"/></svg></div>`,
    className: "", iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32],
  });
}

function createPinIcon() {
  return L.divIcon({
    html: `<div style="background:#2563EB;width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 2px #2563EB,0 3px 10px rgba(37,99,235,.5)"></div>`,
    className: "", iconSize: [18, 18], iconAnchor: [9, 9],
  });
}

function formatFee(min, max) {
  if (!min && !max) return "N/A";
  const fmt = (v) => (v >= 100000 ? `${(v / 100000).toFixed(1)}L` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : `${v}`);
  if (!max) return fmt(min);
  return `${fmt(min)} - ${fmt(max)}`;
}

// ── Map helper components ──────────────────────────────────────────────────

function BoundsUpdater({ schools }) {
  const map = useMap();
  const initialized = useRef(false);
  useEffect(() => {
    if (schools.length > 0 && !initialized.current) {
      initialized.current = true;
      const chennai = schools.filter(
        (s) => s.lat >= 12.7 && s.lat <= 13.35 && s.lng >= 79.9 && s.lng <= 80.45
      );
      if (chennai.length) {
        const bounds = L.latLngBounds(chennai.map((s) => [s.lat, s.lng]));
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
        // Ensure moveend fires after fitBounds animation
        setTimeout(() => map.fire("moveend"), 600);
      }
    }
  }, [schools, map]);
  return null;
}

function FlyToHandler({ flyTarget }) {
  const map = useMap();
  useEffect(() => {
    if (flyTarget) map.flyTo([flyTarget.lat, flyTarget.lng], 14, { duration: 1.2 });
  }, [flyTarget, map]);
  return null;
}

function ViewportTracker({ onBoundsChange }) {
  const map = useMap();
  useEffect(() => {
    const handler = () => {
      const b = map.getBounds();
      onBoundsChange({ north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() });
    };
    // Fire after a short delay to ensure fitBounds has completed
    const timer = setTimeout(handler, 500);
    map.on("moveend", handler);
    map.on("zoomend", handler);
    return () => { clearTimeout(timer); map.off("moveend", handler); map.off("zoomend", handler); };
  }, [map, onBoundsChange]);
  return null;
}

function HeatmapLayer({ schools, active }) {
  const map = useMap();
  useEffect(() => {
    if (!active) return;
    const pts = schools
      .filter((s) => s.lat >= 12.7 && s.lat <= 13.35 && s.lng >= 79.8 && s.lng <= 80.5)
      .map((s) => [s.lat, s.lng, 0.6]);
    const heat = L.heatLayer(pts, {
      radius: 30, blur: 20, maxZoom: 14,
      gradient: { 0.2: "#3B82F6", 0.5: "#F97316", 0.8: "#EF4444", 1.0: "#7F1D1D" },
    });
    heat.addTo(map);
    return () => { map.removeLayer(heat); };
  }, [schools, active, map]);
  return null;
}

function MapClickHandler({ pinMode, onPinDrop }) {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    container.style.cursor = pinMode ? "crosshair" : "";
    return () => { container.style.cursor = ""; };
  }, [pinMode, map]);
  useMapEvents({ click: (e) => { if (pinMode) onPinDrop({ lat: e.latlng.lat, lng: e.latlng.lng }); } });
  return null;
}

// ── Base Map Control ───────────────────────────────────────────────────────

function BaseMapControl({ active, setActive }) {
  const map = useMap();
  const layerRef = useRef(null);

  useEffect(() => {
    const bm = BASE_MAPS.find((b) => b.id === active);
    if (layerRef.current) map.removeLayer(layerRef.current);
    layerRef.current = L.tileLayer(bm.url, { attribution: bm.attr, maxZoom: 19 });
    layerRef.current.addTo(map);
    layerRef.current.bringToBack();
    return () => { if (layerRef.current) map.removeLayer(layerRef.current); };
  }, [active, map]);

  return null; // UI is rendered outside MapContainer
}

function BasemapSelector({ active, setActive }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="basemap-control"
      data-testid="basemap-control"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {expanded ? (
        <div className="basemap-options">
          {BASE_MAPS.map((bm) => (
            <button
              key={bm.id}
              data-testid={`basemap-${bm.id}`}
              className={`basemap-option${active === bm.id ? " active" : ""}`}
              onClick={() => { setActive(bm.id); setExpanded(false); }}
            >
              <div className={`basemap-thumb basemap-thumb-${bm.id}`} />
              <span>{bm.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <button className="basemap-toggle" data-testid="basemap-toggle">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
          </svg>
          <span style={{ fontSize: 11 }}>{BASE_MAPS.find((b) => b.id === active)?.name}</span>
        </button>
      )}
    </div>
  );
}

// ── Multi-Metric Demographic Heatmap Layer ─────────────────────────────────

function DemographicHeatmapLayers({ demographics, metrics, active }) {
  const map = useMap();
  const layersRef = useRef([]);

  useEffect(() => {
    // Clean up old layers
    layersRef.current.forEach((l) => map.removeLayer(l));
    layersRef.current = [];

    if (!active || !demographics.length || !metrics.length) return;

    metrics.forEach((metric) => {
      const values = demographics.map((d) => d[metric] || 0).filter(Boolean);
      const maxVal = Math.max(...values);
      if (maxVal === 0) return;

      const pts = demographics
        .filter((d) => d[metric])
        .map((d) => [d.lat, d.lng, (d[metric] / maxVal) * 0.8 + 0.1]);

      const scheme = DEMO_COLORS[metric] || DEMO_COLORS.population_density;
      const opacity = Math.max(0.2, 0.5 / metrics.length);
      const heat = L.heatLayer(pts, {
        radius: 40, blur: 30, maxZoom: 14, minOpacity: opacity,
        gradient: { 0.0: scheme.low, 0.3: scheme.low, 0.6: scheme.high + "AA", 1.0: scheme.high },
      });
      heat.addTo(map);
      layersRef.current.push(heat);
    });

    return () => {
      layersRef.current.forEach((l) => map.removeLayer(l));
      layersRef.current = [];
    };
  }, [demographics, metrics, active, map]);

  return null;
}

// ── Multi-Metric Demographic Bubble Layer ──────────────────────────────────

function DemographicBubbleLayers({ demographics, metrics, active }) {
  if (!active || !demographics.length || !metrics.length) return null;

  // Precompute min/max for each metric
  const metricStats = {};
  metrics.forEach((m) => {
    const vals = demographics.map((d) => d[m]).filter(Boolean);
    metricStats[m] = { min: Math.min(...vals), max: Math.max(...vals) };
  });

  function getColor(metric, val) {
    const { min: minVal, max: maxVal } = metricStats[metric];
    const pct = maxVal === minVal ? 0.5 : (val - minVal) / (maxVal - minVal);
    const scheme = DEMO_COLORS[metric] || DEMO_COLORS.population_density;
    const lr = parseInt(scheme.low.slice(1, 3), 16), lg = parseInt(scheme.low.slice(3, 5), 16), lb = parseInt(scheme.low.slice(5, 7), 16);
    const hr = parseInt(scheme.high.slice(1, 3), 16), hg = parseInt(scheme.high.slice(3, 5), 16), hb = parseInt(scheme.high.slice(5, 7), 16);
    return `rgb(${Math.round(lr + pct * (hr - lr))},${Math.round(lg + pct * (hg - lg))},${Math.round(lb + pct * (hb - lb))})`;
  }

  function fmtVal(d, metric) {
    const v = d[metric];
    if (v == null) return "N/A";
    if (metric === "population_density") return `${(v / 1000).toFixed(0)}K/km2`;
    if (metric === "avg_household_income") return `INR ${(v / 100000).toFixed(1)}L/yr`;
    if (metric === "education_index") return `${(v * 100).toFixed(0)}%`;
    if (metric.includes("pct") || metric === "literacy_rate") return `${v}%`;
    if (metric.includes("population") || metric === "ward_population") return `${(v / 1000).toFixed(0)}K`;
    if (metric === "sex_ratio") return `${v}`;
    if (metric === "it_corridor_score") return d.it_corridor ? "Yes" : "No";
    if (metric === "residential_growth_score") return d.residential_growth || `${v}`;
    if (metric === "schools_in_area") return `${v} schools`;
    if (metric === "avg_fee_in_area") return v > 0 ? `INR ${(v / 100000).toFixed(1)}L` : "N/A";
    return `${v}`;
  }

  const fillOpacity = Math.max(0.2, 0.45 / metrics.length);
  const isSingle = metrics.length === 1;

  return (
    <>
      {demographics.map((d, di) =>
        metrics.map((metric, mi) => {
          const val = d[metric];
          if (!val) return null;
          const { max: maxVal } = metricStats[metric];
          // Offset slightly for overlapping bubbles
          const offset = isSingle ? 0 : (mi - (metrics.length - 1) / 2) * 0.003;
          const radius = isSingle
            ? (metric === "population_density" ? Math.max(12, (val / maxVal) * 30) : 18)
            : Math.max(10, 14 - metrics.length);
          return (
            <CircleMarker
              key={`${di}-${metric}`}
              center={[d.lat + offset, d.lng + offset]}
              radius={radius}
              pathOptions={{
                color: getColor(metric, val),
                fillColor: getColor(metric, val),
                fillOpacity,
                weight: isSingle ? 2 : 1.5,
              }}
            >
              <Popup>
                <div className="popup-name">{d.area}</div>
                <div className="popup-meta">{d.zone}</div>
                {metrics.map((m) => (
                  <div key={m} className="popup-meta" style={{ marginTop: 2 }}>
                    <span style={{ color: DEMO_COLORS[m]?.high || "#333", fontWeight: 600 }}>
                      {METRIC_LABELS[m]}:
                    </span>{" "}
                    {fmtVal(d, m)}
                  </div>
                ))}
                <div className="popup-meta" style={{ marginTop: 4 }}>Growth: {d.residential_growth}</div>
                {d.it_corridor && <div className="popup-meta" style={{ color: "#2563EB", fontWeight: 600 }}>IT Corridor</div>}
              </Popup>
            </CircleMarker>
          );
        })
      )}
    </>
  );
}

// ── Main MapView ───────────────────────────────────────────────────────────

export default function MapView({
  schools, sites, potentialSites = [], loading,
  onSelectSchool, onSelectSite, onEditPotentialSite, selectedSchool,
  showHeatmap, pinMode, droppedPin, radiusKm, onPinDrop,
  onBoundsChange, demographics, showDemographics, demographicMetrics,
  demoDisplayMode, flyTarget,
}) {
  const chennaiCenter = [13.0827, 80.2707];
  const [basemapStyle, setBasemapStyle] = useState("light");

  if (loading && schools.length === 0) {
    return (
      <div className="map-container" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#F0F2F5" }}>
        <div style={{ textAlign: "center", color: "#6B7280" }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>Loading map data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`map-container${pinMode ? " pin-mode" : ""}`}>
      {pinMode && (
        <div className="pin-mode-hint">Click anywhere on the map to drop a pin</div>
      )}

      {/* Basemap selector - rendered outside MapContainer for proper z-index */}
      <BasemapSelector active={basemapStyle} setActive={setBasemapStyle} />

      <MapContainer center={chennaiCenter} zoom={11} style={{ width: "100%", height: "100%" }} zoomControl={true}>
        {/* Base map is handled by BaseMapControl */}
        <BaseMapControl active={basemapStyle} setActive={setBasemapStyle} />
        <BoundsUpdater schools={schools} />
        <FlyToHandler flyTarget={flyTarget} />
        <ViewportTracker onBoundsChange={onBoundsChange} />
        <HeatmapLayer schools={schools} active={showHeatmap} />
        <MapClickHandler pinMode={pinMode} onPinDrop={onPinDrop} />
        <LocationSearch />

        {/* Demographic overlays - multi-metric support */}
        {showDemographics && demoDisplayMode === "heatmap" && (
          <DemographicHeatmapLayers demographics={demographics} metrics={demographicMetrics} active={true} />
        )}
        {showDemographics && demoDisplayMode === "bubbles" && (
          <DemographicBubbleLayers demographics={demographics} metrics={demographicMetrics} active={true} />
        )}

        {schools.map((school) => (
          <Marker
            key={school.id}
            position={[school.lat, school.lng]}
            icon={createSchoolIcon(school.board, selectedSchool?.id === school.id)}
            eventHandlers={{
              click: (e) => {
                if (pinMode) onPinDrop({ lat: e.latlng.lat, lng: e.latlng.lng });
                else onSelectSchool(school);
              },
            }}
          >
            <Popup>
              <div className="popup-name">{school.name}</div>
              <div className="popup-meta">{school.area}</div>
              <div className="popup-meta" style={{ marginTop: 4 }}>
                {formatFee(school.annual_fee_min, school.annual_fee_max)} / yr
              </div>
              <span className="popup-board" style={{ background: boardColor(school.board) }}>{school.board}</span>
            </Popup>
          </Marker>
        ))}

        {sites.map((site) => (
          <Marker
            key={site.id}
            position={[site.lat, site.lng]}
            icon={createSiteIcon()}
            eventHandlers={{
              click: (e) => {
                if (pinMode) onPinDrop({ lat: e.latlng.lat, lng: e.latlng.lng });
                else onSelectSite(site);
              },
            }}
          >
            <Popup>
              <div className="popup-name" style={{ color: "#EF4444" }}>&#9733; {site.name}</div>
              <div className="popup-meta">{site.area}</div>
              <div className="popup-meta" style={{ marginTop: 4 }}>
                Opportunity Score: <strong>{site.opportunity_score}/10</strong>
              </div>
              <div className="popup-meta">{site.recommended_fee}</div>
            </Popup>
          </Marker>
        ))}

        {potentialSites.map((ps) => (
          <Marker
            key={`ps-${ps.id}`}
            position={[ps.lat, ps.lng]}
            icon={createPotentialSiteIcon(ps.priority)}
            eventHandlers={{
              click: (e) => {
                if (pinMode) onPinDrop({ lat: e.latlng.lat, lng: e.latlng.lng });
              },
            }}
          >
            <Popup>
              <div className="popup-name" style={{ color: "#16A34A" }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#16A34A" stroke="none" style={{marginRight:4,verticalAlign:"middle"}}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/></svg>
                {ps.location}
              </div>
              <div className="popup-meta">{ps.area || ps.model || ""}</div>
              {ps.land_area_acres && <div className="popup-meta">Land: {ps.land_area_acres} acres</div>}
              {ps.feasibility && (
                <div className="popup-meta" style={{ marginTop: 4 }}>
                  {ps.feasibility.is_viable ? <span style={{color:"#16A34A"}}>Viable</span> : <span style={{color:"#EF4444"}}>Needs Review</span>}
                  {ps.feasibility.payback_years && <span> | Payback: {ps.feasibility.payback_years}yr</span>}
                </div>
              )}
              <div style={{marginTop:6}}>
                <button
                  onClick={(e) => { e.stopPropagation(); onEditPotentialSite && onEditPotentialSite(ps); }}
                  style={{fontSize:11,padding:"2px 8px",background:"#F97316",color:"white",border:"none",borderRadius:4,cursor:"pointer"}}
                >
                  Edit Site
                </button>
              </div>
            </Popup>
          </Marker>
        ))}

        {droppedPin && (
          <>
            <Marker position={[droppedPin.lat, droppedPin.lng]} icon={createPinIcon()} />
            <Circle
              center={[droppedPin.lat, droppedPin.lng]}
              radius={radiusKm * 1000}
              pathOptions={{ color: "#2563EB", fillColor: "#2563EB", fillOpacity: 0.07, weight: 2, dashArray: "6 4" }}
            />
          </>
        )}
      </MapContainer>
    </div>
  );
}
