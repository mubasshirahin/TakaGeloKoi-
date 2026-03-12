import { useEffect, useState } from "react";
import { apiFetch } from "../api/client.js";

export default function useProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch("/api/profile");
      setProfile(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = async (payload) => {
    setError("");
    const data = await apiFetch("/api/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    setProfile(data);
    return data;
  };

  return { profile, loading, error, reload: load, update };
}
