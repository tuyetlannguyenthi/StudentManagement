import { useState } from "react";
import reviewApi from "../../api/reviewApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import Loading from "../../components/Loading";

export default function Review() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ rating: 5, comment: "" });

  const { data = [], loading: fetchLoading, refetch } = useFetch(reviewApi.getAll, []);
  const { update, remove, loading } = useCrud(reviewApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ 
        rating: item.rating || 5, 
        comment: item.comment || ""
    });
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      await update(editItem.id, { ...editItem, ...form });
      setOpen(false);
      setEditItem(null);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this review?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Product Reviews</h1>
          <p style={{ color: "var(--text-muted)" }}>Monitor and manage customer feedback.</p>
        </div>
      </div>

      <AdminTable
        columns={["id", "productId", "userId", "rating", "comment", "createdAt"]}
        data={data.map(r => ({
            ...r,
            createdAt: new Date(r.createdAt).toLocaleDateString()
        }))}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>Edit Review</h2>
        
        <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Rating</label>
            <select 
                value={form.rating} 
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                style={{ 
                    width: "100%", 
                    background: "rgba(255,255,255,0.03)", 
                    border: "1px solid var(--border)", 
                    borderRadius: 8, 
                    padding: "12px",
                    color: "white"
                }}
            >
                {[1,2,3,4,5].map(i => <option key={i} value={i}>{i} Stars</option>)}
            </select>
        </div>

        <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Comment</label>
            <textarea 
                value={form.comment} 
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                style={{ 
                    width: "100%", 
                    background: "rgba(255,255,255,0.03)", 
                    border: "1px solid var(--border)", 
                    borderRadius: 8, 
                    padding: "12px",
                    color: "white",
                    minHeight: 100,
                    outline: "none"
                }}
            />
        </div>

        <button 
            onClick={handleSave} 
            disabled={loading} 
            style={{ 
                width: "100%", 
                background: "var(--primary)", 
                color: "white", 
                padding: "14px", 
                borderRadius: 12, 
                fontWeight: 600,
                marginTop: 10,
                opacity: loading ? 0.7 : 1
            }}
        >
          {loading ? "Updating..." : "Update Review"}
        </button>
      </Modal>
    </div>
  );
}