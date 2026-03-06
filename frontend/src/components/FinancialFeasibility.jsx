import React, { useState, useMemo } from "react";

function fmtCr(v) {
  if (Math.abs(v) >= 10000000) return `${(v / 10000000).toFixed(2)} Cr`;
  if (Math.abs(v) >= 100000) return `${(v / 100000).toFixed(1)}L`;
  if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(0)}K`;
  return `${v}`;
}

function fmtINR(v) { return `₹${fmtCr(v)}`; }

function irr(cashflows, guess = 0.1) {
  let rate = guess;
  for (let i = 0; i < 100; i++) {
    let npv = 0, dnpv = 0;
    for (let t = 0; t < cashflows.length; t++) {
      npv += cashflows[t] / Math.pow(1 + rate, t);
      dnpv -= t * cashflows[t] / Math.pow(1 + rate, t + 1);
    }
    if (Math.abs(dnpv) < 1e-10) break;
    const newRate = rate - npv / dnpv;
    if (Math.abs(newRate - rate) < 1e-8) return newRate;
    rate = newRate;
  }
  return rate;
}

function InputField({ label, value, onChange, type = "number", step, min, max, suffix, prefix, small }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <label style={{ fontSize: 10, fontWeight: 600, color: "#6B7280" }}>{label}</label>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {prefix && <span style={{ fontSize: 11, color: "#9CA3AF" }}>{prefix}</span>}
        <input
          type={type} step={step} min={min} max={max} value={value}
          onChange={(e) => onChange(type === "number" ? parseFloat(e.target.value) || 0 : e.target.value)}
          style={{
            width: "100%", padding: small ? "4px 6px" : "5px 8px",
            border: "1.5px solid #E5E7EB", borderRadius: 5, fontSize: 12,
            background: "#F9FAFB", color: "#111827", outline: "none",
          }}
        />
        {suffix && <span style={{ fontSize: 11, color: "#9CA3AF", whiteSpace: "nowrap" }}>{suffix}</span>}
      </div>
    </div>
  );
}

function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ border: "1px solid #E5E7EB", borderRadius: 8, overflow: "hidden" }}>
      <div
        onClick={() => setOpen(!open)}
        style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "8px 10px", background: "#F8F9FA", cursor: "pointer",
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: "#374151" }}>{title}</span>
        <span style={{ fontSize: 14, color: "#2563EB", fontWeight: 700 }}>{open ? "−" : "+"}</span>
      </div>
      {open && <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 10 }}>{children}</div>}
    </div>
  );
}

const DEFAULTS = {
  // School Setup
  builtUpArea: 30000,
  phase1Area: 20000,
  phase2Area: 10000,
  phase2StartYear: 4,
  totalClassrooms: 40,
  studentsPerClassroom: 30,
  // Fee Structure
  baseTuitionFee: 150000,
  feeIncrementPct: 8,
  admissionFee: 150000,
  admissionFeeIncrPct3yr: 10,
  transportFeePerStudent: 60000,
  transportFeeIncrPct: 5,
  uniformFeePerStudent: 15000,
  uniformFeeIncrPct: 5,
  otherRevenuePerStudent: 10000,
  otherRevenueIncrPct: 5,
  // Cost Structure
  rentPerSft: 35,
  rentEscalationPct: 15,
  rentEscalationYears: 3,
  interiorCostPerSft: 1500,
  hvacCostPerSft: 400,
  securityDepositMonths: 6,
  registrationCost: 5000000,
  // Personnel
  studentTeacherRatio: 15,
  avgTeacherSalary: 600000,
  principalCount: 1,
  principalSalary: 1500000,
  adminStaffCount: 10,
  avgAdminSalary: 360000,
  pfGratuityPct: 12,
  recruitTrainPct: 3,
  welfarePct: 2,
  salaryIncrementPct: 8,
  // Operating
  marketingPctY1: 8,
  marketingPctY3: 5,
  otherOperatingPct: 8,
  transportCostPct: 70,
  uniformCostPct: 60,
  otherRevCostPct: 50,
  gstOnRentPct: 18,
  costOfCapital: 15,
  // Enrollment
  year1Enrollment: 200,
  enrollmentGrowthPct: 20,
  dropoutPct: 5,
  transportPct: 40,
};

export default function FinancialFeasibility({ site, pin, nearestPrice }) {
  const [p, setP] = useState(() => {
    const defaults = { ...DEFAULTS };
    if (nearestPrice) {
      defaults.rentPerSft = nearestPrice.commercial_rent_sqft || defaults.rentPerSft;
    }
    return defaults;
  });
  const [activeTab, setActiveTab] = useState("inputs");

  const set = (k, v) => setP((prev) => ({ ...prev, [k]: v }));

  const capacity = p.totalClassrooms * p.studentsPerClassroom;
  const YEARS = 11;

  const model = useMemo(() => {
    const years = [];
    let prevEnroll = 0;

    for (let y = 1; y <= YEARS; y++) {
      const area = y >= p.phase2StartYear ? p.builtUpArea : p.phase1Area;
      const rawEnroll = Math.round(p.year1Enrollment * Math.pow(1 + p.enrollmentGrowthPct / 100, y - 1));
      const enrollment = Math.min(rawEnroll, capacity);
      const newAdmissions = y === 1 ? enrollment : Math.max(0, enrollment - Math.round(prevEnroll * (1 - p.dropoutPct / 100)));
      const transportStudents = Math.round(enrollment * p.transportPct / 100);

      // Revenue
      const tuitionFee = p.baseTuitionFee * Math.pow(1 + p.feeIncrementPct / 100, y - 1);
      const admFeeEsc = Math.floor((y - 1) / 3);
      const admissionFeeUnit = p.admissionFee * Math.pow(1 + p.admissionFeeIncrPct3yr / 100, admFeeEsc);
      const transportFeeUnit = p.transportFeePerStudent * Math.pow(1 + p.transportFeeIncrPct / 100, y - 1);
      const uniformFeeUnit = p.uniformFeePerStudent * Math.pow(1 + p.uniformFeeIncrPct / 100, y - 1);
      const otherRevUnit = p.otherRevenuePerStudent * Math.pow(1 + p.otherRevenueIncrPct / 100, y - 1);

      const tuitionRevenue = Math.round(enrollment * tuitionFee);
      const admissionRevenue = Math.round(newAdmissions * admissionFeeUnit);
      const transportRevenue = Math.round(transportStudents * transportFeeUnit);
      const uniformRevenue = Math.round(enrollment * uniformFeeUnit);
      const otherRevenue = Math.round(enrollment * otherRevUnit);
      const totalRevenue = tuitionRevenue + admissionRevenue + transportRevenue + uniformRevenue + otherRevenue;

      // Costs
      const rentEscCount = Math.floor((y - 1) / p.rentEscalationYears);
      const currentRent = p.rentPerSft * Math.pow(1 + p.rentEscalationPct / 100, rentEscCount);
      const annualRent = Math.round(area * currentRent * 12);
      const gstOnRent = Math.round(annualRent * p.gstOnRentPct / 100);

      const salaryEscCount = Math.max(0, y - 2);
      const salaryMult = Math.pow(1 + p.salaryIncrementPct / 100, salaryEscCount);
      const teacherCount = Math.ceil(enrollment / p.studentTeacherRatio);
      const teacherCost = Math.round(teacherCount * p.avgTeacherSalary * salaryMult);
      const principalCost = Math.round(p.principalCount * p.principalSalary * salaryMult);
      const adminCost = Math.round(p.adminStaffCount * p.avgAdminSalary * salaryMult);
      const baseSalary = teacherCost + principalCost + adminCost;
      const pfGratuity = Math.round(baseSalary * p.pfGratuityPct / 100);
      const recruitTrain = Math.round(baseSalary * p.recruitTrainPct / 100);
      const welfare = Math.round(baseSalary * p.welfarePct / 100);
      const personnelCost = baseSalary + pfGratuity + recruitTrain + welfare;

      const marketingPct = y <= 2 ? p.marketingPctY1 : p.marketingPctY3;
      const marketingCost = Math.round(totalRevenue * marketingPct / 100);
      const otherOpCost = Math.round(tuitionRevenue * p.otherOperatingPct / 100);
      const transportCost = Math.round(transportRevenue * p.transportCostPct / 100);
      const uniformCost = Math.round(uniformRevenue * p.uniformCostPct / 100);
      const otherRevCost = Math.round(otherRevenue * p.otherRevCostPct / 100);

      const totalCosts = annualRent + gstOnRent + personnelCost + marketingCost + otherOpCost + transportCost + uniformCost + otherRevCost;
      const ebitda = totalRevenue - totalCosts;
      const ebitdaMargin = totalRevenue > 0 ? (ebitda / totalRevenue * 100) : 0;

      prevEnroll = enrollment;

      years.push({
        year: y, enrollment, newAdmissions, transportStudents, capacity,
        capacityUtil: Math.round(enrollment / capacity * 100),
        tuitionRevenue, admissionRevenue, transportRevenue, uniformRevenue, otherRevenue, totalRevenue,
        annualRent, gstOnRent, personnelCost, marketingCost, otherOpCost, transportCost, uniformCost, otherRevCost, totalCosts,
        ebitda, ebitdaMargin,
        teacherCount, baseSalary,
      });
    }

    // Cash flows
    const capexPhase1 = Math.round(p.phase1Area * (p.interiorCostPerSft + p.hvacCostPerSft));
    const securityDeposit = Math.round(p.phase1Area * p.rentPerSft * p.securityDepositMonths);
    const year0 = -(capexPhase1 + securityDeposit + p.registrationCost);

    const capexPhase2 = Math.round(p.phase2Area * (p.interiorCostPerSft + p.hvacCostPerSft));

    const cashflows = [year0];
    let cumCF = year0;
    let paybackYear = null;
    const dcfs = [year0];
    let cumDCF = year0;
    let discPaybackYear = null;

    for (let i = 0; i < years.length; i++) {
      let cf = years[i].ebitda;
      if (i + 1 === p.phase2StartYear) cf -= capexPhase2;
      cashflows.push(cf);
      cumCF += cf;
      if (paybackYear === null && cumCF > 0) paybackYear = i + 1;

      const dcf = cf / Math.pow(1 + p.costOfCapital / 100, i + 1);
      dcfs.push(dcf);
      cumDCF += dcf;
      if (discPaybackYear === null && cumDCF > 0) discPaybackYear = i + 1;
    }

    const npv = dcfs.reduce((a, b) => a + b, 0);
    let irrVal = null;
    try { irrVal = irr(cashflows); } catch { irrVal = null; }

    return {
      years,
      cashflows: { year0, capexPhase1, capexPhase2, securityDeposit, flows: cashflows },
      metrics: {
        npv, irr: irrVal, paybackYear, discPaybackYear,
        totalInvestment: Math.abs(year0) + capexPhase2,
      },
    };
  }, [p, capacity]);

  const tabStyle = (t) => ({
    padding: "6px 12px", border: "none", borderRadius: 6, fontSize: 11, fontWeight: 700,
    cursor: "pointer", transition: "all .15s",
    background: activeTab === t ? "#2563EB" : "transparent",
    color: activeTab === t ? "#fff" : "#6B7280",
  });

  const cellStyle = { padding: "4px 6px", textAlign: "right", fontSize: 10, color: "#374151", borderBottom: "1px solid #F3F4F6", whiteSpace: "nowrap" };
  const headCell = { ...cellStyle, fontWeight: 700, color: "#6B7280", background: "#F8F9FA", borderBottom: "1.5px solid #E5E7EB", position: "sticky", top: 0 };
  const labelCell = { ...cellStyle, textAlign: "left", fontWeight: 600, color: "#374151", position: "sticky", left: 0, background: "#fff", zIndex: 1, minWidth: 130 };
  const subtotalCell = { ...cellStyle, fontWeight: 800, color: "#111827", background: "#F0FDF4" };
  const negCell = { ...cellStyle, color: "#EF4444", fontWeight: 600 };

  return (
    <div data-testid="financial-feasibility" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, background: "#F3F4F6", padding: 3, borderRadius: 8 }}>
        <button style={tabStyle("inputs")} onClick={() => setActiveTab("inputs")} data-testid="fin-tab-inputs">Inputs</button>
        <button style={tabStyle("pnl")} onClick={() => setActiveTab("pnl")} data-testid="fin-tab-pnl">P&L</button>
        <button style={tabStyle("cashflow")} onClick={() => setActiveTab("cashflow")} data-testid="fin-tab-cashflow">Cash Flows</button>
        <button style={tabStyle("metrics")} onClick={() => setActiveTab("metrics")} data-testid="fin-tab-metrics">Metrics</button>
      </div>

      {/* ── INPUTS TAB ──────────────────────────────────────────── */}
      {activeTab === "inputs" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Section title="School Setup" defaultOpen={true}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <InputField label="Built-up Area" value={p.builtUpArea} onChange={(v) => set("builtUpArea", v)} suffix="sft" />
              <InputField label="Phase 1 Area" value={p.phase1Area} onChange={(v) => set("phase1Area", v)} suffix="sft" />
              <InputField label="Phase 2 Area" value={p.phase2Area} onChange={(v) => set("phase2Area", v)} suffix="sft" />
              <InputField label="Phase 2 Start Year" value={p.phase2StartYear} onChange={(v) => set("phase2StartYear", v)} min={2} max={11} />
              <InputField label="Total Classrooms" value={p.totalClassrooms} onChange={(v) => set("totalClassrooms", v)} />
              <InputField label="Students/Classroom" value={p.studentsPerClassroom} onChange={(v) => set("studentsPerClassroom", v)} />
            </div>
            <div style={{ fontSize: 10, color: "#2563EB", fontWeight: 600 }}>Capacity: {capacity} students</div>
          </Section>

          <Section title="Fee Structure">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <InputField label="Base Tuition Fee" value={p.baseTuitionFee} onChange={(v) => set("baseTuitionFee", v)} prefix="₹" />
              <InputField label="Fee Increment/yr" value={p.feeIncrementPct} onChange={(v) => set("feeIncrementPct", v)} suffix="%" step={0.5} />
              <InputField label="Admission Fee" value={p.admissionFee} onChange={(v) => set("admissionFee", v)} prefix="₹" />
              <InputField label="Adm Fee Incr (3yr)" value={p.admissionFeeIncrPct3yr} onChange={(v) => set("admissionFeeIncrPct3yr", v)} suffix="%" />
              <InputField label="Transport Fee/Student" value={p.transportFeePerStudent} onChange={(v) => set("transportFeePerStudent", v)} prefix="₹" />
              <InputField label="Transport Incr/yr" value={p.transportFeeIncrPct} onChange={(v) => set("transportFeeIncrPct", v)} suffix="%" />
              <InputField label="Uniform Fee/Student" value={p.uniformFeePerStudent} onChange={(v) => set("uniformFeePerStudent", v)} prefix="₹" />
              <InputField label="Other Revenue/Student" value={p.otherRevenuePerStudent} onChange={(v) => set("otherRevenuePerStudent", v)} prefix="₹" />
            </div>
          </Section>

          <Section title="Cost Structure">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <InputField label="Rent (INR/sft/month)" value={p.rentPerSft} onChange={(v) => set("rentPerSft", v)} prefix="₹" />
              <InputField label="Rent Escalation" value={p.rentEscalationPct} onChange={(v) => set("rentEscalationPct", v)} suffix="% / 3yr" />
              <InputField label="Interior Cost/sft" value={p.interiorCostPerSft} onChange={(v) => set("interiorCostPerSft", v)} prefix="₹" />
              <InputField label="HVAC Cost/sft" value={p.hvacCostPerSft} onChange={(v) => set("hvacCostPerSft", v)} prefix="₹" />
              <InputField label="Security Deposit" value={p.securityDepositMonths} onChange={(v) => set("securityDepositMonths", v)} suffix="months" />
              <InputField label="Registration Cost" value={p.registrationCost} onChange={(v) => set("registrationCost", v)} prefix="₹" />
            </div>
          </Section>

          <Section title="Personnel">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <InputField label="Student:Teacher Ratio" value={p.studentTeacherRatio} onChange={(v) => set("studentTeacherRatio", v)} suffix=":1" />
              <InputField label="Avg Teacher Salary/yr" value={p.avgTeacherSalary} onChange={(v) => set("avgTeacherSalary", v)} prefix="₹" />
              <InputField label="Principals" value={p.principalCount} onChange={(v) => set("principalCount", v)} />
              <InputField label="Principal Salary/yr" value={p.principalSalary} onChange={(v) => set("principalSalary", v)} prefix="₹" />
              <InputField label="Admin Staff Count" value={p.adminStaffCount} onChange={(v) => set("adminStaffCount", v)} />
              <InputField label="Admin Salary/yr" value={p.avgAdminSalary} onChange={(v) => set("avgAdminSalary", v)} prefix="₹" />
              <InputField label="PF & Gratuity" value={p.pfGratuityPct} onChange={(v) => set("pfGratuityPct", v)} suffix="%" />
              <InputField label="Salary Increment/yr" value={p.salaryIncrementPct} onChange={(v) => set("salaryIncrementPct", v)} suffix="%" />
            </div>
          </Section>

          <Section title="Operating & Enrollment">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <InputField label="Year 1 Enrollment" value={p.year1Enrollment} onChange={(v) => set("year1Enrollment", v)} />
              <InputField label="Enrollment Growth/yr" value={p.enrollmentGrowthPct} onChange={(v) => set("enrollmentGrowthPct", v)} suffix="%" />
              <InputField label="Dropout Rate" value={p.dropoutPct} onChange={(v) => set("dropoutPct", v)} suffix="%" />
              <InputField label="Transport Opt-in" value={p.transportPct} onChange={(v) => set("transportPct", v)} suffix="%" />
              <InputField label="Marketing (Yr 1-2)" value={p.marketingPctY1} onChange={(v) => set("marketingPctY1", v)} suffix="%" />
              <InputField label="Marketing (Yr 3+)" value={p.marketingPctY3} onChange={(v) => set("marketingPctY3", v)} suffix="%" />
              <InputField label="Other Operating" value={p.otherOperatingPct} onChange={(v) => set("otherOperatingPct", v)} suffix="% of tuition" />
              <InputField label="Cost of Capital" value={p.costOfCapital} onChange={(v) => set("costOfCapital", v)} suffix="%" />
            </div>
          </Section>
        </div>
      )}

      {/* ── P&L TAB ─────────────────────────────────────────────── */}
      {activeTab === "pnl" && (
        <div style={{ overflowX: "auto", maxHeight: 420 }}>
          <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 700 }}>
            <thead>
              <tr>
                <th style={{ ...headCell, textAlign: "left", minWidth: 130 }}>P&L Line Item</th>
                {model.years.map((yr) => (
                  <th key={yr.year} style={headCell}>Y{yr.year}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr><td style={{ ...labelCell, color: "#9CA3AF", fontSize: 9 }}>ENROLLMENT</td>{model.years.map((yr) => <td key={yr.year} style={cellStyle}>{yr.enrollment.toLocaleString()}</td>)}</tr>
              <tr><td style={{ ...labelCell, color: "#9CA3AF", fontSize: 9 }}>Capacity Util.</td>{model.years.map((yr) => <td key={yr.year} style={cellStyle}>{yr.capacityUtil}%</td>)}</tr>
              <tr><td style={{ ...labelCell, color: "#2563EB" }}>REVENUE</td><td colSpan={YEARS} style={{ ...cellStyle, background: "#EFF6FF" }}></td></tr>
              <tr><td style={labelCell}>Tuition Fees</td>{model.years.map((yr) => <td key={yr.year} style={cellStyle}>{fmtINR(yr.tuitionRevenue)}</td>)}</tr>
              <tr><td style={labelCell}>Admission Fees</td>{model.years.map((yr) => <td key={yr.year} style={cellStyle}>{fmtINR(yr.admissionRevenue)}</td>)}</tr>
              <tr><td style={labelCell}>Transport Revenue</td>{model.years.map((yr) => <td key={yr.year} style={cellStyle}>{fmtINR(yr.transportRevenue)}</td>)}</tr>
              <tr><td style={labelCell}>Uniform Revenue</td>{model.years.map((yr) => <td key={yr.year} style={cellStyle}>{fmtINR(yr.uniformRevenue)}</td>)}</tr>
              <tr><td style={labelCell}>Other Revenue</td>{model.years.map((yr) => <td key={yr.year} style={cellStyle}>{fmtINR(yr.otherRevenue)}</td>)}</tr>
              <tr style={{ background: "#F0FDF4" }}><td style={{ ...labelCell, fontWeight: 800, background: "#F0FDF4" }}>Total Revenue</td>{model.years.map((yr) => <td key={yr.year} style={subtotalCell}>{fmtINR(yr.totalRevenue)}</td>)}</tr>

              <tr><td style={{ ...labelCell, color: "#EF4444" }}>COSTS</td><td colSpan={YEARS} style={{ ...cellStyle, background: "#FEF2F2" }}></td></tr>
              <tr><td style={labelCell}>Rent</td>{model.years.map((yr) => <td key={yr.year} style={negCell}>{fmtINR(yr.annualRent)}</td>)}</tr>
              <tr><td style={labelCell}>GST on Rent</td>{model.years.map((yr) => <td key={yr.year} style={negCell}>{fmtINR(yr.gstOnRent)}</td>)}</tr>
              <tr><td style={labelCell}>Personnel</td>{model.years.map((yr) => <td key={yr.year} style={negCell}>{fmtINR(yr.personnelCost)}</td>)}</tr>
              <tr><td style={labelCell}>Marketing</td>{model.years.map((yr) => <td key={yr.year} style={negCell}>{fmtINR(yr.marketingCost)}</td>)}</tr>
              <tr><td style={labelCell}>Other Operating</td>{model.years.map((yr) => <td key={yr.year} style={negCell}>{fmtINR(yr.otherOpCost)}</td>)}</tr>
              <tr><td style={labelCell}>Transport Cost</td>{model.years.map((yr) => <td key={yr.year} style={negCell}>{fmtINR(yr.transportCost)}</td>)}</tr>
              <tr><td style={labelCell}>Uniform Cost</td>{model.years.map((yr) => <td key={yr.year} style={negCell}>{fmtINR(yr.uniformCost)}</td>)}</tr>
              <tr style={{ background: "#FEF2F2" }}><td style={{ ...labelCell, fontWeight: 800, background: "#FEF2F2" }}>Total Costs</td>{model.years.map((yr) => <td key={yr.year} style={{ ...subtotalCell, background: "#FEF2F2", color: "#EF4444" }}>{fmtINR(yr.totalCosts)}</td>)}</tr>

              <tr style={{ background: "#EFF6FF" }}>
                <td style={{ ...labelCell, fontWeight: 800, background: "#EFF6FF", color: "#2563EB" }}>EBITDA</td>
                {model.years.map((yr) => (
                  <td key={yr.year} style={{ ...subtotalCell, background: "#EFF6FF", color: yr.ebitda >= 0 ? "#2563EB" : "#EF4444", fontWeight: 800 }}>
                    {fmtINR(yr.ebitda)}
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ ...labelCell, color: "#9CA3AF", fontSize: 9 }}>EBITDA Margin</td>
                {model.years.map((yr) => (
                  <td key={yr.year} style={{ ...cellStyle, color: yr.ebitdaMargin >= 0 ? "#16A34A" : "#EF4444", fontWeight: 700 }}>
                    {yr.ebitdaMargin.toFixed(1)}%
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* ── CASH FLOW TAB ───────────────────────────────────────── */}
      {activeTab === "cashflow" && (
        <div style={{ overflowX: "auto", maxHeight: 420 }}>
          <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 700 }}>
            <thead>
              <tr>
                <th style={{ ...headCell, textAlign: "left", minWidth: 130 }}>Cash Flow</th>
                <th style={headCell}>Y0</th>
                {model.years.map((yr) => <th key={yr.year} style={headCell}>Y{yr.year}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={labelCell}>Initial Investment</td>
                <td style={negCell}>{fmtINR(model.cashflows.year0)}</td>
                {model.years.map((yr) => {
                  const extra = yr.year === p.phase2StartYear ? -model.cashflows.capexPhase2 : 0;
                  return <td key={yr.year} style={extra ? negCell : cellStyle}>{extra ? fmtINR(extra) : "–"}</td>;
                })}
              </tr>
              <tr>
                <td style={labelCell}>Operating Cash Flow</td>
                <td style={cellStyle}>–</td>
                {model.years.map((yr) => (
                  <td key={yr.year} style={{ ...cellStyle, color: yr.ebitda >= 0 ? "#16A34A" : "#EF4444", fontWeight: 600 }}>{fmtINR(yr.ebitda)}</td>
                ))}
              </tr>
              <tr style={{ background: "#EFF6FF" }}>
                <td style={{ ...labelCell, fontWeight: 800, background: "#EFF6FF" }}>Net Cash Flow</td>
                <td style={{ ...subtotalCell, background: "#EFF6FF", color: "#EF4444" }}>{fmtINR(model.cashflows.year0)}</td>
                {model.years.map((yr, i) => {
                  const cf = model.cashflows.flows[i + 1];
                  return <td key={yr.year} style={{ ...subtotalCell, background: "#EFF6FF", color: cf >= 0 ? "#2563EB" : "#EF4444" }}>{fmtINR(cf)}</td>;
                })}
              </tr>
              <tr>
                <td style={labelCell}>Cumulative CF</td>
                <td style={cellStyle}>{fmtINR(model.cashflows.year0)}</td>
                {(() => {
                  let cum = model.cashflows.year0;
                  return model.years.map((yr, i) => {
                    cum += model.cashflows.flows[i + 1];
                    return <td key={yr.year} style={{ ...cellStyle, color: cum >= 0 ? "#16A34A" : "#9CA3AF", fontWeight: cum >= 0 ? 700 : 400 }}>{fmtINR(cum)}</td>;
                  });
                })()}
              </tr>
            </tbody>
          </table>

          {/* Investment Breakdown */}
          <div style={{ marginTop: 12, padding: 10, background: "#F8F9FA", borderRadius: 8, fontSize: 11 }}>
            <div style={{ fontWeight: 700, color: "#374151", marginBottom: 6 }}>Year 0 Investment Breakdown</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, color: "#6B7280" }}>
              <span>Interiors (Phase 1)</span><span style={{ textAlign: "right" }}>{fmtINR(model.cashflows.capexPhase1 - p.phase1Area * p.hvacCostPerSft)}</span>
              <span>HVAC (Phase 1)</span><span style={{ textAlign: "right" }}>{fmtINR(p.phase1Area * p.hvacCostPerSft)}</span>
              <span>Security Deposit</span><span style={{ textAlign: "right" }}>{fmtINR(model.cashflows.securityDeposit)}</span>
              <span>Registration</span><span style={{ textAlign: "right" }}>{fmtINR(p.registrationCost)}</span>
              <span style={{ fontWeight: 700, color: "#111827" }}>Total</span>
              <span style={{ textAlign: "right", fontWeight: 700, color: "#111827" }}>{fmtINR(Math.abs(model.cashflows.year0))}</span>
            </div>
            {p.phase2Area > 0 && (
              <div style={{ marginTop: 6, color: "#6B7280" }}>
                Phase 2 Capex (Year {p.phase2StartYear}): {fmtINR(model.cashflows.capexPhase2)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── METRICS TAB ─────────────────────────────────────────── */}
      {activeTab === "metrics" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Key Metrics Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div style={{ background: "#EFF6FF", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 10, color: "#6B7280", fontWeight: 600 }}>NPV</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: model.metrics.npv >= 0 ? "#2563EB" : "#EF4444" }}>
                {fmtINR(model.metrics.npv)}
              </div>
              <div style={{ fontSize: 9, color: "#9CA3AF" }}>at {p.costOfCapital}% discount</div>
            </div>
            <div style={{ background: model.metrics.irr && model.metrics.irr > 0 ? "#F0FDF4" : "#FEF2F2", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 10, color: "#6B7280", fontWeight: 600 }}>IRR</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: model.metrics.irr && model.metrics.irr > 0 ? "#16A34A" : "#EF4444" }}>
                {model.metrics.irr ? `${(model.metrics.irr * 100).toFixed(1)}%` : "N/A"}
              </div>
              <div style={{ fontSize: 9, color: "#9CA3AF" }}>Internal Rate of Return</div>
            </div>
            <div style={{ background: "#FFF7ED", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 10, color: "#6B7280", fontWeight: 600 }}>Payback Period</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#F97316" }}>
                {model.metrics.paybackYear ? `${model.metrics.paybackYear} yrs` : ">11 yrs"}
              </div>
              <div style={{ fontSize: 9, color: "#9CA3AF" }}>Simple payback</div>
            </div>
            <div style={{ background: "#F5F3FF", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 10, color: "#6B7280", fontWeight: 600 }}>Discounted Payback</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#7C3AED" }}>
                {model.metrics.discPaybackYear ? `${model.metrics.discPaybackYear} yrs` : ">11 yrs"}
              </div>
              <div style={{ fontSize: 9, color: "#9CA3AF" }}>at {p.costOfCapital}% discount</div>
            </div>
          </div>

          {/* Total Investment */}
          <div style={{ background: "#F8F9FA", borderRadius: 8, padding: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>Total Investment</span>
              <span style={{ fontSize: 14, fontWeight: 800, color: "#111827" }}>{fmtINR(model.metrics.totalInvestment)}</span>
            </div>
          </div>

          {/* EBITDA Progression Bar Chart */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 8 }}>
              EBITDA Progression (11 Years)
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 120 }}>
              {model.years.map((yr) => {
                const maxAbs = Math.max(...model.years.map((y) => Math.abs(y.ebitda)));
                const pct = maxAbs > 0 ? Math.abs(yr.ebitda) / maxAbs * 100 : 0;
                const isNeg = yr.ebitda < 0;
                return (
                  <div key={yr.year} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                    <span style={{ fontSize: 8, fontWeight: 600, color: isNeg ? "#EF4444" : "#16A34A", marginBottom: 2 }}>
                      {fmtCr(yr.ebitda)}
                    </span>
                    <div style={{
                      width: "100%", maxWidth: 24,
                      height: `${Math.max(pct, 4)}%`,
                      background: isNeg ? "#FCA5A5" : "linear-gradient(180deg, #34D399, #16A34A)",
                      borderRadius: "3px 3px 0 0",
                    }} />
                    <span style={{ fontSize: 8, color: "#6B7280", marginTop: 2 }}>Y{yr.year}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feasibility Assessment */}
          <div style={{
            padding: 10, borderRadius: 8, fontSize: 11,
            background: model.metrics.npv > 0 && model.metrics.irr > p.costOfCapital / 100 ? "#F0FDF4" : "#FEF2F2",
            border: `1.5px solid ${model.metrics.npv > 0 ? "#BBF7D0" : "#FECACA"}`,
          }}>
            <div style={{ fontWeight: 700, marginBottom: 4, color: model.metrics.npv > 0 ? "#16A34A" : "#EF4444" }}>
              {model.metrics.npv > 0 && model.metrics.irr > p.costOfCapital / 100
                ? "FINANCIALLY VIABLE"
                : "NEEDS REVIEW — NPV or IRR below threshold"}
            </div>
            <div style={{ color: "#6B7280", lineHeight: 1.5 }}>
              {model.metrics.npv > 0
                ? `Positive NPV of ${fmtINR(model.metrics.npv)} with IRR of ${model.metrics.irr ? (model.metrics.irr * 100).toFixed(1) : "N/A"}% indicates the project generates returns above the ${p.costOfCapital}% cost of capital.`
                : `NPV is negative (${fmtINR(model.metrics.npv)}). Consider adjusting fees, enrollment targets, or cost structure.`}
              {model.metrics.paybackYear && ` Simple payback in ${model.metrics.paybackYear} years.`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
