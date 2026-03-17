import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import useTransactions from "../hooks/useTransactions.js";
import { apiFetch } from "../api/client.js";

const formatMoney = (n) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" }).format(
    Number(n || 0)
  );

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function MonthlyBudget({ auth }) {
  const { items } = useTransactions();
  const today = new Date();
  const [year] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [editingMonth, setEditingMonth] = useState(null);
  const [budgetsByMonth, setBudgetsByMonth] = useState({});
  const [budgetError, setBudgetError] = useState("");
  const [budgetLoading, setBudgetLoading] = useState(true);

  useEffect(() => {
    const loadBudgets = async () => {
      setBudgetError("");
      setBudgetLoading(true);
      try {
        const data = await apiFetch(`/api/budgets?type=monthly&year=${year}`);
        const map = {};
        data.forEach((budget) => {
          map[budget.month] = {
            id: budget._id,
            amount: String(budget.amount ?? ""),
          };
        });
        setBudgetsByMonth(map);
      } catch (err) {
        setBudgetError(err.message);
      } finally {
        setBudgetLoading(false);
      }
    };

    loadBudgets();
  }, [year]);

  const expensesByMonth = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      if (item.type !== "expense") continue;
      const date = new Date(item.date);
      if (date.getFullYear() !== year) continue;
      const month = date.getMonth();
      map.set(month, (map.get(month) || 0) + Number(item.amount || 0));
    }
    return map;
  }, [items, year]);

  const currentBudget =
    selectedMonth === null
      ? ""
      : budgetsByMonth[selectedMonth]?.amount || "";
  const budgetValue = Number(currentBudget || 0);
  const spentMonth = selectedMonth === null ? 0 : expensesByMonth.get(selectedMonth) || 0;
  const percent =
    budgetValue > 0 ? Math.min(100, (spentMonth / budgetValue) * 100) : 0;
  const over = budgetValue > 0 && spentMonth > budgetValue;

  const handleBudgetChange = (value) => {
    if (selectedMonth === null) return;
    setBudgetsByMonth((prev) => ({
      ...prev,
      [selectedMonth]: {
        id: prev[selectedMonth]?.id,
        amount: value,
      },
    }));
  };

  const saveBudget = async () => {
    if (selectedMonth === null) return;
    setBudgetError("");
    const entry = budgetsByMonth[selectedMonth];
    const raw = entry?.amount ?? "";
    const amount = Number(raw || 0);

    try {
      if (!raw || amount <= 0) {
        if (entry?.id) {
          await apiFetch(`/api/budgets/${entry.id}`, { method: "DELETE" });
        }
        setBudgetsByMonth((prev) => {
          const next = { ...prev };
          delete next[selectedMonth];
          return next;
        });
      } else {
        const saved = await apiFetch("/api/budgets", {
          method: "POST",
          body: JSON.stringify({
            type: "monthly",
            year,
            month: selectedMonth,
            amount,
          }),
        });
        setBudgetsByMonth((prev) => ({
          ...prev,
          [selectedMonth]: {
            id: saved._id,
            amount: String(saved.amount ?? amount),
          },
        }));
      }
      setEditingMonth(null);
    } catch (err) {
      setBudgetError(err.message);
    }
  };

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />
      <section className="section">
        <div className="section-head">
          <h2>Monthly Budget</h2>
        </div>
        <div className="card">
          {budgetLoading && <div className="muted">Loading budgets...</div>}
          {budgetError && <div className="error">{budgetError}</div>}
          <div className="month-grid">
            {monthNames.map((name, idx) => (
              <div key={name} className="month-slot">
                <button
                  type="button"
                  className={`month-card ${idx === selectedMonth ? "active" : ""}`}
                  onClick={() =>
                    setSelectedMonth((prev) => (prev === idx ? null : idx))
                  }
                >
                  {name}
                </button>
                {selectedMonth === idx && (
                  <div className="month-expanded">
                    <div className="grid">
                      <div>
                        <div className="budget-label">
                          Enter monthly budget for this month
                        </div>
                        {editingMonth === selectedMonth ? (
                          <div className="budget-edit">
                            <input
                              className="input"
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Enter monthly budget"
                              value={currentBudget}
                              onChange={(e) => handleBudgetChange(e.target.value)}
                            />
                            <button
                              className="button button-outline"
                              type="button"
                              onClick={saveBudget}
                            >
                              Done
                            </button>
                          </div>
                        ) : (
                          <div className="budget-display">
                            <div className="budget-value">
                              {budgetValue > 0 ? formatMoney(budgetValue) : "Not set"}
                            </div>
                            <button
                              className="icon-button"
                              type="button"
                              onClick={() => setEditingMonth(selectedMonth)}
                              aria-label="Edit budget"
                            >
                              Edit
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="budget-card">
                        <div className="budget-row">
                          <div>
                            <div className="budget-label">Spent</div>
                            <div className="budget-value">
                              {formatMoney(spentMonth)}
                            </div>
                          </div>
                          <div>
                            <div className="budget-label">Budget</div>
                            <div className="budget-value">
                              {budgetValue > 0 ? formatMoney(budgetValue) : "Not set"}
                            </div>
                          </div>
                        </div>
                        <div className="budget-bar">
                          <div
                            className={`budget-fill ${over ? "over" : ""}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className={`budget-status ${over ? "over" : "ok"}`}>
                          {budgetValue === 0
                            ? "Set a monthly budget to track spending."
                            : over
                            ? "Over budget"
                            : "Within budget"}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
