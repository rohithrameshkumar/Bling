import React, { useState, useRef, useEffect } from "react";

function fmt(n) {
  if (!n) return "0";
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return `${n}`;
}

export default function StatsBar({ stats, loading, totalAll, sites, onSelectSite, onFlyTo }) {
  const [showDrop, setShowDrop] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setShowDrop(false); };
    if (showDrop) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [showDrop]);

  const total = stats?.total ?? 0;
  const avgFee = stats?.avg_fee ?? 0;
  const zoneCounts = stats?.zone_counts ?? {};
  const topZone = Object.entries(zoneCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "–";
  const boardCounts = stats?.board_counts ?? {};
  const siteCount = sites?.length ?? 0;

  return (
    <div className="stats-bar" data-testid="stats-bar">
      <div className="stat-item">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>
        <span className="stat-value" data-testid="stat-total">{loading ? "–" : total}</span>
        <span>in view / {totalAll} total</span>
      </div>
      <div className="stat-divider" />
      <div className="stat-item">
        <span>Avg Fee</span>
        <span className="stat-value" data-testid="stat-avg-fee">{loading ? "–" : `₹${fmt(avgFee)}`}</span>
      </div>
      <div className="stat-divider" />
      <div className="stat-item">
        <span>Top Zone</span>
        <span className="stat-value" data-testid="stat-top-zone">{loading ? "–" : topZone}</span>
      </div>
      <div className="stat-divider" />
      {Object.entries(boardCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([board, count]) => (
        <span key={board} className={`board-chip ${board.toLowerCase().replace(/[+]/g, "")}`} data-testid={`board-count-${board}`}>
          {board}: <strong>{count}</strong>
        </span>
      ))}
      <div style={{ flex: 1 }} />
      <div className="site-opps-dropdown" ref={ref}>
        <div className="site-opps-badge" onClick={() => setShowDrop(!showDrop)} data-testid="sites-dropdown-trigger">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>{siteCount} New Site Opportunities</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ transform: showDrop ? "rotate(180deg)" : "", transition: "transform .15s" }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
        {showDrop && sites && sites.length > 0 && (
          <div className="site-opps-list" data-testid="sites-dropdown">
            {sites.map((s, i) => (
              <div key={s.id || i} className="site-opp-item" data-testid={`site-item-${i}`}
                onClick={() => { setShowDrop(false); onFlyTo?.(s.lat, s.lng); onSelectSite?.(s); }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="var(--accent-site)" stroke="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/></svg>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text)" }}>{s.name || s.area || `Site ${i + 1}`}</div>
                  <div style={{ fontSize: 10, color: "var(--text-muted)" }}>{s.zone || "—"}{s.opportunity_score ? ` | Score: ${s.opportunity_score}` : ""}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
