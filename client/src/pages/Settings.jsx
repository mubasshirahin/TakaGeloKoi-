import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import { apiFetch } from "../api/client.js";
import useCategories from "../hooks/useCategories.js";

export default function Settings({ auth }) {
  const incomeCategories = useCategories("income");
  const expenseCategories = useCategories("expense");

  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState("");
  const [accountName, setAccountName] = useState("");

  const [incomeName, setIncomeName] = useState("");
  const [expenseName, setExpenseName] = useState("");
  const [localError, setLocalError] = useState("");
  const [dangerBusy, setDangerBusy] = useState(false);

  const loadAccounts = async () => {
    setAccountsError("");
    setAccountsLoading(true);
    try {
      const data = await apiFetch("/api/accounts");
      setAccounts(data);
    } catch (err) {
      setAccountsError(err.message);
    } finally {
      setAccountsLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const onCreateAccount = async (e) => {
    e.preventDefault();
    setLocalError("");
    try {
      const created = await apiFetch("/api/accounts", {
        method: "POST",
        body: JSON.stringify({ name: accountName }),
      });
      setAccounts((prev) => [created, ...prev]);
      setAccountName("");
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const onDeleteAccount = async (id) => {
    setLocalError("");
    try {
      await apiFetch(`/api/accounts/${id}`, { method: "DELETE" });
      setAccounts((prev) => prev.filter((x) => x._id !== id));
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const error = localError || accountsError || incomeCategories.error || expenseCategories.error;

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Settings</h2>
            <p className="muted">Manage accounts and categories.</p>
          </div>
        </div>

        <div className="grid gap-lg">
          <div className="card settings-card">
            <h3>Accounts</h3>
            <form className="grid" onSubmit={onCreateAccount}>
              <input
                className="input"
                type="text"
                placeholder="Account name"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                required
              />
              <button className="button no-glow" type="submit">
                Add Account
              </button>
            </form>
            {accountsLoading && <div className="muted">Loading...</div>}
            {!accountsLoading && accounts.length === 0 && (
              <div className="muted">No accounts yet.</div>
            )}
            {!accountsLoading && accounts.length > 0 && (
              <div className="tag-list">
                {accounts.map((account) => (
                  <div className="tag" key={account._id}>
                    <span className="tag-text">{account.name}</span>
                    <button
                      className="tag-close"
                      type="button"
                      aria-label={`Delete ${account.name}`}
                      onClick={() => onDeleteAccount(account._id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3>Income Categories</h3>
            <form
              className="grid"
              onSubmit={async (e) => {
                e.preventDefault();
                setLocalError("");
                try {
                  await incomeCategories.create(incomeName);
                  setIncomeName("");
                } catch (err) {
                  setLocalError(err.message);
                }
              }}
            >
              <input
                className="input"
                type="text"
                placeholder="Income category"
                value={incomeName}
                onChange={(e) => setIncomeName(e.target.value)}
                required
              />
              <button className="button no-glow" type="submit">
                Add Income Category
              </button>
            </form>
            {incomeCategories.loading && <div className="muted">Loading...</div>}
            {!incomeCategories.loading && incomeCategories.items.length === 0 && (
              <div className="muted">No income categories yet.</div>
            )}
            {!incomeCategories.loading && incomeCategories.items.length > 0 && (
              <div className="tag-list">
                {incomeCategories.items.map((item) => (
                  <div className="tag" key={item._id}>
                    <span className="tag-text">{item.name}</span>
                    <button
                      className="tag-close"
                      type="button"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => incomeCategories.remove(item._id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-lg section-gap">
          <div className="card">
            <h3>Expense Categories</h3>
            <form
              className="grid"
              onSubmit={async (e) => {
                e.preventDefault();
                setLocalError("");
                try {
                  await expenseCategories.create(expenseName);
                  setExpenseName("");
                } catch (err) {
                  setLocalError(err.message);
                }
              }}
            >
              <input
                className="input"
                type="text"
                placeholder="Expense category"
                value={expenseName}
                onChange={(e) => setExpenseName(e.target.value)}
                required
              />
              <button className="button no-glow" type="submit">
                Add Expense Category
              </button>
            </form>
            {expenseCategories.loading && <div className="muted">Loading...</div>}
            {!expenseCategories.loading && expenseCategories.items.length === 0 && (
              <div className="muted">No expense categories yet.</div>
            )}
            {!expenseCategories.loading && expenseCategories.items.length > 0 && (
              <div className="tag-list">
                {expenseCategories.items.map((item) => (
                  <div className="tag" key={item._id}>
                    <span className="tag-text">{item.name}</span>
                    <button
                      className="tag-close"
                      type="button"
                      aria-label={`Delete ${item.name}`}
                      onClick={() => expenseCategories.remove(item._id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid section-gap">
          <div className="card danger-card">
            <h3>Danger Zone</h3>
            <p className="muted">Delete your account and all data.</p>
            <button
              className="button button-outline danger-button"
              type="button"
              disabled={dangerBusy}
              onClick={async () => {
                const ok = window.confirm(
                  "This will permanently delete your account and all data. Continue?"
                );
                if (!ok) return;
                setDangerBusy(true);
                setLocalError("");
                try {
                  await apiFetch("/api/profile", { method: "DELETE" });
                  auth.setToken(null);
                } catch (err) {
                  setLocalError(err.message);
                } finally {
                  setDangerBusy(false);
                }
              }}
            >
              {dangerBusy ? "Deleting..." : "Delete Account"}
            </button>
          </div>
        </div>
      </section>

      {error && <div className="error">{error}</div>}
    </div>
  );
}
