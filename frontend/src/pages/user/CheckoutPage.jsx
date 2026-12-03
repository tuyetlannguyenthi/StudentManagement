import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import orderApi from "../../api/orderApi";
import vnPayApi from "../../api/vnPayApi";
import { getApiErrorMessage } from "../../utils/apiError";

const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", city: "", note: "" });
  const [payMethod, setPayMethod] = useState("vnpay");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const shipping = cartTotal >= 500000 ? 0 : 30000;
  const total = cartTotal + shipping;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Họ tên không được để trống";
    if (!form.phone.trim() || !/^[0-9]{10,11}$/.test(form.phone)) e.phone = "Số điện thoại không hợp lệ";
    if (!form.address.trim()) e.address = "Địa chỉ nhận hàng là bắt buộc";
    if (!form.city.trim()) e.city = "Vui lòng chọn tỉnh/thành";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setSubmitError("");
    try {
      if (payMethod === "vnpay") {
        await vnPayApi.checkAvailability();
      }

      const order = await orderApi.create({
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          expectedUnitPrice: item.price
        })),
        recipientName: form.name.trim(),
        recipientPhone: form.phone.trim(),
        recipientEmail: form.email.trim() || null,
        shippingAddress: form.address.trim(),
        shippingCity: form.city.trim(),
        note: form.note.trim() || null,
        paymentMethod: payMethod === "vnpay" ? "VNPAY" : "COD"
      });

      if (payMethod === "vnpay") {
        const payment = await vnPayApi.createPayment(order.id);
        if (!payment?.paymentUrl) {
          throw new Error("The payment service did not return a payment URL.");
        }
        window.location.assign(payment.paymentUrl);
      } else {
        clearCart();
        navigate(`/payment/result?method=cod&orderId=${order.id}`, { replace: true });
      }
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, "Không thể tạo đơn hàng. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (k) => (ev) => {
    setForm(f => ({ ...f, [k]: ev.target.value }));
    if (errors[k]) setErrors(e => { const newE = {...e}; delete newE[k]; return newE; });
  };

  if (authLoading) return <div role="status" style={{ padding: 100, textAlign: "center" }}>Đang kiểm tra đăng nhập...</div>;
  if (!user) return <Navigate to="/login" state={{ from: { pathname: "/checkout" } }} replace />;

  if (cart.length === 0) return (
    <div style={{ padding: "100px 20px", textAlign: "center" }}>
      <div style={{ fontSize: 60, marginBottom: 20 }}>🛒</div>
      <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Giỏ hàng của bạn đang trống</h2>
      <Link to="/" className="btn btn-primary">Quay lại mua sắm</Link>
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ background: "var(--bg-dark)", minHeight: "100vh", padding: "40px 0" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: "var(--text-main)", letterSpacing: -1, marginBottom: 8 }}>Xác Nhận Thanh Toán</h1>
          <p style={{ color: "var(--text-dim)", fontSize: 16, fontWeight: 500 }}>Chỉ còn một bước nữa để hoàn tất đơn hàng của bạn.</p>
        </div>

        <form onSubmit={handleSubmit} className="checkout-grid" style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 32, alignItems: "start" }}>
          {/* Left Column: Form Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Contact Info */}
            <div className="card" style={{ padding: 32 }}>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-main)", marginBottom: 28, display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ width: 32, height: 32, borderRadius: 10, background: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>1</span>
                Thông tin nhận hàng
              </h3>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div className="form-group">
                  <label className="form-label">Họ và tên người nhận *</label>
                  <input className="form-control" placeholder="VD: Nguyễn Văn A" value={form.name} onChange={handleChange("name")} style={{ borderColor: errors.name ? "var(--danger)" : undefined }} />
                  {errors.name && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 6, fontWeight: 600 }}>{errors.name}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Số điện thoại liên hệ *</label>
                  <input className="form-control" placeholder="VD: 0912345xxx" value={form.phone} onChange={handleChange("phone")} style={{ borderColor: errors.phone ? "var(--danger)" : undefined }} />
                  {errors.phone && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 6, fontWeight: 600 }}>{errors.phone}</div>}
                </div>
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label className="form-label">Địa chỉ email (không bắt buộc)</label>
                  <input className="form-control" placeholder="VD: name@example.com" value={form.email} onChange={handleChange("email")} />
                </div>
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label className="form-label">Địa chỉ giao hàng chi tiết *</label>
                  <input className="form-control" placeholder="Số nhà, tên đường, phường/xã..." value={form.address} onChange={handleChange("address")} style={{ borderColor: errors.address ? "var(--danger)" : undefined }} />
                  {errors.address && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 6, fontWeight: 600 }}>{errors.address}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Tỉnh / Thành phố *</label>
                  <input className="form-control" placeholder="VD: Hà Nội" value={form.city} onChange={handleChange("city")} style={{ borderColor: errors.city ? "var(--danger)" : undefined }} />
                  {errors.city && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 6, fontWeight: 600 }}>{errors.city}</div>}
                </div>
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label className="form-label">Ghi chú đơn hàng</label>
                  <textarea className="form-control" rows={3} placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi đến..." value={form.note} onChange={handleChange("note")} />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="card" style={{ padding: 32 }}>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-main)", marginBottom: 28, display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ width: 32, height: 32, borderRadius: 10, background: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>2</span>
                Phương thức thanh toán
              </h3>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[
                  { id: "vnpay", title: "VNPay (QR, Thẻ ATM/Visa)", desc: "Thanh toán an toàn qua cổng VNPay", icon: "💳" },
                  { id: "cod", title: "Thanh toán khi nhận hàng (COD)", desc: "Nhận hàng rồi mới trả tiền", icon: "💵" }
                ].map(m => (
                  <button type="button" key={m.id} onClick={() => setPayMethod(m.id)} style={{
                    display: "flex", alignItems: "center", gap: 20, padding: 20,
                    borderRadius: 16, border: `2px solid ${payMethod === m.id ? "var(--primary)" : "var(--border)"}`,
                    background: payMethod === m.id ? "rgba(14, 165, 233, 0.04)" : "white",
                    cursor: "pointer", transition: "all 0.2s", textAlign: "left", width: "100%"
                  }}>
                    <div style={{
                      width: 24, height: 24, borderRadius: "50%",
                      border: `2px solid ${payMethod === m.id ? "var(--primary)" : "var(--border)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                    }}>
                      {payMethod === m.id && <div style={{ width: 12, height: 12, borderRadius: "50%", background: "var(--primary)" }} />}
                    </div>
                    <div style={{ fontSize: 24 }}>{m.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, color: "var(--text-main)", fontSize: 15 }}>{m.title}</div>
                      <div style={{ fontSize: 13, color: "var(--text-dim)", fontWeight: 500 }}>{m.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="card" style={{ padding: 32, position: "sticky", top: 100 }}>
            <h3 style={{ fontSize: 20, fontWeight: 900, color: "var(--text-main)", marginBottom: 24, borderBottom: "1px solid var(--border)", paddingBottom: 16 }}>Đơn hàng của bạn</h3>

            <div style={{ maxHeight: 280, overflowY: "auto", marginBottom: 24, display: "flex", flexDirection: "column", gap: 16 }}>
              {cart.map((item, idx) => (
                <div key={idx} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 48, height: 48, borderRadius: 10, background: "var(--bg-dark)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>📦</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-main)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text-dim)", fontWeight: 600 }}>Số lượng: {item.quantity}</div>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "var(--text-main)" }}>{formatPrice(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 24, padding: "20px 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--text-dim)", fontWeight: 600 }}>Tạm tính</span>
                <span style={{ color: "var(--text-main)", fontWeight: 700 }}>{formatPrice(cartTotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "var(--text-dim)", fontWeight: 600 }}>Phí vận chuyển</span>
                <span style={{ color: shipping === 0 ? "var(--success)" : "var(--text-main)", fontWeight: 700 }}>
                  {shipping === 0 ? "Miễn phí" : formatPrice(shipping)}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ fontSize: 18, fontWeight: 900, color: "var(--text-main)" }}>Tổng thanh toán</span>
                <span style={{ fontSize: 24, fontWeight: 900, color: "var(--primary)" }}>{formatPrice(total)}</span>
              </div>
            </div>

            {submitError && (
              <p role="alert" style={{ color: "var(--danger)", fontSize: 13, margin: "0 0 16px" }}>
                {typeof submitError === "string" ? submitError : "Đơn hàng chưa được tạo. Vui lòng kiểm tra thông tin và thử lại."}
              </p>
            )}
            <button type="submit" disabled={loading} style={{
              width: "100%", padding: "18px", borderRadius: 16,
              background: "var(--primary)", color: "white",
              fontWeight: 800, fontSize: 16, border: "none", cursor: loading ? "not-allowed" : "pointer",
              boxShadow: "0 10px 25px var(--primary-glow)",
              transition: "all 0.3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 12
            }}>
              {loading ? (
                <>
                  <div style={{ width: 18, height: 18, border: "3px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  Đang xử lý đơn hàng...
                </>
              ) : (
                <>🔒 Xác nhận thanh toán</>
              )}
            </button>

            <p style={{ textAlign: "center", color: "var(--text-dim)", fontSize: 12, marginTop: 24, fontWeight: 500 }}>
              Bằng cách nhấp vào nút trên, bạn đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của ElectroStore.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
