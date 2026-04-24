import { useState } from "react";
import brandApi from "../../api/brandApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import FormInput from "../../components/FormInput";
import Loading from "../../components/Loading";

export default function Brand() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", country: "" });

  const { data = [], loading: fetchLoading, refetch } = useFetch(brandApi.getAll, []);
  const { create, update, remove, loading } = useCrud(brandApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ 
        name: item.name || "", 
        description: item.description || "",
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
      setForm({ name: "", description: "", country: "" });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this brand?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Brands</h1>
          <p style={{ color: "var(--text-muted)" }}>Manage product brands and manufacturers.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); setForm({ name: "", description: "", country: "" }); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add Brand
        </button>
      </div>

      <AdminTable
        columns={["id", "name", "country", "description"]}
        data={data}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit Brand" : "Add New Brand"}</h2>
        
        <FormInput
          label="Brand Name"
          placeholder="Enter brand name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <FormInput
          label="Country"
          placeholder="Enter country of origin"
          value={form.country}
          onChange={(e) => setForm({ ...form, country: e.target.value })}
        />

        <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Description</label>
            <textarea 
                value={form.description} 
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Enter brand description"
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
          {loading ? "Saving..." : (editItem ? "Update Brand" : "Create Brand")}
        </button>
      </Modal>
    </div>
  );
}