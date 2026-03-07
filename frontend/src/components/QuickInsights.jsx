import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

function fmtFee(v) {
  if (!v) return "0";
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `${(v / 1000).toFixed(0)}K`;
  return String(v);
}

export default function QuickInsights({ onFlyTo, onClose }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/analytics/quick-insights`);
      setInsights(r.data);
    } catch (e) { console.error("Failed to fetch quick insights", e); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchInsights(); }, [fetchInsights]);

  if (loading || !insights) {
    return (
      <div className="quick-insights-card" data-testid="quick-insights">
        <div style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 12 }}>Loading insights...</div>
      </div>
    );
  }

  const ranks = ["gold", "silver", "bronze"];

  return (
    <div className="quick-insights-card" data-testid="quick-insights">
      <div className="quick-insights-header">
        <div>
          <h3>Quick Insights</h3>
          <p>Investment opportunities at a glance</p>
        </div>
        {onClose && (
          <button onClick={onClose} data-testid="quick-insights-close"
            style={{ border: "none", background: "rgba(255,255,255,.2)", borderRadius: 4, cursor: "pointer", color: "white", padding: 4, display: "flex" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      <div className="quick-insights-body">
        {/* Underserved Areas */}
        <div className="qi-section" data-testid="underserved-areas">
          <div className="qi-section-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-site)" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/>
            </svg>
            Top Underserved Areas
          </div>
          {insights.underserved_areas?.map((area, i) => (
            <div key={area.area} className="qi-row" onClick={() => onFlyTo?.(area.lat, area.lng)} data-testid={`underserved-${i}`}>
              <div className={`qi-rank ${ranks[i] || ""}`}>{i + 1}</div>
              <div className="qi-row-text">
                <div className="qi-row-name">{area.area}</div>
                <div className="qi-row-meta">{area.school_age_pct}% school-age | {area.school_count} schools</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="qi-score">{area.opportunity_score}</div>
                <div className="qi-score-label">score</div>
              </div>
            </div>
          ))}
        </div>

        {/* Growing Zones */}
        <div className="qi-section" data-testid="growing-zones">
          <div className="qi-section-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-school)" strokeWidth="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
            </svg>
            Fastest Growing Zones
          </div>
          {insights.growing_zones?.map((zone, i) => (
            <div key={zone.zone} className="qi-row" data-testid={`growing-${i}`}>
              <div className={`qi-rank ${ranks[i] || ""}`}>{i + 1}</div>
              <div className="qi-row-text">
                <div className="qi-row-name">{zone.zone}</div>
                <div className="qi-row-meta">{zone.school_count} schools | Avg ₹{fmtFee(zone.avg_fee)}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="qi-score" style={{ color: "var(--accent-school)" }}>{zone.growth_score}</div>
                <div className="qi-score-label">growth</div>
              </div>
            </div>
          ))}
        </div>

        {/* Market Stats */}
        <div className="qi-stats-row">
          <div className="qi-stat">
            <div className="qi-stat-value">{insights.total_schools || 0}</div>
            <div className="qi-stat-label">Schools</div>
          </div>
          <div className="qi-stat">
            <div className="qi-stat-value">{insights.avg_fee ? `₹${fmtFee(insights.avg_fee)}` : "–"}</div>
            <div className="qi-stat-label">Avg Fee</div>
          </div>
          <div className="qi-stat">
            <div className="qi-stat-value">{insights.premium_pct ? `${insights.premium_pct}%` : "–"}</div>
            <div className="qi-stat-label">Premium</div>
          </div>
        </div>
      </div>
    </div>
  );
}
