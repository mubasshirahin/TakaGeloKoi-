import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";

const features = [
  { title: "Export", path: "/export", desc: "Download data as CSV or PDF." },
  { title: "Daily Budget", path: "/budget/daily", desc: "Set daily spending limits." },
  { title: "Monthly Budget", path: "/budget/monthly", desc: "Plan monthly budgets." },
  { title: "Monthly Snapshot", path: "/snapshot", desc: "Income, expense, and net at a glance." },
  { title: "Calendar", path: "/calendar", desc: "View transactions by date." },
  { title: "Reports", path: "/reports", desc: "Charts and insights." },
  { title: "Recurring", path: "/recurring", desc: "Automate repeated items." },
  { title: "Login Audit", path: "/admin/logins", desc: "Owner-only login history." },
];

export default function Others({ auth }) {
  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Others</h2>
            <p className="muted">Extra tools and utilities.</p>
          </div>
        </div>
        <div className="feature-grid">
          {features.map((item) => (
            <Link key={item.path} className="feature-card" to={item.path}>
              <div className="feature-title">{item.title}</div>
              <div className="feature-sub">{item.desc}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
