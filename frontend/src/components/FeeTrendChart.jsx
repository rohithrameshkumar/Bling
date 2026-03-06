import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

const API = process.env.REACT_APP_BACKEND_URL;

const ZONE_COLORS = {
  Central: "#2563EB",
  North: "#F97316",
  "South (OMR)": "#16A34A",
  "South (SW)": "#9333EA",
  West: "#0891B2",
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
    <div style={{ background: "#1E293B", color: "#F1F5F9", padding: "10px 14px", borderRadius: 8, fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,.3)" }}>
      <div style={{ fontWeight: 700, marginBottom: 4, borderBottom: "1px solid #475569", paddingBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: p.color }} />
          <span style={{ color: "#94A3B8" }}>{p.name}:</span>
          <strong>INR {fmtFee(p.value)}</strong>
        </div>
      ))}
    </div>
  );
};

export default function FeeTrendChart({ height = 280 }) {
  const [trendData, setTrendData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTrendData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axios.get(`${API}/api/analytics/fee-trends`);
      setTrendData(r.data);
    } catch (e) {
      console.error("Failed to fetch fee trends", e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTrendData();
  }, [fetchTrendData]);

  if (loading || !trendData) {
    return (
      <div style={{ height, display: "flex", alignItems: "center", justifyContent: "center", color: "#9CA3AF" }}>
        Loading fee trends...
      </div>
    );
  }

  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={trendData.yearly_trends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            {Object.entries(ZONE_COLORS).map(([zone, color]) => (
              <linearGradient key={zone} id={`gradient-${zone.replace(/[^a-zA-Z]/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                <stop offset="95%" stopColor={color} stopOpacity={0.05} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
          <XAxis dataKey="year" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => fmtFee(v)} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
          {Object.entries(ZONE_COLORS).map(([zone, color]) => (
            <Area
              key={zone}
              type="monotone"
              dataKey={zone}
              name={zone}
              stroke={color}
              fill={`url(#gradient-${zone.replace(/[^a-zA-Z]/g, '')})`}
              strokeWidth={2}
              dot={{ fill: color, strokeWidth: 1, r: 3 }}
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
      <div style={{ fontSize: 9, color: "#9CA3AF", marginTop: 6, textAlign: "center" }}>
        * Projections based on {trendData.avg_growth_rate}% average annual growth (2021-2026 actual + 2027-2028 projected)
      </div>
    </div>
  );
}
