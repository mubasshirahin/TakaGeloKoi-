import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import useAccounts from "../hooks/useAccounts.js";
import useTransactions from "../hooks/useTransactions.js";

const formatMoney = (n) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(
    Number(n || 0)
  );

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Dashboard({ auth }) {
  const { items, error, loading, onCreate } = useTransactions();
  const { accounts } = useAccounts();
  const [initAccount, setInitAccount] = useState("");
  const [initAmount, setInitAmount] = useState("");
  const [initError, setInitError] = useState("");

  useEffect(() => {
    if (initAccount && !accounts.find((acc) => acc.name === initAccount)) {
      setInitAccount("");
    }
  }, [accounts, initAccount]);

  const totals = items.reduce(
    (acc, item) => {
      if (item.type === "income") acc.income += item.amount;
      if (item.type === "expense") acc.expense += item.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const totalMoney = totals.income - totals.expense;

  const moneyByAccount = accounts.reduce((acc, account) => {
    acc[account.name] = 0;
    return acc;
  }, {});

  for (const item of items) {
    if (!item.account) continue;
    const name = item.account;
    const delta = item.type === "income" ? item.amount : -item.amount;
    moneyByAccount[name] = (moneyByAccount[name] || 0) + delta;
  }

  const pieEntries = Object.entries(moneyByAccount)
    .filter(([, value]) => Number(value) !== 0)
    .map(([name, value]) => ({ name, value, abs: Math.abs(value) }));

  const pieTotal = pieEntries.reduce((sum, entry) => sum + entry.abs, 0);
  const pieColors = ["#c1121f", "#22c55e", "#38bdf8", "#f97316", "#a78bfa", "#facc15"];
  const pieGradient = pieTotal
    ? `conic-gradient(${pieEntries
        .reduce((acc, entry, idx) => {
          const start = acc.offset;
          const angle = (entry.abs / pieTotal) * 360;
          const end = start + angle;
          acc.parts.push(
            `${pieColors[idx % pieColors.length]} ${start.toFixed(2)}deg ${end.toFixed(2)}deg`
          );
          acc.offset = end;
          return acc;
        }, { offset: 0, parts: [] }).parts.join(", ")})`
    : "none";

  const byMonth = items.reduce((acc, item) => {
    const d = new Date(item.date);
    if (Number.isNaN(d.getTime())) return acc;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = acc[key] || { income: 0, expense: 0 };
    if (item.type === "income") entry.income += item.amount;
    if (item.type === "expense") entry.expense += item.amount;
    acc[key] = entry;
    return acc;
  }, {});

  const buildLastMonths = (count) => {
    const now = new Date();
    const list = [];
    for (let i = count - 1; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      list.push({ key, income: 0, expense: 0 });
    }
    return list;
  };

  const months = buildLastMonths(6).map((m) => ({
    ...m,
    ...(byMonth[m.key] || {}),
  }));

  const maxMonth = Math.max(
    1,
    ...months.map((m) => Math.max(m.income, m.expense))
  );

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Home</h2>
            <p className="muted">Total money and money by account.</p>
          </div>
        </div>

        <div className="summary">
          <div className="card summary-card">
            <div className="summary-title">Total Money</div>
            <div className="summary-value">{formatMoney(totalMoney)}</div>
          </div>
          <div className="card summary-card">
            <div className="summary-title">Money By Account</div>
            <div className="accounts-list">
              {Object.keys(moneyByAccount).length === 0 && (
                <div className="muted">No accounts yet.</div>
              )}
              {Object.entries(moneyByAccount).map(([name, value]) => (
                <div className="accounts-row" key={name}>
                  <div>{name}</div>
                  <div className="right">{formatMoney(value)}</div>
                  <button
                    className="icon-button"
                    type="button"
                    aria-label={`Set initial balance for ${name}`}
                    onClick={() => {
                      setInitAccount((prev) => (prev === name ? "" : name));
                      setInitAmount("");
                      setInitError("");
                    }}
                  >
                    ✎
                  </button>
                  {initAccount === name && (
                    <form
                      className="init-form inline"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setInitError("");
                        const amountNum = Number(initAmount);
                        if (!Number.isFinite(amountNum) || amountNum < 0) {
                          setInitError("Enter a valid amount.");
                          return;
                        }
                        const current = Number(value || 0);
                        const delta = amountNum - current;
                        if (delta === 0) {
                          setInitError("No change to apply.");
                          return;
                        }
                        const type = delta > 0 ? "income" : "expense";
                        try {
                          await onCreate({
                            type,
                            amount: Math.abs(delta),
                            category: "Opening Balance",
                            account: name,
                            date: new Date().toISOString(),
                            note: "Initial balance adjustment",
                          });
                          setInitAmount("");
                          setInitAccount("");
                        } catch (err) {
                          setInitError(err.message);
                        }
                      }}
                    >
                      <div className="init-row inline">
                        <input
                          className="input"
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="New balance"
                          value={initAmount}
                          onChange={(e) => setInitAmount(e.target.value)}
                          required
                        />
                        <button className="button" type="submit">
                          Update
                        </button>
                      </div>
                      {initError && <div className="error">{initError}</div>}
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="card summary-card">
            <div className="summary-title">Account Balances</div>
            {pieTotal === 0 ? (
              <div className="muted">No balances to show.</div>
            ) : (
              <div className="pie-wrap">
                <div className="pie-chart" style={{ background: pieGradient }} />
                <div className="pie-legend">
                  {pieEntries.map((entry, idx) => (
                    <div className="pie-row" key={entry.name}>
                      <span
                        className="pie-dot"
                        style={{ background: pieColors[idx % pieColors.length] }}
                      />
                      <span className="pie-label">{entry.name}</span>
                      <span className="pie-value">{formatMoney(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h3>Cash Flow (Last 6 Months)</h3>
          {months.length === 0 ? (
            <div className="muted">No cash flow data yet.</div>
          ) : (
            <div className="line-chart">
              <svg viewBox="0 0 600 240" preserveAspectRatio="none">
                <polyline
                  className="line-expense"
                  points={months
                    .map((m, i) => {
                      const x = (i / (months.length - 1 || 1)) * 560 + 20;
                      const y = 200 - (m.expense / maxMonth) * 160;
                      return `${x},${y}`;
                    })
                    .join(" ")}
                />
                <polyline
                  className="line-income"
                  points={months
                    .map((m, i) => {
                      const x = (i / (months.length - 1 || 1)) * 560 + 20;
                      const y = 200 - (m.income / maxMonth) * 160;
                      return `${x},${y}`;
                    })
                    .join(" ")}
                />
                {months.map((m, i) => {
                  const x = (i / (months.length - 1 || 1)) * 560 + 20;
                  const yIncome = 200 - (m.income / maxMonth) * 160;
                  const yExpense = 200 - (m.expense / maxMonth) * 160;
                  return (
                    <g key={m.key}>
                      <circle className="line-dot income" cx={x} cy={yIncome} r="3" />
                      <circle className="line-dot expense" cx={x} cy={yExpense} r="3" />
                    </g>
                  );
                })}
              </svg>
              <div className="line-legend">
                <span className="legend income">Income</span>
                <span className="legend expense">Expense</span>
              </div>
              <div className="line-labels">
                {months.map((m) => {
                  const label = monthLabels[Number(m.key.slice(5, 7)) - 1];
                  return <div key={m.key}>{label}</div>;
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {loading && <div>Loading...</div>}
      {error && <div className="error">{error}</div>}
    </div>
  );
}
