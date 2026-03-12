import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import TransactionList from "../components/TransactionList.jsx";
import useAccounts from "../hooks/useAccounts.js";
import useTransactions from "../hooks/useTransactions.js";
import { apiFetch } from "../api/client.js";

export default function Transfer({ auth }) {
  const { items, error, loading, onDelete, reload } = useTransactions();
  const { accounts } = useAccounts();
  const recentAll = items.slice(0, 5);
  const totalBalance = items.reduce((acc, item) => {
    if (item.type === "income") return acc + item.amount;
    if (item.type === "expense") return acc - item.amount;
    return acc;
  }, 0);
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");

  const canTransfer = accounts.length >= 2;

  useEffect(() => {
    if (!accounts.length) return;
    setFromAccount((prev) => prev || accounts[0].name);
    setToAccount((prev) => prev || accounts[1]?.name || "");
  }, [accounts]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (fromAccount === toAccount) {
      setLocalError("Accounts must be different");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/api/transfers", {
        method: "POST",
        body: JSON.stringify({
          fromAccount,
          toAccount,
          amount: Number(amount),
          date,
          note,
        }),
      });
      setAmount("");
      setNote("");
      await reload();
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
          <h2>Transfers</h2>
          <div className="pill">Transfer</div>
        </div>
        <div className="grid">
          <div className="card">
            <h3>Create Transfer</h3>
            {!canTransfer && (
              <div className="muted">
                Add at least two accounts in Settings to create transfers.
              </div>
            )}
            {canTransfer && (
              <form className="grid" onSubmit={onSubmit}>
                <select
                  className="input"
                  value={fromAccount}
                  onChange={(e) => setFromAccount(e.target.value)}
                  required
                >
                  <option value="">From account</option>
                  {accounts.map((acc) => (
                    <option key={acc._id} value={acc.name}>
                      {acc.name}
                    </option>
                  ))}
                </select>
                <select
                  className="input"
                  value={toAccount}
                  onChange={(e) => setToAccount(e.target.value)}
                  required
                >
                  <option value="">To account</option>
                  {accounts.map((acc) => (
                    <option key={acc._id} value={acc.name}>
                      {acc.name}
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  min="0.01"
                  step="0.01"
                />
                <input
                  className="input"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="text"
                  placeholder="Note (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                {localError && <div className="error">{localError}</div>}
                <button className="button" type="submit" disabled={busy}>
                  {busy ? "Transferring..." : "Transfer"}
                </button>
              </form>
            )}
          </div>
          <div className="card">
            <h3>Recent Transactions</h3>
            <TransactionList
              items={recentAll}
              onDelete={onDelete}
              startingBalance={totalBalance}
            />
          </div>
        </div>
      </section>

      {loading && <div>Loading...</div>}
      {error && <div className="error">{error}</div>}
    </div>
  );
}
