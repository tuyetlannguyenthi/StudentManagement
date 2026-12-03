import { useState, useEffect } from "react";
import axiosClient from "../../api/axiosClient";

export default function Review() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    axiosClient.get("/review")
      .then(d => setItems(Array.isArray(d) ? d : []))
      .catch(() => showToast("Không thể tải danh sách đánh giá", "error"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/review/${id}`);
      setItems((prev) => prev.filter((x) => x.id !== id));
      showToast("Đã xóa đánh giá!");
    } catch {
      showToast("Lỗi khi xóa", "error");
    }
  };

  return (
    <div className="animate-fade-in">
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
        </div>
      )}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>Quản lý Đánh giá</h2>
        <p style={{ color: "var(--text-muted)" }}>Phản hồi từ khách hàng về sản phẩm</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Sản phẩm</th>
              <th>Người dùng</th>
              <th>Đánh giá</th>
              <th>Bình luận</th>
              <th>Ngày</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: "center", padding: 48 }}>Đang tải đánh giá...</td></tr>
            ) : items.length === 0 ? (
               <tr><td colSpan={7}><div className="empty-state">Chưa có đánh giá nào</div></td></tr>
            ) : items.map(r => (
              <tr key={r.id}>
                <td>#{r.id}</td>
                <td>{r.product?.name}</td>
                <td>{r.user?.username}</td>
                <td><span style={{ color: "#ffab00" }}>{"★".repeat(r.rating)}</span></td>
                <td>{r.comment}</td>
                <td>{r.createdAt ? new Date(r.createdAt).toLocaleString("vi-VN") : "—"}</td>
                <td>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-sm btn-outline" onClick={() => setSelectedReview(r)}>Xem</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(r.id)}>Xóa</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedReview && (
        <div className="modal-overlay" onClick={() => setSelectedReview(null)}>
          <div className="modal-content" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Chi tiết đánh giá</h3>
              <button className="modal-close" onClick={() => setSelectedReview(null)}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
               <div style={{ display: "flex", alignItems: "center", gap: 16, background: "#f8fafc", padding: 16, borderRadius: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>
                    {selectedReview.user?.username?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800 }}>{selectedReview.user?.username}</div>
                    <div style={{ fontSize: 12, color: "var(--text-dim)" }}>ID: #{selectedReview.userId}</div>
                  </div>
               </div>
               <div>
                  <div style={{ fontSize: 13, color: "var(--text-dim)", fontWeight: 700, marginBottom: 8 }}>SẢN PHẨM</div>
                  <div style={{ fontWeight: 700, color: "var(--primary)" }}>{selectedReview.product?.name}</div>
               </div>
               <div>
                  <div style={{ fontSize: 13, color: "var(--text-dim)", fontWeight: 700, marginBottom: 8 }}>ĐÁNH GIÁ</div>
                  <div style={{ fontSize: 24, color: "#ffab00" }}>{"★".repeat(selectedReview.rating)}{"☆".repeat(5-selectedReview.rating)}</div>
               </div>
               <div>
                  <div style={{ fontSize: 13, color: "var(--text-dim)", fontWeight: 700, marginBottom: 8 }}>BÌNH LUẬN</div>
                  <div style={{ padding: 16, background: "#fcfdfe", border: "1px solid var(--border)", borderRadius: 12, lineHeight: 1.6 }}>
                    {selectedReview.comment || "Không có bình luận."}
                  </div>
               </div>
            </div>
            <div className="modal-footer" style={{ marginTop: 24 }}>
              <button className="btn btn-primary" onClick={() => setSelectedReview(null)} style={{ width: "100%" }}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}