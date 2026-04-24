import { useEffect, useState } from "react";
import productApi from "../../../api/productApi";
import productImageApi from "../../../api/productImageApi";
import Loading from "../../../components/Loading";

export default function ProductImagePage() {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);

  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingImages, setLoadingImages] = useState(false);

  const getProductId = (p) =>
    p.id ?? p.Id ?? p.productId ?? p.ProductId;

  const getProductName = (p) =>
    p.name ?? p.Name ?? "No name";

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await productApi.getAll();

      const data = res?.data || res?.result || res?.items || res || [];
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchImages = async (productId) => {
    try {
      setLoadingImages(true);
      const res = await productImageApi.getByProduct(productId);
      setImages(res || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingImages(false);
    }
  };

  const handleSelectProduct = (id) => {
    const safeId = Number(id);
    setSelectedProductId(safeId);
    setImages([]);
    fetchImages(safeId);
  };

  const handleUpload = async () => {
    if (!selectedProductId || !file) return;

    await productImageApi.upload(selectedProductId, file);
    setFile(null);
    fetchImages(selectedProductId);
  };

  // ⭐ SET MAIN
  const handleSetMain = async (id) => {
    await productImageApi.setMain(id);
    fetchImages(selectedProductId);
  };

  // ❌ DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this image?")) return;

    await productImageApi.delete(id);
    fetchImages(selectedProductId);
  };

  if (loadingProducts) return <Loading />;

  return (
    <div style={container}>
      <h2 style={title}>📸 Product Images Manager</h2>

      {/* PRODUCTS */}
      <div style={section}>
        <h3 style={sectionTitle}>Products</h3>

        <div style={productList}>
          {products.map((p) => {
            const id = Number(getProductId(p));

            return (
              <button
                key={id}
                onClick={() => handleSelectProduct(id)}
                style={{
                  ...productBtn,
                  background:
                    selectedProductId === id ? "#22c55e" : "#334155",
                }}
              >
                {getProductName(p)}
              </button>
            );
          })}
        </div>
      </div>

      {/* UPLOAD */}
      <div style={section}>
        <h3 style={sectionTitle}>Upload</h3>

        <input type="file" onChange={(e) => setFile(e.target.files[0])} />

        <button onClick={handleUpload} style={uploadBtn}>
          Upload
        </button>
      </div>

      {/* IMAGES */}
      <div style={section}>
        <h3 style={sectionTitle}>Images</h3>

        {loadingImages ? (
          <Loading />
        ) : (
          <div style={grid}>
            {images.map((img) => (
              <div key={img.id} style={card}>
                
                {/* IMAGE */}
                <img
                  src={`http://localhost:5201${img.url}`}
                  style={image}
                />

                {/* MAIN BADGE */}
                {img.isMain && (
                  <span style={mainBadge}>MAIN</span>
                )}

                {/* ACTIONS */}
                <div style={actions}>
                  {!img.isMain && (
                    <button
                      onClick={() => handleSetMain(img.id)}
                      style={btnMain}
                    >
                      ⭐ Main
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(img.id)}
                    style={btnDelete}
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== STYLE ===== */

const container = {
  padding: 24,
  color: "#e2e8f0",
  background: "#0f172a",
  minHeight: "100vh",
};

const title = { fontSize: 22, marginBottom: 20 };

const section = {
  marginBottom: 20,
  background: "#111827",
  padding: 15,
  borderRadius: 12,
};

const sectionTitle = {
  color: "#93c5fd",
  marginBottom: 10,
};

const productList = {
  display: "flex",
  gap: 10,
  flexWrap: "wrap",
};

const productBtn = {
  padding: "6px 10px",
  border: "none",
  color: "white",
  borderRadius: 6,
};

const uploadBtn = {
  marginTop: 10,
  padding: "6px 12px",
  background: "#38bdf8",
  borderRadius: 6,
  border: "none",
};

const grid = {
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
};

const card = {
  width: 160,
  background: "#1e293b",
  padding: 8,
  borderRadius: 10,
  position: "relative",
};

const image = {
  width: "100%",
  height: 120,
  objectFit: "cover",
  borderRadius: 8,
};

const mainBadge = {
  position: "absolute",
  top: 6,
  left: 6,
  background: "#22c55e",
  fontSize: 10,
  padding: "2px 5px",
  borderRadius: 4,
};

const actions = {
  display: "flex",
  justifyContent: "space-between",
  marginTop: 6,
};

const btnMain = {
  fontSize: 11,
  background: "#22c55e",
  border: "none",
  padding: "2px 6px",
  borderRadius: 4,
};

const btnDelete = {
  fontSize: 11,
  background: "#ef4444",
  border: "none",
  padding: "2px 6px",
  borderRadius: 4,
};