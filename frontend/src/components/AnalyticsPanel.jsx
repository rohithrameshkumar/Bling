import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

const API = process.env.REACT_APP_BACKEND_URL;

const BOARD_COLORS = {
  CBSE: "#F97316", IB: "#9333EA", IGCSE: "#2563EB",
  ICSE: "#16A34A", "CBSE+IB": "#7C3AED", "CBSE+IGCSE": "#0891B2",
};
const ZONE_COLORS = {
  Central: "#2563EB", North: "#F97316", "South (OMR)": "#16A34A",
  "South (SW)": "#9333EA", West: "#0891B2", "East (Coastal)": "#EF4444",
};
const TIER_COLORS = {
  "Ultra Premium": "#7F1D1D", Premium: "#B91C1C", "Upper Mid": "#F97316",
  "Mid-Range": "#2563EB", "Budget (Govt)": "#16A34A",
};

function fmtFee(v) {
  if (!v) return "0";
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `${(v / 1000).toFixed(0)}K`;
  return String(v);
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1E293B", color: "#F1F5F9", padding: "8px 12px", borderRadius: 8, fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,.3)" }}>
      <div style={{ fontWeight: 700, marginBottom: 2 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || "#94A3B8" }}>
          {p.name}: <strong>{typeof p.value === "number" && p.value > 1000 ? `INR ${fmtFee(p.value)}` : p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPanel({ onClose }) {
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");

  const fetchCharts = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/analytics/charts`);
      setCharts(r.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchCharts(); }, [fetchCharts]);

  if (loading || !charts) {
    return (
      <div className="detail-panel analytics-panel" data-testid="analytics-panel">
        <div className="detail-header">
          <div style={{ fontSize: 15, fontWeight: 700 }}>Analytics</div>
          <button className="detail-close" onClick={onClose}>x</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1, color: "#9CA3AF" }}>Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="detail-panel analytics-panel" data-testid="analytics-panel">
      <div className="detail-header" style={{ flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>Analytics Dashboard</div>
            <div style={{ fontSize: 11, color: "#9CA3AF" }}>{charts.total_schools} schools analyzed</div>
          </div>
          <button className="detail-close" onClick={onClose} data-testid="analytics-close">x</button>
        </div>
        <div className="analytics-tabs" data-testid="analytics-tabs">
          {[
            { key: "overview", label: "Overview" },
            { key: "fees", label: "Fee Analysis" },
            { key: "areas", label: "Area Insights" },
          ].map((t) => (
            <button
              key={t.key}
              className={tab === t.key ? "active" : ""}
              onClick={() => setTab(t.key)}
              data-testid={`analytics-tab-${t.key}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="detail-body" style={{ gap: 20 }}>
        {tab === "overview" && (
          <>
            {/* Board Distribution Donut */}
            <div className="chart-card" data-testid="chart-board-dist">
              <div className="chart-title">Board Distribution</div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={charts.board_distribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={85}
                    paddingAngle={3}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {charts.board_distribution.map((d) => (
                      <Cell key={d.name} fill={BOARD_COLORS[d.name] || "#6B7280"} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Zone Distribution */}
            <div className="chart-card" data-testid="chart-zone-dist">
              <div className="chart-title">Schools by Zone</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={charts.zone_distribution} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Schools" radius={[0, 4, 4, 0]}>
                    {charts.zone_distribution.map((d) => (
                      <Cell key={d.name} fill={ZONE_COLORS[d.name] || "#6B7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Fee Tier Distribution */}
            <div className="chart-card" data-testid="chart-tier-dist">
              <div className="chart-title">Fee Tier Breakdown</div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={charts.tier_distribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%" cy="50%"
                    outerRadius={85}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {charts.tier_distribution.map((d) => (
                      <Cell key={d.name} fill={TIER_COLORS[d.name] || "#6B7280"} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {tab === "fees" && (
          <>
            {/* Fee Histogram */}
            <div className="chart-card" data-testid="chart-fee-histogram">
              <div className="chart-title">Fee Distribution (Annual)</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={charts.fee_histogram} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Schools" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Avg Fee by Board */}
            <div className="chart-card" data-testid="chart-fee-board">
              <div className="chart-title">Average Fee by Board</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={charts.fee_by_board} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `INR ${fmtFee(v)}`} />
                  <YAxis type="category" dataKey="board" width={80} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avg_fee" name="Avg Fee" radius={[0, 4, 4, 0]}>
                    {charts.fee_by_board.map((d) => (
                      <Cell key={d.board} fill={BOARD_COLORS[d.board] || "#6B7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Avg Fee by Zone */}
            <div className="chart-card" data-testid="chart-fee-zone">
              <div className="chart-title">Average Fee by Zone</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={charts.fee_by_zone} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `INR ${fmtFee(v)}`} />
                  <YAxis type="category" dataKey="zone" width={90} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avg_fee" name="Avg Fee" radius={[0, 4, 4, 0]}>
                    {charts.fee_by_zone.map((d) => (
                      <Cell key={d.zone} fill={ZONE_COLORS[d.zone] || "#6B7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {tab === "areas" && (
          <>
            {/* Top Areas */}
            <div className="chart-card" data-testid="chart-top-areas">
              <div className="chart-title">Top 15 Areas by School Count</div>
              <ResponsiveContainer width="100%" height={380}>
                <BarChart data={charts.top_areas} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="area" width={120} tick={{ fontSize: 10 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Schools" fill="#F97316" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
