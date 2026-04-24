// src/hooks/useCrud.js
import { useState } from "react";

export default function useCrud(api) {
  const [loading, setLoading] = useState(false);

  const run = async (fn) => {
    setLoading(true);
    try {
      return await fn();
    } catch (err) {
      console.log("CRUD error:", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    create: (data) => run(() => api.create(data)),
    update: (id, data) => run(() => api.update(id, data)),
    remove: (id) => run(() => api.delete(id)),
  };
}