import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area, LineChart, Line
} from "recharts";

const API = process.env.REACT_APP_BACKEND_URL;

const BOARD_COLORS = {
  CBSE: "#F97316", IB: "#9333EA", IGCSE: "#2563EB",
  ICSE: "#16A34A", "CBSE+IB": "#7C3AED", "CBSE+IGCSE": "#0891B2",
};
const ZONE_COLORS = {
  Central: "#2563EB", North: "#F97316", "South (OMR)": "#16A34A",
  "South (SW)": "#9333EA", West: "#0891B2",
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
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="chart-tooltip-value" style={{ color: p.color || "#94A3B8" }}>
          {p.name}: <strong>{typeof p.value === "number" && p.value > 1000 ? `₹${fmtFee(p.value)}` : p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsDashboard({ onClose, mapBounds }) {
  const [charts, setCharts] = useState(null);
  const [feeTrends, setFeeTrends] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (mapBounds) {
        params.set("north", mapBounds.north);
        params.set("south", mapBounds.south);
        params.set("east", mapBounds.east);
        params.set("west", mapBounds.west);
      }
      const [chartsRes, trendsRes] = await Promise.all([
        axios.get(`${API}/api/analytics/charts?${params.toString()}`),
        axios.get(`${API}/api/analytics/fee-trends`)
      ]);
      setCharts(chartsRes.data);
      setFeeTrends(trendsRes.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [mapBounds]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading || !charts) {
    return (
      <div className="analytics-dashboard" data-testid="analytics-dashboard">
        <div className="analytics-dashboard-header">
          <div>
            <h2>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 20V10M12 20V4M6 20v-6"/>
              </svg>
              Analytics Dashboard
            </h2>
            <p>Loading market intelligence...</p>
          </div>
          <button className="analytics-close" onClick={onClose} data-testid="analytics-close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="analytics-loading">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-dashboard" data-testid="analytics-dashboard">
      <div className="analytics-dashboard-header">
        <div>
          <h2>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 20V10M12 20V4M6 20v-6"/>
            </svg>
            Analytics Dashboard
          </h2>
          <p>{charts.total_schools} schools in current view • Real-time market data</p>
        </div>
        <button className="analytics-close" onClick={onClose} data-testid="analytics-close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="analytics-content">
        {/* Row 1: Board Distribution & Zone Distribution */}
        <div className="analytics-row">
          <div className="analytics-chart-card">
            <h3>Board Distribution</h3>
            <div className="chart-container" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.board_distribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%" cy="50%"
                    innerRadius={60} outerRadius={100}
                    paddingAngle={2}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={{ stroke: "#9CA3AF", strokeWidth: 1 }}
                  >
                    {charts.board_distribution.map((d) => (
                      <Cell key={d.name} fill={BOARD_COLORS[d.name] || "#6B7280"} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="analytics-chart-card">
            <h3>Schools by Zone</h3>
            <div className="chart-container" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.zone_distribution} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Schools" radius={[0, 4, 4, 0]}>
                    {charts.zone_distribution.map((d) => (
                      <Cell key={d.name} fill={ZONE_COLORS[d.name] || "#6B7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 2: Fee Tier & Fee by Board */}
        <div className="analytics-row">
          <div className="analytics-chart-card">
            <h3>Fee Tier Distribution</h3>
            <div className="chart-container" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.tier_distribution} margin={{ left: 20, right: 20, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, angle: -25 }} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Schools" radius={[4, 4, 0, 0]}>
                    {charts.tier_distribution.map((d) => (
                      <Cell key={d.name} fill={TIER_COLORS[d.name] || "#6B7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="analytics-chart-card">
            <h3>Average Fee by Board</h3>
            <div className="chart-container" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.fee_by_board} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${fmtFee(v)}`} />
                  <YAxis type="category" dataKey="board" width={90} tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avg_fee" name="Avg Fee" radius={[0, 4, 4, 0]}>
                    {charts.fee_by_board.map((d) => (
                      <Cell key={d.board} fill={BOARD_COLORS[d.board] || "#6B7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 3: Fee Trends (Full Width) */}
        {feeTrends && (
          <div className="analytics-row analytics-row-full">
            <div className="analytics-chart-card analytics-chart-full">
              <h3>Fee Trends by Zone (2021-2028)</h3>
              <p className="chart-subtitle">Based on {feeTrends.avg_growth_rate}% avg annual growth • 2027-2028 projected</p>
              <div className="chart-container" style={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={feeTrends.yearly_trends} margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
                    <defs>
                      {Object.entries(ZONE_COLORS).map(([zone, color]) => (
                        <linearGradient key={zone} id={`grad-${zone.replace(/[^a-zA-Z]/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                          <stop offset="95%" stopColor={color} stopOpacity={0.05} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${fmtFee(v)}`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                    {Object.entries(ZONE_COLORS).map(([zone, color]) => (
                      <Area
                        key={zone}
                        type="monotone"
                        dataKey={zone}
                        name={zone}
                        stroke={color}
                        fill={`url(#grad-${zone.replace(/[^a-zA-Z]/g, '')})`}
                        strokeWidth={2}
                        dot={{ fill: color, strokeWidth: 1, r: 3 }}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Row 4: Fee by Zone & Top Areas */}
        <div className="analytics-row">
          <div className="analytics-chart-card">
            <h3>Average Fee by Zone</h3>
            <div className="chart-container" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.fee_by_zone} margin={{ left: 10, right: 20, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="zone" tick={{ fontSize: 10, angle: -20 }} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${fmtFee(v)}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="avg_fee"
                    name="Avg Fee"
                    stroke="#F97316"
                    strokeWidth={3}
                    dot={{ fill: "#F97316", strokeWidth: 2, r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="analytics-chart-card">
            <h3>Top Areas by School Count</h3>
            <div className="chart-container" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.top_areas.slice(0, 10)} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="area" width={100} tick={{ fontSize: 10 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Schools" fill="#2563EB" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="analytics-summary">
          <div className="summary-stat">
            <span className="summary-value">{charts.total_schools}</span>
            <span className="summary-label">Total Schools</span>
          </div>
          <div className="summary-stat">
            <span className="summary-value">{charts.board_distribution.length}</span>
            <span className="summary-label">Board Types</span>
          </div>
          <div className="summary-stat">
            <span className="summary-value">{charts.zone_distribution.length}</span>
            <span className="summary-label">Zones</span>
          </div>
          <div className="summary-stat">
            <span className="summary-value">{feeTrends?.avg_growth_rate || 0}%</span>
            <span className="summary-label">Avg Growth</span>
          </div>
        </div>
      </div>
    </div>
  );
}
