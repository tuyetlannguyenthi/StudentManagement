import { useState, useEffect, useCallback } from "react";
import userApi from "../../api/userApi";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [delConfirm, setDelConfirm] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ id: 0, username: "", email: "", fullName: "", phoneNumber: "", address: "", status: 1 });
  const [saving, setSaving] = useState(false);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    userApi.getAll()
      .then(d => setUsers(Array.isArray(d) ? d : []))
      .catch(() => showToast("Lỗi tải danh sách người dùng", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (form.id) {
        await userApi.update(form.id, form);
        showToast("Cập nhật thông tin người dùng thành công!");
      } else {
        if (!form.password || form.password.length < 8) {
          showToast("Mật khẩu phải có ít nhất 8 ký tự", "error");
          return;
        }
        await userApi.create({ ...form, password: form.password });
        showToast("Thêm người dùng mới thành công!");
      }
      setShowModal(false);
      load();
    } catch {
      showToast("Có lỗi xảy ra", "error");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (u) => {
    setForm({
      id: u.id,
      username: u.username || "",
      email: u.email || "",
      fullName: u.fullName || "",
      phoneNumber: u.phoneNumber || "",
      address: u.address || "",
      status: 1
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await userApi.delete(id);
      showToast("Đã xóa người dùng thành công!");
      setDelConfirm(null);
      load();
    } catch {
      showToast("Không thể xóa người dùng này", "error");
    }
  };

  useEffect(() => { load(); }, [load]);

  const filtered = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <p style={{ color: "var(--text-dim)", fontSize: 14, fontWeight: 500 }}>Danh sách khách hàng và thành viên</p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          setForm({ id: 0, username: "", email: "", fullName: "", phoneNumber: "", address: "", password: "", status: 1 });
          setShowModal(true);
        }}>
          + Thêm người dùng
        </button>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", background: "#fcfdfe", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="search-bar" style={{ flex: 1, maxWidth: 400 }}>
            <span className="search-icon">🔍</span>
            <input className="form-control" placeholder="Tìm tên đăng nhập hoặc email..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ fontSize: 14, color: "var(--text-dim)", fontWeight: 500 }}>
            Tổng cộng <span style={{ color: "var(--text-main)", fontWeight: 700 }}>{filtered.length}</span> người dùng
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>STT</th>
                  <th>Thông tin thành viên</th>
                  <th>Email liên hệ</th>
                  <th>Số điện thoại</th>
                  <th>Địa chỉ mặc định</th>
                  <th style={{ textAlign: "center" }}>Trạng thái</th>
                  <th style={{ width: 100, textAlign: "center" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty-state">
                        <div className="empty-state-icon">👥</div>
                        <h3 className="empty-state-title">Không tìm thấy người dùng</h3>
                        <p className="empty-state-desc">Thử thay đổi từ khóa tìm kiếm hoặc kiểm tra lại hệ thống.</p>
                      </div>
                    </td>
                  </tr>
                ) : filtered.map((u, idx) => (
                  <tr key={u.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          width: 40, height: 40, borderRadius: "50%",
                          background: "linear-gradient(135deg, #6366f1, #a855f7)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontWeight: 900, color: "white", fontSize: 16,
                          border: "2px solid white", boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
                        }}>
                          {u.username?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: "var(--text-main)" }}>{u.username}</div>
                          <div style={{ fontSize: 11, color: "var(--text-dim)", fontWeight: 500 }}>ID: #{u.id}</div>
                        </div>
                      </div>
                    </td>
                    <td><span style={{ fontWeight: 600 }}>{u.email}</span></td>
                    <td>{u.phoneNumber || <span style={{ color: "var(--text-dim)", fontStyle: "italic" }}>Chưa cập nhật</span>}</td>
                    <td>
                      <div style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13 }}>
                        {u.address || <span style={{ color: "var(--text-dim)", fontStyle: "italic" }}>Chưa cập nhật</span>}
                      </div>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <span className="badge badge-success">Đang hoạt động</span>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                        <button onClick={() => openEdit(u)} className="btn btn-outline btn-sm">Sửa</button>
                        <button onClick={() => setDelConfirm(u.id)} className="btn btn-danger btn-sm">Xóa</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{form.id ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="form-group">
                <label className="form-label">Tên đăng nhập *</label>
                <input className="form-control" value={form.username} onChange={e => setForm({...form, username: e.target.value})} disabled={!!form.id} placeholder="VD: user123" />
              </div>
              {!form.id && (
                <div className="form-group">
                  <label className="form-label">Mật khẩu *</label>
                  <input className="form-control" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="••••••••" />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Họ và tên</label>
                <input className="form-control" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} placeholder="VD: Nguyễn Văn A" />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-control" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Số điện thoại</label>
                <input className="form-control" value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Địa chỉ</label>
                <textarea className="form-control" rows={3} value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
              </div>
            </div>
            <div className="modal-footer" style={{ marginTop: 24 }}>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Hủy bỏ</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}

      {delConfirm && (
        <div className="modal-overlay" onClick={() => setDelConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: 400, textAlign: "center" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Xác nhận xóa?</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>Bạn có chắc muốn xóa người dùng này khỏi hệ thống?</p>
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