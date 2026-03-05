import React, { useState, useMemo } from "react";

function Slider({ label, min, max, step, value, onChange, format }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 11, color: "#6B7280", fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#2563EB" }}>{format(value)}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#2563EB", cursor: "pointer" }}
      />
    </div>
  );
}

function fmtCr(v) {
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)} Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  return `₹${(v / 1000).toFixed(0)}K`;
}

export default function RevenueCalculator({ site }) {
  const defFee = 175; // ₹1.75L default
  const [feeL, setFeeL] = useState(defFee);
  const [y1Enroll, setY1Enroll] = useState(500);
  const [enrollGrowth, setEnrollGrowth] = useState(40);
  const [feeEsc, setFeeEsc] = useState(8);

  const rows = useMemo(() => {
    const result = [];
    let cumRevenue = 0;
    for (let y = 1; y <= 5; y++) {
      const enroll = Math.round(y1Enroll * Math.pow(1 + enrollGrowth / 100, y - 1));
      const fee = Math.round((feeL * 1000) * Math.pow(1 + feeEsc / 100, y - 1));
      const revenue = enroll * fee;
      const opCost = Math.round(revenue * 0.62);
      const ebitda = revenue - opCost;
      cumRevenue += revenue;
      result.push({ year: y, enroll, fee, revenue, opCost, ebitda, cumRevenue });
    }
    return result;
  }, [y1Enroll, feeL, enrollGrowth, feeEsc]);

  const maxRev = Math.max(...rows.map((r) => r.revenue));
  const totalRev = rows[rows.length - 1].cumRevenue;
  const avgEbitdaPct = Math.round(rows.reduce((s, r) => s + (r.ebitda / r.revenue) * 100, 0) / 5);

  return (
    <div className="revenue-calc" data-testid="revenue-calculator">
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {/* Sliders */}
        <Slider
          label="Year 1 Enrollment (students)"
          min={100} max={2000} step={50} value={y1Enroll}
          onChange={setY1Enroll} format={(v) => `${v} students`}
        />
        <Slider
          label="Annual Fee (₹ Lakhs)"
          min={100} max={250} step={5} value={feeL}
          onChange={setFeeL} format={(v) => `₹${(v / 100).toFixed(2)}L`}
        />
        <Slider
          label="Enrollment Growth / year (%)"
          min={10} max={80} step={5} value={enrollGrowth}
          onChange={setEnrollGrowth} format={(v) => `${v}%`}
        />
        <Slider
          label="Fee Escalation / year (%)"
          min={3} max={15} step={1} value={feeEsc}
          onChange={setFeeEsc} format={(v) => `${v}%`}
        />
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
        <div style={{ background: "#EFF6FF", borderRadius: 8, padding: "10px 12px" }}>
          <div style={{ fontSize: 11, color: "#6B7280" }}>5-Year Total Revenue</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#2563EB" }}>{fmtCr(totalRev)}</div>
        </div>
        <div style={{ background: "#F0FDF4", borderRadius: 8, padding: "10px 12px" }}>
          <div style={{ fontSize: 11, color: "#6B7280" }}>Avg EBITDA Margin</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#16A34A" }}>{avgEbitdaPct}%</div>
        </div>
      </div>

      {/* Bar Chart */}
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 11, color: "#9CA3AF", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".7px", marginBottom: 8 }}>
          Annual Revenue Projection
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {rows.map((r) => (
            <div key={r.year} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: "#6B7280", width: 32 }}>Y{r.year}</span>
              <div style={{ flex: 1, height: 18, background: "#F3F4F6", borderRadius: 4, overflow: "hidden" }}>
                <div style={{
                  width: `${(r.revenue / maxRev) * 100}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, #2563EB, #0891B2)`,
                  borderRadius: 4,
                  transition: "width .4s ease",
                  display: "flex", alignItems: "center",
                }}>
                  <div style={{
                    width: `${(r.ebitda / r.revenue) * 100}%`,
                    height: "100%", background: "#16A34A", borderRadius: 4,
                  }} />
                </div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#111827", width: 64, textAlign: "right" }}>
                {fmtCr(r.revenue)}
              </span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 10, height: 10, background: "linear-gradient(90deg,#2563EB,#0891B2)", borderRadius: 2 }} />
            <span style={{ fontSize: 10, color: "#6B7280" }}>Total Revenue</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 10, height: 10, background: "#16A34A", borderRadius: 2 }} />
            <span style={{ fontSize: 10, color: "#6B7280" }}>EBITDA</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={{ marginTop: 12, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
          <thead>
            <tr style={{ background: "#F8F9FA" }}>
              {["Year", "Enroll", "Fee", "Revenue", "Op.Cost", "EBITDA"].map((h) => (
                <th key={h} style={{ padding: "5px 6px", textAlign: "right", color: "#6B7280", fontWeight: 700, borderBottom: "1.5px solid #E5E7EB", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year} style={{ borderBottom: "1px solid #F3F4F6" }}>
                <td style={{ padding: "5px 6px", fontWeight: 700, color: "#374151" }}>Y{r.year}</td>
                <td style={{ padding: "5px 6px", textAlign: "right", color: "#374151" }}>{r.enroll.toLocaleString()}</td>
                <td style={{ padding: "5px 6px", textAlign: "right", color: "#374151" }}>₹{(r.fee / 100000).toFixed(2)}L</td>
                <td style={{ padding: "5px 6px", textAlign: "right", fontWeight: 700, color: "#2563EB" }}>{fmtCr(r.revenue)}</td>
                <td style={{ padding: "5px 6px", textAlign: "right", color: "#EF4444" }}>{fmtCr(r.opCost)}</td>
                <td style={{ padding: "5px 6px", textAlign: "right", fontWeight: 700, color: "#16A34A" }}>{fmtCr(r.ebitda)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: "#F0FDF4" }}>
              <td colSpan={3} style={{ padding: "6px", fontWeight: 700, color: "#374151", fontSize: 11 }}>5-Year Total</td>
              <td style={{ padding: "6px", textAlign: "right", fontWeight: 800, color: "#2563EB", fontSize: 12 }}>{fmtCr(totalRev)}</td>
              <td style={{ padding: "6px", textAlign: "right", fontWeight: 700, color: "#EF4444" }}>
                {fmtCr(rows.reduce((s, r) => s + r.opCost, 0))}
              </td>
              <td style={{ padding: "6px", textAlign: "right", fontWeight: 800, color: "#16A34A", fontSize: 12 }}>
                {fmtCr(rows.reduce((s, r) => s + r.ebitda, 0))}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div style={{ fontSize: 10, color: "#9CA3AF", marginTop: 6, lineHeight: 1.5 }}>
        * Operating costs estimated at 62% of revenue (salaries, infrastructure, admin). Actual may vary.
      </div>
    </div>
  );
}
