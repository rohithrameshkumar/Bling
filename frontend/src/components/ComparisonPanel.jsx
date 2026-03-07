import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell
} from "recharts";

const API = process.env.REACT_APP_BACKEND_URL;

const BOARD_COLORS = {
  CBSE: "#F97316", IB: "#9333EA", IGCSE: "#2563EB",
  ICSE: "#16A34A", "CBSE+IB": "#7C3AED", "CBSE+IGCSE": "#0891B2",
};
const COMPARE_COLORS = ["#2563EB", "#F97316", "#9333EA"];

function fmtFee(min, max) {
  const f = (v) => (v >= 100000 ? `${(v / 100000).toFixed(1)}L` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v));
  if (!min && !max) return "N/A";
  return `INR ${f(min)}-${f(max)}`;
}

export default function ComparisonPanel({ onClose, schools }) {
  const [rankings, setRankings] = useState([]);
  const [selected, setSelected] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const fetchRankings = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/analytics/rankings`);
      setRankings(r.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchRankings(); }, [fetchRankings]);

  const filtered = searchQuery
    ? rankings.filter((s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.area.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : rankings.slice(0, 30);

  const toggleSchool = (school) => {
    setSelected((prev) => {
      if (prev.find((s) => s.id === school.id)) return prev.filter((s) => s.id !== school.id);
      if (prev.length >= 3) return prev;
      return [...prev, school];
    });
  };

  const handleExportPDF = async () => {
    if (selected.length < 2) return;
    setExporting(true);
    try {
      const response = await axios.post(`${API}/api/reports/comparison`, {
        school_ids: selected.map((s) => s.id),
      }, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `RoRa_School_Comparison_${selected.length}schools.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Export failed", e);
    }
    setExporting(false);
  };

  // Build radar data
  const radarData = selected.length > 0 ? [
    { metric: "Fee Level", ...Object.fromEntries(selected.map((s) => [s.name.substring(0, 15), s.score_breakdown.fee])) },
    { metric: "Strength", ...Object.fromEntries(selected.map((s) => [s.name.substring(0, 15), s.score_breakdown.strength])) },
    { metric: "Board", ...Object.fromEntries(selected.map((s) => [s.name.substring(0, 15), s.score_breakdown.board])) },
    { metric: "Zone", ...Object.fromEntries(selected.map((s) => [s.name.substring(0, 15), s.score_breakdown.zone])) },
    { metric: "Tier", ...Object.fromEntries(selected.map((s) => [s.name.substring(0, 15), s.score_breakdown.tier])) },
    { metric: "Management", ...Object.fromEntries(selected.map((s) => [s.name.substring(0, 15), s.score_breakdown.management])) },
  ] : [];

  // Build bar comparison data
  const barData = selected.length > 0 ? selected.map((s) => ({
    name: s.name.length > 20 ? s.name.substring(0, 18) + "..." : s.name,
    score: s.composite_score,
    board: s.board,
  })) : [];

  return (
    <div className="panel-overlay" data-testid="comparison-panel" style={{ zIndex: 500, width: 460 }}>
      <div className="panel-header">
        <div>
          <h2>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="8" height="18" rx="1"/><rect x="13" y="3" width="8" height="18" rx="1"/>
            </svg>
            Compare Schools
          </h2>
          <div className="panel-header-subtitle">
            Select up to 3 schools ({selected.length}/3 selected)
          </div>
        </div>
        <button className="panel-close" onClick={onClose} data-testid="comparison-close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="panel-body">
        {loading ? (
          <div className="analytics-loading">
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <>
            {/* Selected schools chips */}
            {selected.length > 0 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                {selected.map((s, i) => (
                  <div
                    key={s.id}
                    style={{
                      display: "flex", alignItems: "center", gap: 6,
                      padding: "5px 10px 5px 12px", borderRadius: 20,
                      background: `linear-gradient(135deg, ${COMPARE_COLORS[i]}15, ${COMPARE_COLORS[i]}08)`,
                      border: `2px solid ${COMPARE_COLORS[i]}`,
                      fontSize: 12, fontWeight: 600, color: COMPARE_COLORS[i],
                    }}
                  >
                    {s.name.length > 20 ? s.name.substring(0, 18) + "..." : s.name}
                    <button
                      onClick={() => toggleSchool(s)}
                      data-testid={`remove-compare-${s.id}`}
                      style={{
                        width: 18, height: 18, borderRadius: "50%",
                        background: COMPARE_COLORS[i], border: "none", cursor: "pointer",
                        color: "white", fontWeight: 800, fontSize: 11, padding: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >×</button>
                  </div>
                ))}
              </div>
            )}

            {/* Radar Chart */}
            {selected.length >= 2 && (
              <div className="chart-card" data-testid="comparison-radar">
                <div className="chart-title">Performance Radar</div>
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                    <PolarGrid stroke="#E5E7EB" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                    {selected.map((s, i) => (
                      <Radar
                        key={s.id}
                        name={s.name.substring(0, 15)}
                        dataKey={s.name.substring(0, 15)}
                        stroke={COMPARE_COLORS[i]}
                        fill={COMPARE_COLORS[i]}
                        fillOpacity={0.15}
                        strokeWidth={2}
                      />
                    ))}
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Score Bar Comparison */}
            {selected.length >= 2 && (
              <div className="chart-card" data-testid="comparison-bar">
                <div className="chart-title">Composite Score Comparison</div>
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={barData} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="score" name="Score" radius={[0, 4, 4, 0]}>
                      {barData.map((_, i) => (
                        <Cell key={i} fill={COMPARE_COLORS[i]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Side by side detail table */}
            {selected.length >= 2 && (
              <div className="chart-card" data-testid="comparison-table">
                <div className="chart-title">Side-by-Side Details</div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", fontSize: 11, borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                        <th style={{ padding: "6px 8px", textAlign: "left", color: "#6B7280", fontWeight: 600 }}>Metric</th>
                        {selected.map((s, i) => (
                          <th key={s.id} style={{ padding: "6px 8px", textAlign: "center", color: COMPARE_COLORS[i], fontWeight: 700 }}>
                            {s.name.length > 15 ? s.name.substring(0, 13) + "..." : s.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { label: "Rank", fn: (s) => `#${s.rank}` },
                        { label: "Score", fn: (s) => `${s.composite_score}/100` },
                        { label: "Board", fn: (s) => s.board },
                        { label: "Zone", fn: (s) => s.zone },
                        { label: "Fee Tier", fn: (s) => s.fee_tier },
                        { label: "Fee Range", fn: (s) => fmtFee(s.annual_fee_min, s.annual_fee_max) },
                        { label: "Students", fn: (s) => s.student_strength || "N/A" },
                        { label: "Area", fn: (s) => s.area },
                      ].map((row, ri) => (
                        <tr key={ri} style={{ borderBottom: "1px solid #F3F4F6", background: ri % 2 ? "#F9FAFB" : "#fff" }}>
                          <td style={{ padding: "5px 8px", color: "#6B7280", fontWeight: 500 }}>{row.label}</td>
                          {selected.map((s) => (
                            <td key={s.id} style={{ padding: "5px 8px", textAlign: "center", fontWeight: 600, color: "#111827" }}>
                              {row.fn(s)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Export PDF Button */}
                <button
                  onClick={handleExportPDF}
                  disabled={exporting || selected.length < 2}
                  data-testid="export-comparison-pdf"
                  style={{
                    width: "100%",
                    padding: "10px 0",
                    marginTop: 12,
                    border: "none",
                    borderRadius: 8,
                    background: (exporting || selected.length < 2) ? "#94A3B8" : "linear-gradient(135deg, #1E3A5F, #2563EB)",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: (exporting || selected.length < 2) ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    transition: "opacity .15s",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                  </svg>
                  {exporting ? "Exporting..." : "Export Comparison as PDF"}
                </button>
              </div>
            )}

            {selected.length < 2 && (
              <div style={{ textAlign: "center", padding: 16, background: "#F8FAFC", borderRadius: 8, color: "#6B7280", fontSize: 12 }}>
                Select at least 2 schools to see comparison charts
              </div>
            )}

            {/* School search and selection */}
            <div className="detail-section">
              <div className="detail-section-title">Select Schools to Compare</div>
              <input
                type="text"
                placeholder="Search by school name or area..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="comparison-search"
                style={{
                  width: "100%", padding: "7px 12px", border: "1.5px solid #E5E7EB",
                  borderRadius: 6, fontSize: 12, outline: "none", marginBottom: 8,
                  background: "#F9FAFB",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 300, overflowY: "auto" }}>
                {filtered.map((s) => {
                  const isSelected = selected.find((sel) => sel.id === s.id);
                  const colorIdx = isSelected ? selected.findIndex((sel) => sel.id === s.id) : -1;
                  return (
                    <div
                      key={s.id}
                      data-testid={`compare-school-${s.id}`}
                      onClick={() => toggleSchool(s)}
                      style={{
                        display: "flex", alignItems: "center", gap: 8,
                        padding: "6px 10px", borderRadius: 6, cursor: "pointer",
                        border: isSelected ? `2px solid ${COMPARE_COLORS[colorIdx]}` : "1.5px solid #F3F4F6",
                        background: isSelected ? COMPARE_COLORS[colorIdx] + "08" : "#fff",
                        transition: "all .12s",
                        opacity: !isSelected && selected.length >= 3 ? 0.5 : 1,
                      }}
                    >
                      <div style={{
                        width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                        border: isSelected ? `2px solid ${COMPARE_COLORS[colorIdx]}` : "2px solid #D1D5DB",
                        background: isSelected ? COMPARE_COLORS[colorIdx] : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        {isSelected && (
                          <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" fill="none"/></svg>
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {s.name}
                        </div>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 8, background: BOARD_COLORS[s.board] || "#6B7280", color: "#fff" }}>
                            {s.board}
                          </span>
                          <span style={{ fontSize: 10, color: "#9CA3AF" }}>{s.area}</span>
                        </div>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#2563EB", flexShrink: 0 }}>
                        #{s.rank}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
