import { useState } from "react";

import rarityApi from "../../../api/rarityApi";
import useFetch from "../../../hooks/useFetch";
import useCrud from "../../../hooks/useCrud";

import AdminTable from "../../../components/AdminTable";
import Modal from "../../../components/Modal";
import FormInput from "../../../components/FormInput";
import Loading from "../../../components/Loading";

export default function RarityPage() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const [form, setForm] = useState({
    name: "",
    level: ""
  });

  // GET ALL
  const { data, loading, refetch } = useFetch(rarityApi.getAll, []);

  // CRUD
  const { create, update, remove, loading: crudLoading } =
    useCrud(rarityApi);

  // CREATE
  const handleCreate = () => {
    setEditItem(null);
    setForm({ name: "", level: "" });
    setOpen(true);
  };

  // EDIT
  const handleEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name || "",
      level: item.level || ""
    });
    setOpen(true);
  };

  // SAVE
  const handleSave = async () => {
    try {
      const payload = {
        name: form.name,
        level: Number(form.level)
      };

      if (!payload.name || payload.level < 0) {
        alert("Invalid input");
        return;
      }

      if (editItem) {
        await update(editItem.id, {
          ...payload,
          id: editItem.id
        });
      } else {
        await create(payload);
      }

      setOpen(false);
      refetch();
    } catch (err) {
      console.log("Save error:", err.response?.data || err.message);
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    if (window.confirm("Delete this rarity?")) {
      await remove(id);
      refetch();
    }
  };

  if (loading) return <Loading />;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Rarity</h2>

      <button onClick={handleCreate} style={styles.btnAdd}>
        + Create Rarity
      </button>

      <AdminTable
        columns={["id", "name", "level"]}
        data={data}
        renderActions={(item) => (
          <div style={{ display: "flex", gap: 10 }}>
            <button
              style={styles.btnEdit}
              onClick={() => handleEdit(item)}
            >
              Edit
            </button>

            <button
              style={styles.btnDelete}
              onClick={() => handleDelete(item.id)}
            >
              Delete
            </button>
          </div>
        )}
      />

      {/* MODAL */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <h3 style={{ color: "white" }}>
          {editItem ? "Edit Rarity" : "Create Rarity"}
        </h3>

        <FormInput
          label="Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <FormInput
          label="Level"
          type="number"
          value={form.level}
          onChange={(e) =>
            setForm({ ...form, level: e.target.value })
          }
        />

        <button onClick={handleSave} style={styles.btnSave}>
          {crudLoading
            ? "Saving..."
            : editItem
            ? "Update"
            : "Create"}
        </button>
      </Modal>
    </div>
  );
}
const styles = {
  container: {
    padding: 20,
    background: "#020617",
    minHeight: "100vh",
    color: "#e2e8f0"
  },

  title: {
    marginBottom: 15
  },

  btnAdd: {
    marginBottom: 15,
    padding: "8px 12px",
    background: "#38bdf8",
    border: "none",
    borderRadius: 6,
    cursor: "pointer"
  },

  btnEdit: {
    background: "#facc15",
    border: "none",
    padding: "5px 10px",
    borderRadius: 4,
    cursor: "pointer"
  },

  btnDelete: {
    background: "#ef4444",
    border: "none",
    padding: "5px 10px",
    borderRadius: 4,
    cursor: "pointer",
    color: "white"
  },

  btnSave: {
    marginTop: 15,
    padding: "10px 15px",
    background: "#22c55e",
    border: "none",
    borderRadius: 6,
    cursor: "pointer"
  }
};