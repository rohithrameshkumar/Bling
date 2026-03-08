import React, { useState, useEffect, useRef } from "react";
import { AppProvider, useApp } from "./context";
import MapView from "./components/MapView";
import FilterSidebar from "./components/FilterSidebar";
import StatsBar from "./components/StatsBar";
import SchoolDetailPanel from "./components/SchoolDetailPanel";
import TableView from "./components/TableView";
import RadiusPanel from "./components/RadiusPanel";
import AdminPanel from "./components/AdminPanel";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import RecommendationPanel from "./components/RecommendationPanel";
import RankingsPanel from "./components/RankingsPanel";
import ComparisonPanel from "./components/ComparisonPanel";
import QuickInsights from "./components/QuickInsights";
import AddSitePanel from "./components/AddSitePanel";
import ScorecardPanel from "./components/ScorecardPanel";
import ReportBuilderPanel from "./components/ReportBuilderPanel";
import SiteComparisonPanel from "./components/SiteComparisonPanel";
import "./App.css";

function AppContent() {
  const [showQuickInsights, setShowQuickInsights] = useState(true);
  const [activeTab, setActiveTab] = useState(null);
  const [showAddSite, setShowAddSite] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [showReportBuilder, setShowReportBuilder] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const shareRef = useRef(null);

  // Close share menu on outside click
  useEffect(() => {
    if (!showShareMenu) return;
    const handler = (e) => { if (shareRef.current && !shareRef.current.contains(e.target)) setShowShareMenu(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showShareMenu]);
  
  const {
    schools,
    sites,
    potentialSites,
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
    showSchools,
    setShowSchools,
    showPotentialSites,
    setShowPotentialSites,
    viewportSchools,
    dynamicStats,
    mapBounds,
    pinMode,
    droppedPin,
    setDroppedPin,
    radiusKm,
    setRadiusKm,
    togglePinMode,
    handlePinDrop,
    showAdmin,
    setShowAdmin,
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
    fetchPotentialSites,
  } = useApp();

  const showRadiusPanel = droppedPin !== null && !showAdmin && activeTab === null;
  const showSchoolPanel = selectedSchool !== null && !showRadiusPanel && !showAdmin && activeTab === null;
  const showSitePanel = selectedSite !== null && !showRadiusPanel && !showAdmin && activeTab === null;

  // Hide quick insights when any panel is open
  const canShowQuickInsights = showQuickInsights && viewMode === "map" && !showRadiusPanel && !showSchoolPanel && !showSitePanel && !showAdmin && activeTab === null;

  const handleQuickInsightFlyTo = (lat, lng) => {
    handleFlyTo(lat, lng);
    setShowQuickInsights(false);
  };

  const handleTabClick = (tab) => {
    if (activeTab === tab) {
      setActiveTab(null);
    } else {
      setActiveTab(tab);
      setDroppedPin(null);
      setSelectedSchool(null);
      setSelectedSite(null);
    }
  };

  const handleGenerateReport = () => {
    // Open report builder panel
    setShowReportBuilder(true);
  };

  return (
    <div className="app-shell">
      {/* Minimal Header */}
      <header className="app-header" data-testid="app-header">
        <div className="header-left">
          <div className="header-logo">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="6" fill="#2563EB"/>
              <path d="M14 6l7 4v8l-7 4-7-4V10l7-4z" fill="white" fillOpacity="0.9"/>
              <circle cx="14" cy="14" r="3" fill="#2563EB"/>
            </svg>
            <span className="header-title" data-testid="app-title">RoRa SiteIntel</span>
            <span className="header-badge">K12</span>
          </div>
          {/* Mobile hamburger */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            data-testid="mobile-menu-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileSidebarOpen ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></> : <><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>}
            </svg>
          </button>
        </div>

        <div className="header-center">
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
        </div>

        <div className="header-right">
          {/* Drop Pin from Current Location */}
          <button
            data-testid="drop-pin-btn"
            className={`btn-drop-pin ${pinMode ? "btn-drop-pin-active" : ""}`}
            onClick={() => {
              if (pinMode) {
                setPinMode(false);
                setDroppedPin(null);
              } else {
                // Try to get user's current location
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    (position) => {
                      const { latitude, longitude } = position.coords;
                      // Geofence to Chennai area (roughly 12.8-13.3 lat, 80.0-80.4 lng)
                      if (latitude >= 12.5 && latitude <= 13.5 && longitude >= 79.8 && longitude <= 80.6) {
                        handlePinDrop({ lat: latitude, lng: longitude });
                        handleFlyTo(latitude, longitude);
                      } else {
                        // Outside Chennai - still drop pin at user location but warn
                        const useAnyway = window.confirm(
                          "Your location appears to be outside Chennai. Drop pin anyway?"
                        );
                        if (useAnyway) {
                          handlePinDrop({ lat: latitude, lng: longitude });
                          handleFlyTo(latitude, longitude);
                        }
                      }
                    },
                    (error) => {
                      // Geolocation failed - fall back to manual pin mode
                      console.warn("Geolocation error:", error);
                      alert("Could not get your location. Click on the map to drop a pin manually.");
                      setPinMode(true);
                    },
                    { enableHighAccuracy: true, timeout: 10000 }
                  );
                } else {
                  // No geolocation support - use manual mode
                  setPinMode(true);
                }
              }
            }}
            title={pinMode ? "Cancel pin drop" : "Drop pin at your location"}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
            </svg>
            <span className="btn-label">{pinMode ? "Cancel" : "Drop Pin"}</span>
          </button>

          {/* Add Site */}
          <button
            data-testid="add-site-btn"
            className={`btn-header btn-header-accent ${showAddSite ? "btn-header-active" : ""}`}
            onClick={() => { setShowAddSite(true); setEditingSite(null); }}
            title="Add potential site"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span className="btn-label">Add Site</span>
          </button>

          {/* Generate Report */}
          <button
            data-testid="generate-report-btn"
            className={`btn-header btn-header-primary ${showReportBuilder ? "btn-header-active" : ""}`}
            onClick={handleGenerateReport}
            title="Open PDF report builder"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            <span className="btn-label">Report</span>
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
          </button>

          {/* Admin */}
          <button
            data-testid="admin-btn"
            className={`btn-header ${showAdmin ? "btn-header-active" : ""}`}
            onClick={() => { setShowAdmin(!showAdmin); if (!showAdmin) { setActiveTab(null); setEditSchool(null); setDroppedPin(null); setSelectedSchool(null); setSelectedSite(null); } }}
            title="Admin Panel"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>

          {/* Share */}
          <div className="share-dropdown-wrap" ref={shareRef} style={{ position: 'relative' }}>
            <button
              data-testid="share-btn"
              className="btn-header"
              onClick={() => setShowShareMenu(!showShareMenu)}
              title="Share Analysis"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
            </button>
            {showShareMenu && (
              <div className="share-dropdown-menu" data-testid="share-menu">
                <button
                  data-testid="share-copy-link"
                  className="share-dropdown-item"
                  onClick={() => { handleShare(); setShowShareMenu(false); }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                  Copy Link
                </button>
                <button
                  data-testid="share-email"
                  className="share-dropdown-item"
                  onClick={() => {
                    const params = new URLSearchParams();
                    if (filters.board.length) params.set("board", filters.board.join(","));
                    if (filters.fee_tier.length) params.set("fee_tier", filters.fee_tier.join(","));
                    if (filters.zone.length) params.set("zone", filters.zone.join(","));
                    if (filters.search) params.set("search", filters.search);
                    if (viewMode !== "map") params.set("view", viewMode);
                    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
                    const subject = encodeURIComponent("RoRa SiteIntel K12 — Shared Analysis");
                    const body = encodeURIComponent(`Check out this school site analysis:\n\n${url}`);
                    window.open(`mailto:?subject=${subject}&body=${body}`, "_self");
                    setShowShareMenu(false);
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  Email Link
                </button>
              </div>
            )}
          </div>

          {/* Download */}
          <button className="btn-header" onClick={handleDownload} data-testid="download-btn" title="Download Excel">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </button>
        </div>
      </header>

      {/* Analysis Tab Bar */}
      <div className="analysis-tabs" data-testid="analysis-tabs">
        <button
          className={`analysis-tab ${activeTab === "analytics" ? "active" : ""}`}
          onClick={() => handleTabClick("analytics")}
          data-testid="tab-analytics"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 20V10M12 20V4M6 20v-6"/>
          </svg>
          Analytics
        </button>
        <button
          className={`analysis-tab ${activeTab === "recommend" ? "active" : ""}`}
          onClick={() => handleTabClick("recommend")}
          data-testid="tab-recommend"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          Recommend
        </button>
        <button
          className={`analysis-tab ${activeTab === "rankings" ? "active" : ""}`}
          onClick={() => handleTabClick("rankings")}
          data-testid="tab-rankings"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M8 21h8M12 17V3M7 8l5-5 5 5"/>
          </svg>
          Rankings
        </button>
        <button
          className={`analysis-tab ${activeTab === "compare" ? "active" : ""}`}
          onClick={() => handleTabClick("compare")}
          data-testid="tab-compare"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="8" height="18" rx="1"/><rect x="13" y="3" width="8" height="18" rx="1"/>
          </svg>
          Compare
        </button>
        <button
          className={`analysis-tab ${activeTab === "scorecard" ? "active" : ""}`}
          onClick={() => handleTabClick("scorecard")}
          data-testid="tab-scorecard"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20V10M18 20V4M6 20v-4"/>
          </svg>
          Scorecard
        </button>
        <button
          className={`analysis-tab ${activeTab === "site-compare" ? "active" : ""}`}
          onClick={() => handleTabClick("site-compare")}
          data-testid="tab-site-compare"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
          </svg>
          Sites
        </button>
      </div>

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
      <StatsBar 
        stats={dynamicStats} 
        loading={loading} 
        totalAll={schools.length} 
        potentialSites={potentialSites}
        onSelectSite={(s) => { 
          setSelectedSite({
            ...s,
            lat: s.latitude || s.lat,
            lng: s.longitude || s.lng,
            name: s.site_name || s.location
          }); 
          setSelectedSchool(null); 
          setDroppedPin(null); 
        }}
        onFlyTo={handleFlyTo}
        onOpenSiteDetail={(site) => {
          setEditingSite(site);
          setShowAddSite(true);
        }}
      />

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
          showSchools={showSchools} setShowSchools={setShowSchools}
          showHeatmap={showHeatmap} setShowHeatmap={setShowHeatmap}
          showSites={showSites} setShowSites={setShowSites}
          showPotentialSites={showPotentialSites} setShowPotentialSites={setShowPotentialSites}
        />

        <main className="main-content" data-testid="main-content">
          {viewMode === "map" ? (
            <MapView
              schools={showSchools ? schools : []}
              sites={showSites ? sites : []}
              potentialSites={showPotentialSites ? potentialSites : []}
              loading={loading}
              onSelectSchool={(s) => { setSelectedSchool(s); setDroppedPin(null); setSelectedSite(null); setShowAdmin(false); setActiveTab(null); }}
              onSelectSite={(s) => { setSelectedSite(s); setSelectedSchool(null); setDroppedPin(null); setShowAdmin(false); setActiveTab(null); }}
              onEditPotentialSite={(s) => { setEditingSite(s); setShowAddSite(true); }}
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
        {activeTab === "analytics" && (
          <AnalyticsDashboard onClose={() => setActiveTab(null)} mapBounds={mapBounds} />
        )}
        {activeTab === "recommend" && (
          <RecommendationPanel
            onClose={() => setActiveTab(null)}
            onFlyTo={handleFlyTo}
          />
        )}
        {activeTab === "rankings" && (
          <RankingsPanel
            onClose={() => setActiveTab(null)}
            onSelectSchool={(s) => {
              setActiveTab(null);
              setSelectedSchool(s);
              setViewMode("map");
            }}
          />
        )}
        {activeTab === "compare" && (
          <ComparisonPanel
            onClose={() => setActiveTab(null)}
            schools={schools}
          />
        )}
        {activeTab === "scorecard" && (
          <ScorecardPanel
            onClose={() => setActiveTab(null)}
            onFlyTo={handleFlyTo}
          />
        )}
        {activeTab === "site-compare" && (
          <SiteComparisonPanel
            onClose={() => setActiveTab(null)}
            potentialSites={potentialSites}
            onFlyTo={handleFlyTo}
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
        {showAddSite && (
          <AddSitePanel
            onClose={() => { setShowAddSite(false); setEditingSite(null); }}
            onSiteAdded={() => fetchPotentialSites()}
            editingSite={editingSite}
          />
        )}
        {showReportBuilder && (
          <ReportBuilderPanel
            onClose={() => setShowReportBuilder(false)}
            droppedPin={droppedPin}
            potentialSites={potentialSites}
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
