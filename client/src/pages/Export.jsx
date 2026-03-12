import { useState } from "react";
import Navbar from "../components/Navbar.jsx";

export default function Export({ auth }) {
  const [format, setFormat] = useState("csv");
  const [range, setRange] = useState("all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const onExport = async () => {
    setError("");
    setBusy(true);
    try {
      const res = await fetch(
        `${API_URL}/api/export?format=${encodeURIComponent(
          format
        )}&range=${encodeURIComponent(range)}`,
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      if (!res.ok) {
        throw new Error("Export failed");
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `transactions-${range}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />
      <section className="section">
        <div className="section-head">
          <h2>Export</h2>
        </div>
        <div className="card">
          <form className="grid">
            <select
              className="input"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="csv">CSV</option>
              <option value="pdf">PDF</option>
            </select>
            <select
              className="input"
              value={range}
              onChange={(e) => setRange(e.target.value)}
            >
              <option value="hour">Last hour</option>
              <option value="week">Last week</option>
              <option value="month">Last month</option>
              <option value="year">Last year</option>
              <option value="all">All time</option>
            </select>
            <button className="button" type="button" onClick={onExport} disabled={busy}>
              {busy ? "Exporting..." : `Export ${format.toUpperCase()}`}
            </button>
          </form>
          <div className="muted" style={{ marginTop: 12 }}>
            Range: {range.replace(/^./, (c) => c.toUpperCase())}
          </div>
          {error && <div className="error" style={{ marginTop: 12 }}>{error}</div>}
        </div>
      </section>
    </div>
  );
}
