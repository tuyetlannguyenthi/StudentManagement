import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { getMainProductImage, handleProductImageError } from "../../utils/image";

const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) return (
    <div className="animate-fade-in" style={{ background: "var(--bg-dark)", minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 20px" }}>
      <div style={{ textAlign: "center", maxWidth: 400 }}>
        <div style={{ fontSize: 100, marginBottom: 24, filter: "drop-shadow(0 10px 20px var(--primary-glow))" }}>🛒</div>
        <h2 style={{ fontSize: 32, fontWeight: 900, color: "var(--text-main)", marginBottom: 12, letterSpacing: -1 }}>Giỏ hàng trống</h2>
        <p style={{ color: "var(--text-muted)", fontSize: 16, marginBottom: 32, lineHeight: 1.6 }}>Bạn chưa chọn được linh kiện ưng ý? Hãy quay lại trang chủ để khám phá hàng ngàn sản phẩm chất lượng nhé!</p>
        <Link to="/" className="btn btn-primary" style={{ padding: "16px 32px", fontSize: 16 }}>
          Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );

  const shipping = cartTotal >= 500000 ? 0 : 30000;
  const total = cartTotal + shipping;

  return (
    <div className="animate-fade-in" style={{ background: "var(--bg-dark)", minHeight: "100vh", padding: "40px 0" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
        <div className="cart-page-header" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 36, fontWeight: 900, color: "var(--text-main)", letterSpacing: -1, marginBottom: 4 }}>
              Giỏ Hàng
            </h1>
            <p style={{ color: "var(--text-dim)", fontSize: 15, fontWeight: 500 }}>Bạn đang có <span style={{ color: "var(--primary)", fontWeight: 700 }}>{cart.length}</span> sản phẩm trong giỏ</p>
          </div>
          <button onClick={clearCart} style={{
            padding: "10px 20px", borderRadius: 12, background: "rgba(239, 68, 68, 0.05)",
            border: "1px solid rgba(239, 68, 68, 0.15)", color: "var(--danger)",
            fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all 0.2s"
          }}>
            🗑️ Xóa toàn bộ giỏ hàng
          </button>
        </div>

        <div className="cart-layout" style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 32, alignItems: "start" }}>
          {/* Items List */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {cart.map(item => {
              const img = getMainProductImage(item);
              return (
                <div key={item.id} className="card cart-item" style={{
                  display: "flex", gap: 24, padding: 20, alignItems: "center"
                }}>
                  <div style={{
                    width: 100, height: 100, borderRadius: 16, overflow: "hidden",
                    background: "var(--bg-surface)", flexShrink: 0, border: "1px solid var(--border)"
                  }}>
                    {img ? (
                      <img src={img} alt={item.name} onError={handleProductImageError} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    ) : (
                      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>📦</div>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: "var(--primary)", fontWeight: 800, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
                      {item.category?.name || "Linh kiện"}
                    </div>
                    <h3 style={{
                      fontSize: 17, fontWeight: 800, color: "var(--text-main)", marginBottom: 8,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
                    }}>
                      {item.name}
                    </h3>
                    <div style={{ fontSize: 18, fontWeight: 900, color: "var(--primary)" }}>{formatPrice(item.price)}</div>
                  </div>

                  <div className="cart-item-actions" style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <div style={{
                      display: "flex", alignItems: "center", background: "var(--bg-surface)",
                      border: "1px solid var(--border)", borderRadius: 12, padding: 4
                    }}>
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={{ width: 32, height: 32, borderRadius: 8, border: "none", background: "transparent", cursor: "pointer", fontSize: 18, color: "var(--text-muted)" }}>−</button>
                      <span style={{ width: 40, textAlign: "center", fontWeight: 800, color: "var(--text-main)" }}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={{ width: 32, height: 32, borderRadius: 8, border: "none", background: "transparent", cursor: "pointer", fontSize: 18, color: "var(--text-muted)" }}>+</button>
                    </div>

                    <div style={{ minWidth: 120, textAlign: "right" }}>
                      <div style={{ fontSize: 12, color: "var(--text-dim)", fontWeight: 600, marginBottom: 2 }}>Thành tiền</div>
                      <div style={{ fontSize: 18, fontWeight: 900, color: "var(--text-main)" }}>{formatPrice(item.price * item.quantity)}</div>
                    </div>

                    <button onClick={() => removeFromCart(item.id)} style={{
                      width: 40, height: 40, borderRadius: 12, background: "var(--bg-surface)",
                      border: "1px solid var(--border)", color: "var(--text-dim)",
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 14, transition: "all 0.2s"
                    }} onMouseEnter={(e) => { e.currentTarget.style.color = "var(--danger)"; e.currentTarget.style.borderColor = "var(--danger)"; }}>
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checkout Card */}
          <div className="card" style={{ padding: 32, position: "sticky", top: 100 }}>
            <h2 style={{ fontSize: 22, fontWeight: 900, color: "var(--text-main)", marginBottom: 24, letterSpacing: -0.5 }}>Tóm tắt đơn hàng</h2>

            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15 }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>Tạm tính ({cart.length} SP)</span>
                <span style={{ fontWeight: 700, color: "var(--text-main)" }}>{formatPrice(cartTotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15 }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>Phí vận chuyển</span>
                <span style={{ fontWeight: 700, color: shipping === 0 ? "var(--success)" : "var(--text-main)" }}>
                  {shipping === 0 ? "Miễn phí" : formatPrice(shipping)}
                </span>
              </div>

              {shipping > 0 && (
                <div style={{
                  background: "rgba(14, 165, 233, 0.05)", border: "1px dashed var(--primary)",
                  borderRadius: 12, padding: 16, fontSize: 13, color: "var(--primary)", fontWeight: 600
                }}>
                  💡 Mua thêm {formatPrice(500000 - cartTotal)} để được Miễn phí vận chuyển toàn quốc!
                </div>
              )}
            </div>

            <div style={{
              height: 1, background: "var(--border)", marginBottom: 24
            }}></div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: "var(--text-main)" }}>Tổng cộng</span>
              <span style={{ fontSize: 28, fontWeight: 900, color: "var(--primary)" }}>{formatPrice(total)}</span>
            </div>

            <button onClick={() => navigate("/checkout")} className="btn btn-primary" style={{
              width: "100%", padding: "18px", fontSize: 16, fontWeight: 800,
              boxShadow: "0 10px 25px var(--primary-glow)"
            }}>
              Tiến hành thanh toán
            </button>

            <Link to="/" style={{
              display: "block", textAlign: "center", color: "var(--text-dim)",
              fontSize: 14, fontWeight: 700, marginTop: 24, textDecoration: "none"
            }} onMouseEnter={(e) => e.target.style.color = "var(--primary)"} onMouseLeave={(e) => e.target.style.color = "var(--text-dim)"}>
              ← Tiếp tục chọn hàng
            </Link>

            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12,
              marginTop: 40, borderTop: "1px solid var(--border)", paddingTop: 24
            }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>🛡️</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-dim)", textTransform: "uppercase" }}>An toàn</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>🚀</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-dim)", textTransform: "uppercase" }}>Siêu tốc</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
