import { useState } from "react";
import categoryApi from "../../api/categoryApi";
import brandApi from "../../api/brandApi";
import rarityApi from "../../api/rarityApi";
import productApi from "../../api/productApi";

export default function AdminSetup() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  const seedData = async () => {
    setLoading(true);
    setResult("Đang khởi tạo dữ liệu...");
    try {
      // 1. Seed Categories
      const c1 = await categoryApi.create({ name: "Linh kiện IC", description: "Vi mạch và IC các loại", status: 1 });
      const c2 = await categoryApi.create({ name: "Module & Cảm biến", description: "Module IoT và cảm biến", status: 1 });
      await categoryApi.create({ name: "Phụ kiện điện tử", description: "Dây cắm, test board, v.v.", status: 1 });

      // 2. Seed Brands
      const b1 = await brandApi.create({ name: "Arduino", country: "Italy", status: 1 });
      const b2 = await brandApi.create({ name: "Texas Instruments", country: "USA", status: 1 });

      // 3. Seed Rarities
      const r1 = await rarityApi.create({ name: "Standard" });
      await rarityApi.create({ name: "Premium" });

      // 4. Seed Products
      const createProd = async (name, catId, brandId, price, qty) => {
        const fd = new FormData();
        fd.append("Name", name);
        fd.append("Description", `Linh kiện ${name} chính hãng chất lượng cao.`);
        fd.append("Price", price);
        fd.append("Quantity", qty);
        fd.append("CategoryId", catId);
        fd.append("BrandId", brandId);
        fd.append("RarityId", r1.id || 1);
        fd.append("Status", 1);
        return productApi.create(fd);
      };

      await createProd("Arduino Uno R3", c2.id, b1.id, 155000, 50);
      await createProd("Cảm biến siêu âm HC-SR04", c2.id, b1.id, 45000, 100);
      await createProd("IC 74HC595 Shift Register", c1.id, b2.id, 8000, 200);

      setResult("✅ Khởi tạo dữ liệu thành công! Hệ thống đã sẵn sàng với các dữ liệu mẫu.");
    } catch (err) {
      console.error(err);
      setResult("❌ Lỗi: " + (err.response?.data || "Có thể dữ liệu đã tồn tại hoặc server không phản hồi."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: "80px 20px", textAlign: "center", background: "var(--bg-dark)", minHeight: "80vh" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <div style={{ fontSize: 80, marginBottom: 24 }}>⚙️</div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "var(--text-main)", marginBottom: 16, letterSpacing: -1 }}>Thiết lập hệ thống</h1>
        <p style={{ color: "var(--text-dim)", fontSize: 16, fontWeight: 500, lineHeight: 1.6, marginBottom: 40 }}>
          Chào mừng bạn đến với trang quản trị. Nếu cơ sở dữ liệu của bạn đang trống, hãy nhấn nút bên dưới để tự động tạo các danh mục và sản phẩm mẫu.
        </p>

        <button
          onClick={seedData}
          disabled={loading}
          className="btn btn-primary"
          style={{ padding: "20px 48px", fontSize: 18, fontWeight: 800, boxShadow: "0 12px 30px var(--primary-glow)" }}
        >
          {loading ? "🚀 Đang thiết lập..." : "🚀 Khởi tạo dữ liệu mẫu ngay"}
        </button>

        {result && (
          <div className="animate-fade-up" style={{
            marginTop: 48, padding: "24px", borderRadius: "16px", background: "white",
            border: "1px solid var(--border)", display: "block", color: "var(--text-main)", fontWeight: 700
          }}>
            {result}
          </div>
        )}
      </div>
    </div>
  );
}
