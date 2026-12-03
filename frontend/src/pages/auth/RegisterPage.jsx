import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import authApi from "../../api/authApi";
import { getApiErrorMessage } from "../../utils/apiError";

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: "",
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        Username: formData.username,
        Email: formData.email,
        Password: formData.password,
        FullName: formData.name
      };

      await authApi.register(payload);
      navigate("/login");
    } catch (err) {
      setError(getApiErrorMessage(err, "Đăng ký không thành công. Vui lòng thử lại."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg-dark)", padding: "40px 20px"
    }}>
      <div className="animate-fade-in" style={{
        width: "100%", maxWidth: "480px", background: "white", borderRadius: "24px",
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
            Tạo tài khoản mới
          </h1>
          <p style={{ color: "var(--text-dim)", fontSize: 14, fontWeight: 500 }}>
            Tham gia cộng đồng ElectroStore ngay hôm nay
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

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">Tên đăng nhập *</label>
            <input
              id="username"
              type="text"
              className="form-control"
              placeholder="VD: tung_elec"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="name">Họ và tên *</label>
            <input
              id="name"
              type="text"
              className="form-control"
              placeholder="VD: Nguyễn Thanh Tùng"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Địa chỉ Email *</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="VD: tung@gmail.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="password">Mật khẩu *</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">Xác nhận *</label>
              <input
                id="confirmPassword"
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            style={{ height: "52px", fontSize: 16, fontWeight: 800, marginTop: 12 }}
          >
            {isSubmitting ? "Đang xử lý..." : "Đăng Ký Tài Khoản"}
          </button>
        </form>

        <div style={{
          textAlign: "center", marginTop: 32, paddingTop: 24,
          borderTop: "1px solid var(--border)", fontSize: 14, color: "var(--text-dim)", fontWeight: 500
        }}>
          Đã có tài khoản?{" "}
          <Link to="/login" style={{ color: "var(--primary)", fontWeight: 800, textDecoration: "none" }}>
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
