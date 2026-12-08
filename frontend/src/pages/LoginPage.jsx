import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { token, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (token) return <Navigate to="/my-appointments" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const authenticatedUser = await login(email, password);
      const destination =
        authenticatedUser.role === "doctor"
          ? "/doctor"
          : authenticatedUser.role === "admin"
            ? "/admin"
            : "/my-appointments";
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel auth-panel">
      <p className="eyebrow">MediSlot Clinic</p>
      <h1>Welcome back</h1>
      <p className="muted">Log in to book and manage clinic appointments.</p>
      {location.state?.message && (
        <p className="success-message" role="status">{location.state.message}</p>
      )}
      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>
        <label>
          Password
          <input
            autoComplete="current-password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="button" disabled={loading} type="submit">
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="signup-prompt">
        New to MediSlot? <Link to="/signup">Create an account</Link>
      </p>
    </section>
  );
}
