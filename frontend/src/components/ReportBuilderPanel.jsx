import React, { useState, useCallback } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

const SECTION_OPTIONS = [
  { key: "executive_summary", label: "Executive Summary", description: "High-level site viability overview", icon: "📊" },
  { key: "key_metrics", label: "Key Metrics", description: "Investment and financial indicators", icon: "📈" },
  { key: "competition_analysis", label: "Competition Analysis", description: "Nearby school landscape", icon: "🏫" },
  { key: "property_prices", label: "Property Prices", description: "Land and market pricing data", icon: "💰" },
  { key: "demographics", label: "Demographics", description: "Population and income data", icon: "👥" },
  { key: "school_list", label: "School Directory", description: "Detailed list of nearby schools", icon: "📋" },
];

const RADIUS_OPTIONS = [2, 3, 5, 7, 10];

export default function ReportBuilderPanel({ onClose, droppedPin, potentialSites }) {
  const [selectedSections, setSelectedSections] = useState(
    SECTION_OPTIONS.reduce((acc, s) => ({ ...acc, [s.key]: true }), {})
  );
  const [radiusKm, setRadiusKm] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [reportTitle, setReportTitle] = useState("");
  const [includeCharts, setIncludeCharts] = useState(true);

  // Use either dropped pin or selected site location
  const reportLocation = selectedSite 
    ? { 
        lat: selectedSite.latitude || selectedSite.lat, 
        lng: selectedSite.longitude || selectedSite.lng, 
        name: selectedSite.site_name || selectedSite.location || "Pipeline Site" 
      }
    : droppedPin 
      ? { lat: droppedPin.lat, lng: droppedPin.lng, name: "Custom Location" }
      : null;

  const toggleSection = (key) => {
    setSelectedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const selectAll = () => {
    setSelectedSections(SECTION_OPTIONS.reduce((acc, s) => ({ ...acc, [s.key]: true }), {}));
  };

  const deselectAll = () => {
    setSelectedSections(SECTION_OPTIONS.reduce((acc, s) => ({ ...acc, [s.key]: false }), {}));
  };

  const handleGenerate = useCallback(async () => {
    if (!reportLocation) {
      setError("Please select a location first");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API}/api/reports/generate`,
        {
          lat: reportLocation.lat,
          lng: reportLocation.lng,
          radius_km: radiusKm,
          sections: selectedSections,
          title: reportTitle || `Site Analysis - ${reportLocation.name}`,
          include_charts: includeCharts,
        },
        { responseType: "blob" }
      );

      // Create download link
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `site_report_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Report generation failed:", err);
      setError("Failed to generate report. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [reportLocation, radiusKm, selectedSections, reportTitle, includeCharts]);

  const selectedCount = Object.values(selectedSections).filter(Boolean).length;

  return (
    <div className="panel-overlay" data-testid="report-builder-panel" style={{ width: 480 }}>
      {/* Header */}
      <div className="panel-header" style={{ background: "linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)" }}>
        <div>
          <h2>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>
            </svg>
            PDF Report Builder
          </h2>
          <div className="panel-header-subtitle">Customize and generate site analysis reports</div>
        </div>
        <button className="panel-close" onClick={onClose} data-testid="report-builder-close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="panel-body" style={{ padding: "16px 20px" }}>
        {/* Location Selection */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#1E3A5F", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Report Location
          </div>

          {/* Site selector dropdown */}
          <select
            value={selectedSite?.id || ""}
            onChange={(e) => {
              const site = potentialSites?.find((s) => s.id === e.target.value);
              setSelectedSite(site || null);
            }}
            style={{
              width: "100%", padding: "10px 12px", borderRadius: 10,
              border: "1px solid rgba(0,0,0,0.1)", fontSize: 13, marginBottom: 10,
              background: "white", cursor: "pointer"
            }}
            data-testid="site-selector"
          >
            <option value="">
              {droppedPin ? `Dropped Pin (${droppedPin.lat.toFixed(4)}, ${droppedPin.lng.toFixed(4)})` : "Select a pipeline site..."}
            </option>
            {potentialSites?.map((site) => (
              <option key={site.id} value={site.id}>
                {site.site_name || site.location || "Unnamed Site"} ({(site.latitude || site.lat)?.toFixed(4)}, {(site.longitude || site.lng)?.toFixed(4)})
              </option>
            ))}
          </select>

          {/* Location display */}
          {reportLocation && (
            <div style={{
              padding: "12px 14px", background: "linear-gradient(135deg, #EFF6FF, #DBEAFE)",
              borderRadius: 10, display: "flex", alignItems: "center", gap: 10,
              border: "1px solid rgba(37,99,235,0.2)"
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: "linear-gradient(135deg, #2563EB, #1E3A5F)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
              }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1E3A5F" }}>{reportLocation.name}</div>
                <div style={{ fontSize: 11, color: "#6B7280" }}>
                  {reportLocation.lat.toFixed(6)}, {reportLocation.lng.toFixed(6)}
                </div>
              </div>
            </div>
          )}
          {!reportLocation && (
            <div style={{
              padding: 16, background: "#FEF3C7", borderRadius: 10, textAlign: "center",
              border: "1px solid #FDE68A"
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#92400E" }}>
                No location selected
              </div>
              <div style={{ fontSize: 11, color: "#B45309", marginTop: 4 }}>
                Select a pipeline site above or drop a pin on the map
              </div>
            </div>
          )}
        </div>

        {/* Report Title */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#1E3A5F", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Report Title (Optional)
          </div>
          <input
            type="text"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
            placeholder="e.g., OMR South Expansion Analysis"
            style={{
              width: "100%", padding: "10px 12px", borderRadius: 10,
              border: "1px solid rgba(0,0,0,0.1)", fontSize: 13
            }}
            data-testid="report-title-input"
          />
        </div>

        {/* Analysis Radius */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#1E3A5F", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Analysis Radius
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {RADIUS_OPTIONS.map((r) => (
              <button
                key={r}
                onClick={() => setRadiusKm(r)}
                data-testid={`radius-${r}km`}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 10,
                  border: radiusKm === r ? "2px solid #7C3AED" : "1px solid rgba(0,0,0,0.1)",
                  background: radiusKm === r ? "linear-gradient(135deg, #F3E8FF, #EDE9FE)" : "white",
                  color: radiusKm === r ? "#7C3AED" : "#374151",
                  fontWeight: radiusKm === r ? 700 : 500,
                  fontSize: 13, cursor: "pointer", transition: "all .15s"
                }}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>

        {/* Section Selection */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#1E3A5F", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Report Sections ({selectedCount}/{SECTION_OPTIONS.length})
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={selectAll} style={{ fontSize: 11, color: "#2563EB", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
                Select All
              </button>
              <span style={{ color: "#D1D5DB" }}>|</span>
              <button onClick={deselectAll} style={{ fontSize: 11, color: "#EF4444", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
                Clear
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {SECTION_OPTIONS.map((section) => (
              <div
                key={section.key}
                onClick={() => toggleSection(section.key)}
                data-testid={`section-${section.key}`}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 14px", borderRadius: 10,
                  border: selectedSections[section.key] ? "2px solid #7C3AED" : "1px solid rgba(0,0,0,0.08)",
                  background: selectedSections[section.key] ? "linear-gradient(135deg, #FAF5FF, #F3E8FF)" : "white",
                  cursor: "pointer", transition: "all .15s"
                }}
              >
                <div style={{
                  width: 22, height: 22, borderRadius: 6,
                  border: selectedSections[section.key] ? "none" : "2px solid #D1D5DB",
                  background: selectedSections[section.key] ? "linear-gradient(135deg, #7C3AED, #9333EA)" : "white",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                }}>
                  {selectedSections[section.key] && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: selectedSections[section.key] ? "#5B21B6" : "#374151" }}>
                    {section.icon} {section.label}
                  </div>
                  <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>
                    {section.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Include Charts Toggle */}
        <div style={{ marginBottom: 20 }}>
          <div
            onClick={() => setIncludeCharts(!includeCharts)}
            style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "12px 14px", borderRadius: 10,
              border: includeCharts ? "2px solid #16A34A" : "1px solid rgba(0,0,0,0.08)",
              background: includeCharts ? "linear-gradient(135deg, #F0FDF4, #DCFCE7)" : "white",
              cursor: "pointer"
            }}
            data-testid="include-charts-toggle"
          >
            <div style={{
              width: 22, height: 22, borderRadius: 6,
              border: includeCharts ? "none" : "2px solid #D1D5DB",
              background: includeCharts ? "linear-gradient(135deg, #16A34A, #22C55E)" : "white",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
            }}>
              {includeCharts && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: includeCharts ? "#166534" : "#374151" }}>
                Include Visual Charts
              </div>
              <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>
                Add pie charts and bar graphs to the report
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            padding: 12, background: "#FEE2E2", borderRadius: 10,
            border: "1px solid #FECACA", marginBottom: 16
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#991B1B" }}>{error}</div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="panel-footer">
        <button
          onClick={onClose}
          style={{
            padding: "10px 20px", borderRadius: 10,
            border: "1px solid rgba(0,0,0,0.1)", background: "white",
            fontSize: 13, fontWeight: 600, color: "#6B7280", cursor: "pointer"
          }}
        >
          Cancel
        </button>
        <button
          onClick={handleGenerate}
          disabled={loading || !reportLocation || selectedCount === 0}
          data-testid="generate-pdf-btn"
          style={{
            padding: "10px 24px", borderRadius: 10, border: "none",
            background: loading || !reportLocation || selectedCount === 0
              ? "#D1D5DB"
              : "linear-gradient(135deg, #7C3AED, #9333EA)",
            color: "white", fontSize: 13, fontWeight: 700, cursor: loading || !reportLocation || selectedCount === 0 ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", gap: 8,
            boxShadow: loading || !reportLocation || selectedCount === 0 ? "none" : "0 4px 12px rgba(124,58,237,0.3)"
          }}
        >
          {loading ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}>
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeDasharray="56.5" strokeDashoffset="14"/>
              </svg>
              Generating...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
              </svg>
              Generate PDF
            </>
          )}
        </button>
      </div>
    </div>
  );
}
