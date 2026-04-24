import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import productApi from "../../../api/productApi";
import categoryApi from "../../../api/categoryApi";
import rarityApi from "../../../api/rarityApi";
import useFetch from "../../../hooks/useFetch";
import useCrud from "../../../hooks/useCrud";

import AdminTable from "../../../components/AdminTable";
import Modal from "../../../components/Modal";
import FormInput from "../../../components/FormInput";
import Loading from "../../../components/Loading";

export default function ProductPage() {
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("");

  const [form, setForm] = useState({
    name: "",
    price: 0,
    quantity: 0,
    categoryId: "",
    rarityId: "",
    description: ""
  });

  const { data = [], loading: fetchLoading, refetch } = useFetch(
    () =>
      categoryFilter
        ? productApi.getByCategory(categoryFilter)
        : productApi.getAll(),
    [categoryFilter]
  );

  const { data: categories = [] } = useFetch(categoryApi.getAll, []);
  const { data: rarities = [] } = useFetch(rarityApi.getAll, []);

  const { create, update, remove, loading } = useCrud(productApi);

  const buildImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/150";
    if (url.startsWith("http")) return url;
    return `http://localhost:5201${url.startsWith("/") ? url : `/${url}`}`;
  };

  const getProductImage = (product) => {
    const imgs = product?.productImages || product?.images || product?.ProductImages || [];
    if (!Array.isArray(imgs) || imgs.length === 0) return "https://via.placeholder.com/150";
    const main = imgs.find((x) => x?.isMain === true || x?.isMain === 1 || x?.isMain === "true") || imgs[0];
    return buildImageUrl(main?.url);
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name || "",
      price: item.price || 0,
      quantity: item.quantity || 0,
      categoryId: item.categoryId || "",
      rarityId: item.rarityId || "",
      description: item.description || ""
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
      resetForm();
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setForm({
      name: "",
      price: 0,
      quantity: 0,
      categoryId: "",
      rarityId: "",
      description: ""
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      await remove(id);
      refetch();
    }
  };

  const handleView = (item) => {
    navigate(`/admin/products/${item.id}`);
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Products</h1>
          <p style={{ color: "var(--text-muted)" }}>Manage your store's products and inventory.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); resetForm(); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add Product
        </button>
      </div>

      <div className="glass-card" style={{ padding: 20, marginBottom: 24, display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ flex: 1 }}>
              <input 
                type="text" 
                placeholder="Search products..." 
                style={{ 
                    width: "100%", 
                    background: "rgba(255,255,255,0.03)", 
                    border: "1px solid var(--border)", 
                    borderRadius: 10, 
                    padding: "10px 16px",
                    color: "white"
                }} 
              />
          </div>
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ 
                background: "#0f172a", 
                border: "1px solid var(--border)", 
                borderRadius: 10, 
                padding: "10px 16px",
                color: "white",
                minWidth: 200
            }}
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
      </div>

      <AdminTable
        columns={["image", "id", "name", "price", "quantity", "category", "rarity"]}
        data={data.map((p) => ({
          ...p,
          image: getProductImage(p),
          category: p?.category?.name || "N/A",
          rarity: p?.rarity?.name || "N/A"
        }))}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit Product" : "Add New Product"}</h2>
        
        <FormInput
          label="Product Name"
          placeholder="Enter product name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <FormInput
              label="Price ($)"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            />
            <FormInput
              label="Quantity"
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
            />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
                <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Category</label>
                <select 
                    value={form.categoryId} 
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    style={{ 
                        width: "100%", 
                        background: "rgba(255,255,255,0.03)", 
                        border: "1px solid var(--border)", 
                        borderRadius: 8, 
                        padding: "12px",
                        color: "white"
                    }}
                >
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Rarity</label>
                <select 
                    value={form.rarityId} 
                    onChange={(e) => setForm({ ...form, rarityId: e.target.value })}
                    style={{ 
                        width: "100%", 
                        background: "rgba(255,255,255,0.03)", 
                        border: "1px solid var(--border)", 
                        borderRadius: 8, 
                        padding: "12px",
                        color: "white"
                    }}
                >
                    <option value="">Select Rarity</option>
                    {rarities.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
            </div>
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
          {loading ? "Saving..." : (editItem ? "Update Product" : "Create Product")}
        </button>
      </Modal>
    </div>
  );
}