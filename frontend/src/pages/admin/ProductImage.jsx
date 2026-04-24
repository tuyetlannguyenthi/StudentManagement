import { useState } from "react";
import productImageApi from "../../api/productImageApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import FormInput from "../../components/FormInput";
import Loading from "../../components/Loading";

export default function ProductImage() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ productId: "", url: "", isMain: false });

  const { data = [], loading: fetchLoading, refetch } = useFetch(productImageApi.getAll, []);
  const { create, update, remove, loading } = useCrud(productImageApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ 
        productId: item.productId || "", 
        url: item.url || "",
        isMain: item.isMain || false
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
      setForm({ productId: "", url: "", isMain: false });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this image?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Product Images</h1>
          <p style={{ color: "var(--text-muted)" }}>Manage images for all products in the store.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); setForm({ productId: "", url: "", isMain: false }); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add Image
        </button>
      </div>

      <AdminTable
        columns={["id", "productId", "image", "url", "isMain"]}
        data={data.map(img => ({
            ...img,
            image: img.url,
            isMain: img.isMain ? "Main" : "Gallery"
        }))}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit Image" : "Add New Image"}</h2>
        
        <FormInput
          label="Product ID"
          placeholder="Enter Product ID"
          value={form.productId}
          onChange={(e) => setForm({ ...form, productId: e.target.value })}
        />

        <FormInput
          label="Image URL"
          placeholder="Enter full image URL"
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
        />

        <div style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
            <input 
                type="checkbox" 
                checked={form.isMain} 
                onChange={(e) => setForm({ ...form, isMain: e.target.checked })}
                id="isMain"
            />
            <label htmlFor="isMain" style={{ fontSize: 14, cursor: "pointer" }}>Set as main image</label>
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
          {loading ? "Saving..." : (editItem ? "Update Image" : "Add Image")}
        </button>
      </Modal>
    </div>
  );
}