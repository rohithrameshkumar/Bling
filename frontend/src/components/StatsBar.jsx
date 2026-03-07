import React, { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";

function fmt(n) {
  if (!n) return "0";
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return `${n}`;
}

const PRIORITY_STYLES = {
  High: { bg: "#DCFCE7", color: "#166534" },
  Medium: { bg: "#FEF3C7", color: "#92400E" },
  Low: { bg: "#FEE2E2", color: "#991B1B" },
};

function DropdownPortal({ children, triggerRef, showDrop }) {
  const [position, setPosition] = useState({ top: 0, right: 0 });

  useEffect(() => {
    if (showDrop && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
  }, [showDrop, triggerRef]);

  if (!showDrop) return null;

  return ReactDOM.createPortal(
    <div 
      className="potential-sites-list"
      data-testid="potential-sites-dropdown"
      style={{ top: position.top, right: position.right }}
    >
      {children}
    </div>,
    document.body
  );
}

export default function StatsBar({ stats, loading, totalAll, potentialSites, onSelectSite, onFlyTo, onOpenSiteDetail }) {
  const [showDrop, setShowDrop] = useState(false);
  const triggerRef = useRef(null);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { 
      if (ref.current && !ref.current.contains(e.target)) {
        const dropdown = document.querySelector('[data-testid="potential-sites-dropdown"]');
        if (dropdown && !dropdown.contains(e.target)) {
          setShowDrop(false);
        }
      }
    };
    if (showDrop) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [showDrop]);

  const total = stats?.total ?? 0;
  const avgFee = stats?.avg_fee ?? 0;
  const zoneCounts = stats?.zone_counts ?? {};
  const topZone = Object.entries(zoneCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "–";
  const boardCounts = stats?.board_counts ?? {};
  const siteCount = potentialSites?.length ?? 0;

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
      
      {/* Potential Sites Dropdown */}
      <div className="potential-sites-dropdown" ref={ref}>
        <button 
          ref={triggerRef}
          className={`potential-sites-trigger ${showDrop ? "active" : ""}`} 
          onClick={() => setShowDrop(!showDrop)} 
          data-testid="potential-sites-trigger"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          <span>{siteCount} Potential Sites</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" 
            style={{ transform: showDrop ? "rotate(180deg)" : "", transition: "transform .15s" }}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
        
        <DropdownPortal triggerRef={triggerRef} showDrop={showDrop}>
          <div className="potential-sites-header">
            <span>Pipeline Sites</span>
            <span className="site-count-badge">{siteCount}</span>
          </div>
          {potentialSites && potentialSites.length > 0 ? (
            <div className="potential-sites-scroll">
              {potentialSites.map((site, i) => {
                const priorityStyle = PRIORITY_STYLES[site.priority] || PRIORITY_STYLES.Medium;
                const siteName = site.site_name || site.location || `Site ${i + 1}`;
                return (
                  <div 
                    key={site.id || i} 
                    className="potential-site-item" 
                    data-testid={`potential-site-${i}`}
                    onClick={() => { 
                      setShowDrop(false); 
                      onFlyTo?.(site.latitude || site.lat, site.longitude || site.lng); 
                      onSelectSite?.(site);
                      // Open site detail panel after a brief delay for the fly animation
                      setTimeout(() => onOpenSiteDetail?.(site), 300);
                    }}
                  >
                    <div className="site-rank">{i + 1}</div>
                    <div className="site-info">
                      <div className="site-name">{siteName}</div>
                      <div className="site-meta">
                        {(site.area_neighborhood || site.area) && <span>{site.area_neighborhood || site.area}</span>}
                        {site.land_area_acres && <span>{site.land_area_acres} acres</span>}
                        {site.model && <span>{site.model}</span>}
                      </div>
                    </div>
                    <div className="site-priority" style={{ background: priorityStyle.bg, color: priorityStyle.color }}>
                      {site.priority || "Medium"}
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" className="site-goto">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="potential-sites-empty">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              <span>No potential sites added</span>
            </div>
          )}
        </DropdownPortal>
      </div>
    </div>
  );
}
