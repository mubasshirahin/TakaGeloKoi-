import Navbar from "../components/Navbar.jsx";
import TransactionForm from "../components/TransactionForm.jsx";
import TransactionList from "../components/TransactionList.jsx";
import useTransactions from "../hooks/useTransactions.js";
import useAccounts from "../hooks/useAccounts.js";
import useCategories from "../hooks/useCategories.js";

export default function Expense({ auth }) {
  const { items, error, loading, onCreate, onDelete } = useTransactions();
  const { accounts } = useAccounts();
  const expenseCategories = useCategories("expense");
  const recentAll = items.slice(0, 5);
  const totalBalance = items.reduce((acc, item) => {
    if (item.type === "income") return acc + item.amount;
    if (item.type === "expense") return acc - item.amount;
    return acc;
  }, 0);

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />

      <section className="section">
        <div className="section-head">
          <h2>Add Expense</h2>
          <div className="pill pill-red">Expense</div>
        </div>
        <div className="grid">
          <div className="card">
            <TransactionForm
              onCreate={onCreate}
              lockedType="expense"
              accounts={accounts}
              categories={expenseCategories.items}
            />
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
