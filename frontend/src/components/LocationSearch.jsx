import React, { useState, useRef, useEffect, useCallback } from "react";
import { useMap } from "react-leaflet";
import { Search, MapPin, X } from "lucide-react";

export default function LocationSearch() {
  const map = useMap();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  const search = useCallback(async (q) => {
    if (q.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q + " Chennai India")}&format=json&limit=6&addressdetails=1`,
        { headers: { "User-Agent": "RoRaSchoolIntelligence/1.0" } }
      );
      const data = await r.json();
      setResults(data);
    } catch {
      setResults([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 350);
    return () => clearTimeout(debounceRef.current);
  }, [query, search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    map.flyTo([parseFloat(item.lat), parseFloat(item.lon)], 14, { duration: 1.2 });
    setQuery(item.display_name.split(",")[0]);
    setOpen(false);
    setResults([]);
  };

  return (
    <div ref={containerRef} className="location-search" data-testid="location-search">
      <div className="location-search-input-wrap">
        <Search size={15} className="location-search-icon" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search location in Chennai..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          className="location-search-input"
          data-testid="location-search-input"
        />
        {query && (
          <button
            className="location-search-clear"
            onClick={() => { setQuery(""); setResults([]); setOpen(false); }}
            data-testid="location-search-clear"
          >
            <X size={13} />
          </button>
        )}
      </div>
      {open && (results.length > 0 || loading) && (
        <div className="location-search-dropdown" data-testid="location-search-results">
          {loading && (
            <div className="location-search-item" style={{ color: "#9CA3AF", justifyContent: "center" }}>
              Searching...
            </div>
          )}
          {!loading && results.map((item, i) => (
            <div
              key={i}
              className="location-search-item"
              onClick={() => handleSelect(item)}
              data-testid={`location-result-${i}`}
            >
              <MapPin size={13} style={{ flexShrink: 0, color: "#2563EB" }} />
              <div style={{ minWidth: 0 }}>
                <div className="location-search-name">{item.display_name.split(",")[0]}</div>
                <div className="location-search-meta">
                  {item.display_name.split(",").slice(1, 3).join(",").trim()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
