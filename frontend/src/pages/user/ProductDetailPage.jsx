import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import productApi from "../../api/productApi";
import { useCart } from "../../context/CartContext";
import { getImageUrl, getProductImages, handleProductImageError } from "../../utils/image";

const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState("desc");

  useEffect(() => {
    setLoading(true);
    productApi.getById(id)
      .then(d => { setProduct(d); setActiveImg(0); })
      .catch(() => navigate("/"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <div className="loading-spinner"></div>
    </div>
  );

  if (!product) return null;

  const images = getProductImages(product);
  const mainImgUrl = images.length > 0
    ? getImageUrl(images[activeImg])
    : null;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const specs = [
    { label: "Danh mục", value: product.category?.name || "N/A" },
    { label: "Thương hiệu", value: product.brand?.name || "No Brand" },
    { label: "Độ hiếm", value: product.rarity?.name || "Standard" },
    { label: "Mã sản phẩm", value: `#PROD-${product.id}` },
    { label: "Tồn kho", value: `${product.quantity} sản phẩm` },
  ];

  return (
    <div className="animate-fade-in" style={{ padding: "40px 0", background: "var(--bg-dark)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
        {/* Breadcrumb */}
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 32, fontSize: 13, fontWeight: 500, color: "var(--text-dim)" }}>
          <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>Trang chủ</Link>
          <span>/</span>
          {product.category && <Link to={`/category/${product.categoryId}`} style={{ color: "inherit", textDecoration: "none" }}>{product.category.name}</Link>}
          {product.category && <span>/</span>}
          <span style={{ color: "var(--primary)", fontWeight: 700 }}>{product.name}</span>
        </div>

        {/* Product Section */}
        <div className="product-detail-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, marginBottom: 60 }}>
          {/* Images Gallery */}
          <div>
            <div style={{
              background: "white",
              border: "1px solid var(--border)",
              borderRadius: 24,
              height: 500,
              display: "flex", alignItems: "center", justifyContent: "center",
              overflow: "hidden", marginBottom: 20, position: "relative",
              boxShadow: "var(--shadow)"
            }}>
              {mainImgUrl ? (
                <img src={mainImgUrl} alt={product.name} onError={handleProductImageError} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 20 }} />
              ) : (
                <div style={{ fontSize: 100, opacity: 0.1 }}>🖼️</div>
              )}
              {product.rarity && (
                <div style={{ position: "absolute", top: 20, left: 20 }}>
                  <span className="badge" style={{ background: "var(--primary)", color: "white", padding: "6px 16px", fontSize: 12 }}>{product.rarity.name}</span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 10 }}>
                {images.map((img, i) => {
                  const url = getImageUrl(img);
                  return (
                    <button key={i} onClick={() => setActiveImg(i)} style={{
                      width: 80, height: 80, flexShrink: 0,
                      border: `2px solid ${activeImg === i ? "var(--primary)" : "var(--border)"}`,
                      borderRadius: 12, overflow: "hidden", background: "white", cursor: "pointer",
                      padding: 4, transition: "all 0.2s"
                    }}>
                      <img src={url} alt="" onError={handleProductImageError} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 8 }} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div style={{ paddingTop: 10 }}>
            {product.brand && (
              <div style={{ fontSize: 12, fontWeight: 800, color: "var(--primary)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>
                {product.brand.name}
              </div>
            )}
            <h1 style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.2, color: "var(--text-main)", marginBottom: 20, letterSpacing: -1 }}>
              {product.name}
            </h1>

            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: "var(--primary)" }}>
                {formatPrice(product.price)}
              </div>
              <div style={{ height: 24, width: 1, background: "var(--border)" }}></div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "#f59e0b", fontSize: 18 }}>★★★★</span>
                <span style={{ color: "#cbd5e1", fontSize: 18 }}>★</span>
                <span style={{ color: "var(--text-dim)", fontSize: 13, fontWeight: 600, marginLeft: 4 }}>(24 đánh giá)</span>
              </div>
            </div>

            <div style={{
              background: "rgba(14, 165, 233, 0.04)",
              border: "1px solid rgba(14, 165, 233, 0.1)",
              borderRadius: 20, padding: 24, marginBottom: 32
            }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                {specs.map((s, i) => (
                  <div key={i}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>{s.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-main)" }}>{s.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-muted)" }}>Chọn số lượng:</span>
                <div style={{ display: "flex", alignItems: "center", background: "white", border: "1px solid var(--border)", borderRadius: 12, padding: "4px" }}>
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} style={{ width: 40, height: 40, borderRadius: 10, border: "none", background: "transparent", fontSize: 20, cursor: "pointer", color: "var(--text-muted)" }}>−</button>
                  <span style={{ width: 60, textAlign: "center", fontWeight: 800, fontSize: 18, color: "var(--text-main)" }}>{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(product.quantity, q + 1))} style={{ width: 40, height: 40, borderRadius: 10, border: "none", background: "transparent", fontSize: 20, cursor: "pointer", color: "var(--text-muted)" }}>+</button>
                </div>
                <span style={{ fontSize: 13, color: "var(--text-dim)", fontWeight: 500 }}>{product.quantity} sản phẩm có sẵn</span>
              </div>

              <div style={{ display: "flex", gap: 16 }}>
                <button onClick={handleAddToCart} disabled={product.quantity === 0} style={{
                  flex: 1, padding: "18px", borderRadius: 16,
                  background: added ? "var(--success)" : "var(--primary)",
                  color: "white", border: "none", cursor: "pointer",
                  fontWeight: 800, fontSize: 16,
                  transition: "all 0.3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  boxShadow: added ? "0 8px 20px rgba(16, 185, 129, 0.3)" : "0 8px 24px var(--primary-glow)"
                }}>
                  {added ? (
                    <><span>✅</span> Đã thêm vào giỏ</>
                  ) : (
                    <><span>🛒</span> Thêm vào giỏ hàng</>
                  )}
                </button>
                <button onClick={() => { addToCart(product, quantity); navigate("/cart"); }} style={{
                  padding: "0 32px", borderRadius: 16,
                  background: "var(--text-main)", color: "white",
                  fontWeight: 800, fontSize: 16, border: "none", cursor: "pointer"
                }}>Mua ngay</button>
              </div>
            </div>
          </div>
        </div>

        {/* Details Tabs */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ display: "flex", background: "#fcfdfe", borderBottom: "1px solid var(--border)" }}>
            {[
              { id: "desc", label: "📄 Mô tả sản phẩm" },
              { id: "specs", label: "⚙️ Thông số kỹ thuật" },
              { id: "reviews", label: "⭐ Đánh giá khách hàng" }
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: "20px 32px", background: "transparent", border: "none",
                color: tab === t.id ? "var(--primary)" : "var(--text-dim)",
                fontWeight: 700, fontSize: 15, cursor: "pointer",
                borderBottom: `3px solid ${tab === t.id ? "var(--primary)" : "transparent"}`,
                transition: "all 0.2s"
              }}>{t.label}</button>
            ))}
          </div>
          <div style={{ padding: 40 }}>
            {tab === "desc" && (
              <div style={{ color: "var(--text-muted)", lineHeight: 1.8, fontSize: 16, whiteSpace: "pre-wrap" }}>
                {product.description || "Sản phẩm này hiện chưa có mô tả chi tiết từ nhà cung cấp."}
              </div>
            )}
            {tab === "specs" && (
              <div style={{ maxWidth: 600 }}>
                {specs.map((s, i) => (
                  <div key={i} style={{ display: "flex", padding: "14px 0", borderBottom: "1px solid var(--bg-dark)" }}>
                    <div style={{ width: 180, fontSize: 14, fontWeight: 600, color: "var(--text-dim)" }}>{s.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-main)" }}>{s.value}</div>
                  </div>
                ))}
              </div>
            )}
            {tab === "reviews" && (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{ fontSize: 60, marginBottom: 16 }}>💬</div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-main)", marginBottom: 8 }}>Chưa có đánh giá nào</h3>
                <p style={{ color: "var(--text-dim)" }}>Hãy là người đầu tiên sở hữu và đánh giá sản phẩm này!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
