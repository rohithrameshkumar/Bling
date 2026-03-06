import React, { useState, useMemo } from "react";
import axios from "axios";
import L from "leaflet";
import FinancialFeasibility from "./FinancialFeasibility";

const API = process.env.REACT_APP_BACKEND_URL;

const BOARD_COLORS = {
  CBSE: "#F97316", IB: "#9333EA", IGCSE: "#2563EB",
  ICSE: "#16A34A", "CBSE+IB": "#7C3AED", "CBSE+IGCSE": "#0891B2",
};

function haversineKm(lat1, lng1, lat2, lng2) {
  return L.latLng(lat1, lng1).distanceTo(L.latLng(lat2, lng2)) / 1000;
}

function fmtFee(min, max) {
  const f = (v) => v >= 100000 ? `INR ${(v / 100000).toFixed(1)}L` : v >= 1000 ? `INR ${(v / 1000).toFixed(0)}K` : `INR ${v}`;
  if (!min && !max) return "N/A";
  return `${f(min)}-${f(max)}`;
}

const DEFAULT_REPORT_SECTIONS = {
  executive_summary: true,
  key_metrics: true,
  competition_analysis: true,
  property_prices: true,
  demographics: true,
  school_list: true,
};

const SECTION_LABELS = {
  executive_summary: "Executive Summary",
  key_metrics: "Key Metrics",
  competition_analysis: "Competition Analysis",
  property_prices: "Property Market Data",
  demographics: "Demographic Profile",
  school_list: "Schools List",
};

export default function RadiusPanel({ pin, radiusKm, setRadiusKm, schools, propertyPrices, onClose, onSelectSchool }) {
  const [showFinancial, setShowFinancial] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [showReportOptions, setShowReportOptions] = useState(false);
  const [reportSections, setReportSections] = useState(DEFAULT_REPORT_SECTIONS);

  // Find nearest property price data (must be called before early return)
  const nearestPrice = useMemo(() => {
    if (!pin || !propertyPrices || !propertyPrices.length) return null;
    let best = null;
    let bestDist = Infinity;
    for (const p of propertyPrices) {
      const dist = haversineKm(pin.lat, pin.lng, p.lat, p.lng);
      if (dist < bestDist) {
        bestDist = dist;
        best = { ...p, distKm: dist };
      }
    }
    return best && best.distKm < 5 ? best : null;
  }, [pin, propertyPrices]);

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

  const toggleSection = (key) => {
    setReportSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerateReport = async () => {
    setReportLoading(true);
    try {
      const r = await axios.post(`${API}/api/reports/generate`, {
        lat: pin.lat,
        lng: pin.lng,
        radius_km: radiusKm,
        sections: reportSections,
      }, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([r.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `RoRa_SiteReport.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Report generation failed", e);
    }
    setReportLoading(false);
  };

  const selectAllSections = () => {
    setReportSections(
      Object.keys(DEFAULT_REPORT_SECTIONS).reduce((acc, k) => ({ ...acc, [k]: true }), {})
    );
  };

  const deselectAllSections = () => {
    setReportSections(
      Object.keys(DEFAULT_REPORT_SECTIONS).reduce((acc, k) => ({ ...acc, [k]: false }), {})
    );
  };

  const selectedCount = Object.values(reportSections).filter(Boolean).length;

  return (
    <div className="detail-panel" data-testid="radius-panel" style={{ zIndex: 500 }}>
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
        <button className="detail-close" onClick={onClose} data-testid="radius-close-btn">x</button>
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

        {/* Property Price Card */}
        {nearestPrice && (
          <div className="detail-section" data-testid="property-price-card">
            <div className="detail-section-title">Property Prices (Nearby)</div>
            <div style={{ background: "#FFFBEB", borderRadius: 8, padding: 10, border: "1.5px solid #FDE68A" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#92400E", marginBottom: 6 }}>
                {nearestPrice.area}
                <span style={{ fontSize: 10, fontWeight: 500, color: "#B45309", marginLeft: 6 }}>
                  {nearestPrice.distKm.toFixed(1)} km away
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, fontSize: 11 }}>
                <span style={{ color: "#6B7280" }}>Residential</span>
                <span style={{ color: "#111827", fontWeight: 600, textAlign: "right" }}>INR {nearestPrice.residential_sqft.toLocaleString()}/sqft</span>
                <span style={{ color: "#6B7280" }}>Commercial Rent</span>
                <span style={{ color: "#111827", fontWeight: 600, textAlign: "right" }}>INR {nearestPrice.commercial_rent_sqft}/sqft/mo</span>
                <span style={{ color: "#6B7280" }}>Land Price</span>
                <span style={{ color: "#111827", fontWeight: 600, textAlign: "right" }}>INR {nearestPrice.land_sqft.toLocaleString()}/sqft</span>
                <span style={{ color: "#6B7280" }}>YoY Growth</span>
                <span style={{ color: nearestPrice.yoy_pct >= 8 ? "#16A34A" : "#F97316", fontWeight: 600, textAlign: "right" }}>
                  +{nearestPrice.yoy_pct}%
                </span>
                <span style={{ color: "#6B7280" }}>Micro Market</span>
                <span style={{ color: "#111827", fontWeight: 600, textAlign: "right" }}>{nearestPrice.micro_market}</span>
              </div>
              <div style={{ fontSize: 9, color: "#B45309", marginTop: 6 }}>
                Source: Curated market research (2026 estimates)
              </div>
            </div>
          </div>
        )}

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
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 300, overflowY: "auto" }}>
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
                      {s.board} - {fmtFee(s.annual_fee_min, s.annual_fee_max)}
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

        {/* Financial Feasibility */}
        <div className="detail-section">
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
            onClick={() => setShowFinancial((v) => !v)}
          >
            <div className="detail-section-title" style={{ cursor: "pointer" }}>
              Financial Feasibility Assessment
            </div>
            <span style={{ fontSize: 16, color: "#2563EB", fontWeight: 700 }}>
              {showFinancial ? "-" : "+"}
            </span>
          </div>
          {showFinancial && <FinancialFeasibility pin={pin} nearestPrice={nearestPrice} />}
        </div>

        {/* Custom Report Builder */}
        <div className="detail-section">
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
            onClick={() => setShowReportOptions((v) => !v)}
            data-testid="report-options-toggle"
          >
            <div className="detail-section-title" style={{ cursor: "pointer" }}>
              PDF Report Builder
            </div>
            <span style={{ fontSize: 16, color: "#2563EB", fontWeight: 700 }}>
              {showReportOptions ? "-" : "+"}
            </span>
          </div>

          {showReportOptions && (
            <div style={{ marginTop: 10, background: "#F8FAFC", borderRadius: 8, padding: 12, border: "1.5px solid #E5E7EB" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 12, color: "#6B7280" }}>Select sections ({selectedCount}/6)</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    onClick={selectAllSections}
                    data-testid="select-all-sections"
                    style={{
                      padding: "3px 8px", fontSize: 10, fontWeight: 600,
                      border: "1px solid #D1D5DB", borderRadius: 4,
                      background: "#fff", color: "#374151", cursor: "pointer",
                    }}
                  >
                    Select All
                  </button>
                  <button
                    onClick={deselectAllSections}
                    data-testid="deselect-all-sections"
                    style={{
                      padding: "3px 8px", fontSize: 10, fontWeight: 600,
                      border: "1px solid #D1D5DB", borderRadius: 4,
                      background: "#fff", color: "#374151", cursor: "pointer",
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {Object.entries(SECTION_LABELS).map(([key, label]) => (
                  <label
                    key={key}
                    data-testid={`section-${key}`}
                    style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "6px 8px", borderRadius: 6, cursor: "pointer",
                      background: reportSections[key] ? "#EFF6FF" : "#fff",
                      border: reportSections[key] ? "1.5px solid #BFDBFE" : "1.5px solid #E5E7EB",
                      transition: "all .15s",
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                      border: reportSections[key] ? "2px solid #2563EB" : "2px solid #D1D5DB",
                      background: reportSections[key] ? "#2563EB" : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      {reportSections[key] && (
                        <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" fill="none"/></svg>
                      )}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 500, color: reportSections[key] ? "#1E40AF" : "#374151" }}>
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Generate PDF Report Button */}
          <button
            data-testid="generate-report-btn"
            onClick={handleGenerateReport}
            disabled={reportLoading || selectedCount === 0}
            style={{
              width: "100%", padding: "10px 0", border: "none", borderRadius: 8,
              background: (reportLoading || selectedCount === 0) ? "#94A3B8" : "linear-gradient(135deg, #1E3A5F, #2563EB)",
              color: "#fff", fontSize: 13, fontWeight: 700,
              cursor: (reportLoading || selectedCount === 0) ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              transition: "opacity .15s", marginTop: 10,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
            </svg>
            {reportLoading ? "Generating Report..." : `Download PDF Report${selectedCount < 6 ? ` (${selectedCount} sections)` : ""}`}
          </button>
        </div>
      </div>
    </div>
  );
}
