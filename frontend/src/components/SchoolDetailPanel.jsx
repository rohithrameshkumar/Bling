import React, { useState } from "react";
import FinancialFeasibility from "./FinancialFeasibility";
import FeeTrendChart from "./FeeTrendChart";

const BOARD_COLORS = {
  CBSE: "#F97316",
  IB: "#9333EA",
  IGCSE: "#2563EB",
  ICSE: "#16A34A",
  "CBSE+IB": "#7C3AED",
  "CBSE+IGCSE": "#0891B2",
  "ICSE+IGCSE": "#059669",
};

function fmt(n) {
  if (!n) return "N/A";
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
}

function fmtStrength(n) {
  if (!n) return "N/A";
  return `~${n.toLocaleString("en-IN")}`;
}

function Row({ label, value }) {
  return (
    <div className="detail-row">
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value}</span>
    </div>
  );
}

export default function SchoolDetailPanel({ school, onClose, type, onEdit, propertyPrices }) {
  const isSchool = type === "school";
  const boardColor = isSchool ? (BOARD_COLORS[school.board] || "#6B7280") : "#EF4444";
  const [showFinancial, setShowFinancial] = useState(false);
  const [showFeeTrend, setShowFeeTrend] = useState(false);

  return (
    <div className="detail-panel" data-testid="detail-panel">
      <div className="detail-header">
        <div style={{ flex: 1, paddingRight: 12 }}>
          <div className="detail-name" data-testid="detail-name">
            {isSchool ? school.name : `★ ${school.name}`}
          </div>
          <div className="detail-area" data-testid="detail-area">
            {school.area || school.area_neighborhood || (school.location ? `Site: ${school.location}` : "")}
          </div>
          {isSchool && (
            <span className="detail-board-badge" style={{ background: boardColor }}>
              {school.board}
            </span>
          )}
          {!isSchool && (
            <span className="detail-board-badge" style={{ background: "#EF4444" }}>
              Premium CBSE Opportunity Site
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
          {isSchool && onEdit && (
            <button
              className="detail-close"
              onClick={() => onEdit(school)}
              data-testid="detail-edit-btn"
              title="Edit school"
              style={{ background: "#EFF6FF", color: "#2563EB" }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
          )}
          <button
            className="detail-close"
            onClick={onClose}
            data-testid="detail-close-btn"
          >
            x
          </button>
        </div>
      </div>

      <div className="detail-body">
        {isSchool && (
          <>
            {/* Fee Highlight */}
            <div className="fee-highlight">
              <div>
                <div className="fee-amount" data-testid="detail-fee">
                  {fmt(school.annual_fee_min)} – {fmt(school.annual_fee_max)}
                </div>
                <div className="fee-label">Annual Fee (2026)</div>
              </div>
              <div style={{ marginLeft: "auto" }}>
                <span style={{
                  background: "#F3F4F6", color: "#374151", fontSize: 11,
                  fontWeight: 600, padding: "3px 8px", borderRadius: 6,
                }}>
                  {school.fee_tier}
                </span>
              </div>
            </div>

            {/* Fee Trend Chart */}
            <div className="detail-section">
              <div
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                onClick={() => setShowFeeTrend((v) => !v)}
              >
                <div className="detail-section-title" style={{ cursor: "pointer" }}>
                  Fee Trend (2020–2026)
                </div>
                <span style={{ fontSize: 16, color: "#2563EB", fontWeight: 700 }}>
                  {showFeeTrend ? "−" : "+"}
                </span>
              </div>
              {showFeeTrend && <FeeTrendChart school={school} />}
            </div>

            {/* Key Details */}
            <div className="detail-section">
              <div className="detail-section-title">School Info</div>
              <Row label="Board" value={school.board_detail || school.board} />
              <Row label="Zone" value={school.zone} />
              <Row label="Students" value={fmtStrength(school.student_strength)} />
              <Row label="Management" value={school.management} />
            </div>

            {/* Address */}
            <div className="detail-section">
              <div className="detail-section-title">Address</div>
              <div className="detail-note">{school.address}</div>
            </div>

            {/* Notable */}
            {school.notable && (
              <div className="detail-section">
                <div className="detail-section-title">Highlights</div>
                <div className="detail-note">{school.notable}</div>
              </div>
            )}

            {/* Links */}
            <div className="detail-section">
              <a
                href={school.google_maps}
                target="_blank"
                rel="noopener noreferrer"
                className="detail-link"
                data-testid="google-maps-link"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
                View on Google Maps
              </a>
            </div>
          </>
        )}

        {/* Site Analysis */}
        {!isSchool && (
          <>
            <div className="detail-section">
              <div className="detail-section-title">Opportunity Score</div>
              <div className="opportunity-score">
                <div className="score-bar">
                  <div className="score-fill" style={{ width: `${(school.opportunity_score / 10) * 100}%` }} />
                </div>
                <span className="score-value" data-testid="opportunity-score">
                  {school.opportunity_score}/10
                </span>
              </div>
            </div>

            <div className="fee-highlight">
              <div>
                <div className="fee-amount" style={{ color: "#EF4444" }}>{school.recommended_fee}</div>
                <div className="fee-label">Recommended Annual Fee Bracket</div>
              </div>
            </div>

            <div className="detail-section">
              <div className="detail-section-title">Market Analysis</div>
              <Row label="Nearest Premium CBSE" value={`${school.nearest_premium_cbse_km} km away`} />
              <Row label="Catchment Population" value={`~${school.catchment_population?.toLocaleString("en-IN")}`} />
              <Row label="Competition Risk" value={school.competition_risk} />
              <Row label="Residential Growth" value={school.residential_growth} />
              <Row label="IT Cluster Proximity" value={`${school.it_proximity_km} km`} />
              <Row label="Land Cost / sqft" value={school.land_cost_sqft} />
              <Row label="Recommended Plot" value={school.recommended_plot_size} />
            </div>

            <div className="detail-section">
              <div className="detail-section-title">Projection</div>
              <div className="detail-note">{school.target_enrollment}</div>
            </div>

            <div className="detail-section">
              <div className="detail-section-title">Why This Location?</div>
              <div className="detail-note">{school.rationale}</div>
            </div>

            {school.key_employers_nearby && (
              <div className="detail-section">
                <div className="detail-section-title">Key Nearby Employers</div>
                <div className="detail-note">{school.key_employers_nearby}</div>
              </div>
            )}

            <div className="detail-section">
              <div
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                onClick={() => setShowFinancial((v) => !v)}
              >
                <div className="detail-section-title" style={{ cursor: "pointer" }}>
                  Financial Feasibility Assessment
                </div>
                <span style={{ fontSize: 16, color: "#2563EB", fontWeight: 700 }}>
                  {showFinancial ? "−" : "+"}
                </span>
              </div>
              {showFinancial && <FinancialFeasibility site={school} />}
            </div>

            <div className="detail-section">
              <a
                href={`https://maps.google.com/?q=${school.lat},${school.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="detail-link"
                style={{ color: "#EF4444", background: "#FEF2F2" }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
                View Location on Google Maps
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
