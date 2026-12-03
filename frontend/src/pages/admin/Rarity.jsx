import { useState, useEffect } from "react";
import axiosClient from "../../api/axiosClient";

const raritiesApi = {
  getAll: () => axiosClient.get("/rarity"),
  create: (data) => axiosClient.post("/rarity", data),
  update: (id, data) => axiosClient.put(`/rarity/${id}`, data),
  delete: (id) => axiosClient.delete(`/rarity/${id}`),
};

export default function Rarity() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ id: 0, name: "" });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = () => {
    setLoading(true);
    raritiesApi.getAll().then(d => setItems(Array.isArray(d) ? d : [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (form.id) await raritiesApi.update(form.id, form);
      else await raritiesApi.create(form);
      showToast("Thao tác thành công!");
      setShowModal(false);
      load();
    } catch { showToast("Có lỗi xảy ra", "error"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await raritiesApi.delete(id);
      showToast("Đã xóa!");
      load();
    } catch { showToast("Không thể xóa", "error"); }
  };

  return (
    <div className="animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800 }}>Quản lý độ hiếm</h2>
          <p style={{ color: "var(--text-muted)" }}>{items.length} mức độ phân loại</p>
        </div>
        <button onClick={() => { setForm({ id: 0, name: "" }); setShowModal(true); }} className="btn btn-primary">
          + Thêm độ hiếm
        </button>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden", maxWidth: 600 }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 40 }}><div className="loading-spinner" /></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 80 }}>ID</th>
                <th>Tên độ hiếm</th>
                <th style={{ width: 140 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map(r => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td><span className="badge badge-primary">{r.name}</span></td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => { setForm(r); setShowModal(true); }} className="btn btn-sm btn-outline">Sửa</button>
                      <button onClick={() => handleDelete(r.id)} className="btn btn-sm btn-danger">Xóa</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{form.id ? "Sửa độ hiếm" : "Thêm độ hiếm"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">Tên độ hiếm</label>
              <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="VD: Premium, Standard..." />
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowModal(false)} className="btn btn-ghost">Hủy</button>
              <button onClick={handleSave} disabled={saving} className="btn btn-primary">
                {saving ? "Đang lưu..." : "Lưu lại"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}