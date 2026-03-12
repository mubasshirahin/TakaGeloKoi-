import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";

export default function useCategories(type) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch(`/api/categories?type=${type}`);
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [type]);

  const create = async (name) => {
    setError("");
    const created = await apiFetch("/api/categories", {
      method: "POST",
      body: JSON.stringify({ type, name }),
    });
    setItems((prev) => [created, ...prev]);
    return created;
  };

  const remove = async (id) => {
    setError("");
    await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((x) => x._id !== id));
  };

  return { items, loading, error, create, remove, reload: load };
}
