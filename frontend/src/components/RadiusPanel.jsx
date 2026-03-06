import React, { useState } from "react";
import L from "leaflet";
import FinancialFeasibility from "./FinancialFeasibility";

const BOARD_COLORS = {
  CBSE: "#F97316", IB: "#9333EA", IGCSE: "#2563EB",
  ICSE: "#16A34A", "CBSE+IB": "#7C3AED", "CBSE+IGCSE": "#0891B2",
};

function haversineKm(lat1, lng1, lat2, lng2) {
  return L.latLng(lat1, lng1).distanceTo(L.latLng(lat2, lng2)) / 1000;
}

function fmtFee(min, max) {
  const f = (v) => v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`;
  if (!min && !max) return "N/A";
  return `${f(min)}–${f(max)}`;
}

export default function RadiusPanel({ pin, radiusKm, setRadiusKm, schools, onClose, onSelectSchool }) {
  const [showFinancial, setShowFinancial] = useState(false);
  if (!pin) return null;

  const nearby = schools
    .map((s) => ({ ...s, distKm: haversineKm(pin.lat, pin.lng, s.lat, s.lng) }))
    .filter((s) => s.distKm <= radiusKm)
    .sort((a, b) => a.distKm - b.distKm);

  const boardBreakdown = nearby.reduce((acc, s) => {
    acc[s.board] = (acc[s.board] || 0) + 1;
    return acc;
  }, {});

  const premiumCbse = nearby.filter(
    (s) => s.board === "CBSE" && ["Premium", "Ultra Premium"].includes(s.fee_tier)
  ).length;

  return (
    <div className="detail-panel" data-testid="radius-panel" style={{ zIndex: 500 }}>
      {/* Header */}
      <div className="detail-header">
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 28, height: 28, background: "#2563EB", borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="8"/></svg>
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>Radius Analysis</div>
              <div style={{ fontSize: 11, color: "#9CA3AF" }}>
                {pin.lat.toFixed(4)}, {pin.lng.toFixed(4)}
              </div>
            </div>
          </div>
        </div>
        <button className="detail-close" onClick={onClose} data-testid="radius-close-btn">×</button>
      </div>

      <div className="detail-body">
        {/* Radius Slider */}
        <div className="detail-section">
          <div className="detail-section-title">Search Radius</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="range" min={1} max={15} step={0.5} value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#2563EB", cursor: "pointer" }}
              data-testid="radius-slider"
            />
            <span style={{ fontSize: 16, fontWeight: 800, color: "#2563EB", minWidth: 50 }}>
              {radiusKm} km
            </span>
          </div>
        </div>

        {/* Summary Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div style={{ background: "#EFF6FF", borderRadius: 8, padding: "10px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#2563EB" }} data-testid="radius-school-count">{nearby.length}</div>
            <div style={{ fontSize: 11, color: "#6B7280" }}>Schools Found</div>
          </div>
          <div style={{ background: "#FEF2F2", borderRadius: 8, padding: "10px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#EF4444" }}>{premiumCbse}</div>
            <div style={{ fontSize: 11, color: "#6B7280" }}>Premium CBSE</div>
          </div>
        </div>

        {/* Board Breakdown */}
        {Object.keys(boardBreakdown).length > 0 && (
          <div className="detail-section">
            <div className="detail-section-title">Competition by Board</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {Object.entries(boardBreakdown)
                .sort((a, b) => b[1] - a[1])
                .map(([board, count]) => (
                  <div key={board} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{
                      width: 10, height: 10, borderRadius: "50%",
                      background: BOARD_COLORS[board] || "#6B7280", flexShrink: 0
                    }} />
                    <span style={{ fontSize: 12, color: "#374151", flex: 1 }}>{board}</span>
                    <div style={{ height: 8, background: "#F3F4F6", borderRadius: 4, width: 60, overflow: "hidden" }}>
                      <div style={{
                        width: `${(count / nearby.length) * 100}%`,
                        height: "100%",
                        background: BOARD_COLORS[board] || "#6B7280",
                        borderRadius: 4,
                      }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#374151", minWidth: 20, textAlign: "right" }}>{count}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* School List */}
        <div className="detail-section">
          <div className="detail-section-title">
            {nearby.length} Schools within {radiusKm} km
          </div>
          {nearby.length === 0 ? (
            <div style={{ color: "#6B7280", fontSize: 13, textAlign: "center", padding: 20 }}>
              No schools in this radius. Great greenfield opportunity!
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 400, overflowY: "auto" }}>
              {nearby.map((s) => (
                <div
                  key={s.id}
                  onClick={() => onSelectSchool(s)}
                  data-testid={`radius-school-${s.id}`}
                  style={{
                    padding: "8px 10px", borderRadius: 8, border: "1.5px solid #F3F4F6",
                    cursor: "pointer", transition: "all .15s", background: "#FAFAFA",
                    display: "flex", alignItems: "center", gap: 8,
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EFF6FF"; e.currentTarget.style.borderColor = "#BFDBFE"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "#FAFAFA"; e.currentTarget.style.borderColor = "#F3F4F6"; }}
                >
                  <div style={{
                    width: 8, height: 8, borderRadius: "50%",
                    background: BOARD_COLORS[s.board] || "#6B7280", flexShrink: 0,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {s.name}
                    </div>
                    <div style={{ fontSize: 11, color: "#9CA3AF" }}>
                      {s.board} · {fmtFee(s.annual_fee_min, s.annual_fee_max)}
                    </div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#6B7280", flexShrink: 0 }}>
                    {s.distKm.toFixed(1)} km
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Financial Feasibility for this pin */}
        <div className="detail-section">
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
            onClick={() => setShowFinancial((v) => !v)}
          >
            <div className="detail-section-title" style={{ cursor: "pointer" }}>
              Financial Feasibility Assessment
            </div>
            <span style={{ fontSize: 16, color: "#2563EB", fontWeight: 700 }}>
              {showFinancial ? "−" : "+"}
            </span>
          </div>
          {showFinancial && <FinancialFeasibility pin={pin} />}
        </div>
      </div>
    </div>
  );
}
