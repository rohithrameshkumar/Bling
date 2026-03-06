import React, { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import LocationSearch from "./LocationSearch";

const BOARD_COLORS = {
  CBSE: "#F97316",
  IB: "#9333EA",
  IGCSE: "#2563EB",
  ICSE: "#16A34A",
  "CBSE+IB": "#7C3AED",
  "CBSE+IGCSE": "#0891B2",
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

function boardColor(board) {
  return BOARD_COLORS[board] || "#6B7280";
}

function createSchoolIcon(board, isSelected) {
  const color = boardColor(board);
  const size = isSelected ? 36 : 28;
  const label = board === "CBSE+IB" ? "CB+IB" : board === "CBSE+IGCSE" ? "CB+IG" : board.substring(0, 2);
  return L.divIcon({
    html: `<div class="school-marker" style="background:${color};width:${size}px;height:${size}px;${isSelected ? "box-shadow:0 0 0 3px white,0 0 0 5px " + color + ";" : ""}">${label}</div>`,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createSiteIcon() {
  return L.divIcon({
    html: `<div class="site-marker" title="Potential Site">&#9733;</div>`,
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -20],
  });
}

function createPinIcon() {
  return L.divIcon({
    html: `<div style="background:#2563EB;width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 2px #2563EB,0 3px 10px rgba(37,99,235,.5)"></div>`,
    className: "",
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function formatFee(min, max) {
  if (!min && !max) return "N/A";
  const fmt = (v) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`);
  if (!max) return fmt(min);
  return `${fmt(min)} - ${fmt(max)}`;
}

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
      }
    }
  }, [schools, map]);
  return null;
}

function FlyToHandler({ flyTarget }) {
  const map = useMap();
  useEffect(() => {
    if (flyTarget) {
      map.flyTo([flyTarget.lat, flyTarget.lng], 14, { duration: 1.2 });
    }
  }, [flyTarget, map]);
  return null;
}

function ViewportTracker({ onBoundsChange }) {
  const map = useMap();
  useEffect(() => {
    const handler = () => {
      const b = map.getBounds();
      onBoundsChange({
        north: b.getNorth(),
        south: b.getSouth(),
        east: b.getEast(),
        west: b.getWest(),
      });
    };
    handler();
    map.on("moveend", handler);
    map.on("zoomend", handler);
    return () => { map.off("moveend", handler); map.off("zoomend", handler); };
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

// Demographic heatmap using leaflet.heat with metric-weighted data
function DemographicHeatmapLayer({ demographics, metric, active }) {
  const map = useMap();
  useEffect(() => {
    if (!active || !demographics.length) return;
    const values = demographics.map((d) => d[metric] || 0).filter(Boolean);
    const maxVal = Math.max(...values);
    if (maxVal === 0) return;

    const pts = demographics
      .filter((d) => d[metric])
      .map((d) => [d.lat, d.lng, (d[metric] / maxVal) * 0.8 + 0.1]);

    const scheme = DEMO_COLORS[metric] || DEMO_COLORS.population_density;
    const heat = L.heatLayer(pts, {
      radius: 40, blur: 30, maxZoom: 14, minOpacity: 0.3,
      gradient: {
        0.0: scheme.low,
        0.3: scheme.low,
        0.6: scheme.high + "AA",
        1.0: scheme.high,
      },
    });
    heat.addTo(map);
    return () => { map.removeLayer(heat); };
  }, [demographics, metric, active, map]);
  return null;
}

function MapClickHandler({ pinMode, onPinDrop }) {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    container.style.cursor = pinMode ? "crosshair" : "";
    return () => { container.style.cursor = ""; };
  }, [pinMode, map]);

  useMapEvents({
    click: (e) => {
      if (pinMode) {
        onPinDrop({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
}

function DemographicLayer({ demographics, metric, active }) {
  if (!active || !demographics.length) return null;

  const values = demographics.map((d) => d[metric]).filter(Boolean);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);

  function getColor(val) {
    const pct = maxVal === minVal ? 0.5 : (val - minVal) / (maxVal - minVal);
    const scheme = DEMO_COLORS[metric] || DEMO_COLORS.population_density;
    const lr = parseInt(scheme.low.slice(1, 3), 16);
    const lg = parseInt(scheme.low.slice(3, 5), 16);
    const lb = parseInt(scheme.low.slice(5, 7), 16);
    const hr = parseInt(scheme.high.slice(1, 3), 16);
    const hg = parseInt(scheme.high.slice(3, 5), 16);
    const hb = parseInt(scheme.high.slice(5, 7), 16);
    const r = Math.round(lr + pct * (hr - lr));
    const g = Math.round(lg + pct * (hg - lg));
    const b = Math.round(lb + pct * (hb - lb));
    return `rgb(${r},${g},${b})`;
  }

  function fmtVal(d) {
    if (metric === "population_density") return `${(d[metric] / 1000).toFixed(0)}K/km2`;
    if (metric === "avg_household_income") return `INR ${(d[metric] / 100000).toFixed(1)}L/yr`;
    if (metric === "education_index") return `${(d[metric] * 100).toFixed(0)}%`;
    if (metric === "school_age_pct") return `${d[metric]}%`;
    if (metric === "literacy_rate") return `${d[metric]}%`;
    if (metric === "ward_population") return `${(d[metric] / 1000).toFixed(0)}K`;
    if (metric === "sex_ratio") return `${d[metric]}`;
    if (metric === "residential_growth_score") return d.residential_growth || `${d[metric]}`;
    if (metric === "it_corridor_score") return d.it_corridor ? "Yes" : "No";
    if (metric === "schools_in_area") return `${d[metric]} schools`;
    if (metric === "avg_fee_in_area") return d[metric] > 0 ? `INR ${(d[metric] / 100000).toFixed(1)}L` : "N/A";
    if (metric === "underserved_score") return `${d[metric]}`;
    if (metric === "census_2011_population") return `${(d[metric] / 1000).toFixed(0)}K (2011)`;
    if (metric === "projected_2026_population") return `${(d[metric] / 1000).toFixed(0)}K (2026)`;
    return d[metric];
  }

  const metricLabels = {
    population_density: "Pop. Density",
    avg_household_income: "Avg Income",
    education_index: "Education Index",
    school_age_pct: "School-Age Pop.",
    literacy_rate: "Literacy Rate",
    ward_population: "Ward Population",
    sex_ratio: "Sex Ratio",
    residential_growth_score: "Residential Growth",
    it_corridor_score: "IT Corridor",
    schools_in_area: "Schools in Area",
    avg_fee_in_area: "Avg Fee in Area",
    underserved_score: "Under-served Score",
    census_2011_population: "Census 2011 Pop.",
    projected_2026_population: "Projected 2026 Pop.",
  };

  return (
    <>
      {demographics.map((d, i) => (
        <CircleMarker
          key={i}
          center={[d.lat, d.lng]}
          radius={metric === "population_density" ? Math.max(12, (d[metric] / maxVal) * 30) : 18}
          pathOptions={{
            color: getColor(d[metric]),
            fillColor: getColor(d[metric]),
            fillOpacity: 0.45,
            weight: 2,
          }}
        >
          <Popup>
            <div className="popup-name">{d.area}</div>
            <div className="popup-meta">{d.zone}</div>
            <div className="popup-meta" style={{ marginTop: 4 }}>
              {metricLabels[metric]}: <strong>{fmtVal(d)}</strong>
            </div>
            <div className="popup-meta">Growth: {d.residential_growth}</div>
            {d.it_corridor && <div className="popup-meta" style={{ color: "#2563EB", fontWeight: 600 }}>IT Corridor</div>}
            {d.ward_population && metric !== "ward_population" && (
              <div className="popup-meta">Population: {(d.ward_population / 1000).toFixed(0)}K</div>
            )}
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
}

export default function MapView({
  schools, sites, loading,
  onSelectSchool, onSelectSite, selectedSchool,
  showHeatmap, pinMode, droppedPin, radiusKm, onPinDrop,
  onBoundsChange, demographics, showDemographics, demographicMetric,
  demoDisplayMode, flyTarget,
}) {
  const chennaiCenter = [13.0827, 80.2707];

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
        <div className="pin-mode-hint">
          Click anywhere on the map to drop a pin
        </div>
      )}

      <MapContainer center={chennaiCenter} zoom={11} style={{ width: "100%", height: "100%" }} zoomControl={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        <BoundsUpdater schools={schools} />
        <FlyToHandler flyTarget={flyTarget} />
        <ViewportTracker onBoundsChange={onBoundsChange} />
        <HeatmapLayer schools={schools} active={showHeatmap} />
        <MapClickHandler pinMode={pinMode} onPinDrop={onPinDrop} />
        <LocationSearch />

        {/* Demographic overlays - switch between bubbles and heatmap */}
        {showDemographics && demoDisplayMode === "heatmap" && (
          <DemographicHeatmapLayer demographics={demographics} metric={demographicMetric} active={true} />
        )}
        {showDemographics && demoDisplayMode === "bubbles" && (
          <DemographicLayer demographics={demographics} metric={demographicMetric} active={true} />
        )}

        {schools.map((school) => (
          <Marker
            key={school.id}
            position={[school.lat, school.lng]}
            icon={createSchoolIcon(school.board, selectedSchool?.id === school.id)}
            eventHandlers={{
              click: (e) => {
                if (pinMode) {
                  onPinDrop({ lat: e.latlng.lat, lng: e.latlng.lng });
                } else {
                  onSelectSchool(school);
                }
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
                if (pinMode) {
                  onPinDrop({ lat: e.latlng.lat, lng: e.latlng.lng });
                } else {
                  onSelectSite(site);
                }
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
