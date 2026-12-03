import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getApiErrorMessage } from "../../utils/apiError";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login({ username, password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Tên đăng nhập hoặc mật khẩu không chính xác."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg-dark)", padding: "20px"
    }}>
      <div className="animate-fade-in" style={{
        width: "100%", maxWidth: "420px", background: "white", borderRadius: "24px",
        padding: "40px", boxShadow: "0 20px 60px rgba(0,0,0,0.05)", border: "1px solid var(--border)"
      }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, background: "linear-gradient(135deg, var(--primary), var(--secondary))",
            borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 24, margin: "0 auto 16px", boxShadow: "0 8px 20px var(--primary-glow)"
          }}>
            ⚡
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: "var(--text-main)", marginBottom: 8, letterSpacing: -0.5 }}>
            Chào mừng trở lại!
          </h1>
          <p style={{ color: "var(--text-dim)", fontSize: 14, fontWeight: 500 }}>
            Đăng nhập để quản lý đơn hàng và ưu đãi của bạn
          </p>
        </div>

        {error && (
          <div style={{
            padding: "12px 16px", background: "#fef2f2", border: "1px solid #fee2e2",
            borderRadius: "12px", color: "var(--danger)", fontSize: 13,
            fontWeight: 600, marginBottom: 24, display: "flex", gap: 8
          }}>
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="form-group">
            <label className="form-label">Tên đăng nhập</label>
            <input
              type="text"
              className="form-control"
              placeholder="Nhập username của bạn"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{ height: "48px" }}
            />
          </div>

          <div className="form-group">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <label className="form-label" style={{ marginBottom: 0 }}>Mật khẩu</label>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-dim)" }}>Quên mật khẩu?</span>
            </div>
            <input
              type="password"
              className="form-input form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ height: "48px" }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            style={{ height: "52px", fontSize: 15, fontWeight: 800, marginTop: 8 }}
          >
            {isSubmitting ? "Đang xác thực..." : "Đăng Nhập"}
          </button>
        </form>

        <div style={{
          textAlign: "center", marginTop: 32, paddingTop: 24,
          borderTop: "1px solid var(--border)", fontSize: 14, color: "var(--text-dim)", fontWeight: 500
        }}>
          Chưa có tài khoản?{" "}
          <Link to="/register" style={{ color: "var(--primary)", fontWeight: 800, textDecoration: "none" }}>
            Đăng ký ngay
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
