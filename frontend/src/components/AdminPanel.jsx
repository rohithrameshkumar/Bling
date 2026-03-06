import React, { useState } from "react";
import axios from "axios";

const API = process.env.REACT_APP_BACKEND_URL;

const BOARDS = ["CBSE", "IB", "IGCSE", "ICSE", "CBSE+IB", "CBSE+IGCSE"];
const FEE_TIERS = ["Ultra Premium", "Premium", "Upper Mid", "Mid-Range", "Budget (Govt)"];
const ZONES = ["Central", "North", "South (OMR)", "South (SW)", "West"];

const emptySchool = {
  name: "", area: "", address: "", board: "CBSE", board_detail: "",
  lat: 13.0827, lng: 80.2707, student_strength: 0,
  annual_fee_min: 0, annual_fee_max: 0, fee_tier: "Mid-Range",
  management: "", notable: "", zone: "Central",
};

export default function AdminPanel({ onClose, onRefresh, editSchool }) {
  const isEdit = !!editSchool;
  const [form, setForm] = useState(isEdit ? { ...emptySchool, ...editSchool } : { ...emptySchool });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) { setMessage({ type: "error", text: "School name is required" }); return; }
    setSaving(true);
    setMessage(null);
    try {
      if (isEdit) {
        await axios.put(`${API}/api/schools/${editSchool.id}`, form);
        setMessage({ type: "success", text: "School updated successfully" });
      } else {
        await axios.post(`${API}/api/schools`, form);
        setMessage({ type: "success", text: "School added successfully" });
        setForm({ ...emptySchool });
      }
      onRefresh();
    } catch (e) {
      setMessage({ type: "error", text: "Failed to save: " + (e.response?.data?.detail || e.message) });
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!isEdit) return;
    if (!window.confirm(`Delete "${editSchool.name}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API}/api/schools/${editSchool.id}`);
      onRefresh();
      onClose();
    } catch (e) {
      setMessage({ type: "error", text: "Delete failed" });
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) return;
    setUploading(true);
    setUploadResult(null);
    const fd = new FormData();
    fd.append("file", uploadFile);
    try {
      const r = await axios.post(`${API}/api/schools/upload`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadResult(r.data);
      onRefresh();
    } catch (e) {
      setUploadResult({ error: e.response?.data?.detail || e.message });
    }
    setUploading(false);
  };

  const inputStyle = {
    width: "100%", padding: "7px 10px", border: "1.5px solid #E5E7EB", borderRadius: 6,
    fontSize: 13, color: "#111827", outline: "none", background: "#F9FAFB",
  };
  const labelStyle = { fontSize: 11, fontWeight: 600, color: "#6B7280", marginBottom: 2 };
  const selectStyle = { ...inputStyle, cursor: "pointer" };

  return (
    <div className="detail-panel" data-testid="admin-panel" style={{ zIndex: 600, width: 420 }}>
      <div className="detail-header">
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>
            {isEdit ? "Edit School" : "Admin Panel"}
          </div>
          <div style={{ fontSize: 11, color: "#9CA3AF" }}>
            {isEdit ? `ID: ${editSchool.id}` : "Add school or bulk upload"}
          </div>
        </div>
        <button className="detail-close" onClick={onClose} data-testid="admin-close-btn">×</button>
      </div>

      <div className="detail-body" style={{ gap: 12 }}>
        {/* Bulk Upload Section */}
        {!isEdit && (
          <div style={{ background: "#F8F9FA", borderRadius: 8, padding: 12, border: "1.5px solid #E5E7EB" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8 }}>Bulk Upload (.xlsx)</div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="file" accept=".xlsx,.xls" data-testid="bulk-upload-input"
                onChange={(e) => setUploadFile(e.target.files[0])}
                style={{ fontSize: 12, flex: 1 }}
              />
              <button
                onClick={handleUpload} disabled={!uploadFile || uploading}
                data-testid="bulk-upload-btn"
                style={{
                  padding: "6px 14px", background: uploading ? "#9CA3AF" : "#2563EB", color: "#fff",
                  border: "none", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer",
                }}
              >
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </div>
            {uploadResult && (
              <div style={{
                marginTop: 8, padding: 8, borderRadius: 6, fontSize: 12,
                background: uploadResult.error ? "#FEF2F2" : "#F0FDF4",
                color: uploadResult.error ? "#EF4444" : "#16A34A",
              }}>
                {uploadResult.error
                  ? `Error: ${uploadResult.error}`
                  : `Inserted ${uploadResult.inserted} schools from ${uploadResult.total_rows} rows`}
                {uploadResult.errors?.length > 0 && (
                  <div style={{ marginTop: 4, color: "#F97316" }}>
                    {uploadResult.errors.slice(0, 5).join("; ")}
                  </div>
                )}
              </div>
            )}
            <div style={{ fontSize: 10, color: "#9CA3AF", marginTop: 6 }}>
              Excel columns: School Name, Area, Address, Board, Zone, Lat, Lng, Annual Fee Min, Annual Fee Max, Fee Tier, Student Strength, Management, Notable
            </div>
          </div>
        )}

        {/* Divider */}
        {!isEdit && (
          <div style={{ textAlign: "center", color: "#9CA3AF", fontSize: 11, fontWeight: 600 }}>
            — OR ADD MANUALLY —
          </div>
        )}

        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div>
            <div style={labelStyle}>School Name *</div>
            <input style={inputStyle} value={form.name} onChange={(e) => set("name", e.target.value)} data-testid="admin-name" placeholder="e.g. Delhi Public School" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <div style={labelStyle}>Area</div>
              <input style={inputStyle} value={form.area} onChange={(e) => set("area", e.target.value)} data-testid="admin-area" />
            </div>
            <div>
              <div style={labelStyle}>Zone</div>
              <select style={selectStyle} value={form.zone} onChange={(e) => set("zone", e.target.value)} data-testid="admin-zone">
                {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
          </div>
          <div>
            <div style={labelStyle}>Address</div>
            <input style={inputStyle} value={form.address} onChange={(e) => set("address", e.target.value)} data-testid="admin-address" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <div style={labelStyle}>Board</div>
              <select style={selectStyle} value={form.board} onChange={(e) => set("board", e.target.value)} data-testid="admin-board">
                {BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <div style={labelStyle}>Fee Tier</div>
              <select style={selectStyle} value={form.fee_tier} onChange={(e) => set("fee_tier", e.target.value)} data-testid="admin-fee-tier">
                {FEE_TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <div style={labelStyle}>Latitude</div>
              <input style={inputStyle} type="number" step="0.0001" value={form.lat} onChange={(e) => set("lat", parseFloat(e.target.value) || 0)} data-testid="admin-lat" />
            </div>
            <div>
              <div style={labelStyle}>Longitude</div>
              <input style={inputStyle} type="number" step="0.0001" value={form.lng} onChange={(e) => set("lng", parseFloat(e.target.value) || 0)} data-testid="admin-lng" />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <div style={labelStyle}>Annual Fee Min (INR)</div>
              <input style={inputStyle} type="number" value={form.annual_fee_min} onChange={(e) => set("annual_fee_min", parseInt(e.target.value) || 0)} data-testid="admin-fee-min" />
            </div>
            <div>
              <div style={labelStyle}>Annual Fee Max (INR)</div>
              <input style={inputStyle} type="number" value={form.annual_fee_max} onChange={(e) => set("annual_fee_max", parseInt(e.target.value) || 0)} data-testid="admin-fee-max" />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <div style={labelStyle}>Student Strength</div>
              <input style={inputStyle} type="number" value={form.student_strength} onChange={(e) => set("student_strength", parseInt(e.target.value) || 0)} data-testid="admin-students" />
            </div>
            <div>
              <div style={labelStyle}>Board Detail</div>
              <input style={inputStyle} value={form.board_detail} onChange={(e) => set("board_detail", e.target.value)} data-testid="admin-board-detail" />
            </div>
          </div>
          <div>
            <div style={labelStyle}>Management</div>
            <input style={inputStyle} value={form.management} onChange={(e) => set("management", e.target.value)} data-testid="admin-management" />
          </div>
          <div>
            <div style={labelStyle}>Notable / Highlights</div>
            <input style={inputStyle} value={form.notable} onChange={(e) => set("notable", e.target.value)} data-testid="admin-notable" />
          </div>
        </div>

        {/* Message */}
        {message && (
          <div style={{
            padding: 8, borderRadius: 6, fontSize: 12, fontWeight: 600,
            background: message.type === "error" ? "#FEF2F2" : "#F0FDF4",
            color: message.type === "error" ? "#EF4444" : "#16A34A",
          }} data-testid="admin-message">
            {message.text}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={handleSave} disabled={saving}
            data-testid="admin-save-btn"
            style={{
              flex: 1, padding: "9px 16px", background: saving ? "#9CA3AF" : "#2563EB",
              color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {saving ? "Saving..." : isEdit ? "Update School" : "Add School"}
          </button>
          {isEdit && (
            <button
              onClick={handleDelete} data-testid="admin-delete-btn"
              style={{
                padding: "9px 16px", background: "#FEF2F2", color: "#EF4444",
                border: "1.5px solid #FECACA", borderRadius: 8, fontSize: 13, fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
