import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";

export default function useTransactions() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch("/api/transactions");
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (payload) => {
    const created = await apiFetch("/api/transactions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setItems((prev) => [created, ...prev]);
    return created;
  };

  const onDelete = async (id) => {
    await apiFetch(`/api/transactions/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((x) => x._id !== id));
  };

  return { items, error, loading, onCreate, onDelete, reload: load };
}
