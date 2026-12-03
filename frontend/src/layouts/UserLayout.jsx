import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import categoryApi from "../api/categoryApi";
import brandApi from "../api/brandApi";

export default function UserLayout() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showCatMenu, setShowCatMenu] = useState(false);
  const [showBrandMenu, setShowBrandMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = String(user?.roleName || user?.role || "").toLowerCase().includes("admin") || user?.role === 1;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    categoryApi.getAll().then(d => setCategories(Array.isArray(d) ? d.slice(0, 8) : [])).catch(() => {});
    brandApi.getAll().then(d => setBrands(Array.isArray(d) ? d.slice(0, 8) : [])).catch(() => {});
  }, []);

  useEffect(() => {
    setShowCatMenu(false);
    setShowBrandMenu(false);
    setShowMobileMenu(false);
  }, [location.pathname]);

  const handleLogout = async () => { await logout(); navigate("/login"); };

  return (
    <div className="storefront-layout" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-dark)" }}>
      {/* ===== TOPBAR ===== */}
      <div style={{
        background: "linear-gradient(90deg, var(--primary), var(--accent))",
        color: "white",
        padding: "10px 5%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: 13,
        fontWeight: 500
      }} className="storefront-promo">
        <span>⚡ Miễn phí vận chuyển cho đơn hàng trên 500.000đ</span>
        {!user && (
          <div className="storefront-promo-links" style={{ display: "flex", gap: 24 }}>
            <Link to="/login" style={{ color: "white", textDecoration: "none", transition: "opacity 0.2s" }} onMouseEnter={(e) => e.target.style.opacity = 0.7} onMouseLeave={(e) => e.target.style.opacity = 1}>Đăng nhập</Link>
            <Link to="/register" style={{ color: "white", textDecoration: "none", transition: "opacity 0.2s" }} onMouseEnter={(e) => e.target.style.opacity = 0.7} onMouseLeave={(e) => e.target.style.opacity = 1}>Đăng ký</Link>
          </div>
        )}
      </div>

      {/* ===== MAIN NAVBAR ===== */}
      <nav className="storefront-nav" style={{
        position: "sticky",
        top: 0,
        zIndex: 1000,
        background: isScrolled ? "rgba(245, 249, 252, 0.98)" : "var(--bg-sidebar)",
        backdropFilter: "blur(20px)",
        borderBottom: `1px solid var(--border)`,
        transition: "all 0.3s ease",
        boxShadow: isScrolled ? "0 2px 8px var(--shadow)" : "none"
      }}>
        <div className="storefront-nav-inner" style={{ maxWidth: 1400, margin: "0 auto", padding: "0 5%", display: "flex", alignItems: "center", height: 72, gap: 40 }}>
          {/* LOGO */}
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, textDecoration: "none" }}>
            <div style={{
              width: 42, height: 42,
              background: "linear-gradient(135deg, var(--primary), var(--secondary))",
              borderRadius: 12,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 12px var(--primary-glow)",
              fontSize: 20
            }}>
              ⚡
            </div>
            <span style={{ fontSize: 20, fontWeight: 800, color: "var(--text-main)", letterSpacing: -0.5, fontFamily: "Space Grotesk" }}>
              ELECTRO<span style={{ color: "var(--primary)" }}>STORE</span>
            </span>
          </Link>

          {/* NAV LINKS */}
          <div className={`storefront-nav-links${showMobileMenu ? " is-open" : ""}`} style={{ display: "flex", alignItems: "center", gap: 4, flex: 1 }}>
            <Link to="/" className="nav-link-main">Trang chủ</Link>

            {/* CATEGORY DROPDOWN */}
            <div style={{ position: "relative" }}
              onMouseEnter={() => setShowCatMenu(true)}
              onMouseLeave={() => setShowCatMenu(false)}>
              <button className="nav-link-main nav-dropdown-btn" aria-expanded={showCatMenu} onClick={() => {
                setShowBrandMenu(false);
                setShowCatMenu(open => !open);
              }}>
                Danh mục
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              {showCatMenu && (
                <div style={{
                  position: "absolute", top: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)",
                  background: "var(--bg-card)", border: "1px solid var(--border-strong)",
                  borderRadius: 16, padding: 8, minWidth: 220,
                  boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
                  animation: "scale-in 0.15s ease-out", zIndex: 200
                }}>
                  {categories.length === 0
                    ? <div style={{ padding: "12px 16px", color: "var(--text-dim)", fontSize: 13 }}>Không có danh mục</div>
                    : categories.map(c => (
                      <Link key={c.id} to={`/category/${c.id}`} style={{
                        display: "block", padding: "10px 16px", borderRadius: 10,
                        color: "var(--text-main)", fontSize: 14, fontWeight: 500,
                        transition: "all 0.15s"
                      }} className="dropdown-item">
                        📂 {c.name}
                      </Link>
                    ))
                  }
                  <div style={{ borderTop: "1px solid var(--border)", margin: "8px 0 4px" }} />
                  <Link to="/category/all" style={{
                    display: "block", padding: "10px 16px", borderRadius: 10,
                    color: "var(--primary)", fontSize: 13, fontWeight: 600
                  }}>Xem tất cả →</Link>
                </div>
              )}
            </div>

            {/* BRAND DROPDOWN */}
            <div style={{ position: "relative" }}
              onMouseEnter={() => setShowBrandMenu(true)}
              onMouseLeave={() => setShowBrandMenu(false)}>
              <button className="nav-link-main nav-dropdown-btn" aria-expanded={showBrandMenu} onClick={() => {
                setShowCatMenu(false);
                setShowBrandMenu(open => !open);
              }}>
                Thương hiệu
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              {showBrandMenu && (
                <div style={{
                  position: "absolute", top: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)",
                  background: "var(--bg-card)", border: "1px solid var(--border-strong)",
                  borderRadius: 16, padding: 8, minWidth: 220,
                  boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
                  animation: "scale-in 0.15s ease-out", zIndex: 200
                }}>
                  {brands.length === 0
                    ? <div style={{ padding: "12px 16px", color: "var(--text-dim)", fontSize: 13 }}>Không có thương hiệu</div>
                    : brands.map(b => (
                      <Link key={b.id} to={`/brand/${b.id}`} style={{
                        display: "block", padding: "10px 16px", borderRadius: 10,
                        color: "var(--text-main)", fontSize: 14, fontWeight: 500
                      }} className="dropdown-item">
                        🏷️ {b.name}
                      </Link>
                    ))
                  }
                  <div style={{ borderTop: "1px solid var(--border)", margin: "8px 0 4px" }} />
                  <Link to="/brand/all" style={{
                    display: "block", padding: "10px 16px", borderRadius: 10,
                    color: "var(--primary)", fontSize: 13, fontWeight: 600
                  }}>Xem tất cả →</Link>
                </div>
              )}
            </div>

            <Link to="/" className="nav-link-main">Khuyến mãi</Link>
            <Link to="/" className="nav-link-main">Liên hệ</Link>
          </div>

          <button
            type="button"
            className="mobile-nav-toggle"
            aria-label={showMobileMenu ? "Đóng menu" : "Mở menu"}
            aria-expanded={showMobileMenu}
            onClick={() => {
              if (showMobileMenu) {
                setShowCatMenu(false);
                setShowBrandMenu(false);
              }
              setShowMobileMenu(!showMobileMenu);
            }}
          >
            {showMobileMenu ? "✕" : "☰"}
          </button>

          {/* RIGHT ACTIONS */}
          <div className="storefront-actions" style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
            {/* CART */}
            <Link to="/cart" style={{ position: "relative", color: "var(--text-muted)", transition: "color 0.2s" }} className="icon-btn">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              {cartCount > 0 && (
                <span style={{
                  position: "absolute", top: -8, right: -8,
                  background: "var(--accent)", color: "white",
                  borderRadius: "50%", width: 18, height: 18,
                  fontSize: 10, fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}>{cartCount > 99 ? "99+" : cartCount}</span>
              )}
            </Link>

            {user ? (
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                {isAdmin && (
                  <Link to="/admin" style={{
                    padding: "10px 18px",
                    background: "var(--primary)",
                    color: "white",
                    border: "none",
                    borderRadius: 10, fontSize: 13, fontWeight: 700,
                    textDecoration: "none",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }} className="admin-link">⚙️ Admin</Link>
                )}
                <button onClick={handleLogout} style={{
                  padding: "10px 18px",
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border)",
                  color: "var(--text-muted)",
                  borderRadius: 10, fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.2s"
                }} className="logout-link">🚪 Đăng xuất</button>
              </div>
            ) : (
              <Link to="/login" style={{
                padding: "10px 24px",
                background: "linear-gradient(135deg, var(--primary), var(--secondary))",
                color: "white",
                borderRadius: 10, fontSize: 14, fontWeight: 700,
                boxShadow: "0 4px 15px var(--primary-glow)",
                textDecoration: "none",
                transition: "all 0.2s",
                display: "inline-block"
              }} className="login-link">🔐 Đăng nhập</Link>
            )}
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer style={{
        background: "var(--bg-sidebar)",
        borderTop: "1px solid var(--border)",
        padding: "64px 5% 32px"
      }}>
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          <div className="storefront-footer-columns" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48, marginBottom: 48 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <div style={{ width: 40, height: 40, background: "linear-gradient(135deg, var(--primary), var(--secondary))", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                  ⚡
                </div>
                <span style={{ fontSize: 18, fontWeight: 800, color: "var(--text-main)", fontFamily: "Space Grotesk" }}>ELECTRO<span style={{ color: "var(--primary)" }}>STORE</span></span>
              </div>
              <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.7, maxWidth: 280 }}>
                Chuyên cung cấp thiết bị và linh kiện điện tử chính hãng, chất lượng cao với giá tốt nhất thị trường.
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                {["Facebook", "Zalo", "Youtube"].map(s => (
                  <div key={s} style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", fontSize: 18, transition: "all 0.2s"
                  }} onMouseEnter={(e) => e.currentTarget.style.background = "var(--primary)"} onMouseLeave={(e) => e.currentTarget.style.background = "var(--bg-surface)"}>{s[0]}</div>
                ))}
              </div>
            </div>
            {[
              { title: "Sản phẩm", links: ["Vi mạch & IC", "Cảm biến", "Module IoT", "Arduino & Pi", "Công cụ đo"] },
              { title: "Hỗ trợ", links: ["Hướng dẫn mua", "Chính sách đổi trả", "Bảo hành", "FAQ", "Liên hệ"] },
              { title: "Công ty", links: ["Giới thiệu", "Tuyển dụng", "Tin tức", "Chính sách BM", "Điều khoản"] },
            ].map(col => (
              <div key={col.title}>
                <h4 style={{ color: "var(--text-main)", marginBottom: 20, fontSize: 15, fontWeight: 700 }}>{col.title}</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {col.links.map(l => (
                    <a key={l} href="#" style={{ color: "var(--text-muted)", fontSize: 14, transition: "color 0.2s", textDecoration: "none" }}
                      onMouseEnter={(e) => e.target.style.color = "var(--primary)"} onMouseLeave={(e) => e.target.style.color = "var(--text-muted)"}>{l}</a>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* CERTIFICATIONS */}
          <div className="storefront-footer-bottom" style={{ borderTop: "1px solid var(--border)", paddingTop: 32, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <p style={{ color: "var(--text-dim)", fontSize: 13 }}>© 2026 ElectroStore. Tất cả quyền được bảo lưu.</p>
            <div style={{ display: "flex", gap: 24 }}>
              <span style={{ color: "var(--text-dim)", fontSize: 13 }}>💳 Thanh toán: VNPay | COD | Chuyển khoản</span>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        .nav-link-main {
          padding: 8px 14px;
          border-radius: 8px;
          color: var(--text-muted);
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s ease;
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
          text-decoration: none;
          white-space: nowrap;
        }
        .nav-link-main:hover {
          color: var(--primary);
          background: var(--bg-surface);
        }
        .nav-dropdown-btn {
          font-family: inherit;
        }
        .icon-btn:hover {
          color: var(--primary) !important;
        }
        .dropdown-item:hover {
          background: var(--bg-surface) !important;
          color: var(--primary) !important;
        }
        .footer-link:hover {
          color: var(--primary) !important;
        }
        .admin-link:hover, .login-link:hover {
          box-shadow: 0 8px 20px var(--primary-glow);
          transform: translateY(-2px);
        }
        .logout-link:hover {
          background: var(--primary) !important;
          color: white !important;
        }
      `}</style>
    </div>
  );
}
