import { useState } from "react";
import userApi from "../../api/userApi";
import useFetch from "../../hooks/useFetch";
import useCrud from "../../hooks/useCrud";

import AdminTable from "../../components/AdminTable";
import Modal from "../../components/Modal";
import FormInput from "../../components/FormInput";
import Loading from "../../components/Loading";

export default function Users() {
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ username: "", email: "", role: "User", status: "Active" });

  const { data = [], loading: fetchLoading, refetch } = useFetch(userApi.getAll, []);
  const { create, update, remove, loading } = useCrud(userApi);

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({ 
        username: item.username || "", 
        email: item.email || "",
        role: item.role || "User",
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
      setForm({ username: "", email: "", role: "User", status: "Active" });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      await remove(id);
      refetch();
    }
  };

  if (fetchLoading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Users</h1>
          <p style={{ color: "var(--text-muted)" }}>Manage your platform's users and their roles.</p>
        </div>
        <button 
          onClick={() => { setEditItem(null); setForm({ username: "", email: "", role: "User", status: "Active" }); setOpen(true); }} 
          style={{ 
            background: "var(--primary)", 
            color: "white", 
            padding: "12px 24px", 
            borderRadius: 12, 
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(56, 189, 248, 0.3)"
          }}
        >
          + Add User
        </button>
      </div>

      <AdminTable
        columns={["id", "username", "email", "role", "status"]}
        data={data}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal open={open} onClose={() => { setOpen(false); setEditItem(null); }}>
        <h2 style={{ marginBottom: 24, fontSize: 24 }}>{editItem ? "Edit User" : "Add New User"}</h2>
        
        <FormInput
          label="Username"
          placeholder="Enter username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />

        <FormInput
          label="Email Address"
          type="email"
          placeholder="Enter email address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
                <label style={{ display: "block", marginBottom: 8, fontSize: 14, color: "var(--text-muted)" }}>Role</label>
                <select 
                    value={form.role} 
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    style={{ 
                        width: "100%", 
                        background: "rgba(255,255,255,0.03)", 
                        border: "1px solid var(--border)", 
                        borderRadius: 8, 
                        padding: "12px",
                        color: "white"
                    }}
                >
                    <option value="User">User</option>
                    <option value="Admin">Admin</option>
                    <option value="Moderator">Moderator</option>
                </select>
            </div>
            <div>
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
                    <option value="Banned">Banned</option>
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
          {loading ? "Saving..." : (editItem ? "Update User" : "Create User")}
        </button>
      </Modal>
    </div>
  );
}