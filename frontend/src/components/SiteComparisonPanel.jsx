import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";

const API = process.env.REACT_APP_BACKEND_URL;
const COMPARE_COLORS = ["#2563EB", "#16A34A", "#F97316"];

function fmt(n) {
  if (!n) return "0";
  if (n >= 10000000) return `${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "rgba(30,58,95,0.95)", backdropFilter: "blur(8px)", borderRadius: 8, padding: "10px 14px", border: "none" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "white", marginBottom: 6 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: 12, color: "rgba(255,255,255,0.85)" }}>
          {p.name}: <strong style={{ color: p.color }}>₹{fmt(p.value)}</strong>
        </div>
      ))}
    </div>
  );
};

export default function SiteComparisonPanel({ onClose, potentialSites, onFlyTo }) {
  const [selected, setSelected] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const toggleSite = (site) => {
    if (selected.find((s) => s.id === site.id)) {
      setSelected(selected.filter((s) => s.id !== site.id));
    } else if (selected.length < 3) {
      setSelected([...selected, site]);
    }
  };

  const filteredSites = (potentialSites || []).filter((s) =>
    (s.site_name || s.location)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.area_neighborhood || s.area)?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Build radar data
  const radarData = selected.length >= 2 ? [
    { metric: "Financial", ...Object.fromEntries(selected.map((s, i) => [`site${i}`, s.financial_inputs?.estimated_irr ? (s.financial_inputs.estimated_irr * 100) : 50])) },
    { metric: "Land Size", ...Object.fromEntries(selected.map((s, i) => [`site${i}`, Math.min((s.land_area_acres || 0) * 10, 100)])) },
    { metric: "Priority", ...Object.fromEntries(selected.map((s, i) => [`site${i}`, s.priority === "High" ? 100 : s.priority === "Medium" ? 60 : 30])) },
    { metric: "Progress", ...Object.fromEntries(selected.map((s, i) => [`site${i}`, s.project_status === "Completed" ? 100 : s.project_status === "On-Track" ? 70 : 40])) },
  ] : [];

  // Get display name for site
  const getSiteName = (s) => s.site_name || s.location || `Site`;

  // Build financial comparison data
  const financialData = selected.length >= 2 ? [
    { name: "Land Cost", ...Object.fromEntries(selected.map((s, i) => [getSiteName(s).substring(0, 10), s.financial_inputs?.land_cost || 0])) },
    { name: "Capex", ...Object.fromEntries(selected.map((s, i) => [getSiteName(s).substring(0, 10), s.financial_inputs?.capex || 0])) },
    { name: "Revenue Y1", ...Object.fromEntries(selected.map((s, i) => [getSiteName(s).substring(0, 10), s.financial_inputs?.projected_revenue_year1 || 0])) },
  ] : [];

  return (
    <div className="panel-overlay" data-testid="site-comparison-panel" style={{ width: 520 }}>
      <div className="panel-header" style={{ background: "linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)" }}>
        <div>
          <h2>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="18" rx="1"/>
            </svg>
            Compare Pipeline Sites
          </h2>
          <div className="panel-header-subtitle">Select up to 3 sites ({selected.length}/3)</div>
        </div>
        <button className="panel-close" onClick={onClose} data-testid="site-comparison-close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="panel-body" style={{ padding: 0 }}>
        {/* Selected chips */}
        {selected.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: "12px 16px", background: "#FAFAFA", borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
            {selected.map((s, i) => (
              <div key={s.id} style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "5px 10px 5px 12px", borderRadius: 20,
                background: `${COMPARE_COLORS[i]}15`, border: `2px solid ${COMPARE_COLORS[i]}`,
                fontSize: 12, fontWeight: 600, color: COMPARE_COLORS[i],
              }}>
                {getSiteName(s).substring(0, 15)}
                <button onClick={() => toggleSite(s)} style={{
                  width: 18, height: 18, borderRadius: "50%", background: COMPARE_COLORS[i],
                  border: "none", cursor: "pointer", color: "white", fontWeight: 800, fontSize: 11,
                  display: "flex", alignItems: "center", justifyContent: "center", padding: 0,
                }}>×</button>
              </div>
            ))}
          </div>
        )}

        {/* Radar Chart */}
        {selected.length >= 2 && (
          <div style={{ padding: 16, borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: "#1E3A5F", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 3, height: 14, background: "linear-gradient(135deg, #7C3AED, #9333EA)", borderRadius: 2 }}></span>
              Site Comparison Radar
            </h3>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#E5E7EB" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: "#6B7280" }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                  {selected.map((s, i) => (
                    <Radar key={s.id} name={getSiteName(s)} dataKey={`site${i}`} stroke={COMPARE_COLORS[i]} fill={COMPARE_COLORS[i]} fillOpacity={0.2} strokeWidth={2} />
                  ))}
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Financial Comparison Table */}
        {selected.length >= 2 && (
          <div style={{ padding: 16, borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: "#1E3A5F", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 3, height: 14, background: "linear-gradient(135deg, #7C3AED, #9333EA)", borderRadius: 2 }}></span>
              Financial Projections
            </h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                <thead>
                  <tr style={{ background: "#F3F4F6" }}>
                    <th style={{ padding: "8px 10px", textAlign: "left", fontWeight: 700, color: "#374151" }}>Metric</th>
                    {selected.map((s, i) => (
                      <th key={s.id} style={{ padding: "8px 10px", textAlign: "right", fontWeight: 700, color: COMPARE_COLORS[i] }}>
                        {getSiteName(s).substring(0, 12)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ padding: "8px 10px", borderBottom: "1px solid #E5E7EB" }}>Land Cost</td>
                    {selected.map((s, i) => (
                      <td key={s.id} style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #E5E7EB", fontWeight: 600 }}>
                        ₹{fmt(s.financial_inputs?.land_cost || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ padding: "8px 10px", borderBottom: "1px solid #E5E7EB" }}>Capex</td>
                    {selected.map((s, i) => (
                      <td key={s.id} style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #E5E7EB", fontWeight: 600 }}>
                        ₹{fmt(s.financial_inputs?.capex || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ padding: "8px 10px", borderBottom: "1px solid #E5E7EB" }}>Revenue Y1</td>
                    {selected.map((s, i) => (
                      <td key={s.id} style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #E5E7EB", fontWeight: 600 }}>
                        ₹{fmt(s.financial_inputs?.projected_revenue_year1 || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ padding: "8px 10px", borderBottom: "1px solid #E5E7EB" }}>Est. IRR</td>
                    {selected.map((s, i) => (
                      <td key={s.id} style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #E5E7EB", fontWeight: 600, color: (s.financial_inputs?.estimated_irr || 0) > 0.15 ? "#16A34A" : "#F97316" }}>
                        {s.financial_inputs?.estimated_irr ? `${(s.financial_inputs.estimated_irr * 100).toFixed(1)}%` : "N/A"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ padding: "8px 10px", borderBottom: "1px solid #E5E7EB" }}>Payback</td>
                    {selected.map((s, i) => (
                      <td key={s.id} style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid #E5E7EB", fontWeight: 600 }}>
                        {s.financial_inputs?.payback_period_years ? `${s.financial_inputs.payback_period_years} yrs` : "N/A"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td style={{ padding: "8px 10px" }}>Land Area</td>
                    {selected.map((s, i) => (
                      <td key={s.id} style={{ padding: "8px 10px", textAlign: "right", fontWeight: 600 }}>
                        {s.land_area_acres ? `${s.land_area_acres} acres` : "N/A"}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Site List */}
        <div style={{ padding: "12px 16px" }}>
          <input
            type="text"
            placeholder="Search sites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%", padding: "8px 12px", borderRadius: 8,
              border: "1px solid rgba(0,0,0,0.1)", fontSize: 12, marginBottom: 12
            }}
            data-testid="site-search-input"
          />
          
          <div style={{ maxHeight: selected.length >= 2 ? 180 : 320, overflowY: "auto" }}>
            {filteredSites.map((site, i) => {
              const isSelected = selected.find((s) => s.id === site.id);
              const colorIndex = selected.findIndex((s) => s.id === site.id);
              return (
                <div
                  key={site.id}
                  onClick={() => toggleSite(site)}
                  data-testid={`comparison-site-${i}`}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 12px", borderRadius: 10, cursor: "pointer",
                    border: isSelected ? `2px solid ${COMPARE_COLORS[colorIndex]}` : "1px solid rgba(0,0,0,0.06)",
                    background: isSelected ? `${COMPARE_COLORS[colorIndex]}08` : "white",
                    marginBottom: 6, transition: "all .15s"
                  }}
                >
                  <div style={{
                    width: 22, height: 22, borderRadius: 6,
                    border: isSelected ? "none" : "2px solid #D1D5DB",
                    background: isSelected ? COMPARE_COLORS[colorIndex] : "white",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                  }}>
                    {isSelected && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>{getSiteName(site)}</div>
                    <div style={{ fontSize: 10, color: "#6B7280" }}>
                      {site.area_neighborhood || site.area} {site.land_area_acres && `• ${site.land_area_acres} acres`}
                    </div>
                  </div>
                  <div style={{
                    padding: "2px 6px", borderRadius: 4, fontSize: 9, fontWeight: 700,
                    background: site.priority === "High" ? "#DCFCE7" : site.priority === "Low" ? "#FEE2E2" : "#FEF3C7",
                    color: site.priority === "High" ? "#166534" : site.priority === "Low" ? "#991B1B" : "#92400E",
                  }}>
                    {site.priority || "Medium"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="panel-footer">
        <span style={{ fontSize: 11, color: "#6B7280" }}>Select 2-3 sites to compare</span>
        {selected.length >= 1 && (
          <button
            onClick={() => { onFlyTo?.(selected[0].latitude, selected[0].longitude); onClose(); }}
            style={{
              padding: "8px 16px", borderRadius: 8, border: "none",
              background: "linear-gradient(135deg, #7C3AED, #9333EA)",
              color: "white", fontSize: 12, fontWeight: 600, cursor: "pointer"
            }}
            data-testid="flyto-first-site"
          >
            View on Map
          </button>
        )}
      </div>
    </div>
  );
}
