import { Link, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { useCart } from "../../context/CartContext";

export default function PaymentResult() {
  const [params] = useSearchParams();
  const { clearCart } = useCart();
  const responseCode = params.get("vnp_ResponseCode");
  const txnRef = params.get("vnp_TxnRef");
  const amount = params.get("vnp_Amount");
  const method = params.get("method");
  const orderId = params.get("orderId");
  const isSuccess = method === "cod" || responseCode === "00";

  const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(p) / 100);

  useEffect(() => {
    if (responseCode === "00") clearCart();
  }, [clearCart, responseCode]);

  return (
    <div style={{ background: "var(--bg-dark)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 5%" }}>
      <div style={{ textAlign: "center", maxWidth: 500, width: "100%" }}>
        {/* ICON */}
        <div style={{
          width: 120, height: 120, borderRadius: "50%", margin: "0 auto 32px",
          background: isSuccess ? "rgba(0,230,118,0.1)" : "rgba(255,23,68,0.1)",
          border: `3px solid ${isSuccess ? "var(--success)" : "var(--danger)"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 56,
          boxShadow: isSuccess ? "0 0 40px rgba(0,230,118,0.2)" : "0 0 40px rgba(255,23,68,0.2)",
          animation: "pulse-glow 2s infinite"
        }}>
          {isSuccess ? "✅" : "❌"}
        </div>

        <h1 style={{ fontSize: 36, fontWeight: 900, fontFamily: "Space Grotesk", marginBottom: 12, color: isSuccess ? "var(--success)" : "var(--danger)" }}>
          {method === "cod" ? "Đặt hàng thành công!" : isSuccess ? "Thanh toán thành công!" : "Thanh toán thất bại"}
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: 16, marginBottom: 36, lineHeight: 1.6 }}>
          {method === "cod"
            ? "Đơn hàng đã được tạo. Bạn sẽ thanh toán khi nhận hàng."
            : isSuccess
            ? "Cảm ơn bạn đã mua hàng tại ElectroStore. Đơn hàng của bạn đang được xử lý."
            : "Giao dịch không thành công. Vui lòng thử lại hoặc chọn phương thức thanh toán khác."
          }
        </p>

        {/* INFO BOX */}
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 20, padding: 24, marginBottom: 32, textAlign: "left" }}>
          {orderId && (
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ color: "var(--text-dim)", fontSize: 14 }}>Mã đơn hàng</span>
              <span style={{ fontWeight: 700, fontSize: 14 }}>#{orderId}</span>
            </div>
          )}
          {txnRef && (
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ color: "var(--text-dim)", fontSize: 14 }}>Mã giao dịch</span>
              <span style={{ fontWeight: 700, fontSize: 14, fontFamily: "monospace" }}>{txnRef}</span>
            </div>
          )}
          {amount && isSuccess && (
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ color: "var(--text-dim)", fontSize: 14 }}>Số tiền</span>
              <span style={{ fontWeight: 800, fontSize: 16, color: "var(--primary)" }}>{formatPrice(amount)}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
            <span style={{ color: "var(--text-dim)", fontSize: 14 }}>Trạng thái</span>
            <span style={{ fontWeight: 700, color: isSuccess ? "var(--success)" : "var(--danger)" }}>
            {method === "cod" ? "Thanh toán khi nhận hàng" : isSuccess ? "✅ Thành công" : "❌ Thất bại"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
          <Link to="/" style={{
            padding: "14px 32px", borderRadius: 12,
            background: "linear-gradient(135deg,#00d4ff,#0066ff)",
            color: "#050914", fontWeight: 800, fontSize: 15,
            boxShadow: "0 8px 25px rgba(0,212,255,0.35)"
          }}>
            🏠 Về trang chủ
          </Link>
          {!isSuccess && (
            <Link to="/cart" style={{
              padding: "14px 32px", borderRadius: 12,
              background: "transparent", color: "var(--primary)",
              border: "1px solid var(--primary)", fontWeight: 700, fontSize: 15
            }}>
              🔄 Thử lại
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
