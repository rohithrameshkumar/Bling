import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

const BOARD_COLORS = {
  CBSE: "#F97316", IB: "#9333EA", IGCSE: "#2563EB",
  ICSE: "#16A34A", "CBSE+IB": "#7C3AED", "CBSE+IGCSE": "#0891B2",
};

function fmtFee(min, max) {
  const f = (v) => (v >= 100000 ? `${(v / 100000).toFixed(1)}L` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v));
  if (!min && !max) return "N/A";
  if (!max) return `INR ${f(min)}`;
  return `INR ${f(min)}-${f(max)}`;
}

function RankBadge({ rank }) {
  let bg = "#F3F4F6";
  let color = "#6B7280";
  if (rank === 1) { bg = "#FEF3C7"; color = "#92400E"; }
  else if (rank === 2) { bg = "#F3F4F6"; color = "#374151"; }
  else if (rank === 3) { bg = "#FED7AA"; color = "#9A3412"; }
  else if (rank <= 10) { bg = "#EFF6FF"; color = "#2563EB"; }
  return (
    <div style={{
      width: 28, height: 28, borderRadius: "50%", display: "flex",
      alignItems: "center", justifyContent: "center",
      background: bg, color, fontSize: 12, fontWeight: 800, flexShrink: 0,
      border: rank <= 3 ? `2px solid ${color}` : "none",
    }}>
      {rank}
    </div>
  );
}

export default function RankingsPanel({ onClose, onSelectSchool }) {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [boardFilter, setBoardFilter] = useState("All");
  const [expanded, setExpanded] = useState(null);

  const fetchRankings = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/analytics/rankings`);
      setRankings(r.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchRankings(); }, [fetchRankings]);

  const boards = ["All", ...new Set(rankings.map((r) => r.board))];
  const filtered = boardFilter === "All" ? rankings : rankings.filter((r) => r.board === boardFilter);

  return (
    <div className="detail-panel" data-testid="rankings-panel" style={{ zIndex: 500 }}>
      <div className="detail-header">
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>School Rankings</div>
          <div style={{ fontSize: 11, color: "#9CA3AF" }}>
            {rankings.length} schools ranked by composite score
          </div>
        </div>
        <button className="detail-close" onClick={onClose} data-testid="rankings-close">x</button>
      </div>

      <div className="detail-body">
        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "#9CA3AF" }}>Computing rankings...</div>
        ) : (
          <>
            {/* Board filter pills */}
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {boards.map((b) => (
                <button
                  key={b}
                  data-testid={`rank-filter-${b}`}
                  onClick={() => setBoardFilter(b)}
                  style={{
                    padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600,
                    border: "1.5px solid", cursor: "pointer", transition: "all .15s",
                    background: boardFilter === b ? (BOARD_COLORS[b] || "#1E293B") : "transparent",
                    color: boardFilter === b ? "#fff" : (BOARD_COLORS[b] || "#374151"),
                    borderColor: BOARD_COLORS[b] || "#D1D5DB",
                  }}
                >
                  {b}
                </button>
              ))}
            </div>

            {/* Scoring info */}
            <div style={{ background: "#F8FAFC", borderRadius: 8, padding: 10, fontSize: 11, color: "#6B7280", lineHeight: 1.6 }}>
              <strong style={{ color: "#374151" }}>Composite Score:</strong> Fee level (20%), Board prestige (20%), Student strength (15%), Fee tier (15%), Zone (10%), Management (10%), Notable (10%)
            </div>

            {/* Rankings list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {filtered.slice(0, 50).map((s) => {
                const isExpanded = expanded === s.id;
                return (
                  <div
                    key={s.id}
                    data-testid={`rank-school-${s.id}`}
                    style={{
                      border: "1.5px solid #E5E7EB", borderRadius: 8, overflow: "hidden",
                      background: s.rank <= 3 ? "#FFFBEB" : "#fff",
                    }}
                  >
                    <div
                      style={{
                        display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
                        cursor: "pointer",
                      }}
                      onClick={() => setExpanded(isExpanded ? null : s.id)}
                    >
                      <RankBadge rank={s.rank} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: 12, fontWeight: 600, color: "#111827",
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        }}>
                          {s.name}
                        </div>
                        <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 2 }}>
                          <span style={{
                            fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 10,
                            background: BOARD_COLORS[s.board] || "#6B7280", color: "#fff",
                          }}>
                            {s.board}
                          </span>
                          <span style={{ fontSize: 10, color: "#9CA3AF" }}>{s.area}</span>
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: "#2563EB" }}>
                          {s.composite_score}
                        </div>
                        <div style={{ fontSize: 9, color: "#9CA3AF" }}>/ 100</div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div style={{ padding: "0 10px 10px", borderTop: "1px solid #F3F4F6" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 8, fontSize: 11 }}>
                          <div>
                            <span style={{ color: "#9CA3AF" }}>Fee Range</span>
                            <div style={{ fontWeight: 600, color: "#111827" }}>{fmtFee(s.annual_fee_min, s.annual_fee_max)}</div>
                          </div>
                          <div>
                            <span style={{ color: "#9CA3AF" }}>Students</span>
                            <div style={{ fontWeight: 600, color: "#111827" }}>{s.student_strength || "N/A"}</div>
                          </div>
                          <div>
                            <span style={{ color: "#9CA3AF" }}>Zone</span>
                            <div style={{ fontWeight: 600, color: "#111827" }}>{s.zone}</div>
                          </div>
                          <div>
                            <span style={{ color: "#9CA3AF" }}>Tier</span>
                            <div style={{ fontWeight: 600, color: "#111827" }}>{s.fee_tier}</div>
                          </div>
                        </div>

                        {/* Score breakdown */}
                        <div style={{ marginTop: 8 }}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: "#9CA3AF", marginBottom: 4 }}>SCORE BREAKDOWN</div>
                          {Object.entries(s.score_breakdown).map(([k, v]) => (
                            <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                              <span style={{ fontSize: 10, color: "#6B7280", width: 70, textTransform: "capitalize" }}>{k}</span>
                              <div style={{ flex: 1, height: 5, background: "#F3F4F6", borderRadius: 3, overflow: "hidden" }}>
                                <div style={{ width: `${v}%`, height: "100%", background: "#2563EB", borderRadius: 3 }} />
                              </div>
                              <span style={{ fontSize: 10, fontWeight: 600, color: "#374151", minWidth: 24, textAlign: "right" }}>{v}</span>
                            </div>
                          ))}
                        </div>

                        <button
                          onClick={() => onSelectSchool && onSelectSchool(s)}
                          data-testid={`rank-view-${s.id}`}
                          style={{
                            width: "100%", marginTop: 8, padding: "6px 0",
                            background: "#EFF6FF", color: "#2563EB", border: "1.5px solid #BFDBFE",
                            borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer",
                          }}
                        >
                          View on Map
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
