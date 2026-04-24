// src/hooks/useFetch.js
import { useState, useEffect } from "react";

export default function useFetch(apiFn, deps = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiFn();

      const result = res?.data ?? res;

      setData(Array.isArray(result) ? result : []);
    } catch (err) {
      console.log("Fetch error:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, deps);

  return { data, loading, refetch: fetchData };
}