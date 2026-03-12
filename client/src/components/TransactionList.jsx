const formatMoney = (n) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(
    Number(n || 0)
  );

const formatDate = (value) => new Date(value).toISOString().slice(0, 10);

export default function TransactionList({ items, onDelete, startingBalance }) {
  if (!items.length) {
    return <div className="muted">No transactions yet.</div>;
  }

  const total =
    typeof startingBalance === "number"
      ? startingBalance
      : items.reduce((acc, item) => {
          if (item.type === "income") return acc + item.amount;
          if (item.type === "expense") return acc - item.amount;
          return acc;
        }, 0);

  let running = total;

  return (
    <div className="txn-list">
      {items.map((item) => {
        const delta = item.type === "income" ? item.amount : -item.amount;
        const prev = running - delta;
        const next = running;
        running = prev;

        return (
          <div className="txn-row" key={item._id}>
            <div className="txn-main">
              <div className="txn-title">
                <span className={`pill ${item.type === "income" ? "pill-green" : "pill-red"}`}>
                  {item.type}
                </span>
                <span className="txn-label">{item.category}</span>
                {item.account && <span className="txn-meta">{item.account}</span>}
              </div>
              <div className="txn-sub">
                <span>{formatDate(item.date)}</span>
                <span className="txn-note">{item.note || "No note"}</span>
              </div>
            </div>
            <div className="txn-right">
              <div className={`txn-amount ${item.type === "income" ? "positive" : "negative"}`}>
                {formatMoney(delta)}
              </div>
              <div className="txn-balance">
                <span>{formatMoney(prev)}</span>
                <span className="txn-arrow">→</span>
                <span>{formatMoney(next)}</span>
              </div>
              <button className="txn-delete" onClick={() => onDelete(item._id)}>
                ×
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
