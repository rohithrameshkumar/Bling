import React, { useState } from "react";
import { AppProvider, useApp } from "./context";
import MapView from "./components/MapView";
import FilterSidebar from "./components/FilterSidebar";
import StatsBar from "./components/StatsBar";
import SchoolDetailPanel from "./components/SchoolDetailPanel";
import TableView from "./components/TableView";
import RadiusPanel from "./components/RadiusPanel";
import AdminPanel from "./components/AdminPanel";
import AnalyticsPanel from "./components/AnalyticsPanel";
import RecommendationPanel from "./components/RecommendationPanel";
import RankingsPanel from "./components/RankingsPanel";
import ComparisonPanel from "./components/ComparisonPanel";
import QuickInsights from "./components/QuickInsights";
import "./App.css";

function AppContent() {
  const [showQuickInsights, setShowQuickInsights] = useState(true);
  
  const {
    schools,
    sites,
    meta,
    demographics,
    propertyPrices,
    loading,
    filters,
    setFilters,
    selectedSchool,
    setSelectedSchool,
    selectedSite,
    setSelectedSite,
    editSchool,
    setEditSchool,
    viewMode,
    setViewMode,
    showSites,
    setShowSites,
    showHeatmap,
    setShowHeatmap,
    viewportSchools,
    dynamicStats,
    pinMode,
    droppedPin,
    setDroppedPin,
    radiusKm,
    setRadiusKm,
    togglePinMode,
    handlePinDrop,
    showAdmin,
    setShowAdmin,
    showAnalytics,
    setShowAnalytics,
    showRecommendations,
    setShowRecommendations,
    showRankings,
    setShowRankings,
    showComparison,
    setShowComparison,
    showDemographics,
    setShowDemographics,
    demographicMetrics,
    setDemographicMetrics,
    demoDisplayMode,
    setDemoDisplayMode,
    showCoordInput,
    setShowCoordInput,
    coordLat,
    setCoordLat,
    coordLng,
    setCoordLng,
    coordBtnRef,
    coordPos,
    handleCoordSubmit,
    showCopied,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    flyTarget,
    handleBoundsChange,
    handleDownload,
    handleShare,
    handleAdminRefresh,
    handleFlyTo,
    setPinMode,
  } = useApp();

  const showRadiusPanel = droppedPin !== null && !showAdmin && !showAnalytics && !showRecommendations && !showRankings && !showComparison;
  const showSchoolPanel = selectedSchool !== null && !showRadiusPanel && !showAdmin && !showAnalytics && !showRecommendations && !showRankings && !showComparison;
  const showSitePanel = selectedSite !== null && !showRadiusPanel && !showAdmin && !showAnalytics && !showRecommendations && !showRankings && !showComparison;

  // Hide quick insights when any panel is open
  const canShowQuickInsights = showQuickInsights && viewMode === "map" && !showRadiusPanel && !showSchoolPanel && !showSitePanel && !showAdmin && !showAnalytics && !showRecommendations && !showRankings && !showComparison;

  const handleQuickInsightFlyTo = (lat, lng) => {
    handleFlyTo(lat, lng);
    setShowQuickInsights(false);
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header" data-testid="app-header">
        <div className="header-left">
          <div className="header-logo">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="6" fill="#F97316"/>
              <path d="M7 20L14 8L21 20H7Z" fill="white" fillOpacity="0.9"/>
              <circle cx="14" cy="15" r="3" fill="#1E293B"/>
            </svg>
            <span className="header-title" data-testid="app-title">RoRa's School Intelligence</span>
            <span className="header-badge">2026</span>
          </div>
        </div>

        <div className="header-right">
          {/* Heatmap Toggle */}
          <button
            data-testid="heatmap-btn"
            className={`btn-header ${showHeatmap ? "btn-header-active" : ""}`}
            onClick={() => setShowHeatmap(!showHeatmap)}
            title="Toggle school density heatmap"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
            </svg>
            <span className="btn-label">Heatmap</span>
          </button>

          {/* Quick Insights Toggle */}
          <button
            data-testid="quick-insights-btn"
            className={`btn-header ${showQuickInsights ? "btn-header-active" : ""}`}
            onClick={() => setShowQuickInsights(!showQuickInsights)}
            title="Toggle quick investment insights"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
            </svg>
            <span className="btn-label">Insights</span>
          </button>

          {/* Drop Pin + Coordinate Input */}
          <div className="header-pin-group">
            <button
              data-testid="pin-mode-btn"
              className={`btn-header ${pinMode ? "btn-header-active" : ""}`}
              onClick={togglePinMode}
              title="Drop a pin to analyse competitor density"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span className="btn-label">{pinMode ? "Cancel" : "Drop Pin"}</span>
            </button>
            <button
              ref={coordBtnRef}
              data-testid="coord-input-btn"
              className={`btn-header btn-header-sm ${showCoordInput ? "btn-header-active" : ""}`}
              onClick={() => { setShowCoordInput(!showCoordInput); if (!showCoordInput) { setPinMode(false); } }}
              title="Enter coordinates manually"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/>
              </svg>
            </button>
          </div>

          {/* Show/Hide Sites */}
          <button
            data-testid="toggle-sites-btn"
            className={`btn-header ${showSites ? "btn-header-active" : ""}`}
            onClick={() => setShowSites(!showSites)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            <span className="btn-label">{showSites ? "Hide Sites" : "Sites"}</span>
          </button>

          {/* View Toggle */}
          <div className="view-toggle" data-testid="view-toggle">
            <button className={viewMode === "map" ? "active" : ""} onClick={() => setViewMode("map")} data-testid="map-view-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="3 6 9 3 15 6 21 3 21 21 15 18 9 21 3 18 3 6"/></svg>
              Map
            </button>
            <button className={viewMode === "table" ? "active" : ""} onClick={() => setViewMode("table")} data-testid="table-view-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>
              Table
            </button>
          </div>

          {/* Analytics */}
          <button
            data-testid="analytics-btn"
            className={`btn-header ${showAnalytics ? "btn-header-active" : ""}`}
            onClick={() => { setShowAnalytics(!showAnalytics); if (!showAnalytics) { setShowRecommendations(false); setShowRankings(false); setShowAdmin(false); setDroppedPin(null); setShowComparison(false); } }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 20V10M12 20V4M6 20v-6"/>
            </svg>
            <span className="btn-label">Analytics</span>
          </button>

          {/* Recommendations */}
          <button
            data-testid="recommendations-btn"
            className={`btn-header ${showRecommendations ? "btn-header-active" : ""}`}
            onClick={() => { setShowRecommendations(!showRecommendations); if (!showRecommendations) { setShowAnalytics(false); setShowRankings(false); setShowAdmin(false); setDroppedPin(null); setShowComparison(false); } }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <span className="btn-label">Recommend</span>
          </button>

          {/* Rankings */}
          <button
            data-testid="rankings-btn"
            className={`btn-header ${showRankings ? "btn-header-active" : ""}`}
            onClick={() => { setShowRankings(!showRankings); if (!showRankings) { setShowAnalytics(false); setShowRecommendations(false); setShowAdmin(false); setDroppedPin(null); setShowComparison(false); } }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 21h8M12 17V3M7 8l5-5 5 5"/>
            </svg>
            <span className="btn-label">Rankings</span>
          </button>

          {/* Compare */}
          <button
            data-testid="compare-btn"
            className={`btn-header ${showComparison ? "btn-header-active" : ""}`}
            onClick={() => { setShowComparison(!showComparison); if (!showComparison) { setShowAnalytics(false); setShowRecommendations(false); setShowRankings(false); setShowAdmin(false); setDroppedPin(null); } }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="8" height="18" rx="1"/><rect x="13" y="3" width="8" height="18" rx="1"/>
            </svg>
            <span className="btn-label">Compare</span>
          </button>

          {/* Admin */}
          <button
            data-testid="admin-btn"
            className={`btn-header ${showAdmin ? "btn-header-active" : ""}`}
            onClick={() => { setShowAdmin(!showAdmin); if (!showAdmin) { setShowAnalytics(false); setShowRecommendations(false); setShowRankings(false); setShowComparison(false); setEditSchool(null); setDroppedPin(null); setSelectedSchool(null); setSelectedSite(null); } }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            <span className="btn-label">Admin</span>
          </button>

          {/* Share */}
          <button
            data-testid="share-btn"
            className="btn-header"
            onClick={handleShare}
            title="Copy shareable link"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
            </svg>
            <span className="btn-label">{showCopied ? "Copied!" : "Share"}</span>
          </button>

          {/* Download */}
          <button className="btn-download" onClick={handleDownload} data-testid="download-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span className="btn-label">Excel</span>
          </button>
        </div>
      </header>

      {/* Coord dropdown rendered as fixed portal outside header */}
      {showCoordInput && (
        <div
          className="coord-dropdown-fixed"
          data-testid="coord-input-panel"
          style={{ top: coordPos.top, right: coordPos.right }}
        >
          <div className="coord-dropdown-title">DROP PIN BY COORDINATES</div>
          <div className="coord-dropdown-row">
            <input
              type="number" step="0.0001" placeholder="Latitude" value={coordLat}
              onChange={(e) => setCoordLat(e.target.value)}
              data-testid="coord-lat-input"
              className="coord-input"
            />
            <input
              type="number" step="0.0001" placeholder="Longitude" value={coordLng}
              onChange={(e) => setCoordLng(e.target.value)}
              data-testid="coord-lng-input"
              className="coord-input"
            />
            <button
              onClick={handleCoordSubmit}
              data-testid="coord-submit-btn"
              className="coord-go-btn"
            >
              Go
            </button>
          </div>
        </div>
      )}

      {/* Stats Bar */}
      <StatsBar stats={dynamicStats} loading={loading} totalAll={schools.length} />

      {/* Main Layout */}
      <div className="main-layout">
        {mobileSidebarOpen && (
          <div className="mobile-sidebar-backdrop visible" onClick={() => setMobileSidebarOpen(false)} />
        )}

        <FilterSidebar
          meta={meta} filters={filters} setFilters={setFilters}
          schoolCount={viewportSchools.length} totalCount={schools.length}
          mobileOpen={mobileSidebarOpen}
          showDemographics={showDemographics} setShowDemographics={setShowDemographics}
          demographicMetrics={demographicMetrics} setDemographicMetrics={setDemographicMetrics}
          demoDisplayMode={demoDisplayMode} setDemoDisplayMode={setDemoDisplayMode}
        />

        <main className="main-content" data-testid="main-content">
          {viewMode === "map" ? (
            <MapView
              schools={schools}
              sites={showSites ? sites : []}
              loading={loading}
              onSelectSchool={(s) => { setSelectedSchool(s); setDroppedPin(null); setSelectedSite(null); setShowAdmin(false); setShowAnalytics(false); setShowRecommendations(false); setShowRankings(false); setShowComparison(false); }}
              onSelectSite={(s) => { setSelectedSite(s); setSelectedSchool(null); setDroppedPin(null); setShowAdmin(false); setShowAnalytics(false); setShowRecommendations(false); setShowRankings(false); setShowComparison(false); }}
              selectedSchool={selectedSchool}
              showHeatmap={showHeatmap}
              pinMode={pinMode}
              droppedPin={droppedPin}
              radiusKm={radiusKm}
              onPinDrop={handlePinDrop}
              onBoundsChange={handleBoundsChange}
              demographics={demographics}
              showDemographics={showDemographics}
              demographicMetrics={demographicMetrics}
              demoDisplayMode={demoDisplayMode}
              flyTarget={flyTarget}
            />
          ) : (
            <TableView
              schools={schools}
              loading={loading}
              onSelectSchool={(s) => { setSelectedSchool(s); setViewMode("map"); }}
              onEditSchool={(s) => { setEditSchool(s); setShowAdmin(true); }}
            />
          )}

          {/* Quick Insights Card */}
          {canShowQuickInsights && (
            <QuickInsights
              onFlyTo={handleQuickInsightFlyTo}
              onClose={() => setShowQuickInsights(false)}
            />
          )}
        </main>

        {showAdmin && (
          <AdminPanel
            onClose={() => { setShowAdmin(false); setEditSchool(null); }}
            onRefresh={handleAdminRefresh}
            editSchool={editSchool}
          />
        )}
        {showAnalytics && (
          <AnalyticsPanel onClose={() => setShowAnalytics(false)} />
        )}
        {showRecommendations && (
          <RecommendationPanel
            onClose={() => setShowRecommendations(false)}
            onFlyTo={handleFlyTo}
          />
        )}
        {showRankings && (
          <RankingsPanel
            onClose={() => setShowRankings(false)}
            onSelectSchool={(s) => {
              setShowRankings(false);
              setSelectedSchool(s);
              setViewMode("map");
            }}
          />
        )}
        {showComparison && (
          <ComparisonPanel
            onClose={() => setShowComparison(false)}
            schools={schools}
          />
        )}
        {showRadiusPanel && (
          <RadiusPanel
            pin={droppedPin}
            radiusKm={radiusKm}
            setRadiusKm={setRadiusKm}
            schools={schools}
            propertyPrices={propertyPrices}
            onClose={() => setDroppedPin(null)}
            onSelectSchool={(s) => { setSelectedSchool(s); setDroppedPin(null); }}
          />
        )}
        {showSchoolPanel && (
          <SchoolDetailPanel
            school={selectedSchool}
            onClose={() => setSelectedSchool(null)}
            type="school"
            onEdit={(s) => { setEditSchool(s); setShowAdmin(true); setSelectedSchool(null); }}
          />
        )}
        {showSitePanel && (
          <SchoolDetailPanel
            school={selectedSite}
            onClose={() => setSelectedSite(null)}
            type="site"
            propertyPrices={propertyPrices}
          />
        )}
      </div>

      <button
        className="mobile-filter-toggle"
        onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        data-testid="mobile-filter-toggle"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
        </svg>
      </button>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
