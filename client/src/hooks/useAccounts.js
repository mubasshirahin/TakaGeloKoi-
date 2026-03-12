import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";

export default function useAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch("/api/accounts");
      setAccounts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return { accounts, error, loading, reload: load };
}
