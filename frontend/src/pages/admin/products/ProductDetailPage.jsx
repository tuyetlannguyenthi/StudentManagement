import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import productApi from "../../../api/productApi";
import productImageApi from "../../../api/productImageApi";
import { handleProductImageError, toAbsoluteUrl } from "../../../utils/image";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [mainImg, setMainImg] = useState(null);
  const [loading, setLoading] = useState(true);

  const formatPrice = (p) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const productRes = await productApi.getById(id);
      setProduct(productRes);

      const imgRes = await productImageApi.getByProduct(id);
      const data = Array.isArray(imgRes) ? imgRes : [];
      setImages(data);

      if (data.length > 0) {
        const main = data.find(i => i.isMain) || data[0];
        setMainImg(main);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: 100 }}><div className="loading-spinner"></div></div>;
  if (!product) return <div className="card" style={{ textAlign: "center", padding: 60 }}><h3>Không tìm thấy sản phẩm</h3><Link to="/admin/products" className="btn btn-primary">Quay lại danh sách</Link></div>;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={() => navigate("/admin/products")} className="btn btn-outline" style={{ width: 44, height: 44, padding: 0, borderRadius: 12 }}>←</button>
          <div>
            <h2 style={{ fontSize: 28, fontWeight: 900, color: "var(--text-main)", margin: 0 }}>{product.name}</h2>
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <span className="badge badge-info">ID: #{product.id}</span>
              <span className="badge badge-primary">{product.category?.name}</span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn btn-outline">👁️ Xem trên web</button>
          <button className="btn btn-primary" onClick={() => navigate(`/admin/products`)}>✏️ Chỉnh sửa</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 32 }}>
        {/* Images Card */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{
            width: "100%", aspectRation: "1/1", height: 400,
            background: "#f8fafc", borderRadius: 16, overflow: "hidden",
            border: "1px solid var(--border)", display: "flex",
            alignItems: "center", justifyContent: "center", marginBottom: 20
          }}>
            {mainImg ? (
              <img src={toAbsoluteUrl(mainImg.url)} alt="" onError={handleProductImageError} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            ) : (
              <div style={{ fontSize: 48 }}>📦</div>
            )}
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {images.map((img) => (
              <div
                key={img.id}
                onClick={() => setMainImg(img)}
                style={{
                  width: 72, height: 72, borderRadius: 12, overflow: "hidden",
                  cursor: "pointer", border: mainImg?.id === img.id ? "2px solid var(--primary)" : "1px solid var(--border)",
                  padding: 2, background: "white", transition: "all 0.2s"
                }}
              >
                <img src={toAbsoluteUrl(img.url)} alt="" onError={handleProductImageError} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 8 }} />
              </div>
            ))}
          </div>
        </div>

        {/* Info Card */}
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <div className="card" style={{ padding: 32 }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 24, borderBottom: "1px solid var(--border)", paddingBottom: 16 }}>Thông tin cơ bản</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              {[
                { label: "Giá bán", value: formatPrice(product.price), color: "var(--primary)", bold: true },
                { label: "Số lượng trong kho", value: `${product.quantity} đơn vị`, color: "var(--text-main)" },
                { label: "Thương hiệu", value: product.brand?.name || "N/A", color: "var(--text-main)" },
                { label: "Độ hiếm", value: product.rarity?.name || "Standard", color: "var(--text-main)" },
                { label: "Trạng thái", value: product.status === 1 ? "✅ Đang kinh doanh" : "❌ Ngừng kinh doanh", color: product.status === 1 ? "var(--success)" : "var(--danger)" },
              ].map((item, i) => (
                <div key={i}>
                  <div style={{ fontSize: 12, color: "var(--text-dim)", fontWeight: 600, textTransform: "uppercase", marginBottom: 6 }}>{item.label}</div>
                  <div style={{ fontSize: 16, fontWeight: item.bold ? 800 : 600, color: item.color }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 32 }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>Mô tả sản phẩm</h3>
            <div style={{
              fontSize: 15, color: "var(--text-muted)", lineHeight: 1.8,
              whiteSpace: "pre-line", background: "#fcfdfe", padding: 20, borderRadius: 12, border: "1px solid var(--border)"
            }}>
              {product.description || "Chưa có mô tả cho sản phẩm này."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}