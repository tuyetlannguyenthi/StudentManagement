import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import productApi from "../../../api/productApi";
import productImageApi from "../../../api/productImageApi";

export default function ProductDetailPage() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [mainImg, setMainImg] = useState(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const productRes = await productApi.getById(id);
      setProduct(productRes);

      const imgRes = await productImageApi.getByProduct(id);
      const data = Array.isArray(imgRes) ? imgRes : [];

      setImages(data);

      // set ảnh đầu tiên làm main
      if (data.length > 0) {
        setMainImg(data[0]);
      }
    } catch (err) {
      console.log(err);
    }
  };

  if (!product) {
    return <div style={loading}>Loading...</div>;
  }

  return (
    <div style={page}>
      {/* HEADER */}
      <h2 style={title}>{product.name}</h2>

      <div style={card}>
        {/* LEFT - IMAGE */}
        <div style={left}>
          <div style={mainImageBox}>
            {mainImg ? (
              <img
                src={`http://localhost:5201${mainImg.url}`}
                style={mainImage}
              />
            ) : (
              <div style={noImage}>No Image</div>
            )}
          </div>

          {/* thumbnails */}
          <div style={thumbRow}>
            {images.map((img) => (
              <img
                key={img.id}
                src={`http://localhost:5201${img.url}`}
                style={{
                  ...thumb,
                  border:
                    mainImg?.id === img.id
                      ? "2px solid #22c55e"
                      : "1px solid #333",
                }}
                onClick={() => setMainImg(img)}
              />
            ))}
          </div>
        </div>

        {/* RIGHT - INFO */}
        <div style={right}>
          <div style={infoBox}>
            <h3 style={sectionTitle}>Product Info</h3>

            <p><b>💰 Price:</b> {product.price}</p>
            <p><b>📦 Quantity:</b> {product.quantity}</p>
            <p><b>📁 Category:</b> {product.category?.name}</p>
            <p><b>✨ Rarity:</b> {product.rarity?.name}</p>
          </div>

          <div style={descBox}>
            <h3 style={sectionTitle}>Description</h3>
            <p style={{ color: "#bbb", fontSize: 14 }}>
              This is a high quality product with premium design and materials.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== STYLE ===== */

const page = {
  background: "#0f172a",
  minHeight: "100vh",
  padding: 30,
  color: "white",
  fontFamily: "sans-serif",
};

const title = {
  fontSize: 24,
  marginBottom: 20,
  fontWeight: "bold",
};

const card = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 25,
  background: "#111827",
  padding: 20,
  borderRadius: 12,
};

const left = {
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const mainImageBox = {
  width: "100%",
  height: 320,
  background: "#1e293b",
  borderRadius: 12,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  overflow: "hidden",
};

const mainImage = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

const noImage = {
  color: "#666",
};

const thumbRow = {
  display: "flex",
  gap: 10,
  flexWrap: "wrap",
};

const thumb = {
  width: 60,
  height: 60,
  objectFit: "cover",
  borderRadius: 8,
  cursor: "pointer",
};

const right = {
  display: "flex",
  flexDirection: "column",
  gap: 15,
};

const infoBox = {
  background: "#1e293b",
  padding: 15,
  borderRadius: 10,
};

const descBox = {
  background: "#1e293b",
  padding: 15,
  borderRadius: 10,
};

const sectionTitle = {
  fontSize: 14,
  color: "#93c5fd",
  marginBottom: 10,
};

const loading = {
  color: "white",
  padding: 30,
};