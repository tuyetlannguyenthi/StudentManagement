import { useState, useEffect } from "react";
import productApi from "../../api/productApi";
import productImageApi from "../../api/productImageApi";

const BASE_URL = "http://127.0.0.1:5201";

export default function ProductImage() {
  const [products, setProducts] = useState([]);
  const [selectedProd, setSelectedProd] = useState("");
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    productApi.getAllAdmin().then(d => setProducts(Array.isArray(d) ? d : []));
  }, []);

  const loadImages = (id) => {
    if (!id) { setImages([]); return; }
    setLoading(true);
    productImageApi.getByProduct(id)
      .then(d => setImages(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  };

  const handleSelect = (e) => {
    const id = e.target.value;
    setSelectedProd(id);
    loadImages(id);
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedProd) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("productId", selectedProd);
      await productImageApi.upload(fd);
      showToast("Tải ảnh lên thành công!");
      loadImages(selectedProd);
    } catch { showToast("Lỗi tải ảnh", "error"); }
    finally { setUploading(false); e.target.value = ""; }
  };

  const handleSetMain = async (id) => {
    try {
      await productImageApi.setMain(id);
      showToast("Đã đặt làm ảnh chính");
      loadImages(selectedProd);
    } catch { showToast("Thất bại", "error"); }
  };

  const handleDelete = async (id) => {
    try {
      await productImageApi.delete(id);
      showToast("Đã xóa ảnh");
      loadImages(selectedProd);
    } catch { showToast("Thất bại", "error"); }
  };

  return (
    <div className="animate-fade-in">
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Quản lý thư viện ảnh</h2>
        <p style={{ color: "var(--text-muted)" }}>Tải lên và quản lý hình ảnh cho từng sản phẩm</p>
      </div>

      <div className="card" style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", gap: 20, alignItems: "flex-end", flexWrap: "wrap" }}>
          <div className="form-group" style={{ flex: 1, minWidth: 300, marginBottom: 0 }}>
            <label className="form-label">Chọn sản phẩm để quản lý ảnh</label>
            <select className="form-control" value={selectedProd} onChange={handleSelect}>
              <option value="">-- Chọn sản phẩm --</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>)}
            </select>
          </div>

          <button
            disabled={!selectedProd || uploading}
            onClick={() => document.getElementById("img-up").click()}
            className="btn btn-primary"
            style={{ height: 46 }}
          >
            {uploading ? "Đang tải..." : "📁 Tải ảnh mới"}
          </button>
          <input id="img-up" type="file" hidden onChange={handleUpload} />
        </div>
      </div>

      {!selectedProd ? (
        <div className="empty-state">
          <div className="empty-state-icon">🖼️</div>
          <div className="empty-state-title">Chưa chọn sản phẩm</div>
          <p className="empty-state-desc">Vui lòng chọn một sản phẩm ở trên để xem thư viện ảnh</p>
        </div>
      ) : loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 60 }}><div className="loading-spinner" /></div>
      ) : images.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📸</div>
          <div className="empty-state-title">Sản phẩm chưa có ảnh</div>
          <p className="empty-state-desc">Hãy nhấn nút &quot;Tải ảnh mới&quot; để thêm hình ảnh cho sản phẩm này</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 20 }}>
          {images.map(img => {
            const url = img.url?.startsWith("http") ? img.url : `${BASE_URL}${img.url}`;
            return (
              <div key={img.id} className="card" style={{ padding: 12, position: "relative" }}>
                <div style={{ height: 180, borderRadius: 12, overflow: "hidden", background: "var(--bg-surface)", marginBottom: 12 }}>
                  <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} onError={e => e.target.style.display="none"} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    disabled={img.isMain}
                    onClick={() => handleSetMain(img.id)}
                    className="btn btn-sm"
                    style={{ flex: 1, background: img.isMain ? "var(--success)" : "rgba(0,212,255,0.1)", color: img.isMain ? "#050914" : "var(--primary)", border: img.isMain ? "none" : "1px solid rgba(0,212,255,0.2)" }}
                  >
                    {img.isMain ? "✓ Chính" : "Đặt chính"}
                  </button>
                  <button onClick={() => handleDelete(img.id)} className="btn btn-sm btn-danger" style={{ width: 40, padding: 0 }}>🗑️</button>
                </div>
                {img.isMain && (
                   <div style={{ position: "absolute", top: 20, right: 20, background: "var(--success)", color: "#050914", fontSize: 10, fontWeight: 800, padding: "2px 8px", borderRadius: 6 }}>MAIN</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}