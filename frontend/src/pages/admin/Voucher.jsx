import { useState, useEffect } from "react";
import axiosClient from "../../api/axiosClient";

export default function Voucher() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    id: 0,
    code: "",
    discountValue: 0,
    isPercentage: true,
    expiryDate: "",
    usageLimit: 1,
    isActive: true,
  });
  const [toast, setToast] = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    axiosClient.get("/voucher")
      .then(d => setItems(Array.isArray(d) ? d : []))
      .catch(() => showToast("Không thể tải danh sách voucher", "error"))
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setForm({
      id: 0,
      code: "",
      discountValue: 0,
      isPercentage: true,
      expiryDate: "",
      usageLimit: 1,
      isActive: true,
    });
    setShowModal(true);
  };

  const openEdit = (v) => {
    setForm({
      id: v.id,
      code: v.code || "",
      discountValue: v.discountValue ?? 0,
      isPercentage: v.isPercentage ?? true,
      expiryDate: v.expiryDate ? String(v.expiryDate).slice(0, 10) : "",
      usageLimit: v.usageLimit ?? 1,
      isActive: v.isActive ?? true,
    });
    setShowModal(true);
  };

  const reload = async () => {
    const d = await axiosClient.get("/voucher");
    setItems(Array.isArray(d) ? d : []);
  };

  const handleSave = async () => {
    const payload = {
      code: form.code,
      discountValue: Number(form.discountValue),
      isPercentage: Boolean(form.isPercentage),
      expiryDate: form.expiryDate || null,
      usageLimit: Number(form.usageLimit),
      isActive: Boolean(form.isActive),
    };
    if (form.id) {
      await axiosClient.put(`/voucher/${form.id}`, payload);
      showToast("Cập nhật voucher thành công!");
    } else {
      await axiosClient.post("/voucher", payload);
      showToast("Tạo voucher thành công!");
    }
    setShowModal(false);
    await reload();
  };

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/voucher/${id}`);
      showToast("Đã xóa voucher!");
      setDelConfirm(null);
      await reload();
    } catch {
      showToast("Không thể xóa voucher này", "error");
    }
  };

  return (
    <div className="animate-fade-in">
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 800 }}>Quản lý Voucher</h2>
          <p style={{ color: "var(--text-muted)" }}>Khuyến mãi và mã giảm giá</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Tạo Voucher mới</button>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã Code</th>
              <th>Giảm giá</th>
              <th>Hết hạn</th>
              <th>Giới hạn dùng</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
               <tr><td colSpan={6} style={{ textAlign: "center", padding: 48 }}>Đang tải voucher...</td></tr>
            ) : items.length === 0 ? (
               <tr><td colSpan={6}><div className="empty-state">Chưa có voucher nào</div></td></tr>
            ) : items.map(v => (
              <tr key={v.id}>
                <td><span className="badge badge-primary" style={{ fontSize: 14 }}>{v.code}</span></td>
                <td>{v.isPercentage ? `${v.discountValue}%` : `${v.discountValue} VND`}</td>
                <td>{v.expiryDate ? new Date(v.expiryDate).toLocaleDateString("vi-VN") : "—"}</td>
                <td>{v.usageLimit}</td>
                <td><span className={`badge ${v.isActive ? "badge-success" : "badge-danger"}`}>{v.isActive ? "Đang chạy" : "Tắt"}</span></td>
                <td>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-sm btn-outline" onClick={() => openEdit(v)}>Sửa</button>
                    <button className="btn btn-sm btn-danger" onClick={() => setDelConfirm(v.id)}>Xóa</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{form.id ? "Cập nhật voucher" : "Tạo voucher"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <input className="form-control" placeholder="Mã voucher" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              <input className="form-control" type="number" placeholder="Giá trị giảm" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
              <select className="form-control" value={String(form.isPercentage)} onChange={(e) => setForm({ ...form, isPercentage: e.target.value === "true" })}>
                <option value="true">Giảm theo %</option>
                <option value="false">Giảm theo tiền</option>
              </select>
              <input className="form-control" type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
              <input className="form-control" type="number" placeholder="Giới hạn lượt dùng" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
              <select className="form-control" value={String(form.isActive)} onChange={(e) => setForm({ ...form, isActive: e.target.value === "true" })}>
                <option value="true">Kích hoạt</option>
                <option value="false">Tắt</option>
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleSave}>Lưu</button>
            </div>
          </div>
        </div>
      )}

      {delConfirm && (
        <div className="modal-overlay" onClick={() => setDelConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: 400, textAlign: "center" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Xác nhận xóa?</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>Bạn có chắc muốn xóa voucher này?</p>
            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setDelConfirm(null)}>Hủy</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleDelete(delConfirm)}>Xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}