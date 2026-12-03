import { useState, useEffect } from "react";
import brandApi from "../../../api/brandApi";
import ProConfirmDialog from "../../../components/ProConfirmDialog";
import { useCrudAdmin } from "../../../hooks/useCrudAdmin";

const EMPTY = { id: 0, name: "", description: "", logoUrl: "", country: "", status: 1 };

export default function BrandAdminPage() {
  const crud = useCrudAdmin(brandApi, "thương hiệu");
  const { loadItems } = crud;
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [delConfirm, setDelConfirm] = useState(null);
  const [search, setSearch] = useState("");
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        await loadItems();
      } finally {
        setInitialLoading(false);
      }
    };
    load();
  }, [loadItems]);

  const openCreate = () => {
    setForm(EMPTY);
    setShowModal(true);
  };

  const openEdit = (b) => {
    setForm({
      id: b.id,
      name: b.name || "",
      description: b.description || "",
      logoUrl: b.logoUrl || "",
      country: b.country || "",
      status: b.status ?? 1
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return crud.showToast("Vui lòng nhập tên thương hiệu", "error");
    try {
      if (form.id) {
        await crud.updateItem(form.id, form);
      } else {
        await crud.createItem(form);
      }
      setShowModal(false);
      await loadItems();
    } catch (e) {
      crud.showToast(e?.response?.data?.message || "Có lỗi xảy ra", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await crud.deleteItem(delConfirm);
      setDelConfirm(null);
      await loadItems();
    } catch {
      return;
    }
  };

  const filtered = crud.items.filter(i =>
    i.name?.toLowerCase().includes(search.toLowerCase()) ||
    i.country?.toLowerCase().includes(search.toLowerCase())
  );

  if (initialLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Toast */}
      {crud.toast && (
        <div className={`toast toast-${crud.toast.type}`}>
          {crud.toast.type === "success" ? "✅" : "❌"} {crud.toast.msg}
        </div>
      )}

      {/* Page Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 900, color: "var(--text-main)", letterSpacing: -0.5 }}>Thương Hiệu</h2>
          <p style={{ color: "var(--text-dim)", fontSize: 14, fontWeight: 500 }}>Quản lý các thương hiệu cung cấp linh kiện</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} style={{ padding: "12px 24px", fontSize: 15, fontWeight: 600 }}>
          + Thêm thương hiệu
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, marginBottom: 32 }}>
        {[
          { label: "Tổng thương hiệu", value: crud.items.length, icon: "🏷️", color: "#3b82f6" },
          { label: "Đang hợp tác", value: crud.items.filter(b => b.status === 1).length, icon: "✅", color: "#10b981" },
          { label: "Ngừng hợp tác", value: crud.items.filter(b => b.status === 0).length, icon: "⏸️", color: "#f59e0b" },
        ].map((s, i) => (
          <div key={i} className="card" style={{ padding: 24, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: 13, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: "#1f2937" }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: "hidden", border: "1px solid #e5e7eb" }}>
        {/* Search Bar */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #e5e7eb", background: "#fafbfc" }}>
          <div className="search-input-wrapper" style={{ maxWidth: 400 }}>
            <span style={{ position: "absolute", left: 12, fontSize: 16 }}>🔍</span>
            <input
              type="text"
              placeholder="Tìm kiếm thương hiệu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px 10px 36px",
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                fontSize: 14
              }}
            />
          </div>
        </div>

        {/* Table Content */}
        {crud.loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px 20px" }}>
            <div className="loading-spinner"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "80px 20px", textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 16, opacity: 0.5 }}>🏷️</div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Không tìm thấy thương hiệu</h3>
            <p style={{ color: "#9ca3af", fontSize: 13 }}>Hãy thêm thương hiệu mới hoặc thay đổi từ khóa tìm kiếm</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f9fafb", borderBottom: "2px solid #e5e7eb" }}>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", width: 50 }}>STT</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Thương hiệu</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Quốc gia</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Mô tả</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Trạng thái</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", width: 100 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b, idx) => (
                  <tr key={b.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                    <td style={{ padding: "12px 16px", color: "#6b7280", fontWeight: 600 }}>{idx + 1}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: 8,
                          background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontWeight: 900, color: "white", fontSize: 16
                        }}>
                          {b.name?.[0]?.toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 700, color: "#1f2937", fontSize: 15 }}>{b.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 14, color: "#6b7280", fontWeight: 500 }}>{b.country || "—"}</td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "#9ca3af", maxWidth: 250 }}>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {b.description || "Chưa có mô tả"}
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: b.status === 1 ? "#ecfdf5" : "#fef2f2", color: b.status === 1 ? "#059669" : "#dc2626" }}>
                        {b.status === 1 ? "✓ Hợp tác" : "✕ Ngừng"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                        <button onClick={() => openEdit(b)} style={{ width: 32, height: 32, border: "none", background: "#fef3c7", color: "#92400e", borderRadius: 6, cursor: "pointer", fontSize: 14 }} title="Sửa">✏️</button>
                        <button onClick={() => setDelConfirm(b.id)} style={{ width: 32, height: 32, border: "none", background: "#fee2e2", color: "#dc2626", borderRadius: 6, cursor: "pointer", fontSize: 14 }} title="Xóa">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirm Dialog */}
      <ProConfirmDialog
        isOpen={!!delConfirm}
        title="Xác nhận xóa thương hiệu?"
        message="Thương hiệu này sẽ bị xóa vĩnh viễn khỏi hệ thống. Các sản phẩm liên kết sẽ không bị ảnh hưởng."
        confirmText="Xóa thương hiệu"
        cancelText="Hủy bỏ"
        type="danger"
        loading={crud.deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDelConfirm(null)}
      />

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{form.id ? "Cập nhật thương hiệu" : "Thêm thương hiệu mới"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="form-group">
                <label className="form-label required">Tên thương hiệu</label>
                <input
                  className="form-control"
                  placeholder="VD: Arduino, Texas Instruments..."
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Quốc gia / Xuất xứ</label>
                <input
                  className="form-control"
                  placeholder="VD: Italy, USA, China..."
                  value={form.country}
                  onChange={e => setForm({...form, country: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả thương hiệu</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Thông tin chi tiết về thương hiệu, lịch sử, sản phẩm chính..."
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Trạng thái hợp tác</label>
                <select
                  className="form-control"
                  value={form.status}
                  onChange={e => setForm({...form, status: parseInt(e.target.value)})}
                >
                  <option value={1}>✅ Đang hợp tác</option>
                  <option value={0}>⏸️ Ngừng hợp tác</option>
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)} disabled={crud.saving}>Hủy bỏ</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={crud.saving} style={{ minWidth: 120 }}>
                {crud.saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
