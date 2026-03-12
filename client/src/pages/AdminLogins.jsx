import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import { apiFetch } from "../api/client.js";

const formatDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString();
};

export default function AdminLogins({ auth }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setError("");
      setLoading(true);
      try {
        const data = await apiFetch("/api/admin/logins?limit=200");
        setItems(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Login Audit</h2>
            <p className="muted">Only the owner can view this page.</p>
          </div>
        </div>

        {loading && <div className="muted">Loading...</div>}
        {error && <div className="error">{error}</div>}

        {!loading && !error && (
          <div className="card">
            {items.length === 0 ? (
              <div className="muted">No login events yet.</div>
            ) : (
              <div className="table">
                <div className="table-head">
                  <div>Date</div>
                  <div>Status</div>
                  <div>Email</div>
                  <div>IP</div>
                  <div>User Agent</div>
                  <div></div>
                </div>
                {items.map((item) => (
                  <div className="table-row" key={item._id}>
                    <div>{formatDate(item.createdAt)}</div>
                    <div>{item.success ? "Success" : "Failed"}</div>
                    <div>{item.email}</div>
                    <div>{item.ip || "-"}</div>
                    <div className="txn-note">{item.userAgent || "-"}</div>
                    <div></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
