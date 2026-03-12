import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [devToken, setDevToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setDevToken("");
    setBusy(true);
    try {
      const data = await apiFetch("/api/password/request", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage("If the email exists, a reset link will be sent.");
      if (data.devToken) {
        setDevToken(data.devToken);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="card">
        <h2>Forgot Password</h2>
        <form className="grid" onSubmit={onSubmit}>
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {error && <div className="error">{error}</div>}
          {message && <div className="muted">{message}</div>}
          {devToken && (
            <div className="muted">
              Dev token: <code>{devToken}</code>
            </div>
          )}
          <button className="button" type="submit" disabled={busy}>
            {busy ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
        <p>
          Back to <Link className="link" to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
