import StatCard from "../../components/StatCard";
import useFetch from "../../hooks/useFetch";
import productApi from "../../api/productApi";
import orderApi from "../../api/orderApi";
import userApi from "../../api/userApi";

export default function Dashboard() {
  // Fetch stats
  const { data: products, loading: loadingProducts } = useFetch(productApi.getAll, []);
  const { data: orders, loading: loadingOrders } = useFetch(orderApi.getAll, []);
  const { data: users, loading: loadingUsers } = useFetch(userApi.getAll, []);

  // Calculate revenue
  const revenue = Array.isArray(orders)
    ? orders.reduce((sum, o) => sum + (o.total || 0), 0)
    : 0;

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Dashboard Overview</h1>
        <p style={{ color: "var(--text-muted)" }}>Welcome back! Here's what's happening today.</p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 24,
          marginBottom: 32,
        }}
      >
        <StatCard
          title="Total Products"
          value={loadingProducts ? "..." : products?.length || 0}
          icon="📦"
          color="#38bdf8"
          trend="+12% from last month"
        />
        <StatCard
          title="Total Orders"
          value={loadingOrders ? "..." : orders?.length || 0}
          icon="📜"
          color="#f59e0b"
          trend="+5% from last week"
        />
        <StatCard
          title="Total Users"
          value={loadingUsers ? "..." : users?.length || 0}
          icon="👥"
          color="#10b981"
          trend="+20% from yesterday"
        />
        <StatCard
          title="Total Revenue"
          value={loadingOrders ? "..." : `$${revenue.toLocaleString()}`}
          icon="💰"
          color="#ef4444"
          trend="+15% from last month"
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
         <div className="glass-card" style={{ padding: 24, minHeight: 400 }}>
            <h3 style={{ marginBottom: 20 }}>Revenue Statistics</h3>
            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
               [Chart Placeholder - Install Recharts for better visuals]
            </div>
         </div>
         <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ marginBottom: 20 }}>Recent Activities</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
               {[1,2,3,4,5].map(i => (
                 <div key={i} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--primary)" }} />
                    <div style={{ flex: 1 }}>
                       <div style={{ fontSize: 14 }}>New order #321{i} placed</div>
                       <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{i} hours ago</div>
                    </div>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
}