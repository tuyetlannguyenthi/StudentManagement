import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import orderApi from "../../api/orderApi";
import { getMainProductImage, handleProductImageError } from "../../utils/image";

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState(null);

  const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const data = await orderApi.getById(id);
      setOrder(data);
    } catch {
      showToast("Không thể tải thông tin đơn hàng", "error");
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => { loadOrder(); }, [loadOrder]);

  const handleUpdateStatus = async (newStatus) => {
    setUpdating(true);
    try {
      await orderApi.updateStatus(id, newStatus);
      showToast("Cập nhật trạng thái thành công!");
      loadOrder();
    } catch {
      showToast("Cập nhật thất bại", "error");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: 100 }}><div className="loading-spinner"></div></div>;
  if (!order) return <div className="card" style={{ textAlign: "center", padding: 60 }}><h3>Không tìm thấy đơn hàng</h3><Link to="/admin/orders" className="btn btn-primary">Quay lại danh sách</Link></div>;

  return (
    <div className="animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <div className="admin-order-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <button onClick={() => navigate("/admin/orders")} className="btn btn-ghost" style={{ padding: "8px 12px", borderRadius: 10 }}>←</button>
            <h2 style={{ fontSize: 28, fontWeight: 900, color: "var(--text-main)", margin: 0 }}>Chi tiết đơn hàng #{order.id}</h2>
          </div>
          <p style={{ color: "var(--text-dim)", fontSize: 14, fontWeight: 500, marginLeft: 52 }}>
            Ngày đặt: {new Date(order.createdAt || order.orderDate).toLocaleString("vi-VN")}
          </p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <select
            className="form-control"
            style={{ width: 200, fontWeight: 700 }}
            value={order.status}
            onChange={(e) => handleUpdateStatus(e.target.value)}
            disabled={updating}
          >
            <option value="pending">⏳ Chờ xử lý</option>
            <option value="shipping">📦 Đang giao hàng</option>
            <option value="completed">✅ Đã hoàn thành</option>
            <option value="cancelled">❌ Đã hủy</option>
          </select>
          <button className="btn btn-outline" onClick={() => window.print()}>🖨️ In hóa đơn</button>
        </div>
      </div>

      <div className="order-detail-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 32 }}>
        {/* Left: Product List */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", background: "#fcfdfe", fontWeight: 800 }}>
            Danh sách sản phẩm ({order.orderDetails?.length || 0})
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th style={{ textAlign: "right" }}>Giá</th>
                <th style={{ textAlign: "center" }}>Số lượng</th>
                <th style={{ textAlign: "right" }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {order.orderDetails?.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <img
                        src={getMainProductImage(item.product)}
                        onError={handleProductImageError}
                        alt=""
                        style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover", background: "#f1f5f9" }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: "var(--text-main)" }}>{item.product?.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-dim)" }}>SKU: PROD-{item.productId}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ textAlign: "right" }}>{formatPrice(item.unitPrice)}</td>
                  <td style={{ textAlign: "center", fontWeight: 700 }}>{item.quantity}</td>
                  <td style={{ textAlign: "right", fontWeight: 800, color: "var(--primary)" }}>{formatPrice(item.unitPrice * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
               <tr style={{ background: "#f8fafc" }}>
                  <td colSpan={3} style={{ textAlign: "right", fontWeight: 700, padding: 20 }}>Tổng giá trị đơn hàng:</td>
                  <td style={{ textAlign: "right", fontWeight: 900, fontSize: 20, color: "var(--primary)", padding: 20 }}>
                    {formatPrice(order.total)}
                  </td>
               </tr>
            </tfoot>
          </table>
        </div>

        {/* Right: Customer & Shipping Info */}
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <div className="card">
            <h4 style={{ margin: "0 0 20px 0", fontSize: 16, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>👤</span> Thông tin khách hàng
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 4, fontWeight: 600 }}>Người nhận</div>
                <div style={{ fontWeight: 700 }}>{order.recipientName || order.user?.fullName || `User #${order.userId}`}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 4, fontWeight: 600 }}>Thông tin liên hệ</div>
                <div style={{ fontWeight: 600 }}>Email: {order.recipientEmail || order.user?.email || "N/A"}</div>
                <div style={{ fontWeight: 600 }}>SĐT: {order.recipientPhone || "N/A"}</div>
              </div>
            </div>
          </div>

          <div className="card" style={{ background: "linear-gradient(to bottom right, #ffffff, #f0f9ff)" }}>
            <h4 style={{ margin: "0 0 20px 0", fontSize: 16, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>📍</span> Địa chỉ giao hàng
            </h4>
            <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--text-main)", fontWeight: 500 }}>
              {[order.shippingAddress, order.shippingCity].filter(Boolean).join(", ") || "Chưa có địa chỉ giao hàng cụ thể."}
            </div>
            <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px dashed var(--border)" }}>
               <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 8, fontWeight: 600 }}>Phương thức thanh toán</div>
               <div className="badge badge-info" style={{ fontSize: 12, padding: "6px 12px" }}>
                 {order.paymentMethod === "VNPAY" ? "VNPay" : "Thanh toán khi nhận hàng (COD)"} · {order.paymentStatus || "Pending"}
               </div>
            </div>
            {order.note && <p style={{ marginTop: 16, color: "var(--text-dim)" }}>Ghi chú: {order.note}</p>}
          </div>

          <div className="card" style={{ borderColor: "var(--primary)", background: "rgba(14, 165, 233, 0.02)" }}>
            <h4 style={{ margin: "0 0 16px 0", fontSize: 15, fontWeight: 800 }}>Ghi chú nội bộ</h4>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Thêm ghi chú cho nhân viên vận chuyển..."
              style={{ fontSize: 13 }}
            ></textarea>
            <button className="btn btn-primary" style={{ width: "100%", marginTop: 12, padding: "10px" }}>Lưu ghi chú</button>
          </div>
        </div>
      </div>
    </div>
  );
}