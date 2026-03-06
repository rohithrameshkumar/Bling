import React, { useState, useRef, useEffect } from "react";

const BOARD_COLORS = {
  CBSE: "#F97316",
  IB: "#9333EA",
  IGCSE: "#2563EB",
  ICSE: "#16A34A",
  "CBSE+IB": "#7C3AED",
  "CBSE+IGCSE": "#0891B2",
};

function fmt(n) {
  if (!n) return "₹0";
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
}

export default function StatsBar({ stats, loading, totalAll, sites, onSelectSite, onFlyTo }) {
  const [showSitesDropdown, setShowSitesDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowSitesDropdown(false);
      }
    };
    if (showSitesDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showSitesDropdown]);

  if (!stats && !loading) return null;

  const total = stats?.total ?? 0;
  const avgFee = stats?.avg_fee ?? 0;
  const boardCounts = stats?.board_counts ?? {};
  const zoneCounts = stats?.zone_counts ?? {};
  const topZone = Object.entries(zoneCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "–";
  const siteCount = sites?.length ?? 0;

  const handleSiteClick = (site) => {
    setShowSitesDropdown(false);
    if (onFlyTo) {
      onFlyTo(site.lat, site.lng);
    }
    if (onSelectSite) {
      onSelectSite(site);
    }
  };

  return (
    <div className="stats-bar" data-testid="stats-bar">
      {/* Visible Schools */}
      <div className="stat-item">
        <div className="stat-icon" style={{ background: "#EFF6FF" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        </div>
        <div className="stat-info">
          <span className="stat-value" data-testid="stat-total">{loading ? "–" : total}</span>
          <span className="stat-label">
            In View{totalAll && totalAll !== total ? ` / ${totalAll} total` : ""}
          </span>
        </div>
      </div>

      {/* Avg Fee */}
      <div className="stat-item">
        <div className="stat-icon" style={{ background: "#F0FDF4" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        </div>
        <div className="stat-info">
          <span className="stat-value" data-testid="stat-avg-fee">{loading ? "–" : fmt(avgFee)}</span>
          <span className="stat-label">Avg Annual Fee</span>
        </div>
      </div>

      {/* Top Zone */}
      <div className="stat-item">
        <div className="stat-icon" style={{ background: "#FFF7ED" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        </div>
        <div className="stat-info">
          <span className="stat-value" style={{ fontSize: 13 }} data-testid="stat-top-zone">{loading ? "–" : topZone}</span>
          <span className="stat-label">Top Zone (In View)</span>
        </div>
      </div>

      {/* Board Breakdown */}
      <div className="stat-item" style={{ flex: 1 }}>
        <div className="board-chips">
          {Object.entries(boardCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([board, count]) => (
              <span
                key={board}
                className="board-chip"
                data-testid={`board-count-${board}`}
                style={{
                  background: (BOARD_COLORS[board] || "#6B7280") + "18",
                  color: BOARD_COLORS[board] || "#6B7280",
                  borderColor: (BOARD_COLORS[board] || "#6B7280") + "40",
                }}
              >
                {board}: <strong>{count}</strong>
              </span>
            ))}
        </div>
      </div>

      {/* Potential Sites with Dropdown */}
      <div className="stat-item stat-item-clickable" ref={dropdownRef} style={{ position: "relative" }}>
        <div 
          className="stat-item-inner"
          onClick={() => setShowSitesDropdown(!showSitesDropdown)}
          data-testid="sites-dropdown-trigger"
          style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
        >
          <div className="stat-icon" style={{ background: "#FEF2F2" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
          </div>
          <div className="stat-info">
            <span className="stat-value" style={{ color: "#EF4444" }} data-testid="stat-sites">{siteCount}</span>
            <span className="stat-label">New Site Opportunities</span>
          </div>
          <svg 
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2"
            style={{ transform: showSitesDropdown ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
          >
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>

        {/* Sites Dropdown */}
        {showSitesDropdown && sites && sites.length > 0 && (
          <div className="sites-dropdown" data-testid="sites-dropdown">
            <div className="sites-dropdown-header">
              <span>Site Opportunities</span>
              <span className="sites-dropdown-count">{siteCount} locations</span>
            </div>
            <div className="sites-dropdown-list">
              {sites.map((site, idx) => (
                <div
                  key={site.id || idx}
                  className="sites-dropdown-item"
                  onClick={() => handleSiteClick(site)}
                  data-testid={`site-item-${idx}`}
                >
                  <div className="site-rank">{idx + 1}</div>
                  <div className="site-info">
                    <div className="site-name">{site.name || site.area || `Site ${idx + 1}`}</div>
                    <div className="site-meta">
                      <span className="site-zone">{site.zone || "—"}</span>
                      {site.opportunity_score && (
                        <span className="site-score">Score: {site.opportunity_score}</span>
                      )}
                    </div>
                  </div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
