import React from "react";

const BOARDS = ["CBSE", "IB", "IGCSE", "ICSE", "CBSE+IB", "CBSE+IGCSE"];
const FEE_TIERS = ["Ultra Premium", "Premium", "Upper Mid", "Mid-Range", "Budget (Govt)"];
const ZONES = ["Central", "North", "South (OMR)", "South (SW)", "West", "East (Coastal)"];

const DEMO_METRICS = [
  { key: "population_density", label: "Population Density", group: "census" },
  { key: "census_2011_population", label: "Census 2011 Pop.", group: "census" },
  { key: "projected_2026_population", label: "Projected 2026 Pop.", group: "census" },
  { key: "ward_population", label: "Ward Population", group: "census" },
  { key: "avg_household_income", label: "Household Income", group: "socio" },
  { key: "education_index", label: "Education Index", group: "socio" },
  { key: "school_age_pct", label: "School-Age Pop. %", group: "socio" },
  { key: "literacy_rate", label: "Literacy Rate", group: "socio" },
  { key: "sex_ratio", label: "Sex Ratio", group: "socio" },
  { key: "residential_growth_score", label: "Residential Growth", group: "market" },
  { key: "it_corridor_score", label: "IT Corridor", group: "market" },
  { key: "schools_in_area", label: "Schools in Area", group: "school" },
  { key: "avg_fee_in_area", label: "Avg Fee in Area", group: "school" },
  { key: "underserved_score", label: "Under-served Score", group: "school" },
];

const GROUPS = [
  { key: "census", label: "Census Data" },
  { key: "socio", label: "Socio-Economic" },
  { key: "market", label: "Market Analysis" },
  { key: "school", label: "School Metrics" },
];

function boardClass(b) {
  if (b === "CBSE") return "cbse";
  if (b === "IB") return "ib";
  if (b.includes("IGCSE")) return "igcse";
  if (b.includes("ICSE")) return "icse";
  return "mixed";
}

export default function FilterSidebar({
  meta, filters, setFilters, schoolCount, totalCount, mobileOpen,
  showDemographics, setShowDemographics, demographicMetrics, setDemographicMetrics,
  demoDisplayMode, setDemoDisplayMode,
  showSchools, setShowSchools, showHeatmap, setShowHeatmap,
  showSites, setShowSites, showPotentialSites, setShowPotentialSites,
  pinMode, togglePinMode,
  showCoordInput, setShowCoordInput, coordBtnRef, setPinMode,
}) {
  const toggle = (key, val) => {
    setFilters((prev) => {
      const arr = prev[key];
      return { ...prev, [key]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val] };
    });
  };

  const reset = () => setFilters({ board: [], fee_tier: [], zone: [], search: "" });
  const hasFilters = filters.board.length || filters.fee_tier.length || filters.zone.length || filters.search;

  const toggleMetric = (key) => {
    setDemographicMetrics((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectGroup = (groupKey) => {
    const groupMetrics = DEMO_METRICS.filter((m) => m.group === groupKey).map((m) => m.key);
    const allSelected = groupMetrics.every((k) => demographicMetrics.includes(k));
    if (allSelected) {
      setDemographicMetrics((prev) => prev.filter((k) => !groupMetrics.includes(k)));
    } else {
      setDemographicMetrics((prev) => [...new Set([...prev, ...groupMetrics])]);
    }
  };

  const clearAllMetrics = () => setDemographicMetrics([]);

  return (
    <aside className={`filter-sidebar${mobileOpen ? " mobile-open" : ""}`} data-testid="filter-sidebar">
      <div className="school-count-badge" data-testid="school-count">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        {schoolCount} in view{totalCount && totalCount !== schoolCount ? ` / ${totalCount} total` : ""}
      </div>

      {/* Map Display Controls */}
      <div className="sidebar-section" data-testid="display-controls">
        <div className="section-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
          </svg>
          Map Display
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
          <button
            onClick={() => setShowSchools(!showSchools)}
            data-testid="toggle-schools-btn"
            className={`sidebar-toggle-btn ${showSchools ? "active" : ""}`}
          >
            <div className={`toggle-indicator ${showSchools ? "on" : "off"}`}>
              {showSchools ? (
                <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" fill="none"/></svg>
              ) : null}
            </div>
            <span>{showSchools ? "Schools Visible" : "Schools Hidden"}</span>
          </button>
          <button
            onClick={() => setShowSites && setShowSites(!showSites)}
            data-testid="toggle-sites-sidebar-btn"
            className={`sidebar-toggle-btn ${showSites ? "active" : ""}`}
          >
            <div className={`toggle-indicator ${showSites ? "on" : "off"}`}>
              {showSites ? (
                <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" fill="none"/></svg>
              ) : null}
            </div>
            <span>{showSites ? "Sites Visible" : "Sites Hidden"}</span>
          </button>
          <button
            onClick={() => setShowPotentialSites(!showPotentialSites)}
            data-testid="toggle-potential-sites-btn"
            className={`sidebar-toggle-btn ${showPotentialSites ? "active" : ""}`}
            style={showPotentialSites ? { borderColor: "#16A34A", background: "#F0FDF4" } : {}}
          >
            <div className={`toggle-indicator ${showPotentialSites ? "on" : "off"}`} style={{ background: showPotentialSites ? "#16A34A" : undefined }}>
              {showPotentialSites ? (
                <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" fill="none"/></svg>
              ) : null}
            </div>
            <span>{showPotentialSites ? "Potential Sites Visible" : "Potential Sites Hidden"}</span>
          </button>
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            data-testid="toggle-heatmap-btn"
            className={`sidebar-toggle-btn ${showHeatmap ? "active" : ""}`}
          >
            <div className={`toggle-indicator ${showHeatmap ? "on" : "off"}`}>
              {showHeatmap ? (
                <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" fill="none"/></svg>
              ) : null}
            </div>
            <span>{showHeatmap ? "Heatmap On" : "Heatmap Off"}</span>
          </button>
          <button
            onClick={togglePinMode}
            data-testid="toggle-pin-sidebar-btn"
            className={`sidebar-toggle-btn ${pinMode ? "active btn-pin-active" : ""}`}
          >
            <div className={`toggle-indicator ${pinMode ? "on" : "off"}`} style={{ background: pinMode ? "#EF4444" : undefined }}>
              {pinMode ? (
                <svg width="10" height="10" viewBox="0 0 12 12"><path d="M6 1v10M1 6h10" stroke="white" strokeWidth="2" fill="none"/></svg>
              ) : null}
            </div>
            <span>{pinMode ? "Click Map to Pin" : "Drop Analysis Pin"}</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="sidebar-section">
        <div className="sidebar-title">Search</div>
        <input
          className="search-input" placeholder="School name or area..."
          value={filters.search} onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
          data-testid="search-input"
        />
      </div>

      {/* Board */}
      <div className="sidebar-section">
        <div className="sidebar-title">Board Type</div>
        <div className="filter-chip-group">
          {BOARDS.map((b) => (
            <button key={b} data-testid={`filter-board-${b}`}
              className={`filter-chip ${boardClass(b)} ${filters.board.includes(b) ? "active" : ""}`}
              onClick={() => toggle("board", b)}>{b}</button>
          ))}
        </div>
      </div>

      {/* Fee Tier */}
      <div className="sidebar-section">
        <div className="sidebar-title">Fee Tier</div>
        <div className="filter-chip-group">
          {FEE_TIERS.map((t) => (
            <button key={t} data-testid={`filter-tier-${t.replace(/\s+/g, "-")}`}
              className={`filter-chip tier ${filters.fee_tier.includes(t) ? "active" : ""}`}
              onClick={() => toggle("fee_tier", t)}>{t}</button>
          ))}
        </div>
      </div>

      {/* Zone */}
      <div className="sidebar-section">
        <div className="sidebar-title">City Zone</div>
        <div className="filter-chip-group">
          {ZONES.map((z) => (
            <button key={z} data-testid={`filter-zone-${z.replace(/[\s()]/g, "-")}`}
              className={`filter-chip zone ${filters.zone.includes(z) ? "active" : ""}`}
              onClick={() => toggle("zone", z)}>{z}</button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button className="filter-reset" onClick={reset} data-testid="reset-filters-btn">Clear all filters</button>
      )}

      {/* Demographics Overlay */}
      <div className="sidebar-section">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div className="sidebar-title">Demographics Overlay</div>
          <label className="demo-toggle" data-testid="demo-toggle">
            <input type="checkbox" checked={showDemographics} onChange={(e) => setShowDemographics(e.target.checked)} />
            <span className="demo-toggle-slider" />
          </label>
        </div>

        {showDemographics && (
          <>
            {/* Display Mode Toggle */}
            <div className="demo-display-toggle" data-testid="demo-display-toggle">
              <button className={demoDisplayMode === "bubbles" ? "active" : ""} onClick={() => setDemoDisplayMode("bubbles")} data-testid="demo-mode-bubbles">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/></svg>
                Bubbles
              </button>
              <button className={demoDisplayMode === "heatmap" ? "active" : ""} onClick={() => setDemoDisplayMode("heatmap")} data-testid="demo-mode-heatmap">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                Heatmap
              </button>
            </div>

            {/* Selected count + clear */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 10, color: "#6B7280", fontWeight: 600 }}>
                {demographicMetrics.length} metric{demographicMetrics.length !== 1 ? "s" : ""} selected
              </span>
              {demographicMetrics.length > 0 && (
                <button
                  onClick={clearAllMetrics}
                  data-testid="demo-clear-all"
                  style={{ fontSize: 10, color: "#EF4444", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Metric list with checkboxes */}
            <div className="demo-metric-list" data-testid="demo-metric-list">
              {GROUPS.map((group) => {
                const groupMetrics = DEMO_METRICS.filter((m) => m.group === group.key);
                const allSelected = groupMetrics.every((m) => demographicMetrics.includes(m.key));
                const someSelected = groupMetrics.some((m) => demographicMetrics.includes(m.key));
                return (
                  <React.Fragment key={group.key}>
                    <div
                      className="demo-group-label"
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                      onClick={() => selectGroup(group.key)}
                      data-testid={`demo-group-${group.key}`}
                    >
                      <span>{group.label}</span>
                      <span style={{ fontSize: 9, color: allSelected ? "#2563EB" : someSelected ? "#F97316" : "#D1D5DB", fontWeight: 700 }}>
                        {allSelected ? "ALL" : someSelected ? "SOME" : "NONE"}
                      </span>
                    </div>
                    {groupMetrics.map((m) => (
                      <label
                        key={m.key}
                        className={`demo-metric-item${demographicMetrics.includes(m.key) ? " active" : ""}`}
                        data-testid={`demo-metric-${m.key}`}
                      >
                        <input
                          type="checkbox"
                          checked={demographicMetrics.includes(m.key)}
                          onChange={() => toggleMetric(m.key)}
                        />
                        <span className="demo-metric-checkbox">
                          {demographicMetrics.includes(m.key) && (
                            <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" fill="none"/></svg>
                          )}
                        </span>
                        <span className="demo-metric-label">{m.label}</span>
                      </label>
                    ))}
                  </React.Fragment>
                );
              })}
              <div style={{ fontSize: 9, color: "#9CA3AF", marginTop: 6, lineHeight: 1.4 }}>
                Source: Census India 2011 + Chennai Master Plan 2026 projections. 62 areas, 155 wards. Select multiple metrics to overlay.
              </div>
            </div>
          </>
        )}
      </div>

      {/* Legend */}
      <div className="sidebar-section">
        <div className="sidebar-title">Map Legend</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {[
            { color: "#F97316", label: "CBSE" }, { color: "#9333EA", label: "IB" },
            { color: "#2563EB", label: "IGCSE / Cambridge" }, { color: "#16A34A", label: "ICSE / ISC" },
            { color: "#0891B2", label: "CBSE + IGCSE (dual)" }, { color: "#7C3AED", label: "CBSE + IB (dual)" },
          ].map(({ color, label }) => (
            <div key={label} className="legend-item">
              <div className="legend-dot" style={{ background: color }} /><span>{label}</span>
            </div>
          ))}
          <div className="legend-item" style={{ marginTop: 4 }}>
            <div style={{ width: 16, height: 16, background: "#EF4444", borderRadius: 3, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 9, fontWeight: 700 }}>&#9733;</div>
            <span style={{ fontWeight: 600, color: "#EF4444" }}>Recommended Site</span>
          </div>
          <div className="legend-item">
            <div style={{ width: 16, height: 16, background: "white", borderRadius: "50%", border: "2.5px solid #16A34A", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="8" height="8" viewBox="0 0 24 24" fill="#16A34A" stroke="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/></svg>
            </div>
            <span style={{ fontWeight: 600, color: "#16A34A" }}>Pipeline Site</span>
          </div>
        </div>
      </div>

      {/* Fee Guide */}
      <div className="sidebar-section">
        <div className="sidebar-title">Fee Guide (Annual)</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          {[
            { tier: "Ultra Premium", range: "> INR 2,00,000" },
            { tier: "Premium", range: "INR 75,000 - 2,00,000" },
            { tier: "Upper Mid", range: "INR 42,000 - 75,000" },
            { tier: "Mid-Range", range: "INR 25,000 - 42,000" },
            { tier: "Budget (Govt)", range: "< INR 25,000" },
          ].map(({ tier, range }) => (
            <div key={tier} style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
              <span style={{ color: "#374151", fontWeight: 500 }}>{tier}</span>
              <span style={{ color: "#9CA3AF" }}>{range}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
