import { useState } from "react";
import addressApi from "../../api/addressApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import FormInput from "../../components/FormInput";
import Loading from "../../components/Loading";

export default function Address() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ userId: "", street: "", city: "", country: "" });

  const { data = [], loading: fetchLoading, refetch } = useFetch(addressApi.getAll, []);
  const { create, update, remove, loading } = useCrud(addressApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ 
        userId: item.userId || "", 
        street: item.street || "",
        city: item.city || "",
        country: item.country || ""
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
      setForm({ userId: "", street: "", city: "", country: "" });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Addresses</h1>
          <p style={{ color: "var(--text-muted)" }}>Manage customer delivery and billing addresses.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); setForm({ userId: "", street: "", city: "", country: "" }); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add Address
        </button>
      </div>

      <AdminTable
        columns={["id", "userId", "street", "city", "country"]}
        data={data}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit Address" : "Add New Address"}</h2>
        
        <FormInput
          label="User ID"
          placeholder="Enter User ID"
          value={form.userId}
          onChange={(e) => setForm({ ...form, userId: e.target.value })}
        />

        <FormInput
          label="Street"
          placeholder="Enter street address"
          value={form.street}
          onChange={(e) => setForm({ ...form, street: e.target.value })}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <FormInput
              label="City"
              placeholder="Enter city"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <FormInput
              label="Country"
              placeholder="Enter country"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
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
          {loading ? "Saving..." : (editItem ? "Update Address" : "Create Address")}
        </button>
      </Modal>
    </div>
  );
}
