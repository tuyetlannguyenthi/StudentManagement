import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import categoryApi from "../../api/categoryApi";
import productApi from "../../api/productApi";
import { useCart } from "../../context/CartContext";
import { getMainProductImage, handleProductImageError } from "../../utils/image";
const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

export default function CategoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    categoryApi.getAll().then(d => setCategories(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id || id === "all") {
      productApi.getAll({ sort }).then(d => { setProducts(Array.isArray(d) ? d : []); setCategory(null); }).finally(() => setLoading(false));
      return;
    }
    setLoading(true);
    Promise.all([categoryApi.getById(id), productApi.getByCategory(id)])
      .then(([cat, prods]) => { setCategory(cat); setProducts(Array.isArray(prods) ? prods : []); })
      .finally(() => setLoading(false));
  }, [id, sort]);

  const filtered = products;

  return (
    <div style={{ background: "var(--bg-dark)", minHeight: "100vh" }}>
      {/* HEADER BANNER */}
      <div style={{ background: "linear-gradient(135deg,rgba(0,212,255,0.1),rgba(0,102,255,0.06))", borderBottom: "1px solid var(--border)", padding: "60px 5% 40px" }}>
        <div style={{ maxWidth: 1300, margin: "0 auto" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16, fontSize: 13, color: "var(--text-dim)" }}>
            <Link to="/" style={{ color: "var(--text-dim)" }}>Trang chủ</Link>
            <span>/</span>
            <span style={{ color: "var(--text-muted)" }}>{category?.name || "Tất cả sản phẩm"}</span>
          </div>
          <h1 style={{ fontSize: 40, fontWeight: 900, fontFamily: "Space Grotesk", marginBottom: 8 }}>
            {category?.name || "Tất cả sản phẩm"}
            <span style={{ fontSize: 18, fontWeight: 400, color: "var(--text-muted)", marginLeft: 16 }}>({filtered.length} sản phẩm)</span>
          </h1>
          {category?.description && <p style={{ color: "var(--text-muted)", fontSize: 15, maxWidth: 600 }}>{category.description}</p>}
        </div>
      </div>

      <div className="catalog-layout" style={{ maxWidth: 1300, margin: "0 auto", padding: "40px 5%", display: "grid", gridTemplateColumns: "260px 1fr", gap: 40 }}>
        {/* SIDEBAR FILTERS */}
        <div>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 20, padding: 24, marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: "var(--text-main)" }}>📁 Danh mục</h3>
            <Link to="/category/all" style={{ display: "block", padding: "9px 12px", borderRadius: 10, marginBottom: 4, color: !id || id === "all" ? "var(--primary)" : "var(--text-muted)", background: !id || id === "all" ? "rgba(0,212,255,0.1)" : "transparent", fontWeight: 600, fontSize: 14 }}>
              Tất cả sản phẩm
            </Link>
            {categories.map(c => (
              <Link key={c.id} to={`/category/${c.id}`} style={{
                display: "block", padding: "9px 12px", borderRadius: 10, marginBottom: 4,
                color: String(id) === String(c.id) ? "var(--primary)" : "var(--text-muted)",
                background: String(id) === String(c.id) ? "rgba(0,212,255,0.1)" : "transparent",
                fontWeight: String(id) === String(c.id) ? 600 : 400, fontSize: 14, transition: "all 0.2s"
              }} className="cat-filter-link">
                {c.name}
              </Link>
            ))}
          </div>

          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 20, padding: 24 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: "var(--text-main)" }}>💰 Sắp xếp</h3>
            {[["newest","Mới nhất"],["price_asc","Giá tăng dần"],["price_desc","Giá giảm dần"],["name","Tên A-Z"]].map(([v, l]) => (
              <label key={v} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", cursor: "pointer" }}>
                <input type="radio" name="sort" value={v} checked={sort === v} onChange={() => setSort(v)}
                  style={{ accentColor: "var(--primary)" }} />
                <span style={{ fontSize: 14, color: sort === v ? "var(--primary)" : "var(--text-muted)", fontWeight: sort === v ? 600 : 400 }}>{l}</span>
              </label>
            ))}
          </div>
        </div>

        {/* PRODUCTS */}
        <div>
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: 80 }}><div className="loading-spinner" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📦</div>
              <div className="empty-state-title">Không có sản phẩm trong danh mục này</div>
              <div className="empty-state-desc">Hãy thử danh mục khác</div>
            </div>
          ) : (
            <div className="catalog-product-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 20 }}>
              {filtered.map(p => {
                const img = getMainProductImage(p);
                return (
                  <div key={p.id} className="product-card-user" onClick={() => navigate(`/products/${p.id}`)}>
                    <div style={{ height: 200, background: "var(--bg-surface)", position: "relative", overflow: "hidden" }}>
                      {img
                        ? <img src={img} alt={p.name} className="product-card-img" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={handleProductImageError} />
                        : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50 }}>📦</div>
                      }
                    </div>
                    <div style={{ padding: 16 }}>
                      {p.brand?.name && <div style={{ fontSize: 11, color: "var(--primary)", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>{p.brand.name}</div>}
                      <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8, color: "var(--text-main)", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.name}</h3>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 16, fontWeight: 800, color: "var(--primary)" }}>{formatPrice(p.price)}</span>
                        <button onClick={e => { e.stopPropagation(); addToCart(p); }} style={{
                          padding: "6px 14px", borderRadius: 8,
                          background: "linear-gradient(135deg,#00d4ff,#0066ff)",
                          color: "#050914", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12
                        }}>+ Giỏ</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <style>{`.cat-filter-link:hover { background: rgba(0,212,255,0.06) !important; color: var(--text-main) !important; }`}</style>
    </div>
  );
}
