import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import { apiFetch } from "../api/client.js";

const formatMoney = (n) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(
    Number(n || 0)
  );

const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export default function Snapshot({ auth }) {
  const [current, setCurrent] = useState(null);
  const [previous, setPrevious] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setError("");
      setLoading(true);
      try {
        const now = new Date();
        const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const [curData, prevData] = await Promise.all([
          apiFetch(`/api/transactions/summary/month?month=${monthKey(now)}`),
          apiFetch(`/api/transactions/summary/month?month=${monthKey(prev)}`),
        ]);
        setCurrent(curData);
        setPrevious(prevData);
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
            <h2>Monthly Snapshot</h2>
            <p className="muted">Quick view of current and previous month.</p>
          </div>
        </div>

        {loading && <div className="muted">Loading...</div>}
        {error && <div className="error">{error}</div>}

        {!loading && !error && current && (
          <div className="grid two">
            <div className="card">
              <h3>This Month</h3>
              <div className="summary">
                <div className="summary-card">
                  <div className="summary-title">Income</div>
                  <div className="summary-value positive">{formatMoney(current.income)}</div>
                </div>
                <div className="summary-card">
                  <div className="summary-title">Expense</div>
                  <div className="summary-value negative">{formatMoney(current.expense)}</div>
                </div>
                <div className="summary-card">
                  <div className="summary-title">Net</div>
                  <div
                    className={`summary-value ${current.net >= 0 ? "positive" : "negative"}`}
                  >
                    {formatMoney(current.net)}
                  </div>
                </div>
              </div>
            </div>
            <div className="card">
              <h3>Previous Month</h3>
              <div className="summary">
                <div className="summary-card">
                  <div className="summary-title">Income</div>
                  <div className="summary-value positive">{formatMoney(previous?.income)}</div>
                </div>
                <div className="summary-card">
                  <div className="summary-title">Expense</div>
                  <div className="summary-value negative">{formatMoney(previous?.expense)}</div>
                </div>
                <div className="summary-card">
                  <div className="summary-title">Net</div>
                  <div
                    className={`summary-value ${
                      (previous?.net || 0) >= 0 ? "positive" : "negative"
                    }`}
                  >
                    {formatMoney(previous?.net)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
