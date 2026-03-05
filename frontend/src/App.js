import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import MapView from "./components/MapView";
import FilterSidebar from "./components/FilterSidebar";
import StatsBar from "./components/StatsBar";
import SchoolDetailPanel from "./components/SchoolDetailPanel";
import TableView from "./components/TableView";
import RadiusPanel from "./components/RadiusPanel";
import "./App.css";

const API = process.env.REACT_APP_BACKEND_URL;

export default function App() {
  const [schools, setSchools] = useState([]);
  const [sites, setSites] = useState([]);
  const [stats, setStats] = useState(null);
  const [meta, setMeta] = useState({ boards: [], zones: [], fee_tiers: [] });
  const [filters, setFilters] = useState({ board: [], fee_tier: [], zone: [], search: "" });
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [viewMode, setViewMode] = useState("map");
  const [showSites, setShowSites] = useState(true);
  const [loading, setLoading] = useState(true);

  // New feature states
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [pinMode, setPinMode] = useState(false);
  const [droppedPin, setDroppedPin] = useState(null);
  const [radiusKm, setRadiusKm] = useState(5);

  const fetchMeta = useCallback(async () => {
    const r = await axios.get(`${API}/api/schools/meta`);
    setMeta(r.data);
  }, []);

  const fetchSites = useCallback(async () => {
    const r = await axios.get(`${API}/api/sites`);
    setSites(r.data);
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.board.length) params.board = filters.board.join(",");
      if (filters.fee_tier.length) params.fee_tier = filters.fee_tier.join(",");
      if (filters.zone.length) params.zone = filters.zone.join(",");
      if (filters.search) params.search = filters.search;
      const [schoolsR, statsR] = await Promise.all([
        axios.get(`${API}/api/schools`, { params }),
        axios.get(`${API}/api/schools/stats`, { params }),
      ]);
      setSchools(schoolsR.data);
      setStats(statsR.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchMeta(); fetchSites(); }, [fetchMeta, fetchSites]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDownload = () => {
    const params = new URLSearchParams();
    if (filters.board.length) params.set("board", filters.board.join(","));
    if (filters.fee_tier.length) params.set("fee_tier", filters.fee_tier.join(","));
    if (filters.zone.length) params.set("zone", filters.zone.join(","));
    if (filters.search) params.set("search", filters.search);
    window.location.href = `${API}/api/schools/download?${params.toString()}`;
  };

  const togglePinMode = () => {
    if (pinMode) {
      setPinMode(false);
      setDroppedPin(null);
    } else {
      setPinMode(true);
      setSelectedSchool(null);
      setSelectedSite(null);
    }
  };

  const handlePinDrop = (pin) => {
    setDroppedPin(pin);
    setPinMode(false);
    setSelectedSchool(null);
    setSelectedSite(null);
  };

  // Determine which right panel to show
  const showRadiusPanel = droppedPin !== null;
  const showSchoolPanel = selectedSchool !== null && !showRadiusPanel;
  const showSitePanel = selectedSite !== null && !showRadiusPanel;

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header" data-testid="app-header">
        <div className="header-left">
          <div className="header-logo">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="6" fill="#2563EB"/>
              <path d="M7 20L14 8L21 20H7Z" fill="white" fillOpacity="0.9"/>
              <circle cx="14" cy="15" r="3" fill="#F97316"/>
            </svg>
            <span className="header-title">Chennai School Intelligence</span>
            <span className="header-badge">2026</span>
          </div>
        </div>

        <div className="header-right">
          {/* Heatmap Toggle */}
          <button
            data-testid="heatmap-btn"
            className={`btn-ghost ${showHeatmap ? "active" : ""}`}
            onClick={() => setShowHeatmap(!showHeatmap)}
            title="Toggle school density heatmap"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
            </svg>
            {showHeatmap ? "Hide Heatmap" : "Heatmap"}
          </button>

          {/* Drop Pin Toggle */}
          <button
            data-testid="pin-mode-btn"
            className={`btn-ghost ${pinMode ? "active pin-active" : ""}`}
            onClick={togglePinMode}
            title="Drop a pin to analyse competitor density within a radius"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            {pinMode ? "Cancel Pin" : droppedPin ? "Re-drop Pin" : "Drop a Pin"}
          </button>

          {/* Show/Hide Sites */}
          <button
            data-testid="toggle-sites-btn"
            className={`btn-ghost ${showSites ? "active" : ""}`}
            onClick={() => setShowSites(!showSites)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            {showSites ? "Hide Sites" : "Show Sites"}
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

          {/* Download */}
          <button className="btn-primary" onClick={handleDownload} data-testid="download-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download Excel
          </button>
        </div>
      </header>

      {/* Stats Bar */}
      <StatsBar stats={stats} loading={loading} />

      {/* Main Layout */}
      <div className="main-layout">
        {/* Sidebar */}
        <FilterSidebar meta={meta} filters={filters} setFilters={setFilters} schoolCount={schools.length} />

        {/* Content */}
        <main className="main-content" data-testid="main-content">
          {viewMode === "map" ? (
            <MapView
              schools={schools}
              sites={showSites ? sites : []}
              loading={loading}
              onSelectSchool={(s) => { setSelectedSchool(s); setDroppedPin(null); setSelectedSite(null); }}
              onSelectSite={(s) => { setSelectedSite(s); setSelectedSchool(null); setDroppedPin(null); }}
              selectedSchool={selectedSchool}
              showHeatmap={showHeatmap}
              pinMode={pinMode}
              droppedPin={droppedPin}
              radiusKm={radiusKm}
              onPinDrop={handlePinDrop}
            />
          ) : (
            <TableView
              schools={schools}
              loading={loading}
              onSelectSchool={(s) => { setSelectedSchool(s); setViewMode("map"); }}
            />
          )}
        </main>

        {/* Right Panels */}
        {showRadiusPanel && (
          <RadiusPanel
            pin={droppedPin}
            radiusKm={radiusKm}
            setRadiusKm={setRadiusKm}
            schools={schools}
            onClose={() => { setDroppedPin(null); }}
            onSelectSchool={(s) => { setSelectedSchool(s); setDroppedPin(null); }}
          />
        )}
        {showSchoolPanel && (
          <SchoolDetailPanel school={selectedSchool} onClose={() => setSelectedSchool(null)} type="school" />
        )}
        {showSitePanel && (
          <SchoolDetailPanel school={selectedSite} onClose={() => setSelectedSite(null)} type="site" />
        )}
      </div>
    </div>
  );
}
