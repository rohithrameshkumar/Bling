import React, { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

const AppContext = createContext(null);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

export function AppProvider({ children }) {
  // Core data states
  const [schools, setSchools] = useState([]);
  const [sites, setSites] = useState([]);
  const [meta, setMeta] = useState({ boards: [], zones: [], fee_tiers: [] });
  const [demographics, setDemographics] = useState([]);
  const [propertyPrices, setPropertyPrices] = useState([]);
  const [potentialSites, setPotentialSites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [filters, setFilters] = useState({ board: [], fee_tier: [], zone: [], search: "" });

  // Selection states
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);

  // View states
  const [viewMode, setViewMode] = useState("map");
  const [showSites, setShowSites] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showSchools, setShowSchools] = useState(true);
  const [showPotentialSites, setShowPotentialSites] = useState(true);

  // Pin/Radius states
  const [pinMode, setPinMode] = useState(false);
  const [droppedPin, setDroppedPin] = useState(null);
  const [radiusKm, setRadiusKm] = useState(5);

  // Panel visibility states
  const [showAdmin, setShowAdmin] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [showRankings, setShowRankings] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [editSchool, setEditSchool] = useState(null);

  // Demographics overlay states
  const [showDemographics, setShowDemographics] = useState(false);
  const [demographicMetrics, setDemographicMetrics] = useState(["population_density"]);
  const [demoDisplayMode, setDemoDisplayMode] = useState("bubbles");

  // Coordinate input states
  const [showCoordInput, setShowCoordInput] = useState(false);
  const [coordLat, setCoordLat] = useState("");
  const [coordLng, setCoordLng] = useState("");
  const coordBtnRef = useRef(null);
  const [coordPos, setCoordPos] = useState({ top: 0, right: 0 });

  // UI states
  const [showCopied, setShowCopied] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mapBounds, setMapBounds] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);

  // Data fetching
  const fetchMeta = useCallback(async () => {
    try {
      const r = await axios.get(`${API}/api/schools/meta`);
      setMeta(r.data);
    } catch (e) {
      console.error("Failed to fetch meta", e);
    }
  }, []);

  const fetchSites = useCallback(async () => {
    try {
      const r = await axios.get(`${API}/api/sites`);
      setSites(r.data);
    } catch (e) {
      console.error("Failed to fetch sites", e);
    }
  }, []);

  const fetchDemographics = useCallback(async () => {
    try {
      const r = await axios.get(`${API}/api/demographics`);
      setDemographics(r.data);
    } catch (e) {
      console.error("Failed to fetch demographics", e);
    }
  }, []);

  const fetchPropertyPrices = useCallback(async () => {
    try {
      const r = await axios.get(`${API}/api/property-prices`);
      setPropertyPrices(r.data);
    } catch (e) {
      console.error("Failed to fetch property prices", e);
    }
  }, []);

  const fetchPotentialSites = useCallback(async () => {
    try {
      const r = await axios.get(`${API}/api/potential-sites`);
      setPotentialSites(r.data);
    } catch (e) {
      console.error("Failed to fetch potential sites", e);
    }
  }, []);

  const fetchSchools = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.board.length) params.board = filters.board.join(",");
      if (filters.fee_tier.length) params.fee_tier = filters.fee_tier.join(",");
      if (filters.zone.length) params.zone = filters.zone.join(",");
      if (filters.search) params.search = filters.search;
      const r = await axios.get(`${API}/api/schools`, { params });
      setSchools(r.data);
    } catch (e) {
      console.error("Failed to fetch schools", e);
    }
    setLoading(false);
  }, [filters]);

  // Initial data load
  useEffect(() => {
    fetchMeta();
    fetchSites();
    fetchDemographics();
    fetchPropertyPrices();
    fetchPotentialSites();

    // Parse URL parameters to restore shared state
    const params = new URLSearchParams(window.location.search);
    if (params.toString()) {
      const boardParam = params.get("board");
      const feeParam = params.get("fee_tier");
      const zoneParam = params.get("zone");
      const searchParam = params.get("search");
      const viewParam = params.get("view");
      const latParam = params.get("lat");
      const lngParam = params.get("lng");

      // Apply filters from URL
      if (boardParam || feeParam || zoneParam || searchParam) {
        setFilters({
          board: boardParam ? boardParam.split(",") : [],
          fee_tier: feeParam ? feeParam.split(",") : [],
          zone: zoneParam ? zoneParam.split(",") : [],
          search: searchParam || "",
        });
      }

      // Apply view mode
      if (viewParam) setViewMode(viewParam);

      // Apply map center (fly to shared location)
      if (latParam && lngParam) {
        setFlyTarget({ lat: parseFloat(latParam), lng: parseFloat(lngParam) });
      }

      // Clean URL after restoring state
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [fetchMeta, fetchSites, fetchDemographics, fetchPropertyPrices, fetchPotentialSites]);

  // Refetch schools when filters change
  useEffect(() => {
    fetchSchools();
  }, [fetchSchools]);

  // Calculate coord dropdown position
  useEffect(() => {
    if (showCoordInput && coordBtnRef.current) {
      const rect = coordBtnRef.current.getBoundingClientRect();
      setCoordPos({
        top: rect.bottom + 6,
        right: window.innerWidth - rect.right,
      });
    }
  }, [showCoordInput]);

  // Computed values
  const viewportSchools = useMemo(() => {
    if (!mapBounds || viewMode !== "map") return schools;
    return schools.filter(
      (s) =>
        s.lat >= mapBounds.south &&
        s.lat <= mapBounds.north &&
        s.lng >= mapBounds.west &&
        s.lng <= mapBounds.east
    );
  }, [schools, mapBounds, viewMode]);

  const dynamicStats = useMemo(() => {
    const docs = viewportSchools;
    const total = docs.length;
    const board_counts = {};
    const zone_counts = {};
    const tier_counts = {};
    const fees = [];
    for (const d of docs) {
      board_counts[d.board] = (board_counts[d.board] || 0) + 1;
      zone_counts[d.zone] = (zone_counts[d.zone] || 0) + 1;
      tier_counts[d.fee_tier] = (tier_counts[d.fee_tier] || 0) + 1;
      if (d.annual_fee_min > 0) {
        fees.push((d.annual_fee_min + d.annual_fee_max) / 2);
      }
    }
    const avg_fee = fees.length ? Math.round(fees.reduce((a, b) => a + b, 0) / fees.length) : 0;
    return { total, board_counts, zone_counts, tier_counts, avg_fee };
  }, [viewportSchools]);

  // Actions
  const closeAllPanels = useCallback(() => {
    setShowAdmin(false);
    setShowAnalytics(false);
    setShowRecommendations(false);
    setShowRankings(false);
    setShowComparison(false);
    setEditSchool(null);
    setSelectedSchool(null);
    setSelectedSite(null);
  }, []);

  const togglePinMode = useCallback(() => {
    if (pinMode) {
      setPinMode(false);
      setDroppedPin(null);
      setShowCoordInput(false);
    } else {
      setPinMode(true);
      closeAllPanels();
    }
  }, [pinMode, closeAllPanels]);

  const handlePinDrop = useCallback((pin) => {
    setDroppedPin(pin);
    setPinMode(false);
    setShowCoordInput(false);
    closeAllPanels();
  }, [closeAllPanels]);

  const handleCoordSubmit = useCallback(() => {
    const lat = parseFloat(coordLat);
    const lng = parseFloat(coordLng);
    if (isNaN(lat) || isNaN(lng)) return;
    handlePinDrop({ lat, lng });
    setCoordLat("");
    setCoordLng("");
  }, [coordLat, coordLng, handlePinDrop]);

  const handleDownload = useCallback(() => {
    const params = new URLSearchParams();
    if (filters.board.length) params.set("board", filters.board.join(","));
    if (filters.fee_tier.length) params.set("fee_tier", filters.fee_tier.join(","));
    if (filters.zone.length) params.set("zone", filters.zone.join(","));
    if (filters.search) params.set("search", filters.search);
    window.location.href = `${API}/api/schools/download?${params.toString()}`;
  }, [filters]);

  const handleShare = useCallback(async () => {
    const params = new URLSearchParams();
    if (filters.board.length) params.set("board", filters.board.join(","));
    if (filters.fee_tier.length) params.set("fee_tier", filters.fee_tier.join(","));
    if (filters.zone.length) params.set("zone", filters.zone.join(","));
    if (filters.search) params.set("search", filters.search);
    if (viewMode !== "map") params.set("view", viewMode);
    // Add map center position from bounds
    if (mapBounds) {
      const centerLat = ((mapBounds.north + mapBounds.south) / 2).toFixed(6);
      const centerLng = ((mapBounds.east + mapBounds.west) / 2).toFixed(6);
      params.set("lat", centerLat);
      params.set("lng", centerLng);
    }
    // Add selected site if any
    if (selectedSite?.id) {
      params.set("site", selectedSite.id);
    }
    // Add selected school if any
    if (selectedSchool?.id) {
      params.set("school", selectedSchool.id);
    }
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback for environments where clipboard API isn't available
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  }, [filters, viewMode, mapBounds, selectedSite, selectedSchool]);

  const handleBoundsChange = useCallback((bounds) => {
    setMapBounds(bounds);
  }, []);

  const handleAdminRefresh = useCallback(() => {
    fetchSchools();
    fetchMeta();
  }, [fetchSchools, fetchMeta]);

  const handleFlyTo = useCallback((lat, lng) => {
    setFlyTarget({ lat, lng, ts: Date.now() });
    setViewMode("map");
  }, []);

  const openPanel = useCallback((panelName) => {
    const panels = {
      admin: setShowAdmin,
      analytics: setShowAnalytics,
      recommendations: setShowRecommendations,
      rankings: setShowRankings,
      comparison: setShowComparison,
    };
    
    // Close all other panels first
    Object.entries(panels).forEach(([name, setter]) => {
      setter(name === panelName);
    });
    
    if (panelName !== "none") {
      setDroppedPin(null);
      setEditSchool(null);
      setSelectedSchool(null);
      setSelectedSite(null);
    }
  }, []);

  const value = {
    // Core data
    schools,
    sites,
    potentialSites,
    meta,
    demographics,
    propertyPrices,
    loading,

    // Filters
    filters,
    setFilters,

    // Selections
    selectedSchool,
    setSelectedSchool,
    selectedSite,
    setSelectedSite,
    editSchool,
    setEditSchool,

    // View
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

    // Pin/Radius
    pinMode,
    setPinMode,
    droppedPin,
    setDroppedPin,
    radiusKm,
    setRadiusKm,
    togglePinMode,
    handlePinDrop,

    // Panel visibility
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
    closeAllPanels,
    openPanel,

    // Demographics
    showDemographics,
    setShowDemographics,
    demographicMetrics,
    setDemographicMetrics,
    demoDisplayMode,
    setDemoDisplayMode,

    // Coordinate input
    showCoordInput,
    setShowCoordInput,
    coordLat,
    setCoordLat,
    coordLng,
    setCoordLng,
    coordBtnRef,
    coordPos,
    handleCoordSubmit,

    // UI
    showCopied,
    setShowCopied,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    mapBounds,
    setMapBounds,
    flyTarget,
    setFlyTarget,
    handleBoundsChange,

    // Actions
    handleDownload,
    handleShare,
    handleAdminRefresh,
    handleFlyTo,
    fetchSchools,
    fetchPotentialSites,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export default AppContext;
