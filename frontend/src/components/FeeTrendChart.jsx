import React, { useMemo } from "react";

function fmtCr(v) {
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)} Cr`;
  if (v >= 100000) return `${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `${(v / 1000).toFixed(0)}K`;
  return `${v}`;
}

export default function FeeTrendChart({ school }) {
  const data = useMemo(() => {
    const currentAvg = (school.annual_fee_min + school.annual_fee_max) / 2;
    const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
    const growthRate = 0.08;
    return years.map((yr) => {
      const yearsBack = 2026 - yr;
      const fee = Math.round(currentAvg / Math.pow(1 + growthRate, yearsBack));
      return { year: yr, fee };
    });
  }, [school]);

  const maxFee = Math.max(...data.map((d) => d.fee));
  const minFee = Math.min(...data.map((d) => d.fee));

  return (
    <div data-testid="fee-trend-chart" style={{ padding: 0 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: ".7px", marginBottom: 10 }}>
        Fee Trend (2020–2026)
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 100 }}>
        {data.map((d, i) => {
          const pct = maxFee === minFee ? 100 : ((d.fee - minFee * 0.7) / (maxFee - minFee * 0.7)) * 100;
          const isLast = i === data.length - 1;
          return (
            <div key={d.year} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <span style={{ fontSize: 9, fontWeight: 700, color: isLast ? "#2563EB" : "#9CA3AF" }}>
                {fmtCr(d.fee)}
              </span>
              <div style={{
                width: "100%", maxWidth: 28,
                height: `${Math.max(pct, 8)}%`,
                background: isLast ? "linear-gradient(180deg, #2563EB, #3B82F6)" : "#E5E7EB",
                borderRadius: "4px 4px 0 0",
                transition: "height .4s ease",
              }} />
              <span style={{ fontSize: 9, color: isLast ? "#2563EB" : "#6B7280", fontWeight: isLast ? 700 : 500 }}>
                {String(d.year).slice(2)}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 10, color: "#9CA3AF", marginTop: 8 }}>
        * Estimated at ~8% annual fee escalation. Actual may vary.
      </div>
    </div>
  );
}
