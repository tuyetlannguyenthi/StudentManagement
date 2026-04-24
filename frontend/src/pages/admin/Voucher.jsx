import { useState } from "react";
import voucherApi from "../../api/voucherApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import FormInput from "../../components/FormInput";
import Loading from "../../components/Loading";

export default function Voucher() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ code: "", discount: 0, expiryDate: "" });

  const { data = [], loading: fetchLoading, refetch } = useFetch(voucherApi.getAll, []);
  const { create, update, remove, loading } = useCrud(voucherApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ 
        code: item.code || "", 
        discount: item.discount || 0,
        expiryDate: item.expiryDate ? item.expiryDate.split('T')[0] : ""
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
      setForm({ code: "", discount: 0, expiryDate: "" });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this voucher?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Vouchers</h1>
          <p style={{ color: "var(--text-muted)" }}>Manage discount codes and promotions.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); setForm({ code: "", discount: 0, expiryDate: "" }); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add Voucher
        </button>
      </div>

      <AdminTable
        columns={["id", "code", "discount", "expiryDate"]}
        data={data.map(v => ({
            ...v,
            expiryDate: v.expiryDate ? new Date(v.expiryDate).toLocaleDateString() : "No expiry"
        }))}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit Voucher" : "Add New Voucher"}</h2>
        
        <FormInput
          label="Voucher Code"
          placeholder="e.g. SUMMER2024"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
        />

        <FormInput
          label="Discount Amount (%)"
          type="number"
          placeholder="Enter discount percentage"
          value={form.discount}
          onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })}
        />

        <FormInput
          label="Expiry Date"
          type="date"
          value={form.expiryDate}
          onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
        />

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
          {loading ? "Saving..." : (editItem ? "Update Voucher" : "Create Voucher")}
        </button>
      </Modal>
    </div>
  );
}