import { useState, useEffect } from "react";
import categoryApi from "../../../api/categoryApi";
import ProConfirmDialog from "../../../components/ProConfirmDialog";
import { useCrudAdmin } from "../../../hooks/useCrudAdmin";

const EMPTY = { id: 0, name: "", description: "", status: 1 };

export default function CategoryPage() {
  const crud = useCrudAdmin(categoryApi, "danh mục");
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

  const openEdit = (c) => {
    setForm({
      id: c.id,
      name: c.name || "",
      description: c.description || "",
      status: c.status ?? 1
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return crud.showToast("Vui lòng nhập tên danh mục", "error");
    try {
      const payload = {
        name: form.name,
        description: form.description,
        status: parseInt(form.status)
      };
      if (form.id) {
        await crud.updateItem(form.id, payload);
      } else {
        await crud.createItem(payload);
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
    i.description?.toLowerCase().includes(search.toLowerCase())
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
          <h2 style={{ fontSize: 28, fontWeight: 900, color: "var(--text-main)", letterSpacing: -0.5 }}>Danh Mục</h2>
          <p style={{ color: "var(--text-dim)", fontSize: 14, fontWeight: 500 }}>Phân loại sản phẩm trong cửa hàng</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} style={{ padding: "12px 24px", fontSize: 15, fontWeight: 600 }}>
          + Thêm danh mục
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, marginBottom: 32 }}>
        {[
          { label: "Tổng danh mục", value: crud.items.length, icon: "📁", color: "#3b82f6" },
          { label: "Đang hoạt động", value: crud.items.filter(c => c.status === 1).length, icon: "✅", color: "#10b981" },
          { label: "Bị ẩn", value: crud.items.filter(c => c.status === 0).length, icon: "👁️‍🗨️", color: "#f59e0b" },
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
              placeholder="Tìm kiếm danh mục..."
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
            <div style={{ fontSize: 56, marginBottom: 16, opacity: 0.5 }}>📁</div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Không tìm thấy danh mục</h3>
            <p style={{ color: "#9ca3af", fontSize: 13 }}>Hãy tạo danh mục mới hoặc thay đổi từ khóa tìm kiếm</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f9fafb", borderBottom: "2px solid #e5e7eb" }}>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", width: 50 }}>STT</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Tên danh mục</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Mô tả</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", width: 100 }}>Sản phẩm</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Trạng thái</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", width: 100 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, idx) => (
                  <tr key={c.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                    <td style={{ padding: "12px 16px", color: "#6b7280", fontWeight: 600 }}>{idx + 1}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 8, background: "#dbeafe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                          📁
                        </div>
                        <span style={{ fontWeight: 700, color: "#1f2937", fontSize: 15 }}>{c.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "#9ca3af", maxWidth: 250 }}>
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {c.description || "Chưa có mô tả"}
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, background: "#e0e7ff", color: "#4f46e5" }}>
                        {c.products?.length || 0}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: c.status === 1 ? "#ecfdf5" : "#fef2f2", color: c.status === 1 ? "#059669" : "#dc2626" }}>
                        {c.status === 1 ? "✓ Hoạt động" : "✕ Bị ẩn"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "center" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                        <button onClick={() => openEdit(c)} style={{ width: 32, height: 32, border: "none", background: "#fef3c7", color: "#92400e", borderRadius: 6, cursor: "pointer", fontSize: 14 }} title="Sửa">✏️</button>
                        <button onClick={() => setDelConfirm(c.id)} style={{ width: 32, height: 32, border: "none", background: "#fee2e2", color: "#dc2626", borderRadius: 6, cursor: "pointer", fontSize: 14 }} title="Xóa">🗑️</button>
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
        title="Xác nhận xóa danh mục?"
        message="Danh mục sẽ bị xóa vĩnh viễn khỏi hệ thống. Các sản phẩm trong danh mục sẽ không bị ảnh hưởng."
        confirmText="Xóa danh mục"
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
              <h3 className="modal-title">{form.id ? "Cập nhật danh mục" : "Thêm danh mục mới"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="form-group">
                <label className="form-label required">Tên danh mục</label>
                <input
                  className="form-control"
                  placeholder="VD: Linh kiện IC, Module & Cảm biến..."
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả danh mục</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Thông tin chi tiết về danh mục sản phẩm..."
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Trạng thái hiển thị</label>
                <select
                  className="form-control"
                  value={form.status}
                  onChange={e => setForm({...form, status: parseInt(e.target.value)})}
                >
                  <option value={1}>✅ Hiển thị (Hoạt động)</option>
                  <option value={0}>👁️‍🗨️ Ẩn (Không hiển thị)</option>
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