import { useState } from "react";
import rarityApi from "../../api/rarityApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import FormInput from "../../components/FormInput";
import Loading from "../../components/Loading";

export default function Rarity() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", color: "#ffffff", weight: 1 });

  const { data = [], loading: fetchLoading, refetch } = useFetch(rarityApi.getAll, []);
  const { create, update, remove, loading } = useCrud(rarityApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ 
        name: item.name || "", 
        color: item.color || "#ffffff",
        weight: item.weight || 1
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
      setForm({ name: "", color: "#ffffff", weight: 1 });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this rarity?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Rarities</h1>
          <p style={{ color: "var(--text-muted)" }}>Define item rarity levels and colors.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); setForm({ name: "", color: "#ffffff", weight: 1 }); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add Rarity
        </button>
      </div>

      <AdminTable
        columns={["id", "name", "color", "weight"]}
        data={data}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit Rarity" : "Add New Rarity"}</h2>
        
        <FormInput
          label="Rarity Name"
          placeholder="e.g. Legendary"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Color Accent</label>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <input 
                    type="color" 
                    value={form.color} 
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    style={{ 
                        width: 50, 
                        height: 50, 
                        padding: 0, 
                        border: "none", 
                        background: "none",
                        cursor: "pointer"
                    }}
                />
                <span style={{ fontSize: 14, color: "var(--text-muted)" }}>{form.color}</span>
            </div>
        </div>

        <FormInput
          label="Weight / Probability"
          type="number"
          value={form.weight}
          onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })}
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
          {loading ? "Saving..." : (editItem ? "Update Rarity" : "Create Rarity")}
        </button>
      </Modal>
    </div>
  );
}