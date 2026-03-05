import React, { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";

const BOARD_COLORS = {
  CBSE: "#F97316",
  IB: "#9333EA",
  IGCSE: "#2563EB",
  ICSE: "#16A34A",
  "CBSE+IB": "#7C3AED",
  "CBSE+IGCSE": "#0891B2",
  "ICSE+IGCSE": "#059669",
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
    html: `<div class="site-marker" title="Potential Site">★</div>`,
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
  return `${fmt(min)} – ${fmt(max)}`;
}

// Auto-fit to Chennai bounds on first load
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

// Density heatmap layer
function HeatmapLayer({ schools, active }) {
  const map = useMap();
  useEffect(() => {
    if (!active) return;
    const pts = schools
      .filter((s) => s.lat >= 12.7 && s.lat <= 13.35 && s.lng >= 79.8 && s.lng <= 80.5)
      .map((s) => [s.lat, s.lng, 0.6]);
    // eslint-disable-next-line no-undef
    const heat = L.heatLayer(pts, {
      radius: 30,
      blur: 20,
      maxZoom: 14,
      gradient: { 0.2: "#3B82F6", 0.5: "#F97316", 0.8: "#EF4444", 1.0: "#7F1D1D" },
    });
    heat.addTo(map);
    return () => { map.removeLayer(heat); };
  }, [schools, active, map]);
  return null;
}

// Handle map cursor in pin mode + click to drop pin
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

export default function MapView({
  schools, sites, loading,
  onSelectSchool, onSelectSite, selectedSchool,
  showHeatmap, pinMode, droppedPin, radiusKm, onPinDrop,
}) {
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
    <div className={`map-container${pinMode ? " pin-mode" : ""}`}>
      {/* Pin mode hint */}
      {pinMode && (
        <div className="pin-mode-hint">
          Click anywhere on the map to drop a pin
        </div>
      )}

      <MapContainer center={chennaiCenter} zoom={11} style={{ width: "100%", height: "100%" }} zoomControl={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <BoundsUpdater schools={schools} />
        <HeatmapLayer schools={schools} active={showHeatmap} />
        <MapClickHandler pinMode={pinMode} onPinDrop={onPinDrop} />

        {/* School Markers */}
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

        {/* Potential Site Markers */}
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
              <div className="popup-name" style={{ color: "#EF4444" }}>★ {site.name}</div>
              <div className="popup-meta">{site.area}</div>
              <div className="popup-meta" style={{ marginTop: 4 }}>
                Opportunity Score: <strong>{site.opportunity_score}/10</strong>
              </div>
              <div className="popup-meta">{site.recommended_fee}</div>
            </Popup>
          </Marker>
        ))}

        {/* Dropped Pin + Radius Circle */}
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
