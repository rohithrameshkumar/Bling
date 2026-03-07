import React, { useState, useEffect } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

const PROJECT_STATUS_OPTIONS = [
  "Ongoing-Leads-WIP",
  "LOI Stage",
  "ATL Signing Stage",
  "Advance Leads",
  "Hold",
  "Broker to revert",
  "Rejected Leads",
];

const MODEL_OPTIONS = ["BTS", "Land Lease", "Sale", "Brownfield", "Sub Lease", "Auction", "SOS BTS"];

const PRIORITY_OPTIONS = ["High", "Medium", "Low"];

const DEFAULT_SITE = {
  location: "",
  area: "",
  broker: "",
  land_area_acres: "",
  model: "BTS",
  target_year_opening: "",
  google_location: "",
  current_status: "",
  comments: "",
  project_status: "Ongoing-Leads-WIP",
  priority: "Medium",
  lat: "",
  lng: "",
  // Financial inputs
  rent_per_sqft: "",
  rent_escalation_pct: 15,
  security_deposit_months: 6,
  total_bua_sqft: "",
  phase1_bua_sqft: "",
  phase2_bua_sqft: "",
  interior_cost_per_sqft: 1250,
  hvac_cost_per_sqft: 375,
  registration_cost_inr: 10000000,
  // Revenue assumptions
  base_tuition_fee: 120000,
  fee_increment_yoy_pct: 8,
  admission_fee: 50000,
  target_enrollment_year1: 300,
  student_teacher_ratio: 20,
  // Cost assumptions
  avg_teacher_salary: 600000,
  principal_salary: 1200000,
  admin_staff_count: 8,
  admin_salary: 360000,
};

export default function AddSitePanel({ onClose, onSiteAdded, editingSite }) {
  const [site, setSite] = useState(DEFAULT_SITE);
  const [originalSite, setOriginalSite] = useState(null);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState("basic");
  const [feasibility, setFeasibility] = useState(null);
  const [calculating, setCalculating] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (editingSite) {
      const siteData = { ...DEFAULT_SITE, ...editingSite };
      setSite(siteData);
      setOriginalSite(siteData);
      setHasChanges(false);
    } else {
      setOriginalSite(DEFAULT_SITE);
      setHasChanges(false);
    }
  }, [editingSite]);

  const handleChange = (field, value) => {
    setSite((prev) => {
      const newSite = { ...prev, [field]: value };
      // Check if any field differs from original
      const changed = Object.keys(newSite).some(
        (key) => String(newSite[key] || "") !== String((originalSite || DEFAULT_SITE)[key] || "")
      );
      setHasChanges(changed);
      return newSite;
    });
  };

  const handleSubmit = async () => {
    if (!site.location || !site.lat || !site.lng) {
      alert("Location and coordinates are required");
      return;
    }
    setSaving(true);
    try {
      // Convert empty strings to null for numeric fields
      const payload = { ...site };
      const numericFields = [
        "land_area_acres", "rent_per_sqft", "rent_escalation_pct", "security_deposit_months",
        "total_bua_sqft", "phase1_bua_sqft", "phase2_bua_sqft", "interior_cost_per_sqft",
        "hvac_cost_per_sqft", "registration_cost_inr", "base_tuition_fee", "fee_increment_yoy_pct",
        "admission_fee", "target_enrollment_year1", "student_teacher_ratio", "avg_teacher_salary",
        "principal_salary", "admin_staff_count", "admin_salary",
      ];
      numericFields.forEach((f) => {
        if (payload[f] === "" || payload[f] === undefined) payload[f] = null;
        else payload[f] = Number(payload[f]);
      });
      payload.lat = Number(payload.lat);
      payload.lng = Number(payload.lng);

      if (editingSite?.id) {
        await axios.put(`${API}/api/potential-sites/${editingSite.id}`, payload);
      } else {
        await axios.post(`${API}/api/potential-sites`, payload);
      }
      onSiteAdded && onSiteAdded();
      onClose();
    } catch (e) {
      console.error("Failed to save site", e);
      alert("Failed to save site: " + (e.response?.data?.detail || e.message));
    }
    setSaving(false);
  };

  const calculateFeasibility = async () => {
    if (!site.total_bua_sqft || !site.rent_per_sqft) {
      alert("Please fill in BUA and Rent details first");
      return;
    }
    setCalculating(true);
    try {
      const payload = { ...site };
      const numericFields = [
        "land_area_acres", "rent_per_sqft", "rent_escalation_pct", "security_deposit_months",
        "total_bua_sqft", "phase1_bua_sqft", "phase2_bua_sqft", "interior_cost_per_sqft",
        "hvac_cost_per_sqft", "registration_cost_inr", "base_tuition_fee", "fee_increment_yoy_pct",
        "admission_fee", "target_enrollment_year1", "student_teacher_ratio", "avg_teacher_salary",
        "principal_salary", "admin_staff_count", "admin_salary",
      ];
      numericFields.forEach((f) => {
        if (payload[f] === "" || payload[f] === undefined) payload[f] = null;
        else payload[f] = Number(payload[f]);
      });
      payload.lat = Number(payload.lat) || 0;
      payload.lng = Number(payload.lng) || 0;
      const r = await axios.post(`${API}/api/potential-sites/calculate-feasibility`, payload);
      setFeasibility(r.data);
    } catch (e) {
      console.error("Feasibility calculation failed", e);
      alert("Calculation failed: " + (e.response?.data?.detail || e.message));
    }
    setCalculating(false);
  };

  const extractCoordsFromGoogle = () => {
    // Try to extract coordinates from Google Maps URL
    const url = site.google_location;
    if (!url) return;
    
    // Pattern: @lat,lng or place/lat,lng
    const match = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
    if (match) {
      handleChange("lat", match[1]);
      handleChange("lng", match[2]);
    }
  };

  const sections = [
    { key: "basic", label: "Basic Info" },
    { key: "land", label: "Land & Property" },
    { key: "financial", label: "Financial Inputs" },
    { key: "revenue", label: "Revenue Assumptions" },
    { key: "cost", label: "Cost Assumptions" },
  ];

  return (
    <div className="add-site-panel" data-testid="add-site-panel">
      <div className="add-site-header">
        <div>
          <h2>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            {editingSite ? "Edit Potential Site" : "Add New Potential Site"}
          </h2>
          <p>Enter site details for feasibility analysis</p>
        </div>
        <button className="add-site-close" onClick={onClose} data-testid="add-site-close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Section Tabs */}
      <div className="add-site-tabs">
        {sections.map((s) => (
          <button
            key={s.key}
            className={`add-site-tab ${activeSection === s.key ? "active" : ""}`}
            onClick={() => setActiveSection(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="add-site-body">
        {/* Basic Info Section */}
        {activeSection === "basic" && (
          <div className="add-site-section">
            <div className="form-row">
              <div className="form-group">
                <label>Location Name *</label>
                <input
                  type="text"
                  value={site.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  placeholder="e.g., Padur, OMR"
                  data-testid="site-location"
                />
              </div>
              <div className="form-group">
                <label>Area/Neighborhood</label>
                <input
                  type="text"
                  value={site.area}
                  onChange={(e) => handleChange("area", e.target.value)}
                  placeholder="e.g., South Chennai"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Broker/Source</label>
                <input
                  type="text"
                  value={site.broker}
                  onChange={(e) => handleChange("broker", e.target.value)}
                  placeholder="e.g., CBRE, Direct"
                />
              </div>
              <div className="form-group">
                <label>Model</label>
                <select value={site.model} onChange={(e) => handleChange("model", e.target.value)}>
                  {MODEL_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Project Status</label>
                <select value={site.project_status} onChange={(e) => handleChange("project_status", e.target.value)}>
                  {PROJECT_STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select value={site.priority} onChange={(e) => handleChange("priority", e.target.value)}>
                  {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Target Year - Opening</label>
                <input
                  type="text"
                  value={site.target_year_opening}
                  onChange={(e) => handleChange("target_year_opening", e.target.value)}
                  placeholder="e.g., 2027"
                />
              </div>
              <div className="form-group">
                <label>Current Status/Notes</label>
                <input
                  type="text"
                  value={site.current_status}
                  onChange={(e) => handleChange("current_status", e.target.value)}
                  placeholder="e.g., Site visit done"
                />
              </div>
            </div>

            <div className="form-group form-group-full">
              <label>Google Maps Link</label>
              <div className="input-with-button">
                <input
                  type="text"
                  value={site.google_location}
                  onChange={(e) => handleChange("google_location", e.target.value)}
                  placeholder="https://maps.app.goo.gl/..."
                />
                <button type="button" onClick={extractCoordsFromGoogle} className="btn-extract">
                  Extract Coords
                </button>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Latitude *</label>
                <input
                  type="number"
                  step="0.0001"
                  value={site.lat}
                  onChange={(e) => handleChange("lat", e.target.value)}
                  placeholder="e.g., 12.9234"
                  data-testid="site-lat"
                />
              </div>
              <div className="form-group">
                <label>Longitude *</label>
                <input
                  type="number"
                  step="0.0001"
                  value={site.lng}
                  onChange={(e) => handleChange("lng", e.target.value)}
                  placeholder="e.g., 80.1234"
                  data-testid="site-lng"
                />
              </div>
            </div>

            <div className="form-group form-group-full">
              <label>Comments</label>
              <textarea
                value={site.comments}
                onChange={(e) => handleChange("comments", e.target.value)}
                placeholder="Additional notes about the site..."
                rows={3}
              />
            </div>
          </div>
        )}

        {/* Land & Property Section */}
        {activeSection === "land" && (
          <div className="add-site-section">
            <div className="form-row">
              <div className="form-group">
                <label>Land Area (Acres)</label>
                <input
                  type="number"
                  step="0.1"
                  value={site.land_area_acres}
                  onChange={(e) => handleChange("land_area_acres", e.target.value)}
                  placeholder="e.g., 3.5"
                />
              </div>
              <div className="form-group">
                <label>Total BUA (sqft)</label>
                <input
                  type="number"
                  value={site.total_bua_sqft}
                  onChange={(e) => handleChange("total_bua_sqft", e.target.value)}
                  placeholder="e.g., 80000"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phase 1 BUA (sqft)</label>
                <input
                  type="number"
                  value={site.phase1_bua_sqft}
                  onChange={(e) => handleChange("phase1_bua_sqft", e.target.value)}
                  placeholder="e.g., 50000"
                />
              </div>
              <div className="form-group">
                <label>Phase 2 BUA (sqft)</label>
                <input
                  type="number"
                  value={site.phase2_bua_sqft}
                  onChange={(e) => handleChange("phase2_bua_sqft", e.target.value)}
                  placeholder="e.g., 30000"
                />
              </div>
            </div>
          </div>
        )}

        {/* Financial Inputs Section */}
        {activeSection === "financial" && (
          <div className="add-site-section">
            <h4>Rent & Lease</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Rent (INR/sqft/month)</label>
                <input
                  type="number"
                  value={site.rent_per_sqft}
                  onChange={(e) => handleChange("rent_per_sqft", e.target.value)}
                  placeholder="e.g., 45"
                />
              </div>
              <div className="form-group">
                <label>Rent Escalation % (every 3 yrs)</label>
                <input
                  type="number"
                  value={site.rent_escalation_pct}
                  onChange={(e) => handleChange("rent_escalation_pct", e.target.value)}
                  placeholder="e.g., 15"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Security Deposit (months)</label>
                <input
                  type="number"
                  value={site.security_deposit_months}
                  onChange={(e) => handleChange("security_deposit_months", e.target.value)}
                  placeholder="e.g., 6"
                />
              </div>
              <div className="form-group">
                <label>Registration Cost (INR)</label>
                <input
                  type="number"
                  value={site.registration_cost_inr}
                  onChange={(e) => handleChange("registration_cost_inr", e.target.value)}
                  placeholder="e.g., 10000000"
                />
              </div>
            </div>

            <h4>Setup Costs</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Interior Cost (INR/sqft)</label>
                <input
                  type="number"
                  value={site.interior_cost_per_sqft}
                  onChange={(e) => handleChange("interior_cost_per_sqft", e.target.value)}
                  placeholder="e.g., 1250"
                />
              </div>
              <div className="form-group">
                <label>HVAC Cost (INR/sqft)</label>
                <input
                  type="number"
                  value={site.hvac_cost_per_sqft}
                  onChange={(e) => handleChange("hvac_cost_per_sqft", e.target.value)}
                  placeholder="e.g., 375"
                />
              </div>
            </div>
          </div>
        )}

        {/* Revenue Assumptions Section */}
        {activeSection === "revenue" && (
          <div className="add-site-section">
            <div className="form-row">
              <div className="form-group">
                <label>Base Tuition Fee (INR/year)</label>
                <input
                  type="number"
                  value={site.base_tuition_fee}
                  onChange={(e) => handleChange("base_tuition_fee", e.target.value)}
                  placeholder="e.g., 120000"
                />
              </div>
              <div className="form-group">
                <label>Fee Increment Y-o-Y %</label>
                <input
                  type="number"
                  value={site.fee_increment_yoy_pct}
                  onChange={(e) => handleChange("fee_increment_yoy_pct", e.target.value)}
                  placeholder="e.g., 8"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Admission Fee (INR)</label>
                <input
                  type="number"
                  value={site.admission_fee}
                  onChange={(e) => handleChange("admission_fee", e.target.value)}
                  placeholder="e.g., 50000"
                />
              </div>
              <div className="form-group">
                <label>Target Enrollment Year 1</label>
                <input
                  type="number"
                  value={site.target_enrollment_year1}
                  onChange={(e) => handleChange("target_enrollment_year1", e.target.value)}
                  placeholder="e.g., 300"
                />
              </div>
            </div>
          </div>
        )}

        {/* Cost Assumptions Section */}
        {activeSection === "cost" && (
          <div className="add-site-section">
            <div className="form-row">
              <div className="form-group">
                <label>Student-Teacher Ratio</label>
                <input
                  type="number"
                  value={site.student_teacher_ratio}
                  onChange={(e) => handleChange("student_teacher_ratio", e.target.value)}
                  placeholder="e.g., 20"
                />
              </div>
              <div className="form-group">
                <label>Avg Teacher Salary (INR/year)</label>
                <input
                  type="number"
                  value={site.avg_teacher_salary}
                  onChange={(e) => handleChange("avg_teacher_salary", e.target.value)}
                  placeholder="e.g., 600000"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Principal Salary (INR/year)</label>
                <input
                  type="number"
                  value={site.principal_salary}
                  onChange={(e) => handleChange("principal_salary", e.target.value)}
                  placeholder="e.g., 1200000"
                />
              </div>
              <div className="form-group">
                <label>Admin Staff Count</label>
                <input
                  type="number"
                  value={site.admin_staff_count}
                  onChange={(e) => handleChange("admin_staff_count", e.target.value)}
                  placeholder="e.g., 8"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Admin Staff Salary (INR/year)</label>
                <input
                  type="number"
                  value={site.admin_salary}
                  onChange={(e) => handleChange("admin_salary", e.target.value)}
                  placeholder="e.g., 360000"
                />
              </div>
            </div>
          </div>
        )}

        {/* Feasibility Results */}
        {feasibility && (
          <div className="feasibility-results" data-testid="feasibility-results">
            <h4>Feasibility Analysis Results</h4>
            <div className="feasibility-grid">
              <div className="feasibility-card">
                <span className="feasibility-value">{feasibility.payback_years?.toFixed(1) || "N/A"}</span>
                <span className="feasibility-label">Payback (Years)</span>
              </div>
              <div className="feasibility-card">
                <span className="feasibility-value">{feasibility.irr ? `${(feasibility.irr * 100).toFixed(1)}%` : "N/A"}</span>
                <span className="feasibility-label">IRR</span>
              </div>
              <div className="feasibility-card">
                <span className="feasibility-value">{feasibility.initial_investment ? `₹${(feasibility.initial_investment / 10000000).toFixed(1)}Cr` : "N/A"}</span>
                <span className="feasibility-label">Initial Investment</span>
              </div>
              <div className="feasibility-card">
                <span className="feasibility-value">{feasibility.year5_ebitda ? `₹${(feasibility.year5_ebitda / 10000000).toFixed(1)}Cr` : "N/A"}</span>
                <span className="feasibility-label">Year 5 EBITDA</span>
              </div>
            </div>
            <div className={`feasibility-verdict ${feasibility.is_viable ? "viable" : "not-viable"}`}>
              {feasibility.is_viable ? "✓ Project appears financially viable" : "✗ Project may not be financially viable"}
            </div>
          </div>
        )}
      </div>

      <div className="add-site-footer">
        {/* Floating save indicator when changes detected */}
        {hasChanges && (
          <div className="unsaved-changes-banner" data-testid="unsaved-changes-banner">
            <span className="unsaved-dot"></span>
            <span>You have unsaved changes</span>
            <button
              className="btn-save-now"
              onClick={handleSubmit}
              disabled={saving}
              data-testid="save-now-btn"
            >
              {saving ? "Saving..." : "Save Now"}
            </button>
          </div>
        )}
        <button
          className="btn-calculate"
          onClick={calculateFeasibility}
          disabled={calculating}
        >
          {calculating ? "Calculating..." : "Calculate Feasibility"}
        </button>
        <div className="footer-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className={`btn-save ${hasChanges ? "btn-save-highlight" : ""}`}
            onClick={handleSubmit}
            disabled={saving}
            data-testid="save-site-btn"
          >
            {saving ? "Saving..." : (editingSite ? "Update Site" : "Save Site")}
          </button>
        </div>
      </div>
    </div>
  );
}
