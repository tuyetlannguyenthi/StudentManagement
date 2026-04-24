import { useState } from "react";
import { useNavigate } from "react-router-dom";
import orderApi from "../../api/orderApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import Loading from "../../components/Loading";

export default function Orders() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ status: "Pending" });

  const { data = [], loading: fetchLoading, refetch } = useFetch(orderApi.getAll, []);
  const { update, remove, loading } = useCrud(orderApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ status: item.status || "Pending" });
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      await update(editItem.id, { ...editItem, status: form.status });
      setOpen(false);
      setEditItem(null);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this order?")) {
      await remove(id);
      refetch();
    }
  };

  const handleView = (item) => {
    navigate(`/admin/orders/${item.id}`);
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Orders</h1>
          <p style={{ color: "var(--text-muted)" }}>Track and manage customer orders.</p>
        </div>
      </div>

      <AdminTable
        columns={["id", "userId", "total", "status", "createdAt"]}
        data={data.map(o => ({
            ...o,
            createdAt: new Date(o.createdAt).toLocaleDateString()
        }))}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>Update Order Status</h2>
        
        <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Status</label>
            <select 
                value={form.status} 
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                style={{ 
                    width: "100%", 
                    background: "rgba(255,255,255,0.03)", 
                    border: "1px solid var(--border)", 
                    borderRadius: 8, 
                    padding: "12px",
                    color: "white"
                }}
            >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Refunded">Refunded</option>
            </select>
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
          {loading ? "Updating..." : "Update Status"}
        </button>
      </Modal>
    </div>
  );
}