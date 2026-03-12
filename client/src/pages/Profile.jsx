import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import useProfile from "../hooks/useProfile.js";

export default function Profile({ auth }) {
  const { profile, loading, error, update } = useProfile();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [currency, setCurrency] = useState("BDT");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!profile) return;
    setName(profile.name || "");
    setPhone(profile.phone || "");
    setPhotoUrl(profile.photoUrl || "");
    setCurrency(profile.currency || "BDT");
  }, [profile]);

  const onSave = async (e) => {
    e.preventDefault();
    setLocalError("");
    setBusy(true);
    try {
      await update({ name, phone, photoUrl, currency });
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Profile</h2>
            <p className="muted">Update your profile information.</p>
          </div>
        </div>

        <div className="card">
          {loading ? (
            <div className="muted">Loading...</div>
          ) : (
            <form className="grid" onSubmit={onSave}>
              <input
                className="input"
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                className="input"
                type="text"
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <input
                className="input"
                type="text"
                placeholder="Photo URL"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
              />
              <select
                className="input"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="BDT">BDT</option>
                <option value="USD">USD</option>
              </select>
              <button className="button" type="submit" disabled={busy}>
                {busy ? "Saving..." : "Save Profile"}
              </button>
            </form>
          )}
        </div>
      </section>

      {(localError || error) && <div className="error">{localError || error}</div>}
    </div>
  );
}
