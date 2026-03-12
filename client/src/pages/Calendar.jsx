import { useMemo, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import useTransactions from "../hooks/useTransactions.js";
import TransactionList from "../components/TransactionList.jsx";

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

export default function Calendar({ auth }) {
  const { items, onDelete } = useTransactions();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(today);

  const startOfMonth = new Date(viewYear, viewMonth, 1);
  const endOfMonth = new Date(viewYear, viewMonth + 1, 0);
  const daysInMonth = endOfMonth.getDate();
  const startWeekday = startOfMonth.getDay(); // 0 Sunday

  const gridDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < startWeekday; i += 1) {
      days.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      days.push(new Date(viewYear, viewMonth, day));
    }
    return days;
  }, [daysInMonth, startWeekday, viewMonth, viewYear]);

  const isSameDay = (a, b) =>
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const toLocalKey = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;

  const selectedKey = toLocalKey(selectedDate);
  const dayTransactions = items.filter((item) => {
    const d = new Date(item.date);
    return toLocalKey(d) === selectedKey;
  });

  const prevMonth = () => {
    const d = new Date(viewYear, viewMonth - 1, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const nextMonth = () => {
    const d = new Date(viewYear, viewMonth + 1, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <div className="app-shell">
      <Navbar onLogout={() => auth.setToken(null)} />
      <section className="section">
        <div className="section-head">
          <h2>Calendar</h2>
        </div>
        <div className="grid two">
          <div className="card">
            <div className="calendar-header">
              <button className="icon-button" type="button" onClick={prevMonth}>
                ‹
              </button>
              <div className="calendar-title">
                {monthNames[viewMonth]} {viewYear}
              </div>
              <button className="icon-button" type="button" onClick={nextMonth}>
                ›
              </button>
            </div>
            <div className="calendar-weekdays">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="calendar-grid">
              {gridDays.map((date, idx) => (
                <button
                  key={`${date ? date.toISOString() : "empty"}-${idx}`}
                  type="button"
                  className={`calendar-day ${
                    date && isSameDay(date, selectedDate) ? "active" : ""
                  } ${date ? "" : "empty"}`}
                  onClick={() => date && setSelectedDate(date)}
                  disabled={!date}
                >
                  {date ? date.getDate() : ""}
                </button>
              ))}
            </div>
          </div>
          <div className="card">
            <h3>Transactions — {selectedKey}</h3>
            <TransactionList items={dayTransactions} onDelete={onDelete} />
          </div>
        </div>
      </section>
    </div>
  );
}
