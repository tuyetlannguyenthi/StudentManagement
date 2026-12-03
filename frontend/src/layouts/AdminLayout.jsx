import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

const menu = [
  { group: "TỔNG QUAN", items: [
    { name: "Dashboard", path: "/admin", icon: "📊" },
  ]},
  { group: "QUẢN LÝ KHO", items: [
    { name: "Sản phẩm", path: "/admin/products", icon: "📦" },
    { name: "Danh mục", path: "/admin/categories", icon: "📁" },
    { name: "Thương hiệu", path: "/admin/brands", icon: "🏷️" },
    { name: "Độ hiếm", path: "/admin/rarity", icon: "💎" },
  ]},
  { group: "BÁN HÀNG", items: [
    { name: "Đơn hàng", path: "/admin/orders", icon: "📜" },
    { name: "Voucher", path: "/admin/voucher", icon: "🎫" },
    { name: "Đánh giá", path: "/admin/review", icon: "⭐" },
  ]},
  { group: "HỆ THỐNG", items: [
    { name: "Người dùng", path: "/admin/users", icon: "👥" },
    { name: "Cài đặt", path: "/admin/setup", icon: "⚙️" },
  ]},
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 900);

  useEffect(() => {
    const handleResize = () => setSidebarOpen(window.innerWidth > 900);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isActive = useCallback((path) => {
    if (path === "/admin") return location.pathname === "/admin";
    return location.pathname.startsWith(path);
  }, [location.pathname]);

  const pageTitle = useMemo(() => {
    for (const group of menu) {
      for (const item of group.items) {
        if (isActive(item.path)) return item.name;
      }
    }
    return "Bảng điều khiển";
  }, [isActive]);

  return (
    <div className="admin-layout" style={{ display: "flex", minHeight: "100vh", background: "var(--bg-dark)", color: "var(--text-main)" }}>
      {isSidebarOpen && window.innerWidth <= 900 && (
        <button className="admin-sidebar-backdrop" aria-label="Đóng menu quản trị" onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={`admin-sidebar${isSidebarOpen ? " is-open" : ""}`} style={{
        width: isSidebarOpen ? 280 : 88,
        background: "var(--bg-sidebar)",
        borderRight: "1px solid var(--border)",
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        left: 0,
        height: "100vh",
        overflowX: "hidden",
        overflowY: "auto",
        zIndex: 100,
        boxShadow: "0 12px 30px rgba(30, 64, 175, 0.06)"
      }}>
        <div style={{
          padding: isSidebarOpen ? "24px 28px" : "24px 20px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          borderBottom: "1px solid var(--border)",
          minHeight: 80
        }}>
          <div style={{
            width: 44, height: 44, flexShrink: 0,
            background: "linear-gradient(135deg, var(--primary), var(--accent))",
            borderRadius: 12,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px var(--primary-glow)",
            fontSize: 22,
            color: "white"
          }}>
            SM
          </div>
          {isSidebarOpen && (
            <div style={{ overflow: "hidden", whiteSpace: "nowrap" }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: "var(--text-main)", letterSpacing: -0.5 }}>
                Student<span style={{ color: "var(--primary)" }}>Manager</span>
              </div>
              <div style={{ fontSize: 11, color: "var(--text-dim)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>Admin workspace</div>
            </div>
          )}
        </div>

        <nav style={{ flex: 1, padding: "24px 14px", overflowY: "auto", overflowX: "hidden" }}>
          {menu.map((group) => (
            <div key={group.group} style={{ marginBottom: 32 }}>
              {isSidebarOpen && (
                <div style={{
                  fontSize: 10, fontWeight: 800, color: "var(--text-dim)",
                  letterSpacing: 1.5, padding: "0 14px 12px",
                  textTransform: "uppercase", opacity: 0.7
                }}>{group.group}</div>
              )}
              {group.items.map((m) => {
                const active = isActive(m.path);
                return (
                  <Link key={m.path} to={m.path} style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: isSidebarOpen ? "12px 16px" : "14px",
                    marginBottom: 6,
                    borderRadius: 14,
                    color: active ? "white" : "var(--text-muted)",
                    background: active ? "linear-gradient(135deg, var(--primary), var(--accent))" : "transparent",
                    fontWeight: active ? 700 : 500,
                    fontSize: 14,
                    transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
                    boxShadow: active ? "0 4px 12px var(--primary-glow)" : "none",
                    justifyContent: isSidebarOpen ? "flex-start" : "center",
                    textDecoration: "none",
                    position: "relative"
                  }} title={!isSidebarOpen ? m.name : ""} className="sidebar-link" onClick={() => { if (window.innerWidth <= 900) setSidebarOpen(false); }}>
                    <span style={{ fontSize: 20, flexShrink: 0 }}>{m.icon}</span>
                    {isSidebarOpen && <span>{m.name}</span>}
                    {active && !isSidebarOpen && (
                      <div style={{ position: "absolute", right: 0, width: 4, height: 20, background: "white", borderRadius: "4px 0 0 4px" }} />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* USER PROFILE */}
        <div style={{
          padding: isSidebarOpen ? "20px 24px" : "20px 14px",
          borderTop: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: "rgba(255,255,255,0.4)"
        }}>
          <div style={{
            width: 44, height: 44, flexShrink: 0,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #5ba8d8, #7b9dc8)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, fontWeight: 800, color: "white",
            border: "2px solid white", boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
          }}>
            {user?.email?.[0]?.toUpperCase() || "A"}
          </div>
          {isSidebarOpen && (
            <>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-main)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {user?.email || "Admin"}
                </div>
                <div style={{ fontSize: 11, color: "var(--text-dim)", fontWeight: 500 }}>Super Administrator</div>
              </div>
              <button onClick={handleLogout} style={{
                background: "rgba(239, 68, 68, 0.08)", color: "var(--danger)",
                border: "1px solid rgba(239, 68, 68, 0.15)", cursor: "pointer",
                width: 36, height: 36, borderRadius: 10,
                transition: "all 0.2s", fontSize: 16, display: "flex",
                alignItems: "center", justifyContent: "center"
              }} title="Đăng xuất" className="logout-btn">
                🚪
              </button>
            </>
          )}
        </div>
      </aside>

      <main className="admin-main" style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        marginLeft: isSidebarOpen ? 280 : 88,
        transition: "margin-left 0.3s cubic-bezier(0.4,0,0.2,1)",
        minHeight: "100vh"
      }}>
        <header className="admin-header" style={{
          height: 80,
          background: "var(--bg-card)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 40px",
          position: "sticky",
          top: 0,
          zIndex: 90,
          boxShadow: "0 4px 12px rgba(91, 168, 216, 0.06)"
        }}>
          <div className="admin-header-title" style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
              cursor: "pointer",
              width: 44, height: 44,
              borderRadius: 12,
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s",
              fontSize: 20
            }} className="toggle-btn">
              {isSidebarOpen ? "⇠" : "⇢"}
            </button>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 900, color: "var(--text-main)", margin: 0, letterSpacing: -0.5 }}>{pageTitle}</h1>
              <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 2, fontWeight: 500 }}>
                Trang quản trị / <span style={{ color: "var(--primary)" }}>{pageTitle}</span>
              </div>
            </div>
          </div>

          <div className="admin-header-actions" style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Link to="/" target="_blank" style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "11px 20px",
              background: "white",
              color: "var(--primary)",
              border: "1px solid var(--primary)",
              borderRadius: 12, fontSize: 14, fontWeight: 700,
              textDecoration: "none",
              cursor: "pointer",
              transition: "all 0.2s"
            }} className="view-site-btn">
              <span>🌐</span> Trang người dùng
            </Link>

            <div style={{
              width: 44, height: 44, borderRadius: "50%",
              background: "linear-gradient(135deg, #5ba8d8, #7b9dc8)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, fontWeight: 800, color: "white", cursor: "pointer",
              border: "2px solid white", boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
            }}>
              {user?.email?.[0]?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        <div className="admin-content animate-fade-in" style={{ padding: "40px", flex: 1, background: "var(--bg-dark)" }}>
          <div style={{ maxWidth: "1600px", margin: "0 auto" }}>
            <Outlet />
          </div>
        </div>
      </main>

      <style>{`
        .sidebar-link:hover {
          background: rgba(91, 168, 216, 0.08) !important;
          color: var(--primary) !important;
          transform: translateX(4px);
        }
        .toggle-btn:hover {
          background: var(--border) !important;
          color: var(--primary) !important;
        }
        .logout-btn:hover {
          background: var(--danger) !important;
          color: white !important;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }
        .view-site-btn:hover {
          background: var(--primary) !important;
          color: white !important;
          box-shadow: 0 4px 12px var(--primary-glow);
        }

        .animate-fade-in {
          animation: fadeIn 0.4s cubic-bezier(0.4,0,0.2,1);
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Modern scrollbar for sidebar */
        aside::-webkit-scrollbar { width: 4px; }
        aside::-webkit-scrollbar-track { background: transparent; }
        aside::-webkit-scrollbar-thumb { background: rgba(91, 168, 216, 0.1); border-radius: 10px; }
        aside:hover::-webkit-scrollbar-thumb { background: rgba(91, 168, 216, 0.3); }
      `}</style>
    </div>
  );
}