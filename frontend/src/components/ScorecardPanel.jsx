import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

const COLORS = { financial: "#2563EB", demographic: "#8B5CF6", competition: "#F59E0B", property: "#16A34A" };
const LABELS = { financial: "Financial", demographic: "Demographic", competition: "Competition", property: "Property" };
const MAX_SCORES = { financial: 30, demographic: 25, competition: 25, property: 20 };

function ScoreBar({ score, max, color }) {
  const pct = Math.round((score / max) * 100);
  return (
    <div data-testid="score-bar" style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
      <div style={{ flex: 1, height: 8, background: "rgba(0,0,0,0.06)", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4, transition: "width .4s cubic-bezier(0.16, 1, 0.3, 1)" }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color, minWidth: 40, textAlign: "right" }}>{score}/{max}</span>
    </div>
  );
}

function PriorityTag({ priority }) {
  const styles = {
    High: { bg: "linear-gradient(135deg, #DCFCE7, #BBF7D0)", color: "#166534", border: "#BBF7D0" },
    Medium: { bg: "linear-gradient(135deg, #FEF3C7, #FDE68A)", color: "#92400E", border: "#FDE68A" },
    Low: { bg: "linear-gradient(135deg, #FEE2E2, #FECACA)", color: "#991B1B", border: "#FECACA" },
  };
  const s = styles[priority] || styles.Medium;
  return (
    <span style={{ 
      padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700, 
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
      textTransform: "uppercase", letterSpacing: "0.3px"
    }}>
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
    <div className="analytics-dashboard" data-testid="scorecard-panel" style={{ background: "linear-gradient(180deg, #F8FAFC 0%, #F0FDF4 100%)" }}>
      <div className="analytics-dashboard-header" style={{ background: "linear-gradient(135deg, #166534 0%, #16A34A 100%)" }}>
        <div>
          <h2>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20V10M18 20V4M6 20v-4"/>
            </svg>
            Site Scorecard
          </h2>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.85)", marginTop: 4 }}>
            {data.length} pipeline sites ranked by composite score (0-100)
          </p>
        </div>
        <button className="analytics-close" onClick={onClose} data-testid="scorecard-close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Scoring legend */}
      <div style={{ display: "flex", gap: 20, padding: "12px 24px", borderBottom: "1px solid rgba(0,0,0,0.06)", background: "white", flexWrap: "wrap" }}>
        {Object.entries(LABELS).map(([key, label]) => (
          <div key={key} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: 4, background: COLORS[key] }} />
            <span style={{ fontWeight: 600, color: "#374151" }}>{label}</span>
            <span style={{ fontSize: 10, color: "#9CA3AF" }}>({MAX_SCORES[key]})</span>
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "16px 24px" }}>
        {loading ? (
          <div className="analytics-loading">
            <div className="loading-spinner" style={{ borderTopColor: "#16A34A" }}></div>
          </div>
        ) : data.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: "#6B7280" }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: "0 auto 12px", opacity: 0.5 }}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            <p style={{ fontWeight: 600 }}>No pipeline sites found</p>
            <p style={{ fontSize: 12, marginTop: 4 }}>Add potential sites to see scorecard rankings</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.map((site) => (
              <div
                key={site.id}
                data-testid={`scorecard-row-${site.rank}`}
                className="scorecard-row"
              >
                {/* Main row */}
                <div
                  className="scorecard-row-main"
                  onClick={() => setExpanded(expanded === site.id ? null : site.id)}
                >
                  {/* Rank badge */}
                  <div className={`scorecard-rank ${site.rank <= 3 ? "top-3" : site.rank <= 10 ? "top-10" : "others"}`}
                    style={site.rank === 1 ? { background: "linear-gradient(135deg, #FEF3C7, #FDE68A)", color: "#92400E" } :
                           site.rank === 2 ? { background: "linear-gradient(135deg, #F3F4F6, #E5E7EB)", color: "#374151" } :
                           site.rank === 3 ? { background: "linear-gradient(135deg, #FED7AA, #FDBA74)", color: "#9A3412" } : {}}>
                    {site.rank}
                  </div>

                  {/* Info */}
                  <div className="scorecard-info">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="scorecard-location">{site.location}</span>
                      <PriorityTag priority={site.priority} />
                    </div>
                    <div className="scorecard-meta">
                      {site.model}{site.land_area_acres ? ` • ${site.land_area_acres} acres` : ""}{site.broker ? ` • ${site.broker}` : ""}
                    </div>
                  </div>

                  {/* Score bars mini */}
                  <div className="scorecard-bars">
                    {Object.entries(site.breakdown).map(([key, val]) => (
                      <div key={key} className="scorecard-bar">
                        <div className="scorecard-bar-fill" style={{
                          width: `${(val.score / val.max) * 100}%`,
                          background: `linear-gradient(90deg, ${COLORS[key]}90, ${COLORS[key]})`,
                        }} />
                      </div>
                    ))}
                  </div>

                  {/* Composite score */}
                  <div className="scorecard-score">
                    <div className="scorecard-score-value" style={{
                      color: site.composite_score >= 50 ? "#16A34A" : site.composite_score >= 35 ? "#F97316" : "#EF4444",
                    }}>
                      {site.composite_score}
                    </div>
                    <div className="scorecard-score-max">/100</div>
                  </div>

                  {/* Fly to */}
                  <button
                    data-testid={`scorecard-flyto-${site.rank}`}
                    onClick={(e) => { e.stopPropagation(); onFlyTo?.(site.lat, site.lng); onClose?.(); }}
                    style={{
                      width: 32, height: 32, borderRadius: 8, border: "1px solid rgba(22,163,74,0.2)",
                      background: "linear-gradient(135deg, #F0FDF4, white)", cursor: "pointer", display: "flex",
                      alignItems: "center", justifyContent: "center", color: "#16A34A", flexShrink: 0,
                      transition: "all .15s"
                    }}
                    title="Fly to site"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                  </button>

                  {/* Expand arrow */}
                  <div className={`scorecard-expand ${expanded === site.id ? "expanded" : ""}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </div>
                </div>

                {/* Expanded detail */}
                {expanded === site.id && (
                  <div className="scorecard-detail" data-testid={`scorecard-detail-${site.rank}`}>
                    <div className="scorecard-detail-grid">
                      {Object.entries(site.breakdown).map(([key, val]) => (
                        <div key={key} className="scorecard-detail-card">
                          <div className="scorecard-detail-header">
                            <div className="scorecard-detail-dot" style={{ background: COLORS[key] }} />
                            <span className="scorecard-detail-label">{LABELS[key]}</span>
                          </div>
                          <ScoreBar score={val.score} max={val.max} color={COLORS[key]} />
                          <div className="scorecard-detail-info">
                            {key === "financial" && (
                              <>Payback: {val.payback_years ? `${val.payback_years}yr` : "N/A"} • IRR: {val.irr ? `${(val.irr * 100).toFixed(1)}%` : "N/A"}</>
                            )}
                            {key === "demographic" && (
                              <>{val.area || "N/A"} • School-age: {val.school_age_pct ?? "N/A"}% • Income: {val.avg_income ? `₹${(val.avg_income / 100000).toFixed(1)}L` : "N/A"}</>
                            )}
                            {key === "competition" && (
                              <>{val.nearby_schools} schools within {val.radius_km}km • {val.premium_nearby} premium</>
                            )}
                            {key === "property" && (
                              <>{val.area || "N/A"} • Land: {val.land_price_sqft ? `₹${val.land_price_sqft}/sqft` : "N/A"} • Trend: {val.trend || "N/A"}</>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Status note */}
                    {site.current_status && (
                      <div style={{ 
                        marginTop: 12, padding: "10px 14px", 
                        background: "linear-gradient(135deg, #EFF6FF, #DBEAFE)", 
                        borderRadius: 10, fontSize: 12, color: "#1E40AF",
                        display: "flex", alignItems: "center", gap: 8
                      }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
                        </svg>
                        <span><strong>Status:</strong> {site.current_status}</span>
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
