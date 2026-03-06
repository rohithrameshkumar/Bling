import React, { useState, useMemo } from "react";

const BOARD_COLORS = {
  CBSE: "#F97316",
  IB: "#9333EA",
  IGCSE: "#2563EB",
  ICSE: "#16A34A",
  "CBSE+IB": "#7C3AED",
  "CBSE+IGCSE": "#0891B2",
};

const TIER_STYLES = {
  "Ultra Premium": { bg: "#F5F3FF", color: "#7C3AED" },
  Premium: { bg: "#EFF6FF", color: "#2563EB" },
  "Upper Mid": { bg: "#ECFEFF", color: "#0891B2" },
  "Mid-Range": { bg: "#F0FDF4", color: "#16A34A" },
  "Budget (Govt)": { bg: "#F3F4F6", color: "#6B7280" },
};

function fmt(min, max) {
  if (!min && !max) return "N/A";
  const f = (v) => v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`;
  if (!max) return f(min);
  return `${f(min)} – ${f(max)}`;
}

export default function TableView({ schools, loading, onSelectSchool, onEditSchool }) {
  const [sortKey, setSortKey] = useState("id");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const pageSize = 30;

  const sorted = useMemo(() => {
    return [...schools].sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (typeof av === "string") av = av.toLowerCase();
      if (typeof bv === "string") bv = bv.toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [schools, sortKey, sortDir]);

  const pages = Math.ceil(sorted.length / pageSize);
  const slice = sorted.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const SortIcon = ({ k }) => (
    <span style={{ marginLeft: 4, opacity: sortKey === k ? 1 : 0.3 }}>
      {sortKey === k ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
    </span>
  );

  if (loading) {
    return (
      <div className="loading-spinner">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
        </svg>
        Loading schools...
      </div>
    );
  }

  return (
    <div className="table-container" data-testid="table-view">
      <div style={{ padding: "10px 16px", borderBottom: "1px solid #E5E7EB", background: "#F8F9FA", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 13, color: "#6B7280", fontWeight: 500 }}>
          Showing {slice.length} of {schools.length} schools
        </span>
        {pages > 1 && (
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{ padding: "4px 10px", border: "1px solid #E5E7EB", borderRadius: 6, background: "#fff", fontSize: 12, cursor: page === 1 ? "not-allowed" : "pointer", opacity: page === 1 ? 0.5 : 1 }}
              data-testid="prev-page-btn"
            >
              Prev
            </button>
            <span style={{ fontSize: 12, color: "#374151" }}>Page {page}/{pages}</span>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page === pages}
              style={{ padding: "4px 10px", border: "1px solid #E5E7EB", borderRadius: 6, background: "#fff", fontSize: 12, cursor: page === pages ? "not-allowed" : "pointer", opacity: page === pages ? 0.5 : 1 }}
              data-testid="next-page-btn"
            >
              Next
            </button>
          </div>
        )}
      </div>
      <table className="schools-table">
        <thead>
          <tr>
            <th onClick={() => handleSort("id")}>#<SortIcon k="id" /></th>
            <th onClick={() => handleSort("name")}>School Name<SortIcon k="name" /></th>
            <th onClick={() => handleSort("area")}>Area<SortIcon k="area" /></th>
            <th onClick={() => handleSort("board")}>Board<SortIcon k="board" /></th>
            <th onClick={() => handleSort("zone")}>Zone<SortIcon k="zone" /></th>
            <th onClick={() => handleSort("annual_fee_min")}>Annual Fee (2026)<SortIcon k="annual_fee_min" /></th>
            <th onClick={() => handleSort("fee_tier")}>Tier<SortIcon k="fee_tier" /></th>
            <th onClick={() => handleSort("student_strength")}>Students<SortIcon k="student_strength" /></th>
            <th>Management</th>
            {onEditSchool && <th style={{ width: 50 }}>Edit</th>}
          </tr>
        </thead>
        <tbody>
          {slice.map((s) => {
            const tierStyle = TIER_STYLES[s.fee_tier] || TIER_STYLES["Mid-Range"];
            return (
              <tr key={s.id} data-testid={`school-row-${s.id}`}>
                <td style={{ color: "#9CA3AF", fontSize: 11 }}>{s.id}</td>
                <td onClick={() => onSelectSchool(s)} style={{ cursor: "pointer" }}>
                  <div style={{ fontWeight: 600, color: "#111827", fontSize: 13 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 1 }}>{s.address?.substring(0, 40)}...</div>
                </td>
                <td style={{ color: "#374151" }}>{s.area}</td>
                <td>
                  <span className="board-pill" style={{ background: BOARD_COLORS[s.board] || "#6B7280" }}>
                    {s.board}
                  </span>
                </td>
                <td style={{ color: "#6B7280", fontSize: 12 }}>{s.zone}</td>
                <td style={{ fontWeight: 600, color: "#2563EB" }}>
                  {fmt(s.annual_fee_min, s.annual_fee_max)}
                </td>
                <td>
                  <span className="tier-badge" style={{ background: tierStyle.bg, color: tierStyle.color }}>
                    {s.fee_tier}
                  </span>
                </td>
                <td style={{ color: "#374151" }}>{s.student_strength ? `~${s.student_strength.toLocaleString("en-IN")}` : "N/A"}</td>
                <td style={{ fontSize: 11, color: "#9CA3AF" }}>{s.management?.substring(0, 30)}</td>
                {onEditSchool && (
                  <td>
                    <button
                      onClick={(e) => { e.stopPropagation(); onEditSchool(s); }}
                      data-testid={`edit-school-${s.id}`}
                      style={{
                        padding: "3px 8px", background: "#EFF6FF", color: "#2563EB",
                        border: "1px solid #BFDBFE", borderRadius: 4, fontSize: 11,
                        cursor: "pointer", fontWeight: 600,
                      }}
                    >
                      Edit
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
