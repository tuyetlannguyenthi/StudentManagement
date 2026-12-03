import { useState, useEffect } from "react";
import productApi from "../../../api/productApi";
import categoryApi from "../../../api/categoryApi";
import brandApi from "../../../api/brandApi";
import rarityApi from "../../../api/rarityApi";
import { getMainProductImage, handleProductImageError } from "../../../utils/image";
import ProConfirmDialog from "../../../components/ProConfirmDialog";
import { useCrudAdmin } from "../../../hooks/useCrudAdmin";

const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

const EMPTY_FORM = {
  id: 0,
  name: "",
  description: "",
  price: "",
  quantity: "",
  categoryId: "",
  brandId: "",
  rarityId: "1",
  status: 1
};

const adminProductApi = { ...productApi, getAll: productApi.getAllAdmin };

export default function ProductPage() {
  const crud = useCrudAdmin(adminProductApi, "sản phẩm");
  const { setItems: setProductItems, showToast } = crud;
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [rarities, setRarities] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadFile, setUploadFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Load initial data
  useEffect(() => {
    const loadAll = async () => {
      try {
        const [p, c, b, r] = await Promise.all([
          productApi.getAllAdmin(),
          categoryApi.getAll(),
          brandApi.getAll(),
          rarityApi.getAll()
        ]);
        setCategories(Array.isArray(c) ? c : []);
        setBrands(Array.isArray(b) ? b : []);
        setRarities(Array.isArray(r) ? r : []);
        setProductItems(Array.isArray(p) ? p : []);
      } catch {
        showToast("Lỗi tải dữ liệu", "error");
      } finally {
        setInitialLoading(false);
      }
    };
    loadAll();
  }, [setProductItems, showToast]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setUploadFile(null);
    setImagePreview(null);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setForm({
      id: p.id,
      name: p.name || "",
      description: p.description || "",
      price: p.price || "",
      quantity: p.quantity || "",
      categoryId: p.categoryId || "",
      brandId: p.brandId || "",
      rarityId: p.rarityId || "1",
      status: p.status ?? 1
    });
    setUploadFile(null);
    setImagePreview(getMainProductImage(p));
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return crud.showToast("Vui lòng nhập tên sản phẩm", "error");
    if (!form.price) return crud.showToast("Vui lòng nhập giá", "error");
    if (!form.categoryId) return crud.showToast("Vui lòng chọn danh mục", "error");
    if (!form.id && !uploadFile) return crud.showToast("Vui lòng thêm ảnh khi tạo sản phẩm", "error");

    try {
      const fd = new FormData();
      fd.append("Name", form.name);
      fd.append("Description", form.description || "");
      fd.append("Price", parseFloat(form.price) || 0);
      fd.append("Quantity", parseInt(form.quantity) || 0);
      fd.append("CategoryId", parseInt(form.categoryId));
      if (form.brandId) fd.append("BrandId", parseInt(form.brandId));
      fd.append("RarityId", parseInt(form.rarityId) || 1);
      fd.append("Status", parseInt(form.status));

      if (uploadFile) fd.append("imageFile", uploadFile);

      if (form.id) {
        await crud.updateItem(form.id, fd);
      } else {
        await crud.createItem(fd);
      }
      setShowModal(false);
      await crud.loadItems();
    } catch (e) {
      crud.showToast(e?.response?.data?.message || "Có lỗi xảy ra", "error");
    }
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setUploadFile(f);
      const reader = new FileReader();
      reader.onload = (evt) => setImagePreview(evt.target.result);
      reader.readAsDataURL(f);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await crud.deleteItem(delConfirm);
      setDelConfirm(null);
      await crud.loadItems();
    } catch {
      return;
    }
  };

  // Stats
  const stats = {
    total: crud.items.length,
    active: crud.items.filter(p => p.status === 1).length,
    lowStock: crud.items.filter(p => p.quantity > 0 && p.quantity < 5).length,
    outOfStock: crud.items.filter(p => p.quantity === 0).length
  };

  const filtered = crud.items.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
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
          <h2 style={{ fontSize: 28, fontWeight: 900, color: "var(--text-main)", letterSpacing: -0.5 }}>Sản Phẩm</h2>
          <p style={{ color: "var(--text-dim)", fontSize: 14, fontWeight: 500 }}>Quản lý danh sách sản phẩm và tồn kho</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} style={{ padding: "12px 24px", fontSize: 15, fontWeight: 600 }}>
          + Thêm sản phẩm mới
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, marginBottom: 32 }}>
        {[
          { label: "Tổng sản phẩm", value: stats.total, icon: "📦", color: "#3b82f6" },
          { label: "Đang bán", value: stats.active, icon: "🛒", color: "#10b981" },
          { label: "Sắp hết hàng", value: stats.lowStock, icon: "⚠️", color: "#f59e0b" },
          { label: "Hết hàng", value: stats.outOfStock, icon: "🚫", color: "#ef4444" },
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

      {/* Search and Table */}
      <div className="card" style={{ overflow: "hidden", border: "1px solid #e5e7eb" }}>
        {/* Search Bar */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #e5e7eb", background: "#fafbfc" }}>
          <div className="search-input-wrapper" style={{ maxWidth: 400 }}>
            <span style={{ position: "absolute", left: 12, fontSize: 16 }}>🔍</span>
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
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

        {/* Table */}
        {crud.loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px 20px" }}>
            <div className="loading-spinner"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "80px 20px", textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 16, opacity: 0.5 }}>📦</div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Không tìm thấy sản phẩm</h3>
            <p style={{ color: "#9ca3af", fontSize: 13 }}>Hãy thêm sản phẩm mới hoặc thay đổi từ khóa tìm kiếm</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f9fafb", borderBottom: "2px solid #e5e7eb" }}>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Ảnh</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Tên sản phẩm</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Danh mục</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Giá</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Tồn kho</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase" }}>Trạng thái</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", width: 120 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => {
                  const img = getMainProductImage(p);
                  return (
                    <tr key={p.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ width: 40, height: 40, borderRadius: 8, overflow: "hidden", background: "#f3f4f6", border: "1px solid #e5e7eb" }}>
                          {img ? <img src={img} alt="" onError={handleProductImageError} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📦</div>}
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px", fontWeight: 600, color: "#1f2937" }}>{p.name}</td>
                      <td style={{ padding: "12px 16px", fontSize: 13, color: "#6b7280" }}>{p.category?.name || "—"}</td>
                      <td style={{ padding: "12px 16px", fontWeight: 700, color: "#10b981" }}>{formatPrice(p.price)}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
                          <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.quantity === 0 ? "#ef4444" : p.quantity < 5 ? "#f59e0b" : "#10b981" }}></span>
                          {p.quantity}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: p.status === 1 ? "#ecfdf5" : "#fef2f2", color: p.status === 1 ? "#059669" : "#dc2626" }}>
                          {p.status === 1 ? "✓ Đang bán" : "✕ Ngừng bán"}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", textAlign: "center" }}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
                          <button onClick={() => openEdit(p)} style={{ width: 32, height: 32, border: "none", background: "#fef3c7", color: "#92400e", borderRadius: 6, cursor: "pointer", fontSize: 14 }} title="Sửa">✏️</button>
                          <button onClick={() => setDelConfirm(p.id)} style={{ width: 32, height: 32, border: "none", background: "#fee2e2", color: "#dc2626", borderRadius: 6, cursor: "pointer", fontSize: 14 }} title="Xóa">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirm Dialog */}
      <ProConfirmDialog
        isOpen={!!delConfirm}
        title="Xác nhận xóa sản phẩm?"
        message="Sản phẩm này sẽ bị xóa vĩnh viễn khỏi hệ thống. Hãy chắc chắn trước khi xác nhận."
        confirmText="Xóa sản phẩm"
        cancelText="Hủy bỏ"
        type="danger"
        loading={crud.deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDelConfirm(null)}
      />

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: 800 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{form.id ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 32 }}>
              {/* Left Column: Form Fields */}
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="form-group">
                  <label className="form-label">Tên sản phẩm *</label>
                  <input className="form-control" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Nhập tên sản phẩm..." />
                </div>

                <div className="form-group">
                  <label className="form-label">Mô tả chi tiết</label>
                  <textarea className="form-control" rows={4} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Thông tin về sản phẩm..." />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Giá bán (VNĐ) *</label>
                    <input type="number" className="form-control" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Số lượng kho *</label>
                    <input type="number" className="form-control" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} placeholder="0" />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Danh mục *</label>
                    <select className="form-control" value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})}>
                      <option value="">Chọn danh mục</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Thương hiệu</label>
                    <select className="form-control" value={form.brandId} onChange={e => setForm({...form, brandId: e.target.value})}>
                      <option value="">Chọn thương hiệu</option>
                      {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Right Column: Settings & Image */}
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Độ hiếm</label>
                    <select className="form-control" value={form.rarityId} onChange={e => setForm({...form, rarityId: e.target.value})}>
                      {rarities.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Trạng thái</label>
                    <select className="form-control" value={form.status} onChange={e => setForm({...form, status: parseInt(e.target.value)})}>
                      <option value={1}>✅ Đang bán</option>
                      <option value={0}>❌ Ngừng bán</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Hình ảnh sản phẩm</label>
                  <div className="img-upload-area" onClick={() => document.getElementById("file-input").click()} style={{ height: 260, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f8fafc", border: "2px dashed #cbd5e1", borderRadius: 8, cursor: "pointer" }}>
                    {imagePreview ? (
                      <div style={{ position: "relative", height: "100%", width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <img src={imagePreview} alt="Preview" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 8 }} />
                      </div>
                    ) : (
                      <>
                        <div style={{ fontSize: 40, marginBottom: 12 }}>🖼️</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#1f2937" }}>Tải ảnh lên</div>
                        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>JPG, PNG hoặc WEBP</div>
                      </>
                    )}
                    <input id="file-input" type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)} disabled={crud.saving}>Hủy bỏ</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={crud.saving} style={{ minWidth: 140 }}>
                {crud.saving ? "Đang xử lý..." : form.id ? "Cập nhật sản phẩm" : "Tạo sản phẩm mới"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}