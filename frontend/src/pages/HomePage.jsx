import { useState, useEffect } from "react";
import productApi from "../api/productApi";
import useFetch from "../hooks/useFetch";
import Loading from "../components/Loading";

export default function HomePage() {
  const { data: products = [], loading: fetchLoading } = useFetch(productApi.getAll, []);

  const buildImageUrl = (url) => {
    if (!url) return "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=800";
    if (url.startsWith("http")) return url;
    return `http://localhost:5201${url.startsWith("/") ? url : `/${url}`}`;
  };

  const getProductImage = (product) => {
    const imgs = product?.productImages || product?.images || product?.ProductImages || [];
    if (!Array.isArray(imgs) || imgs.length === 0) return "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=800";
    const main = imgs.find((x) => x?.isMain === true || x?.isMain === 1 || x?.isMain === "true") || imgs[0];
    return buildImageUrl(main?.url);
  };

  if (fetchLoading) return <Loading />;

  return (
    <div style={{ color: "white", background: "#e8f5e9" }}>
      {/* HERO SECTION */}
      <section style={{
        height: "90vh",
        display: "flex",
        alignItems: "center",
        padding: "0 5%",
        position: "relative",
        overflow: "hidden",
        background: "radial-gradient(circle at top right, rgba(34,197,94,0.4), transparent 40%), radial-gradient(circle at bottom left, rgba(16,185,129,0.2), transparent 40%)"
      }}>
        <div style={{ maxWidth: 800, zIndex: 1, animation: "fadeInUp 1s ease-out" }}>
          <span style={{
            color: "#22c55e",
            fontWeight: 700,
            letterSpacing: 4,
            textTransform: "uppercase",
            fontSize: 14,
            display: "block",
            marginBottom: 20
          }}>Premium Collection 2024</span>
          <h1 style={{ fontSize: "clamp(48px, 8vw, 90px)", fontWeight: 900, lineHeight: 0.9, letterSpacing: -2, marginBottom: 32 }}>
            COLLECT THE <br />
            <span style={{
              background: "linear-gradient(to right, #22c55e, #4ade80)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}>IMPOSSIBLE.</span>
          </h1>
          <p style={{ fontSize: 18, color: "#4b5563", marginBottom: 48, maxWidth: 500, lineHeight: 1.6 }}>
            Discover rare cards, limited editions, and legendary artifacts from across the universe.
          </p>
          <div style={{ display: "flex", gap: 16 }}>
            <button style={{ padding: "18px 40px", background: "white", color: "black", borderRadius: 12, fontWeight: 700, fontSize: 16 }}>Shop Now</button>
            <button style={{ padding: "18px 40px", background: "rgba(255,255,255,0.4)", border: "1px solid rgba(0,0,0,0.1)", color: "black", borderRadius: 12, fontWeight: 700, fontSize: 16 }}>View Gallery</button>
          </div>
        </div>

        {/* Decorative elements */}
        <div style={{
          position: "absolute",
          right: "-5%",
          top: "15%",
          width: "45vw",
          height: "60vh",
          background: "rgba(34,197,94,0.15)",
          transform: "rotate(-10deg)",
          borderRadius: 40,
          backdropFilter: "blur(100px)",
          border: "1px solid rgba(0,0,0,0.05)",
          zIndex: 0
        }} />
      </section>

      {/* FEATURED PRODUCTS */}
      <section style={{ padding: "100px 5%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 64 }}>
          <div>
            <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 12, color: "#065f46" }}>Featured Drops</h2>
            <p style={{ color: "#4b5563" }}>The latest additions to our curated collection.</p>
          </div>
          <a href="#" style={{ color: "#16a34a", fontWeight: 600 }}>View all products →</a>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 32
        }}>
          {products.map((product) => (
            <div key={product.id} className="product-card" style={{
              background: "rgba(255,255,255,0.6)",
              border: "1px solid rgba(0,0,0,0.05)",
              borderRadius: 24,
              padding: 16,
              transition: "all 0.3s ease",
              cursor: "pointer"
            }}>
              <div style={{
                height: 320,
                borderRadius: 16,
                overflow: "hidden",
                marginBottom: 20,
                position: "relative"
              }}>
                <img
                  src={getProductImage(product)}
                  alt={product.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
                  className="product-img"
                />
                <div style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  background: "rgba(0,0,0,0.5)",
                  backdropFilter: "blur(4px)",
                  padding: "4px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600
                }}>
                  {product.rarity?.name || "Common"}
                </div>
              </div>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: "#065f46" }}>{product.name}</h3>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#16a34a" }}>${product.price?.toLocaleString()}</span>
                  <button style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "#22c55e",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .product-card:hover {
          background: rgba(255,255,255,0.9);
          transform: translateY(-10px);
          border-color: rgba(34,197,94,0.3);
        }
        .product-card:hover .product-img {
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
}