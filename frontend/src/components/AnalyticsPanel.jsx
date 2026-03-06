import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, Treemap, ScatterChart, Scatter, ZAxis,
  AreaChart, Area, LineChart, Line, RadialBarChart, RadialBar
} from "recharts";
import FeeTrendChart from "./FeeTrendChart";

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

const GRADIENT_COLORS = [
  "#2563EB", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE"
];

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

const TreemapContent = ({ x, y, width, height, name, value }) => {
  if (width < 50 || height < 30) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} style={{ fill: "transparent" }} />
      <text
        x={x + width / 2}
        y={y + height / 2 - 6}
        textAnchor="middle"
        fill="#111827"
        fontSize={11}
        fontWeight={600}
      >
        {name?.length > 12 ? name.substring(0, 10) + "..." : name}
      </text>
      <text
        x={x + width / 2}
        y={y + height / 2 + 10}
        textAnchor="middle"
        fill="#6B7280"
        fontSize={10}
      >
        {value} schools
      </text>
    </g>
  );
};

export default function AnalyticsPanel({ onClose, mapBounds }) {
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");

  const fetchCharts = useCallback(async () => {
    setLoading(true);
    try {
      // Pass map bounds for viewport-filtered analytics
      const params = new URLSearchParams();
      if (mapBounds) {
        params.set("north", mapBounds.north);
        params.set("south", mapBounds.south);
        params.set("east", mapBounds.east);
        params.set("west", mapBounds.west);
      }
      const r = await axios.get(`${API}/api/analytics/charts?${params.toString()}`);
      setCharts(r.data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }, [mapBounds]);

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

  // Prepare enhanced data for new charts
  const treemapData = charts.top_areas.map((a, i) => ({
    name: a.area,
    value: a.count,
    fill: GRADIENT_COLORS[i % GRADIENT_COLORS.length],
  }));

  // Prepare scatter data for fee vs schools correlation
  const scatterData = charts.fee_by_zone.map((z) => ({
    zone: z.zone,
    avg_fee: z.avg_fee,
    count: z.count,
    fill: ZONE_COLORS[z.zone] || "#6B7280",
  }));

  // Prepare radial bar data for tier distribution
  const radialData = charts.tier_distribution.map((t, i) => ({
    name: t.name,
    value: t.value,
    fill: TIER_COLORS[t.name] || GRADIENT_COLORS[i % GRADIENT_COLORS.length],
  }));

  // Prepare area chart data for fee ranges
  const feeAreaData = charts.fee_histogram.map((f) => ({
    range: f.range,
    schools: f.count,
  }));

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
            { key: "advanced", label: "Advanced" },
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

            {/* Fee Tier Distribution - Radial Bar */}
            <div className="chart-card" data-testid="chart-tier-radial">
              <div className="chart-title">Fee Tier Breakdown</div>
              <ResponsiveContainer width="100%" height={240}>
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="20%"
                  outerRadius="90%"
                  barSize={15}
                  data={radialData}
                  startAngle={180}
                  endAngle={-180}
                >
                  <RadialBar
                    background
                    dataKey="value"
                    label={{ position: "insideStart", fill: "#fff", fontSize: 10 }}
                  />
                  <Legend
                    iconSize={10}
                    layout="vertical"
                    verticalAlign="middle"
                    align="right"
                    wrapperStyle={{ fontSize: 10, paddingLeft: 10 }}
                  />
                  <Tooltip />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {tab === "fees" && (
          <>
            {/* Fee Distribution Area Chart */}
            <div className="chart-card" data-testid="chart-fee-area">
              <div className="chart-title">Fee Distribution (Annual)</div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={feeAreaData} margin={{ left: -10 }}>
                  <defs>
                    <linearGradient id="feeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="range" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="schools"
                    name="Schools"
                    stroke="#2563EB"
                    fill="url(#feeGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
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

            {/* Avg Fee by Zone - Line Chart */}
            <div className="chart-card" data-testid="chart-fee-zone-line">
              <div className="chart-title">Average Fee by Zone</div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={charts.fee_by_zone} margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="zone" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${fmtFee(v)}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="avg_fee"
                    name="Avg Fee"
                    stroke="#F97316"
                    strokeWidth={3}
                    dot={{ fill: "#F97316", strokeWidth: 2, r: 5 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Fee Trend Chart (2021-2028) */}
            <div className="chart-card" data-testid="chart-fee-trend">
              <div className="chart-title">Fee Trends by Zone (2021-2028)</div>
              <FeeTrendChart height={260} />
            </div>
          </>
        )}

        {tab === "areas" && (
          <>
            {/* Treemap for Area Distribution */}
            <div className="chart-card" data-testid="chart-area-treemap">
              <div className="chart-title">Area Distribution (Treemap)</div>
              <ResponsiveContainer width="100%" height={300}>
                <Treemap
                  data={treemapData}
                  dataKey="value"
                  nameKey="name"
                  aspectRatio={4 / 3}
                  stroke="#fff"
                  content={<TreemapContent />}
                >
                  {treemapData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                  <Tooltip
                    content={({ payload }) => {
                      if (!payload || !payload.length) return null;
                      const data = payload[0].payload;
                      return (
                        <div style={{ background: "#1E293B", color: "#F1F5F9", padding: "8px 12px", borderRadius: 8, fontSize: 12 }}>
                          <strong>{data.name}</strong>: {data.value} schools
                        </div>
                      );
                    }}
                  />
                </Treemap>
              </ResponsiveContainer>
            </div>

            {/* Top Areas Bar Chart */}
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

        {tab === "advanced" && (
          <>
            {/* Scatter Plot: Fee vs School Count by Zone */}
            <div className="chart-card" data-testid="chart-scatter">
              <div className="chart-title">Fee vs School Density by Zone</div>
              <ResponsiveContainer width="100%" height={280}>
                <ScatterChart margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis
                    type="number"
                    dataKey="avg_fee"
                    name="Avg Fee"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v) => `${fmtFee(v)}`}
                    label={{ value: "Average Fee", position: "bottom", fontSize: 11, fill: "#6B7280" }}
                  />
                  <YAxis
                    type="number"
                    dataKey="count"
                    name="Schools"
                    tick={{ fontSize: 11 }}
                    label={{ value: "School Count", angle: -90, position: "insideLeft", fontSize: 11, fill: "#6B7280" }}
                  />
                  <ZAxis type="number" dataKey="count" range={[100, 500]} />
                  <Tooltip
                    content={({ payload }) => {
                      if (!payload || !payload.length) return null;
                      const data = payload[0].payload;
                      return (
                        <div style={{ background: "#1E293B", color: "#F1F5F9", padding: "8px 12px", borderRadius: 8, fontSize: 12 }}>
                          <div style={{ fontWeight: 700 }}>{data.zone}</div>
                          <div>Avg Fee: <strong>INR {fmtFee(data.avg_fee)}</strong></div>
                          <div>Schools: <strong>{data.count}</strong></div>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={scatterData} shape="circle">
                    {scatterData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
              <div style={{ fontSize: 10, color: "#9CA3AF", marginTop: 8, textAlign: "center" }}>
                Bubble size represents school count
              </div>
            </div>

            {/* Summary Stats Cards */}
            <div className="chart-card" data-testid="chart-summary-stats">
              <div className="chart-title">Key Statistics</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ background: "#EFF6FF", borderRadius: 8, padding: 12, textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#2563EB" }}>{charts.total_schools}</div>
                  <div style={{ fontSize: 11, color: "#6B7280" }}>Total Schools</div>
                </div>
                <div style={{ background: "#FEF3C7", borderRadius: 8, padding: 12, textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#D97706" }}>{charts.board_distribution.length}</div>
                  <div style={{ fontSize: 11, color: "#6B7280" }}>Board Types</div>
                </div>
                <div style={{ background: "#DCFCE7", borderRadius: 8, padding: 12, textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#16A34A" }}>{charts.zone_distribution.length}</div>
                  <div style={{ fontSize: 11, color: "#6B7280" }}>Zones Covered</div>
                </div>
                <div style={{ background: "#FEE2E2", borderRadius: 8, padding: 12, textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#DC2626" }}>{charts.top_areas.length}</div>
                  <div style={{ fontSize: 11, color: "#6B7280" }}>Key Areas</div>
                </div>
              </div>
            </div>

            {/* Board Comparison Multi-bar */}
            <div className="chart-card" data-testid="chart-board-comparison">
              <div className="chart-title">Board-wise Fee & Count Comparison</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={charts.fee_by_board}
                  margin={{ left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="board" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 10 }} tickFormatter={(v) => fmtFee(v)} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Bar yAxisId="left" dataKey="avg_fee" name="Avg Fee" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="right" dataKey="count" name="School Count" fill="#F97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
