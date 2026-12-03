import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import orderApi from "../../api/orderApi";

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

  const load = useCallback(() => {
    setLoading(true);
    orderApi.getAll()
      .then(d => setOrders(Array.isArray(d) ? d : []))
      .catch(() => showToast("Lỗi tải danh sách đơn hàng", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleUpdateStatus = async (id, newStatus) => {
    setUpdating(id);
    try {
      await orderApi.updateStatus(id, newStatus);
      showToast("Cập nhật trạng thái đơn hàng thành công!");
      load();
    } catch {
      showToast("Không thể cập nhật trạng thái", "error");
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      await orderApi.delete(id);
      showToast("Đã xóa đơn hàng thành công!");
      setDelConfirm(null);
      load();
    } catch {
      showToast("Không thể xóa đơn hàng này", "error");
    }
  };

  useEffect(() => { load(); }, [load]);

  const getStatusBadge = (status) => {
    const s = status?.toString()?.toLowerCase();
    switch (s) {
      case "0":
      case "pending":
      case "processing":
        return <span className="badge badge-warning">⏳ Chờ xử lý</span>;
      case "1":
      case "shipping":
      case "shipped":
        return <span className="badge badge-info">📦 Đang giao</span>;
      case "2":
      case "completed":
        return <span className="badge badge-success">✅ Hoàn thành</span>;
      case "3":
      case "cancelled":
      case "canceled":
        return <span className="badge badge-danger">❌ Đã hủy</span>;
      default:
        return <span className="badge" style={{ background: "#f1f5f9", color: "#475569" }}>{status || "N/A"}</span>;
    }
  };

  const filtered = orders.filter(o =>
    o.id.toString().includes(search) ||
    o.userId?.toString().includes(search)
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
          <h2 style={{ fontSize: 28, fontWeight: 900, color: "var(--text-main)", letterSpacing: -0.5 }}>Đơn Hàng</h2>
          <p style={{ color: "var(--text-dim)", fontSize: 14, fontWeight: 500 }}>Quản lý các giao dịch và vận chuyển</p>
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", background: "#fcfdfe", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="search-bar" style={{ flex: 1, maxWidth: 400 }}>
            <span className="search-icon">🔍</span>
            <input className="form-control" placeholder="Tìm mã đơn hàng hoặc User ID..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ fontSize: 14, color: "var(--text-dim)", fontWeight: 500 }}>
            Hiển thị <span style={{ color: "var(--text-main)", fontWeight: 700 }}>{filtered.length}</span> đơn hàng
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
                  <th style={{ width: 120 }}>Mã đơn hàng</th>
                  <th>Ngày tạo đơn</th>
                  <th>Khách hàng ID</th>
                  <th>Giá trị đơn</th>
                  <th>Trạng thái</th>
                  <th style={{ width: 140, textAlign: "center" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty-state">
                        <div className="empty-state-icon">📜</div>
                        <h3 className="empty-state-title">Không tìm thấy đơn hàng</h3>
                        <p className="empty-state-desc">Thử tìm kiếm với mã đơn hàng khác hoặc quay lại sau.</p>
                      </div>
                    </td>
                  </tr>
                ) : filtered.map(o => {
                  const orderDate = o.createdAt || o.orderDate;
                  return (
                  <tr key={o.id}>
                    <td>
                      <div style={{ fontWeight: 800, color: "var(--primary)", fontSize: 14 }}>#{o.id}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: "var(--text-main)" }}>
                        {new Date(orderDate || Date.now()).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-dim)" }}>
                        {new Date(orderDate || Date.now()).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--bg-surface)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>ID</div>
                        <span style={{ fontWeight: 700 }}>{o.userId || "Khách vãng lai"}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 800, color: "var(--text-main)" }}>{formatPrice(o.total || 0)}</div>
                    </td>
                    <td>{getStatusBadge(o.status)}</td>
                    <td style={{ textAlign: "center" }}>
                      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                        <select
                          className="form-control"
                          style={{ padding: "4px 8px", fontSize: 12, height: 32, width: "auto" }}
                          value={{
                            processing: "pending",
                            shipped: "shipping"
                          }[String(o.status || "").toLowerCase()] || String(o.status || "").toLowerCase()}
                          onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                          disabled={updating === o.id}
                        >
                          <option value="pending">Chờ xử lý</option>
                          <option value="shipping">Đang giao</option>
                          <option value="completed">Hoàn thành</option>
                          <option value="cancelled">Đã hủy</option>
                        </select>
                        <button
                          className="btn btn-outline btn-sm"
                          style={{ padding: "6px 10px" }}
                          title="Chi tiết"
                          onClick={() => navigate(`/admin/orders/${o.id}`)}
                        >👁️</button>
                        <button
                          className="btn btn-danger btn-sm"
                          style={{ padding: "6px 10px" }}
                          title="Xóa đơn hàng"
                          onClick={() => setDelConfirm(o.id)}
                        >🗑️</button>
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

      {delConfirm && (
        <div className="modal-overlay" onClick={() => setDelConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: 400, textAlign: "center" }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Xác nhận xóa đơn hàng?</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>Lưu ý: Xóa đơn hàng sẽ khôi phục lại số lượng tồn kho cho các sản phẩm trong đơn. Thao tác này không thể hoàn tác.</p>
            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setDelConfirm(null)}>Hủy</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleDelete(delConfirm)}>Xác nhận xóa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}