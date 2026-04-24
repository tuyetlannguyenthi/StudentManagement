import { Link, Outlet, useLocation } from "react-router-dom";
import { useState } from "react";

export default function AdminLayout() {
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-dark)" }}>
      {/* SIDEBAR */}
      <aside 
        style={{ 
          width: isSidebarOpen ? 280 : 80, 
          background: "var(--bg-sidebar)",
          borderRight: "1px solid var(--border)",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          display: "flex",
          flexDirection: "column",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
          zIndex: 100
        }}
      >
        <div style={{ padding: "24px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ 
            width: 40, 
            height: 40, 
            background: "linear-gradient(135deg, var(--primary), var(--primary-hover))",
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}>
            <span style={{ fontSize: 20, fontWeight: "bold", color: "white" }}>A</span>
          </div>
          {isSidebarOpen && <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-main)", letterSpacing: "-0.5px" }}>ADMIN PANEL</h2>}
        </div>

        <nav style={{ flex: 1, padding: "12px" }}>
          {menu.map((m) => {
            const active = location.pathname === m.path;
            return (
              <Link
                key={m.path}
                to={m.path}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 16px",
                  marginBottom: "4px",
                  borderRadius: "12px",
                  color: active ? "var(--text-main)" : "var(--text-muted)",
                  background: active ? "rgba(56, 189, 248, 0.1)" : "transparent",
                  fontWeight: active ? 600 : 400,
                  transition: "all 0.2s ease",
                  border: active ? "1px solid rgba(56, 189, 248, 0.2)" : "1px solid transparent"
                }}
                title={m.name}
              >
                <div style={{ fontSize: "20px", color: active ? "var(--primary)" : "inherit" }}>
                  {m.icon}
                </div>
                {isSidebarOpen && <span>{m.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: "20px", borderTop: "1px solid var(--border)" }}>
           {isSidebarOpen && (
             <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#1e293b" }} />
                <div>
                   <div style={{ fontSize: 14, fontWeight: 600 }}>Admin User</div>
                   <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Super Admin</div>
                </div>
             </div>
           )}
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* HEADER */}
        <header 
          style={{ 
            height: 70, 
            background: "rgba(2, 6, 23, 0.8)", 
            backdropFilter: "blur(8px)",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 32px",
            position: "sticky",
            top: 0,
            zIndex: 90
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
             <button 
              onClick={() => setSidebarOpen(!isSidebarOpen)}
              style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
             >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
             </button>
             <div style={{ position: "relative" }}>
                <input 
                  type="text" 
                  placeholder="Search anything..." 
                  style={{ 
                    background: "#0f172a", 
                    border: "1px solid var(--border)", 
                    borderRadius: 20, 
                    padding: "8px 16px 8px 40px",
                    color: "white",
                    width: 300
                  }}
                />
                <div style={{ position: "absolute", left: 14, top: 10, color: "var(--text-muted)" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                </div>
             </div>
          </div>
          
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
             <div style={{ color: "var(--text-muted)", cursor: "pointer" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
             </div>
             <div style={{ height: 32, width: 1, background: "var(--border)" }} />
             <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-main)", cursor: "pointer" }}>
                <span>EN</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
             </div>
          </div>
        </header>

        {/* CONTENT */}
        <div style={{ padding: 32, flex: 1, overflowY: "auto" }} className="animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const menu = [
  { name: "Dashboard", path: "/admin", icon: "📊" },
  { name: "Products", path: "/admin/products", icon: "📦" },
  { name: "Product Images", path: "/admin/product-images", icon: "🖼️" },
  { name: "Categories", path: "/admin/categories", icon: "📁" },
  { name: "Brands", path: "/admin/brands", icon: "🏷️" },
  { name: "Users", path: "/admin/users", icon: "👥" },
  { name: "Orders", path: "/admin/orders", icon: "📜" },
  { name: "Cart", path: "/admin/cart", icon: "🛒" },
  { name: "Voucher", path: "/admin/voucher", icon: "🎫" },
  { name: "Wishlist", path: "/admin/wishlist", icon: "❤️" },
  { name: "Review", path: "/admin/review", icon: "⭐" },
  { name: "Rarity", path: "/admin/rarity", icon: "💎" },
  { name: "Payment", path: "/admin/payment", icon: "💳" },
  { name: "Address", path: "/admin/address", icon: "📍" },
];