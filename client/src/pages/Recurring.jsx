import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import useAccounts from "../hooks/useAccounts.js";
import useCategories from "../hooks/useCategories.js";
import { apiFetch } from "../api/client.js";

const formatMoney = (n) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(
    Number(n || 0)
  );

export default function Recurring({ auth }) {
  const { accounts } = useAccounts();
  const incomeCategories = useCategories("income");
  const expenseCategories = useCategories("expense");
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [account, setAccount] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  const [customMonths, setCustomMonths] = useState("2");
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  useEffect(() => {
    const loadRecurring = async () => {
      setLoadError("");
      setLoading(true);
      try {
        const data = await apiFetch("/api/recurring");
        setItems(data);
      } catch (err) {
        setLoadError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadRecurring();
  }, []);

  const categories = type === "income" ? incomeCategories.items : expenseCategories.items;

  const addRecurring = async (e) => {
    e.preventDefault();
    setError("");
    if (!amount || !category || !account || !startDate) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      const created = await apiFetch("/api/recurring", {
        method: "POST",
        body: JSON.stringify({
          type,
          amount: Number(amount),
          category,
          account,
          frequency,
          intervalMonths: frequency === "custom" ? Number(customMonths || 1) : null,
          startDate,
          note,
        }),
      });
      setItems((prev) => [created, ...prev]);
      setAmount("");
      setCategory("");
      setNote("");
    } catch (err) {
      setError(err.message);
    }
  };

  const removeRecurring = async (id) => {
    try {
      await apiFetch(`/api/recurring/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const nextRun = (item) => {
    const d = new Date(item.startDate);
    if (item.frequency === "daily") d.setDate(d.getDate() + 1);
    if (item.frequency === "weekly") d.setDate(d.getDate() + 7);
    if (item.frequency === "monthly") d.setMonth(d.getMonth() + 1);
    if (item.frequency === "custom") {
      const interval = Number(item.intervalMonths || 1);
      d.setMonth(d.getMonth() + interval);
    }
    if (item.frequency === "yearly") d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  };

  const upcoming = useMemo(
    () => items.map((x) => ({ ...x, next: nextRun(x) })),
    [items]
  );

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />
      <section className="section">
        <div className="section-head">
          <h2>Recurring</h2>
        </div>
        <div className="grid two">
          <div className="card">
            <h3>Add Recurring</h3>
            <form className="grid" onSubmit={addRecurring}>
              <select
                className="input"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              <input
                className="input"
                type="text"
                placeholder="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                list={`recurring-${type}-cats`}
                required
              />
              <datalist id={`recurring-${type}-cats`}>
                {categories.map((c) => (
                  <option key={c._id} value={c.name} />
                ))}
              </datalist>
              <select
                className="input"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                required
              >
                <option value="">Select account</option>
                {accounts.map((acc) => (
                  <option key={acc._id} value={acc.name}>
                    {acc.name}
                  </option>
                ))}
              </select>
              <select
                className="input"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="custom">Custom (months)</option>
                <option value="yearly">Yearly</option>
              </select>
              {frequency === "custom" && (
                <input
                  className="input"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Interval in months"
                  value={customMonths}
                  onChange={(e) => setCustomMonths(e.target.value)}
                  required
                />
              )}
              <input
                className="input"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
              <input
                className="input"
                type="text"
                placeholder="Note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              {error && <div className="error">{error}</div>}
              <button className="button" type="submit">
                Add Recurring
              </button>
            </form>
          </div>
          <div className="card">
            <h3>Upcoming</h3>
            {loading && <div className="muted">Loading recurring items...</div>}
            {loadError && <div className="error">{loadError}</div>}
            {!loading && !loadError && upcoming.length === 0 ? (
              <div className="muted">No recurring items yet.</div>
            ) : (
              <div className="recurring-list">
                {upcoming.map((item) => (
                  <div className="recurring-row" key={item._id}>
                    <div>
                      <div className="recurring-title">
                        {item.category} - {item.account}
                      </div>
                      <div className="muted">
                        {item.frequency} - Next: {item.next}
                      </div>
                    </div>
                    <div className="recurring-meta">
                      <div
                        className={`txn-amount ${
                          item.type === "income" ? "positive" : "negative"
                        }`}
                      >
                        {formatMoney(item.amount)}
                      </div>
                      <button
                        className="txn-delete"
                        onClick={() => removeRecurring(item._id)}
                        type="button"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
