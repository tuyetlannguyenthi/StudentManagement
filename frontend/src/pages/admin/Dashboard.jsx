import { useState, useEffect } from "react";
import productApi from "../../api/productApi";
import categoryApi from "../../api/categoryApi";
import orderApi from "../../api/orderApi";
import userApi from "../../api/userApi";

const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, categories: 0, orders: 0, users: 0, revenue: 0 });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setLoading(true);
    setLoadError("");
    Promise.all([
      productApi.getAllAdmin(),
      categoryApi.getAll(),
      orderApi.getAll(),
      userApi.getAll()
    ]).then(([p, c, o, u]) => {
      const allProducts = Array.isArray(p) ? p : [];
      const allOrders = Array.isArray(o) ? o : [];
      const paidOrders = allOrders.filter(order =>
        String(order.paymentStatus || "").toLowerCase() === "paid"
      );
      const revenue = paidOrders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
      setOrders(allOrders.sort((a, b) =>
        new Date(b.createdAt || b.orderDate || 0) - new Date(a.createdAt || a.orderDate || 0)
      ));
      setStats({
        products: allProducts.filter(product => Number(product.status) === 1).length,
        categories: Array.isArray(c) ? c.length : 0,
        orders: allOrders.length,
        users: Array.isArray(u) ? u.length : 0,
        revenue
      });
    }).catch(err => {
      console.error("Dashboard data error:", err);
      setLoadError("Không thể tải thống kê. Vui lòng thử tải lại.");
    })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const orderStatuses = orders.reduce((counts, order) => {
    const rawStatus = String(order.status || "").toLowerCase();
    const status = {
      processing: "Pending",
      shipped: "Shipping"
    }[rawStatus] || (rawStatus ? rawStatus[0].toUpperCase() + rawStatus.slice(1) : "Không xác định");
    counts[status] = (counts[status] || 0) + 1;
    return counts;
  }, {});
  const recentOrders = orders.slice(0, 5);

  const cards = [
    { label: "Doanh thu đã thanh toán", value: formatPrice(stats.revenue), icon: "💰", color: "#0ea5e9", desc: "Tổng giá trị đơn đã thanh toán" },
    { label: "Đơn hàng", value: stats.orders, icon: "📦", color: "#10b981", desc: "Tổng số đơn đã đặt" },
    { label: "Sản phẩm đang bán", value: stats.products, icon: "🔌", color: "#f59e0b", desc: "Sản phẩm hiển thị trên cửa hàng" },
    { label: "Người dùng", value: stats.users, icon: "👥", color: "#6366f1", desc: "Thành viên đăng ký" },
  ];

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
      <div className="loading-spinner"></div>
    </div>
  );

  if (loadError) return (
    <div role="alert" className="card" style={{ padding: 32, color: "var(--danger)" }}>
      <p>{loadError}</p>
      <button className="btn btn-outline" style={{ marginTop: 16 }} onClick={() => setRefreshKey(key => key + 1)}>
        Thử tải lại
      </button>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 32, fontWeight: 900, color: "var(--text-main)", letterSpacing: -1 }}>Thống kê tổng quan</h2>
        <p style={{ color: "var(--text-dim)", fontSize: 15, marginTop: 4, fontWeight: 500 }}>Chào mừng trở lại! Đây là tình hình kinh doanh của bạn hôm nay.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, marginBottom: 48 }}>
        {cards.map((card, i) => (
          <div key={i} className="card" style={{ padding: 28, position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div style={{ width: 60, height: 60, borderRadius: 16, background: `${card.color}10`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
                {card.icon}
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-dim)", padding: "4px 10px", background: "var(--bg-surface)", borderRadius: 99 }}>
                Dữ liệu thực
              </div>
            </div>
            <div style={{ fontSize: 13, color: "var(--text-dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>{card.label}</div>
            <div style={{ fontSize: 32, fontWeight: 900, color: "var(--text-main)", letterSpacing: -0.5, marginBottom: 8 }}>{card.value}</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 500 }}>{card.desc}</div>
            <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 4, background: card.color, opacity: 0.6 }}></div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 32 }}>
        <div className="card" style={{ padding: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
            <h3 style={{ fontSize: 20, fontWeight: 800 }}>Trạng thái đơn hàng</h3>
          </div>
          <div style={{ minHeight: 220, background: "var(--bg-surface)", borderRadius: 20, padding: 24 }}>
            {Object.entries(orderStatuses).length === 0 ? (
              <p style={{ color: "var(--text-dim)" }}>Chưa có dữ liệu đơn hàng.</p>
            ) : Object.entries(orderStatuses).map(([status, count]) => (
              <div key={status} style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
                  <span>{status}</span>
                  <strong>{count}</strong>
                </div>
                <div style={{ height: 8, background: "var(--border)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(count / stats.orders) * 100}%`, background: "var(--primary)", borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 32 }}>Hoạt động mới</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {recentOrders.length === 0 ? (
              <p style={{ color: "var(--text-dim)" }}>Chưa có hoạt động đơn hàng.</p>
            ) : recentOrders.map((order) => {
              const createdAt = order.createdAt || order.orderDate;
              const createdAtLabel = createdAt && !Number.isNaN(new Date(createdAt).getTime())
                ? new Date(createdAt).toLocaleString("vi-VN")
                : "Thời gian không xác định";
              const rawStatus = String(order.status || "").toLowerCase();
              const status = { processing: "Pending", shipped: "Shipping" }[rawStatus] ||
                (rawStatus ? rawStatus[0].toUpperCase() + rawStatus.slice(1) : "Không rõ trạng thái");
              return (
                <div key={order.id} style={{ display: "flex", gap: 16 }}>
                  <div style={{ width: 12, height: 12, borderRadius: "50%", background: "var(--primary)", marginTop: 4, flexShrink: 0 }}></div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-main)" }}>Đơn hàng #{order.id} · {status}</div>
                    <div style={{ fontSize: 12, color: "var(--text-dim)", fontWeight: 500 }}>{createdAtLabel}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <a href="/admin/orders" className="btn btn-outline" style={{ display: "block", textAlign: "center", width: "100%", marginTop: 32, fontSize: 14 }}>Quản lý đơn hàng</a>
        </div>
      </div>
    </div>
  );
}