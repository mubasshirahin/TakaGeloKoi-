import { useMemo } from "react";
import Navbar from "../components/Navbar.jsx";
import useTransactions from "../hooks/useTransactions.js";

const formatMoney = (n) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(
    Number(n || 0)
  );

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Reports({ auth }) {
  const { items } = useTransactions();

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory = new Map();
    const byMonth = new Map();
    const byAccount = new Map();

    for (const item of items) {
      const amount = Number(item.amount || 0);
      if (item.type === "income") income += amount;
      if (item.type === "expense") expense += amount;

      const catKey = `${item.type}:${item.category || "Other"}`;
      byCategory.set(catKey, (byCategory.get(catKey) || 0) + amount);

      const date = new Date(item.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const monthData = byMonth.get(monthKey) || { income: 0, expense: 0 };
      if (item.type === "income") monthData.income += amount;
      if (item.type === "expense") monthData.expense += amount;
      byMonth.set(monthKey, monthData);

      if (item.account) {
        const acc = byAccount.get(item.account) || 0;
        const delta = item.type === "income" ? amount : -amount;
        byAccount.set(item.account, acc + delta);
      }
    }

    const topCategories = Array.from(byCategory.entries())
      .map(([key, total]) => {
        const [type, name] = key.split(":");
        return { type, name, total };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);

    const months = Array.from(byMonth.entries())
      .map(([key, val]) => ({ key, ...val, net: val.income - val.expense }))
      .sort((a, b) => (a.key > b.key ? 1 : -1))
      .slice(-6);

    const lifestyle =
      expense === 0
        ? "No expense data yet."
        : income === 0
        ? "Expenses without income tracked."
        : expense > income
        ? "Spending is higher than income. Consider reducing expenses."
        : "You are within income. Good spending control.";

    return {
      income,
      expense,
      net: income - expense,
      topCategories,
      months,
      byAccount: Array.from(byAccount.entries()),
      lifestyle,
    };
  }, [items]);

  const maxMonth = Math.max(
    1,
    ...summary.months.map((m) => Math.max(m.income, m.expense))
  );

  const maxCategory = Math.max(1, ...summary.topCategories.map((c) => c.total));

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Reports</h2>
            <p className="muted">Insights based on income and expenses.</p>
          </div>
        </div>

        <div className="summary">
          <div className="card summary-card">
            <div className="summary-title">Total Income</div>
            <div className="summary-value positive">{formatMoney(summary.income)}</div>
          </div>
          <div className="card summary-card">
            <div className="summary-title">Total Expense</div>
            <div className="summary-value negative">{formatMoney(summary.expense)}</div>
          </div>
          <div className="card summary-card">
            <div className="summary-title">Net Balance</div>
            <div className="summary-value">{formatMoney(summary.net)}</div>
          </div>
        </div>

        <div className="grid two">
          <div className="card">
            <h3>Last 6 Months</h3>
            <div className="bar-chart">
              {summary.months.map((m) => {
                const label = monthLabels[Number(m.key.slice(5, 7)) - 1];
                return (
                  <div className="bar-row" key={m.key}>
                    <div className="bar-label">{label}</div>
                    <div className="bar-track">
                      <div
                        className="bar-fill income"
                        style={{ width: `${(m.income / maxMonth) * 100}%` }}
                      />
                      <div
                        className="bar-fill expense"
                        style={{ width: `${(m.expense / maxMonth) * 100}%` }}
                      />
                    </div>
                    <div className="bar-meta">
                      {formatMoney(m.income)} / {formatMoney(m.expense)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card">
            <h3>Top Categories</h3>
            <div className="bar-chart">
              {summary.topCategories.map((c) => (
                <div className="bar-row" key={`${c.type}-${c.name}`}>
                  <div className="bar-label">{c.name}</div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${c.type}`}
                      style={{ width: `${(c.total / maxCategory) * 100}%` }}
                    />
                  </div>
                  <div className="bar-meta">{formatMoney(c.total)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid two">
          <div className="card">
            <h3>Lifestyle Insight</h3>
            <div className="muted">{summary.lifestyle}</div>
          </div>
          <div className="card">
            <h3>Money By Account</h3>
            {summary.byAccount.length === 0 ? (
              <div className="muted">No accounts found.</div>
            ) : (
              <div className="accounts-list">
                {summary.byAccount.map(([name, total]) => (
                  <div className="accounts-row" key={name}>
                    <div>{name}</div>
                    <div className="right">{formatMoney(total)}</div>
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
