import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import productApi from "../api/productApi";
import categoryApi from "../api/categoryApi";
import brandApi from "../api/brandApi";
import { useCart } from "../context/CartContext";
import { getMainProductImage, handleProductImageError, PRODUCT_IMAGE_FALLBACK } from "../utils/image";

const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeFilter, setActiveFilter] = useState("newest");
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      productApi.getAll({ sort: "newest" }),
      categoryApi.getAll(),
      brandApi.getAll()
    ]).then(([p, c, b]) => {
      setProducts(Array.isArray(p) ? p.slice(0, 8) : []);
      setCategories(Array.isArray(c) ? c.slice(0, 6) : []);
      setBrands(Array.isArray(b) ? b.slice(0, 6) : []);
    }).catch(err => {
      console.error("Home page data error:", err);
      setLoadError("Không thể tải dữ liệu cửa hàng. Vui lòng tải lại trang để thử lại.");
    }).finally(() => setLoading(false));
  }, []);

  const handleFilter = (f) => {
    setActiveFilter(f);
    productApi.getAll({ sort: f })
      .then(d => setProducts(Array.isArray(d) ? d.slice(0, 8) : []))
      .catch(err => {
        console.error("Product filter error:", err);
        setLoadError("Không thể tải danh sách sản phẩm. Vui lòng thử lại.");
      });
  };

  const categoryIcons = ["🔌","💡","🔧","📡","🔋","🖥️"];

  return (
    <div style={{ background: "var(--bg-dark)", color: "var(--text-main)" }}>

      {/* ===== HERO SECTION ===== */}
      <section style={{
        minHeight: "85vh", display: "flex", alignItems: "center",
        padding: "80px 5%", position: "relative", overflow: "hidden"
      }}>
        <div style={{
          position: "absolute", top: "-10%", right: "-5%", width: "600px", height: "600px",
          background: "radial-gradient(circle, rgba(14, 165, 233, 0.1) 0%, transparent 70%)", zIndex: 0
        }} />

        <div className="home-hero-grid" style={{ maxWidth: 1200, margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 60, alignItems: "center", position: "relative", zIndex: 1 }}>
          <div className="animate-fade-up">
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px",
              background: "rgba(14, 165, 233, 0.08)", border: "1px solid rgba(14, 165, 233, 0.2)",
              borderRadius: 100, marginBottom: 24
            }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--primary)", boxShadow: "0 0 10px var(--primary)" }} />
              <span style={{ fontSize: 12, fontWeight: 800, color: "var(--primary)", letterSpacing: 1, textTransform: "uppercase" }}>Chuyên Gia Linh Kiện Điện Tử</span>
            </div>

            <h1 style={{ fontSize: "clamp(48px, 6vw, 72px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 24, letterSpacing: -2 }}>
              Nâng tầm dự án<br />
              <span style={{ color: "var(--primary)" }}>với linh kiện</span> chuẩn<br />
              <span style={{ color: "var(--text-dim)" }}>quốc tế.</span>
            </h1>

            <p style={{ fontSize: 18, color: "var(--text-muted)", marginBottom: 40, lineHeight: 1.6, maxWidth: 540 }}>
              Sở hữu ngay các loại IC, Vi mạch, Module IoT và Cảm biến chính hãng từ các nhà sản xuất hàng đầu. Cam kết chất lượng và giá thành tối ưu nhất.
            </p>

            <div style={{ display: "flex", gap: 16 }}>
              <button onClick={() => document.getElementById("products-section").scrollIntoView({ behavior: "smooth" })} className="btn btn-primary" style={{ padding: "16px 40px", fontSize: 16, fontWeight: 800 }}>
                Mua Sắm Ngay 🚀
              </button>
              <Link to="/category/all" className="btn btn-outline" style={{ padding: "16px 32px", fontSize: 16, fontWeight: 700 }}>
                Xem Danh Mục
              </Link>
            </div>
          </div>

          <div className="animate-fade-in" style={{ position: "relative" }}>
            <div style={{
              width: "100%", height: "450px", background: "white", borderRadius: "32px",
              boxShadow: "0 30px 100px rgba(0,0,0,0.1)", border: "1px solid var(--border)",
              display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden"
            }}>
              {products[0] ? (
                <img src={getMainProductImage(products[0]) || PRODUCT_IMAGE_FALLBACK} alt="Featured" onError={handleProductImageError} style={{ width: "80%", height: "80%", objectFit: "contain" }} />
              ) : (
                <div style={{ fontSize: 120 }}>📦</div>
              )}
            </div>
            <div style={{
              position: "absolute", bottom: "-30px", left: "-30px", padding: "20px",
              background: "white", borderRadius: "20px", boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
              border: "1px solid var(--border)", display: "flex", gap: 12, alignItems: "center"
            }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "var(--success)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>✨</div>
              <div>
                <div style={{ fontWeight: 800, color: "var(--text-main)" }}>100% Chính hãng</div>
                <div style={{ fontSize: 12, color: "var(--text-dim)" }}>Bảo hành dài hạn</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section style={{ padding: "80px 5%", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }}>
          <div>
            <h2 style={{ fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>Danh Mục <span style={{ color: "var(--primary)" }}>Nổi Bật</span></h2>
            <p style={{ color: "var(--text-dim)", fontWeight: 500 }}>Tìm kiếm linh kiện theo nhu cầu của bạn</p>
          </div>
          <Link to="/category/all" style={{ color: "var(--primary)", fontWeight: 800, textDecoration: "none" }}>Xem tất cả →</Link>
        </div>

        <div className="home-category-grid" style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 20 }}>
          {categories.map((c, i) => (
            <Link key={c.id} to={`/category/${c.id}`} style={{
              background: "white", padding: "32px 16px", borderRadius: "24px",
              textAlign: "center", textDecoration: "none", border: "1px solid var(--border)",
              transition: "all 0.3s"
            }} className="hover-lift">
              <div style={{ fontSize: 40, marginBottom: 16 }}>{categoryIcons[i] || "📁"}</div>
              <div style={{ fontWeight: 800, color: "var(--text-main)", fontSize: 15 }}>{c.name}</div>
              <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 4 }}>{c.products?.length || 0} sản phẩm</div>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== PRODUCTS SECTION ===== */}
      <section id="products-section" style={{ padding: "80px 5%", maxWidth: 1200, margin: "0 auto" }}>
        <div className="home-products-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40 }}>
          <h2 style={{ fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>Sản phẩm <span style={{ color: "var(--primary)" }}>Mới Nhất</span></h2>
          <div style={{ display: "flex", gap: 8, background: "white", padding: "4px", borderRadius: "12px", border: "1px solid var(--border)" }}>
            {[["newest","Mới nhất"], ["price_asc","Giá thấp"], ["price_desc","Giá cao"]].map(([v, l]) => (
              <button key={v} onClick={() => handleFilter(v)} style={{
                padding: "8px 16px", borderRadius: "8px", border: "none", fontSize: 13, fontWeight: 700,
                background: activeFilter === v ? "var(--primary)" : "transparent",
                color: activeFilter === v ? "white" : "var(--text-dim)",
                cursor: "pointer", transition: "all 0.2s"
              }}>{l}</button>
            ))}
          </div>
        </div>

        {loadError && (
          <div role="alert" style={{ marginBottom: 24, padding: 16, borderRadius: 12, color: "var(--danger)", background: "rgba(220, 38, 38, 0.08)" }}>
            {loadError}
          </div>
        )}

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <div className="home-product-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
            {products.map((p) => (
              <div key={p.id} className="card hover-lift" style={{
                padding: 0, overflow: "hidden", cursor: "pointer", display: "flex", flexDirection: "column"
              }} onClick={() => navigate(`/products/${p.id}`)}>
                <div style={{ height: 220, background: "#f8fafc", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
                  <img src={getMainProductImage(p) || PRODUCT_IMAGE_FALLBACK} alt={p.name} onError={handleProductImageError} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                  {p.rarity && (
                    <div style={{ position: "absolute", top: 12, left: 12 }}>
                      <span className="badge" style={{ background: "rgba(14, 165, 233, 0.9)", color: "white", fontSize: 10 }}>{p.rarity.name}</span>
                    </div>
                  )}
                </div>
                <div style={{ padding: 20, flex: 1, display: "flex", flexDirection: "column" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--primary)", textTransform: "uppercase", marginBottom: 4 }}>{p.brand?.name || "Linh kiện"}</div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: "var(--text-main)", marginBottom: 12, lineHeight: 1.4 }}>{p.name}</h3>
                  <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 900, color: "var(--text-main)" }}>{formatPrice(p.price)}</div>
                    <button onClick={(e) => { e.stopPropagation(); addToCart(p); }} style={{
                      width: 36, height: 36, borderRadius: 10, background: "var(--primary)", color: "white",
                      border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center"
                    }}>
                      <span style={{ fontSize: 20, fontWeight: 700 }}>+</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ===== BRANDS ===== */}
      <section style={{ padding: "60px 5%", background: "rgba(14, 165, 233, 0.03)", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-around", alignItems: "center", opacity: 0.6, filter: "grayscale(1)" }}>
          {brands.map(b => (
            <div key={b.id} style={{ fontSize: 24, fontWeight: 900, color: "var(--text-dim)" }}>
              {b.name.toUpperCase()}
            </div>
          ))}
        </div>
      </section>

      <style>{`
        .hover-lift:hover { transform: translateY(-8px); border-color: var(--primary) !important; box-shadow: 0 20px 40px rgba(0,0,0,0.08) !important; }
      `}</style>
    </div>
  );
}