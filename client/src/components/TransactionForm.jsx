import { useEffect, useState } from "react";

export default function TransactionForm({
  onCreate,
  type,
  onTypeChange,
  lockedType,
  accounts = [],
  categories = [],
}) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [account, setAccount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (lockedType) return;
    if (type) return;
    onTypeChange?.("expense");
  }, [type, onTypeChange, lockedType]);

  const effectiveType = lockedType || type || "expense";

  useEffect(() => {
    if (!accounts.length) return;
    setAccount((prev) => (prev ? prev : accounts[0].name));
  }, [accounts]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onCreate({
        type: effectiveType,
        amount: Number(amount),
        category,
        account,
        date,
        note,
      });
      setAmount("");
      setCategory("");
      setNote("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const categoryListId = lockedType
    ? `category-${lockedType}`
    : "category-suggestions";

  return (
    <form className="grid" onSubmit={submit}>
      {!lockedType && (
        <select
          className="input"
          value={effectiveType}
          onChange={(e) => onTypeChange?.(e.target.value)}
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      )}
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
      <input
        className="input"
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        min="0"
        step="0.01"
      />
      <input
        className="input"
        type="text"
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        list={categoryListId}
        required
      />
      <datalist id={categoryListId}>
        {categories.map((item) => (
          <option key={item._id} value={item.name} />
        ))}
      </datalist>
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
      {error && <div className="error">{error}</div>}
      <button className="button" type="submit" disabled={busy}>
        {busy ? "Saving..." : "Add"}
      </button>
    </form>
  );
}
