import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

const COLORS = { financial: "#2563EB", demographic: "#8B5CF6", competition: "#F59E0B", property: "#16A34A" };
const LABELS = { financial: "Financial", demographic: "Demographic", competition: "Competition", property: "Property" };

function ScoreBar({ score, max, color }) {
  const pct = Math.round((score / max) * 100);
  return (
    <div data-testid="score-bar" style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
      <div style={{ flex: 1, height: 6, background: "var(--border)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 3, transition: "width .3s" }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color, minWidth: 30, textAlign: "right" }}>{score}/{max}</span>
    </div>
  );
}

function PriorityTag({ priority }) {
  const styles = {
    High: { bg: "#DCFCE7", color: "#166534", border: "#BBF7D0" },
    Medium: { bg: "#FEF3C7", color: "#92400E", border: "#FDE68A" },
    Low: { bg: "#FEE2E2", color: "#991B1B", border: "#FECACA" },
  };
  const s = styles[priority] || styles.Medium;
  return (
    <span style={{ padding: "2px 6px", borderRadius: 4, fontSize: 10, fontWeight: 700, background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {priority}
    </span>
  );
}

export default function ScorecardPanel({ onClose, onFlyTo }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/potential-sites/scorecard`);
      setData(r.data);
    } catch (e) { console.error("Scorecard fetch failed", e); }
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return (
    <div className="analytics-dashboard" data-testid="scorecard-panel">
      <div className="analytics-header">
        <div>
          <h2>Site Scorecard</h2>
          <span style={{ fontSize: 12, color: "var(--text-secondary)", marginLeft: 8 }}>
            {data.length} pipeline sites ranked by composite score
          </span>
        </div>
        <button className="panel-close" onClick={onClose} data-testid="scorecard-close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Scoring legend */}
      <div style={{ display: "flex", gap: 16, padding: "8px 20px", borderBottom: "1px solid var(--border)", background: "var(--bg)", flexWrap: "wrap" }}>
        {Object.entries(LABELS).map(([key, label]) => (
          <div key={key} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--text-secondary)" }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[key] }} />
            <span style={{ fontWeight: 600 }}>{label}</span>
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "12px 20px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>Loading scorecard...</div>
        ) : data.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No pipeline sites found</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {data.map((site) => (
              <div
                key={site.id}
                data-testid={`scorecard-row-${site.rank}`}
                style={{
                  background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)",
                  overflow: "hidden", transition: "box-shadow .15s",
                  boxShadow: expanded === site.id ? "0 2px 8px rgba(0,0,0,.08)" : "none",
                }}
              >
                {/* Main row */}
                <div
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", cursor: "pointer" }}
                  onClick={() => setExpanded(expanded === site.id ? null : site.id)}
                >
                  {/* Rank badge */}
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 800, flexShrink: 0,
                    background: site.rank <= 3 ? (site.rank === 1 ? "#FEF3C7" : site.rank === 2 ? "#F3F4F6" : "#FED7AA") : "var(--bg)",
                    color: site.rank <= 3 ? (site.rank === 1 ? "#92400E" : site.rank === 2 ? "#374151" : "#9A3412") : "var(--text-secondary)",
                  }}>
                    {site.rank}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>{site.location}</span>
                      <PriorityTag priority={site.priority} />
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                      {site.model}{site.land_area_acres ? ` | ${site.land_area_acres} acres` : ""}{site.broker ? ` | ${site.broker}` : ""}
                    </div>
                  </div>

                  {/* Score bars mini */}
                  <div style={{ display: "flex", gap: 4, width: 200, flexShrink: 0 }}>
                    {Object.entries(site.breakdown).map(([key, val]) => (
                      <div key={key} style={{ flex: 1 }}>
                        <div style={{ height: 20, background: "var(--border)", borderRadius: 3, position: "relative", overflow: "hidden" }}>
                          <div style={{
                            height: "100%", width: `${(val.score / val.max) * 100}%`,
                            background: COLORS[key], borderRadius: 3, transition: "width .3s",
                          }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Composite score */}
                  <div style={{ textAlign: "center", flexShrink: 0, width: 50 }}>
                    <div style={{
                      fontSize: 20, fontWeight: 800,
                      color: site.composite_score >= 50 ? "var(--accent-site)" : site.composite_score >= 35 ? "var(--accent-school)" : "var(--danger)",
                    }}>
                      {site.composite_score}
                    </div>
                    <div style={{ fontSize: 9, color: "var(--text-muted)", fontWeight: 600 }}>/100</div>
                  </div>

                  {/* Fly to */}
                  <button
                    data-testid={`scorecard-flyto-${site.rank}`}
                    onClick={(e) => { e.stopPropagation(); onFlyTo?.(site.lat, site.lng); onClose?.(); }}
                    style={{
                      width: 28, height: 28, borderRadius: "50%", border: "1px solid var(--border)",
                      background: "var(--surface)", cursor: "pointer", display: "flex",
                      alignItems: "center", justifyContent: "center", color: "var(--primary)", flexShrink: 0,
                    }}
                    title="Fly to site"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                  </button>

                  {/* Expand arrow */}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"
                    style={{ transition: "transform .15s", transform: expanded === site.id ? "rotate(180deg)" : "", flexShrink: 0 }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>

                {/* Expanded detail */}
                {expanded === site.id && (
                  <div style={{ padding: "0 16px 16px", borderTop: "1px solid var(--border-light)" }} data-testid={`scorecard-detail-${site.rank}`}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                      {Object.entries(site.breakdown).map(([key, val]) => (
                        <div key={key} style={{ padding: 10, background: "var(--bg)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-light)" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                            <div style={{ width: 6, height: 6, borderRadius: 2, background: COLORS[key] }} />
                            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text)" }}>{LABELS[key]}</span>
                          </div>
                          <ScoreBar score={val.score} max={val.max} color={COLORS[key]} />
                          <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 4, lineHeight: 1.5 }}>
                            {key === "financial" && (
                              <>Payback: {val.payback_years ? `${val.payback_years}yr` : "N/A"} | IRR: {val.irr ? `${(val.irr * 100).toFixed(1)}%` : "N/A"}</>
                            )}
                            {key === "demographic" && (
                              <>{val.area || "N/A"} | School-age: {val.school_age_pct ?? "N/A"}% | Income: {val.avg_income ? `₹${(val.avg_income / 100000).toFixed(1)}L` : "N/A"}</>
                            )}
                            {key === "competition" && (
                              <>{val.nearby_schools} schools within {val.radius_km}km | {val.premium_nearby} premium</>
                            )}
                            {key === "property" && (
                              <>{val.area || "N/A"} | Land: {val.land_price_sqft ? `₹${val.land_price_sqft}/sqft` : "N/A"} | Trend: {val.trend || "N/A"}</>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Status note */}
                    {site.current_status && (
                      <div style={{ marginTop: 10, padding: 8, background: "var(--primary-light)", borderRadius: "var(--radius-sm)", fontSize: 11, color: "var(--primary)" }}>
                        <strong>Status:</strong> {site.current_status}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
