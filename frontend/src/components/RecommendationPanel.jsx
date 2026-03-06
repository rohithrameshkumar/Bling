import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

const FACTOR_LABELS = {
  underserved: "Under-served Area",
  income: "Income Level",
  low_competition: "Low Competition",
  affordable_setup: "Affordable Setup Cost",
  growth: "Growth Trend",
  premium_gap: "Premium School Gap",
};
const FACTOR_COLORS = {
  underserved: "#EF4444",
  income: "#16A34A",
  low_competition: "#2563EB",
  affordable_setup: "#F97316",
  growth: "#9333EA",
  premium_gap: "#0891B2",
};

function ScoreBar({ score, max = 10, color = "#2563EB" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}>
      <div style={{ flex: 1, height: 6, background: "#F3F4F6", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${(score / max) * 100}%`, height: "100%", background: color, borderRadius: 3, transition: "width .3s" }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 700, color, minWidth: 28, textAlign: "right" }}>{score.toFixed(1)}</span>
    </div>
  );
}

export default function RecommendationPanel({ onClose, onFlyTo }) {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/analytics/recommendations`);
      setRecs(r.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const tierLabel = (score) => {
    if (score >= 7.5) return { text: "Excellent", bg: "#DCFCE7", color: "#166534" };
    if (score >= 6) return { text: "Strong", bg: "#DBEAFE", color: "#1E40AF" };
    if (score >= 4.5) return { text: "Moderate", bg: "#FEF3C7", color: "#92400E" };
    return { text: "Low", bg: "#FEE2E2", color: "#991B1B" };
  };

  return (
    <div className="detail-panel" data-testid="recommendation-panel" style={{ zIndex: 500 }}>
      <div className="detail-header">
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>Site Recommendations</div>
          <div style={{ fontSize: 11, color: "#9CA3AF" }}>
            AI-powered analysis of {recs.length} areas
          </div>
        </div>
        <button className="detail-close" onClick={onClose} data-testid="rec-close">x</button>
      </div>

      <div className="detail-body">
        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "#9CA3AF" }}>Analyzing areas...</div>
        ) : (
          <>
            {/* Scoring methodology */}
            <div style={{ background: "#F8FAFC", borderRadius: 8, padding: 10, fontSize: 11, color: "#6B7280", lineHeight: 1.6 }}>
              <strong style={{ color: "#374151" }}>Scoring Methodology:</strong> Weighted composite of under-served population (25%), income level (20%), low competition (15%), growth trend (15%), premium school gap (15%), and setup cost (10%).
            </div>

            {/* Top Recommendations */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {recs.slice(0, 20).map((r, i) => {
                const tier = tierLabel(r.recommendation_score);
                const isExpanded = expanded === i;
                return (
                  <div
                    key={r.area}
                    data-testid={`rec-area-${i}`}
                    style={{
                      border: "1.5px solid #E5E7EB", borderRadius: 10, overflow: "hidden",
                      background: i < 3 ? "#FFFBEB" : "#fff",
                      transition: "all .15s",
                    }}
                  >
                    {/* Header row */}
                    <div
                      style={{
                        display: "flex", alignItems: "center", gap: 8, padding: "10px 12px",
                        cursor: "pointer",
                      }}
                      onClick={() => setExpanded(isExpanded ? null : i)}
                    >
                      <div style={{
                        width: 24, height: 24, borderRadius: "50%",
                        background: i < 3 ? "#F97316" : i < 10 ? "#2563EB" : "#9CA3AF",
                        color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 11, fontWeight: 800, flexShrink: 0,
                      }}>
                        {i + 1}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{r.area}</div>
                        <div style={{ fontSize: 10, color: "#9CA3AF" }}>{r.zone} - {r.school_count} schools nearby</div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: i < 3 ? "#F97316" : "#2563EB" }}>
                          {r.recommendation_score}
                        </div>
                        <span style={{
                          fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 10,
                          background: tier.bg, color: tier.color,
                        }}>
                          {tier.text}
                        </span>
                      </div>
                    </div>

                    {/* Expanded detail */}
                    {isExpanded && (
                      <div style={{ padding: "0 12px 12px", borderTop: "1px solid #F3F4F6" }}>
                        {/* Factor bars */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
                          {Object.entries(r.factors).map(([key, val]) => (
                            <div key={key}>
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 2 }}>
                                <span style={{ color: "#6B7280" }}>{FACTOR_LABELS[key]}</span>
                              </div>
                              <ScoreBar score={val} color={FACTOR_COLORS[key]} />
                            </div>
                          ))}
                        </div>

                        {/* Key stats */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 10, fontSize: 11 }}>
                          <div style={{ background: "#F8FAFC", borderRadius: 6, padding: 6, textAlign: "center" }}>
                            <div style={{ fontWeight: 800, color: "#111827" }}>INR {(r.avg_income / 100000).toFixed(1)}L</div>
                            <div style={{ color: "#9CA3AF", fontSize: 9 }}>Avg Income</div>
                          </div>
                          <div style={{ background: "#F8FAFC", borderRadius: 6, padding: 6, textAlign: "center" }}>
                            <div style={{ fontWeight: 800, color: "#111827" }}>{r.school_age_pct}%</div>
                            <div style={{ color: "#9CA3AF", fontSize: 9 }}>School-Age Pop.</div>
                          </div>
                          <div style={{ background: "#F8FAFC", borderRadius: 6, padding: 6, textAlign: "center" }}>
                            <div style={{ fontWeight: 800, color: "#111827" }}>INR {(r.land_cost_sqft / 1000).toFixed(0)}K/sqft</div>
                            <div style={{ color: "#9CA3AF", fontSize: 9 }}>Land Cost</div>
                          </div>
                          <div style={{ background: "#F8FAFC", borderRadius: 6, padding: 6, textAlign: "center" }}>
                            <div style={{ fontWeight: 800, color: r.yoy_appreciation >= 8 ? "#16A34A" : "#F97316" }}>+{r.yoy_appreciation}%</div>
                            <div style={{ color: "#9CA3AF", fontSize: 9 }}>YoY Growth</div>
                          </div>
                        </div>

                        {/* Fly to button */}
                        <button
                          data-testid={`rec-fly-${i}`}
                          onClick={() => onFlyTo && onFlyTo(r.lat, r.lng)}
                          style={{
                            width: "100%", marginTop: 10, padding: "7px 0",
                            background: "#2563EB", color: "#fff", border: "none", borderRadius: 6,
                            fontSize: 12, fontWeight: 600, cursor: "pointer",
                            transition: "background .15s",
                          }}
                          onMouseEnter={(e) => (e.target.style.background = "#1D4ED8")}
                          onMouseLeave={(e) => (e.target.style.background = "#2563EB")}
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
