import { useState } from "react";
import paymentApi from "../../api/paymentApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import FormInput from "../../components/FormInput";
import Loading from "../../components/Loading";

export default function Payment() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ method: "", status: "Active" });

  const { data = [], loading: fetchLoading, refetch } = useFetch(paymentApi.getAll, []);
  const { create, update, remove, loading } = useCrud(paymentApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ 
        method: item.method || "", 
        status: item.status || "Active"
    });
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editItem) {
        await update(editItem.id, { ...form, id: editItem.id });
      } else {
        await create(form);
      }
      setOpen(false);
      setEditItem(null);
      setForm({ method: "", status: "Active" });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this payment method?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Payment Methods</h1>
          <p style={{ color: "var(--text-muted)" }}>Configure and manage accepted payment gateways.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); setForm({ method: "", status: "Active" }); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add Payment Method
        </button>
      </div>

      <AdminTable
        columns={["id", "method", "status"]}
        data={data}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit Payment Method" : "Add New Payment Method"}</h2>
        
        <FormInput
          label="Payment Method"
          placeholder="e.g. Credit Card, PayPal, Crypto"
          value={form.method}
          onChange={(e) => setForm({ ...form, method: e.target.value })}
        />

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
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Maintenance">Maintenance</option>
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
          {loading ? "Saving..." : (editItem ? "Update Method" : "Create Method")}
        </button>
      </Modal>
    </div>
  );
}