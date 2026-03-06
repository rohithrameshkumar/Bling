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
    } catch (e) {
      console.error("Failed to fetch quick insights", e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  if (loading || !insights) {
    return (
      <div className="quick-insights-card" data-testid="quick-insights">
        <div style={{ padding: 20, textAlign: "center", color: "#9CA3AF" }}>
          Loading insights...
        </div>
      </div>
    );
  }

  return (
    <div className="quick-insights-card" data-testid="quick-insights">
      <div className="quick-insights-header">
        <div>
          <div className="quick-insights-title">Quick Insights</div>
          <div className="quick-insights-subtitle">Investment opportunities at a glance</div>
        </div>
        {onClose && (
          <button className="quick-insights-close" onClick={onClose} data-testid="quick-insights-close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      <div className="quick-insights-body">
        {/* Top Underserved Areas */}
        <div className="insight-section" data-testid="underserved-areas">
          <div className="insight-section-header">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
            </svg>
            <span className="insight-section-title">Top Underserved Areas</span>
          </div>
          <div className="insight-items">
            {insights.underserved_areas.map((area, i) => (
              <div
                key={area.area}
                className="insight-item insight-item-clickable"
                onClick={() => onFlyTo && onFlyTo(area.lat, area.lng)}
                data-testid={`underserved-${i}`}
              >
                <div className="insight-rank" style={{ background: i === 0 ? "#16A34A" : i === 1 ? "#22C55E" : "#4ADE80" }}>
                  {i + 1}
                </div>
                <div className="insight-content">
                  <div className="insight-name">{area.area}</div>
                  <div className="insight-meta">
                    <span className="insight-tag insight-tag-green">{area.school_age_pct}% school-age</span>
                    <span className="insight-tag insight-tag-blue">{area.school_count} schools</span>
                  </div>
                </div>
                <div className="insight-score">
                  <div className="insight-score-value">{area.opportunity_score}</div>
                  <div className="insight-score-label">score</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fastest Growing Zones */}
        <div className="insight-section" data-testid="growing-zones">
          <div className="insight-section-header">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
            </svg>
            <span className="insight-section-title">Fastest Growing Zones</span>
          </div>
          <div className="insight-items">
            {insights.growing_zones.map((zone, i) => (
              <div key={zone.zone} className="insight-item" data-testid={`growing-${i}`}>
                <div className="insight-rank" style={{ background: i === 0 ? "#F97316" : i === 1 ? "#FB923C" : "#FDBA74" }}>
                  {i + 1}
                </div>
                <div className="insight-content">
                  <div className="insight-name">{zone.zone}</div>
                  <div className="insight-meta">
                    <span className="insight-tag insight-tag-orange">+{zone.growth_rate}% YoY</span>
                    <span className="insight-tag insight-tag-gray">{zone.school_count} schools</span>
                  </div>
                </div>
                <div className="insight-score">
                  <div className="insight-score-value" style={{ color: "#F97316" }}>INR {fmtFee(zone.avg_fee)}</div>
                  <div className="insight-score-label">avg fee</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Premium Gap Opportunities */}
        <div className="insight-section" data-testid="premium-gap">
          <div className="insight-section-header">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9333EA" strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <span className="insight-section-title">Premium School Gap</span>
          </div>
          <div className="insight-items">
            {insights.premium_gap_areas.map((area, i) => (
              <div
                key={area.area}
                className="insight-item insight-item-clickable"
                onClick={() => onFlyTo && onFlyTo(area.lat, area.lng)}
                data-testid={`premium-gap-${i}`}
              >
                <div className="insight-rank" style={{ background: i === 0 ? "#9333EA" : i === 1 ? "#A855F7" : "#C084FC" }}>
                  {i + 1}
                </div>
                <div className="insight-content">
                  <div className="insight-name">{area.area}</div>
                  <div className="insight-meta">
                    <span className="insight-tag insight-tag-purple">{area.premium_count} premium</span>
                    <span className="insight-tag insight-tag-blue">INR {fmtFee(area.avg_income)} income</span>
                  </div>
                </div>
                <div className="insight-score">
                  <div className="insight-score-value" style={{ color: "#9333EA" }}>{area.gap_score}</div>
                  <div className="insight-score-label">gap score</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Stats Summary */}
        <div className="insight-stats-row" data-testid="key-stats">
          <div className="insight-stat">
            <div className="insight-stat-value">{insights.summary.total_schools}</div>
            <div className="insight-stat-label">Total Schools</div>
          </div>
          <div className="insight-stat">
            <div className="insight-stat-value">{insights.summary.underserved_count}</div>
            <div className="insight-stat-label">Underserved Areas</div>
          </div>
          <div className="insight-stat">
            <div className="insight-stat-value">{insights.summary.avg_growth}%</div>
            <div className="insight-stat-label">Avg Growth</div>
          </div>
        </div>
      </div>
    </div>
  );
}
