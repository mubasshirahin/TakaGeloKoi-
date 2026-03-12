import { useMemo, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Income from "./pages/Income.jsx";
import Expense from "./pages/Expense.jsx";
import Transfer from "./pages/Transfer.jsx";
import Settings from "./pages/Settings.jsx";
import Profile from "./pages/Profile.jsx";
import Export from "./pages/Export.jsx";
import DailyBudget from "./pages/DailyBudget.jsx";
import MonthlyBudget from "./pages/MonthlyBudget.jsx";
import Calendar from "./pages/Calendar.jsx";
import Reports from "./pages/Reports.jsx";
import Recurring from "./pages/Recurring.jsx";
import Others from "./pages/Others.jsx";
import Snapshot from "./pages/Snapshot.jsx";
import AdminLogins from "./pages/AdminLogins.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import "./styles.css";

const Protected = ({ isAuthed, children }) => {
  if (!isAuthed) return <Navigate to="/login" replace />;
  return children;
};

const readStoredToken = () =>
  localStorage.getItem("taka_token") || sessionStorage.getItem("taka_token");

export default function App() {
  const [token, setToken] = useState(() => readStoredToken());

  const auth = useMemo(
    () => ({
      token,
      setToken: (next, options = {}) => {
        const { remember = true } = options;
        if (next) {
          if (remember) {
            localStorage.setItem("taka_token", next);
            sessionStorage.removeItem("taka_token");
          } else {
            sessionStorage.setItem("taka_token", next);
            localStorage.removeItem("taka_token");
          }
        } else {
          localStorage.removeItem("taka_token");
          sessionStorage.removeItem("taka_token");
        }
        setToken(next);
      },
    }),
    [token]
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login auth={auth} />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/register" element={<Register auth={auth} />} />
        <Route
          path="/dashboard"
          element={
            <Protected isAuthed={!!token}>
              <Dashboard auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/income"
          element={
            <Protected isAuthed={!!token}>
              <Income auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/expense"
          element={
            <Protected isAuthed={!!token}>
              <Expense auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/transfer"
          element={
            <Protected isAuthed={!!token}>
              <Transfer auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/settings"
          element={
            <Protected isAuthed={!!token}>
              <Settings auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/profile"
          element={
            <Protected isAuthed={!!token}>
              <Profile auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/export"
          element={
            <Protected isAuthed={!!token}>
              <Export auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/budget/daily"
          element={
            <Protected isAuthed={!!token}>
              <DailyBudget auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/budget/monthly"
          element={
            <Protected isAuthed={!!token}>
              <MonthlyBudget auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/calendar"
          element={
            <Protected isAuthed={!!token}>
              <Calendar auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/reports"
          element={
            <Protected isAuthed={!!token}>
              <Reports auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/recurring"
          element={
            <Protected isAuthed={!!token}>
              <Recurring auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/others"
          element={
            <Protected isAuthed={!!token}>
              <Others auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/snapshot"
          element={
            <Protected isAuthed={!!token}>
              <Snapshot auth={auth} />
            </Protected>
          }
        />
        <Route
          path="/admin/logins"
          element={
            <Protected isAuthed={!!token}>
              <AdminLogins auth={auth} />
            </Protected>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
