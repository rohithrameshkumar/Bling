import React, { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const BOARD_COLORS = {
  CBSE: "#F97316",
  IB: "#9333EA",
  IGCSE: "#2563EB",
  ICSE: "#16A34A",
  "CBSE+IB": "#7C3AED",
  "CBSE+IGCSE": "#0891B2",
  "ICSE+IGCSE": "#059669",
};

const FEE_TIER_COLORS = {
  "Ultra Premium": "#7C3AED",
  Premium: "#2563EB",
  "Upper Mid": "#0891B2",
  "Mid-Range": "#16A34A",
  "Budget (Govt)": "#6B7280",
};

function boardColor(board) {
  return BOARD_COLORS[board] || "#6B7280";
}

function createSchoolIcon(board, isSelected) {
  const color = boardColor(board);
  const size = isSelected ? 36 : 28;
  const label = board === "CBSE+IB" ? "CB+IB" : board === "CBSE+IGCSE" ? "CB+IG" : board.substring(0, 2);
  return L.divIcon({
    html: `<div class="school-marker" style="background:${color};width:${size}px;height:${size}px;${isSelected ? "box-shadow:0 0 0 3px white, 0 0 0 5px " + color + ";" : ""}">${label}</div>`,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createSiteIcon() {
  return L.divIcon({
    html: `<div class="site-marker" title="Potential Site">★</div>`,
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -20],
  });
}

function formatFee(min, max) {
  if (!min && !max) return "N/A";
  const fmt = (v) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`);
  if (!max) return fmt(min);
  return `${fmt(min)} – ${fmt(max)}`;
}

// Auto-fit bounds to Chennai area only
function BoundsUpdater({ schools }) {
  const map = useMap();
  const initialized = useRef(false);
  useEffect(() => {
    if (schools.length > 0 && !initialized.current) {
      initialized.current = true;
      // Only consider Chennai-area schools (lat 12.7–13.3, lng 79.9–80.4)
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

export default function MapView({ schools, sites, loading, onSelectSchool, onSelectSite, selectedSchool }) {
  const chennaiCenter = [13.0827, 80.2707];

  if (loading && schools.length === 0) {
    return (
      <div className="map-container" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#F8F9FA" }}>
        <div style={{ textAlign: "center", color: "#6B7280" }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🗺</div>
          <div>Loading map data…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="map-container">
      <MapContainer
        center={chennaiCenter}
        zoom={11}
        style={{ width: "100%", height: "100%" }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <BoundsUpdater schools={schools} />

        {/* School Markers */}
        {schools.map((school) => (
          <Marker
            key={school.id}
            position={[school.lat, school.lng]}
            icon={createSchoolIcon(school.board, selectedSchool?.id === school.id)}
            eventHandlers={{ click: () => onSelectSchool(school) }}
          >
            <Popup>
              <div className="popup-name">{school.name}</div>
              <div className="popup-meta">{school.area}</div>
              <div className="popup-meta" style={{ marginTop: 4 }}>
                {formatFee(school.annual_fee_min, school.annual_fee_max)} / yr
              </div>
              <span
                className="popup-board"
                style={{ background: boardColor(school.board) }}
              >
                {school.board}
              </span>
            </Popup>
          </Marker>
        ))}

        {/* Potential Site Markers */}
        {sites.map((site) => (
          <Marker
            key={site.id}
            position={[site.lat, site.lng]}
            icon={createSiteIcon()}
            eventHandlers={{ click: () => onSelectSite(site) }}
          >
            <Popup>
              <div className="popup-name" style={{ color: "#EF4444" }}>
                ★ {site.name}
              </div>
              <div className="popup-meta">{site.area}</div>
              <div className="popup-meta" style={{ marginTop: 4 }}>
                Opportunity Score: <strong>{site.opportunity_score}/10</strong>
              </div>
              <div className="popup-meta">{site.recommended_fee}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
