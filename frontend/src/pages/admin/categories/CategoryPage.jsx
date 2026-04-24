import { useState } from "react";
import categoryApi from "../../../api/categoryApi";
import useFetch from "../../../hooks/useFetch";
import useCrud from "../../../hooks/useCrud";

import AdminTable from "../../../components/AdminTable";
import Modal from "../../../components/Modal";
import FormInput from "../../../components/FormInput";
import Loading from "../../../components/Loading";

export default function CategoryPage() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });

  const { data = [], loading: fetchLoading, refetch } = useFetch(categoryApi.getAll, []);
  const { create, update, remove, loading } = useCrud(categoryApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ name: item.name || "", description: item.description || "" });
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
      setForm({ name: "", description: "" });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Categories</h1>
          <p style={{ color: "var(--text-muted)" }}>Organize your products into logical categories.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); setForm({ name: "", description: "" }); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add Category
        </button>
      </div>

      <AdminTable
        columns={["id", "name", "description"]}
        data={data}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit Category" : "Add New Category"}</h2>
        
        <FormInput
          label="Category Name"
          placeholder="Enter category name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Description</label>
            <textarea 
                value={form.description} 
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Enter category description"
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
          {loading ? "Saving..." : (editItem ? "Update Category" : "Create Category")}
        </button>
      </Modal>
    </div>
  );
}