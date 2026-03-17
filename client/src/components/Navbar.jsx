import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import useProfile from "../hooks/useProfile.js";
import logo from "../assets/logo.png";

export default function Navbar({ onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcExpr, setCalcExpr] = useState("");
  const [calcResult, setCalcResult] = useState("0");
  const { profile } = useProfile();
  const displayName = profile?.name || "Profile";
  const menuRef = useRef(null);
  const calcRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  useEffect(() => {
    if (!calcOpen) return;
    const onDocClick = (e) => {
      if (!calcRef.current) return;
      if (!calcRef.current.contains(e.target)) {
        setCalcOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [calcOpen]);


  const evalCalc = () => {
    try {
      // Allow only digits and basic operators
      const safe = calcExpr.replace(/[^0-9+\-*/().\s]/g, "");
      if (!safe.trim()) {
        setCalcResult("0");
        return;
      }
      // eslint-disable-next-line no-new-func
      const value = Function(`"use strict"; return (${safe})`)();
      if (Number.isFinite(value)) {
        setCalcResult(String(value));
      } else {
        setCalcResult("Error");
      }
    } catch {
      setCalcResult("Error");
    }
  };

  return (
    <header className="nav-shell">
      <nav className="nav">
        <div className="nav-left">
          <div className="nav-top">
            <NavLink className="brand" to="/dashboard" onClick={() => setNavOpen(false)}>
              <span className="brand-mark">
                <img src={logo} alt="TakaGeloKoi logo" />
              </span>
              <span className="brand-text">
                <span className="brand-name">
                  <span className="brand-word">TakaGeloKoi</span>
                  <svg
                    className="brand-q-svg"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      className="brand-q-stroke"
                      d="M12 2c-4 0-7 2.4-7 5.5 0 2.5 1.7 4 3.7 4.8.9.4 1.3.9 1.3 1.7V15h3v-1.2c0-1.8-.8-2.9-2.3-3.5-1.6-.6-2.7-1.3-2.7-2.8C8 5.6 9.7 4.5 12 4.5c2.4 0 4 1.2 4 3h3C19 4 16 2 12 2z M12 18.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z"
                    />
                    <path
                      className="brand-q-fill"
                      d="M12 2c-4 0-7 2.4-7 5.5 0 2.5 1.7 4 3.7 4.8.9.4 1.3.9 1.3 1.7V15h3v-1.2c0-1.8-.8-2.9-2.3-3.5-1.6-.6-2.7-1.3-2.7-2.8C8 5.6 9.7 4.5 12 4.5c2.4 0 4 1.2 4 3h3C19 4 16 2 12 2z M12 18.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z"
                    />
                  </svg>
                </span>
                <span className="brand-sub">
                  Personal finance, simplified.
                </span>
              </span>
            </NavLink>
            <button
              className="nav-toggle"
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={navOpen}
              onClick={() => setNavOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
          <div className={`nav-links ${navOpen ? "open" : ""}`}>
            <NavLink className="nav-link" to="/dashboard" onClick={() => setNavOpen(false)}>
              Home
            </NavLink>
            <NavLink className="nav-link" to="/income" onClick={() => setNavOpen(false)}>
              Income
            </NavLink>
            <NavLink className="nav-link" to="/expense" onClick={() => setNavOpen(false)}>
              Expense
            </NavLink>
            <NavLink className="nav-link" to="/transfer" onClick={() => setNavOpen(false)}>
              Transfer
            </NavLink>
            <NavLink className="nav-link" to="/others" onClick={() => setNavOpen(false)}>
              Others
            </NavLink>
          </div>
        </div>
        <div className="nav-actions">
          <div className="calc-menu" ref={calcRef}>
            <button
              className="calc-trigger"
              type="button"
              onClick={() => setCalcOpen((prev) => !prev)}
              aria-label="Calculator"
            >
              <svg
                className="calc-icon"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect x="5" y="3" width="14" height="18" rx="3" stroke="currentColor" strokeWidth="1.6" />
                <rect x="8" y="6.5" width="8" height="3.5" rx="1.2" fill="currentColor" opacity="0.8" />
                <circle cx="9" cy="13" r="1" fill="currentColor" />
                <circle cx="12" cy="13" r="1" fill="currentColor" />
                <circle cx="15" cy="13" r="1" fill="currentColor" />
                <circle cx="9" cy="16" r="1" fill="currentColor" />
                <circle cx="12" cy="16" r="1" fill="currentColor" />
                <circle cx="15" cy="16" r="1" fill="currentColor" />
              </svg>
            </button>
            {calcOpen && (
              <div className="calc-panel">
                <input
                  className="input"
                  type="text"
                  placeholder="e.g. 1200/3"
                  value={calcExpr}
                  onChange={(e) => setCalcExpr(e.target.value)}
                />
                <button className="button button-outline" type="button" onClick={evalCalc}>
                  =
                </button>
                <div className="calc-result">{calcResult}</div>
              </div>
            )}
          </div>
          <div className="profile-menu" ref={menuRef}>
            <button
              className="profile-trigger"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="profile-dot" />
              <span>{displayName}</span>
            </button>
            {menuOpen && (
              <div className="profile-menu-panel">
                <NavLink
                  className="profile-menu-link"
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                >
                  Edit Profile
                </NavLink>
                <NavLink
                  className="profile-menu-link"
                  to="/settings"
                  onClick={() => setMenuOpen(false)}
                >
                  Settings
                </NavLink>
                <button
                  className="profile-menu-link danger"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout?.();
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

