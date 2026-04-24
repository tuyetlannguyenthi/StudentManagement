import { useState } from "react";

export default function ProductForm({ onSubmit }) {
  const [form, setForm] = useState({
    name: "",
    price: 0,
    quantity: 0,
    categoryId: 1,
    rarityId: 1
  });

  return (
    <div className="card">
      <input className="input" placeholder="Name"
        onChange={e => setForm({ ...form, name: e.target.value })} />

      <input className="input" type="number" placeholder="Price"
        onChange={e => setForm({ ...form, price: e.target.value })} />

      <button className="btn btn-success" onClick={() => onSubmit(form)}>
        Save
      </button>
    </div>
  );
}